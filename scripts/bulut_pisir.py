#!/usr/bin/env python3
"""Harita kenarı sisinin döşenebilir dokusu: üç boyutlu bulut hacmi güneş ve oyun kamerası yönünde ışınla taranır.
R: ışık (gölge → güneş), G: yoğunluk (karekök ölçekli optik kalınlık), B: ince tül.
Kullanım: bulut_pisir.py client/public/atlas/kenar_bulut.webp"""
import sys, os
import numpy as np
from PIL import Image
N, Z = 640, 44; YUKSEK = .22                         # karo kenarına göre bulut yüksekliği
rng = np.random.default_rng(int(os.environ.get('TOHUM', 11)))
f32 = np.float32
x = ((np.arange(N) + .5) / N).astype(f32); z = ((np.arange(Z) + .5) / Z).astype(f32)

def hucre(n):  # döşenen 3B Worley: 1 hücre merkezinde, 0 uzakta → karnabahar kabarıkları
    nz = max(1, round(n * YUKSEK)) + 1; p = rng.random((nz, n, n, 3)).astype(f32); en = np.full((Z, N, N), 9, f32)
    gx = x * n; ix = np.floor(gx).astype(int); gz = z * n * YUKSEK; iz = np.floor(gz).astype(int)
    for dz in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                a = p[np.ix_((iz + dz) % nz, (ix + dy) % n, (ix + dx) % n)]
                d = (ix + dx - gx)[None, None, :] + a[..., 0]; d *= d
                e = (ix + dy - gx)[None, :, None] + a[..., 1]; d += e * e
                e = (iz + dz - gz)[:, None, None] + a[..., 2]; d += e * e
                np.minimum(en, d, en)
    return 1 - np.clip(np.sqrt(en), 0, 1)
def dalga(alt, us, ust=64):  # döşenen yumuşak 2B gürültü, 0-1
    f = np.fft.fftfreq(N) * N; r = np.hypot(f[:, None], f[None])
    g = np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * np.where((r >= alt) & (r < ust), 1 / np.maximum(r, 1) ** us, 0)))
    return np.clip((g - g.mean()) / g.std() * .22 + .5, 0, 1).astype(f32)
sik = lambda v: np.clip(v, 0, 1)

kutle = dalga(2, 1.9, 24)
w = hucre(5) * .55 + hucre(10) * .29 + hucre(20) * .16
sekil = w * .62 + kutle[None] * .62
tepe = .35 + .65 * sik((kutle - .25) / .5)                                   # yoğun kütle daha yükseğe çıkar
h = z[:, None, None] / tepe[None]
profil = sik(h / .12) * sik((1.05 - h) / .55)
d = sik((sekil - .50) / .34) * profil
ince = hucre(28) * .6 + hucre(56) * .4
d = sik((d - (1 - ince) * .42 * (1 - d * .55)) / .62); del w, sekil, ince     # kenarlar lif lif aşınır
dz = YUKSEK / Z; S = 62.0

def kay(v, kx, ky): return np.roll(v, (round(ky * N), round(kx * N)), (0, 1))
G = np.array([-.52, .42, .80]); G /= np.linalg.norm(G)                        # güneş (x, z, yukarı)
golge = np.zeros_like(d); adim = 1
for k in range(1, 15):                                                        # güneşe doğru optik kalınlık
    yol = adim * k
    for i in range(Z - yol): golge[i] += kay(d[i + yol], -G[0] / G[2] * dz * yol, -G[1] / G[2] * dz * yol)
golge *= dz * S / G[2]
isik = .62 * np.exp(-golge * 1.15) + .38 * np.exp(-golge * .26)               # doğrudan + çok saçılan ışık
ortam = .55 + .45 * z[:, None, None]
K = (.12 / .82, .56 / .82)                                                    # oyun kamerası yönü (yukarı başına kayma)
T = np.ones((N, N), f32); L = np.zeros((N, N), f32); D = np.zeros((N, N), f32)
for i in range(Z - 1, -1, -1):
    di = kay(d[i], -K[0] * dz * i, -K[1] * dz * i) * dz * S * 1.22; li = kay(isik[i], -K[0] * dz * i, -K[1] * dz * i)
    a = 1 - np.exp(-di); L += T * a * (li * .78 + ortam[i] * .22); T *= 1 - a; D += di
L = np.where(T < .999, L / np.maximum(1 - T, 1e-3), 1)
lo, hi = np.percentile(L[T < .5], (1, 99)); L = sik((L - lo) / (hi - lo))
G8 = np.sqrt(sik(D / 5.0)); tul = sik(dalga(3, 1.5, 90) * 1.5 - .25)
Image.fromarray((np.stack([L, G8, tul], -1) * 255).astype(np.uint8)).resize((1024, 1024), Image.BICUBIC).save(sys.argv[1], quality=88, method=6)
print(os.path.getsize(sys.argv[1]) // 1024, 'KB', 'kapalılık', round(float((T < .5).mean()), 2))
