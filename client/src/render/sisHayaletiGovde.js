// SİS HAYALETİ: eski 3D modelin su altı ve pruvası kalır; borda, güverte ve yuvarlak kıç bu dosyada çizilir,
// borda başına 4 ağır top oturur. Ölçüler gemi içi (x pruva, y yukarı, z sancak).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { kalipParca, kalipDoku, kalipMalzeme } from './gemiKalip.js';
import { yansimaUniform } from './kraliyetKalyonuGovde.js';
import { PARCA as KIT, SERIT, DUZ } from './sisHayaletiKalip.js'; // tools/blender-kalip/sis_hayaleti.py
import { V, R, ara, ag as agKur, duzle, ayna, boya, pahli, cubuk, kutuUV } from './babaOlumGovde.js';

// Bordanın yarı genişliği (toplar hariç). E0: eski modelden ölçülen; E: yeni gövde. Paladin gibi orta borda düz ve paralel:
// dört top aynı hizada, kıç geniş kalır, pruva kesintisiz sivrilir. Eski modelin her noktası E / E0 oranıyla buna uydurulur.
const E0 = x => ara(x, [[-10, 1.75], [-9, 1.87], [-8, 1.98], [-7, 2.15], [-6, 2.36], [-4, 2.65], [-2, 2.72], [0, 2.77], [2, 2.67], [4, 2.52], [6, 2.02], [7, 1.5], [7.7, .85]]);
const EN = 2.3, DUZ0 = -4.3, DUZ1 = 2.3; // düz bölüm: 4. topun ortasından 1. topun ortasına
const E = x => { if (x < DUZ0) { const t = Math.min(1.1, (DUZ0 - x) / 5); return EN * (1 - .22 * t * t); } if (x <= DUZ1) return EN; const q = Math.min(.93, (x - DUZ1) / 5.9); return EN * Math.pow(1 - Math.pow(q, 1.9), .9); };
const yanZ = (x, y) => E(x) * F(Math.min(y, 2.4));
const F = y => ara(y, [[0, .93], [.4, 1], [1.2, .97], [1.6, .95], [2, .9], [2.4, .84]]);
// Eski pruva olduğu gibi kalır; tahta ve üç kuşak onun ölçülmüş kenarlarını izleyip uçta birleşir (UX: birleşme noktası)
const egri = l => { const c = new THREE.CubicInterpolant(l.map(q => q[0]), l.map(q => q[1]), 1); return x => c.evaluate(Math.max(l[0][0], Math.min(l[l.length - 1][0], x)))[0]; };
const PX = 6.9, UX = 11.6;
const altYol = egri([[5.5, .17], [6.9, .17], [7.6, .2], [8.2, .34], [8.7, .6], [9.2, .96], [9.7, 1.3], [10.3, 1.64], [10.9, 1.93], [11.3, 2.09], [UX, 2.18]]);
const ortaYol = egri([[5, 1.12], [6, 1.12], [7, 1.17], [8, 1.31], [9, 1.47], [10, 1.69], [10.7, 1.95], [11.3, 2.14], [UX, 2.18]]);
const ustYol = egri([[6.4, 2.15], [6.9, 2.16], [7.4, 2.08], [7.8, 1.97], [8.3, 1.91], [8.9, 1.92], [9.6, 1.98], [10.4, 2.09], [11, 2.17], [11.3, 2.19], [UX, 2.18]]);
const bodos = egri([[-.2, 8], [.2, 8.45], [.6, 8.95], [1, 9.35], [1.4, 9.9], [1.9, 11], [2.3, 11.5]]);
const gagaZ = egri([[6.9, .8], [7.5, .62], [8, .5], [8.5, .41], [9, .33], [9.5, .26], [10, .17], [10.5, .1], [11.3, .08], [UX, .08]]);
const kapan = x => { const t = Math.max(0, Math.min(1, (x - 11.2) / (UX - 11.2))); return 1 - .85 * t * t; }; // uçta iki borda tek noktada birleşir
// bordanın dış yüzü: PX'ten sonra bodoslamaya yumuşak kapanır
const disZ = (x, y) => { if (x <= PX) return yanZ(x, y) + .08; const L = bodos(y) - PX, t = Math.min(1, (x - PX) / L), a = 1 - t; return (1 + 2 * t) * a * a * (yanZ(PX, y) + .08) - t * a * a * L * .6 + t * t * (3 - 2 * t) * .09 * kapan(x); };
const X0 = -9, X1 = 7.5, DX0 = -7.0, DX1 = 7.3;
// güverte küpeşteden aşağıda ve ortaya doğru çukur: düz kapak gibi durmaz
const deste = x => ara(x, [[-7, .85], [-2, .68], [2.6, .65], [5.4, 1.15], [7.3, 1.9]]);
const KUPESTE = 2.16; // iç duvarın ve küpeşte kapağının üst yüksekliği
// yandan siluet: kıç kasara yüksek kalır, orta borda iner, baş kalkar (dikdörtgen durmasın)
// Kıç kasara oyun kamerasından (üstten) da heybetli okunsun: küpeşte arkaya yükselir, üst kat arkaya taşar.
// yk: güverte, kalk: küpeştenin yükselişi, tac: arka taç, sark: taşma, pen: pencere üstü, fen: fener boyu
const KIC = { yk: 3.2, kalk: .75, tac: .4, sark: 1.45, pen: 2.2, fen: 1.5 };
const KX = -5.35, YK = KIC.yk; // kasaranın iç ucu ve güverte yüksekliği
const B0 = -5.6, B1 = 7.0, DUSUS = .8, GECIS = 1.3; // iniş 4. topun tam ortasında (DUZ0) biter; baş kalkışı 1. topun ortasından (DUZ1) başlar
const XE = -7, UZA = .75, XB = XE - UZA, UZAT = .58; // XE: eski modelin kesildiği çizgi; UZA: kıç payı (4. toptan kıç ucuna) baş payına (1. toptan su hattındaki uca) eşit
// XB'nin gerisinde kıç sıfırdan çizilir; UZAT eski modelden kalan su altını ve dümeni kısa kıça sığdırır
// Kıç yüzeyi: bordanın devamı olan tek yuvarlak yüzey. u: 0 iskele borda, .5 tam arka, 1 sancak borda; d: yüzeyden dışa pay.
const kicOlcu = y => { const t = Math.max(0, Math.min(1, (y - .17) / .95)), k = t * t * (3 - 2 * t); const s = Math.max(0, Math.min(1, (y - 1.2) / (YK + .5 - 1.2))); return { L: R(2, 2.45, k) + KIC.sark * s * s * (3 - 2 * s), n: R(2.2, 4.6, k), W: E(XB) * F(Math.min(y, 2.4)) }; };
const kicDar = t => 1 - .13 * t - .05 * t * t; // bordanın kıça doğru daralması aynı eğimle sürer (bağlantıda bel oluşmaz)
// Kıçın su altı: XS'ten geriye yeniden çizilir. Üstte yuvarlak kıça oturur, aşağı indikçe daralıp bodoslamada keskin biter.
const XS = -4.3, ALT0 = -1.66, ALT1 = .14; // XS: eski gövdenin kesildiği yer; ALT_EN: orada ölçülen yarı genişlik
const ALT_EN = y => ara(y, [[-1.66, .1], [-1.55, .16], [-1.45, .2], [-1.35, .47], [-1.25, .8], [-1.15, 1.1], [-1.05, 1.37], [-.95, 1.59], [-.85, 1.79], [-.75, 1.94], [-.65, 2.04], [-.35, 2.08], [.14, 2.14]]);
const kicBodos = y => ara(y, [[-1.66, -7.75 - UZA], [-.1, -8.72 - UZA], [.14, -8.98 - UZA]]); // bodoslama öne yatık iner
const altUst = x => { if (x >= XB) return E(x) * F(.14); const { L, n, W } = kicOlcu(.14), t = Math.min(1, (XB - x) / L); return W * kicDar(t) * Math.pow(Math.max(0, 1 - Math.pow(t, n)), 1 / n); };
const altZ = (t, y) => { // t: 0 bodoslama, 1 XS
  const x = R(kicBodos(y), XS, t), k = Math.max(0, Math.min(1, (ALT1 - y) / .85)), kk = 1 - (1 - k) * (1 - k), ince = t * t * (3 - 2 * t);
  const dolu = altUst(R(kicBodos(ALT1), XS, t)) / altUst(XS);
  return [x, Math.max(.05, ALT_EN(y) * R(dolu, ince, kk))];
};
const kicEgri = new Map();
function kicYol(y) {
  const ad = Math.round(y * 500); let c = kicEgri.get(ad); if (c) return c;
  const { L, n, W } = kicOlcu(y), N = 400, l = []; let top = 0;
  for (let i = 0; i <= N; i++) { const a = Math.PI * i / N, co = Math.cos(a), t = Math.pow(Math.max(0, Math.sin(a)), 2 / n), x = XB - L * t, z = -W * kicDar(t) * Math.sign(co) * Math.pow(Math.abs(co), 2 / n); if (i) top += Math.hypot(x - l[i - 1][0], z - l[i - 1][1]); l.push([x, z, top]); }
  kicEgri.set(ad, c = { l, top }); return c;
}
function kic(u, y, d = 0) {
  const { l, top } = kicYol(y), al = q => { const h = Math.max(0, Math.min(1, q)) * top; let a = 0, b = l.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (l[m][2] <= h) a = m; else b = m; } const t = (h - l[a][2]) / (l[b][2] - l[a][2] || 1); return [R(l[a][0], l[b][0], t), R(l[a][1], l[b][1], t)]; };
  const [x, z] = al(u), p = al(u - .006), q = al(u + .006), uc = Math.min(1, Math.min(u, 1 - u) / .05), hx = -(q[1] - p[1]) * uc, hz = q[0] - p[0], uz = Math.hypot(hx, hz) || 1, nx = hx / uz, nz = hz / uz; // uçta tam yana bakar: borda ile çizgi kalmaz
  return { p: V(x + nx * d, y, z + nz * d), a: Math.atan2(nx, nz), s: Math.min(u, 1 - u) * top };
}
const dusus = x => { const t = Math.max(0, Math.min(1, x < DUZ1 ? (x - B0) / GECIS : (B1 - x) / (B1 - DUZ1))); return DUSUS * t * t * (3 - 2 * t); };
const tepeY = x => { const t = Math.max(0, Math.min(1, (x - B0) / GECIS)); return R(YK + KIC.kalk * Math.max(0, Math.min(1, (KX - x) / (KX - XB))), KUPESTE, t) - dusus(x); };
const bukY = (x, y) => { const t = Math.max(0, Math.min(1, (y - 1.3) / .8)); return y - dusus(x) * t * t * (3 - 2 * t); };

// Eski modelin geometrisi (kopya): fırlayan küçük toplar bordaya, güvertedeki eğri yığınlar döşemenin altına çekilir
export function sisTirasla(geo, matris) {
  // kasara ve kıçın su üstü yeniden çizildi: eski yüzeyler yeni kabuğun içine çekilir
  const g = geo.clone(), p = g.attributes.position, ters = matris.clone().invert(), v = new THREE.Vector3(), ic = new Uint8Array(p.count);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(matris); v.z *= E(v.x) / E0(v.x);
    { const q = v.clone().applyMatrix4(ters); p.setXYZ(i, q.x, q.y, q.z); }
    if (v.x > XE + .1 && v.x < X1 + .4 && v.y > -.3 && v.y < 2.2 && Math.abs(v.z) > yanZ(v.x, v.y) + .02) { v.z = Math.sign(v.z) * (yanZ(v.x, v.y) - .08); const q = v.clone().applyMatrix4(ters); p.setXYZ(i, q.x, q.y, q.z); }
    // eski döşeme ve üstündeki eğri yığınlar: bu bölgede kalan üçgenler atılır, yerine yeni güverte gelir
    if (v.x > DX0 - .3 && v.x < DX1 + .3 && v.y > deste(v.x) - .12 && Math.abs(v.z) < E(v.x) - .2) { ic[i] = 1; if (v.x > 3 && v.x < 6.2) { v.y = deste(v.x) - .2; const q = v.clone().applyMatrix4(ters); p.setXYZ(i, q.x, q.y, q.z); } } // başta kalan parçalar döşemeyi delmesin
    if (v.x > 6 && (v.x < 7.06 || (v.x < 7.3 && Math.abs(v.z) > .4)) && v.y > 2.06) { v.y = 2.06; const q = v.clone().applyMatrix4(ters); p.setXYZ(i, q.x, q.y, q.z); } // küpeştenin üstüne çıkan eski çıkıntılar
    if (v.x < XS && v.y <= .2) { ic[i] = 1; v.set(XS, v.y, v.z * .97).applyMatrix4(ters); p.setXYZ(i, v.x, v.y, v.z); } // kıçın su altı yeniden çizilir
    else if (v.x < XE && v.y > .2) { ic[i] = 1; v.set(XE + (v.x - XE) * .8, .15, v.z * .7).applyMatrix4(ters); p.setXYZ(i, v.x, v.y, v.z); }
    else if (v.x < KX && v.y > 1.8) { v.y = 1.8; v.z *= .97; v.applyMatrix4(ters); p.setXYZ(i, v.x, v.y, v.z); }
  }
  // modelin malzeme grupları korunur: grup silinirse çok malzemeli ağ hiç çizilmez
  const n = g.index ? g.index.count : p.count, al = k => g.index ? g.index.getX(k) : k, kalan = [];
  const gruplar = g.groups.length ? g.groups : [{ start: 0, count: n, materialIndex: 0 }], yeni = [];
  for (const gr of gruplar) {
    const bas = kalan.length;
    for (let k = gr.start; k < gr.start + gr.count; k += 3) { const a = al(k), b = al(k + 1), c = al(k + 2); if (!(ic[a] && ic[b] && ic[c])) kalan.push(a, b, c); }
    yeni.push([bas, kalan.length - bas, gr.materialIndex]);
  }
  g.setIndex(kalan); g.clearGroups(); for (const x of yeni) g.addGroup(...x);
  return bordaBuk(g, matris);
}

// Az üçgenli eski bordada eğri kırık durmasın: uzun kenarlar bölünür (komşu üçgenle aynı kural, açık kalmaz), sonra indirilir
function bordaBuk(geo, matris) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), ters = matris.clone().invert(), adlar = Object.keys(g.attributes);
  const boylar = adlar.map(k => g.attributes[k].itemSize), cikti = adlar.map(() => []), gruplar = [];
  const koseAl = i => adlar.map((k, n) => { const at = g.attributes[k]; return [...Array(boylar[n])].map((_, c) => at.getComponent(i, c)); });
  const iP = adlar.indexOf('position'), dunya = a => new THREE.Vector3(...a[iP]).applyMatrix4(matris);
  const orta = (a, b) => a.map((l, n) => l.map((v, c) => (v + b[n][c]) / 2));
  const uzun = (a, b) => dunya(a).distanceTo(dunya(b)) > .8;
  const bol = (a, b, c, derin) => {
    const u = derin > 4 ? [false, false, false] : [uzun(a, b), uzun(b, c), uzun(c, a)], say = u.filter(Boolean).length, alt = (x, y, z) => bol(x, y, z, derin + 1);
    if (!say) { [a, b, c].forEach(k => k.forEach((l, n) => cikti[n].push(...l))); return; }
    if (say === 3) { const x = orta(a, b), y = orta(b, c), z = orta(c, a); alt(a, x, z); alt(x, b, y); alt(z, y, c); alt(x, y, z); return; }
    // köşeleri döndür: tek uzun kenar varsa ab, iki tane varsa ab ve bc olsun
    let [p, q, r] = [a, b, c], w = u;
    for (let i = 0; i < 3 && !(w[0] && (say === 1 || w[1])); i++) { [p, q, r] = [q, r, p]; w = [w[1], w[2], w[0]]; }
    const x = orta(p, q);
    if (say === 1) { alt(p, x, r); alt(x, q, r); return; }
    const y = orta(q, r); alt(x, q, y); alt(p, x, y); alt(p, y, r);
  };
  const iPos = () => cikti[iP].length / 3;
  for (const gr of geo.groups.length ? geo.groups : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }]) {
    const bas = iPos();
    for (let k = gr.start; k < gr.start + gr.count; k += 3) bol(koseAl(k), koseAl(k + 1), koseAl(k + 2), 0);
    gruplar.push([bas, iPos() - bas, gr.materialIndex]);
  }
  const y = new THREE.BufferGeometry(), v = new THREE.Vector3();
  adlar.forEach((k, n) => y.setAttribute(k, new THREE.Float32BufferAttribute(cikti[n], boylar[n])));
  const P = y.attributes.position;
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).applyMatrix4(matris);
    const belde = v.x < X1 + 1 && Math.abs(v.z) > E(v.x) * F(v.y) - .5, galeri = v.x < XE;
    if (!belde && !galeri) continue;
    if (belde) v.y = bukY(v.x, v.y);
    if (galeri) v.x = XE + (v.x - XE) * UZAT;
    v.applyMatrix4(ters); P.setXYZ(i, v.x, v.y, v.z);
  }
  for (const x of gruplar) y.addGroup(...x);
  y.computeBoundingBox(); y.computeBoundingSphere();
  return y;
}

// Gece Laciverti · Buz Grisi top · Gümüş işleme. Renkler dokuda pişiktir; TAHTA: borda dokusunu su altı ve kuşak tonuna çeken çarpan
// Renk ayarı: pişmiş dokunun üstüne çarpan olarak biner, yeni doku ya da çizim eklemez. TABAN dokudaki rengin kendisidir.
const TABAN = { top: '#c3d6ea', govde: '#28344c', guverte: '#6d7e9d', yelken: '#b88c42', donanim: '#e0a920' }; // guverte direkleri de, donanim: ip + halka + lamba, yelken: bordür + bayrak
export const SIS_RENK = { ...TABAN, guverte: '#2e3a52', yelken: '#c5ccd3', donanim: '#ffffff' }; // kullanıcının seçtiği son renkler (top ve gövde tabanla aynı)
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), oranla = (h, ad) => rgb(h).map((c, i) => c / rgb(TABAN[ad])[i]);
// Yelken işlemesinin tonları tek renkten türer; ilk renkte elle seçilmiş altın tonları kalır. a: saydamlık
export function sisYelkenTon(ad, a = 1) {
  const [ilk, ac] = { serit: ['#b88c42', 0], parlak: ['#dcb566', .36], muhur: ['#cfa24e', .2], dikis: ['#cea454', .2], halat: ['#c49a4a', .08], halka: ['#d9ae4e', .28], bag: ['#dab86e', .36] }[ad];
  const c = SIS_RENK.yelken === TABAN.yelken ? rgb(ilk) : rgb(SIS_RENK.yelken).map(k => k + (1 - k) * ac);
  return `rgba(${c.map(k => Math.round(k * 255)).join(',')},${a})`;
}
export function sisRenkVer(yeni = {}) {
  Object.assign(SIS_RENK, yeni);
  if (!matlar || !kurulu) return;
  matlar.ahsap.color.setRGB(...oranla(SIS_RENK.govde, 'govde')); matlar.guverte.color.setRGB(...oranla(SIS_RENK.guverte, 'guverte'));
  const o = oranla(SIS_RENK.top, 'top'), L = Math.sqrt(Math.max(.02, o[0] * .3 + o[1] * .55 + o[2] * .15)), a = kurulu.geo.kit.attributes.color; // parlak süs rengi iki kez çarpar: karekök dengeler
  for (const [bas, son, asil] of kurulu.toplar) for (let i = bas; i < son; i++) a.setXYZ(i, ...[0, 1, 2].map(k => asil[(i - bas) * 3 + k] * o[k] / L));
  a.needsUpdate = true;
}
export const SIS_EN = .94; // gövdenin eni
export const SIS_TON = [.6, .8, 1.15]; // eski modelden kalan yüzeylerin tonu
const TAHTA = { borda: [1, 1, 1], alt: [.255, .265, .3], kusak: [.435, .465, .565] };
const MADEN = { pirinc: 'sus', demir: 'demir', fildisi: 'serit', isik: 'serit', vurgu: 'mavi', gulle: 'koyu' };
const HAT = { fildisi: 1, pirinc: 1 }, HAT_TON = [.19, .235, .34]; // borda hatları koyu lacivert çelik; açık buz grisi yalnız toplarda
const agIz = new WeakSet(), ag = (...a) => { const g = agKur(...a); agIz.add(g); return g; }; // kendi doku yerini taşıyan yüzeyler

// Buz grisi süsler (dokunun açık bölgeleri) her ışıkta okunur; gemi çapraza dönünce top ağzı çakar (yöne bağlı, zamanla yanıp sönmez)
function buzParlat(m) {
  const once = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    once(s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTopYon;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvTopYon = (modelMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTopYon;')
      .replace('#include <opaque_fragment>', `
        {
          vec3 aT = texture2D(map, vMapUv).rgb; float aM = smoothstep(.74, .81, aT.r / max(aT.b, .01)) * smoothstep(.12, .25, aT.g); // süs, çelikten daha az mavidir
          vec2 aG = normalize(vec2(viewMatrix[0][2], viewMatrix[2][2])), aS = normalize(vec2(viewMatrix[0][0], viewMatrix[2][0])), aY = normalize(vTopYon.xz);
          float aP = pow(abs(dot(aY, normalize(aG + aS * .75))), 22.0) + pow(abs(dot(aY, normalize(aG - aS * .75))), 22.0);
          float aI = clamp(vColor.r - 2.0, 0.0, 1.0); vec3 aR = aI > 0.0 ? vec3(1.0) : vColor.rgb; // köşe rengi 2'yi geçerse süs kendi ışığını taşır (3: tam; 4: yüzeyin tamamı), gölgede sönmez
          if (aI > 0.0) outgoingLight /= vColor.r; if (vColor.r > 3.5) aM = 1.0;
          float aL = dot(outgoingLight, vec3(.3, .55, .15));
          outgoingLight = mix(outgoingLight, (aL * 1.15 + .04) * vec3(.80, .92, 1.04) * aR, aM); outgoingLight = mix(outgoingLight, vec3(.68, .82, .95) * (.55 + .45 * abs(dot(kN, kV)) + .25 * min(aL, 1.0)), aM * aI); // köşe parlaklığı: top ağzı en parlak süs
          outgoingLight += (1.0 - aI) * aM * aP * vec3(.85, .95, 1.0) * min(vColor.rgb, vec3(1.0)) * (.22 + .9 * pow(max(dot(kN, normalize(kV + kL)), 0.0), 6.0)) * uKalipGuc;
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'sis_buz_parlat';
}

let kurulu = null, matlar = null;
function malzeme() {
  if (matlar) return matlar;
  const yol = (a, renk) => kalipDoku(`/gemi-kalip/sis_hayaleti${a}.webp`, renk), uc = (o, r) => [yol(o + '_renk', r), yol(o + '_normal', '#8080ff'), yol(o + '_orm', '#ff60a0')];
  const tahta = (o, r, ky, puruz) => { const [map, normalMap, roughnessMap] = uc(o, r); map.colorSpace = THREE.SRGBColorSpace; for (const t of [map, normalMap, roughnessMap]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; t.repeat.set(1, ky); } const m = new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, roughness: puruz, metalness: 0, vertexColors: true }); return m; };
  const kit = kalipMalzeme(...uc('', '#6b7f9f'), yansimaUniform.uGuc, { ayna: .5, gunes: 1.1, capraz: 1.5 }); kit.vertexColors = true; buzParlat(kit);
  return matlar = {
    ahsap: tahta('_borda', '#28344c', 2, .8), guverte: tahta('_guverte', '#7080a0', 1, .63), kit,
    koyu: new THREE.MeshStandardMaterial({ color: 0x0d0a0a, roughness: 1, metalness: 0, vertexColors: true }), cam: new THREE.MeshStandardMaterial({ color: 0x0e1210, emissive: 0x8fdcff, emissiveIntensity: .9, roughness: .4, vertexColors: true })
  };
}

function kur() {
  const kova = {}, uclar = [], toplar = []; let topMu = false;
  // tahta türleri tek ağda, bütün maden tek ağda toplanır
  const hazirla = (k, g, c) => {
    const kendi = agIz.has(g), t = TAHTA[k], d = boya(duzle(g), c), a = d.attributes;
    if (HAT[k]) for (let i = 0; i < a.color.count; i++) a.color.setXYZ(i, a.color.getX(i) * HAT_TON[0], a.color.getY(i) * HAT_TON[1], a.color.getZ(i) * HAT_TON[2]);
    if (t) { if (!kendi) kutuUV(d, .125); for (let i = 0; i < a.color.count; i++) a.color.setXYZ(i, a.color.getX(i) * t[0], a.color.getY(i) * t[1], a.color.getZ(i) * t[2]); return ['ahsap', d]; }
    if (MADEN[k]) { const [u, v] = DUZ[MADEN[k]]; for (let i = 0; i < a.uv.count; i++) a.uv.setXY(i, u, v); return ['kit', d]; }
    if (k === 'guverte' && !kendi) kutuUV(d, 1 / 6);
    return [k === 'serit' ? 'kit' : k, d];
  };
  const ekle = (k, g, c = 1) => { const [ad, d] = hazirla(k, g, c); (kova[ad] ||= []).push(d); };
  const iki = (k, g, c = 1) => { const [ad, d] = hazirla(k, g, c), e = ayna(d); if (topMu) toplar.push(d, e); (kova[ad] ||= []).push(d, e); };
  const KOYU = .34; // korkuluk ve küçük maden koyu çelik kalır
  const SV = SERIT.goz, SS = SERIT.sis; // işlemeli kuşakların dokudaki kenarları: elmas-inci ve sis dalgası
  const koy = (g, p, ya) => g.rotateY(ya).translate(p.x, p.y, p.z);
  const uc = x => Math.min(1, (x - X0) / .7); // şerit uçları gövdeye gömülür
  const yuz = (x, y, d = 0) => V(x, bukY(x, y), E(x) * F(y) + d * Math.max(0, uc(x)) - (1 - Math.max(0, uc(x))) * .08);
  const ya = x => Math.atan2(-(E(x + .3) - E(x - .3)) / .6, 1);

  // ---- Borda: kıç galerisinden pruvaya tek yüzey (kasara ile bel arasında ek yeri yok) ----
  const kicSis = x => 1 + 1.3 * Math.max(0, Math.min(1, (-5.5 - x) / 4)); // kıç ucu da pruva gibi ağarır: koyu denizde kaybolmaz
  const golge = (x, y) => (.72 + .28 * Math.min(1, y / 1.3)) * (1 + .7 * Math.max(0, Math.min(1, (x - 7.5) / 4))) * kicSis(x); // pruva ucuna doğru sis ağarır
  iki('borda', ag(70, 10, (u, v) => { const x = R(XB, PX, u), y = R(.1, tepeY(x), v); return [V(x, y, disZ(x, y) - (1 - Math.max(0, uc(x))) * .16), x / 8, y / 8]; }), golge);
  iki('borda', ag(40, 10, (u, v) => { const x = R(PX, UX, u), t = Math.min(1, (x - PX) / .8), y = R(altYol(x) - .07, R(tepeY(x), ortaYol(x), t * t * (3 - 2 * t)), v); return [V(x, y, disZ(x, y)), x / 8, y / 8]; }), golge);
  // orta ve üst kuşağın arası: pruvanın kendi yan yüzünü izler, eski modelin kahverengisi görünmez
  iki('borda', ag(40, 3, (u, v) => { const x = R(PX - .3, UX, u), y = R(ortaYol(x) - .04, ustYol(x), v); return [V(x, y, Math.max(disZ(x, y), gagaZ(x) * kapan(x) + .015)), x / 8, y / 8]; }), golge);
  // üç kuşak pruvadan kıçın arkasına kadar kesintisiz döner: tek tasarım dili
  const kesit = [[0, -.5], [1, -.40], [.80, .16], [.62, .42], [0, .5]]; // yüzü yukarı eğik: kabartma oyun kamerasından görünür
  const silme = (yol, h, d, gaga, S = SV) => { for (let i = 0; i < 4; i++) iki('serit', ag(130, 1, (u, v) => { const x = R(XB, UX, u), k = (1 - .5 * Math.max(0, x - PX) / (UX - PX)) * kapan(x), [dd, dy] = kesit[i + (v > .5 ? 1 : 0)], y = yol(x) + dy * h * k, z = x > PX && gaga ? Math.max(disZ(x, y), gagaZ(x) * kapan(x)) : disZ(x, y); return [V(x, y, z - .03 * kapan(x) + dd * d * k * Math.max(.2, uc(x))), x / 4, S[i + (v > .5 ? 1 : 0)]]; }), 1); };
  silme(altYol, .2, .2); silme(ortaYol, .19, .18, true); silme(x => x < PX ? tepeY(x) : ustYol(x), .3, .24, true, SS);
  // üst kuşağın iç yüzü: pruvanın sırtına oturur, arada açıklık kalmaz
  iki('fildisi', ag(50, 1, (u, v) => { const x = R(PX, UX, u), k = (1 - .5 * u) * kapan(x), z = Math.max(disZ(x, 2), gagaZ(x) * kapan(x)) - .03 * kapan(x); return [V(x, ustYol(x) + (v ? -.16 : .11) * k, Math.max(0, z - v * .16)), x / 8, v]; }), .9);

  // ---- Kıç: bordanın devamı, sıfırdan. Alt kuşak, kalın alt ve üst kuşak arasında pencere sırası, yükselen küpeşte ----
  const yum = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, kenar = u => Math.min(u, 1 - u);
  const kalin = u => yum((kenar(u) - .05) / .17); // kuşaklar bordada ince başlar, arkaya doğru kalınlaşır
  const kicTepe = u => tepeY(XB) + KIC.tac * yum(kenar(u) / .3);
  const PY0 = 1.24, PY1 = KIC.pen, USTK = PY1 + .14; // pencere sırasının altı, üstü ve üst kuşağın ekseni
  const oyuk = u => yum((kenar(u) - .15) / .025); // pencere bölümü yüzeyden içeride
  const yuzey = (y0, y1, m, d, golge) => ekle('borda', ag(96, m, (u, v) => { const y = R(y0, typeof y1 === 'function' ? y1(u) : y1, v), k = kic(u, y, d(u)); return [k.p, (XB - k.s) / 8, y / 8]; }), golge);
  yuzey(.1, PY0, 6, () => .08, golge);
  yuzey(PY0 - .04, PY1 + .06, 2, u => R(.08, -.12, oyuk(u)), (x, y) => golge(x, y) * (1 - .42 * yum((-9 - x) / .4)));
  yuzey(PY1, kicTepe, 4, () => .08, golge);
  const kicS = (u, y, d) => (XB - kic(Math.min(u, 1 - u), y, d).s) / 4; // işleme kıçın ortasında aynalanır
  const kicSilme = (yol, h, d, S = SV, c = 1) => { for (let i = 0; i < 4; i++) ekle('serit', ag(96, 1, (u, v) => { const [dd, dy] = kesit[i + (v > .5 ? 1 : 0)], y = yol(u) + dy * h(u), k = kic(u, y, .05 + dd * d(u)); return [k.p, kicS(u, y, .05 + dd * d(u)), S[i + (v > .5 ? 1 : 0)]]; }), c); };
  kicSilme(() => .17, () => .2, () => .2);
  kicSilme(u => 1.12 - .02 * kalin(u), u => R(.19, .27, kalin(u)), u => R(.17, .23, kalin(u)));
  kicSilme(kicTepe, u => R(.3, .42, kalin(u)), u => R(.24, .36, kalin(u)), SS, 2.6); // arkada kalın taç silmesi
  // üst kuşak: bordada sivri uçla doğar, arkada dolgun yuvarlak silme olur (altında ince maden çizgi)
  const rulo = (mal, y0, h, d, isik = 0) => ekle(mal, ag(80, 8, (q, v) => { const u = R(.055, .945, q), k0 = yum((kenar(u) - .055) / .16), a = (v - .5) * Math.PI, y = y0 + Math.sin(a) * h * .5 * k0; const k = kic(u, y, .06 + Math.cos(a) * d * k0); return [k.p, kicS(u, y, .06 + Math.cos(a) * d * k0), R(SS[0], SS[4], v)]; }), (x, y) => .82 + .18 * yum((y - y0 + h * .5) / h) + isik);
  rulo('serit', USTK, .26, .24, 1.55); rulo('pirinc', USTK - .15, .07, .15);
  // pencereler: maden çerçeve, hayalet ışıklı cam, aralarda dikme
  const PN = 7, PU0 = .185, PU1 = .815, pm = (PY0 + PY1) / 2;
  const kicKoy = (mal, g, u, y, d, c = 1) => { const k = kic(u, y, d); ekle(mal, g.rotateY(k.a).translate(k.p.x, k.p.y, k.p.z), c); };
  for (let i = 0; i <= PN; i++) { const u = R(PU0, PU1, i / PN);
    kicKoy('fildisi', pahli(.13, PY1 - PY0 + .1, .2), u, pm, -.01, .95);
    if (i === PN) break;
    const m = R(PU0, PU1, (i + .5) / PN), en = .42, by = (PY1 - PY0) / .38, boy = .28 * by;
    kicKoy('kit', kalipParca(KIT.pencere).scale(1, by, 1), m, pm, -.1);
    kicKoy('cam', new THREE.PlaneGeometry(en, boy), m, pm, -.055);
    kicKoy('demir', new THREE.BoxGeometry(.03, boy, .03), m, pm, -.05); kicKoy('demir', new THREE.BoxGeometry(en, .03, .03), m, pm, -.05); }
  // küpeşte kapağı, iç duvar (kasara boyunca pruvaya doğru alçalıp güverteyle birleşir) ve üç küçük fener
  const KAPAK = x => 1.05 * Math.pow(kicSis(x), 1.2);
  // kapağın üstünde yuvarlak ışıklı hat: kıçın üst çizgisi gölgede ve oyun uzaklığında da okunur
  const hatP = v => [.01 + Math.cos(v * Math.PI) * .14, .1 + Math.sin(v * Math.PI) * .15];
  iki('isik', ag(12, 5, (u, v) => { const x = R(XB, KX, u), [dz, dy] = hatP(v), y = tepeY(x); return [V(x, y + dy, yanZ(x, y) + dz), x / 8, v]; }), 4);
  ekle('isik', ag(64, 5, (u, v) => { const [dz, dy] = hatP(v), k = kic(u, kicTepe(u), dz); return [k.p.setY(k.p.y + dy), k.s / 8, v]; }), 4);
  iki('kusak', ag(12, 1, (u, v) => { const x = R(XB, KX, u); return [V(x, tepeY(x), yanZ(x, tepeY(x)) + R(.1, -.2, v)), x / 8, v * .3]; }), KAPAK);
  iki('borda', ag(12, 1, (u, v) => { const x = R(XB, KX, u), y = R(tepeY(x), YK - .04, v); return [V(x, y, yanZ(x, y) - .2), x / 6, y / 3]; }), .8);
  ekle('kusak', ag(96, 1, (u, v) => { const k = kic(u, kicTepe(u), R(.1, -.2, v)); return [k.p, k.s / 8, v * .3]; }), KAPAK);
  ekle('borda', ag(96, 2, (u, v) => { const y = R(kicTepe(u), YK - .04, v), k = kic(u, y, -.2); return [k.p, k.s / 6, y / 3]; }), .8);
  // korkuluk kıçı kesintisiz dolanır; üç dikmenin yerinde fener durur
  { const N = 16, fener = [4, 8, 12], l = []; for (let i = 0; i <= N; i++) { const u = i / N, y = kicTepe(u), F3 = fener.includes(i); l.push(kic(u, y + .52, -.02).p);
      if (!F3) { if (i && i < N) kicKoy('kit', kalipParca(KIT.baba).rotateX(-Math.PI / 2).scale(.8, .9, .8), u, y + .2, -.02, KOYU); continue; }
      for (const ad of ['fener_alt', 'fener_ust']) kicKoy('kit', kalipParca(KIT[ad]).rotateX(-Math.PI / 2).scale(KIC.fen, KIC.fen, KIC.fen), u, y, -.02, .9);
      kicKoy('cam', new THREE.OctahedronGeometry(.16 * KIC.fen).scale(.85, 1.25, .85), u, y + .87 * KIC.fen, -.02); }
    for (let i = 0; i < N; i++) ekle('demir', cubuk(l[i], l[i + 1], .065, .065, 5)); }
  // ---- Kıçın su altı: keskin dip, altın kenarlı bodoslama ve dümen ----
  iki('alt', ag(48, 26, (u, v) => { const y = R(ALT0, ALT1, v), [x, z] = altZ(u, y); return [V(x, y, z), x / 8, y / 4]; }), (x, y) => .75 + .25 * yum((y + 1.6) / 1.4));
  // eski dip ile yeni kıçın birleştiği yer: gövdeyi saran koyu demir kuşak
  { const kc = [[-.13, -.05], [-.09, .05], [.09, .05], [.13, -.05]]; for (let i = 0; i < 3; i++) iki('demir', ag(30, 1, (u, v) => { const y = R(ALT0 - .03, ALT1, u), [dx, d] = kc[i + (v < .5 ? 1 : 0)]; return [V(XS + dx, y, ALT_EN(y) + d), u, v]; }), .75); }
  const levha = (l, en, p = .03) => new THREE.ExtrudeGeometry(new THREE.Shape(l.map(q => new THREE.Vector2(...q))), { depth: en - p * 2, bevelThickness: p, bevelSize: p, bevelSegments: 1, curveSegments: 1 }).translate(0, 0, -en / 2 + p);
  ekle('fildisi', levha([[kicBodos(-1.66) + .1, -1.7], [kicBodos(-.1) + .1, -.1], [kicBodos(-.1) - .1, -.1], [kicBodos(-1.66) - .1, -1.7]], .24), .95); // bodoslama
  { const on = y => kicBodos(y) - .17, sirt = new THREE.CatmullRomCurve3([[-9.08, .02], [-9.27, -.45], [-9.31, -.9], [-9.14, -1.35], [-8.7, -1.64], [-8.02, -1.72]].map(([x, y]) => V(x - UZA, y, 0))), arka = sirt.getPoints(22);
    ekle('demir', levha([[on(.02), .02], ...arka.map(q => [q.x, q.y]).reverse()].reverse(), .15), 1);
    ekle('fildisi', new THREE.TubeGeometry(sirt, 26, .075, 6, false)); // dümenin altın sırtı
    const egik = Math.atan2(kicBodos(-1.66) - kicBodos(-.1), 1.56); // menteşe kuşakları bodoslamaya dik durur
    for (const y of [-.5, -1.12]) ekle('fildisi', pahli(.78, .12, .23, .03).translate(-.2, 0, 0).rotateZ(egik).translate(on(y), y, 0)); }
  // altın hat: bordadan doğar, pruvadaki gibi bodoslamada tek noktada birleşir
  { const yol = t => R(-.3, -.62, yum(t)), n = 60;
    for (let i = 0; i < 4; i++) iki('serit', ag(n, 1, (u, v) => { const [dd, dy] = kesit[i + (v > .5 ? 1 : 0)], k = yum((1 - u) / .35), y = yol(u) + dy * .13 * k, [x, z] = altZ(u, y); return [V(x, y, z - .02 + dd * .1 * k), x / 4, SV[i + (v > .5 ? 1 : 0)]]; }), 1); }
  // bel indi: orta iki direğin dibi havada kalmasın diye güverteden yükselen bilezik
  for (const x of [1.8, -2.1]) { ekle('demir', new THREE.CylinderGeometry(.3, .38, .6, 10).translate(x, .78, 0)); ekle('demir', new THREE.CylinderGeometry(.36, .36, .1, 10).translate(x, 1.08, 0)); }

  // ---- 4 ağır top (ORTA: kıç aynası ile baş bodoslamasının tam ortası): belde sık dizili koyu top bölümü (aralarda dikme ve hayalet taşı) ----
  const ORTA = -1, ARA = 2.2, BX0 = ORTA - ARA * 2 - .1, BX1 = ORTA + ARA * 2 + .1;
  iki('alt', ag(40, 2, (u, v) => { const x = R(BX0, BX1, u), y = R(.26, 1.06, v); return [V(x, y, yanZ(x, y) + .135), x / 8, y / 4]; }), .8);
  for (let i = 0; i <= 4; i++) {
    const x = ORTA + (i - 2) * ARA, p = V(x, .65, yanZ(x, .65) + .2), a = ya(x), M = (g, y0 = 0, z0 = 0) => koy(g.translate(0, y0, z0), p, a);
    iki('kit', M(kalipParca(KIT.dikme), 0, -.07));
    for (const q of [-1, 1]) iki('kit', M(kalipParca(KIT.kayis), q * .47, -.1), .6);
    iki('cam', M(new THREE.OctahedronGeometry(.12).scale(.85, 1.3, .7), 0, .11));
  }
  for (let i = 0; i < 4; i++) {
    const x = ORTA + (i - 1.5) * ARA, y = .68, p = V(x, y, yanZ(x, y) + .2), a = ya(x);
    topMu = true; iki('kit', koy(kalipParca(KIT.lombar), p, a));
    const boy = 2.1, z1 = p.z + .64;
    iki('kit', koy(kalipParca(KIT.top).scale(1.36, 1.36, 1.05).translate(0, 0, -(boy - (z1 - p.z))), p, 0), 1.4); topMu = false;
    uclar.push([x, y, z1]);
  }

  // ---- Çukur güverte: döşeme, iç borda duvarı ve küpeşte kapağı ----
  const genis = x => Math.max(.05, E(x) - .5);
  ekle('guverte', ag(56, 4, (u, v) => { const x = R(DX0, DX1, u), z = (1 - v * 2) * genis(x); return [V(x, deste(x), z), x / 6, z / 6]; }), (x, y, z) => .6 + .4 * Math.min(1, (genis(x) - Math.abs(z)) / .8));
  const kup = tepeY;
  iki('borda', ag(56, 2, (u, v) => { const x = R(KX, DX1, u), y = R(kup(x), deste(x) - .02, v); return [V(x, y, genis(x)), x / 6, y / 3]; }), (x, y) => .6 + .4 * Math.min(1, (y - deste(x)) / .6));
  iki('kusak', ag(56, 1, (u, v) => { const x = R(KX, DX1, u), z = R(E(x) - .02, genis(x), v); return [V(x, kup(x), z), x / 8, z]; }), 1.05);
  // kıç kasara: yuvarlak kıçın sonuna kadar tek düz güverte
  const kasEn = x => E(x) * F(YK) - .02;
  { const { L, n, W } = kicOlcu(YK); ekle('guverte', ag(20, 4, (u, v) => { const t = Math.sin((1 - u) * Math.PI / 2), x = XB + .02 - (L - .12) * t, z = (1 - v * 2) * (W * kicDar(t) - .08) * Math.pow(Math.max(0, 1 - Math.pow(t, n)), 1 / n); return [V(x, YK, z), x / 6, z / 6]; }), 1); }
  ekle('guverte', ag(24, 4, (u, v) => { const x = R(XB, KX, u), z = (1 - v * 2) * kasEn(x); return [V(x, YK, z), x / 6, z / 6]; }), 1);
  // küpeşte: tırabzan (kasarada yüksek, belde eğriyle iner)
  { const n = 16, l = []; for (let i = 0; i <= n; i++) { const x = i < 3 ? R(XB, KX, i / 3) : R(KX, DX1 - .2, (i - 3) / (n - 3)), y = kup(x), z = Math.min(E(x) - .28, yanZ(x, y) - .02); l.push(i ? V(x, y + .52, z) : kic(1, y + .52, -.02).p); if (i) iki('kit', kalipParca(KIT.baba).rotateX(-Math.PI / 2).scale(.8, .9, .8).translate(x, y + .2, z), KOYU); } // tek parça: kıç korkuluğunun ucundan pruvaya
    for (let i = 0; i < n; i++) iki('demir', cubuk(l[i], l[i + 1], .065, .065, 5)); }
  // kasaranın iç yüzü: kapı, iki pencere, iki merdiven, tırabzan
  { const x = KX, e = E(x) * F(YK) - .04, ust = YK, gY = deste(KX), h = ust - gY;
    ekle('alt', kutuUV(duzle(pahli(.2, h, e * 2)).translate(x, gY + h / 2, 0)), .9); ekle('kusak', pahli(.34, .12, e * 2 + .1).translate(x + .05, ust + .02, 0)); ekle('demir', pahli(.36, .05, e * 2 + .12).translate(x + .05, ust - .06, 0));
    ekle('koyu', pahli(.05, h - .12, .75).translate(x + .11, gY + (h - .12) / 2, 0)); iki('cam', new THREE.PlaneGeometry(.38, h * .4).rotateY(Math.PI / 2).translate(x + .12, gY + h * .6, .9));
    for (let i = 0; i < 6; i++) iki('guverte', kutuUV(duzle(pahli(.3, .08, .56, .014)).translate(x + .18 + i * .24, ust - (i + .8) * h / 7, e - .5)), .95);
    for (let i = 0; i <= 6; i++) ekle('kit', kalipParca(KIT.baba).rotateX(-Math.PI / 2).scale(.8, .8, .8).translate(x, ust + .36, R(-e + .15, e - 1.0, i / 6)), KOYU); ekle('demir', pahli(.12, .08, e * 2 - 1.0).translate(x, ust + .66, -.42)); }
  const yatir = (g, x) => { const y = deste(x); return g.translate(-x, -y, 0).rotateZ(Math.atan2(deste(x + .5) - deste(x - .5), 1)).translate(x, y, 0); }; // güvertenin eğimine oturur
  const izgara = (x, w, d) => { const gY = deste(x), koyI = (k, g, c) => ekle(k, yatir(g, x), c); koyI('koyu', new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, gY + .03, 0));
    for (const q of [-1, 1]) { koyI('kusak', pahli(w + .32, .22, .16).translate(x, gY + .08, q * (d / 2 + .08))); koyI('kusak', pahli(.16, .22, d).translate(x + q * (w / 2 + .08), gY + .08, 0)); }
    for (let i = 1; i < 6; i++) koyI('guverte', new THREE.BoxGeometry(.07, .07, d).translate(x - w / 2 + i * w / 6, gY + .11, 0), .8); for (let i = 1; i < 7; i++) koyI('guverte', new THREE.BoxGeometry(w, .05, .07).translate(x, gY + .13, -d / 2 + i * d / 7), .95); };
  izgara(-3.25, 1.2, 1.5); izgara(3.55, 1.5, 1.5); // direklerin arasında, altında değil
  { const x = -.15, gY = deste(x); ekle('demir', new THREE.LatheGeometry([[.6, 0], [.6, .1], [.4, .16], [.32, .5], [.38, .72], [.56, .77], [.56, .95], [.4, 1.04], [0, 1.1]].map(q => new THREE.Vector2(...q)), 12).translate(x, gY, 0));
    for (let i = 0; i < 6; i++) ekle('kusak', new THREE.CylinderGeometry(.04, .05, .8, 6).rotateZ(Math.PI / 2).translate(.87, .87, 0).rotateY(i * Math.PI / 3).translate(x, gY, 0)); ekle('demir', new THREE.TorusGeometry(.57, .04, 5, 18).rotateX(Math.PI / 2).translate(x, gY + .78, 0)); }
  { const x = -7.1, y = YK - .06, r = .55; // dümen dolabı (kasarada)
    for (const q of [-.16, .16]) ekle('demir', new THREE.TorusGeometry(r, .05, 5, 20).rotateY(Math.PI / 2).translate(x + q, y + .85, 0)); for (let i = 0; i < 8; i++) ekle('kusak', new THREE.CylinderGeometry(.03, .04, 1.5, 6).rotateX(i * Math.PI / 8).translate(x, y + .85, 0)); iki('kusak', pahli(.4, .85, .11).translate(x, y + .43, .3)); }
  for (const x of [-3.2, 3.5]) { const z = Math.min(1.3, genis(x) - .4), r = .13, gY = deste(x); iki('kusak', yatir(pahli(.88, .09, .62).translate(x, gY + .045, z), x));
    for (let k = 0; k < 2; k++) for (let i = 0; i < 3 - k; i++) for (let j = 0; j < 2 - k; j++) iki('gulle', yatir(new THREE.IcosahedronGeometry(r, 0).translate(x + (i - (2 - k) / 2) * r * 2, gY + .09 + r + k * r * 1.45, z + (j - (1 - k) / 2) * r * 2), x)); }
  for (const [x, z] of [[-5.9, 1.1], [1.3, 1.4]]) { const gY = x < KX ? YK : deste(x); const f = [[0, 0], [.25, 0], [.31, .2], [.32, .36], [.31, .5], [.25, .7], [0, .7]].map(q => new THREE.Vector2(...q)); iki('borda', new THREE.LatheGeometry(f, 10).translate(x, gY, z), 1.15); for (const h of [.15, .55]) iki('demir', new THREE.TorusGeometry(.295, .022, 4, 12).rotateX(Math.PI / 2).translate(x, gY + h, z)); }

  const geo = {}; for (const [k, l] of Object.entries(kova)) geo[k] = mergeGeometries(l, false);
  const aralik = []; let n = 0; for (const g of kova.kit) { const son = n + g.attributes.position.count; if (toplar.includes(g)) aralik.push([n, son, g.attributes.color.array.slice()]); n = son; }
  return { geo, uclar, toplar: aralik };
}

export function sisHayaletiTakim() {
  const ilk = !kurulu, { geo, uclar } = kurulu ||= kur(), m = malzeme(), grup = new THREE.Group();
  if (ilk) sisRenkVer();
  for (const k of Object.keys(geo)) { const o = new THREE.Mesh(geo[k], m[k]); o.name = k; o.castShadow = k !== 'cam'; o.receiveShadow = k !== 'cam'; o.userData.rol = 'govde'; o.userData.glbPaylasimli = true; grup.add(o); }
  return { grup, uclar };
}
