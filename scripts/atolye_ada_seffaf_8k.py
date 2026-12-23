#!/usr/bin/env python3
"""
Batık İmparatorluk — Map 3–7 Bağımsız Atölye 21:9 8K Şeffaf Ada İşleyici & 2. Katman Köprü Kesici
- Mevcut scripts/ada_seffaf_isle.py dosyasına DOKUNMAZ.
- Google Flow Ultra (Nano Banana 3 · 21:9) çıktısını gerçek 8K (max_width=7680) veya
  seçilen yüksek çözünürlüğe çıkarır (girdi < 4200px ise yerel Upscayl 4x kullanır).
- Yalnız dış kenarlara bağlı flood-fill ile okyanusu ve sığ kıyı şeridini temizler;
  kuru kara içindeki turkuaz çini kubbeler, mavi tenteler veya bazalt kayalar ASLA delinmez.
"""
import os
import sys
import shutil
import subprocess
import tempfile
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

UPSCAYL_BIN = "/Applications/Upscayl.app/Contents/Resources/bin/upscayl-bin"


def ensure_8k_source(src_path: str, target_width: int = 7680) -> Image.Image:
    im = Image.open(src_path).convert("RGB")
    w, h = im.size
    if w < 4200 and os.path.exists(UPSCAYL_BIN):
        with tempfile.TemporaryDirectory(prefix="atolye8k_") as tmpd:
            up_out = os.path.join(tmpd, "up.png")
            cmd = [UPSCAYL_BIN, "-i", src_path, "-o", up_out, "-n", "upscayl-standard-4x", "-s", "4"]
            res = subprocess.run(cmd, capture_output=True, text=True)
            if res.returncode == 0 and os.path.exists(up_out):
                im = Image.open(up_out).convert("RGB")
                w, h = im.size
    trim = max(4, int(round(6 * (w / 1376.0))))
    if w > trim * 4 and h > trim * 4:
        im = im.crop((trim, trim, w - trim, h - trim))
    if target_width and im.size[0] != target_width:
        nh = int(round(im.size[1] * (target_width / float(im.size[0]))))
        im = im.resize((target_width, nh), Image.Resampling.LANCZOS)
        if w < target_width:
            im = im.filter(ImageFilter.UnsharpMask(radius=1.15, percent=45, threshold=2))
    return im


def _edge_flood_fill(mask_bool: np.ndarray) -> np.ndarray:
    H, W = mask_bool.shape
    visited = np.zeros((H, W), dtype=bool)
    q = deque()
    for x in range(W):
        if mask_bool[0, x] and not visited[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if mask_bool[H - 1, x] and not visited[H - 1, x]:
            visited[H - 1, x] = True
            q.append((H - 1, x))
    for y in range(H):
        if mask_bool[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if mask_bool[y, W - 1] and not visited[y, W - 1]:
            visited[y, W - 1] = True
            q.append((y, W - 1))
    while q:
        y, x = q.popleft()
        if y > 0 and mask_bool[y - 1, x] and not visited[y - 1, x]:
            visited[y - 1, x] = True
            q.append((y - 1, x))
        if y + 1 < H and mask_bool[y + 1, x] and not visited[y + 1, x]:
            visited[y + 1, x] = True
            q.append((y + 1, x))
        if x > 0 and mask_bool[y, x - 1] and not visited[y, x - 1]:
            visited[y, x - 1] = True
            q.append((y, x - 1))
        if x + 1 < W and mask_bool[y, x + 1] and not visited[y, x + 1]:
            visited[y, x + 1] = True
            q.append((y, x + 1))
    return visited


def make_8k_transparent_island(
    src_path: str,
    dst_webp: str,
    target_width: int = 7680,
    quality: int = 88,
    save_8k_master_jpg: str = None,
    arch_water_boxes: list = None,
):
    im = ensure_8k_source(src_path, target_width=target_width)
    if save_8k_master_jpg:
        os.makedirs(os.path.dirname(save_8k_master_jpg), exist_ok=True)
        im.save(save_8k_master_jpg, format="JPEG", quality=93)

    W, H = im.size
    # Flood-fill'i 1/4 ölçekte çalıştır (~0.25 sn @ 8K!) — sıfır gecikme, pürüzsüz kenar
    sw = max(256, W // 4)
    sh = max(128, H // 4)
    sm = np.asarray(im.resize((sw, sh), Image.Resampling.BILINEAR), dtype=np.float32)
    sr, sg, sb = sm[:, :, 0], sm[:, :, 1], sm[:, :, 2]

    # 1) 4 köşeden petrol-turkuaz derin okyanus arka plan rengini bul
    cs = max(12, int(round(20 * (sw / 1376.0))))
    corners = np.concatenate([
        sm[:cs, :cs].reshape(-1, 3),
        sm[:cs, -cs:].reshape(-1, 3),
        sm[-cs:, :cs].reshape(-1, 3),
        sm[-cs:, -cs:].reshape(-1, 3),
    ], axis=0)
    bg = np.median(corners, axis=0)
    dist_bg = np.linalg.norm(sm - bg[None, None, :], axis=2)

    deep_ocean_sm = dist_bg < 36.0
    visited_deep_sm = _edge_flood_fill(deep_ocean_sm)

    # 2) Kıyı sığlığı + derin deniz (yalnız dış kenarlardan bağlı — kuru kara içi ASLA delinmez!)
    max_rgb = np.maximum(np.maximum(sr, sg), sb)
    is_blue_water = (sb > sr + 9.0) & (max_rgb > 36.0)
    is_aqua_water = (sb > 100.0) & (sg > sr + 12.0) & (sb > sr - 4.0)
    # Koyu bazalt kayaları (Map 6) veya saf Santorini kobalt-mavi kubbeleri (b - g > 34, b - r > 65) su sanma:
    dark_rock = (max_rgb < 120.0) & (sr >= sb - 12.0)
    cobalt_dome = (sb > sg + 34.0) & (sb > sr + 65.0) & (dist_bg > 38.0)
    water_all_sm = (deep_ocean_sm | is_blue_water | is_aqua_water) & (~dark_rock) & (~cobalt_dome)
    visited_all_sm = _edge_flood_fill(water_all_sm)

    # Opsiyonel: kapalı kemer gözlerindeki (su kemeri / taş köprü delikleri) bariz mavi-turkuaz suyu da aç
    if arch_water_boxes:
        arch_water = (sb > sr + 15.0) & (sg > sr + 8.0) & (max_rgb > 42.0) & (~dark_rock)
        for (u0, v0, u1, v1) in arch_water_boxes:
            x0, x1 = max(0, int(u0 * sw)), min(sw, int(u1 * sw))
            y0, y1 = max(0, int(v0 * sh)), min(sh, int(v1 * sh))
            visited_all_sm[y0:y1, x0:x1] |= arch_water[y0:y1, x0:x1]
            visited_deep_sm[y0:y1, x0:x1] |= arch_water[y0:y1, x0:x1]

    # 3) Kilitli yumuşak kıyı erimesi (28px @ 1376 ölçeğine orantılı)
    sm_scale = sw / 1376.0
    core_img = Image.fromarray((~visited_all_sm).astype(np.uint8) * 255)
    non_deep_img = Image.fromarray((~visited_deep_sm).astype(np.uint8) * 255)

    r_near = max(2.0, 11.0 * sm_scale)
    r_wide = max(4.0, 26.0 * sm_scale)
    r_nd = max(3.0, 15.0 * sm_scale)

    near_glow = np.asarray(
        core_img.filter(ImageFilter.GaussianBlur(radius=r_near)).resize((W, H), Image.Resampling.BILINEAR),
        dtype=np.float32,
    ) / 255.0
    wide_glow = np.asarray(
        core_img.filter(ImageFilter.GaussianBlur(radius=r_wide)).resize((W, H), Image.Resampling.BILINEAR),
        dtype=np.float32,
    ) / 255.0
    non_deep_soft = np.asarray(
        non_deep_img.filter(ImageFilter.GaussianBlur(radius=r_nd)).resize((W, H), Image.Resampling.BILINEAR),
        dtype=np.float32,
    ) / 255.0

    # Tam çözünürlükte kara/su geçişi
    core_hi = np.asarray(core_img.resize((W, H), Image.Resampling.BILINEAR), dtype=np.float32) / 255.0
    water_alpha = (np.clip(near_glow * 1.15 + wide_glow * 0.72, 0.0, 1.0) ** 1.35) * non_deep_soft
    final_alpha = np.where(core_hi > 0.55, 1.0, water_alpha)

    alpha_u8 = np.clip(final_alpha * 255.0, 0, 255).astype(np.uint8)
    alpha_u8 = np.where(alpha_u8 < 6, 0, alpha_u8)

    arr_u8 = np.asarray(im, dtype=np.uint8)
    rgba = np.dstack([arr_u8, alpha_u8])
    out = Image.fromarray(rgba)

    pad = int(round(12 * (W / 1376.0)))
    bbox = out.getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        out = out.crop((max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)))

    os.makedirs(os.path.dirname(dst_webp), exist_ok=True)
    out.save(dst_webp, format="WEBP", quality=quality, method=4)
    print(f"OK {os.path.basename(dst_webp)}: {out.size[0]}x{out.size[1]}, {os.path.getsize(dst_webp) // 1024} KB (bg={bg.round(1).tolist()})")
    return out.size


def extract_bridge_overlay(base_webp: str, dst_ust_webp: str, boxes: list):
    """
    2. Katman köprü üstü çıkarıcı:
    boxes: [[u0, v0, u1, v1], ...] normalize (0..1) köprü üstü kırpma kutuları.
    Yalnızca kutular içindeki katı (alpha >= 180) ve açık-su olmayan köprü piksellerini korur.
    """
    im = Image.open(base_webp).convert("RGBA")
    arr = np.asarray(im, dtype=np.uint8).copy()
    H, W, _ = arr.shape
    keep = np.zeros((H, W), dtype=bool)
    for (u0, v0, u1, v1) in boxes:
        x0 = max(0, int(round(u0 * W)))
        x1 = min(W, int(round(u1 * W)))
        y0 = max(0, int(round(v0 * H)))
        y1 = min(H, int(round(v1 * H)))
        keep[y0:y1, x0:x1] = True

    r = arr[:, :, 0].astype(np.float32)
    g = arr[:, :, 1].astype(np.float32)
    b = arr[:, :, 2].astype(np.float32)
    a = arr[:, :, 3]
    is_water = (b > r + 14.0) & (g > r + 8.0) & (a < 245)
    valid = keep & (a >= 160) & (~is_water)
    arr[~valid, 3] = 0

    out = Image.fromarray(arr)
    os.makedirs(os.path.dirname(dst_ust_webp), exist_ok=True)
    out.save(dst_ust_webp, format="WEBP", quality=88, method=4)
    print(f"OK UST {os.path.basename(dst_ust_webp)}: {W}x{H}, {os.path.getsize(dst_ust_webp) // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Kullanim: python3 scripts/atolye_ada_seffaf_8k.py <girdi> <cikti.webp> [target_width=7680]")
        print("   veya:  python3 scripts/atolye_ada_seffaf_8k.py --ust <ada.webp> <kopru_ust.webp> u0,v0,u1,v1 ...")
        sys.exit(1)
    if sys.argv[1] == "--ust":
        boxes = [[float(x) for x in s.split(",")] for s in sys.argv[4:]]
        extract_bridge_overlay(sys.argv[2], sys.argv[3], boxes)
    else:
        tw = int(sys.argv[3]) if len(sys.argv) > 3 else 7680
        make_8k_transparent_island(sys.argv[1], sys.argv[2], target_width=tw)
