// Boğulmuş Filo baskını: fırtına, 4 gemi, pranga, borda ateşi ve final. Oyun (main.js) ve önizleme aynı modülü kullanır.
// Zaman çizelgesi soundtrack'e (ses/bogulmus_filo_soundtrack.mp3, 51.31 sn) kilitlidir.
import * as THREE from 'three';
import { gemiPoz } from './gemi.js';
import { ESKI_ISIK } from './sahne.js';
import { bogulmusGemiYap } from './bogulmusFilo.js';
import { bogulmusPrangaKur } from './bogulmusPranga.js';
import { bogulmusVinyetKur } from './bogulmusVinyet.js';
import { bogulmusFinalKur } from './bogulmusFinal.js';
import { bogulmusGulleVfxKur, ruhIziSeritKur, izRuhSiluetleriKur, gullePatlamaKur } from './bogulmusAtisVeIzVfx.js';
import { BASKIN_CSS, BASKIN_HTML } from './bogulmusBaskinDom.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const qst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };

const TONLAR = {
  abis_kabuk: {
    id: 'abis_kabuk',
    ad: '1 · Abis Kabuğu',
    ruhHex: '#14f0ff',
    ruhColor: 0x14f0ff,
    ruhKoyu: 0x05334a,
    sisRenk: 0x0a384c,
    denizAbis: 0x020b12,
    denizParlak: 0x082638,
    avRgb: '20, 240, 255'
  },
  hollandali: {
    id: 'hollandali',
    ad: '2 · Uçan Hollandalı',
    ruhHex: '#38ffb2',
    ruhColor: 0x38ffb2,
    ruhKoyu: 0x074535,
    sisRenk: 0x0d4c40,
    denizAbis: 0x021011,
    denizParlak: 0x0a302f,
    avRgb: '56, 255, 178'
  },
  batik_zehir: {
    id: 'batik_zehir',
    ad: '3 · Batık Zehir',
    ruhHex: '#94ff2e',
    ruhColor: 0x94ff2e,
    ruhKoyu: 0x194715,
    sisRenk: 0x164a22,
    denizAbis: 0x030e08,
    denizParlak: 0x0e2e16,
    avRgb: '148, 255, 46'
  }
};

const MUZIK_OFSET = 7.50; // soundtrack 7.50 sn kaydırılır (51.31 -> 43.81 sn; tam 360° sarmal + davul DROP + tam 5 sn soprano ağıdı!)
const TOPLAM_SURE = 43.81;
const T_CIKIS = 6.20;   // 0:06.20'de 4 Boğulmuş gemi fırtınadan yırtıcı çıkış yapar (koro/boru zirvesinde suyu yarar!)
const T_ZINCIR = 15.30; // 0:15.30 müzik kutusu geriliminde zincirler fırlatılır -> gövdeyi kavrar
const T_KILIT = 17.90;  // 0:17.90 DROP patlamasında prangalar tam kilitlenir!
const T_HASAT = 28.70;  // 0:28.70 operatik zirvede ruh hasadı
const T_MUHUR = 33.90;  // 0:33.90 Abis Kasası mühür darbesi
const T_DALIS = 34.50;  // 0:34.50 filonun abise dalışı (38.75..43.81 sn kadın soprano ağıdı!)
export { TONLAR, MUZIK_OFSET, TOPLAM_SURE, T_CIKIS, T_ZINCIR, T_KILIT, T_HASAT, T_MUHUR, T_DALIS };

// 4 Özgün Boğulmuş Filo Gemisi — -%20 AĞIR AVCI SARMAL HIZI + YIRTICI HIZLI ÇIKIŞ -> YUMUŞAK YERLEŞME + BAĞIMSIZ DÜNYA SARMALI!
// • Oyuncunun anlık yönüne (oyuncu.h) yapışık bağ YOK -> oyuncu dönünce paralel kopya gibi dönmezler!
// • Çıkışta hızlı atılımla (1.42x) suyu yarıp ~4.2 sn'de pürüzsüzce -%20 ağır avcı hızına (~13.5–15.2 m/sn) otururlar; prangada aniden yavaşlamazlar!
const FILO_DUZEN = [
  { ad: 'Abis Laneti', alt: 'Dominus Abyssi', tipKod: 'hukumdar', boss: true,  olcek: 1.42, aci0: -Math.PI * 0.25, rBas: 142, rOrbit: 122, rDalga: 7.5, rFrek: 0.22, omega: 0.132, elipsX: 1.0, elipsZ: 1.0, cikisGecikme: 0.0,  rFaz: 0.3 },
  { ad: 'Lanetli Muhafız', alt: 'Kuzey Prangası',        tipKod: 'muhafiz',  boss: false, olcek: 1.22, aci0:  Math.PI * 0.25, rBas: 142, rOrbit: 112, rDalga: 6.5, rFrek: 0.30, omega: 0.160, elipsX: 1.0, elipsZ: 1.0, cikisGecikme: 0.20, rFaz: 1.8 },
  { ad: 'Lanetli Muhafız', alt: 'Güney Kefeni',          tipKod: 'muhafiz',  boss: false, olcek: 1.22, aci0:  Math.PI * 0.75, rBas: 142, rOrbit: 126, rDalga: 7.2, rFrek: 0.25, omega: 0.142, elipsX: 1.0, elipsZ: 1.0, cikisGecikme: 0.40, rFaz: 3.4 },
  { ad: 'Lanetli Muhafız', alt: 'Abis İnfazcısı',        tipKod: 'muhafiz',  boss: false, olcek: 1.22, aci0: -Math.PI * 0.75, rBas: 142, rOrbit: 116, rDalga: 7.8, rFrek: 0.34, omega: 0.152, elipsX: 1.0, elipsZ: 1.0, cikisGecikme: 0.60, rFaz: 5.0 }
];

const wrapAci = a => Math.atan2(Math.sin(a), Math.cos(a));

// Bağımsız 360° sarmal yolları modül yüklenirken bir kez hesaplanır
const OY_DT = 0.02;
const OY_ADIM = Math.ceil((TOPLAM_SURE + 0.25) / OY_DT);
const FILO_YOLLAR = FILO_DUZEN.map(f => {
  const tx = new Float32Array(OY_ADIM + 1);
  const tz = new Float32Array(OY_ADIM + 1);

  const tBas = T_CIKIS + f.cikisGecikme;
  const iBas = Math.min(OY_ADIM, Math.round(tBas / OY_DT));

  // 1) En başta yırtıcı ve hızlı çıkış atılımı (1.42x) -> yüzeye otururken ~4.2 sn'de pürüzsüzce -%20 ağır sarmal hızına geçiş!
  let ang = f.aci0;
  for (let i = 0; i <= OY_ADIM; i++) {
    const t = i * OY_DT;
    const tRel = Math.max(0, t - tBas);
    const tDalis = Math.max(0, t - (T_DALIS + f.cikisGecikme * 0.7));

    if (i > iBas) {
      const cikisAtilim = lerp(1.42, 1.0, qst(0.0, 4.2, tRel));
      const dalisFren = tDalis > 0 ? lerp(1.0, 0.54, qst(0.0, 5.2, tDalis)) : 1.0;
      const hizMod = 1.0 + 0.09 * Math.sin(tRel * 0.38 + f.rFaz);
      ang += f.omega * cikisAtilim * dalisFren * hizMod * OY_DT;
    }

    const rTemel = lerp(f.rBas, f.rOrbit, qst(0.0, 4.6, tRel));
    const rOrgu = f.rDalga * Math.sin(tRel * f.rFrek + f.rFaz) * qst(1.4, 5.0, tRel);
    const r = rTemel + rOrgu;
    tx[i] = Math.cos(ang) * r * f.elipsX;
    tz[i] = Math.sin(ang) * r * f.elipsZ;
  }

  const xCikis = tx[iBas];
  const zCikis = tz[iBas];
  for (let i = 0; i < iBas; i++) {
    tx[i] = xCikis;
    tz[i] = zCikis;
  }

  return { tx, tz, xCikis, zCikis };
});

function _relHiz(yol, i, iBas) {
  const i0 = Math.max(iBas, i - 2), i1 = Math.min(OY_ADIM, Math.max(i + 2, iBas + 2));
  const dtSpan = Math.max(OY_DT, (i1 - i0) * OY_DT);
  return [(yol.tx[i1] - yol.tx[i0]) / dtSpan, (yol.tz[i1] - yol.tz[i0]) / dtSpan];
}

let _ortakIrBuffer = null;

// ev: { S, C, fx, oyuncuKok, oyState, oyFenerler, isikUygula(k, simsek), oyuncuBul(T), merkezBul?(T), namluIsigiYak?, sesBaglamAl?, oyunSes, sesAcikMi(), muzik(), kesme, oyuncuAd }
export function bogulmusBaskinKur(ev) {
const { C, fx, oyuncuKok, oyState, oyFenerler = [], isikUygula, oyunSes, sesAcikMi, muzik } = ev;
const oyuncuDurumBul = ev.oyuncuBul;
const merkezDurumBul = ev.merkezBul || (T => oyuncuDurumBul(Math.max(T, T_KILIT)));

// Pruva açısı ve hız yalnızca bağımsız dünya sarmalından hesaplanır: oyuncunun dönüşü veya pranga kilidi gemileri ASLA sarsmaz!
function filoPozBul(f, T) {
  const yol = FILO_YOLLAR[f.idx];
  const mkz = merkezDurumBul(T);
  const fl = clamp(T, 0, TOPLAM_SURE) / OY_DT;
  const i0 = Math.min(OY_ADIM - 1, Math.floor(fl));
  const u = fl - i0;
  const iBas = Math.min(OY_ADIM, Math.round((T_CIKIS + f.cikisGecikme) / OY_DT));
  const hizAci = i => {
    const [rx, rz] = _relHiz(yol, Math.max(iBas, i), iBas);
    return { h: Math.atan2(-rz, rx), v: Math.hypot(rx, rz) };
  };
  const bas = hizAci(i0), son = hizAci(i0 + 1);
  const h = wrapAci(bas.h + wrapAci(son.h - bas.h) * u);
  const once = hizAci(i0 - 3), sonra = hizAci(i0 + 3);
  const turn = i0 >= iBas ? clamp(wrapAci(sonra.h - once.h) / (6 * OY_DT) * 1.65, -1, 1) : 0;
  const v = i0 >= iBas ? lerp(bas.v, son.v, u) : 0;
  const x = mkz.x + lerp(yol.tx[i0], yol.tx[i0 + 1], u);
  const z = mkz.z + lerp(yol.tz[i0], yol.tz[i0 + 1], u);
  const tCikis = T - (T_CIKIS + f.cikisGecikme);
  const tDalis = Math.max(0, T - (T_DALIS + f.cikisGecikme * 0.7));
  return { x, z, vx: Math.cos(h) * v, vz: -Math.sin(h) * v, v, h, turn, tCikis, tDalis, xCikis: mkz.x + yol.xCikis, zCikis: mkz.z + yol.zCikis };
}

const SU_KESME = ev.kesme || null;
const S = new THREE.Group();
ev.S.add(S);

const stil = document.createElement('style');
stil.textContent = BASKIN_CSS;
const katman = document.createElement('div');
katman.id = 'bogulmus-katman';
katman.innerHTML = BASKIN_HTML;
document.head.appendChild(stil);
document.body.appendChild(katman);
const $ = id => katman.querySelector('#' + id);
const bildirimEl = $('bildirim-kutu'), bildirimMetinEl = $('bildirim-metin'), bildirimAltEl = $('bildirim-alt');
const etiketlerEl = $('etiketler');
const sinemaSeritEls = Array.from(katman.querySelectorAll('.sinema-serit'));

const durum = { ton: ev.ton || 'abis_kabuk', final: 'batis', zaman: 0, oynuyor: true, sarsinti: 0, darbeVinyet: 0, davulVinyet: 0, darbeAci: -0.65, simsek: 0 };

// Tek WebGL konteksti içi AAA baskıcı vinyet (Safari 2. canvas senkron takılmasını bitirir!)
const vinyet = bogulmusVinyetKur(S);
const _vinyetRuh = new THREE.Color(TONLAR.abis_kabuk.ruhColor);

// İnce Fırtına Gölgesi / Kararma Örtüsü (y = 0.08): gerçek dalgaları ASLA örtmez, denizi fırtınada derinleştirir!
const firtinaGolgeU = {
  uT: { value: 0 },
  uKararma: { value: 0 },
  uSimsek: { value: 0 },
  uAbisRenk: { value: new THREE.Color(TONLAR.abis_kabuk.denizAbis) },
  uAbisParlak: { value: new THREE.Color(TONLAR.abis_kabuk.denizParlak) },
  uRuhRenk: { value: new THREE.Color(TONLAR.abis_kabuk.ruhColor) }
};
const firtinaGolgeGeo = new THREE.PlaneGeometry(1180, 1180);
firtinaGolgeGeo.rotateX(-Math.PI / 2);
const firtinaGolgeMat = new THREE.ShaderMaterial({
  uniforms: firtinaGolgeU,
  transparent: true,
  depthWrite: false,
  vertexShader: /* glsl */`
    varying vec3 vW;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec4 w = modelMatrix * vec4(position, 1.0);
      vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */`
    uniform float uT, uKararma, uSimsek;
    uniform vec3 uAbisRenk, uAbisParlak, uRuhRenk;
    varying vec3 vW;
    varying vec2 vUv;
    float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p){
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + vec2(1., 1.)), f.x), f.y);
    }
    const mat2 MROT = mat2(0.80, -0.60, 0.60, 0.80);
    float fbm(vec2 p){
      float s = 0.0, a = 0.5;
      for (int i = 0; i < 3; i++){ s += a * vn(p); p = MROT * p * 2.02 + vec2(1.7, 9.2); a *= 0.5; }
      return s;
    }
    void main(){
      if (uKararma < 0.005) discard;
      vec2 p = vW.xz;
      float b1 = fbm(p * 0.011 + vec2(uT * 0.024, -uT * 0.016));
      float b2 = vn(p * 0.032 - vec2(uT * 0.032, uT * 0.022));
      float golge = smoothstep(0.18, 0.85, b1 * 0.70 + b2 * 0.30);
      float rad = length((vUv - 0.5) * 2.0);
      float kenar = 1.0 - smoothstep(0.76, 1.0, rad);
      vec3 col = mix(uAbisRenk, uAbisParlak, golge * 0.72);
      col += uRuhRenk * (smoothstep(0.66, 0.94, b2) * 0.06);
      col += vec3(0.16, 0.30, 0.42) * uSimsek * (0.35 + 0.45 * b1);
      float a = uKararma * (0.56 + 0.22 * golge) * (1.0 - uSimsek * 0.22) * kenar;
      gl_FragColor = vec4(col, clamp(a, 0.0, 0.78));
    }`
});
const firtinaGolgeMesh = new THREE.Mesh(firtinaGolgeGeo, firtinaGolgeMat);
firtinaGolgeMesh.position.y = 0.08;
firtinaGolgeMesh.renderOrder = 0;
firtinaGolgeMesh.frustumCulled = false;
S.add(firtinaGolgeMesh);

// 2 Katmanlı Ağır Bastıran 3B Paralaks Fırtına Bulutu (merkez erken-çıkış discard -> Safari 60 FPS + yüksek baskı!)
const sisU = {
  uT: { value: 0 },
  uGuc: { value: 0 },
  uDaralma: { value: 0 },
  uSimsek: { value: 0 },
  uRenk: { value: new THREE.Color(TONLAR.abis_kabuk.sisRenk) },
  uParlak: { value: new THREE.Color(TONLAR.abis_kabuk.ruhColor) }
};
const sisKatmanlar = [];
[
  { y: 10.5, boy: 1120, frek: 4.0, hizX: 0.028, hizY: 0.017, opak: 0.68 },
  { y: 23.0, boy: 1180, frek: 6.2, hizX: -0.034, hizY: 0.022, opak: 0.56 }
].forEach((k, idx) => {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...sisU,
      uFrek: { value: k.frek },
      uHiz: { value: new THREE.Vector2(k.hizX, k.hizY) },
      uOpak: { value: k.opak },
      uFaz: { value: idx * 2.1 }
    },
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uT, uGuc, uDaralma, uSimsek, uFrek, uOpak, uFaz;
      uniform vec2 uHiz;
      uniform vec3 uRenk, uParlak;
      varying vec2 vUv;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + vec2(1., 1.)), f.x), f.y);
      }
      const mat2 SROT = mat2(0.80, -0.60, 0.60, 0.80);
      float fbm(vec2 p){
        float s = 0.0, a = 0.5;
        for (int i = 0; i < 3; i++){ s += a * vn(p); p = SROT * p * 2.02 + vec2(3.1, 7.4); a *= 0.5; }
        return s;
      }
      void main(){
        if (uGuc < 0.005) discard;
        vec2 uv = (vUv - 0.5) * 2.0;
        float r = length(uv);
        // Oyuncunun üzerine doğru bastıran ağır fırtına gözü (savaş alanı net, kenarlar ezici ve boğucu!)
        float gozBas = mix(0.26, 0.14, uDaralma);
        if (r < gozBas || r > 1.0) discard;
        float s1 = fbm(vUv * uFrek + uHiz * uT + vec2(uFaz, -uFaz * 0.6));
        float s2 = vn(vUv * (uFrek * 1.9) - uHiz * uT * 1.35 + vec2(s1 * 1.15));
        float bulut = smoothstep(0.18 - uDaralma * 0.07, 0.76, s1 * 0.64 + s2 * 0.36);
        float gozBit = mix(0.62, 0.44, uDaralma);
        float halka = smoothstep(gozBas, gozBit, r) * (1.0 - smoothstep(0.88, 1.0, r));
        vec3 karaBulut = mix(vec3(0.001, 0.005, 0.010), uRenk * 0.28, s1);
        karaBulut += uParlak * (smoothstep(0.76, 0.96, s2) * 0.04 + uSimsek * 0.40 * s1);
        float yogunluk = bulut * halka * uGuc * uOpak * (0.94 + uDaralma * 0.28);
        gl_FragColor = vec4(karaBulut, clamp(yogunluk, 0.0, 0.80));
      }`
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(k.boy, k.boy), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = k.y;
  m.renderOrder = 12 + idx;
  m.frustumCulled = false;
  S.add(m);
  sisKatmanlar.push(m);
});

// Eğik 3D Fırtına Yağmuru (900 çizgi · 1 Draw Call · Zero-GC)
const YAGMUR_MAX = 900;
const yagmurPos = new Float32Array(YAGMUR_MAX * 6);
const yagmurBaz = new Float32Array(YAGMUR_MAX * 3);
const yagmurHiz = new Float32Array(YAGMUR_MAX);
for (let i = 0; i < YAGMUR_MAX; i++) {
  yagmurBaz[i * 3] = (Math.random() - 0.5) * 440;
  yagmurBaz[i * 3 + 1] = Math.random() * 170 + 4;
  yagmurBaz[i * 3 + 2] = (Math.random() - 0.5) * 440;
  yagmurHiz[i] = 165 + Math.random() * 85;
}
const yagmurGeo = new THREE.BufferGeometry();
yagmurGeo.setAttribute('position', new THREE.BufferAttribute(yagmurPos, 3));
const yagmurMat = new THREE.LineBasicMaterial({ color: 0xb8eeff, transparent: true, opacity: 0.0, depthWrite: false });
const yagmurHat = new THREE.LineSegments(yagmurGeo, yagmurMat);
yagmurHat.renderOrder = 16;
yagmurHat.frustumCulled = false;
S.add(yagmurHat);

// Su Yüzeyine Düşen Yağmur Damlası Halkaları (300 halka · 1 Draw Call)
const damlaCv = document.createElement('canvas'); damlaCv.width = damlaCv.height = 64;
const dc = damlaCv.getContext('2d');
const dg = dc.createRadialGradient(32, 32, 20, 32, 32, 30);
dg.addColorStop(0, 'rgba(200,248,255,0)'); dg.addColorStop(0.5, 'rgba(210,250,255,0.85)'); dg.addColorStop(1, 'rgba(200,248,255,0)');
dc.fillStyle = dg; dc.beginPath(); dc.arc(32, 32, 30, 0, 7); dc.fill();
const DAMLA_N = 300;
const damlaGeo = new THREE.PlaneGeometry(2, 2); damlaGeo.rotateX(-Math.PI / 2);
const damlaMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(damlaCv), transparent: true, opacity: 0.0, depthWrite: false });
const damlaIM = new THREE.InstancedMesh(damlaGeo, damlaMat, DAMLA_N);
damlaIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
damlaIM.frustumCulled = false; damlaIM.renderOrder = 4;
S.add(damlaIM);
const damlalar = Array.from({ length: DAMLA_N }, () => ({
  rx: (Math.random() - 0.5) * 280, rz: (Math.random() - 0.5) * 280,
  t: Math.random(), hiz: 1.4 + Math.random() * 1.4, rMax: 0.65 + Math.random() * 0.85
}));
const _dm = new THREE.Matrix4(), _dp = new THREE.Vector3(), _dq = new THREE.Quaternion(), _ds = new THREE.Vector3();

// Havada Uçuşan 36 Kıvrık Kanatlı Karga / Akbaba Sürüsü (1 Draw Call)
const KARGA_N = 36;
const kargaPos = new Float32Array(KARGA_N * 4 * 3 * 3);
const kargaGeo = new THREE.BufferGeometry();
kargaGeo.setAttribute('position', new THREE.BufferAttribute(kargaPos, 3));
const kargaMat = new THREE.MeshBasicMaterial({ color: 0x050a0f, side: THREE.DoubleSide, transparent: true, opacity: 0.0 });
const kargaMesh = new THREE.Mesh(kargaGeo, kargaMat);
kargaMesh.frustumCulled = false; kargaMesh.renderOrder = 17;
S.add(kargaMesh);
const kargalar = Array.from({ length: KARGA_N }, (_, i) => ({
  r: 24 + (i % 6) * 11 + Math.random() * 8,
  y: 21 + (i % 5) * 3.8 + Math.random() * 3,
  aci0: (i / KARGA_N) * Math.PI * 2 + Math.random() * 0.4,
  hiz: (0.28 + Math.random() * 0.24) * (i % 3 === 0 ? -1 : 1),
  faz: Math.random() * 6.28,
  kanatHiz: 7.2 + Math.random() * 3.6,
  boy: 0.58 + Math.random() * 0.34
}));


const filo = FILO_DUZEN.map((cfg, idx) => {
  const g = bogulmusGemiYap(cfg.tipKod, { kesmeDuzlemi: SU_KESME });
  g.kok.scale.setScalar(cfg.olcek);
  // YXZ dönüş sırası: pruva açısı (rotation.y) dışta kalır -> çıkış pitch'i gemiyi ASLA yana yatırmaz!
  g.kok.rotation.order = 'YXZ';

  // SIFIR dinamik PointLight -> sahnedeki hiçbir ada/gemi shader'ı yeniden derlenmez (takılma 0 ms; parlama hale + emissive + kalipMalzeme'den gelir!)
  S.add(g.kok);

  const s = {
    x: 0, z: 0, h: 0, v: 0, turn: 0.85,
    hp: 100, dead: 0, ph: idx * 1.65, gemiOlcek: cfg.olcek,
    suY: undefined, pitch: undefined, roll: undefined,
    recoilRoll: 0, recoilRollV: 0, recoilPitch: 0, recoilPitchV: 0,
    tip: cfg.boss ? 'boss' : 'buyuk'
  };
  const boyC = g.govde.userData?.boyC || (cfg.boss ? 1.42 : 1.12);

  const plaka = document.createElement('div');
  plaka.className = 'gemi-plaka ' + (cfg.boss ? 'boss' : 'muhafiz');
  if (cfg.boss) {
    const filigranSvg = `<svg class="amiral-filigran" viewBox="0 0 38 44" fill="none" aria-hidden="true">
      <path d="M36 4 C28 4 24 10 26 16 C27.5 20.5 22 23 16 20 C9 16.5 11 7 18 7 C22 7 23 11 20 13" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M35 20 C26 20 20 26 22 33 C23 37 18 39 14 36 C11 33.5 13 30 16 31" stroke="currentColor" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M36 38 C31 38 28 34 30 30 C31.5 27 35 27.5 34.5 30.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M35 12 C24 12 14 14 7 22 C11 22 15 20 18 17" stroke="currentColor" stroke-width="0.95" stroke-linecap="round" opacity="0.88"/>
      <path d="M12 10 L14 12 L12 14 L10 12 Z" fill="currentColor" opacity="0.9"/>
      <path d="M36 4 L36 40" stroke="currentColor" stroke-width="0.9" opacity="0.55"/>
      <path d="M29 41 L36 41 L36 36" stroke="currentColor" stroke-width="1.0" stroke-linecap="round" opacity="0.85"/>
    </svg>`;
    const tacSvg = `<svg class="amiral-tac" viewBox="0 0 28 11" fill="none" aria-hidden="true">
      <path d="M2 9.5 L4.5 3 L9.5 6.8 L14 1 L18.5 6.8 L23.5 3 L26 9.5 Z" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" fill="rgba(126,244,255,0.16)"/>
      <circle cx="14" cy="1" r="1.2" fill="currentColor"/>
      <circle cx="4.5" cy="3" r="0.95" fill="currentColor"/>
      <circle cx="23.5" cy="3" r="0.95" fill="currentColor"/>
    </svg>`;
    plaka.innerHTML = `${filigranSvg}<div class="amiral-ic">${tacSvg}<div class="ad">${cfg.ad}</div></div>${filigranSvg.replace('class="amiral-filigran"', 'class="amiral-filigran sag"')}`;
  } else {
    plaka.innerHTML = `<div class="ad">${cfg.ad}</div>`;
  }
  plaka.style.opacity = '0';
  etiketlerEl.appendChild(plaka);

  return { ...cfg, idx, g, s, boyC, vx: 0, vz: 0, plaka, ruhAkum: 0 };
});

const oyuncuPlaka = document.createElement('div');
oyuncuPlaka.className = 'gemi-plaka oyuncu';
oyuncuPlaka.innerHTML = `${ev.oyuncuAd ? `<div class="ad">${ev.oyuncuAd}</div>` : ''}<div class="zincir-durum" style="display:none"></div>`;
if (!ev.oyuncuAd) Object.assign(oyuncuPlaka.style, { background: 'none', border: '0', boxShadow: 'none' });
const zincirDurumEl = oyuncuPlaka.querySelector('.zincir-durum');
etiketlerEl.appendChild(oyuncuPlaka);

// 4 Lanetli Geminin Arkasından Akan Koyu Mürekkep İzi + 310m'de Parlayan Yükselen Hayalet Ruhlar!
const lanetliIzler = filo.map(f => ruhIziSeritKur(S, TONLAR.abis_kabuk.ruhColor, f.boss ? 5.0 : 3.9));
const izRuhlar = izRuhSiluetleriKur(S, TONLAR.abis_kabuk.ruhColor);

// Ortadaki kaptan gemisinin etrafında yavaşça dönen işlemeli mavi-turkuaz mühür halkası (1024×1024, 1 Draw Call)
// AAA Abis Şok Dalgası Havuzu (basit düz sarı/mavi suHalkasi yerine keskin, parçalı, sinematik şok dalgası!)
const abisSok = (() => {
  const MAX = 10;
  const havuz = [];
  const geo = new THREE.PlaneGeometry(2, 2);
  geo.rotateX(-Math.PI / 2);
  for (let i = 0; i < MAX; i++) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uU: { value: 1 },
        uRenk: { value: new THREE.Color(TONLAR.abis_kabuk.ruhColor) },
        uSeed: { value: i * 3.17 },
        uSiddet: { value: 1.0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */`
        uniform float uU, uSeed, uSiddet;
        uniform vec3 uRenk;
        varying vec2 vP;
        float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){
          float r = length(vP);
          if (r > 1.0) discard;
          float a = atan(vP.y, vP.x);

          // Organik açısal kırılma & fırtına dalgası deformasyonu (düz çember hissi sıfır)
          float kir = sin(a * 9.0 + uSeed + uU * 4.5) * 0.036
                    + sin(a * 19.0 - uSeed * 1.9 - uU * 3.0) * 0.020
                    + sin(a * 33.0 + uSeed * 3.1) * 0.009;
          float rk = r + kir;

          // 1) Ana keskin şok cephesi (chromatic / 3 katmanlı sinematik derinlik!)
          float kalin = mix(0.105, 0.020, pow(uU, 0.85));
          float h1Ic = exp(-pow((rk - 0.82) / (kalin * 0.58), 2.0));
          float h1Ana = exp(-pow((rk - 0.86) / kalin, 2.0));
          float h1Dis = exp(-pow((rk - 0.91) / (kalin * 1.25), 2.0));

          // 2) İnce iç yankı halkası + üçüncü çok ince dış dalga
          float h2 = exp(-pow((rk - 0.62) / (kalin * 0.68), 2.0)) * 0.60;
          float h3 = exp(-pow((rk - 0.96) / (kalin * 0.45), 2.0)) * 0.42 * (1.0 - uU);

          // 3) Düzensiz çatallı enerji/ruh çatlakları (doğal şimşek gibi fırlayan sivri yarıklar)
          float c1 = pow(max(0.0, cos(a * 7.0 + uSeed + sin(r * 14.0) * 0.45)), 16.0);
          float c2 = pow(max(0.0, cos(a * 13.0 - uSeed * 1.4 - sin(r * 18.0) * 0.35)), 22.0);
          float catlak = (c1 + c2 * 0.8) * smoothstep(0.18, 0.84, rk) * (1.0 - smoothstep(0.84, 0.99, rk)) * (1.0 - uU * 0.78);

          // 4) İlk 20% zamanda kısa keskin merkez darbe flaşı
          float flas = exp(-pow(r / 0.28, 2.0)) * pow(max(0.0, 1.0 - uU / 0.24), 2.0) * 1.15;

          // 5) Cephe önünde sıçrayan mikro kıvılcım tanecikleri
          float kGrid = floor((a + 3.14159) / 6.28318 * 56.0);
          float kRnd = hs(vec2(kGrid, floor(uSeed * 3.0)));
          float kRad = 0.84 + kRnd * 0.14;
          float kMask = step(0.76, kRnd) * exp(-pow((rk - kRad) / 0.018, 2.0)) * pow(max(0.0, sin((a + 3.14159) * 28.0)), 8.0) * (1.0 - uU * 0.5);

          // Organik parçalanarak dağılma
          float parca = smoothstep(uU * 0.58 - 0.16, uU * 0.58 + 0.22, 0.5 + 0.5 * sin(a * 17.0 + uSeed * 2.1 + r * 7.0));
          float fade = pow(1.0 - uU, 1.28) * smoothstep(0.0, 0.06, uU);

          float guc = (h1Ana * 1.1 + h1Ic * 0.6 + h1Dis * 0.5 + h2 * 0.7 + h3 + catlak * 1.05 + flas + kMask * 0.9) * mix(1.0, parca, uU * 0.62) * fade * uSiddet;
          if (guc < 0.012) discard;

          // 3 katmanlı chromatic renk: derin elektrik mavi dış -> parlak turkuaz gövde -> akkor beyaz-buz iç & flaş!
          vec3 disMavi = vec3(0.04, 0.34, 0.92);
          vec3 col = mix(disMavi, uRenk * 1.48, clamp(h1Ana + h2 * 0.85 + catlak * 0.6, 0.0, 1.0));
          col = mix(col, vec3(0.95, 1.0, 1.0), clamp(h1Ic * 0.82 + catlak * 0.55 + flas * 0.9 + kMask * 0.85, 0.0, 1.0));
          gl_FragColor = vec4(col * guc, clamp(guc, 0.0, 0.98));
        }`
    });
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    m.renderOrder = 6;
    S.add(m);
    havuz.push({ m, mat, aktif: false, t: 0, sure: 0.7, r0: 2, r1: 12 });
  }
  let imlec = 0;
  return {
    patlat(x, z, r0, r1, sure, renkHex, siddet = 1.0) {
      const h = havuz[imlec];
      imlec = (imlec + 1) % MAX;
      h.aktif = true; h.t = 0; h.sure = sure; h.r0 = r0; h.r1 = r1;
      h.m.visible = true;
      h.m.position.set(x, 0.28, z);
      h.m.scale.setScalar(r0);
      h.mat.uniforms.uU.value = 0;
      h.mat.uniforms.uRenk.value.setHex(renkHex);
      h.mat.uniforms.uSeed.value = Math.random() * 20;
      h.mat.uniforms.uSiddet.value = siddet;
    },
    guncelle(dt) {
      for (const h of havuz) {
        if (!h.aktif) continue;
        h.t += dt;
        const u = h.t / h.sure;
        if (u >= 1) { h.aktif = false; h.m.visible = false; continue; }
        const e = 1 - Math.pow(1 - u, 2.6);
        h.m.scale.setScalar(lerp(h.r0, h.r1, e));
        h.mat.uniforms.uU.value = u;
      }
    },
    sifirla() {
      for (const h of havuz) { h.aktif = false; h.m.visible = false; }
    }
  };
})();

const oyuncuMuhurHalka = (() => {
  const SZ = 1024, c = document.createElement('canvas'); c.width = c.height = SZ;
  const g = c.getContext('2d'), cx = SZ / 2, cy = SZ / 2;
  g.clearRect(0, 0, SZ, SZ);
  g.strokeStyle = '#d4faff';
  g.fillStyle = '#d4faff';
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // Çift ince dış ve iç oyma çemberler
  const daire = (r, w, a = 1) => {
    g.save(); g.globalAlpha = a; g.lineWidth = w;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); g.restore();
  };
  daire(470, 5, 0.92);
  daire(450, 2.2, 0.65);
  daire(408, 3.2, 0.85);
  daire(378, 1.8, 0.52);

  // 16 zarif kıvrımlı filigran/taç yaprak kemeri (amiral plakasıyla aynı oyma dili!)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.save();
    g.translate(cx, cy);
    g.rotate(a);
    g.lineWidth = 2.6;
    g.globalAlpha = 0.88;
    g.beginPath();
    g.moveTo(0, -408);
    g.quadraticCurveTo(32, -432, 46, -450);
    g.quadraticCurveTo(22, -464, 0, -448);
    g.quadraticCurveTo(-22, -464, -46, -450);
    g.quadraticCurveTo(-32, -432, 0, -408);
    g.stroke();

    // İç küçük elmas mühür noktaları
    g.beginPath();
    g.moveTo(0, -398); g.lineTo(6, -391); g.lineTo(0, -384); g.lineTo(-6, -391); g.closePath();
    g.fill();
    g.restore();
  }

  // 4 ana ve 4 ara yönde keskin pusula / mızrak ucu süslemeleri
  for (let i = 0; i < 8; i++) {
    const ana = i % 2 === 0;
    const a = (i / 8) * Math.PI * 2;
    g.save();
    g.translate(cx, cy);
    g.rotate(a);
    g.globalAlpha = ana ? 0.96 : 0.72;
    g.lineWidth = ana ? 3.2 : 2.0;
    const uc = ana ? -504 : -486;
    g.beginPath();
    g.moveTo(0, uc);
    g.lineTo(ana ? 14 : 9, -466);
    g.lineTo(0, -454);
    g.lineTo(ana ? -14 : -9, -466);
    g.closePath();
    g.stroke();
    if (ana) {
      g.beginPath(); g.arc(0, -472, 4.5, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  // İç halka arasında ince noktalı yörünge çizgisi
  g.save();
  g.setLineDash([4, 14]);
  daire(429, 2.2, 0.58);
  g.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 16;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    color: new THREE.Color(0x38e8ff),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(54, 54), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.22;
  m.renderOrder = 3;
  m.visible = false;
  S.add(m);
  return { m, mat };
})();

// Dış sinematik işlemeli Abis çemberi (~118 m yarıçap: oyuncunun eski düz menzil halkasının yerine!)
const disMuhurHalka = (() => {
  const SZ = 1024, c = document.createElement('canvas'); c.width = c.height = SZ;
  const g = c.getContext('2d'), cx = SZ / 2, cy = SZ / 2;
  g.clearRect(0, 0, SZ, SZ);
  g.strokeStyle = '#d4faff';
  g.fillStyle = '#d4faff';
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const daire = (r, w, a = 1) => {
    g.save(); g.globalAlpha = a; g.lineWidth = w;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); g.restore();
  };
  // Zarif ince dış ve iç oyma çemberler
  daire(474, 2.6, 0.84);
  daire(458, 1.4, 0.52);
  daire(438, 1.9, 0.68);
  daire(406, 1.3, 0.46);

  // İnce kesikli yörünge hattı (gemilerin tam üzerinden süzüldüğü ana kuşak ~119.9 m)
  g.save();
  g.setLineDash([9, 14]);
  daire(448, 2.0, 0.72);
  g.setLineDash([3, 14]);
  daire(422, 1.2, 0.42);
  g.restore();

  // 16 zarif kıvrımlı abis taç kemeri (ince, asil oyma)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.save();
    g.translate(cx, cy);
    g.rotate(a);
    g.lineWidth = 1.6;
    g.globalAlpha = 0.62;
    g.beginPath();
    g.moveTo(0, -406);
    g.quadraticCurveTo(28, -424, 42, -438);
    g.quadraticCurveTo(20, -454, 0, -440);
    g.quadraticCurveTo(-20, -454, -42, -438);
    g.quadraticCurveTo(-28, -424, 0, -406);
    g.stroke();

    // Kılçık/abis zıpkın dişi (iç halkada zarif sivri nokta)
    g.globalAlpha = 0.54;
    g.beginPath();
    g.moveTo(0, -404);
    g.lineTo(4.5, -394);
    g.lineTo(0, -385);
    g.lineTo(-4.5, -394);
    g.closePath();
    g.stroke();
    g.restore();
  }

  // 32 ince pusula/rünik derece çentiği
  for (let i = 0; i < 32; i++) {
    const ana = i % 4 === 0;
    const orta = i % 2 === 0;
    const a = (i / 32) * Math.PI * 2;
    g.save();
    g.translate(cx, cy);
    g.rotate(a);
    g.globalAlpha = ana ? 0.90 : orta ? 0.56 : 0.34;
    g.lineWidth = ana ? 2.4 : 1.2;
    g.beginPath();
    g.moveTo(0, ana ? -490 : -478);
    g.lineTo(0, ana ? -442 : orta ? -456 : -462);
    g.stroke();
    g.restore();
  }

  // 8 narin pusula elması + 4 ana yönde zıpkın/trident uç & abis rün kemeri
  for (let i = 0; i < 8; i++) {
    const ana = i % 2 === 0;
    const a = (i / 8) * Math.PI * 2;
    g.save();
    g.translate(cx, cy);
    g.rotate(a);
    g.globalAlpha = ana ? 0.92 : 0.62;
    g.lineWidth = ana ? 2.1 : 1.4;
    const uc = ana ? -508 : -492;
    g.beginPath();
    g.moveTo(0, uc);
    g.lineTo(ana ? 10 : 6, -474);
    g.lineTo(0, -456);
    g.lineTo(ana ? -10 : -6, -474);
    g.closePath();
    g.stroke();
    if (ana) {
      g.beginPath();
      g.arc(0, -474, 3.0, 0, Math.PI * 2);
      g.fill();
      // Yan iki küçük trident boynuzu
      g.globalAlpha = 0.72;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-16, -472); g.quadraticCurveTo(-24, -482, -18, -492);
      g.moveTo(16, -472); g.quadraticCurveTo(24, -482, 18, -492);
      g.stroke();
      // İç rünik yay
      g.globalAlpha = 0.50;
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(0, 0, 396, -Math.PI * 0.5 - 0.22, -Math.PI * 0.5 + 0.22);
      g.stroke();
      g.beginPath();
      g.arc(0, -422, 4.5, 0, Math.PI * 2);
      g.stroke();
    } else {
      g.beginPath();
      g.arc(0, -474, 1.9, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 16;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    color: new THREE.Color(0x38e8ff),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(274, 274), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.18;
  m.renderOrder = 2;
  m.visible = false;
  S.add(m);
  return { m, mat };
})();

// 4 Organik Su Yüzeyi Girdap Halkası (y = 0.16 — YALNIZCA çıkış 6..22s ve dalış 33..44s sırasında görünür!)
const girdapHalkalar = filo.map(f => {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uG: { value: 0 }, uRuh: { value: new THREE.Color(TONLAR.abis_kabuk.ruhColor) } },
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uT, uG; uniform vec3 uRuh; varying vec2 vP;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y); }
      const mat2 GROT = mat2(0.80, -0.60, 0.60, 0.80);
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = GROT * p * 2.02 + vec2(2.3, 5.7); a *= 0.5; } return s; }
      void main(){
        if (uG < 0.005) discard;
        float dist = length(vP) / 42.0;
        if (dist > 1.0) discard;
        float ang = uT * 1.15 + dist * 3.8;
        vec2 sp = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * (vP * 0.085);
        float bulut = fbm(sp + vec2(uT * 0.24, -uT * 0.16));
        float disYum = 1.0 - smoothstep(0.66, 1.0, dist);
        float icKaranlik = (1.0 - smoothstep(0.0, 0.54, dist)) * 0.84;
        float ruhHalka = exp(-pow((dist - 0.42 + (bulut - 0.5) * 0.16) / 0.14, 2.0)) * smoothstep(0.32, 0.82, bulut);
        float kopuk = exp(-pow((dist - 0.64 + (bulut - 0.5) * 0.20) / 0.13, 2.0)) * smoothstep(0.28, 0.78, bulut);
        // Genişleyen yumuşak şok halkaları
        float sok = 0.0;
        for (int i = 0; i < 2; i++) {
          float rad = mod(uT * 0.34 + float(i) * 0.5, 1.0);
          sok += exp(-pow((dist - rad) / (0.06 + rad * 0.04), 2.0)) * (1.0 - smoothstep(0.55, 1.0, rad)) * (0.45 + 0.65 * bulut);
        }
        vec3 col = mix(vec3(0.004, 0.012, 0.020), uRuh, clamp(ruhHalka * 0.95 + sok * 0.42, 0.0, 1.0));
        col = mix(col, vec3(0.80, 0.96, 1.0), clamp(kopuk * 0.72 + sok * 0.32, 0.0, 0.85));
        float alpha = clamp((icKaranlik + ruhHalka * 0.68 + kopuk * 0.62 + sok * 0.32) * disYum * uG, 0.0, 0.88);
        gl_FragColor = vec4(col, alpha);
      }`
  });
  const boyut = f.boss ? 98 : 80;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(boyut, boyut), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.16;
  m.renderOrder = 3;
  m.visible = false;
  S.add(m);
  return { m, mat };
});

// 15.30s müzik kutusu geriliminde fırlatılıp 17.90s DROP patlamasında kilitleyen 3B dövme prangalar
const pranga = bogulmusPrangaKur(S, oyuncuKok, filo, {
  ruhHex: TONLAR.abis_kabuk.ruhHex,
  zaman: { atis: T_ZINCIR, kilit: T_KILIT, coz: T_DALIS, bitis: 37.7 }
});
// 28.70s+ operatik zirvede AAA Ruh Hasadı & Abise Batış (33.90s Kasa Mühür Darbesi!)
const finalSis = bogulmusFinalKur(S, oyuncuKok, filo[0], SU_KESME, {
  ruhHex: TONLAR.abis_kabuk.ruhHex,
  zaman: { hasatBas: T_HASAT, muhur: T_MUHUR, hasatBit: 34.9, batisBas: 29.1, batisBit: 37.3, infilak: 31.30, geriBas: 42.9, toplam: TOPLAM_SURE }
});

function tonUygula(tonId) {
  const ton = TONLAR[tonId] || TONLAR.abis_kabuk;
  katman.style.setProperty('--vurgu', ton.ruhHex);
  katman.style.setProperty('--av-rgb', ton.avRgb);
  firtinaGolgeU.uAbisRenk.value.setHex(ton.denizAbis);
  firtinaGolgeU.uAbisParlak.value.setHex(ton.denizParlak);
  firtinaGolgeU.uRuhRenk.value.setHex(ton.ruhColor);
  sisU.uRenk.value.setHex(ton.sisRenk);
  sisU.uParlak.value.setHex(ton.ruhColor);

  for (const f of filo) {
    f.g.tonUygula(ton.id);
  }
  for (const h of girdapHalkalar) h.mat.uniforms.uRuh.value.setHex(ton.ruhColor);
  oyuncuMuhurHalka.mat.color.setHex(ton.ruhColor);
  disMuhurHalka.mat.color.setHex(ton.ruhColor);
  pranga.tonUygula(ton);
  finalSis.tonUygula(ton);
  gulleVfx.tonUygula(ton.ruhColor);
  gullePatlama.tonUygula(ton.ruhColor);
  izRuhlar.tonUygula(ton.ruhColor);
  for (const iz of lanetliIzler) iz.mat.uniforms.uRenk.value.setHex(ton.ruhColor);
}

// =============================================================================
// 5. DOĞAL, SIRALI OLMAYAN AVCI BORDA ATEŞİ — ZİNCİR SABİTLENDİKTEN (0:17.90) HEMEN SONRA BAŞLAR!
// =============================================================================
const ATIS_PLAN = [
  { tVurus: 18.62, gemiIdx: 0, sure: 0.56 }, // Kilit sonrası ilk ağır salvo: Dipsiz Hükümdar!
  { tVurus: 18.86, gemiIdx: 2, sure: 0.58 }, // 0.24sn sonra karşı kanattan eşlik eden çifte salvo!
  { tVurus: 19.55, gemiIdx: 1, sure: 0.54 },
  { tVurus: 19.88, gemiIdx: 3, sure: 0.56 },
  { tVurus: 20.28, gemiIdx: 0, sure: 0.56 },
  { tVurus: 20.92, gemiIdx: 2, sure: 0.58 },
  { tVurus: 21.26, gemiIdx: 1, sure: 0.54 },
  { tVurus: 21.56, gemiIdx: 0, sure: 0.56 },
  { tVurus: 22.35, gemiIdx: 3, sure: 0.55 },
  { tVurus: 23.10, gemiIdx: 0, sure: 0.56 },
  { tVurus: 23.36, gemiIdx: 2, sure: 0.58 },
  { tVurus: 23.98, gemiIdx: 3, sure: 0.56 },
  { tVurus: 24.62, gemiIdx: 1, sure: 0.54 },
  { tVurus: 24.98, gemiIdx: 0, sure: 0.56 },
  { tVurus: 26.28, gemiIdx: 2, sure: 0.58 },
  { tVurus: 26.60, gemiIdx: 3, sure: 0.56 },
  { tVurus: 27.48, gemiIdx: 0, sure: 0.56 },
  { tVurus: 27.84, gemiIdx: 1, sure: 0.54 },
  { tVurus: 28.72, gemiIdx: 0, sure: 0.56 },
  { tVurus: 29.02, gemiIdx: 2, sure: 0.58 },
  { tVurus: 30.10, gemiIdx: 3, sure: 0.56 },
  { tVurus: 30.68, gemiIdx: 1, sure: 0.54 },
  { tVurus: 31.30, gemiIdx: 0, sure: 0.56 }
];
const GULLE_MAX = ATIS_PLAN.length;
const gulleVfx = bogulmusGulleVfxKur(S, GULLE_MAX, TONLAR.abis_kabuk.ruhColor);
const gullePatlama = gullePatlamaKur(S, TONLAR.abis_kabuk.ruhColor, ev.namluIsigiYak || null);

const ATIS_TAKVIM = ATIS_PLAN.map((p, k) => ({
  id: k,
  gemiIdx: p.gemiIdx,
  tBas: p.tVurus - p.sure,
  sure: p.sure,
  atesledi: false,
  vurdu: false
}));

// Yumuşak Sprite Parçacık Havuzu (Şelale, Ağır Abis Dumanı, Kasa Ruh Akışı)
const PAR_MAX = 900;
const parPosArr = new Float32Array(PAR_MAX * 3);
const parColArr = new Float32Array(PAR_MAX * 3);
const parBoyArr = new Float32Array(PAR_MAX);
const parAlfArr = new Float32Array(PAR_MAX);
const parGeo = new THREE.BufferGeometry();
parGeo.setAttribute('position', new THREE.BufferAttribute(parPosArr, 3));
parGeo.setAttribute('aRenk', new THREE.BufferAttribute(parColArr, 3));
parGeo.setAttribute('aBoy', new THREE.BufferAttribute(parBoyArr, 1));
parGeo.setAttribute('aAlfa', new THREE.BufferAttribute(parAlfArr, 1));
const parMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uOlcek: { value: 1.0 } },
  vertexShader: /* glsl */`
    attribute vec3 aRenk; attribute float aBoy, aAlfa; uniform float uOlcek;
    varying vec3 vRenk; varying float vAlfa;
    void main(){ vRenk = aRenk; vAlfa = aAlfa; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(aBoy * uOlcek, 1.0, 96.0); }`,
  fragmentShader: /* glsl */`
    varying vec3 vRenk; varying float vAlfa;
    void main(){ vec2 d = gl_PointCoord - 0.5; float r2 = dot(d, d); if (r2 > 0.25) discard; gl_FragColor = vec4(vRenk, exp(-r2 * 12.0) * vAlfa); }`
});
const parPoints = new THREE.Points(parGeo, parMat);
parPoints.frustumCulled = false; parPoints.renderOrder = 14;
S.add(parPoints);

const _col = new THREE.Color();
const _namluTmp = new THREE.Vector3();
const parHavuz = Array.from({ length: PAR_MAX }, () => ({
  aktif: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, grav: 16, s0: 1, s1: 0.2, t: 0, omur: 1, hex: 0xffffff, hedefKasa: false
}));
let parImlec = 0;

function parEkle(x, y, z, vx, vy, vz, s0, s1, omur, grav, hex, hedefKasa = false) {
  const p = parHavuz[parImlec];
  parImlec = (parImlec + 1) % PAR_MAX;
  p.aktif = true; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz;
  p.s0 = s0; p.s1 = s1; p.t = 0; p.omur = omur; p.grav = grav; p.hex = hex; p.hedefKasa = hedefKasa;
}

function agirDumanVeSelale(f, guc = 1) {
  const adet = Math.round((f.boss ? 14 : 9) * guc);
  const c = Math.cos(f.s.h), sn = Math.sin(f.s.h);
  const ton = TONLAR[durum.ton];
  for (let i = 0; i < adet; i++) {
    const boy = (Math.random() - 0.45) * 18 * f.olcek;
    const yan = (Math.random() - 0.5) * 6.8 * f.olcek;
    const wx = f.g.kok.position.x + c * boy + sn * yan;
    const wz = f.g.kok.position.z - sn * boy + c * yan;
    const wy = Math.max(0.5, f.g.kok.position.y + 2.4 + Math.random() * 10 * f.olcek);
    if (Math.random() < 0.44) {
      parEkle(wx, wy * 0.4 + 1.2, wz, (Math.random() - 0.5) * 6, 2.2 + Math.random() * 4.2, (Math.random() - 0.5) * 6,
        2.8, 7.2, 1.9 + Math.random() * 1.1, -0.7, Math.random() < 0.28 ? ton.ruhColor : 0x061924);
    } else {
      parEkle(wx, wy, wz, (Math.random() - 0.5) * 8, 2.5 + Math.random() * 6, (Math.random() - 0.5) * 8,
        0.65 + Math.random() * 0.6, 1.6, 0.8 + Math.random() * 0.5, 22, 0xdff8ff);
    }
  }
}

function gulleVurusPatlamasi(x, z, bossMu = false) {
  const ton = TONLAR[durum.ton];
  // 1) 310m kamerada anında okunan 3B AAA alev topu + şok halkası + ışık flaşı!
  gullePatlama.patlat(x, z, 3.3, bossMu ? 1.25 : 1.02);
  // 2) Sıcak barut kıvılcımı + abis kıvılcımı + kara barut dumanı sağanağı
  for (let i = 0; i < 36; i++) {
    const a = Math.random() * 6.28, h = 6 + Math.random() * 19;
    const tur = i < 12 ? 0xff9b38 : (i < 22 ? ton.ruhColor : (i < 26 ? 0xfff0c0 : 0x09131a));
    parEkle(x + (Math.random() - 0.5) * 3.8, 2.8 + Math.random() * 2.8, z + (Math.random() - 0.5) * 3.8,
      Math.cos(a) * h, 5.5 + Math.random() * 13, Math.sin(a) * h,
      i >= 26 ? 3.8 : 1.25, i >= 26 ? 8.2 : 0.28, 0.78 + Math.random() * 0.68, i >= 26 ? -1.0 : 17, tur);
  }
}

function bordaNamluAtesle(f, oy) {
  const ton = TONLAR[durum.ton];
  const dx0 = oy.x - f.s.x, dz0 = oy.z - f.s.z;
  const dist = Math.max(1, Math.hypot(dx0, dz0));
  const dx = dx0 / dist, dz = dz0 / dist;
  // Oyuncuya bakan bordayı seç (sancak = +Z local -> dünya (sin(h), cos(h)))
  const sagDot = Math.sin(f.s.h) * dx + Math.cos(f.s.h) * dz;
  const yanKey = sagDot >= 0 ? 'sag' : 'sol';
  const toplar = f.g.namlular?.[yanKey] || [];
  // Top geri tepme sarsıntısı (ateşlenen bordanın aksi yönüne yatış!)
  f.s.recoilRollV += (sagDot >= 0 ? -0.68 : 0.68) * (f.boss ? 1.1 : 0.92);
  f.s.recoilPitchV += (Math.random() - 0.5) * 0.14;
  if (sesAcik) oyunSes.top(Math.max(0.55, Math.min(1, 1.20 - dist / 190)), true, true); // oncelik=true: barutlu namlu sesi asla yutulmaz

  f.g.kok.updateMatrixWorld(true);
  const adet = Math.min(3, toplar.length);
  for (let j = 0; j < adet; j++) {
    const idx = Math.floor(((j + 0.5) / adet) * toplar.length);
    const [lx, ly, lz] = toplar[idx];
    _namluTmp.set(lx, ly, lz);
    f.g.kok.localToWorld(_namluTmp);
    fx.namlu(_namluTmp, dx, dz, f.boss, f.vx, f.vz, f.olcek, false, j > 0);
    fx.puf2({
      x: _namluTmp.x + dx * 1.1, y: _namluTmp.y + 0.2, z: _namluTmp.z + dz * 1.1,
      vx: dx * 5.2, vy: 0.8, vz: dz * 5.2,
      c: ton.ruhColor, s: 1.6 * f.olcek, s2: 4.8 * f.olcek, L: 0.34, add: true, egri: 0, ust: true
    });
  }
}

// =============================================================================
// 6. HOLLYWOOD SES MOTORU (KATEDRAL/OKYANUS REVERB + SARSICI DÖVME DEMİR PRANGA + SİSMİK SUB-BASS!)
// =============================================================================
let sesCtx = null, ozelSesCtx = false, sesAcik = false;
let sunoAudio = null, mp3Analyser = null, mp3Fft = null;
let yagmurSesGain = null, yagmurSrc = null, abisReverb = null, abisReverbGain = null, sertDist = null;
const sesTetik = { boru: false, peak: false, kilit: false, dalis: false, sonKarga: -10 };

function sesHazirla() {
  if (!sesCtx) {
    const disCtx = ev.sesBaglamAl?.();
    if (disCtx) { sesCtx = disCtx; ozelSesCtx = false; }
    else { sesCtx = new AudioContext(); ozelSesCtx = true; }
  }
  if (sesCtx.state === 'suspended') sesCtx.resume();
  if (!abisReverb) {
    const sr = sesCtx.sampleRate;
    if (!_ortakIrBuffer || _ortakIrBuffer.sampleRate !== sr) {
      const len = Math.floor(sr * 0.88);
      const ir = sesCtx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const u = i / len;
          const w = (Math.random() * 2 - 1) * Math.pow(1 - u, 2.6);
          lp = lp * 0.76 + w * 0.24;
          d[i] = lp;
        }
      }
      _ortakIrBuffer = ir;
    }
    abisReverb = sesCtx.createConvolver();
    abisReverb.buffer = _ortakIrBuffer;
    abisReverbGain = sesCtx.createGain();
    abisReverbGain.gain.value = 0.54;
    abisReverb.connect(abisReverbGain);
    abisReverbGain.connect(sesCtx.destination);
  }
  if (!sertDist) {
    const curve = new Float32Array(257);
    for (let i = 0; i < 257; i++) {
      const x = (i / 128) - 1;
      curve[i] = Math.tanh(x * 2.6);
    }
    curve[128] = 0;
    sertDist = sesCtx.createWaveShaper();
    sertDist.curve = curve;
    sertDist.connect(sesCtx.destination);
  }
  if (!yagmurSesGain) {
    const buf = sesCtx.createBuffer(1, sesCtx.sampleRate * 2, sesCtx.sampleRate);
    const d = buf.getChannelData(0);
    let son = 0;
    for (let i = 0; i < d.length; i++) { son = (son + 0.06 * (Math.random() * 2 - 1)) / 1.06; d[i] = son * 3.5; }
    yagmurSrc = sesCtx.createBufferSource(); yagmurSrc.buffer = buf; yagmurSrc.loop = true;
    const f = sesCtx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 0.55;
    yagmurSesGain = sesCtx.createGain(); yagmurSesGain.gain.value = 0.0;
    yagmurSrc.connect(f); f.connect(yagmurSesGain); yagmurSesGain.connect(sesCtx.destination);
    yagmurSrc.start();
  }
  return sesCtx;
}

function sesSifirla() {
  sesTetik.boru = sesTetik.peak = sesTetik.kilit = sesTetik.dalis = false;
  sesTetik.sonKarga = -10;
  pranga.sifirla();
  finalSis.sifirla();
  gullePatlama.sifirla();
  for (const a of ATIS_TAKVIM) { a.atesledi = false; a.vurdu = false; }
}

function kargaSesiCal() {
  if (!sesAcik) return;
  const c = sesHazirla(), t0 = c.currentTime;
  for (let k = 0; k < 2; k++) {
    const t = t0 + k * 0.28;
    const o = c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(640 - k * 45 + Math.random() * 70, t);
    o.frequency.exponentialRampToValueAtTime(340, t + 0.21);
    const lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = 34; lg.gain.value = 55;
    lfo.connect(lg); lg.connect(o.frequency);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 2.6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(sunoAudio ? 0.055 : 0.095, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(bp); bp.connect(g); g.connect(c.destination);
    o.start(t); lfo.start(t); o.stop(t + 0.24); lfo.stop(t + 0.24);
  }
}

function darbeSesiCal() {
  if (!sesAcik) return;
  const c = sesHazirla(), t0 = c.currentTime;
  const o = c.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(118, t0); o.frequency.exponentialRampToValueAtTime(32, t0 + 0.42);
  const g = c.createGain();
  g.gain.setValueAtTime(sunoAudio ? 0.34 : 0.52, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.46);
  o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + 0.48);
  const buf = c.createBuffer(1, sesCtx.sampleRate * 0.28, sesCtx.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = c.createBufferSource(); n.buffer = buf;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1400, t0); lp.frequency.exponentialRampToValueAtTime(180, t0 + 0.26);
  const ng = c.createGain(); ng.gain.setValueAtTime(sunoAudio ? 0.22 : 0.36, t0); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.27);
  n.connect(lp); lp.connect(ng); ng.connect(c.destination); n.start(t0); n.stop(t0 + 0.28);
}

function _korsanCaat(c, t, guc = 1.0) {
  // Sert ve net: kalın meşe gövdeye gömülen demir pranga + keskin kilitlenme şamarı!
  const sr = c.sampleRate;

  // 1) Sert transient demir kanca + meşe şamarı (ilk 35ms, göğse oturan keskin "ÇAK!")
  const snapBuf = c.createBuffer(1, Math.floor(sr * 0.16), sr);
  const sd = snapBuf.getChannelData(0);
  for (let i = 0; i < sd.length; i++) {
    const u = i / sr;
    const hit = Math.exp(-u * 55) + 0.65 * Math.exp(-Math.pow((u - 0.012) / 0.004, 2));
    sd[i] = Math.tanh((Math.random() * 2 - 1) * hit * 2.4);
  }
  const sSrc = c.createBufferSource(); sSrc.buffer = snapBuf;
  const sBp = c.createBiquadFilter(); sBp.type = 'bandpass';
  sBp.frequency.setValueAtTime(1450, t); sBp.frequency.exponentialRampToValueAtTime(480, t + 0.12);
  sBp.Q.value = 0.85;
  const sG = c.createGain();
  sG.gain.setValueAtTime(0.95 * guc, t);
  sG.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
  sSrc.connect(sBp); sBp.connect(sG); sG.connect(c.destination); sG.connect(abisReverb);
  sSrc.start(t); sSrc.stop(t + 0.16);

  // 2) Kalın ıslak meşe küt darbesi (112Hz -> 28Hz, daha tok ve sert)
  const thud = c.createOscillator(); thud.type = 'triangle';
  thud.frequency.setValueAtTime(112, t);
  thud.frequency.exponentialRampToValueAtTime(28, t + 0.28);
  const thLp = c.createBiquadFilter(); thLp.type = 'lowpass'; thLp.frequency.setValueAtTime(340, t);
  const tg = c.createGain();
  tg.gain.setValueAtTime(0.001, t);
  tg.gain.linearRampToValueAtTime(0.78 * guc, t + 0.005);
  tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
  thud.connect(thLp); thLp.connect(tg); tg.connect(c.destination);
  thud.start(t); thud.stop(t + 0.36);

  // 3) Kısa sert ahşap kıymık + ağır dövme demir halka çarpması
  const kirikBuf = c.createBuffer(1, Math.floor(sr * 0.32), sr);
  const kd = kirikBuf.getChannelData(0);
  const vuruslar = [0, 0.016, 0.044 + Math.random() * 0.018, 0.095 + Math.random() * 0.025, 0.165 + Math.random() * 0.03];
  for (let i = 0; i < kd.length; i++) {
    const u = i / sr;
    let env = 0;
    for (let k = 0; k < vuruslar.length; k++) {
      const dt = u - vuruslar[k];
      if (dt >= 0) env += Math.exp(-dt * (k === 0 ? 52 : 36 + k * 10)) * (k === 0 ? 1.0 : 0.72 - k * 0.10);
    }
    kd[i] = Math.tanh((Math.random() * 2 - 1) * env * 1.9);
  }
  const kSrc = c.createBufferSource(); kSrc.buffer = kirikBuf;
  const kBp = c.createBiquadFilter(); kBp.type = 'bandpass';
  kBp.frequency.setValueAtTime(920, t); kBp.frequency.exponentialRampToValueAtTime(320, t + 0.28);
  kBp.Q.value = 0.9;
  const kG = c.createGain();
  kG.gain.setValueAtTime(0.82 * guc, t);
  kG.gain.exponentialRampToValueAtTime(0.0001, t + 0.31);
  kSrc.connect(kBp); kBp.connect(kG); kG.connect(c.destination); kG.connect(abisReverb);
  kSrc.start(t); kSrc.stop(t + 0.32);

  // 4) Sert demir kilit şakırtısı
  const znBuf = c.createBuffer(1, Math.floor(sr * 0.30), sr);
  const zd = znBuf.getChannelData(0);
  const halkalar = [0.004, 0.034, 0.082, 0.145, 0.215];
  for (let i = 0; i < zd.length; i++) {
    const u = i / sr;
    let env = 0;
    for (let k = 0; k < halkalar.length; k++) {
      const dt = u - halkalar[k];
      if (dt >= 0) env += Math.exp(-dt * 85) * (0.95 - k * 0.12);
    }
    zd[i] = (Math.random() * 2 - 1) * Math.min(1.0, env);
  }
  const zSrc = c.createBufferSource(); zSrc.buffer = znBuf;
  const zBp = c.createBiquadFilter(); zBp.type = 'bandpass';
  zBp.frequency.setValueAtTime(2150, t); zBp.frequency.exponentialRampToValueAtTime(1180, t + 0.26);
  zBp.Q.value = 2.6;
  const zG = c.createGain();
  zG.gain.setValueAtTime(0.46 * guc, t);
  zG.gain.exponentialRampToValueAtTime(0.0001, t + 0.29);
  zSrc.connect(zBp); zBp.connect(zG); zG.connect(c.destination); zG.connect(abisReverb);
  zSrc.start(t); zSrc.stop(t + 0.30);
}

function govdePatlamaSesiCal(siddet = 1.0) {
  // Gerçek SERT gemi gövdesi patlaması: göğüs vuran barut infilakı + yoğun keskin meşe çatırdama kaskadı + enkaz!
  if (!sesAcik) return;
  const c = sesHazirla(), t = c.currentTime, sr = c.sampleRate;
  const big = siddet > 0.9;
  const guc = (sunoAudio ? 0.95 : 1.18) * siddet;

  // 1) Sert barut patlama darbesi (0–0.22sn, boğuk değil tam spektrumlu vurucu transient!)
  const blastLen = Math.floor(sr * (big ? 1.35 : 0.72));
  const bBuf = c.createBuffer(1, blastLen, sr);
  const bd = bBuf.getChannelData(0);
  for (let i = 0; i < blastLen; i++) {
    const u = i / sr;
    const punch = Math.exp(-u * (big ? 4.2 : 6.8));
    const roar = Math.exp(-u * (big ? 1.9 : 3.4));
    const crackle = (Math.random() < 0.04 && u < 0.45) ? (Math.random() * 2 - 1) * 1.8 : 0;
    bd[i] = Math.tanh(((Math.random() * 2 - 1) * (punch * 2.2 + roar * 0.95) + crackle) * 1.45);
  }
  const bSrc = c.createBufferSource(); bSrc.buffer = bBuf;
  const bLp = c.createBiquadFilter(); bLp.type = 'lowpass';
  bLp.frequency.setValueAtTime(big ? 4200 : 3200, t);
  bLp.frequency.exponentialRampToValueAtTime(big ? 160 : 220, t + (big ? 1.25 : 0.65));
  const bGain = c.createGain();
  bGain.gain.setValueAtTime(1.0 * guc, t);
  bGain.gain.exponentialRampToValueAtTime(0.0001, t + (big ? 1.34 : 0.71));
  bSrc.connect(bLp); bLp.connect(bGain); bGain.connect(c.destination); bGain.connect(abisReverb);
  bSrc.start(t); bSrc.stop(t + (big ? 1.36 : 0.73));

  // 2) Göğüs sarsan hızlı sub-bass patlama vuruşu (94Hz -> 22Hz)
  const sub = c.createOscillator(); sub.type = 'sine';
  sub.frequency.setValueAtTime(big ? 96 : 108, t);
  sub.frequency.exponentialRampToValueAtTime(36, t + 0.16);
  sub.frequency.exponentialRampToValueAtTime(22, t + (big ? 1.35 : 0.68));
  const subG = c.createGain();
  subG.gain.setValueAtTime(0.001, t);
  subG.gain.linearRampToValueAtTime(0.95 * guc, t + 0.006);
  subG.gain.exponentialRampToValueAtTime(0.0001, t + (big ? 1.48 : 0.75));
  sub.connect(subG); subG.connect(c.destination);
  sub.start(t); sub.stop(t + (big ? 1.52 : 0.78));

  // 3) Yoğun KESKİN ahşap gövde çatırtısı & kırılan direkler (18 adet net orta-üst frekanslı kırılma!)
  const cAdet = big ? 18 : 8;
  for (let k = 0; k < cAdet; k++) {
    const tk = t + (k < 3 ? k * 0.014 : 0.03 + Math.random() * (big ? 0.85 : 0.36));
    const sure = 0.045 + Math.random() * 0.085;
    const cb = c.createBuffer(1, Math.floor(sr * sure), sr);
    const cd = cb.getChannelData(0);
    for (let i = 0; i < cd.length; i++) {
      const u = i / sr;
      cd[i] = Math.tanh((Math.random() * 2 - 1) * Math.exp(-u * (48 + Math.random() * 35)) * 2.2);
    }
    const cs = c.createBufferSource(); cs.buffer = cb;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(680 + Math.random() * 2600, tk);
    bp.Q.value = 1.0 + Math.random() * 1.4;
    const cg = c.createGain();
    cg.gain.setValueAtTime((k < 3 ? 0.78 : 0.42 + Math.random() * 0.34) * guc, tk);
    cg.gain.exponentialRampToValueAtTime(0.0001, tk + sure);
    cs.connect(bp); bp.connect(cg); cg.connect(c.destination); cg.connect(abisReverb);
    cs.start(tk); cs.stop(tk + sure + 0.01);
  }

  // 4) Parçalanan enkazın suya çarpması & yükselen deniz köpüğü
  if (big) {
    const suSure = 1.75;
    const sBuf = c.createBuffer(1, Math.floor(sr * suSure), sr);
    const sd = sBuf.getChannelData(0);
    for (let i = 0; i < sd.length; i++) {
      const u = i / sr;
      const env = Math.sin(Math.min(1, u / 0.18) * Math.PI * 0.5) * Math.exp(-u * 1.6);
      sd[i] = (Math.random() * 2 - 1) * env;
    }
    const sSrc = c.createBufferSource(); sSrc.buffer = sBuf;
    const sBp = c.createBiquadFilter(); sBp.type = 'bandpass';
    sBp.frequency.setValueAtTime(480, t + 0.10);
    sBp.frequency.exponentialRampToValueAtTime(1400, t + 0.42);
    sBp.frequency.exponentialRampToValueAtTime(280, t + suSure);
    sBp.Q.value = 0.7;
    const sG = c.createGain();
    sG.gain.setValueAtTime(0.001, t + 0.10);
    sG.gain.linearRampToValueAtTime(0.54 * guc, t + 0.30);
    sG.gain.exponentialRampToValueAtTime(0.0001, t + suSure);
    sSrc.connect(sBp); sBp.connect(sG); sG.connect(c.destination); sG.connect(abisReverb);
    sSrc.start(t + 0.10); sSrc.stop(t + suSure + 0.12);
  }
}

function zincirFirlatSesiCal() {
  if (!sesAcik) return;
  const c = sesHazirla(), t0 = c.currentTime;
  // Ağır korsan gemisi demir loçasından hızla boşalan kalın çapa zinciri şakırtısı
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.46), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    const u = i / c.sampleRate;
    const ritim = Math.pow(Math.abs(Math.sin(u * 52.0 + Math.sin(u * 21.0))), 3.0);
    d[i] = (Math.random() * 2 - 1) * (0.28 + 0.72 * ritim) * Math.exp(-u * 4.0);
  }
  const src = c.createBufferSource(); src.buffer = buf;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass';
  bp.frequency.setValueAtTime(840, t0); bp.frequency.exponentialRampToValueAtTime(360, t0 + 0.44); bp.Q.value = 1.9;
  const g = c.createGain(); g.gain.setValueAtTime(sunoAudio ? 0.26 : 0.38, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);
  src.connect(bp); bp.connect(g); g.connect(sertDist); g.connect(abisReverb);
  src.start(t0); src.stop(t0 + 0.46);
}

function zincirSaplanmaSesiCal() {
  if (!sesAcik) return;
  const c = sesHazirla(), t0 = c.currentTime;
  // Kancalı pranga gemiye tam bağlanırken keskin korsan "ÇAAT!" saplanması + meşe yarılması!
  _korsanCaat(c, t0, sunoAudio ? 0.88 : 1.15);
}

function zincirKilitSesiCal() {
  if (!sesAcik) return;
  const c = sesHazirla(), t0 = c.currentTime;
  const olc = sunoAudio ? 0.96 : 1.22;
  // 1) Çift kademeli devasa korsan pranga "ÇAAATT!!" + ağır çapa kilit şamarı!
  _korsanCaat(c, t0, 1.18 * olc);
  _korsanCaat(c, t0 + 0.062, 0.92 * olc);

  // 2) Göğüs sarsan sismik sub-bass düşüşü (94Hz -> 24Hz, 1.35sn)
  const sub = c.createOscillator(); sub.type = 'sine';
  sub.frequency.setValueAtTime(96, t0);
  sub.frequency.exponentialRampToValueAtTime(34, t0 + 0.36);
  sub.frequency.exponentialRampToValueAtTime(24, t0 + 1.30);
  const sg = c.createGain();
  sg.gain.setValueAtTime(0.001, t0);
  sg.gain.linearRampToValueAtTime(0.80 * olc, t0 + 0.012);
  sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.36);
  sub.connect(sg); sg.connect(sertDist);
  sub.start(t0); sub.stop(t0 + 1.38);

  // 3) Kapanan abis mührünün derin okyanus basınç gürlemesi
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * 1.10), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    const u = i / c.sampleRate;
    d[i] = (Math.random() * 2 - 1) * Math.exp(-u * 2.5);
  }
  const src = c.createBufferSource(); src.buffer = buf;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass';
  lp.frequency.setValueAtTime(460, t0); lp.frequency.exponentialRampToValueAtTime(75, t0 + 1.05); lp.Q.value = 2.0;
  const ng = c.createGain(); ng.gain.setValueAtTime(0.46 * olc, t0); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.08);
  src.connect(lp); lp.connect(ng); ng.connect(sertDist); ng.connect(abisReverb);
  src.start(t0); src.stop(t0 + 1.10);
}

function abisHornSesiCal(sure = 4.4, guc = 0.78) {
  // Dipten gelen dev korsan / Flying Dutchman gemi borusu (BRAAAAM / HORN) — müzik açıkken de çalar!
  if (!sesAcik) return;
  const c = sesHazirla(), t0 = c.currentTime, sr = c.sampleRate;
  const olc = sunoAudio ? guc * 0.85 : guc;

  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.8;
  lp.frequency.setValueAtTime(140, t0);
  lp.frequency.exponentialRampToValueAtTime(460, t0 + sure * 0.24);
  lp.frequency.exponentialRampToValueAtTime(115, t0 + sure);

  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(olc, t0 + 0.22);
  g.gain.setValueAtTime(olc * 0.88, t0 + sure * 0.42);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);

  lp.connect(g); g.connect(c.destination); g.connect(abisReverb);

  // Kalın detuned bronz boru armonikleri (D1 / 38Hz kök -> devasa derin korsan ambiyansı)
  const frek = 38.5;
  for (const [m, tip, sev] of [
    [1.0, 'sawtooth', 0.42],
    [1.012, 'sawtooth', 0.36],
    [0.5, 'sine', 0.55],
    [1.498, 'triangle', 0.28],
    [2.004, 'sawtooth', 0.22],
  ]) {
    const o = c.createOscillator(); o.type = tip;
    o.frequency.setValueAtTime(frek * m, t0);
    o.frequency.linearRampToValueAtTime(frek * m * 0.94, t0 + sure);
    const og = c.createGain(); og.gain.value = sev;
    o.connect(og); og.connect(lp);
    o.start(t0); o.stop(t0 + sure + 0.08);
  }

  // Boru içindeki ağır nefes/hava sürtünmesi (gerçek pirinç boru dokusu)
  const nefesBuf = c.createBuffer(1, Math.floor(sr * sure), sr);
  const nd = nefesBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const ns = c.createBufferSource(); ns.buffer = nefesBuf;
  const nBp = c.createBiquadFilter(); nBp.type = 'bandpass';
  nBp.frequency.setValueAtTime(240, t0); nBp.Q.value = 1.4;
  const ng = c.createGain();
  ng.gain.setValueAtTime(0.0001, t0);
  ng.gain.linearRampToValueAtTime(olc * 0.14, t0 + 0.30);
  ng.gain.exponentialRampToValueAtTime(0.0001, t0 + sure * 0.95);
  ns.connect(nBp); nBp.connect(ng); ng.connect(c.destination); ng.connect(abisReverb);
  ns.start(t0); ns.stop(t0 + sure + 0.05);
}

let _sonKilitCikMs = 0;
function kilitCikSesiCal() {
  // Hareket tuşuna basınca pranga kilitliyse çıkan net "cık-cık" demir kilit sesi
  if (!sesAcik) return;
  const now = performance.now();
  if (now - _sonKilitCikMs < 260) return;
  _sonKilitCikMs = now;
  const c = sesHazirla(), t0 = c.currentTime, sr = c.sampleRate;
  for (const [dt, f1, f2] of [[0.0, 1980, 260], [0.075, 1620, 210]]) {
    const t = t0 + dt;
    // Kısa demir mandal "cık" tıkırtısı
    const b = c.createBuffer(1, Math.floor(sr * 0.032), sr);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-(i / sr) * 160);
    }
    const s = c.createBufferSource(); s.buffer = b;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(f1, t); bp.Q.value = 4.2;
    const g = c.createGain(); g.gain.setValueAtTime(0.46, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.030);
    s.connect(bp); bp.connect(g); g.connect(c.destination);
    s.start(t); s.stop(t + 0.032);
    // Küçük kilit gövdesi tok tıkı
    const o = c.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(f2, t); o.frequency.exponentialRampToValueAtTime(85, t + 0.028);
    const og = c.createGain(); og.gain.setValueAtTime(0.22, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
    o.connect(og); og.connect(c.destination);
    o.start(t); o.stop(t + 0.034);
  }
}

function sisBorusuCal(frek = 52, sure = 3.6, guc = 0.40) {
  if (!sesAcik || sunoAudio) return;
  const c = sesHazirla(), t0 = c.currentTime;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2.4;
  f.frequency.setValueAtTime(160, t0); f.frequency.exponentialRampToValueAtTime(640, t0 + sure * 0.35); f.frequency.exponentialRampToValueAtTime(120, t0 + sure);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(guc, t0 + 0.32); g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
  f.connect(g); g.connect(c.destination);
  for (const [m, tip] of [[1, 'sawtooth'], [1.006, 'sawtooth'], [0.5, 'sine'], [1.498, 'triangle']]) {
    const o = c.createOscillator(); o.type = tip; o.frequency.setValueAtTime(frek * m, t0);
    o.frequency.linearRampToValueAtTime(frek * m * 0.96, t0 + sure);
    o.connect(f); o.start(t0); o.stop(t0 + sure + 0.05);
  }
}

// =============================================================================
// 7. KAMERA AÇILARI (ÖZGÜN GEMİ DETAY İNCELEME PRESETLERİ) & 45SN SEKANS
// =============================================================================

// Soundtrack'in (7.50 sn kaydırılmış) gerçek davul vuruş anları -> ritmik "DAN! DAN!" vinyet darbesi!
const DAVUL_RITIM = [
  2.65, 5.20, 7.70, 8.55, 9.40, 10.25, 11.10, 11.95,
  17.90, 18.58, 19.28, 19.90, 20.50, 21.10, 21.70, 22.40,
  23.08, 23.70, 24.30, 24.92, 25.60, 26.28, 26.90, 27.50,
  28.10, 28.70, 29.40, 30.10, 30.70, 31.30, 32.00, 32.70,
  33.30, 33.90, 34.60, 35.30, 36.00, 38.25
];
let _oncekiBas = 0;

let _sonSinema = -1, _sonBildirimKey = '', _sonFazMetin = '';
const _proj = V(0, 0, 0);

function sekansUygula(T, dt, tGercek, anlik = false, g = {}) {
  const haritaModuG = g.haritaModu !== false;
  const kareSay = g.kare || 0;
  sesAcik = sesAcikMi();
  { const m = muzik(); sunoAudio = m.audio; mp3Analyser = m.analyser; mp3Fft = m.fft; }
  durum.zaman = T; durum.oynuyor = g.oynuyor !== false; if (g.final) durum.final = g.final;
  durum.sarsinti = Math.max(0, durum.sarsinti - dt * 1.8);
  const ton = TONLAR[durum.ton];
  const oy = oyuncuDurumBul(T);
  const haritaModu = haritaModuG;

  // 1) Kararma, Yağmur, Daralan Fırtına Bulutları & Gerçek Deniz Sisi (43.81s akışına birebir kilitli!)
  const kararma = st(0.3, 5.2, T) * (1.0 - st(42.3, 43.7, T));
  const yagmurGuc = st(0.8, 4.8, T) * (1.0 - st(39.0, 43.2, T));
  // 0:11.5'ten itibaren kuşatma daralması; 0:17.90 DROP'ta tam baskıcı kapanma!
  const daralma = st(11.5, T_KILIT + 0.35, T) * (1.0 - st(38.0, 42.8, T));

  const simsekNabiz = (kararma > 0.5 && T < 38.6 && Math.sin(T * 1.37) > 0.975 && Math.sin(T * 11.3) > 0.3) ? 1.0 : 0.0;
  durum.simsek = Math.max(simsekNabiz, durum.simsek - dt * 4.5);

  // 2) Müzik Bas Enerjisi + Hareketli Kısımda Ritmik Davul Vinyeti ("DAN! DAN!") + Darbe Vinyeti
  let basEnerji = 0;
  let mp3Davul = 0;
  if (mp3Analyser && mp3Fft && sunoAudio && !sunoAudio.paused) {
    mp3Analyser.getByteFrequencyData(mp3Fft);
    let top = 0;
    for (let i = 0; i < 8; i++) top += mp3Fft[i];
    basEnerji = clamp((top / (8 * 255) - 0.18) * 1.95, 0, 1);
    const deltaBas = basEnerji - _oncekiBas;
    _oncekiBas = _oncekiBas * 0.78 + basEnerji * 0.22;
    if (T >= T_KILIT - 0.1 && T <= 38.4 && deltaBas > 0.075 && basEnerji > 0.34) {
      mp3Davul = clamp(deltaBas * 5.2, 0, 1);
    }
  } else {
    const vurus = Math.pow(Math.max(0, Math.sin((T + MUZIK_OFSET) * Math.PI * (114 / 60))), 6);
    basEnerji = vurus * (T >= T_KILIT && T <= 38.3 ? 0.85 : (T >= 12.6 && T < T_KILIT ? 0.22 : (T > 38.6 ? 0.08 : 0.42)));
  }

  let ritimDarbe = 0;
  for (let i = 0; i < DAVUL_RITIM.length; i++) {
    const dtB = T - DAVUL_RITIM[i];
    if (dtB >= 0 && dtB < 0.28) {
      const guc = DAVUL_RITIM[i] >= T_KILIT ? 1.0 : 0.65;
      const e = Math.exp(-dtB * 10.5) * guc;
      if (e > ritimDarbe) ritimDarbe = e;
    }
  }
  durum.davulVinyet = Math.max(ritimDarbe, mp3Davul, durum.davulVinyet - dt * 5.2);
  durum.darbeVinyet = Math.max(0, durum.darbeVinyet - dt * 2.4);

  const avGuc = st(0.5, 2.8, T) * (1.0 - st(42.3, 43.7, T));
  const yeniSinema = Math.round(kararma * (haritaModu ? 90 : 14)) / 100;
  if (Math.abs(yeniSinema - _sonSinema) >= 0.015) {
    _sonSinema = yeniSinema;
    const opStr = String(yeniSinema);
    for (const el of sinemaSeritEls) el.style.opacity = opStr;
  }
  _vinyetRuh.setHex(ton.ruhColor);
  vinyet.guncelle({
    t: tGercek,
    av: avGuc * (haritaModu ? 1.0 : 0.24),
    tunel: daralma * (haritaModu ? 0.96 : 0.16),
    nabiz: clamp(0.24 + basEnerji * 0.76, 0, 1),
    davul: durum.davulVinyet * (haritaModu ? 1.0 : 0.22),
    darbe: durum.darbeVinyet * (haritaModu ? 1.0 : 0.22),
    darbeAci: durum.darbeAci,
    yagmur: yagmurGuc * (haritaModu ? 1.0 : 0.35),
    simsek: durum.simsek,
    ruhRenk: [_vinyetRuh.r, _vinyetRuh.g, _vinyetRuh.b]
  });

  // 3) Fırtına Kararma Katmanı + 2 Paralaks Bulut + Işıklar (0 ek ışık, 0 shader yeniden derleme!)
  const k = haritaModu ? kararma : Math.min(kararma, 0.70);
  firtinaGolgeMesh.position.set(oy.x, 0.08, oy.z);
  const muhurGuc = st(T_CIKIS - 1.2, T_CIKIS + 1.2, T) * (1.0 - st(T_DALIS + 2.5, T_DALIS + 5.5, T));
  oyuncuMuhurHalka.m.visible = muhurGuc > 0.01;
  if (oyuncuMuhurHalka.m.visible) {
    const kilitBoost = 1.0 + 0.35 * st(T_KILIT - 0.1, T_KILIT + 0.4, T) * (1.0 - st(T_DALIS, T_DALIS + 2.0, T));
    oyuncuMuhurHalka.m.position.set(oy.x, 0.22, oy.z);
    oyuncuMuhurHalka.m.rotation.z = tGercek * 0.16;
    oyuncuMuhurHalka.mat.opacity = Math.min(0.88, muhurGuc * 0.62 * kilitBoost);
  }
  // Dış hafif işlemeli sinematik Abis çemberi: yavaşça ters döner, nefes alır, düz menzil halkasının yerini doldurur
  const disGuc = st(2.2, 5.5, T) * (1.0 - st(35.0, 42.2, T));
  disMuhurHalka.m.visible = disGuc > 0.01;
  if (disMuhurHalka.m.visible) {
    const disNefes = 0.88 + 0.12 * Math.sin(tGercek * 1.15);
    disMuhurHalka.m.position.set(oy.x, 0.18, oy.z);
    disMuhurHalka.m.rotation.z = -tGercek * 0.042;
    disMuhurHalka.mat.opacity = disGuc * 0.38 * disNefes;
  }
  firtinaGolgeU.uT.value = tGercek;
  firtinaGolgeU.uKararma.value = k;
  firtinaGolgeU.uSimsek.value = durum.simsek;

  sisU.uT.value = tGercek;
  sisU.uGuc.value = st(0.6, 5.0, T) * (1.0 - st(42.2, 43.6, T)) * (haritaModu ? 1.0 : 0.30);
  sisU.uDaralma.value = haritaModu ? daralma : 0.0;
  sisU.uSimsek.value = durum.simsek;
  for (const sm of sisKatmanlar) { sm.position.x = oy.x; sm.position.z = oy.z; }

  isikUygula(k, durum.simsek);

  // 4) Eğik 3D Yağmur & Su Damlası Halkaları (tGercek: audio.currentTime adımlarından bağımsız ipeksi 60/120 FPS!)
  yagmurMat.opacity = yagmurGuc * 0.34;
  if (yagmurGuc > 0.01) {
    const tY = tGercek;
    for (let i = 0; i < YAGMUR_MAX; i++) {
      const i3 = i * 3, i6 = i * 6;
      const y = ((yagmurBaz[i3 + 1] - tY * yagmurHiz[i]) % 175 + 175) % 175 + 2;
      const rx = oy.x + yagmurBaz[i3] - (175 - y) * 0.22;
      const rz = oy.z + yagmurBaz[i3 + 2] - (175 - y) * 0.14;
      yagmurPos[i6] = rx; yagmurPos[i6 + 1] = y; yagmurPos[i6 + 2] = rz;
      yagmurPos[i6 + 3] = rx - 2.9; yagmurPos[i6 + 4] = y - 13.5; yagmurPos[i6 + 5] = rz - 1.9;
    }
    yagmurGeo.attributes.position.needsUpdate = true;
  }
  damlaMat.opacity = yagmurGuc * 0.42;
  if (yagmurGuc > 0.01) {
    for (let i = 0; i < DAMLA_N; i++) {
      const d = damlalar[i];
      const u = (d.t + tGercek * d.hiz) % 1.0;
      const r = (0.2 + u * d.rMax) * (1 - u * 0.15);
      _dp.set(oy.x + d.rx, 0.22, oy.z + d.rz);
      _ds.set(r, 1, r);
      _dm.compose(_dp, _dq, _ds);
      damlaIM.setMatrixAt(i, _dm);
    }
    damlaIM.instanceMatrix.needsUpdate = true;
  }
  if (yagmurSesGain && sesCtx) {
    yagmurSesGain.gain.setTargetAtTime(sesAcik ? yagmurGuc * (sunoAudio ? 0.045 : 0.14) : 0, sesCtx.currentTime, 0.15);
  }

  // 5) Havada Uçuşan 24 Küçük Kıvrık Kanatlı Karga / Akbaba Sürüsü
  const kargaOpak = st(1.8, 5.2, T) * (1.0 - st(39.2, 43.0, T));
  kargaMat.opacity = kargaOpak * 0.92;
  if (kargaOpak > 0.01) {
    let idx = 0;
    for (let i = 0; i < KARGA_N; i++) {
      const kg = kargalar[i];
      const a = kg.aci0 + T * kg.hiz;
      const rr = kg.r * lerp(1.05, 0.72, daralma);
      const bx = oy.x + Math.cos(a) * rr;
      const bz = oy.z + Math.sin(a) * rr;
      const by = kg.y + Math.sin(T * 1.4 + kg.faz) * 2.2;
      const tx = -Math.sin(a) * Math.sign(kg.hiz), tz = Math.cos(a) * Math.sign(kg.hiz);
      const rx = -tz, rz = tx;
      const dirsekY = Math.sin(T * kg.kanatHiz + kg.faz) * 0.48 * kg.boy;
      const ucY = Math.sin(T * kg.kanatHiz + kg.faz - 0.55) * 1.05 * kg.boy;
      const L = kg.boy * 0.72, W1 = kg.boy * 1.15, W2 = kg.boy * 2.25;
      for (const s of [-1, 1]) {
        const dx1 = bx + rx * W1 * s + tx * (L * 0.25), dy1 = by + dirsekY, dz1 = bz + rz * W1 * s + tz * (L * 0.25);
        const ux = bx + rx * W2 * s - tx * (L * 0.75), uy = by + ucY, uz = bz + rz * W2 * s - tz * (L * 0.75);
        kargaPos[idx++] = bx + tx * L; kargaPos[idx++] = by; kargaPos[idx++] = bz + tz * L;
        kargaPos[idx++] = bx - tx * L * 0.7; kargaPos[idx++] = by; kargaPos[idx++] = bz - tz * L * 0.7;
        kargaPos[idx++] = dx1; kargaPos[idx++] = dy1; kargaPos[idx++] = dz1;
        kargaPos[idx++] = dx1; kargaPos[idx++] = dy1; kargaPos[idx++] = dz1;
        kargaPos[idx++] = bx + rx * (W1 * 0.65) * s - tx * (L * 0.55); kargaPos[idx++] = by + dirsekY * 0.65; kargaPos[idx++] = bz + rz * (W1 * 0.65) * s - tz * (L * 0.55);
        kargaPos[idx++] = ux; kargaPos[idx++] = uy; kargaPos[idx++] = uz;
      }
    }
    kargaGeo.attributes.position.needsUpdate = true;
    if (!anlik && T - sesTetik.sonKarga > 4.2 && T > 2.4 && T < 37.5) {
      sesTetik.sonKarga = T;
      kargaSesiCal();
    }
  }

  // 6) Tek Dil · Yüksek Kontrastlı Parlak Turkuaz Abis Sinematik Şeritler ("PRANGALANDIN!" stili!)
  let bildirimKey = '';
  if (haritaModu) {
    if (T >= T_CIKIS - 0.15 && T <= T_CIKIS + 3.4) bildirimKey = 'cikis';
    else if (T >= T_KILIT - 0.15 && T < T_KILIT + 2.5) bildirimKey = 'kilit';
    else if (T >= 31.7 && T <= 39.2) bildirimKey = 'hasat';
  }
  if (bildirimKey !== _sonBildirimKey) {
    _sonBildirimKey = bildirimKey;
    if (bildirimKey === 'cikis') {
      bildirimMetinEl.textContent = 'BOĞULMUŞ FİLO';
      bildirimAltEl.textContent = 'ABİS LANETİ UYANDI';
      bildirimEl.classList.add('gorunur');
    } else if (bildirimKey === 'kilit') {
      bildirimMetinEl.textContent = 'PRANGALANDIN';
      bildirimAltEl.textContent = 'KAÇIŞ YOK';
      bildirimEl.classList.add('gorunur');
    } else if (bildirimKey === 'hasat') {
      bildirimMetinEl.textContent = 'RUHUN ALINDI';
      bildirimAltEl.textContent = ev.lanetYazisi || ''; // oyunda ceza yok: yazı yalnız önizlemede
      bildirimEl.classList.add('gorunur');
    } else {
      bildirimEl.classList.remove('gorunur');
    }
  }

  // 7) Faz yazısı & Ses Tetikleri
  let yeniFaz = '';
  if (T < T_CIKIS) {
    yeniFaz = '0:00–0:06.2 · Fırtına & Abise Çekiliş';
    if (!anlik && T > 0.9 && !sesTetik.boru) { sesTetik.boru = true; sisBorusuCal(54, 3.4, 0.36); }
  } else if (T < T_ZINCIR) {
    yeniFaz = '0:06.2–0:15.3 · Lanetli Boğulmuşlar! · 360° Sarmal';
    if (!anlik && !sesTetik.peak) { sesTetik.peak = true; darbeSesiCal(); sisBorusuCal(46, 4.0, 0.48); durum.sarsinti = 1.0; durum.darbeVinyet = 0.85; }
  } else if (T < T_KILIT) {
    yeniFaz = '0:15.3–0:17.9 · Abis Prangaları Atıldı · Gerilim';
  } else if (T < T_HASAT) {
    yeniFaz = '0:17.9 DROP · PRANGALANDIN · Borda Salvosu';
    if (!anlik && !sesTetik.kilit) { sesTetik.kilit = true; zincirKilitSesiCal(); durum.darbeVinyet = 1.0; durum.sarsinti = 1.15; }
  } else if (T < 38.7) {
    yeniFaz = '0:28.7–0:38.7 · Ruhun Hasat Edildi · Abise Dalış';
    if (!anlik && T > T_DALIS && !sesTetik.dalis) { sesTetik.dalis = true; sisBorusuCal(42, 3.8, 0.32); }
  } else {
    yeniFaz = '0:38.7–0:43.8 · Abis Ağıdı · Kararma & Liman';
  }
  if (yeniFaz !== _sonFazMetin) {
    _sonFazMetin = yeniFaz;
  }

  // 9) 4 Özgün Boğulmuş Filo Gemisi — gemiPoz + Oyun İçi Su İzi (abis tonlu) + -%25 Azaltılmış Net 3B Ruh İzi
  const bossKartAcik = haritaModu && (bildirimKey === 'cikis' || bildirimKey === 'hasat');
  if (anlik) { izRuhlar.sifirla(); abisSok.sifirla(); }

  filo.forEach((f, i) => {
    const fp = filoPozBul(f, T);
    f.vx = fp.vx;
    f.vz = fp.vz;
    const { x: gx, z: gz, tCikis, tDalis } = fp;

    // Organik girdap halkaları YALNIZCA çıkış (2.5..13.2s) ve dalış (33.3..42.5s) pencerelerinde!
    const gOn = st(2.5 + i * 0.32, T_CIKIS, T) * (1.0 - st(T_CIKIS + 4.0, T_CIKIS + 7.0, T));
    const gDalis = st(T_DALIS - 1.2, T_DALIS + 1.8, T) * (1.0 - st(39.7, 42.5, T));
    const gGuc = clamp(Math.max(gOn, gDalis), 0, 1);

    const gh = girdapHalkalar[i];
    gh.m.visible = gGuc > 0.005;
    if (gh.m.visible) {
      const gX = gOn >= gDalis ? fp.xCikis : gx;
      const gZ = gOn >= gDalis ? fp.zCikis : gz;
      gh.m.position.set(gX, 0.16, gZ);
      gh.mat.uniforms.uT.value = tGercek + i * 1.1;
      gh.mat.uniforms.uG.value = gGuc;
    }

    // Fizik durumunu güncelle & oyunun gerçek 4-noktalı hidrostatik fiziğini çalıştır!
    f.s.x = gx;
    f.s.z = gz;
    f.s.h = fp.h;
    f.s.v = fp.v;
    f.s.turn = fp.turn;
    const h0 = gemiPoz(f.g.kok, f.s, tGercek, false, dt);

    // Su altı dengeli sinematik çıkış (3.6s) ve abis dalışı (6.0s): C² quintic ofset — yüzeye ulaşırken SIFIR sıçrama!
    let cikisY = 0, cikisPitch = 0, gorunur = false;
    if (tCikis >= 0 && tDalis < 6.0) {
      gorunur = true;
      if (tCikis < 3.6) {
        const u = clamp(tCikis / 3.6);
        const e = qst(0, 1, u);
        const kabarma = Math.sin(u * Math.PI) * (1 - e) * 2.2;
        cikisY = lerp(-28.0, 0.0, e) + kabarma;
        cikisPitch = Math.sin(u * Math.PI) * (1 - e) * 0.44;
        if (!anlik && Math.random() < 0.85) agirDumanVeSelale(f, f.boss ? 1.25 : 0.92);
      } else if (tDalis > 0) {
        const u = clamp(tDalis / 6.0);
        const e = qst(0, 1, u);
        cikisY = lerp(0.0, -32.0, e);
        cikisPitch = -Math.sin(u * Math.PI * 0.85) * e * 0.40;
        if (!anlik && u < 0.72 && Math.random() < 0.65) agirDumanVeSelale(f, 0.78);
      }
    }

    f.g.kok.visible = gorunur;
    f.g.kok.position.y += cikisY;
    f.g.kok.rotation.z += cikisPitch;

    if (gorunur) f.g.guncelle(tGercek + i * 0.7);

    // Oyun içi gerçek gemi su izi
    const yuzeyde = gorunur && f.g.kok.position.y > -2.0;
    if (!anlik && yuzeyde) fx.gemiSuIzi(f.s, h0, tGercek, kareSay, false, dt, f.boyC);
    else if (!yuzeyde) fx.kurdeleGizle(f.s);

    // 3B arkadan yükselen abis ruh izi (-%25 azaltılmış, sarmalı boğmayan temiz yoğunluk!)
    const iz = lanetliIzler[i];
    iz.mesh.visible = false;
    const izGuc = yuzeyde ? st(T_CIKIS + 1.2 + f.cikisGecikme, T_CIKIS + 3.2 + f.cikisGecikme, T) * (1.0 - st(T_DALIS + 0.5, T_DALIS + 3.8, T)) : 0;
    if (izGuc > 0.01) {
      const cY = Math.cos(fp.h), sY = Math.sin(fp.h);
      const kicBoy = (f.boss ? 13.0 : 10.6) * f.olcek;
      const arkX = gx - cY * kicBoy;
      const arkZ = gz + sY * kicBoy;
      if (!anlik && durum.oynuyor) {
        const ruhHiz = f.boss ? 7.8 : 5.8; // AAA sinematik VFX iz ritmi
        f.ruhAkum += dt * ruhHiz;
        while (f.ruhAkum >= 1.0) {
          f.ruhAkum -= 1.0;
          izRuhlar.birak(arkX, arkZ, fp.h, f.boss ? 1.90 : 1.48, 0.0);
        }
      } else if (anlik) {
        for (let r = 0; r < 4; r++) {
          const dtGeri = 0.16 + r * 0.28;
          const ptR = filoPozBul(f, Math.max(T_CIKIS, T - dtGeri));
          const cR = Math.cos(ptR.h), sR = Math.sin(ptR.h);
          izRuhlar.birak(ptR.x - cR * kicBoy, ptR.z + sR * kicBoy, ptR.h, f.boss ? 1.46 : 1.18, 0.08 + r * 0.18);
        }
      }
    }

    // İsim plakası: tüm filo gemi çıktıktan sonra adım adım ~4sn görünüp jenerik gibi söner
    const yG = f.g.kok.position.y;
    const tPlakaBas = T_CIKIS + 2.6 + f.cikisGecikme;
    const plakaGuc = st(tPlakaBas, tPlakaBas + 1.0, T) * (1.0 - st(tPlakaBas + 5.0, tPlakaBas + 6.2, T));
    if (gorunur && plakaGuc > 0.01 && haritaModu && !bossKartAcik) {
      _proj.set(gx, yG + (f.boss ? 34.5 : 29.0) * f.olcek, gz).project(C);
      const px = (_proj.x * 0.5 + 0.5) * window.innerWidth;
      const py = (-_proj.y * 0.5 + 0.5) * window.innerHeight;
      f.plaka.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) translate(-50%,-100%)`;
      f.plaka.style.opacity = String(plakaGuc);
    } else {
      f.plaka.style.opacity = '0';
    }
  });

  // 9b) AAA 3B Dövme Pranga Zincirleri, 3 Pençeli Abis Zıpkınları & Oyuncu Gövde Sargı Prangaları
  pranga.guncelle(T, tGercek, oyState, anlik, {
    tCozBas: durum.final === 'parcalanma' ? 31.25 : T_DALIS,
    onFirlat: (i, p0, p1, f) => {
      const dx = p1.x - p0.x, dz = p1.z - p0.z;
      const dLen = Math.max(1, Math.hypot(dx, dz));
      fx.namlu(p0, dx / dLen, dz / dLen, f.boss, f.vx, f.vz, f.olcek * 0.78, false, true);
      for (let k = 0; k < 8; k++) {
        parEkle(p0.x, p0.y, p0.z, (dx / dLen) * (6 + Math.random() * 5) + (Math.random() - 0.5) * 3, 1.5 + Math.random() * 3, (dz / dLen) * (6 + Math.random() * 5) + (Math.random() - 0.5) * 3,
          1.4, 3.8, 0.85, 1.2, k < 3 ? ton.ruhColor : 0x071b28);
      }
      zincirFirlatSesiCal();
    },
    onSaplan: (i, p1, p0) => {
      fx.patlama({ x: p1.x, z: p1.z }, tGercek, 0.56, oy.vx, oy.vz);
      fx.parla(oyuncuKok, 0.16, ton.ruhColor, 0.96);
      abisSok.patlat(p1.x, p1.z, 2.2, 7.6, 0.58, ton.ruhColor, 0.92);
      oyState.recoilRollV += (i % 2 ? 1 : -1) * 0.74;
      oyState.recoilPitchV += (i < 2 ? 0.22 : -0.22);
      durum.sarsinti = Math.max(durum.sarsinti, 0.56);
      durum.darbeVinyet = Math.max(durum.darbeVinyet, 0.72);
      _proj.copy(p0).project(C);
      durum.darbeAci = Math.atan2(_proj.y, _proj.x);
      for (let k = 0; k < 14; k++) {
        const a = Math.random() * 6.28, spd = 3 + Math.random() * 9;
        parEkle(p1.x, p1.y, p1.z, Math.cos(a) * spd, 3 + Math.random() * 7, Math.sin(a) * spd,
          k < 5 ? 0.65 : 1.5, k < 5 ? 0.2 : 3.6, 0.55 + Math.random() * 0.35, k < 5 ? 16 : -0.4,
          k < 5 ? 0xffe4a8 : (k < 10 ? ton.ruhColor : 0x091c28));
      }
      zincirSaplanmaSesiCal();
    },
    onSuTemas: (wx, wz) => {
      fx.suHalkasi(wx, wz, 1.45, 3.0, 0.58, 0.68, 0xdff8ff, false, 0.30);
      for (let k = 0; k < 4; k++) {
        parEkle(wx + (Math.random() - 0.5) * 1.5, 0.4, wz + (Math.random() - 0.5) * 1.5,
          (Math.random() - 0.5) * 5, 2.2 + Math.random() * 3.8, (Math.random() - 0.5) * 5,
          0.7, 1.8, 0.55, 16, 0xd8f4ff);
      }
    },
    onKilitKapan: (kx, kz) => {
      fx.parla(oyuncuKok, 0.24, ton.ruhColor, 1.0);
      abisSok.patlat(kx, kz, 5.5, 21.0, 0.85, ton.ruhColor, 1.15);
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * Math.PI * 2;
        const r = 4.6 + Math.random() * 1.8;
        parEkle(kx + Math.cos(a) * r, 0.9, kz + Math.sin(a) * r,
          Math.cos(a) * 1.4, 5.5 + Math.random() * 5.2, Math.sin(a) * 1.4,
          0.72, 0.16, 0.78 + Math.random() * 0.35, 3.5, k % 3 === 0 ? 0xe8feff : ton.ruhColor);
      }
    }
  });

  // 9c) AAA Ruh Hasadı (4 sarmal akım + kasa girdabı) & 3 Seçenekli Oyuncu Finali!
  finalSis.guncelle(T, tGercek, durum.final, oyState, oyFenerler, ton, anlik, {
    onMuhurKapan: (kw) => {
      durum.sarsinti = Math.max(durum.sarsinti, 0.7);
      zincirKilitSesiCal();
      for (let k = 0; k < 22; k++) {
        const a = Math.random() * 6.28, spd = 4 + Math.random() * 11;
        parEkle(kw.x, kw.y + 0.5, kw.z, Math.cos(a) * spd, 4 + Math.random() * 8, Math.sin(a) * spd,
          0.95, 0.25, 0.85, 10, k % 2 === 0 ? 0xffdf7a : ton.ruhColor);
      }
    },
    onBatisKopuk: (bx, bz) => {
      fx.suHalkasi(bx + (Math.random() - 0.5) * 6, bz + (Math.random() - 0.5) * 6, 2.2, 5.5, 0.8, 0.85, 0xdff8ff, false, 0.35);
      for (let k = 0; k < 5; k++) {
        parEkle(bx + (Math.random() - 0.5) * 8, 0.6, bz + (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 5, 3.5 + Math.random() * 6.5, (Math.random() - 0.5) * 5,
          1.1, 2.8, 0.85, 14, k < 2 ? ton.ruhColor : 0xdff8ff);
      }
    },
    onDonusumParca: (dx, dz) => {
      for (let k = 0; k < 4; k++) {
        const a = Math.random() * 6.28, r = 3.5 + Math.random() * 4.5;
        parEkle(dx + Math.cos(a) * r, 1.2 + Math.random() * 4, dz + Math.sin(a) * r,
          -Math.sin(a) * 3.5, 3.2 + Math.random() * 4.5, Math.cos(a) * 3.5,
          1.2, 2.8, 1.1, -0.5, k === 0 ? 0xe6feff : ton.ruhColor);
      }
    },
    onAraPatlama: (px, pz, sira) => {
      fx.patlama({ x: px, z: pz }, tGercek, 1.15 + sira * 0.28, 0, 0);
      fx.parla(oyuncuKok, 0.16);
      durum.sarsinti = Math.max(durum.sarsinti, 0.95);
      durum.darbeVinyet = 0.95;
      darbeSesiCal();
    },
    onAnaInfilak: (px, pz) => {
      fx.patlama({ x: px, z: pz }, tGercek, 2.55, 0, 0);
      abisSok.patlat(px, pz, 5.2, 36.0, 1.32, ton.ruhColor, 1.45);
      abisSok.patlat(px, pz, 3.0, 22.0, 0.88, 0x9efaff, 1.15);
      durum.sarsinti = 1.65;
      durum.darbeVinyet = 1.0;
      abisHornSesiCal(4.4, 0.82);
      darbeSesiCal();
      for (let k = 0; k < 42; k++) {
        const a = Math.random() * 6.28, spd = 6 + Math.random() * 20;
        const c = k < 14 ? 0xff9238 : (k < 28 ? ton.ruhColor : 0x1a1410);
        parEkle(px + (Math.random() - 0.5) * 4, 2.5 + Math.random() * 3, pz + (Math.random() - 0.5) * 4,
          Math.cos(a) * spd, 6 + Math.random() * 14, Math.sin(a) * spd,
          k >= 28 ? 3.2 : 1.3, k >= 28 ? 7.5 : 0.3, 0.9 + Math.random() * 0.7, k >= 28 ? -0.6 : 16, c);
      }
    },
    onEnkazSu: (ex, ez) => {
      fx.suHalkasi(ex, ez, 1.1, 3.8, 0.72, 0.76, 0xdff8ff, false, 0.34);
    }
  });

  // Oyuncu plakası (hız azaltma efekti kaldırıldı; yalnız 0:25.40 DROP sonrası kilit ikonu · Safari 0-reflow translate3d!)
  if (haritaModu && !bossKartAcik && oyuncuKok.visible) {
    _proj.set(oy.x, oyuncuKok.position.y + 15.5, oy.z).project(C);
    const opx = (_proj.x * 0.5 + 0.5) * window.innerWidth;
    const opy = (-_proj.y * 0.5 + 0.5) * window.innerHeight;
    oyuncuPlaka.style.transform = `translate3d(${opx.toFixed(1)}px,${opy.toFixed(1)}px,0) translate(-50%,-100%)`;
    oyuncuPlaka.style.opacity = '0.95';
    if (T >= T_KILIT && T < T_DALIS + 1.5) {
      if (!zincirDurumEl.classList.contains('kilitli')) {
        zincirDurumEl.style.display = 'inline-flex';
        zincirDurumEl.className = 'zincir-durum kilitli';
        zincirDurumEl.innerHTML = '<svg class="kilit-svg" viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="7" rx="1.6" stroke="currentColor" stroke-width="1.6" fill="rgba(20,240,255,0.22)"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="10.5" r="1.15" fill="currentColor"/></svg>PRANGA KİLİTLENDİ';
      }
    } else if (zincirDurumEl.style.display !== 'none') {
      zincirDurumEl.style.display = 'none';
      zincirDurumEl.className = 'zincir-durum';
    }
  } else {
    oyuncuPlaka.style.opacity = '0';
  }

  // 10) AAA Lanetli Gülleler (Doğal Avcı Salvosu + Gerçek 3B Çarpma Patlaması + Recoil + "DAN!" Vinyet)
  if (anlik) gullePatlama.sifirla();
  for (let i = 0; i < ATIS_TAKVIM.length; i++) {
    const a = ATIS_TAKVIM[i];
    const u = (T - a.tBas) / a.sure;
    if (u >= 0 && u <= 1.0) {
      const gemi = filo[a.gemiIdx];
      if (!anlik && !a.atesledi) {
        a.atesledi = true;
        bordaNamluAtesle(gemi, oy);
      }
      const basFp = filoPozBul(gemi, a.tBas);
      const hedOy = oyuncuDurumBul(a.tBas + a.sure);
      const gPos = gulleVfx.guncelleSlot(i, true, basFp.x, basFp.z, hedOy.x, hedOy.z, u, tGercek, 13.0);
      if (!anlik && gPos && Math.random() < 0.85) {
        parEkle(gPos.x, gPos.y, gPos.z, (Math.random() - 0.5) * 2.2, 0.8 + Math.random() * 1.5, (Math.random() - 0.5) * 2.2,
          Math.random() < 0.4 ? 1.5 : 0.75, Math.random() < 0.4 ? 3.4 : 0.18, 0.52, 1.2,
          Math.random() < 0.45 ? 0x06141e : ton.ruhColor);
      }
      if (anlik && u > 0.82) durum.darbeVinyet = Math.max(durum.darbeVinyet, 0.85);
    } else {
      gulleVfx.guncelleSlot(i, false, 0, 0, 0, 0, 0, tGercek);
      if (!anlik && u > 1.0 && u < 1.30 && !a.vurdu) {
        a.vurdu = true;
        durum.darbeVinyet = 1.0;
        const atici = filo[a.gemiIdx];
        if (atici) {
          _proj.copy(atici.g.kok.position).project(C);
          durum.darbeAci = Math.atan2(_proj.y, _proj.x);
        }
        durum.sarsinti = Math.max(durum.sarsinti, 1.05);
        // Gerçek hidrostatik recoil + 310m'de net görünen 3B patlama + oyun ateş/kıymık patlaması + şok halkaları!
        oyState.recoilRollV += (a.gemiIdx % 2 ? 1 : -1) * 1.32;
        oyState.recoilPitchV += (Math.random() - 0.5) * 0.40;
        fx.patlama({ x: oy.x, z: oy.z }, tGercek, 2.35, oy.vx, oy.vz);
        fx.kritik({ x: oy.x, z: oy.z }, tGercek, oyuncuKok, { parlaRenk: ton.ruhColor, parlaGuc: 1.0 });
        fx.parla(oyuncuKok, 0.22, ton.ruhColor, 1.0);
        abisSok.patlat(oy.x, oy.z, 3.8, 22.0, 0.90, ton.ruhColor, 1.25);
        abisSok.patlat(oy.x, oy.z, 2.4, 14.5, 0.62, 0xd4fcff, 0.92);
        gulleVurusPatlamasi(oy.x, oy.z, a.gemiIdx === 0);
        if (sesAcik) oyunSes.isabet(1.0, true); // barutlu, ahşap kıymıklı ve cızırtılı gerçek vuruş sesi
        darbeSesiCal();
      }
      if (anlik && u > 1.0 && u < 1.55) {
        durum.darbeVinyet = Math.max(durum.darbeVinyet, 0.88);
        gullePatlama.patlat(oy.x, oy.z, 3.3, a.gemiIdx === 0 ? 1.25 : 1.02);
        const atici = filo[a.gemiIdx];
        if (atici) {
          _proj.copy(atici.g.kok.position).project(C);
          durum.darbeAci = Math.atan2(_proj.y, _proj.x);
        }
      }
    }
  }

  // 11) 3B Gülle Patlamaları + İz Ruh Silüetleri + Sprite Parçacık Fiziği (fx havuzunu ev sahibi günceller)
  gullePatlama.guncelle(anlik ? 0.16 : dt);
  izRuhlar.guncelle((anlik || !durum.oynuyor) ? 0.0 : dt, tGercek);
  abisSok.guncelle((anlik || !durum.oynuyor) ? 0.0 : dt);

  const bossPos = filo[0].g.kok.position;
  const kasaHedefX = bossPos.x - Math.cos(filo[0].s.h) * (8.15 * filo[0].olcek);
  const kasaHedefZ = bossPos.z + Math.sin(filo[0].s.h) * (8.15 * filo[0].olcek);
  parMat.uniforms.uOlcek.value = (window.innerHeight / Math.max(14, C.top - C.bottom)) * Math.min(window.devicePixelRatio || 1, 2) * 1.48;
  let canliPar = 0;
  for (let i = 0; i < PAR_MAX; i++) {
    const p = parHavuz[i];
    if (!p.aktif) continue;
    p.t += dt;
    if (p.t >= p.omur) { p.aktif = false; continue; }
    const u = p.t / p.omur;
    if (p.hedefKasa) {
      p.x = lerp(p.x, kasaHedefX, dt * 2.8);
      p.z = lerp(p.z, kasaHedefZ, dt * 2.8);
      p.y = lerp(p.y, 9.2, dt * 2.4) + Math.sin(u * Math.PI) * 0.16;
    } else {
      p.vy -= p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < 0.15) { p.y = 0.15; p.vy *= -0.15; p.vx *= 0.8; p.vz *= 0.8; }
    }
    const sc = lerp(p.s0, p.s1, u);
    const alfa = Math.sin(Math.min(1, u * 4.0) * Math.PI * 0.5) * (1.0 - u) * 0.72;
    parPosArr[canliPar * 3] = p.x; parPosArr[canliPar * 3 + 1] = p.y; parPosArr[canliPar * 3 + 2] = p.z;
    _col.setHex(p.hex);
    parColArr[canliPar * 3] = _col.r; parColArr[canliPar * 3 + 1] = _col.g; parColArr[canliPar * 3 + 2] = _col.b;
    parBoyArr[canliPar] = Math.max(0.9, sc * 2.3);
    parAlfArr[canliPar] = alfa;
    canliPar++;
  }
  parGeo.setDrawRange(0, canliPar);
  parGeo.attributes.position.needsUpdate = true;
  parGeo.attributes.aRenk.needsUpdate = true;
  parGeo.attributes.aBoy.needsUpdate = true;
  parGeo.attributes.aAlfa.needsUpdate = true;

  return { kararma, daralma, faz: _sonFazMetin };
}

function sifirla() {
  fizikSifirla(); sesSifirla();
}

function fizikSifirla() {
  oyState.recoilRoll = oyState.recoilRollV = oyState.recoilPitch = oyState.recoilPitchV = 0;
  izRuhlar.sifirla();
  abisSok.sifirla();
  for (const f of filo) {
    f.s.suY = f.s.pitch = f.s.roll = undefined;
    f.s.recoilRoll = f.s.recoilRollV = f.s.recoilPitch = f.s.recoilPitchV = 0;
    fx.kurdeleGizle(f.s);
  }
}

const _kilitTusDinle = e => {
  if (!durum.oynuyor || durum.zaman < T_KILIT || durum.zaman >= T_DALIS) return;
  if (/^(KeyW|KeyA|KeyS|KeyD|ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(e.code)) kilitCikSesiCal();
};
window.addEventListener('keydown', _kilitTusDinle);

function yokEt() {
  window.removeEventListener('keydown', _kilitTusDinle);
  for (const f of filo) fx.kurdeleGizle(f.s);
  S.removeFromParent();
  S.traverse(o => {
    if (o.geometry && !o.geometry.userData?.paylasimli) o.geometry.dispose?.();
    for (const m of [].concat(o.material || [])) {
      if (m && !m.userData?.paylasimli) m.dispose?.();
    }
  });
  stil.remove(); katman.remove();
  try { yagmurSrc?.stop?.(); } catch {}
  try { yagmurSesGain?.disconnect?.(); } catch {}
  try { abisReverbGain?.disconnect?.(); abisReverb?.disconnect?.(); } catch {}
  try { sertDist?.disconnect?.(); } catch {}
  yagmurSrc = yagmurSesGain = abisReverb = abisReverbGain = sertDist = null;
  if (ozelSesCtx) sesCtx?.close?.();
  sesCtx = null;
}

tonUygula(durum.ton);
return { guncelle: sekansUygula, sifirla, yokEt, tonUygula: id => { durum.ton = id; tonUygula(id); }, filo, filoPozBul, durum, boyutla: () => vinyet.boyutla() };
}
