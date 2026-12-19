// Dövme Zırh gemisinin kıç aynası, kamara çıkmaları, küpeşte hattı ve buz mavisi bordo topları (önizleme).
// Ölçüler 27 m'lik gövde uzayındadır (+x pruva, y yukarı); grup gövdeyle aynı oranda ölçeklenir. İki çizim: çelik + ışık.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import YUZEY from './kopekYuzey.json'; // gövdenin ölçülmüş yüzeyi ve pruva düzeltmesi (scripts/govde-boya.py üretir)

const V = (x, y, z) => new THREE.Vector3(x, y, z), R = (a, b, t) => a + (b - a) * t;
const KOYU = [.045, .06, .085], CELIK = [.15, .20, .27], BUZ = [.34, .62, .80], HAT = [.17, .32, .44], KENAR = [.66, .90, 1];
// Toplar cetvelle dizilir: aralık eşit, yükseklik tek yay (ham lombardan sapma en çok 6 cm)
const TOPX = [...Array(8)].map((_, i) => 5.47 - 1.65 * i), TOPY = TOPX.map((_, i) => 1.74 + .0048 * i + .0108 * i * i), TOPZ = [4.07, 4.33, 4.38, 4.42, 4.4, 4.3, 4.12, 3.87];
const USTTOP = [[2.05, 3.77, 3.83], [.59, 3.86, 3.83], [-.87, 3.95, 3.82], [-5.86, 5.17, 3.24]];

// Yüzler asıl renkte, pahlar parlak kenar renginde, aşağı bakanlar gölgede: hatlar uzaktan da çizgi gibi okunur
function boya(g, renk, kenar = KENAR, parlak = .75) {
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.computeVertexNormals();
  const n = g.attributes.normal, c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i += 3) {
    const x = n.getX(i), y = n.getY(i), z = n.getZ(i), pah = Math.min(1, Math.max(0, 1 - Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) - .03) * 5) * parlak, isik = .62 + .38 * Math.max(0, y * .8 + .2) - .25 * Math.max(0, -y);
    for (let k = 0; k < 3; k++) for (let q = 0; q < 3; q++) c[(i + q) * 3 + k] = R(renk[k], kenar[k], pah) * isik;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
// Yuvarlak parçalar: yumuşak normal, tek renk ve üstten ışık
function yuvarlak(g, renk, kenar = KENAR) {
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv');
  const n = g.attributes.normal, c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) { const t = Math.max(0, n.getY(i)) ** 2 * .7, s = .5 + .5 * Math.max(0, n.getY(i) * .6 + .4); for (let k = 0; k < 3; k++) c[i * 3 + k] = R(renk[k], kenar[k], t) * s; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
const kutu = (x, y, z, bx, by, bz, pah = .03) => {
  const s = new THREE.Shape(); const a = bz / 2 - pah, b = by / 2 - pah; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b);
  return levha(s, bx - pah * 2, x - bx / 2 + pah, pah).translate(0, y, z);
};
// (z, y) düzleminde çizilen şekli kıça (−x) bakan pahlı levhaya çevirir; arka yüzü x + kalınlıkta
// Temiz çelik oyuncak durur: gövdenin dokusuyla aynı dilde leke, boyuna çizik ve aşınma
function eskit(m) {
  m.customProgramCacheKey = () => 'kopek-kic-18';
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kTemiz; varying float vTemiz; varying vec3 vKp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKp = position; vTemiz = kTemiz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vKp; varying float vTemiz;
      float kH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float kN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mix(kH(i), kH(i + vec3(1, 0, 0)), f.x), mix(kH(i + vec3(0, 1, 0)), kH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(kH(i + vec3(0, 0, 1)), kH(i + vec3(1, 0, 1)), f.x), mix(kH(i + vec3(0, 1, 1)), kH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float kLeke = kN(vKp * 2.3) * .6 + kN(vKp * 7.) * .4, kCizik = kN(vKp * vec3(5., 26., 26.));
      float kBoyun = smoothstep(2.6, 5.4, vKp.x);
      diffuseColor.rgb *= mix(mix(mix(.42, .74, kBoyun), mix(1.18, 1.1, kBoyun), smoothstep(.22, .72, kLeke)) * mix(.74, 1.12, kCizik), .92, min(vTemiz, 1.) * .85); // topta leke yok: kenarı eğri okunmasın`);
  };
  return m;
}
function levha(s, kalin, x, pah = .035, egri = 6) {
  const g = new THREE.ExtrudeGeometry(s, { depth: kalin, bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah, bevelSegments: 1, curveSegments: egri });
  return g.applyMatrix4(new THREE.Matrix4().set(0, 0, -1, x + kalin, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1));
}
function kemer(en, boy) { // alt ortası (0,0) olan kemerli pencere
  const s = new THREE.Shape(), a = en / 2, d = boy - a * .95; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, d); s.quadraticCurveTo(a * .95, boy - a * .12, 0, boy); s.quadraticCurveTo(-a * .95, boy - a * .12, -a, d); s.lineTo(-a, 0); return s;
}
// Profili küpeşte boyunca uzanan yassı, üstü bombeli şerit
function serit(nokta, en, boy, sivri = false) {
  const e = new THREE.CatmullRomCurve3(nokta, false, 'catmullrom', .1), N = nokta.length * 5, profil = [[-.5, -.5], [-.5, .15], [-.28, .5], [.28, .5], [.5, .15], [.5, -.5]], poz = [];
  const hal = []; for (let i = 0; i <= N; i++) { const p = e.getPointAt(i / N), t = e.getTangentAt(i / N), y = V(-t.z, 0, t.x).normalize(), k = sivri ? Math.max(.04, st(0, .12, i / N) * st(1, .45, i / N)) : 1; hal.push(profil.map(([a, b]) => V(p.x + y.x * a * en * k, p.y + b * boy * k, p.z + y.z * a * en * k))); }
  for (let i = 0; i < N; i++) for (let k = 0; k < 6; k++) { const a = hal[i][k], b = hal[i][(k + 1) % 6], c = hal[i + 1][k], d = hal[i + 1][(k + 1) % 6]; for (const q of [a, b, c, b, d, c]) poz.push(q.x, q.y, q.z); }
  for (const [h, t] of [[hal[0], 1], [hal[N], 0]]) for (let k = 1; k < 5; k++) for (const q of t ? [h[0], h[k + 1], h[k]] : [h[0], h[k], h[k + 1]]) poz.push(q.x, q.y, q.z);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.computeVertexNormals(); return g;
}
const ayna = g => { // z yansıması: üçgen yönü de çevrilir
  g = g.clone().applyMatrix4(new THREE.Matrix4().makeScale(1, 1, -1));
  for (const ad in g.attributes) { const a = g.attributes[ad], k = a.itemSize, d = a.array; for (let i = 0; i < a.count; i += 3) for (let q = 0; q < k; q++) { const t = d[(i + 1) * k + q]; d[(i + 1) * k + q] = d[(i + 2) * k + q]; d[(i + 2) * k + q] = t; } }
  return g;
};
const duzle = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; };
function isikBoya(g, alt, ust, y0, y1) { // camın altı açık buz, üstü derin mavi
  g = duzle(g); const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, (p.getY(i) - y0) / (y1 - y0))); for (let k = 0; k < 3; k++) c[i * 3 + k] = R(alt[k], ust[k], t); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
const ACIK = [.62, .93, 1], DERIN = [.10, .46, .82];

function kur() {
  const ç = [], ı = [], iki = g => { ç.push(g, ayna(g)); }, ikiI = g => { ı.push(g, ayna(g)); };
  // Pencere: ışıklı cam + çelik çerçeve + kafes. yer: kıça bakan düzlemden asıl yerine taşıyan dönüşüm
  const pencere = (en, boy, yer, cift, dik = 1, yat = 2) => {
    const cam = levha(kemer(en, boy), .02, -.03, 0), dis = kemer(en + .15, boy + .13); dis.holes.push(new THREE.Path(kemer(en - .02, boy - .02).getPoints(6)));
    const p = [levha(dis, .07, -.12, .025).translate(0, -.05, 0)];
    for (let i = 1; i <= dik; i++) p.push(kutu(-.06, boy * .47, (i / (dik + 1) - .5) * en, .05, boy * .92, .035, .008));
    for (let i = 1; i <= yat; i++) p.push(kutu(-.06, boy * i / (yat + 1) * .95, 0, .05, .035, en, .008));
    const g = boya(mergeGeometries(p.map(duzle)), CELIK).applyMatrix4(yer), c = isikBoya(cam, ACIK, DERIN, 0, boy).applyMatrix4(yer);
    if (cift) { iki(g); ikiI(c); } else { ç.push(g); ı.push(c); }
  };
  const yer = (x, y, z, aci = 0) => new THREE.Matrix4().makeRotationY(aci).setPosition(x, y, z);
  const dis = (x, y, z, en, boy, kalin = .1, aci = 0) => { const g = new THREE.ConeGeometry(en / 2, boy, 4, 1); g.rotateX(Math.PI).scale(kalin / en * 1.4, 1, 1.3).rotateY(aci).translate(x, y - boy / 2, z); return boya(g, [.58, .74, .84], [.9, 1, 1], .4); };

  // ——— Kıç aynası: koyu levha, üç büyük kamara penceresi, çelik payandalar
  const ust = new THREE.Shape(); ust.moveTo(-1.5, 5.28); ust.lineTo(1.5, 5.28); ust.lineTo(1.5, 6.72); ust.quadraticCurveTo(0, 7.28, -1.5, 6.72);
  ç.push(boya(levha(ust, .1, -12.02, .03), KOYU, CELIK));
  pencere(.62, 1.22, yer(-12.04, 5.5, 0), false, 2, 3);
  pencere(.52, .98, yer(-12.04, 5.5, .92), true, 1, 3);
  for (const z of [.46, 1.36]) iki(boya(kutu(-12.1, 6.02, z, .16, 1.3, .12), HAT));
  pencere(.46, .74, yer(-11.94, 4.2, 0), false); pencere(.46, .74, yer(-11.94, 4.2, .92), true);
  pencere(.34, .7, yer(-11.80, 4.12, 2.27), true);
  for (const z of [.46, 1.36]) iki(boya(kutu(-11.98, 4.52, z, .14, .98, .13), CELIK));
  // Kornişler: üst, orta ve alt hat + aşağı bakan diş sırası (başın dişleriyle aynı aile)
  ç.push(boya(kutu(-12.08, 5.2, 0, .3, .16, 3.5, .04), HAT), boya(kutu(-12.02, 5.04, 0, .2, .1, 3.4, .03), CELIK), boya(kutu(-12.1, 3.98, 0, .24, .12, 3.5, .035), HAT), boya(kutu(-12.06, 3.3, 0, .28, .16, 3.5, .04), HAT));
  for (let i = 0; i < 15; i++) ç.push(dis(-12.1, 3.24, (i - 7) * .225, .2, i % 2 ? .3 : .42));
  for (let i = 0; i < 11; i++) ç.push(boya(kutu(-12.02, 3.64, (i - 5) * .3, .1, .5, .1, .025), CELIK)); // balkon babaları
  // Köşe sütunları
  iki(boya(kutu(-12.0, 5.1, 1.8, .34, 3.7, .3, .05), CELIK));
  for (const y of [3.35, 5.2, 6.9]) iki(boya(kutu(-12.03, y, 1.8, .46, .16, .42, .045), HAT));

  // ——— Taç: köpekbalığı kuyruğu. Orta fener iki kanadın arasında kalır
  const k = new THREE.Shape(), kanat = y => [[.55, 7.62, .95, 8.12, 1.95, 8.42], [1.5, 7.98, 1.42, 7.45, 1.56, 6.72]].forEach(a => k.bezierCurveTo(...a.map((v, i) => i % 2 ? v : v * y)));
  k.moveTo(0, 7.5); kanat(1); k.quadraticCurveTo(.9, 6.98, 0, 7.02); k.quadraticCurveTo(-.9, 6.98, -1.56, 6.72);
  k.bezierCurveTo(-1.42, 7.45, -1.5, 7.98, -1.95, 8.42); k.bezierCurveTo(-.95, 8.12, -.55, 7.62, 0, 7.5);
  ç.push(boya(levha(k, .12, -11.92, .07), HAT, KENAR, .95));
  for (const [a, b, c] of [[[.62, 7.2], [.85, 7.62], [1.5, 8.16]], [[1.0, 7.1], [1.12, 7.5], [1.62, 8.16]]]) // yüzgeç damarları
    iki(yuvarlak(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, b, c].map(([z, y]) => V(-12.0, y, z))), 10, .035, 5), CELIK));
  const tac = []; for (let i = 0; i <= 10; i++) { const z = (i / 10 - .5) * 3.3; tac.push(V(-12.04, 7.14 - .34 * (z / 1.65) ** 2, z)); }
  ç.push(boya(serit(tac, .34, .2), HAT));

  // ——— Fenerler: gövdedekinin yerinde, daha iri, buz ışıklı
  const fener = (x, y, z, b, cift) => {
    const p = [new THREE.CylinderGeometry(.13 * b, .2 * b, .16 * b, 8).translate(0, .08 * b, 0), new THREE.CylinderGeometry(.27 * b, .17 * b, .1 * b, 6).translate(0, .24 * b, 0), new THREE.CylinderGeometry(.05 * b, .37 * b, .26 * b, 6).translate(0, .93 * b, 0), new THREE.CylinderGeometry(.37 * b, .34 * b, .07 * b, 6).translate(0, .78 * b, 0), new THREE.ConeGeometry(.05 * b, .24 * b, 6).translate(0, 1.16 * b, 0)];
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; const g = new THREE.BoxGeometry(.045 * b, .52 * b, .045 * b); g.rotateZ(-.15).translate(.265 * b, .53 * b, 0).rotateY(a + Math.PI / 6); p.push(g); }
    const g = boya(mergeGeometries(p.map(duzle)), [.07, .15, .23], [.40, .78, 1], .5).translate(x, y, z), c = isikBoya(new THREE.CylinderGeometry(.29 * b, .215 * b, .5 * b, 6), [.9, 1, 1], [.30, .78, 1], 0, .3).translate(x, y + .53 * b, z);
    if (cift) { iki(g); ikiI(c); } else { ç.push(g); ı.push(c); }
  };
  fener(-12.1, 7.28, 0, 1.12, false); fener(-11.8, 6.98, 1.62, .98, true);

  // ——— Kamara çıkmaları: ışıklı pencereler, dövme buzul-arduvaz zırh pullu çatı, kesintisiz saçak
  const zd = x => 2.76 + (x + 11.2) * .2, yon = Math.PI / 2 - Math.atan(.2); // dış yüz çizgisi
  for (const x of [-11.2, -10.07, -8.95]) pencere(.5, .84, yer(x, 4.06, zd(x) + .05, yon), true);
  const hat = (y, d, x0 = -11.9, x1 = -8.45) => [V(x0, y, zd(x0) + d), V((x0 + x1) / 2, y, zd((x0 + x1) / 2) + d), V(x1, y, zd(x1) + d)];
  iki(boya(serit(hat(5.06, .08), .2, .16), [.07, .16, .26], [.38, .74, .94]));
  ikiI(isikBoya(serit(hat(4.955, .13), .06, .045), [.18, .62, .92], [.18, .62, .92], 0, 1)); // saçak altı ince buz çizgisi
  iki(boya(serit(hat(3.92, .06), .16, .12), HAT)); iki(boya(serit(hat(3.26, .06), .2, .16), HAT));
  for (let i = 0; i < 11; i++) { const x = -11.6 + i * .3; iki(dis(x, 3.2, zd(x) + .05, .22, i % 2 ? .28 : .38, .1, yon)); }
  for (const x of [-11.76, -10.64, -9.5, -8.45]) iki(boya(kutu(0, 0, 0, .12, 1.1, .16).rotateY(yon).translate(x, 4.5, zd(x) + .03), [.07, .14, .22], [.34, .68, .88]));
  for (let s = 0; s < 3; s++) for (let i = 0; i < 11; i++) { // zırh pulları: koyu dövme arduvaz-çelik, yalnız pah kenarları soğuk gümüş-buz parlar
    const t = s / 4, x = -11.62 + (i + (s % 2) * .5) * .3, z0 = zd(x) + .05 - t * .82 - (x + 11.6) * .03 * s, y0 = 5.16 + .28 * Math.sin(t * 1.5);
    const f = new THREE.Shape(); f.moveTo(-.13, .30); f.lineTo(-.13, .04); f.quadraticCurveTo(-.1, -.06, 0, -.10); f.quadraticCurveTo(.1, -.06, .13, .04); f.lineTo(.13, .30);
    const g = new THREE.ExtrudeGeometry(f, { depth: .03, bevelEnabled: true, bevelThickness: .02, bevelSize: .015, bevelSegments: 1, curveSegments: 2 });
    g.rotateX(-Math.PI / 2 + .62 - t * .5);
    const q = (1 - t) ** 1.25 * ((i + s) % 2 ? 1 : .80);
    iki(boya(g.translate(x, y0, z0), [R(.018, .095, q), R(.045, .32, q), R(.080, .54, q)], [R(.10, .44, q), R(.28, .84, q), R(.44, 1, q)], .88));
  }

  // ——— Küpeşte hattı: önde açık buz mavisinden kıç kasarası fenerlerine pürüzsüz süzülen ana omurga şeridi
  const ustKusak = (g, x0 = 7.2, x1 = -11.6) => {
    const b = boya(g, [1, 1, 1], [1.30, 1.38, 1.44], .90), p = b.attributes.position, c = b.attributes.color;
    for (let i = 0; i < p.count; i++) {
      const t = Math.min(1, Math.max(0, (p.getX(i) - x1) / (x0 - x1))) ** .85;
      c.setXYZ(i, c.getX(i) * R(.13, .24, t), c.getY(i) * R(.26, .54, t), c.getZ(i) * R(.39, .76, t));
    }
    return b;
  };
  for (const n of [[[-11.6, 7.0, 1.69], [-10.2, 6.76, 1.91], [-8.4, 6.48, 2.22], [-6.82, 6.25, 2.45]], [[-6.75, 5.9, 2.52], [-5.4, 5.78, 2.72], [-4.8, 5.70, 2.81]],
    [[-4.62, 5.30, 2.86], [-4.2, 4.80, 2.95], [-3.6, 4.46, 3.06], [-1.8, 4.32, 3.17], [.6, 4.18, 3.26], [3.05, 4.18, 3.22]],
    [[3.05, 4.18, 3.22], [3.5, 4.78, 3.16], [4.8, 4.80, 3.03], [6, 4.80, 2.80], [7, 4.78, 2.50], [7.8, 4.60, 2.30], [8.6, 4.42, 1.98]]]) iki(ustKusak(serit(n.map(q => V(...q)), .22, .11)));

  // ——— Boyun & Borda Geçişi (V3): alçak V-ok sırt zırhı -> 5 yırtıcı köpekbalığı solungacı -> kıça kadar kesintisiz boyuna zırh kuşakları
  const BORDA = [3.8420, 1.7504, -2.4464, -2.3146, 2.4861, 0.2335, -0.6005, 0.1683, 0.2192, -0.3836, 0.8895, -0.7957, -0.0914, 0.1990, -0.1598];
  const BORDA_KIC = [3.8494, 2.8226, -7.3095, 7.7842, -8.2283, 4.6154, 0.7702, -0.231, -1.1742, -1.4763, 3.456, 1.32, -1.0522, -1.1501, 2.912, 1.7779, -1.5449, 1.5258, 0.6278, 0.037, 0.1099];
  const yuzey = (K, d, x, y) => { let z = 0, k = 0; for (let i = 0; i < d; i++) for (let j = 0; j < d - i; j++) z += K[k++] * (x / 5) ** i * (y / 4) ** j; return z; };
  const bordaZ = (x, y) => { const b = st(2.4, 3.6, x); if (b) return tablo(YUZEY.z, x, y) * b + (b < 1 ? yuzey(BORDA, 5, x, y) * (1 - b) : 0); const t = st(-1.6, -3, x); return (t < 1 ? yuzey(BORDA, 5, x, y) * (1 - t) : 0) + (t ? yuzey(BORDA_KIC, 6, x, y) * t : 0); };
  // Solungaç eğrisi: geriye yatık yırtıcı kavis
  const solungac = (x, y) => x - .68 * Math.max(0, (y - 2.2) / 1.3) - .14 * Math.max(0, 1 - Math.abs(y - 1.55)) + .34 * Math.max(0, 1.0 - y);
  const katman = (yuzeyFn, disFn, a0, a1, kenar, en, kalk, ton, incel, N = 7, uc = 0, ilk = false) => {
    const P = [[0, -.32], [.3, .28], [.74, .82], [.93, 1], [1, .78], [.985, -.58]], poz = [], renk = [], ag = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, a = R(a0, a1, u), h = kalk * (incel ? Math.max(.001, Math.sin(Math.PI * u)) ** .7 : uc ? 1 - .75 * u * u : i && i < N ? 1 : .6), x1 = kenar(a, u) + (incel ? (i % 3 === 1 ? .012 : 0) : Math.sin(a * 37.7 + x0say) * .018) + (uc ? .15 * u ** 3 : 0), w = en * (incel ? .10 + .90 * Math.sin(Math.PI * u) ** .7 : 1);
      ag.push(P.map(([v, k]) => { const x = x1 + w * (1 - v), q = yuzeyFn(a, x); return q.addScaledVector(disFn(a, x), h * k + .012 - (incel ? .05 * (2 * u - 1) ** 6 : 0) - (ilk && v === 0 ? .13 + .04 * Math.sin(a * 9) : 0) - (uc ? .30 * u ** 2.2 : 0)); }));
    }
    x0say++;
    for (let k = 0; k < 5; k++) for (let i = 0; i < N; i++) {
      const A = ag[i][k], B = ag[i][k + 1], C = ag[i + 1][k], D = ag[i + 1][k + 1], m = B.clone().sub(A).cross(C.clone().sub(A)), duz = m.dot(k === 4 ? V(-1, 0, 0) : disFn(R(a0, a1, i / N), A.x)) > 0;
      const kos = duz ? [[A, k, i], [B, k + 1, i], [C, k, i + 1], [B, k + 1, i], [D, k + 1, i + 1], [C, k, i + 1]] : [[A, k, i], [C, k, i + 1], [B, k + 1, i], [B, k + 1, i], [C, k, i + 1], [D, k + 1, i + 1]];
      for (const [q, kk, ii] of kos) {
        poz.push(q.x, q.y, q.z); const yan = !incel && (ii === 0 || ii === N) && !(uc && ii === N) ? .92 : 1, g = k === 4 ? .12 : k === 3 ? 1 : (ilk ? [1.26, 1.14, 1.06, 1.12] : incel ? [.16, .60, 1.10, 1.26] : [.42, .74, .96, 1.12])[kk] * yan, T = typeof ton === 'number' ? ton : ton(q.x);
        // V2'nin canlı buz mavisi tonu: önde parlak buzul mavisi, arkaya doğru soğuk çeliğe yumuşakça süzülür
        for (let c = 0; c < 3; c++) renk.push(k === 3 ? R([.10, .22, .32][c], [.52, .88, 1.0][c], Math.min(1, .18 + T)) : R([.022, .045, .068][c], [.26, .56, .74][c], T) * g);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3)); return g;
  };
  let x0say = 0;
  const YARICAP = [[3.06, 3.08, 3.25, 3.43, 3.45, 3.40, 3.18, 3.14, 3.22, 3.18], [3.07, 3.08, 3.22, 3.40, 3.40, 3.39, 3.20, 3.18, 3.17, 3.12], [3.06, 3.03, 3.05, 3.08, 3.12, 3.34, 3.23, 3.20, 3.20, 3.07], [3.08, 3.02, 3.00, 3.02, 3.03, 3.16, 3.26, 3.23, 3.17, 3.05], [3.11, 3.06, 3.05, 3.08, 3.11, 3.24, 3.31, 3.29, 3.23, 3.04], [3.16, 3.12, 3.12, 3.15, 3.21, 3.31, 3.32, 3.29, 3.18, 3.03], [3.23, 3.20, 3.19, 3.22, 3.28, 3.39, 3.35, 3.35, 3.22, 3.02], [3.31, 3.28, 3.29, 3.34, 3.36, 3.40, 3.34, 3.32, 3.17, 2.99], [3.38, 3.35, 3.38, 3.42, 3.40, 3.40, 3.31, 3.29, 3.11, 2.94], [3.41, 3.42, 3.47, 3.49, 3.45, 3.39, 3.28, 3.25, 3.04, 2.86], [3.46, 3.49, 3.58, 3.58, 3.55, 3.39, 3.22, 3.13, 2.89, 2.75], [3.53, 3.57, 3.66, 3.66, 3.61, 3.34, 3.12, 2.91, 2.71, 2.59], [3.59, 3.63, 3.71, 3.72, 3.63, 3.29, 3.05, 2.78, 2.57, 2.41]];
  const ense = (a, x) => {
    const i = Math.min(11.999, Math.max(0, (x - 7.2) / .3)), j = Math.min(8.999, (90 - (a > 90 ? 180 - a : a)) / 10), m = Math.min(YARICAP.length - 2, i | 0), n = j | 0, f = i - m, e = j - n;
    const q = R(R(YARICAP[m][n], YARICAP[m][n + 1], e), R(YARICAP[m + 1][n], YARICAP[m + 1][n + 1], e), f), t = a * Math.PI / 180; return V(x, 2.2 + Math.sin(t) * q, Math.cos(t) * q);
  }, enseDis = a => V(0, Math.sin(a * Math.PI / 180), Math.cos(tDeg(a)));
  function tDeg(a) { return a * Math.PI / 180; }
  // Sırt: başın tepesi tek eğriyle ön güverteye iner (korkuluk ve duvar yok). a: 90 tepe, 40/140 küpeşte kenarı
  const AK = Math.cos(tDeg(40)), sirt = (a, x) => {
    const t = st(7.1, 8.3, x), e = t ? ense(a, x < 7.2 ? 7.2 : x).setX(x) : null; if (t === 1) return e;
    const u = Math.cos(tDeg(a)) / AK, w = Math.min(1, Math.abs(u)), tepe = 4.42 + .87 * st(4.3, 8.1, x), kenar = 4.42 + .30 * st(4.6, 6.4, x), en = 3.05 - .02 * (x - 4.6) - .085 * Math.max(0, x - 4.6) ** 1.7;
    const p = V(x, kenar + (tepe - kenar) * (1 - w ** 2.1) - Math.max(0, Math.abs(u) - 1) * 2.2, u * en); return e ? p.lerp(e, t) : p;
  };
  const sirtDis = (a, x) => { const p = sirt(a, x), k = sirt(a + .5, x).sub(p), u = sirt(a, x + .02).sub(p); return k.cross(u).normalize().multiplyScalar(-1); };
  const gecis = x => .20 + .90 * st(4.4, 9.4, x);
  // Pullar öne doğru iri, güverteye doğru incelir: son sıra kalaslarla aynı düzleme oturur
  [9.8, 9.2, 8.6, 8.0, 7.42, 6.84, 6.26, 5.68, 5.1].forEach((x, b) => {
    const on = x > 7.9, kalk = R(.022, .05, st(5, 9, x)), kenar = a => { const t = Math.abs(90 - a) / 60; return x - .36 * Math.cos(Math.PI / 2 * Math.min(1, t * 1.25)) ** 2 - .16 * t * t * on; }, yan = on ? 46 : 41;
    ç.push(katman(sirt, sirtDis, 180 - yan, yan, kenar, 1.0, kalk, gecis, false, 18, 0, !b));
    if (on && b) iki(katman(sirt, sirtDis, yan - .5, 33, kenar, .95, kalk, gecis, false, 6, 1, !b));
  });
  ç.push(katman(ense, enseDis, 136, 44, a => 10.40 - .22 * Math.max(0, 1 - Math.abs(90 - a) / 26), 1.02, .05, 1.05, true, 12, 0, true));

  // 5 Yırtıcı Köpekbalığı Solungacı (çene arkası x = 6.6 -> 4.26): önde canlı açık buz mavisi, arkaya doğru kademeli süzülür
  const borda = (y, x) => V(x, y, bordaZ(x, y)), bordaDis = (y, x) => V((bordaZ(x, y) - bordaZ(x + .01, y)) / .01, (bordaZ(x, y) - bordaZ(x, y + .01)) / .01, 1).normalize();
  const altHat = x => .12 + .062 * Math.max(0, 6.5 - x) + .0052 * Math.max(0, 6.5 - x) ** 2;
  const yarik = (x, y0, y1, t) => { const q = []; for (let i = 0; i <= 6; i++) { const y = R(y0, y1, i / 6), a = solungac(x, y) - .03; q.push(V(a, y, bordaZ(a, y) + .045)); }
    const p = .25 + .75 * t; ikiI(isikBoya(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 10, R(.018, .035, t), 4), [.14 * p, .58 * p, .92 * p], [.48 * p, .92 * p, p], y0, y1)); };
  [[6.62, -.75, 3.95, .80, 1.0, .20], [6.06, -.95, 3.80, .72, .85, .15]].forEach(([x, y0, y1, en, t, kalk]) => {
    iki(katman(borda, bordaDis, y0, y1, y => solungac(x, y), en, kalk, R(.32, 1.02, t), true, Math.round((y1 - y0) * 4.2)));
    yarik(x, .35, y1 - .35, t);
  });
  iki(katman(borda, bordaDis, 3.35, 4.62, y => 6.85 - .5 * (y - 3.6), 1.6, .02, x => R(.75, 1.02, st(6.8, 8.2, x)), true, 8)); // küpeşte ucu ile yanak arasını kapatır
  // Baş bodoslaması: çene altından omurgaya tek kavis, gerçek gemi pruvası gibi suyu yarar
  const bod = new THREE.CatmullRomCurve3([[11.3, .42], [10.2, .14], [9.3, -.22], [8.5, -.80], [7.7, -1.48], [6.8, -2.0], [5.6, -2.14], [4.4, -2.02], [3.2, -1.7]].map(([x, y]) => V(x, y, 0))).getSpacedPoints(36), bodEn = i => .17 * Math.min(1, .25 + i / 8);
  const bodP = [], bodC = []; for (let i = 0; i < 36; i++) for (const d of [-1, 1]) { // iki yan yüz, altta bıçak sırtında birleşir
    const A = bod[i], B = bod[i + 1], za = d * bodEn(i), zb = d * bodEn(i + 1), u = [[A.x, A.y - .05, 0], [B.x, B.y - .05, 0], [A.x, A.y + .75, za * 2.2], [B.x, B.y + .75, zb * 2.2]];
    for (const q of d > 0 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]) { bodP.push(...u[q]); const t = R(.35, 1, st(4, 10, u[q][0])) * (q < 2 ? 1.25 : .8); bodC.push(.09 * t, .25 * t, .37 * t); }
  }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bodP, 3)); bg.computeVertexNormals(); bg.setAttribute('color', new THREE.Float32BufferAttribute(bodC, 3)); ç.push(bg);

  // ——— Kesintisiz Boyuna Buzul Zırh Kuşakları (önde parlak buz mavisi -> kıç kalesine doğru soğuk çeliğe süzülür!)
  const kusakBoya = (g, x0 = 6.5, x1 = -11.0) => {
    const b = boya(g, [1, 1, 1], [1.28, 1.34, 1.40], .88), p = b.attributes.position, c = b.attributes.color;
    for (let i = 0; i < p.count; i++) {
      const t = Math.min(1, Math.max(0, (p.getX(i) - x1) / (x0 - x1))) ** .85;
      c.setXYZ(i, c.getX(i) * R(.09, .24, t), c.getY(i) * R(.18, .52, t), c.getZ(i) * R(.28, .72, t));
    }
    return b;
  };
  const bordaSerit = (x0, x1, adim, yFn, en, boy, dz = .04) => {
    const pts = []; for (let x = x0; x >= x1 - .01; x -= adim) { const xx = Math.max(x1, x), y = yFn(xx); pts.push(V(xx, y, bordaZ(xx, y) + dz)); }
    iki(kusakBoya(serit(pts, en, boy), 6.6, -11.2));
  };
  const topYHat = x => { const u = Math.min(7, Math.max(0, (5.47 - x) / 1.65)); return 1.74 + .0048 * u + .0108 * u * u; };
  // 1) Su hattı / alt omurga zırh kuşağı
  bordaSerit(4.0, -10.6, .75, x => altHat(x) - .08, .18, .17, .035);
  // 2) Top bataryası alt geri-tepme zırh kuşağı
  bordaSerit(6.35, -11.5, .65, x => x > -6.6 ? topYHat(x) - .58 : R(topYHat(-6.6) - .58, 3.26, st(-6.6, -8.5, x)), .24, .17, .055);
  // 3) Top bataryası üst zırh kuşağı
  bordaSerit(6.30, -11.5, .65, x => x > -6.6 ? topYHat(x) + .62 : R(topYHat(-6.6) + .62, 3.92, st(-6.6, -8.5, x)), .22, .16, .055);
  // Arka Çeyrek Zırh Payandası
  for (const [yB, yS, enS, boyS] of [[2.88, 3.28, .44, .22], [3.55, 3.94, .38, .18], [4.35, 4.98, .34, .16]]) {
    const pts = [[-6.25, yB, bordaZ(-6.25, yB) + .16], [-7.35, (yB + yS) * .5, R(bordaZ(-6.25, yB) + .16, zd(-8.5) + .08, .52)], [-8.50, yS, zd(-8.5) + .06]].map(q => V(...q));
    iki(boya(serit(pts, enS, boyS), [.11, .24, .37], [.48, .84, 1], .85));
  }
  // Toplar arası buzul-çelik zırh kaburgaları (önden arkaya buz mavisi gradyanlı)
  for (let i = 0; i < 7; i++) {
    const xm = (TOPX[i] + TOPX[i + 1]) * .5, ym = (TOPY[i] + TOPY[i + 1]) * .5, zm = bordaZ(xm, ym), tb = 1 - i / 7;
    iki(boya(kutu(xm, ym + .02, zm + .03, .24, 1.02, .14, .025), [R(.09, .18, tb), R(.18, .40, tb), R(.28, .58, tb)], [.50, .86, 1], .78));
  }

  // ——— Pirate Storm Gladiator / Paladin Tarzı Ağır Zırhlı Lombar Siperleri & Kuşatma Topları (Açık Buz Mavisi Revizyonu)
  const toplar = [], cift = g => toplar.push(g, ayna(g));
  // Ana batarya kule yuvası: önden arkaya hafif koyulaşan açık buzul-çelik zırh ve parlak buz pahları
  const zirhliLombar = (x, y, zRaw, olc = 1) => {
    const en = .64 * olc, boy = .53 * olc, tb = Math.min(1, Math.max(.25, (x + 7.5) / 13.5));
    iki(boya(kutu(x, y, zRaw - .04, en * 1.66, boy * 1.66, .26, .02), [.012, .024, .040], [.05, .11, .18], .2));
    ikiI(isikBoya(new THREE.RingGeometry(.33 * olc, .44 * olc, 12).translate(x, y, zRaw + .105 * olc), [.22, .68, .98], [.58, .94, 1], y - .3, y + .3));
    for (const d of [-1, 1]) iki(boya(kutu(x + d * en, y + .01 * olc, zRaw + .08 * olc, .22 * olc, boy * 2.08, .38 * olc, .032 * olc), [R(.10, .17, tb), R(.22, .38, tb), R(.34, .56, tb)], [.60, .92, 1], .88));
    iki(boya(kutu(x, y - boy, zRaw + .11 * olc, en * 2.36, .18 * olc, .44 * olc, .032 * olc), [R(.12, .20, tb), R(.26, .44, tb), R(.40, .64, tb)], [.64, .94, 1], .90));
    const siper = kutu(0, 0, 0, en * 2.46, .21 * olc, .52 * olc, .038 * olc);
    siper.rotateX(.24).translate(x, y + boy + .035 * olc, zRaw + .16 * olc);
    iki(boya(siper, [R(.14, .23, tb), R(.30, .50, tb), R(.46, .72, tb)], [.72, .96, 1], .96));
    for (const dx of [-1, 1]) for (const dy of [-1, 1])
      iki(yuvarlak(new THREE.SphereGeometry(.048 * olc, 6, 4).translate(x + dx * en * 1.02, y + dy * boy * .94, zRaw + .26 * olc), [.58, .90, 1]));
  };
  // Üst güverte topları için açık buzul-çelik U-kalkan barbet
  const ustBarbet = (x, y, zRaw) => {
    const tb = Math.min(1, Math.max(.35, (x + 7.5) / 13.5));
    for (const d of [-1, 1]) iki(boya(kutu(x + d * .38, y + .04, zRaw + .08, .15, .52, .32, .025), [R(.11, .18, tb), R(.24, .40, tb), R(.38, .58, tb)], [.62, .92, 1], .88));
    iki(boya(kutu(x, y - .24, zRaw + .10, .92, .13, .36, .025), [R(.13, .21, tb), R(.28, .46, tb), R(.42, .66, tb)], [.66, .95, 1], .90));
  };
  // Ağır kuşatma namlusu: aynı Gladiator/Paladin geometrisi + açık buzul mavisi çelik gövde, parlak buz-gümüş bilezikler ve derin karanlık namlu içi
  const agirTop = (x, y, z, r, boy) => {
    uclar.push([x, y, z + boy]);
    const kalkan = new THREE.CylinderGeometry(r * 1.22, r * 1.32, boy * .21, 8);
    kalkan.rotateZ(Math.PI / 8).rotateX(Math.PI / 2).translate(x, y, z + boy * .06);
    cift(boya(kalkan, [.15, .34, .50], [.66, .94, 1], .92));
    const prof = [
      [0, 1.10], [.14, 1.08],
      [.155, 1.22], [.24, 1.22], [.255, 1.00],
      [.49, .95],
      [.505, 1.12], [.59, 1.12], [.605, .91],
      [.785, .87], [.80, .82], [.82, .87],
      [.835, 1.02], [.96, 1.02], [.99, .95],
      [1.0, .54], [.70, .50]
    ].map(([t, q]) => new THREE.Vector2(r * q, t * boy));
    const lg = new THREE.LatheGeometry(prof, 18); lg.rotateX(Math.PI / 2).translate(x, y, z);
    const g = yuvarlak(lg, [1, 1, 1], [1.32, 1.40, 1.48]);
    const q = g.attributes.position, c = g.attributes.color, halka = new Float32Array(q.count);
    for (let i = 0; i < q.count; i++) {
      const px = q.getX(i) - x, py = q.getY(i) - y, pz = q.getZ(i) - z;
      const t = Math.min(1.02, Math.max(0, pz / boy)), rad = Math.hypot(px, py) / r, u = t ** 1.15;
      const icMi = t > .69 && rad < .60;
      const yivMi = !icMi && t > .79 && t < .828;
      const bilezik = (!icMi && !yivMi && ((t > .15 && t < .25) || (t > .50 && t < .60) || (t > .83 && t <= 1.01 && rad > .60))) ? 1 : 0;
      halka[i] = bilezik || yivMi ? 1 : 0; // renk tonu bileziği namludan ayırsın
      const govdeRenk = [R(.14, .27, u), R(.32, .60, u), R(.48, .84, u)];
      const baz = icMi ? [.006, .012, .020] : yivMi ? [.48, .88, 1.0] : bilezik ? [.38, .72, .95] : govdeRenk;
      c.setXYZ(i, icMi || yivMi ? baz[0] : c.getX(i) * baz[0], icMi || yivMi ? baz[1] : c.getY(i) * baz[1], icMi || yivMi ? baz[2] : c.getZ(i) * baz[2]);
    }
    g.setAttribute('kHalka', new THREE.BufferAttribute(halka, 1));
    cift(g);
    cift(yuvarlak(new THREE.CircleGeometry(r * .51, 16).translate(x, y, z + boy * .71), [.005, .010, .018], [.005, .010, .018]));
    const omurga = kutu(0, 0, 0, r * .50, r * .40, boy * .68, .024);
    omurga.rotateX(-.05).translate(x, y + r * .96, z + boy * .38);
    cift(boya(omurga, [.26, .54, .76], [.72, .96, 1], .94));
    for (const d of [-1, 1]) cift(boya(kutu(x + d * r * 1.05, y - r * .05, z + boy * .34, r * .30, r * .46, boy * .38, .022), [.20, .44, .64], [.64, .93, 1], .88));
  };
  const cerceve = (x, y, z, a, b, k) => { for (const d of [-1, 1]) iki(boya(kutu(x + d * a, y, z, .09, b * 2 + .09, k, .02), CELIK)); for (const d of [-1, 1]) iki(boya(kutu(x, y + d * b, z, a * 2 + .09, .09, k, .02), CELIK)); };
  const yay = (X, Z) => {
    const m = [0, 1, 2].map(a => [...[0, 1, 2].map(b => X.reduce((t, x) => t + (x / 5) ** (a + b), 0)), X.reduce((t, x, i) => t + (x / 5) ** a * Z[i], 0)]);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b) { const k = m[b][a] / m[a][a]; for (let c = a; c < 4; c++) m[b][c] -= k * m[a][c]; }
    return X.map(x => m.reduce((t, q, a) => t + q[3] / q[a] * (x / 5) ** a, 0));
  };
  const altZ = yay(TOPX, TOPX.map((x, i) => TOPZ[i] * enCarpan(x, TOPY[i]))).map((z, i) => z - ([.30, .11][i] || 0)), sira3 = USTTOP.slice(0, 3), ustZ = sira3.map(([x, y, z]) => z * enCarpan(x, y)), ustOrt = (ustZ[0] + ustZ[1] + ustZ[2]) / 3;
  TOPX.forEach((x, i) => {
    const yRaw = TOPY[i], zT = altZ[i], zRaw = zT / enCarpan(x, yRaw), yT = yYeni(x, yRaw);
    zirhliLombar(x, yRaw, zRaw - .50, .96);
    agirTop(xKisa(x), yT, zT - .46, .42, 1.28);
  });
  USTTOP.forEach(([x, yRaw, z], i) => {
    const zT = i < 3 ? ustOrt + (1 - i) * (ustZ[0] - ustZ[2]) / 2 : z * enCarpan(x, yRaw), zRaw = zT / enCarpan(x, yRaw), yT = yYeni(x, yRaw);
    ustBarbet(x, yRaw, zRaw - .34);
    agirTop(xKisa(x), yT, zT - .30, .275, .84);
  });

  // ——— Küçük lombarlar: çelik çerçeve, içeride sönük buz ışığı
  for (const [x, y] of [[-6.4, 4.5], [-5.3, 4.42], [-7.1, 3.74], [-5.3, 3.56], [.76, 3.02]]) {
    const z = bordaZ(x, y); cerceve(x, y, z + .09, .25, .25, .34); iki(boya(kutu(x, y, z + .21, .04, .46, .06, .008), CELIK));
    ikiI(isikBoya(new THREE.PlaneGeometry(.42, .42).translate(x, y, z + .21), [.16, .46, .62], [.03, .13, .22], y - .2, y + .2));
  }
  // ——— Yan raflar: düz kalas yerine buz kenarlı çelik levha ve perçin sırası
  for (const [x0, x1, y0, y1, z0, z1] of [[-4.42, -1.58, 3.87, 3.72, 3.87, 4.03], [-8.15, -7.02, 5.1, 5.04, 3.13, 3.33], [3.1, 5.5, 3.61, 3.56, 3.97, 3.50]]) {
    const q = t => V(R(x0, x1, t), R(y0, y1, t) + .045, R(z0, z1, t) - .25); iki(boya(serit([q(0), q(.5), q(1)], .68, .15), [.07, .13, .19], [.34, .66, .84], .9));
    const n = Math.round((x1 - x0) / .34); for (let i = 0; i <= n; i++) { const v = q(.04 + .92 * i / n); iki(yuvarlak(new THREE.SphereGeometry(.045, 6, 4).translate(v.x, v.y + .08, v.z + .16), BUZ)); }
  }
  // ——— Dümen: çelik kuşaklar ve buz sırtı
  for (const y of [-1.45, -.35, .75]) ç.push(boya(kutu(-10.92, y, 0, 1.28, .2, .46, .035), CELIK));
  ç.push(boya(kutu(0, 0, 0, .14, 3.0, .34, .035).rotateZ(.05).translate(-11.44, -.42, 0), HAT));
  const govde = incelt(mergeGeometries(ç.map(duzle))), top = mergeGeometries(toplar.map(g => { g = duzle(g); if (!g.attributes.kHalka) g.setAttribute('kHalka', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; }));
  for (const [g, v] of [[govde, 0], [top, 1]]) g.setAttribute('kTemiz', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(v), 1));
  const isaret = top.attributes.kTemiz.array, hlk = top.attributes.kHalka.array; // 0 gövde · 1 namlu · 2 bilezik
  for (let i = 0; i < isaret.length; i++) isaret[i] += hlk[i];
  top.deleteAttribute('kHalka');
  return [mergeGeometries([govde, top]), incelt(mergeGeometries(ı.map(duzle)))];
}
// V3 Tek Akış: ölçüler ham gövdeye göre yazılır, sonra gövdeyle birebir aynı eğriden geçer (scripts/govde-boya.py → en/y_yeni ile aynı!)
const st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const tablo = (T, x, y) => {
  const n = YUZEY.ny, u = Math.min(T.length / n - 1.001, Math.max(0, (x - YUZEY.x0) / YUZEY.a)), v = Math.min(n - 1.001, Math.max(0, (y - YUZEY.y0) / YUZEY.a)), i = u | 0, k = v | 0, a = u - i, b = v - k;
  return (T[i * n + k] * (1 - b) + T[i * n + k + 1] * b) * (1 - a) + (T[(i + 1) * n + k] * (1 - b) + T[(i + 1) * n + k + 1] * b) * a;
};
const enCarpan = (x, y) => enTemel(x, y) * tablo(YUZEY.d, x, y);
const enTemel = (x, y) => {
  const alt = st(2.2, -.4, y), ust = st(2.8, 4.6, y);
  const tBas = st(6.6, 9.6, x), tKic = st(-7.0, -10.0, x);
  const wBas = .895 - .040 * st(9.6, 14.2, x);
  const wOrta = .875 + .028 * alt - .022 * ust;
  const wKic = (.815 + .022 * alt) * (1 - .050 * st(-8.1, -9.1, x) * st(-11.7, -10.4, x));
  const dar = .85 + .025 * st(8.5, 13.5, x);
  const bel = 1 - .115 * st(-10.2, -2.6, x) * st(8.8, 2.2, x); // ince bel
  // Oran: iri baş, yanaktan bordaya tek eğri, yan kamaralar gövdeye gömülü
  const oran = 1 + .09 * st(5.4, 9.2, x) + .08 * st(9.5, 13.5, x) - .06 * st(-7.2, -8.6, x) * st(2.2, 3.0, y) * st(5.9, 5.2, y) + .10 * st(1.8, .2, y) * st(5.6, 8.2, x) * st(11.8, 9.6, x) + .10 * ust * st(5.0, 7.2, x) * st(9.6, 8.0, x) + .075 * st(4.9, 6.9, x) * st(8.7, 7.2, x) - .02 * st(7.6, 8.6, x) * st(10.6, 9.4, x);
  return (wOrta * (1 - tBas - tKic) + wBas * tBas + wKic * tKic) * dar * bel * oran;
};
const yYeni = (x, y) => {
  const y0 = -2.2 + (y + 2.2) * .885;
  const pruva = .42 * st(2.8, 13.8, x) ** 1.35 + .12 * st(2.5, 7.5, x) * st(10.8, 7.8, x) * Math.max(0, 1.2 - y) ** 2;
  const kicYuk = .05 * st(-4.5, -12.0, x) ** 1.4 - .10 * Math.max(0, y0 - 2.6) * st(-3.8, -7.5, x); // alçak kıç kasarası
  return y0 + pruva + kicYuk + (y0 - 2.1) * .11 * st(6.8, 10.6, x);
};
// Boy oranı: orta gövde %8, ense daha çok kısalır; baş %13 uzar (scripts/govde-boya.py x_kisa ile aynı!)
const xKisa = x => x - .08 * Math.min(13.8, Math.max(0, x + 8)) - 1.3 * st(6.3, 11.3, x) + .13 * Math.max(0, x - 10.6);
const kalkis = (x, y) => yYeni(x, y) - y;
function incelt(g) {
  const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), e = .01, dx = (h, x, y) => (h(x + e, y) - h(x - e, y)) / (2 * e), dy = (h, x, y) => (h(x, y + e) - h(x, y - e)) / (2 * e);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = enCarpan(x, y), nz = n.getZ(i) / f, ny = (n.getY(i) - z * dy(enCarpan, x, y) * nz) / (1 + dy(kalkis, x, y));
    v.set(n.getX(i) - dx(kalkis, x, y) * ny - z * dx(enCarpan, x, y) * nz, ny, nz); v.x /= (xKisa(x + e) - xKisa(x - e)) / (2 * e); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, xKisa(x), y + kalkis(x, y), z * f);
  }
  return g;
}
let geo = null, mat = null;
const uclar = [];
export function kopekKicTak(gemi, olcek = 1) {
  geo ||= kur();
  mat ||= [eskit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .1, userData: { ozelYama: true } })), new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.15, 1.2, 1.25) })];
  const g = new THREE.Group(); g.name = 'kopekKic'; g.scale.setScalar(olcek);
  geo.forEach((q, i) => { const m = new THREE.Mesh(q, mat[i]); m.castShadow = !i; m.receiveShadow = !i; g.add(m); });
  gemi.govde.add(g); return g;
}
// Top ağızları (gemi uzayında, kıçtan pruvaya): atış alevi ve gülle buradan çıkar
export function kopekNamlular(olcek = 1) {
  geo ||= kur();
  const s = uclar.slice().sort((a, b) => a[0] - b[0]), k = d => s.map(([x, y, z]) => [x * olcek, y * olcek, d * z * olcek]);
  return { sag: k(1), sol: k(-1), pruva: [xKisa(13.2) * olcek, yYeni(13.2, 1.6) * olcek, 0] };
}
