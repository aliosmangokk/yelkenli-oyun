// ÇELİK RÜZGÂR arması: üç direk, kare yelkenler, üç flok ve kıç randası. İpler inceIp ile uzakta tırtıksızdır.
import * as THREE from 'three';
import { inceIpEkle } from './inceIp.js';
import { birlestir, yelkenleriBirlestir } from './birlestir.js';
import { M, yelkenMatBoya, yelkenKumasKaydi, ozelYelkenGorseliKaydet } from './gemi.js';
import { RUZGAR_YELKENLER } from './celikRuzgarYelken.js';
import { metalYansimaEkle, kalyonFenerGuncelle } from './kraliyetKalyonuGovde.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), YUKARI = V(0, 1, 0), R = (a, b, t) => a + (b - a) * t;

// Piramit düzen: ana direk en yüksek. t = serenin direk boyuna oranı; alt etek güvertenin çok üstünde, toplar açık
const DIREK = [
  { x: 4.85, boy: 24.6, kalin: .86, katlar: [
    { t: .560, boy: .325, ust: 10.44, alt: 12.06, derin: 2.7, r: .17, iskota: true, nisan: true }, { t: .795, boy: .245, ust: 7.92, alt: 10.08, derin: 2.16, r: .14 }, { t: .968, boy: .180, ust: 5.22, alt: 7.56, derin: 1.62, r: .11 }] },
  { x: -1.05, boy: 28.8, kalin: .98, katlar: [
    { t: .556, boy: .335, ust: 11.88, alt: 13.68, derin: 3.15, r: .19, iskota: true, nisan: true }, { t: .795, boy: .250, ust: 9.18, alt: 11.52, derin: 2.52, r: .15 }, { t: .970, boy: .185, ust: 6.12, alt: 8.73, derin: 1.89, r: .12 }] },
  { x: -6.2, boy: 21.4, kalin: .78, katlar: [
    { t: .800, boy: .250, ust: 6.3, alt: 8.1, derin: 1.8, r: .12 }, { t: .968, boy: .170, ust: 4.23, alt: 6.03, derin: 1.35, r: .10 }] }
];
const CIV = { x: 8.9, y: 6.05, aci: .34, boy: 5.0 }; // kısa: ucu yılanın boynuna oturur, baş önünde kalır

const doku = new Map();
export function ruzgarYelkenDokusu(bitis, tasarim) {
  const tr = RUZGAR_YELKENLER[tasarim], ad = bitis.ek + (tr ? '_' + tasarim : '');
  if (doku.has(ad)) return doku.get(ad);
  const yap = nisan => {
    const W = 1024, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), z = g.createLinearGradient(0, 0, 0, W);
    [[0, '#dfe3e7'], [.14, '#f2f1ed'], [.52, '#f9f8f5'], [.86, '#eceef1'], [1, '#dbe0e7']].forEach(q => z.addColorStop(...q)); g.fillStyle = z; g.fillRect(0, 0, W, W);
    let t = 313; const rn = () => (t = t * 16807 % 2147483647) / 2147483647;
    for (let y = 0; y < W; y += 5) { g.fillStyle = rn() < .5 ? 'rgba(120,134,152,.03)' : 'rgba(255,255,255,.035)'; g.fillRect(0, y, W, 1); }
    for (let i = 1; i < 8; i++) { const x = W / 8 * i; g.fillStyle = 'rgba(110,124,142,.12)'; g.fillRect(x, 0, 2, W); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x + 2, 0, 1.5, W); }
    for (const y of [W * .34, W * .67]) { g.fillStyle = 'rgba(110,124,142,.10)'; g.fillRect(30, y, W - 60, 1.5); }
    g.fillStyle = bitis.yelkenKenar; g.fillRect(0, 0, 13, W); g.fillRect(W - 13, 0, 13, W); g.fillRect(0, W - 15, W, 15); g.fillRect(0, 0, W, 8); // ince, sakin kenar bandı
    if (nisan) { // rüzgâr gülü: geminin tek nişanı
      g.translate(W / 2, W * .50); g.scale(1, 1.18); g.globalAlpha = .84; g.fillStyle = g.strokeStyle = bitis.arma;
      g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 196, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 172, 0, 7); g.stroke();
      for (let i = 0; i < 32; i++) { g.save(); g.rotate(i * Math.PI / 16); g.fillRect(-2, -192, 4, i % 4 ? 12 : 20); g.restore(); }
      for (const [bas, r, w] of [[Math.PI / 4, 158, 30], [0, 268, 42]]) for (let i = 0; i < 4; i++) { g.save(); g.rotate(bas + i * Math.PI / 2); g.fillStyle = '#f3f2ee'; g.beginPath(); g.moveTo(0, -r - 8); g.lineTo(w + 7, -w); g.lineTo(0, 0); g.lineTo(-w - 7, -w); g.fill(); g.fillStyle = bitis.arma; g.beginPath(); g.moveTo(0, -r); g.lineTo(w, -w); g.lineTo(0, 0); g.fill(); g.globalAlpha = .50; g.beginPath(); g.moveTo(0, -r); g.lineTo(-w, -w); g.lineTo(0, 0); g.fill(); g.globalAlpha = .84; g.restore(); }
      g.fillStyle = '#f3f2ee'; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.fillStyle = bitis.arma; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill();
    }
    return c;
  };
  const tex = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = 16; t.colorSpace = THREE.NoColorSpace; return t; }, n = tr ? tr.ciz(true) : yap(true), s = { map: tex(tr ? tr.ciz(false) : yap(false)), mapArma: tex(n), ham: tr?.ham || HAM, hamFlok: tr?.hamFlok || HAM_FLOK, yuz: tr?.yuz, yuzFlok: tr?.yuzFlok };
  s.mapFlok = tr ? tex(tr.flok()) : s.map;
  try { n.complete = true; n.naturalWidth = n.width; ozelYelkenGorseliKaydet('celik_ruzgar' + ad, n, ''); } catch {}
  doku.set(ad, s); return s;
}

// Rüzgârla şişmiş kare yelken: ortadan simetrik, alt eteği kemerli
function yelkenAg(ust, alt, boy, derin, etek = k => (1 - k * k) * .14) {
  const NU = 32, NV = 15, pos = [], uv = [], renk = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const v = j / NV, u = i / NU * 2 - 1, k = Math.abs(u), en = (ust + (alt - ust) * Math.pow(v, .86)) * (1 - .065 * Math.sin(Math.PI * v));
    const karin = v < .55 ? Math.sin(v / .55 * Math.PI / 2) : 1 - .55 * Math.pow((v - .55) / .45, 1.65), enine = Math.pow(Math.max(0, 1 - Math.pow(k, 2.4)), .80);
    const buzgu = Math.cos(u * Math.PI * 7) * .035 * Math.pow(1 - v, 3) * (1 - k * .5);
    pos.push(derin * karin * (.26 + .74 * enine) * (v < .02 ? .18 : 1) + buzgu * derin / 2.6, -v * boy + Math.pow(v, 2.8) * etek(k) * boy - (1 - v) * (1 - Math.abs(Math.cos(u * Math.PI * 3.5))) * .06, u * en / 2);
    uv.push(1 - i / NU, 1 - v); const g = (.76 + .24 * Math.min(1, v * 4.5)) * (1 - .11 * Math.pow(k, 5)) * (1 - .07 * Math.pow(v, 6)); renk.push(g, g, g);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, c = a + NU + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  return yap(pos, uv, renk, idx);
}
const yap = (pos, uv, renk, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
// Dört köşeli (veya üç köşeli) boyuna yelken: orta hatta durur, rüzgâr z yönünde hafif şişirir
function boyunaAg(p00, p10, p01, p11, sis, kavis = .06) {
  const N = 12, pos = [], uv = [], renk = [], idx = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N, v = j / N, p = p00.clone().lerp(p10, u).lerp(p01.clone().lerp(p11, u), v), s = Math.sin(Math.PI * Math.pow(u, .8)) * Math.sin(Math.PI * Math.min(1, v * .86 + .07));
    p.y += Math.sin(Math.PI * u) * v * v * kavis * p00.distanceTo(p01); p.z += sis * s; pos.push(p.x, p.y, p.z); uv.push(.03 + u * .94, .97 - v * .94); const g = .86 + .14 * Math.min(1, u * 4) * Math.min(1, v * 4 + .3); renk.push(g, g, g); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, c = a + N + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  return yap(pos, uv, renk, idx);
}

const HAM = [.96, .95, .93];
const HAM_FLOK = [.74, .745, .75]; // güneşe tam dönük boyuna yelken beyaza patlamasın
// Kare yelkenin iki yüzü ayrı: dış (öne bakan) yüz gölgede kalınca kendi rengiyle ışır, iç yüz koyulaşır.
// uYuz = (dış yüzün gölge ışığı, iç yüzün renk çarpanı); güneş alan dış yüze ışık eklenmez, renk beyaza kaçmaz
export function yuzIsigiEkle(ym) {
  const u = ym.userData.uYuz = { value: new THREE.Vector2(0, 1) }; ym.userData.ozelYama = true; // hasar kopyasında da çalışır
  ym.onBeforeCompile = s => { s.uniforms.uYuz = u; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 uYuz;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (gl_FrontFacing) diffuseColor.rgb *= uYuz.y;\n#if NUM_DIR_LIGHTS > 0\nelse totalEmissiveRadiance += diffuseColor.rgb * uYuz.x * (1.0 - max(dot(normal, directionalLights[0].direction), 0.0));\n#endif'); };
  ym.customProgramCacheKey = () => 'ruzgar_yuz'; return ym;
}
function kumasGiy(ym, m, ham = HAM, yuz = [0, 1]) { ym.userData.uYuz.value.set(...yuz); ym.map = ym.emissiveMap = m; ym.normalMap = null; ym.color.setRGB(...ham); ym.emissive.setHex(0xfff7ea); ym.emissiveIntensity = .12; ym.roughness = .80; ym.metalness = 0; yelkenKumasKaydi(ym, .12); ym.needsUpdate = true; }

export function celikRuzgarArma(olcu, bitis, birles = false, tasarim = '') {
  const grup = new THREE.Group(), yd = ruzgarYelkenDokusu(bitis, tasarim), etek = RUZGAR_YELKENLER[tasarim]?.etek;
  const kumas = (m, ham, yuz) => { const ym = M.yelken.clone(); ym.vertexColors = true; ym.side = THREE.DoubleSide; ym.alphaTest = 0; kumasGiy(yuzIsigiEkle(ym), m, ham, yuz); return ym; };
  const mat = { yelken: kumas(yd.map, yd.ham, yd.yuz), yelkenArmali: kumas(yd.mapArma, yd.ham, yd.yuz), flok: kumas(yd.mapFlok, yd.hamFlok, yd.yuzFlok),
    direk: new THREE.MeshStandardMaterial({ color: bitis.direk, roughness: .58, metalness: .10 }), koyu: new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: .5, metalness: .35 }),
    sus: metalYansimaEkle(new THREE.MeshStandardMaterial({ color: bitis.sus, roughness: .28, metalness: .88 }), { guc: 1.1, fresnel: .5, gunesParlak: 1.4, denizYansima: .3 }),
    halat: new THREE.MeshStandardMaterial({ color: 0x1d1c1d, roughness: .94 }), flama: new THREE.MeshStandardMaterial({ color: bitis.flama, roughness: .7, side: THREE.DoubleSide }) };
  inceIpEkle(mat.halat);
  const mk = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; grup.add(o); return o; };
  const cubuk = (a, b, r0, r1, m, k = 10, acik = false) => { const y = b.clone().sub(a), l = y.length(), g = new THREE.CylinderGeometry(r1, r0, l, k, 1, acik); if (m === mat.halat) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, r0); } const o = mk(g, m); o.position.copy(a).addScaledVector(y, .5); o.quaternion.setFromUnitVectors(YUKARI, y.normalize()); return o; };
  const ip = (a, b, r = .036) => cubuk(a, b, r, r, mat.halat, r < .03 ? 3 : 4, true);
  const yelkenler = [], yelken = (g, ad = 'yelken') => { const o = mk(g, mat[ad]); o.receiveShadow = ad !== 'flok'; Object.assign(o.userData, { rol: 'yelken', kumas: ad }); yelkenler.push(o); return o; };
  // Boyuna yelken (flok, randa) güneşe yan durur: ayrı kumaş türü, kendi gölgesi üstüne çizgi çizgi düşmez. Kökü baş ucudur
  const boyuna = g => { const p = g.attributes.position, x = p.getX(0), y = p.getY(0); g.translate(-x, -y, 0); yelken(g, 'flok').position.set(x, y, 0); };
  const seren = (x, y, en, r) => { for (const s of [-1, 1]) { cubuk(V(x, y, 0), V(x, y - .05, s * en / 2), r, r * .45, mat.direk); cubuk(V(x, y - .045, s * en * .455), V(x, y - .05, s * en * .475), r * .82, r * .82, mat.sus, 8); } cubuk(V(x, y, -.42), V(x, y, .42), r * 1.3, r * 1.3, mat.koyu); };

  const tepe = DIREK.map(d => {
    const y0 = olcu.guverte(d.x), kr = d.kalin, p = (t, dx = 0) => V(d.x + dx, y0 + d.boy * t, 0);
    cubuk(p(-.02), p(.57), .43 * kr, .31 * kr, mat.direk, 14); cubuk(p(.50, .15), p(.82, .15), .25 * kr, .16 * kr, mat.direk, 12); cubuk(p(.77, .15), p(1, .15), .13 * kr, .07 * kr, mat.direk, 8);
    cubuk(p(0), p(0).add(V(0, .34, 0)), .66 * kr, .52 * kr, mat.sus, 16); // direk yakası
    for (const t of [.10, .20, .30, .40]) cubuk(p(t), p(t).add(V(0, .16, 0)), (.46 - t * .18) * kr, (.46 - t * .18) * kr, mat.koyu, 14);
    for (const [t, dx, r] of [[.55, .05, 1.0], [.80, .15, .62]]) { const y = y0 + d.boy * t; // açık, hafif çanaklık
      cubuk(V(d.x + dx, y - .30, 0), V(d.x + dx, y, 0), r * .45 * kr, r * kr, mat.direk, 16); const h = mk(new THREE.TorusGeometry(r * kr, .055, 5, 20), mat.sus); h.rotation.x = Math.PI / 2; h.position.set(d.x + dx, y + .02, 0); }
    const alem = mk(new THREE.SphereGeometry(.17 * kr, 10, 7), mat.sus); alem.position.copy(p(1, .15));
    // Çarmıh: yalnız gövdenin düz bordasına oturur
    { const xb = d.x - 1.75, ad = .56, N = 5, yU = y0 + d.boy * .54, bz = x => olcu.borda(x); for (const s of [-1, 1]) { const a = [], u = []; for (let i = 0; i < N; i++) { const x = xb + i * ad, b = bz(x); a.push(V(x, b.y + .22, s * (b.z + .02))); u.push(V(d.x - .22 + i * .10, yU, s * .72 * kr)); ip(a[i], u[i], .042); const m = mk(new THREE.CylinderGeometry(.11, .11, .09, 8), mat.koyu); m.rotation.x = Math.PI / 2; m.position.set(x, b.y + .16, s * (b.z + .02)); cubuk(V(x, b.y - .30, s * (b.z + .05)), V(x, b.y + .10, s * (b.z + .02)), .028, .028, mat.koyu, 4, true); }
      const B = Math.round((yU - a[0].y) / .70); for (let k = 1; k < B; k++) ip(a[0].clone().lerp(u[0], k / B), a[N - 1].clone().lerp(u[N - 1], k / B), .022); }
      for (const s of [-1, 1]) for (const q of [-.30, 0, .30]) { ip(V(d.x + .05 + q, y0 + d.boy * .55, s * .95 * kr), p(.80, .15 + q * .1), .028); ip(V(d.x + .15 + q * .6, y0 + d.boy * .80, s * .60 * kr), p(.98, .15), .022); } }
    for (const k of d.katlar) { const y = y0 + d.boy * k.t, boy = k.boy * d.boy; seren(d.x + .48, y, k.ust + 1.1, k.r); yelken(yelkenAg(k.ust, k.alt, boy, k.derin, etek), k.nisan ? 'yelkenArmali' : 'yelken').position.set(d.x + .54, y - .08, 0);
      for (const s of [-1, 1]) { ip(V(d.x + .48, y - .05, s * k.ust * .5), p(Math.min(.99, k.t + .17), .15), .022); if (k.iskota) { const b = olcu.borda(d.x - 2.4); ip(V(d.x + .54 + k.derin * .13, y - .08 - boy * (1 - (etek ? etek(1) : 0)), s * k.alt * .48), V(d.x - 2.4, b.y, s * (b.z - .05)), .030); } } }
    return { x: d.x + .15, y: y0 + d.boy, y0, d, p };
  });

  // Civadra
  const yon = V(Math.cos(CIV.aci), Math.sin(CIV.aci), 0), dk = V(-yon.y, yon.x, 0), c = (t, h = 0) => V(CIV.x, CIV.y, 0).addScaledVector(yon, CIV.boy * t).addScaledVector(dk, h);
  cubuk(c(-.13), c(.62), .34, .23, mat.direk, 12); cubuk(c(.52, .26), c(1, .26), .17, .07, mat.direk, 10); for (const t of [.14, .30, .46]) cubuk(c(t), c(t + .02), .36 - t * .16, .36 - t * .16, mat.sus, 12); cubuk(c(.56, .13), c(.59, .13), .36, .36, mat.koyu, 12); const cu = mk(new THREE.SphereGeometry(.12, 8, 6), mat.sus); cu.position.copy(c(1, .26));
  for (const s of [-1, 1]) { const b = olcu.borda(8.8); ip(c(.55), V(8.8, b.y - 1.1, s * (b.z + .02)), .030); }
  // Flokların gergisi ve üç flok
  const [on, ana, arka] = tepe; for (const [t0, tb, h, s, w] of [[.30, .56, .18, .78, .36], [.66, .79, .20, .80, .26], [.985, .97, .22, .84, .205]]) {
    const a = c(t0, .22), b = on.p(tb, .15), d = b.clone().sub(a); ip(a, b, .034); const tack = a.clone().addScaledVector(d, .035), bas = a.clone().addScaledVector(d, s), l = d.length(), clew = tack.clone().add(V(-l * w, l * h * .55, 0));
    boyuna(boyunaAg(bas, bas.clone().add(V(-.12, -.10, 0)), tack, clew, 0.55, .03)); for (const z of [-1, 1]) { const q = olcu.borda(6.7); ip(clew, V(6.7, q.y, z * (q.z - .05)), .022); } }
  // Kıç randası: çatal seren (pik), bumba ve yelkeni
  { const d = arka.d, y0 = arka.y0, x = d.x - .34, b0 = V(x, y0 + 3.9, 0), b1 = V(x - 5.5, y0 + 5.2, 0), g0 = V(x, y0 + d.boy * .455, 0), g1 = V(x - 4.2, y0 + d.boy * .61, 0); cubuk(b0, b1, .15, .09, mat.direk); cubuk(g0, g1, .14, .08, mat.direk); for (const q of [b1, g1]) { const m = mk(new THREE.SphereGeometry(.12, 8, 6), mat.sus); m.position.copy(q); }
    boyuna(boyunaAg(g0.clone().add(V(-.12, -.12, 0)), g1.clone().add(V(.25, -.16, 0)), b0.clone().add(V(-.12, .18, 0)), b1.clone().add(V(.35, .18, 0)), .55, .02));
    ip(g1, arka.p(.80, .15), .026); ip(b1, arka.p(.80, .15), .024); for (const s of [-1, 1]) { const q = olcu.borda(-9.4); ip(b1, V(-9.4, q.y + .4, s * (q.z - .2)), .024); ip(V(arka.x, arka.y - .3, 0), V(-9.4, q.y, s * (q.z - .05)), .030); } }
  // Direkler arası gergi
  for (const [a, b] of [[on, ana], [ana, arka]]) { ip(a.p(.99, .15), b.p(.99, .15), .032); }
  ip(V(ana.x, ana.y0 + ana.d.boy * .56, 0), V(on.x - .3, on.y0 + .5, 0), .038); ip(V(arka.x, arka.y0 + arka.d.boy * .56, 0), V(ana.x - .3, ana.y0 + .5, 0), .034); ip(on.p(.985, .15), c(.985, .28), .034);

  birlestir(grup, o => o.userData.kumas);
  if (birles) { const b = yelkenleriBirlestir(grup); yelkenler.length = 0; yelkenler.push(...b); }
  const fg = new THREE.PlaneGeometry(1, 1, FN, 2); fg.userData.flama = true; ruzgarFlamaDalga(fg, 0); fg.computeBoundingSphere(); fg.boundingSphere.radius += 1;
  const f = new THREE.Mesh(fg, mat.flama); f.castShadow = true; f.position.set(ana.x - .1, ana.y - .55, 0); f.rotation.y = Math.PI; Object.assign(f.userData, { rol: 'bayrak', bayrak: true, kumas: 'flama' }); grup.add(f);
  return { grup, mat, yelkenler, flama: f };
}

const FN = 24, FB = 6.0;
export function ruzgarFlamaDalga(g, T) {
  kalyonFenerGuncelle(T); const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const k = i % (FN + 1), j = i / (FN + 1) | 0, t = k / FN, a = t * 8.5 - T * 6.2; p.setXYZ(i, t * FB - (j === 1 && k === FN ? 1.2 : 0), (1 - j) * .42 * (1.15 - .8 * t) - t * .6 + Math.sin(t * 7 - T * 5) * .14 * t, -Math.sin(a) * .5 * t); const e = (Math.cos(a) * 8.5 * t + Math.sin(a)) * .5 / FB, u = 1 / Math.hypot(e, 1); n.setXYZ(i, e * u, 0, u); }
  p.needsUpdate = n.needsUpdate = true;
}

// Elit yelkenler de giyilebilir; eşya yoksa geminin kendi yelkeni
export function ruzgarYelkenGiydir(mat, esya, bitis = mat.bitis) {
  if (!esya || esya === 'orijinal' || !esya.gorselId || String(esya.gorselId).startsWith('celik_ruzgar')) { const d = ruzgarYelkenDokusu(bitis, mat.tasarim); kumasGiy(mat.yelken, d.map, d.ham, d.yuz); kumasGiy(mat.flok, d.mapFlok, d.hamFlok, d.yuzFlok); kumasGiy(mat.yelkenArmali, d.mapArma, d.ham, d.yuz); return; }
  for (const ym of [mat.yelken, mat.yelkenArmali, mat.flok]) ym.userData.uYuz.value.set(0, 1);
  for (const ym of [mat.yelken, mat.yelkenArmali]) { yelkenMatBoya(ym, mat.flok, esya); yelkenKumasKaydi(ym, ym.emissiveIntensity * .45); ym.roughness = .80; ym.metalness = 0; ym.needsUpdate = true; }
}
