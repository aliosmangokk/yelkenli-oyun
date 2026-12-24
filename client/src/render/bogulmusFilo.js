// BOĞULMUŞ FİLO MONTAJ & CANLI TON/ANİMASYON MODÜLÜ
// Dipsiz Hükümdar ('hukumdar') & Lanetli Boğulmuşlar ('muhafiz')
// • 100% GPU vertex-shader tabanlı (0 CPU yükü · 1 Draw Call) gemi tepesinde dönen abis turkuazlı karga/akbaba sürüsü
// • Pruva kurukafa, borda kaburga yarığı ve kıç fenerlerinde yumuşak volümetrik soğuk ruh halesi
import * as THREE from 'three';
import { kalipDokuHazir } from './gemiKalip.js';
import { bogulmusFiloGovde, bogulmusDokulariOnIsit } from './bogulmusFiloGovde.js';
import { bogulmusFiloArma, bogulmusBayrakDalga, bogulmusYelkenOnIsit } from './bogulmusFiloArma.js';

export const BOGULMUS_TONLAR = {
  abis_kabuk: {
    ad: 'Abis Kabuğu',
    govde: [1.88, 2.08, 2.24],
    guverte: [1.42, 1.54, 1.64],
    kalip: [1.32, 1.38, 1.46],
    yosun: '#b6e0d4',
    parlama: '#14f0ff',
    cam: '#28f4ff',
    yelken: '#dceef4',
    yelkenEm: '#1eeeff',
    bayrak: '#143b4a',
    bayrakEm: '#14d8ec',
  },
  hollandali: {
    ad: 'Uçan Hollandalı',
    govde: [1.74, 2.18, 1.88],
    guverte: [1.32, 1.60, 1.42],
    kalip: [1.22, 1.46, 1.30],
    yosun: '#9de6b8',
    parlama: '#38ffb2',
    cam: '#5cffc4',
    yelken: '#d8f4e8',
    yelkenEm: '#36ffa8',
    bayrak: '#123e32',
    bayrakEm: '#2effa2',
  },
  batik_zehir: {
    ad: 'Batık Zehir',
    govde: [1.78, 1.98, 2.18],
    guverte: [1.35, 1.48, 1.40],
    kalip: [1.30, 1.44, 1.24],
    yosun: '#a6dc82',
    parlama: '#94ff2e',
    cam: '#b2ff4a',
    yelken: '#e2f2d2',
    yelkenEm: '#98ff2e',
    bayrak: '#263a14',
    bayrakEm: '#8eff28',
  },
};

export function bogulmusDokuHazir() {
  bogulmusDokulariOnIsit();
  return kalipDokuHazir();
}

// Oyun açıldıktan sonra boşta (requestIdleCallback) küçük dilimler halinde kalıp dokularını, yelken kanvaslarını ve gövde/arma ağlarını ısıtır -> baskın anında 0 ms takılma!
export function bogulmusOnIsitAdim(adimNo) {
  if (adimNo === 0) bogulmusDokulariOnIsit();
  else if (adimNo === 1) bogulmusYelkenOnIsit();
  else if (adimNo === 2) { const g = bogulmusFiloGovde('hukumdar'); bogulmusFiloArma(g.olcu, 'hukumdar'); }
  else if (adimNo === 3) { const g = bogulmusFiloGovde('muhafiz'); bogulmusFiloArma(g.olcu, 'muhafiz'); }
}

// =============================================================================
// 1. GPU TABANLI ABİS KARGA / AKBABA SÜRÜSÜ (0 CPU YÜKÜ · 1 DRAW CALL)
// Her kuş yalnızca 4 kıvrık kanat üçgenidir; yörünge, dönüş yatışı ve kanat çırpma
// tamamen vertex shader'da (uT ile) döner. Koyu gölge çekirdek + abis turkuazı kanat uçları!
// =============================================================================
const KARGA_GEO_CACHE = new Map();

function kargaSuruGeoAl(tip) {
  if (KARGA_GEO_CACHE.has(tip)) return KARGA_GEO_CACHE.get(tip);
  const boss = tip === 'hukumdar';
  const adet = boss ? 16 : 11;
  // Her kuş 4 üçgen = 12 köşe (sağ iç/dış kanat + sol iç/dış kanat + kuyruk kama etkisi)
  const vSay = adet * 12;
  const pos = new Float32Array(vSay * 3);     // yerel kuş şekli: x = ileri (gaga->kuyruk), z = kanat açıklığı, y = 0
  const kenar = new Float32Array(vSay * 2);   // x = kanat açıklık oranı (0 gövde..1 kanat ucu), y = ön/arka kenar (1 uç/arka, 0 iç)
  const yorunge = new Float32Array(vSay * 4); // x = rx, y = rz, z = yBaz, w = hiz
  const fazlar = new Float32Array(vSay * 3);  // x = faz0, y = kanatHiz, z = boy

  let seed = boss ? 4177 : 8321;
  const rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Tek kuş şablonu (4 üçgen, kıvrık avcı akbaba/karga silüeti)
  // [lx, lz, kanatU, kenarV]
  const sablon = [
    // Sağ iç kanat
    [ 0.68,  0.00, 0.00, 0.25],
    [-0.58,  0.00, 0.00, 0.45],
    [ 0.16,  0.92, 0.52, 0.72],
    // Sağ dış kanat (geriye süpürülmüş keskin akbaba ucu)
    [ 0.16,  0.92, 0.52, 0.72],
    [-0.42,  0.54, 0.36, 0.85],
    [-0.56,  1.88, 1.00, 1.00],
    // Sol iç kanat
    [ 0.68,  0.00, 0.00, 0.25],
    [ 0.16, -0.92, 0.52, 0.72],
    [-0.58,  0.00, 0.00, 0.45],
    // Sol dış kanat
    [ 0.16, -0.92, 0.52, 0.72],
    [-0.56, -1.88, 1.00, 1.00],
    [-0.42, -0.54, 0.36, 0.85],
  ];

  let vi = 0;
  for (let b = 0; b < adet; b++) {
    const halka = b % 4;
    const rx = (boss ? 9.2 : 7.2) + halka * 2.0 + rn() * 1.8;
    const rz = (boss ? 5.8 : 4.5) + ((b + 1) % 4) * 1.45 + rn() * 1.4;
    const yBaz = (boss ? 19.6 : 15.4) + (b % 4) * 2.15 + rn() * 1.9;
    const yon = b % 3 === 0 ? -1 : 1;
    const hiz = (0.54 + rn() * 0.28) * yon;
    const faz0 = (b / adet) * Math.PI * 2 + rn() * 0.55;
    const kanatHiz = 5.8 + rn() * 2.6;
    // 55° oyun haritası kamerasından direklerin üstünde dolgun ve net okunan karga sürüsü!
    const boy = (boss ? 1.12 : 0.96) + rn() * 0.36;

    for (let k = 0; k < sablon.length; k++) {
      const [lx, lz, ku, kv] = sablon[k];
      pos[vi * 3] = lx * boy;
      pos[vi * 3 + 1] = 0;
      pos[vi * 3 + 2] = lz * boy;
      kenar[vi * 2] = ku;
      kenar[vi * 2 + 1] = kv;
      yorunge[vi * 4] = rx;
      yorunge[vi * 4 + 1] = rz;
      yorunge[vi * 4 + 2] = yBaz;
      yorunge[vi * 4 + 3] = hiz;
      fazlar[vi * 3] = faz0;
      fazlar[vi * 3 + 1] = kanatHiz;
      fazlar[vi * 3 + 2] = boy;
      vi++;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aKenar', new THREE.BufferAttribute(kenar, 2));
  geo.setAttribute('aYorunge', new THREE.BufferAttribute(yorunge, 4));
  geo.setAttribute('aFaz', new THREE.BufferAttribute(fazlar, 3));
  geo.userData.paylasimli = true;
  KARGA_GEO_CACHE.set(tip, geo);
  return geo;
}

function kargaSurusuKur(tip, kesmeDuzlemi) {
  const geo = kargaSuruGeoAl(tip);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uT: { value: 0 },
      uRuh: { value: new THREE.Color('#14f0ff') },
      uGuc: { value: 1.0 }
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    clipping: !!kesmeDuzlemi,
    clippingPlanes: kesmeDuzlemi ? [kesmeDuzlemi] : [],
    vertexShader: /* glsl */`
      attribute vec2 aKenar;
      attribute vec4 aYorunge;
      attribute vec3 aFaz;
      uniform float uT;
      varying vec2 vKenar;
      varying float vNabiz;
      #include <clipping_planes_pars_vertex>
      void main() {
        vKenar = aKenar;
        float rx = aYorunge.x, rz = aYorunge.y, yBaz = aYorunge.z, hiz = aYorunge.w;
        float faz = aFaz.x, kHiz = aFaz.y, boy = aFaz.z;

        // Elips yörünge + hafif süzülme dalgası (gemi yerel uzayında direk tepelerini sarar!)
        float a = faz + uT * hiz;
        float ca = cos(a), sa = sin(a);
        vec3 merkez = vec3(ca * rx + 0.6, yBaz + sin(a * 2.0 + faz) * 1.15, sa * rz);

        // Hareket teğeti ve kanat yatışı (dönüşe doğru doğal bank açısı!)
        vec3 fwd = normalize(vec3(-sa * rx * hiz, cos(a * 2.0 + faz) * 1.15 * hiz, ca * rz * hiz));
        vec3 up0 = vec3(0.0, 1.0, 0.0);
        vec3 right = normalize(cross(fwd, up0));
        vec3 up = normalize(cross(right, fwd));

        // Kıvrık kanat çırpma (iç kanat hafif, dış kanat ucu gecikmeli ve geniş)
        float cirp = sin(uT * kHiz + faz - aKenar.x * 0.72);
        float kanatY = cirp * (0.24 + 0.76 * aKenar.x) * aKenar.x * boy * 1.25;
        // Dönüş yönüne doğru yumuşak yatış
        float bank = -sign(hiz) * 0.28;
        float cb = cos(bank), sb = sin(bank);
        vec3 rB = right * cb + up * sb;
        vec3 uB = up * cb - right * sb;

        vec3 yerel = merkez + fwd * position.x + rB * position.z + uB * kanatY;
        vNabiz = 0.74 + 0.26 * sin(uT * 3.1 + faz * 2.0);

        vec4 mvPosition = modelViewMatrix * vec4(yerel, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uRuh;
      uniform float uGuc;
      varying vec2 vKenar;
      varying float vNabiz;
      #include <clipping_planes_pars_fragment>
      void main() {
        #include <clipping_planes_fragment>
        // Koyu abis karga gövdesi + kanat uçlarında ve kenarlarda belirgin biyolüminesan abis turkuazı parlaması!
        float ucParla = smoothstep(0.24, 0.96, vKenar.x) * (0.54 + 0.46 * vKenar.y);
        float omurga = (1.0 - smoothstep(0.0, 0.36, vKenar.x)) * 0.28;
        vec3 koyu = vec3(0.012, 0.040, 0.064);
        vec3 col = mix(koyu, uRuh * 1.48, clamp(ucParla * 0.95 + omurga, 0.0, 1.0));
        col += vec3(0.82, 0.99, 1.0) * pow(ucParla, 2.2) * 0.62 * vNabiz;
        float alfa = clamp((0.92 - vKenar.x * 0.10) * uGuc, 0.0, 0.96);
        gl_FragColor = vec4(col, alfa);
      }`
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'abis_karga_surusu';
  mesh.frustumCulled = false;
  mesh.renderOrder = 16;
  return mesh;
}

// =============================================================================
// 2. VOLÜMETRİK SOĞUK RUH HALESİ (PRUVA ÇENE + KABURGA YARIĞI + KIÇ FENERLER)
// Çok hafif, yumuşak radial sis parıltısı — asla oyuncak parlak top değil!
// =============================================================================
let _haleDoku = null;
function haleDokuAl() {
  if (_haleDoku) return _haleDoku;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  gr.addColorStop(0.0, 'rgba(225,254,255,0.85)');
  gr.addColorStop(0.24, 'rgba(90,242,255,0.44)');
  gr.addColorStop(0.58, 'rgba(20,185,220,0.14)');
  gr.addColorStop(1.0, 'rgba(0,40,60,0.0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  _haleDoku = new THREE.CanvasTexture(c);
  return _haleDoku;
}

const _haleMatCache = new Map();
function haleGrubuKur(tip, kesmeDuzlemi) {
  const boss = tip === 'hukumdar';
  const grup = new THREE.Group();
  grup.name = 'abis_ruh_haleleri';
  const anahtar = tip + '|' + (kesmeDuzlemi ? (kesmeDuzlemi.constant ?? '1') : '0');
  let mat = _haleMatCache.get(anahtar);
  if (!mat) {
    mat = new THREE.SpriteMaterial({
      map: haleDokuAl(),
      color: new THREE.Color('#14f0ff'),
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      clippingPlanes: kesmeDuzlemi ? [kesmeDuzlemi] : []
    });
    mat.userData.paylasimli = true;
    _haleMatCache.set(anahtar, mat);
  } else if (kesmeDuzlemi) {
    mat.clippingPlanes = [kesmeDuzlemi];
  }

  // [x, y, z, boy] — pruva kurukafa çene, borda kaburga yarığı iki yan, kıç fenerler/kasa
  const noktalar = boss
    ? [
        [12.3, 5.6, 0.0, 6.2],     // Pruva Kırık Taçlı kurukafa & çene içi soğuk nefes
        [0.4, 2.0, 2.95, 5.2],     // Sancak kaburga yarığı halesi
        [0.4, 2.0, -2.95, 5.2],    // İskele kaburga yarığı halesi
        [-8.15, 6.9, 0.0, 4.4],    // Mühürlü Abis Kasası mühür halesi
        [-12.2, 9.6, 0.0, 5.4],    // Kıç katedral merkez feneri
      ]
    : [
        [9.5, 4.5, 0.0, 4.6],      // Pruva kurukafa çene
        [0.1, 1.7, 2.35, 3.8],     // Sancak kaburga yarığı
        [0.1, 1.7, -2.35, 3.8],    // İskele kaburga yarığı
        [-9.6, 7.2, 0.0, 4.2],     // Kıç katedral feneri
      ];

  for (const [x, y, z, boy] of noktalar) {
    const sp = new THREE.Sprite(mat);
    sp.position.set(x, y, z);
    sp.scale.set(boy, boy, 1);
    sp.renderOrder = 13;
    grup.add(sp);
  }
  return { grup, mat };
}

export function bogulmusGemiYap(tip = 'hukumdar', { kesmeDuzlemi = null } = {}) {
  const kok = new THREE.Group();
  kok.name = 'bogulmus_' + tip;
  // KRİTİK: gemiPoz ile tam uyum için YXZ dönüş sırası
  kok.rotation.order = 'YXZ';

  const g = bogulmusFiloGovde(tip, { kesmeDuzlemi });
  const a = bogulmusFiloArma(g.olcu, tip, { kesmeDuzlemi });
  const kargalar = kargaSurusuKur(tip, kesmeDuzlemi);
  const haleler = haleGrubuKur(tip, kesmeDuzlemi);

  kok.add(g.grup);
  kok.add(a.grup);
  kok.add(haleler.grup);
  kok.add(kargalar);

  const sag = g.uclar.slice().sort((p1, p2) => p1[0] - p2[0]);
  const sol = sag.map(([x, y, z]) => [x, y, -z]);
  const pruva = tip === 'hukumdar'
    ? [g.olcu.xBas0 + 4.4, g.olcu.HAT - .25, 0]
    : [g.olcu.xBas0 + 3.2, g.olcu.HAT - .25, 0];
  const namlular = { sag, sol, pruva };

  const { max } = g.olcu.kutu;
  g.grup.userData = {
    govde: true,
    tip,
    boyC: tip === 'hukumdar' ? 1.42 : 1.12,
    enC: +(max.z / 2.52).toFixed(3),
    topY: tip === 'hukumdar' ? 2.6 : 2.1,
    pruvaX: +(max.x * .90).toFixed(2),
    namlular,
  };

  // Parlayan abis feneri / vitray / kaburga çekirdeği referansları
  const fenerIsik = {
    cam: g.mat.cam,
    cekirdek: g.mat.cekirdek,
    yelkenArmali: a.mat.yelkenArmali,
    bayrak: a.mat.bayrak,
    hale: haleler.mat,
    baz: { cam: .92, cekirdek: 1.35, yelkenArmali: .72, bayrak: .34, hale: .32 },
  };

  function tonUygula(tonAd = 'abis_kabuk') {
    const t = BOGULMUS_TONLAR[tonAd] || BOGULMUS_TONLAR.abis_kabuk;
    g.mat.govde.color.setRGB(...t.govde);
    g.mat.guverte.color.setRGB(...t.guverte);
    g.mat.kalip.color.setRGB(...t.kalip);
    g.mat.yosun.color.set(t.yosun);
    g.mat.cekirdek.emissive.set(t.parlama);
    g.mat.cam.emissive.set(t.cam);
    a.mat.yosun.color.set(t.yosun);
    a.mat.yelkenArmali.color.set(t.yelken);
    a.mat.yelkenArmali.emissive.set(t.yelkenEm);
    a.mat.yelken.emissive.set(t.parlama);
    a.mat.bayrak.color.set(t.bayrak);
    a.mat.bayrak.emissive.set(t.bayrakEm);
    kargalar.material.uniforms.uRuh.value.set(t.parlama);
    haleler.mat.color.set(t.parlama);
  }

  const bayrakBoy = a.bayrakG.userData.bayrakBoy || 6.2;
  const faz = tip === 'hukumdar' ? 0 : 1.7;

  function guncelle(T) {
    // 1. Çatallı lanetli bayrak dalgalanması + GPU abis kargaları loop
    bogulmusBayrakDalga(a.bayrakG, T, bayrakBoy);
    kargalar.material.uniforms.uT.value = T + faz;
    // 2. Gövde içi abis kaburga yarığı, vitray pencereler, fenerler, haleler ve amblemde nefes alan parlama
    const nefes = .86 + .20 * Math.sin(T * 2.15 + faz) + .06 * Math.sin(T * 5.3 + faz);
    fenerIsik.cekirdek.emissiveIntensity = fenerIsik.baz.cekirdek * nefes;
    fenerIsik.cam.emissiveIntensity = fenerIsik.baz.cam * (.90 + .14 * Math.sin(T * 1.85 + faz + .8));
    fenerIsik.yelkenArmali.emissiveIntensity = fenerIsik.baz.yelkenArmali * (.88 + .16 * Math.sin(T * 2.15 + faz + .4));
    fenerIsik.bayrak.emissiveIntensity = fenerIsik.baz.bayrak * nefes;
    haleler.mat.opacity = fenerIsik.baz.hale * nefes;
  }

  tonUygula('abis_kabuk');

  return {
    kok,
    govde: g.grup,
    arma: a.grup,
    kargalar,
    haleler: haleler.grup,
    namlular,
    fenerIsik,
    tonUygula,
    guncelle,
  };
}
