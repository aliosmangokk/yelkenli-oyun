// Batık İmparatorluk — Ruh Ağacı Koyu (Karanlık Gizem · Yapay Işıksız Doğal Adalar · Yakamozsuz 6 Deniz Önizleme)
// - Sıfır mum/fener/sarı yapay ışık, sıfır dev merdiven, sıfır yakamoz!
// - Sabit 55° ortografik oyun kamerası (270m), parlayan mavi-mor gemiler, 3 katmanlı mavi denizanaları,
//   alçak gece sisi ve sinematik giriş sekansı ile tam gizem atmosferi.
import './render/renkYonetimi.js';
import * as THREE from 'three';
import { sahneKur, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI, ESKI_ISIK } from './render/sahne.js';
import {
  gemiYap, gemiPoz, dusmanGemisi, yelkenFloatUygula, yelkenGuncelle,
  yelkenGorselleriHazir, govdeBoyaUygula, glbBoyaUygula, glbGovdeHazirDinle
} from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { biyoDenizKur, biyoDumenSuyuKur, BIYO_DENIZ_STILLERI } from './render/biyoDeniz.js';
import { biyoKonturKur, BIYO_PALETLER } from './render/biyoKontur.js';
import { biyoAtmosferKur } from './render/biyoAtmosfer.js';
import { biyoAdaRuhuKur } from './render/biyoAdaRuhu.js';
import { SAF_RUH_STILLERI, npcSuKesmeVeStilBagla, ruhGemiKonturKur, ruhSavasVeCikisKur } from './render/ruhGemiVeEfekt.js';

const HARITA_YARICAP = 600;
const MPAY = 0.60;
const BLUR_PX = 6.5;

const wrap = document.getElementById('wrap');
const statEl = document.getElementById('stat-satir');
const aciklamaEl = document.getElementById('secili-aciklama');
const kartIzgaraEl = document.getElementById('deniz-kartlar');
const sinemaEl = document.getElementById('sinema-katman');

const { R, S, C: K, kameraTakip, ciz } = sahneKur(wrap, {
  genislik: () => wrap.clientWidth || window.innerWidth,
  yukseklik: () => wrap.clientHeight || window.innerHeight,
  pikselOrani: Math.min(window.devicePixelRatio || 1, 2),
  golgeBoyu: 1024
});
R.localClippingEnabled = true;

let hemiLight = null, gunesLight = null;
S.traverse((o) => {
  if (o.isHemisphereLight) hemiLight = o;
  if (o.isDirectionalLight) gunesLight = o;
});

const tumKonturlar = [];
const adaMatList = [];
let aktifDenizStil = BIYO_DENIZ_STILLERI[0];
let geceCarpan = 0.88; // Varsayılan: Derin Gizem karanlığı

// =============================================================================
// 1. YAKAMOZSUZ 6 KARANLIK DENİZ MOTORU & BİYOLÜMİNESAN DÜMEN SUYU
// =============================================================================
const deniz = biyoDenizKur(S);
const dumenSuyu = biyoDumenSuyuKur(S, 440);

function sahneIsikVeKiyiSenkronla() {
  const c = aktifDenizStil.cfg;
  S.background = new THREE.Color(c.bg);
  if (gunesLight) {
    gunesLight.color.setHex(c.gunesC);
    gunesLight.intensity = c.gunesG * geceCarpan * ESKI_ISIK;
  }
  if (hemiLight) {
    hemiLight.color.setHex(c.hemiU);
    hemiLight.groundColor.setHex(c.hemiA);
    hemiLight.intensity = c.hemiG * geceCarpan * ESKI_ISIK;
  }
  const kiyiCol = new THREE.Color(c.deep).lerp(new THREE.Color(c.mid), 0.52);
  for (const m of adaMatList) {
    m.uniforms.uKiyiRenk.value.copy(kiyiCol);
    m.uniforms.uKaranlik.value = 0.66 + 0.24 * Math.min(1.25, geceCarpan);
  }
  const konturParlak = geceCarpan < 0.7 ? 1.42 : (geceCarpan > 1.1 ? 1.05 : 1.24);
  for (const k of tumKonturlar) k.ayarGuncelle({ parlak: konturParlak });
}

function denizStiliSec(stilId) {
  aktifDenizStil = deniz.stilUygula(stilId);
  sahneIsikVeKiyiSenkronla();
  document.querySelectorAll('.deniz-kart').forEach((el) => {
    el.classList.toggle('secili', el.dataset.stil === aktifDenizStil.id);
  });
  if (aciklamaEl) {
    aciklamaEl.innerHTML = `<b>[${aktifDenizStil.no}] ${aktifDenizStil.ad}:</b> ${aktifDenizStil.aciklama}`;
  }
}

BIYO_DENIZ_STILLERI.forEach((s) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'deniz-kart' + (s.id === aktifDenizStil.id ? ' secili' : '');
  btn.dataset.stil = s.id;
  const toplar = s.renkler.map(r => `<i style="background:${r}"></i>`).join('');
  btn.innerHTML = `
    <div class="kart-ust">
      <span class="kart-no">DENİZ ${s.no}</span>
      <span class="renk-serit">${toplar}</span>
    </div>
    <div class="kart-ad">${s.ad}</div>
    <div class="kart-alt">${s.alt}</div>
  `;
  btn.addEventListener('click', () => denizStiliSec(s.id));
  kartIzgaraEl?.appendChild(btn);
});

const sinirPts = [
  new THREE.Vector3(-HARITA_YARICAP, 0.35, -HARITA_YARICAP),
  new THREE.Vector3( HARITA_YARICAP, 0.35, -HARITA_YARICAP),
  new THREE.Vector3( HARITA_YARICAP, 0.35,  HARITA_YARICAP),
  new THREE.Vector3(-HARITA_YARICAP, 0.35,  HARITA_YARICAP),
  new THREE.Vector3(-HARITA_YARICAP, 0.35, -HARITA_YARICAP)
];
S.add(new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(sinirPts),
  new THREE.LineBasicMaterial({ color: 0x3b6db8, transparent: true, opacity: 0.24 })
));

// =============================================================================
// 2. YAPAY IŞIKSIZ 4 YENİ DOĞAL KARANLIK ADA (Ana Ağaç + Tekil/Çeşitli Salkım Ağaçlar + Mor Kristaller)
// =============================================================================
const BIYO_KATALOG = {
  ana_agac: {
    url: '/ruh-agaci-koyu/liman1_ruh_agaci_koyu.webp',
    en: 3037, boy: 1947, agacAda: 1.0
  },
  tekil_agac: {
    url: '/ruh-agaci-koyu/ada2_tekil_ruh_agaci.webp',
    en: 3251, boy: 1845, agacAda: 0.0
  },
  kafatasi_dogal: {
    url: '/ruh-agaci-koyu/ada3_karanlik_kafatasi.webp',
    en: 2994, boy: 2071, agacAda: 0.0
  },
  kristal_koru: {
    url: '/ruh-agaci-koyu/ada4_ikiz_salkim_koru.webp',
    en: 2961, boy: 1786, agacAda: 0.0
  }
};

const ADALAR_YERLESIM = [
  { id: 'ana_agac',       ad: 'Ana Kutsal Ağaç Koyu',    x:    0, z: -260, genislik: 230, ayna: false },
  { id: 'tekil_agac',     ad: 'Tekil Ruh Ağacı Falezi',  x:  295, z:    5, genislik: 187, ayna: false },
  { id: 'kafatasi_dogal', ad: 'Karanlık Kafatası Koyu',  x: -295, z:   20, genislik: 176, ayna: false },
  { id: 'kristal_koru',   ad: 'İkiz Salkım Kristal Koru',x: -225, z:  325, genislik: 171, ayna: false },
  { id: 'tekil_agac',     ad: 'Güneydoğu Salkım Burnu',  x:  255, z:  325, genislik: 158, ayna: true  }
];

const adaRuhu = biyoAdaRuhuKur(S, ADALAR_YERLESIM);

const texLoader = new THREE.TextureLoader();
const aktifAdalar = [];
const adaGrup = new THREE.Group();
S.add(adaGrup);

function biyoMaskeYap(img) {
  const W = 256;
  const oran = img.height / img.width;
  const iw = W / (1 + 2 * MPAY);
  const ih = iw * oran;
  const p = iw * MPAY;
  const H = Math.max(2, Math.round(ih + 2 * p));

  const bulanikAlfa = (px) => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (px > 0) g.filter = `blur(${px}px)`;
    g.drawImage(img, p, p, iw, ih);
    g.filter = 'none';
    return g.getImageData(0, 0, W, H);
  };

  const kat0 = bulanikAlfa(BLUR_PX * 1.5);
  const kat1 = bulanikAlfa(Math.max(3, Math.round(BLUR_PX * 0.6)));
  const ham0 = bulanikAlfa(0).data;

  const kuruCv = document.createElement('canvas');
  kuruCv.width = W; kuruCv.height = H;
  const kuruCtx = kuruCv.getContext('2d');
  const kuruImg = kuruCtx.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    const r = ham0[i * 4], g = ham0[i * 4 + 1], b = ham0[i * 4 + 2], a = ham0[i * 4 + 3];
    const icSuMu = (b > r + 9 && b >= g + 3 && r < 46 && Math.max(r, g, b) < 92);
    const kati = (a >= 232 && !icSuMu) ? 255 : 0;
    kuruImg.data[i * 4] = kati;
    kuruImg.data[i * 4 + 1] = kati;
    kuruImg.data[i * 4 + 2] = kati;
    kuruImg.data[i * 4 + 3] = kati;
  }
  kuruCtx.putImageData(kuruImg, 0, 0);
  const surfCv = document.createElement('canvas');
  surfCv.width = W; surfCv.height = H;
  const surfCtx = surfCv.getContext('2d');
  surfCtx.filter = 'blur(2.6px)';
  surfCtx.drawImage(kuruCv, 0, 0);
  surfCtx.filter = 'none';
  const kat2 = surfCtx.getImageData(0, 0, W, H);

  const birlesik = document.createElement('canvas');
  birlesik.width = W; birlesik.height = H;
  const bg = birlesik.getContext('2d');
  const out = bg.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    out.data[i * 4]     = kat0.data[i * 4 + 3];
    out.data[i * 4 + 1] = kat1.data[i * 4 + 3];
    const disAcikSu = Math.max(0, 1.0 - (ham0[i * 4 + 3] / 255) * 0.85);
    out.data[i * 4 + 2] = Math.round(kat2.data[i * 4 + 3] * disAcikSu);
    out.data[i * 4 + 3] = 255;
  }
  bg.putImageData(out, 0, 0);
  const kiyi = new THREE.CanvasTexture(birlesik);
  kiyi.generateMipmaps = false;
  kiyi.minFilter = kiyi.magFilter = THREE.LinearFilter;
  kiyi.wrapS = kiyi.wrapT = THREE.ClampToEdgeWrapping;

  // 384px KOYU KRALİYET MORU DOĞAL KIYI YANSIMASI (Pembe dikdörtgen ve kaya-su boşluğu %100 YOK!)
  const YW = 384;
  const yIw = YW / (1 + 2 * MPAY);
  const yIh = yIw * oran;
  const yP = yIw * MPAY;
  const YH = Math.max(2, Math.round(yIh + 2 * yP));

  const srcCv = document.createElement('canvas');
  srcCv.width = YW; srcCv.height = YH;
  const srcCtx = srcCv.getContext('2d');
  srcCtx.imageSmoothingQuality = 'high';
  srcCtx.drawImage(img, yP, yP, yIw, yIh);
  const srcD = srcCtx.getImageData(0, 0, YW, YH).data;

  const isikCv = document.createElement('canvas');
  isikCv.width = YW; isikCv.height = YH;
  const isikCtx = isikCv.getContext('2d');
  const isikImg = isikCtx.createImageData(YW, YH);

  // Yalnız suya yakın kıyı kristallerini al (aşağısında 10px içinde açık su olan mor kristaller)
  for (let y = 0; y < YH; y++) {
    for (let x = 0; x < YW; x++) {
      const i = y * YW + x;
      const r = srcD[i * 4], g = srcD[i * 4 + 1], b = srcD[i * 4 + 2], a = srcD[i * 4 + 3];
      if (a < 110) continue;
      const mor = Math.max(0, (b - g) * 1.1 + (r - g) * 0.7 - 34) * (a / 255);
      if (mor <= 12) continue;
      // Hemen altında (4..14px aşağıda) su boşluğu var mı kontrol et -> tepe ağacı yansıması kıyıya taşmasın
      let suyaYakin = false;
      for (let dy = 3; dy <= 14; dy += 3) {
        const ny = Math.min(YH - 1, y + dy);
        if (srcD[(ny * YW + x) * 4 + 3] < 90) { suyaYakin = true; break; }
      }
      if (!suyaYakin) continue;
      // KOYU KRALİYET MORU / DERİN AMETİST (Pembe YOK: Kırmızı düşük, Yeşil çok düşük, Mavi derin!)
      isikImg.data[i * 4]     = Math.min(145, Math.round(mor * 0.56));
      isikImg.data[i * 4 + 1] = Math.min(48,  Math.round(mor * 0.14));
      isikImg.data[i * 4 + 2] = Math.min(235, Math.round(mor * 1.38));
      isikImg.data[i * 4 + 3] = 255;
    }
  }
  isikCtx.putImageData(isikImg, 0, 0);

  // Kayanın tam suyla birleştiği noktadan (dy=2) başlayıp doğal üstel sönümle karanlık suya eriyen yansıma
  const yansCv = document.createElement('canvas');
  yansCv.width = YW; yansCv.height = YH;
  const yansCtx = yansCv.getContext('2d');
  for (const st of [
    { dy: 2,  a: 0.62, blur: 2.2 },
    { dy: 5,  a: 0.46, blur: 3.2 },
    { dy: 9,  a: 0.30, blur: 4.5 },
    { dy: 14, a: 0.16, blur: 6.0 }
  ]) {
    yansCtx.filter = `blur(${st.blur}px)`;
    yansCtx.globalAlpha = st.a;
    yansCtx.drawImage(isikCv, 0, st.dy);
  }
  yansCtx.filter = 'none';
  yansCtx.globalAlpha = 1.0;

  // Tamamen opak iç kayanın üstüne binmesin ama su çizgisinde boşluk da bırakmasın!
  const yData = yansCtx.getImageData(0, 0, YW, YH);
  for (let i = 0; i < YW * YH; i++) {
    const adaOpak = srcD[i * 4 + 3] / 255;
    const suMask = adaOpak > 0.92 ? 0.0 : (1.0 - adaOpak * 0.75);
    yData.data[i * 4]     = Math.round(yData.data[i * 4] * suMask);
    yData.data[i * 4 + 1] = Math.round(yData.data[i * 4 + 1] * suMask);
    yData.data[i * 4 + 2] = Math.round(yData.data[i * 4 + 2] * suMask);
    yData.data[i * 4 + 3] = 255;
  }
  yansCtx.putImageData(yData, 0, 0);

  const yans = new THREE.CanvasTexture(yansCv);
  yans.generateMipmaps = false;
  yans.minFilter = yans.magFilter = THREE.LinearFilter;
  yans.wrapS = yans.wrapT = THREE.ClampToEdgeWrapping;

  const kw = 240, kh = Math.max(2, Math.round(kw * oran));
  const kc = document.createElement('canvas');
  kc.width = kw; kc.height = kh;
  const kg = kc.getContext('2d');
  kg.drawImage(img, 0, 0, kw, kh);
  const d = kg.getImageData(0, 0, kw, kh).data;
  const kara = new Uint8Array(kw * kh);
  for (let i = 0; i < kara.length; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
    const koySuyuMu = (b > r + 9 && b >= g + 3 && r < 46 && Math.max(r, g, b) < 92);
    const suUstuMorYansima = (b > g + 12 && r > g + 5 && Math.max(r, b) < 125 && g < 55);
    kara[i] = (a >= 236 && !koySuyuMu && !suUstuMorYansima) ? 1 : 0;
  }
  return { kiyi, yans, kara, kw, kh };
}

// Kaya ve bitki örtüsünü derin karanlıkta tutarken YALNIZ mor kristalleri ve salkım ağaçları nefes aldıran Ada Shader'ı!
function biyoAdaMatYap(tex, agacAda = 0.0, fazKayma = 0.0) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uZaman: { value: 0 },
      uAgacAda: { value: agacAda },
      uFaz: { value: fazKayma },
      uKaranlik: { value: 0.85 },
      uKiyiRenk: { value: new THREE.Color(0x061428) }
    },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main(){
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uTex;
      uniform float uZaman;
      uniform float uAgacAda;
      uniform float uFaz;
      uniform float uKaranlik;
      uniform vec3 uKiyiRenk;
      varying vec2 vUv;

      float hash21(vec2 p){
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float hucreFaz(vec2 uv){
        vec2 g = uv * vec2(13.0, 8.0);
        vec2 id = floor(g);
        vec2 f = fract(g);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(id);
        float b = hash21(id + vec2(1.0, 0.0));
        float c = hash21(id + vec2(0.0, 1.0));
        float d = hash21(id + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main(){
        vec4 c = texture2D(uTex, vUv);
        if (c.a < 0.012) discard;
        vec3 col = c.rgb;

        // Mor kristal ve mor salkım ağaç maskesi
        float morFark = (col.b - col.g) * 0.96 + (col.r - col.g) * 0.74;
        float morMaske = smoothstep(0.08, 0.36, morFark) * smoothstep(0.14, 0.50, max(col.b, col.r));

        // 1) AÇIK LAVANTA / PEMBE TONUNU DERİN İMPARATORLUK KOYU MORUNA DÖNÜŞTÜR!
        // Yeşil kanalı güçlü bastırıp kırmızıyı vakur ametist oranına çeker -> çok daha etkileyici, tok ve gizemli koyu mor!
        if (morMaske > 0.004) {
          vec3 koyuMorCol = vec3(
            pow(col.r, 1.32) * 0.78,
            pow(col.g, 1.75) * 0.40,
            pow(col.b, 1.08) * 1.06
          );
          float hFaz = hucreFaz(vUv) * 6.283185 + uFaz;
          float loop1 = 0.5 + 0.5 * sin(uZaman * 1.95 + hFaz);
          float loop2 = 0.5 + 0.5 * sin(uZaman * 3.15 - hFaz * 1.7 + vUv.x * 16.0);
          float nefes = mix(0.56, 1.48, pow(loop1 * 0.74 + loop2 * 0.26, 1.42));

          // Yalnız kristalin en keskin tepe çizgisinde derin elektrik-viyole kıvılcım (beyaz/pembe patlama yapmaz!)
          float cekirdek = smoothstep(0.62, 0.95, col.b) * pow(loop2, 3.2) * 0.34;
          vec3 kristalIsik = koyuMorCol * nefes + vec3(0.36, 0.14, 0.85) * cekirdek;
          col = mix(col, kristalIsik, morMaske);
        }

        // Biyolüminesan olmayan kaya, yaprak ve toprağı gerçek gizemli gece karanlığına çek
        col = mix(col * uKaranlik, col, morMaske);

        // 2) ANA KUTSAL AĞAÇ GÖVDE ÖZSU DAMARLARI: Derin çivit-viyole yaşam akışı
        if (uAgacAda > 0.5) {
          vec2 agacMerkez = vec2(0.50, 0.70);
          float agacMesafe = length((vUv - agacMerkez) * vec2(1.15, 1.35));
          float agacBolge = 1.0 - smoothstep(0.14, 0.38, agacMesafe);
          if (agacBolge > 0.01) {
            float yasam = 0.5 + 0.5 * sin(uZaman * 1.15 - agacMesafe * 14.0);
            float damar = smoothstep(0.06, 0.22, col.b - col.r) * smoothstep(0.10, 0.48, col.g);
            col += vec3(0.14, 0.28, 0.72) * damar * agacBolge * (0.30 + 0.80 * yasam);
          }
        }

        // 3) Şelalelerde çok sakin karanlık gece akışı
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        float selaleMaske = smoothstep(0.26, 0.68, luma) * smoothstep(0.01, 0.16, col.b - col.r) * (1.0 - morMaske);
        if (selaleMaske > 0.02) {
          float akis = 0.5 + 0.5 * sin(vUv.y * 92.0 + uZaman * 6.8 + sin(vUv.x * 55.0) * 1.4);
          col += vec3(0.06, 0.15, 0.28) * selaleMaske * akis * 0.42;
        }

        // 4) KUSURSUZ ADA ↔ DENİZ DOĞAL BİRLEŞİMİ (%0 Dikiş, %0 Gri Hale!):
        // İskele/şelale dibinde kalan her türlü mavi su tonunu gerçek zamanlı 3D deniz rengine (uKiyiRenk) ve şeffaflığına eritir;
        // kayaların suya değen en alt eteklerini de ıslak koyu bazalt olarak suyun içine gömer!
        float kalanSu = smoothstep(0.022, 0.075, c.b - c.g) * smoothstep(0.040, 0.115, c.b - c.r) * (1.0 - morMaske) * (1.0 - smoothstep(0.24, 0.48, c.r));
        col = mix(col, uKiyiRenk, kalanSu * 0.96);

        float kenarA = smoothstep(0.012, 0.62, c.a) * (1.0 - kalanSu * 0.86);
        float islakKaya = (1.0 - smoothstep(0.22, 0.94, c.a)) * (1.0 - morMaske * 0.65);
        col = mix(col, uKiyiRenk * 0.82, islakKaya * 0.85);

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), kenarA);
      }`,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  adaMatList.push(mat);
  return mat;
}

const dokuCache = new Map();
const maskeCache = new Map();
function dokuYukle(url) {
  if (dokuCache.has(url)) return dokuCache.get(url);
  const p = new Promise((resolve, reject) => {
    texLoader.load(url, (tex) => {
      tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
      resolve(tex);
    }, undefined, reject);
  });
  dokuCache.set(url, p);
  return p;
}

async function adalariKur() {
  for (let i = 0; i < ADALAR_YERLESIM.length; i++) {
    const y = ADALAR_YERLESIM[i];
    const kat = BIYO_KATALOG[y.id];
    const tex = await dokuYukle(kat.url);
    let m = maskeCache.get(kat.url);
    if (!m) {
      m = biyoMaskeYap(tex.image);
      maskeCache.set(kat.url, m);
    }
    const en = y.genislik;
    const boy = en * (tex.image.height / tex.image.width);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), biyoAdaMatYap(tex, kat.agacAda, i * 1.41));
    mesh.scale.x = y.ayna ? -1 : 1;
    mesh.quaternion.copy(KAMERA_DONUS);
    mesh.position.set(y.x, 0, y.z).addScaledVector(KAMERA_YON, -95);
    mesh.renderOrder = -1;
    adaGrup.add(mesh);

    deniz.adaMaskesi(i, m.kiyi, m.yans, y.x, y.z, en * (1 + 2 * MPAY), boy + 2 * MPAY * en, y.ayna);
    aktifAdalar.push({ ...y, en, boy, kara: m.kara, kw: m.kw, kh: m.kh });
  }
  sahneIsikVeKiyiSenkronla();
}

const _uvVec = new THREE.Vector3();
function karadaMi(x, z, pay = 4.2) {
  for (let i = 0; i < aktifAdalar.length; i++) {
    const A = aktifAdalar[i];
    if (Math.abs(x - A.x) > A.en * 0.62 + pay || Math.abs(z - A.z) > A.boy * 0.62 + pay) continue;
    const noktaTest = (px, pz) => {
      _uvVec.set(px - A.x, 0, pz - A.z);
      let u = _uvVec.dot(KAMERA_SAG) / A.en + 0.5;
      const w = _uvVec.dot(KAMERA_YUKARI) / A.boy + 0.5;
      if (A.ayna) u = 1 - u;
      if (u < 0 || u > 1 || w < 0 || w > 1) return false;
      const ix = Math.min(A.kw - 1, (u * A.kw) | 0);
      const iy = Math.min(A.kh - 1, ((1 - w) * A.kh) | 0);
      return A.kara[iy * A.kw + ix] === 1;
    };
    if (noktaTest(x, z)) return true;
    const d = pay * 0.7071;
    if (
      noktaTest(x + pay, z) || noktaTest(x - pay, z) ||
      noktaTest(x, z + pay) || noktaTest(x, z - pay) ||
      noktaTest(x + d, z + d) || noktaTest(x - d, z + d)
    ) return true;
  }
  return false;
}

// =============================================================================
// 3. 3-KATMANLI UÇUŞAN MAVİ DENİZANALARI & RUH SPORLARI
// =============================================================================
const atmosfer = biyoAtmosferKur(S, { kutsalAgacMerkez: { x: 0, z: -260 } });

// =============================================================================
// 4. PARLAYAN GEMİ FİLOSU (KARANLIKTA PARLAYAN MAVİ-MOR BİYOLÜMİNESAN HATLAR!)
// =============================================================================
const elitModel = GEMI_MODELLERI.find(g => g.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const oyuncuGemi = gemiYap(elitModel.armaDna);
const oyuncuOlcek = elitModel.olcek || 1.24;
oyuncuGemi.grup.scale.setScalar(oyuncuOlcek);
S.add(oyuncuGemi.grup);
govdeBoyaUygula({ bitis: 'zirhli', govde: '#090d18', guverte: '#131320', serit: '#42d8ff', susleme: '#a864ff' });

function oyuncuYelkenTak() {
  yelkenFloatUygula({ paketId: 'kara_lotus', gorselId: 'kara_lotus', float: 0.04, tohum: 701 });
}
oyuncuYelkenTak();
yelkenGorselleriHazir(oyuncuYelkenTak);

const oyuncuKontur = ruhGemiKonturKur(S, SAF_RUH_STILLERI.a1_obsidyen_ametist, { oyuncuModu: true });

const oyuncuDurum = {
  x: -8, z: -92, h: Math.PI * 0.18, spd: 11.0, hp: 600, dead: 0,
  gemiOlcek: oyuncuOlcek, hedefX: null, hedefZ: null
};

// Ruh Ağacı Koyu'nun kilitli Saf Ruh Filosu: 4 × B1 (Abis Hayaleti · 7.600 HP) + 2 × A1 (Obsidyen Ruh Muhafızı · 18.500 HP)
const npcAyarlar = [
  { stilId: 'a1_obsidyen_ametist', olcek: 1.40, cx:    5, cz:  45, rx: 120, rz: 75, hiz:  0.09, faz: 0.2, ilkGecikme: 0.5 },
  { stilId: 'b1_ucan_hollandali',  olcek: 1.28, cx: -120, cz: 155, rx: 105, rz: 85, hiz: -0.10, faz: 1.9, ilkGecikme: 1.4 },
  { stilId: 'b1_ucan_hollandali',  olcek: 1.28, cx:  125, cz: 145, rx: 105, rz: 85, hiz:  0.11, faz: 3.7, ilkGecikme: 2.3 },
  { stilId: 'a1_obsidyen_ametist', olcek: 1.40, cx:    0, cz: 215, rx: 140, rz: 70, hiz: -0.08, faz: 5.1, ilkGecikme: 3.2 },
  { stilId: 'b1_ucan_hollandali',  olcek: 1.28, cx: -175, cz: -75, rx:  85, rz: 70, hiz:  0.10, faz: 2.6, ilkGecikme: 4.1 },
  { stilId: 'b1_ucan_hollandali',  olcek: 1.28, cx:  180, cz: -95, rx:  85, rz: 70, hiz: -0.10, faz: 4.4, ilkGecikme: 5.0 }
];

const npcler = npcAyarlar.map((cfg) => {
  const stil = SAF_RUH_STILLERI[cfg.stilId];
  const mesh = dusmanGemisi(oyuncuGemi, {
    protoTip: 'elit', yelken: stil.yelkenRenk, gorselId: 'mor_kraken', float: 0.03, glbTema: 'kara_lotus', bayrak: stil.bayrakRenk
  });
  mesh.scale.setScalar(cfg.olcek);
  mesh.visible = false;
  S.add(mesh);
  const kontur = ruhGemiKonturKur(S, stil, { oyuncuModu: false });
  kontur.gorunurlukAyarla(0);
  const efekt = ruhSavasVeCikisKur(S, stil, null);
  const boyaYenile = () => {
    const govde = mesh.children.find(c => c.userData?.npcGovde);
    if (govde) glbBoyaUygula(govde, stil.boya);
    npcSuKesmeVeStilBagla(mesh, stil);
  };
  boyaYenile();
  glbGovdeHazirDinle(boyaYenile);
  const evX = cfg.cx + Math.cos(cfg.faz) * cfg.rx;
  const evZ = cfg.cz + Math.sin(cfg.faz) * cfg.rz;
  const kayit = {
    mesh, kontur, efekt, cfg, stil, evX, evZ, hedefH: 0.4,
    durum: { x: evX, z: evZ, h: 0.4, spd: 10.5, hp: stil.id === 'a1_obsidyen_ametist' ? 18500 : 7600, dead: 0, gemiOlcek: cfg.olcek }
  };
  setTimeout(() => efekt.ucanHollandaliCikisBaslat(kayit, kontur), Math.round(cfg.ilkGecikme * 1000));
  return kayit;
});

denizStiliSec('civit_abis');

// =============================================================================
// 5. SİNEMATİK GİRİŞ SEKANS YÖNETMENİ (Amaterasu tutulma.js Görsel Standardı)
// =============================================================================
let sinemaTimer = [];
function sinematikOynat() {
  for (const id of sinemaTimer) clearTimeout(id);
  sinemaTimer = [];
  if (!sinemaEl) return;
  sinemaEl.classList.add('oynuyor', 'serit', 'karart');
  sinemaEl.classList.remove('kart');

  sinemaTimer.push(setTimeout(() => {
    sinemaEl.classList.remove('karart');
    sinemaEl.classList.add('kart');
  }, 450));

  sinemaTimer.push(setTimeout(() => {
    sinemaEl.classList.remove('kart');
  }, 3900));

  sinemaTimer.push(setTimeout(() => {
    sinemaEl.classList.remove('serit', 'oynuyor');
  }, 4900));
}

// İlk açılışta kısa sinematik karşılama
setTimeout(sinematikOynat, 250);

document.getElementById('btn-sinematik')?.addEventListener('click', sinematikOynat);
document.getElementById('btn-serit')?.addEventListener('click', (e) => {
  const acik = document.body.classList.toggle('kalici-serit');
  e.currentTarget.classList.toggle('aktif', acik);
});

// =============================================================================
// 6. KONTROLLER & 4 DOĞAL ADA ODAĞI + [1-6] DENİZ SEÇİCİ
// =============================================================================
const tus = {};
let zoom = 1.0;
let otoTur = false;
let turAci = 0;

const ODAK_NOKTALARI = {
  ana:      { x:   -4, z:  -98, h: Math.PI * 0.52 },
  tekil:    { x:  182, z:   86, h: Math.PI * 0.26 },
  kafatasi: { x: -225, z:  112, h: Math.PI * 0.62 },
  koru:     { x: -165, z:  228, h: -Math.PI * 0.65 }
};

window.addEventListener('keydown', (e) => {
  tus[e.code] = true;
  if (e.key === 'h' || e.key === 'H') document.body.classList.toggle('hud-gizli');
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= BIYO_DENIZ_STILLERI.length) {
    denizStiliSec(BIYO_DENIZ_STILLERI[n - 1].id);
  }
});
window.addEventListener('keyup', (e) => { tus[e.code] = false; });

document.getElementById('hud-ac')?.addEventListener('click', () => {
  document.body.classList.remove('hud-gizli');
});

R.domElement.addEventListener('wheel', (e) => {
  zoom = Math.max(0.62, Math.min(2.4, zoom + e.deltaY * 0.001));
}, { passive: true });

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const suDuzlem = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const tikNokta = new THREE.Vector3();

function ekranToSu(clientX, clientY) {
  ndc.x = (clientX / window.innerWidth) * 2 - 1;
  ndc.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(ndc, K);
  return raycaster.ray.intersectPlane(suDuzlem, tikNokta) ? { x: tikNokta.x, z: tikNokta.z } : null;
}

R.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
R.domElement.addEventListener('pointerdown', (e) => {
  const p = ekranToSu(e.clientX, e.clientY);
  if (!p) return;
  otoTur = false;
  document.getElementById('btn-tur')?.classList.remove('aktif');
  oyuncuDurum.hedefX = Math.max(-560, Math.min(560, p.x));
  oyuncuDurum.hedefZ = Math.max(-560, Math.min(560, p.z));
});

document.querySelectorAll('[data-odak]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-odak]').forEach(b => b.classList.remove('aktif'));
    btn.classList.add('aktif');
    otoTur = false;
    document.getElementById('btn-tur')?.classList.remove('aktif');
    const o = ODAK_NOKTALARI[btn.dataset.odak];
    if (o) {
      oyuncuDurum.x = o.x;
      oyuncuDurum.z = o.z;
      oyuncuDurum.h = o.h;
      oyuncuDurum.hedefX = null;
      oyuncuDurum.hedefZ = null;
      oyuncuDurum.spd = 7.5;
    }
  });
});

document.getElementById('btn-tur')?.addEventListener('click', (e) => {
  otoTur = !otoTur;
  e.currentTarget.classList.toggle('aktif', otoTur);
  if (otoTur) {
    document.querySelectorAll('[data-odak]').forEach(b => b.classList.remove('aktif'));
    turAci = Math.atan2(oyuncuDurum.z - 55, oyuncuDurum.x / 1.35);
  }
});

document.querySelectorAll('[data-ruh]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-ruh]').forEach(b => b.classList.remove('aktif'));
    btn.classList.add('aktif');
    adaRuhu.gucAyarla(parseFloat(btn.dataset.ruh));
  });
});

document.querySelectorAll('[data-gece]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-gece]').forEach(b => b.classList.remove('aktif'));
    btn.classList.add('aktif');
    geceCarpan = parseFloat(btn.dataset.gece);
    sahneIsikVeKiyiSenkronla();
  });
});

document.querySelectorAll('[data-palet]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-palet]').forEach(b => b.classList.remove('aktif'));
    btn.classList.add('aktif');
    const p = BIYO_PALETLER[btn.dataset.palet] || BIYO_PALETLER.dengeli;
    for (const k of tumKonturlar) k.ayarGuncelle({ palet: btn.dataset.palet });
    deniz.konturRenkAyarla(p.mavi, p.mor);
  });
});

// =============================================================================
// 7. ANA SİMÜLASYON & 120+ FPS ZERO-GC RENDER DÖNGÜSÜ
// =============================================================================
adalariKur();

let sonZaman = performance.now();
let topZaman = 0;
let izSayac = 0;
let fpsKare = 0, fpsSure = 0, sonFps = 120;

function aciFark(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function dongu(simdi) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, Math.max(0.001, (simdi - sonZaman) / 1000));
  sonZaman = simdi;
  topZaman += dt;

  const ileriTus = (tus.KeyW || tus.ArrowUp ? 1 : 0) - (tus.KeyS || tus.ArrowDown ? 1 : 0);
  const donTus = (tus.KeyA || tus.ArrowLeft ? 1 : 0) - (tus.KeyD || tus.ArrowRight ? 1 : 0);

  if (ileriTus !== 0 || donTus !== 0) {
    otoTur = false;
    document.getElementById('btn-tur')?.classList.remove('aktif');
    oyuncuDurum.hedefX = null;
    oyuncuDurum.hedefZ = null;
    oyuncuDurum.h += donTus * 1.45 * dt;
    const hedefSpd = ileriTus > 0 ? 22 : (ileriTus < 0 ? 8 : 0);
    oyuncuDurum.spd += (hedefSpd - oyuncuDurum.spd) * Math.min(1, dt * 3.5);
  } else if (otoTur) {
    turAci += dt * 0.125;
    const hx = Math.sin(turAci) * 175;
    const hz = 55 - Math.cos(turAci) * 150;
    const dx = hx - oyuncuDurum.x, dz = hz - oyuncuDurum.z;
    const hedefH = Math.atan2(-dz, dx);
    oyuncuDurum.h += aciFark(oyuncuDurum.h, hedefH) * Math.min(1, dt * 2.4);
    oyuncuDurum.spd += (15.5 - oyuncuDurum.spd) * Math.min(1, dt * 2.5);
  } else if (oyuncuDurum.hedefX !== null) {
    const dx = oyuncuDurum.hedefX - oyuncuDurum.x;
    const dz = oyuncuDurum.hedefZ - oyuncuDurum.z;
    const mes = Math.hypot(dx, dz);
    if (mes < 8) {
      oyuncuDurum.hedefX = null;
      oyuncuDurum.hedefZ = null;
    } else {
      const hedefH = Math.atan2(-dz, dx);
      oyuncuDurum.h += aciFark(oyuncuDurum.h, hedefH) * Math.min(1, dt * 2.8);
      const hedefSpd = Math.min(22, Math.max(8, mes * 0.35));
      oyuncuDurum.spd += (hedefSpd - oyuncuDurum.spd) * Math.min(1, dt * 3.2);
    }
  } else {
    oyuncuDurum.spd += (0 - oyuncuDurum.spd) * Math.min(1, dt * 1.8);
  }

  if (oyuncuDurum.spd > 0.05) {
    const fx = Math.cos(oyuncuDurum.h), fz = -Math.sin(oyuncuDurum.h);
    const yx = Math.max(-565, Math.min(565, oyuncuDurum.x + fx * oyuncuDurum.spd * dt));
    const yz = Math.max(-565, Math.min(565, oyuncuDurum.z + fz * oyuncuDurum.spd * dt));
    if (!karadaMi(yx, yz, 5.0)) {
      oyuncuDurum.x = yx;
      oyuncuDurum.z = yz;
    } else {
      oyuncuDurum.spd *= 0.4;
      oyuncuDurum.hedefX = null;
    }
  }

  gemiPoz(oyuncuGemi.grup, oyuncuDurum, topZaman, true, dt);
  yelkenGuncelle(oyuncuGemi, oyuncuDurum, topZaman, 0.7);
  oyuncuKontur.guncelle(dt, topZaman, oyuncuGemi.grup, true);
  deniz.gemiYansimaYaz(0, oyuncuDurum.x, oyuncuDurum.z, oyuncuOlcek, true);

  for (let i = 0; i < npcler.length; i++) {
    const n = npcler[i];
    const c = n.cfg;
    const sk = n.efekt.sekans;
    if (sk.mod === 'yuzey') {
      const a = topZaman * c.hiz + c.faz;
      const nx = c.cx + Math.cos(a) * c.rx;
      const nz = c.cz + Math.sin(a) * c.rz;
      const vx = -Math.sin(a) * c.rx * c.hiz;
      const vz =  Math.cos(a) * c.rz * c.hiz;
      if (!karadaMi(nx, nz, 5.0)) {
        n.durum.x = nx;
        n.durum.z = nz;
      }
      n.durum.h = Math.atan2(-vz, vx);
      n.durum.spd = Math.hypot(vx, vz);
    }
    const gorunmeli = sk.mod !== 'kayip' && !(sk.mod === 'cikis' && sk.t < 1.90);
    if (gorunmeli) gemiPoz(n.mesh, n.durum, topZaman, false, dt);
    else n.mesh.visible = false;
    n.efekt.guncelle(dt, topZaman, n, n.kontur);
    n.kontur.guncelle(dt, topZaman + i * 3.1, n.mesh, n.mesh.visible);
    if (i < 5) deniz.gemiYansimaYaz(i + 1, n.durum.x, n.durum.z, n.durum.gemiOlcek, n.mesh.visible && sk.gorunurluk > 0.4);
  }

  izSayac += dt;
  if (izSayac >= 0.042) {
    izSayac = 0;
    dumenSuyu.gemiIzEkle(oyuncuDurum.x, oyuncuDurum.z, oyuncuDurum.h, Math.max(oyuncuDurum.spd, 2.5), oyuncuOlcek);
    for (let i = 0; i < npcler.length; i++) {
      const s = npcler[i].durum;
      dumenSuyu.gemiIzEkle(s.x, s.z, s.h, s.spd, s.gemiOlcek);
    }
  }
  dumenSuyu.guncelle(dt, topZaman);

  adaRuhu.guncelle(topZaman, oyuncuDurum.x, oyuncuDurum.z);

  for (let i = 0; i < adaMatList.length; i++) {
    adaMatList[i].uniforms.uZaman.value = topZaman;
  }

  const fx = Math.cos(oyuncuDurum.h) * oyuncuDurum.spd;
  const fz = -Math.sin(oyuncuDurum.h) * oyuncuDurum.spd;
  kameraTakip(oyuncuDurum.x, oyuncuDurum.z, 270 * zoom, dt, 0, 0, fx, fz);
  deniz.guncelle(topZaman, K, oyuncuDurum.x, oyuncuDurum.z);
  atmosfer.guncelle(topZaman, oyuncuDurum.x, oyuncuDurum.z);

  ciz();

  fpsKare++;
  fpsSure += dt;
  if (fpsSure >= 0.5) {
    sonFps = Math.round(fpsKare / fpsSure);
    fpsKare = 0;
    fpsSure = 0;
    if (statEl) {
      statEl.textContent = `${sonFps} FPS · Deniz ${aktifDenizStil.no}: ${aktifDenizStil.ad} (0 Yakamoz) · Konum (${Math.round(oyuncuDurum.x)}, ${Math.round(oyuncuDurum.z)})`;
    }
  }
}

requestAnimationFrame(dongu);
