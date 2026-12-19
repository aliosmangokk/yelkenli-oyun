// Shark V2 gövdesinin kıç, süs ve top parçaları (etiket shark-v2-claude; V3 için bkz. kopekKic.js).
// Ölçüler 27 m'lik gövde uzayındadır (+x pruva, y yukarı); grup gövdeyle aynı oranda ölçeklenir. İki çizim: çelik + ışık.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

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
  m.customProgramCacheKey = () => 'kopek-kic-v2';
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kTemiz; varying float vTemiz; varying vec3 vKp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKp = position; vTemiz = kTemiz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vKp; varying float vTemiz;
      float kH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float kN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mix(kH(i), kH(i + vec3(1, 0, 0)), f.x), mix(kH(i + vec3(0, 1, 0)), kH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(kH(i + vec3(0, 0, 1)), kH(i + vec3(1, 0, 1)), f.x), mix(kH(i + vec3(0, 1, 1)), kH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float kLeke = kN(vKp * 2.3) * .6 + kN(vKp * 7.) * .4, kCizik = kN(vKp * vec3(5., 26., 26.));
      float kBoyun = smoothstep(6.9, 7.2, vKp.x);
      diffuseColor.rgb *= mix(mix(mix(.42, .74, kBoyun), mix(1.18, 1.1, kBoyun), smoothstep(.22, .72, kLeke)) * mix(.74, 1.12, kCizik), .92, vTemiz * .85); // topta leke yok: kenarı eğri okunmasın`);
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
function serit(nokta, en, boy) {
  const e = new THREE.CatmullRomCurve3(nokta, false, 'catmullrom', .1), N = nokta.length * 5, profil = [[-.5, -.5], [-.5, .15], [-.28, .5], [.28, .5], [.5, .15], [.5, -.5]], poz = [];
  const hal = []; for (let i = 0; i <= N; i++) { const p = e.getPointAt(i / N), t = e.getTangentAt(i / N), y = V(-t.z, 0, t.x).normalize(); hal.push(profil.map(([a, b]) => V(p.x + y.x * a * en, p.y + b * boy, p.z + y.z * a * en))); }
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

  // ——— Kamara çıkmaları: ışıklı pencereler, zırh pullu çatı, parlak saçak
  const zd = x => 2.76 + (x + 11.2) * .2, yon = Math.PI / 2 - Math.atan(.2); // dış yüz çizgisi
  for (const x of [-11.2, -10.07, -8.95]) pencere(.5, .84, yer(x, 4.06, zd(x) + .05, yon), true);
  const hat = (y, d, x0 = -11.9, x1 = -8.45) => [V(x0, y, zd(x0) + d), V((x0 + x1) / 2, y, zd((x0 + x1) / 2) + d), V(x1, y, zd(x1) + d)];
  iki(boya(serit(hat(5.06, .08), .2, .16), [.05, .22, .42], [.40, .85, 1]));
  ikiI(isikBoya(serit(hat(4.955, .13), .07, .05), [.22, .72, 1], [.22, .72, 1], 0, 1)); // saçak altı ışık çizgisi
  iki(boya(serit(hat(3.92, .06), .16, .12), HAT)); iki(boya(serit(hat(3.26, .06), .2, .16), HAT));
  for (let i = 0; i < 11; i++) { const x = -11.6 + i * .3; iki(dis(x, 3.2, zd(x) + .05, .22, i % 2 ? .28 : .38, .1, yon)); }
  for (const x of [-11.76, -10.64, -9.5, -8.45]) iki(boya(kutu(0, 0, 0, .12, 1.1, .16).rotateY(yon).translate(x, 4.5, zd(x) + .03), [.06, .15, .27], [.36, .78, .98]));
  for (let s = 0; s < 3; s++) for (let i = 0; i < 11; i++) { // zırh pulları: saçaktan bordaya üç sıra, şaşırtmalı
    const t = s / 4, x = -11.62 + (i + (s % 2) * .5) * .3, z0 = zd(x) + .05 - t * .82 - (x + 11.6) * .03 * s, y0 = 5.16 + .30 * Math.sin(t * 1.5);
    const f = new THREE.Shape(); f.moveTo(-.13, .30); f.lineTo(-.13, .04); f.quadraticCurveTo(-.1, -.06, 0, -.10); f.quadraticCurveTo(.1, -.06, .13, .04); f.lineTo(.13, .30);
    const g = new THREE.ExtrudeGeometry(f, { depth: .03, bevelEnabled: true, bevelThickness: .02, bevelSize: .015, bevelSegments: 1, curveSegments: 2 });
    g.rotateX(-Math.PI / 2 + .62 - t * .5); // ucu dışa, sırtı bordaya
    // Köpekbalığı sırtı: saçakta elektrik buz mavisi, bordaya doğru gece laciverti; kenarlar beyaz değil mavi parlar
    const q = (1 - t) ** 1.3 * ((i + s) % 2 ? 1 : .78);
    iki(boya(g.translate(x, y0, z0), [R(.010, .085, q), R(.030, .32, q), R(.062, .54, q)], [R(.06, .40, q), R(.22, .82, q), R(.38, 1, q)], .9));
  }

  // ——— Küpeşte hattı: kıç kasarasından ana güverteye inen çelik şerit
  for (const n of [[[-11.6, 7.0, 1.69], [-10.2, 6.76, 1.91], [-8.4, 6.48, 2.22], [-6.82, 6.25, 2.45]], [[-6.75, 5.9, 2.52], [-5.4, 5.78, 2.72], [-4.8, 5.70, 2.81]],
    [[-4.62, 5.30, 2.86], [-4.2, 4.80, 2.95], [-3.6, 4.46, 3.06], [-1.8, 4.32, 3.17], [.6, 4.18, 3.26], [3.05, 4.18, 3.22]]]) iki(boya(serit(n.map(q => V(...q)), .2, .1), HAT));

  // ——— Boyun: baş, enseden bantlarla ve bordadan solungaçlarla gövdeye katman katman geçer
  const BORDA = [3.8420, 1.7504, -2.4464, -2.3146, 2.4861, 0.2335, -0.6005, 0.1683, 0.2192, -0.3836, 0.8895, -0.7957, -0.0914, 0.1990, -0.1598]; // gövdeden ölçülen bordo yüzeyi, x −3.4…7.3 (en çok 17 cm sapma)
  const BORDA_KIC = [3.8494, 2.8226, -7.3095, 7.7842, -8.2283, 4.6154, 0.7702, -0.231, -1.1742, -1.4763, 3.456, 1.32, -1.0522, -1.1501, 2.912, 1.7779, -1.5449, 1.5258, 0.6278, 0.037, 0.1099]; // aynı ölçüm, x −10.4…−0.9
  const yuzey = (K, d, x, y) => { let z = 0, k = 0; for (let i = 0; i < d; i++) for (let j = 0; j < d - i; j++) z += K[k++] * (x / 5) ** i * (y / 4) ** j; return z; };
  const bordaZ = (x, y) => { const t = st(-1.6, -3, x); return (t < 1 ? yuzey(BORDA, 5, x, y) * (1 - t) : 0) + (t ? yuzey(BORDA_KIC, 6, x, y) * t : 0); };
  // Solungaç kenarı: yukarıda kıça kıvrılır, altta pruvaya döner; bütün katmanlar aynı eğriyi paylaşır
  const solungac = (x, y) => x - .62 * Math.max(0, (y - 2.4) / 1.3) - .10 * Math.max(0, 1 - Math.abs(y - 1.5)) + .30 * Math.max(0, .95 - y);
  // Katman: solungaç dilindeki zırh levhası. Ön kenarı deriye gömülür, arka kenarı kalkar; ortak dil enseyi ve bordayı bağlar
  const katman = (yuzey, dis, a0, a1, kenar, en, kalk, ton, incel, N = 7, uc = 0, ilk = false) => {
    const P = [[0, -.35], [.3, .3], [.72, .85], [.92, 1], [1, .8], [.985, -.6]], poz = [], renk = [], ag = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, a = R(a0, a1, u), h = kalk * (incel ? Math.max(.02, Math.sin(Math.PI * (.05 + .9 * u))) ** .45 : uc ? 1 - .75 * u * u : i && i < N ? 1 : .6), x1 = kenar(a, u) + (incel ? (i % 3 === 1 ? .014 : 0) : Math.sin(a * 37.7 + x0say) * .025) + (uc ? .16 * u ** 3 : 0), w = en * (incel ? .45 + .55 * Math.sin(Math.PI * (.08 + .84 * u)) : 1);
      ag.push(P.map(([v, k]) => { const x = x1 + w * (1 - v), q = yuzey(a, x); return q.addScaledVector(dis(a, x), h * k + .015 - (ilk && v === 0 ? .16 + .05 * Math.sin(a * 9) : 0) - (uc ? .34 * u ** 2.2 : 0)); }));
    }
    x0say++;
    for (let k = 0; k < 5; k++) for (let i = 0; i < N; i++) {
      const A = ag[i][k], B = ag[i][k + 1], C = ag[i + 1][k], D = ag[i + 1][k + 1], m = B.clone().sub(A).cross(C.clone().sub(A)), duz = m.dot(k === 4 ? V(-1, 0, 0) : dis(R(a0, a1, i / N), A.x)) > 0;
      const kos = duz ? [[A, k, i], [B, k + 1, i], [C, k, i + 1], [B, k + 1, i], [D, k + 1, i + 1], [C, k, i + 1]] : [[A, k, i], [C, k, i + 1], [B, k + 1, i], [B, k + 1, i], [C, k, i + 1], [D, k + 1, i + 1]];
      for (const [q, kk, ii] of kos) {
        poz.push(q.x, q.y, q.z); const yan = !incel && (ii === 0 || ii === N) && !(uc && ii === N) ? .62 : 1, g = k === 4 ? .12 : k === 3 ? 1 : (ilk ? [1.3, 1.16, 1.06, 1.12] : incel ? [.14, .62, 1.12, 1.3] : [.4, .72, .96, 1.12])[kk] * yan, T = typeof ton === 'number' ? ton : ton(q.x);
        for (let c = 0; c < 3; c++) renk.push(k === 3 ? R([.08, .18, .26][c], [.46, .82, .97][c], Math.min(1, .16 + T)) : R([.02, .04, .058][c], [.25, .53, .70][c], T) * g);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3)); return g;
  };
  let x0say = 0;
  // Ense: gövdeden ölçülen yarıçap tablosu (x 7.2'den .3 adımla, açı 90°'den 10° adımla)
  const YARICAP = [[3.06, 3.08, 3.25, 3.43, 3.45, 3.40, 3.18, 3.14, 3.22, 3.18], [3.07, 3.08, 3.22, 3.40, 3.40, 3.39, 3.20, 3.18, 3.17, 3.12], [3.06, 3.03, 3.05, 3.08, 3.12, 3.34, 3.23, 3.20, 3.20, 3.07], [3.08, 3.02, 3.00, 3.02, 3.03, 3.16, 3.26, 3.23, 3.17, 3.05], [3.11, 3.06, 3.05, 3.08, 3.11, 3.24, 3.31, 3.29, 3.23, 3.04], [3.16, 3.12, 3.12, 3.15, 3.21, 3.31, 3.32, 3.29, 3.18, 3.03], [3.23, 3.20, 3.19, 3.22, 3.28, 3.39, 3.35, 3.35, 3.22, 3.02], [3.31, 3.28, 3.29, 3.34, 3.36, 3.40, 3.34, 3.32, 3.17, 2.99], [3.38, 3.35, 3.38, 3.42, 3.40, 3.40, 3.31, 3.29, 3.11, 2.94], [3.41, 3.42, 3.47, 3.49, 3.45, 3.39, 3.28, 3.25, 3.04, 2.86], [3.46, 3.49, 3.58, 3.58, 3.55, 3.39, 3.22, 3.13, 2.89, 2.75], [3.53, 3.57, 3.66, 3.66, 3.61, 3.34, 3.12, 2.91, 2.71, 2.59], [3.59, 3.63, 3.71, 3.72, 3.63, 3.29, 3.05, 2.78, 2.57, 2.41]];
  const ense = (a, x) => {
    const i = Math.min(11.999, Math.max(0, (x - 7.2) / .3)), j = Math.min(8.999, (90 - (a > 90 ? 180 - a : a)) / 10), m = Math.min(YARICAP.length - 2, i | 0), n = j | 0, f = i - m, e = j - n;
    const q = R(R(YARICAP[m][n], YARICAP[m][n + 1], e), R(YARICAP[m + 1][n], YARICAP[m + 1][n + 1], e), f), t = a * Math.PI / 180; return V(x, 2.2 + Math.sin(t) * q, Math.cos(t) * q);
  }, enseDis = a => V(0, Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180));
  // Beş bant: alından kasara kirişinin üstüne. Her bant ortada tek, yanlarda ikişer levha; ekler şaşırtmalı
  const gecis = x => .34 + .84 * Math.min(1, Math.max(0, (x - 7.2) / 3.2)); // renk banttan banda değil, boyun boyunca kesintisiz açılır
  [[9.75, 1.15, .12, 33], [9.15, .92, .15, 27], [8.55, .90, .16, 31], [7.95, .88, .17, 26], [7.3, .92, .17, 50]].forEach(([x, en, kalk, alt], b) => {
    const kenar = a => { const t = Math.abs(90 - a) / 60; return x - .16 * Math.max(0, 1 - t * 2.2) - .22 * t * t * (b < 4); }, orta = b % 2 ? 72 : 64, yan = b % 2 ? 50 : 46, ilk = !b;
    ç.push(katman(ense, enseDis, 180 - orta, orta, kenar, en, kalk, gecis, false, 10, 0, ilk));
    iki(katman(ense, enseDis, orta - .5, yan + .5, kenar, en, kalk, gecis, false, 4, 0, ilk)); if (alt < yan - 4) iki(katman(ense, enseDis, yan - .5, alt, kenar, en, kalk, gecis, false, 7, 1, ilk));
  });
  // Alın: geçiş düz bir kesikle değil, sivrilen iki levhayla başlar
  ç.push(katman(ense, enseDis, 137, 43, a => 10.38 - .18 * Math.max(0, 1 - Math.abs(90 - a) / 26), 1.05, .13, 1.1, true, 12, 0, true));
  ç.push(katman(ense, enseDis, 116, 64, a => 10.98 - .16 * Math.max(0, 1 - Math.abs(90 - a) / 18), .95, .11, 1.12, true, 8, 0, true));
  // Bordada solungaçlar: baştan gemi ortasına kesintisiz katman; lombarda ikiye ayrılıp topu sarar, kıça doğru kısalır, incelir, kararır
  const borda = (y, x) => V(x, y, bordaZ(x, y)), bordaDis = (y, x) => V((bordaZ(x, y) - bordaZ(x + .01, y)) / .01, (bordaZ(x, y) - bordaZ(x, y + .01)) / .01, 1).normalize();
  const pay = x => Math.min(1, Math.max(0, (x + 8) / 14.2)); // 1 boyunda, gemi ortasında .57, kıç kamarasında 0
  const altHat = x => .12 + .062 * Math.max(0, 6.5 - x) + .0052 * Math.max(0, 6.5 - x) ** 2; // solungaç altı ve su hattı kuşağı
  const tek = (x, y0, y1, en) => { const t = pay(x); if (y1 - y0 > .25) iki(katman(borda, bordaDis, y0, y1, y => solungac(x, y), en, R(.12, .33, t) * Math.min(1, .62 + (y1 - y0) * .2), R(.14, 1.1, t ** .5), true, Math.max(5, Math.round((y1 - y0) * 4.2)))); };
  const sira = (x, en, top, k = 0) => { // k: lombarın kıça doğru yükselmesi
    const t = pay(x), alt = altHat(x) - .04, ust = R(2.92, 3.06, t) + k * .55; if (top) { tek(x, 2.46 + k, ust, en); return tek(x, alt, 1.06 + k, en); }
    tek(x, alt, ust, en); yarik(x, alt + .12, ust - .14, t);
  };
  // Solungaç yarığı: levhanın ardından sızan ince buz ışığı, kıça doğru söner
  const yarik = (x, y0, y1, t) => { const q = []; for (let i = 0; i <= 6; i++) { const y = R(y0, y1, i / 6), a = solungac(x, y) - .035; q.push(V(a, y, bordaZ(a, y) + .05)); }
    const p = .14 + .86 * t ** .9; ikiI(isikBoya(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 10, R(.016, .034, t), 4), [.10 * p, .50 * p, .86 * p], [.42 * p, .88 * p, p], y0, y1)); };
  tek(6.46, .05, 3.85, .95); tek(5.96, .12, 3.06, .74); yarik(6.46, .2, 3.6, 1); yarik(5.96, .25, 2.9, 1);
  for (let i = 0; i < 7; i++) { const on = TOPX[i], ark = TOPX[i + 1], a = TOPY[i] - 1.75, b = TOPY[i + 1] - 1.75; sira(on + .03, .5, true, a); sira(on - .37, .46, true, a); sira(ark + .84, .44, false, b); sira(ark + .43, .46, false, b); }
  sira(-6.05, .5, true, .55); sira(-6.5, .46, true, .55); tek(-6.95, altHat(-6.95), 3.0, .44);
  // Su hattı kuşağı: çeneden kıça tek çizgi; solungaçların alt uçlarını toplar
  const kusak = []; for (let x = 6.9; x > -10.1; x -= .85) { const y = altHat(x) - .1; kusak.push(V(x, y, bordaZ(x, y) + .03)); }
  iki(boya(serit(kusak, .16, .15), [.10, .24, .36], [.46, .84, 1]));
  // Omuz sırası: küpeştenin altında aynı dil, üst toplara yer bırakır
  for (let x = 6.5; x > -1.2; x -= .43) { const m = x - .67 + .2; if (m < 5.75 && !USTTOP.some(q => Math.abs(q[0] - m) < .5)) tek(x, 3.47, m > 3.35 ? 4.3 : 4.02, .5); }
  // Küpeşte hattı ön kasarada sürer, ense bandına girer
  iki(boya(serit([[3.5, 4.98, 3.12], [4.8, 5.03, 2.92], [6, 5.1, 2.66], [7.25, 5.3, 2.36]].map(q => V(...q)), .2, .1), HAT));

  // ——— Bordo topları: koyu kama, açılan buz mavisi namlu, kalın bilezikli geniş ağız
  // Katı parçadır: gövdenin eğrisinden geçmez, ekseni gemiye tam dik kalır
  const toplar = [], cift = g => toplar.push(g, ayna(g));
  const namlu = (x, y, z, r, boy) => {
    uclar.push([x, y, z]);
    const p = [[0, 1.22], [.07, 1.36], [.13, 1.36], [.15, 1.16], [.44, 1.08], [.455, 1.26], [.52, 1.26], [.535, 1.05], [.80, .98], [.865, 1.3], [.88, 1.56], [.975, 1.56], [1, 1.46], [1, .94], [.9, .86]].map(([t, q]) => new THREE.Vector2(r * q, t * boy));
    const g = yuvarlak(new THREE.LatheGeometry(p, 20).rotateX(Math.PI / 2).translate(x, y, z - boy), [1, 1, 1], [1.5, 1.35, 1.2]), q = g.attributes.position, c = g.attributes.color;
    for (let i = 0; i < q.count; i++) { const t = Math.min(1, Math.max(0, (q.getZ(i) - z + boy) / boy)), u = t ** 1.6; c.setXYZ(i, c.getX(i) * R(.07, .34, u), c.getY(i) * R(.21, .72, u), c.getZ(i) * R(.36, 1, u)); }
    cift(g); cift(yuvarlak(new THREE.CircleGeometry(r * .92, 24).translate(x, y, z - .05 * boy), [.006, .014, .025], [.006, .014, .025]));
  };
  const cerceve = (x, y, z, a, b, k) => { for (const d of [-1, 1]) iki(boya(kutu(x + d * a, y, z, .09, b * 2 + .09, k, .02), CELIK)); for (const d of [-1, 1]) iki(boya(kutu(x, y + d * b, z, a * 2 + .09, .09, k, .02), CELIK)); };
  const yay = (X, Z) => { // ağızların ucu bordaya paralel tek yay üzerinde: en küçük kareyle ikinci derece
    const m = [0, 1, 2].map(a => [...[0, 1, 2].map(b => X.reduce((t, x) => t + (x / 5) ** (a + b), 0)), X.reduce((t, x, i) => t + (x / 5) ** a * Z[i], 0)]);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b) { const k = m[b][a] / m[a][a]; for (let c = a; c < 4; c++) m[b][c] -= k * m[a][c]; }
    return X.map(x => m.reduce((t, q, a) => t + q[3] / q[a] * (x / 5) ** a, 0));
  };
  const altZ = yay(TOPX, TOPX.map((x, i) => TOPZ[i] * enCarpan(x, TOPY[i]))), sira3 = USTTOP.slice(0, 3), ustZ = sira3.map(([x, y, z]) => z * enCarpan(x, y)), ustOrt = (ustZ[0] + ustZ[1] + ustZ[2]) / 3;
  TOPX.forEach((x, i) => { const y = TOPY[i], z = altZ[i]; namlu(x, y, z + .72, .285, 1.85); for (const d of [-1, 1]) cift(boya(kutu(x + d * .4, y + .03, z - .62, .1, .78, .4, .02), CELIK)); cift(boya(kutu(x, y - .37, z - .60, .9, .1, .42, .02), HAT)); });
  USTTOP.forEach(([x, y, z], i) => namlu(x, y, (i < 3 ? ustOrt + (1 - i) * (ustZ[0] - ustZ[2]) / 2 : z * enCarpan(x, y)) + .32, .18, .70)); // dibi küpeştenin içinde kalır

  // ——— Küçük lombarlar: çelik çerçeve, içeride sönük buz ışığı
  for (const [x, y] of [[-6.4, 4.5], [-5.3, 4.42], [-7.1, 3.74], [-5.3, 3.56], [.76, 3.02]]) {
    const z = bordaZ(x, y); cerceve(x, y, z + .09, .25, .25, .34); iki(boya(kutu(x, y, z + .21, .04, .46, .06, .008), CELIK));
    ikiI(isikBoya(new THREE.PlaneGeometry(.42, .42).translate(x, y, z + .21), [.16, .46, .62], [.03, .13, .22], y - .2, y + .2));
  }
  // ——— Yan raflar: düz kalas yerine buz kenarlı çelik levha ve perçin sırası
  for (const [x0, x1, y0, y1, z0, z1] of [[-4.42, -1.58, 3.87, 3.72, 3.87, 4.03], [-8.15, -7.02, 5.1, 5.04, 3.13, 3.33], [3.1, 5.5, 3.61, 3.56, 3.97, 3.76]]) {
    const q = t => V(R(x0, x1, t), R(y0, y1, t) + .045, R(z0, z1, t) - .25); iki(boya(serit([q(0), q(.5), q(1)], .68, .15), [.07, .13, .19], [.34, .66, .84], .9));
    const n = Math.round((x1 - x0) / .34); for (let i = 0; i <= n; i++) { const v = q(.04 + .92 * i / n); iki(yuvarlak(new THREE.SphereGeometry(.045, 6, 4).translate(v.x, v.y + .08, v.z + .16), BUZ)); }
  }
  // ——— Dümen: çelik kuşaklar ve buz sırtı
  for (const y of [-1.45, -.35, .75]) ç.push(boya(kutu(-10.92, y, 0, 1.28, .2, .46, .035), CELIK));
  ç.push(boya(kutu(0, 0, 0, .14, 3.0, .34, .035).rotateZ(.05).translate(-11.44, -.42, 0), HAT));
  const govde = incelt(mergeGeometries(ç.map(duzle))), top = mergeGeometries(toplar.map(duzle));
  for (const [g, v] of [[govde, 0], [top, 1]]) g.setAttribute('kTemiz', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(v), 1));
  return [mergeGeometries([govde, top]), incelt(mergeGeometries(ı.map(duzle)))];
}
// Tek akış: ölçüler ham gövdeye göre yazılır, sonra gövdeyle aynı eğriden geçer (scripts/govde-boya.py → en/kalk ile aynı olmalı)
const st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const enCarpan = (x, y) => { const alt = st(1.8, -.2, y), ust = st(2.6, 4, y); return 1 - (.235 + .045 * alt) * st(-10, -3.2, x) * st(8.6 + .6 * alt + .8 * ust, 4.2 + 2.4 * alt, x); };
const kalkis = (x, y) => .10 * st(2.5, 7.4, x) * st(10.4, 7.8, x) * Math.max(0, 1.2 - y) ** 2;
function incelt(g) {
  const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), e = .01, dx = (h, x, y) => (h(x + e, y) - h(x - e, y)) / (2 * e), dy = (h, x, y) => (h(x, y + e) - h(x, y - e)) / (2 * e);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = enCarpan(x, y), nz = n.getZ(i) / f, ny = (n.getY(i) - z * dy(enCarpan, x, y) * nz) / (1 + dy(kalkis, x, y));
    v.set(n.getX(i) - dx(kalkis, x, y) * ny - z * dx(enCarpan, x, y) * nz, ny, nz).normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, x, y + kalkis(x, y), z * f);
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
  return { sag: k(1), sol: k(-1), pruva: [13.2 * olcek, 1.6 * olcek, 0] };
}
