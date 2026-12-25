// SİS HAYALETİ: eski 3D modelin kendisi düzeltilir (silueti ve dokusu kalır): küçük toplar tıraşlanır, borda kuşağına
// borda başına 6 ağır top oturur, eğri üst güverte temiz bir güverteyle kapanır. Ölçüler gemi içi (x pruva, y yukarı, z sancak).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { kalipParca, kalipDoku, kalipMalzeme } from './gemiKalip.js';
import { yansimaUniform, metalYansimaEkle } from './kraliyetKalyonuGovde.js';
import { PARCA as KIT } from './celikRuzgarKalip.js';
import { ahsapDoku } from './babaOlumDoku.js';
import { V, R, ara, ag, duzle, ayna, boya, pahli, cubuk, kutuUV } from './babaOlumGovde.js';

// modelden ölçülen bordanın yarı genişliği (toplar hariç) ve yüksekliğe göre daralması
const E = x => ara(x, [[-10, 1.75], [-9, 1.87], [-8, 1.98], [-7, 2.15], [-6, 2.36], [-4, 2.65], [-2, 2.72], [0, 2.77], [2, 2.67], [4, 2.52], [6, 2.02], [7, 1.5], [7.7, .85]]);
const F = y => ara(y, [[0, .93], [.4, 1], [1.2, .97], [1.6, .95], [2, .9], [2.4, .84]]);
const X0 = -8.2, X1 = 7.5, DX0 = -7.0, DX1 = 7.3;
// güverte küpeşteden aşağıda ve ortaya doğru çukur: düz kapak gibi durmaz
const deste = x => ara(x, [[-7, 1.6], [-4.4, 1.15], [-2, .68], [2.6, .65], [5.4, 1.15], [7.3, 1.9]]);
const KUPESTE = 2.16; // iç duvarın ve küpeşte kapağının üst yüksekliği
// yandan siluet: kıç kasara yüksek kalır, orta borda iner, baş kalkar (dikdörtgen durmasın)
const KX = -3.6, YK = 2.66; // kasaranın iç ucu ve güverte yüksekliği
const B0 = -4.3, B1 = 7.0, DUSUS = .85;
const XB = -7.7, UZAT = 1.3; // tahta bordanın eski kıç galerisine bağlandığı çizgi; galeri bunun gerisinde uzar
const dusus = x => x <= B0 || x >= B1 ? 0 : DUSUS * Math.pow(Math.sin(Math.PI * (x - B0) / (B1 - B0)), .85);
const tepeY = x => { const t = Math.max(0, Math.min(1, (x - KX + .2) / 2.4)), k = t * t * (3 - 2 * t); return YK * (1 - k) + (KUPESTE - dusus(x)) * k; };
const bukY = (x, y) => { const t = Math.max(0, Math.min(1, (y - 1.3) / .8)); return y - dusus(x) * t * t * (3 - 2 * t); };

// Eski modelin geometrisi (kopya): fırlayan küçük toplar bordaya, güvertedeki eğri yığınlar döşemenin altına çekilir
export function sisTirasla(geo, matris) {
  const g = geo.clone(), p = g.attributes.position, ters = matris.clone().invert(), v = new THREE.Vector3(), ic = new Uint8Array(p.count);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(matris);
    if (v.x > XB + .1 && v.x < X1 + .4 && v.y > -.3 && v.y < 2.2 && Math.abs(v.z) > E(v.x) * F(v.y) + .02) { v.z = Math.sign(v.z) * (E(v.x) * F(v.y) - .08); const q = v.clone().applyMatrix4(ters); p.setXYZ(i, q.x, q.y, q.z); }
    // eski döşeme ve üstündeki eğri yığınlar: bu bölgede kalan üçgenler atılır, yerine yeni güverte gelir
    if (v.x > DX0 - .3 && v.x < DX1 + .3 && v.y > deste(v.x) - .12 && Math.abs(v.z) < E(v.x) - .2) ic[i] = 1;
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
    const belde = v.x < X1 + 1 && Math.abs(v.z) > E(v.x) * F(v.y) - .5, galeri = v.x < XB;
    if (!belde && !galeri) continue;
    if (belde) v.y = bukY(v.x, v.y);
    if (galeri) v.x = XB + (v.x - XB) * UZAT;
    v.applyMatrix4(ters); P.setXYZ(i, v.x, v.y, v.z);
  }
  for (const x of gruplar) y.addGroup(...x);
  y.computeBoundingBox(); y.computeBoundingSphere();
  return y;
}

// Renk seçenekleri: tahta tonları, maden süs, top madeni ve kıç ışığı
export const SIS_PALETLER = {
  bronz: { ad: 'Obsidyen ve Bronz', borda: ['#2e2628', '#221c1f'], alt: ['#221d20', '#171316'], kusak: ['#1b161a', '#282124'], guverte: ['#6e5845', '#524134'], sus: 0xa4643a, demir: 0x45434b, vurgu: 0xc04a1c, cam: 0xffa040, kit: 0xb89478, top: 0xf0c090, cakma: '1.0, .75, .25', ton: [1, 1, 1] },
  gumus: { ad: 'Sis Grisi ve Gümüş', borda: ['#64727e', '#515d68'], alt: ['#333c45', '#262d35'], kusak: ['#272f37', '#3a444e'], guverte: ['#9a9084', '#7c7268'], sus: 0xc3d2dc, demir: 0x4c5661, vurgu: 0x2f8f86, cam: 0x8fffe0, kit: 0x93a7ba, top: 0xc4d2e0, cakma: '.82, .95, 1.0', ton: [1.2, 1.45, 1.75] },
  yesil: { ad: 'Hayalet Yeşili', borda: ['#2f5650', '#254640'], alt: ['#162b29', '#10201f'], kusak: ['#11211f', '#1d3a36'], guverte: ['#7d7460', '#635b4a'], sus: 0x6fbfa8, demir: 0x33453f, vurgu: 0xc9d8cc, cam: 0x6dffc4, kit: 0x78a898, top: 0x7fc9b0, cakma: '.6, 1.0, .85', ton: [.9, 1.7, 1.5] },
  kizil: { ad: 'Kan ve Çelik', borda: ['#6d2429', '#561c20'], alt: ['#2a1719', '#1f1113'], kusak: ['#1d1416', '#37191c'], guverte: ['#8a6c50', '#6d543e'], sus: 0xb9b6b2, demir: 0x45424a, vurgu: 0xe0d2b4, cam: 0xffb060, kit: 0x9a8f8c, top: 0x6f747c, cakma: '.95, .96, 1.0', ton: [2.1, .9, .9] }
};

// Kit dokusundaki sarı bölgeler palet madenine döner; gemi çapraza dönünce top ağzı çakar (yöne bağlı, zamanla yanıp sönmez)
function madenTop(m, renk, cakma) {
  const once = m.onBeforeCompile, c = new THREE.Color(renk);
  m.onBeforeCompile = (s, r) => {
    once(s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTopYon;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvTopYon = (modelMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTopYon;')
      .replace('#include <opaque_fragment>', `
        {
          vec3 aT = texture2D(map, vMapUv).rgb; float aM = smoothstep(.03, .14, aT.r - aT.b);
          vec2 aG = normalize(vec2(viewMatrix[0][2], viewMatrix[2][2])), aS = normalize(vec2(viewMatrix[0][0], viewMatrix[2][0])), aY = normalize(vTopYon.xz);
          float aP = pow(abs(dot(aY, normalize(aG + aS * .75))), 22.0) + pow(abs(dot(aY, normalize(aG - aS * .75))), 22.0);
          float aL = dot(outgoingLight, vec3(.3, .55, .15));
          outgoingLight = mix(outgoingLight, (aL * 1.15 + .04) * vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)}) * 1.35, aM);
          outgoingLight += aM * aP * vec3(${cakma}) * (.22 + .9 * pow(max(dot(kN, normalize(kV + kL)), 0.0), 6.0)) * uKalipGuc;
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'sis_top_' + renk;
  m.userData.ozelYama = true;
}

let kurulu = null;
const matlar = new Map();
function malzeme(id) {
  if (matlar.has(id)) return matlar.get(id);
  const p = SIS_PALETLER[id];
  const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const tahta = ([a, b], tohum, kalas) => { const d = ahsapDoku(a, b, { tohum, kalas }); return std({ map: d.map, normalMap: d.normal, roughnessMap: d.puruz, roughness: .9, metalness: .05 }); };
  const metal = (renk, puruz, m, guc) => metalYansimaEkle(std({ color: renk, roughness: puruz, metalness: m }), { guc, fresnel: .45, gunesParlak: 1.3, denizYansima: .28 });
  const yol = (a, renk) => kalipDoku(`/gemi-kalip/${a}.webp`, renk), uc = o => [yol(o + '_renk', '#6b7480'), yol(o + '_normal', '#8080ff'), yol(o + '_orm', '#ff60a0')];
  const kit = kalipMalzeme(...uc('celik_ruzgar_kizil'), yansimaUniform.uGuc, { ayna: .3, gunes: .6, capraz: .7 }); kit.vertexColors = true; kit.color.set(p.kit);
  const top = kalipMalzeme(...uc('celik_ruzgar_kizil'), yansimaUniform.uGuc, { ayna: .55, gunes: 1.2, capraz: 1.6 }); top.vertexColors = true; top.color.set(p.top); madenTop(top, p.top, p.cakma);
  const m = {
    borda: tahta(p.borda, 11, 36), alt: tahta(p.alt, 27, 48), kusak: tahta(p.kusak, 43, 64), guverte: tahta(p.guverte, 59, 42),
    demir: metal(p.demir, .46, .66, .75), pirinc: metal(p.sus, .32, .84, 1.1), vurgu: std({ color: p.vurgu, roughness: .55, metalness: .12 }),
    koyu: std({ color: 0x0d0a0a, roughness: 1, metalness: 0 }), cam: std({ color: 0x0e1210, emissive: p.cam, emissiveIntensity: .9, roughness: .4 }), kit, top,
    fildisi: std({ color: 0xcdc5b2, roughness: .42, metalness: .22 })
  };
  matlar.set(id, m); return m;
}

function kur() {
  const kova = {}, uclar = [];
  const ekle = (k, g, c = 1) => (kova[k] ||= []).push(boya(duzle(g), c));
  const iki = (k, g, c = 1) => { const d = boya(duzle(g), c); (kova[k] ||= []).push(d, ayna(d)); };
  const koy = (g, p, ya) => g.rotateY(ya).translate(p.x, p.y, p.z);
  const uc = x => Math.min(1, (x - X0) / .7, (X1 - x) / .7); // şerit uçları gövdeye gömülür
  const yuz = (x, y, d = 0) => V(x, bukY(x, y), E(x) * F(y) + d * Math.max(0, uc(x)) - (1 - Math.max(0, uc(x))) * .08);
  const ya = x => Math.atan2(-(E(x + .3) - E(x - .3)) / .6, 1);

  // ---- Borda: kıç galerisinden pruvaya tek yüzey (kasara ile bel arasında ek yeri yok) ----
  const yanZ = (x, y) => E(x) * F(Math.min(y, 2.4));
  iki('borda', ag(70, 10, (u, v) => { const x = R(XB, X1, u), y = R(.1, tepeY(x), v); return [V(x, y, yanZ(x, y) + .08 * Math.max(0, uc(x)) - (1 - Math.max(0, uc(x))) * .08), x / 8, y / 8]; }), (x, y) => .72 + .28 * Math.min(1, y / 1.3));
  // eski galerinin üç açık kuşağı pruvaya kadar sürer: tek tasarım dili
  const silme = (yol, h, d) => { const kesit = [[0, -.5], [.75, -.42], [1, 0], [.75, .42], [0, .5]];
    for (let i = 0; i < 4; i++) iki('fildisi', ag(70, 1, (u, v) => { const x = R(XB, X1 - .25, u), [dd, dy] = kesit[i + (v > .5 ? 1 : 0)], y = yol(x) + dy * h; return [V(x, y, yanZ(x, y) + .05 + dd * d * Math.max(.2, uc(x))), x / 8, v]; }), 1); };
  silme(() => .17, .2, .2); silme(() => 1.12, .15, .17); silme(tepeY, .22, .24);
  // kıç dikmesi: galeri ile bordanın birleştiği yeri kapatır
  { const z = E(XB) * F(1) + .06; iki('fildisi', pahli(.2, YK - .02, .26).translate(XB, (YK + .02) / 2, z), .9);
    for (const y of [.17, 1.12, YK]) iki('fildisi', pahli(.34, .18, .36).translate(XB, y, z));
    iki('cam', new THREE.OctahedronGeometry(.12).scale(.8, 1.3, .6).translate(XB, .65, z + .17)); }

  // bel indi: orta iki direğin dibi havada kalmasın diye güverteden yükselen bilezik
  for (const x of [1.8, -2.1]) { ekle('demir', new THREE.CylinderGeometry(.3, .38, .6, 10).translate(x, .78, 0)); ekle('fildisi', new THREE.CylinderGeometry(.36, .36, .1, 10).translate(x, 1.08, 0)); }

  // ---- 4 ağır top: belde sık dizili koyu top bölümü (aralarda dikme ve hayalet taşı) ----
  const ORTA = .6, ARA = 2.2, BX0 = ORTA - ARA * 2 - .1, BX1 = ORTA + ARA * 2 + .1;
  iki('alt', ag(40, 2, (u, v) => { const x = R(BX0, BX1, u), y = R(.26, 1.06, v); return [V(x, y, yanZ(x, y) + .135), x / 8, y / 4]; }), .8);
  for (let i = 0; i <= 4; i++) {
    const x = ORTA + (i - 2) * ARA, p = V(x, .65, yanZ(x, .65) + .2), a = ya(x), M = (g, y0 = 0, z0 = 0) => koy(g.translate(0, y0, z0), p, a);
    iki('demir', M(pahli(.28, .86, .14)));
    for (const q of [-1, 1]) iki('fildisi', M(pahli(.46, .16, .24), q * .47, .02));
    iki('cam', M(new THREE.OctahedronGeometry(.12).scale(.85, 1.3, .7), 0, .11));
  }
  for (let i = 0; i < 4; i++) {
    const x = ORTA + (i - 1.5) * ARA, y = .68, p = V(x, y, yanZ(x, y) + .2), a = ya(x);
    const M = (g, x0 = 0, z0 = 0) => koy(g.scale(.79, .79, 1).translate(x0, 0, z0), p, a), sk = g => g.rotateZ(Math.PI / 8);
    iki('koyu', M(sk(new THREE.CircleGeometry(.54, 8)), 0, .05));
    iki('demir', M(sk(new THREE.TorusGeometry(.62, .13, 4, 8)), 0, .08));
    iki('pirinc', M(sk(new THREE.TorusGeometry(.78, .065, 4, 8)), 0, .1));
    iki('vurgu', M(sk(new THREE.TorusGeometry(.49, .038, 4, 8)), 0, .15));
    for (let q = 0; q < 4; q++) iki('pirinc', M(new THREE.OctahedronGeometry(.08).translate(Math.cos(q * Math.PI / 2) * .76, Math.sin(q * Math.PI / 2) * .76, 0), 0, .15));
    const boy = 2.1, z1 = Math.min(3.75, p.z + 1.12);
    iki('top', koy(kalipParca(KIT.top).scale(1.22, 1.22, 1.05).translate(0, 0, -(boy - (z1 - p.z))), p, 0));
    uclar.push([x, y, z1]);
  }

  // ---- Çukur güverte: döşeme, iç borda duvarı ve küpeşte kapağı ----
  const genis = x => Math.max(.05, E(x) - .5);
  ekle('guverte', ag(56, 4, (u, v) => { const x = R(DX0, DX1, u), z = (1 - v * 2) * genis(x); return [V(x, deste(x), z), x / 6, z / 6]; }), (x, y, z) => .6 + .4 * Math.min(1, (genis(x) - Math.abs(z)) / .8));
  const kup = tepeY;
  iki('borda', ag(56, 2, (u, v) => { const x = R(KX, DX1, u), y = R(kup(x), deste(x) - .02, v); return [V(x, y, genis(x)), x / 6, y / 3]; }), (x, y) => .6 + .4 * Math.min(1, (y - deste(x)) / .6));
  iki('kusak', ag(56, 1, (u, v) => { const x = R(KX, DX1, u), z = R(E(x) - .02, genis(x), v); return [V(x, kup(x), z), x / 8, z]; }), 1.05);
  // kıç kasara: gövdenin içine doğru uzanan yüksek güverte
  ekle('guverte', ag(24, 4, (u, v) => { const x = R(DX0 - .4, KX, u), z = (1 - v * 2) * (E(x) - .12); return [V(x, YK, z), x / 6, z / 6]; }), 1);
  // küpeşte: tırabzan (kasarada yüksek, belde eğriyle iner)
  for (const [bas, son, n, yuk] of [[DX0, KX, 5, () => YK], [KX + .25, DX1 - .2, 12, kup]]) {
    const l = []; for (let i = 0; i <= n; i++) { const x = R(bas, son, i / n), y = yuk(x); l.push(V(x, y + .52, E(x) - .28)); iki('kit', kalipParca(KIT.baba).rotateX(-Math.PI / 2).scale(.8, .9, .8).translate(x, y + .2, E(x) - .28)); }
    for (let i = 0; i < n; i++) iki('pirinc', cubuk(l[i], l[i + 1], .065, .065, 5));
  }
  // kasaranın iç yüzü: kapı, iki pencere, iki merdiven, tırabzan
  { const x = KX, e = E(x) - .1, ust = YK, gY = deste(KX), h = ust - gY;
    ekle('alt', kutuUV(duzle(pahli(.2, h, e * 2)).translate(x, gY + h / 2, 0)), .9); ekle('kusak', pahli(.34, .12, e * 2 + .1).translate(x + .05, ust + .02, 0)); ekle('pirinc', pahli(.36, .05, e * 2 + .12).translate(x + .05, ust - .06, 0));
    ekle('koyu', pahli(.05, h - .12, .75).translate(x + .11, gY + (h - .12) / 2, 0)); iki('cam', new THREE.PlaneGeometry(.38, h * .4).rotateY(Math.PI / 2).translate(x + .12, gY + h * .6, .9));
    for (let i = 0; i < 6; i++) iki('guverte', kutuUV(duzle(pahli(.3, .08, .56, .014)).translate(x + .18 + i * .24, ust - (i + .8) * h / 7, e - .5)), .95);
    for (let i = 0; i <= 6; i++) ekle('kit', kalipParca(KIT.baba).rotateX(-Math.PI / 2).scale(.8, .8, .8).translate(x, ust + .36, R(-e + .15, e - 1.0, i / 6))); ekle('pirinc', pahli(.12, .08, e * 2 - 1.0).translate(x, ust + .66, -.42)); }
  const izgara = (x, w, d) => { const gY = deste(x); ekle('koyu', new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, gY + .03, 0));
    for (const q of [-1, 1]) { ekle('kusak', pahli(w + .32, .22, .16).translate(x, gY + .08, q * (d / 2 + .08))); ekle('kusak', pahli(.16, .22, d).translate(x + q * (w / 2 + .08), gY + .08, 0)); }
    for (let i = 1; i < 6; i++) ekle('guverte', new THREE.BoxGeometry(.07, .07, d).translate(x - w / 2 + i * w / 6, gY + .11, 0), .8); for (let i = 1; i < 7; i++) ekle('guverte', new THREE.BoxGeometry(w, .05, .07).translate(x, gY + .13, -d / 2 + i * d / 7), .95); };
  izgara(-1.7, 1.7, 1.5); izgara(2.6, 1.7, 1.5);
  { const x = .3, gY = deste(x); ekle('demir', new THREE.LatheGeometry([[.6, 0], [.6, .1], [.4, .16], [.32, .5], [.38, .72], [.56, .77], [.56, .95], [.4, 1.04], [0, 1.1]].map(q => new THREE.Vector2(...q)), 12).translate(x, gY, 0));
    for (let i = 0; i < 6; i++) ekle('kusak', new THREE.CylinderGeometry(.04, .05, .8, 6).rotateZ(Math.PI / 2).translate(.87, .87, 0).rotateY(i * Math.PI / 3).translate(x, gY, 0)); ekle('pirinc', new THREE.TorusGeometry(.57, .04, 5, 18).rotateX(Math.PI / 2).translate(x, gY + .78, 0)); }
  { const x = -5.3, y = YK - .06, r = .55; // dümen dolabı (kasarada)
    for (const q of [-.16, .16]) ekle('pirinc', new THREE.TorusGeometry(r, .05, 5, 20).rotateY(Math.PI / 2).translate(x + q, y + .85, 0)); for (let i = 0; i < 8; i++) ekle('kusak', new THREE.CylinderGeometry(.03, .04, 1.5, 6).rotateX(i * Math.PI / 8).translate(x, y + .85, 0)); iki('kusak', pahli(.4, .85, .11).translate(x, y + .43, .3)); }
  for (const x of [-2.9, 4.6]) { const z = 1.3, r = .13, gY = deste(x); iki('kusak', pahli(.88, .09, .62).translate(x, gY + .045, z));
    for (let k = 0; k < 2; k++) for (let i = 0; i < 3 - k; i++) for (let j = 0; j < 2 - k; j++) iki('demir', new THREE.IcosahedronGeometry(r, 0).translate(x + (i - (2 - k) / 2) * r * 2, gY + .09 + r + k * r * 1.45, z + (j - (1 - k) / 2) * r * 2)); }
  for (const [x, z] of [[-5.9, 1.4], [1.3, 1.6]]) { const gY = x < KX ? YK : deste(x); const f = [[0, 0], [.25, 0], [.31, .2], [.32, .36], [.31, .5], [.25, .7], [0, .7]].map(q => new THREE.Vector2(...q)); iki('borda', new THREE.LatheGeometry(f, 10).translate(x, gY, z), 1.15); for (const h of [.15, .55]) iki('pirinc', new THREE.TorusGeometry(.295, .022, 4, 12).rotateX(Math.PI / 2).translate(x, gY + h, z)); }

  const geo = {}; for (const [k, l] of Object.entries(kova)) geo[k] = mergeGeometries(l, false);
  return { geo, uclar };
}

export function sisHayaletiTakim(palet) {
  const { geo, uclar } = kurulu ||= kur(), m = malzeme(SIS_PALETLER[palet] ? palet : 'gumus'), grup = new THREE.Group();
  for (const k of Object.keys(geo)) { const o = new THREE.Mesh(geo[k], m[k]); o.name = k; o.castShadow = k !== 'cam'; o.receiveShadow = !['cam', 'kit', 'top'].includes(k); o.userData.rol = 'govde'; o.userData.glbPaylasimli = true; grup.add(o); }
  return { grup, uclar };
}
