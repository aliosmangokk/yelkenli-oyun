// Gladyatör gemisi TASLAĞI: Paladin gövdesi üstünde renk, kalkan, mahmuz ve yelken denemesi. Oyuna bağlı değildir.
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { kraliyetKalyonuGovde, KALYON_BITISLER, metalYansimaEkle } from './render/kraliyetKalyonuGovde.js';
import { kraliyetKalyonuArma } from './render/kraliyetKalyonuArma.js';
import { KALYON_ARMA } from './render/kraliyetKalyonu.js';
import { PARCA } from './render/paladinKalip.js';

// Paladin'e özgü kurukafa ve baş kalkanı taslakta görünmez
for (const p of ['kurukafa', 'kalkan']) PARCA[p] = { ...PARCA[p], olcek: 1e-4 };
const el = id => document.getElementById(id), kap = el('sahne'), qs = new URLSearchParams(location.search);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const TIP = {
  A: { ad: 'A · Kalkan Duvarı', tint: '#c08a5c', yelken: ['#7d1a1c', '#5e1014', '#c9a273'], alan: '#6a1418', bronz: '#b07a4a' },
  B: { ad: 'B · Lejyon Kalkanı', tint: '#a9907a', yelken: ['#d6cbb6', '#8a1c1e', '#7d1a1c'], alan: '#7a1a1c', bronz: '#c0905c' },
  C: { ad: 'C · Demir Mahmuz', tint: '#8f959c', yelken: ['#25262b', '#16171a', '#a02a24'], alan: '#262b31', bronz: '#8a6242' },
  // İkinci tur: hepsi siyah yelkenli, siluet farklı
  D: { ad: 'D · Kılıç Pruva', tint: '#9aa3ad', yelken: ['#292a30', '#8a1f1f', '#c3ccd6'], alan: '#23262b', bronz: '#8d98a5', yeni: true, en: .94, boy: 1.10, kic: .62, burun: .055, kubbesiz: true, etek: (u, v) => .34 * v ** 3 * (1 - u * u) },
  E: { ad: 'E · Kara Miğfer', tint: '#a08d78', yelken: ['#26272c', '#5b1a1c', '#c79a68'], alan: '#1f2125', bronz: '#a5764a', yeni: true, en: 1.10, boy: .97, kic: 1, burun: .02, ikiDirek: true, etek: (u, v) => .22 * v ** 3 * (1 - u * u) },
  F: { ad: 'F · Diken Zırh', tint: '#858c95', yelken: ['#232429', '#3a3c43', '#b02a22'], alan: '#262b31', bronz: '#6f7a86', yeni: true, en: 1.04, boy: 1.04, kic: .74, burun: .03, kubbesiz: true, isik: '#ff3a1c', etek: (u, v) => .30 * v ** 4 * Math.abs(Math.sin(u * Math.PI * 1.5)) },
  // Üçüncü tur: ahşap-çelik gövde, altın dişli pruva ve çene, kavisli yelkenler
  G: { ad: 'G · Dişli Pruva (beyaz)', tint: '#c3c8ce', yelken: ['#d9d8d3', '#a5343a', '#a5343a'], alan: '#6f7884', bronz: '#c8963c', yeni: true, disli: true, en: 1.05, boy: 1, kic: .84, burun: .035, kubbesiz: true, etek: () => 0 },
  H: { ad: 'H · Dişli Pruva (siyah)', tint: '#c3c8ce', yelken: ['#26272c', '#9c2426', '#9c2426'], alan: '#6f7884', bronz: '#c8963c', yeni: true, disli: true, en: 1.05, boy: 1, kic: .84, burun: .035, kubbesiz: true, etek: () => 0 }
};
const AHSAP = { ahsapGovde: '#8a5432', suAlti: '#2c1c14', celikBand: '#98a3af', altinBand: '#e0ac48', kizil: '#8a1c20', kiris: '#3b2417', ahsap: '#5a3824', guverte: '#6a4b33', koyuCelik: '#5c6672', koyuCelikP: '#c3ccd6', gumusP: '#ffe2a0', altinP: '#ffe2a0', gercekAltinP: '#ffe2a0', direk: '#3a2417' };
for (const k in TIP) KALYON_BITISLER['glad' + k] = {
  ...KALYON_BITISLER.kraliyet,
  ahsapGovde: '#2f3136', suAlti: '#17181b', celikBand: '#4c4f55', altinBand: TIP[k].bronz, kizil: '#4a1719', kiris: '#232428', ahsap: '#35322f', guverte: '#4a4640',
  gumus: TIP[k].bronz, gumusP: '#f0cda0', altin: TIP[k].bronz, altinP: '#f0cda0', gercekAltin: TIP[k].bronz, gercekAltinP: '#f0cda0', bronz: '#5a4636',
  bilezik: TIP[k].bronz, bilezikP: '#f0cda0', koyuCelik: '#2d3036', koyuCelikP: '#9aa0a8', kalkanSari: TIP[k].alan, kalkanBeyaz: TIP[k].bronz, direk: '#241d1a', ...(TIP[k].disli ? AHSAP : {})
};
const metal = (renk, r = .3) => metalYansimaEkle(new THREE.MeshStandardMaterial({ color: renk, roughness: r, metalness: .86, side: THREE.DoubleSide }), { guc: 1.3, fresnel: .5, gunesParlak: 1.6, denizYansima: .3 });

// Yelken: tek renk kumaş, ince dikiş, ince kenar şeridi ve ortada tek arma
function yelkenDoku([zemin, kenar, arma], tip, armali) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), T0 = 'DEFGH'.includes(tip);
  x.fillStyle = zemin; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1024; i += 2) { x.fillStyle = `rgba(${i % 4 ? 255 : 0},${i % 4 ? 240 : 0},${i % 4 ? 220 : 0},${T0 ? .009 : .022})`; x.fillRect(0, i, 1024, 1); }
  if (tip === 'E') { x.fillStyle = '#7a1c1e'; x.fillRect(402, 0, 220, 1024); }
  if (tip === 'B') { x.fillStyle = kenar; for (const s of [0, 4]) x.fillRect(s * 204.8, 0, 204.8, 1024); }
  x.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 1; i < 8; i++) x.fillRect(i * 128, 0, 2, 1024);
  x.strokeStyle = kenar; x.lineWidth = 30; x.strokeRect(15, 15, 994, 994);
  if (armali) {
    x.translate(512, 455); x.scale(1.22, 1.22); x.globalAlpha = .9; x.fillStyle = x.strokeStyle = arma;
    // çapraz iki kısa kılıç
    for (const s of [-1, 1]) { x.save(); x.rotate(s * .72); x.beginPath(); x.moveTo(0, -345); x.lineTo(30, -285); x.lineTo(24, 150); x.lineTo(-24, 150); x.lineTo(-30, -285); x.closePath(); x.fill(); x.fillRect(-72, 150, 144, 26); x.fillRect(-15, 176, 30, 92); x.beginPath(); x.arc(0, 290, 30, 0, 7); x.fill(); x.restore(); }
    // ortada yuvarlak kalkan
    x.globalAlpha = 1; x.beginPath(); x.arc(0, 0, 178, 0, 7); x.fillStyle = zemin; x.fill(); x.globalAlpha = .92;
    x.lineWidth = 30; x.beginPath(); x.arc(0, 0, 158, 0, 7); x.stroke(); x.lineWidth = 8; x.beginPath(); x.arc(0, 0, 122, 0, 7); x.stroke();
    x.fillStyle = arma; for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); x.beginPath(); x.moveTo(0, -112); x.lineTo(20, -44); x.lineTo(-20, -44); x.fill(); x.restore(); }
    x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 16; t.colorSpace = THREE.NoColorSpace; return t;
}
// Yuvarlak savaş kalkanı (z dışa bakar): bombeli yüz, kalın çember, göbek, perçin, sekiz kol
function yuvarlakKalkan(R, bronz, alan) {
  const g = new THREE.Group(), ekle = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const don = pts => new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r * R, z * R)), 40).rotateX(Math.PI / 2);
  ekle(don([[.24, .20], [.45, .18], [.66, .13], [.82, .07]]), alan);
  ekle(don([[.8, .08], [.83, .17], [.88, .2], [.95, .18], [1, .1], [1, 0], [.8, -.02]]), bronz);
  ekle(don([[0, .56], [.06, .54], [.13, .47], [.19, .38], [.24, .34], [.29, .33], [.31, .28]]), bronz);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const k = new THREE.Shape(); k.moveTo(.29 * R, -.075 * R); k.lineTo(.76 * R, 0); k.lineTo(.29 * R, .075 * R); k.closePath();
    const o = ekle(new THREE.ExtrudeGeometry(k, { depth: .05 * R, bevelEnabled: true, bevelSize: .015 * R, bevelThickness: .02 * R, bevelSegments: 1 }), bronz);
    const kol = new THREE.Group(); g.add(kol); kol.add(o); o.rotation.y = .22; o.position.set(0, 0, .25 * R); kol.rotation.z = a;
  }
  for (let i = 0; i < 16; i++) { const a = (i + .5) * Math.PI / 8; const o = ekle(new THREE.SphereGeometry(.035 * R, 8, 6), bronz); o.position.set(Math.cos(a) * .915 * R, Math.sin(a) * .915 * R, .2 * R); }
  return g;
}
// Uzun lejyon kalkanı: silindir bombeli dikdörtgen, bronz çerçeve ve göbek
function uzunKalkan(R, bronz, alan) {
  const g = new THREE.Group(), w = .78 * R, h = 1.22 * R;
  const yuz = (a, b, d) => { const p = new THREE.PlaneGeometry(a * 2, b * 2, 12, 1), q = p.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, d + .3 * R * (1 - (q.getX(i) / w) ** 2)); p.computeVertexNormals(); return p; };
  const ekle = (geo, m, x = 0, y = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, 0); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  ekle(yuz(w, h, 0), bronz); ekle(yuz(w * .86, h * .9, .04 * R), alan);
  ekle(yuz(w * .07, h * .84, .07 * R), bronz); const yat = ekle(yuz(w * .8, h * .045, .07 * R), bronz); yat.position.z = .005;
  const b = ekle(new THREE.SphereGeometry(.24 * R, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), bronz); b.position.z = .34 * R;
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const m = ekle(new THREE.ConeGeometry(.1 * R, .42 * R, 4).rotateZ(-s * Math.PI / 2), bronz, s * w * .42, t * h * .45); m.position.z = .3 * R; }
  return g;
}
// Üç dişli mahmuz: su hattından öne süzülen bıçak
function mahmuz(boy, m) {
  const g = new THREE.Group();
  for (const [y, b, k] of [[.72, .82, .3], [0, 1, .4], [-.62, .8, .3]]) {
    const s = new THREE.Shape(); s.moveTo(-2.6, -.8); s.lineTo(boy * b * .55, -.34); s.lineTo(boy * b, 0); s.lineTo(boy * b * .55, .34); s.lineTo(-2.6, .8); s.closePath();
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: k * .5, bevelEnabled: true, bevelSize: .12, bevelThickness: k * .5, bevelSegments: 2 }).rotateX(Math.PI / 2), m); o.position.y = y + k * .25; o.castShadow = true; g.add(o);
  }
  // tepedeki dik omurga: mahmuz üstten bakınca tahta değil bıçak görünür
  const w = new THREE.Shape(); w.moveTo(-3, -.6); w.lineTo(boy * .8, -.1); w.lineTo(boy * .55, .5); w.lineTo(-1, 1.5); w.lineTo(-3, 1.9); w.closePath();
  const o = new THREE.Mesh(new THREE.ExtrudeGeometry(w, { depth: .16, bevelEnabled: true, bevelSize: .06, bevelThickness: .12, bevelSegments: 2 }), m); o.position.set(0, .5, -.08); o.castShadow = true; g.add(o);
  return g;
}

// Gövde hattını değiştirir: boy, en, kıç yüksekliği ve pruva kalkışı; ölçüler de aynı kurala uyar
function hatDegistir(g, T) {
  const yN = (x, y) => { const s = THREE.MathUtils.smoothstep(-x, 2.5, 8), b = Math.max(0, x - 6); return y > 5 ? 5 + (y - 5) * (1 - s * (1 - T.kic)) + b * b * T.burun : y + b * b * T.burun * Math.max(0, y / 5); };
  for (const m of g.grup.children) {
    const p = m.geometry.attributes.position; let sil = 0;
    for (let i = 0; i < p.count; i += 3) {
      const X = [0, 1, 2].map(q => [p.getX(i + q), p.getY(i + q), p.getZ(i + q)]);
      const kubbe = T.kubbesiz && !m.geometry.index && X.every(([x, y, z]) => x > -12.4 && x < -7.9 && Math.abs(z) < 2.35 && y > 7.55); if (kubbe) sil++;
      X.forEach(([x, y, z], q) => kubbe ? p.setXYZ(i + q, -9, 4, 0) : p.setXYZ(i + q, x * T.boy, yN(x, y), z * T.en));
    }
    p.needsUpdate = true; m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox();
  }
  const o = g.olcu, G = o.guverte, B = o.borda;
  g.olcu = { ...o, guverte: x => yN(x / T.boy, G(x / T.boy)), borda: x => { const b = B(x / T.boy); return { z: b.z * T.en, y: yN(x / T.boy, b.y) }; } };
}
// Dev kısa kılıç: pruvadan ileri uzanan dört yüzlü namlu, siper, kabza bileziği
function devKilic(boy, celik, bronz) {
  const g = new THREE.Group(), ekle = (geo, m) => { const o = new THREE.Mesh(geo.index ? geo.toNonIndexed() : geo, m); o.geometry.computeVertexNormals(); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const kes = [[-2.6, .62], [.4, .95], [boy * .45, .78], [boy * .74, .98], [boy, .02]], P = [];
  const halka = ([x, w]) => [[x, 0, w], [x, .72 * w + .05, 0], [x, 0, -w], [x, -.72 * w - .05, 0]];
  for (let i = 0; i < kes.length - 1; i++) { const a = halka(kes[i]), b = halka(kes[i + 1]); for (let q = 0; q < 4; q++) { const r = (q + 1) % 4; P.push(...a[q], ...b[r], ...b[q], ...a[q], ...a[r], ...b[r]); } }
  const n = new THREE.BufferGeometry(); n.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ekle(n, celik);
  const oluk = ekle(new THREE.BoxGeometry(boy * .62, .10, .16), bronz); oluk.position.set(boy * .34, .62, 0);
  const s = new THREE.Shape(); s.moveTo(-.5, -2.5); s.quadraticCurveTo(.9, -1.2, .45, 0); s.quadraticCurveTo(.9, 1.2, -.5, 2.5); s.quadraticCurveTo(-.15, 1.2, -.5, 0); s.quadraticCurveTo(-.15, -1.2, -.5, -2.5);
  const sp = ekle(new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .1, bevelThickness: .12, bevelSegments: 2, curveSegments: 14 }).rotateX(Math.PI / 2), bronz); sp.position.set(.1, .28, 0);
  for (const z of [-2.45, 2.45]) { const t = ekle(new THREE.SphereGeometry(.34, 14, 10), bronz); t.position.set(-.4, .02, z); }
  return g;
}
// Eğimli zırh levhası: pahlı plaka, köşe perçinleri, ortada diken
function dikenLevha(w, h, plaka, diken) {
  const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2 + .18); s.lineTo(-w / 2 + .18, -h / 2); s.lineTo(w / 2 - .18, -h / 2); s.lineTo(w / 2, -h / 2 + .18); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath();
  const ekle = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); };
  ekle(new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 1 }), plaka, 0, 0, 0);
  for (const a of [-1, 1]) for (const b of [-1, 1]) ekle(new THREE.SphereGeometry(.075, 8, 6), diken, a * (w / 2 - .22), b * (h / 2 - .24), .2);
  ekle(new THREE.CylinderGeometry(.3, .36, .14, 8).rotateX(Math.PI / 2), diken, 0, .05, .24); ekle(new THREE.ConeGeometry(.23, 1.45, 8).rotateX(Math.PI / 2), diken, 0, .05, 1.0);
  return g;
}
// Üçgen flok: A tepe, B burun, C alt arka köşe; hafif rüzgâr karnı
function flok(A, B, C, mat, karin = .9, tam = 0) {
  const N = 14, P = [], U = [], K = [], I = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const v = j / N, u = i / N, a = A.clone().lerp(B, v), b = A.clone().lerp(C, v), p = a.lerp(b, u); p.z += karin * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * .85 + .1)); P.push(p.x, p.y + .5 * v * v * Math.sin(Math.PI * u), p.z); U.push(tam ? u : .2 + u * .6, 1 - v); const g = .84 + .16 * u; K.push(g, g, g); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; I.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals();
  const o = new THREE.Mesh(g, mat); o.castShadow = true; o.receiveShadow = !tam; return o;
}

// Kıç köşkünü saran büyük savaş miğferi: çelik kubbe, siper, burunluk ve yanaklıklar; ışıklı pencereler göz gibi kalır
function migfer(kok, tepe, bronz, celik) {
  const y = tepe.y - 1.72, ekle = (geo, m, x = 0, dy = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(tepe.x + x, y + dy, z); o.castShadow = o.receiveShadow = true; kok.add(o); return o; };
  const kabuk = metal('#6d7681', .46);
  ekle(new THREE.SphereGeometry(2.1, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), kabuk);
  for (const a of [-.95, -.48, .48, .95]) ekle(new THREE.TorusGeometry(2.12, .075, 6, 40, Math.PI).rotateY(a), bronz);
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; ekle(new THREE.SphereGeometry(.075, 8, 6), bronz, Math.cos(a) * 2.13, .34, Math.sin(a) * 2.13); }
  ekle(new THREE.TorusGeometry(2.16, .15, 8, 48).rotateX(Math.PI / 2), bronz);
  ekle(new THREE.CylinderGeometry(2.15, 2.85, .3, 48, 1, true, Math.PI / 2 - 1.1, 2.2), bronz, 0, -.18);
  const b = new THREE.Shape(); b.moveTo(-.28, .9); b.lineTo(.28, .9); b.lineTo(.16, -1.35); b.lineTo(0, -1.6); b.lineTo(-.16, -1.35); b.closePath();
  ekle(new THREE.ExtrudeGeometry(b, { depth: .14, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 }).rotateY(Math.PI / 2), bronz, 2.12, 0);
  for (const s of [-1, 1]) { const c = new THREE.Shape(); c.moveTo(-.8, 0); c.lineTo(.8, 0); c.lineTo(.95, -1.1); c.lineTo(.3, -1.9); c.lineTo(-.55, -1.2); c.closePath(); const o = ekle(new THREE.ExtrudeGeometry(c, { depth: .12, bevelEnabled: true, bevelSize: .06, bevelThickness: .05, bevelSegments: 1 }), bronz, .9, 0, s * 1.95); o.rotation.y = s > 0 ? .5 : -.5; }
}

// Uzun dişli gaga: güverteden öne yükselen kiriş; altın üst ray, kızıl yan pano, çelik alt ve altın dişler
function disliPruva(x0, y0, boy, altin, celik, kizil, tahta, w0) {
  const g = new THREE.Group(), N = 24, yer = t => V(x0 + boy * t, y0 + 1.2 * t + 3.6 * t * t, 0), en = t => (w0 - .34) * (1 - t) ** 1.25 + .34, yuk = t => 2.3 * (1 - t) + .95;
  const boru = (kes, m) => { const P = []; const H = t => { const c = yer(t); return kes(t).map(([y, z]) => [c.x, c.y + y, z]); }; for (let i = 0; i < N; i++) { const a = H(i / N), b = H((i + 1) / N); for (let q = 0; q < a.length; q++) { const r = (q + 1) % a.length; P.push(...a[q], ...b[q], ...b[r], ...a[q], ...b[r], ...a[r]); } } const u = H(1); for (let q = 1; q < u.length - 1; q++) P.push(...u[0], ...u[q], ...u[q + 1]);
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.computeVertexNormals(); const o = new THREE.Mesh(G, m); m.side = THREE.DoubleSide; o.castShadow = o.receiveShadow = true; g.add(o); };
  const kutu = (a, b, e) => t => [[yuk(t) * a, en(t) * e], [yuk(t) * b, en(t) * e], [yuk(t) * b, -en(t) * e], [yuk(t) * a, -en(t) * e]];
  boru(kutu(-1, -.62, .8), celik); boru(kutu(-.62, -.18, 1), altin); boru(kutu(-.18, .22, .94), kizil); boru(kutu(.22, .4, 1.08), altin); boru(kutu(.34, .46, .8), tahta);
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { const t = .06 + i * .098, c = yer(t), b = 1.35 - t * .5, o = new THREE.Mesh(new THREE.ConeGeometry(.33 * (1 - t * .35), b, 6), altin); o.position.set(c.x, c.y - yuk(t) - b * .42, s * en(t) * .62); o.rotation.set(0, 0, Math.PI - .28); o.castShadow = true; g.add(o); }
  g.userData.uc = yer(1); return g;
}
// Su hattındaki alt çene: üstten sivri U biçimli çelik dudak, kenarında yukarı bakan altın dişler
function altCene(boy, altin, celik) {
  const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-3, -1.5); s.quadraticCurveTo(boy * .5, -1.9, boy, 0); s.quadraticCurveTo(boy * .5, 1.9, -3, 1.5); s.closePath();
  const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .55, bevelEnabled: true, bevelSize: .22, bevelThickness: .2, bevelSegments: 2, curveSegments: 20 }).rotateX(Math.PI / 2), celik); o.castShadow = o.receiveShadow = true; g.add(o);
  const k = new THREE.Shape(); k.moveTo(-3, -1.62); k.quadraticCurveTo(boy * .5, -2.05, boy + .15, 0); k.quadraticCurveTo(boy * .5, 2.05, -3, 1.62); k.lineTo(-3, 1.1); k.quadraticCurveTo(boy * .42, 1.45, boy * .8, 0); k.quadraticCurveTo(boy * .42, -1.45, -3, -1.1); k.closePath();
  const r = new THREE.Mesh(new THREE.ExtrudeGeometry(k, { depth: .2, bevelEnabled: true, bevelSize: .06, bevelThickness: .08, bevelSegments: 1, curveSegments: 20 }).rotateX(Math.PI / 2), altin); r.position.y = .36; g.add(r);
  for (let i = 0; i < 7; i++) for (const y of [-1, 1]) { const t = .22 + i * .118, q = 1 - t, x = -3 * q * q + 2 * boy * .47 * q * t + boy * .93 * t * t, z = y * (1.38 * q * q + 2 * 1.72 * q * t), b = 1.05 + .25 * Math.sin(i * 2.1), d = new THREE.Mesh(new THREE.ConeGeometry(.27, b, 6), altin); d.position.set(x, .36 + b / 2, z); d.rotation.z = .16; d.castShadow = true; g.add(d); }
  return g;
}
// Güvertedeki dev top
function devTop(boy, demir, altin, ahsap) {
  const g = new THREE.Group(), pr = [[0, -.35], [.3, -.3], [.62, 0], [.66, .5], [.52, boy * .45], [.42, boy * .86], [.56, boy * .93], [.56, boy], [.3, boy], [.3, boy * .8]];
  const n = new THREE.Mesh(new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), 24).rotateZ(-Math.PI / 2), demir); n.castShadow = true; g.add(n);
  for (const [x, r] of [[.5, .68], [boy * .45, .56], [boy * .88, .54]]) { const h = new THREE.Mesh(new THREE.TorusGeometry(r, .08, 6, 24).rotateY(Math.PI / 2), altin); h.position.x = x; g.add(h); }
  const k = new THREE.Mesh(new THREE.BoxGeometry(boy * .5, .7, 1.5), ahsap); k.position.set(boy * .22, -.7, 0); k.castShadow = true; g.add(k); return g;
}
// Kavisli uzun yelken: üstte dar, altta geniş, öne süzülen ve rüzgârla dolan kumaş; direk çevresinde çevrilmiş durur
function kavisliYelken({ boy, ust, alt, derin, sal }, mat) {
  const N = 26, M = 24, P = [], U = [], K = [], I = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const v = j / M, u = i / N * 2 - 1, w = ust + (alt - ust) * v ** .75, kar = Math.sin(Math.PI * Math.min(1, .12 + v * .82));
    P.push(derin * kar * (1 - Math.abs(u) ** 2.2 * .8) + sal * v ** 1.5, -v * boy + 1.5 * v ** 4 * (1 - u * u), u * w / 2 + .8 * Math.sin(Math.PI * v)); U.push(1 - i / N, 1 - v); const g = (.72 + .28 * Math.min(1, v * 3)) * (1 - .14 * Math.abs(u) ** 4); K.push(g, g, g); }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; I.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals();
  const o = new THREE.Mesh(g, mat); o.castShadow = true; return o;
}

function gemiKur(k) {
  const T = TIP[k], g = kraliyetKalyonuGovde('glad' + k, true), kok = new THREE.Group();
  g.grup.traverse(o => { if (o.name === 'kalip') { o.material.color.set(T.tint); } });
  if (T.yeni) hatDegistir(g, T);
  kok.add(g.grup);
  if (T.isik) { const c = g.grup.children.find(o => o.name === 'cam')?.material; if (c) { c.color.set(T.isik); c.emissive.set(T.isik); } }
  const bronz = metal(T.bronz), alan = new THREE.MeshStandardMaterial({ color: 'CDEFGH'.includes(k) ? '#3b424b' : '#a3282a', roughness: .62, metalness: .12, side: THREE.DoubleSide }), celik = metal('#8b949e', .3), O = g.olcu;
  const dizi = (x0, x1, n, yap, dy, egim) => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const x = x0 + (x1 - x0) * i / (n - 1), p = O.borda(x), q = O.borda(x + .3), o = yap(); const yaw = Math.atan2(q.z - p.z, .3);
    o.rotation.order = 'YXZ'; o.rotation.set(-egim, s > 0 ? -yaw : Math.PI + yaw, 0);
    o.position.set(x, p.y + dy, s * (p.z + .46)); kok.add(o); } };
  if (k === 'A') dizi(-8.6, 8.2, 8, () => yuvarlakKalkan(1.12, bronz, alan), .02, .42);
  if (k === 'B') dizi(-8.4, 7.4, 11, () => uzunKalkan(.95, bronz, alan), .02, .42);
  if (k === 'C') dizi(-8.4, 8, 7, () => yuvarlakKalkan(1.0, celik, alan), .05, .42);
  if (k === 'D') { dizi(-8.6, 8.6, 9, () => yuvarlakKalkan(.86, celik, alan), .02, .42); const q = devKilic(9.5, metal('#77818d', .3), metal('#8a6242', .34)); q.position.set(15.1, 2.35, 0); q.rotation.z = .13; kok.add(q); }
  if (k === 'E') dizi(-6.2, 7.6, 10, () => uzunKalkan(1.0, metal('#c08a54', .3), new THREE.MeshStandardMaterial({ color: '#2f3238', roughness: .5, metalness: .3, side: THREE.DoubleSide })), .02, .42);
  if (k === 'F') dizi(-10, 9.6, 13, () => dikenLevha(1.62, 1.75, metal('#707a86', .36), metal('#c0c9d3', .24)), -.15, .5);
  if (T.disli) {
    const mat = (color, roughness, metalness) => new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive: color, emissiveIntensity: .1, side: THREE.DoubleSide }), altin = mat('#b99a5c', .36, .4), celikP = mat('#8f9aa6', .42, .35), demir = metal('#3a4048', .34), kizil = new THREE.MeshStandardMaterial({ color: '#a8242a', roughness: .5, metalness: .05 }), tahta = new THREE.MeshStandardMaterial({ color: '#5a3824', roughness: .7 });
    const y0 = O.borda(11.6).y - .5, p = disliPruva(10.6, y0 + .1, 12, altin, celikP, kizil, tahta, O.borda(10.6).z + .12); kok.add(p); kok.userData.gaga = p.userData.uc;
    const c = altCene(6, altin, celikP); c.position.set(12.6, .55, 0); c.scale.z = .72; c.rotation.z = .07; kok.add(c);
    const t1 = devTop(4.6, demir, altin, tahta); t1.position.set(8.2, O.guverte(9) + 1.7, 0); t1.rotation.z = .12; kok.add(t1);
    const t2 = devTop(3.8, demir, altin, tahta); t2.position.set(-10, O.guverte(-10) + 1.6, 0); t2.rotation.y = Math.PI; kok.add(t2);
    dizi(-5.4, 8, 12, () => { const g = new THREE.Group(), l = new THREE.Mesh(new THREE.BoxGeometry(1.12, .95, .12), celikP); l.castShadow = l.receiveShadow = true; g.add(l); for (const a of [-.44, .44]) for (const b of [-.34, .34]) { const q = new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 5), altin); q.position.set(a, b, .08); g.add(q); } return g; }, -.45, .1);
  }
  if (k !== 'D' && !T.disli) { const r = mahmuz('CF'.includes(k) ? 5 : 3.2, metal('CF'.includes(k) ? '#a4adb7' : '#d09a62', .34)); r.position.set(13.2 * (T.boy || 1), .95, 0); kok.add(r); }
  // B: kıç kubbesi miğfere dönüşür, üstünde kızıl sorguç
  if (k === 'B' || k === 'E') {
    const v = new THREE.Vector3(), m = g.grup.children.find(o => o.name === 'kalip').geometry.attributes.position;
    let tepe = V(0, -9, 0); for (let i = 0; i < m.count; i++) { v.fromBufferAttribute(m, i); if (Math.abs(v.z) < .4 && v.x < -6 && v.y > tepe.y) tepe = v.clone(); }
    if (k === 'E') migfer(kok, tepe, bronz, celik);
    const s = new THREE.Shape(), R0 = k === 'E' ? 2.12 : 1.75, R1 = k === 'E' ? 3.2 : 2.75, a0 = .1, a1 = Math.PI - .1; s.absarc(0, 0, R1, a0, a1, false); s.absarc(0, 0, R0, a1, a0, true);
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .34, bevelEnabled: true, bevelSize: .08, bevelThickness: .1, bevelSegments: 2, curveSegments: 40 }), new THREE.MeshStandardMaterial({ color: '#b3262a', roughness: .85 })); o.position.set(tepe.x, tepe.y - (k === 'E' ? 1.62 : R0) - .1, -.17); o.castShadow = true; kok.add(o);
    const c = new THREE.Mesh(new THREE.TorusGeometry(R0, .13, 8, 40, Math.PI), bronz); c.position.set(tepe.x, tepe.y - (k === 'E' ? 1.62 : R0) - .1, 0); kok.add(c); window.tepe = tepe;
  }
  // Yelken: iki kat, geniş ve alçak; Paladin'in üç katlı sarayından ayrılır
  const kat = d => ({ ...d, boy: d.boy * .86, kalin: d.kalin * 1.1, katlar: [
    { ...d.katlar[0], t: .62, boy: .40, ust: d.katlar[0].ust * 1.1, alt: d.katlar[0].alt * 1.12 },
    { ...d.katlar[1], t: .955, boy: .31, ust: d.katlar[1].ust * .95, alt: d.katlar[1].alt * 1.06 }] });
  let direkler = KALYON_ARMA.direkler.map(kat), ek = {};
  if (T.yeni) {
    direkler = direkler.map(d => ({ ...d, x: d.x * T.boy })); ek = { pruvaAlt: null, pruvaUst: null, flamaDizisi: false, civadra: { x: 10.2 * T.boy, y: O.guverte(10.2 * T.boy) + .6, aci: .36, boy: k === 'D' ? 11 : 12.5 } };
    if (T.ikiDirek) direkler = [{ ...direkler[0], x: 5, boy: 31, kalin: 1.25, katlar: [{ ...direkler[0].katlar[0], ust: 17, alt: 19, derin: 4.4, boy: .44 }, { ...direkler[0].katlar[1], ust: 12.5, alt: 16, derin: 3.4 }] }, { ...direkler[1], x: -3.6, boy: 35, kalin: 1.35, katlar: [{ ...direkler[1].katlar[0], ust: 19.5, alt: 21.5, derin: 5, boy: .44 }, { ...direkler[1].katlar[1], ust: 14.5, alt: 18.5, derin: 4 }] }];
  }
  if (T.disli) { direkler = [[6.2, 30, 1.0], [-.9, 34, 1.12], [-7.4, 26, .92]].map(([x, boy, kalin]) => ({ x, boy, kalin, katlar: [] })); ek.civadra = { x: 11, y: O.guverte(11) + 1.6, aci: .37, boy: 15.5 }; }
  const a = kraliyetKalyonuArma(O, { ...KALYON_ARMA, ...ek, direkler, renk: { direk: '#241d1a', altin: T.bronz, gumus: T.bronz, gercekAltin: T.bronz }, yelkenBirlestir: false });
  for (const [ad, ar] of [['yelken', false], ['yelkenArmali', true], ['flok', false]]) { const m = a.mat[ad]; if (!m) continue; const d = yelkenDoku(T.yelken, k, ar); m.map = d; m.emissiveMap = d; m.normalMap = null; m.color.setRGB(1, 1, 1); m.emissive.setHex(0xffffff); m.emissiveIntensity = .1; m.roughness = .82; m.metalness = 0; m.needsUpdate = true; }
  if (T.yeni) {
    a.grup.traverse(o => { if (!/yelken/.test(o.userData.kumas || '')) return; const p = o.geometry.attributes.position, u = o.geometry.attributes.uv; let b = 0; for (let i = 0; i < p.count; i++) b = Math.max(b, -p.getY(i));
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + b * T.etek(u.getX(i) * 2 - 1, 1 - u.getY(i))); p.needsUpdate = true; o.geometry.computeVertexNormals(); });
    const c = ek.civadra, uc = t => V(c.x + Math.cos(c.aci) * c.boy * t, c.y + Math.sin(c.aci) * c.boy * t + .3, 0), d = direkler[0], y0 = O.guverte(d.x), dy = t => V(d.x + 1 + 3 * (1 - t), y0 + d.boy * t, 0);
    if (T.disli) {
      const seren = new THREE.MeshStandardMaterial({ color: '#3a2417', roughness: .64 }), alt = metal('#c8963c', .3);
      direkler.forEach((m, i) => { const S = [{ boy: 21, ust: 7, alt: 15, derin: 4.2, sal: 1.6 }, { boy: 24, ust: 8, alt: 17.5, derin: 4.8, sal: 1.8 }, { boy: 17.5, ust: 6, alt: 12.5, derin: 3.4, sal: 1.3 }][i], q = new THREE.Group(); q.position.set(m.x + .4, O.guverte(m.x) + m.boy * .93, 0); q.rotation.y = -.62; q.add(kavisliYelken(S, a.mat.yelken));
        const c = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, S.ust + 1.4, 8).rotateX(Math.PI / 2), seren); c.castShadow = true; q.add(c); for (const z of [-1, 1]) { const t = new THREE.Mesh(new THREE.SphereGeometry(.24, 10, 8), alt); t.position.z = z * (S.ust / 2 + .75); q.add(t); } a.grup.add(q); });
      a.grup.add(flok(dy(.90), uc(.98), uc(.52).add(V(-1, 3.4, 0)), a.mat.yelken, 1.6, 1), flok(dy(.72), uc(.50), V(d.x + 2.4, y0 + 5.2, 0), a.mat.yelken, 1.4, 1));
    } else a.grup.add(flok(dy(.60), uc(.96), uc(.42).add(V(-.6, 2.2, 0)), a.mat.yelken, .7));
  }
  kok.add(a.grup); kok.userData.arma = a.grup;
  kok.scale.set(1.22, 1.13, 1.32); // alçak ve geniş duruş (taslak)
  return kok;
}

const ACI = {
  tanitim: ['Tanıtım', V(.74, .40, .54).normalize(), V(4, 15, 0), 54],
  oyun: ['Oyun 55°', KAMERA_YON.clone(), V(4, 13, 0), 60], yakin: ['Yakın', V(.42, .5, .76).normalize(), V(1.5, 5, 0), 36],
  yan: ['Yan', V(0, .16, 1).normalize(), V(4, 17, 0), 62], pruva: ['Pruva', V(.8, .32, .5).normalize(), V(9, 5, 0), 22], kic: ['Kıç', V(-.7, .4, .6).normalize(), V(-8, 7, 0), 24], ust: ['Üst', V(0, 1, .02).normalize(), V(1, 0, 0), 40]
};
const secili = () => durum.secim === 'hepsi' ? ['G', 'H'] : durum.secim === 'siyah' ? ['D', 'E', 'F'] : durum.secim === 'eski' ? ['A', 'B', 'C'] : [durum.secim];
const durum = { secim: qs.get('secim') || 'hepsi', aci: qs.get('aci') || 'tanitim', mod: qs.get('mod') || 'tam' };
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight }), deniz = denizKur(o.S), gemi = {};
for (const k in TIP) { gemi[k] = gemiKur(k); o.S.add(gemi[k]); }
let az, eg, gorus; const hedef = V(0, 0, 0);
function kameraSec() { const [, d, h, g] = ACI[durum.aci]; az = Math.atan2(d.x, d.z); eg = Math.asin(Math.min(.9999, d.y)); gorus = g; hedef.copy(h); }
let tut = null;
kap.addEventListener('pointerdown', e => { tut = [e.clientX, e.clientY]; }); addEventListener('pointerup', () => { tut = null; });
addEventListener('pointermove', e => { if (!tut) return; az -= (e.clientX - tut[0]) * .0075; eg = Math.max(.02, Math.min(1.5, eg + (e.clientY - tut[1]) * .006)); tut = [e.clientX, e.clientY]; });
kap.addEventListener('wheel', e => { e.preventDefault(); gorus = Math.max(8, Math.min(180, gorus * (e.deltaY > 0 ? 1.09 : .92))); }, { passive: false });
const dugme = (id, l, f = () => {}) => el(id).replaceChildren(...l.map(([v, ad]) => { const b = document.createElement('button'); b.textContent = ad; b.className = durum[id] === v ? 'aktif' : ''; b.onclick = () => { durum[id] = v; f(); ui(); }; return b; }));
function ui() {
  dugme('secim', [['hepsi', 'Dişli ikili'], ...['G', 'H', 'D', 'E', 'F'].map(k => [k, TIP[k].ad]), ['siyah', 'Siyah üçlü'], ['eski', 'İlk üçlü']]); dugme('aci', Object.entries(ACI).map(([k, a]) => [k, a[0]]), kameraSec); dugme('mod', [['tam', 'Yelkenli'], ['govde', 'Yalnız gövde']]);
  kap.querySelectorAll('.et').forEach(e => e.remove()); const L = secili();
  L.forEach((k, i) => { const e = document.createElement('div'); e.className = 'et'; e.style.left = `calc(${i / L.length * 100}% + 10px)`; e.textContent = TIP[k].ad; kap.append(e); });
}
kameraSec(); ui();
requestAnimationFrame(function kare(t) {
  requestAnimationFrame(kare); const W = kap.clientWidth, H = kap.clientHeight; if (!W || !H) return;
  o.R.setSize(W, H); const L = secili(), w = W / L.length, g = gorus * Math.max(1, .95 / (w / H));
  o.kameraTakip(hedef.x, hedef.z, g, 10); o.C.position.copy(hedef).addScaledVector(V(Math.sin(az) * Math.cos(eg), Math.sin(eg), Math.cos(az) * Math.cos(eg)), 520); o.C.lookAt(hedef);
  deniz.guncelle(t / 1000, o.C, hedef.x, hedef.z, 400, 600); o.R.setRenderTarget(null); o.R.setScissorTest(true);
  L.forEach((k, i) => { for (const j in gemi) { gemi[j].visible = j === k; gemi[j].userData.arma.visible = durum.mod === 'tam'; }
    o.C.top = g / 2; o.C.bottom = -g / 2; o.C.left = -g * w / H / 2; o.C.right = -o.C.left; o.C.updateProjectionMatrix(); o.R.shadowMap.needsUpdate = true; o.R.setViewport(i * w, 0, w, H); o.R.setScissor(i * w, 0, w, H); o.R.render(o.S, o.C); });
});
window.durum = durum; window.sec = d => { Object.assign(durum, d); kameraSec(); ui(); };
