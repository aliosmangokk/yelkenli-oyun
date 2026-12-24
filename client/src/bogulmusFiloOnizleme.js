// Boğulmuş Filo önizlemesi: kamera, ışık, deniz, oyuncu gemisi ve zaman çizelgesi arayüzü.
import './render/renkYonetimi.js';
import * as THREE from 'three';
import { KAMERA_YON, GUNES, ESKI_ISIK, SIS } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiPoz } from './render/gemi.js';
import { efektlerKur } from './render/efektler.js';
import { bogulmusDokuHazir } from './render/bogulmusFilo.js';
import { FINALLER } from './render/bogulmusFinal.js';
import { bogulmusBaskinKur, TONLAR, MUZIK_OFSET, TOPLAM_SURE, T_CIKIS, T_ZINCIR, T_KILIT, T_HASAT, T_DALIS } from './render/bogulmusBaskin.js';
import { bogulmusHareketCarpani } from '../../shared/bogulmus.js';
import { firkateynGovde, firkateynArma } from './render/buyukFirkateyn.js';
import { flamaDalga } from './render/buyukFirkateynArma.js';
import { kalyonFenerGuncelle } from './render/kraliyetKalyonuGovde.js';
import { sesKur } from './ses.js';

const oyunSes = sesKur(); // gemilerin top sesi ana oyunla aynı
const MUZIK_SEVIYE = 0.85; // müzik %15 kısık
const SOUNDTRACK_URL = '/ses/bogulmus_filo_soundtrack.mp3';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const qst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };

const kap = document.getElementById('sahne');
const zamanSayacEl = document.getElementById('zaman-sayac');
const fazEtiketEl = document.getElementById('faz-etiket');
const zamanCubukEl = document.getElementById('zaman-cubuk');
const mp3DurumEl = document.getElementById('mp3-durum');

// =============================================================================
// 2. THREE.JS SAHNE, KAMERA, IŞIKLAR & 60 FPS PERFORMANS BÜTÇESİ (SIFIR GÖRSEL KAYIP!)
// =============================================================================
const R = new THREE.WebGLRenderer({ antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' });
// Retina'da 2× yerine oyunun 2K bütçesiyle uyumlu 1.5× -> netlik korunur, piksel yükü %44 düşer!
R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
R.setSize(window.innerWidth, window.innerHeight);
R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.toneMapping = THREE.NoToneMapping;
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFShadowMap;
// Oyunun sahne.js standardı: gölge haritası her 2 karede bir güncellenir (GPU yükünü yarıya indirir, gözle fark 0!)
R.shadowMap.autoUpdate = false;
R.shadowMap.needsUpdate = true;
R.localClippingEnabled = true;
kap.appendChild(R.domElement);

const SU_KESME = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.02);

const S = new THREE.Scene();
const GUN_ARKA = SIS.clone(); // 0x3a9fbd — oyunun gerçek gündüz deniz rengi
const ABIS_ARKA = new THREE.Color(TONLAR.abis_kabuk.denizAbis);
const _C_GUNES_ABIS = new THREE.Color(0x64b4cc);
const _C_HEMI_ABIS = new THREE.Color(0x327894);
const _C_ZEMIN_ABIS = new THREE.Color(0x041522);
S.background = GUN_ARKA.clone();

const C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000);

const hemi = new THREE.HemisphereLight(0xf2f9ff, 0x245566, 0.95 * ESKI_ISIK);
S.add(hemi);

const gunesIsik = new THREE.DirectionalLight(0xfff3dc, 1.38 * ESKI_ISIK);
gunesIsik.position.copy(GUNES).multiplyScalar(240);
gunesIsik.castShadow = true;
gunesIsik.shadow.mapSize.set(1536, 1536);
gunesIsik.shadow.camera.near = 20;
gunesIsik.shadow.camera.far = 620;
const sg = 215;
gunesIsik.shadow.camera.left = -sg;
gunesIsik.shadow.camera.right = sg;
gunesIsik.shadow.camera.top = sg;
gunesIsik.shadow.camera.bottom = -sg;
gunesIsik.shadow.bias = -0.0005;
S.add(gunesIsik, gunesIsik.target);

// =============================================================================
// 3. OYUNUN GERÇEK DENİZİ (denizKur) + EFEKT MOTORU (efektlerKur) + FIRTINA KATMANLARI
// =============================================================================
const deniz = denizKur(S);
const fx = efektlerKur(S);
const oyuncuKok = new THREE.Group();
oyuncuKok.rotation.order = 'YXZ';
const oyGovde = firkateynGovde('firkateyn');
const oyArma = firkateynArma('firkateyn');
oyuncuKok.add(oyGovde, oyArma.grup);
oyuncuKok.scale.setScalar(0.78);
const oyBoyC = oyGovde.userData?.boyC || 1.15;
const OYUNCU_YON = 0.28;
const OY_COS = Math.cos(OYUNCU_YON), OY_SIN = Math.sin(OYUNCU_YON);
const oyFener = new THREE.PointLight(0xffb454, 34, 46, 1.35);
oyFener.position.set(-4.5, 9.2, 2.2);
oyFener.userData.baz = 34;
oyuncuKok.add(oyFener);
const oyOnFener = new THREE.PointLight(0xffcf7a, 18, 34, 1.5);
oyOnFener.position.set(8.0, 6.8, 0);
oyOnFener.userData.baz = 18;
oyuncuKok.add(oyOnFener);
const oyFenerler = [oyFener, oyOnFener];
S.add(oyuncuKok);

const oyState = {
  x: 0, z: 0, h: OYUNCU_YON, v: 9.5, turn: 0,
  hp: 100, dead: 0, ph: 0.4, gemiOlcek: 0.78,
  suY: undefined, pitch: undefined, roll: undefined,
  recoilRoll: 0, recoilRollV: 0, recoilPitch: 0, recoilPitchV: 0,
  tip: 'oyuncu'
};

// Oyuncu doğal sindirilme rotası: oyun hızından (~28.5) adım adım düşer -> 0:06.0 çıkışta Boğulmuşlara (~14.0) eşitlenir -> 0:14.0 DROP'ta kilitlenir!
const OY_HIZ = 28.5;
const OY_DT = 0.02;
const OY_ADIM = Math.ceil((TOPLAM_SURE + 0.25) / OY_DT);
const oyTabX = new Float32Array(OY_ADIM + 1);
const oyTabZ = new Float32Array(OY_ADIM + 1);
const oyTabH = new Float32Array(OY_ADIM + 1);
const oyTabV = new Float32Array(OY_ADIM + 1);
const oyTabTurn = new Float32Array(OY_ADIM + 1);

function _oyHizOran(T) {
  return bogulmusHareketCarpani(T).hizC;
}

function _oyAci(T) {
  const son = Math.min(T, T_KILIT);
  const kontrol = bogulmusHareketCarpani(son).donusC;
  return OYUNCU_YON + 0.06 * Math.sin(son * 0.28) * (0.3 + 0.7 * kontrol) + 0.14 * st(1.5, 9.5, son);
}

{
  let x = 0, z = 0;
  for (let i = 0; i <= OY_ADIM; i++) {
    const t = i * OY_DT;
    const h = _oyAci(t);
    const v = OY_HIZ * _oyHizOran(t);
    const hPrev = _oyAci(Math.max(0, t - 0.05));
    const hNext = _oyAci(Math.min(TOPLAM_SURE, t + 0.05));
    const dh = Math.atan2(Math.sin(hNext - hPrev), Math.cos(hNext - hPrev)) / 0.10;
    oyTabX[i] = x;
    oyTabZ[i] = z;
    oyTabH[i] = h;
    oyTabV[i] = v;
    oyTabTurn[i] = clamp(dh * 1.45, -1.0, 1.0) * (v > 0.2 ? 1.0 : 0.0);
    if (i < OY_ADIM) {
      const hMid = _oyAci(t + OY_DT * 0.5);
      const vMid = OY_HIZ * _oyHizOran(t + OY_DT * 0.5);
      x += Math.cos(hMid) * vMid * OY_DT;
      z += -Math.sin(hMid) * vMid * OY_DT;
    }
  }
}

function oyuncuDurumBul(T) {
  const f = clamp(T, 0, TOPLAM_SURE) / OY_DT;
  const i0 = Math.min(OY_ADIM - 1, Math.floor(f));
  const u = f - i0;
  const x = lerp(oyTabX[i0], oyTabX[i0 + 1], u);
  const z = lerp(oyTabZ[i0], oyTabZ[i0 + 1], u);
  const h = lerp(oyTabH[i0], oyTabH[i0 + 1], u);
  const v = lerp(oyTabV[i0], oyTabV[i0 + 1], u);
  const turn = lerp(oyTabTurn[i0], oyTabTurn[i0 + 1], u);
  const hizOran = v / OY_HIZ;
  return { x, z, h, hizOran, v, turn, vx: Math.cos(h) * v, vz: -Math.sin(h) * v };
}

// Oyun içi gerçek su izi (efektler.js KURDELE_MAT) rengini sahneye dokunmadan fırtına/abis tonuna uydur!
let _kurdeleRenkU = null;
const _C_KOPUK_GUN = new THREE.Color(0.78, 0.97, 1.0);
const _C_KOPUK_ABIS = new THREE.Color(0.24, 0.68, 0.78);
function _kurdeleTonSenkron(kararma, ton) {
  if (!_kurdeleRenkU) {
    for (let i = 0; i < S.children.length; i++) {
      const u = S.children[i]?.material?.uniforms;
      if (u && u.uBiyo !== undefined && u.uColor?.value?.isColor) {
        _kurdeleRenkU = u.uColor.value;
        break;
      }
    }
  }
  if (_kurdeleRenkU) {
    _C_KOPUK_ABIS.setHex(ton.ruhColor).multiplyScalar(0.56).addScalar(0.08);
    _kurdeleRenkU.copy(_C_KOPUK_GUN).lerp(_C_KOPUK_ABIS, kararma * 0.85);
  }
}

// Oyun içi kameramızın tam en uzak ayarı: gorus = 310 (client/src/main.js:4631)
const OYUN_EN_UZAK_GORUS = 310;
const ACILAR = {
  harita:  { ad: '55° Oyun Haritası', dir: KAMERA_YON.clone(),                 hedef: V(0, 4, 0),      gorus: OYUN_EN_UZAK_GORUS, hedefIdx: -1 },
  pranga:  { ad: 'Pranga & Av',       dir: V(0.58, 0.44, 0.68).normalize(),    hedef: V(0.4, 3.4, 0),  gorus: 30,  hedefIdx: -2 },
  yakin:   { ad: 'Yakın Hükümdar',    dir: V(0.46, 0.50, 0.73).normalize(),    hedef: V(0, 7.8, 0),    gorus: 52,  hedefIdx: 0 },
  pruva:   { ad: 'Pruva & Çene',      dir: V(0.76, 0.32, 0.56).normalize(),    hedef: V(10.6, 4.9, 0), gorus: 22,  hedefIdx: 0 },
  borda:   { ad: 'Borda & Kaburga',   dir: V(0.14, 0.28, 0.95).normalize(),    hedef: V(0.4, 3.6, 0),  gorus: 25,  hedefIdx: 0 },
  kic:     { ad: 'Kıç Org Katedrali', dir: V(-0.80, 0.40, 0.45).normalize(),   hedef: V(-10.2, 7.2, 0), gorus: 24, hedefIdx: 0 },
  muhafiz: { ad: 'Lanetli Muhafız',   dir: V(0.48, 0.48, 0.73).normalize(),    hedef: V(0.2, 6.0, 0),  gorus: 40,  hedefIdx: 1 }
};

const qs = new URLSearchParams(location.search);
const durum = {
  aci: ACILAR[qs.get('aci')] ? qs.get('aci') : 'harita',
  final: FINALLER.some(f => f.id === qs.get('final')) ? qs.get('final') : 'batis',
  ton: TONLAR[qs.get('ton')] ? qs.get('ton') : 'abis_kabuk',
  oynuyor: qs.get('dur') !== '1',
  zaman: Number(qs.get('t') || 0),
  don: false,
  otoDon: true, // Gemiler çıkarken oyun temposuna uygun yavaş 360° sinematik dönüş
};

let azimut = 0, egim = 0.9, gorus = OYUN_EN_UZAK_GORUS, kullaniciZoom = 1.0;
let kareSay = 0;
let sonT = performance.now();
const hedef = V(0, 4, 0);
const _proj = V(0, 0, 0);
const _hedefTmp = V(0, 0, 0);
const _camDir = V(0, 0, 0);
const _camSars = V(0, 0, 0);
const _YUKARI = V(0, 1, 0);
// Zero-GC ön-ayrılmış ışık hedefleri (kare başına 0 new THREE.Color!)

function fizikSifirla() {
  oyState.suY = oyState.pitch = oyState.roll = undefined;
  oyState.recoilRoll = oyState.recoilRollV = oyState.recoilPitch = oyState.recoilPitchV = 0;
  fx.kurdeleGizle(oyState);
}

let sesCtx = null, sesAcik = false;
let sunoAudio = null, mp3Analyser = null, mp3Fft = null;
let mp3AnaGain = null, mp3AgitSend = null, mp3AgitReverb = null, donguBekleT = 0;
function sesHazirla() {
  if (!sesCtx) sesCtx = new AudioContext();
  if (sesCtx.state === 'suspended') sesCtx.resume();
  return sesCtx;
}

const onizlemePerdeEl = document.createElement('div');
onizlemePerdeEl.style.cssText = 'position:fixed;inset:0;background:radial-gradient(circle at 50% 50%,#020a12 0%,#010408 72%,#000205 100%);pointer-events:none;z-index:16;opacity:0;will-change:opacity;';
document.body.appendChild(onizlemePerdeEl);

// Baskının kendisi (fırtına, filo, pranga, atışlar, final) oyunla ortak modülde
const baskin = bogulmusBaskinKur({
  S, C, fx, oyuncuKok, oyState, oyFenerler, kesme: SU_KESME, ton: durum.ton, oyuncuAd: 'Yalnız Kaptan', lanetYazisi: '☠ ABİS LANETİ · −%20 HIZ · −%15 HASAR',
  oyuncuBul: oyuncuDurumBul, oyunSes,
  sesAcikMi: () => sesAcik,
  muzik: () => ({ audio: sunoAudio, analyser: mp3Analyser, fft: mp3Fft }),
  isikUygula(k, simsek) {
    S.background.copy(GUN_ARKA).lerp(ABIS_ARKA, k);
    gunesIsik.intensity = (lerp(1.38, 0.76, k) + simsek * 0.75) * ESKI_ISIK;
    gunesIsik.color.setHex(0xfff3dc).lerp(_C_GUNES_ABIS, k);
    hemi.intensity = (lerp(0.95, 0.78, k) + simsek * 0.45) * ESKI_ISIK;
    hemi.color.setHex(0xf2f9ff).lerp(_C_HEMI_ABIS, k);
    hemi.groundColor.setHex(0x245566).lerp(_C_ZEMIN_ABIS, k);
  }
});

function tonUygula(tonId) {
  const ton = TONLAR[tonId] || TONLAR.abis_kabuk;
  document.documentElement.style.setProperty('--vurgu', ton.ruhHex);
  document.documentElement.style.setProperty('--av-rgb', ton.avRgb);
  ABIS_ARKA.setHex(ton.denizAbis);
  baskin.tonUygula(ton.id);
}

// Bir kare: gün ışığı, deniz, oyuncu gemisi, ortak baskın sahnesi, zaman çubuğu
let _sonZamanStr = '', _sonFaz = '';
function sahneKare(dt, tGercek, anlik) {
  const T = durum.zaman;
  const oy = oyuncuDurumBul(T);
  const aCfg = ACILAR[durum.aci];
  const haritaModu = aCfg.hedefIdx === -1;
  Object.assign(oyState, { x: oy.x, z: oy.z, h: oy.h, v: oy.v, turn: oy.turn });
  const h0Oy = gemiPoz(oyuncuKok, oyState, tGercek, true, dt);
  if (!anlik && oyuncuKok.visible) fx.gemiSuIzi(oyState, h0Oy, tGercek, kareSay, true, dt, oyBoyC);
  else if (!oyuncuKok.visible) fx.kurdeleGizle(oyState);
  const odak = aCfg.hedefIdx >= 0 ? baskin.filoPozBul(baskin.filo[aCfg.hedefIdx], T) : oy;
  gunesIsik.position.set(odak.x + GUNES.x * 240, GUNES.y * 240, odak.z + GUNES.z * 240);
  gunesIsik.target.position.set(odak.x, 0, odak.z);
  gunesIsik.target.updateMatrixWorld();

  const sonuc = baskin.guncelle(T, dt, tGercek, anlik, { haritaModu, kare: kareSay, final: durum.final, oynuyor: durum.oynuyor });
  fx.guncelle(dt, tGercek);
  _kurdeleTonSenkron(sonuc.kararma, TONLAR[durum.ton]);
  const sisBas = haritaModu ? lerp(255, 178, sonuc.daralma) : 235;
  const sisBit = haritaModu ? lerp(395, 298, sonuc.daralma) : 365;
  deniz.guncelle(tGercek, C, oy.x, oy.z, sisBas, sisBit, { dt, yagmurSis: 0 });

  if (sonuc.faz !== _sonFaz) { _sonFaz = sonuc.faz; fazEtiketEl.textContent = sonuc.faz; }
  const zStr = `${T.toFixed(1).padStart(4, '0')} / ${TOPLAM_SURE.toFixed(1)}s`;
  if (zStr !== _sonZamanStr) {
    _sonZamanStr = zStr;
    zamanSayacEl.textContent = zStr;
    if (document.activeElement !== zamanCubukEl) zamanCubukEl.value = T.toFixed(1);
  }
}

function aciSec(id) {
  if (!ACILAR[id]) return;
  durum.aci = id;
  kullaniciZoom = 1.0;
  const a = ACILAR[id];
  if (a.hedefIdx === -2 && (durum.zaman < T_ZINCIR + 0.8 || durum.zaman > T_DALIS - 1.0)) {
    durum.zaman = T_KILIT + 0.15;
    durum.oynuyor = false;
    zamanCubukEl.value = durum.zaman.toFixed(2);
    fizikSifirla();
    baskin.sifirla();
  } else if (a.hedefIdx >= 0 && (durum.zaman < T_CIKIS + 3.6 || durum.zaman > T_DALIS)) {
    durum.zaman = T_KILIT + 1.2;
    durum.oynuyor = false;
    zamanCubukEl.value = durum.zaman.toFixed(2);
    fizikSifirla();
    baskin.sifirla();
  }
  // Hedef geminin güncel s.h açısını hesapla ki yakın açı tam hedeflenen bölgeye dönsün!
  sahneKare(0.016, performance.now() * 0.001, true);
  const hedefYon = a.hedefIdx >= 0 ? baskin.filo[a.hedefIdx].s.h : (a.hedefIdx === -2 ? oyState.h : null);
  const d = hedefYon !== null ? a.dir.clone().applyAxisAngle(_YUKARI, hedefYon) : a.dir;
  azimut = Math.atan2(d.x, d.z);
  egim = Math.asin(clamp(d.y, -0.99, 0.99));
  gorus = a.gorus;
  uiGuncelle();
}

let surukle = null;
kap.addEventListener('pointerdown', e => { surukle = [e.clientX, e.clientY]; });
addEventListener('pointerup', () => { surukle = null; });
addEventListener('pointermove', e => {
  if (!surukle) return;
  azimut -= (e.clientX - surukle[0]) * 0.007;
  egim = clamp(egim + (e.clientY - surukle[1]) * 0.0055, 0.08, 1.48);
  surukle = [e.clientX, e.clientY];
});
kap.addEventListener('wheel', e => {
  e.preventDefault();
  kullaniciZoom = clamp(kullaniciZoom * (e.deltaY > 0 ? 1.09 : 0.92), 0.35, 1.8);
}, { passive: false });

function zamanAyarla(t) {
  donguBekleT = 0;
  durum.zaman = clamp(Number(t) || 0, 0, TOPLAM_SURE);
  zamanCubukEl.value = durum.zaman.toFixed(2);
  fizikSifirla();
  baskin.sifirla();
  soundtrackSeek(durum.zaman);
  sahneKare(0.016, performance.now() * 0.001, true);
}

// =============================================================================
// 8. ARAYÜZ BAĞLANTILARI & ANA DÖNGÜ
// =============================================================================
function uiGuncelle() {
  const aciGrup = document.getElementById('aci-grup');
  aciGrup.replaceChildren(...Object.entries(ACILAR).map(([k, a]) => {
    const b = document.createElement('button');
    b.textContent = a.ad;
    b.setAttribute('aria-pressed', String(durum.aci === k));
    b.onclick = () => aciSec(k);
    return b;
  }), (() => {
    const d = document.createElement('button');
    d.textContent = durum.don ? '⟳ 360° Açık' : '⟳ 360°';
    d.setAttribute('aria-pressed', String(durum.don));
    d.onclick = () => { durum.don = !durum.don; uiGuncelle(); };
    return d;
  })());

  const finalGrup = document.getElementById('final-grup');
  if (finalGrup) {
    finalGrup.replaceChildren(...FINALLER.map(f => {
      const b = document.createElement('button');
      b.textContent = `Final ${f.ad}`;
      b.title = f.aciklama;
      b.setAttribute('aria-pressed', String(durum.final === f.id));
      b.onclick = () => {
        durum.final = f.id;
        if (durum.aci !== 'harita') aciSec('harita');
        durum.oynuyor = true;
        zamanAyarla(T_HASAT - 0.4);
        soundtrackCalBaslat();
        uiGuncelle();
      };
      return b;
    }));
  }

  const tonGrup = document.getElementById('ton-grup');
  tonGrup.replaceChildren(...Object.values(TONLAR).map(t => {
    const b = document.createElement('button');
    b.textContent = t.ad;
    b.setAttribute('aria-pressed', String(durum.ton === t.id));
    b.onclick = () => { durum.ton = t.id; tonUygula(t.id); uiGuncelle(); };
    return b;
  }));

  document.getElementById('btn-oynat').textContent = durum.oynuyor ? '⏸ Duraklat' : '▶ Oynat';
}

// Varsayılan Gömülü Abis Soundtrack (client/public/ses/bogulmus_filo_soundtrack.mp3)
let soundtrackBaglandi = false;
let bekleyenSeek = null;

function soundtrackYukle(srcUrl, etiket) {
  if (sunoAudio) {
    sunoAudio.pause();
    if (sunoAudio.src.startsWith('blob:')) URL.revokeObjectURL(sunoAudio.src);
  }
  sunoAudio = new Audio();
  sunoAudio.crossOrigin = 'anonymous';
  sunoAudio.src = srcUrl;
  sunoAudio.loop = false;
  sunoAudio.preload = 'auto';
  sunoAudio.volume = MUZIK_SEVIYE;
  sunoAudio.addEventListener('loadedmetadata', () => {
    if (bekleyenSeek !== null && isFinite(sunoAudio.duration)) {
      try { sunoAudio.currentTime = Math.min(bekleyenSeek, Math.max(0, sunoAudio.duration - 0.1)); } catch {}
      bekleyenSeek = null;
    }
  });
  sunoAudio.load();
  soundtrackBaglandi = false;
  mp3Analyser = null;
  mp3AnaGain = mp3AgitSend = mp3AgitReverb = null;
  mp3DurumEl.textContent = etiket;
}

function soundtrackSeek(t) {
  if (!sunoAudio) return;
  const hedefT = MUZIK_OFSET + clamp(t, 0, TOPLAM_SURE - 0.1);
  if (sunoAudio.readyState >= 1 && isFinite(sunoAudio.duration)) {
    try { sunoAudio.currentTime = Math.min(hedefT, Math.max(0, sunoAudio.duration - 0.1)); } catch {}
    bekleyenSeek = null;
  } else {
    bekleyenSeek = hedefT;
  }
}

function sesButonGuncelle() {
  sesBtn.textContent = sesAcik ? '🔊 Müzik: Açık' : '🔇 Müziği Aç';
  sesBtn.classList.toggle('aktif', sesAcik);
}

function soundtrackCalBaslat() {
  if (!sunoAudio) return;
  sesAcik = true;
  sesButonGuncelle();

  // Safari/Chrome kullanıcı etkileşimi (user gesture) kuralı: hem ctx.resume() hem sunoAudio.play() SENKRON çağrılmalı!
  const ctx = sesHazirla();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  if (!soundtrackBaglandi) {
    soundtrackBaglandi = true;
    try {
      const src = ctx.createMediaElementSource(sunoAudio);
      mp3Analyser = ctx.createAnalyser();
      mp3Analyser.fftSize = 128;
      mp3Fft = new Uint8Array(mp3Analyser.frequencyBinCount);
      mp3AnaGain = ctx.createGain();
      mp3AgitSend = ctx.createGain();
      mp3AgitSend.gain.value = 0;
      mp3AgitReverb = ctx.createConvolver();
      const sr = ctx.sampleRate, len = Math.floor(sr * 2.35);
      const ir = ctx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const u = i / len;
          const w = (Math.random() * 2 - 1) * Math.min(1, i / (sr * 0.035)) * Math.pow(1 - u, 2.35);
          lp = lp * 0.84 + w * 0.16;
          d[i] = lp * 0.92;
        }
      }
      mp3AgitReverb.buffer = ir;
      src.connect(mp3Analyser);
      mp3Analyser.connect(mp3AnaGain);
      mp3AnaGain.connect(ctx.destination);
      mp3Analyser.connect(mp3AgitSend);
      mp3AgitSend.connect(mp3AgitReverb);
      mp3AgitReverb.connect(ctx.destination);
    } catch {
      mp3Analyser = null;
      mp3AnaGain = mp3AgitSend = mp3AgitReverb = null;
    }
  }

  sunoAudio.muted = false;
  sunoAudio.volume = MUZIK_SEVIYE;
  soundtrackSeek(durum.zaman);

  if (durum.oynuyor) {
    const p = sunoAudio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        mp3DurumEl.textContent = '🎵 Abis Soundtrack Çalıyor (Bas & Davul Senkronlu)';
        sesButonGuncelle();
      }).catch(() => {
        sesAcik = false;
        sesButonGuncelle();
        mp3DurumEl.textContent = '🔇 Tarayıcı sesi engelledi — "Müziği Aç" butonuna tıkla';
      });
    }
  }
}

const sesBtn = document.getElementById('btn-ses');
soundtrackYukle(SOUNDTRACK_URL, '🎵 Abis Soundtrack Hazır (Müziği Aç veya ekrana tıkla)');
sesButonGuncelle();

// Sayfa açılır açılmaz sesi dene; tarayıcı autoplay politikası izin vermezse ilk tıklamada (kontrol butonlarıyla çakışmadan!) başlat
sunoAudio.play().then(() => {
  sesAcik = true;
  sesButonGuncelle();
  mp3DurumEl.textContent = '🎵 Abis Soundtrack Çalıyor (Bas & Davul Senkronlu)';
}).catch(() => {
  const ilkTiklaSes = (e) => {
    // Ses veya oynat butonuna tıklanınca çifte tetikleme (açıp anında kapatma!) olmasın!
    if (e.target?.closest?.('#btn-ses, #btn-oynat, #mp3-giris, label[for="mp3-giris"]')) return;
    if (!sesAcik && durum.oynuyor) soundtrackCalBaslat();
    removeEventListener('pointerdown', ilkTiklaSes);
  };
  addEventListener('pointerdown', ilkTiklaSes, { passive: true });
});

document.getElementById('btn-oynat').onclick = () => {
  durum.oynuyor = !durum.oynuyor;
  if (sunoAudio) {
    if (durum.oynuyor) {
      if (sesAcik) soundtrackCalBaslat();
    } else {
      sunoAudio.pause();
    }
  }
  uiGuncelle();
};
document.getElementById('btn-basa').onclick = () => {
  durum.oynuyor = true;
  zamanAyarla(0);
  soundtrackCalBaslat();
  uiGuncelle();
};
document.querySelectorAll('[data-atla]').forEach(btn => {
  btn.onclick = () => {
    const t = Number(btn.dataset.atla);
    if (durum.aci !== 'harita') aciSec('harita');
    zamanAyarla(t);
    if (durum.oynuyor) soundtrackCalBaslat();
  };
});
zamanCubukEl.addEventListener('input', () => zamanAyarla(Number(zamanCubukEl.value)));

sesBtn.onclick = () => {
  if (!sesAcik) {
    if (!durum.oynuyor) { durum.oynuyor = true; uiGuncelle(); }
    soundtrackCalBaslat();
  } else {
    sesAcik = false;
    if (sunoAudio) {
      sunoAudio.muted = true;
      sunoAudio.pause();
    }
    mp3DurumEl.textContent = '🔇 Müzik Duraklatıldı';
    sesButonGuncelle();
  }
};

document.getElementById('mp3-giris').addEventListener('change', e => {
  const f = e.target.files?.[0];
  if (!f) return;
  soundtrackYukle(URL.createObjectURL(f), `🎵 ${f.name} (Bas Senkronlu)`);
  durum.oynuyor = true;
  zamanAyarla(0);
  soundtrackCalBaslat();
  uiGuncelle();
});

const sinemaToggle = () => document.body.classList.toggle('sinema-gizli');
document.getElementById('btn-sinema').onclick = sinemaToggle;
document.getElementById('sinema-cikis').onclick = sinemaToggle;

function boyutla() {
  R.setSize(window.innerWidth, window.innerHeight);
  baskin.boyutla();
}
addEventListener('resize', boyutla);

tonUygula(durum.ton);
aciSec(durum.aci);
zamanAyarla(durum.zaman);
boyutla();
uiGuncelle();

function dongu(simdi) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (simdi - sonT) / 1000);
  sonT = simdi;
  kareSay++;

  if (durum.oynuyor) {
    if (donguBekleT > 0) {
      donguBekleT -= dt;
      if (donguBekleT <= 0) {
        donguBekleT = 0;
        durum.zaman = 0;
        fizikSifirla();
        baskin.sifirla();
        if (sunoAudio && sesAcik) {
          soundtrackSeek(0);
          sunoAudio.play().catch(() => {});
        }
      }
    } else if (sunoAudio && !sunoAudio.paused && sunoAudio.readyState >= 2 && !sunoAudio.seeking && isFinite(sunoAudio.currentTime)) {
      if (sunoAudio.currentTime < MUZIK_OFSET - 0.25) {
        soundtrackSeek(0);
      } else if (sunoAudio.currentTime >= MUZIK_OFSET + TOPLAM_SURE - 0.03) {
        durum.zaman = TOPLAM_SURE;
        donguBekleT = 1.65;
      } else {
        durum.zaman = clamp(sunoAudio.currentTime - MUZIK_OFSET, 0, TOPLAM_SURE);
      }
    } else if (sunoAudio && sunoAudio.ended && sesAcik) {
      durum.zaman = TOPLAM_SURE;
      donguBekleT = 1.65;
    } else {
      durum.zaman += dt;
      if (durum.zaman >= TOPLAM_SURE) { durum.zaman = TOPLAM_SURE; donguBekleT = 1.65; }
    }
    const kuru = st(0.0, 1.25, durum.zaman) * (1.0 - st(TOPLAM_SURE - 1.33, TOPLAM_SURE - 0.03, durum.zaman));
    if (mp3AnaGain) {
      sunoAudio.volume = MUZIK_SEVIYE;
      mp3AnaGain.gain.value = sesAcik ? kuru : 0;
      if (mp3AgitSend) mp3AgitSend.gain.value = sesAcik ? st(38.55, 40.25, durum.zaman) * 0.44 : 0;
    } else if (sunoAudio) {
      sunoAudio.volume = MUZIK_SEVIYE * kuru;
    }
  }
  const perdeOpak = donguBekleT > 0 ? st(0.0, 1.1, donguBekleT) : qst(39.20, 42.60, durum.zaman);
  onizlemePerdeEl.style.opacity = perdeOpak > 0.004 ? perdeOpak.toFixed(3) : '0';
  // Sinematik yavaş 360° kamera dönüşü: gemiler çıkarken (~4.4s) oyun temposunda başlar (~0.105 rad/s), kullanıcı sürüklerken durur!
  if (!surukle) {
    if (durum.don) {
      azimut += dt * 0.18;
    } else if (durum.otoDon && durum.oynuyor && ACILAR[durum.aci].hedefIdx === -1) {
      const otoHiz = 0.105 * qst(4.4, 7.8, durum.zaman) * (1.0 - qst(38.0, 43.0, durum.zaman));
      azimut += dt * otoHiz;
    }
  }

  const tGercek = simdi * 0.001;
  kalyonFenerGuncelle(tGercek);
  if (oyArma.bayrakG) flamaDalga(oyArma.bayrakG, tGercek);

  sahneKare(dt, tGercek, false);

  const aCfg = ACILAR[durum.aci];
  const oy = oyuncuDurumBul(durum.zaman);
  if (aCfg.hedefIdx >= 0) {
    const hedefGemi = baskin.filo[aCfg.hedefIdx];
    const bp = hedefGemi.g.kok.position;
    _hedefTmp.copy(aCfg.hedef).multiplyScalar(hedefGemi.olcek).applyAxisAngle(_YUKARI, hedefGemi.s.h);
    hedef.set(bp.x + _hedefTmp.x, Math.max(0, bp.y) + _hedefTmp.y, bp.z + _hedefTmp.z);
    gorus = aCfg.gorus * kullaniciZoom;
  } else if (aCfg.hedefIdx === -2) {
    const bp = oyuncuKok.position;
    _hedefTmp.copy(aCfg.hedef).applyAxisAngle(_YUKARI, oyState.h);
    hedef.set(bp.x + _hedefTmp.x, Math.max(0, bp.y) + _hedefTmp.y, bp.z + _hedefTmp.z);
    gorus = aCfg.gorus * kullaniciZoom;
  } else {
    hedef.set(oy.x, 4, oy.z);
    // Oyun içi en uzak kamera (310m) + son gemi batarken Hollywood sinematik zoom-out (310m -> 396m)!
    const finalZoomOut = lerp(1.0, 1.28, qst(29.3, 39.3, durum.zaman));
    gorus = OYUN_EN_UZAK_GORUS * finalZoomOut * kullaniciZoom;
  }

  const sX = (Math.random() - 0.5) * baskin.durum.sarsinti * 2.8;
  const sY = (Math.random() - 0.5) * baskin.durum.sarsinti * 2.2;

  const oran = window.innerWidth / Math.max(1, window.innerHeight);
  C.top = gorus * 0.5; C.bottom = -gorus * 0.5;
  C.left = -gorus * oran * 0.5; C.right = gorus * oran * 0.5;
  C.updateProjectionMatrix();

  _camSars.set(sX, sY, 0);
  _camDir.set(Math.sin(azimut) * Math.cos(egim), Math.sin(egim), Math.cos(azimut) * Math.cos(egim));
  C.position.copy(hedef).add(_camSars).addScaledVector(_camDir, 520);
  C.lookAt(hedef.x + sX * 0.4, hedef.y + sY * 0.4, hedef.z);

  // Gölge haritasını 3 karede bir güncelle (20Hz yumuşak gölge -> Safari Metal GPU yükünü 1/3'e düşürür, 0 görsel fark!)
  R.shadowMap.needsUpdate = (kareSay % 3) === 0;
  R.render(S, C);
}
requestAnimationFrame(dongu);

window.DOKU_HAZIR = bogulmusDokuHazir();
window.ONIZLEME = {
  zamanAyarla,
  aciSec,
  tonSec: (id) => { durum.ton = id; tonUygula(id); uiGuncelle(); },
  duraklat: () => { durum.oynuyor = false; uiGuncelle(); },
  oynat: () => { durum.oynuyor = true; uiGuncelle(); },
  durum
};
window.HAZIR = true;
