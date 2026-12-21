// ÇELİK RÜZGÂR gövdesi: düz bordalı, tek yatay hizada 8 ağır toplu, V kesitli savaş gemisi. Kimliği: bordaları sarıp kıçta tek kuyrukta birleşen tüylü yılan (celikRuzgarYilan.js), yukarı doğru incelip geriye süzülen kıç, dışa asılı demir menteşeli dümen, katranlı eski ahşap. Bütün gövde tek matematiksel yüzeydir;
// yarısı kurulur, öbür yarısı aynalanır: sancak ve iskele birebir eştir. Ayrıntı tools/blender-kalip/celik_ruzgar.py dokusundan gelir.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { kalipParca, kalipSerit, kalipDoku, kalipMalzeme } from './gemiKalip.js';
import { yansimaUniform } from './kraliyetKalyonuGovde.js';
import { PARCA, SERIT, DUZ } from './celikRuzgarKalip.js';
import { tuyluYilan } from './celikRuzgarYilan.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), R = (a, b, t) => a + (b - a) * t;
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const st = (a, b, x) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---- Gövde yüzeyi: s kıçtan (0) bodoslamaya (1), y yükseklik ----
const TABAN = -2, YARI_EN = 2.38, SU = -.15;
const HAT = 4.85;                                                     // düz ana hat: kaplama, kuşaklar ve toplar buna göre dümdüz gider; yalnız küpeşte hafifçe kalkar
const xKic = y => -8.55 - .14 * (y - SU) - .032 * (y - SU) ** 2;      // yukarı çıktıkça geriye süzülen kıç bodoslaması (dümen buna asılır)
const xBas = y => 7.7 + 2.7 * Math.pow(Math.max(0, (y - SU) / 6), 1.15);
const xs = (s, y) => R(xKic(y), xBas(y), s);
const sBul = (x, y) => kis((x - xKic(y)) / (xBas(y) - xKic(y)));
const sal = s => HAT + .50 * Math.pow(Math.max(0, (s - .50) / .50), 2) + 1.0 * Math.pow(Math.max(0, (.40 - s) / .40), 2.2);
const KIC_S = .305, BAS_S = .805;                                     // güverte kırıkları
const kupeste = s => sal(s) + .62 * st(KIC_S + .04, KIC_S - .04, s) + .50 * st(BAS_S - .03, BAS_S + .03, s);
const guverteY = s => s > BAS_S ? sal(s) - .08 : s > KIC_S ? sal(s) - 1.12 : sal(KIC_S) + .26 + (sal(s) - sal(KIC_S)) * .8;
function yariEn(s, y) {
  const t = kis((y - SU) / 6), k = st(0, .34, t), a = R(.36, .64, k), b = R(.50, .33, k); // k: su hattından top kuşağına geçiş; kuşakta borda uzun ve düz
  const bas = 1 - Math.pow(Math.max(0, (s - a) / (1 - a)), 1.45 + 1.05 * k);     // su hattı bıçak, güverte hafif dolgun
  const kic = 1 - Math.pow(Math.max(0, 1 - s / b), 1.5 + .8 * k - .7 * st(2.9, 5.6, y)); // kıç kutu değil: top kuşağından yukarı çıktıkça incelir, bodoslamada sivri biter
  const kesit = y < 2.1 ? .60 + .40 * Math.sin(Math.PI / 2 * kis((y - SU) / (2.1 - SU))) : 1 - .085 * Math.pow((y - 2.1) / 4, 1.3); // V kesit: su hattı ince, top kuşağı en geniş yer
  return Math.max(.10, YARI_EN * bas * kic * kesit);
}
const nokta = (s, y, d = 0) => { const p = V(xs(s, y), y, yariEn(s, y)); return d ? p.addScaledVector(dik(s, y), d) : p; };
function dik(s, y) {
  const e = .004, a = nokta(Math.max(0, s - e), y), b = nokta(Math.min(1, s + e), y), c = nokta(s, y - .03), d = nokta(s, y + .03);
  const n = b.sub(a).cross(d.sub(c)); if (n.z < 0) n.negate(); n.y *= .3; return n.normalize();
}

// ---- Kurucular ----
const geoYap = (pos, uv, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
function ag(nu, nv, f, ters = false) { // f(u, v) → [p, u, v]
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, u, v] = f(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(u, v); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ters ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); }
  return geoYap(pos, uv, idx);
}
const duzle = g => { g = g.index ? g.toNonIndexed() : g; for (const ad of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(ad)) g.deleteAttribute(ad); return g; };
const ayna = k => { const h = duzle(k).clone(); for (const ad of ['position', 'normal']) { const a = h.attributes[ad]; for (let i = 0; i < a.count; i++) a.setZ(i, -a.getZ(i)); }
  for (const ad of Object.keys(h.attributes)) { const q = h.attributes[ad], n = q.itemSize, a = q.array; for (let i = 0; i < q.count; i += 3) for (let m = 0; m < n; m++) { const t = a[i * n + m]; a[i * n + m] = a[(i + 1) * n + m]; a[(i + 1) * n + m] = t; } } return h; };
const boya = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(typeof f === 'number' ? f : f(p.getX(i), p.getY(i), p.getZ(i)), i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const pahli = (bx, by, bz, pah = .03) => { const q = Math.min(pah, bx * .3, by * .3, bz * .3), a = bx / 2 - q, b = by / 2 - q, s = new THREE.Shape(); s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: bz - q * 2, bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelSegments: 1 }).translate(0, 0, -bz / 2 + q); };
const boru = (l, r0, r1, n, k = 6) => { const c = new THREE.CatmullRomCurve3(l), g = new THREE.TubeGeometry(c, n, 1, k), p = g.attributes.position, o = V(0, 0, 0); for (let i = 0; i <= n; i++) { c.getPointAt(i / n, o); const r = R(r0, r1, i / n); for (let j = 0; j <= k; j++) { const a = i * (k + 1) + j; p.setXYZ(a, o.x + (p.getX(a) - o.x) * r, o.y + (p.getY(a) - o.y) * r, o.z + (p.getZ(a) - o.z) * r); } } return g; };
const cubuk = (a, b, r0, r1, k = 8) => { const y = b.clone().sub(a); return new THREE.CylinderGeometry(r1, r0, y.length(), k).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), y.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };

// ---- Malzemeler ----
const KIZIL = { ad: 'Obsidyen ve yeşim', ek: '_kizil', isik: '#ffb45e', direk: '#3e4846', sus: '#d6b272', yelkenKenar: '#6a2a30', arma: '#5a1218', flama: '#8c1a22', govdeIsik: [2.05, 2.30, 2.28], susIsik: [1.25, 1.16, 1.04] };
export const RUZGAR_BITISLER = { kizil: KIZIL };
function camDoku(isik) { // sıcak ışıklı pencere: kurşun kayıt ve kenar gölgesi
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'), k = g.createRadialGradient(64, 150, 8, 64, 130, 150);
  k.addColorStop(0, '#fff6dc'); k.addColorStop(.40, isik); k.addColorStop(1, '#2a1a10'); g.fillStyle = k; g.fillRect(0, 0, 128, 256);
  g.fillStyle = 'rgba(14,12,14,.92)'; g.fillRect(60, 0, 8, 256); for (const y of [62, 126, 190]) g.fillRect(0, y, 128, 7);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
const matCache = new Map();
function malzemeler(id) {
  if (matCache.has(id)) return matCache.get(id);
  const b = RUZGAR_BITISLER[id], yol = a => kalipDoku(`/gemi-kalip/celik_ruzgar${a}.webp`, a.endsWith('normal') ? '#8080ff' : a.endsWith('orm') ? '#ff60a0' : '#6b7480'), uc = o => [yol(o + '_renk'), yol(o + '_normal'), yol(o + '_orm')];
  const [gr, gn, go] = uc(b.ek + '_guverte'); gr.colorSpace = THREE.SRGBColorSpace; for (const t of [gr, gn, go]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; }
  const cam = camDoku(b.isik), m = {
    govde: kalipMalzeme(...uc(b.ek + '_borda'), yansimaUniform.uGuc, { ayna: .46, gunes: 1.1, capraz: 1.3 }),
    guverte: new THREE.MeshStandardMaterial({ map: gr, normalMap: gn, roughnessMap: go, roughness: 1, metalness: 0, vertexColors: true }),
    kalip: kalipMalzeme(...uc(b.ek), yansimaUniform.uGuc, { ayna: .24, gunes: .34, capraz: .16 }), // eski demir ve kararmış pirinç ayna gibi parlamaz
    cam: new THREE.MeshStandardMaterial({ map: cam, emissiveMap: cam, emissive: 0xffffff, emissiveIntensity: .62, roughness: .4 })
  };
  // Oyun doğrusal ışıkla çizer: koyu ahşap tonları burada açılır
  m.govde.color.setRGB(...b.govdeIsik); m.govde.metalness = .5; m.guverte.color.setRGB(1.35, 1.35, 1.26); m.kalip.color.setRGB(...b.susIsik);
  m.govde.vertexColors = m.kalip.vertexColors = true; m.govde.side = THREE.DoubleSide;
  matCache.set(id, m); return m;
}

// ---- Gövdeyi kur ----
let kurulu = null;
function kur() {
  const kova = { govde: [], guverte: [], kalip: [], cam: [] }, uclar = [];
  const ekle = (k, g, c = 1) => kova[k].push(boya(duzle(g), c)), iki = (k, g, c = 1) => { ekle(k, g, c); ekle(k, ayna(g), c); };
  // Kodla çizilen küçük parça: aynı malzemenin düz maden yamasını kullanır (ek çizim çağrısı yok)
  const maden = (g, ad = 'sus') => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, ...DUZ[ad]); return g; };
  const ahsap = (g, k = .5) => { g = duzle(g); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) Math.abs(n.getY(i)) > .7 ? u.setXY(i, p.getX(i) * k, p.getZ(i) * k) : Math.abs(n.getX(i)) > .7 ? u.setXY(i, p.getZ(i) * k, p.getY(i) * k) : u.setXY(i, p.getX(i) * k, p.getY(i) * k); return g; };

  // Dış kaplama: kırıkta ve pruvada sık örgü. Köşe rengi: su hattı ıslak koyuluğu + kuşak altı gölgesi
  const ds = [...new Set([...Array(49)].map((_, i) => +(i / 48).toFixed(4)).concat([.005, .012, .03, .265, .285, .305, .325, .345, .775, .79, .805, .82, .835, .97, .99]))].sort((a, c) => a - c), N = ds.length - 1, sAl = u => ds[Math.round(u * N)];
  const golge = (x, y) => { const s = sBul(x, y), d = y - HAT; return (.50 + .50 * st(SU, SU + 1.0, y)) * (1 - .30 * Math.exp(-Math.pow((d + 3.78) / .16, 2))) * (1 - .28 * Math.exp(-Math.pow((d + 1.96) / .15, 2))) * (1 - .24 * Math.exp(-Math.pow((d + 1.14) / .13, 2))) * (1 - .26 * st(.32, .10, kupeste(s) - y)); };
  iki('govde', ag(N, 16, (u, v) => { const s = sAl(u), y = R(SU, kupeste(s), v), p = nokta(s, y); return [p, p.x / 8, (y - HAT + 6) / 8]; }), golge);
  const ic = (s, y, d = .20) => { const p = nokta(s, y); p.z = Math.max(0, p.z - d); if (s > .9) p.x -= d * (s - .9) * 8; return p; };
  iki('govde', ag(N, 1, (u, v) => { const s = sAl(u), p = ic(s, R(guverteY(s) - .1, kupeste(s), v)); return [p, p.x / 8, (p.y - HAT + 6.2) / 8]; }, true), .80);

  // Kuşaklar ve silmeler
  const kose = (y, d) => V(xKic(y) - d, y, yariEn(0, y) + d); // yan ve kıç şeritleri aynı köşe noktasında (gönye) birleşir
  const serit = (ad, s0, s1, dy, n, incel = 0, k = 1) => iki('kalip', kalipSerit(SERIT[ad], n, (i, d, y) => { const s = R(s0, s1, i / n), o = (incel ? R(1, incel, st(.80, 1, s)) : 1) * k, yy = (typeof dy === 'function' ? dy(s) : HAT + dy) + y * o; return s === 0 ? kose(yy, d) : nokta(s, yy, d * o - .01 * Math.min(1, s * 20)); }, p => p.x / 8));
  // Kalın ahşap kuşak: köşesi yuvarlanmış meşe kiriş, borda kaplamasının koyu bölümünü kullanır
  const kusak = (dy, h, d, s0 = 0, s1 = 1) => { const K = [[-.5, 0], [-.40, .8], [-.22, 1], [.22, 1], [.40, .8], [.5, 0]]; iki('govde', ag(56, 5, (u, v) => { const [a, b] = K[Math.round(v * 5)], s = R(s0, s1, u), y = HAT + dy + a * h, o = d * b, p = s === 0 ? kose(y, o) : nokta(s, y, o); return [p, p.x / 8, .66 + a * .066]; }), .82); };
  kusak(-3.62, .26, .13); kusak(-1.80, .26, .13); kusak(-1.04, .16, .09); // top kuşağının altı ve üstü, güverte hattı
  serit('halat', 0, 1, s => kupeste(s) - .20, 72, .7);
  kusak(-.10, .14, .08, .16, 1);
  serit('friz', KIC_S + .04, .985, -.56, 56, .75); serit('friz', 0, KIC_S - .045, s => kupeste(s) - .60, 22, .75); // basamaklı kıvrım bordürü: kıçta küpeşteyle birlikte yükselir
  const bas = (i, o, y) => { const s = ds[i], yk = kupeste(s), p = i ? nokta(s, yk).addScaledVector(dik(s, yk), o) : kose(yk, o); p.z = s > .992 ? Math.max(0, p.z) * (o < 0 ? 0 : 1) : Math.max(0, p.z); p.y += y; return p; };
  iki('govde', kalipSerit({ p: SERIT.baslik.p, v: [.63, .642, .65, .692, .70, .712] }, N, bas, p => p.x / 8, true), .95); // küpeşte başlığı: ahşap

  // ---- Baş: kısa ahşap mahmuz, ucunda oyma kıvrım ----
  const GAGA = V(11.35, 4.72, 0), SIRT = 4.55;
  const onEgri = new THREE.CatmullRomCurve3([V(7.82, SU, 0), V(8.35, 1.15, 0), V(9.10, 2.50, 0), V(10.05, 3.72, 0), V(10.80, 4.45, 0), GAGA]), on = onEgri.getPoints(28);
  const mz = t => R(.13, .15, t); // mahmuz levhasının yarı kalınlığı
  iki('govde', ag(28, 3, (u, v) => { const i = Math.round(u * 28), e = on[i], yA = R(SU, SIRT, u), a = V(xBas(yA) - .12, yA, .10), p = a.lerp(V(e.x, e.y, mz(u)), v); return [p, p.x / 8, (p.y - HAT + 6) / 8]; }), (x, y) => .55 + .45 * st(SU, SU + 1.2, y));
  { const g = ag(28, 1, (u, v) => { const i = Math.round(u * 28), e = on[i]; return [V(e.x, e.y, R(mz(u), -mz(u), v)), 0, 0]; }, true); ekle('kalip', maden(g, 'celik')); }
  ekle('kalip', maden(boru(on.map((q, i) => { const t = onEgri.getTangent(i / 28); return q.clone().add(V(t.y * .05, -t.x * .05, 0)); }), .085, .085, 30, 6), 'celik'));  // ağız boyunca parlak bıçak sırtı
  { const A = V(xBas(SIRT) - .12, SIRT, 0); iki('kalip', maden(ag(1, 1, (u, v) => [V(R(A.x, GAGA.x, u), R(A.y, GAGA.y, u), R(R(.10, mz(1), u), 0, v)), 0, 0]), 'celik')); ekle('kalip', maden(boru([A, A.clone().lerp(GAGA, .5), GAGA.clone().add(V(-.05, .04, 0))], .09, .08, 12, 6), 'celik')); }
  { const y = tuyluYilan({ nokta, dik, sBul, kupeste, HAT }); for (const [g, t] of y.yan) iki('kalip', g, t); for (const [g, t] of y.orta) ekle('kalip', g, t); }
  { const y = kupeste(1); ekle('kalip', maden(pahli(.52, .74, .36, .05).translate(xBas(y) - .16, y - .10, 0), 'celik')); ekle('kalip', maden(pahli(.62, .10, .46).translate(xBas(y) - .16, y + .30, 0))); } // iki küpeştenin buluştuğu baş baba

  // ---- Toplar: her yanda tek sıra 8 ağır top (ahşap çerçeve, demir menteşeli yukarı açık kapak) ----
  const KUSAK = -2.71;
  const koy = (g, p, ya) => g.rotateY(ya).translate(p.x, p.y, p.z);
  const NAMLU_Z = YARI_EN + .56; // bütün namlu uçları üstten bakınca da aynı çizgide biter
  const top = (x, dy, olc, boy) => {
    const y = HAT + dy, s = sBul(x, y), p = nokta(s, y), n = dik(s, y), ya = Math.atan2(n.x, n.z);
    { const w = .98, h = .92, k = .13, L = (g, x0, y0, z0) => koy(g.translate(x0, y0, z0), p, ya);
      iki('kalip', maden(L(new THREE.PlaneGeometry(w, h), 0, 0, .035), 'koyu'), .22);                                               // karanlık ağız
      for (const q of [-1, 1]) { iki('guverte', L(ahsap(pahli(w + k * 2, k, .16)), 0, q * (h + k) / 2, .06), .42); iki('guverte', L(ahsap(pahli(k, h, .16)), q * (w + k) / 2, 0, .06), .42); }
      const kap = g => L(g.translate(0, h / 2, .05).rotateX(1.12), 0, h / 2 + .13, .10), yuz = (g, vv) => { const a = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < a.count; i++) u.setXY(i, x / 8 + a.getX(i) / 8, vv + a.getY(i) / 8); return g; };
      iki('govde', kap(yuz(new THREE.BoxGeometry(w + .10, h, .09), .47)), 1.05);                                                     // kapak: iç yüzü solmuş kızıl
      for (const q of [-.28, .28]) { iki('kalip', maden(kap(new THREE.BoxGeometry(.09, h * .86, .14)), 'celik')); } }
    const geri = boy - (NAMLU_Z - p.z); iki('kalip', koy(kalipParca(PARCA.top).scale(olc, olc, boy / 2).translate(0, 0, -geri), p, 0));
    uclar.push([p.x, p.y, NAMLU_Z]); return p;
  };
  for (let i = 0; i < 8; i++) top(-5.5 + i * 1.22 + (i > 3 ? 1.55 : 0), KUSAK, 1.0, 2.0); // dörderli iki grup: arasından yılan geçer

  // ---- Güverteler ----
  const bomba = (w, e) => .09 * (1 - w * w);
  const gv = (s0, s1, tas = 0) => ekle('guverte', ag(Math.max(4, Math.round((s1 - s0) * 40)), 6, (u, v) => { const s = R(s0 - (tas & 1 ? .02 : 0), s1 + (tas & 2 ? .02 : 0), u), y = guverteY(kis(s, s0 + .001, s1 - .001)), e = Math.max(.02, yariEn(s, y) - .14), w = v * 2 - 1, x = xs(s, y); return [V(x, y + bomba(w), -w * e), x / 4, -w * e / 4]; }), (x, y, z) => { const e = yariEn(sBul(x, y), y); return .62 + .38 * st(0, .55, e - .14 - Math.abs(z)); });
  gv(.004, KIC_S); gv(KIC_S, BAS_S, 3); // alttaki güverte kırık duvarının altına sokulur
  gv(BAS_S, .985);
  // Güverte kenar oluğu: ince parlak çizgi
  for (const [a, b] of [[.02, KIC_S], [KIC_S, BAS_S], [BAS_S, .93]]) { const M = Math.max(4, Math.round((b - a) * 36)); iki('kalip', maden(ag(M, 1, (u, v) => { const s = R(a, b, u), y = guverteY(kis(s, a + .001, b - .001)), e = Math.max(.02, yariEn(s, y) - .14), z = Math.max(0, e - R(.34, .40, v)), w = z / e; return [V(xs(s, y), y + bomba(w) + .02, z), 0, 0]; }, true))); }
  const gY = (x, z = 0) => { let y = 5.5; for (let i = 0; i < 4; i++) y = guverteY(sBul(x, y)); const e = yariEn(sBul(x, y), y) - .14; return y + bomba(kis(z / e, -1, 1)); };
  // Kırık duvarı: parlak silme, torna babalı korkuluk, iki eş merdiven
  const kirik = (s, yon, korkuluk) => {
    const ust = guverteY(yon > 0 ? s - .001 : s + .001), alt = guverteY(yon > 0 ? s + .001 : s - .001), x = xs(s, ust), e = yariEn(s, ust) - .16, h = ust - alt;
    ekle('guverte', ahsap(pahli(.12, h, e * 2).translate(x, alt + h / 2, 0)), .60); ekle('kalip', maden(pahli(.20, .09, e * 2).translate(x + yon * .02, ust + .05, 0)));
    const mz2 = e * .66, n = 13; if (korkuluk) { for (let i = 0; i < n; i++) { const z = R(-e + .12, e - .12, i / (n - 1)); if (Math.abs(Math.abs(z) - mz2) < .36) continue; ekle('kalip', kalipParca(PARCA.baba).rotateX(-Math.PI / 2).translate(x, ust + .08, z)); }
      ekle('kalip', maden(pahli(.15, .08, (mz2 - .36) * 2).translate(x, ust + .62, 0), 'celik')); iki('kalip', maden(pahli(.15, .08, e - mz2 - .36).translate(x, ust + .62, (e + mz2 + .36) / 2), 'celik')); }
    const B = Math.max(3, Math.round(h / .24)); for (let i = 0; i < B; i++) iki('guverte', ahsap(pahli(.24, .06, .64, .012).translate(x + yon * (.16 + i * .20), ust - (i + .7) * h / B, mz2)), .92);
    for (const q of [-.35, .35]) iki('kalip', maden(cubuk(V(x + yon * .04, ust + .02, mz2 + q), V(x + yon * (.18 + B * .20), alt, mz2 + q), .045, .045, 5), 'celik'));
  };
  kirik(BAS_S, -1, true); kirik(KIC_S, 1, true);

  // ---- Güverte donanımı (hepsi orta hatta veya iki yanda eş) ----
  const izgara = (x, w, d) => { const y = gY(x); ekle('kalip', maden(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y + .05, 0), 'koyu'), .25);
    for (const q of [-1, 1]) { ekle('kalip', maden(pahli(w + .30, .20, .15).translate(x, y + .06, q * (d / 2 + .07)), 'celik')); ekle('kalip', maden(pahli(.15, .20, d).translate(x + q * (w / 2 + .07), y + .06, 0), 'celik')); }
    for (let i = 1; i < 6; i++) ekle('guverte', ahsap(new THREE.BoxGeometry(.07, .07, d).translate(x - w / 2 + i * w / 6, y + .10, 0)), .85); const m = Math.round(d / .24); for (let i = 1; i < m; i++) ekle('guverte', ahsap(new THREE.BoxGeometry(w, .06, .07).translate(x, y + .115, -d / 2 + i * d / m)), .95); };
  izgara(1.0, 1.3, 1.4); izgara(2.75, 1.3, 1.4);
  { const x = -2.75, y = gY(x); // ırgat
    const p = [[.62, 0], [.62, .10], [.40, .16], [.34, .55], [.40, .78], [.58, .84], [.58, 1.04], [.44, 1.12], [0, 1.16]].map(q => new THREE.Vector2(...q)); ekle('kalip', maden(new THREE.LatheGeometry(p, 14), 'celik'));
    kova.kalip.at(-1).translate(x, y, 0); for (let i = 0; i < 6; i++) ekle('kalip', maden(new THREE.CylinderGeometry(.035, .05, .85, 6).rotateZ(Math.PI / 2).translate(.92, .94, 0).rotateY(i * Math.PI / 3).translate(x, y, 0))); ekle('kalip', maden(new THREE.TorusGeometry(.585, .035, 5, 18).rotateX(Math.PI / 2).translate(x, y + .84, 0))); }
  { const x = -4.75, y = gY(x), r = .56; // çift çemberli dümen dolabı
    for (const q of [-.16, .16]) ekle('kalip', maden(new THREE.TorusGeometry(r, .05, 6, 22).rotateY(Math.PI / 2).translate(x + q, y + .92, 0), 'celik')); for (let i = 0; i < 8; i++) for (const q of [-.16, .16]) ekle('kalip', maden(new THREE.CylinderGeometry(.022, .04, .80, 6).translate(0, .40, 0).rotateX(i * Math.PI / 4).translate(x + q, y + .92, 0)));
    ekle('kalip', maden(new THREE.CylinderGeometry(.12, .12, .60, 10).rotateZ(Math.PI / 2).translate(x, y + .92, 0))); iki('kalip', maden(pahli(.44, .92, .10).translate(x, y + .46, .30), 'celik')); }
  { const x = -7.75, y = gY(x), w = 1.1, d = 1.0, h = .30; // kaptan kamarası tepe penceresi
    for (const q of [-1, 1]) { ekle('kalip', maden(pahli(w + .2, h, .12).translate(x, y + h / 2, q * d / 2), 'celik')); ekle('kalip', maden(pahli(.12, h, d).translate(x + q * w / 2, y + h / 2, 0), 'celik'));
      const eg = Math.atan2(.40, d / 2), n = Math.hypot(.40, d / 2); ekle('cam', new THREE.PlaneGeometry(w, n).rotateX(-Math.PI / 2 + q * eg).translate(x, y + h + .20, q * d / 4)); for (let i = 0; i < 5; i++) ekle('kalip', maden(new THREE.BoxGeometry(.05, .05, n).rotateX(q * eg).translate(x + (i / 4 - .5) * w, y + h + .22, q * d / 4))); }
    ekle('kalip', maden(pahli(w + .14, .08, .11).translate(x, y + h + .42, 0))); }
  { const x = 6.85, y = gY(x + .6); // baş kasara çanı
    iki('kalip', maden(pahli(.12, .95, .12).translate(x + .35, y + .47, .42), 'celik')); ekle('kalip', maden(pahli(.18, .12, 1.10).translate(x + .35, y + .98, 0), 'celik')); ekle('kalip', maden(new THREE.LatheGeometry([[.23, 0], [.20, .06], [.13, .20], [.10, .34], [0, .38]].map(q => new THREE.Vector2(...q)), 12).translate(x + .35, y + .54, 0))); }
  { const x = 9.0, y = gY(x); iki('kalip', maden(pahli(.26, .95, .22).translate(x, y + .47, .46), 'celik')); ekle('kalip', maden(pahli(.20, .16, 1.24).translate(x - .02, y + .86, 0), 'celik')); iki('kalip', maden(pahli(.32, .07, .28).translate(x, y + .97, .46))); } // cıvadra dibini tutan baba çifti
  { const x = 8.15, y = gY(x); // baş ırgatı ve kapak
    ekle('kalip', maden(new THREE.CylinderGeometry(.20, .20, 1.5, 12).rotateX(Math.PI / 2).translate(x, y + .42, 0), 'celik')); for (const q of [-.55, 0, .55]) ekle('kalip', maden(new THREE.CylinderGeometry(.25, .25, .10, 12).rotateX(Math.PI / 2).translate(x, y + .42, q))); iki('kalip', maden(pahli(.36, .72, .13).translate(x, y + .36, .82), 'celik')); }
  for (const x of [.40, 4.10]) { const z = 1.25, y = gY(x, z), r = .115; iki('guverte', ahsap(pahli(.84, .08, .58).translate(x, y + .04, z)), .6); // gülle piramidi
    for (let k = 0; k < 2; k++) for (let i = 0; i < 3 - k; i++) for (let j = 0; j < 2 - k; j++) iki('kalip', maden(new THREE.IcosahedronGeometry(r, 1).translate(x + (i - (2 - k) / 2) * r * 2, y + .08 + r + k * r * 1.45, z + (j - (1 - k) / 2) * r * 2), 'top')); }
  for (const [x, z] of [[-5.6, 1.45]]) { const y = gY(x, z); for (const [r, h] of [[.33, .05], [.21, .12]]) iki('guverte', new THREE.TorusGeometry(r, .06, 5, 16).rotateX(Math.PI / 2).translate(x, y + h, z), 1.15); } // halat roda

  // ---- Kıç: ayna da balkon da yok. İki borda bodoslamada sivri birleşir; yılanın kuyruğu buradan yükselir, altında dışa asılı dümen durur ----
  const kenarN = (s, y, d) => { if (s < .0005) return V(xKic(y) - d, y, 0); const p = nokta(s, y), n = dik(s, y); n.y = 0; return p.addScaledVector(n.normalize(), d); };
  const kemerCam = () => { const s = new THREE.Shape(); s.moveTo(-.28, -.46); s.lineTo(.28, -.46); s.lineTo(.28, .26); s.absellipse(0, .26, .28, .24, 0, Math.PI, false); s.closePath(); const g = new THREE.ShapeGeometry(s, 6), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / .58 + .5, (p.getY(i) + .46) / .98); return g; };
  const yaySon = (y, hedefler) => { const c = []; let t = 0, o = kenarN(0, y, 0), k = 0; for (let i = 1; i <= 600 && k < hedefler.length; i++) { const s = i / 600 * .32, q = kenarN(s, y, 0); t += q.distanceTo(o); o = q; while (k < hedefler.length && t >= hedefler[k]) { c.push(s); k++; } } return c; }; // yay boyuna göre eşit aralık
  { const Y = (a, b, n) => [...Array(n + 1)].map((_, i) => R(a, b, i / n)), f = new THREE.Shape(), ys = Y(SU, kupeste(0) + .04, 10); // bodoslama kirişi: kıç eğrisini izler
    ys.forEach((y, i) => f[i ? 'lineTo' : 'moveTo'](xKic(y) - .12, y)); [...ys].reverse().forEach(y => f.lineTo(xKic(y) + .34, y)); ekle('guverte', ahsap(new THREE.ExtrudeGeometry(f, { depth: .30, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1 }).translate(0, 0, -.15)), .40);
    // Dümen: dört kalın kalas, kavisli pala; yukarı doğru incelir. Demir kuşak ve menteşelerle asılı
    const UST = 2.95, on = y => xKic(y) - .13, gen = y => .40 + .68 * Math.pow(Math.cos(Math.PI / 2 * kis((y - .55) / 2.4)), 1.3) - .30 * Math.pow(kis((.55 - y) / .7), 2), kt = .15, Yd = Y(SU, UST, 9);
    for (let i = 0; i < 4; i++) { const p0 = new THREE.Shape(), q = (y, t) => on(y) - gen(y) * t; Yd.forEach((y, k) => p0[k ? 'lineTo' : 'moveTo'](q(y, i / 4) - .012, y)); [...Yd].reverse().forEach(y => p0.lineTo(q(y, (i + 1) / 4) + .012, y));
      const g = duzle(new THREE.ExtrudeGeometry(p0, { depth: kt * 2 - (i % 2) * .03, bevelEnabled: true, bevelThickness: .02, bevelSize: .015, bevelSegments: 1 }).translate(0, 0, -kt + (i % 2) * .015)), p = g.attributes.position, u = g.attributes.uv;
      for (let k = 0; k < p.count; k++) u.setXY(k, p.getY(k) / 4 + i * .31, (p.getX(k) + p.getZ(k)) / 4); ekle('guverte', g, [.50, .42, .47, .40][i]); }
    for (const y of [.40, 1.40, 2.35]) { const g = gen(y) * .92; ekle('kalip', maden(pahli(g + .62, .15, kt * 2 + .10, .02).translate(on(y) + .42 - (g + .62) / 2, y, 0), 'celik')); ekle('kalip', maden(new THREE.CylinderGeometry(.13, .13, .34, 10).translate(on(y) + .05, y, 0), 'celik')); for (let i = 0; i < 3; i++) iki('kalip', maden(new THREE.SphereGeometry(.05, 6, 4).translate(on(y) - g * (i + .5) / 3, y, kt + .06), 'top')); } } // demir kuşak, menteşe pimi, perçin
  // Kaptan kamarasının pencereleri kıçı eşit aralıkla döner
  { const y = HAT - .50; for (const s of yaySon(y, [.95, 1.75, 2.55, 3.35])) { const p = kenarN(s, y, 0), n = dik(s, y), ya = Math.atan2(n.x, n.z); iki('kalip', koy(kalipParca(PARCA.pencere).scale(.92, .92, 1), kenarN(s, y, .02), ya)); iki('cam', koy(kemerCam().scale(.92, .92, 1), kenarN(s, y, .05), ya)); } }
  // Kıç korkuluğu: torna babalar üstünde trabzan, bodoslamada birleşir
  { const son = .235, h = .46, yk = s => kupeste(s) + .10, l = [], n = 10; for (let i = 0; i <= 18; i++) { const s = R(son, .0, Math.pow(i / 18, .7)), p = nokta(s, kupeste(s)); l.push(V(p.x, yk(s) + h, i === 18 ? 0 : p.z - .04)); }
    for (let i = 0; i < n; i++) { const s = R(.010, son, Math.pow(i / (n - 1), 1.35)), p = nokta(s, kupeste(s)); iki('kalip', kalipParca(PARCA.baba).rotateX(-Math.PI / 2).translate(p.x, yk(s), p.z - .04)); }
    iki('kalip', maden(boru([V(l[0].x + .55, l[0].y - h + .05, l[0].z + .02), V(l[0].x + .28, l[0].y - .18, l[0].z), ...l], .062, .062, 30, 6)));
    const p1 = nokta(.085, kupeste(.085)), y1 = kupeste(.085) + .66 + .42 * .95; // iki eş fener kuyruğu iki yandan aydınlatır
    for (const [x, z, o, y] of [[p1.x, p1.z, .95, y1], [p1.x, -p1.z, .95, y1]]) { for (const a of ['fener_alt', 'fener_ust']) ekle('kalip', kalipParca(PARCA[a]).rotateX(-Math.PI / 2).scale(o, o, o).translate(x, y, z)); ekle('cam', new THREE.CylinderGeometry(.27 * o, .22 * o, .60 * o, 8, 1, true).translate(x, y + .34 * o, z)); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ekle('kalip', maden(cubuk(V(x + Math.cos(a) * .23 * o, y + .02, z + Math.sin(a) * .23 * o), V(x + Math.cos(a) * .285 * o, y + .66 * o, z + Math.sin(a) * .285 * o), .02, .02, 4))); } } }

  // ---- Çapa: griva mataforasından asılı, iki yanda eş ----
  { const s = .868, y = kupeste(s), p = nokta(s, y), n = dik(s, y), ya = Math.atan2(n.x, n.z); iki('kalip', maden(koy(pahli(.24, .24, 1.7), V(p.x + n.x * .10, y + .10, p.z + n.z * .10), ya), 'celik'));
    iki('kalip', maden(koy(pahli(.28, .28, .10), V(p.x + n.x * .97, y + .10, p.z + n.z * .97), ya))); const u = V(p.x + n.x * .80, y, p.z + n.z * .80), g = [], k = (q, m) => g.push([q, m]);
    k(new THREE.TorusGeometry(.17, .038, 6, 14).translate(0, -.50, 0), 'sus'); k(cubuk(V(0, 0, 0), V(0, -.36, 0), .03, .03, 5), 'koyu'); k(pahli(.13, 1.75, .13).translate(0, -1.5, 0), 'celik'); k(pahli(1.05, .14, .14).translate(0, -.86, 0), 'koyu'); for (const q of [-.46, .46]) k(pahli(.08, .18, .18).translate(q, -.86, 0), 'sus');
    const l = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.10 + .80 * i / 10); l.push(V(Math.cos(a) * .78, -1.62 + Math.sin(a) * .78, 0)); } k(boru(l, .075, .075, 12, 6), 'celik'); for (const d of [-1, 1]) k(new THREE.ConeGeometry(.17, .42, 4).rotateZ(d * -.45).translate(d * .74, -1.78, 0), 'celik');
    for (const [q, m] of g) iki('kalip', maden(q.scale(.80, .80, .80).rotateY(ya - .10).translate(u.x, u.y, u.z), m)); }

  // İçeride kalan yüzler çizilmez
  const icinde = (x, y, z) => { x = Math.round(x * 1e4) / 1e4; y = Math.round(y * 1e4) / 1e4; z = Math.round(Math.abs(z) * 1e4) / 1e4; if (y < SU - .02) return true; if (x < xKic(y) + .06 || x > xBas(y) - .06) return false; const s = sBul(x, y), e = yariEn(s, y); z = Math.abs(z); if (z > e - .03) return false; return y < guverteY(s) - .02 || (z > e - .17 && y < kupeste(s) - .03); };
  const ayikla = g => { const A = g.attributes, p = A.position, kal = [], q = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)]; for (let i = 0; i < p.count; i += 3) { q.forEach((v, j) => v.fromBufferAttribute(p, i + j)); if (q.every(v => icinde(v.x, v.y, v.z))) continue; q[1].sub(q[0]); q[2].sub(q[0]); const c = q[1].cross(q[2]), l = c.length(); if (l < 1e-7 || c.y / l < -.92) continue; kal.push(i); }
    for (const ad of Object.keys(A)) { const a = A[ad], k = a.itemSize, o = new Float32Array(kal.length * 3 * k); kal.forEach((i, j) => o.set(a.array.subarray(i * k, (i + 3) * k), j * 3 * k)); g.setAttribute(ad, new THREE.BufferAttribute(o, k)); } return g; };
  const geo = {}; for (const k of Object.keys(kova)) geo[k] = mergeGeometries(kova[k].map(g => k === 'govde' ? g : ayikla(g)).filter(g => g.attributes.position.count).map(g => { if (k === 'cam') g.deleteAttribute('color'); return g; }), false);
  return { geo, uclar };
}

export function celikRuzgarGovde(bitis = 'kizil') {
  const { geo, uclar } = kurulu ||= kur(), m = malzemeler(bitis), grup = new THREE.Group();
  for (const k of Object.keys(geo)) { const o = new THREE.Mesh(geo[k], m[k]); o.name = k; o.castShadow = k !== 'cam'; o.receiveShadow = k === 'govde' || k === 'guverte'; grup.add(o); }
  const sG = x => sBul(x, 5.5);
  return { grup, uclar, olcu: { kutu: new THREE.Box3(V(-13.6, TABAN, -YARI_EN), V(13.4, 7.4, YARI_EN)), baslik: V(10.2, guverteY(.93) + .5, 0), sarmal: V(11.4, 6.0, 0),
    guverte: x => guverteY(kis(sG(x), .01, .97)), borda: x => { const s = kis(sG(x), .004, .985), y = kupeste(s); return { z: yariEn(s, y), y: y + .12 }; } } };
}
