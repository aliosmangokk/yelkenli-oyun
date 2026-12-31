// Deniz canlısı sürülerinin gezi yolu: adalara değmeyen, yumuşak dönen kapalı halkalar.
// Kullanım: node tools/deniz-canlisi/yol.mjs <harita kodu> [sürü sayısı=3] [tohum=1]   → shared/canliYollari.js (öteki haritalara dokunmaz)
// Her nokta 25 m arayla [x, z, kıyı payı]. Harita veya ada yeri değişince yeniden çalıştır.
import { writeFileSync, existsSync } from 'node:fs';
import { HARITALAR } from '../../shared/haritalar.js';
import { haritaKiyiTestiAl } from '../../shared/adaMaskeleri.js';

const [harita, adet = 3, tohum = 1] = process.argv.slice(2), H = HARITALAR[harita]; if (!H) throw new Error('harita yok: ' + harita);
const KENAR = H.yaricap - 110, KIYI = 42, ADIM = 25, DONUS = 65, mes = haritaKiyiTestiAl(harita).mesafe;
let r0 = +tohum * 7919 + 13; const rs = () => (r0 = (r0 * 16807) % 2147483647) / 2147483647;
const pay = (x, z) => { const m = Math.min(mes(x, z), KENAR - Math.max(Math.abs(x), Math.abs(z)) + KIYI), g = H.liman?.guvenli; return g ? Math.min(m, Math.hypot(x - g.x, z - g.z) - g.r - 40 + KIYI) : m; };
const aralikla = (P, n) => { const L = [0]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const T = L[P.length], c = n || Math.round(T / ADIM), o = []; for (let k = 0, i = 0; k < c; k++) { const u = T * k / c; while (L[i + 1] < u) i++; const f = (u - L[i]) / (L[i + 1] - L[i] || 1), a = P[i], b = P[(i + 1) % P.length]; o.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } return o; };
// Açık suda 20 m'lik ızgara. GEN: karaya ve sınıra geniş uzaklık (tavan 170 m); suyun ortası ucuz, kıyı pahalı
const G = 20, GN = Math.floor(2 * KENAR / G) + 1, gx = i => i % GN * G - KENAR, gz = i => (i / GN | 0) * G - KENAR, PAY = Float32Array.from({ length: GN * GN }, (_, i) => pay(gx(i), gz(i)));
const kiyi = [...PAY.keys()].filter(i => PAY[i] < 40), GEN = PAY.map((m, i) => { if (m < 0) return 0; let d = 170; for (const k of kiyi) { const u = Math.hypot(gx(i) - gx(k), gz(i) - gz(k)) + 40; if (u < d) d = u; } return Math.min(d, KENAR - Math.max(Math.abs(gx(i)), Math.abs(gz(i))) + 70); });
const gen = (x, z) => { const u = Math.max(0, Math.min(GN - 1.001, (x + KENAR) / G)), w = Math.max(0, Math.min(GN - 1.001, (z + KENAR) / G)), i = u | 0, j = w | 0, f = u - i, g = w - j, k = j * GN + i; return (GEN[k] * (1 - f) + GEN[k + 1] * f) * (1 - g) + (GEN[k + GN] * (1 - f) + GEN[k + GN + 1] * f) * g; };
const BED = GEN.map((d, i) => PAY[i] < KIYI ? 0 : 1 + ((170 - d) / 75) ** 2), acik = [...BED.keys()].filter(i => GEN[i] > 95);
function rota(a, b, dolu) { // Dijkstra + kuş uçuşu; aynı sudan geri dönmesin diye kullanılan kareler pahalı
  const D = new Float32Array(GN * GN).fill(1e9), O = new Int32Array(GN * GN).fill(-1), kap = new Uint8Array(GN * GN), sira = [[0, a]]; D[a] = 0;
  while (sira.length) {
    let e = 0; for (let i = 1; i < sira.length; i++) if (sira[i][0] < sira[e][0]) e = i; const [, u] = sira[e]; sira[e] = sira.at(-1); sira.pop(); if (kap[u]) continue; kap[u] = 1; if (u === b) break;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = u % GN + dx, z = (u / GN | 0) + dz, v = z * GN + x; if (x < 0 || z < 0 || x >= GN || z >= GN || !BED[v] || kap[v]) continue; const d = D[u] + Math.hypot(dx, dz) * BED[v] * (dolu[v] ? 6 : 1); if (d < D[v]) { D[v] = d; O[v] = u; sira.push([d + Math.hypot(gx(v) - gx(b), gz(v) - gz(b)) / G, v]); } }
  }
  if (O[b] < 0) return null; const y = []; for (let v = b; v !== a; v = O[v]) y.push(v); return y.reverse();
}
function dene(kullanilan) {
  // Birbirinden uzak 3-5 açık su noktasını dolaşan halka
  const n = 3 + (rs() * 3 | 0), K = [acik[rs() * acik.length | 0]]; for (let d = 0; K.length < n && d < 60; d++) { const v = acik[rs() * acik.length | 0]; if (K.every(q => { const u = Math.hypot(gx(q) - gx(v), gz(q) - gz(v)); return u > 330 && u < 1100; })) K.push(v); } if (K.length < n) return null;
  const mx = K.reduce((t, q) => t + gx(q), 0) / n, mz = K.reduce((t, q) => t + gz(q), 0) / n; K.sort((p, q) => Math.atan2(gz(p) - mz, gx(p) - mx) - Math.atan2(gz(q) - mz, gx(q) - mx));
  const dolu = new Uint8Array(GN * GN); let P = []; for (let i = 0; i < n; i++) { const y = rota(K[i], K[(i + 1) % n], dolu); if (!y) return null; for (const v of y) { P.push([gx(v), gz(v)]); for (let a = -3; a < 4; a++) for (let b = -3; b < 4; b++) { const q = v + a + b * GN; if (q >= 0 && q < dolu.length) dolu[q] = 1; } } }
  P = aralikla(P);
  for (let it = 0; it < 500; it++) { // köşeleri yuvarlar ama halkayı büzmez (Taubin); kıyı iter
    const N = P.length, Q = P.map(p => p.slice()), w = it & 1 ? -.52 : .5; if (N < 40) return null;
    for (let i = 0; i < N; i++) {
      const p = P[i], a = P[(i + N - 4) % N], b = P[(i + 4) % N]; Q[i][0] += ((a[0] + b[0]) / 2 - p[0]) * w; Q[i][1] += ((a[1] + b[1]) / 2 - p[1]) * w;
      const m = gen(p[0], p[1]), e = 14, x = gen(p[0] + e, p[1]) - gen(p[0] - e, p[1]), z = gen(p[0], p[1] + e) - gen(p[0], p[1] - e), g = Math.hypot(x, z), f = m < 75 ? Math.min(6, (75 - m) * .25) : m < 120 ? (120 - m) * .012 : 0; if (g > .01 && f) { Q[i][0] += x / g * f; Q[i][1] += z / g * f; }
    }
    P = it % 20 === 19 ? aralikla(Q) : Q;
  }
  P = aralikla(P); const N = P.length, L = N * ADIM; if (L < 1500 || L > 3600) return null;
  let enDar = 1e9, enKivri = 1e9, ort = 0;
  for (let i = 0; i < N; i++) { const m = pay(...P[i]); enDar = Math.min(enDar, m); ort += Math.min(140, gen(...P[i])); const a = P[(i + N - 2) % N], b = P[i], c = P[(i + 2) % N], h1 = Math.atan2(b[1] - a[1], b[0] - a[0]), h2 = Math.atan2(c[1] - b[1], c[0] - b[0]), d = Math.abs(Math.atan2(Math.sin(h2 - h1), Math.cos(h2 - h1))); enKivri = Math.min(enKivri, 2 * ADIM / Math.max(d, 1e-6)); }
  if (enDar < KIYI || enKivri < DONUS) return null;
  // Başka sürünün suyuna girmeyen, haritayı dolaşan halka iyidir
  let uzak = 0; for (const p of P) { let d = 420; for (const q of kullanilan) d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1])); uzak += d; }
  return { P, enKivri, puan: Math.min(L, 2800) * .12 + ort / N * 5 + uzak / N * 4 + Math.min(enKivri, 180) * 2 };
}
// Birkaç dizilişten, haritanın en çok suyundan görünen seçilir (görüş 230 m)
let secilen = null; const kapsam = Y => acik.filter(i => Y.some(y => y.P.some(p => Math.hypot(p[0] - gx(i), p[1] - gz(i)) < 230))).length / acik.length;
for (let d = 0; d < 8; d++) {
  const Y = [], hepsi = [];
  for (let s = 0; s < +adet; s++) { let en = null; for (let k = 0; k < 150; k++) { const y = dene(hepsi); if (y && (!en || y.puan > en.puan)) en = y; } if (en) { Y.push(en); hepsi.push(...en.P); } }
  const k = Y.length === +adet ? kapsam(Y) : 0; if (!secilen || k > secilen.k) secilen = { Y, k };
}
const yollar = secilen.Y.map(y => y.P.map(([x, z]) => [Math.round(x), Math.round(z), Math.round(Math.min(64, pay(x, z)))]));
secilen.Y.forEach((y, i) => console.log(`sürü ${i + 1}: ${y.P.length * ADIM} m, en dar kıyı payı ${Math.min(...yollar[i].map(p => p[2]))} m, en sert dönüş yarıçapı ${Math.round(y.enKivri)} m`)); console.log(`açık suyun %${Math.round(secilen.k * 100)}'i bir sürünün görüş alanından geçiyor`);
const dosya = new URL('../../shared/canliYollari.js', import.meta.url), eski = existsSync(dosya) ? (await import(dosya)).CANLI_YOLLARI : {};
eski[harita] = yollar;
writeFileSync(dosya, `// Otomatik üretildi: tools/deniz-canlisi/yol.mjs (elle düzenleme). Nokta: x, z, kıyı payı (m); noktalar ${ADIM} m aralıklı kapalı halka\nexport const CANLI_YOLLARI = {\n${Object.entries(eski).map(([h, Y]) => `  ${h}: [\n${Y.map(y => '    ' + JSON.stringify(y)).join(',\n')}\n  ]`).join(',\n')}\n};\n`);
