// Balıkçılık önizlemesi (yalnız geliştirme): 5 ağ + limanda satış, oyunun gerçek denizi ve gemileriyle oynar.
// Ana oyuna bağlı değildir. Altı sahne tek motorda, dünyada yan yana durur; her kart sırayla kendi köşesini çizer.
import * as THREE from 'three';
import { dalga, yeniGemi } from '../../shared/sim.js';
import { sahneKur, GUNES, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { doku, yumusakDoku } from './render/doku.js';
import { gemiPoz, yelkenGorselleriHazir } from './render/gemi.js';
import { uzakKaptanGemisi, uzakKaptanYelkenGuncelle, uzakYelkenOnbellegiTemizle } from './render/yaratiklar.js';
import { efektlerKur } from './render/efektler.js';
import { sesKur } from './ses.js';

const el = id => document.getElementById(id);
const R = Math.random, PI2 = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k;
const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
const yum = k => k * k * (3 - 2 * k);
const aciFark = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------------- Öneri değerleri (hepsi ayarlanabilir) ----------------
const AMBAR = 120;
// Serpme avı: gemi demirli kalır, ağı oyuncu sağ tık ya da F ile atar ve çeker
// DOLUM: ağın dolma süresi · PENCERE: dolu ağı çekmek için süre, sonra balıklar KACIS saniyede bir kaçar
// ATIS_ARA: zamanında çeken oyuncunun bir atış turu (karttaki tahmin için)
const DOLUM = 5, PENCERE = 2.5, KACIS = .9, AGIR_KILIC = .25, AGIR_EK = 3, ATIS_ARA = 10, SURELER = [180, 300], UZUN_NADIR = 2; // 5 dakikada kılıç balığı şansı ikiye katlanır
// av: atış başına ortalama balık · dagilim: sardalya, levrek, orkinos, kılıç balığı
const KADEMELER = [
  { ad: 'Keten Ağ', fiyat: 'Ücretsiz', r: 8, av: 2.3, dagilim: [.62, .30, .075, .005], renk: '#ffffff', agirlik: '#4b5358' },
  { ad: 'Kenevir Ağ', fiyat: '1.500 Altın', r: 9.5, av: 2.5, dagilim: [.54, .34, .112, .008], renk: '#e2b978', agirlik: '#4b5358' },
  { ad: 'Kurşunlu Ağ', fiyat: '4.000 Altın', r: 11, av: 2.7, dagilim: [.46, .37, .158, .012], renk: '#c9c2b4', agirlik: '#23282c' },
  { ad: 'Çelik Halkalı Ağ', fiyat: '9.000 Altın', r: 12.5, av: 2.9, dagilim: [.38, .40, .204, .016], renk: '#b9d3e2', agirlik: '#c3ced6' },
  { ad: 'İnci İşlemeli Ağ', fiyat: '120 İnci', inci: true, r: 14, av: 3.2, dagilim: [.30, .42, .26, .02], renk: '#8ff0ff', agirlik: '#f2fbff' }
];
const BALIK = {
  sardalya: { ad: 'Sardalya', fiyat: 10, boy: 2.9, sirt: '#3f7391', karin: '#e6f1f4' },
  levrek: { ad: 'Levrek', fiyat: 16, boy: 3.6, sirt: '#66705a', karin: '#e9ead6' },
  orkinos: { ad: 'Orkinos', fiyat: 28, boy: 4.8, sirt: '#1d3a63', karin: '#d3dee6' },
  kilic: { ad: 'Kılıç Balığı', fiyat: 120, boy: 7.2, sirt: '#3a3565', karin: '#cfd3e4', kilic: true }
};
const AGLAR = [
  { id: 'serpme', ad: 'Serpme Ağ Avı', genis: true },
  { id: 'uzatma', ad: 'Uzatma Ağı', fiyat: '1.500 Altın', metin: 'İki şamandıra arasına ser ve git. Sürü geçerken takılır, sonra dönüp toplarsın.', av: '12 balık', sure: '90 sn bekler', risk: 'Başkası toplayabilir', rakip: 'Rakip Çalsın' },
  { id: 'trol', ad: 'Trol Ağı', fiyat: '4.000 Altın', metin: 'Arkandan sürükle, üstünden geçtiğin sürüleri toplar.', av: '16 balık', sure: 'Giderken', risk: 'Gemi %35 yavaşlar' },
  { id: 'girgir', ad: 'Gırgır Ağı', fiyat: '9.000 Altın', metin: 'Sürünün çevresinde tam tur at. Çember kapanınca bütün sürü içeride kalır.', av: '24 balık + nadir şansı', sure: 'Bir tam tur', risk: 'Tur yarım kalırsa sürü kaçar' },
  { id: 'dalyan', ad: 'Dalyan', fiyat: '120 İnci', inci: true, metin: 'Denize kazıklarla kurulur, sen savaşırken kendi kendine balık biriktirir.', av: '30 balığa kadar', sure: '10 dk dolar', risk: 'Yarısı yağmalanabilir', rakip: 'Rakip Yağmalasın' },
  { id: 'liman', ad: 'Limanda Satış', metin: 'Limana girince panel açılır. Yukarıdaki sahnelerde tuttuğun balıkları burada sat.' }
];

// ---------------- Motor ----------------
const ses = sesKur();
let sesAcik = true;
const cal = (ad, ...p) => { if (sesAcik) ses[ad]?.(...p); };
const OLCU = { w: 640, h: 350 };
const o3 = sahneKur(el('motor'), { genislik: () => OLCU.w, yukseklik: () => OLCU.h, pikselOrani: 1.5, golgeBoyu: 1024 });
const deniz = denizKur(o3.S), fx = efektlerKur(o3.S);
const gunes = o3.S.children.find(o => o.isDirectionalLight);
const GORUS = 74;
for (let i = 0; i < 120; i++) o3.kameraTakip(0, 0, GORUS, .05, .001); // görüş yüksekliğini oturt
// Kameraya dönük düzlemler için gerçek kamera yönleri
const KD = o3.C.quaternion.clone(), KD_TERS = KD.clone().invert(), SAG = new THREE.Vector3(1, 0, 0).applyQuaternion(KD), YUKARI = new THREE.Vector3(0, 1, 0).applyQuaternion(KD);
// Gölge düzlemi derinlik yazınca su altındaki balık ve ağ kayboluyor
o3.S.traverse(o => { if (o.material?.type === 'ShadowMaterial') o.material.depthWrite = false; });
const v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), nesne = new THREE.Object3D(), renk = new THREE.Color();
const GIZLI = new THREE.Matrix4().makeScale(0, 0, 0);
// Three r128'de aynı geometriyi paylaşan çoklu kopyalar birbirinin konumunu çizer; her birine kendi kopyası verilir
const coklu = (geo, mat, n) => new THREE.InstancedMesh(geo.clone(), mat, n);
let T = 0, kare = 0;

// ---------------- Paylaşılan malzemeler ----------------
const agDoku = doku(128, 128, g => {
  g.lineWidth = 9; g.strokeStyle = '#f4e7c3';
  for (let i = -2; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 128, 128); g.moveTo(i * 64, 0); g.lineTo(i * 64 - 128, 128); g.stroke(); }
  g.fillStyle = '#c9b382';
  for (let y = 0; y <= 128; y += 32) for (let x = (y / 32) % 2 * 32; x <= 128; x += 64) { g.beginPath(); g.arc(x, y, 7, 0, PI2); g.fill(); }
});
agDoku.wrapS = agDoku.wrapT = THREE.RepeatWrapping;
const AG_KARO = 3.4; // bir doku karosunun dünya boyu (m)
const agMat = o => new THREE.MeshBasicMaterial({ map: agDoku, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
const ipMat = new THREE.MeshBasicMaterial({ color: 0xd9c493, side: THREE.DoubleSide });
const mantarMat = new THREE.MeshStandardMaterial({ color: 0xd8873a, roughness: .7 });
const kursunMat = new THREE.MeshStandardMaterial({ color: 0x4b5358, roughness: .5, metalness: .4 });
const samandiraMat = new THREE.MeshStandardMaterial({ color: 0xc8372b, roughness: .55 });
const bayrakMat = new THREE.MeshBasicMaterial({ color: 0xf7e3a4, side: THREE.DoubleSide });
const kazikMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2c, roughness: .9 });
const KURE = new THREE.SphereGeometry(1, 10, 8), KARE = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

const siluetDoku = doku(128, 64, g => {
  g.fillStyle = '#fff'; g.filter = 'blur(2px)';
  g.beginPath(); g.moveTo(120, 32); g.quadraticCurveTo(84, 10, 34, 29); g.lineTo(8, 14); g.quadraticCurveTo(18, 32, 8, 50); g.lineTo(34, 35); g.quadraticCurveTo(84, 54, 120, 32); g.fill();
});
const siluetMat = new THREE.MeshBasicMaterial({ map: siluetDoku, color: 0x052a38, transparent: true, opacity: .62, depthWrite: false });
const martiMat = new THREE.MeshBasicMaterial({
  transparent: true, depthWrite: false, opacity: .95, map: doku(64, 64, g => {
    g.strokeStyle = '#fcfaf2'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(8, 36); g.quadraticCurveTo(20, 18, 32, 32); g.quadraticCurveTo(44, 18, 56, 36); g.stroke();
  })
});

// Balık gövdesi: +x yönüne bakar, boyu 1 birim
function balikGeo(B) {
  const poz = [], col = [], sirt = new THREE.Color(B.sirt), karin = new THREE.Color(B.karin), N = 9, M = 8;
  const nokta = (i, j) => {
    const k = i / N, a = j / M * PI2, s = Math.pow(Math.sin(Math.PI * Math.pow(k, .72)), .85);
    return [.5 - k * .82, Math.cos(a) * (.17 * s + .012), Math.sin(a) * (.095 * s + .01)];
  };
  const ekle = (p, c) => { poz.push(...p); col.push(c.r, c.g, c.b); };
  const tonla = p => renk.copy(karin).lerp(sirt, sinir((p[1] + .03) * 14, 0, 1)).clone();
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = nokta(i, j), b = nokta(i + 1, j), c = nokta(i + 1, j + 1), d = nokta(i, j + 1);
    for (const p of [a, b, c, a, c, d]) ekle(p, tonla(p));
  }
  const ucgen = (...p) => p.forEach(q => ekle(q, sirt));
  ucgen([-.28, 0, 0], [-.52, .19, 0], [-.43, 0, 0]); ucgen([-.28, 0, 0], [-.43, 0, 0], [-.52, -.19, 0]); // kuyruk
  ucgen([.12, .13, 0], [-.04, .27, 0], [-.12, .12, 0]); ucgen([0, -.13, 0], [-.1, -.22, 0], [-.13, -.11, 0]); // yüzgeçler
  if (B.kilic) { ucgen([.47, .022, 0], [.86, 0, 0], [.47, -.022, 0]); ucgen([.47, 0, .022], [.86, 0, 0], [.47, 0, -.022]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); return g;
}
const balikMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .15, side: THREE.DoubleSide, emissive: 0x2c3a40, emissiveIntensity: .25 });
for (const B of Object.values(BALIK)) B.geo = balikGeo(B);

// Simgeler aynı 3D balıktan çekilir
{
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(168, 80);
  const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-.63, .63, .3, -.3, .1, 10); c.position.set(.12, .2, 3); c.lookAt(.12, 0, 0);
  const l = new THREE.DirectionalLight(0xffffff, 1.1); l.position.set(1, 2, 3); s.add(l, new THREE.HemisphereLight(0xffffff, 0x8899aa, .7));
  for (const B of Object.values(BALIK)) { const m = new THREE.Mesh(B.geo, balikMat); m.rotation.y = .18; if (B.kilic) m.scale.setScalar(.82); s.add(m); r.render(s, c); B.simge = r.domElement.toDataURL(); s.remove(m); }
  balikMat.needsUpdate = true; r.dispose(); r.forceContextLoss();
}

// ---------------- Küçük su efekti havuzu (halka + damla) ----------------
const ekle = m => { m.frustumCulled = false; o3.S.add(m); return m; };
const isikMat = map => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const halkaDoku = doku(64, 64, g => { g.strokeStyle = '#fff'; g.lineWidth = 5; g.filter = 'blur(1.5px)'; g.beginPath(); g.arc(32, 32, 25, 0, PI2); g.stroke(); });
function havuzKur(n, geo, map) {
  const m = ekle(coklu(geo, isikMat(map), n)); m.renderOrder = 3;
  const p = Array.from({ length: n }, () => ({ l: 0 })); let sira = 0;
  for (let i = 0; i < n; i++) { m.setMatrixAt(i, GIZLI); m.setColorAt(i, renk.set(0)); }
  return { m, p, al: () => p[sira = (sira + 1) % n] };
}
const halkalar = havuzKur(160, KARE, halkaDoku), damlalar = havuzKur(260, new THREE.PlaneGeometry(1, 1), yumusakDoku);
function sicra(x, z, b = 1) {
  Object.assign(halkalar.al(), { x, z, b: 1.2 * b, g: 5.5 * b, l: .8, L: .8, o: .6 });
  for (let i = 0; i < 5 + b * 2; i++) { const a = R() * PI2, s = (1 + R() * 2.4) * b; Object.assign(damlalar.al(), { x, y: .6, z, vx: Math.cos(a) * s, vy: (4 + R() * 5) * Math.sqrt(b), vz: Math.sin(a) * s, b: .55 + R() * .5, l: .75, L: .75 }); }
}
function suEfektAdim(dt) {
  halkalar.p.forEach((P, i) => {
    if (P.l <= 0) return; P.l -= dt; const k = Math.max(0, P.l / P.L), s = P.b + P.g * (1 - k);
    nesne.position.set(P.x, dalga(P.x, P.z, T) + .35, P.z); nesne.rotation.set(0, 0, 0); nesne.scale.setScalar(k > 0 ? s : 0); nesne.updateMatrix();
    halkalar.m.setMatrixAt(i, nesne.matrix); halkalar.m.setColorAt(i, renk.setScalar(P.o * k));
  });
  damlalar.p.forEach((P, i) => {
    if (P.l <= 0) return; P.l -= dt; P.vy -= 17 * dt; P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt; const k = P.y < 0 ? 0 : Math.max(0, P.l / P.L); if (!k) P.l = 0;
    nesne.position.set(P.x, P.y, P.z); nesne.quaternion.copy(KD); nesne.scale.setScalar(k ? P.b : 0); nesne.updateMatrix();
    damlalar.m.setMatrixAt(i, nesne.matrix); damlalar.m.setColorAt(i, renk.setScalar(.8 * k));
  });
  for (const h of [halkalar, damlalar]) h.m.instanceMatrix.needsUpdate = h.m.instanceColor.needsUpdate = true;
}

// ---------------- Ağ parçaları ----------------
const suY = (x, z) => dalga(x, z, T);
// Kameraya dönük kalın ip
function ipYap(kok, n, en = .3, mat = ipMat) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 6), ix = [];
  for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.visible = false; kok.add(m);
  return {
    m, ciz(pts) {
      m.visible = pts.length > 1; if (!m.visible) return;
      for (let i = 0; i < n; i++) {
        const q = pts[Math.min(i, pts.length - 1)], a = pts[Math.max(0, Math.min(i, pts.length - 1) - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        v3.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(KAMERA_YON).normalize().multiplyScalar(en / 2);
        p.set([q[0] + v3.x, q[1] + v3.y, q[2] + v3.z, q[0] - v3.x, q[1] - v3.y, q[2] - v3.z], i * 6);
      }
      g.attributes.position.needsUpdate = true;
    },
    sarkik(a, b, sark = 1.5) { this.ciz(Array.from({ length: n }, (_, i) => { const k = i / (n - 1); return [mix(a[0], b[0], k), mix(a[1], b[1], k) - Math.sin(k * Math.PI) * sark, mix(a[2], b[2], k)]; })); },
    gizle() { m.visible = false; }
  };
}
function taneYap(kok, n, geo, mat, boy) {
  const m = coklu(geo, mat, n); m.frustumCulled = false; m.castShadow = true; kok.add(m);
  const t = { m, n, koy(i, x, y, z, b = 1, yy = b) { nesne.position.set(x, y, z); nesne.rotation.set(0, 0, 0); nesne.scale.set(boy * b, boy * yy, boy * b); nesne.updateMatrix(); m.setMatrixAt(i, nesne.matrix); m.instanceMatrix.needsUpdate = true; }, gizle() { for (let i = 0; i < n; i++) m.setMatrixAt(i, GIZLI); m.instanceMatrix.needsUpdate = true; } };
  t.gizle(); return t;
}
// u × v noktalı, her karede yeniden yazılabilen ağ yüzeyi. fn(i,j) → [x,y,z,u,v]
function agYuzey(kok, nu, nv, op = .9) {
  const g = new THREE.BufferGeometry(), p = new Float32Array((nu + 1) * (nv + 1) * 3), uv = new Float32Array((nu + 1) * (nv + 1) * 2), ix = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, agMat(op)); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; kok.add(m);
  return { m, ciz(fn) { m.visible = true; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = fn(i / nu, j / nv), k = i * (nv + 1) + j; p.set(q.slice(0, 3), k * 3); uv[k * 2] = q[3] / AG_KARO; uv[k * 2 + 1] = q[4] / AG_KARO; } g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; }, gizle() { m.visible = false; } };
}
function samandiraYap(kok) {
  const g = new THREE.Group(), k = new THREE.Mesh(KURE, samandiraMat); k.scale.setScalar(1.25); k.castShadow = true;
  const d = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, 5, 6), kazikMat); d.position.y = 2.6;
  const b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), bayrakMat); b.position.set(1.2, 4.3, 0);
  g.add(k, d, b); g.visible = false; kok.add(g);
  return { g, koy(x, z) { g.visible = true; g.position.set(x, suY(x, z) + .3, z); g.rotation.z = Math.sin(T * 1.7 + x) * .12; }, gizle() { g.visible = false; } };
}

// ---------------- Sürü: su altı siluetleri, zıplayan balıklar, martılar ----------------
// Balık durumları: serbest (sürüyle yüzer) · agda (yer() konumunu izler, yüzeyde çırpınır) · yok
function suruYap(sc, tur, n, x, z, r, marti = 4, bos = false) {
  const B = BALIK[tur];
  const alt = coklu(KARE, siluetMat, n), ust = coklu(B.geo, balikMat, n);
  const kus = coklu(KARE, martiMat, Math.max(1, marti));
  alt.renderOrder = 1; kus.renderOrder = 6; ust.castShadow = true;
  for (const m of [alt, ust, kus]) { m.frustumCulled = false; sc.kok.add(m); }
  const S = {
    tur, B, bas: { x: sc.ox + x, z, r }, x: 0, z: 0, r, telas: 0, balik: Array.from({ length: n }, () => ({})),
    sifirla() {
      Object.assign(S, { x: S.bas.x, z: S.bas.z, r: S.bas.r, telas: 0, hiz: 6 });
      S.balik.forEach((f, i) => Object.assign(f, { d: bos ? 'yok' : 'serbest', a: R() * PI2, k: Math.sqrt((i + .5) / n), yon: i % 7 ? 1 : -1, hz: .34 + R() * .22, faz: R() * 9, zip: 0, ust: 0, yer: null }));
      for (const f of S.balik) { f.x = S.x + Math.cos(f.a) * f.k * S.r; f.z = S.z + Math.sin(f.a) * f.k * S.r; f.h = 0; }
    },
    serbest: () => S.balik.filter(f => f.d === 'serbest'),
    agda: () => S.balik.filter(f => f.d === 'agda'),
    yakala(f, yer) { f.d = 'agda'; f.yer = yer; },
    adim(dt) {
      const canli = S.serbest();
      if (canli.length && R() < dt * (canli.length * .09 + S.telas * 7)) { const f = canli[R() * canli.length | 0]; if (!f.zip) { f.zip = 1e-4; sicra(f.x, f.z, .55); } }
      S.balik.forEach((f, i) => {
        let hx, hz, y = 0, pitch = 0, yan = 0;
        if (f.d === 'agda') {
          const q = f.yer(f); hx = q[0]; hz = q[2]; y = q[1]; f.ust = Math.min(1, f.ust + dt * 4); f.zip = 0;
          const k = 1 - Math.exp(-9 * dt); f.x += (hx - f.x) * k; f.z += (hz - f.z) * k;
          f.h += Math.sin(T * 5 + f.faz) * dt * 2.4; yan = Math.PI / 2 + Math.sin(T * 13 + f.faz * 3) * .55; y += Math.abs(Math.sin(T * 8 + f.faz)) * .5;
        } else if (f.d === 'serbest') {
          f.a += f.yon * f.hz * (1 + S.telas * 1.6) * dt;
          const rr = S.r * (f.k + Math.sin(T * .7 + f.faz) * .12);
          hx = S.x + Math.cos(f.a) * rr; hz = S.z + Math.sin(f.a) * rr;
          const dx = hx - f.x, dz = hz - f.z, u = Math.hypot(dx, dz), ad = Math.min(u, (S.hiz + S.telas * 8) * dt);
          if (u > .01) { f.x += dx / u * ad; f.z += dz / u * ad; f.h += aciFark(Math.atan2(-dz, dx) - f.h) * Math.min(1, dt * 7); }
          f.ust = f.zip ? 1 : Math.max(0, f.ust - dt * 5);
          if (f.zip) {
            f.zip += dt / .85; const k = Math.min(1, f.zip); y = Math.sin(k * Math.PI) * (3 + B.boy * .45); pitch = Math.cos(k * Math.PI) * 1.05; yan = .5;
            f.x += Math.cos(f.h) * 5 * dt; f.z -= Math.sin(f.h) * 5 * dt;
            if (f.zip >= 1) { f.zip = 0; f.ust = 0; sicra(f.x, f.z, .7); }
          }
        }
        const var_ = f.d !== 'yok', yy = suY(f.x, f.z);
        nesne.rotation.order = 'YZX';
        nesne.position.set(f.x, yy + .25, f.z); nesne.rotation.set(0, f.h + Math.sin(T * 8 + f.faz) * .13, 0);
        const b = var_ && !f.ust ? B.boy * 1.15 : 0; nesne.scale.set(b, 1, b * .55); nesne.updateMatrix(); alt.setMatrixAt(i, b ? nesne.matrix : GIZLI);
        nesne.position.set(f.x, yy + .5 + y, f.z); nesne.rotation.set(yan, f.h, pitch); const c = var_ && f.ust ? B.boy * f.ust : 0;
        nesne.scale.setScalar(c); nesne.updateMatrix(); ust.setMatrixAt(i, c ? nesne.matrix : GIZLI); nesne.rotation.order = 'XYZ';
      });
      for (let i = 0; i < kus.count; i++) {
        const a = T * (.55 + i * .07) + i * 1.9, rr = S.r * (.7 + i * .16), kanat = .65 + .35 * Math.sin(T * 7 + i * 2);
        nesne.position.set(S.x + Math.cos(a) * rr, 11 + Math.sin(T * .9 + i) * 2.4, S.z + Math.sin(a) * rr - 6); nesne.rotation.set(0, Math.sin(a) * .35, 0); nesne.scale.set(4.4, 1, 4.4 * kanat); nesne.updateMatrix();
        kus.setMatrixAt(i, marti && canli.length > 2 ? nesne.matrix : GIZLI);
      }
      alt.instanceMatrix.needsUpdate = ust.instanceMatrix.needsUpdate = kus.instanceMatrix.needsUpdate = true;
    }
  };
  S.sifirla(); sc.suruler.push(S); return S;
}

// ---------------- Gemi ----------------
const gemiler = [];
function gemiEkle(sc, x, z, h, rakip = false) {
  const opt = { gemiModeli: 'korvet', yelkenPaket: rakip ? 'kizil_korsan' : '', yelkenFloat: rakip ? .04 : .22 }, mesh = uzakKaptanGemisi(null, opt);
  sc.kok.add(mesh);
  const s = yeniGemi({ gemiOlcek: 1.06, maxHp: 265 }); s.ph = gemiler.length * 1.7;
  const g = {
    opt, mesh, s, bas: [sc.ox + x, z, h],
    sifirla() { fx.kurdeleGizle?.(s); [s.x, s.z, s.h] = g.bas; s.v = s.turn = 0; g.hedefHiz = 0; },
    // Gemi uzayındaki nokta → dünya (ileri, yukarı, sancak)
    nokta: (i, y, yan) => [s.x + Math.cos(s.h) * i + Math.sin(s.h) * yan, suY(s.x, s.z) + y, s.z - Math.sin(s.h) * i + Math.cos(s.h) * yan],
    sur(hx, hz, hiz, dt, don = 1.15) {
      const da = aciFark(Math.atan2(-(hz - s.z), hx - s.x) - s.h), tr = sinir(da, -don * dt, don * dt);
      s.h += tr; s.turn += (tr / dt - s.turn) * (1 - Math.exp(-6 * dt)); const hh = hiz * Math.max(.4, 1 - Math.abs(da) / Math.PI * 1.2);
      s.v += sinir(hh - s.v, -9 * dt, 7 * dt); g.surdu = true; g.ilerle(dt);
    },
    ilerle(dt) { s.x += Math.cos(s.h) * s.v * dt; s.z -= Math.sin(s.h) * s.v * dt; },
    adim(dt) {
      if (!g.surdu && s.v > 0) { s.v = Math.max(0, s.v - 6 * dt); s.turn *= Math.exp(-3 * dt); g.ilerle(dt); }
      g.surdu = false;
      const y = gemiPoz(mesh, s, T, false, dt); fx.gemiSuIzi(s, y, T, kare, false, dt, mesh.userData.boyC || 1);
    }
  };
  g.sifirla(); sc.gemiler.push(g); gemiler.push(g); return g;
}

// ---------------- Ambar & altın ----------------
const ambar = { sardalya: 0, levrek: 0, orkinos: 0, kilic: 0 };
let altin = 0;
const dolu = () => Object.values(ambar).reduce((a, b) => a + b, 0);
const sayi = n => n.toLocaleString('tr-TR');
function ambarYaz() {
  const d = dolu(); el('ambar-sayi').textContent = `${d} / ${AMBAR}`; el('ambar-bar').style.transform = `scaleX(${d / AMBAR})`; el('ambar').classList.toggle('dolu', d >= AMBAR);
  el('altin').textContent = sayi(altin);
  const top = Object.entries(ambar).reduce((a, [t, n]) => a + n * BALIK[t].fiyat, 0);
  el('satis-tablo').innerHTML = Object.entries(ambar).map(([t, n]) => `<tr class="${n ? '' : 'yok'}"><td><img src="${BALIK[t].simge}" alt=""></td><td>${n} ${BALIK[t].ad}</td><td>${sayi(n * BALIK[t].fiyat)}</td></tr>`).join('');
  el('sat').disabled = !d; el('sat').textContent = d ? `Balıkları Sat: ${sayi(top)} Altın` : 'Ambar boş';
}
const tutuldu = (sc, g, tur, n) => topla(sc, g, { [tur]: n });
// liste: { tur: adet }
function topla(sc, g, liste) {
  const giren = [];
  for (const [t, n] of Object.entries(liste)) { if (!n) continue; const k = Math.min(n, AMBAR - dolu()); ambar[t] += k; giren.push([t, n]); }
  ambarYaz(); if (!giren.length) return;
  sc.ucur(g, giren.length === 1 ? `+${giren[0][1]} ${BALIK[giren[0][0]].ad}` : giren, giren.length === 1 ? giren[0][0] : null, liste.kilic ? 'nadir' : '');
  if (dolu() >= AMBAR) sc.durum('Ambar dolu, limanda sat');
}

// ---------------- Sahne yardımcıları (senaryolar kare kare ilerleyen üreteçlerdir) ----------------
function* bekle(sn) { while (sn > 0) sn -= yield; }
function* surdur(sn, fn) { let t = 0; while (t < sn) { const dt = yield; t = Math.min(sn, t + dt); fn(t / sn, dt); } }
function* git(sc, g, noktalar, hiz, her) {
  for (const [x, z] of noktalar) while (Math.hypot(sc.ox + x - g.s.x, z - g.s.z) > 6) { const dt = yield; g.sur(sc.ox + x, z, hiz, dt); her?.(dt); }
}

// ---------------- Serpme avının durumu ve paneli ----------------
const AV = { kademe: 0, sure: SURELER[0], kalan: SURELER[0], aktif: false, sayiyor: false, bitir: false, hizli: false, istem: null, toplam: 0, deger: 0 };
// Kartta yazan tahmin, avın kullandığı değerlerin kendisinden hesaplanır: her ağı zamanında çeken oyuncu, ağırlaşan ağlar dahil
function beklenen(K, sure) {
  const d = [...K.dagilim]; if (sure === SURELER[1]) d[3] *= UZUN_NADIR; const t = d.reduce((a, b) => a + b, 0), atis = sure / ATIS_ARA, adet = atis * K.av;
  const agir = 1 + (atis - 2) / 5 - .4, odul = AGIR_KILIC * BALIK.kilic.fiyat + (1 - AGIR_KILIC) * AGIR_EK * (BALIK.orkinos.fiyat + BALIK.levrek.fiyat) / 2; // ilki 2. atışta, sonra ortalama 5 atışta bir
  return [Math.round(adet + agir * (AGIR_KILIC + (1 - AGIR_KILIC) * AGIR_EK)), Math.round((adet * Object.values(BALIK).reduce((a, B, i) => a + B.fiyat * d[i] / t, 0) + agir * odul) / 10) * 10];
}
const AV_PANEL = `<div class="av-panel">
  <p>Sürünün yanına demirle, süreyi seç. <b>Sağ tık</b> ya da <b>F</b> ile ağı at, dolunca yine aynı tuşla çek. Geç kalırsan balıklar kaçar. Ağırlaşan ağı zamanında çekersen fazladan ya da nadir balık alırsın.</p>
  <div class="sureler" role="group" aria-label="Av süresi">${SURELER.map(x => `<button data-sure="${x}">${x / 60} Dakika</button>`).join('')}</div>
  <div class="kademeler" role="group" aria-label="Ağ kademesi">${KADEMELER.map((K, i) => `<button data-kademe="${i}"><span>${K.ad}</span><span class="tahmin"></span><span class="fiyat${K.inci ? ' inci' : ''}">${K.fiyat}</span></button>`).join('')}</div>
  <div class="av-dugme"><button class="ana" data-av></button><button data-saldiri>Saldırı Gelsin</button><button data-hizli>Hızlı İzle</button></div></div>`;
const AV_HUD = `<div class="av-hud" hidden><b></b><span class="cubuk"><i></i></span><span class="av-adet"></span></div><button class="agir" hidden><svg viewBox="0 0 16 22" width="15" height="21" aria-hidden="true"><path d="M8 1a7 7 0 0 1 7 7v1H8z" fill="currentColor"/><rect x="1" y="1" width="14" height="20" rx="7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><kbd>F</kbd><span></span><i></i></button>`;
const ISTEM = { at: 'Ağı at', doluyor: 'Ağ doluyor', dolu: 'Ağ doldu, çek!', agir: 'Ağ ağırlaştı, çek!', kaciyor: 'Balıklar kaçıyor, çek!' };
function avPanelYaz() {
  const k = document.querySelector('.kart.genis'); if (!k) return;
  const sec = (b, v) => { b.classList.toggle('secili', v); b.setAttribute('aria-pressed', v); b.disabled = AV.aktif; };
  k.querySelectorAll('[data-sure]').forEach(b => sec(b, +b.dataset.sure === AV.sure));
  k.querySelectorAll('[data-kademe]').forEach(b => { sec(b, +b.dataset.kademe === AV.kademe); const [n, a] = beklenen(KADEMELER[b.dataset.kademe], AV.sure); b.querySelector('.tahmin').textContent = `~${n} balık, ~${sayi(a)} altın`; });
  k.querySelector('[data-av]').textContent = AV.aktif ? 'Demir Al' : 'Ava Başla'; k.querySelector('[data-saldiri]').disabled = !AV.aktif;
  const h = k.querySelector('[data-hizli]'); h.classList.toggle('secili', AV.hizli); h.setAttribute('aria-pressed', AV.hizli);
}
let hudEl = null;
function avHudYaz() {
  hudEl ||= { kok: document.querySelector('.av-hud'), agir: document.querySelector('.agir') }; const { kok, agir } = hudEl, sn = Math.ceil(AV.kalan);
  kok.hidden = !AV.aktif && !AV.toplam; kok.children[0].textContent = `${sn / 60 | 0}:${String(sn % 60).padStart(2, '0')}`; kok.querySelector('i').style.transform = `scaleX(${1 - AV.kalan / AV.sure})`; kok.children[2].textContent = `${AV.toplam} balık`;
  const I = AV.istem; agir.hidden = !I; if (!I) return;
  if (agir.dataset.tip !== I.tip) { agir.dataset.tip = I.tip; agir.querySelector('span').textContent = ISTEM[I.tip]; }
  agir.querySelector('i').style.transform = `scaleX(${sinir(I.oran, 0, 1)})`;
}

// ---------------- 5 ağ ----------------
const SENARYO = {
  serpme(sc) {
    const N = 28, TUR = Object.keys(BALIK), suru = suruYap(sc, 'sardalya', N, 20, 2, 11, 5), tutulan = Object.fromEntries(TUR.map(t => [t, suruYap(sc, t, 10, 20, 2, 9, 0, true)]));
    const g = gemiEkle(sc, -50, 14, 0), rakip = gemiEkle(sc, 120, 40, Math.PI, true);
    const ag = agYuzey(sc.kok, 30, 6, .95), kursun = taneYap(sc.kok, 22, KURE, kursunMat.clone(), .42), ip = ipYap(sc.kok, 16);
    const A = { x: 0, y: 0, z: 0, r: 1, don: 0, kub: 0 };
    const ciz = () => {
      const nok = (a, k) => { const x = A.x + Math.cos(a) * A.r * k, z = A.z + Math.sin(a) * A.r * k; return [x, A.y + (A.suda ? suY(x, z) + .4 : 0) + A.kub * (1 - k * k), z]; };
      const R0 = KADEMELER[AV.kademe].r; ag.ciz((u, v) => { const a = u * PI2 + A.don; return [...nok(a, v), Math.cos(a) * v * R0, Math.sin(a) * v * R0]; });
      for (let i = 0; i < kursun.n; i++) kursun.koy(i, ...nok(i / kursun.n * PI2 + A.don, 1));
      ip.sarkik(g.nokta(5, 4.4, -1.8), [A.x, A.y + A.kub + .5, A.z], 1.2);
    };
    const temizle = () => { ag.gizle(); kursun.gizle(); ip.gizle(); for (const t of TUR) tutulan[t].balik.forEach(f => f.d = 'yok'); AV.istem = null; };
    const turSec = () => { const d = [...KADEMELER[AV.kademe].dagilim]; if (AV.sure === SURELER[1]) d[3] *= UZUN_NADIR; let z = R() * d.reduce((a, b) => a + b, 0); for (let i = 0; i < 4; i++) if ((z -= d[i]) <= 0) return TUR[i]; return TUR[0]; };
    // Balığı sürüden alıp kendi türüyle ağın içine koyar
    function agaKoy(tur, liste) {
      liste.push({ tur }); const f = tutulan[tur].balik.find(b => b.d === 'yok'); if (!f) return;
      const k = suru.serbest().sort((a, c) => Math.hypot(a.x - A.x, a.z - A.z) - Math.hypot(c.x - A.x, c.z - A.z))[0]; liste.at(-1).f = f; if (k) { f.x = k.x; f.z = k.z; k.d = 'yok'; } else { f.x = A.x; f.z = A.z; }
      const a = R() * PI2, m = .2 + R() * .45; f.ust = 0; tutulan[tur].yakala(f, () => [A.x + Math.cos(a) * A.r * m, A.y + .5, A.z + Math.sin(a) * A.r * m]);
    }
    // Son giren balık ağdan çıkıp sürüye döner
    function kacir(liste) {
      const { f } = liste.pop(); if (!f) return; f.d = 'yok'; sicra(f.x, f.z, .9);
      const k = suru.balik.find(b => b.d === 'yok'); if (k) { k.d = 'serbest'; k.ust = k.zip = 0; k.x = f.x; k.z = f.z; }
    }
    const birak = () => AV.bitir || AV.kalan <= 0; // demir alınınca ya da süre bitince ağ kendiliğinden toplanır
    function* atis(agir) {
      const K = KADEMELER[AV.kademe], b = g.nokta(6, 5, -2), hx = suru.x + (R() - .5) * 5, hz = suru.z + (R() - .5) * 4, liste = [];
      ag.m.material.color.set(K.renk); kursun.m.material.color.set(K.agirlik); ag.m.material.opacity = .95; A.suda = false; sc.durum('Ağ atıldı');
      yield* surdur(.95, k => { A.x = mix(b[0], hx, k); A.z = mix(b[2], hz, k); A.y = mix(b[1], .4, k) + Math.sin(k * Math.PI) * 11; A.r = 1 + (K.r - 1) * yum(k); A.don = k * 3.4; A.kub = 2.2; ciz(); });
      A.suda = true; A.y = 0; if (!AV.hizli) cal('sicrama', .4); for (let i = 0; i < 12; i++) sicra(A.x + Math.cos(i / 12 * PI2) * A.r, A.z + Math.sin(i / 12 * PI2) * A.r, .8);
      suru.telas = .6; const n = Math.floor(K.av) + (R() < K.av % 1 ? 1 : 0), I = AV.istem = { tip: 'doluyor', oran: 0, bas: false }; let t = 0, giren = 0, kacan = 0;
      while (!I.bas && !birak()) {
        t += yield; const e = t - DOLUM, d = Math.min(1, t / 1.1); A.kub = 2.2 * (1 - d) + .5; ag.m.material.opacity = mix(.95, .7, d);
        while (giren < n && t > DOLUM * (giren + 1) / n - .05) { giren++; agaKoy(turSec(), liste); sicra(A.x + (R() - .5) * A.r, A.z + (R() - .5) * A.r, .7); }
        if (e < 0) I.oran = t / DOLUM;
        else if (e < PENCERE) {
          if (I.tip === 'doluyor') { I.tip = agir ? 'agir' : 'dolu'; sc.durum(agir ? 'Ağ ağırlaştı' : 'Ağ doldu'); }
          I.oran = 1 - e / PENCERE; const s = agir ? .6 : .15; A.x = hx + Math.sin(T * 27) * s; A.z = hz + Math.cos(T * 23) * s; if (R() < (agir ? .4 : .08)) sicra(A.x + (R() - .5) * A.r, A.z + (R() - .5) * A.r, .9);
          if (AV.hizli && e > .4) I.bas = true;
        } else { I.tip = 'kaciyor'; I.oran = liste.length / n; if (e - PENCERE > kacan * KACIS && liste.length) { kacan++; kacir(liste); sc.durum(liste.length ? 'Balıklar kaçıyor' : 'Ağ boşaldı'); } }
        ciz();
      }
      AV.istem = null;
      if (I.tip === 'agir' && I.bas) { if (R() < AGIR_KILIC) agaKoy('kilic', liste); else for (let i = 0; i < AGIR_EK; i++) agaKoy(R() < .5 ? 'orkinos' : 'levrek', liste); if (!AV.hizli) cal('sicrama', .6); for (let i = 0; i < 6; i++) sicra(A.x + (R() - .5) * 7, A.z + (R() - .5) * 7, 1.2); sc.durum('Büyük av!'); }
      else sc.durum(I.tip === 'doluyor' && I.bas ? 'Erken çekildi' : 'Güverteye çekiliyor');
      const son = Math.max(4, K.r * .38); yield* surdur(1, k => { A.r = mix(K.r, son, yum(k)); A.kub = .5 + k * 1.2; ciz(); });
      ag.m.material.opacity = .95; const x0 = A.x, z0 = A.z;
      yield* surdur(1.9, k => { const q = g.nokta(9, 0, -4), e = yum(k); A.x = mix(x0, q[0], e); A.z = mix(z0, q[2], e); A.y = k > .75 ? (k - .75) * 18 : 0; if (R() < .25) sicra(A.x, A.z, .45); ciz(); });
      temizle(); suru.telas = 0; const once = { ...ambar }, adet = {}; for (const { tur } of liste) adet[tur] = (adet[tur] || 0) + 1;
      if (liste.length) topla(sc, g, adet); else sc.durum('Ağ boş çıktı');
      for (const t of TUR) { const m = ambar[t] - once[t]; AV.toplam += m; AV.deger += m * BALIK[t].fiyat; } // yalnız ambara sığan sayılır
      // Sürü av süresiyle birlikte azalır; arada kenardan yeni balık katılır
      const hedef = Math.ceil(N * Math.max(0, AV.kalan - ATIS_ARA / 2) / AV.sure);
      for (const f of suru.balik) if (f.d === 'yok' && suru.serbest().length < hedef) { f.d = 'serbest'; f.ust = f.zip = 0; f.x = suru.x + Math.cos(f.a) * suru.r * 1.7; f.z = suru.z + Math.sin(f.a) * suru.r * 1.7; }
    }
    const bitti = m => { AV.aktif = false; AV.bitir = false; sc.durum(`${m}: ${AV.toplam} balık, ${sayi(AV.deger)} altın değerinde`); avPanelYaz(); };
    return {
      temizle() { temizle(); Object.assign(AV, { aktif: false, bitir: false, kalan: AV.sure, toplam: 0, deger: 0 }); },
      her(dt) { if (AV.sayiyor) AV.kalan = Math.max(0, AV.kalan - dt); },
      *oyna() {
        Object.assign(AV, { aktif: true, sayiyor: false }); avPanelYaz(); sc.durum('Sürüye yanaşılıyor');
        yield* git(sc, g, [[-12, 13]], 15); yield* bekle(.8); sc.durum('Demir atıldı'); sicra(...[0, 2].map(i => g.nokta(8, 0, 4)[i]), 1.2); yield* bekle(.7);
        AV.sayiyor = true; let n = 0, agir = 2;
        while (!birak() && dolu() < AMBAR) {
          const I = AV.istem = { tip: 'at', oran: 0, bas: false }; let t = 0;
          while (!I.bas && !birak()) { t += yield; if (AV.hizli && t > .5) I.bas = true; }
          AV.istem = null; if (birak()) break;
          n++; yield* atis(n === agir); if (n === agir) agir += 4 + (R() * 3 | 0);
        }
        AV.sayiyor = false; if (!AV.bitir && dolu() < AMBAR) { AV.kalan = 0; suru.balik.forEach(f => f.d = 'yok'); }
        bitti(AV.bitir ? 'Demir alındı' : dolu() >= AMBAR ? 'Ambar doldu' : 'Sürü tükendi');
      },
      *saldiri() {
        AV.hizli = false; avPanelYaz(); sc.durum('Rakip yaklaşıyor'); temizle(); suru.telas = 0;
        Object.assign(rakip.s, { x: sc.ox + 84, z: 40, h: Math.PI, v: 16 }); fx.kurdeleGizle?.(rakip.s);
        yield* git(sc, rakip, [[2, 37]], 17); AV.sayiyor = false;
        for (let i = 0; i < 4; i++) {
          const q = rakip.nokta(5 - i * 3.2, 2.6, 2.6); v3b.set(...q); fx.namlu(v3b, 0, -1); cal('top', .5); yield* bekle(.3);
          fx.patlama(v3b.set(g.s.x + 5 - i * 3, 3, g.s.z + 2), T, 1.1); cal('isabet', .45); yield* bekle(.12);
        }
        bitti('Vuruldun, av durdu'); yield* git(sc, rakip, [[-120, 30]], 15);
      }
    };
  },

  uzatma(sc) {
    const suru = suruYap(sc, 'levrek', 22, 2, -27, 9), g = gemiEkle(sc, -52, 14, 0), rakip = gemiEkle(sc, 118, 20, Math.PI, true);
    const X0 = -27, X1 = 29, Z = 13, N = 30, sA = samandiraYap(sc.kok), sB = samandiraYap(sc.kok), mantar = taneYap(sc.kok, N, KURE, mantarMat, .55), ip = ipYap(sc.kok, N, .3), ag = agYuzey(sc.kok, 28, 2, .62);
    const A = { a: X0, b: X0 }; // ağın suda duran aralığı
    const ciz = () => {
      if (A.b - A.a < .5) { mantar.gizle(); ip.gizle(); ag.gizle(); return; }
      const nok = u => { const x = sc.ox + mix(A.a, A.b, u), z = Z + Math.sin(u * 9 + T * .5) * .7; return [x, suY(x, z) + .5, z]; };
      const pts = []; for (let i = 0; i < N; i++) { const p = nok(i / (N - 1)); pts.push(p); mantar.koy(i, ...p); } ip.ciz(pts);
      ag.ciz((u, v) => { const p = nok(u); return [p[0], p[1] - .2, p[2] - v * 5.5, mix(A.a, A.b, u), v * 5.5]; }); // suyun altına sarkan perde
    };
    return {
      temizle() { mantar.gizle(); ip.gizle(); ag.gizle(); sA.gizle(); sB.gizle(); A.a = A.b = X0; },
      her() { if (sA.g.visible) sA.koy(sc.ox + X0, Z); if (sB.g.visible) sB.koy(sc.ox + X1, Z); if (A.b > A.a) ciz(); },
      *oyna(calinsin) {
        sc.durum('Ağ seriliyor');
        yield* git(sc, g, [[58, Z - 1]], 17, () => {
          const kic = g.nokta(-9, 0, 0)[0] - sc.ox;
          if (kic > X0 && !sA.g.visible) { sA.koy(sc.ox + X0, Z); sicra(sc.ox + X0, Z, 1); cal('sicrama', .3); }
          if (kic > X0) A.b = Math.min(X1, kic);
          if (kic > X1 && !sB.g.visible) { sB.koy(sc.ox + X1, Z); sicra(sc.ox + X1, Z, 1); cal('sicrama', .3); }
        });
        A.b = X1; sc.durum('Sen uzaklaşırsın, ağ bekler (90 sn, hızlandırıldı)');
        const av = [], z0 = suru.z; let t = 0; suru.hiz = 14;
        while (t < 6) {
          const dt = yield; t += dt; g.sur(sc.ox + 130, 4, 15, dt); suru.z = mix(z0, 40, yum(Math.min(1, t / 5.6)));
          for (const f of suru.serbest()) if (av.length < 12 && f.z > Z - 4 && f.z < Z + 2 && Math.abs(f.x - sc.ox) < 27) { const fx0 = f.x, dz = -R() * 3.6; suru.yakala(f, () => [fx0, .1, Z + dz]); sicra(f.x, f.z, .7); av.push(f); }
        }
        const top = calinsin ? rakip : g; sc.durum(calinsin ? 'Rakip ağını buldu' : 'Dönüp topluyorsun');
        Object.assign(top.s, { x: sc.ox + 92, z: Z + 6, h: Math.PI, v: 14 }); fx.kurdeleGizle?.(top.s);
        yield* git(sc, top, [[-30, Z + 5]], 13, () => {
          const bas = top.nokta(6, 0, 0)[0] - sc.ox;
          if (bas < X1) { A.b = Math.max(A.a, Math.min(A.b, bas)); if (sB.g.visible) { sB.gizle(); sicra(sc.ox + X1, Z, 1); } }
          for (const f of av) if (f.d === 'agda' && f.x - sc.ox > bas) { f.d = 'yok'; sicra(f.x, f.z, .6); }
        });
        this.temizle(); av.forEach(f => f.d = 'yok'); sicra(sc.ox + X0, Z, 1); cal('sicrama', .25);
        if (calinsin) { sc.ucur(rakip, `Rakip ${av.length} Levrek çaldı`, 'levrek', 'kotu'); sc.durum('Ağın ve balığın gitti'); } else { sc.durum('Ağ tekrar kullanılabilir'); tutuldu(sc, g, 'levrek', av.length); }
        yield* git(sc, top, [[-52, Z - 4]], 10);
      }
    };
  },

  trol(sc) {
    const s1 = suruYap(sc, 'sardalya', 16, -22, 14, 7, 3), s2 = suruYap(sc, 'levrek', 14, 13, 3, 7, 3), g = gemiEkle(sc, -50, 18, 0);
    const ag = agYuzey(sc.kok, 14, 9, .9), mantar = taneYap(sc.kok, 13, KURE, mantarMat, .6), ip1 = ipYap(sc.kok, 12), ip2 = ipYap(sc.kok, 12);
    const A = { x: 0, z: 0, h: 0, ip: 13, acik: 0 }, BOY = 15;
    // Torba uzayı: i = ağızdan geriye, yan = sancak
    const nok = (i, yan, y = 0) => { const x = A.x - Math.cos(A.h) * i + Math.sin(A.h) * yan, z = A.z + Math.sin(A.h) * i + Math.cos(A.h) * yan; return [x, suY(x, z) + y, z]; };
    const yari = u => mix(8, 1.9, Math.pow(u, .62)) * A.acik;
    const ciz = dt => {
      const k = g.nokta(-9, 0, 0), dx = k[0] - A.x, dz = k[2] - A.z, u = Math.hypot(dx, dz);
      A.h += aciFark(Math.atan2(-dz, dx) - A.h) * Math.min(1, dt * 5);
      if (u > A.ip) { A.x += dx / u * (u - A.ip); A.z += dz / u * (u - A.ip); }
      ag.ciz((uu, v) => { const a = (v - .5) * Math.PI, r = yari(uu), q = nok(uu * BOY * A.acik, Math.sin(a) * r, .3 + Math.cos(a) * (.5 + r * .22)); return [...q, uu * BOY, (v - .5) * 14 * (1 - uu * .55)]; });
      for (let i = 0; i < mantar.n; i++) { const a = (i / (mantar.n - 1) - .5) * Math.PI; mantar.koy(i, ...nok(Math.cos(a) * 2.2, Math.sin(a) * 8 * A.acik, .7)); }
      ip1.sarkik(g.nokta(-8.6, 3.6, -1.8), nok(0, -8 * A.acik, .7), .8); ip2.sarkik(g.nokta(-8.6, 3.6, 1.8), nok(0, 8 * A.acik, .7), .8);
    };
    return {
      temizle() { ag.gizle(); mantar.gizle(); ip1.gizle(); ip2.gizle(); },
      *oyna() {
        const av = { sardalya: [], levrek: [] }; [A.x, , A.z] = g.nokta(-10, 0, 0); A.h = g.s.h; A.acik = .1; A.ip = 3;
        sc.durum('Trol suda, hız -%35');
        const her = dt => {
          A.acik = Math.min(1, A.acik + dt * .7); A.ip = Math.min(13, A.ip + dt * 7); ciz(dt);
          for (const S of [s1, s2]) {
            S.telas = Math.hypot(S.x - A.x, S.z - A.z) < 17 ? .5 : 0;
            for (const f of S.serbest()) {
              const dx = f.x - A.x, dz = f.z - A.z, i = -(dx * Math.cos(A.h) - dz * Math.sin(A.h)), yan = dx * Math.sin(A.h) + dz * Math.cos(A.h), l = av[S.tur];
              if (l.length < 8 && i > -1.5 && i < 7 && Math.abs(yan) < 7.4) { l.push(f); sicra(f.x, f.z, .6); const g1 = 7 + R() * 6.5, y1 = (R() - .5) * 3.6; S.yakala(f, () => nok(g1 * A.acik, y1 * A.acik, .9)); }
            }
          }
        };
        yield* git(sc, g, [[-22, 15], [13, 4], [47, -10]], 11, her);
        sc.durum('Torba çekiliyor'); s1.telas = s2.telas = 0;
        yield* surdur(2.2, (k, dt) => { A.ip = mix(13, 2, yum(k)); A.acik = mix(1, .45, k); if (R() < .3) sicra(A.x, A.z, .5); ciz(dt); });
        for (const l of Object.values(av)) l.forEach(f => f.d = 'yok');
        this.temizle(); cal('sicrama', .3); sc.durum('İki sürüden tek geçişte'); tutuldu(sc, g, 'sardalya', av.sardalya.length); yield* bekle(.5); tutuldu(sc, g, 'levrek', av.levrek.length);
      }
    };
  },

  girgir(sc) {
    const CX = 2, CZ = -3, RR = 25, suru = suruYap(sc, 'orkinos', 24, CX, CZ, 11, 6), kilic = suruYap(sc, 'kilic', 1, CX, CZ, 7, 0), g = gemiEkle(sc, -52, CZ + RR, 0);
    const N = 64, mantar = taneYap(sc.kok, N, KURE, mantarMat, .62), ip = ipYap(sc.kok, N + 1, .34), ag = agYuzey(sc.kok, 72, 2, .7), buz = ipYap(sc.kok, 14), s0 = samandiraYap(sc.kok);
    const A = { x: 0, z: 0, r: RR, aci: 0 };
    const nok = (a, r = A.r) => { const x = A.x + Math.sin(a) * r, z = A.z + Math.cos(a) * r; return [x, suY(x, z) + .5, z]; };
    const ciz = () => {
      const pts = []; for (let i = 0; i <= N; i++) { const a = i / N * A.aci, p = nok(a); pts.push(p); if (i < N) mantar.koy(i, ...p, A.aci > .1 ? 1 : 0); } ip.ciz(pts);
      const ic = Math.min(6, A.r * .4); ag.ciz((u, v) => { const a = u * A.aci, p = nok(a, A.r - v * ic); p[1] -= .25; return [...p, a * RR, v * ic]; });
    };
    return {
      temizle() { mantar.gizle(); ip.gizle(); ag.gizle(); buz.gizle(); s0.gizle(); },
      *oyna() {
        Object.assign(A, { x: sc.ox + CX, z: CZ, r: RR, aci: 0 });
        sc.durum('Sürünün yanından dönüşe gir');
        yield* surdur(3, k => { g.surdu = true; g.s.v = 17 * Math.min(1, k * 3); g.s.x = mix(sc.ox - 52, sc.ox + CX, k * k * (1.6 - .6 * k)); g.s.z = CZ + RR; });
        s0.koy(sc.ox + CX, CZ + RR); sicra(sc.ox + CX, CZ + RR, 1.1); cal('sicrama', .35);
        let fi = 0; const w = 20 / RR;
        while (fi < PI2) {
          const dt = yield; fi = Math.min(PI2, fi + w * dt); Object.assign(g.s, { x: A.x + Math.sin(fi) * RR, z: A.z + Math.cos(fi) * RR, h: fi, v: 17 }); g.s.turn += (w - g.s.turn) * dt * 4; g.surdu = true;
          A.aci = Math.max(0, fi - 9 / RR); ciz(); s0.koy(sc.ox + CX, CZ + RR); suru.telas = kilic.telas = fi / PI2 * .5; sc.durum(`Çember %${Math.round(fi / PI2 * 100)}`);
        }
        g.s.h = 0; A.aci = PI2; s0.gizle(); sc.durum('Çember kapandı, ağ büzülüyor'); cal('sicrama', .45); suru.telas = 1; kilic.telas = 1;
        yield* surdur(3.2, (k, dt) => {
          g.s.v = Math.max(0, 8 - k * 14); g.surdu = true; g.ilerle(dt); A.r = mix(RR, 10, yum(k)); A.z = mix(CZ, CZ + 5, yum(k));
          for (const S of [suru, kilic]) { S.z = A.z; S.x = A.x; S.r = Math.min(S.bas.r, A.r * .72); } ciz(); buz.sarkik(g.nokta(-2, 4, -1.8), nok(0), .6);
        });
        for (const S of [suru, kilic]) for (const f of S.serbest()) { const a = R() * PI2, k = Math.sqrt(R()) * .8; S.yakala(f, () => [A.x + Math.cos(a) * A.r * k, .4, A.z + Math.sin(a) * A.r * k]); }
        sc.durum('Av güverteye alınıyor'); const av = [...suru.agda(), ...kilic.agda()].sort(() => R() - .5), x0 = A.x, z0 = A.z; let son = 0;
        yield* surdur(3, k => { const q = g.nokta(0, 0, -7); A.x = mix(x0, q[0], yum(Math.min(1, k * 1.6))); A.z = mix(z0, q[2], yum(Math.min(1, k * 1.6))); A.r = mix(10, 3.2, k); while (son < av.length * k) { const f = av[son++]; f.d = 'yok'; sicra(f.x, f.z, .8); } ciz(); buz.sarkik(g.nokta(-2, 4, -1.8), nok(0), .4); });
        this.temizle(); cal('sicrama', .3); sc.durum('Bütün sürü tek seferde'); tutuldu(sc, g, 'kilic', 1); yield* bekle(.5); tutuldu(sc, g, 'orkinos', suru.balik.length);
      }
    };
  },

  dalyan(sc) {
    const CX = 14, CZ = -8, RR = 15, suru = suruYap(sc, 'levrek', 20, -54, -20, 8, 3), suru2 = suruYap(sc, 'sardalya', 14, -66, -2, 7, 0), g = gemiEkle(sc, -52, 24, 0), rakip = gemiEkle(sc, 118, 14, Math.PI, true);
    // Kılavuz çit + ağzı sola açık yuvarlak oda
    const P = []; for (let i = 0; i < 6; i++) P.push([CX - RR - 26 + i * 5.2, CZ + 1]);
    const oda = P.length; for (let i = 0; i <= 17; i++) { const a = Math.PI + .34 + i / 17 * (PI2 - .68); P.push([CX + Math.cos(a) * RR, CZ + Math.sin(a) * RR]); }
    const kazik = taneYap(sc.kok, P.length, new THREE.CylinderGeometry(.34, .42, 1, 7), kazikMat, 1), d1 = agYuzey(sc.kok, oda - 1, 1, .85), d2 = agYuzey(sc.kok, P.length - oda - 1, 1, .85), i1 = ipYap(sc.kok, oda, .3), i2 = ipYap(sc.kok, P.length - oda, .3);
    const boy = new Float32Array(P.length), sayac = sc.etiket(); let kurulu = 0;
    const ciz = () => {
      P.forEach((p, i) => kazik.koy(i, sc.ox + p[0], 1.6, p[1], boy[i] > .01 ? 1 : 0, boy[i] * 6.4));
      const duvar = (m, ip, b, n) => {
        const son = Math.max(0, Math.min(n - 1, kurulu - b - 1)); if (son < 1) { m.gizle(); ip.gizle(); return; }
        const q = (u, y) => { const k = u * son, i = Math.min(son - 1, k | 0), f = k - i, a = P[b + i], c = P[b + i + 1]; return [sc.ox + mix(a[0], c[0], f), y - Math.sin(f * Math.PI) * .5, mix(a[1], c[1], f)]; };
        m.ciz((u, v) => [...q(u, 3.8 - v * 3.6), u * son * 5, v * 3.6]); ip.ciz(Array.from({ length: son + 1 }, (_, i) => q(i / son, 3.9)));
      };
      duvar(d1, i1, 0, oda); duvar(d2, i2, oda, P.length - oda);
    };
    return {
      temizle() { kazik.gizle(); d1.gizle(); d2.gizle(); i1.gizle(); i2.gizle(); boy.fill(0); kurulu = 0; sayac.yaz(''); },
      her(dt) { if (!kurulu) return; for (let i = 0; i < kurulu; i++) boy[i] += (1 - boy[i]) * Math.min(1, dt * 8); ciz(); sayac.koy(sc.ox + CX, 9, CZ - 6); },
      *oyna(yagma) {
        sc.durum('Kazıklar çakılıyor'); let sonra = 0;
        yield* git(sc, g, [[46, 19]], 17, dt => { sonra -= dt; if (sonra <= 0 && kurulu < P.length && g.s.x > sc.ox - 52) { const p = P[kurulu++]; sicra(sc.ox + p[0], p[1], .9); if (kurulu % 3 === 0) cal('sicrama', .22); sonra = .17; } });
        kurulu = P.length; sc.durum('Sen savaşırken balık birikir (10 dk, hızlandırıldı)');
        let ic = 0, t = 0; suru.hiz = suru2.hiz = 14; const hepsi = [...suru.balik, ...suru2.balik];
        while (t < 9 && ic < 30) {
          const dt = yield; t += dt; g.sur(sc.ox + 130, 10, 15, dt);
          for (const S of [suru, suru2]) { S.x = Math.min(sc.ox + CX, S.x + (S === suru ? 13 : 10) * dt); S.z += (CZ - S.z) * dt * .6; S.r = mix(S.r, 10, dt * .5); }
          const n = Math.min(30, hepsi.filter(f => Math.hypot(f.x - sc.ox - CX, f.z - CZ) < RR).length); if (n > ic) ic = n; sayac.yaz(`${ic} / 30 balık`);
        }
        ic = 30; sayac.yaz('30 / 30 balık');
        const al = function* (gm, n, ad) {
          Object.assign(gm.s, { x: sc.ox + 92, z: CZ + RR + 9, h: Math.PI, v: 14 }); fx.kurdeleGizle?.(gm.s); sc.durum(ad); yield* git(sc, gm, [[CX + 6, CZ + RR + 8]], 14); yield* bekle(.9);
          const l = [], lv = suru.serbest(), sr = suru2.serbest(); while (l.length < n && (lv.length || sr.length)) { if (lv.length) l.push(lv.pop()); if (l.length < n && sr.length) l.push(sr.pop()); }
          for (const f of l) { f.d = 'yok'; sicra(f.x, f.z, .8); sayac.yaz(`${--ic} / 30 balık`); yield* bekle(.08); }
          return [l.filter(f => suru.balik.includes(f)).length, l.filter(f => suru2.balik.includes(f)).length];
        };
        if (yagma) { yield* al(rakip, 15, 'Rakip dalyanı buldu'); sc.ucur(rakip, '15 balık yağmalandı', null, 'kotu'); yield* git(sc, rakip, [[-40, 34], [-120, 40]], 18); }
        const [l, s] = yield* al(g, yagma ? 15 : 30, yagma ? 'Kalanı sen topluyorsun' : 'Dönüp boşaltıyorsun');
        sc.durum('Dalyan kurulu kalır, yeniden dolar'); tutuldu(sc, g, 'levrek', l); yield* bekle(.5); tutuldu(sc, g, 'sardalya', s);
      }
    };
  },

  liman(sc) {
    const g = gemiEkle(sc, -52, 24, .1);
    const en = 425, m = new THREE.Mesh(new THREE.PlaneGeometry(en, en * 1574 / 3765), new THREE.MeshBasicMaterial({ map: new THREE.TextureLoader().load('/unutulmuslar/flow4k/flow_l_kita.webp'), transparent: true, depthWrite: false, depthTest: false }));
    m.quaternion.copy(KD); m.position.set(sc.ox, 0, 0).addScaledVector(SAG, -42).addScaledVector(YUKARI, 52); m.renderOrder = -1; sc.kok.add(m);
    return { temizle() { }, *oyna() { sc.durum('Limana giriliyor'); yield* git(sc, g, [[-28, 22]], 13); yield* bekle(1); sc.durum('Satış açık'); } };
  }
};

// ---------------- Kartlar ----------------
const sahneler = AGLAR.map((A, i) => {
  const k = document.createElement('section'); k.className = 'kart' + (A.genis ? ' genis' : '');
  k.innerHTML = `<header><h2>${A.ad}</h2>${A.fiyat ? `<span class="fiyat${A.inci ? ' inci' : ''}">${A.fiyat}</span>` : ''}${A.rakip ? `<button data-rakip>${A.rakip}</button>` : ''}${A.genis ? '' : `<button data-oyna>${A.id === 'liman' ? 'Limana Gir' : 'Oynat'}</button>`}</header>
    <div class="sahne"><canvas></canvas><div class="durum" role="status"></div>${A.genis ? AV_HUD : ''}${A.id === 'liman' ? '<div class="satis"><h2>Balık Pazarı</h2><table id="satis-tablo"></table><button class="ana" id="sat"></button></div>' : ''}</div>
    ${A.genis ? AV_PANEL : `<footer><p>${A.metin}</p>${A.av ? `<dl class="bilgi"><div><dt>Av</dt><dd>${A.av}</dd></div><div><dt>Süre</dt><dd>${A.sure}</dd></div><div><dt>Risk</dt><dd>${A.risk}</dd></div></dl>` : ''}</footer>`}`;
  el('grid').append(k);
  const kap = k.querySelector('.sahne'), cv = k.querySelector('canvas'), kok = new THREE.Group(); o3.S.add(kok);
  const ekran = (x, y, z) => { v3b.set(x, y, z).sub(sc.kamera).applyQuaternion(KD_TERS); const o = kap.clientHeight / GORUS; return [kap.clientWidth / 2 + v3b.x * o, kap.clientHeight / 2 - v3b.y * o]; };
  const sc = {
    id: A.id, ox: i * 420, kok, kap, cv, cx: cv.getContext('2d'), suruler: [], gemiler: [], ucanlar: [], gorunur: true, gen: null,
    durumEl: k.querySelector('.durum'), durum(m) { if (sc.durumEl.textContent !== m) sc.durumEl.textContent = m; },
    ucur(g, metin, tur, sinif = '') {
      const e = document.createElement('div'); e.className = 'ucan ' + sinif; if (tur) { const im = new Image(); im.src = BALIK[tur].simge; e.append(im); }
      if (Array.isArray(metin)) for (const [t, n] of metin) { const im = new Image(); im.src = BALIK[t].simge; im.alt = BALIK[t].ad; e.append(im, `+${n}`); } else e.append(metin);
      kap.append(e);
      const sira = sc.ucanlar.filter(u => u.t < 1.2).length; sc.ucanlar.push({ e, g, t: 0, sira });
    },
    etiket() { const e = document.createElement('div'); e.className = 'sayac'; e.hidden = true; kap.append(e); return { yaz(m) { e.hidden = !m; e.textContent = m; }, koy(x, y, z) { const p = ekran(x, y, z); e.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`; } }; },
    oyna(rakip = false) {
      ses.baslat?.(); sc.sifirla(); sc.gen = sc.sen.oyna(rakip); sc.gen.next();
    },
    sifirla() { sc.gen = null; sc.sen.temizle(); sc.gemiler.forEach(g => g.sifirla()); sc.suruler.forEach(s => s.sifirla()); sc.ucanlar.forEach(u => u.e.remove()); sc.ucanlar = []; sc.durum(''); },
    adim(dt) {
      if (sc.gen && sc.gen.next(dt).done) sc.gen = null;
      sc.sen.her?.(dt); for (const s of sc.suruler) s.adim(dt); for (const g of sc.gemiler) g.adim(dt);
    },
    yazilar(dt) {
      sc.ucanlar = sc.ucanlar.filter(u => {
        u.t += dt; if (u.t > 3.4) { u.e.remove(); return false; }
        const [x, y] = ekran(u.g.s.x, 17, u.g.s.z), yari = u.e.offsetWidth / 2 + 8; u.e.style.opacity = Math.min(1, u.t * 6, (3.4 - u.t) * 2);
        u.e.style.transform = `translate(${sinir(x, yari, kap.clientWidth - yari)}px,${Math.max(18, y + u.sira * 30 - yum(Math.min(1, u.t / 3)) * 34)}px) translate(-50%,-50%)`; return true;
      });
    },
    ciz() {
      // Bütün kartlar tek ölçüde çizilir; ölçü değişse motor her karede yeniden kurulurdu
      const o = sahneler.at(-1).kap; OLCU.w = o.clientWidth; OLCU.h = o.clientHeight; if (!OLCU.w || !OLCU.h) return;
      for (const s of sahneler) s.kok.visible = s === sc;
      o3.C.position.copy(sc.kamera).addScaledVector(KAMERA_YON, 600); o3.C.lookAt(sc.kamera); o3.C.updateMatrixWorld();
      gunes.position.set(sc.ox + GUNES.x * 100, GUNES.y * 100, GUNES.z * 100); gunes.target.position.set(sc.ox, 0, 0); gunes.target.updateMatrixWorld();
      deniz.guncelle(T, o3.C, sc.ox, 0, 400, 600); o3.R.shadowMap.needsUpdate = true;
      const K = o3.R.domElement; K.width = K.width; // tarayıcı aynı karede tuvalin ilk kopyasını tekrar verir; genişliği yazmak kopyayı tazeler
      o3.ciz(); if (cv.width !== K.width || cv.height !== K.height) { cv.width = K.width; cv.height = K.height; } sc.cx.drawImage(K, 0, 0);
    }
  };
  sc.kamera = new THREE.Vector3(sc.ox, 2, 0);
  sc.sen = SENARYO[A.id](sc); sc.sen.temizle();
  if (A.genis) {
    const bas = () => { if (AV.istem) AV.istem.bas = true; };
    k.addEventListener('click', e => {
      const b = e.target.closest('button'), d = b?.dataset; if (!b) { if (e.target.closest('.sahne') && !AV.aktif) sc.oyna(); return; }
      if (d.sure) AV.sure = +d.sure; else if (d.kademe) AV.kademe = +d.kademe; else if ('hizli' in d) AV.hizli = !AV.hizli;
      else if ('av' in d) { if (AV.aktif) { AV.bitir = true; sc.durum('Son ağ çekiliyor'); } else sc.oyna(); return; }
      else if ('saldiri' in d) { sc.gen = sc.sen.saldiri(); sc.gen.next(); return; } else { bas(); return; }
      if (d.sure || d.kademe) sc.sifirla(); avPanelYaz();
    });
    addEventListener('keydown', e => { if (e.code === 'KeyF' && !e.repeat && !e.metaKey && !e.ctrlKey) bas(); });
    kap.addEventListener('contextmenu', e => { e.preventDefault(); bas(); });
  } else k.querySelector('[data-oyna]').onclick = () => sc.oyna();
  k.querySelector('[data-rakip]')?.addEventListener('click', () => sc.oyna(true));
  if (!A.genis) kap.onclick = e => { if (!e.target.closest('.satis')) sc.oyna(); };
  new IntersectionObserver(([g]) => { sc.gorunur = g.isIntersecting; }).observe(kap);
  return sc;
});

el('hepsi').onclick = () => sahneler.forEach(s => s.oyna());
el('ses').onclick = e => { sesAcik = !sesAcik; e.currentTarget.textContent = sesAcik ? 'Ses Açık' : 'Ses Kapalı'; e.currentTarget.setAttribute('aria-pressed', sesAcik); };
el('sat').onclick = () => {
  ses.baslat?.(); const sc = sahneler.at(-1), top = Object.entries(ambar).reduce((a, [t, n]) => a + n * BALIK[t].fiyat, 0); if (!top) return;
  altin += top; for (const t in ambar) ambar[t] = 0; cal('satinAl'); ambarYaz(); sc.ucur(sc.gemiler[0], `+${sayi(top)} Altın`, null, 'nadir');
};
ambarYaz(); avPanelYaz();
yelkenGorselleriHazir(() => { uzakYelkenOnbellegiTemizle(); for (const g of gemiler) uzakKaptanYelkenGuncelle(g.mesh, g.opt); });

// ---------------- Döngü ----------------
// Ekran kartı bağlantısı düşerse sahneler boş kalır; geri gelince sayfa baştan kurulur
document.addEventListener('webglcontextrestored', () => location.reload(), true);
function adim(dt) { T += dt; kare++; for (const s of sahneler) { for (let i = s.id === 'serpme' && AV.hizli && AV.sayiyor ? 10 : 1; i > 0; i--) s.adim(dt); s.yazilar(dt); } avHudYaz(); suEfektAdim(dt); fx.guncelle(dt, T, null); }
const ciz = () => { for (const s of sahneler) if (s.gorunur) s.ciz(); };
let son = performance.now();
requestAnimationFrame(function don(t) { const dt = sinir((t - son) / 1000, .001, .05); son = t; if (!window.__balik.dur) { adim(dt); ciz(); } requestAnimationFrame(don); });
// Deneme kolu: sahneleri kare beklemeden ileri sarar
window.__balik = { sahneler, ambar, AV, KADEMELER, beklenen, ilerlet(sn) { for (let i = 0; i < sn * 30; i++) adim(1 / 30); sahneler.forEach(s => s.ciz()); } };
