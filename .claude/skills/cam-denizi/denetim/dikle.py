"""Binaları dikleştirir: Flow resminde sol binalar sola, sağ binalar sağa yatıksa (aşağıda birleşen dikeyler) tek homografiyle düzeltir.
Önce dikeylerin eğimini ölç: k = tan(eğim) / (xc - x). Kullanım (cv2 gerekir): python3 dikle.py <giriş> <çıkış> <xc> <y0> <k>
xc, y0: resmin eğimsiz noktası (genişliğe oran); k: genişlik başına eğim. Resim ve kara maskesine aynı sayılar verilir."""
import sys, cv2, numpy as np
g, c, xc, y0, k = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:6])
a = cv2.imread(g, cv2.IMREAD_UNCHANGED); W = a.shape[1]; X, Y, K = xc * W, y0 * W, k / W
# w = 1 - K(y - Y);  x' = X + (x - X)/w,  y' = Y + (y - Y)/w
T = np.array([[1, 0, X], [0, 1, Y], [0, 0, 1.]]); P = np.array([[1, 0, 0], [0, 1, 0], [0, -K, 1.]])
H = T @ P @ np.linalg.inv(T)
b = cv2.warpPerspective(a, H, (W, a.shape[0]), flags=cv2.INTER_LANCZOS4 if W > 1500 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
cv2.imwrite(c, b, [cv2.IMWRITE_JPEG_QUALITY, 96] if c.endswith('jpg') else [cv2.IMWRITE_WEBP_QUALITY, 96])
