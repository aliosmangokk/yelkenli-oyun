#!/usr/bin/env python3
"""
Batık İmparatorluk — Kilitli 2.5D Pirate Storm × Windward Şeffaf Ada İşleyici
Kuru kumsal, beyaz sörf, iskele, AoE4 yapıları ve palmiyeleri %100 net (alpha=255) tutar;
dışarıdaki boyalı turkuaz su halkasını 28px yumuşak kademeli erimeyle canlı deniz.js rengine sıfır dikişle bağlar.
"""
import os
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter


def make_invisible_seam_island(src_path: str, dst_webp: str, max_width: int = 3840, quality: int = 90):
    im = Image.open(src_path).convert("RGB")
    w, h = im.size
    trim = max(4, int(round(6 * (w / 1376.0))))
    im = im.crop((trim, trim, w - trim, h - trim))
    if max_width and im.size[0] > max_width:
        nh = int(round(im.size[1] * (max_width / im.size[0])))
        im = im.resize((max_width, nh), Image.Resampling.LANCZOS)
    arr = np.asarray(im, dtype=np.float32)
    H, W, _ = arr.shape
    scale = max(1.0, W / 1376.0)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # 1) 4 köşeden derin okyanus arka plan rengini bul ve flood-fill ile ayır
    cs = max(16, int(round(20 * scale)))
    corners = np.concatenate([
        arr[:cs, :cs].reshape(-1, 3), arr[:cs, -cs:].reshape(-1, 3),
        arr[-cs:, :cs].reshape(-1, 3), arr[-cs:, -cs:].reshape(-1, 3),
    ], axis=0)
    bg = np.median(corners, axis=0)
    dist_bg = np.linalg.norm(arr - bg[None, None, :], axis=2)

    deep_ocean = dist_bg < 34.0
    visited_deep = np.zeros((H, W), dtype=bool)
    q = deque()
    for x in range(W):
        if deep_ocean[0, x]: visited_deep[0, x] = True; q.append((0, x))
        if deep_ocean[H - 1, x]: visited_deep[H - 1, x] = True; q.append((H - 1, x))
    for y in range(H):
        if deep_ocean[y, 0]: visited_deep[y, 0] = True; q.append((y, 0))
        if deep_ocean[y, W - 1]: visited_deep[y, W - 1] = True; q.append((y, W - 1))
    while q:
        y, x = q.popleft()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < H and 0 <= nx < W and not visited_deep[ny, nx] and deep_ocean[ny, nx]:
                visited_deep[ny, nx] = True
                q.append((ny, nx))

    # 2) Kuru kara + sörf köpüğü + iskele çekirdeği (%100 net alpha=255)
    max_rgb = np.maximum(np.maximum(r, g), b)
    is_blue_water = (b > r + 8.0) & (max_rgb > 38.0)
    is_aqua_water = (b > 105.0) & (g > r + 12.0) & (b > r - 4.0)
    water_all = (is_blue_water | is_aqua_water) & (~((max_rgb < 135.0) & (r >= b - 12.0)))

    visited_all_water = np.zeros((H, W), dtype=bool)
    q2 = deque()
    for x in range(W):
        if water_all[0, x]: visited_all_water[0, x] = True; q2.append((0, x))
        if water_all[H - 1, x]: visited_all_water[H - 1, x] = True; q2.append((H - 1, x))
    for y in range(H):
        if water_all[y, 0]: visited_all_water[y, 0] = True; q2.append((y, 0))
        if water_all[y, W - 1]: visited_all_water[y, W - 1] = True; q2.append((y, W - 1))
    while q2:
        y, x = q2.popleft()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < H and 0 <= nx < W and not visited_all_water[ny, nx] and water_all[ny, nx]:
                visited_all_water[ny, nx] = True
                q2.append((ny, nx))

    # 3) Kilitli 28px (çözünürlüğe orantılı) yumuşak dış turkuaz erime eğrisi
    # Büyük 4K görüntülerde hız ve bellek için blur işlemini 1/scale ölçeğinde hesaplayıp pürüzsüz büyütür
    core_img = Image.fromarray((~visited_all_water).astype(np.uint8) * 255)
    non_deep_img = Image.fromarray((~visited_deep).astype(np.uint8) * 255)
    if scale > 1.25:
        bw = max(64, int(round(W / scale)))
        bh = max(64, int(round(H / scale)))
        c_sm = core_img.resize((bw, bh), Image.Resampling.BILINEAR)
        nd_sm = non_deep_img.resize((bw, bh), Image.Resampling.BILINEAR)
        near_glow = np.asarray(c_sm.filter(ImageFilter.GaussianBlur(radius=11.0)).resize((W, H), Image.Resampling.BILINEAR), dtype=np.float32) / 255.0
        wide_glow = np.asarray(c_sm.filter(ImageFilter.GaussianBlur(radius=28.0)).resize((W, H), Image.Resampling.BILINEAR), dtype=np.float32) / 255.0
        non_deep_soft = np.asarray(nd_sm.filter(ImageFilter.GaussianBlur(radius=16.0)).resize((W, H), Image.Resampling.BILINEAR), dtype=np.float32) / 255.0
    else:
        near_glow = np.asarray(core_img.filter(ImageFilter.GaussianBlur(radius=11.0)), dtype=np.float32) / 255.0
        wide_glow = np.asarray(core_img.filter(ImageFilter.GaussianBlur(radius=28.0)), dtype=np.float32) / 255.0
        non_deep_soft = np.asarray(non_deep_img.filter(ImageFilter.GaussianBlur(radius=16.0)), dtype=np.float32) / 255.0

    water_alpha = (np.clip(near_glow * 1.15 + wide_glow * 0.72, 0.0, 1.0) ** 1.35) * non_deep_soft
    final_alpha = np.where(~visited_all_water, 1.0, water_alpha)

    alpha_u8 = np.clip(final_alpha * 255.0, 0, 255).astype(np.uint8)
    alpha_u8 = np.where(alpha_u8 < 6, 0, alpha_u8)

    rgba = np.dstack([arr.astype(np.uint8), alpha_u8])
    out = Image.fromarray(rgba)
    pad = int(round(12 * scale))
    bbox = out.getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        out = out.crop((max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)))

    os.makedirs(os.path.dirname(dst_webp), exist_ok=True)
    out.save(dst_webp, format="WEBP", quality=quality, method=5)
    print(f"OK {os.path.basename(dst_webp)}: {out.size[0]}x{out.size[1]}, {os.path.getsize(dst_webp) // 1024} KB")
    return out.size


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Kullanim: python3 scripts/ada_seffaf_isle.py <girdi.jpg> <cikti.webp>")
        sys.exit(1)
    make_invisible_seam_island(sys.argv[1], sys.argv[2])
