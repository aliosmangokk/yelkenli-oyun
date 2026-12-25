// BABA ÖLÜM dokuları ve renk paletleri. Hepsi kodla çizilir; dosya inmez.
import * as THREE from 'three';

export const PALETLER = {
  katran: { ad: 'Kemik ve Katran', ahsap: '#3b312b', ahsap2: '#2c2420', serit: '#1d1918', guverte: '#665645', kemik: '#c4b391', kemikLeke: '#6d5334', demir: '#3a3f47', pirinc: '#a9844a', vurgu: '#6e231c', cam: '#ffab3d', goz: '#ffb020',
    yelken: '#bfae8c', kanat: '#a8744a', yelkenKoyu: '#4a3527', arma: '#2a1a16', armaIc: '#7d241c', zar: '#7a4a30', zarKoyu: '#2a170f', damar: '#b07a50', flama: '#171213' },
  kan: { ad: 'Kızıl Yas', ahsap: '#2f2d30', ahsap2: '#232125', serit: '#141316', guverte: '#584c45', kemik: '#d2c9b4', kemikLeke: '#75654f', demir: '#3c414a', pirinc: '#9d8a62', vurgu: '#7a1620', cam: '#ff7a3a', goz: '#ff4a28',
    yelken: '#6d1c20', kanat: '#7c1a1e', yelkenKoyu: '#21090b', arma: '#ded3bb', armaIc: '#1c0c0d', zar: '#2a191b', zarKoyu: '#120a0c', damar: '#7a2a2e', flama: '#5c0f15' },
  hayalet: { ad: 'Hayalet Gecesi', ahsap: '#2a3440', ahsap2: '#202834', serit: '#121821', guverte: '#4d5560', kemik: '#c3ccd1', kemikLeke: '#5c6c74', demir: '#46505c', pirinc: '#93a4b0', vurgu: '#12504c', cam: '#4ff0cc', goz: '#46ffd2',
    yelken: '#37404f', kanat: '#2a4650', yelkenKoyu: '#12161e', arma: '#9fe8d6', armaIc: '#141a22', zar: '#1b2a32', zarKoyu: '#0b1216', damar: '#3e8a80', flama: '#10161c' }
};

// Oyunda uzaktan seçilsin: kontrast ve doygunluk renklerin kendisinde (sonradan filtre yok).
// Koyular çok az koyulaşır, açıklar açılır; dönme noktası gövdenin koyu tonu.
const belirgin = h => { const c = new THREE.Color(h), t = c.getHSL({}, THREE.SRGBColorSpace);
  return '#' + c.setHSL(t.h, Math.min(1, t.s * 1.38), Math.max(0, Math.min(.94, (t.l - .22) * 1.26 + .22)), THREE.SRGBColorSpace).getHexString(); };
for (const p of Object.values(PALETLER)) for (const k in p) if (k !== 'ad') p[k] = belirgin(p[k]);

export const rastgele = t => () => (t = t * 16807 % 2147483647) / 2147483647;
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const ton = (h, k, a = 1) => `rgba(${rgb(h).map(v => Math.max(0, Math.min(255, v * k)) | 0)},${a})`;

export function doku(c, { tekrar = true } = {}) {
  const t = new THREE.CanvasTexture(c); t.anisotropy = 16; // oyun renkleri dönüştürmeden kullanır: tuvalde ne boyandıysa o
  if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// Yükseklik tuvalinden (gri) normal haritası
function normalden(yuk, guc) {
  const w = yuk.width, h = yuk.height, s = yuk.getContext('2d').getImageData(0, 0, w, h).data, [c, g] = tuval(w, h), o = g.createImageData(w, h), d = o.data;
  const H = (x, y) => s[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const nx = (H(x - 1, y) - H(x + 1, y)) * guc, ny = (H(x, y + 1) - H(x, y - 1)) * guc, l = Math.hypot(nx, ny, 1), i = (y * w + x) * 4;
    d[i] = (nx / l * .5 + .5) * 255; d[i + 1] = (ny / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
  }
  g.putImageData(o, 0, 0); return doku(c);
}
// sarmalanan dikdörtgen: doku yatayda dikişsiz tekrar eder
const sar = (g, W, x, y, w, h) => { g.fillRect(x, y, w, h); if (x + w > W) g.fillRect(x - W, y, w, h); if (x < 0) g.fillRect(x + W, y, w, h); };

// Katranlı eski tahta. 8×8 birim tekrar eder; kalaslar yatay. kalas: kalas yüksekliği (px)
export function ahsapDoku(renk, renk2, { tohum = 7, kalas = 40, W = 2048, H = 1024, civi = true } = {}) {
  const rn = rastgele(tohum), [c, g] = tuval(W, H), [y, gy] = tuval(W, H), [p, gp] = tuval(W, H);
  gy.fillStyle = '#808080'; gy.fillRect(0, 0, W, H); gp.fillStyle = 'rgb(190,190,190)'; gp.fillRect(0, 0, W, H);
  const n = Math.round(H / kalas), kh = H / n;
  for (let j = 0; j < n; j++) {
    const y0 = j * kh; let x = rn() * W, son = x + W;
    while (x < son - 1) {
      let l = W * (.14 + rn() * .22); if (son - x - l < W * .08) l = son - x;
      const k = .82 + rn() * .36; g.fillStyle = ton(rn() < .3 ? renk2 : renk, k); sar(g, W, x % W, y0, l + 1, kh + 1);
      for (let i = 0; i < l / 7; i++) { const lx = x + rn() * l, ll = 20 + rn() * 130, ly = y0 + 3 + rn() * (kh - 6), ac = rn() < .42; g.fillStyle = ac ? ton(renk, 1.75, .16 + rn() * .18) : ton(renk2, .35, .25 + rn() * .3); sar(g, W, lx % W, ly, ll, 1 + rn() * 1.6); gy.fillStyle = ac ? 'rgba(170,170,170,.5)' : 'rgba(80,80,80,.6)'; sar(gy, W, lx % W, ly, ll, 2); }
      if (rn() < .22) { const bx = (x + rn() * l) % W, by = y0 + kh * (.3 + rn() * .4), r = 3 + rn() * 6; for (let q = 3; q; q--) { g.strokeStyle = ton(renk2, .4, .5); g.lineWidth = 1.4; g.beginPath(); g.ellipse(bx, by, r * q * .8, r * q * .34, 0, 0, 7); g.stroke(); } }
      g.fillStyle = 'rgba(8,6,6,.85)'; sar(g, W, x % W, y0, 3, kh); gy.fillStyle = '#202020'; sar(gy, W, x % W, y0, 3, kh); // ek yeri
      if (civi) for (const dx of [12, l - 12]) for (const dy of [.28, .72]) { const cx = (x + dx) % W, cy = y0 + kh * dy; g.fillStyle = 'rgba(8,7,8,.9)'; g.beginPath(); g.arc(cx, cy, 3.6, 0, 7); g.fill(); g.fillStyle = 'rgba(190,180,165,.35)'; g.beginPath(); g.arc(cx - 1, cy - 1.2, 1.4, 0, 7); g.fill(); gy.fillStyle = '#e0e0e0'; gy.beginPath(); gy.arc(cx, cy, 3.4, 0, 7); gy.fill(); gp.fillStyle = 'rgb(120,120,120)'; gp.beginPath(); gp.arc(cx, cy, 3.6, 0, 7); gp.fill(); }
      x += l;
    }
    // derz: koyu boşluk + altındaki kalasın pahlı üst kenarında ince ışık
    g.fillStyle = 'rgba(6,4,4,.88)'; g.fillRect(0, y0 - 2, W, 4); g.fillStyle = ton(renk, 2.0, .30); g.fillRect(0, y0 + 2, W, 2); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y0 + kh - 9, W, 7);
    const z = gy.createLinearGradient(0, y0, 0, y0 + kh); z.addColorStop(0, '#101010'); z.addColorStop(.14, 'rgba(150,150,150,.9)'); z.addColorStop(.5, 'rgba(128,128,128,0)'); z.addColorStop(.86, 'rgba(110,110,110,.9)'); z.addColorStop(1, '#101010'); gy.fillStyle = z; gy.fillRect(0, y0, W, kh);
  }
  for (let i = 0; i < 260; i++) { const x = rn() * W, yy = rn() * H, r = 12 + rn() * 60, ac = rn() < .35; const z = g.createRadialGradient(x, yy, 0, x, yy, r); z.addColorStop(0, ac ? 'rgba(190,180,165,.07)' : 'rgba(0,0,0,.16)'); z.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = z; g.fillRect(x - r, yy - r, r * 2, r * 2); }
  return { map: doku(c), normal: normalden(y, 3.2), puruz: doku(p) };
}

// Yaşlı kemik: sarımtırak fildişi, lekeler, gözenek ve kılcal çatlaklar
export function kemikDoku(renk, leke) {
  const rn = rastgele(91), W = 1024, [c, g] = tuval(W, W), [y, gy] = tuval(W, W);
  g.fillStyle = renk; g.fillRect(0, 0, W, W); gy.fillStyle = '#808080'; gy.fillRect(0, 0, W, W);
  const yay = (x, yy, f) => { for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) f(x + dx, yy + dy); };
  for (let i = 0; i < 260; i++) { const x = rn() * W, yy = rn() * W, r = 14 + rn() * 90, koyu = rn() < .7; yay(x, yy, (a, b) => { const z = g.createRadialGradient(a, b, 0, a, b, r); z.addColorStop(0, koyu ? ton(leke, .9 + rn() * .2, .30) : ton(renk, 1.18, .35)); z.addColorStop(1, ton(leke, 1, 0)); g.fillStyle = z; g.fillRect(a - r, b - r, r * 2, r * 2); }); }
  for (let i = 0; i < 5200; i++) { const x = rn() * W, yy = rn() * W, r = .6 + rn() * 1.9; g.fillStyle = ton(leke, .55, .5); g.beginPath(); g.arc(x, yy, r, 0, 7); g.fill(); gy.fillStyle = '#404040'; gy.beginPath(); gy.arc(x, yy, r, 0, 7); gy.fill(); }
  for (let i = 0; i < 1400; i++) { const x = rn() * W, yy = rn() * W; g.fillStyle = ton(leke, .8, .18); g.fillRect(x, yy, 1.4, 8 + rn() * 34); }
  for (let i = 0; i < 70; i++) { let x = rn() * W, yy = rn() * W, a = rn() * 6.28, w = 2.6; for (let k = 0; k < 16; k++) { a += (rn() - .5) * 1.1; const nx = x + Math.cos(a) * 13, ny = yy + Math.sin(a) * 13; g.strokeStyle = ton(leke, .42, .8); g.lineWidth = w; g.beginPath(); g.moveTo(x, yy); g.lineTo(nx, ny); g.stroke(); gy.strokeStyle = '#181818'; gy.lineWidth = w + 1; gy.beginPath(); gy.moveTo(x, yy); gy.lineTo(nx, ny); gy.stroke(); x = nx; yy = ny; w *= .9; } }
  return { map: doku(c), normal: normalden(y, 2.4) };
}

// ---- Yelkenler ----
// Kurukafa + taç + çapraz tırpan: geminin tek nişanı
function nisan(g, x, y, r, renk, ic) {
  g.save(); g.translate(x, y); g.scale(r / 100, r / 100); g.lineJoin = 'miter'; g.miterLimit = 4;
  const ciz = (yol, doldur = renk) => { g.beginPath(); yol(); g.closePath(); g.fillStyle = doldur; g.fill(); };
  for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.rotate(-.72);
    g.fillStyle = renk; g.fillRect(-4.5, -112, 9, 236);                                  // sap
    ciz(() => { g.moveTo(3, -112); g.bezierCurveTo(-46, -128, -92, -104, -108, -58); g.bezierCurveTo(-78, -90, -44, -96, 3, -86); });   // ağız
    ciz(() => g.rect(-8, 112, 16, 14)); g.restore(); }
  ciz(() => { g.moveTo(-50, -18); g.bezierCurveTo(-54, -78, 54, -78, 50, -18); g.lineTo(46, 8); g.lineTo(30, 18); g.lineTo(24, 38); g.lineTo(-24, 38); g.lineTo(-30, 18); g.lineTo(-46, 8); });
  ciz(() => { g.moveTo(-27, 44); g.lineTo(27, 44); g.lineTo(20, 66); g.lineTo(-20, 66); });
  for (const s of [-1, 1]) ciz(() => { g.moveTo(s * 7, -12); g.lineTo(s * 40, -26); g.lineTo(s * 36, -2); g.lineTo(s * 16, 4); }, ic);
  ciz(() => { g.moveTo(0, 6); g.lineTo(8, 24); g.lineTo(-8, 24); }, ic);
  for (let i = -2; i <= 2; i++) { g.fillStyle = ic; g.fillRect(i * 9 - 1.3, 30, 2.6, 8); g.fillRect(i * 8 - 1.2, 44, 2.4, 9); }
  ciz(() => { g.moveTo(-48, -50); g.lineTo(-58, -100); g.lineTo(-33, -74); g.lineTo(-22, -106); g.lineTo(-8, -76); g.lineTo(0, -116); g.lineTo(8, -76); g.lineTo(22, -106); g.lineTo(33, -74); g.lineTo(58, -100); g.lineTo(48, -50); g.lineTo(30, -58); g.lineTo(0, -62); g.lineTo(-30, -58); });
  g.restore();
}
// Yıpranma: etekte yırtık diller, birkaç delik; orta alan temiz kalır
function yirt(g, W, H, rn, delik = 5) {
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  g.beginPath(); g.moveTo(0, H + 2); let x = 0, i = 0;
  while (x < W) { const w = 22 + rn() * 54, d = (i % 4 === 1 ? 80 + rn() * 120 : 18 + rn() * 54); g.lineTo(x, H - 6 - rn() * 14); g.lineTo(x + w * (.35 + rn() * .3), H - d); x += w; i++; }
  g.lineTo(W, H - 10); g.lineTo(W, H + 2); g.closePath(); g.fill();
  for (const s of [0, 1]) for (let k = 0; k < 4; k++) { const y = H * (.2 + rn() * .65), d = 16 + rn() * 46, h = 14 + rn() * 40, ex = s ? W : 0, yn = s ? -1 : 1; g.beginPath(); g.moveTo(ex - yn * 2, y - h); g.lineTo(ex + yn * d, y + rn() * 10); g.lineTo(ex - yn * 2, y + h * .5); g.fill(); }
  for (let k = 0; k < delik; k++) { const s = k % 2 ? 1 : -1, cx = W / 2 + s * W * (.24 + rn() * .2), cy = H * (.36 + rn() * .48), r = 14 + rn() * 36; g.beginPath(); for (let q = 0; q < 9; q++) { const a = q / 9 * 6.283, rr = r * (.35 + rn() * .9); g.lineTo(cx + Math.cos(a) * rr * .7, cy + Math.sin(a) * rr * 1.25); } g.closePath(); g.fill(); }
  g.restore();
}
export function yelkenDoku(p, armali, tohum = 5, { W = 1408, H = 1024, kanat = false } = {}) {
  const rn = rastgele(tohum), [c, g] = tuval(W, H), ana = kanat ? p.kanat : p.yelken;
  // ışık yelkenin karnında toplanır, serene ve kenarlara doğru koyulaşır
  const z = g.createLinearGradient(0, 0, 0, H); z.addColorStop(0, ton(ana, .66)); z.addColorStop(.42, ton(ana, 1.16)); z.addColorStop(.78, ton(ana, .98)); z.addColorStop(1, ton(ana, .64)); g.fillStyle = z; g.fillRect(0, 0, W, H);
  const orta = g.createRadialGradient(W / 2, H * .48, H * .1, W / 2, H * .5, W * .62); orta.addColorStop(0, ton(ana, 1.28, .42)); orta.addColorStop(.6, ton(ana, 1, 0)); orta.addColorStop(1, ton(p.yelkenKoyu, 1, .62)); g.fillStyle = orta; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 110; i++) { const x = rn() * W, y = rn() * H, r = 30 + rn() * 170, koyu = rn() < .66; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, koyu ? ton(p.yelkenKoyu, 1, .24) : ton(ana, 1.35, .20)); q.addColorStop(1, ton(p.yelkenKoyu, 1, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let y = 0; y < H; y += 4) { g.fillStyle = rn() < .5 ? 'rgba(0,0,0,.045)' : 'rgba(255,240,215,.03)'; g.fillRect(0, y, W, 1.5); }
  // kemik parmakların gölgesi ve aralarındaki damarlar: serenden etek uçlarına
  g.lineCap = 'round';
  for (const t of [-1, -.5, 0, .5, 1]) { const x0 = W * (.5 - t * .15), x1 = W * (.5 - t * .5);
    for (const [w, a] of [[58, .10], [30, .16], [12, .26]]) { g.strokeStyle = ton(p.yelkenKoyu, .8, a); g.lineWidth = w; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, H); g.stroke(); }
    for (let k = 1; k < 7; k++) { const y = H * k / 7.4, x = x0 + (x1 - x0) * y / H; for (const yn of [-1, 1]) { g.strokeStyle = ton(p.yelkenKoyu, 1, .20); g.lineWidth = 3 + rn() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + yn * 50, y + 14, x + yn * (80 + rn() * 70), y + 50 + rn() * 50); g.stroke(); } } }
  for (let k = 0; k < 5; k++) { const s = k % 2 ? 1 : -1, x = W / 2 + s * W * (.2 + rn() * .2) - 50, y = H * (.2 + rn() * .55), w = 50 + rn() * 80, h = 40 + rn() * 70; g.fillStyle = ton(ana, rn() < .5 ? .74 : 1.14, .75); g.beginPath(); g.moveTo(x, y + rn() * 8); g.lineTo(x + w, y); g.lineTo(x + w - rn() * 8, y + h); g.lineTo(x + rn() * 8, y + h - 4); g.closePath(); g.fill(); g.setLineDash([9, 7]); g.strokeStyle = ton(p.yelkenKoyu, .7, .7); g.lineWidth = 3; g.stroke(); g.setLineDash([]); } // yamalar
  if (armali) nisan(g, W / 2, H * .47, H * .29, p.arma, p.armaIc);
  yirt(g, W, H, rn, armali ? 5 : kanat ? 7 : 9); return c;
}
export function bayrakDoku(p) {
  const [c, g] = tuval(512, 128); g.fillStyle = p.flama; g.fillRect(0, 0, 512, 128); nisan(g, 86, 66, 46, ton(p.kemik, 1), p.flama);
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(514, 30); g.lineTo(380, 54); g.lineTo(514, 70); g.lineTo(420, 92); g.lineTo(514, 104); g.fill(); return c;
}
// Yarasa kanadı zarı: u parmak boyunca (0 kök → 1 uç), v parmaklar arası
export function zarDoku(p) {
  const rn = rastgele(17), W = 1024, [c, g] = tuval(W, W);
  const z = g.createLinearGradient(0, 0, W, 0); z.addColorStop(0, ton(p.zarKoyu, 1)); z.addColorStop(.4, ton(p.zar, .95)); z.addColorStop(.85, ton(p.zar, 1.35)); z.addColorStop(1, ton(p.zar, .7)); g.fillStyle = z; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 380; i++) { const x = rn() * W, y = rn() * W, r = 8 + rn() * 50; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rn() < .6 ? ton(p.zarKoyu, 1, .35) : ton(p.damar, 1.1, .16)); q.addColorStop(1, ton(p.zarKoyu, 1, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const damar = (x, y, a, w, n) => { for (let k = 0; k < n && w > .5; k++) { a += (rn() - .5) * .5; const nx = x + Math.cos(a) * 24, ny = y + Math.sin(a) * 24; g.strokeStyle = ton(p.damar, 1, .55); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); if (rn() < .13) damar(nx, ny, a + (rn() < .5 ? 1 : -1) * (.5 + rn() * .5), w * .6, n >> 1); x = nx; y = ny; w *= .965; } };
  for (let i = 0; i < 9; i++) damar(rn() * 120, W * (i + .5) / 9, (rn() - .5) * .4, 7, 42);
  for (const y of [0, W]) { const q = g.createLinearGradient(0, y, 0, y ? y - 90 : 90); q.addColorStop(0, ton(p.zarKoyu, .6, .9)); q.addColorStop(1, ton(p.zarKoyu, 1, 0)); g.fillStyle = q; g.fillRect(0, y ? y - 90 : 0, W, 90); }
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(W + 2, 0); for (let y = 0; y <= W; y += 46) g.lineTo(W - (y % 92 ? 8 + rn() * 70 : 4), y); g.lineTo(W + 2, W); g.fill();
  for (let k = 0; k < 7; k++) { const cx = W * (.5 + rn() * .38), cy = W * (.12 + rn() * .76), r = 8 + rn() * 24; g.beginPath(); for (let q = 0; q < 9; q++) { const a = q / 9 * 6.283, rr = r * (.3 + rn()); g.lineTo(cx + Math.cos(a) * rr * 1.5, cy + Math.sin(a) * rr * .7); } g.fill(); }
  return c;
}

// ---- Sade yelken: düz bez, ince dikişler; nişan yalnız ana yelkende ve küçük ----
const BEZ = { katran: ['#cbb78c', '#4a2018'], kan: ['#7d2229', '#e3d8c0'], hayalet: ['#76879f', '#c9f4e8'] };
// Kara Sancak: koyu bez, büyük nişan, yırtık etek
const KARA = { katran: ['#332d27', '#e6d5a8'], kan: ['#46151a', '#eadfc6'], hayalet: ['#2b3749', '#d2fbee'] };
export function sadeDoku(p, armali, tohum, kara) {
  const W = 1024, H = 768, rn = rastgele(tohum), [c, g] = tuval(W, H), [bez, resim] = (kara ? KARA : BEZ)[Object.keys(PALETLER).find(k => PALETLER[k] === p)];
  const z = g.createLinearGradient(0, 0, 0, H); z.addColorStop(0, ton(bez, .80)); z.addColorStop(.45, ton(bez, 1.14)); z.addColorStop(1, ton(bez, .86)); g.fillStyle = z; g.fillRect(0, 0, W, H);
  const o = g.createRadialGradient(W / 2, H * .46, H * .15, W / 2, H * .5, W * .68); o.addColorStop(0, 'rgba(255,255,255,.08)'); o.addColorStop(1, 'rgba(8,10,16,.28)'); g.fillStyle = o; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const x = rn() * W, y = rn() * H, r = 60 + rn() * 160, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rn() < .6 ? 'rgba(10,12,18,.10)' : 'rgba(255,255,255,.06)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let x = W / 9; x < W - 4; x += W / 9) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x, 0, 2.5, H); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 3, 0, 1.5, H); }
  g.fillStyle = 'rgba(12,14,20,.55)'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 12, W, 12); g.fillRect(0, 0, 8, H); g.fillRect(W - 8, 0, 8, H);
  if (armali) nisan(g, W / 2, H * .47, H * (kara ? .34 : .23), resim, ton(bez, .7));
  if (kara) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, H + 2); for (let x = 0, i = 0; x <= W; x += 32, i++) g.lineTo(x, H - (i % 2 ? 22 + rn() * 64 : 2)); g.lineTo(W, H + 2); g.fill(); g.globalCompositeOperation = 'source-over'; }
  return c;
}
