# Orka deseni: beyaz karın ve göz lekesi, gri eyer
import sys, os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from desen_ortak import *
BEYAZ=cat([(-.03,-.12),(-.03,.47),(0,.47),(.03,.45),(.06,.42),(.09,.375),(.12,.31),(.16,.25),(.20,.205),(.245,.19),(.29,.235),(.34,.245),(.40,.205),(.46,.165),(.52,.165),(.563,.205),(.60,.29),(.64,.385),(.69,.475),(.735,.522),(.766,.532),(.752,.495),(.717,.425),(.685,.345),(.668,.26),(.672,.19),(.71,.135),(.76,.10),(.82,.075),(.87,.04),(.885,-.12)])
t=np.linspace(0,2*np.pi,48,endpoint=False);c,s=np.cos(t),np.sin(t);en=.0155*(1+.22*c);rx=.043*c;ry=en*s;a=np.radians(11)
GOZ=np.stack([.142+rx*np.cos(a)-ry*np.sin(a),.625+(rx*np.sin(a)+ry*np.cos(a))/K],1)
EYER=cat([(.538,1.12),(.532,.94),(.545,.81),(.573,.705),(.604,.655),(.626,.68),(.622,.76),(.636,.85),(.662,.93),(.69,1.12)])
yaz(np.maximum(sd(BEYAZ),sd(GOZ)),sd(EYER))
