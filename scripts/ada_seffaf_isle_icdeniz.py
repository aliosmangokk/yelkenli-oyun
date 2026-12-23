#!/usr/bin/env python3
"""
Batık İmparatorluk — 1:1 Dağ Çevreli İç Deniz (Caldera) Şeffaf İşleyici
Dış 4 kenardaki orman dağlarını, yapıları, şelaleleri ve köprüleri %100 katı (alpha=255) tutar;
içerideki büyük turkuaz/petrol-mavi denizi ve geniş koyları yumuşak kıyı erimesiyle canlı deniz.js'e bağlar.
"""
import os
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter


def make_inland_sea_map(src_path: str, dst_webp: str, max_size: int = 3840, quality: int = 88):
    im = Image.open(src_path).convert("RGB")
    w, h = im.size
    trim = max(4, int(round(6 * (w / 2048.0))))
    im = im.crop((trim, trim, w - trim, h - trim))
    if max_size and max(im.size) > max_size:
        ratio = max_size / float(max(im.size))
        im = im.resize((int(round(im.size[0] * ratio)), int(round(im.size[1] * ratio))), Image.Resampling.LANCZOS)

    arr = np.asarray(im, dtype=np.float32)
    H, W, _ = arr.shape
    scale = max(1.0, W / 1376.0)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # İç deniz suyu tespiti (yeşil yağmur ormanı G >> B olduğu için ormana dokunmaz; mavi-turkuaz suyu yakalar)
    # 1/4 ölçekte bağlı bileşen analizi → hızlı (<0.3 sn) ve küçük turkuaz tenteleri yanlışlıkla delmez!
    sw = max(128, W // 4)
    sh = max(128, H // 4)
    sm = np.asarray(im.resize((sw, sh), Image.Resampling.BILINEAR), dtype=np.float32)
    sr, sg, sb = sm[:, :, 0], sm[:, :, 1], sm[:, :, 2]
    smax = np.maximum(np.maximum(sr, sg), sb)

    is_teal_sea = (sb > sr + 14.0) & (sg > sr + 8.0) & (sb > 52.0) & (smax > 60.0) & (~((sg > sb + 16.0) & (sr > 45.0)))
    is_deep_blue = (sb > sr + 20.0) & (sb > sg - 18.0) & (sb > 48.0)
    water_sm = is_teal_sea | is_deep_blue

    # Bağlı bileşenlerden yalnızca gerçek deniz/lagün alanlarını (> %0.35 alan) seç
    visited = np.zeros((sh, sw), dtype=bool)
    keep_water_sm = np.zeros((sh, sw), dtype=bool)
    min_area = int(sw * sh * 0.0035)
    total_water_px = 0
    for y in range(sh):
        for x in range(sw):
            if water_sm[y, x] and not visited[y, x]:
                comp = []
                q = deque([(y, x)])
                visited[y, x] = True
                while q:
                    cy, cx = q.popleft()
                    comp.append((cy, cx))
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < sh and 0 <= nx < sw and not visited[ny, nx] and water_sm[ny, nx]:
                            visited[ny, nx] = True
                            q.append((ny, nx))
                if len(comp) >= min_area:
                    total_water_px += len(comp)
                    for cy, cx in comp:
                        keep_water_sm[cy, cx] = True

    water_pct = (total_water_px / float(sw * sh)) * 100.0

    # Kara çekirdeği = 1.0, iç deniz = 0.0; kıyı boyunca 18px yumuşak sığlık erimesi
    land_sm = (~keep_water_sm).astype(np.uint8) * 255
    land_img = Image.fromarray(land_sm)
    # Kıyıyı hafifçe koru + yumuşak geçiş eğrisi
    near_soft = np.asarray(land_img.filter(ImageFilter.GaussianBlur(radius=3.0)).resize((W, H), Image.Resampling.BILINEAR), dtype=np.float32) / 255.0
    wide_soft = np.asarray(land_img.filter(ImageFilter.GaussianBlur(radius=8.5)).resize((W, H), Image.Resampling.BILINEAR), dtype=np.float32) / 255.0

    # Tam çözünürlükte kara/su maskesiyle karayı %100 keskin tut, su içine doğru yumuşak erit
    land_hi = np.asarray(land_img.resize((W, H), Image.Resampling.BILINEAR), dtype=np.float32) / 255.0
    water_edge_alpha = np.clip(near_soft * 1.05 + wide_soft * 0.45, 0.0, 1.0) ** 1.4
    final_alpha = np.where(land_hi > 0.55, 1.0, water_edge_alpha)

    alpha_u8 = np.clip(final_alpha * 255.0, 0, 255).astype(np.uint8)
    alpha_u8 = np.where(alpha_u8 < 8, 0, alpha_u8)

    rgba = np.dstack([arr.astype(np.uint8), alpha_u8])
    out = Image.fromarray(rgba)
    os.makedirs(os.path.dirname(dst_webp), exist_ok=True)
    out.save(dst_webp, format="WEBP", quality=quality, method=5)
    print(f"OK {os.path.basename(dst_webp)}: {out.size[0]}x{out.size[1]}, {os.path.getsize(dst_webp)//1024} KB | ic_deniz={water_pct:.1f}%")
    return out.size


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Kullanim: python3 scripts/ada_seffaf_isle_icdeniz.py <girdi.jpg> <cikti.webp>")
        sys.exit(1)
    make_inland_sea_map(sys.argv[1], sys.argv[2])
