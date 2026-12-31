# Desen dokusu ortağı: (boy 0-1.04, çevre açısı 0 karın - 1 sırt) düzleminde uzaklık dokusu 256x128. R açık renk (karın), G ikinci ton. uret.mjs pakete koyar
import numpy as np, os
def cat(P,n=16):
    P=np.array(P,float);N=len(P);o=[]
    for i in range(N):
        a,b,c,d=P[(i-1)%N],P[i],P[(i+1)%N],P[(i+2)%N]
        for j in range(n):
            t=j/n;o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(o)
K=.31
def sd(P,W=256,H=128):
    P=np.array(P)*[1,K];x,y=np.meshgrid((np.arange(W)+.5)/W*1.04,(np.arange(H)+.5)/H*K);d=np.full(x.shape,1e9);ic=np.zeros(x.shape,bool)
    for i in range(len(P)):
        a,b=P[i],P[(i+1)%len(P)];e=b-a;t=np.clip(((x-a[0])*e[0]+(y-a[1])*e[1])/((e**2).sum()+1e-12),0,1);d=np.minimum(d,(x-a[0]-e[0]*t)**2+(y-a[1]-e[1]*t)**2)
        with np.errstate(all='ignore'): ic^=((a[1]>y)!=(b[1]>y))&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1]+1e-20)+a[0])
    d=np.sqrt(d);return np.where(ic,d,-d)
def yaz(acik,ikinci):
    q=lambda d:np.clip(d/.08+.5,0,1);im=(np.stack([q(acik),q(ikinci)],2)*255).round().astype(np.uint8);open(os.path.join(os.environ['CIKTI'],'desen.bin'),'wb').write(im.tobytes())
