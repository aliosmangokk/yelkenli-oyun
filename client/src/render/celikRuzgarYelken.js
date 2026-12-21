// ÇELİK RÜZGÂR yelken tasarımları: kesim (alt eteğin biçimi) + kumaş resmi. Resimler kodla çizilir, dosya inmez.
// etek(k): kenara uzaklık k (0 orta, 1 köşe) için eteğin yukarı kalkması; en alçak nokta 0. Kare yelken resmi 1408×1024.
const W = 1408, H = 1024, PI = Math.PI;
const rastgele = t => () => (t = t * 16807 % 2147483647) / 2147483647;
const tuval = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const gecis = (g, x0, y0, x1, y1, r) => { const z = g.createLinearGradient(x0, y0, x1, y1); r.forEach(q => z.addColorStop(...q)); return z; };
// Dokuma ve dikiş izleri: bütün tasarımlarda ortak, çok hafif
function dokuma(g, w, h, koyu) {
  const rn = rastgele(313); g.save(); g.globalAlpha = 1;
  for (let y = 0; y < h; y += 4) { g.fillStyle = rn() < .5 ? 'rgba(10,8,10,.045)' : `rgba(255,246,232,${koyu ? .022 : .04})`; g.fillRect(0, y, w, 1); }
  for (let i = 1; i < 8; i++) { const x = w / 8 * i; g.fillStyle = 'rgba(20,14,16,.16)'; g.fillRect(x, 0, 2, h); g.fillStyle = `rgba(255,244,228,${koyu ? .07 : .22})`; g.fillRect(x + 2, 0, 1.5, h); }
  g.restore();
}
const bant = (g, w, h, renk, k, tepe = k * .6) => { g.fillStyle = renk; g.fillRect(0, 0, k, h); g.fillRect(w - k, 0, k, h); g.fillRect(0, h - k, w, k); g.fillRect(0, 0, w, tepe); };

// ---- Kızıl Kanat: her yelken üst üste binen tüy sırası, etek tüy uçları
function tuy(g, x0, y0, x1, y1, en, ust, alt, uc) {
  g.save(); g.translate(x1, y1); g.rotate(Math.atan2(x0 - x1, y1 - y0)); const L = Math.hypot(x1 - x0, y1 - y0), e = en / 2;
  const yol = () => { g.beginPath(); g.moveTo(-e * .72, -L); g.bezierCurveTo(-e * 1.04, -L * .55, -e * 1.05, -L * .20, 0, 0); g.bezierCurveTo(e * 1.05, -L * .20, e * 1.04, -L * .55, e * .72, -L); g.closePath(); };
  g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 16; g.shadowOffsetY = 7; yol(); g.fillStyle = gecis(g, 0, -L, 0, 0, [[0, ust], [.45, ust], [.86, alt], [1, alt]]); g.fill(); g.shadowColor = 'transparent';
  g.save(); yol(); g.clip(); g.lineWidth = 1.6; for (let i = 0; i < 30; i++) { const y = -L + i * L / 26; g.strokeStyle = i % 2 ? 'rgba(255,190,170,.10)' : 'rgba(0,0,0,.26)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(s * e * .55, y + 14, s * e * 1.1, y + 52); g.stroke(); } } g.restore();
  g.strokeStyle = 'rgba(10,6,8,.8)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -L); g.lineTo(0, -8); g.stroke(); g.strokeStyle = 'rgba(214,150,128,.42)'; g.lineWidth = 2; g.stroke();
  yol(); g.strokeStyle = uc; g.lineWidth = 5; g.stroke(); g.restore();
}
function kanat(armali) {
  const [c, g] = tuval(), N = 8, sira = armali ? [[.30, 0], [.54, 1], [.77, 0], [1, 1]] : [[.38, 0], [.69, 1], [1, 1]]; g.fillStyle = '#141013'; g.fillRect(0, 0, W, H);
  for (let r = sira.length - 1; r >= 0; r--) { const t = r / (sira.length - 1), [y, yarim] = sira[r], n = yarim ? N : N + 1;
    const ust = ['#141114', '#1e1215', '#3a1016', '#5a1219'][Math.round(t * 3)], alt = ['#2b1a1e', '#4e141b', '#7a1a22', '#a3242b'][Math.round(t * 3)], uc = t === 1 ? '#c79a52' : ['#4a3a34', '#5e4030', '#7c5634'][Math.round(t * 2)];
    const l = []; for (let i = 0; i < n; i++) l.push(W / N * (i + (yarim ? .5 : 0))); l.sort((a, b) => Math.abs(b - W / 2) - Math.abs(a - W / 2)); // ortadaki tüy en üstte: iki yan eş
    for (const x of l) tuy(g, W / 2 + (x - W / 2) * .86, y * H - H * .52, x, y * H, W / N * 1.12, ust, alt, uc); }
  g.fillStyle = gecis(g, 0, 0, 0, H * .2, [[0, 'rgba(8,6,8,.7)'], [1, 'rgba(8,6,8,0)']]); g.fillRect(0, 0, W, H * .2); return c;
}
function kanatFlok() { const [c, g] = tuval(512, 512); g.fillStyle = '#141013'; g.fillRect(0, 0, 512, 512); for (let r = 3; r >= 0; r--) for (let i = 0; i < 5; i++) tuy(g, 128 * i - 60, 128 * r - 130, 128 * i + (r % 2 ? 64 : 0), 128 * r + 128, 150, ['#141114', '#241216', '#43121a', '#641820'][r], ['#2b1a1e', '#4e141b', '#7a1a22', '#a3242b'][r], ['#4a3a34', '#5e4030', '#7c5634', '#c79a52'][r]); return c; }


// ---- Ortak dil: yılanın renkleri, basamaklı kıvrım, solmuş boya ----
const KZ = '#8f1f1c', KZK = '#5a1313', YS = '#1d8a74', YSK = '#0d4a44', AL = '#c8923c', ALA = '#ecc677', KR = '#15100f', KM = '#d9cdb4';
const BASAMAK = ['.....#####', '....##...#', '...###.#.#', '..####.###', '.#####....', '##########'];
function kivrim(g, cx, y, yarim, h, renk) { // orta eksene göre iki yana eş yürüyen basamaklı kıvrım
  const b = h / 6, n = Math.round(yarim / (b * 11)), e = yarim / (n * 11); g.fillStyle = renk;
  for (const s of [-1, 1]) for (let k = 0; k < n; k++) BASAMAK.forEach((r, j) => { for (let i = 0; i < 10; i++) if (r[i] === '#') { const x = (k * 11 + i + .5) * e; g.fillRect(s > 0 ? cx + x : cx - x - e, y + j * b, e + .6, b + .6); } });
}
function bordur(g, w, y, h, zemin, renk, cizgi = AL) { g.fillStyle = KR; g.fillRect(0, y - h * .20, w, h * 1.40); g.fillStyle = cizgi; g.fillRect(0, y - h * .13, w, h * 1.26); g.fillStyle = zemin; g.fillRect(0, y - h * .04, w, h * 1.08); kivrim(g, w / 2, y + h * .10, w / 2, h * .80, renk); }
function solma(g, w, h, renk, tohum, guc = 1) { // güneş ve tuz: boya tel tel açılır, etek kirlenir (iki yan eş)
  const rn = rastgele(tohum); g.save();
  for (let i = 0; i < 420; i++) { const x = rn() * w / 2, y = rn() * h, l = w * (.01 + rn() * .05); g.globalAlpha = (.05 + rn() * .13) * guc; g.fillStyle = renk; g.fillRect(x, y, l, 2); g.fillRect(w - x - l, y, l, 2); }
  for (let i = 0; i < 16; i++) { const x = rn() * w / 2, y = h * (.15 + rn() * .85), r = w * (.05 + rn() * .11); for (const q of [x, w - x]) { const z = g.createRadialGradient(q, y, 0, q, y, r); z.addColorStop(0, 'rgba(24,14,8,.085)'); z.addColorStop(.5, 'rgba(24,14,8,.045)'); z.addColorStop(1, 'rgba(24,14,8,0)'); g.globalAlpha = guc; g.fillStyle = z; g.fillRect(q - r, y - r, r * 2, r * 2); } }
  g.globalAlpha = 1; g.fillStyle = gecis(g, 0, 0, 0, h, [[0, 'rgba(12,7,5,.42)'], [.16, 'rgba(12,7,5,0)'], [.80, 'rgba(12,7,5,0)'], [1, 'rgba(12,7,5,.30)']]); g.fillRect(0, 0, w, h); g.restore();
}
const daire = (g, x, y, r, renk) => { g.fillStyle = renk; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const cokgen = (g, l, renk, kalem, en = 5) => { g.beginPath(); l.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); if (renk) { g.fillStyle = renk; g.fill(); } if (kalem) { g.strokeStyle = kalem; g.lineWidth = en; g.lineJoin = 'round'; g.stroke(); } };

// ---- 2) Yeşim Kanat: omuzda kızıl örtü tüyleri, altında uzun yeşim quetzal tüyleri; uçları altın gözlü
function yesimTuyler(g, w, h, sira, N, k) {
  for (let r = sira.length - 1; r >= 0; r--) { const [y, yarim, ust, alt, uc, boy] = sira[r], n = yarim ? N : N + 1, l = []; for (let i = 0; i < n; i++) l.push(w / N * (i + (yarim ? .5 : 0))); l.sort((a, b) => Math.abs(b - w / 2) - Math.abs(a - w / 2));
    for (const x of l) { tuy(g, w / 2 + (x - w / 2) * .88, (y - boy) * h, x, y * h, w / N * 1.14, ust, alt, uc);
      if (uc === AL) { const q = y * h - w / N * .50, e = w / N; g.save(); g.translate(x, q); g.scale(1, 1.25); daire(g, 0, 0, e * .19, KR); daire(g, 0, 0, e * .155, AL); daire(g, 0, 0, e * .105, KZ); daire(g, 0, 0, e * .045, KR); g.restore(); } } }
}
function yesim(armali) {
  const [c, g] = tuval(); g.fillStyle = '#0a1f1e'; g.fillRect(0, 0, W, H);
  yesimTuyler(g, W, H, armali ? [[.20, 0, '#2a0d0e', '#8f1f1c', '#7c5634', .3], [.38, 1, '#3a1012', '#b32a22', '#b98a48', .3], [.70, 0, '#0a2f2d', '#16705f', '#3f8f78', .5], [1, 1, '#0d4a44', '#23a386', AL, .6]] : [[.24, 0, '#2a0d0e', '#a3241f', '#b98a48', .3], [.64, 1, '#0a2f2d', '#16705f', '#3f8f78', .5], [1, 0, '#0d4a44', '#23a386', AL, .62]], 8, 1);
  solma(g, W, H, '#d8e6d0', 41, .5); return c;
}
function yesimFlok() { const [c, g] = tuval(512, 512); g.fillStyle = '#0a1f1e'; g.fillRect(0, 0, 512, 512); for (let r = 3; r >= 0; r--) for (let i = 0; i < 5; i++) tuy(g, 128 * i - 60, 128 * r - 130, 128 * i + (r % 2 ? 64 : 0), 128 * r + 128, 150, ['#2a0d0e', '#0a2f2d', '#0b3a36', '#0d4a44'][r], ['#8f1f1c', '#125a4e', '#187564', '#1f927a'][r], ['#7c5634', '#2f7a68', '#3f8f78', AL][r]); return c; }

// ---- 3) Güneş Taşı: güneşte sararmış ham kumaş; ortada boyanmış güneş diski, etekte basamaklı kıvrım bordürü
function gunesDisk(g, cx, cy, R) {
  g.save(); g.translate(cx, cy); const don = (n, f, bas = 0) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(bas + i * 2 * PI / n); f(i); g.restore(); } };
  don(16, i => { const u = i % 2 ? 1.16 : 1.36, e = i % 2 ? .10 : .15; cokgen(g, [[-R * e, -R * .92], [0, -R * u], [R * e, -R * .92]], i % 2 ? YS : KZ, KR, R * .022); if (!(i % 2)) cokgen(g, [[-R * e * .45, -R * .95], [0, -R * 1.20], [R * e * .45, -R * .95]], AL); }); // ışınlar
  daire(g, 0, 0, R, KR); daire(g, 0, 0, R * .975, AL); daire(g, 0, 0, R * .945, KZK); don(28, () => { cokgen(g, [[-R * .075, -R * .80], [-R * .075, -R * .85], [-R * .045, -R * .85], [-R * .045, -R * .89], [R * .045, -R * .89], [R * .045, -R * .85], [R * .075, -R * .85], [R * .075, -R * .80]], KM); });
  daire(g, 0, 0, R * .775, KR); daire(g, 0, 0, R * .755, AL); daire(g, 0, 0, R * .73, YSK); don(20, () => { cokgen(g, [[-R * .095, -R * .57], [0, -R * .70], [R * .095, -R * .57], [R * .05, -R * .57], [0, -R * .635], [-R * .05, -R * .57]], '#2fae92'); });
  daire(g, 0, 0, R * .545, KR); daire(g, 0, 0, R * .525, KM); don(4, () => { cokgen(g, [[-R * .17, -R * .20], [-R * .20, -R * .47], [R * .20, -R * .47], [R * .17, -R * .20]], KZ, KR, R * .02); cokgen(g, [[-R * .09, -R * .27], [-R * .11, -R * .40], [R * .11, -R * .40], [R * .09, -R * .27]], AL); }, PI / 4); don(4, () => cokgen(g, [[-R * .06, -R * .30], [0, -R * .50], [R * .06, -R * .30]], KR));
  daire(g, 0, 0, R * .285, KR); daire(g, 0, 0, R * .262, AL); daire(g, 0, 0, R * .20, KZ); g.save(); g.scale(.36, 1); daire(g, 0, 0, R * .19, KR); g.restore(); g.restore(); // ortada yılan gözü
}
function gunes(armali) {
  const [c, g] = tuval(); g.fillStyle = gecis(g, 0, 0, 0, H, [[0, '#b3a482'], [.3, '#cfc1a0'], [.7, '#d6c9a9'], [1, '#bfae8b']]); g.fillRect(0, 0, W, H); dokuma(g, W, H);
  if (armali) gunesDisk(g, W / 2, H * .43, 262); else { g.save(); g.beginPath(); g.rect(0, 0, W, H * .83); g.clip(); gunesDisk(g, W / 2, H * .98, 420); g.restore(); }
  bordur(g, W, H * .845, H * .115, KZ, KM); g.fillStyle = YSK; g.fillRect(0, H * .985, W, H * .02); for (const x of [0, W - 26]) { g.fillStyle = KZK; g.fillRect(x, 0, 26, H); } g.fillStyle = AL; g.fillRect(26, 0, 5, H * .82); g.fillRect(W - 31, 0, 5, H * .82);
  solma(g, W, H, '#e8dcc0', 97, .75); return c;
}
function gunesFlok() { const [c, g] = tuval(512, 512); g.fillStyle = gecis(g, 0, 0, 0, 512, [[0, '#b3a482'], [.5, '#d2c5a4'], [1, '#bfae8b']]); g.fillRect(0, 0, 512, 512); dokuma(g, 512, 512); bordur(g, 512, 416, 62, KZ, KM); g.fillStyle = KZK; g.fillRect(0, 494, 512, 18); g.fillRect(0, 0, 11, 512); g.fillRect(501, 0, 11, 512); solma(g, 512, 512, '#e8dcc0', 61, .45); return c; }

// ---- 4) Yılan Derisi: gövdedeki pulların büyüğü; siyah zeminde yeşim baklavalar, altın çevre, kızıl göbek
function pullar(g, w, h, b, renk) { // b: pul eni; renk(x, y) → [açık, koyu]
  const sy = b * .60, nx = Math.ceil(w / b / 2) + 1, ny = Math.ceil(h / sy) + 1;
  for (let j = 0; j < ny; j++) for (let i = -nx; i <= nx; i++) { const x = w / 2 + (i + (j % 2) * .5) * b, y = h - j * sy, [a, k] = renk(x, y - b * .3); g.beginPath(); g.moveTo(x - b * .5, y - b * .75); g.bezierCurveTo(x - b * .54, y - b * .25, x - b * .24, y - b * .04, x, y); g.bezierCurveTo(x + b * .24, y - b * .04, x + b * .54, y - b * .25, x + b * .5, y - b * .75); g.lineTo(x, y - b * 1.2); g.closePath();
    g.fillStyle = gecis(g, 0, y - b * 1.1, 0, y, [[0, k], [.45, k], [.85, a], [1, a]]); g.fill(); g.strokeStyle = 'rgba(8,6,6,.75)'; g.lineWidth = b * .055; g.stroke(); }
}
const deriRenk = (w, h, nx, ny, kay = 0) => (x, y) => { const p = Math.abs(((x - w / 2) / (w / nx) + 1000.5) % 1 - .5) * 2, q = Math.abs((y / (h / ny) + 1000 + kay) % 1 - .5) * 2, d = p + q; return d < .22 ? ['#a32c20', '#5e1310'] : d < .50 ? ['#2a2422', '#14100f'] : d < .64 ? ['#b5822f', '#6e4a1a'] : d < .90 ? ['#1b7a66', '#0b423b'] : ['#262120', '#120e0d']; };
function deriYelken(armali) { const [c, g] = tuval(); g.fillStyle = KR; g.fillRect(0, 0, W, H); pullar(g, W, H, W / 26, armali ? deriRenk(W, H, 3, 2) : deriRenk(W, H, 3, 1.5, .25)); g.fillStyle = KR; g.fillRect(0, 0, 24, H); g.fillRect(W - 24, 0, 24, H); g.fillStyle = AL; g.fillRect(24, 0, 6, H); g.fillRect(W - 30, 0, 6, H);
  for (let i = 0; i < 22; i++) { const e = W / 22, x = i * e; cokgen(g, [[x, H], [x + e / 2, H - 58], [x + e, H]], KZ, AL, 5); } solma(g, W, H, '#cfe0cc', 29, .45); return c; }
function deriFlok() { const [c, g] = tuval(512, 512); g.fillStyle = KR; g.fillRect(0, 0, 512, 512); pullar(g, 512, 512, 512 / 13, deriRenk(512, 512, 2, 2)); solma(g, 512, 512, '#cfe0cc', 29, .4); return c; }

// ---- 5) Çift Başlı Yılan: kızıl kumaşta iki yana bakan tek yılan (geminin iki gövdeli yılanının arması), üstünde küçük güneş
function armaYilan(g, cx, cy, o) {
  const P = [[0, 208], [70, 200], [128, 150], [140, 60], [150, -40], [196, -112], [266, -104], [300, -34], [306, 40], [344, 92], [396, 96]], N = 90, nok = t => { const q = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), f = q - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - (i ? a[k] : k ? 200 : -70)) * f + (2 * (i ? a[k] : k ? 200 : -70) - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - (i ? a[k] : k ? 200 : -70) - 3 * c[k] + d[k]) * f * f * f)); };
  const en = t => 58 - 8 * t, yon = t => { const a = nok(Math.max(0, t - .01)), b = nok(Math.min(1, t + .01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (const s of [-1, 1]) { g.save(); g.translate(cx, cy); g.scale(s * o, o); g.lineCap = 'round'; g.lineJoin = 'round';
    // sırt tüyleri: kıvrımın dış yanında
    for (let i = 1; i < 24; i++) { const t = i / 25, p = nok(t), [ux, uy] = yon(t), nx = uy, ny = -ux, e = en(t) / 2, b = 40 + (i % 2) * 12, x = p[0] + nx * e * .8, y = p[1] + ny * e * .8; g.save(); g.translate(x, y); g.rotate(Math.atan2(ny - uy * .7, nx - ux * .7) - PI / 2); g.beginPath(); g.moveTo(-8, 0); g.bezierCurveTo(-17, b * .5, -12, b * .9, 0, b); g.bezierCurveTo(12, b * .9, 17, b * .5, 8, 0); g.closePath(); g.fillStyle = i % 2 ? AL : YS; g.fill(); g.strokeStyle = KR; g.lineWidth = 5; g.stroke(); g.restore(); }
    const cizgi = (r, k) => { g.strokeStyle = r; for (let i = 0; i < N; i++) { const a = nok(i / N), b = nok((i + 1) / N); g.lineWidth = Math.max(1, en(i / N) + k); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } };
    cizgi(KR, 16); cizgi(ALA, 5); cizgi(KR, -5); cizgi('#23a386', -11);
    for (let i = 1; i < 34; i++) { const t = i / 34, p = nok(t), [ux, uy] = yon(t), nx = uy, ny = -ux, e = en(t) / 2 - 8; cokgen(g, [[p[0] + nx * e, p[1] + ny * e], [p[0] - ux * 11, p[1] - uy * 11], [p[0] - nx * e, p[1] - ny * e], [p[0] - nx * e + ux * 5, p[1] - ny * e + uy * 5], [p[0] - ux * 3, p[1] - uy * 3], [p[0] + nx * e + ux * 5, p[1] + ny * e + uy * 5]], i % 3 ? YSK : AL); }
    // baş: açık ağız, kıvrık burun, dişler, yaka tüyleri
    g.translate(392, 92); g.scale(1.12, 1.12);
    for (let i = 0; i < 6; i++) { g.save(); g.rotate(1.05 + i * .42); g.beginPath(); g.moveTo(-11, 18); g.bezierCurveTo(-26, 60, -17, 92, 0, 100); g.bezierCurveTo(17, 92, 26, 60, 11, 18); g.closePath(); g.fillStyle = i % 2 ? AL : '#d9452f'; g.fill(); g.strokeStyle = KR; g.lineWidth = 6; g.stroke(); g.restore(); }
    const S = new Path2D('M-34 -8 C-34 -58 10 -72 52 -62 C84 -54 104 -44 130 -48 C152 -52 152 -84 130 -84 C118 -84 114 -72 122 -66 M130 -48 C142 -40 142 -22 128 -16 C96 -10 70 -6 44 4 C20 12 -34 26 -34 -8 Z'), A = new Path2D('M-30 4 C-8 14 14 14 34 18 C62 26 84 40 108 44 C122 46 122 62 106 64 C64 68 8 66 -20 42 Z'), D = new Path2D('M26 12 C70 14 96 18 128 14 C146 12 152 26 170 22 M128 14 C146 8 156 4 172 4');
    g.lineWidth = 14; g.strokeStyle = KR; for (const p of [A, S]) g.stroke(p); g.lineWidth = 17; g.stroke(D); g.strokeStyle = '#e0503a'; g.lineWidth = 8; g.stroke(D); g.fillStyle = '#23a386'; g.fill(A); g.fill(S); g.lineWidth = 5; g.strokeStyle = ALA; g.stroke(A); g.stroke(S);
    for (const [x, y, b] of [[60, 0, 20], [84, -5, 20], [114, -12, 34]]) cokgen(g, [[x - 8, y], [x + 8, y - 2], [x - 2, y + b]], '#f0e4c6', KR, 3); for (const [x, y, b] of [[52, 24, 15], [76, 35, 15], [100, 43, 22]]) cokgen(g, [[x - 7, y], [x + 7, y + 4], [x + 1, y - b]], '#f0e4c6', KR, 3);
    daire(g, 28, -34, 21, KR); daire(g, 28, -34, 16, ALA); g.save(); g.translate(28, -34); g.scale(.4, 1); daire(g, 0, 0, 13, KR); g.restore(); g.strokeStyle = AL; g.lineWidth = 8; g.beginPath(); g.moveTo(62, -48); g.bezierCurveTo(30, -72, -6, -66, -20, -40); g.stroke(); g.restore(); }
}
function cift(armali) {
  const [c, g] = tuval(); g.fillStyle = gecis(g, 0, 0, 0, H, [[0, '#4d1014'], [.35, '#7a1a1c'], [.8, '#8a1f1f'], [1, '#6a1517']]); g.fillRect(0, 0, W, H); dokuma(g, W, H, true);
  if (armali) { gunesDisk(g, W / 2, H * .315, 104); armaYilan(g, W / 2, H * .475, 1.06); }
  else for (const y of [.30, .345]) { g.fillStyle = y < .32 ? AL : YS; g.fillRect(0, H * y, W, H * (y < .32 ? .012 : .03)); }
  bordur(g, W, H * .855, H * .105, KR, '#23a386'); g.fillStyle = KR; g.fillRect(0, 0, 22, H); g.fillRect(W - 22, 0, 22, H); g.fillStyle = AL; g.fillRect(22, 0, 6, H * .83); g.fillRect(W - 28, 0, 6, H * .83);
  solma(g, W, H, '#d9a58c', 53, .8); return c;
}
function ciftFlok() { const [c, g] = tuval(512, 512); g.fillStyle = gecis(g, 0, 0, 0, 512, [[0, '#4d1014'], [.5, '#7f1c1d'], [1, '#6a1517']]); g.fillRect(0, 0, 512, 512); dokuma(g, 512, 512, true); bordur(g, 512, 420, 58, KR, '#23a386'); g.fillStyle = KR; g.fillRect(0, 0, 10, 512); g.fillRect(502, 0, 10, 512); solma(g, 512, 512, '#d9a58c', 53, .7); return c; }

const KOYU = [1.15, 1.12, 1.10], tuyEtek = k => .09 * (1 - k * k) + .075 * (1 - Math.abs(Math.sin(k * PI * 4)));
export const RUZGAR_YELKENLER = {
  kanat: { ad: 'Kızıl Kanat', ciz: kanat, flok: kanatFlok, ham: KOYU, hamFlok: [1, .98, .97], yuz: [1.2, .5], yuzFlok: [.5, 1], etek: tuyEtek },
  yesim: { ad: 'Yeşim Kanat', ciz: yesim, flok: yesimFlok, ham: [.70, .68, .68], hamFlok: [.66, .65, .65], yuz: [1.1, .6], yuzFlok: [.5, 1], etek: tuyEtek },
  gunes: { ad: 'Güneş Taşı', ciz: gunes, flok: gunesFlok, ham: [.86, .83, .78], hamFlok: [.70, .68, .64], yuz: [.55, .72], etek: k => .05 * Math.floor(Math.min(.999, k) * 4) },
  deri: { ad: 'Yılan Derisi', ciz: deriYelken, flok: deriFlok, ham: [.86, .84, .82], hamFlok: [.78, .77, .76], yuz: [1.0, .55], yuzFlok: [.4, 1], etek: k => .20 * Math.pow(k, 1.4) },
  cift: { ad: 'Çift Başlı Yılan', ciz: cift, flok: ciftFlok, ham: [.72, .70, .69], hamFlok: [.66, .65, .64], yuz: [1.1, .55], yuzFlok: [.4, 1], etek: k => .15 * (1 - k * k) }
};
