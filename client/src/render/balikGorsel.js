// Balık sürüleri, serpme ağ ve ağdaki balıklar. Kural bilmez; balikcilik.js olayları buraya çevirir.
// Her şey havuzludur: en fazla 3 sürü ve 4 ağ çizilir, kare başına yeni nesne üretilmez, boşta olan hiçbir şey çizilmez.
import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';
import { AG_KADEMELERI, BALIK, BALIK_TURLERI, UCUS } from '../../../shared/balik.js';
import { KAMERA_DONUS, KAMERA_YON } from './sahne.js';
import { doku, yumusakDoku } from './doku.js';

const R = Math.random, PI2 = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, yum = k => k * k * (3 - 2 * k);
const aciFark = a => Math.atan2(Math.sin(a), Math.cos(a));
const OLCEK = 1.45;                        // oyun kamerası önizlemeden uzaktır, balıklar seçilsin
const YUVA = 3, N = 26, MARTI = 5, SURU_R = 11;
const AG_SAYISI = 4, NU = 30, NV = 6, KURSUN = 22, IP = 12, TUTULAN = 48, AG_KARO = 3.4;
const TOPLA = 1, GETIR = 1.9;              // ağın büzülmesi + güverteye gelmesi = CEKIS

export function balikGorselKur(S) {
  const nesne = new THREE.Object3D(), v3 = new THREE.Vector3(), renk = new THREE.Color();
  const GIZLI = new THREE.Matrix4().makeScale(0, 0, 0);
  const KARE = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), KURE = new THREE.SphereGeometry(1, 8, 6);
  // Three r128'de aynı geometriyi paylaşan çoklu kopyalar birbirinin konumunu çizer; her birine kendi kopyası verilir
  const coklu = (geo, mat, n, sira) => {
    const m = new THREE.InstancedMesh(geo.clone(), mat, n); m.frustumCulled = false; m.visible = false; m.renderOrder = sira;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) m.setMatrixAt(i, GIZLI); S.add(m); return m;
  };
  let T = 0;

  // ---------------- Su sıçraması (halka + damla) ----------------
  const halkaDoku = doku(64, 64, g => { g.strokeStyle = '#fff'; g.lineWidth = 5; g.filter = 'blur(1.5px)'; g.beginPath(); g.arc(32, 32, 25, 0, PI2); g.stroke(); });
  const isikMat = map => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  function havuz(n, geo, map) {
    const m = coklu(geo, isikMat(map), n, 3), p = []; for (let i = 0; i < n; i++) { p.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, b: 0, l: 0, canli: false }); m.setColorAt(i, renk.setScalar(0)); }
    let sira = 0; return { m, p, son: 0, al() { const q = p[sira = (sira + 1) % n]; q.canli = true; this.son = T; return q; } };
  }
  const halkalar = havuz(72, KARE, halkaDoku), damlalar = havuz(150, new THREE.PlaneGeometry(1, 1), yumusakDoku);
  const HALKA_OMUR = .8, DAMLA_OMUR = .75;
  function sicra(x, z, b = 1) {
    const h = halkalar.al(); h.x = x; h.z = z; h.b = b * OLCEK; h.l = HALKA_OMUR;
    for (let i = 0, n = 4 + b * 2; i < n; i++) {
      const a = R() * PI2, s = (1 + R() * 2.4) * b * OLCEK, d = damlalar.al();
      d.x = x; d.y = .6; d.z = z; d.vx = Math.cos(a) * s; d.vy = (5 + R() * 6) * Math.sqrt(b); d.vz = Math.sin(a) * s; d.b = (.55 + R() * .5) * OLCEK; d.l = DAMLA_OMUR;
    }
  }
  function suAdim(dt) {
    halkalar.m.visible = T - halkalar.son < 1; damlalar.m.visible = T - damlalar.son < 1;
    if (halkalar.m.visible) {
      for (let i = 0; i < halkalar.p.length; i++) {
        const P = halkalar.p[i]; if (!P.canli) continue; P.l -= dt;
        if (P.l <= 0) { P.canli = false; halkalar.m.setMatrixAt(i, GIZLI); continue; }
        const k = P.l / HALKA_OMUR; nesne.position.set(P.x, dalga(P.x, P.z, T) + .5, P.z); nesne.rotation.set(0, 0, 0); nesne.scale.setScalar(P.b * (1.2 + 5.5 * (1 - k))); nesne.updateMatrix();
        halkalar.m.setMatrixAt(i, nesne.matrix); halkalar.m.setColorAt(i, renk.setScalar(.6 * k));
      }
      halkalar.m.instanceMatrix.needsUpdate = halkalar.m.instanceColor.needsUpdate = true;
    }
    if (damlalar.m.visible) {
      for (let i = 0; i < damlalar.p.length; i++) {
        const P = damlalar.p[i]; if (!P.canli) continue; P.l -= dt; P.vy -= 17 * dt; P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt;
        if (P.l <= 0 || P.y < 0) { P.canli = false; damlalar.m.setMatrixAt(i, GIZLI); continue; }
        nesne.position.set(P.x, P.y, P.z); nesne.quaternion.copy(KAMERA_DONUS); nesne.scale.setScalar(P.b); nesne.updateMatrix();
        damlalar.m.setMatrixAt(i, nesne.matrix); damlalar.m.setColorAt(i, renk.setScalar(.8 * P.l / DAMLA_OMUR));
      }
      damlalar.m.instanceMatrix.needsUpdate = damlalar.m.instanceColor.needsUpdate = true;
    }
  }

  // ---------------- Balık gövdesi: +x yönüne bakar, boyu 1 birim ----------------
  function balikGeo(B) {
    const poz = [], col = [], sirt = new THREE.Color(B.sirt), karin = new THREE.Color(B.karin), U = 9, M = 8, c = new THREE.Color();
    const nokta = (i, j) => { const k = i / U, a = j / M * PI2, s = Math.pow(Math.sin(Math.PI * Math.pow(k, .72)), .85); return [.5 - k * .82, Math.cos(a) * (.17 * s + .012), Math.sin(a) * (.095 * s + .01)]; };
    const ekle = (p, r) => { poz.push(...p); col.push(r.r, r.g, r.b); };
    for (let i = 0; i < U; i++) for (let j = 0; j < M; j++) {
      const a = nokta(i, j), b = nokta(i + 1, j), d = nokta(i + 1, j + 1), e = nokta(i, j + 1);
      for (const p of [a, b, d, a, d, e]) ekle(p, c.copy(karin).lerp(sirt, Math.max(0, Math.min(1, (p[1] + .03) * 14))));
    }
    const ucgen = (...p) => p.forEach(q => ekle(q, sirt));
    ucgen([-.28, 0, 0], [-.52, .19, 0], [-.43, 0, 0]); ucgen([-.28, 0, 0], [-.43, 0, 0], [-.52, -.19, 0]);
    ucgen([.12, .13, 0], [-.04, .27, 0], [-.12, .12, 0]); ucgen([0, -.13, 0], [-.1, -.22, 0], [-.13, -.11, 0]);
    if (B.kilic) { ucgen([.47, .022, 0], [.86, 0, 0], [.47, -.022, 0]); ucgen([.47, 0, .022], [.86, 0, 0], [.47, 0, -.022]); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals(); return g;
  }
  const balikMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .15, side: THREE.DoubleSide, emissive: 0x2c3a40, emissiveIntensity: .25 });
  const geolar = {}; for (const t of BALIK_TURLERI) geolar[t] = balikGeo(BALIK[t]);

  // ---------------- Sürüler ----------------
  const siluetDoku = doku(128, 64, g => {
    g.fillStyle = '#fff'; g.filter = 'blur(2px)';
    g.beginPath(); g.moveTo(120, 32); g.quadraticCurveTo(84, 10, 34, 29); g.lineTo(8, 14); g.quadraticCurveTo(18, 32, 8, 50); g.lineTo(34, 35); g.quadraticCurveTo(84, 54, 120, 32); g.fill();
  });
  const martiDoku = doku(64, 64, g => { g.strokeStyle = '#fcfaf2'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(8, 36); g.quadraticCurveTo(20, 18, 32, 32); g.quadraticCurveTo(44, 18, 56, 36); g.stroke(); });
  const alt = coklu(KARE, new THREE.MeshBasicMaterial({ map: siluetDoku, color: 0x052a38, transparent: true, opacity: .66, depthWrite: false }), YUVA * N, 1);
  const ust = coklu(geolar.sardalya, balikMat, YUVA * N, 0); ust.castShadow = true;
  const kus = coklu(KARE, new THREE.MeshBasicMaterial({ map: martiDoku, transparent: true, depthWrite: false, opacity: .95 }), YUVA * MARTI, 6);
  // Balık durumu: 0 yok · 1 sürüyle yüzüyor
  const yuvalar = Array.from({ length: YUVA }, () => ({
    id: 0, x: 0, z: 0, mx: 0, mz: 0, telas: 0, dagil: 0, // mx, mz: martıların süzülerek izlediği merkez
    balik: Array.from({ length: N }, (_, i) => ({ d: 0, a: 0, k: Math.sqrt((i + .5) / N), yon: i % 7 ? 1 : -1, hz: .34 + R() * .22, faz: R() * 9, zip: 0, x: 0, z: 0, h: 0 }))
  }));
  const boyS = BALIK.sardalya.boy * OLCEK;
  function yuvaGizle(y) {
    const o = yuvalar.indexOf(y); y.id = 0;
    for (let i = 0; i < N; i++) { alt.setMatrixAt(o * N + i, GIZLI); ust.setMatrixAt(o * N + i, GIZLI); }
    for (let i = 0; i < MARTI; i++) kus.setMatrixAt(o * MARTI + i, GIZLI);
    alt.instanceMatrix.needsUpdate = ust.instanceMatrix.needsUpdate = kus.instanceMatrix.needsUpdate = true;
  }
  const yuvaBul = id => { for (const y of yuvalar) if (y.id === id && id) return y; return null; };
  let suruT = -1;
  /** liste: [{id,x,z}] — yalnız görüş içindeki en yakın 3 sürü yuvaya girer */
  function surulereBak(liste, px, pz, gorus) {
    if (T - suruT < .4 && T >= suruT) return; suruT = T;
    for (const y of yuvalar) {
      if (!y.id) continue;
      const s = liste.find(q => q.id === y.id);
      if (!s) { if (!y.dagil) y.dagil = 1e-3; continue; } // sürü tükendi: balıklar dağılır
      y.x = s.x; y.z = s.z;
      if (Math.hypot(s.x - px, s.z - pz) > gorus + 20) yuvaGizle(y);
    }
    for (const s of liste) {
      if (yuvaBul(s.id) || Math.hypot(s.x - px, s.z - pz) > gorus) continue;
      const y = yuvalar.find(q => !q.id); if (!y) break;
      y.id = s.id; y.x = y.mx = s.x; y.z = y.mz = s.z; y.telas = y.dagil = 0;
      for (const f of y.balik) { f.d = 1; f.zip = 0; f.a = R() * PI2; f.x = s.x + Math.cos(f.a) * f.k * SURU_R; f.z = s.z + Math.sin(f.a) * f.k * SURU_R; }
    }
  }
  function suruAdim(dt) {
    let var_ = false;
    for (let o = 0; o < YUVA; o++) {
      const y = yuvalar[o]; if (!y.id) continue; var_ = true;
      if (y.dagil && (y.dagil += dt) > 2.4) { yuvaGizle(y); continue; }
      let canli = 0; const r = SURU_R * (1 + y.dagil * 2.2), hiz = 6 + (y.telas + (y.dagil ? 1.2 : 0)) * 8;
      for (let i = 0; i < N; i++) {
        const f = y.balik[i], ix = o * N + i;
        if (!f.d) { alt.setMatrixAt(ix, GIZLI); ust.setMatrixAt(ix, GIZLI); continue; }
        canli++;
        f.a += f.yon * f.hz * (1 + y.telas * 1.6) * dt;
        const rr = r * (f.k + Math.sin(T * .7 + f.faz) * .12), dx = y.x + Math.cos(f.a) * rr - f.x, dz = y.z + Math.sin(f.a) * rr - f.z, u = Math.hypot(dx, dz), ad = Math.min(u, hiz * dt);
        if (u > .01) { f.x += dx / u * ad; f.z += dz / u * ad; f.h += aciFark(Math.atan2(-dz, dx) - f.h) * Math.min(1, dt * 7); }
        if (!f.zip && !y.dagil && R() < dt * (.07 + y.telas * .25)) { f.zip = 1e-4; sicra(f.x, f.z, .5); }
        const yy = dalga(f.x, f.z, T); nesne.rotation.order = 'YZX';
        if (f.zip) {
          f.zip += dt / .85; const k = Math.min(1, f.zip); f.x += Math.cos(f.h) * 5 * dt; f.z -= Math.sin(f.h) * 5 * dt;
          nesne.position.set(f.x, yy + .5 + Math.sin(k * Math.PI) * 5, f.z); nesne.rotation.set(.5, f.h, Math.cos(k * Math.PI) * 1.05); nesne.scale.setScalar(boyS); nesne.updateMatrix();
          ust.setMatrixAt(ix, nesne.matrix); alt.setMatrixAt(ix, GIZLI);
          if (f.zip >= 1) { f.zip = 0; sicra(f.x, f.z, .65); }
        } else {
          const b = boyS * 1.15 * (y.dagil ? Math.max(0, 1 - y.dagil / 2.4) : 1);
          nesne.position.set(f.x, yy + .25, f.z); nesne.rotation.set(0, f.h + Math.sin(T * 8 + f.faz) * .13, 0); nesne.scale.set(b, 1, b * .55); nesne.updateMatrix();
          alt.setMatrixAt(ix, nesne.matrix); ust.setMatrixAt(ix, GIZLI);
        }
        nesne.rotation.order = 'XYZ';
      }
      const suz = 1 - Math.exp(-.9 * dt); y.mx += (y.x - y.mx) * suz; y.mz += (y.z - y.mz) * suz;
      for (let i = 0; i < MARTI; i++) {
        const a = T * (.55 + i * .07) + i * 1.9, rr = SURU_R * (.7 + i * .16), kanat = .65 + .35 * Math.sin(T * 7 + i * 2);
        nesne.position.set(y.mx + Math.cos(a) * rr, 13 + Math.sin(T * .9 + i) * 2.4, y.mz + Math.sin(a) * rr - 6); nesne.rotation.set(0, Math.sin(a) * .35, 0); nesne.scale.set(6, 1, 6 * kanat); nesne.updateMatrix();
        kus.setMatrixAt(o * MARTI + i, canli > 2 && !y.dagil ? nesne.matrix : GIZLI);
      }
    }
    if (alt.visible || var_) { alt.visible = ust.visible = kus.visible = var_; alt.instanceMatrix.needsUpdate = ust.instanceMatrix.needsUpdate = kus.instanceMatrix.needsUpdate = true; }
  }

  // ---------------- Ağlar ----------------
  // Desen yalnız saydamlıktır: renkli dokuda boş gözler uzaktan siyah karışıp ağı karartıyordu
  const IP_RENK = new THREE.Color('#f4e7c3');
  const agDoku = doku(128, 128, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); g.lineWidth = 9; g.strokeStyle = '#fff';
    for (let i = -2; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 128, 128); g.moveTo(i * 64, 0); g.lineTo(i * 64 - 128, 128); g.stroke(); }
    g.fillStyle = '#fff'; for (let y = 0; y <= 128; y += 32) for (let x = (y / 32) % 2 * 32; x <= 128; x += 64) { g.beginPath(); g.arc(x, y, 7, 0, PI2); g.fill(); }
  });
  agDoku.wrapS = agDoku.wrapT = THREE.RepeatWrapping;
  const ipMat = new THREE.MeshBasicMaterial({ color: 0xd9c493, side: THREE.DoubleSide });
  const gIleri = (s, i, yan) => s.x + Math.cos(s.h) * i + Math.sin(s.h) * yan, gYan = (s, i, yan) => s.z - Math.sin(s.h) * i + Math.cos(s.h) * yan;
  function agYap() {
    const g = new THREE.BufferGeometry(), p = new Float32Array((NU + 1) * (NV + 1) * 3), uv = new Float32Array((NU + 1) * (NV + 1) * 2), ix = [];
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ alphaMap: agDoku, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; S.add(m);
    const kursun = coklu(KURE, new THREE.MeshStandardMaterial({ roughness: .5, metalness: .4 }), KURSUN, 0);
    const ig = new THREE.BufferGeometry(), ip = new Float32Array(IP * 6), iix = [];
    for (let i = 0; i < IP - 1; i++) iix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    ig.setAttribute('position', new THREE.BufferAttribute(ip, 3)); ig.setIndex(iix);
    const im = new THREE.Mesh(ig, ipMat); im.frustumCulled = false; im.visible = false; S.add(im);
    // durum: '' boş · ucus · suda · topla · getir
    return { m, g, p, uv, kursun, im, ig, ip, durum: '', t: 0, sahip: '', s: null, suru: 0, yan: 1, R: 8, hx: 0, hz: 0, bx: 0, by: 0, bz: 0, x: 0, y: 0, z: 0, r: 1, don: 0, kub: 0, gerginlik: 0 };
  }
  const aglar = Array.from({ length: AG_SAYISI }, agYap);
  const agBul = sahip => { for (const A of aglar) if (A.durum && A.sahip === sahip) return A; return null; };
  function agCiz(A) {
    const suda = A.durum !== 'ucus', { p, uv } = A; let k = 0;
    for (let i = 0; i <= NU; i++) {
      const a = i / NU * PI2 + A.don, c = Math.cos(a), s = Math.sin(a);
      for (let j = 0; j <= NV; j++, k++) {
        const v = j / NV, x = A.x + c * A.r * v, z = A.z + s * A.r * v;
        p[k * 3] = x; p[k * 3 + 1] = A.y + (suda ? dalga(x, z, T) + .55 : 0) + A.kub * (1 - v * v); p[k * 3 + 2] = z;
        uv[k * 2] = c * v * A.R / AG_KARO; uv[k * 2 + 1] = s * v * A.R / AG_KARO;
      }
    }
    A.g.attributes.position.needsUpdate = A.g.attributes.uv.needsUpdate = true;
    for (let i = 0; i < KURSUN; i++) {
      const a = i / KURSUN * PI2 + A.don, x = A.x + Math.cos(a) * A.r, z = A.z + Math.sin(a) * A.r;
      nesne.position.set(x, A.y + (suda ? dalga(x, z, T) + .55 : 0), z); nesne.rotation.set(0, 0, 0); nesne.scale.setScalar(.5); nesne.updateMatrix(); A.kursun.setMatrixAt(i, nesne.matrix);
    }
    A.kursun.instanceMatrix.needsUpdate = true;
    // Gemiden ağın tepesine sarkan ip
    const s = A.s, x0 = gIleri(s, 4, A.yan * 2.2), y0 = dalga(s.x, s.z, T) + 5, z0 = gYan(s, 4, A.yan * 2.2), x1 = A.x, y1 = A.y + A.kub + (suda ? dalga(A.x, A.z, T) : 0) + .7, z1 = A.z;
    for (let i = 0; i < IP; i++) {
      const q = i / (IP - 1);
      v3.set(x1 - x0, y1 - y0 - Math.cos(q * Math.PI) * 4, z1 - z0).cross(KAMERA_YON).normalize().multiplyScalar(.2);
      const x = mix(x0, x1, q), y = mix(y0, y1, q) - Math.sin(q * Math.PI) * 1.2, z = mix(z0, z1, q), n = i * 6;
      A.ip[n] = x + v3.x; A.ip[n + 1] = y + v3.y; A.ip[n + 2] = z + v3.z; A.ip[n + 3] = x - v3.x; A.ip[n + 4] = y - v3.y; A.ip[n + 5] = z - v3.z;
    }
    A.ig.attributes.position.needsUpdate = true;
  }
  function agKapat(A) {
    A.m.visible = A.kursun.visible = A.im.visible = false; A.durum = ''; A.s = null;
    for (const f of tutulan) if (f.ag === A) f.ag = null;
    const y = yuvaBul(A.suru); if (y) y.telas = 0;
  }
  function agAdim(dt) {
    for (const A of aglar) {
      if (!A.durum) continue; A.t += dt;
      if (A.durum === 'ucus') {
        const k = Math.min(1, A.t / UCUS); A.x = mix(A.bx, A.hx, k); A.z = mix(A.bz, A.hz, k); A.y = mix(A.by, .4, k) + Math.sin(k * Math.PI) * 13; A.r = 1 + (A.R - 1) * yum(k); A.don = k * 3.4; A.kub = 2.6;
        if (k >= 1) {
          A.durum = 'suda'; A.t = 0; A.y = 0; for (let i = 0; i < 10; i++) sicra(A.x + Math.cos(i / 10 * PI2) * A.r, A.z + Math.sin(i / 10 * PI2) * A.r, .8);
          const y = yuvaBul(A.suru); if (y) y.telas = .6; A.dustu?.();
        }
      } else if (A.durum === 'suda') {
        if (A.t > 90 && A.sahip !== 'ben') { agKapat(A); continue; } // sahibi görüşten çıkmış, bitiş haberi gelmemiş
        const d = Math.min(1, A.t / 1.1), g = A.gerginlik * .6; A.kub = 2.6 * (1 - d) + .6; A.m.material.opacity = mix(.95, .74, d);
        A.x = A.hx + Math.sin(T * 27) * g; A.z = A.hz + Math.cos(T * 23) * g;
        if (A.gerginlik && R() < dt * (A.gerginlik > .5 ? 20 : 4)) sicra(A.x + (R() - .5) * A.r, A.z + (R() - .5) * A.r, .9);
      } else if (A.durum === 'topla') {
        const k = Math.min(1, A.t / TOPLA); A.r = mix(A.R, Math.max(4, A.R * .38), yum(k)); A.kub = .6 + k * 1.2; A.m.material.opacity = .95;
        if (k >= 1) { A.durum = 'getir'; A.t = 0; A.hx = A.x; A.hz = A.z; }
      } else {
        const k = Math.min(1, A.t / GETIR), e = yum(k); A.x = mix(A.hx, gIleri(A.s, 4, A.yan * 4), e); A.z = mix(A.hz, gYan(A.s, 4, A.yan * 4), e); A.y = k > .75 ? (k - .75) * 20 : 0;
        if (R() < dt * 14) sicra(A.x, A.z, .45);
        if (k >= 1) { agKapat(A); continue; }
      }
      agCiz(A);
    }
  }

  // ---------------- Ağdaki balıklar ----------------
  const tutulan = Array.from({ length: TUTULAN }, () => ({ ag: null, tur: '', a: 0, m: 0, x: 0, z: 0, h: 0, faz: 0, ust: 0 }));
  const turMesh = {}; for (const t of BALIK_TURLERI) { turMesh[t] = coklu(geolar[t], balikMat, TUTULAN, 0); turMesh[t].castShadow = true; }
  function balikGir(A, tur) {
    const f = tutulan.find(q => !q.ag); if (!f) return;
    f.ag = A; f.tur = tur; f.a = R() * PI2; f.m = .2 + R() * .45; f.faz = R() * 9; f.h = R() * PI2; f.ust = 0; f.x = A.x; f.z = A.z;
    const y = yuvaBul(A.suru); let en = 1e9, s = null;
    if (y) for (const q of y.balik) { const u = q.d ? Math.hypot(q.x - A.x, q.z - A.z) : 1e9; if (u < en) { en = u; s = q; } }
    if (s) { s.d = 0; f.x = s.x; f.z = s.z; }
    sicra(A.x + (R() - .5) * A.r, A.z + (R() - .5) * A.r, .7);
  }
  const sayac = {};
  function tutulanAdim(dt) {
    for (const t of BALIK_TURLERI) sayac[t] = 0;
    for (const f of tutulan) {
      const A = f.ag; if (!A) continue;
      const k = 1 - Math.exp(-9 * dt); f.x += (A.x + Math.cos(f.a) * A.r * f.m - f.x) * k; f.z += (A.z + Math.sin(f.a) * A.r * f.m - f.z) * k;
      f.ust = Math.min(1, f.ust + dt * 4); f.h += Math.sin(T * 5 + f.faz) * dt * 2.4;
      nesne.rotation.order = 'YZX'; nesne.position.set(f.x, A.y + dalga(f.x, f.z, T) + 1 + Math.abs(Math.sin(T * 8 + f.faz)) * .6, f.z);
      nesne.rotation.set(Math.PI / 2 + Math.sin(T * 13 + f.faz * 3) * .55, f.h, 0); nesne.scale.setScalar(BALIK[f.tur].boy * (f.tur === 'kilic' ? 1.15 : OLCEK) * f.ust); nesne.updateMatrix(); nesne.rotation.order = 'XYZ';
      turMesh[f.tur].setMatrixAt(sayac[f.tur]++, nesne.matrix);
    }
    for (const t of BALIK_TURLERI) { const m = turMesh[t]; m.visible = sayac[t] > 0; if (m.visible) { m.count = sayac[t]; m.instanceMatrix.needsUpdate = true; } }
  }

  return {
    sicra,
    /** s: geminin canlı durumu (x, z, h) · dustu: ağ suya değince */
    at(sahip, s, x, z, kademe, suruId, dustu) {
      let A = agBul(sahip); if (A) agKapat(A); else A = aglar.find(q => !q.durum); if (!A) return;
      const K = AG_KADEMELERI[kademe] || AG_KADEMELERI[0];
      A.sahip = sahip; A.s = s; A.suru = suruId || 0; A.R = K.r; A.hx = x; A.hz = z; A.t = 0; A.durum = 'ucus'; A.gerginlik = 0; A.dustu = dustu;
      A.yan = Math.sign((x - s.x) * Math.sin(s.h) + (z - s.z) * Math.cos(s.h)) || 1;
      A.bx = gIleri(s, 4, A.yan * 2); A.by = 6; A.bz = gYan(s, 4, A.yan * 2);
      A.m.material.color.set(K.renk).multiply(IP_RENK); A.m.material.opacity = .95; A.kursun.material.color.set(K.agirlik); A.x = A.bx; A.y = A.by; A.z = A.bz; A.r = 1; A.kub = 2.6; agCiz(A);
      A.m.visible = A.kursun.visible = A.im.visible = true;
    },
    girdi(sahip, tur) { const A = agBul(sahip); if (A) balikGir(A, tur); },
    gerginlik(sahip, v) { const A = agBul(sahip); if (A) A.gerginlik = v; },
    cek(sahip) { const A = agBul(sahip); if (!A || A.durum === 'topla' || A.durum === 'getir') return; if (A.durum === 'ucus') { agKapat(A); return; } A.durum = 'topla'; A.t = 0; A.gerginlik = 0; },
    /** Ağı denizden kaldırır; güverteye gelmekte olan ağ, zorla istenmedikçe yolunu tamamlar */
    birak(sahip, zorla) { const A = agBul(sahip); if (!A || (!zorla && (A.durum === 'topla' || A.durum === 'getir'))) return; if (A.durum !== 'ucus') sicra(A.x, A.z, 1.2); agKapat(A); },
    /** Sürüyü oranına kadar yeniden doldurur; av ilerledikçe sürü seyrelir */
    suruDoldur(id, oran) {
      const y = yuvaBul(id); if (!y) return; let n = 0; for (const f of y.balik) n += f.d; const h = Math.ceil(N * oran);
      for (const f of y.balik) if (!f.d && n < h) { n++; f.d = 1; f.zip = 0; f.x = y.x + Math.cos(f.a) * SURU_R * 1.7; f.z = y.z + Math.sin(f.a) * SURU_R * 1.7; }
    },
    temizle() { for (const A of aglar) if (A.durum) agKapat(A); for (const y of yuvalar) if (y.id) yuvaGizle(y); suruT = -1; },
    guncelle(dt, t, liste, px, pz, gorus) { T = t; surulereBak(liste, px, pz, gorus); suruAdim(dt); agAdim(dt); tutulanAdim(dt); suAdim(dt); },
    get durum() { return { yuva: yuvalar.filter(y => y.id).map(y => y.id), ag: aglar.filter(A => A.durum).map(A => [A.sahip, A.durum]), tutulan: tutulan.filter(f => f.ag).length }; }
  };
}
