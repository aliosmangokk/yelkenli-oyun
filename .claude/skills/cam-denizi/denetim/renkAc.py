"""Endülüs bahçe adalarının kendi rengini belirginleştirir (yalnız o rengin pikselleri; taş, çatı ve deniz değişmez).
Depo kökünden: S=<geçici klasör> python3 .claude/skills/cam-denizi/denetim/renkAc.py   (cv2 gerekir; ilk çalışmada aslını S/asil'a yedekler, hep oradan okur)"""
import cv2, os, shutil, numpy as np
S = os.environ['S']; K = '.claude/skills/cam-denizi/kaynak/endulus/'; os.makedirs(S + '/asil', exist_ok=True)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def ac(ad, secim, hedef, guc, ic=0):  # ic: kıyı kayalarını dışarıda bırakan içe çekme (px)
    asil = f'{S}/asil/ada_{ad}.webp'
    if not os.path.exists(asil): shutil.copy(K + f'ada_{ad}.webp', asil)
    im = cv2.imread(asil).astype(np.float32); b, g, r = cv2.split(im)
    kara = cv2.resize(cv2.imread(K + f'kara_{ad}.png', 0), im.shape[1::-1]).astype(np.float32) / 255
    if ic: kara = cv2.GaussianBlur(cv2.erode(kara, np.ones((ic, ic))), (0, 0), ic / 6)
    w = secim(r, g, b) * kara; w = cv2.GaussianBlur(w, (0, 0), 1.6) * guc
    par = (.3 * r + .59 * g + .11 * b)[..., None]; h = np.array(hedef[::-1], np.float32)
    boya = h * (par / (.3 * hedef[0] + .59 * hedef[1] + .11 * hedef[2]))
    cv2.imwrite(K + f'ada_{ad}.webp', (im * (1 - w[..., None]) + boya * w[..., None]).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 95])
    print(ad, 'boyanan oran', round(float((w > .1).mean()), 3))
ac('badem', lambda r, g, b: sm(-3, 7, r - g) * sm(-15, -3, b - g) * sm(110, 160, r), (240, 146, 176), .62, 190)
ac('tuzla', lambda r, g, b: sm(8, 24, r - g) * sm(-20, -8, b - g) * sm(105, 150, r), (238, 146, 152), .6, 90)
ac('lavanta', lambda r, g, b: sm(6, 20, b - g) * sm(-8, 4, r - g), (142, 92, 190), .6)  # canlı mor kalsın: soluk, tozlu tonu kullanıcı istemedi
ac('portakal', lambda r, g, b: sm(78, 112, r - b) * sm(6, 24, r - g) * sm(115, 160, r) * sm(12, 40, g - b), (250, 140, 30), .75, 200)
