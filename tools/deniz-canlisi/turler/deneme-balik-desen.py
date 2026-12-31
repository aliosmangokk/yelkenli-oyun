# Gümüş karın, sırtla karın arasında mavi-gri geçiş kuşağı
import sys, os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from desen_ortak import *
KARIN=cat([(-.03,-.12),(-.03,.40),(.05,.44),(.15,.43),(.30,.42),(.50,.43),(.70,.46),(.88,.52),(.96,.56),(1.08,.50),(1.08,-.12)])
KUSAK=cat([(-.03,.30),(-.03,.52),(.05,.60),(.20,.60),(.45,.59),(.70,.62),(.90,.70),(1.08,.72),(1.08,.30)])
yaz(sd(KARIN),sd(KUSAK))
