// Batık İmparatorluk — Santorini & Ege Gündüz ↔ Akşam Gün Batımı & Loş Işıklar (Bağımsız 3D Önizleme)
// · Mevcut çalışan ana oyun ve atölye dosyalarına (main.js / sahne.js / deniz.js / dunyaHaritalarAtolye.js) SIFIR dokunuş!
// · Güneş haritanın SAĞ tarafında (+X / ekran-sağ ufkunda) sabit konumda alçalır ve yükselir.
// · 10 dakikalık (600 sn) tam döngü: 4 dk 30 sn Gündüz → 30 sn Gün Batımı → 4 dk 30 sn Akşam & Loş Işıklar → 30 sn Güneş Açması.
// · Deniz, kıyı sığlığı, köpükler, martılar, gemi gölgesi ve beyaz evlerin pencereleri/terasları senkron dönüşür.

import './render/renkYonetimi.js';
import * as THREE from 'three';
import { sahneKur, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI, SIS, ESKI_ISIK } from './render/sahne.js';
import { grafikAyarAl, grafikProfilAl, grafikProfilDinle, gurultuDokusuAl } from './render/grafikProfil.js';
import { gemiYap, gemiPoz, yelkenFloatUygula, yelkenGuncelle, yelkenGorselleriHazir, govdeBoyaUygula } from './render/gemi.js';
import { santoriniAtmosferKur } from './santoriniAtmosfer.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';

const HARITA_YARICAP = 600;
const MPAY = 0.60;
const BLUR_PX = 6;
const ADA_SAYISI = 12;
const GPU_ADA = 6;

// --- 4 Santorini Gün Batımı & Akşam Denizi Seçeneği ---
const GUNBATIMI_STILLERI = [
  {
    id: 'oia_altin',
    no: '1',
    ad: 'Oia Altın Kaldera (Önerilen)',
    aciklama: 'Sağdan vuran sıcak şeftali-altın güneş, derin Ege safiri akşam denizi, bakır yakamoz yolu ve bal rengi loş ev ışıkları.',
    renkler: ['#0b2646', '#16436b', '#ff9d52', '#ffd27d'],
    palet: {
      arkaPlan: 0x0b1f3a,
      denizDerin: 0x081e38,
      denizAcik: 0x13385c,
      denizSig: 0x184b68,
      kopukRenk: 0xd9c3b0,
      gunesYansima: 0xff9a4d,
      kiyiFenerSu: 0xffad54,
      adaSagVurgu: 0xff9e5e,
      adaGolge: 0x20355c,
      pencereCekirdek: 0xffe4a0,
      duvarLosHale: 0xff943d,
      gunesIsik: 0xff9b54,
      gunesSiddet: 0.72,
      hemiUst: 0x4b5d8c,
      hemiAlt: 0x162238,
      hemiSiddet: 0.56,
      sisRenk: 0x26385c,
      sisVurgu: 0xff9852
    }
  },
  {
    id: 'erguvan_ege',
    no: '2',
    ad: 'Erguvan & Gül Kurusu Ege',
    aciklama: 'Beyaz duvarlarda romantik gül-mercan akşamüstü kızıllığı, mavi kubbelerle uyumlu mor-çivit kadife deniz ve sıcak mum ışıkları.',
    renkler: ['#141e42', '#263463', '#ff7b6b', '#ffd58a'],
    palet: {
      arkaPlan: 0x151d3c,
      denizDerin: 0x0e1938,
      denizAcik: 0x1f2f59,
      denizSig: 0x243e66,
      kopukRenk: 0xe0bfd0,
      gunesYansima: 0xff7e6b,
      kiyiFenerSu: 0xffb366,
      adaSagVurgu: 0xff8575,
      adaGolge: 0x282b59,
      pencereCekirdek: 0xffe8ad,
      duvarLosHale: 0xff9948,
      gunesIsik: 0xff8368,
      gunesSiddet: 0.68,
      hemiUst: 0x614f85,
      hemiAlt: 0x1a1936,
      hemiSiddet: 0.54,
      sisRenk: 0x312c57,
      sisVurgu: 0xff7d6e
    }
  },
  {
    id: 'mavi_saat',
    no: '3',
    ad: 'Derin Mavi Saat & Fenerli Liman',
    aciklama: 'Güneş sağ ufka iyice inmiş; sakin gece-mavisi Ege sularında evlerin, terasların ve deniz fenerinin loş ışıkları en belirgin parlar.',
    renkler: ['#06152b', '#0d294a', '#e8833a', '#ffcf70'],
    palet: {
      arkaPlan: 0x061428,
      denizDerin: 0x051326,
      denizAcik: 0x0c2747,
      denizSig: 0x103554,
      kopukRenk: 0x9ab4cc,
      gunesYansima: 0xe67e38,
      kiyiFenerSu: 0xffa844,
      adaSagVurgu: 0xd97d48,
      adaGolge: 0x152647,
      pencereCekirdek: 0xffe7a8,
      duvarLosHale: 0xff8f33,
      gunesIsik: 0xe07e42,
      gunesSiddet: 0.46,
      hemiUst: 0x304875,
      hemiAlt: 0x0c172b,
      hemiSiddet: 0.46,
      sisRenk: 0x16294a,
      sisVurgu: 0xe37c3b
    }
  },
  {
    id: 'bakir_kehribar',
    no: '4',
    ad: 'Bakır Güneş & Zümrüt-Safir Kıyı',
    aciklama: 'Ege turkuazının derin zümrüt-safir tonunu koruyan daha aydınlık altın saat; sağdan güçlü bakır güneş ve tatlı erken akşam ışıkları.',
    renkler: ['#0a3147', '#15546e', '#ffae42', '#ffe299'],
    palet: {
      arkaPlan: 0x0d3048,
      denizDerin: 0x092c42,
      denizAcik: 0x144e68,
      denizSig: 0x1c6678,
      kopukRenk: 0xede0cf,
      gunesYansima: 0xffb24a,
      kiyiFenerSu: 0xffbe5e,
      adaSagVurgu: 0xffb566,
      adaGolge: 0x224663,
      pencereCekirdek: 0xffebb5,
      duvarLosHale: 0xffa044,
      gunesIsik: 0xffb357,
      gunesSiddet: 0.88,
      hemiUst: 0x627ba3,
      hemiAlt: 0x193347,
      hemiSiddet: 0.64,
      sisRenk: 0x2c4e6b,
      sisVurgu: 0xffb24f
    }
  }
];

// --- Santorini 6 Özgün 4K/6K Katalog & Onaylı 10 Ada Yerleşimi ---
const SANTORINI_KATALOG = {
  santorini_01_ana_liman: {
    id: 'santorini_01_ana_liman', liman: true,
    ad: 'Santorini Hilal Kaldera & Ana Liman',
    dosya: '/atolye_haritalar/map3/santorini_01_ana_liman.webp?v=55ortho_v3',
    en: 5783, boy: 2542
  },
  santorini_02_mavi_bogaz: {
    id: 'santorini_02_mavi_bogaz', kopru: true,
    ad: 'Mavi Kubbeli Falez Manastırı & Beyaz Kemer Boğazı',
    dosya: '/atolye_haritalar/map3/santorini_02_mavi_bogaz.webp?v=55ortho',
    ustKatman: '/atolye_haritalar/map3/santorini_02_mavi_bogaz_kopru_ust.webp?v=55ortho',
    gecitler: [[0.39, 0.25, 0.61, 0.52]],
    en: 5925, boy: 2330
  },
  santorini_03_zeytin_koyu: {
    id: 'santorini_03_zeytin_koyu', fenerUv: { u: 0.873, v: 0.785 },
    ad: 'Zeytin & Çam Ormanlı Santorini Köyü ve Beyaz Fener',
    dosya: '/atolye_haritalar/map3/santorini_03_zeytin_koyu.webp?v=55ortho',
    en: 5915, boy: 2400
  },
  santorini_04_dev_degirmen: {
    id: 'santorini_04_dev_degirmen',
    ad: 'Dev Yel Değirmeni Kayalığı & Beyaz Evler',
    dosya: '/atolye_haritalar/map3/santorini_04_dev_degirmen.webp?v=55ortho',
    en: 4372, boy: 2476
  },
  santorini_05_sapel_degirmen: {
    id: 'santorini_05_sapel_degirmen',
    ad: 'Değirmenli Küçük Santorini Şapel Koyu',
    dosya: '/atolye_haritalar/map3/santorini_05_sapel_degirmen.webp?v=55ortho',
    en: 4235, boy: 2387
  },
  santorini_06_ikiz_degirmen: {
    id: 'santorini_06_ikiz_degirmen',
    ad: 'İkiz Dev Yel Değirmeni Adacığı',
    dosya: '/atolye_haritalar/map3/santorini_06_ikiz_degirmen.webp?v=55ortho',
    en: 4308, boy: 2514
  }
};

const SANTORINI_YERLESIM = [
  { yuva: 0, rol: 'ana_liman',        gorselId: 'santorini_01_ana_liman',      genislik: 395, x: -140, z: -315, ayna: true },
  { yuva: 1, rol: 'kucuk_degirmen_1', gorselId: 'santorini_06_ikiz_degirmen',  genislik: 165, x:  215, z: -380, ayna: true },
  { yuva: 2, rol: 'orman_kuzeydogu',  gorselId: 'santorini_03_zeytin_koyu',    genislik: 310, x:  282, z: -200, ayna: true },
  { yuva: 3, rol: 'kucuk_degirmen_2', gorselId: 'santorini_04_dev_degirmen',   genislik: 165, x: -395, z: -138, ayna: true },
  { yuva: 4, rol: 'bogaz_dogu',       gorselId: 'santorini_02_mavi_bogaz',     genislik: 330, x:  209, z:   41, ayna: true },
  { yuva: 5, rol: 'orman_bati',       gorselId: 'santorini_03_zeytin_koyu',    genislik: 325, x: -249, z:   -9, ayna: true },
  { yuva: 6, rol: 'kucuk_degirmen_3', gorselId: 'santorini_05_sapel_degirmen', genislik: 160, x:  -50, z:  211, ayna: true },
  { yuva: 7, rol: 'bogaz_guneydogu',  gorselId: 'santorini_02_mavi_bogaz',     genislik: 325, x:  267, z:  301, ayna: true },
  { yuva: 8, rol: 'orman_guneybati',  gorselId: 'santorini_03_zeytin_koyu',    genislik: 320, x: -321, z:  346, ayna: true },
  { yuva: 9, rol: 'kucuk_degirmen_4', gorselId: 'santorini_04_dev_degirmen',   genislik: 165, x:   28, z:  392, ayna: true }
];

// --- 3D Sahne Kurulumu ---
const wrap = document.getElementById('wrap');
const sagHaleEl = document.getElementById('sag-gunes-hale');
const { R, S, C: K, kameraTakip, ciz } = sahneKur(wrap, {
  genislik: () => wrap.clientWidth || window.innerWidth,
  yukseklik: () => wrap.clientHeight || window.innerHeight,
  pikselOrani: Math.min(window.devicePixelRatio || 1, 2),
  golgeBoyu: 1024
});

// Sahnedeki ana ışıkları yakala (sahne.js'ye dokunmadan sağdaki sabit güneşe yönlendirmek için)
let hemiLight = null;
let gunesLight = null;
S.traverse((o) => {
  if (o.isHemisphereLight) hemiLight = o;
  if (o.isDirectionalLight) gunesLight = o;
});

// Haritanın SAĞ tarafında sabit güneş yönü (+KAMERA_SAG ufkunda, gün batımında alçalır)
const SAG_UFUK_YON = new THREE.Vector3()
  .addScaledVector(KAMERA_SAG, 0.94)
  .addScaledVector(KAMERA_YUKARI, 0.14)
  .setY(0)
  .normalize();
const dinamikGunes = new THREE.Vector3();
function gunesYonuGuncelle(aksamK) {
  // Gündüz yüksek sağ-önde (y=0.78), akşam aynı sağ ufuk hizasında sabit alçalır (y=0.17)
  const yukseklik = 0.78 - 0.61 * aksamK;
  const onPay = 0.30 * (1 - aksamK * 0.65);
  dinamikGunes.set(
    SAG_UFUK_YON.x * 0.88 + 0.08,
    yukseklik,
    SAG_UFUK_YON.z * 0.88 + onPay
  ).normalize();
}
gunesYonuGuncelle(0);

// --- Santorini Gündüz ↔ Gün Batımı Uyumlu Deniz Motoru (deniz.js tabanlı, sıfır dikiş!) ---
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1);
bosDoku.needsUpdate = true;

function santoriniDenizKur(sahne) {
  const gurultuDoku = gurultuDokusuAl();
  const OG = new THREE.PlaneGeometry(920, 920, 88, 88);
  OG.rotateX(-Math.PI / 2);

  const dalgaGLSL = `float h(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}`;

  const U = {
    t: { value: 0 },
    cam: { value: new THREE.Vector3() },
    sun: { value: dinamikGunes },
    kSag: { value: KAMERA_SAG },
    kYuk: { value: KAMERA_YUKARI },
    uOyuncu: { value: new THREE.Vector2(0, 0) },
    uSisBas: { value: 230 },
    uSisBit: { value: 360 },
    uSisRenk: { value: SIS.clone().lerp(new THREE.Color(0x9ce8ec), 0.36) },
    uNoise: { value: gurultuDoku },
    uV3: { value: grafikProfilAl() === 'v3' ? 1.0 : 0.0 },
    uDoku: { value: grafikAyarAl().denizNoiseDoku ? 1.0 : 0.0 },
    uAksam: { value: 0.0 },
    uLosGuc: { value: 1.0 },
    uDerinAksam: { value: new THREE.Color(0x081e38) },
    uAcikAksam: { value: new THREE.Color(0x13385c) },
    uSigAksam: { value: new THREE.Color(0x184b68) },
    uKopukAksam: { value: new THREE.Color(0xd9c3b0) },
    uGunesYansima: { value: new THREE.Color(0xff9a4d) },
    uKiyiFenerSu: { value: new THREE.Color(0xffad54) },
    ac: { value: Array.from({ length: GPU_ADA }, () => new THREE.Vector2(9e4, 9e4)) },
    ab: { value: Array.from({ length: GPU_ADA }, () => new THREE.Vector3(1, 1, 0)) }
  };
  for (let i = 0; i < GPU_ADA; i++) U['mk' + i] = { value: bosDoku };

  const adaKayit = Array.from({ length: ADA_SAYISI }, () => ({
    kiyi: bosDoku, x: 9e4, z: 9e4, en: 1, boy: 1, ayna: 0, aktif: false
  }));
  const _secIdx = new Int8Array(GPU_ADA);
  const _secDist = new Float32Array(GPU_ADA);
  let _sonSecX = 1e9, _sonSecZ = 1e9, _maskeKirli = true;

  function _enYakinAdalariBagla(px, pz) {
    for (let k = 0; k < GPU_ADA; k++) { _secIdx[k] = -1; _secDist[k] = 1e18; }
    for (let i = 0; i < ADA_SAYISI; i++) {
      const a = adaKayit[i];
      if (!a.aktif) continue;
      const dx = a.x - px, dz = a.z - pz;
      const d2 = dx * dx + dz * dz;
      let maxSlot = 0, maxD = _secDist[0];
      for (let k = 1; k < GPU_ADA; k++) {
        if (_secDist[k] > maxD) { maxD = _secDist[k]; maxSlot = k; }
      }
      if (d2 < maxD) { _secDist[maxSlot] = d2; _secIdx[maxSlot] = i; }
    }
    for (let k = 0; k < GPU_ADA; k++) {
      const idx = _secIdx[k];
      if (idx >= 0) {
        const a = adaKayit[idx];
        U['mk' + k].value = a.kiyi;
        U.ac.value[k].set(a.x, a.z);
        U.ab.value[k].set(a.en, a.boy, a.ayna);
      } else {
        U['mk' + k].value = bosDoku;
        U.ac.value[k].set(9e4, 9e4);
        U.ab.value[k].set(1, 1, 0);
      }
    }
    _sonSecX = px; _sonSecZ = pz; _maskeKirli = false;
  }

  const OM = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `uniform float t;uniform float uV3;uniform float uDoku;varying vec3 vW;varying vec3 vN;varying float vB;${dalgaGLSL}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  vB=(uDoku>.5&&uV3<.5)?fbm(w.xz*.009+vec2(t*.006,0.)):0.;
  w.y=h(w.xz);float e=.6;
  vN=normalize(vec3(h(w.xz-vec2(e,0.))-h(w.xz+vec2(e,0.)),2.*e,h(w.xz-vec2(0.,e))-h(w.xz+vec2(0.,e))));
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`,
    fragmentShader: `uniform float t;uniform vec3 cam;uniform vec3 sun;uniform vec3 kSag;uniform vec3 kYuk;
uniform vec2 uOyuncu;uniform float uSisBas;uniform float uSisBit;uniform vec3 uSisRenk;
uniform sampler2D uNoise;uniform float uV3;uniform float uDoku;
uniform float uAksam;uniform float uLosGuc;
uniform vec3 uDerinAksam;uniform vec3 uAcikAksam;uniform vec3 uSigAksam;
uniform vec3 uKopukAksam;uniform vec3 uGunesYansima;uniform vec3 uKiyiFenerSu;
uniform vec2 ac[${GPU_ADA}];uniform vec3 ab[${GPU_ADA}];
${Array.from({ length: GPU_ADA }, (_, i) => `uniform sampler2D mk${i};`).join('')}
varying vec3 vW;varying vec3 vN;varying float vB;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float vnT(vec2 p){return texture2D(uNoise,p*.0625).r;}
float fbmT(vec2 p){return texture2D(uNoise,p*.0625).g;}
vec2 adaUV(vec2 p,vec2 c,vec3 b){vec3 d=vec3(p.x-c.x,0.,p.y-c.y);vec2 uv=vec2(dot(d,kSag)/b.x+.5,dot(d,kYuk)/b.y+.5);if(b.z>.5)uv.x=1.-uv.x;return uv;}
vec4 adaOrnekCift(sampler2D tx,vec2 p,vec2 pg,vec2 c,vec3 b){
  vec2 d=abs(p-c);
  float r=max(b.x,b.y)*.72+12.;
  if(d.x>r||d.y>r)return vec4(0.);
  vec2 uv=adaUV(p,c,b);
  vec3 m=(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)?vec3(0.):texture2D(tx,uv).rgb;
  vec2 uvg=adaUV(pg,c,b);
  float g=(uvg.x<0.||uvg.x>1.||uvg.y<0.||uvg.y>1.)?0.:texture2D(tx,uvg).g;
  return vec4(m,g);
}
void main(){
  vec2 p=vW.xz;
  // Gölge kayması akşam güneş sağda alçaldıkça hafifçe sola doğru uzar
  vec2 gKay=-normalize(sun.xz)*mix(9.5, 16.5, uAksam);
  vec2 pg=p-gKay;
  vec4 mg=vec4(0.);
  ${Array.from({ length: GPU_ADA }, (_, i) => `mg=max(mg,adaOrnekCift(mk${i},p,pg,ac[${i}],ab[${i}]));`).join('')}
  vec3 m=mg.rgb;
  float adaGolge=mg.a;
  float raf=m.r, kum=m.g, kiyi=m.b;

  bool v3=uV3>.5;
  bool tx=v3||uDoku>.5;
  float b=v3?fbmT(p*.009+vec2(t*.006,0.)):(tx?vB:fbm(p*.009+vec2(t*.006,0.)));
  float b2=tx?vnT(p*.03-vec2(0.,t*.01)):vn(p*.03-vec2(0.,t*.01));
  float n3=tx?vnT(p*1.4-vec2(t*.18,t*.05)):vn(p*1.4-vec2(t*.18,t*.05));

  // Gündüz Ege turkuazı ↔ Akşam Gün Batımı derin Ege safiri
  vec3 gunduzDerin = vec3(.06,.46,.54);
  vec3 gunduzAcik  = vec3(.13,.57,.62);
  vec3 derinSu = mix(gunduzDerin, uDerinAksam, uAksam);
  vec3 acikSu  = mix(gunduzAcik,  uAcikAksam,  uAksam);
  vec3 col = mix(derinSu, acikSu, smoothstep(.28,.72,b));

  // Haritanın sağ tarafına (+kSag) doğru suya düşen doğal sıcak gün batımı ufuk gradyanı
  float sagUfukPay = smoothstep(-380.0, 580.0, dot(p, normalize(kSag.xz)));
  col = mix(col, col + uGunesYansima * 0.14, uAksam * sagUfukPay * (1.0 - raf * 0.55));

  // Öğle kaustikleri akşam güneş alçaldıkça sakinleşir
  float ca;
  if(v3){
    vec2 c1=p*.16+vec2(t*.26,t*.18);
    vec2 c2=vec2(p.x*.11-p.y*.13,p.x*.13+p.y*.11)+vec2(-t*.21,t*.15);
    float w1=sin(c1.x+sin(c1.y*1.25+t*.55)*.95)*sin(c1.y+cos(c1.x*.9-t*.45)*.95);
    float w2=sin(c2.x+cos(c2.y*1.15-t*.48)*.90)*sin(c2.y+sin(c2.x*1.05+t*.40)*.90);
    ca=pow(max(0.,1.-abs(w1*1.45)),6.)*.55+pow(max(0.,1.-abs(w2*1.45)),6.)*.45;
  }else{
    vec2 cq=p*.13+vec2(t*.11,t*.07);
    float fc1=tx?fbmT(cq):fbm(cq),fc2=tx?vnT(cq*1.3+5.):vn(cq*1.3+5.);
    float ca1=max(1e-4,1.-abs(sin(fc1*7.+t*.4))), ca2=max(1e-4,1.-abs(sin(fc2*7.-t*.3)));
    ca=pow(ca1,8.)+pow(ca2,8.);
  }
  vec3 kaustikRenk = mix(vec3(.10,.18,.17), uGunesYansima * 0.22, uAksam);
  col += kaustikRenk * ca * mix(0.34, 0.09, uAksam);
  col *= .97 + .05 * n3;

  // 1) Kıyı sığlığı geçişi (Gündüz turkuaz ↔ Akşam koyu safir + loş kasaba ışığı su yansıması)
  vec3 kumRenk = mix(vec3(.90,.85,.66), vec3(.34,.33,.42), uAksam * 0.82);
  if(raf>.006){
    vec3 sigRenk = mix(vec3(.19,.66,.65), uSigAksam, uAksam);
    float r1=pow(max(1e-4,smoothstep(0.,.60,raf)),1.15), r2=smoothstep(.05,.62,kum);
    float dipN=tx?vnT(p*.22):vn(p*.22);
    vec3 dipKum=kumRenk*(.88+.24*dipN)*(.95+.05*sin(dot(p,vec2(.33,.21))+b*5.));
    vec3 dipTint = mix(vec3(.74,1.,.94), vec3(.72,.78,.95), uAksam);
    vec3 sigSu=mix(sigRenk, dipKum * dipTint, pow(max(1e-4,r2),1.25) * mix(.78, .48, uAksam));
    col=mix(col, sigSu, r1*.90);
    col+=kaustikRenk * ca * r1 * mix(.34, .08, uAksam);

    // Kıyıdaki Santorini evlerinden ve iskele fenerlerinden suya düşen dalgalı sıcak loş yansıma!
    if(uAksam > 0.08){
      float losYansimaBant = smoothstep(0.05, 0.48, raf) * (1.0 - smoothstep(0.56, 0.82, kiyi));
      float dalgaTitreme = 0.62 + 0.38 * sin(p.x * 0.65 + p.y * 0.52 + t * 2.7 + n3 * 4.2);
      float fenerKume = smoothstep(0.36, 0.74, tx ? vnT(p * 0.075) : vn(p * 0.075));
      float losPay = smoothstep(0.12, 0.92, uAksam) * losYansimaBant * dalgaTitreme * (0.38 + 0.62 * fenerKume);
      col += uKiyiFenerSu * losPay * 0.30 * uLosGuc;
    }
  }

  // 2) Ada kıyı derinlik gölgesi (Güneş sağdan vurduğu için adanın sol kıyısında doğal akşam gölgesi)
  float disGolge=smoothstep(.16,.72,adaGolge)*(1.-smoothstep(.40,.74,kiyi));
  if(disGolge>.005){
    vec3 golgeSu = mix(vec3(.04,.28,.35), uDerinAksam * 0.55, uAksam);
    col=mix(col, golgeSu, disGolge * mix(.16, .34, uAksam));
  }

  // 3) Kıyı köpükleri (Akşam neon beyaz kalmaz, sıcak krem-alacakaranlık tonuna yumuşar)
  if(kiyi>.015){
    float nKiyi1=tx?vnT(p*.12):vn(p*.12);
    float nKiyi2=tx?vnT(p*.42+vec2(t*.09,-t*.04)):vn(p*.42+vec2(t*.09,-t*.04));
    float nKiyi3=tx?vnT(p*.32):vn(p*.32);
    float nKiyi4=tx?vnT(p*.28):vn(p*.28);
    float nefes=sin(t*1.45+nKiyi1*4.5)*.045;
    float kDalga=kiyi+nefes;
    float disBant=smoothstep(.04,.18,kDalga)*(1.-smoothstep(.28,.46,kDalga));
    float icBant=smoothstep(.26,.40,kDalga)*(1.-smoothstep(.54,.70,kDalga));
    float kopukDesen=smoothstep(.26,.66,nKiyi2);
    float kopuk1=disBant*(.55+.45*sin(t*1.8-kDalga*22.+nKiyi3*5.))*kopukDesen;
    float kopuk2=icBant*(.65+.35*cos(t*1.5-kDalga*16.+nKiyi4*4.))*(.55+.45*kopukDesen);
    vec3 kopukRenk = mix(vec3(.94,.99,1.), uKopukAksam * 0.78, uAksam);
    float kopukGuc = clamp(kopuk1*.44+kopuk2*.38, 0., .68) * mix(1.0, 0.58, uAksam);
    col=mix(col, kopukRenk, kopukGuc);
    col=mix(col, kumRenk*.88, smoothstep(.46,.70,kiyi) * mix(.55, .36, uAksam));
  }

  col += mix(vec3(.04), uGunesYansima * 0.035, uAksam) * clamp(vW.y*2.,-1.,1.);

  // 4) Sağdaki sabit güneşten suya düşen kristal parıltı & akşam gün batımı altın-bakır yakamoz yolu!
  vec3 v=normalize(cam-vW);
  vec2 w1=texture2D(uNoise,p*.016+vec2(t*.015,-t*.010)).ba*2.-1.;
  vec2 w2=texture2D(uNoise,p*.029+vec2(-t*.012,t*.014)).ba*2.-1.;
  vec2 mikro=(w1*.58+w2*.42);
  vec3 nn=normalize(vN+vec3(mikro.x,0.,mikro.y)*mix(.26,.34,uAksam)+vec3(n3-.5,0.,b2-.5)*.14);

  float dalgaIsik=clamp(dot(nn,sun)-dot(vN,sun),-.22,.22);
  vec3 sirtRenk = mix(vec3(.05,.13,.14), uGunesYansima * 0.28, uAksam);
  col += sirtRenk * dalgaIsik * mix(1.35, 1.85, uAksam) * (1.0 - disGolge * 0.65);

  float spD=max(1e-4,dot(reflect(-sun,nn),v));
  float spec=pow(spD, mix(64., 26., uAksam));
  vec3 gn=normalize(vN+vec3(w1.x-w2.y,0.,w1.y+w2.x)*.34);
  float glD=max(1e-4,dot(reflect(-sun,gn),v));
  float glint=pow(glD, mix(140., 85., uAksam));
  vec3 pariltiRenk = mix(vec3(1.,.98,.91), uGunesYansima * 1.18, uAksam);
  // Sağ tarafa yaklaştıkça gün batımı yakamoz yolu güçlenir, ada gölgesinde doğal kesilir
  float yakamozAlan = (1.0 - disGolge * 0.85) * mix(1.0, 0.55 + 0.85 * sagUfukPay, uAksam);
  col += (spec * mix(.11, .24, uAksam) + glint * mix(.26, .34, uAksam)) * pariltiRenk * yakamozAlan;

  // 5) Ufuk sisi
  float uzak=length(p-uOyuncu)+(b-.5)*32.0;
  float sisIc=smoothstep(uSisBas-38.0,uSisBit,uzak);
  float sisK=smoothstep(uSisBas,uSisBit+12.0,uzak);
  if(sisIc>.001){
    float bulutSis=.86+.14*b;
    float sisYum=sisK*sisK*(3.0-2.0*sisK);
    float sisOran=clamp(sisIc*.12+sisYum*.74,0.,.86);
    vec3 ufukSis = mix(uSisRenk, uSisRenk + uGunesYansima * 0.22, uAksam * sagUfukPay);
    col=mix(col, ufukSis * bulutSis, sisOran);
  }
  gl_FragColor=vec4(clamp(col, 0.0, 1.0), 1.);
}`
  });
  OM.depthWrite = false;
  const denizMesh = new THREE.Mesh(OG, OM);
  denizMesh.renderOrder = -2;
  sahne.add(denizMesh);

  // Gemi gölgesini suya düşüren düzlem
  const golgeMat = new THREE.ShadowMaterial({ color: 0x052836, opacity: 0.50, depthWrite: false });
  const golgeMesh = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), golgeMat);
  golgeMesh.rotation.x = -Math.PI / 2;
  golgeMesh.receiveShadow = true;
  golgeMesh.position.y = 0.42;
  sahne.add(golgeMesh);

  grafikProfilDinle((profil, cfg) => {
    U.uV3.value = profil === 'v3' ? 1.0 : 0.0;
    U.uDoku.value = cfg.denizNoiseDoku ? 1.0 : 0.0;
  });

  return {
    uniforms: U,
    golgeMat,
    adaMaskesi(i, kiyi, x, z, en, boy, ayna) {
      if (i < 0 || i >= ADA_SAYISI) return;
      const a = adaKayit[i];
      a.kiyi = kiyi || bosDoku; a.x = x; a.z = z; a.en = en; a.boy = boy; a.ayna = ayna ? 1 : 0;
      a.aktif = !!(kiyi && kiyi !== bosDoku && Math.abs(x) < 5e4 && Math.abs(z) < 5e4);
      _maskeKirli = true;
    },
    guncelle(t, kamera, x, z, sisBas, sisBit) {
      if (_maskeKirli || Math.abs(x - _sonSecX) > 28 || Math.abs(z - _sonSecZ) > 28) {
        _enYakinAdalariBagla(x, z);
      }
      const k = 920 / 88;
      denizMesh.position.set(Math.round(x / k) * k, 0, Math.round(z / k) * k);
      U.t.value = t;
      U.cam.value.copy(kamera.position);
      U.uOyuncu.value.set(x, z);
      U.uSisBas.value = sisBas;
      U.uSisBit.value = sisBit;
      golgeMesh.position.set(x, 0.42, z);
    }
  };
}

const deniz = santoriniDenizKur(S);

// --- Haritanın SAĞ Ufkunda Sabit Batan Güneş & Sıcak Ufuk Kızıllığı ---
const sagUfukGunesMat = new THREE.ShaderMaterial({
  uniforms: {
    uAksam: { value: 0 },
    uRenk: { value: new THREE.Color(0xff9a4d) }
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform float uAksam; uniform vec3 uRenk; varying vec2 vUv;
  void main(){
    if(uAksam < 0.01) discard;
    vec2 d = (vUv - vec2(0.5, 0.42)) * vec2(1.0, 0.62);
    float r = length(d);
    float disk = smoothstep(0.16, 0.04, r);
    float hale1 = exp(-r * 5.2) * 0.72;
    float hale2 = exp(-r * 2.1) * 0.34;
    float altKes = smoothstep(0.06, 0.30, vUv.y);
    float a = clamp((disk * 0.92 + hale1 + hale2) * altKes * smoothstep(0.0, 0.45, uAksam), 0.0, 0.92);
    if(a < 0.004) discard;
    vec3 c = mix(uRenk, vec3(1.0, 0.95, 0.80), clamp(disk + hale1 * 0.45, 0.0, 1.0));
    gl_FragColor = vec4(c, a);
  }`,
  transparent: true,
  depthWrite: false,
  depthTest: false,
  blending: THREE.AdditiveBlending
});
const sagUfukGunesMesh = new THREE.Mesh(new THREE.PlaneGeometry(520, 320), sagUfukGunesMat);
sagUfukGunesMesh.quaternion.copy(KAMERA_DONUS);
// Haritanın sağ kenarının (+600m) hemen dışında sabit ufuk noktası
sagUfukGunesMesh.position.set(665, 22, -140);
sagUfukGunesMesh.renderOrder = 12;
S.add(sagUfukGunesMesh);

// 1200×1200m sınır çizgisi
const sinirPts = [
  new THREE.Vector3(-HARITA_YARICAP, 0.35, -HARITA_YARICAP),
  new THREE.Vector3( HARITA_YARICAP, 0.35, -HARITA_YARICAP),
  new THREE.Vector3( HARITA_YARICAP, 0.35,  HARITA_YARICAP),
  new THREE.Vector3(-HARITA_YARICAP, 0.35,  HARITA_YARICAP),
  new THREE.Vector3(-HARITA_YARICAP, 0.35, -HARITA_YARICAP)
];
const sinirLineMat = new THREE.LineBasicMaterial({ color: 0xffe090, transparent: true, opacity: 0.36 });
S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(sinirPts), sinirLineMat));

// --- Akıllı Santorini Loş Işık (Pencere, Kemer, Avlu Terası & Rıhtım Feneri) Maske Üretici ---
const texLoader = new THREE.TextureLoader();
const maskeCache = new Map();
const isikMaskeCache = new Map();

function hucreHash(ix, iy) {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function santoriniLosIsikMaskesiUret(url, img, fenerUv = null) {
  if (isikMaskeCache.has(url)) return isikMaskeCache.get(url);

  const W = 560;
  const H = Math.max(2, Math.round(W * (img.height / img.width)));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, W, H);
  const src = g.getImageData(0, 0, W, H).data;

  // İntegral tablolar: beyaz kireç duvarlar, mavi kubbeler ve su boşluğu (hızlı O(1) komşuluk analizi)
  const stride = W + 1;
  const satLen = stride * (H + 1);
  const satBeyaz = new Int32Array(satLen);
  const satMavi  = new Int32Array(satLen);
  const satSu    = new Int32Array(satLen);

  for (let y = 0; y < H; y++) {
    let rB = 0, rM = 0, rS = 0;
    for (let x = 0; x < W; x++) {
      const k = (y * W + x) * 4;
      const r = src[k], gr = src[k + 1], b = src[k + 2], a = src[k + 3];
      const luma = 0.299 * r + 0.587 * gr + 0.114 * b;
      const mx = Math.max(r, gr, b), mn = Math.min(r, gr, b);
      const sat = mx > 0 ? (mx - mn) / mx : 0;

      const beyazDuvar = (a > 235 && luma > 168 && sat < 0.20 && b >= r - 20) ? 1 : 0;
      const maviKubbe  = (a > 235 && b > r + 26 && b > gr + 10 && b > 95) ? 1 : 0;
      const suBosluk   = (a < 95) ? 1 : 0;

      rB += beyazDuvar; rM += maviKubbe; rS += suBosluk;
      const idx = (y + 1) * stride + (x + 1);
      satBeyaz[idx] = satBeyaz[y * stride + (x + 1)] + rB;
      satMavi[idx]  = satMavi[y * stride + (x + 1)]  + rM;
      satSu[idx]    = satSu[y * stride + (x + 1)]    + rS;
    }
  }

  const kutuOran = (tablo, x, y, rad) => {
    const x0 = Math.max(0, x - rad), y0 = Math.max(0, y - rad);
    const x1 = Math.min(W, x + rad + 1), y1 = Math.min(H, y + rad + 1);
    const alan = Math.max(1, (x1 - x0) * (y1 - y0));
    const top = tablo[y1 * stride + x1] - tablo[y0 * stride + x1] - tablo[y1 * stride + x0] + tablo[y0 * stride + x0];
    return top / alan;
  };

  // Ham çekirdek (pencere + kapı + avlu aplikleri + rıhtım fenerleri)
  const cekirdekCanvas = document.createElement('canvas');
  cekirdekCanvas.width = W; cekirdekCanvas.height = H;
  const cg = cekirdekCanvas.getContext('2d');
  const hamImg = cg.createImageData(W, H);
  const hd = hamImg.data;
  const fazDizisi = new Uint8Array(W * H);

  for (let y = 2; y < H - 2; y++) {
    for (let x = 2; x < W - 2; x++) {
      const i = y * W + x;
      const k = i * 4;
      const r = src[k], gr = src[k + 1], b = src[k + 2], a = src[k + 3];
      if (a < 228) continue;

      const luma = 0.299 * r + 0.587 * gr + 0.114 * b;
      const mx = Math.max(r, gr, b), mn = Math.min(r, gr, b);
      const sat = mx > 0 ? (mx - mn) / mx : 0;

      // Yeşil ağaç/çalı piksellerinde asla ışık yanmaz
      if (gr > r + 9 && gr > b + 6) continue;

      const beyazYakin = kutuOran(satBeyaz, x, y, 6);
      const beyazGenis = kutuOran(satBeyaz, x, y, 11);
      const maviYakin  = kutuOran(satMavi, x, y, 6);
      const suYakin    = kutuOran(satSu, x, y, 11);

      // Mahalle/ev hücresi bazlı organik yanma eşiği ve çeşitlilik (%30 pencere sönük kalır, hepsi aynı anda yanmaz!)
      const hx = (x / 7) | 0, hy = (y / 7) | 0;
      const h1 = hucreHash(hx, hy);
      const h2 = hucreHash(hx + 37, hy + 91);
      fazDizisi[i] = Math.max(8, Math.min(245, Math.round(h2 * 245)));

      let isikGuc = 0;

      // 1) Beyaz Santorini evlerinin içindeki küçük mavi/koyu pencereler, kapılar ve çan kemerleri
      // (maviYakin < 0.31 filtresi büyük mavi kilise kubbelerini %100 korur, kubbeler boyanmaz!)
      if (beyazYakin > 0.28 && maviYakin < 0.31 && h1 > 0.26) {
        const maviPencere = (b > r + 13 && luma > 26 && luma < 178);
        const koyuKemer   = (luma > 18 && luma < 118 && sat < 0.34 && beyazYakin > 0.38);
        if (maviPencere || koyuKemer) {
          isikGuc = 215 + Math.round(h1 * 40);
        }
      }

      // 2) Teras & merdiven nişlerindeki gizli loş duvar aplikleri (daha yumuşak sıcak avlu yansıması)
      if (isikGuc === 0 && beyazYakin > 0.50 && maviYakin < 0.20 && h1 > 0.58) {
        if (luma >= 118 && luma <= 162 && sat < 0.18) {
          isikGuc = 115;
        }
      }

      // 3) Kıyı rıhtımı ve ahşap iskele üstü seyrek sıcak fener noktaları
      if (isikGuc === 0 && suYakin > 0.14 && suYakin < 0.68 && beyazGenis > 0.08) {
        const rihX = (x / 12) | 0, rihY = (y / 10) | 0;
        const rh = hucreHash(rihX * 3 + 11, rihY * 5 + 7);
        const cx = rihX * 12 + 6, cy = rihY * 10 + 5;
        if (rh > 0.72 && Math.abs(x - cx) <= 1 && Math.abs(y - cy) <= 1 && luma > 55 && luma < 185) {
          isikGuc = 235;
          fazDizisi[i] = Math.round(rh * 120); // İskele fenerleri erken yanar
        }
      }

      if (isikGuc > 0) {
        hd[k] = isikGuc;
        hd[k + 1] = isikGuc;
        hd[k + 2] = isikGuc;
        hd[k + 3] = 255;
      }
    }
  }
  cg.putImageData(hamImg, 0, 0);

  // Deniz feneri adasıysa (santorini_03) fenerin tepe cam odasına güçlü sıcak fener çekirdeği ekle
  if (fenerUv) {
    const fx = fenerUv.u * W;
    const fy = (1 - fenerUv.v) * H;
    const grd = cg.createRadialGradient(fx, fy, 0.5, fx, fy, 9);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.45, 'rgba(255,240,210,0.85)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    cg.fillStyle = grd;
    cg.beginPath();
    cg.arc(fx, fy, 9, 0, Math.PI * 2);
    cg.fill();
  }

  // R = Hafif yumuşatılmış pencere/fener çekirdeği, G = Beyaz duvarları yıkayan geniş loş hale, B = Yanma sırası fazı
  const blurCiz = (px) => {
    const bc = document.createElement('canvas');
    bc.width = W; bc.height = H;
    const bg = bc.getContext('2d');
    bg.filter = `blur(${px}px)`;
    bg.drawImage(cekirdekCanvas, 0, 0);
    bg.filter = 'none';
    return bg.getImageData(0, 0, W, H).data;
  };
  const dCekirdek = blurCiz(0.85);
  const dHale1 = blurCiz(4.2);
  const dHale2 = blurCiz(10.5);

  const birlesik = document.createElement('canvas');
  birlesik.width = W; birlesik.height = H;
  const outCtx = birlesik.getContext('2d');
  const outImg = outCtx.createImageData(W, H);
  const od = outImg.data;

  for (let i = 0; i < W * H; i++) {
    const k = i * 4;
    // Yalnız adanın kara piksellerinde duvar halesi görünür (suya taşmaz)
    const adaAlfa = src[k + 3] / 255;
    const cek = Math.min(255, dCekirdek[k] * 1.35) * adaAlfa;
    const hale = Math.min(255, (dHale1[k] * 1.15 + dHale2[k] * 0.95)) * adaAlfa;
    od[k]     = cek | 0;
    od[k + 1] = hale | 0;
    od[k + 2] = fazDizisi[i] || 128;
    od[k + 3] = 255;
  }
  outCtx.putImageData(outImg, 0, 0);

  const tex = new THREE.CanvasTexture(birlesik);
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  isikMaskeCache.set(url, tex);
  return tex;
}

function maskeAl(url, img, gecitler = null) {
  if (maskeCache.has(url)) return maskeCache.get(url);
  const W = 256;
  const oran = img.height / img.width;
  const iw = W / (1 + 2 * MPAY);
  const ih = iw * oran;
  const p = iw * MPAY;
  const H = Math.max(2, Math.round(ih + 2 * p));

  const bulanikCiz = (px) => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (px > 0) g.filter = `blur(${px}px)`;
    g.drawImage(img, p, p, iw, ih);
    g.filter = 'none';
    return g.getImageData(0, 0, W, H);
  };

  const kat = [bulanikCiz(BLUR_PX), bulanikCiz(Math.max(3, Math.round(BLUR_PX * 0.45))), bulanikCiz(2.5)];
  const birlesik = document.createElement('canvas');
  birlesik.width = W; birlesik.height = H;
  const bg = birlesik.getContext('2d');
  const out = bg.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    out.data[i * 4]     = kat[0].data[i * 4 + 3];
    out.data[i * 4 + 1] = kat[1].data[i * 4 + 3];
    out.data[i * 4 + 2] = kat[2].data[i * 4 + 3];
    out.data[i * 4 + 3] = 255;
  }
  bg.putImageData(out, 0, 0);
  const kiyi = new THREE.CanvasTexture(birlesik);
  kiyi.generateMipmaps = false;
  kiyi.minFilter = kiyi.magFilter = THREE.LinearFilter;
  kiyi.wrapS = kiyi.wrapT = THREE.ClampToEdgeWrapping;

  const kw = 240, kh = Math.max(2, Math.round(kw * oran));
  const kc = document.createElement('canvas');
  kc.width = kw; kc.height = kh;
  const kg = kc.getContext('2d');
  kg.imageSmoothingQuality = 'high';
  kg.drawImage(img, 0, 0, kw, kh);
  const d = kg.getImageData(0, 0, kw, kh).data;
  const kara = new Uint8Array(kw * kh);
  for (let i = 0; i < kara.length; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
    const acikSuMu = (b > r + 10 && g > r + 6 && a < 248);
    kara[i] = (a >= 238 && !acikSuMu) ? 1 : 0;
  }
  if (Array.isArray(gecitler) && gecitler.length) {
    for (const [u0, v0, u1, v1] of gecitler) {
      const ix0 = Math.max(0, Math.floor(u0 * kw)), ix1 = Math.min(kw - 1, Math.ceil(u1 * kw));
      const iy0 = Math.max(0, Math.floor(v0 * kh)), iy1 = Math.min(kh - 1, Math.ceil(v1 * kh));
      for (let iy = iy0; iy <= iy1; iy++) {
        for (let ix = ix0; ix <= ix1; ix++) kara[iy * kw + ix] = 0;
      }
    }
  }
  const sonuc = { kiyi, kara, kw, kh };
  maskeCache.set(url, sonuc);
  return sonuc;
}

// --- Santorini Gündüz ↔ Akşam Gün Batımı & Loş Işık Ada Materyali ---
const adaMateryalleri = [];

function santoriniAdaMatYap(tex, isikMaskeTex, ayna) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uIsikMaske: { value: isikMaskeTex },
      uZaman: { value: 0 },
      uAksam: { value: 0 },
      uLosGuc: { value: 1.0 },
      uAyna: { value: ayna ? 1.0 : 0.0 },
      uDoygun: { value: 1.15 },
      uTexelX: { value: 1 / 2048 },
      uSagVurgu: { value: new THREE.Color(0xff9e5e) },
      uGeceGolge: { value: new THREE.Color(0x20355c) },
      uPencereRenk: { value: new THREE.Color(0xffe4a0) },
      uDuvarHaleRenk: { value: new THREE.Color(0xff943d) },
      uKiyiSuRenk: { value: new THREE.Color(0x1a8799) }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D uTex;
uniform sampler2D uIsikMaske;
uniform float uZaman;
uniform float uAksam;
uniform float uLosGuc;
uniform float uAyna;
uniform float uDoygun;
uniform float uTexelX;
uniform vec3 uSagVurgu;
uniform vec3 uGeceGolge;
uniform vec3 uPencereRenk;
uniform vec3 uDuvarHaleRenk;
uniform vec3 uKiyiSuRenk;
varying vec2 vUv;

void main(){
  vec4 c = texture2D(uTex, vUv);
  if (c.a < 0.02) discard;

  vec3 col = c.rgb;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(luma), col, uDoygun);

  // Gündüz temel Santorini tonlaması (dunyaHaritalarAtolye.js ile birebir aynı!)
  float golgeK = (1.0 - smoothstep(0.16, 0.68, luma)) * 0.11;
  col = mix(col, vec3(0.055, 0.43, 0.52) * (0.62 + luma * 0.55), golgeK);
  float aydinK = smoothstep(0.48, 0.92, luma) * 0.07;
  col = mix(col, col * vec3(1.0, 0.96, 0.89) * 1.02, aydinK);

  // --- GÜNDÜZ → AKŞAM GÜN BATIMI & SAĞDAN SABİT GÜNEŞ DÖNÜŞÜMÜ ---
  if (uAksam > 0.001) {
    // Ekran-sağ yönünde yerel eğim / yüzey bakışı tahmini (mesh ayna ise UV.x ters çevrilmiştir)
    float dx = (uAyna > 0.5) ? -uTexelX * 3.0 : uTexelX * 3.0;
    vec3 cSag = texture2D(uTex, clamp(vUv + vec2(dx, 0.0), 0.0, 1.0)).rgb;
    float lumaSag = dot(cSag, vec3(0.299, 0.587, 0.114));
    // Adanın ekran-sağ yarısı + sağa bakan aydınlık cepheler sabit sağ güneşten doğrudan sıcak ışık alır!
    float ekranSagKonum = (uAyna > 0.5) ? (1.0 - vUv.x) : vUv.x;
    float cepheSag = clamp((luma - lumaSag) * 2.2 + 0.5, 0.0, 1.0);
    float sagIsikAlani = smoothstep(0.22, 0.86, luma) * (0.42 + 0.36 * ekranSagKonum + 0.22 * cepheSag);

    // 1) Akşam alacakaranlık gölge baz rengi (beyaz kireç duvarlar çamurlaşmadan derin Ege mavisine iner)
    vec3 alacakaranlik = col * mix(vec3(1.0), uGeceGolge * 1.55 + vec3(0.10, 0.12, 0.18), 0.82);
    // Gölgeli yamaçları serin gece çivitine çek
    alacakaranlik = mix(alacakaranlik, uGeceGolge * (0.35 + luma * 0.85), 0.42);

    // 2) Sağdaki alçak güneşten beyaz duvarlara ve falez sırtlarına vuran sıcak altın-mercan yansıma
    // Geçişin ortasında (altın saat) en sıcak vurgu, tam akşamda da sağ cephede tatlı kızıllık kalır
    float altinSaatKemer = sin(clamp(uAksam, 0.0, 1.0) * 2.15) * 0.55 + uAksam * 0.58;
    vec3 sicakYuzey = col * uSagVurgu * 1.24;
    vec3 aksamBaz = mix(alacakaranlik, sicakYuzey, clamp(sagIsikAlani * 0.72, 0.0, 0.78));

    col = mix(col, aksamBaz, uAksam);
    // Geçiş ortası sıcak gün batımı parıltısı (15. saniye civarı tüm ada altın-şeftali yıkanır)
    float gecisAltin = sin(uAksam * 3.14159) * 0.26;
    col = mix(col, col * (vec3(1.0) + uSagVurgu * 0.55), gecisAltin * smoothstep(0.25, 0.90, luma));

    // --- 3) SANTORİNİ LOŞ EV, TERAS, ŞAPEL & İSKELE IŞIKLARI ---
    // Güneş batmaya başladıktan hemen sonra (uAksam > 0.18) ev ev, mahalle mahalle yanar!
    vec3 msk = texture2D(uIsikMaske, vUv).rgb;
    float pencereCekirdek = msk.r;
    float duvarHale = msk.g;
    float evEsik = 0.16 + msk.b * 0.56; // Her pencere grubu 30 sn içinde farklı saniyede uyanır!
    float evAcik = smoothstep(evEsik, min(0.99, evEsik + 0.22), uAksam);

    if (evAcik > 0.002 && (pencereCekirdek > 0.004 || duvarHale > 0.004)) {
      // Huzurlu, çok hafif canlı mum/fener nefesi
      float titreme = 0.91 + 0.09 * sin(uZaman * 2.6 + msk.b * 31.4);
      float guc = evAcik * titreme * uLosGuc;

      // Beyaz kireç duvarlara ve avlu kemerlerine yayılan sıcak kehribar-bal yansıması
      float beyazYansima = 0.55 + 0.65 * smoothstep(0.25, 0.85, luma);
      col += uDuvarHaleRenk * duvarHale * 0.82 * beyazYansima * guc;

      // Pencere ve kapı içlerinin sıcak loş krem-altın ışığı
      col = mix(col, uPencereRenk * (0.95 + 0.18 * titreme), clamp(pencereCekirdek * 1.15 * guc, 0.0, 0.94));
    }
  }

  // 4) Kıyı suya erime kenarı: Gündüz turkuazı ↔ Akşam deniziyle %100 aynı renk (Sıfır dikiş!)
  float kenarA = smoothstep(0.02, 0.42, c.a);
  float kiyiTint = (1.0 - smoothstep(0.12, 0.78, c.a)) * 0.49;
  col = mix(col, uKiyiSuRenk, kiyiTint);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), kenarA);
}`,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  adaMateryalleri.push(mat);
  return mat;
}

// --- Deniz Feneri Dönen Loş Hüzmeleri (santorini_03 adalarının fener burunlarında akşam uyanır) ---
const fenerHuzmeGrup = new THREE.Group();
S.add(fenerHuzmeGrup);
const fenerHuzmeleri = [];

const fenerKoniMat = new THREE.ShaderMaterial({
  uniforms: {
    uGuc: { value: 0 },
    uRenk: { value: new THREE.Color(0xffcf78) }
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform float uGuc; uniform vec3 uRenk; varying vec2 vUv;
  void main(){
    if(uGuc < 0.005) discard;
    // vUv.x: 0 (fener merkezi) -> 1 (uzak uç), vUv.y: 0..1 koni genişliği
    float boySonum = (1.0 - smoothstep(0.05, 1.0, vUv.x));
    boySonum *= boySonum;
    float yanGenislik = mix(0.06, 0.48, vUv.x);
    float merkezeUzak = abs(vUv.y - 0.5);
    float koni = 1.0 - smoothstep(0.0, yanGenislik, merkezeUzak);
    float cekirdek = exp(-length((vUv - vec2(0.03, 0.5)) * vec2(8.0, 4.5)) * 2.8) * 0.65;
    float a = clamp((koni * boySonum * 0.34 + cekirdek) * uGuc, 0.0, 0.62);
    if(a < 0.003) discard;
    gl_FragColor = vec4(uRenk, a);
  }`,
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending
});

function adaUvDunyaKonumu(ada, u, v) {
  const uu = ada.ayna ? (1 - u) : u;
  const dx = (uu - 0.5) * ada.en;
  const dy = (v - 0.5) * ada.boy;
  return {
    x: ada.x + KAMERA_SAG.x * dx + KAMERA_YUKARI.x * dy,
    z: ada.z + KAMERA_SAG.z * dx + KAMERA_YUKARI.z * dy
  };
}

function fenerHuzmesiEkle(ada, uv, faz) {
  const p = adaUvDunyaKonumu(ada, uv.u, uv.v);
  const geo = new THREE.PlaneGeometry(115, 56);
  geo.translate(54, 0, 0);
  geo.rotateX(-Math.PI / 2);
  const pivot = new THREE.Group();
  pivot.position.set(p.x, 4.5, p.z);
  const mesh = new THREE.Mesh(geo, fenerKoniMat);
  mesh.renderOrder = 14;
  pivot.add(mesh);
  fenerHuzmeGrup.add(pivot);
  fenerHuzmeleri.push({ pivot, faz });
}

// --- Sahneye 10 Santorini Adasını Yükle ---
const adaGrup = new THREE.Group();
S.add(adaGrup);
const aktifAdalar = [];
let yuklenenAdaSayisi = 0;

function adaTexYukle(url) {
  return new Promise((resolve, reject) => {
    texLoader.load(url, (tex) => {
      tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
      resolve(tex);
    }, undefined, reject);
  });
}

async function santoriniSahnesiKur() {
  for (let i = 0; i < SANTORINI_YERLESIM.length; i++) {
    const cfg = SANTORINI_YERLESIM[i];
    const kat = SANTORINI_KATALOG[cfg.gorselId];
    if (!kat) continue;

    let tex;
    try {
      tex = await adaTexYukle(kat.dosya);
    } catch (e) {
      console.warn('Ada yüklenemedi:', kat.dosya, e);
      continue;
    }

    const imgEn = tex.image?.width || kat.en;
    const imgBoy = tex.image?.height || kat.boy;
    const m = maskeAl(kat.dosya, tex.image, kat.gecitler || null);
    const isikMaske = santoriniLosIsikMaskesiUret(kat.dosya, tex.image, kat.fenerUv || null);

    const en = cfg.genislik;
    const boy = en * (imgBoy / imgEn);
    const ayna = !!cfg.ayna;

    const mat = santoriniAdaMatYap(tex, isikMaske, ayna);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), mat);
    mesh.scale.x = ayna ? -1 : 1;
    mesh.quaternion.copy(KAMERA_DONUS);
    mesh.position.set(cfg.x, 0, cfg.z).addScaledVector(KAMERA_YON, -95);
    mesh.renderOrder = -1;
    adaGrup.add(mesh);

    if (kat.ustKatman) {
      try {
        const ustTex = await adaTexYukle(kat.ustKatman);
        const ustIsik = santoriniLosIsikMaskesiUret(kat.ustKatman, ustTex.image, null);
        const ustMat = santoriniAdaMatYap(ustTex, ustIsik, ayna);
        ustMat.depthTest = false;
        const ustMesh = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), ustMat);
        ustMesh.scale.x = ayna ? -1 : 1;
        ustMesh.quaternion.copy(KAMERA_DONUS);
        ustMesh.position.set(cfg.x, 0, cfg.z).addScaledVector(KAMERA_YON, -95);
        ustMesh.renderOrder = 10;
        adaGrup.add(ustMesh);
      } catch {}
    }

    if (i < ADA_SAYISI) {
      deniz.adaMaskesi(i, m.kiyi, cfg.x, cfg.z, en * (1 + 2 * MPAY), boy + 2 * MPAY * en, ayna);
    }

    const adaKaydi = {
      yuva: i, gorselId: cfg.gorselId, ad: kat.ad,
      x: cfg.x, z: cfg.z, en, boy, ayna,
      kara: m.kara, kw: m.kw, kh: m.kh
    };
    aktifAdalar.push(adaKaydi);
    if (kat.fenerUv) fenerHuzmesiEkle(adaKaydi, kat.fenerUv, i * 1.7);
    yuklenenAdaSayisi++;
  }
  navIzgaraKur();
  atmosferDurumUygula(aksamOrani);
}

// --- Kara Çarpışma & A* Rota Bulucu ---
const _v = new THREE.Vector3();
const GEMI_CARPISMA_PAY = 4.6;
function karaMi(x, z, pay = GEMI_CARPISMA_PAY) {
  for (let i = 0; i < aktifAdalar.length; i++) {
    const A = aktifAdalar[i];
    if (Math.abs(x - A.x) > A.en * 0.65 + pay || Math.abs(z - A.z) > A.boy * 0.65 + pay) continue;
    const test = (px, pz) => {
      _v.set(px - A.x, 0, pz - A.z);
      let u = _v.dot(KAMERA_SAG) / A.en + 0.5;
      const w = _v.dot(KAMERA_YUKARI) / A.boy + 0.5;
      if (A.ayna) u = 1 - u;
      if (u < 0 || u > 1 || w < 0 || w > 1) return false;
      const ix = Math.min(A.kw - 1, (u * A.kw) | 0);
      const iy = Math.min(A.kh - 1, ((1 - w) * A.kh) | 0);
      return A.kara[iy * A.kw + ix] === 1;
    };
    if (test(x, z)) return true;
    const d = pay * 0.7071;
    if (
      test(x + pay, z) || test(x - pay, z) || test(x, z + pay) || test(x, z - pay) ||
      test(x + d, z + d) || test(x - d, z + d) || test(x + d, z - d) || test(x - d, z - d)
    ) return true;
  }
  return false;
}

const NAV_N = 120;
const NAV_HUCRE = (HARITA_YARICAP * 2) / NAV_N;
const navEngel = new Uint8Array(NAV_N * NAV_N);
const navG = new Float32Array(NAV_N * NAV_N);
const navF = new Float32Array(NAV_N * NAV_N);
const navParent = new Int32Array(NAV_N * NAV_N);
const navClosed = new Uint8Array(NAV_N * NAV_N);

function navToWorld(gx, gz) {
  return [-HARITA_YARICAP + (gx + 0.5) * NAV_HUCRE, -HARITA_YARICAP + (gz + 0.5) * NAV_HUCRE];
}
function worldToNav(wx, wz) {
  return [
    Math.max(0, Math.min(NAV_N - 1, Math.floor((wx + HARITA_YARICAP) / NAV_HUCRE))),
    Math.max(0, Math.min(NAV_N - 1, Math.floor((wz + HARITA_YARICAP) / NAV_HUCRE)))
  ];
}
function navIzgaraKur() {
  for (let gz = 0; gz < NAV_N; gz++) {
    const wz = -HARITA_YARICAP + (gz + 0.5) * NAV_HUCRE;
    for (let gx = 0; gx < NAV_N; gx++) {
      const wx = -HARITA_YARICAP + (gx + 0.5) * NAV_HUCRE;
      navEngel[gz * NAV_N + gx] = karaMi(wx, wz, GEMI_CARPISMA_PAY + 3.4) ? 1 : 0;
    }
  }
}
function enYakinAcikHucre(gx, gz) {
  if (!navEngel[gz * NAV_N + gx]) return [gx, gz];
  for (let r = 1; r <= 12; r++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        const nx = gx + dx, nz = gz + dz;
        if (nx >= 0 && nx < NAV_N && nz >= 0 && nz < NAV_N && !navEngel[nz * NAV_N + nx]) return [nx, nz];
      }
    }
  }
  return [gx, gz];
}
function duzHatAcikMi(x0, z0, x1, z1) {
  const dist = Math.hypot(x1 - x0, z1 - z0);
  const adim = Math.max(2, Math.ceil(dist / 5));
  for (let i = 1; i < adim; i++) {
    const t = i / adim;
    if (karaMi(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, GEMI_CARPISMA_PAY + 2.8)) return false;
  }
  return true;
}
const KOMSU8 = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[-1,1,1.414],[1,-1,1.414],[-1,-1,1.414]];
function rotaBulAStar(sx, sz, tx, tz) {
  if (duzHatAcikMi(sx, sz, tx, tz) && !karaMi(tx, tz, GEMI_CARPISMA_PAY)) return [[tx, tz]];
  const [s0x, s0z] = enYakinAcikHucre(...worldToNav(sx, sz));
  const [t0x, t0z] = enYakinAcikHucre(...worldToNav(tx, tz));
  const startIdx = s0z * NAV_N + s0x;
  const goalIdx = t0z * NAV_N + t0x;
  navG.fill(1e9); navClosed.fill(0); navParent.fill(-1);
  navG[startIdx] = 0; navF[startIdx] = Math.hypot(t0x - s0x, t0z - s0z);

  const heap = [startIdx];
  const heapPush = (idx) => {
    heap.push(idx);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (navF[heap[p]] <= navF[heap[i]]) break;
      const tmp = heap[p]; heap[p] = heap[i]; heap[i] = tmp; i = p;
    }
  };
  const heapPop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let l = i * 2 + 1, r = l + 1, b = i;
        if (l < heap.length && navF[heap[l]] < navF[heap[b]]) b = l;
        if (r < heap.length && navF[heap[r]] < navF[heap[b]]) b = r;
        if (b === i) break;
        const tmp = heap[i]; heap[i] = heap[b]; heap[b] = tmp; i = b;
      }
    }
    return top;
  };

  let enYakin = startIdx, enYakinD = Math.hypot(t0x - s0x, t0z - s0z), iter = 0;
  while (heap.length && iter++ < 6000) {
    const cur = heapPop();
    if (navClosed[cur]) continue;
    navClosed[cur] = 1;
    if (cur === goalIdx) { enYakin = cur; break; }
    const cx = cur % NAV_N, cz = (cur / NAV_N) | 0;
    const dGoal = Math.hypot(t0x - cx, t0z - cz);
    if (dGoal < enYakinD) { enYakinD = dGoal; enYakin = cur; }
    for (let k = 0; k < 8; k++) {
      const [dx, dz, cost] = KOMSU8[k];
      const nx = cx + dx, nz = cz + dz;
      if (nx < 0 || nx >= NAV_N || nz < 0 || nz >= NAV_N) continue;
      const ni = nz * NAV_N + nx;
      if (navClosed[ni] || navEngel[ni]) continue;
      if (dx && dz && (navEngel[cz * NAV_N + nx] || navEngel[nz * NAV_N + cx])) continue;
      const ng = navG[cur] + cost;
      if (ng < navG[ni]) {
        navParent[ni] = cur; navG[ni] = ng; navF[ni] = ng + Math.hypot(t0x - nx, t0z - nz);
        heapPush(ni);
      }
    }
  }
  const ham = [];
  let p = enYakin;
  while (p !== -1 && p !== startIdx) {
    ham.push(navToWorld(p % NAV_N, (p / NAV_N) | 0));
    p = navParent[p];
  }
  ham.reverse();
  if (!ham.length) return [[tx, tz]];
  const sade = [];
  let ax = sx, az = sz, i = 0;
  while (i < ham.length) {
    let j = ham.length - 1;
    while (j > i && !duzHatAcikMi(ax, az, ham[j][0], ham[j][1])) j--;
    sade.push(ham[j]);
    ax = ham[j][0]; az = ham[j][1];
    i = j + 1;
  }
  return sade;
}

// --- Ege Martıları & Yunuslar + Elit Gemi ---
const santoriniAtm = santoriniAtmosferKur(S, { karaVarMi: (x, z) => karaMi(x, z, 2.5) });
// Martı kanatlarının da gün batımında hafif sıcak şeftali tonu alması için materyal referansı
const martiGovdeMateryalleri = [];
S.traverse((o) => {
  if (o.name === 'santorini_atmosfer') {
    o.traverse((m) => {
      if (m.isMesh && m.material?.isMeshBasicMaterial && m.material.color.getHex() === 0xffffff) {
        if (!martiGovdeMateryalleri.includes(m.material)) martiGovdeMateryalleri.push(m.material);
      }
    });
  }
});

const elitModel = GEMI_MODELLERI.find(m => m.anaElit || m.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const anaGemi = gemiYap(elitModel.armaDna);
anaGemi.grup.scale.setScalar(elitModel.olcek || 1.22);
S.add(anaGemi.grup);
if (elitModel.boya) govdeBoyaUygula(elitModel.boya);
const floatUygula = () => yelkenFloatUygula({ paketId: 'ana_elit_1', gorselId: 'ana_elit_1', float: 0.04, tohum: 701 });
floatUygula();
yelkenGorselleriHazir(floatUygula);

// Geminin güvertesinde akşam yanan sıcak loş fener ışığı (Zero-GC tek PointLight)
const gemiFenerIsik = new THREE.PointLight(0xffa448, 0, 42, 1.6);
gemiFenerIsik.position.set(0, 6.5, 0);
anaGemi.grup.add(gemiFenerIsik);

const gemiDurum = {
  x: -135, z: -205, h: -1.42, spd: 0, hp: 560, dead: 0,
  gemiOlcek: elitModel.olcek || 1.22
};
let aktifRota = [];

const rotaGeo = new THREE.BufferGeometry();
const rotaCizgi = new THREE.Line(
  rotaGeo,
  new THREE.LineBasicMaterial({ color: 0xffe488, transparent: true, opacity: 0.68 })
);
rotaCizgi.renderOrder = 6;
rotaCizgi.visible = false;
S.add(rotaCizgi);

function rotaCizgiGuncelle() {
  if (!aktifRota.length) { rotaCizgi.visible = false; return; }
  const pts = [new THREE.Vector3(gemiDurum.x, 1.2, gemiDurum.z)];
  for (const [rx, rz] of aktifRota) pts.push(new THREE.Vector3(rx, 1.2, rz));
  rotaGeo.setFromPoints(pts);
  rotaCizgi.visible = true;
}

// --- 10 Dakikalık (600 sn) Döngü & 30 Saniyelik Geçiş Zamanlayıcısı ---
// 0..270 sn   : Tam Gündüz (4 dk 30 sn)
// 270..300 sn : 30 sn Gün Batımı Geçişi (Güneş sağda batar, loş ışıklar yanar)
// 300..570 sn : Tam Akşam Gün Batımı & Loş Işıklar (4 dk 30 sn)
// 570..600 sn : 30 sn Güneş Açması / Gün Doğumu Geçişi
const DONGU_SURE = 600; // 10 dakika
const GECIS_SURE = 30;  // 30 saniye
const BATIS_BAS = 270;  // 04:30
const BATIS_BIT = BATIS_BAS + GECIS_SURE; // 05:00
const DOGUS_BAS = 570;  // 09:30
const DOGUS_BIT = DONGU_SURE; // 10:00

let aktifStil = GUNBATIMI_STILLERI[0];
let donguModu = '10dk'; // '10dk' | 'hizli' | 'gecis30_batir' | 'gecis30_ac' | 'manuel'
let donguSn = 0;
let gecisSayac = 0;
let aksamOrani = 0;
let losIsikCarpani = 1.0;
let kameraKusbaki = false;
let zoom = 1.0;

// Zero-GC renk çalışma nesneleri
const _gunduzGunesRenk = new THREE.Color(0xfff3dc);
const _gunduzHemiUst   = new THREE.Color(0xf2f9ff);
const _gunduzHemiAlt   = new THREE.Color(0x245566);
const _gunduzSisSu     = SIS.clone().lerp(new THREE.Color(0x9ce8ec), 0.36);
const _gunduzKiyiTint  = new THREE.Color(0.10, 0.53, 0.60);
const _gunduzGolgeSu   = new THREE.Color(0x052836);
const _aksamGolgeSu    = new THREE.Color(0x020b18);
const _cTmp1 = new THREE.Color();
const _cTmp2 = new THREE.Color();
const _arkaPlanRenk = new THREE.Color();

function yumusakAdim(k) {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
}

function dongudenAksamHesapla(sn) {
  const t = ((sn % DONGU_SURE) + DONGU_SURE) % DONGU_SURE;
  if (t < BATIS_BAS) return 0;
  if (t < BATIS_BIT) return yumusakAdim((t - BATIS_BAS) / GECIS_SURE);
  if (t < DOGUS_BAS) return 1;
  return 1 - yumusakAdim((t - DOGUS_BAS) / GECIS_SURE);
}

function atmosferDurumUygula(k) {
  const e = Math.max(0, Math.min(1, k));
  const p = aktifStil.palet;

  gunesYonuGuncelle(e);

  // Sahne arka planı & sağ güneş ekran halesi
  _arkaPlanRenk.copy(SIS).lerp(_cTmp1.setHex(p.arkaPlan), e);
  S.background = _arkaPlanRenk;
  if (sagHaleEl) sagHaleEl.style.opacity = (e * 0.92).toFixed(3);

  // 3D Gemi & Sahne Işıkları (Sağdaki sabit güneş!)
  if (gunesLight) {
    gunesLight.color.copy(_gunduzGunesRenk).lerp(_cTmp1.setHex(p.gunesIsik), e);
    gunesLight.intensity = (1.38 * (1 - e) + p.gunesSiddet * e) * ESKI_ISIK;
  }
  if (hemiLight) {
    hemiLight.color.copy(_gunduzHemiUst).lerp(_cTmp1.setHex(p.hemiUst), e);
    hemiLight.groundColor.copy(_gunduzHemiAlt).lerp(_cTmp2.setHex(p.hemiAlt), e);
    hemiLight.intensity = (0.95 * (1 - e) + p.hemiSiddet * e) * ESKI_ISIK;
  }
  // Gemi güvertesi akşam loş feneri
  gemiFenerIsik.intensity = yumusakAdim((e - 0.25) / 0.75) * 1.45 * ESKI_ISIK * 18 * losIsikCarpani;

  // Deniz uniformları
  const du = deniz.uniforms;
  du.uAksam.value = e;
  du.uLosGuc.value = losIsikCarpani;
  du.uDerinAksam.value.setHex(p.denizDerin);
  du.uAcikAksam.value.setHex(p.denizAcik);
  du.uSigAksam.value.setHex(p.denizSig);
  du.uKopukAksam.value.setHex(p.kopukRenk);
  du.uGunesYansima.value.setHex(p.gunesYansima);
  du.uKiyiFenerSu.value.setHex(p.kiyiFenerSu);
  du.uSisRenk.value.copy(_gunduzSisSu).lerp(_cTmp1.setHex(p.sisRenk), e);
  deniz.golgeMat.color.copy(_gunduzGolgeSu).lerp(_aksamGolgeSu, e);
  deniz.golgeMat.opacity = 0.50 - 0.12 * e;

  // Sağ ufuktaki sabit güneş diski (gün batımında sağ ufka doğru süzülür)
  sagUfukGunesMat.uniforms.uAksam.value = e;
  sagUfukGunesMat.uniforms.uRenk.value.setHex(p.gunesYansima);
  sagUfukGunesMesh.position.y = 68 - 52 * e;

  // Ada kıyı rengi denizle birebir senkron!
  _cTmp2.setHex(p.denizDerin).lerp(_cTmp1.setHex(p.denizSig), 0.62);
  const kiyiSenkron = _cTmp1.copy(_gunduzKiyiTint).lerp(_cTmp2, e);

  for (let i = 0; i < adaMateryalleri.length; i++) {
    const au = adaMateryalleri[i].uniforms;
    au.uAksam.value = e;
    au.uLosGuc.value = losIsikCarpani;
    au.uSagVurgu.value.setHex(p.adaSagVurgu);
    au.uGeceGolge.value.setHex(p.adaGolge);
    au.uPencereRenk.value.setHex(p.pencereCekirdek);
    au.uDuvarHaleRenk.value.setHex(p.duvarLosHale);
    au.uKiyiSuRenk.value.copy(kiyiSenkron);
  }

  // Deniz feneri dönen ışık konisi & martı gün batımı rengi
  fenerKoniMat.uniforms.uGuc.value = yumusakAdim((e - 0.35) / 0.65) * losIsikCarpani;
  fenerKoniMat.uniforms.uRenk.value.setHex(p.pencereCekirdek);

  _cTmp1.setHex(0xffffff).lerp(_cTmp2.setHex(p.adaSagVurgu), e * 0.48);
  for (let i = 0; i < martiGovdeMateryalleri.length; i++) {
    martiGovdeMateryalleri[i].color.copy(_cTmp1);
  }
}

// --- Arayüz & Kontroller ---
const fazEtiketEl = document.getElementById('faz-etiket');
const sayacRozetEl = document.getElementById('sayac-rozet');
const ilerlemeIcEl = document.getElementById('ilerleme-ic');
const rAksamEl = document.getElementById('r-aksam');
const vAksamEl = document.getElementById('v-aksam');
const rLosEl = document.getElementById('r-los');
const vLosEl = document.getElementById('v-los');
const altSeceneklerEl = document.getElementById('alt-secenekler');

const btn30Batir = document.getElementById('btn-30sn-batir');
const btn30Ac = document.getElementById('btn-30sn-ac');
const btnMod10dk = document.getElementById('btn-mod-10dk');
const btnModHizli = document.getElementById('btn-mod-hizli');
const btnTamGunduz = document.getElementById('btn-tam-gunduz');
const btnTamAksam = document.getElementById('btn-tam-aksam');

function modButonlariniGuncelle() {
  btnMod10dk.classList.toggle('aktif', donguModu === '10dk');
  btnModHizli.classList.toggle('aktif', donguModu === 'hizli');
  btn30Batir.classList.toggle('aktif', donguModu === 'gecis30_batir');
  btn30Ac.classList.toggle('aktif', donguModu === 'gecis30_ac');
  btnTamGunduz.classList.toggle('aktif', donguModu === 'manuel' && aksamOrani < 0.05);
  btnTamAksam.classList.toggle('aktif', donguModu === 'manuel' && aksamOrani > 0.95);
}

function sureBicimle(sn) {
  const s = Math.max(0, Math.floor(sn));
  const dk = String(Math.floor(s / 60)).padStart(2, '0');
  const rem = String(s % 60).padStart(2, '0');
  return `${dk}:${rem}`;
}

function donguHudGuncelle() {
  const yuzde = Math.round(aksamOrani * 100);
  rAksamEl.value = String(yuzde);
  vAksamEl.textContent = `%${yuzde}`;

  if (donguModu === 'gecis30_batir') {
    const kalan = Math.max(0, GECIS_SURE - gecisSayac);
    fazEtiketEl.textContent = '🌅 Gün Batıyor · Loş Işıklar Uyanıyor';
    sayacRozetEl.textContent = `${gecisSayac.toFixed(1)}s / 30.0s (${kalan.toFixed(0)}s)`;
    ilerlemeIcEl.style.width = `${(gecisSayac / GECIS_SURE) * 100}%`;
    return;
  }
  if (donguModu === 'gecis30_ac') {
    const kalan = Math.max(0, GECIS_SURE - gecisSayac);
    fazEtiketEl.textContent = '☀️ Güneş Açıyor · Ege Aydınlanıyor';
    sayacRozetEl.textContent = `${gecisSayac.toFixed(1)}s / 30.0s (${kalan.toFixed(0)}s)`;
    ilerlemeIcEl.style.width = `${(gecisSayac / GECIS_SURE) * 100}%`;
    return;
  }
  if (donguModu === 'manuel') {
    fazEtiketEl.textContent = yuzde < 15
      ? '☀️ Sabit Gündüz · Parlak Ege'
      : (yuzde > 85 ? '🏮 Sabit Akşam · Gün Batımı & Loş Işıklar' : `🌅 Manuel Gün Batımı (%${yuzde})`);
    sayacRozetEl.textContent = `Sabit · %${yuzde}`;
    ilerlemeIcEl.style.width = `${yuzde}%`;
    return;
  }

  const t = ((donguSn % DONGU_SURE) + DONGU_SURE) % DONGU_SURE;
  if (t < BATIS_BAS) {
    fazEtiketEl.textContent = `☀️ Gündüz (${sureBicimle(BATIS_BAS - t)} sonra batış)`;
  } else if (t < BATIS_BIT) {
    fazEtiketEl.textContent = `🌅 Gün Batıyor (${Math.ceil(BATIS_BIT - t)} sn kaldı)`;
  } else if (t < DOGUS_BAS) {
    fazEtiketEl.textContent = `🏮 Akşam & Loş Işıklar (${sureBicimle(DOGUS_BAS - t)} sonra doğuş)`;
  } else {
    fazEtiketEl.textContent = `☀️ Güneş Açıyor (${Math.ceil(DOGUS_BIT - t)} sn kaldı)`;
  }
  sayacRozetEl.textContent = `${sureBicimle(t)} / 10:00${donguModu === 'hizli' ? ' (10×)' : ''}`;
  ilerlemeIcEl.style.width = `${(t / DONGU_SURE) * 100}%`;
}

// Tek tık 30 sn gerçek zamanlı geçiş butonları
btn30Batir.onclick = () => {
  donguModu = 'gecis30_batir';
  gecisSayac = aksamOrani * GECIS_SURE;
  if (gecisSayac >= GECIS_SURE - 0.5) gecisSayac = 0; // Zaten akşamsa baştan (gündüzden) 30 sn batışı izlet!
  modButonlariniGuncelle();
};
btn30Ac.onclick = () => {
  donguModu = 'gecis30_ac';
  gecisSayac = (1 - aksamOrani) * GECIS_SURE;
  if (gecisSayac >= GECIS_SURE - 0.5) gecisSayac = 0; // Zaten gündüzse akşamdan 30 sn güneş açmasını izlet!
  modButonlariniGuncelle();
};
btnMod10dk.onclick = () => {
  donguModu = '10dk';
  donguSn = aksamOrani > 0.5 ? BATIS_BIT : 0;
  modButonlariniGuncelle();
};
btnModHizli.onclick = () => {
  donguModu = 'hizli';
  modButonlariniGuncelle();
};
btnTamGunduz.onclick = () => {
  donguModu = 'manuel';
  aksamOrani = 0;
  atmosferDurumUygula(0);
  modButonlariniGuncelle();
  donguHudGuncelle();
};
btnTamAksam.onclick = () => {
  donguModu = 'manuel';
  aksamOrani = 1;
  atmosferDurumUygula(1);
  modButonlariniGuncelle();
  donguHudGuncelle();
};

rAksamEl.oninput = () => {
  donguModu = 'manuel';
  aksamOrani = Number(rAksamEl.value) / 100;
  atmosferDurumUygula(aksamOrani);
  modButonlariniGuncelle();
  donguHudGuncelle();
};
rLosEl.oninput = () => {
  losIsikCarpani = Number(rLosEl.value) / 100;
  vLosEl.textContent = `%${rLosEl.value}`;
  atmosferDurumUygula(aksamOrani);
};

// 4 Gün Batımı & Deniz Stili Seçenek Kartları
function stilSec(stilId) {
  const bulunan = GUNBATIMI_STILLERI.find(s => s.id === stilId);
  if (!bulunan) return;
  aktifStil = bulunan;
  document.querySelectorAll('.stil-kart').forEach(el => {
    el.classList.toggle('secili', el.dataset.stil === aktifStil.id);
  });
  // Kullanıcı stili tıkladığında gündüzdeyse farkı hemen görebilmesi için yumuşakça akşam görünümüne veya mevcut orana uygula
  if (aksamOrani < 0.15 && donguModu !== 'gecis30_batir') {
    donguModu = 'manuel';
    aksamOrani = 1.0;
    modButonlariniGuncelle();
  }
  atmosferDurumUygula(aksamOrani);
  donguHudGuncelle();
}

GUNBATIMI_STILLERI.forEach((s) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'stil-kart' + (s.id === aktifStil.id ? ' secili' : '');
  btn.dataset.stil = s.id;
  const noktalar = s.renkler.map(r => `<i style="background:${r}"></i>`).join('');
  btn.innerHTML = `
    <div class="kart-ust">
      <span class="kart-no">SEÇENEK ${s.no}</span>
      <span class="renk-noktalar">${noktalar}</span>
    </div>
    <div class="kart-ad">${s.ad}</div>
    <div class="kart-aciklama">${s.aciklama}</div>
  `;
  btn.onclick = () => stilSec(s.id);
  altSeceneklerEl.appendChild(btn);
});

// Adalara hızlı odaklanma
const ODAK_KONUMLARI = {
  liman:    { x: -135, z: -205, h: -1.42 },
  bogaz:    { x:  195, z:  125, h:  1.52 },
  fener:    { x:  255, z: -110, h:  1.35 },
  degirmen: { x:  260, z: -310, h:  0.42 }
};
document.querySelectorAll('[data-odak]').forEach((btn) => {
  btn.onclick = () => {
    const hedef = ODAK_KONUMLARI[btn.dataset.odak];
    if (!hedef) return;
    document.querySelectorAll('[data-odak]').forEach(b => b.classList.remove('aktif'));
    btn.classList.add('aktif');
    kameraKusbaki = false;
    zoom = 1.0;
    document.getElementById('btn-kamera-mod').textContent = '🎮 Kamera: 1:1 Oyun (270m)';
    gemiDurum.x = hedef.x; gemiDurum.z = hedef.z; gemiDurum.h = hedef.h; gemiDurum.spd = 0;
    aktifRota = []; rotaCizgiGuncelle();
  };
});

const btnKameraMod = document.getElementById('btn-kamera-mod');
btnKameraMod.onclick = () => {
  kameraKusbaki = !kameraKusbaki;
  zoom = kameraKusbaki ? 3.8 : 1.0;
  btnKameraMod.textContent = kameraKusbaki ? '🗺️ Kamera: 1200m Harita' : '🎮 Kamera: 1:1 Oyun (270m)';
};

const btnCanliEfekt = document.getElementById('btn-canli-efekt');
btnCanliEfekt.onclick = () => {
  santoriniAtm.ayar.etkin = !santoriniAtm.ayar.etkin;
  btnCanliEfekt.classList.toggle('aktif', santoriniAtm.ayar.etkin);
  btnCanliEfekt.textContent = `🕊️🐬 Martı & Yunus: ${santoriniAtm.ayar.etkin ? 'Açık' : 'Kapalı'}`;
};

// --- Fare & Klavye ---
const raycaster = new THREE.Raycaster();
const mouseNdc = new THREE.Vector2();
const suDuzlem = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hitP = new THREE.Vector3();

R.domElement.addEventListener('contextmenu', e => e.preventDefault());
R.domElement.addEventListener('pointerdown', (ev) => {
  if (ev.button !== 2) return;
  const rect = R.domElement.getBoundingClientRect();
  mouseNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  mouseNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouseNdc, K);
  if (raycaster.ray.intersectPlane(suDuzlem, hitP)) {
    const tx = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, hitP.x));
    const tz = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, hitP.z));
    aktifRota = rotaBulAStar(gemiDurum.x, gemiDurum.z, tx, tz);
    rotaCizgiGuncelle();
  }
});
R.domElement.addEventListener('wheel', (ev) => {
  ev.preventDefault();
  zoom = Math.max(0.52, Math.min(5.0, zoom * (ev.deltaY > 0 ? 1.08 : 0.92)));
}, { passive: false });

const tus = {};
let arayuzGizli = false;
window.addEventListener('keydown', (e) => {
  tus[e.code] = true;
  if (e.code === 'Digit1') stilSec(GUNBATIMI_STILLERI[0].id);
  if (e.code === 'Digit2') stilSec(GUNBATIMI_STILLERI[1].id);
  if (e.code === 'Digit3') stilSec(GUNBATIMI_STILLERI[2].id);
  if (e.code === 'Digit4') stilSec(GUNBATIMI_STILLERI[3].id);
  if (e.code === 'KeyH') {
    arayuzGizli = !arayuzGizli;
    const gor = arayuzGizli ? 'none' : '';
    document.getElementById('ust-bar').style.display = gor;
    document.getElementById('sol-alt').style.display = gor;
    altSeceneklerEl.style.display = gor;
  }
});
window.addEventListener('keyup', (e) => { tus[e.code] = false; });

// --- Ana Döngü ---
const statEl = document.getElementById('hud-stat');
let sonT = performance.now(), fpsAcc = 0, fpsFr = 0, fps = 60, toplamT = 0;

// Açılışta kullanıcı sonucu hemen canlı görsün diye otomatik 30 sn gün batımı geçişini başlat!
donguModu = 'gecis30_batir';
gecisSayac = 0;
modButonlariniGuncelle();

function dongu(now) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (now - sonT) / 1000);
  sonT = now;
  toplamT += dt;

  // 1) Döngü zamanlayıcısı (10 dk gerçek döngü / 30 sn geçişler)
  if (donguModu === '10dk') {
    donguSn = (donguSn + dt) % DONGU_SURE;
    aksamOrani = dongudenAksamHesapla(donguSn);
    atmosferDurumUygula(aksamOrani);
  } else if (donguModu === 'hizli') {
    donguSn = (donguSn + dt * 10) % DONGU_SURE; // 600 sn -> 60 sn hızlandırılmış önizleme
    aksamOrani = dongudenAksamHesapla(donguSn);
    atmosferDurumUygula(aksamOrani);
  } else if (donguModu === 'gecis30_batir') {
    gecisSayac = Math.min(GECIS_SURE, gecisSayac + dt);
    aksamOrani = yumusakAdim(gecisSayac / GECIS_SURE);
    atmosferDurumUygula(aksamOrani);
    if (gecisSayac >= GECIS_SURE) {
      // 30 sn batış tamamlanınca kesintisiz 10 dk gerçek döngünün Akşam fazından (05:00) devam et!
      donguModu = '10dk';
      donguSn = BATIS_BIT;
      modButonlariniGuncelle();
    }
  } else if (donguModu === 'gecis30_ac') {
    gecisSayac = Math.min(GECIS_SURE, gecisSayac + dt);
    aksamOrani = 1 - yumusakAdim(gecisSayac / GECIS_SURE);
    atmosferDurumUygula(aksamOrani);
    if (gecisSayac >= GECIS_SURE) {
      donguModu = '10dk';
      donguSn = 0;
      modButonlariniGuncelle();
    }
  }

  for (let i = 0; i < adaMateryalleri.length; i++) {
    adaMateryalleri[i].uniforms.uZaman.value = toplamT;
  }
  for (let i = 0; i < fenerHuzmeleri.length; i++) {
    const f = fenerHuzmeleri[i];
    f.pivot.rotation.y = toplamT * 0.34 + f.faz;
  }

  // 2) Gemi sürüşü
  let gaz = 0, don = 0;
  if (tus['KeyW'] || tus['ArrowUp'])    { gaz += 1; aktifRota = []; }
  if (tus['KeyS'] || tus['ArrowDown'])  { gaz -= 0.45; aktifRota = []; }
  if (tus['KeyA'] || tus['ArrowLeft'])  { don += 1; aktifRota = []; }
  if (tus['KeyD'] || tus['ArrowRight']) { don -= 1; aktifRota = []; }

  if (aktifRota.length) {
    const [hx, hz] = aktifRota[0];
    const dx = hx - gemiDurum.x, dz = hz - gemiDurum.z;
    const esik = aktifRota.length > 1 ? 16 : 9;
    if (Math.hypot(dx, dz) < esik) {
      aktifRota.shift();
    } else {
      let fark = Math.atan2(-dz, dx) - gemiDurum.h;
      while (fark > Math.PI) fark -= Math.PI * 2;
      while (fark < -Math.PI) fark += Math.PI * 2;
      don = Math.max(-1, Math.min(1, fark * 2.8));
      gaz = Math.abs(fark) > 1.2 ? 0.35 : 1;
    }
    rotaCizgiGuncelle();
  } else {
    rotaCizgi.visible = false;
  }

  gemiDurum.h += don * 1.65 * dt;
  gemiDurum.spd += (gaz * 44 - gemiDurum.spd) * Math.min(1, dt * 3.8);
  const nx = gemiDurum.x + Math.cos(gemiDurum.h) * gemiDurum.spd * dt;
  const nz = gemiDurum.z - Math.sin(gemiDurum.h) * gemiDurum.spd * dt;
  if (!karaMi(nx, nz, GEMI_CARPISMA_PAY)) {
    gemiDurum.x = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, nx));
    gemiDurum.z = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, nz));
  } else {
    if (!karaMi(nx, gemiDurum.z, GEMI_CARPISMA_PAY)) gemiDurum.x = nx;
    else if (!karaMi(gemiDurum.x, nz, GEMI_CARPISMA_PAY)) gemiDurum.z = nz;
    gemiDurum.spd *= 0.45;
  }

  gemiPoz(anaGemi.grup, gemiDurum, toplamT, true, dt);
  yelkenGuncelle(anaGemi, gemiDurum, toplamT, Math.min(1, Math.abs(gemiDurum.spd) / 44));
  santoriniAtm.guncelle(dt, toplamT);

  const odakX = kameraKusbaki ? 0 : gemiDurum.x;
  const odakZ = kameraKusbaki ? 0 : gemiDurum.z;
  if (kameraKusbaki) kameraTakip(0, 0, 270 * zoom, 1);
  else kameraTakip(gemiDurum.x, gemiDurum.z, 270 * zoom, dt);

  // Gölge düşüren DirectionalLight'ı sahne.js'yi değiştirmeden haritanın SAĞINDAKİ sabit güneşe kilitle!
  if (gunesLight) {
    const gx = Math.round(odakX / 0.5) * 0.5;
    const gz = Math.round(odakZ / 0.5) * 0.5;
    gunesLight.position.set(
      gx + dinamikGunes.x * 130,
      dinamikGunes.y * 130,
      gz + dinamikGunes.z * 130
    );
    gunesLight.target.position.set(gx, 0, gz);
  }

  deniz.guncelle(toplamT, K, odakX, odakZ, kameraKusbaki ? 9999 : 255, kameraKusbaki ? 12000 : 390);
  ciz();

  donguHudGuncelle();
  fpsAcc += dt; fpsFr++;
  if (fpsAcc >= 0.4) {
    fps = Math.round(fpsFr / fpsAcc);
    fpsAcc = 0; fpsFr = 0;
    statEl.textContent = `FPS: ${fps} · ${aktifStil.ad} · ${yuklenenAdaSayisi}/10 Santorini Adası · Güneş: Sağ (+X) Sabit`;
  }
}

santoriniSahnesiKur();
dongu(performance.now());
