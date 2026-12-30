"""Dört seviyenin farkını ızgarayla gösterir (1584 px): bina bölgesi ve kule yeri buradan okunur.
Kullanım: python3 fark.py <s1-s4.jpg klasörü> ...   → <klasör>/fark.png"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
for h in sys.argv[1:]:
    im=[Image.open(f'{h}/s{n}.jpg').convert('RGB').resize((1584,679),Image.LANCZOS) for n in (1,2,3,4)]
    a=[np.asarray(i.filter(ImageFilter.GaussianBlur(2))).astype(float) for i in im]
    d=np.max([np.abs(x-a[0]).max(2) for x in a[1:]],0); m=Image.fromarray(((d>26)*255).astype('uint8')).filter(ImageFilter.MedianFilter(5))
    e=np.asarray(m.filter(ImageFilter.MaxFilter(3))).astype(int)-np.asarray(m).astype(int)>0
    o=np.asarray(im[3]).copy(); o[e]=(255,0,200); o=Image.fromarray(o); c=ImageDraw.Draw(o)
    for x in range(0,1584,100): c.line([(x,0),(x,679)],fill=(255,255,255) if x%500==0 else (150,170,190)); c.text((x+2,2),str(x),fill=(255,255,0))
    for y in range(0,679,100): c.line([(0,y),(1584,y)],fill=(150,170,190)); c.text((2,y+2),str(y),fill=(255,255,0))
    o.save(f'{h}/fark.png')
