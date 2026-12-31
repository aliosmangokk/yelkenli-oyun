// BABA ÖLÜM kanat yelkenleri: biçim + zar resmi. Kurukafa, geminin baş figüründen Blender'da çizilen resim.
const PI = Math.PI;
const rastgele = t => () => (t = t * 16807 % 2147483647) / 2147483647;
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// Kanat profili (a = |u|, 0 direk .. 1 kanat ucu; y yelken boyu H cinsinden): kemik kol bileğe yükselir, uca iner
export const BILEK = .62, PARMAK = [.30, .62, .84, 1], TEPE = .34, DIP = 1;
export const kanatUst = a => a <= BILEK ? TEPE * Math.sin(a / BILEK * PI / 2) : TEPE * (1 - .9 * Math.pow((a - BILEK) / (1 - BILEK), 1.5));
const ETEK = [[0, -.56], [.30, -.86], [.62, -1], [.84, -.74], [1, -.16]];
export function kanatAlt(a) {
  let i = 1; while (i < ETEK.length - 1 && a > ETEK[i][0]) i++;
  const [a0, y0] = ETEK[i - 1], [a1, y1] = ETEK[i], f = Math.min(1, Math.max(0, (a - a0) / (a1 - a0)));
  return y0 + (y1 - y0) * f + (i === 1 ? .08 : .20) * Math.pow(Math.sin(PI * f), .6); // parmak uçları arasında oyuk
}
export const TARZ = {
  kara: { dip: '#05070d', orta: '#1d2937', isik: '#3f8f86' },
  kan: { dip: '#0c0509', orta: '#571219', isik: '#dc4630' }
};
let ARMA = null;
function armaAl() {
  if (!ARMA && typeof Image !== 'undefined') {
    ARMA = new Image();
    ARMA.src = '/gemi-kalip/babaolum_arma.png';
  }
  return ARMA;
}

function zarCiz(c, t, tohum, armali) {
  const g = c.getContext('2d'), W = c.width, H = c.height, rn = rastgele(tohum);
  const X = u => (u + 1) / 2 * W, Y = y => (TEPE - y) / (TEPE + DIP) * H;
  g.globalCompositeOperation = 'source-over'; g.fillStyle = t.orta; g.fillRect(0, 0, W, H);
  // parmak aralarından ışık geçer
  for (const s of [-1, 1]) {
    const uclar = [0, ...PARMAK];
    for (let i = 0; i < uclar.length - 1; i++) {
      const u = (uclar[i] + uclar[i + 1]) / 2, x = X(s * u), y = Y((kanatAlt(u) * 1.35 + kanatUst(u)) / 2.35), r = W * .11;
      const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, t.isik); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .82; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
    }
  }
  // kemik kol altında ve etekte koyulaşma
  for (const [f, ofs, renk] of [[kanatUst, 0, t.dip], [kanatAlt, 0, t.dip]]) for (const [kal, al] of [[H * .26, .22], [H * .15, .28], [H * .06, .5]]) {
    g.globalAlpha = al; g.strokeStyle = renk; g.lineWidth = kal; g.beginPath(); for (let i = 0; i <= 80; i++) { const u = i / 40 - 1; g[i ? 'lineTo' : 'moveTo'](X(u), Y(f(Math.abs(u)) + ofs)); } g.stroke(); }
  g.globalAlpha = 1;
  // leke ve is
  for (let i = 0; i < 130; i++) { const x = rn() * W, y = rn() * H, k = 20 + rn() * 150, q = g.createRadialGradient(x, y, 0, x, y, k); q.addColorStop(0, rn() < .75 ? 'rgba(0,0,0,.24)' : 'rgba(255,170,130,.09)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - k, y - k, k * 2, k * 2); }
  // bilekten parmaklara giden gölge ve damarlar
  g.lineCap = 'round';
  for (const s of [-1, 1]) for (const u of PARMAK) {
    const bx = X(s * BILEK), by = Y(TEPE), ux = X(s * u), uy = Y(kanatAlt(u));
    for (const [kal, al] of [[W * .030, .2], [W * .012, .45]]) { g.strokeStyle = `rgba(0,0,0,${al})`; g.lineWidth = kal; g.beginPath(); g.moveTo(bx, by); g.lineTo(ux, uy); g.stroke(); }
    g.strokeStyle = 'rgba(8,0,2,.42)';
    for (let k = 2; k < 10; k++) { const q = k / 10, x = bx + (ux - bx) * q, y = by + (uy - by) * q; for (const y_ of [-1, 1]) { g.lineWidth = 5 * (1 - q * .6); g.beginPath(); g.moveTo(x, y); const dx = y_ * W * (.018 + rn() * .03); g.quadraticCurveTo(x + dx * .7, y + H * .01, x + dx, y + H * (.03 + rn() * .09)); g.stroke(); } }
  }
  const armaImg = armali ? armaAl() : null;
  if (armaImg?.complete && armaImg.naturalWidth) {
    const b = W * .46, cx = W / 2, cy = Y(-.22);
    const q = g.createRadialGradient(cx, cy, b * .1, cx, cy, b * .62); q.addColorStop(0, 'rgba(0,0,0,.62)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(cx - b, cy - b, b * 2, b * 2);
    g.save(); g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 40; g.shadowOffsetY = 18; g.drawImage(armaImg, cx - b / 2, cy - b * .5, b, b); g.restore();
  }
  // etek boyunca pirinç şerit: gövdenin bordür diliyle aynı
  g.strokeStyle = '#b08a46'; g.lineWidth = H * .012; g.beginPath(); for (let i = 0; i <= 160; i++) { const u = i / 80 - 1; g[i ? 'lineTo' : 'moveTo'](X(u), Y(kanatAlt(Math.abs(u)) + .045)); } g.stroke();
  // yırtıklar: parmak aralarında birkaç uzun delik, iki yan eş
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  for (const [u0, h] of [[.46, .34], [.74, .30], [.17, .66]]) { const u = u0 + (rn() - .5) * .05, y = kanatAlt(u) * h + kanatUst(u) * (1 - h) - .2, r = W * (.008 + rn() * .012), sek = Array.from({ length: 11 }, () => .3 + rn());
    for (const s of [-1, 1]) { g.beginPath(); sek.forEach((k, i) => { const a = i / 11 * 2 * PI; g.lineTo(X(s * u) + s * Math.cos(a) * r * k, Y(y) + Math.sin(a) * r * 2.6 * k); }); g.closePath(); g.fill(); } }
  g.globalCompositeOperation = 'source-over';
}
const CIZ = { ana: [1664, 984, 91, true], zar: [1280, 768, 23, false] };
// gemi portresi arma resmi inmeden çekilmesin
export const yelkenArmaHazir = () => { const a = armaAl(); return !a || (a.complete && a.naturalWidth) ? Promise.resolve() : a.decode().catch(() => {}); };
// çizilmiş tuval; arma resmi sonradan inerse yeniden çizilip bitince() çağrılır
export function yelkenResmi(tur, tarz, bitince) {
  const [W, H, tohum, armali] = CIZ[tur], [c] = tuval(W, H), ciz = () => zarCiz(c, TARZ[tarz], tohum, armali);
  ciz();
  const a = armali ? armaAl() : null;
  if (a && !(a.complete && a.naturalWidth)) a.addEventListener('load', () => { ciz(); bitince?.(); }, { once: true });
  return c;
}
