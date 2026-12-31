// Ruh Ağacı Koyu · AAA Sinematik Açısal 3-Katmanlı Denizanaları & Abis Ruh Sporları (Zero-GC, 120+ FPS)
// - Denizanaları artık dik duran beyaz toplar gibi değil; gerçek 3B yüzme vektörüne (38°–62° diyagonal açı!)
//   yatmış yarı-saydam koyu cam kubbesi, fırfırlı 4 tül kolu ve arkasında kavis çizerek süzülen 12 uzun ipek
//   dokunacıyla IMAX derin-deniz sinematiğinde yüzer.
// - Sabit 55° oyun kamerasını hiç bozmadan 3 farklı parallax ve açı katmanıyla sahneye derinlik boyutu katar.
import * as THREE from 'three';

function sinematikDenizanasiGeometri() {
  const pos = [], nor = [], rol = [], uvY = [], tFaz = [], idx = [];

  // 1) 12 Dilimli Zarif Cam Kubbe (Fluted Translucent Umbrella Bell)
  const SEG_U = 24, SEG_V = 12;
  const R = 1.0, H = 0.88;
  for (let iv = 0; iv <= SEG_V; iv++) {
    const v = iv / SEG_V;
    const phi = v * Math.PI * 0.57;
    const etekDisa = v > 0.76 ? Math.sin(((v - 0.76) / 0.24) * Math.PI) * 0.09 : 0;
    const rBaz = Math.sin(phi) * R + etekDisa;
    const y = Math.cos(phi) * H;
    for (let iu = 0; iu <= SEG_U; iu++) {
      const u = iu / SEG_U;
      const th = u * Math.PI * 2;
      const dilim = Math.cos(th * 12.0) * 0.032 * Math.sin(v * Math.PI);
      const dantel = v > 0.72 ? Math.sin(th * 12.0) * 0.048 * ((v - 0.72) / 0.28) : 0;
      const r = rBaz + dilim + dantel;
      const x = Math.cos(th) * r, z = Math.sin(th) * r;
      pos.push(x, y + dantel * 0.35, z);
      const nx = Math.cos(th) * Math.sin(phi), ny = Math.cos(phi), nz = Math.sin(th) * Math.sin(phi);
      const nl = Math.hypot(nx, ny, nz) || 1;
      nor.push(nx / nl, ny / nl, nz / nl);
      rol.push(0); uvY.push(v); tFaz.push(u);
    }
  }
  const st = SEG_U + 1;
  for (let iv = 0; iv < SEG_V; iv++) {
    for (let iu = 0; iu < SEG_U; iu++) {
      const a = iv * st + iu, b = a + st;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  // 2) İç Biyolüminesan Halka Çekirdek (beyaz top yapmayan ince zarif iç halka)
  const icTaban = pos.length / 3;
  const IC_U = 12, IC_V = 4;
  for (let iv = 0; iv <= IC_V; iv++) {
    const v = iv / IC_V;
    const phi = (0.25 + v * 0.65) * Math.PI * 0.6;
    const r = Math.sin(phi) * 0.34;
    const y = 0.24 + Math.cos(phi) * 0.22;
    for (let iu = 0; iu <= IC_U; iu++) {
      const u = iu / IC_U;
      const th = u * Math.PI * 2;
      pos.push(Math.cos(th) * r, y, Math.sin(th) * r);
      nor.push(Math.cos(th) * Math.sin(phi), Math.cos(phi), Math.sin(th) * Math.sin(phi));
      rol.push(1); uvY.push(v); tFaz.push(u);
    }
  }
  const icSt = IC_U + 1;
  for (let iv = 0; iv < IC_V; iv++) {
    for (let iu = 0; iu < IC_U; iu++) {
      const a = icTaban + iv * icSt + iu, b = a + icSt;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  // 3) 4 Uzun Fırfırlı Tül Kol (Oral Arms: rol=2) + 12 Uzun İpek Dokunaç İpliği (rol=3)
  const tuller = Array.from({ length: 4 }, (_, k) => ({
    th: (k / 4) * Math.PI * 2 + 0.38, rad: 0.22, boy: 3.45, kalin: 0.16, faz: k / 4, rTip: 2
  }));
  const iplikler = Array.from({ length: 12 }, (_, k) => ({
    th: (k / 12) * Math.PI * 2, rad: 0.78, boy: 4.4 + (k % 3) * 0.65, kalin: 0.036, faz: k / 12, rTip: 3
  }));

  const T_SEG = 14;
  for (const kol of [...tuller, ...iplikler]) {
    const cx = Math.cos(kol.th) * kol.rad;
    const cz = Math.sin(kol.th) * kol.rad;
    const duzlemSay = kol.rTip === 2 ? 2 : 1;
    for (let d = 0; d < duzlemSay; d++) {
      const aci = kol.th + d * (Math.PI * 0.5) + 0.35;
      const sx = Math.cos(aci), sz = Math.sin(aci);
      const taban = pos.length / 3;
      for (let s = 0; s <= T_SEG; s++) {
        const t = s / T_SEG;
        const firfir = kol.rTip === 2 ? (1.0 + 0.32 * Math.sin(t * 22.0 + kol.faz * 6.28)) : 1.0;
        const w = kol.kalin * (1.0 - Math.pow(t, 0.85) * 0.86) * firfir;
        const y = 0.10 - t * kol.boy;
        pos.push(cx - sx * w, y, cz - sz * w);
        nor.push(-sz, 0.12, sx);
        rol.push(kol.rTip); uvY.push(t); tFaz.push(kol.faz);

        pos.push(cx + sx * w, y, cz + sz * w);
        nor.push(-sz, 0.12, sx);
        rol.push(kol.rTip); uvY.push(t); tFaz.push(kol.faz);
      }
      for (let s = 0; s < T_SEG; s++) {
        const a = taban + s * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aRol', new THREE.Float32BufferAttribute(rol, 1));
  g.setAttribute('aUvY', new THREE.Float32BufferAttribute(uvY, 1));
  g.setAttribute('aTFaz', new THREE.Float32BufferAttribute(tFaz, 1));
  g.setIndex(idx);
  return g;
}

export function biyoAtmosferKur(S, { kutsalAgacMerkez = { x: 0, z: -260 } } = {}) {
  const ADET = 58; // Daha seçkin, kalabalık yapmayan, her biri sanat eseri gibi okunan sinematik dağılım
  const geo = sinematikDenizanasiGeometri();

  const aMerkez = new Float32Array(ADET * 4);  // (x0, y0, z0, olcek)
  const aYorunge = new Float32Array(ADET * 4); // (akintiAci, hiz, faz, dalgaGenlik)
  const aKatman = new Float32Array(ADET * 4);  // (katman 0..2, renkTon, yatisAci, nabizHiz)

  for (let i = 0; i < ADET; i++) {
    // 3 Sinematik Açısal Derinlik Katmanı:
    // - 0..21 (%38): Alt Derin Abis/Sis Katmanı (y=2.4..6.0m, küçük çevik sürüler, parallax=0)
    // - 22..49 (%48): Orta Yelken & Falez Katmanı (y=9.5..20.0m, diyagonal süzülen zarif medüzler, parallax=-0.09)
    // - 50..57 (8 adet Özel Ön-Plan Kadim Medüz!): Yüksek Tavan (y=30..44m, büyük & tül kadar şeffaf, parallax=-0.26!)
    let kat = 1, y0 = 13, olcek = 2.4, hiz = 4.2;
    if (i < 22) {
      kat = 0;
      y0 = 2.4 + Math.random() * 3.6;
      olcek = 1.35 + Math.random() * 0.75;
      hiz = 4.5 + Math.random() * 2.5;
    } else if (i < 50) {
      kat = 1;
      y0 = 9.5 + Math.random() * 10.5;
      olcek = 2.15 + Math.random() * 1.15;
      hiz = 3.6 + Math.random() * 2.2;
    } else {
      kat = 2;
      y0 = 30.0 + Math.random() * 14.0;
      olcek = 4.2 + Math.random() * 1.6;
      hiz = 2.6 + Math.random() * 1.4; // Ağır çekim heybetli ön-plan süzülüşü
    }

    let x0, z0;
    if (i % 5 === 0 && kat < 2) {
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 165;
      x0 = kutsalAgacMerkez.x + Math.cos(a) * d;
      z0 = kutsalAgacMerkez.z + Math.sin(a) * d;
    } else {
      x0 = (Math.random() - 0.5) * 760;
      z0 = (Math.random() - 0.5) * 760;
    }

    // Kamerada kubbesi ve uzun kuyrukları profilden (3/4 diyagonal açıyla!) görünecek akıntı yönleri
    const diyagonalYonler = [0.42, 0.85, 2.35, 2.78, -0.62, -2.45];
    const anaYon = diyagonalYonler[i % diyagonalYonler.length] + (Math.random() - 0.5) * 0.32;

    aMerkez[i * 4]     = x0;
    aMerkez[i * 4 + 1] = y0;
    aMerkez[i * 4 + 2] = z0;
    aMerkez[i * 4 + 3] = olcek;

    aYorunge[i * 4]     = anaYon;
    aYorunge[i * 4 + 1] = hiz;
    aYorunge[i * 4 + 2] = Math.random() * 100.0;
    aYorunge[i * 4 + 3] = 16.0 + Math.random() * 22.0;

    aKatman[i * 4]     = kat;
    aKatman[i * 4 + 1] = Math.random();
    // 0.68..1.05 radyan (40°–60°) yatış açısı -> kamera üstten baktığında top gibi değil, tam sinematik profil görünür!
    aKatman[i * 4 + 2] = 0.72 + Math.random() * 0.34;
    aKatman[i * 4 + 3] = (kat === 2 ? 0.95 : 1.32) + Math.random() * 0.45;
  }

  geo.setAttribute('aMerkez', new THREE.InstancedBufferAttribute(aMerkez, 4));
  geo.setAttribute('aYorunge', new THREE.InstancedBufferAttribute(aYorunge, 4));
  geo.setAttribute('aKatman', new THREE.InstancedBufferAttribute(aKatman, 4));

  const jellyMat = new THREE.ShaderMaterial({
    uniforms: {
      uZaman: { value: 0 },
      uogunluk: { value: 1.0 },
      uOyuncu: { value: new THREE.Vector2(0, 0) }
    },
    vertexShader: /* glsl */`
      uniform float uZaman;
      uniform float uogunluk;
      uniform vec2 uOyuncu;
      attribute float aRol;
      attribute float aUvY;
      attribute float aTFaz;
      attribute vec4 aMerkez;
      attribute vec4 aYorunge;
      attribute vec4 aKatman;

      varying float vRol;
      varying float vUvY;
      varying float vTFaz;
      varying float vNabiz;
      varying float vFazHam;
      varying float vRenkTon;
      varying float vKatman;
      varying vec3 vN;
      varying vec3 vV;

      void main(){
        vRol = aRol; vUvY = aUvY; vTFaz = aTFaz;
        vRenkTon = aKatman.y; vKatman = aKatman.x;

        float gorunur = step(fract(aKatman.y * 7.13 + aYorunge.z * 0.17), uogunluk);
        float t = uZaman;
        float faz = t * aKatman.w + aYorunge.z;
        vFazHam = faz;

        // Gerçek denizanası jet-itki ritmi: yavaş zarif açılma -> güçlü itki kasılması -> süzülme (glide)!
        float cyc = fract(faz * 0.1591549); // 0..1
        float kasilma = sin(pow(cyc, 0.68) * 3.14159265);
        float itkiSurge = pow(sin(cyc * 3.14159265), 1.6);
        vNabiz = kasilma;

        // 1) Akıcı 3B Diyagonal Süzülme Yolu ve Anlık Yüzme Teğeti (T)
        float yon = aYorunge.x;
        vec2 ileri2 = vec2(cos(yon), sin(yon));
        vec2 yan2   = vec2(-ileri2.y, ileri2.x);

        float ilerleme = t * aYorunge.y + itkiSurge * 1.35 * aMerkez.w * 0.45;
        float menderes = sin(t * 0.22 + aYorunge.z) * aYorunge.w;
        float dMenderes = cos(t * 0.22 + aYorunge.z) * aYorunge.w * 0.22;

        float parallax = aKatman.x > 1.5 ? -0.26 : (aKatman.x > 0.5 ? -0.09 : 0.0);
        vec2 bazXZ = aMerkez.xz + uOyuncu * parallax + ileri2 * ilerleme + yan2 * menderes;
        vec2 rel = mod(bazXZ - uOyuncu + 390.0, 780.0) - 390.0;
        vec2 dunyaXZ = uOyuncu + rel;

        float yDalga = sin(t * 0.34 + aYorunge.z * 0.7) * 3.2 + itkiSurge * 0.55;
        float dyDalga = cos(t * 0.34 + aYorunge.z * 0.7) * 3.2 * 0.34;
        float dunyaY = aMerkez.y + yDalga;

        // Yüzme doğrultusu vektörü: yatay hareket + hafif yukarı eğim -> kamerada muazzam 3/4 sinematik açı!
        vec2 yatayHiz = normalize(ileri2 * aYorunge.y + yan2 * dMenderes);
        float yatis = aKatman.z; // 40°..60° yatış
        vec3 eksenY = normalize(vec3(
          yatayHiz.x * sin(yatis),
          cos(yatis) + dyDalga * 0.12,
          yatayHiz.y * sin(yatis)
        ));
        vec3 eksenX = normalize(cross(vec3(0.0, 1.0, 0.0), eksenY));
        vec3 eksenZ = cross(eksenX, eksenY);

        // 2) Kubbe Kasılması ve Uzun İpek Dokunaçların Kavisli Akış Fiziği
        vec3 p = position;
        vec3 n = normal;

        if (aRol < 0.5) {
          float etekK = smoothstep(0.12, 1.0, aUvY);
          float rK = 1.08 - 0.30 * kasilma * etekK;
          float yK = 0.92 + 0.18 * kasilma * (1.0 - aUvY * 0.35);
          p.xz *= rK;
          p.y *= yK;
          float dantel = sin(aTFaz * 75.398 + faz * 1.4) * 0.03 * etekK;
          p.xz += normalize(p.xz + vec2(1e-4)) * dantel;
        } else if (aRol < 1.5) {
          p *= (0.94 + 0.16 * kasilma);
        } else {
          // Uzun tül kollar ve 12 ipek dokunaç: yüzme kavisini gecikmeli takip eden zarif sinematik kuyruk!
          float gecikme = aUvY * 3.4;
          float amp = aRol < 2.5 ? 0.34 : 0.48;
          float s1 = sin(faz * 1.15 - gecikme + aTFaz * 6.28318) * amp * pow(aUvY, 1.45);
          float s2 = cos(faz * 0.92 - gecikme * 1.2 + aTFaz * 12.566) * (amp * 0.78) * pow(aUvY, 1.45);
          // Yerçekimi/akıntı sarkması: eğik yüzen denizanasının kuyruğu arkada yumuşak bir yay çizer!
          float kavis = pow(aUvY, 1.7) * 0.55;
          p.x += s1;
          p.z += s2 - kavis;
          p.y *= (0.94 + 0.14 * kasilma);
        }

        // Yerel koordinattan 3B yüzme çatısına (eksenX, eksenY, eksenZ) dönüştür
        vec3 donmusP = eksenX * p.x + eksenY * p.y + eksenZ * p.z;
        vec3 donmusN = eksenX * n.x + eksenY * n.y + eksenZ * n.z;

        vec3 wPos = vec3(dunyaXZ.x, dunyaY, dunyaXZ.y) + donmusP * (aMerkez.w * gorunur);
        vN = normalize(donmusN);
        vV = normalize(cameraPosition - wPos);
        gl_Position = projectionMatrix * viewMatrix * vec4(wPos, 1.0);
      }`,
    fragmentShader: /* glsl */`
      varying float vRol;
      varying float vUvY;
      varying float vTFaz;
      varying float vNabiz;
      varying float vFazHam;
      varying float vRenkTon;
      varying float vKatman;
      varying vec3 vN;
      varying vec3 vV;

      void main(){
        // Koyu gizem paleti: beyaz patlama YOK! Derin okyanus camgöbeği, abis safiri ve imparatorluk koyu moru!
        vec3 abisCamgobegi = vec3(0.08, 0.68, 0.98);
        vec3 derinSafir    = vec3(0.10, 0.30, 0.92);
        vec3 kraliyetMor   = vec3(0.44, 0.12, 0.94);

        vec3 disMavi = mix(abisCamgobegi, derinSafir, vRenkTon * 0.65);
        // Ön-plan dev medüzleri tül gibi yarı-saydamdır (altındaki gemiyi asla kapatmaz, sinematik çerçeve kurar!)
        float katmanSaydam = vKatman > 1.5 ? 0.50 : (vKatman < 0.5 ? 0.82 : 0.92);

        if (vRol < 0.5) {
          // Şeffaf Koyu Cam Kubbe: İçi karanlık/şeffaf (0.06), yalnız jilet gibi dış Fresnel zar ve 12 sinir damarı parlar!
          float ndv = abs(dot(normalize(vN), normalize(vV)));
          float fresnelInce = pow(1.0 - ndv, 3.2);
          float fresnelYum  = pow(1.0 - ndv, 1.6) * 0.16;
          float damar12 = pow(0.5 + 0.5 * cos(vTFaz * 6.283185 * 12.0), 11.0) * 0.48;
          // Kubbe tepesinden eteğe akan biyolüminesan sinir halkası!
          float sinirAkis = exp(-pow((fract(vFazHam * 0.22) - vUvY) * 5.5, 2.0)) * 0.42;
          float etekKenar = smoothstep(0.78, 1.0, vUvY) * 0.62;

          vec3 renk = mix(disMavi, kraliyetMor, (1.0 - vUvY) * 0.48 + damar12 * 0.55);
          renk = mix(renk, vec3(0.46, 0.88, 1.0), fresnelInce * 0.45 + etekKenar * 0.30);

          float I = (0.05 + fresnelYum + fresnelInce * 1.15 + damar12 + sinirAkis * (0.4 + damar12) + etekKenar)
                  * (0.76 + 0.30 * vNabiz);
          gl_FragColor = vec4(renk * I * katmanSaydam, 1.0);
        } else if (vRol < 1.5) {
          // İç koyu mor-safir kalp halkası (kontrollü, gizemli)
          vec3 kalp = mix(kraliyetMor, abisCamgobegi, 0.30 + 0.25 * vNabiz);
          gl_FragColor = vec4(kalp * (0.38 + 0.34 * vNabiz) * katmanSaydam, 1.0);
        } else if (vRol < 2.5) {
          // 4 Uzun Fırfırlı Tül Kol (Oral Arms): koyu mor-mavi tül perdesi
          float sonum = pow(1.0 - vUvY, 1.25);
          float akis = 0.55 + 0.45 * sin(vUvY * 9.0 - vFazHam * 1.8);
          vec3 tulRenk = mix(kraliyetMor, disMavi, 0.35 + 0.45 * (1.0 - vUvY));
          gl_FragColor = vec4(tulRenk * sonum * akis * 0.46 * katmanSaydam, 1.0);
        } else {
          // 12 Uzun İpek Dokunaç İpliği: üzerlerinden aşağı doğru biyolüminesan ışık damlaları kayar!
          float sonum = pow(1.0 - vUvY, 1.15);
          float damla = exp(-pow((fract(vFazHam * 0.28 + vTFaz * 2.0) - vUvY) * 7.5, 2.0));
          vec3 ipRenk = mix(disMavi, kraliyetMor, vUvY * 0.72);
          float I = sonum * (0.32 + 0.85 * damla);
          gl_FragColor = vec4(ipRenk * I * 0.72 * katmanSaydam, 1.0);
        }
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });

  const jellyMesh = new THREE.InstancedMesh(geo, jellyMat, ADET);
  jellyMesh.frustumCulled = false;
  jellyMesh.renderOrder = 6;
  const _birim = new THREE.Matrix4();
  for (let i = 0; i < ADET; i++) jellyMesh.setMatrixAt(i, _birim);
  jellyMesh.instanceMatrix.needsUpdate = true;
  S.add(jellyMesh);

  // ===========================================================================
  // 2) 3-DERİNLİK KATMANLI ABİS RUH SPORLARI (Çok Zarif, Kalabalık Yapmayan)
  // ===========================================================================
  const SPOR_SAYI = 380;
  const sPos = new Float32Array(SPOR_SAYI * 3);
  const sBilgi = new Float32Array(SPOR_SAYI * 4);
  for (let i = 0; i < SPOR_SAYI; i++) {
    if (i < 110) {
      const a = Math.random() * Math.PI * 2, d = 14 + Math.random() * 145;
      sPos[i * 3]     = kutsalAgacMerkez.x + Math.cos(a) * d;
      sPos[i * 3 + 1] = 1.5 + Math.random() * 28.0;
      sPos[i * 3 + 2] = kutsalAgacMerkez.z + Math.sin(a) * d;
    } else {
      sPos[i * 3]     = (Math.random() - 0.5) * 780;
      sPos[i * 3 + 1] = 1.2 + Math.random() * 34.0;
      sPos[i * 3 + 2] = (Math.random() - 0.5) * 780;
    }
    sBilgi[i * 4]     = 0.20 + Math.random() * 0.45;
    sBilgi[i * 4 + 1] = Math.random() * Math.PI * 2;
    sBilgi[i * 4 + 2] = 1.5 + Math.random() * 2.6;
    sBilgi[i * 4 + 3] = Math.random();
  }

  const sporGeo = new THREE.BufferGeometry();
  sporGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sporGeo.setAttribute('aBilgi', new THREE.BufferAttribute(sBilgi, 4));

  const sporMat = new THREE.ShaderMaterial({
    uniforms: {
      uZaman: { value: 0 },
      uOyuncu: { value: new THREE.Vector2(0, 0) },
      uogunluk: { value: 1.0 }
    },
    vertexShader: /* glsl */`
      uniform float uZaman;
      uniform vec2 uOyuncu;
      uniform float uogunluk;
      attribute vec4 aBilgi;
      varying float vAlpha;
      varying float vTon;
      void main(){
        vTon = aBilgi.w;
        float gor = step(fract(aBilgi.w * 11.3), uogunluk);
        float t = uZaman * aBilgi.x + aBilgi.y;
        float prx = position.y > 22.0 ? -0.18 : -0.04;
        vec2 bazXZ = position.xz + uOyuncu * prx + vec2(sin(t * 0.65) * 10.0, cos(t * 0.52) * 10.0);
        vec2 rel = mod(bazXZ - uOyuncu + 390.0, 780.0) - 390.0;
        float y = position.y + sin(t * 0.95) * 2.4;
        vAlpha = (0.25 + 0.65 * (0.5 + 0.5 * sin(uZaman * 1.65 + aBilgi.y * 4.0))) * gor;
        vec4 mv = viewMatrix * vec4(uOyuncu.x + rel.x, y, uOyuncu.y + rel.y, 1.0);
        gl_PointSize = aBilgi.z * 250.0 / max(1.0, -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying float vAlpha;
      varying float vTon;
      void main(){
        if (vAlpha < 0.01) discard;
        vec2 d = gl_PointCoord - 0.5;
        float r = length(d);
        if (r > 0.5) discard;
        float h = pow(1.0 - r * 2.0, 2.2);
        vec3 mavi = vec3(0.12, 0.68, 1.0);
        vec3 mor  = vec3(0.46, 0.14, 0.96);
        vec3 c = mix(mavi, mor, smoothstep(0.2, 0.85, vTon));
        gl_FragColor = vec4(c * h * vAlpha * 0.95, 1.0);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });

  const sporPoints = new THREE.Points(sporGeo, sporMat);
  sporPoints.frustumCulled = false;
  sporPoints.renderOrder = 5;
  S.add(sporPoints);

  // ===========================================================================
  // 4) KUTSAL AĞAÇ MOR SPOR SÜTUNU (Liman Nirengi · 1 Draw Call · Zero-GC)
  // Ana Kutsal Ağaç'ın tepesinden göğe ağır ağır helezon çizerek yükselen yarı-saydam ruh sporları
  // ===========================================================================
  const SUTUN_ADET = 140;
  const stPos = new Float32Array(SUTUN_ADET * 3);
  const stBilgi = new Float32Array(SUTUN_ADET * 4);
  for (let i = 0; i < SUTUN_ADET; i++) {
    stPos[i * 3]     = kutsalAgacMerkez.x;
    stPos[i * 3 + 1] = 8.0;
    stPos[i * 3 + 2] = kutsalAgacMerkez.z;
    stBilgi[i * 4]     = Math.random();                  // başlangıç fazı (0..1 yükseklik döngüsü)
    stBilgi[i * 4 + 1] = Math.random() * Math.PI * 2.0;  // helezon açısı
    stBilgi[i * 4 + 2] = 4.5 + Math.random() * 17.0;     // taban yarıçapı (ağaç tacı çevresi)
    stBilgi[i * 4 + 3] = Math.random();                  // safir <-> imparator moru tonu
  }
  const sutunGeo = new THREE.BufferGeometry();
  sutunGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
  sutunGeo.setAttribute('aBilgi', new THREE.BufferAttribute(stBilgi, 4));
  const sutunMat = new THREE.ShaderMaterial({
    uniforms: { uZaman: { value: 0 }, uogunluk: { value: 1.0 } },
    vertexShader: /* glsl */`
      uniform float uZaman;
      uniform float uogunluk;
      attribute vec4 aBilgi;
      varying float vAlpha;
      varying float vTon;
      void main(){
        float h = fract(aBilgi.x + uZaman * 0.055);
        float aci = aBilgi.y + uZaman * 0.42 + h * 3.4;
        float r = aBilgi.z * (1.0 - h * 0.62) + sin(uZaman * 0.8 + aBilgi.y) * 1.4;
        vec3 p = position + vec3(cos(aci) * r, h * 86.0, sin(aci) * r);
        float zarf = smoothstep(0.0, 0.14, h) * (1.0 - smoothstep(0.62, 1.0, h));
        vAlpha = zarf * (0.45 + 0.55 * sin(uZaman * 2.2 + aBilgi.y * 3.0) * 0.5 + 0.25) * uogunluk;
        vTon = aBilgi.w;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_PointSize = (2.1 + (1.0 - h) * 2.2) * 280.0 / max(1.0, -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying float vAlpha;
      varying float vTon;
      void main(){
        if (vAlpha < 0.01) discard;
        vec2 d = gl_PointCoord - 0.5;
        float r = length(d);
        if (r > 0.5) discard;
        float h = pow(1.0 - r * 2.0, 2.1);
        vec3 mor   = vec3(0.54, 0.16, 0.98);
        vec3 safir = vec3(0.18, 0.72, 1.00);
        vec3 col = mix(mor, safir, smoothstep(0.65, 0.95, vTon));
        gl_FragColor = vec4(col * h * vAlpha * 0.85, 1.0);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const sutunPoints = new THREE.Points(sutunGeo, sutunMat);
  sutunPoints.frustumCulled = false;
  sutunPoints.renderOrder = 6;
  S.add(sutunPoints);

  return {
    gorunurAyarla(v) {
      const a = !!v;
      jellyMesh.visible = a;
      sporPoints.visible = a;
      sutunPoints.visible = a;
    },
    yogunlukAyarla(oran) {
      const k = Math.max(0, Math.min(1, oran));
      jellyMat.uniforms.uogunluk.value = k;
      sporMat.uniforms.uogunluk.value = k;
      sutunMat.uniforms.uogunluk.value = k;
    },
    guncelle(t, ox, oz) {
      jellyMat.uniforms.uZaman.value = t;
      jellyMat.uniforms.uOyuncu.value.set(ox, oz);
      sporMat.uniforms.uZaman.value = t;
      sporMat.uniforms.uOyuncu.value.set(ox, oz);
      sutunMat.uniforms.uZaman.value = t;
    },
    sil() {
      S.remove(jellyMesh, sporPoints, sutunPoints);
      jellyMesh.geometry.dispose(); jellyMat.dispose();
      sporGeo.dispose(); sporMat.dispose();
      sutunGeo.dispose(); sutunMat.dispose();
    }
  };
}
