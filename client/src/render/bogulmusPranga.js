// BOĞULMUŞ FİLO — AAA 3B DÖVME ABİS PRANGASI, 3 PENÇELİ ZIPKIN & GÖVDE SARGI SİSTEMİ
// • Gerçek 3B ortası destekli savaş gemisi çapa zinciri (stud-link anchor chain · 1 InstancedMesh · Zero-GC)
// • 3 pençeli tırtıklı abis zıpkınları & lanetli gemi borda demir loça ağızları
// • Oyuncu gemisinin gövdesini mengene gibi saran 3 kuşak 3B demir pranga + dikenli borda kelepçeleri
// • 4 aşamalı fizik: Balistik fırlatma -> 5sn ağır catenary sarkma & deniz yarma -> Tam kilit -> Çözülme/dalış
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { dalga } from '../../../shared/sim.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const qst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };

function duzle(g) {
  const d = g.index ? g.toNonIndexed() : g;
  for (const ad of Object.keys(d.attributes)) {
    if (!['position', 'normal', 'color'].includes(ad)) d.deleteAttribute(ad);
  }
  return d;
}

function renkEkle(g, fn) {
  const p = g.attributes.position;
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const v = typeof fn === 'number' ? fn : fn(p.getX(i), p.getY(i), p.getZ(i));
    c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = v;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

// =============================================================================
// 1. GERÇEK 3B ORTASI DESTEKLİ DÖVME ÇAPA ZİNCİRİ HALKASI (STUD-LINK ANCHOR CHAIN)
// Dış boy: 1.46m (x: ±0.73), dış en: 0.90m (y: ±0.45), kol yarıçapı: 0.15m.
// Orta boşluk hem yakın çekimde hem 55° harita kamerasında net okunur; 90° geçmeli adım: 0.88m.
// =============================================================================
function studHalkaGeoYap() {
  const aIn = 0.58; // merkez eğri X yarı ekseni -> dış = 0.58 + 0.15 = 0.73m (boy 1.46m)
  const bIn = 0.30; // merkez eğri Y yarı ekseni -> dış = 0.30 + 0.15 = 0.45m (en 0.90m)
  const rBar = 0.15;
  const nU = 12;    // oval halka boyunca 12 dövme yüzey segmenti
  const nV = 6;     // altıgen dövme demir kesit

  const pos = [];
  const col = [];
  const idx = [];

  for (let i = 0; i <= nU; i++) {
    const th = (i / nU) * Math.PI * 2;
    const cT = Math.cos(th), sT = Math.sin(th);
    const cx = aIn * cT;
    const cy = bIn * sT;

    // Oval teğet ve dışa bakan normal (XY düzleminde)
    let tx = -aIn * sT, ty = bIn * cT;
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    const nx = ty, ny = -tx; // (aIn*cos, bIn*sin) yönünde dışa bakar

    // Uç temas noktalarında (|cT| yüksek) hafif oyuk gölgesi (komşu halka geçme derinliği)
    const ucG = 1.0 - 0.24 * Math.pow(Math.abs(cT), 3.0);

    for (let j = 0; j <= nV; j++) {
      const ph = (j / nV) * Math.PI * 2;
      const cP = Math.cos(ph), sP = Math.sin(ph);
      const px = cx + nx * (rBar * cP);
      const py = cy + ny * (rBar * cP);
      const pz = rBar * sP;
      pos.push(px, py, pz);

      // İç yüzeye (cP < 0) koyu AO, dış sırta (cP > 0) parlak metalik vurgu
      const ao = lerp(0.42, 1.04, cP * 0.5 + 0.5) * ucG;
      col.push(ao, ao, ao);
    }
  }

  for (let i = 0; i < nU; i++) {
    for (let j = 0; j < nV; j++) {
      const a = i * (nV + 1) + j;
      const b = a + 1;
      const c = (i + 1) * (nV + 1) + j;
      const d = c + 1;
      // Dışa bakan saat-yönü-tersi sarım
      idx.push(a, c, b, b, c, d);
    }
  }

  const halka = new THREE.BufferGeometry();
  halka.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  halka.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  halka.setIndex(idx);
  halka.computeVertexNormals();

  // Orta destek çubuğu (stud) — gerçek savaş gemisi çapa zinciri imzası
  const stud = new THREE.CylinderGeometry(0.105, 0.105, 0.58, 6, 1);
  renkEkle(stud, (_, y) => lerp(0.88, 0.44, clamp(Math.abs(y) / 0.29)));

  const birlesik = mergeGeometries([duzle(halka), duzle(stud)], false);
  halka.dispose();
  stud.dispose();
  return birlesik;
}

// =============================================================================
// 2. 3 PENÇELİ TIRTIKLI ABİS ZIPKINI & BORDA DEMİR LOÇA AĞZI
// Yerel +X yönü: zıpkın ucu (+1.38m), arka zincir bağlama mapası (-1.22m).
// =============================================================================
function zipkinGeoYap() {
  const demirParcalar = [];

  // Sekizgen dövme demir ana şaft
  const saft = new THREE.CylinderGeometry(0.145, 0.20, 2.05, 8);
  saft.rotateZ(-Math.PI / 2);
  saft.translate(-0.08, 0, 0);
  demirParcalar.push(renkEkle(saft, x => lerp(0.68, 0.96, clamp((x + 1.1) / 2.1))));

  // Zırh delici dörtgen piramit mızrak ucu
  const uc = new THREE.ConeGeometry(0.32, 0.98, 4);
  uc.rotateZ(-Math.PI / 2);
  uc.rotateX(Math.PI / 4);
  uc.translate(1.26, 0, 0);
  demirParcalar.push(renkEkle(uc, x => lerp(0.75, 1.08, clamp((x - 0.78) / 0.96))));

  // Zıpkın boyun bileziği (ağır dövme çember)
  const bilezik = new THREE.TorusGeometry(0.28, 0.085, 5, 8);
  bilezik.rotateY(Math.PI / 2);
  bilezik.translate(0.62, 0, 0);
  demirParcalar.push(renkEkle(bilezik, 0.92));

  // Arka zincir bağlama mapa halkası (ilk zincir halkası doğrudan buraya geçer)
  const mapa = new THREE.TorusGeometry(0.29, 0.095, 5, 8);
  mapa.translate(-1.24, 0, 0);
  demirParcalar.push(renkEkle(mapa, 0.85));

  // 120° açılı 3 geriye kıvrık tırtıklı Leviathan pençe kancası
  for (let k = 0; k < 3; k++) {
    const aci = (k / 3) * Math.PI * 2 + Math.PI / 6;
    const egri = new THREE.CatmullRomCurve3([
      V(0.72, 0.14, 0),
      V(0.35, 0.56, 0),
      V(-0.18, 0.82, 0),
      V(-0.68, 0.64, 0)
    ]);
    const kol = new THREE.TubeGeometry(egri, 7, 0.105, 5, false);
    // Kanca ucuna doğru sivrilt
    const p = kol.attributes.position;
    const o = V(0, 0, 0);
    for (let i = 0; i <= 7; i++) {
      const u = i / 7;
      egri.getPointAt(u, o);
      const rSc = lerp(1.18, 0.24, u * u);
      for (let j = 0; j <= 5; j++) {
        const idxV = i * 6 + j;
        p.setXYZ(
          idxV,
          o.x + (p.getX(idxV) - o.x) * rSc,
          o.y + (p.getY(idxV) - o.y) * rSc,
          o.z + (p.getZ(idxV) - o.z) * rSc
        );
      }
    }
    kol.computeVertexNormals();
    kol.rotateX(aci);
    demirParcalar.push(renkEkle(kol, 0.94));

    // İç kısımda küçük ikincil tırtık dişi
    const dis = new THREE.ConeGeometry(0.11, 0.34, 4);
    dis.rotateZ(Math.PI * 0.72);
    dis.translate(-0.10, 0.58, 0);
    dis.rotateX(aci);
    demirParcalar.push(renkEkle(dis, 0.80));
  }

  const demirGeo = mergeGeometries(demirParcalar.map(duzle), false);
  demirParcalar.forEach(g => g.dispose());

  // Şaft içinde ince abis rün kor yarığı (asla dev neon küre değil, dar metal yarık!)
  const runGeo = new THREE.BoxGeometry(1.05, 0.11, 0.33);
  runGeo.translate(0.06, 0, 0);

  return { demirGeo, runGeo };
}

function locaGeoYap() {
  // Lanetli geminin bordasında zincirin çıktığı ağır perçinli demir loça halkası
  const dis = new THREE.TorusGeometry(0.56, 0.16, 6, 10);
  const ic = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 10);
  ic.rotateX(Math.PI / 2);
  renkEkle(dis, 0.94);
  renkEkle(ic, 0.28);
  const g = mergeGeometries([duzle(dis), duzle(ic)], false);
  dis.dispose();
  ic.dispose();
  return g;
}

// =============================================================================
// 3. AAA ISLAK DÖVME DEMİR PBR MALZEMESİ (LinearSRGBColorSpace + NoToneMapping UYUMLU)
// AdditiveBlending YASAK! %90 ağır koyu ıslak dövme demir + gerçekçi ayna/güneş çeliği
// + kontrollü abis kenar yansıması & gerilim rün nabzı.
// =============================================================================
function demirMalzemeYap(ruhHex, { instanced = false, tutmaBolgesi = false } = {}) {
  const uRuh = { value: new THREE.Color(ruhHex) };
  const uGerilim = { value: 0.0 };
  const uKilitFlaş = { value: 0.0 };
  const uTutma = { value: tutmaBolgesi ? 1.0 : 0.0 };

  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4a6275'), // doğrusal uzayda koyu oksitli ıslak dövme demir
    roughness: 0.34,
    metalness: 0.84,
    vertexColors: true
  });

  mat.onBeforeCompile = s => {
    s.uniforms.uPrangaRuh = uRuh;
    s.uniforms.uPrangaGerilim = uGerilim;
    s.uniforms.uPrangaKilit = uKilitFlaş;
    s.uniforms.uPrangaTutma = uTutma;

    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPrangaWPos;\nvarying float vPrangaNabiz;')
      .replace('#include <worldpos_vertex>', `
        #include <worldpos_vertex>
        vec4 _pw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          _pw = instanceMatrix * _pw;
        #endif
        vPrangaWPos = (modelMatrix * _pw).xyz;
        #ifdef USE_INSTANCING_COLOR
          vPrangaNabiz = clamp((instanceColor.b - instanceColor.r) * 1.25, 0.0, 1.0);
        #else
          vPrangaNabiz = 0.0;
        #endif
      `);

    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uPrangaRuh;\nuniform float uPrangaGerilim, uPrangaKilit, uPrangaTutma;\nvarying vec3 vPrangaWPos;\nvarying float vPrangaNabiz;')
      .replace('#include <opaque_fragment>', `
        vec3 pN = normalize(inverseTransformDirection(normal, viewMatrix));
        vec3 pV = isOrthographic
          ? normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))
          : normalize(cameraPosition - vPrangaWPos);
        vec3 pR = reflect(-pV, pN);
        vec3 pL1 = normalize(vec3(-0.52, 0.80, 0.42));
        vec3 pL2 = normalize(vec3(0.55, 0.50, -0.66));

        float pNdotV = max(dot(pN, pV), 0.0);
        float pFres = pow(1.0 - pNdotV, 3.0);

        // Islak fırtına göğü ve derin deniz çelik yansıması (uzun zincir gövdesi ağır koyu ıslak demir!)
        vec3 pGok = mix(vec3(0.36, 0.50, 0.60), vec3(0.12, 0.22, 0.30), smoothstep(0.05, 0.9, pR.y));
        vec3 pDeniz = mix(vec3(0.06, 0.16, 0.22), vec3(0.015, 0.04, 0.07), smoothstep(-0.04, -0.7, pR.y));
        vec3 pCevre = mix(pDeniz, pGok, smoothstep(-0.18, 0.18, pR.y));

        float pSpec1 = pow(max(dot(pR, pL1), 0.0), 32.0) * 0.72 + pow(max(dot(pR, pL1), 0.0), 140.0) * 1.15;
        float pSpec2 = pow(max(dot(pR, pL2), 0.0), 22.0) * 0.52;
        outgoingLight += (pCevre * 0.52 + vec3(0.78, 0.88, 0.96) * pSpec1 + uPrangaRuh * pSpec2 * (0.04 + 0.55 * max(vPrangaNabiz, uPrangaTutma))) * metalnessFactor;

        // Dış zincir gövdesi ağır koyu ıslak demir kalır; YALNIZCA oyuncuyu tutan kısım güçlü parlak abis turkuazı parlar!
        float lokalParla = max(vPrangaNabiz, uPrangaTutma * (0.68 + 0.32 * uPrangaGerilim));
        float disRim = 0.012 * pFres;
        float tutmaParlak = pow(lokalParla, 1.15) * (1.55 + 1.15 * uPrangaGerilim + 0.95 * uPrangaKilit) * (0.62 + 0.38 * pFres);
        vec3 icCekirdek = vec3(0.68, 0.98, 1.0) * pow(lokalParla, 2.3) * (0.72 + 0.45 * uPrangaGerilim + 0.55 * uPrangaKilit);
        outgoingLight += uPrangaRuh * (disRim + tutmaParlak) + icCekirdek;
        #include <opaque_fragment>
      `);
  };

  mat.customProgramCacheKey = () => instanced ? 'bogulmus_pranga_demir_inst_v2' : (tutmaBolgesi ? 'bogulmus_pranga_demir_tutma_v2' : 'bogulmus_pranga_demir_v2');
  mat.userData.uRuh = uRuh;
  mat.userData.uGerilim = uGerilim;
  mat.userData.uKilitFlaş = uKilitFlaş;
  return mat;
}

// =============================================================================
// 4. OYUNCU GEMİSİNİ MENGENE GİBİ SARAN 3B GÖVDE SARGI PRANGALARI
// oyuncuKok yerel uzayında kurulur -> geminin 0.78 ölçeği ve gemiPoz yalpasıyla %100 kilitli!
// =============================================================================
function govdeSargiKur(oyuncuKok, demirMat, runMat, kutu) {
  const grup = new THREE.Group();
  grup.name = 'oyuncu_govde_sargi_pranga';
  grup.visible = false;

  const xMin = kutu.min.x, xMax = kutu.max.x;
  const zMax = kutu.max.z;
  const ySu = 0.28;
  const yKup = Math.min(kutu.max.y * 0.64, 4.4);
  const yGuv = yKup - 0.58;

  const parcalar = [];
  const runParcalar = [];
  const halkaTemel = new THREE.TorusGeometry(0.24, 0.086, 5, 8);
  const _t = V(0, 0, 0), _p = V(0, 0, 0), _ref = V(1, 0, 0);
  const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m4 = new THREE.Matrix4();

  function egriyeZincirEkle(noktalar, adim = 0.34) {
    const c = new THREE.CatmullRomCurve3(noktalar, false);
    const boy = c.getLength();
    const n = Math.max(4, Math.round(boy / adim));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      c.getPointAt(u, _p);
      c.getTangentAt(u, _t).normalize();
      _q1.setFromUnitVectors(_ref, _t);
      _q2.setFromAxisAngle(_t, (i & 1) * (Math.PI * 0.5) + 0.2);
      _m4.compose(_p, _q2.multiply(_q1), V(1.38, 0.86, 0.86));
      const g = halkaTemel.clone();
      g.applyMatrix4(_m4);
      parcalar.push(renkEkle(duzle(g), (i & 1) ? 0.94 : 0.78));
    }
  }

  // 3 ana enine kuşak: kıç-orta, orta-gövde ve pruva-orta (direkleri temizce atlar)
  const kusakOranlar = [0.29, 0.52, 0.73];
  const enOranlar = [0.92, 1.02, 0.86];

  kusakOranlar.forEach((f, idx) => {
    const x = lerp(xMin, xMax, f);
    const zB = zMax * enOranlar[idx] * 0.98;
    const zUst = zB * 0.92;
    const yK = yKup + (idx === 0 ? 0.55 : idx === 2 ? 0.32 : 0.0);
    const yD = yGuv + (idx === 0 ? 0.35 : idx === 2 ? 0.22 : 0.0);

    // İskele su hattından yukarı küpeşteye -> güverte üstünden çapraz -> sancak küpeşteye -> sancak su hattına
    egriyeZincirEkle([
      V(x, ySu, -zB * 0.88),
      V(x, lerp(ySu, yK, 0.55), -zB * 1.04),
      V(x, yK + 0.18, -zUst),
      V(x + 0.25, yD + 0.35, 0),
      V(x, yK + 0.18, zUst),
      V(x, lerp(ySu, yK, 0.55), zB * 1.04),
      V(x, ySu, zB * 0.88)
    ], 0.34);

    // Her iki küpeşte kenarına ağır dikenli demir mengene kelepçesi
    for (const yan of [-1, 1]) {
      const kelepce = new THREE.BoxGeometry(0.72, 0.42, 0.46);
      kelepce.translate(x, yK + 0.06, yan * (zUst + 0.04));
      parcalar.push(renkEkle(duzle(kelepce), 0.90));

      const diken = new THREE.ConeGeometry(0.14, 0.52, 4);
      diken.rotateX(yan * Math.PI * 0.32);
      diken.translate(x, yK + 0.36, yan * (zUst + 0.24));
      parcalar.push(renkEkle(duzle(diken), 1.02));

      const run = new THREE.BoxGeometry(0.46, 0.09, 0.50);
      run.translate(x, yK + 0.08, yan * (zUst + 0.05));
      runParcalar.push(duzle(run));
    }
  });

  // İki yan borda boyunca 3 kuşağı birbirine kilitleyen çapraz germe zincirleri
  for (const yan of [-1, 1]) {
    const x0 = lerp(xMin, xMax, kusakOranlar[0]);
    const x1 = lerp(xMin, xMax, kusakOranlar[1]);
    const x2 = lerp(xMin, xMax, kusakOranlar[2]);
    const z0 = zMax * enOranlar[0] * 1.02;
    const z1 = zMax * enOranlar[1] * 1.04;
    const z2 = zMax * enOranlar[2] * 1.01;
    egriyeZincirEkle([
      V(x0, yKup + 0.45, yan * z0),
      V(x1, yKup * 0.54, yan * z1),
      V(x2, yKup + 0.24, yan * z2)
    ], 0.38);
  }

  halkaTemel.dispose();

  const demirMesh = new THREE.Mesh(mergeGeometries(parcalar, false), demirMat);
  demirMesh.castShadow = true;
  demirMesh.receiveShadow = true;
  parcalar.forEach(g => g.dispose());

  const runMesh = new THREE.Mesh(mergeGeometries(runParcalar, false), runMat);
  runParcalar.forEach(g => g.dispose());

  grup.add(demirMesh, runMesh);
  oyuncuKok.add(grup);
  return grup;
}

// =============================================================================
// 4b. 0:23 SABİTLEME ANINDA KAPANAN 3B ABİS KİLİT MÜHRÜ (SU HATTINDA DÖVME RÜN KİLİDİ)
// İki eşmerkezli oyma halka ters yöne dönerek oyuncunun etrafında mekanik bir kilit gibi kilitlenir!
// =============================================================================
function kilitMuhurKur(S, ruhHex) {
  function dokuCiz(icMi) {
    const W = 512, c = document.createElement('canvas'); c.width = c.height = W;
    const g = c.getContext('2d');
    const cx = W / 2, cy = W / 2;
    g.clearRect(0, 0, W, W);

    if (!icMi) {
      // Dış halka: koyu zırh çerçevesi + keskin oyma rün çentikleri + 4 ana zincir kilidi kertigi
      g.strokeStyle = 'rgba(10, 26, 36, 0.72)';
      g.lineWidth = 22;
      g.beginPath(); g.arc(cx, cy, 214, 0, Math.PI * 2); g.stroke();

      g.strokeStyle = 'rgba(210, 252, 255, 0.92)';
      g.lineWidth = 4.5;
      g.beginPath(); g.arc(cx, cy, 224, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 2.5;
      g.beginPath(); g.arc(cx, cy, 204, 0, Math.PI * 2); g.stroke();

      // 24 antik Tuz Yemini ölçüm çentiği
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const uzun = i % 6 === 0;
        g.strokeStyle = uzun ? 'rgba(245, 255, 255, 0.98)' : 'rgba(145, 244, 255, 0.65)';
        g.lineWidth = uzun ? 5 : 2.5;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * (uzun ? 190 : 206), cy + Math.sin(a) * (uzun ? 190 : 206));
        g.lineTo(cx + Math.cos(a) * (uzun ? 240 : 222), cy + Math.sin(a) * (uzun ? 240 : 222));
        g.stroke();
      }
      // 4 ana kilit pençesi
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        g.save();
        g.translate(cx + Math.cos(a) * 214, cy + Math.sin(a) * 214);
        g.rotate(a);
        g.fillStyle = 'rgba(230, 254, 255, 0.96)';
        g.beginPath();
        g.moveTo(-18, 0); g.lineTo(6, -12); g.lineTo(14, 0); g.lineTo(6, 12); g.closePath();
        g.fill();
        g.restore();
      }
    } else {
      // İç halka: ters dönüp kilitlenen 4 kilit mandalı + kesikli iç pranga dairesi
      g.strokeStyle = 'rgba(180, 248, 255, 0.85)';
      g.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const a0 = (i / 4) * Math.PI * 2 + 0.14;
        const a1 = ((i + 1) / 4) * Math.PI * 2 - 0.14;
        g.beginPath(); g.arc(cx, cy, 178, a0, a1); g.stroke();
      }
      // 4 içeri bakan kilit mandalı (çapa-kilit dişleri)
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        g.save();
        g.translate(cx + Math.cos(a) * 176, cy + Math.sin(a) * 176);
        g.rotate(a);
        g.fillStyle = 'rgba(240, 255, 255, 0.96)';
        g.beginPath();
        g.moveTo(-22, 0); g.lineTo(4, -14); g.lineTo(-2, 0); g.lineTo(4, 14); g.closePath();
        g.fill();
        g.restore();
      }
      // Hafif koyu merkez gölge halkası
      const rg = g.createRadialGradient(cx, cy, 110, cx, cy, 195);
      rg.addColorStop(0, 'rgba(2, 12, 20, 0)');
      rg.addColorStop(0.72, 'rgba(4, 22, 32, 0.28)');
      rg.addColorStop(1, 'rgba(2, 12, 20, 0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, W, W);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  const grup = new THREE.Group();
  grup.visible = false;

  const disMat = new THREE.MeshBasicMaterial({
    map: dokuCiz(false), color: new THREE.Color(ruhHex),
    transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const icMat = new THREE.MeshBasicMaterial({
    map: dokuCiz(true), color: new THREE.Color(ruhHex),
    transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const sokMat = new THREE.MeshBasicMaterial({
    map: dokuCiz(true), color: new THREE.Color(0xe6feff),
    transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
  });

  const geo = new THREE.PlaneGeometry(23.5, 23.5);
  geo.rotateX(-Math.PI / 2);

  const disMesh = new THREE.Mesh(geo, disMat);
  disMesh.renderOrder = 5;
  const icMesh = new THREE.Mesh(geo, icMat);
  icMesh.position.y = 0.03;
  icMesh.renderOrder = 5;
  const sokMesh = new THREE.Mesh(geo, sokMat);
  sokMesh.position.y = 0.05;
  sokMesh.renderOrder = 6;

  grup.add(disMesh, icMesh, sokMesh);
  S.add(grup);
  return { grup, disMesh, icMesh, sokMesh, disMat, icMat, sokMat };
}

// =============================================================================
// 5. ANA PRANGA & ZIPKIN KONTROLCÜSÜ (ZERO-GC)
// =============================================================================
const ZINCIR_SAYI = 4;
const MAX_HALKA_ZINCIR = 156;
const MAX_TOPLAM_HALKA = ZINCIR_SAYI * MAX_HALKA_ZINCIR;
const ORNEK_N = 28; // Her zincir eğrisi için 28 segmentlik yüksek hassasiyetli yay uzunluğu tablosu

export function bogulmusPrangaKur(S, oyuncuKok, filo, { ruhHex = '#14f0ff', zaman = {} } = {}) {
  const Z = {
    atis: zaman.atis ?? 20.15,
    kilit: zaman.kilit ?? 25.40,
    coz: zaman.coz ?? 42.0,
    bitis: zaman.bitis ?? 45.2
  };
  // Oyuncu gemisi yerel gövde ölçülerini çalışma anında birebir ölç (yalnızca gövde mesh'i!)
  oyuncuKok.updateMatrixWorld(true);
  const oyGovde = oyuncuKok.children[0] || oyuncuKok;
  const kutu = new THREE.Box3().setFromObject(oyGovde);
  // kutu dünya uzayında ölçüldü -> oyuncuKok'un ölçeğine bölerek yerel sınırları çıkar
  const oyOlcek = oyuncuKok.scale.x || 1;
  const yKutu = new THREE.Box3(
    V(
      (kutu.min.x - oyuncuKok.position.x) / oyOlcek,
      (kutu.min.y - oyuncuKok.position.y) / oyOlcek,
      (kutu.min.z - oyuncuKok.position.z) / oyOlcek
    ),
    V(
      (kutu.max.x - oyuncuKok.position.x) / oyOlcek,
      (kutu.max.y - oyuncuKok.position.y) / oyOlcek,
      (kutu.max.z - oyuncuKok.position.z) / oyOlcek
    )
  );
  // Güvenli fallback (eğer kutu boş/ters gelirse standart fırkateyn ölçüleri)
  if (!isFinite(yKutu.min.x) || yKutu.max.x - yKutu.min.x < 4) {
    yKutu.set(V(-9.2, -0.6, -2.65), V(10.2, 5.2, 2.65));
  }

  const demirInstMat = demirMalzemeYap(ruhHex, { instanced: true, tutmaBolgesi: false });
  const demirTekilMat = demirMalzemeYap(ruhHex, { instanced: false, tutmaBolgesi: true });
  const demirLocaMat = demirMalzemeYap(ruhHex, { instanced: false, tutmaBolgesi: false });
  const runMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#c8fbff'),
    emissive: new THREE.Color(ruhHex),
    emissiveIntensity: 1.55,
    roughness: 0.22,
    metalness: 0.15
  });

  // 1) Tek Draw-Call 3B Stud-Link Zincir InstancedMesh (384 halka kapasiteli)
  const halkaGeo = studHalkaGeoYap();
  const halkaIM = new THREE.InstancedMesh(halkaGeo, demirInstMat, MAX_TOPLAM_HALKA);
  halkaIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  halkaIM.frustumCulled = false;
  // 310m harita kamerasında halka gölgesi piksel altı kalır; kapatmak gölge geçişini ~50 bin üçgen hafifletir!
  halkaIM.castShadow = false;
  halkaIM.receiveShadow = true;
  halkaIM.count = 0;
  // instanceColor tamponunu baştan oluştur
  const initCol = new THREE.Color(0.76, 0.84, 0.90);
  for (let i = 0; i < MAX_TOPLAM_HALKA; i++) halkaIM.setColorAt(i, initCol);
  halkaIM.instanceColor.setUsage(THREE.DynamicDrawUsage);
  S.add(halkaIM);

  // 2) 4 Adet 3 Pençeli Tırtıklı Abis Zıpkını + 4 Adet Borda Demir Loça Ağzı
  const { demirGeo: zipDemirGeo, runGeo: zipRunGeo } = zipkinGeoYap();
  const locaGeo = locaGeoYap();
  const zipkinlar = [];
  const localar = [];

  for (let i = 0; i < ZINCIR_SAYI; i++) {
    const zg = new THREE.Group();
    const zd = new THREE.Mesh(zipDemirGeo, demirTekilMat);
    zd.castShadow = true;
    zd.receiveShadow = true;
    const zr = new THREE.Mesh(zipRunGeo, runMat);
    zg.add(zd, zr);
    const olc = filo[i]?.boss ? 1.24 : 1.04;
    zg.scale.setScalar(olc);
    zg.visible = false;
    S.add(zg);
    zipkinlar.push(zg);

    const lm = new THREE.Mesh(locaGeo, demirLocaMat);
    lm.scale.setScalar(filo[i]?.boss ? 1.25 : 1.0);
    lm.visible = false;
    S.add(lm);
    localar.push(lm);
  }

  // 3) Oyuncu gemisini saran 3B gövde sargı prangaları + 0:23 su hattı 3B Abis Kilit Mührü
  const sargiGrup = govdeSargiKur(oyuncuKok, demirTekilMat, runMat, yKutu);
  const kilitMuhur = kilitMuhurKur(S, ruhHex);
  let kilitKapandiTetik = false;

  // Zero-GC ön-ayrılmış çalışma bellekleri
  const _p0 = V(0, 0, 0);
  const _p1 = V(0, 0, 0);
  const _tip = V(0, 0, 0);
  const _tipGeri = V(0, 0, 0);
  const _tan = V(0, 0, 0);
  const _yan = V(0, 0, 0);
  const _pos = V(0, 0, 0);
  const _sc = V(1, 1, 1);
  const _X = V(1, 0, 0);
  const _Z = V(0, 0, 1);
  const _q1 = new THREE.Quaternion();
  const _q2 = new THREE.Quaternion();
  const _m4 = new THREE.Matrix4();
  const _col = new THREE.Color();
  const _locaN = V(0, 0, 0);

  // Örneklenmiş eğri noktaları ve kümülatif yay uzunluğu (her zincirde yeniden kullanılır)
  const ptsX = new Float32Array(ORNEK_N + 1);
  const ptsY = new Float32Array(ORNEK_N + 1);
  const ptsZ = new Float32Array(ORNEK_N + 1);
  const arcL = new Float32Array(ORNEK_N + 1);

  // Fırlatma ve saplanma durumları (0:22.80'de 4 zıpkın fırlatılır -> gövdeyi kavrar -> 0:25.40 DROP'ta tam kilitlenir!)
  const durumlar = Array.from({ length: ZINCIR_SAYI }, (_, i) => ({
    tAtis: Z.atis + i * 0.11,
    ucusSure: 0.52,
    firlatildi: false,
    saplandi: false,
    sonSuT: -10
  }));

  const oyMidX = (yKutu.min.x + yKutu.max.x) * 0.5;
  const oyYariBoy = (yKutu.max.x - yKutu.min.x) * 0.35;
  const oyYariEn = yKutu.max.z * 0.97;
  const oyKupY = Math.min(yKutu.max.y * 0.58, 3.8);

  function sifirla() {
    kilitKapandiTetik = false;
    for (const d of durumlar) {
      d.firlatildi = false;
      d.saplandi = false;
      d.sonSuT = -10;
    }
  }

  function tonUygula(ton) {
    const hex = ton?.ruhColor ?? 0x14f0ff;
    demirInstMat.userData.uRuh.value.setHex(hex);
    demirTekilMat.userData.uRuh.value.setHex(hex);
    demirLocaMat.userData.uRuh.value.setHex(hex);
    runMat.emissive.setHex(hex);
    kilitMuhur.disMat.color.setHex(hex);
    kilitMuhur.icMat.color.setHex(hex);
  }

  function guncelle(T, tGercek, oyState, anlik, olaylar = {}) {
    if (T < Z.atis - 0.05 || T > Z.bitis) {
      halkaIM.count = 0;
      halkaIM.instanceMatrix.needsUpdate = true;
      sargiGrup.visible = false;
      kilitMuhur.grup.visible = false;
      for (let i = 0; i < ZINCIR_SAYI; i++) {
        zipkinlar[i].visible = false;
        localar[i].visible = false;
      }
      return;
    }

    // Dünya matrislerinin gemiPoz sonrasında güncel olduğundan emin ol
    oyuncuKok.updateMatrixWorld(true);

    const tCozBas = olaylar.tCozBas ?? Z.coz;
    const genelGerilim = st(Z.atis + 0.50, Z.kilit, T) * (1.0 - st(tCozBas - 0.05, tCozBas + 1.25, T));
    // Tam Z.kilit (25.40s müzik patlaması) anında keskin metalik enerji şoku!
    const kilitFlas = T >= Z.kilit - 0.08 && T <= Z.kilit + 1.1 ? Math.exp(-Math.pow((T - (Z.kilit + 0.06)) / 0.24, 2)) : 0.0;

    demirInstMat.userData.uGerilim.value = genelGerilim;
    demirInstMat.userData.uKilitFlaş.value = kilitFlas;
    demirTekilMat.userData.uGerilim.value = genelGerilim;
    demirTekilMat.userData.uKilitFlaş.value = kilitFlas;
    demirLocaMat.userData.uGerilim.value = genelGerilim;
    demirLocaMat.userData.uKilitFlaş.value = kilitFlas;
    runMat.emissiveIntensity = 1.35 + genelGerilim * 0.95 + kilitFlas * 1.5;

    // Tam Z.kilit (25.40s) Sabitleme Anında Kapanan 3B Su Hattı Abis Kilit Mührü!
    const muhurAc = st(Z.kilit - 0.14, Z.kilit + 0.26, T);
    const muhurCoz = st(tCozBas, tCozBas + 1.05, T);
    const muhurGuc = muhurAc * (1.0 - muhurCoz);
    kilitMuhur.grup.visible = muhurGuc > 0.01;
    if (kilitMuhur.grup.visible) {
      const suY = dalga(oyState.x, oyState.z, tGercek);
      kilitMuhur.grup.position.set(oyState.x, suY + 0.28, oyState.z);
      const snap = qst(0, 1, muhurAc);
      const nefes = 0.88 + 0.14 * Math.sin(tGercek * 3.8);
      const disSc = lerp(1.48, 1.0, snap) + muhurCoz * 0.25;
      const icSc = lerp(0.74, 1.0, snap) - muhurCoz * 0.18;
      kilitMuhur.disMesh.scale.setScalar(disSc);
      kilitMuhur.icMesh.scale.setScalar(icSc);
      kilitMuhur.disMesh.rotation.y = oyState.h + lerp(-0.62, 0.0, snap) + (T - Z.kilit) * 0.09;
      kilitMuhur.icMesh.rotation.y = oyState.h + lerp(0.78, 0.0, snap) - (T - Z.kilit) * 0.14;
      kilitMuhur.disMat.opacity = clamp((0.62 * nefes + kilitFlas * 0.35) * muhurGuc, 0, 0.92);
      kilitMuhur.icMat.opacity = clamp((0.56 * nefes + kilitFlas * 0.42) * muhurGuc, 0, 0.92);

      // Kilit kapanma şok halkası (25.40s patlama anında hızla genişleyip söner)
      const sokU = clamp((T - (Z.kilit - 0.02)) / 0.65, 0, 1);
      kilitMuhur.sokMesh.visible = sokU > 0.005 && sokU < 0.99;
      if (kilitMuhur.sokMesh.visible) {
        kilitMuhur.sokMesh.scale.setScalar(lerp(0.85, 1.95, 1 - Math.pow(1 - sokU, 2.2)));
        kilitMuhur.sokMat.opacity = (1 - sokU) * (1 - sokU) * 0.78;
      }
      if (!anlik && T >= Z.kilit && !kilitKapandiTetik) {
        kilitKapandiTetik = true;
        if (olaylar.onKilitKapan) olaylar.onKilitKapan(oyState.x, oyState.z);
      }
    }

    // Oyuncu gövdesini saran 3B sargı prangaları (ilk zıpkın saplanmasıyla kavrayıp 0:25.40 kilit darbesinde tam sıkışır)
    const sargiAc = st(Z.atis + 0.48, Z.atis + 1.25, T);
    const sargiCoz = st(tCozBas + 0.05, tCozBas + 1.0, T);
    const sargiAktif = sargiAc * (1.0 - sargiCoz);
    sargiGrup.visible = sargiAktif > 0.02;
    if (sargiGrup.visible) {
      // Sıkılaşma mengene animasyonu (1.13 -> 1.00) + kilit anında hafif ezme titreşimi
      const mengene = lerp(1.13, 1.00, qst(0, 1, sargiAc)) + sargiCoz * 0.14;
      sargiGrup.scale.set(1.0, mengene, mengene);
    }

    let instIdx = 0;

    for (let i = 0; i < ZINCIR_SAYI; i++) {
      const f = filo[i];
      const dr = durumlar[i];
      const zg = zipkinlar[i];
      const lm = localar[i];

      if (!f || !f.g.kok.visible || T < dr.tAtis) {
        zg.visible = false;
        lm.visible = false;
        continue;
      }

      f.g.kok.updateMatrixWorld(true);

      // ---- A) Kaynak Nokta (P0): Lanetli geminin oyuncuya bakan bordasındaki demir loça ----
      const dx0 = oyState.x - f.s.x;
      const dz0 = oyState.z - f.s.z;
      const sagDot = Math.sin(f.s.h) * dx0 + Math.cos(f.s.h) * dz0;
      const yanIsaret = sagDot >= 0 ? 1 : -1;
      const lxKaynak = f.boss ? 3.2 : 2.35;
      const lyKaynak = f.boss ? 2.85 : 2.35;
      const lzKaynak = (f.boss ? 2.74 : 2.14) * yanIsaret;
      _p0.set(lxKaynak, lyKaynak, lzKaynak);
      f.g.kok.localToWorld(_p0);

      // Demir loça halkasını tam borda dışına oturt
      lm.visible = T < Z.bitis - 0.2;
      if (lm.visible) {
        lm.position.copy(_p0);
        _locaN.set(Math.sin(f.s.h) * yanIsaret, 0, Math.cos(f.s.h) * yanIsaret).normalize();
        _q1.setFromUnitVectors(_Z, _locaN);
        lm.quaternion.copy(_q1);
      }

      // ---- B) Hedef Nokta (P1): Oyuncu gemisinin o gemiye bakan dış küpeşte/borda noktası ----
      // Dünya yönünü oyuncu gemisi yerel uzayına döndür ki 4 gemi 180° dönerken zincirler asla direk/yelkenden geçmesin!
      const cOy = Math.cos(oyState.h), sOy = Math.sin(oyState.h);
      const wx = f.s.x - oyState.x;
      const wz = f.s.z - oyState.z;
      // Three.js rotation.y = h (+X ileri = (cos h, -sin h), +Z sancak = (sin h, cos h))
      const locDirX = wx * cOy - wz * sOy;
      const locDirZ = wx * sOy + wz * cOy;
      const locAci = Math.atan2(locDirZ, locDirX);
      const cA = Math.cos(locAci), sA = Math.sin(locAci);
      // Super-elips küpeşte hattı: pruva/kıç daralmasını takip eder, gövde içine gömülmez
      const enProfil = 0.78 + 0.22 * Math.abs(sA);
      const lxHedef = oyMidX + cA * oyYariBoy;
      const lzHedef = sA * oyYariEn * enProfil;
      const lyHedef = oyKupY + (cA < -0.35 ? 0.35 : cA > 0.45 ? 0.22 : 0.0);
      _p1.set(lxHedef, lyHedef, lzHedef);
      oyuncuKok.localToWorld(_p1);

      // ---- C) 4 Aşamalı Zamanlama: Fırlatma -> 5sn Sürükleme -> Kilit -> Çözülme/Geri Sarma ----
      const uUcus = clamp((T - dr.tAtis) / dr.ucusSure, 0, 1);
      const uCoz = st(tCozBas + i * 0.10, tCozBas + 2.0 + i * 0.10, T); // 0 -> 1 geri sarma

      if (uCoz >= 0.995) {
        zg.visible = false;
        continue;
      }

      // Olay tetikleri (canlı oynatmada 1 kez fırlatma ve 1 kez saplanma)
      if (!anlik && !dr.firlatildi) {
        dr.firlatildi = true;
        if (olaylar.onFirlat) olaylar.onFirlat(i, _p0, _p1, f);
      }
      if (!anlik && uUcus >= 1.0 && !dr.saplandi) {
        dr.saplandi = true;
        if (olaylar.onSaplan) olaylar.onSaplan(i, _p1, _p0, f);
      }

      // Aktif uç noktası (_tip): fırlatmada P0->P1 balistik uçuş, çözülmede suya düşüp P0'a geri sarma
      const gerilim = st(dr.tAtis + dr.ucusSure, Z.kilit, T) * (1.0 - st(tCozBas - 0.15, tCozBas + 0.65, T));
      let sarkma = 0;
      let kamci = 0;

      if (uUcus < 1.0) {
        const e = 1.0 - Math.pow(1.0 - uUcus, 2.2); // hızlı çıkış, ağır saplanma
        _tip.lerpVectors(_p0, _p1, e);
        _tip.y += Math.sin(uUcus * Math.PI) * 5.2;
        sarkma = lerp(0.8, 3.8, uUcus);
        kamci = Math.sin(uUcus * Math.PI) * 1.35;
      } else if (uCoz > 0.001) {
        // Çözülme: önce suya düşer, sonra geminin loçasına geri çekilir
        const geriU = qst(0.18, 1.0, uCoz);
        _tip.lerpVectors(_p1, _p0, geriU);
        const dusus = Math.sin(Math.min(1, uCoz * 1.45) * Math.PI) * 4.2;
        _tip.y = Math.max(dalga(_tip.x, _tip.z, tGercek) - 1.6, _tip.y - dusus);
        sarkma = lerp(1.5, 6.2, st(0.0, 0.45, uCoz)) * (1.0 - geriU * 0.75);
        kamci = 0.25;
      } else {
        _tip.copy(_p1);
        // 5sn boyunca ağır demir catenary: 5.8m derin sarkmadan 1.38m gergin ağır demir yayına!
        // Asla 0.0m cetvel gibi dümdüz olmaz — her zaman gerçek demir ağırlığı hissedilir.
        sarkma = lerp(5.85, 1.38, qst(0, 1, gerilim));
        kamci = lerp(0.42, 0.11, gerilim);
      }

      // Yatay yan vektör (zincir kamçı ve gerilim titreşimi için)
      const spanX = _tip.x - _p0.x;
      const spanZ = _tip.z - _p0.z;
      const spanDist = Math.hypot(spanX, spanZ) || 1;
      _yan.set(-spanZ / spanDist, 0, spanX / spanDist);

      // ---- D) 3 Pençeli Abis Zıpkınını Konumlandır ----
      zg.visible = true;
      const zOlc = f.boss ? 1.24 : 1.04;
      if (uUcus < 1.0) {
        // Balistik uçuş teğeti (yay boyunca doğal burun eğimi)
        const dYay = Math.cos(uUcus * Math.PI) * Math.PI * 5.2;
        _tan.set(_p1.x - _p0.x, (_p1.y - _p0.y) + dYay, _p1.z - _p0.z).normalize();
        zg.position.copy(_tip);
      } else if (uCoz > 0.001) {
        _tan.set(_tip.x - _p0.x, _tip.y - _p0.y - 1.5, _tip.z - _p0.z).normalize();
        zg.position.copy(_tip);
      } else {
        // Oyuncunun ahşap küpeştesine ~0.35m saplanmış ve hafif aşağı eğimli pençe açısı
        _tan.set(_p1.x - _p0.x, -spanDist * 0.24, _p1.z - _p0.z).normalize();
        zg.position.copy(_tip).addScaledVector(_tan, -0.35 * zOlc);
      }
      _q1.setFromUnitVectors(_X, _tan);
      zg.quaternion.copy(_q1);

      // Zincirin bağlandığı zıpkın arka mapa noktası (_tipGeri)
      _tipGeri.copy(zg.position).addScaledVector(_tan, -1.20 * zOlc);

      // ---- E) Catenary Eğrisini 28 Segmentte Örnekle + Dalga Yüzeyi Temas & Köpük Kontrolü ----
      let suTemasX = 0, suTemasZ = 0, suTemasVar = false;
      arcL[0] = 0;
      for (let s = 0; s <= ORNEK_N; s++) {
        const u = s / ORNEK_N;
        // Parabolik + ağır cosh benzeri catenary profili: 4u(1-u) ortada pik yapar
        const kavis = 4.0 * u * (1.0 - u);
        // Gerilim altında ince yüksek frekanslı metalik titreşim + erken fırlatmada kamçı dalgası
        const titresim = Math.sin(u * Math.PI) * (
          Math.sin(u * 10.5 - tGercek * (16.0 + gerilim * 18.0) + i * 1.9) * kamci
          + Math.sin(tGercek * 36.0 + i * 2.3) * (0.06 + 0.09 * kilitFlas)
        );
        const px = lerp(_p0.x, _tipGeri.x, u) + _yan.x * titresim;
        const pz = lerp(_p0.z, _tipGeri.z, u) + _yan.z * titresim;
        let py = lerp(_p0.y, _tipGeri.y, u) - sarkma * kavis;

        // Zincirin karnı okyanus dalgasına daldığında suyu yarar ve köpük sıçratır!
        const suY = dalga(px, pz, tGercek);
        if (py < suY + 0.26) {
          if (u > 0.16 && u < 0.84 && !suTemasVar && (uUcus >= 1.0 || uCoz > 0.05)) {
            suTemasX = px;
            suTemasZ = pz;
            suTemasVar = true;
          }
          // Ağır zincir suyun hemen altında/yüzeyinde sürüklenir, dibe sonsuz batmaz
          py = Math.max(suY - 0.52, py);
        }

        ptsX[s] = px;
        ptsY[s] = py;
        ptsZ[s] = pz;
        if (s > 0) {
          arcL[s] = arcL[s - 1] + Math.hypot(px - ptsX[s - 1], py - ptsY[s - 1], pz - ptsZ[s - 1]);
        }
      }

      if (!anlik && suTemasVar && T - dr.sonSuT > 0.18 && olaylar.onSuTemas) {
        dr.sonSuT = T;
        olaylar.onSuTemas(suTemasX, suTemasZ, i);
      }

      // ---- F) Sabit Fiziksel Adımla (Arc-Length) 90° Geçmeli 3B Stud-Link Halkaları Diz ----
      // Zıpkın arka mapasından (s = toplamBoy) loçaya (s = 0) doğru dizilir -> halkalar asla uzayıp sünmez!
      const halkaOlc = f.boss ? 1.18 : 1.0;
      const adim = 0.88 * halkaOlc;
      const toplamBoy = arcL[ORNEK_N];
      const halkaAdet = Math.min(MAX_HALKA_ZINCIR, Math.floor((toplamBoy - 0.25) / adim));

      // İki-işaretçili O(N) yay uzunluğu yürüyüşü
      let seg = ORNEK_N - 1;
      for (let k = 0; k < halkaAdet; k++) {
        if (instIdx >= MAX_TOPLAM_HALKA) break;
        const hedefS = toplamBoy - (k + 0.5) * adim;
        while (seg > 0 && arcL[seg] > hedefS) seg--;

        const s0 = arcL[seg], s1 = arcL[seg + 1];
        const fSeg = s1 > s0 ? clamp((hedefS - s0) / (s1 - s0)) : 0;

        _pos.set(
          lerp(ptsX[seg], ptsX[seg + 1], fSeg),
          lerp(ptsY[seg], ptsY[seg + 1], fSeg),
          lerp(ptsZ[seg], ptsZ[seg + 1], fSeg)
        );
        _tan.set(
          ptsX[seg + 1] - ptsX[seg],
          ptsY[seg + 1] - ptsY[seg],
          ptsZ[seg + 1] - ptsZ[seg]
        ).normalize();

        _q1.setFromUnitVectors(_X, _tan);
        // Ardışık her halka tam 90° dönük (yatay / dikey geçmeli gerçek çapa zinciri!)
        _q2.setFromAxisAngle(_tan, (k & 1) * (Math.PI * 0.5) + 0.16);
        _sc.set(halkaOlc, halkaOlc, halkaOlc);
        _m4.compose(_pos, _q2.multiply(_q1), _sc);
        halkaIM.setMatrixAt(instIdx, _m4);

        // ZİNCİR TUTMA BÖLGESİ PARLAMASI: Dış %75 ağır koyu ıslak demir kalır;
        // YALNIZCA oyuncunun gemisini tutan kısma yakın ilk ~26 halka (~22m) parlak abis turkuazı parlayıp koyu demire söner!
        const tutmaBolge = Math.pow(clamp(1.0 - k / (uUcus < 1.0 ? 15.0 : 28.0), 0, 1), 1.35);
        const nabizDalga = 0.80 + 0.20 * Math.sin(k * 0.45 - tGercek * (6.2 + gerilim * 6.0) + i * 1.4);
        const runVurgu = clamp(tutmaBolge * (0.78 + 0.22 * gerilim) * nabizDalga + tutmaBolge * kilitFlas * 0.45, 0, 1.0);
        const baz = (k & 1) ? 0.56 : 0.48;
        _col.setRGB(
          baz * (1.0 - runVurgu * 0.55),
          baz * 1.02 + runVurgu * 0.58,
          baz * 1.04 + runVurgu * 0.96
        );
        halkaIM.setColorAt(instIdx, _col);
        instIdx++;
      }
    }

    halkaIM.count = instIdx;
    halkaIM.instanceMatrix.needsUpdate = true;
    if (halkaIM.instanceColor) halkaIM.instanceColor.needsUpdate = true;
  }

  return {
    guncelle,
    tonUygula,
    sifirla,
    halkaIM,
    zipkinlar,
    sargiGrup
  };
}
