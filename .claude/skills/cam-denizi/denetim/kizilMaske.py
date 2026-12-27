# kara maskesi: önce kızıl oranı (su kızılı yutar), sonra GrabCut ile kenar oturur
import sys, os, json
import numpy as np, cv2
from PIL import Image
S=os.environ['S']; H='secenekler/endulus/ham/'
bol=json.load(open(S+'/bolge.json')) if os.path.exists(S+'/bolge.json') else {}
ads=sys.argv[1:]; N=1400
yer=3; KU=900
W=np.zeros((-(-len(ads)//yer)*KU,yer*KU,3),np.uint8)
def parca(m,az):
    n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=4); ok=s[:,4]>=az; ok[0]=False; return ok[l]
for i,ad in enumerate(ads):
    im=cv2.imread(H+ad+'.jpg'); h=round(N*im.shape[0]/im.shape[1]); a=cv2.resize(im,(N,h),interpolation=cv2.INTER_AREA)
    f=cv2.GaussianBlur(a,(0,0),1.6).astype(np.float32); b,g,r=f[...,0],f[...,1],f[...,2]
    or_=r/(np.maximum(g,b)+4)
    kara=or_>.80; su=or_<.62
    kesin=cv2.erode(kara.astype(np.uint8),np.ones((5,5)))>0
    kesin=parca(cv2.morphologyEx(kesin.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7)))>0,150)
    m=np.full((h,N),cv2.GC_PR_BGD,np.uint8)
    m[kara]=cv2.GC_PR_FGD; m[kesin]=cv2.GC_FGD
    uz=cv2.distanceTransform((~kesin).astype(np.uint8),cv2.DIST_L2,5)
    m[su&(uz>5)]=cv2.GC_BGD; m[uz>60]=cv2.GC_BGD
    b0,f0=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(a,m,None,b0,f0,4,cv2.GC_INIT_WITH_MASK)
    k=((m==1)|(m==3)).astype(np.uint8)
    k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    B=bol.get(ad,{}); o=N/1024; y0=(1024-h/o)/2
    P=lambda p:[np.round((np.array(p,float)-[0,y0])*o).astype(np.int32)]
    for p in B.get('dolu',[]): cv2.fillPoly(k,P(p),1)
    for p in B.get('su',[]): cv2.fillPoly(k,P(p),0)
    k=parca(k>0,90)
    n,l,s,_=cv2.connectedComponentsWithStats((~k).astype(np.uint8),connectivity=4)
    dis=set(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]).tolist())
    for q in range(1,n):
        if q not in dis: k[l==q]=True
    if B.get('su'):
        for p in B['su']: t=k.astype(np.uint8); cv2.fillPoly(t,P(p),0); k=t>0
    cv2.imwrite(S+'/mk/m_'+ad+'.png',cv2.GaussianBlur((k*255).astype(np.uint8),(0,0),1.1))
    v=a.copy(); c,_=cv2.findContours(k.astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); cv2.drawContours(v,c,-1,(0,255,255),2)
    vv=np.zeros((N,N,3),np.uint8); yy=(N-h)//2; vv[yy:yy+h]=v
    for t in range(0,1024,128): cv2.putText(vv,str(t),(int(t*o),16),0,.5,(255,255,255),1); cv2.putText(vv,str(t),(0,int(t*o)+6),0,.5,(255,255,255),1)
    W[(i//yer)*KU:(i//yer)*KU+KU,(i%yer)*KU:(i%yer)*KU+KU]=cv2.resize(vv,(KU,KU),interpolation=cv2.INTER_AREA)
    print(ad,round(float(k.mean()),3))
cv2.imwrite(S+'/mk/bak.jpg',W,[1,88])
