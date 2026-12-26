// Donmuş Kuzey — doğal kar yağışı. İki çizim: kar taneleri (tek Points) ve havadaki ince kar tülü (tek ekran düzlemi).
// Bütün hareket ekran kartında; işlemci karede yalnız birkaç sayı günceller. Oynanışa ve çarpışmaya dokunmaz.
// Kamera dik izdüşümlü olduğu için derinlik üç şeyle verilir: tane boyu, düşüş hızı ve gemi gidince kayma payı.
import * as THREE from 'three';
import { gurultuDokusuAl } from './grafikProfil.js';

const EN_COK = 4200;

// yogun: ekran boyu karesi başına tane · boy: tane çarpanı · iri: yakın (iri, flu) tanelerin payı
// dusus: ekran boyu / sn · ruzgar: yana sürüklenme (ekran boyu / sn) · hamle: rüzgârın soluk alma payı
// savrul: süzülme genişliği · iz: hızla uzama · tul: havadaki kar tülü · serit: tülün rüzgârla şeritlenmesi · sut: havanın sütlenmesi
export const KAR_TURLERI = {
  sakin: { yogun: 620, boy: 1.0, iri: .55, dusus: .062, ruzgar: .012, hamle: .5, savrul: .017, iz: 0, tul: .10, serit: 0, sut: .012, tulHiz: 5 },
  ruzgar: { yogun: 1150, boy: .84, iri: .45, dusus: .125, ruzgar: .17, hamle: .75, savrul: .021, iz: .55, tul: .30, serit: 1, sut: .02, tulHiz: 46 },
  lapa: { yogun: 1500, boy: 1.5, iri: .9, dusus: .094, ruzgar: .020, hamle: .5, savrul: .024, iz: 0, tul: .30, serit: .12, sut: .10, tulHiz: 7 },
  tipi: { yogun: 1750, boy: .95, iri: .8, dusus: .20, ruzgar: .46, hamle: .45, savrul: .026, iz: 1.2, tul: .52, serit: 1, sut: .10, tulHiz: 95 }
};
const ALANLAR = Object.keys(KAR_TURLERI.sakin);

// 4×2 tane resmi: ilk altısı birbirinden farklı kar yumağı, yedincisi odak dışı tane, sekizincisi ince toz.
function taneDokusu() {
  const B = 128, cv = document.createElement('canvas'); cv.width = B * 4; cv.height = B * 2;
  const g = cv.getContext('2d');
  let tohum = 7; const r = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
  const leke = (x, y, yc, a, sert = .25) => {
    const d = g.createRadialGradient(x, y, 0, x, y, yc);
    d.addColorStop(0, `rgba(255,255,255,${a})`); d.addColorStop(sert, `rgba(255,255,255,${a * .82})`); d.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = d; g.beginPath(); g.arc(x, y, yc, 0, 7); g.fill();
  };
  for (let k = 0; k < 6; k++) {
    const mx = (k % 4 + .5) * B, my = (Math.floor(k / 4) + .5) * B, bas = 1.25 + r() * .5, don = r() * 3;
    leke(mx, my, 40, .62);
    for (let i = 0; i < 26; i++) {
      const a = r() * 6.283, u = Math.pow(r(), .7) * 33, x = Math.cos(a) * u, y = Math.sin(a) * u / bas;
      leke(mx + x * Math.cos(don) - y * Math.sin(don), my + x * Math.sin(don) + y * Math.cos(don), 9 + r() * 14, .22 + r() * .26);
    }
  }
  // Odak dışı tane: düz daire değil, birkaç yumuşak lekenin üst üste binmesi (kenarı belirsiz, biçimi eğri)
  for (const [x, y, yc, al] of [[0, 0, 50, .40], [-13, 7, 34, .26], [12, -9, 32, .24], [8, 14, 27, .20], [-9, -15, 25, .18]]) leke(2.5 * B + x, 1.5 * B + y, yc, al, .12);
  leke(3.5 * B, 1.5 * B, 44, .95, .35);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.premultiplyAlpha = false;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

export function kuzeyKarKur(S) {
  const grup = new THREE.Group(); grup.visible = false; S.add(grup);
  const ortak = { uEn: { value: 1.78 }, uGor: { value: 1 } };

  // ---- 1) Kar taneleri ----
  const a = new Float32Array(EN_COK * 4), b = new Float32Array(EN_COK * 4);
  for (let i = 0; i < EN_COK; i++) {
    const derin = Math.pow(Math.random(), 2.1); // çoğu uzakta ve küçük, azı yakında ve iri
    a.set([Math.random(), Math.random(), derin, Math.random()], i * 4);
    b.set([Math.random(), Math.random() * 6.283, (Math.random() - .5) * 2, Math.floor(Math.random() * 6)], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(EN_COK * 3), 3));
  geo.setAttribute('aA', new THREE.BufferAttribute(a, 4));
  geo.setAttribute('aB', new THREE.BufferAttribute(b, 4));
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...ortak, uDoku: { value: taneDokusu() }, uT: { value: 0 }, uPx: { value: 1 }, uYol: { value: new THREE.Vector2() },
      uPan: { value: new THREE.Vector2() }, uBoy: { value: 1 }, uIri: { value: 1 }, uSavrul: { value: 0 }, uIz: { value: 0 }, uHiz: { value: new THREE.Vector2(0, -1) }
    },
    vertexShader: `attribute vec4 aA, aB;
uniform float uEn, uT, uPx, uBoy, uIri, uSavrul, uIz; uniform vec2 uYol, uPan, uHiz;
varying float vA, vAci, vUzat, vHucre, vGolge;
void main(){
  float d = aA.z;
  float hiz = mix(.62, 1.75, d) * (.82 + .36 * aB.x);
  vec2 alan = vec2(uEn, 1.) + .16;
  vec2 p = aA.xy * alan + uYol * hiz - uPan * mix(1., 1.5, d);
  p = mod(p, alan) - .08;
  // Ortak hava akımı: yan yana taneler birlikte dalgalanır; üstüne her tanenin kendi süzülüşü biner
  float akim = sin(p.y * 5.2 + p.x * 2.6 + uT * .55) + .6 * sin(p.y * 9.4 - p.x * 4.1 - uT * .83);
  float kendi = sin(uT * (.9 + 1.3 * aA.w) + aB.y);
  p.x += uSavrul * (akim * .75 + kendi * .55) * mix(.7, 1.5, d);
  p.y += uSavrul * .32 * sin(uT * (1.1 + aA.w) + aB.y * 2.);
  float yakin = smoothstep(.86, .98, d);            // merceğe yakın, odak dışı taneler
  float px = mix(.0026, .0150, pow(d, 1.25)) * (.62 + .76 * aA.w);
  px = mix(px, .022 + .022 * aA.w, yakin) * uBoy * uPx;
  vUzat = 1. + uIz * mix(.8, 1.7, d);
  vHucre = yakin > .5 ? 6. : (d < .10 ? 7. : aB.w);
  vA = mix(mix(.62, .97, smoothstep(0., .45, d)), .42, yakin) * mix(1., uIri, yakin);
  vA *= .86 + .14 * sin(uT * (1.6 + 2. * aB.x) + aB.y);   // dönen yumağın hafif parlayıp sönmesi
  float enAz = 2.2; if (px < enAz) { vA *= px / enAz; px = enAz; }
  vAci = uIz > .02 ? atan(uHiz.y, uHiz.x) : aB.y + uT * aB.z * .8;
  vGolge = aB.x;
  gl_PointSize = px * vUzat;
  gl_Position = vec4(p.x / uEn * 2. - 1., p.y * 2. - 1., 0., 1.);
}`,
    fragmentShader: `uniform sampler2D uDoku; uniform float uGor;
varying float vA, vAci, vUzat, vHucre, vGolge;
void main(){
  vec2 q = vec2(gl_PointCoord.x - .5, .5 - gl_PointCoord.y);
  float c = cos(vAci), s = sin(vAci);
  q = vec2(c * q.x + s * q.y, (-s * q.x + c * q.y) * vUzat);
  if (abs(q.x) > .5 || abs(q.y) > .5) discard;
  vec2 h = vec2(mod(vHucre, 4.), floor(vHucre / 4. + .01));
  float t = texture2D(uDoku, (h + q * .94 + .5) / vec2(4., 2.)).a;
  // Karın gölgede kalan altı hafif mavi: beyaz çatıların önünde de görünür
  vec3 renk = mix(vec3(.80, .88, .95), vec3(1.), smoothstep(-.35, .15, q.y + vGolge * .3));
  gl_FragColor = vec4(renk, t * vA * uGor);
}`,
    transparent: true, depthTest: false, depthWrite: false
  });
  const taneler = new THREE.Points(geo, mat); taneler.frustumCulled = false; taneler.renderOrder = 41;
  // Tane boyu, sahnenin gerçekten çizildiği tamponun yüksekliğine göre (çözünürlük ayarı değişse de aynı görünür)
  taneler.onBeforeRender = (r) => { mat.uniforms.uPx.value = r.getRenderTarget()?.height || r.domElement.height; };

  // ---- 2) Havadaki ince kar tülü: denizle birlikte kayar, rüzgârda şerit şerit akar ----
  const tulMat = new THREE.ShaderMaterial({
    uniforms: {
      ...ortak, uNoise: { value: gurultuDokusuAl() }, uMerkez: { value: new THREE.Vector2() }, uBoyM: { value: 270 },
      uKay: { value: 0 }, uYon: { value: new THREE.Vector2(1, 0) }, uTul: { value: 0 }, uSerit: { value: 0 }, uSut: { value: 0 }
    },
    vertexShader: `varying vec2 vU; void main(){ vU = position.xy; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `uniform sampler2D uNoise; uniform float uEn, uGor, uBoyM, uKay, uTul, uSerit, uSut; uniform vec2 uMerkez, uYon;
varying vec2 vU;
void main(){
  vec2 w = uMerkez + vU * vec2(uEn, 1.) * uBoyM * .5;
  vec2 q = vec2(dot(w, uYon), dot(w, vec2(-uYon.y, uYon.x)));
  float buk = texture2D(uNoise, q * .00021 + vec2(-uKay * .00012, .37)).r - .5;
  q.y += buk * 46.;
  vec2 olcek = mix(vec2(.00034, .00040), vec2(.00016, .00088), uSerit);
  float n1 = texture2D(uNoise, vec2(q.x - uKay, q.y) * olcek).g / .875;
  float n2 = texture2D(uNoise, vec2(q.x - uKay * 1.55, q.y + 311.) * olcek * 2.3 + .43).g / .875;
  float n = n1 * .62 + n2 * .38;
  float perde = smoothstep(.40, .80, n) * (.55 + .45 * smoothstep(.35, .7, n2));
  float al = (perde * uTul + uSut * (1. + .35 * dot(vU, vU))) * uGor;
  gl_FragColor = vec4(.86, .925, .965, min(al, .62));
}`,
    transparent: true, depthTest: false, depthWrite: false
  });
  const tul = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), tulMat); tul.frustumCulled = false; tul.renderOrder = 40;
  grup.add(tul, taneler);

  const simdi = { ...KAR_TURLERI.sakin }, hedef = { ...simdi };
  const sag = new THREE.Vector3(), yukari = new THREE.Vector3();
  let tur = 'sakin', ilk = true, eskiX = 0, eskiY = 0, saat = 0;
  const u = mat.uniforms, v = tulMat.uniforms;

  // Yaşayan hava: sakin → rüzgârlı → lapa lapa → sakin, yumuşak geçişli
  const SIRA = ['sakin', 'ruzgar', 'sakin', 'lapa'], SURE = 38;
  function hedefSec(tipi) {
    if (tipi) { Object.assign(hedef, KAR_TURLERI.tipi); return; }
    if (tur !== 'canli') { Object.assign(hedef, KAR_TURLERI[tur] || KAR_TURLERI.sakin); return; }
    const k = saat / SURE, i = Math.floor(k), f = THREE.MathUtils.smoothstep(k - i, .55, 1);
    const p = KAR_TURLERI[SIRA[i % 4]], s = KAR_TURLERI[SIRA[(i + 1) % 4]];
    for (const ad of ALANLAR) hedef[ad] = p[ad] + (s[ad] - p[ad]) * f;
  }

  return {
    get tur() { return tur; },
    turSec(ad) { if (ad !== tur) { tur = ad; saat = 0; } },
    guncelle(dt, t, C, gorunur, tipi) {
      grup.visible = gorunur > .02;
      if (!grup.visible) { ilk = true; return; }
      saat += dt; hedefSec(tipi);
      const yum = ilk ? 1 : 1 - Math.exp(-dt * 1.1);
      for (const ad of ALANLAR) simdi[ad] += (hedef[ad] - simdi[ad]) * yum;

      const boyM = (C.top - C.bottom) / C.zoom, en = (C.right - C.left) / (C.top - C.bottom);
      sag.setFromMatrixColumn(C.matrixWorld, 0); yukari.setFromMatrixColumn(C.matrixWorld, 1);
      const ex = C.position.dot(sag), ey = C.position.dot(yukari);
      if (!ilk && Math.abs(ex - eskiX) + Math.abs(ey - eskiY) < 60) { u.uPan.value.x += (ex - eskiX) / boyM; u.uPan.value.y += (ey - eskiY) / boyM; }
      eskiX = ex; eskiY = ey; ilk = false;

      // Rüzgâr soluk alır: birkaç yavaş dalganın toplamı, asla geri esmez
      const soluk = 1 + simdi.hamle * (.62 * Math.sin(t * .31) + .38 * Math.sin(t * .77 + 1.3));
      const hx = simdi.ruzgar * Math.max(.12, soluk), hy = -simdi.dusus * (1 + .12 * (soluk - 1));
      u.uYol.value.x += hx * dt; u.uYol.value.y += hy * dt;
      u.uHiz.value.set(hx, hy); u.uIz.value = simdi.iz * Math.max(.35, soluk);
      u.uT.value = t; u.uBoy.value = simdi.boy * Math.pow(270 / boyM, .3); u.uIri.value = simdi.iri; u.uSavrul.value = simdi.savrul;
      ortak.uEn.value = en; ortak.uGor.value = gorunur;
      geo.setDrawRange(0, Math.min(EN_COK, Math.round(simdi.yogun * en)));

      const egim = Math.atan2(hy * .55, hx + .02);
      v.uYon.value.set(Math.cos(egim), Math.sin(egim)); v.uMerkez.value.set(ex, ey); v.uBoyM.value = boyM;
      v.uKay.value += simdi.tulHiz * Math.max(.3, soluk) * dt;
      v.uTul.value = simdi.tul * (.8 + .2 * soluk); v.uSerit.value = simdi.serit; v.uSut.value = simdi.sut;
    }
  };
}
