# Havai Fişek Güllesi'nin seslerini CC0 gerçek kayıtlardan katman katman kurar, client/src/assets/ses altına OGG yazar.
# Oyun bunu çalıştırmaz, yalnız dosyaları çalar (ses.js → havai). Ses değişecekse: python3 scripts/havai-ses.py [çıktı klasörü]
# Patlama anları (PATLAMALAR) görüntüyle aynıdır: client/src/render/yeniGulleEfekt.js havaiFinal. Biri değişirse öteki de değişir.
import os, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
SR=48000; KOK=Path(__file__).resolve().parents[1]; CIKTI=Path(sys.argv[1]) if len(sys.argv)>1 else KOK/'client/src/assets/ses'
HAM=[KOK/'varliklar/indirilen/oga-25-bang',KOK/'varliklar/indirilen/oga-battle-at-sea']
def oku(ad):
    yol=next(p for k in HAM if (p:=k/f'{ad}.ogg').exists())
    b=subprocess.run(['ffmpeg','-v','error','-i',str(yol),'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(float)
rng=np.random.default_rng(7)
def suz(x,lo=0,hi=0,n=2):
    F=np.fft.rfft(x,axis=0); f=np.fft.rfftfreq(len(x),1/SR)+1e-6; g=np.ones_like(f)
    if lo: g*=1/np.sqrt(1+(lo/f)**(2*n))
    if hi: g*=1/np.sqrt(1+(f/hi)**(2*n))
    return np.fft.irfft(F*g[:,None],len(x),axis=0)
def al(ad,hiz=1.,bas=None,sure=None,lo=0,hi=0):
    x=oku(ad); m=np.abs(x).max(1)
    b=int((bas if bas is not None else max(0,np.where(m>m.max()*.3)[0][0]/SR-.0015))*SR); x=x[b:]
    if sure: x=x[:int(sure*hiz*SR)]
    n=int(len(x)/hiz); t=np.arange(n)*hiz; x=np.stack([np.interp(t,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
    if lo or hi: x=suz(np.pad(x,((0,2400),(0,0))),lo,hi)
    k=min(len(x),1200); x[-k:]*=np.linspace(1,0,k)[:,None]**2; return x/np.abs(x).max()
def son(x,tau,tut=0.):  # tut sn sabit, sonra üstel söner
    t=np.arange(len(x))/SR; return x*np.exp(-np.maximum(0,t-tut)/tau)[:,None]
def yan(x,p,gen=1.):    # p −1 sol, 1 sağ · gen 0 tek kanal
    o=x.mean(1,keepdims=True); x=o+(x-o)*gen; a=(p+1)*np.pi/4; return x*np.array([np.cos(a),np.sin(a)])*np.sqrt(2)
def koy(y,x,t,db):
    i=int(t*SR); n=min(len(x),len(y)-i); y[i:i+n]+=x[:n]*10**(db/20)
def gum(sure,f0,f1,tau): # göğüs altı basınç: hızla inen tok darbe
    t=np.arange(int(sure*SR))/SR; f=f1+(f0-f1)*np.exp(-t/.045); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/tau)*np.minimum(1,t/.003); s=np.tanh(1.6*s); return np.stack([s,s],1)
def deniz(x,sure,tau,hi,db,gec=.012): # açık deniz yankısı: koyu, geniş, sönerken daha da koyulaşır
    n=int(sure*SR); t=np.arange(n)/SR; w=rng.normal(size=(n,2)); a=suz(w,60,hi)*np.exp(-t/tau)[:,None]; b=suz(w,60,hi*.35)*np.exp(-t/(tau*1.9))[:,None]
    h=(a+1.2*b)*np.minimum(1,t/gec)[:,None]; N=len(x)+n; Y=np.fft.irfft(np.fft.rfft(x,N,axis=0)*np.fft.rfft(h,N,axis=0),N,axis=0)[:len(x)]
    return x+Y/np.abs(Y).max()*np.abs(x).max()*10**(db/20)
def bitir(y,surus,tepe,kuyruk=.35):
    y=suz(y,24); y/=np.abs(y).max(); y=np.tanh(surus*y)/np.tanh(surus); k=int(kuyruk*SR); y[-k:]*=np.linspace(1,0,k)[:,None]**1.6; return y/np.abs(y).max()*tepe
def yaz(ad,y,q,tek=False):
    d=(np.clip(y,-1,1)*32767+rng.uniform(-.5,.5,y.shape)).astype('<i2')
    with tempfile.TemporaryDirectory() as g:
        with wave.open(f'{g}/a.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
        subprocess.run(['ffmpeg','-v','error','-y','-i',f'{g}/a.wav',*(['-ac','1'] if tek else []),'-c:a','libvorbis','-q:a',str(q),str(CIKTI/f'{ad}.ogg')],check=True)

def kis(y,anlar,db,once=.014,tau=.085): # yan zincir: her patlamadan hemen önce kütle geri çekilir, patlama yerini alır
    t=np.arange(len(y))/SR; g=np.zeros(len(y))
    for a in anlar: g=np.minimum(g,np.where(t<a-once,0,np.where(t<a,-db*(t-a+once)/once,-db*np.exp(-np.maximum(0,t-a)/tau))))
    return y*10**(g/20)[:,None]
def parlat(y,hz,db): return y+suz(y,hz,0,1)*(10**(db/20)-1)
PATLAMALAR=((.187,'fw_06',.88,.34,0.),(.364,'fw_05',.95,-.46,0.),(.541,'fw_01',.86,.14,.5),(.717,'bang_02',.76,-.2,-.5))
def buyuk(batis):
    S=4.4 if batis else 2.6; K,D=np.zeros((int(S*SR),2)),np.zeros((int(S*SR),2)); g=0. if batis else -1.5
    # KÜTLE · göğüs altı basınç + parçalanan gövde
    koy(K,gum(.9,96,36,.17 if batis else .13),.002,-1+g); koy(K,al('cannon_fire_1',.95,sure=1.4),0,-4+g)
    koy(K,son(al('cannon_hit_ship_short',.90,hi=3600),.62 if batis else .30,.10),.004,-3+g)
    koy(K,yan(al('bang_01',.72),-.45,.6),.05,-6); koy(K,yan(al('bang_07',.70),.45,.6),.11,-6)
    if batis: koy(K,son(al('ship_destroyed_short',.82,bas=1.2,sure=3.4,hi=900),1.1,.3),.35,-11)
    K=kis(K,[p[0] for p in PATLAMALAR],8 if batis else 7)
    # AYRINTI · 0: çakış, sert çatlama
    koy(D,al('shot_01',.84,lo=600),0,-4); koy(D,al('bang_09',.80,lo=160),0,0); koy(D,al('fw_03',.76,sure=.45,lo=160),0,-1)
    # sarı, yeşil, mavi, kızıl: dumanın içinden sırayla yarılan dört gerçek havai fişek; her birinin tok bir gövdesi var
    for t,ad,h,p,db in PATLAMALAR:
        koy(D,yan(al(ad,h,lo=170),p,.7),t,db); koy(D,yan(al('shot_03',h*.9,lo=900),p,.5),t,db-8); koy(D,yan(al('cannon_04',h*.88,hi=1100),p*.6,.4),t,db-3)
    # çıtırtı: dalga dalga yanan barut taneleri; tiz cam gibi değil, sıcak
    c=al('fw_02',.82,bas=.19,lo=900,hi=10000); d=al('fw_02',.72,bas=.24,lo=800,hi=8500)[:,::-1]; e=al('fw_03',.8,bas=.42,lo=1200,hi=9000)
    koy(D,yan(c,-.3),.60,-5); koy(D,yan(d,.4),.90,-6.5); koy(D,yan(e,.05),1.08,-9)
    if batis:
        koy(D,yan(al('fw_02',.64,bas=.30,lo=700,hi=7000),-.1),1.55,-10)
        koy(D,son(al('ship_ram_ship_shortened',.92,bas=.35,sure=2.6,lo=260,hi=5200),.8,.4),.30,-9)      # kırılan kalaslar
        koy(D,al('cannon_02',.68,hi=3200),.72,-3); koy(D,al('bang_05',.7,lo=200),.72,-6); koy(D,gum(.8,72,32,.18),.72,-4) # son kızıl patlama gövdeyi içinden yarar
    y=parlat(K,1400,3)+D*10**(1.5/20)
    return bitir(deniz(y,2.6 if batis else 1.7,.50 if batis else .30,2800,-11 if batis else -14),1.9,.97,.9 if batis else .6)
def kucuk(no):
    a,b,h,p=(('bang_09','cannon_04',.88,-.12),('bang_07','cannon_01',.92,.12),('bang_01','cannon_04',.80,0.))[no]; y=np.zeros((int(.85*SR),2))
    koy(y,al('shot_01',.9+.06*no,lo=700),0,-4); koy(y,yan(al(a,h),p,.6),0,-1); koy(y,al(b,h*.86,sure=.5),.003,-4); koy(y,gum(.35,108,50,.06),.002,-5)
    koy(y,son(al('cannon_hit_wall_no_splash',.95,sure=.5),.12,.03),.004,-5)          # tahta
    koy(y,son(al('fw_02',.84-.05*no,bas=.20+.09*no,sure=.42,lo=1000,hi=9500),.14,.08),.06,-6) # kısa çıtırtı
    return bitir(parlat(son(deniz(y,.7,.12,2200,-16),.20,.16),1200,4),1.6,.9,.2)
os.makedirs(CIKTI,exist_ok=True)
for i in range(3): yaz(f'havai_vurus_{i+1}',kucuk(i),4,True)
yaz('havai_patlama',buyuk(False),5); yaz('havai_batis',buyuk(True),5)
