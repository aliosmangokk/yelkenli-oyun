# Hattı sınamak için iri orkinos: yana sallanan kuyruk, dik hilal yüzgeç. Yeni balığa başlarken bu dosya kopyalanır.
import sys, os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from govde_ortak import *
#    s     ust    alt    yari en
ST=[(0.000,.000,-.008,.005),(.020,.018,-.026,.017),(.060,.042,-.050,.034),(.120,.070,-.076,.052),(.200,.096,-.100,.067),(.300,.114,-.116,.076),(.400,.118,-.119,.077),(.500,.110,-.111,.070),(.600,.091,-.093,.057),
    (.700,.066,-.068,.040),(.780,.044,-.045,.027),(.850,.026,-.027,.018),(.905,.0145,-.015,.0125),(.945,.012,-.012,.0085),(1.0,.008,-.008,.005)]
govde=govde_yap(ST)
SIRT=catmull([(.400,.085),(.412,.140),(.440,.196),(.474,.236),(.490,.232),(.486,.190),(.500,.150),(.530,.118),(.548,.085)])
ARKA=catmull([(.560,.070),(.585,.120),(.622,.176),(.652,.212),(.660,.205),(.648,.165),(.646,.125),(.655,.090),(.665,.055)])  # ikinci sırt ve alt yüzgeç (ayna)
GOGUS=catmull([(-.020,-.02),(-.018,.04),(.000,.10),(.028,.155),(.048,.178),(.050,.165),(.042,.11),(.034,.05),(.026,-.02)])
KUY=catmull([(.925,-.01),(.946,.028),(.975,.088),(1.012,.150),(1.045,.190),(1.054,.188),(1.036,.140),(1.018,.085),(1.008,.035),(1.004,-.01)])  # hilal, yarım; v = |y|
CK,SK=np.cos(np.radians(28)),np.sin(np.radians(28))
def sdf(x,y,z):
    az=np.abs(z);d=govde(x,y,z)
    d=ek(d,x,y,az,(np.abs(x-.47)<.12)&(y>.05),lambda x,y,z:kanat(x,y,z,SIRT,.0075,.030),.014)
    d=ek(d,x,y,az,(np.abs(x-.61)<.10)&(np.abs(y)>.03),lambda x,y,z:kanat(x,np.abs(y),z,ARKA,.0065,.026),.012)
    def gog(x,y,z): a=z-.058;b=-(y+.020);n=a*CK+b*SK;w=a*SK-b*CK;return kanat(x-.265-n*.35,n,w,GOGUS,.0070,.026)
    d=ek(d,x,y,az,(x>.20)&(x<.42)&(y<.04)&(az>.03),gog,.010)
    return ek(d,x,y,az,x>.88,lambda x,y,z:kanat(x,np.abs(y),z,KUY,.0075,.022),.010)
def nitelik(x,y,az):
    dis=govde(x,y,az)>.004;a=az-.058;b=-(y+.020)
    return np.clip((a*CK+b*SK-.012)/.16,0,1)*((x>.20)&(x<.42)&(y<.03)&dis),np.clip((y-.118)/.115,0,1)*((np.abs(x-.47)<.10)&dis),np.clip((np.abs(y)-.014)/.17,0,1)*(x>.915)
agla(sdf,nitelik)
