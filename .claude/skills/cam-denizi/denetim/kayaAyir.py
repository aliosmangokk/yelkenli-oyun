#!/usr/bin/env python3
"""Baharat kayalığından iki farklı küçük küme çıkarır (haritada aynı küme yan yana tekrar etmesin). Büyütme yok, asıl piksel.
Kullanım: python3 kayaAyir.py  (depo kökünden)"""
import numpy as np
from PIL import Image
K = '.claude/skills/cam-denizi/kaynak/baharat/'
im = Image.open(K + 'ada_kayalar.webp').convert('RGB'); S = im.width / 480
TAS = dict(ustsol=(133, 130, 65), ustsag=(312, 118, 60), orta=(222, 220, 75), sol=(95, 262, 60), sag=(398, 233, 60), alt=(318, 325, 75), altsol=(152, 380, 85), resif=(228, 305, 62))
def ayir(ad, tut, mx, my, yari):
    kutu = [round((mx - yari) * S), round((my - yari) * S), round((mx + yari) * S), round((my + yari) * S)]
    n = kutu[2] - kutu[0]; tuval = Image.new('RGB', (n, n), (20, 62, 74)); tuval.paste(im, (-kutu[0], -kutu[1])); a = np.asarray(tuval).astype(np.float32)
    y, x = np.mgrid[0:n, 0:n].astype(np.float32); x = (x + kutu[0]) / S; y = (y + kutu[1]) / S
    u = {k: np.hypot(x - c[0], y - c[1]) / c[2] for k, c in TAS.items()}
    ic = np.min([u[k] for k in tut], 0); dis = np.min([v for k, v in u.items() if k not in tut], 0)
    g = np.clip((dis - ic) / .22 + .5, 0, 1) * np.clip((1.42 - ic) / .42, 0, 1); g = (g * g * (3 - 2 * g))[..., None]
    Image.fromarray((a * g + np.array([20, 62, 74], np.float32) * (1 - g)).astype('uint8')).save(K + f'ada_{ad}.webp', quality=93, method=5); print(ad, n)
ayir('kaya_ikiz', ['ustsag', 'sag'], 355, 172, 145)
ayir('kaya_dip', ['altsol', 'sol'], 125, 322, 158)
