#!/usr/bin/env python3
"""
Batık İmparatorluk — Karanlık Gece Boyutu Kusursuz Sıfır-Hale & Sıfır-Dikiş Ada Kesici (v5)
- Ölçülen kesin renk/doku ayrımıyla (su: B-G > 8.2, B-R > 14.2, R < 42, hf < 4.8; kaya/iskele: B-G < 6, B-R < 12)
  hem dış okyanusu, hem ağaç tepeleri arasındaki mavi boşlukları, hem de iskelelerin etrafındaki koy suyunu
  tırtıksız, pürüzsüzce temizler.
- Yalnız küçük kapalı kaya/kafatası gölge deliklerini (< 3500 px) doldurur; böylece büyük koyları ve ağaç
  aralarını asla yanlışlıkla kapatmaz.
- Kıyı geçişini pürüzsüz 4.5px doğal ıslak-kaya eğrisi ve RGB renk arındırmasıyla (0 mavi hale!) üretir.
"""
import os
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter


def fill_small_interior_holes(core: np.ndarray, max_hole_px: int) -> np.ndarray:
    """Kafatası göz çukuru ve kaya gölgesi gibi küçük iç delikleri doldurur; koy ve ağaç arası su boşluklarını açık tutar."""
    H, W = core.shape
    empty = ~core
    labels = np.zeros((H, W), dtype=np.int32)
    out = core.copy()
    cid = 0
    for y in range(H):
        for x in range(W):
            if empty[y, x] and labels[y, x] == 0:
                cid += 1
                q = deque([(y, x)])
                labels[y, x] = cid
                coords = []
                touches_border = False
                while q:
                    cy, cx = q.popleft()
                    coords.append((cy, cx))
                    if cy == 0 or cy == H - 1 or cx == 0 or cx == W - 1:
                        touches_border = True
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < H and 0 <= nx < W and empty[ny, nx] and labels[ny, nx] == 0:
                            labels[ny, nx] = cid
                            q.append((ny, nx))
                if (not touches_border) and len(coords) <= max_hole_px:
                    for cy, cx in coords:
                        out[cy, cx] = True
    return out


def keep_main_components(core: np.ndarray, arr: np.ndarray, scale: float) -> np.ndarray:
    H, W = core.shape
    labels = np.zeros((H, W), dtype=np.int32)
    sizes = []
    solid_counts = []
    b_minus_g = arr[:, :, 2] - arr[:, :, 1]
    cid = 0
    for y in range(H):
        for x in range(W):
            if core[y, x] and labels[y, x] == 0:
                cid += 1
                q = deque([(y, x)])
                labels[y, x] = cid
                sz = 0
                sc = 0
                while q:
                    cy, cx = q.popleft()
                    sz += 1
                    if b_minus_g[cy, cx] < 7.5:
                        sc += 1
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < H and 0 <= nx < W and core[ny, nx] and labels[ny, nx] == 0:
                            labels[ny, nx] = cid
                            q.append((ny, nx))
                sizes.append(sz)
                solid_counts.append(sc)
    if not sizes:
        return core
    max_sz = max(sizes)
    min_keep = max(420, int(round(520 * (scale ** 2))))
    keep = [
        i + 1
        for i, s in enumerate(sizes)
        if s == max_sz or (s >= min_keep and solid_counts[i] >= s * 0.55)
    ]
    return np.isin(labels, keep)


def build_border_ocean_field(arr: np.ndarray, strip: int) -> np.ndarray:
    H, W, _ = arr.shape
    top = np.median(arr[:strip, :, :], axis=0)
    bot = np.median(arr[H - strip:, :, :], axis=0)
    lft = np.median(arr[:, :strip, :], axis=1)
    rgt = np.median(arr[:, W - strip:, :], axis=1)
    vy = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None, None]
    vx = np.linspace(0.0, 1.0, W, dtype=np.float32)[None, :, None]
    v_interp = (1.0 - vy) * top[None, :, :] + vy * bot[None, :, :]
    h_interp = (1.0 - vx) * lft[:, None, :] + vx * rgt[:, None, :]
    wy = np.minimum(vy, 1.0 - vy) + 1e-3
    wx = np.minimum(vx, 1.0 - vx) + 1e-3
    return (v_interp * wx + h_interp * wy) / (wx + wy)


def make_bioluminescent_island(src_path: str, dst_webp: str, max_width: int = 3840, quality: int = 94):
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

    strip = max(14, int(round(18 * scale)))
    bg_field = build_border_ocean_field(arr, strip)
    dist_bg = np.linalg.norm(arr - bg_field, axis=2)

    blur_sm = np.asarray(im.filter(ImageFilter.GaussianBlur(radius=1.2 * scale)), dtype=np.float32)
    hf = np.linalg.norm(arr - blur_sm, axis=2)
    gx = np.linalg.norm(np.pad(arr[:, 1:, :] - arr[:, :-1, :], ((0, 0), (0, 1), (0, 0))), axis=2)
    gy = np.linalg.norm(np.pad(arr[1:, :, :] - arr[:-1, :, :], ((0, 1), (0, 0), (0, 0))), axis=2)
    edge_mag = np.hypot(gx, gy)

    max_rgb = np.maximum(np.maximum(r, g), b)

    # KATI ADA ÖĞELERİ:
    is_purple_crystal_tree = (b > 70.0) & (r > 46.0) & ((r + b) > 2.15 * g + 26.0)
    is_pier_or_wood = (r >= b - 6.0) & (max_rgb > 18.0)
    is_foliage = (g >= b - 3.0) & (max_rgb > 15.0)
    is_waterfall = (max_rgb > 78.0) & ((b - r) < 42.0) & (gx > 6.5)
    is_rock_or_beach = ((b - g) < 10.2) & ((b - r) < 18.0) & (dist_bg > 11.5)

    definitely_solid = (
        is_purple_crystal_tree
        | is_pier_or_wood
        | is_foliage
        | is_waterfall
        | is_rock_or_beach
    )

    # SU BÖLGELERİ: Yalnız dış okyanusa BAĞLI (flood-fill) ve kesin mavi su tonlu (B-G >= 10.2, B-R >= 16.5) pürüzsüz alanlar!
    is_blue_water = (
        ((b - g) >= 10.2)
        & ((b - r) >= 16.5)
        & (
            (dist_bg < 18.5)
            | ((hf < 5.0) & (edge_mag < 12.5) & (r < 40.0) & (max_rgb < 88.0))
        )
    )
    is_flat_water_refl = (
        (hf < 4.5)
        & (gx < 7.2)
        & (r < 72.0)
        & (g < 42.0)
        & (b < 118.0)
        & ((b - g) > 12.0)
    )

    water_candidate = (is_blue_water | is_flat_water_refl) & (~definitely_solid)

    # Dış kenarlardan flood-fill (koy içine iskelelere kadar girer, mağara ve kayalarda durur)
    visited = np.zeros((H, W), dtype=bool)
    q = deque()
    for x in range(W):
        if water_candidate[0, x]: visited[0, x] = True; q.append((0, x))
        if water_candidate[H - 1, x]: visited[H - 1, x] = True; q.append((H - 1, x))
    for y in range(H):
        if water_candidate[y, 0] and not visited[y, 0]: visited[y, 0] = True; q.append((y, 0))
        if water_candidate[y, W - 1] and not visited[y, W - 1]: visited[y, W - 1] = True; q.append((y, W - 1))
    # Ağaç tacı mor halesinin üstte sıkıştırdığı saf arka-plan okyanus ceplerini de (yalnız üst %28 şeritte ve dist_bg < 10 ise) tohuma ekle
    top_ocean_pocket = (np.arange(H)[:, None] < int(H * 0.28)) & (dist_bg < 9.5) & ((b - g) >= 11.0) & (hf < 3.0)
    ty, tx = np.where(top_ocean_pocket & (~visited))
    for py, px in zip(ty, tx):
        visited[py, px] = True
        q.append((py, px))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < H and 0 <= nx < W and not visited[ny, nx] and water_candidate[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    raw_core = ~visited
    filled_core = fill_small_interior_holes(raw_core, max_hole_px=int(round(3200 * (scale ** 2))))
    core = keep_main_components(filled_core, arr, scale)

    # TIRTIKSIZ PÜRÜZSÜZ KIYI EĞRİSİ + SIFIR HALE RGB RENK ARINDIRMASI:
    # İkili maskeyi 2.2px Gaussian ile yumuşatıp konturu pürüzsüzleştir, ardından 3.2px doğal ıslak-kıyı geçişi ver!
    core_u8 = Image.fromarray(core.astype(np.uint8) * 255)
    smooth_contour = (np.asarray(core_u8.filter(ImageFilter.GaussianBlur(radius=1.8 * scale)), dtype=np.float32) / 255.0) > 0.48
    contour_u8 = Image.fromarray(smooth_contour.astype(np.uint8) * 255)

    soft_ramp = np.asarray(contour_u8.filter(ImageFilter.GaussianBlur(radius=2.4 * scale)), dtype=np.float32) / 255.0
    wet_shore = np.asarray(contour_u8.filter(ImageFilter.GaussianBlur(radius=5.0 * scale)), dtype=np.float32) / 255.0

    # İç kısım %100 opak, tam kıyı çizgisinde pürüzsüz anti-aliased geçiş + çok ince (4px) koyu ıslak kaya su altı eteği
    main_alpha = np.clip((soft_ramp - 0.16) / 0.68, 0.0, 1.0)
    final_alpha = np.maximum(main_alpha, (wet_shore ** 2.2) * 0.30)

    # RGB Renk Arındırma: Yarı-şeffaf kıyı piksellerindeki tüm su mavisini temizle -> koyu ıslak bazalt rengi!
    solid_inner = soft_ramp > 0.86
    int_blur = np.asarray(
        Image.fromarray((arr * solid_inner[:, :, None]).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=4.2 * scale)),
        dtype=np.float32,
    )
    w_blur = np.asarray(
        Image.fromarray((solid_inner.astype(np.uint8) * 255)).filter(ImageFilter.GaussianBlur(radius=4.2 * scale)),
        dtype=np.float32,
    ) / 255.0
    valid = w_blur > 0.03
    fringe = (~solid_inner) & (final_alpha > 0.008)

    rgb_clean = arr.copy()
    for c in range(3):
        decontam = np.where(valid, int_blur[:, :, c] / np.maximum(0.03, w_blur), arr[:, :, c] * 0.25)
        rgb_clean[:, :, c] = np.where(fringe, np.clip(decontam * 0.62, 0, 255), arr[:, :, c])

    alpha_u8 = np.clip(final_alpha * 255.0, 0, 255).astype(np.uint8)
    alpha_u8 = np.where(alpha_u8 < 4, 0, alpha_u8)

    rgba = np.dstack([np.clip(rgb_clean, 0, 255).astype(np.uint8), alpha_u8])
    out = Image.fromarray(rgba)
    pad = int(round(14 * scale))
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
        print("Kullanim: python3 scripts/ada_seffaf_isle_biyo.py <girdi.png> <cikti.webp>")
        sys.exit(1)
    make_bioluminescent_island(sys.argv[1], sys.argv[2])
