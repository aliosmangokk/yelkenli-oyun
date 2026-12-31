// Ruh Ağacı Koyu · Sinematik Hayalet Manta Vatoz Sürüleri & Çift Katmanlı Açısal Gece Sisi (Zero-GC, 120+ FPS)
// - Vatozlar gerçek Manta Birostris anatomisiyle (ön iki cephalic boynuz yüzgeci, geriye kavisli geniş kartal kanatlar,
//   uzun kamçı kuyruk) V-formasyonlu sürüler halinde zifiri derinlikten açılı yükselir, dönüşte kanat yatırır (banking roll)
//   ve tekrar karanlık çivit abise dalarak kaybolur!
// - Alçak su buğusu (y=0.8m) + yüksek ön-plan parallax gece tülü (y=34m) ile sabit 55° kamerada 4 katmanlı açısal derinlik kurar.
import * as THREE from 'three';
import { KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

function adaUvDunya(ada, u, v) {
  const uu = ada.ayna ? (1 - u) : u;
  const en = ada.en || ada.genislik || 300;
  const boy = ada.boy || en * 0.62;
  const dx = (uu - 0.5) * en;
  const dy = (v - 0.5) * boy;
  return {
    x: ada.x + KAMERA_SAG.x * dx + KAMERA_YUKARI.x * dy,
    z: ada.z + KAMERA_SAG.z * dx + KAMERA_YUKARI.z * dy
  };
}

const AGAC_KONUMLARI = {
  ana_agac:       [{ u: 0.50, v: 0.72, r: 32, y: 17 }, { u: 0.30, v: 0.52, r: 14, y: 10 }, { u: 0.72, v: 0.54, r: 14, y: 10 }],
  tekil_agac:     [{ u: 0.48, v: 0.66, r: 24, y: 14 }],
  kafatasi_dogal: [{ u: 0.36, v: 0.66, r: 18, y: 12 }, { u: 0.62, v: 0.68, r: 18, y: 12 }],
  kristal_koru:   [{ u: 0.42, v: 0.64, r: 20, y: 13 }, { u: 0.62, v: 0.60, r: 18, y: 12 }]
};

// Gerçekçi Sinematik Manta Vatozu 3D Geometrisi (Geriye Kavisli Hilal Kanat + Ön Boynuz Yüzgeçleri + Uzun Kamçı Kuyruk)
function sinematikMantaGeometri() {
  const SEG_X = 22, SEG_Z = 16;
  const pos = [], uvArr = [], idx = [];

  for (let iz = 0; iz <= SEG_Z; iz++) {
    const vz = iz / SEG_Z; // 0 = baş/boynuzlar, 0.58 = gövde sonu, 1.0 = uzun kamçı kuyruk ucu
    for (let ix = 0; ix <= SEG_X; ix++) {
      const ux = (ix / SEG_X) * 2 - 1; // -1 sol kanat ucu .. +1 sağ kanat ucu
      const ax = Math.abs(ux);

      let x = 0, y = 0, z = 0;
      if (vz <= 0.60) {
        const kv = vz / 0.60; // 0..1 gövde boyu
        // Hilal şeklinde geriye süpürülmüş geniş manta kanat profili
        const kanatGen = Math.sin(Math.pow(kv, 0.68) * Math.PI);
        x = ux * kanatGen * 1.85;
        // Kanat uçları zarifçe geriye doğru kavis yapar (swept-back wing!)
        const geriyeSupurme = Math.pow(ax * kanatGen, 1.45) * 0.68;
        // Ön ağız kenarında iki zarif cephalic boynuz çıkıntısı (ax ~ 0.18..0.34, kv < 0.18)
        const boynuz = (kv < 0.20 && ax > 0.12 && ax < 0.38)
          ? (1.0 - kv / 0.20) * Math.sin(((ax - 0.12) / 0.26) * Math.PI) * 0.42
          : 0.0;
        z = (0.48 - kv * 1.35) - geriyeSupurme + boynuz;
        // Hafif bombeli sırt omurgası
        y = (1.0 - ax) * 0.11 * Math.sin(kv * Math.PI);
      } else {
        // Uzun zarif kamçı kuyruk
        const kt = (vz - 0.60) / 0.40; // 0..1
        const kuyrukKalin = 0.065 * Math.pow(1.0 - kt, 1.3);
        x = ux * kuyrukKalin;
        z = -0.87 - kt * 1.95;
        y = 0.02 * (1.0 - kt);
      }

      pos.push(x, y, z);
      uvArr.push(ux * 0.5 + 0.5, vz);
    }
  }

  const st = SEG_X + 1;
  for (let iz = 0; iz < SEG_Z; iz++) {
    for (let ix = 0; ix < SEG_X; ix++) {
      const a = iz * st + ix, b = a + st;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvArr, 2));
  g.setIndex(idx);
  return g;
}

export function biyoAdaRuhuKur(S, adalarYerlesim) {
  const grup = new THREE.Group();
  grup.name = 'ruhAgaciEkosistem';
  S.add(grup);

  const yaprakKaynaklar = [];
  for (const ada of adalarYerlesim) {
    const list = AGAC_KONUMLARI[ada.id] || [{ u: 0.5, v: 0.65, r: 22, y: 13 }];
    for (const k of list) {
      const p = adaUvDunya(ada, k.u, k.v);
      yaprakKaynaklar.push({ x: p.x, y: k.y, z: p.z, r: k.r * (ada.genislik / 340) });
    }
  }

  // ===========================================================================
  // 1) SALKIM AĞAÇLARDAN RÜZGÂRLA SÜZÜLEN KOYU MOR TAÇ YAPRAKLARI
  // ===========================================================================
  const YAPRAK_ADET = 220;
  const pPos = new Float32Array(YAPRAK_ADET * 3);
  const pBilgi = new Float32Array(YAPRAK_ADET * 4);

  for (let i = 0; i < YAPRAK_ADET; i++) {
    const k = yaprakKaynaklar[i % Math.max(1, yaprakKaynaklar.length)];
    const a = Math.random() * Math.PI * 2;
    const d = Math.sqrt(Math.random()) * k.r;
    pPos[i * 3]     = k.x + Math.cos(a) * d;
    pPos[i * 3 + 1] = k.y + (Math.random() - 0.3) * 5.0;
    pPos[i * 3 + 2] = k.z + Math.sin(a) * d;
    pBilgi[i * 4]     = 0.075 + Math.random() * 0.065;
    pBilgi[i * 4 + 1] = Math.random();
    pBilgi[i * 4 + 2] = Math.random();
    pBilgi[i * 4 + 3] = 1.9 + Math.random() * 1.9;
  }

  const yaprakGeo = new THREE.BufferGeometry();
  yaprakGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  yaprakGeo.setAttribute('aBilgi', new THREE.BufferAttribute(pBilgi, 4));

  const yaprakMat = new THREE.ShaderMaterial({
    uniforms: { uZaman: { value: 0 }, uGuc: { value: 1.0 } },
    vertexShader: /* glsl */`
      uniform float uZaman, uGuc;
      attribute vec4 aBilgi;
      varying float vYas;
      varying float vTon;
      void main(){
        float yas = fract(uZaman * aBilgi.x + aBilgi.y);
        vYas = yas; vTon = aBilgi.z;
        vec3 p = position;
        p.y -= yas * 15.5;
        p.x += sin(uZaman * 1.1 + aBilgi.y * 18.0 + yas * 4.5) * (3.4 + yas * 6.8);
        p.z += cos(uZaman * 0.9 + aBilgi.y * 14.0 + yas * 3.8) * (2.8 + yas * 5.4);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float zarf = sin(yas * 3.14159265);
        gl_PointSize = aBilgi.w * (0.5 + 0.65 * zarf) * uGuc * 260.0 / max(1.0, -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying float vYas;
      varying float vTon;
      void main(){
        vec2 d = gl_PointCoord - 0.5;
        d.x *= 1.5;
        float r = length(d);
        if (r > 0.5) discard;
        float a = pow(1.0 - r * 2.0, 1.7) * sin(vYas * 3.14159265);
        vec3 col = mix(vec3(0.36, 0.10, 0.88), vec3(0.58, 0.22, 0.98), vTon);
        gl_FragColor = vec4(col * a * 0.90, 1.0);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const yaprakPoints = new THREE.Points(yaprakGeo, yaprakMat);
  yaprakPoints.frustumCulled = false;
  yaprakPoints.renderOrder = 5;
  grup.add(yaprakPoints);

  // ===========================================================================
  // 2) ÇİFT KATMANLI AÇISAL GECE SİSİ (Su Üstü Buğusu + Ön-Plan Yüksek Tül Parallax!)
  // ===========================================================================
  const SIS_ADET = 52;
  const sisGeo = new THREE.PlaneGeometry(1, 1);
  sisGeo.rotateX(-Math.PI / 2);
  const aSisMerkez = new Float32Array(SIS_ADET * 4); // (x, y, z, boy)
  const aSisAkis   = new Float32Array(SIS_ADET * 4); // (vx, vz, faz, katmanVeYog)

  for (let i = 0; i < SIS_ADET; i++) {
    const ustKatman = i >= 38; // Son 14 bulut: y=34m yüksek irtifa ön-plan sinematik parallax tülü!
    aSisMerkez[i * 4]     = (Math.random() - 0.5) * 780;
    aSisMerkez[i * 4 + 1] = ustKatman ? (32.0 + Math.random() * 10.0) : (0.6 + Math.random() * 2.2);
    aSisMerkez[i * 4 + 2] = (Math.random() - 0.5) * 780;
    aSisMerkez[i * 4 + 3] = ustKatman ? (115 + Math.random() * 95) : (68 + Math.random() * 82);

    aSisAkis[i * 4]     = (ustKatman ? 3.4 : 2.1) + Math.random() * 2.2;
    aSisAkis[i * 4 + 1] = (ustKatman ? -1.8 : 1.1) + (Math.random() - 0.5) * 1.8;
    aSisAkis[i * 4 + 2] = Math.random() * Math.PI * 2;
    // Negatif işaret = üst ön-plan parallax katmanı
    const yog = ustKatman ? -(0.10 + Math.random() * 0.08) : (0.15 + Math.random() * 0.13);
    aSisAkis[i * 4 + 3] = yog;
  }
  sisGeo.setAttribute('aMerkez', new THREE.InstancedBufferAttribute(aSisMerkez, 4));
  sisGeo.setAttribute('aAkis', new THREE.InstancedBufferAttribute(aSisAkis, 4));

  const sisMat = new THREE.ShaderMaterial({
    uniforms: {
      uZaman: { value: 0 },
      uOyuncu: { value: new THREE.Vector2(0, 0) },
      uGuc: { value: 1.0 }
    },
    vertexShader: /* glsl */`
      uniform float uZaman;
      uniform vec2 uOyuncu;
      attribute vec4 aMerkez;
      attribute vec4 aAkis;
      varying vec2 vUv;
      varying float vFaz;
      varying float vYog;
      void main(){
        vUv = uv; vFaz = aAkis.z; vYog = abs(aAkis.w);
        float prx = aAkis.w < 0.0 ? -0.24 : 0.0;
        vec2 kay = aMerkez.xz + uOyuncu * prx + aAkis.xy * uZaman;
        vec2 rel = mod(kay - uOyuncu + 390.0, 780.0) - 390.0;
        float aci = aAkis.z;
        float ca = cos(aci), sa = sin(aci);
        vec2 p = vec2(position.x * 1.75, position.z * 0.82) * aMerkez.w;
        vec2 rotP = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);
        vec3 wPos = vec3(uOyuncu.x + rel.x + rotP.x, aMerkez.y, uOyuncu.y + rel.y + rotP.y);
        gl_Position = projectionMatrix * viewMatrix * vec4(wPos, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float uZaman, uGuc;
      varying vec2 vUv;
      varying float vFaz;
      varying float vYog;
      void main(){
        vec2 d = (vUv - 0.5) * 2.0;
        float r = length(d);
        if (r > 1.0) discard;
        float tul = sin(d.x * 3.5 + uZaman * 0.32 + vFaz) * cos(d.y * 4.2 - uZaman * 0.25 + vFaz) * 0.5 + 0.5;
        float kenar = pow(1.0 - r, 2.2);
        float a = kenar * (0.55 + 0.45 * tul) * vYog * uGuc;
        vec3 sisCol = mix(vec3(0.04, 0.08, 0.20), vec3(0.11, 0.09, 0.28), tul * 0.65);
        gl_FragColor = vec4(sisCol, a);
      }`,
    transparent: true,
    depthWrite: false,
    toneMapped: false
  });
  const _birim = new THREE.Matrix4();
  const sisMesh = new THREE.InstancedMesh(sisGeo, sisMat, SIS_ADET);
  sisMesh.frustumCulled = false;
  sisMesh.renderOrder = 3;
  for (let i = 0; i < SIS_ADET; i++) sisMesh.setMatrixAt(i, _birim);
  sisMesh.instanceMatrix.needsUpdate = true;
  grup.add(sisMesh);

  // ===========================================================================
  // 3) DALIP ÇIKAN & KANAT YATIRAN SİNEMATİK HAYALET MANTA VATOZ SÜRÜLERİ
  // ===========================================================================
  // 6 Sürü × 3 Vatoz (1 Büyük Kadim Alfa Lider + Sol/Sağ Arkada 2 Yavru V-Formasyonu) = 18 Sinematik Vatoz!
  const SURU_SAYI = 6;
  const VATOZ_ADET = SURU_SAYI * 3;
  const vatozGeo = sinematikMantaGeometri();
  const aVatozYor = new Float32Array(VATOZ_ADET * 4); // (cx, cz, yaricap, hiz)
  const aVatozBil = new Float32Array(VATOZ_ADET * 4); // (faz, olcek, renkTon, elipsOran)
  const aVatozOfs = new Float32Array(VATOZ_ADET * 4); // (yanOfset, geriAciOfset, dalisFaz, kanatFaz)

  for (let s = 0; s < SURU_SAYI; s++) {
    const ada = adalarYerlesim[s % adalarYerlesim.length];
    const cx = ada.x + (s === 5 ? 120 : 0);
    const cz = ada.z + (s === 5 ? -110 : 22);
    const r = ada.genislik * (0.50 + (s % 2) * 0.16) + 28;
    const hiz = (0.048 + (s % 3) * 0.014) * (s % 2 === 0 ? 1 : -1);
    const bazFaz = (s / SURU_SAYI) * Math.PI * 2;
    const elips = 0.66 + (s % 3) * 0.12;
    const dalisFaz = s * 1.45;

    // 0: Kadim Alfa Lider (büyük), 1: Sol kanat takipçisi, 2: Sağ kanat takipçisi
    const uyeAyar = [
      { olc: 3.6, yan:  0.0, geri: 0.000, kFaz: 0.0, ton: 0.25 },
      { olc: 2.1, yan: -8.5, geri: 0.048, kFaz: 1.4, ton: 0.58 },
      { olc: 1.9, yan:  8.5, geri: 0.056, kFaz: 2.7, ton: 0.78 }
    ];

    for (let u = 0; u < 3; u++) {
      const i = s * 3 + u;
      const ua = uyeAyar[u];
      aVatozYor[i * 4]     = cx;
      aVatozYor[i * 4 + 1] = cz;
      aVatozYor[i * 4 + 2] = r + ua.yan;
      aVatozYor[i * 4 + 3] = hiz;

      aVatozBil[i * 4]     = bazFaz - Math.sign(hiz) * ua.geri;
      aVatozBil[i * 4 + 1] = ua.olc;
      aVatozBil[i * 4 + 2] = ua.ton;
      aVatozBil[i * 4 + 3] = elips;

      aVatozOfs[i * 4]     = ua.yan;
      aVatozOfs[i * 4 + 1] = ua.geri;
      aVatozOfs[i * 4 + 2] = dalisFaz + u * 0.18;
      aVatozOfs[i * 4 + 3] = ua.kFaz;
    }
  }

  vatozGeo.setAttribute('aYor', new THREE.InstancedBufferAttribute(aVatozYor, 4));
  vatozGeo.setAttribute('aBil', new THREE.InstancedBufferAttribute(aVatozBil, 4));
  vatozGeo.setAttribute('aOfs', new THREE.InstancedBufferAttribute(aVatozOfs, 4));

  const vatozMat = new THREE.ShaderMaterial({
    uniforms: { uZaman: { value: 0 }, uGuc: { value: 1.0 } },
    vertexShader: /* glsl */`
      uniform float uZaman;
      attribute vec4 aYor;
      attribute vec4 aBil;
      attribute vec4 aOfs;
      varying vec2 vUv;
      varying float vTon;
      varying float vDerinlik; // 0 = zifiri derin abiste görünmez, 1 = yüzeye yakın tam hayalet parıltısı!
      varying float vKanatFaz;

      void main(){
        vUv = uv; vTon = aBil.z;
        float t = uZaman;
        float a = t * aYor.w + aBil.x;
        float rx = aYor.z, rz = aYor.z * aBil.w;

        // 8-şekilli / organik kavisli derin su rotası
        vec2 merkez = vec2(
          aYor.x + cos(a) * rx + sin(a * 2.0) * 18.0,
          aYor.y + sin(a) * rz
        );
        vec2 vel = vec2(
          (-sin(a) * rx + cos(a * 2.0) * 36.0) * aYor.w,
          (cos(a) * rz) * aYor.w
        );
        vec2 ileri = normalize(vel);
        vec2 sag   = vec2(-ileri.y, ileri.x);

        // Derinlik dalıp-çıkma döngüsü: zifiri çivit dipten yavaşça açılı yükselir, yüzey altında süzülür ve tekrar dalar!
        float dalisAci = t * 0.28 + aOfs.z;
        float derinDalga = sin(dalisAci);
        // -1 (derin abis) .. +1 (yüzey altı) -> yumuşak görünürlük zarfı
        vDerinlik = smoothstep(-0.55, 0.65, derinDalga);
        float pitch = cos(dalisAci) * 0.28; // yükselirken burun yukarı, dalarken burun aşağı açı!

        // Dönüş virajında gerçekçi içe yatış (banking roll: ~26°)
        float viraj = sin(a) * sign(aYor.w);
        float bankRoll = viraj * 0.44;

        vec3 p = position;
        float kanatUzak = abs(uv.x - 0.5) * 2.0;

        // Ağır, zarif, hipnotik su altı kanat çırpışı (kökten uca gecikmeli faz dalgası!)
        float kanatFaz = t * 2.05 + aOfs.w - kanatUzak * 1.35 - uv.y * 1.2;
        vKanatFaz = kanatFaz;
        if (uv.y <= 0.62) {
          float cirpma = sin(kanatFaz) * 0.46 * pow(kanatUzak, 1.45);
          p.y += cirpma;
          // Çırparken kanat ucu hafif içe kıvrılır
          p.x *= (1.0 - 0.05 * abs(cirpma));
        } else {
          // Uzun kamçı kuyruk akıntı dalgalanması
          float kt = (uv.y - 0.62) / 0.38;
          p.x += sin(t * 2.9 + aOfs.w - kt * 5.2) * 0.32 * kt * kt;
          p.y += cos(t * 2.2 + aOfs.w - kt * 4.0) * 0.18 * kt;
        }

        // Bank yatışı (Roll - Z ekseni etrafında) ve Dalış açısı (Pitch - X ekseni etrafında)
        float cr = cos(bankRoll), sr = sin(bankRoll);
        vec3 pr = vec3(p.x * cr - p.y * sr, p.x * sr + p.y * cr, p.z);
        float cp = cos(pitch), sp = sin(pitch);
        vec3 pp = vec3(pr.x, pr.y * cp + pr.z * sp, -pr.y * sp + pr.z * cp);

        pp *= aBil.y;

        // Derine daldığında perspektif olarak da hafif küçülür ve aşağı iner -> muazzam derin uçurum hissi!
        float derinOlcek = mix(0.68, 1.0, vDerinlik);
        pp *= derinOlcek;
        float yYukseklik = mix(-2.2, 0.08, vDerinlik) + pp.y * 0.42;

        vec3 wPos = vec3(
          merkez.x + ileri.x * pp.z + sag.x * pp.x,
          yYukseklik,
          merkez.y + ileri.y * pp.z + sag.y * pp.x
        );
        gl_Position = projectionMatrix * viewMatrix * vec4(wPos, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float uZaman, uGuc;
      varying vec2 vUv;
      varying float vTon;
      varying float vDerinlik;
      varying float vKanatFaz;

      void main(){
        if (vDerinlik < 0.015) discard;
        float kanat = abs(vUv.x - 0.5) * 2.0;

        // Koyu çivit suyun altından süzülen gizemli hayalet vatoz deseni:
        vec3 abisMavi    = vec3(0.08, 0.56, 0.96);
        vec3 kraliyetMor = vec3(0.42, 0.11, 0.92);
        vec3 derinCivit  = vec3(0.14, 0.18, 0.58);

        if (vUv.y > 0.60) {
          // Kamçı kuyruk: uca doğru eriyen ince biyolüminesan sinir çizgisi
          float kt = (vUv.y - 0.60) / 0.40;
          float iz = (1.0 - kt) * exp(-pow(kanat * 2.2, 2.0));
          vec3 kCol = mix(kraliyetMor, abisMavi, kt);
          gl_FragColor = vec4(kCol * iz * 0.62 * vDerinlik * uGuc, 1.0);
          return;
        }

        float kv = vUv.y / 0.60;
        // Kanat ön hücum kenarı (leading edge) jilet gibi elektrik mavisi-mor çizgi
        float kenarHat = smoothstep(0.62, 0.98, kanat);
        // Sırt omurgası ve kanatlara yayılan ince biyolüminesan sinir ağları
        float omurga = exp(-pow(kanat * 5.2, 2.0)) * (1.0 - smoothstep(0.75, 1.0, kv));
        float damar = pow(max(0.0, sin(kanat * 14.0 - kv * 8.0 + uZaman * 1.4)), 8.0) * 0.38 * (1.0 - kanat * 0.3);
        // Sırt benek rozetleri
        float rozet = smoothstep(0.68, 0.92, sin(vUv.x * 32.0) * sin(kv * 24.0)) * 0.34 * (1.0 - kanat * 0.5);

        // Derine indikçe rengi koyu çivit suyun içinde boğulur (gerçek su altı ışık soğurulması / extinction!)
        vec3 yuzeyRenk = mix(kraliyetMor, abisMavi, kenarHat * 0.72 + damar * 0.5 + (1.0 - vTon) * 0.25);
        vec3 suAltiRenk = mix(derinCivit, yuzeyRenk, pow(vDerinlik, 0.85));

        float I = (0.10 + kenarHat * 0.78 + omurga * 0.52 + damar + rozet) * pow(vDerinlik, 1.35);
        gl_FragColor = vec4(suAltiRenk * I * 0.62 * uGuc, 1.0);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });

  const vatozMesh = new THREE.InstancedMesh(vatozGeo, vatozMat, VATOZ_ADET);
  vatozMesh.frustumCulled = false;
  vatozMesh.renderOrder = 0;
  for (let i = 0; i < VATOZ_ADET; i++) vatozMesh.setMatrixAt(i, _birim);
  vatozMesh.instanceMatrix.needsUpdate = true;
  grup.add(vatozMesh);

  return {
    gorunurAyarla(v) { grup.visible = !!v; },
    gucAyarla(v) {
      yaprakMat.uniforms.uGuc.value = v;
      sisMat.uniforms.uGuc.value = v;
      vatozMat.uniforms.uGuc.value = v;
      grup.visible = v > 0.02;
    },
    guncelle(t, ox, oz) {
      yaprakMat.uniforms.uZaman.value = t;
      sisMat.uniforms.uZaman.value = t;
      sisMat.uniforms.uOyuncu.value.set(ox, oz);
      vatozMat.uniforms.uZaman.value = t;
    },
    sil() {
      S.remove(grup);
      grup.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
    }
  };
}
