# Bütün deniz canlılarının ortak gövde üreticisi: işaretli uzaklık alanından (SDF) tek parça, yüzgeç dipleri yumuşak kaynaklı ağ.
# Tür dosyası (turler/<tür>-govde.py) yalnız şekli verir: gövde kesit tablosu, yüzgeç çizimleri, yüzgeç ağırlıkları. x: burun 0 -> kuyruk 1, y yukarı, z yana
import bpy, numpy as np, struct, os
OUT=os.environ['CIKTI']
def pchip(xs,ys):
    xs=np.array(xs,float);ys=np.array(ys,float);h=np.diff(xs);d=np.diff(ys)/h;m=np.zeros_like(xs)
    for i in range(1,len(xs)-1):
        if d[i-1]*d[i]>0:
            w1=2*h[i]+h[i-1];w2=h[i]+2*h[i-1];m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])
    m[0]=d[0];m[-1]=d[-1]
    def f(x):
        x=np.clip(x,xs[0],xs[-1]);i=np.clip(np.searchsorted(xs,x)-1,0,len(xs)-2);t=(x-xs[i])/h[i]
        return ((2*t**3-3*t**2+1)*ys[i]+(t**3-2*t**2+t)*h[i]*m[i]+(-2*t**3+3*t**2)*ys[i+1]+(t**3-t**2)*h[i]*m[i+1]).astype(np.float32)
    return f
def govde_yap(ST,p=2.12):  # ST: (s, üst, alt, yarı en); p: 2 yuvarlak, büyüdükçe köşeli kesit
    s_=[a[0] for a in ST];UST=pchip(s_,[a[1] for a in ST]);ALT=pchip(s_,[a[2] for a in ST]);EN=pchip(s_,[a[3] for a in ST])
    def govde(x,y,z):
        u,a,w=UST(x),ALT(x),EN(x);cy=(u+a)*.5+(u-a)*.02;ht=u-cy;hb=cy-a;h=np.where(y>cy,ht,hb)
        q=np.abs((y-cy)/h);r=np.abs(z/w);k=(q**p+r**p)**(1/p)
        # yaklaşık uzaklık: (k-1) * yerel yarıçap
        g=np.sqrt((q/h)**2+(r/w)**2)/np.maximum(k,1e-4);d=(k-1)/np.maximum(g,1e-3)
        dx=np.maximum(np.maximum(-x,x-1),0);return np.where(dx>0,np.sqrt(np.maximum(d,0)**2+dx**2),d)
    return govde
def catmull(P,n=14,kapali=True):
    P=np.array(P,float);N=len(P);o=[]
    for i in range(N):
        a,b,c,d=P[(i-1)%N],P[i],P[(i+1)%N],P[(i+2)%N]
        for j in range(n):
            t=j/n;o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(o)
def poly_sd(px,py,P):
    d=np.full(px.shape,1e9,np.float32);ic=np.zeros(px.shape,bool);n=len(P)
    for i in range(n):
        a=P[i];b=P[(i+1)%n];e=b-a;L=(e**2).sum()+1e-12
        t=np.clip(((px-a[0])*e[0]+(py-a[1])*e[1])/L,0,1);d=np.minimum(d,(px-a[0]-e[0]*t)**2+(py-a[1]-e[1]*t)**2)
        c=((a[1]>py)!=(b[1]>py));
        with np.errstate(divide='ignore',invalid='ignore'): ic^=c&(px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1]+1e-20)+a[0])
    d=np.sqrt(d);return np.where(ic,-d,d)
def kanat(u,v,w,P,T,E,kok=None):  # planform (u,v), kalınlık yönü w
    sd=poly_sd(u,v,P);ic=np.clip(-sd/E,0,1);h=T*np.sqrt(np.maximum(1-(1-ic)**2,0))
    return np.where(sd<0,np.maximum(np.abs(w)-h,-h),np.sqrt(np.maximum(sd,0)**2+w**2))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def ek(d,x,y,az,m,f,k):  # yüzgeci gövdeye k yumuşaklıkla kaynatır; m: yalnız bu bölgede hesapla
    i=np.where(m)
    if len(i[0]): d[i]=smin(d[i],f(x[i],y[i],az[i]),k)
    return d
def agla(sdf,nitelik,lo=(-.02,-.24,-.205),hi=(1.06,.34,.205),R=.0024):  # nitelik(x,y,|z|) -> göğüs, sırt, kuyruk yüzgeci ağırlığı (0 kök, 1 uç)
    lo=np.array(lo);hi=np.array(hi);n=np.ceil((hi-lo)/R).astype(int)
    X,Y,Z=[(lo[i]+np.arange(n[i])*R).astype(np.float32) for i in range(3)];G=np.zeros(n,np.float32)
    for i in range(0,n[0],24):
        x,y,z=np.meshgrid(X[i:i+24],Y,Z,indexing='ij');G[i:i+24]=sdf(x,y,z)
    print('izgara',n)
    import openvdb as vdb
    g=vdb.FloatGrid(1.0);g.copyFromArray(np.clip(G/R,-3,3).astype(np.float32),tolerance=0);g.background if False else None
    P,T3,Q=g.convertToPolygons(0.0,0.0) if hasattr(g,'convertToPolygons') else (None,None,None)
    P=np.array(P)*R+lo;print('ham',len(P),len(T3),len(Q))
    me=bpy.data.meshes.new('orka');me.from_pydata(P.tolist(),[],[q[::-1] for q in Q.tolist()]+[t[::-1] for t in T3.tolist()]);ob=bpy.data.objects.new('orka',me);bpy.context.scene.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob
    HEDEF=int(os.environ.get('UCGEN','11000'));m=ob.modifiers.new('d','DECIMATE');m.ratio=HEDEF/(2*len(Q)+len(T3));m.use_symmetry=True;m.symmetry_axis='Z';m.use_collapse_triangulate=True
    dg=bpy.context.evaluated_depsgraph_get();me2=bpy.data.meshes.new_from_object(ob.evaluated_get(dg));me2.calc_loop_triangles()
    V=np.array([v.co[:] for v in me2.vertices],np.float32);F=np.array([t.vertices[:] for t in me2.loop_triangles],np.int64)
    def grad(V,e=.0012):
        a=[]
        for k in range(3):
            o=np.zeros(3,np.float32);o[k]=e;q=V+o;r=V-o;a.append(sdf(*[q[:,i].copy() for i in range(3)])-sdf(*[r[:,i].copy() for i in range(3)]))
        g=np.stack(a,1);return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
    for _ in range(3): # köşeleri gerçek yüzeye oturt
        N=grad(V);V=V-N*np.clip(sdf(V[:,0].copy(),V[:,1].copy(),V[:,2].copy()),-.003,.003)[:,None]
    # yön kontrolü
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);dis=(fn*(N[F].mean(1))).sum(1)
    if (dis<0).mean()>.5: F=F[:,::-1];dis=-dis
    print('ters ucgen',(dis<0).sum(),'/',len(F))
    # ağ normaliyle harmanla (ince kenarlarda gradyan bozulursa)
    vn=np.zeros_like(V);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    for k in range(3): np.add.at(vn,F[:,k],fn)
    vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-12);kotu=(vn*N).sum(1)<.5;N[kotu]=vn[kotu];print('kotu normal',kotu.sum())
    # kapalılık (AO): normal boyunca alan örneklenir
    ao=np.ones(len(V))
    for d,w in ((.006,.9),(.014,.8),(.030,.6),(.055,.4)):
        q=V+N*d;ao-=w*.55*np.clip(1-sdf(q[:,0].copy(),q[:,1].copy(),q[:,2].copy())/d,0,1)
    ao=np.clip(ao,.15,1)
    A=np.stack([ao,*nitelik(V[:,0],V[:,1],np.abs(V[:,2]))],1)
    print('son',len(V),len(F),'sinir',V.min(0),V.max(0))
    # ikili dosya: [u32 köşe, u32 dizin] konum i16x4 (x,y,z /32767 * 1.1), normal i8x4, nitelik u8x4, dizin u16
    # köşe önbelleği için basit sıralama: x'e göre
    sira=np.argsort(V[:,0],kind='stable');ters=np.empty_like(sira);ters[sira]=np.arange(len(sira));V,N,A=V[sira],N[sira],A[sira];F=ters[F];F=F[np.argsort(F.min(1),kind='stable')]
    p=np.zeros((len(V),4),np.int16);p[:,:3]=np.round(V/1.1*32767);nn=np.zeros((len(V),4),np.int8);nn[:,:3]=np.round(N*127)
    open(OUT+'/govde.bin','wb').write(struct.pack('<II',len(V),F.size)+p.tobytes()+nn.tobytes()+np.round(A*255).astype(np.uint8).tobytes()+F.astype(np.uint16).tobytes())
    print('dosya',os.path.getsize(OUT+'/govde.bin')//1024,'KB')
