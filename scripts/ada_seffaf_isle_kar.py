#!/usr/bin/env python3
"""
Batık İmparatorluk — Karlı Adalar İçin Kar-Dostu 2.5D Şeffaf Ada İşleyici (v2)
- Kuru kar, gölgeli mavi-beyaz kar, koyu çam ağaçları, granit kayalıklar, mavi arduvaz çatılar,
  beyaz sörf köpüğü, ahşap iskeleler, evler ve tersaneyi %100 net (alpha=255) korur.
- Okyanus üzerine düşen koyu falez gölgelerini ve kopuk köpük parçalarını temizler.
- Dışarıdaki boyalı turkuaz/buz mavisi su halkasını 28px yumuşak erimeyle deniz.js rengine sıfır dikişle bağlar.
"""
import os
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter


def flood_from_border(mask: np.ndarray) -> np.ndarray:
    H, W = mask.shape
    visited = np.zeros((H, W), dtype=bool)
    q = deque()
    for x in range(W):
        if mask[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if mask[H - 1, x]:
            visited[H - 1, x] = True
            q.append((H - 1, x))
    for y in range(H):
        if mask[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if mask[y, W - 1] and not visited[y, W - 1]:
            visited[y, W - 1] = True
            q.append((y, W - 1))
    while q:
        y, x = q.popleft()
        if y > 0 and not visited[y - 1, x] and mask[y - 1, x]:
            visited[y - 1, x] = True
            q.append((y - 1, x))
        if y + 1 < H and not visited[y + 1, x] and mask[y + 1, x]:
            visited[y + 1, x] = True
            q.append((y + 1, x))
        if x > 0 and not visited[y, x - 1] and mask[y, x - 1]:
            visited[y, x - 1] = True
            q.append((y, x - 1))
        if x + 1 < W and not visited[y, x + 1] and mask[y, x + 1]:
            visited[y, x + 1] = True
            q.append((y, x + 1))
    return visited


def keep_main_island_components(core: np.ndarray, arr: np.ndarray, scale: float) -> np.ndarray:
    """Ana ada kütlesini ve gerçek kıyı kayacıklarını korur; kopuk deniz gölgesi/köpük noktalarını siler."""
    H, W = core.shape
    labels = np.zeros((H, W), dtype=np.int32)
    comp_sizes = []
    comp_has_rock = []
    cid = 0
    for y in range(H):
        for x in range(W):
            if core[y, x] and labels[y, x] == 0:
                cid += 1
                q = deque([(y, x)])
                labels[y, x] = cid
                size = 0
                dark_rock = 0
                while q:
                    cy, cx = q.popleft()
                    size += 1
                    pr, pg, pb = arr[cy, cx]
                    # Gerçek kaya/ahşap pikselinde R≈G≈B düşük-orta ve turkuaz doygunluğu azdır
                    if max(pr, pg, pb) < 115.0 and (pb - pr) < 35.0:
                        dark_rock += 1
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < H and 0 <= nx < W and core[ny, nx] and labels[ny, nx] == 0:
                            labels[ny, nx] = cid
                            q.append((ny, nx))
                comp_sizes.append(size)
                comp_has_rock.append(dark_rock)
    if not comp_sizes:
        return core
    max_size = max(comp_sizes)
    min_islet = max(180, int(round(220 * (scale ** 2))))
    keep_ids = set()
    for i, sz in enumerate(comp_sizes):
        if sz == max_size or (sz >= min_islet and comp_has_rock[i] >= max(35, int(sz * 0.14))):
            keep_ids.add(i + 1)
    out = np.isin(labels, list(keep_ids))
    return out


def make_snow_island(src_path: str, dst_webp: str, max_width: int = 3840, quality: int = 90):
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

    # 1) 4 köşeden derin soğuk okyanus + denize düşen falez gölgesini ayır
    cs = max(16, int(round(20 * scale)))
    corners = np.concatenate([
        arr[:cs, :cs].reshape(-1, 3), arr[:cs, -cs:].reshape(-1, 3),
        arr[-cs:, :cs].reshape(-1, 3), arr[-cs:, -cs:].reshape(-1, 3),
    ], axis=0)
    bg = np.median(corners, axis=0)
    dist_bg = np.linalg.norm(arr - bg[None, None, :], axis=2)

    sea_cast_shadow = (r < 26.0) & ((b - r) > 52.0) & ((g - r) > 34.0) & (b < 130.0)
    deep_ocean = (dist_bg < 34.0) | sea_cast_shadow
    visited_deep = flood_from_border(deep_ocean)

    # 2) Kar-dostu sığ su algılama: yüksek turkuaz doygunluğu (G-R>44, B-R>52) sadece gerçek suyu yakalar;
    # gölgeli kar, koyu çam ağaçları, granit kayalıklar, arduvaz çatılar ve parlak buzul kristalleri %100 korunur!
    is_glow_crystal = (b > 202.0) & (g > 188.0) & (r < 130.0)
    is_icy_shallows = ((b - r) > 52.0) & ((g - r) > 44.0) & (b > 112.0) & (g > 100.0) & (r < 142.0) & (~is_glow_crystal)
    water_all = deep_ocean | is_icy_shallows
    visited_all_water = flood_from_border(water_all)

    # Kopuk nokta ve saçakları temizle
    core = keep_main_island_components(~visited_all_water, arr, scale)

    # 3) Kilitli 28px yumuşak dış sığlık erime eğrisi
    core_img = Image.fromarray(core.astype(np.uint8) * 255)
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
    final_alpha = np.where(core, 1.0, water_alpha)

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
        print("Kullanim: python3 scripts/ada_seffaf_isle_kar.py <girdi.jpg> <cikti.webp>")
        sys.exit(1)
    make_snow_island(sys.argv[1], sys.argv[2])
