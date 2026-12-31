# Orka gövdesi. Yalnız şekil; ağ, normal, kapalılık ve dosya yazımı: ../govde_ortak.py
import sys, os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from govde_ortak import *
#        s     ust    alt    yari en
ST=[(0.000,-.004,-.012,.006),(.006,.012,-.026,.020),(.018,.0245,-.037,.032),(.040,.037,-.049,.045),(.070,.0505,-.061,.058),(.105,.065,-.071,.0695),(.150,.081,-.080,.081),(.210,.095,-.089,.0905),(.280,.104,-.096,.0965),
    (.350,.1085,-.101,.0985),(.420,.1085,-.103,.0965),(.490,.1045,-.101,.0905),(.560,.0965,-.094,.0805),(.630,.085,-.083,.067),(.700,.071,-.0685,.051),(.770,.0565,-.053,.0355),(.830,.0455,-.041,.0245),(.885,.0365,-.0315,.0165),(.930,.028,-.024,.0125),(.965,.018,-.016,.011),(1.0,.006,-.006,.006)]
govde=govde_yap(ST)
# Sırt yüzgeci (yetişkin erkek: çok yüksek, dik)
SIRT=catmull([(.392,.075),(.402,.128),(.424,.196),(.451,.262),(.476,.306),(.492,.318),(.5005,.309),(.4985,.268),(.4995,.216),(.507,.160),(.522,.116),(.534,.075)])
# Göğüs yüzgeci: geniş kürek (kök 0,0 · uç v)
GOGUS=catmull([(-.030,-.03),(-.037,.03),(-.044,.085),(-.036,.142),(-.010,.186),(.022,.193),(.047,.166),(.057,.118),(.053,.065),(.040,.02),(.034,-.03)])
# Kuyruk yüzgeci (yarım; v = |z|)
KUY=catmull([(.925,-.02),(.934,.012),(.957,.052),(.984,.098),(1.009,.138),(1.026,.158),(1.034,.156),(1.032,.132),(1.022,.090),(1.020,.050),(1.016,.022),(1.003,.004),(1.003,-.02)])
CK,SK=np.cos(np.radians(38)),np.sin(np.radians(38));CS,SS=np.cos(np.radians(34)),np.sin(np.radians(34))
def sdf(x,y,z):
    az=np.abs(z);d=govde(x,y,z)
    m=(np.abs(x-.46)<.13)&(y>.05)
    d=ek(d,x,y,az,m,lambda x,y,z:kanat(x,y,z,SIRT,.0118*np.clip(1.15-(y-.1)/.30,.35,1),.036),.020)
    def gog(x,y,z):
        a=z-.066;b=-(y+.052);n=a*CK+b*SK;w=a*SK-b*CK           # dışa ve aşağı 38°
        u0=x-.245;v=n*CS+u0*SS;u=u0*CS-n*SS;w=w+.55*np.maximum(v,0)**2
        return kanat(u,v,w,GOGUS,.0125*np.clip(1.1-v/.30,.4,1),.034)
    d=ek(d,x,y,az,(x>.16)&(x<.46)&(y<.02)&(az>.03),gog,.014)
    d=ek(d,x,y,az,x>.88,lambda x,y,z:kanat(x,z,y-.002-.35*z**2,KUY,.0098*np.clip(1.1-z/.20,.35,1),.026),.012)
    return d
def nitelik(x,y,az):
    a=az-.066;b=-(y+.052);nn=a*CK+b*SK;gog=np.clip((nn*CS+(x-.245)*SS-.012)/.18,0,1)*((x>.17)&(x<.46)&(y<.0)&(govde(x,y,az)>.004))
    sirt=np.clip((y-.112)/.205,0,1)*((np.abs(x-.46)<.10)&(govde(x,y,az)>.004))
    kuy=np.clip((az-.012)/.146,0,1)*(x>.915)
    return gog,sirt,kuy
agla(sdf,nitelik)
