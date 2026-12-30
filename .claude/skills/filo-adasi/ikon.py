"""Panelin küçük resimleri: ada (filo_panel.webp) ve dört binanın dört seviyesi (filo_ikon_<bina><seviye>.webp).
Kullanım: python3 ikon.py <client/public/<harita>/> <yamalar.json> <önizleme.jpg> bina=x,y,en ...
DENIZ=r,g,b KARA=<kaynak>/kara_filo.png KIRP=<filo_satir.json>: paneldeki açık deniz oyundaki denizin rengine taşınır (kıyı rengi kalır).
x,y: binanın ortası, en: kesit eni (adanın görünen resmine oran). Baharat: kamp=.295,.66,.20 dokumhane=.345,.38,.12 tersane=.452,.475,.15 pazar=.50,.32,.17"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
B, K, ON = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
C = {p.split('=')[0]: tuple(map(float, p.split('=')[1].split(','))) for p in sys.argv[4:]}
ada = Image.open(B + 'filo.webp').convert('RGBA'); W, H = ada.size
taban = Image.alpha_composite(Image.new('RGBA', (W, H), (12, 52, 64, 255)), ada)
panel = ada.convert('RGB').resize((1280, round(1280 * H / W)), Image.LANCZOS)
if os.environ.get('DENIZ'):
    kx, ky, kw, kh = json.load(open(os.environ['KIRP']))['ada']['kirp']; m = Image.open(os.environ['KARA']).convert('L'); q = m.width; ust = (q - m.height) / 2  # kirp karelenmiş resme göre, alttan
    m = m.crop((round(kx * q), round((1 - ky - kh) * q - ust), round((kx + kw) * q), round((1 - ky) * q - ust))).resize(panel.size).point(lambda v: 255 if v > 127 else 0)
    genis = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(9)); su = 1 - np.asarray(genis, float)[..., None] / 255
    a = np.asarray(panel, float); eski = np.median(np.concatenate([a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3)]), 0); yeni = np.array([float(v) for v in os.environ['DENIZ'].split(',')])
    panel = Image.fromarray(np.clip(a + (yeni - eski) * su, 0, 255).astype('uint8'))
panel.save(B + 'filo_panel.webp', quality=82, method=6)
tablo = Image.new('RGB', (4 * 370, len(C) * 250))
for r, (b, (cx, cy, en)) in enumerate(C.items()):
    for sv in range(1, 5):
        t = taban.copy()
        if sv > 1:
            u, v, w, h = K[b][str(sv)]; y = Image.open(f'{B}filo_{b}{sv}.webp').convert('RGBA').resize((round(w * W), round(h * H)), Image.LANCZOS)
            t.alpha_composite(y, (round(u * W), round(v * H)))
        gw = en * W; gh = gw * 2 / 3; x0 = cx * W - gw / 2; y0 = cy * H - gh / 2
        k = t.crop((round(x0), round(y0), round(x0 + gw), round(y0 + gh))).resize((360, 240), Image.LANCZOS).convert('RGB')
        k.save(f'{B}filo_ikon_{b}{sv}.webp', quality=80, method=6); tablo.paste(k, ((sv - 1) * 370, r * 250))
tablo.save(ON, quality=85)
