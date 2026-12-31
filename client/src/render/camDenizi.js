// Çam Denizi (harita 'cam'), Baharat Denizi ('baharat'), Fırtına Kıyısı ('karayip'), Penglai Adaları ('cin'), Donmuş Kuzey ('map2') ve Unutulmuşların Adası ('map1', aynı teknik): koyu petrol deniz + resimden pişirilmiş adalar (zümrüt sığlık, ön kıyı köpüğü).
// Deniz, oyunun deniz.js'inin AYRI bir örneğidir; renk ve dalga ayarları yalnız bu haritada geçerlidir.
// Ada dosyaları harita açılınca yüklenir, başka haritaya geçince GPU'dan silinir.
import * as THREE from 'three';
import { KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import { denizKur } from './deniz.js';
import { grafikAyarAl, gurultuDokusuAl } from './grafikProfil.js';
import { CAM_ADALAR } from '../../../shared/camYerlesim.js';
import { derinlikDokusuYap, DERINLIK_GLSL } from './denizDerinligi.js';
import { adaDokusu, adaDosyasi } from './adaYukle.js';

const renk = (r, g, b) => new THREE.Color(r / 255, g / 255, b / 255);
const KOYU = renk(6, 50, 62), ACIK = renk(10, 61, 74), SIS_SU = renk(12, 66, 79), SIS_HAVA = renk(72, 114, 126);

// İnce rüzgâr kırışığı (resimdeki sık dalga dokusu); gürültü dokudan okunur, işlemciye yük değil
const KIRISIK = `float kr=vnT(vec2(p.x*.55+p.y*.20,p.y*1.15-p.x*.10)+vec2(t*.55,t*.30))-.5;
float kr2=vnT(p*1.9-vec2(t*.40,t*.65))-.5;
float kb=vnT(p*.03-vec2(0.,t*.01));`;

// Oyun denizinin shader metninde yalnız bu haritanın farkları: renk, kostik/parıltı kısma, doğal dalga dokusu
function denizShader(orj, santorini = false) {
  const degistir = (metin, ara, yeni) => {
    if (!metin.includes(ara)) { console.warn('Çam denizi: deniz shader değişmiş →', ara); return metin; }
    return metin.replace(ara, yeni);
  };
  const blokSil = (metin, bas, son, koru = '') => {
    const i = metin.indexOf(bas), j = i >= 0 ? metin.indexOf(son, i) : -1;
    return (i >= 0 && j >= 0) ? metin.slice(0, i) + koru + metin.slice(j) : metin;
  };
  let fs = orj;
  if (!santorini) {
    // Özel adalı haritalarda ada maskeleri (mk0..mk5) kullanılmaz: 6 boş örnekleyici ve AABB taraması çıkarılır
    fs = blokSil(fs, 'uniform vec2 ac[', 'varying vec3 vW;');
    fs = blokSil(fs, 'vec2 adaUV(', 'void main(){');
    fs = blokSil(fs, 'vec2 gKay=', 'bool v3=uV3>.5;');
    fs = blokSil(fs, '// 1) Adanın kıyı turkuazına', 'col+=vec3(.04)*clamp(vW.y*2.,-1.,1.);');
  }
  fs = degistir(fs, 'uniform float t;', 'uniform float t;uniform vec3 uKoyu;uniform vec3 uAcik;uniform float uKostik;uniform float uKirisik;uniform float uParilti;uniform float uKabar;uniform float uDalga;uniform sampler2D uDalgaDoku;uniform vec2 uSag2;uniform vec2 uYuk2;uniform vec2 uAkisYon;uniform vec2 uCizgi;uniform vec2 uAkisYon2;uniform vec2 uCizgi2;uniform float uKabarma;uniform float uAkisHiz;');
  fs = degistir(fs, 'col=mix(vec3(.06,.46,.54),vec3(.13,.57,.62),smoothstep(.28,.72,b));', 'col=mix(uKoyu,uAcik,smoothstep(.28,.72,b));');
  fs = fs.replaceAll('*ca*.34;', '*ca*.34*uKostik;');
  // kabarma ışığı koyu suda gezen leke yapıyor: kapalı
  fs = degistir(fs, 'col+=vec3(.04)*clamp(vW.y*2.,-1.,1.);', 'col+=uKabar*vec3(.04)*clamp(vW.y*2.,-1.,1.);');
  fs = fs.replace('col+=(spec*.11+glint*.26)', 'col+=uParilti*(spec*.11+glint*.26)').replace('col+=(spec*.095+glint*.20)', 'col+=uParilti*(spec*.095+glint*.20)');
  // v3 ince dalga ışığı da aynı yöne aksın (ekranda dikey)
  fs = degistir(fs, 'p*.016+vec2(t*.015,-t*.010)', 'p*.016+(uAkisHiz>0.?-.016*uAkisHiz*t*(uAkisYon.x*uSag2+uAkisYon.y*normalize(uYuk2)):vec2(t*.015,-t*.010))');
  fs = degistir(fs, 'p*.029+vec2(-t*.012,t*.014)', 'p*.029+(uAkisHiz>0.?-.0189*uAkisHiz*t*(uAkisYon.x*uSag2+uAkisYon.y*normalize(uYuk2)):vec2(-t*.012,t*.014))');
  // Sis perdesinin tam kapattığı yerde su ayrıntısı hesaplanmaz: aynı sis rengi doğrudan yazılır
  fs = degistir(fs, 'void main(){vec2 p=vW.xz;', `void main(){vec2 p=vW.xz;
if(length(p-uOyuncu)>uSisBit+30.){gl_FragColor=vec4(mix(mix(uKoyu,uAcik,smoothstep(.28,.72,vB)),uSisRenk*(.86+.14*vB),.86),1.);return;}`);
  fs = degistir(fs, '// Radyal ufuk', `${KIRISIK}
  if(uAkisHiz>0.){ // çizgiler uCizgi boyunca, hareket uAkisYon yönünde
    vec2 ek0=vec2(dot(p,uSag2),dot(p,uYuk2)),N0=vec2(-uCizgi.y,uCizgi.x);
    vec2 r=vec2(dot(ek0,uCizgi),dot(ek0,N0)),s=vec2(dot(uAkisYon,uCizgi),dot(uAkisYon,N0))*uAkisHiz*t;
    kr=vnT((r-s*.95)*vec2(.55,1.15))-.5;
    vec2 M0=vec2(-uCizgi2.y,uCizgi2.x);
    kr2=vnT((vec2(dot(ek0,uCizgi2),dot(ek0,M0))-vec2(dot(uAkisYon2,uCizgi2),dot(uAkisYon2,M0))*uAkisHiz*t*.6)*1.9)-.5;
    // ağır, düzensiz kabarma: çarşaf görünümünü kırar
    float kab=vnT((r-s*.55)*vec2(.05,.14)+vnT(r*.025)*1.4)-.5;
    col*=1.+uKabarma*kab;
  }
  col*=1.+uKirisik*(kr*.22+kr2*.12);
  col+=uKirisik*vec3(.10,.17,.19)*smoothstep(.28,.47,kr)*smoothstep(.35,.8,kb);
  if(uDalga>0.){
    vec2 ek=vec2(dot(p,uSag2),dot(p,uYuk2));
    vec2 uv1=ek/vec2(114.,86.)+vec2(t*.011,-t*.007),uv2=ek/vec2(187.,141.)+vec2(.37-t*.006,.61+t*.004);
    if(uAkisHiz>0.){ // dokunun 5° eğimini düzelt; iki katman aynı yöne, farklı hızda
      mat2 D=mat2(.9957,.0924,-.0924,.9957);
      vec2 N=vec2(-uCizgi.y,uCizgi.x),r=vec2(dot(ek,uCizgi),dot(ek,N)),s=vec2(dot(uAkisYon,uCizgi),dot(uAkisYon,N))*uAkisHiz*t;
      uv1=(D*(r-s*1.2))/vec2(114.,86.);
      vec2 M=vec2(-uCizgi2.y,uCizgi2.x),r2=vec2(dot(ek,uCizgi2),dot(ek,M)),s2=vec2(dot(uAkisYon2,uCizgi2),dot(uAkisYon2,M))*uAkisHiz*t;
      uv2=(D*(r2-s2*.8))/vec2(187.,141.)+vec2(.37,.61);
    }
    float d1=texture2D(uDalgaDoku,uv1).r-.5;
    float d2=texture2D(uDalgaDoku,uv2).r-.5;
    float dl=(d1+d2*.8)*uDalga;
    col*=1.+dl*.52+(vnT(p*.011+vec2(t*.004,0.))-.5)*.16*uDalga;
    col+=vec3(.05,.10,.12)*smoothstep(.12,.55,dl);
  }
  // Radyal ufuk`);
  return fs;
}

const ADA_VS = `uniform vec3 uYon;varying vec2 vUv;varying vec2 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);
vW=w.xz-uYon.xz*(w.y/uYon.y); // ekranda bu pikselin altındaki deniz noktası
gl_Position=projectionMatrix*viewMatrix*w;}`;
const ADA_FS = `uniform sampler2D uTex;uniform sampler2D uMaske;uniform sampler2D uNoise;uniform float uT;uniform float uCanli;uniform float uKirisik;
uniform float uBias;uniform float uTexelM;uniform vec2 uPx;uniform float uOn;uniform vec3 uDeniz;uniform vec4 uKirp;uniform vec3 uBg[4];varying vec2 vUv;varying vec2 vW;
float vnT(vec2 p){return texture2D(uNoise,p*.0625).r;}
void main(){
  vec3 m=texture2D(uMaske,vUv).rgb;
  if(m.r<.004) discard;
  float dt=m.g*255.,dm=dt*uTexelM;          // kıyıya uzaklık: resim pikseli ve metre
  vec2 p=vW;float t=uT;
  float su=m.b; // 1 = bize bakan taraftaki su
  float on=1.-smoothstep(uOn-.03,uOn+.12,uKirp.y+vUv.y*uKirp.w); // 1 = ön taraf
  // Su hafifçe kırılır; kıyının dibinde sıfır, kaya kenarı oynamaz
  float k=su*on*uCanli*smoothstep(.5,3.,dm);
  vec2 kay=k>0.?(vec2(vnT(p*.16+vec2(t*.33,t*.21)),vnT(p*.16+vec2(7.3-t*.27,3.1+t*.30)))-.5)*k*.0009:vec2(0.);
  vec3 c=texture2D(uTex,vUv+kay,uBias).rgb;
  // Resmin açık deniz rengi oyun denizine taşınır (kıyıdan uzaklığa göre yumuşak) → dikiş kalmaz
  vec2 g=uKirp.xy+vUv*uKirp.zw;
  vec3 bg=mix(mix(uBg[2],uBg[3],g.x),mix(uBg[0],uBg[1],g.x),g.y);
  c=max(c+(uDeniz-bg)*smoothstep(2.,45.,dt),0.);
  float suOn=su*on;
  if(suOn>0.){
    // Sığlıkta yumuşak güneş ağı (yalnız ön su ve çarpan > 0 iken)
    float kostikG=uCanli*smoothstep(.24,.62,c.g);
    if(kostikG>0.){
      float n1=vnT(p*.20+vec2(t*.24,t*.15)+vnT(p*.07)*2.),n2=vnT(p*.24-vec2(t*.19,-t*.22)+4.7);
      c+=vec3(.08,.19,.16)*pow(max(0.,1.-abs(n1-n2)*3.2),4.)*suOn*kostikG*.34;
    }
    if(dt>8.&&uKirisik>0.){
      ${KIRISIK}
      float derin=1.-smoothstep(.16,.36,c.g);
      c*=1.+suOn*uKirisik*(kr*.22+kr2*.12)*mix(.25,1.,derin)*smoothstep(8.,60.,dt);
      c+=suOn*derin*smoothstep(10.,70.,dt)*uKirisik*vec3(.10,.17,.19)*smoothstep(.28,.47,kr)*smoothstep(.35,.8,kb);
    }
    // Kıyıya gelip çekilen köpük: yalnız kıyının bize bakan yüzünde ve yalnız su renginde
    if(dm<10.&&uCanli>0.){
      float yuz=smoothstep(.15,.7,(dt-texture2D(uMaske,vUv+vec2(0.,4.*uPx.y)).g*255.)/4.); // 1 = kara ekranda yukarıda
      float suRengi=smoothstep(.02,.08,c.g-c.r); // kayanın üstüne taşmaz
      if(yuz*suRengi>0.){
        float faz=t*.19+vnT(p*.045)*1.8; // kıyı boyunca kayan faz: her yerde aynı anda vurmaz
        float x=fract(faz);
        float cephe=x<.65?mix(7.5,.4,pow(x/.65,1.3)):mix(.4,3.,(x-.65)/.35); // gelir, çekilir
        float guc=smoothstep(0.,.22,x)*(1.-smoothstep(.7,1.,x));
        float b=dm+(vnT(p*.21+vec2(t*.05,0.))-.5)*2.;
        float dantel=1.-smoothstep(0.,.22,abs(vnT(p*.55+vec2(t*.09,t*.05))-vnT(p*.68-vec2(t*.07,-t*.04)+5.)));
        float parca=smoothstep(.22,.6,vnT(p*.16+vec2(t*.04,-t*.03)+9.)); // yay kesik kesik: çizgi gibi durmaz
        float tepe=(1.-smoothstep(0.,1.05,abs(b-cephe)/1.25))*(.45+.55*dantel)*parca*(1.-.35*smoothstep(2.5,7.5,cephe));
        float iz=smoothstep(cephe,cephe+.4,b)*(1.-smoothstep(cephe+.4,cephe+2.8,b))*dantel;
        float dip=(1.-smoothstep(.2,1.8,b))*dantel*(.6+.4*sin(faz*6.283+2.)); // kaya dibinde çalkantı
        float kopuk=clamp((tepe*1.15+iz*.75)*guc+dip*.75,0.,1.);
        c=mix(c,vec3(.82,.92,.92),kopuk*yuz*suRengi*su*on*uCanli*.86);
      }
    }
  }
  gl_FragColor=vec4(c,m.r);
}`;

// Santorini (harita 'map3'): öteki haritaların deniz tekniği + Santorini'nin kendi resim adaları (render/dunya.js çizer).
// Işığa dokunmaz (havaIsigiAyarla verilmez): Amaterasu'nun güneş tutulması sahne ışığını kendisi yönetir.
const SANTORINI_ORTAK = {
  kostik: .05, parilti: .1, cam: .16, dalga: .74, kirisik: .07, vurgu: 0xeef4f6
};
export const SANTORINI_TONLAR = [
  { ad: 'A · Ege Safiri', ...SANTORINI_ORTAK, koyu: [10, 65, 92], acik: [18, 81, 108], orta: [20, 101, 122], sig: [44, 150, 156], sisSu: [30, 82, 108], sisHava: [88, 124, 146], kenar: [.13, .47, .53], etek: [.10, .42, .47] },
  { ad: 'B · Koyu Petrol', ...SANTORINI_ORTAK, koyu: [11, 62, 77], acik: [19, 76, 91], orta: [25, 94, 105], sig: [41, 130, 134], sisSu: [28, 76, 89], sisHava: [78, 116, 128], kenar: [.14, .455, .485], etek: [.11, .38, .405] },
  { ad: 'C · Açık Kaldera', ...SANTORINI_ORTAK, koyu: [16, 82, 112], acik: [27, 100, 130], orta: [30, 122, 146], sig: [56, 170, 178], sisSu: [42, 104, 130], sisHava: [112, 150, 170], kenar: [.18, .56, .61], etek: [.13, .50, .54] }
];
export const SANTORINI_HAVA = {
  deniz: SANTORINI_TONLAR[1],
  // kaldera uçurumları derinden yükselir; koylar ve plajlar sığ kalır
  derinlik: { harita: 'map3', orta: SANTORINI_TONLAR[1].orta, sig: SANTORINI_TONLAR[1].sig, genislik: 50,
    dik: { santorini_01_ana_liman_genis: 10, santorini_02_mavi_bogaz: 14, santorini_04_dev_degirmen: 18, santorini_05_sapel_degirmen: 18, santorini_06_ikiz_degirmen: 18, santorini_11_filo_adasi: 14,
      santorini_08_batik_amfitiyatro: 12, santorini_09_magara_tersane: 18, santorini_10_ates_feneri: 18 }, cukur: [] },
  isikli: [1.05, 1.05, 1.045], golge: [.86, .89, .915], // bulut gölgesi yalnız koyultur; sarı ton yok
  bulut: { esik: [.48, .74], olcek: .0060, ruzgar: [4.2, 1.5] }
};
// Santorini: sığlık rengi derinlik dokusundan gelir, burada yalnız dibe vuran ışık ağı kalır; kıyı dalgası ada gölgelendiricisinde (dunya.js)
function kiyiShader(fs) {
  const d = (ara, yeni) => { if (!fs.includes(ara)) console.warn('Deniz denemesi: bulunamadı →', ara); fs = fs.replace(ara, yeni); };
  const blok = (bas, son, yeni) => {
    const i = fs.indexOf(bas), j = fs.indexOf(son, i);
    if (i < 0 || j < 0) { console.warn('Deniz denemesi: blok bulunamadı →', bas); return; }
    fs = fs.slice(0, i) + yeni + fs.slice(j);
  };
  d('uniform float t;', 'uniform float t;uniform float uCam;');
  blok('if(raf>.006){', '// 2)', 'if(raf>.004) col+=vec3(.10,.17,.18)*ca*smoothstep(0.,.72,raf)*uCam;\n');
  blok('if(kiyi>.015){', 'col+=uKabar', '');
  return fs;
}

// Baharat Denizi · Altın Saat: deniz tonu onaylanan ada resminin açık suyuna kilitli (ekranda ≈ 20,62,74)
export const BAHARAT_HAVA = {
  deniz: { koyu: [11, 66, 79], acik: [17, 77, 90], sig: [42, 150, 154], sisSu: [27, 72, 83], sisHava: [52, 92, 102], vurgu: 0xffdfae, kostik: .05, parilti: .14, dalga: .8, kirisik: .10 },
  gunes: 0xffdcb0, gunesGuc: 1.48, gok: 0xe6ecf0, zemin: 0x33505a, gokGuc: .86,
  isikli: [1.03, 1.0, .965], golge: [.88, .89, .895] // seyrek bulut gölgesi yalnız koyultur, renk kaydırmaz
};
// Fırtına Kıyısı · fırtına yeni dinmiş: tropikal mavi deniz, ıslak taşa vuran güneş, açıkta gezen belirgin bulut gölgeleri
export const KARAYIP_HAVA = {
  deniz: { koyu: [13, 70, 93], acik: [21, 84, 106], sig: [38, 158, 170], sisSu: [31, 82, 100], sisHava: [86, 116, 130], vurgu: 0xffe9c8, kostik: .05, parilti: .1, dalga: .72, kirisik: .07 },
  derinlik: { harita: 'karayip', orta: [20, 98, 113], sig: [48, 144, 142], genislik: 62,
    // kıyının derinliği (m): kayalıklar derinden yükselir, turkuazı dar kalır; yazılmayan (resif, atol, kum, mangrov) 0
    dik: { filo: 22, kale: 34, burun: 30, magara: 34, fener: 14, liman: 16, seker: 12, batik: 12, balikci: 10 },
    cukur: [[372, 446, 26]] }, // atolün mavi deliği derin kalır
  gunes: 0xffe6c4, gunesGuc: 1.5, gok: 0xdfeaf5, zemin: 0x2c4a63, gokGuc: .84,
  isikli: [1.15, 1.12, 1.06], golge: [.82, .865, .905],
  bulut: { esik: [.46, .74], olcek: .0062, ruzgar: [4.6, 1.8] } // aralanan bulutlar: gölge daha belirgin ve daha hızlı gezer
};
// Endülüs Kıyıları · ikindi güneşi: derin Akdeniz mavisi (ada resimlerinin açık suyu 22,64,95'e eşitli), kireçtaşına vuran bal rengi ışık
export const ENDULUS_HAVA = {
  deniz: { koyu: [8, 64, 103], acik: [16, 86, 125], sig: [52, 166, 168], sisSu: [54, 92, 124], sisHava: [146, 146, 166], vurgu: 0xffe6bc, kostik: .05, parilti: .13, dalga: .72, kirisik: .08 },
  derinlik: { harita: 'endulus', orta: [18, 114, 141], sig: [50, 162, 166], genislik: 52,
    // kayalık şehirler ve uçurumlar derinden yükselir; kum, tuzla, vaha ve bahçe kıyıları sığ kalır
    dik: { filo: 26, liman: 18, isbiliye: 20, bogaz: 30, kizilsaray: 18, yildizevi: 20, beyazkoy: 20, magara: 24, herkul: 26, cini: 10, lavanta: 10, badem: 8, portakal: 8, sutun: 40, kizilkaya: 40, kizilkaya2: 40, kizilkaya3: 40, camlik: 36, camlik2: 36, kule: 34, zeytinlik: 34, zeytinlik2: 34, kumluk: 12 }, cukur: [] },
  gunes: 0xffe2b6, gunesGuc: 1.5, gok: 0xe4ebf4, zemin: 0x2e4c66, gokGuc: .85,
  isikli: [1.08, 1.045, .985], golge: [.86, .88, .90],
  bulut: { esik: [.50, .75], olcek: .0060, ruzgar: [3.6, 1.3] }
};
// Avustralya · Kızıl Mercan Denizi · keskin güney güneşi: kızıl kumtaşı ve mercan raflarıyla uyumlu güneşli güney turkuaz-safir denizi
export const AVUSTRALYA_HAVA = {
  deniz: { koyu: [16, 46, 54], acik: [25, 58, 65], sig: [84, 122, 114], sisSu: [34, 60, 67], sisHava: [104, 104, 98], vurgu: 0xfff0d4, kostik: .05, parilti: .13, dalga: .72, kirisik: .07 },
  derinlik: { harita: 'avustralya', orta: [40, 80, 84], sig: [84, 122, 114], genislik: 64, sigKoru: .4, sigMat: .75, // sığ su yeşile kaymaz, parlamaz
    // kızıl uçurumlar ve sütunlar derinden yükselir; mercan bahçesi, beyaz kum girdabı ve enkaz resifi sığ kalır
    dik: { filo: 26, liman: 16, kizilkaya: 20, rasat: 24, balina: 22, opal: 20, sutun: 30, kereste: 14, pembe: 16, inci: 18, kizilstak: 36, kizilstak2: 36, isaretkaya: 32, otkaya: 28, okaliptuskaya: 26, uclublok: 16, uclublok2: 16 }, cukur: [] },
  gunes: 0xfff0d6, gunesGuc: 1.52, gok: 0xe8f1f5, zemin: 0x2d5466, gokGuc: .86,
  isikli: [1.08, 1.06, 1.01], golge: [.86, .89, .91],
  bulut: { esik: [.56, .78], olcek: .0058, ruzgar: [3.8, 1.4] }
};
// Mısır · Altın Delta: Zaman durmuş: taş çok büyük, insan küçük, su hiç ses çıkarmıyor.
export const MISIR_HAVA = {
  deniz: { koyu: [20, 60, 57], acik: [30, 75, 70], sig: [84, 134, 110], sisSu: [36, 74, 70], sisHava: [100, 116, 100], vurgu: 0xffe0a8, kostik: .05, parilti: .15, dalga: .58, kirisik: .06 },
  derinlik: { harita: 'misir', orta: [44, 94, 84], sig: [84, 134, 110], genislik: 46,
    // kıyının derinliği (m): sarp kayalar derinden yükselir; listede olmayan kaya turkuaz hale yapar
    dik: { filo: 22, liman: 30, kapi: 30, piramit: 30, papirus: 8, tarla: 8, resid: 10, beyazcol: 8, dikilitas: 26, sutunlu: 8, kanyon: 28, fener: 30, sutunlar: 36, granittop: 36, tebesir: 36, sazlik: 12, kumtepe: 12, blokkaya: 36, sutunlar2: 36, granittop2: 36, tebesir2: 36, sazlik2: 12 }, cukur: [] },
  gunes: 0xffdfb0, gunesGuc: 1.55, gok: 0xe9e8e4, zemin: 0x3c4c5a, gokGuc: .82,
  isikli: [1.10, 1.07, 1.02], golge: [.86, .875, .90],
  bulut: { esik: [.62, .86], olcek: .0050, ruzgar: [2.2, .8] }
};
// Japonya · Kiraz Denizi: Fırtınadan çıkıp bir bahçeye girdin: ses kesildi, yalnız suya düşen yapraklar var.
export const JAPONYA_HAVA = {
  deniz: { koyu: [12, 56, 67], acik: [20, 70, 81], sig: [58, 134, 134], sisSu: [28, 70, 82], sisHava: [74, 108, 118], vurgu: 0xffe9e2, kostik: .04, parilti: .10, dalga: .60, kirisik: .06 },
  derinlik: { harita: 'japonya', orta: [30, 90, 99], sig: [58, 134, 134], genislik: 48,
    // kıyının derinliği (m): sarp kayalar derinden yükselir; listede olmayan kaya turkuaz hale yapar
    dik: { filo: 24, liman: 30, kiraz: 20, bogaz: 30, gassho: 10, kayikhane: 20, matsu: 26, morsalkim: 10, yanardag: 30, kaplica: 20, semsiye: 10, gemi: 8, camkaya: 36, ikizkaya: 36, kirazkaya: 36, bazalt: 36, fenertas: 36, yosunkaya: 36, camkaya2: 36, ikizkaya2: 36, kirazkaya2: 36, bazalt2: 36 }, cukur: [] },
  gunes: 0xfff0e4, gunesGuc: 1.48, gok: 0xe8edf4, zemin: 0x32505f, gokGuc: .88,
  isikli: [1.10, 1.075, 1.05], golge: [.86, .88, .905],
  bulut: { esik: [.54, .80], olcek: .0056, ruzgar: [2.4, 1.0] }
};
// Batı Afrika · Baobab Kıyısı: Toprak kızıl, ağaçlar ihtiyar, uzaktan davul geliyor; burası senden çok önce de zengindi.
export const AFRIKA_HAVA = {
  deniz: { koyu: [23, 58, 51], acik: [33, 72, 63], sig: [104, 136, 96], sisSu: [40, 72, 64], sisHava: [106, 112, 90], vurgu: 0xffd9a6, kostik: .03, parilti: .12, dalga: .66, kirisik: .08 },
  derinlik: { harita: 'afrika', orta: [50, 92, 77], sig: [104, 136, 96], genislik: 60,
    // kıyının derinliği (m): sarp kayalar derinden yükselir; listede olmayan kaya turkuaz hale yapar
    dik: { filo: 22, liman: 30, kopru: 30, baobab: 10, gelgit: 6, altin: 12, kabuk: 6, boyali: 10, civit: 10, alev: 28, kapok: 22, kuleler: 24, baobabkaya: 36, laterit: 36, kumdil: 12, mangrovtop: 12, kapokkok: 36, direkler: 36, baobabkaya2: 36, laterit2: 36, kumdil2: 12, mangrovtop2: 12 }, cukur: [] },
  gunes: 0xffdcae, gunesGuc: 1.52, gok: 0xe8e6de, zemin: 0x40483e, gokGuc: .86,
  isikli: [1.11, 1.075, 1.01], golge: [.85, .87, .875],
  bulut: { esik: [.56, .84], olcek: .0054, ruzgar: [3.0, 1.1] }
};
// Sibirya · Buz Kapısı Denizi: Saatlerdir kimse yok. Sonra karanlık suyun ucunda tek bir pencere ışığı görüyorsun.
export const SIBIRYA_HAVA = {
  deniz: { koyu: [9, 46, 58], acik: [16, 59, 72], sig: [58, 130, 134], sisSu: [26, 62, 74], sisHava: [74, 102, 112], vurgu: 0xffe8c8, kostik: .02, parilti: .13, dalga: .54, kirisik: .06 },
  derinlik: { harita: 'sibirya', orta: [27, 80, 90], sig: [58, 130, 134], genislik: 34,
    // kıyının derinliği (m): sarp kayalar derinden yükselir; listede olmayan kaya turkuaz hale yapar
    dik: { filo: 26, liman: 30, karacam: 20, kapi: 30, yanardag: 30, gayzer: 20, mamut: 24, baykal: 12, kurk: 18, petek: 8, goktasi: 22, hus: 16, buzplaka: 14, buzyigin: 36, sutunkaya: 36, karacamkaya: 36, disler: 12, kaburga: 36, buzplaka2: 14, buzyigin2: 36, sutunkaya2: 36, karacamkaya2: 36, disler2: 12 }, cukur: [] },
  gunes: 0xffe0b4, gunesGuc: 1.50, gok: 0xdbe5ee, zemin: 0x283843, gokGuc: .88,
  isikli: [1.12, 1.08, 1.04], golge: [.83, .87, .915],
  bulut: { esik: [.58, .84], olcek: .0050, ruzgar: [2.6, .9] }
};
// Kanada · Akçaağaç Kıyısı: Soğuk temiz hava, yaprak hışırtısı ve uzakta bir sobanın dumanı: uzun yoldan eve dönmek gibi.
export const KANADA_HAVA = {
  deniz: { koyu: [15, 44, 54], acik: [23, 56, 66], sig: [74, 112, 110], sisSu: [32, 58, 68], sisHava: [98, 104, 106], vurgu: 0xffe6c4, kostik: .03, parilti: .11, dalga: .68, kirisik: .08 },
  derinlik: { harita: 'kanada', orta: [36, 76, 84], sig: [74, 112, 110], genislik: 40,
    // kıyının derinliği (m): sarp kayalar derinden yükselir; listede olmayan kaya turkuaz hale yapar
    dik: { filo: 26, liman: 30, akca: 20, kopru: 30, ayna: 30, sedir: 20, kunduz: 10, balikci: 26, kale: 20, kizilcik: 10, saksi: 28, tomruk: 14, fener: 30, saksikaya: 36, granitkubbe: 36, akcakaya: 36, ladinkaya: 36, tomrukkaya: 36, balikkafes: 36, saksikaya2: 36, granitkubbe2: 36, akcakaya2: 36, ladinkaya2: 36 }, cukur: [] },
  gunes: 0xffe8c6, gunesGuc: 1.52, gok: 0xe0e8f0, zemin: 0x2e4049, gokGuc: .86,
  isikli: [1.12, 1.08, 1.04], golge: [.83, .865, .905],
  bulut: { esik: [.52, .78], olcek: .0058, ruzgar: [4.0, 1.5] }
};
// Muson Adaları: Hava ıslak ve çiçek kokuyor; yağmur az önce dindi, her kayadan ince bir su iniyor.
export const MUSON_HAVA = {
  deniz: { koyu: [12, 64, 64], acik: [21, 80, 78], sig: [70, 148, 134], sisSu: [32, 82, 80], sisHava: [90, 118, 110], vurgu: 0xfff0d2, kostik: .05, parilti: .10, dalga: .62, kirisik: .08 },
  derinlik: { harita: 'muson', orta: [34, 104, 98], sig: [70, 148, 134], genislik: 54,
    // kıyının derinliği (m): sarp kayalar derinden yükselir; listede olmayan kaya turkuaz hale yapar
    dik: { filo: 22, liman: 30, kokkopru: 30, teras: 10, gol: 30, kokev: 24, boynuz: 10, yesilkaya: 32, cicek: 22, gocebe: 6, pinisi: 10, muskat: 10, porselen: 6, yesiltop: 36, ikizyesil: 36, palmkum: 12, mercantop: 14, kokagac: 36, bambuiskele: 36, yesiltop2: 36, ikizyesil2: 36, palmkum2: 12, mercantop2: 14 }, cukur: [] },
  gunes: 0xfff1d8, gunesGuc: 1.48, gok: 0xe2ece8, zemin: 0x2c4e48, gokGuc: .90,
  isikli: [1.10, 1.09, 1.03], golge: [.83, .87, .87],
  bulut: { esik: [.46, .74], olcek: .0058, ruzgar: [4.4, 1.6] }
};
// Penglai Adaları · yağmur sonrası bahar sabahı: yeşim deniz (ilk önizlemeden ölçüldü), yumuşak ışık, kulelerin arasında gezen sis
export const CIN_HAVA = {
  deniz: { koyu: [30, 90, 77], acik: [43, 111, 96], sig: [62, 148, 122], sisSu: [54, 114, 101], sisHava: [128, 160, 150], vurgu: 0xfff0d8, kostik: .05, parilti: .08, dalga: .7, kirisik: .07 },
  derinlik: { harita: 'cin', orta: [42, 119, 101], sig: [56, 144, 122], genislik: 46, dik: {}, cukur: [] },
  gunes: 0xfff0dc, gunesGuc: 1.4, gok: 0xe6efec, zemin: 0x3a5a52, gokGuc: .9,
  isikli: [1.05, 1.035, 1.0], golge: [.92, .93, .93],
  // sis: her adanın <ad>_s.webp haritası sisin yerini söyler (öndeki kule sisi kapatır), gürültü onu yavaşça gezdirir
  sis: { renk: [222, 228, 223], guc: 2.4, tavan: .86, ruzgar: [1.5, .35], deniz: .32 }
};
// Donmuş Kuzey Fiyordu (harita 'map2') · soğuk kış günü: buzul petrolü deniz (ada resimlerinin açık suyu 27,67,87'ye eşitli), solgun güneş, mavi gölge
export const KUZEY_HAVA = {
  deniz: { koyu: [11, 63, 78], acik: [21, 83, 98], sig: [62, 162, 160], sisSu: [56, 112, 124], sisHava: [140, 176, 186], vurgu: 0xe6f6ff, kostik: .04, parilti: .1, dalga: .72, kirisik: .07 },
  derinlik: { harita: 'map2', orta: [25, 108, 118], sig: [62, 162, 160], genislik: 44,
    // buzdağı, kayalık ve sarp adalar derinden yükselir; liman, kaplıca ve pazar sığ kalır
    dik: { filo: 26, kale: 26, degirmen: 16, hisar: 18, zirve: 30, buzul: 34, donanma: 26, balina: 22, kemik: 10, kemer: 24, rasathane: 28, selale: 18, buzkemer: 34, mors: 24, buzdagi: 34, buzdagi2: 34, foklar: 20, foklar2: 20, canli: 24, canli2: 24,
      plaka: 42, egik: 40, yuvarlak: 40, buzkaya: 40, ikiz: 40, cam: 40, igne: 38, tasisaret: 34, basamak: 40, halkabuz: 42, enkaz: 42, yalniz: 34, camkaya: 34 }, cukur: [] },
  gunes: 0xf6f3ee, gunesGuc: 1.38, gok: 0xdfeaf6, zemin: 0x2f4759, gokGuc: .9,
  isikli: [1.05, 1.05, 1.06], golge: [.84, .885, .93],
  tipi: { sisSu: [150, 180, 196], sisHava: [196, 216, 228] } // tipi bastırınca ufuk beyazlar
};
// Unutulmuşların Adası (map1) · yağmur altındaki Amazon: koyu orman yeşili deniz, bulutlu gökten gelen yumuşak ışık, ağaçların arasından tüten nem.
// Yağmur, şimşek, papağanlar ve sesler render/amazonAtmosfer.js'te
export const AMAZON_HAVA = {
  deniz: { koyu: [17, 66, 62], acik: [27, 84, 77], sig: [44, 134, 110], sisSu: [34, 82, 76], sisHava: [96, 126, 120], vurgu: 0xe6efe6, kostik: .04, parilti: .07, dalga: .78, kirisik: .09 },
  derinlik: { harita: 'map1', orta: [27, 98, 86], sig: [40, 122, 104], genislik: 46, dik: {}, cukur: [] },
  gunes: 0xf4f1e2, gunesGuc: 1.3, gok: 0xdde8e6, zemin: 0x2f4f48, gokGuc: .92,
  isikli: [1.05, 1.05, 1.02], golge: [.84, .87, .88],
  bulut: { esik: [.44, .74], olcek: .0056, ruzgar: [4.2, 1.6] },
  sis: { renk: [205, 216, 212], guc: 2.2, tavan: .82, ruzgar: [1.9, .5], deniz: .2 }
};
// Köprü gibi yüksekte duran parçalar: aynı ada resminden, geçen gemilerin üstüne çizilir
const UST_VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const UST_FS = 'uniform sampler2D uTex;varying vec2 vUv;void main(){vec4 t=texture2D(uTex,vUv);if(t.a<.004)discard;gl_FragColor=t;}';
// Binanın yeni seviyesi: adayla aynı ışıkta, geçişte yumuşakça belirir
const KATMAN_FS = 'uniform sampler2D uTex;uniform float uGec;varying vec2 vUv;void main(){vec4 t=texture2D(uTex,vUv,-.3);t.a*=uGec;if(t.a<.004)discard;gl_FragColor=t;}';
// Açık denizin üstünden geçen geniş, ince sis bantları: deniz ve ada resminin suyu aynı işlevi okur → dikiş olmaz
const DENIZ_SISI = `uniform vec3 uSisR;uniform vec4 uSisAyar;uniform vec2 uSag3;uniform vec2 uYuk3;uniform float uSisDeniz;
float denizSisi(vec2 p,float t){
  vec2 e=vec2(dot(p,uSag3),dot(p,uYuk3))-t*uSisAyar.zw;
  float a=vnT(e*vec2(.0055,.0170)+vnT(e*.012+t*.006)*.9),b=vnT(e*vec2(.020,.085)+vnT(e*.03)*.8+vec2(t*.012,2.7));
  return smoothstep(.50,.90,a*.62+b*.38)*(.55+.45*b)*uSisDeniz;
}
`;
// Sis yalnız hava.sis olan haritada derlenir; ada saydamsa sis tek başına denizin üstünde çizilir
function sisShader(fs) {
  const d = (ara, yeni) => { if (!fs.includes(ara)) console.warn('Sis: ada shader değişmiş →', ara); fs = fs.replace(ara, yeni); };
  d('void main(){', `uniform sampler2D uSis;
${DENIZ_SISI}void main(){`);
  d('if(m.r<.004) discard;', `float sis=texture2D(uSis,vUv).r;
  if(sis>.004){ // ekranda yatay uzanan, ağır gezen sis dilleri; resmin kenarına varmadan dağılır
    vec2 e=vec2(dot(vW,uSag3),dot(vW,uYuk3))-uT*uSisAyar.zw,kn=min(vUv,1.-vUv);
    float g1=vnT(e*vec2(.030,.075)+vnT(e*.021+uT*.012)*1.3),g2=vnT(e*vec2(.085,.19)+vec2(uT*.03,4.1));
    float g=g1*.62+g2*.38;
    sis=uSisAyar.y*(1.-exp(-sis*uSisAyar.x))*(.42+.58*smoothstep(.28,.74,g))*smoothstep(.0,.17,min(kn.x,kn.y)+(g-.5)*.10);
  }
  if(m.r<.004&&sis<.004) discard;`);
  d('gl_FragColor=vec4(c,m.r);', 'if(dt>1.)c=mix(c,uSisR,denizSisi(p,t)*smoothstep(1.,12.,dt));float sa=m.r+(1.-m.r)*sis;gl_FragColor=vec4((m.r*c*(1.-sis)+sis*uSisR)/sa,sa);');
  return fs;
}
// Seyrek bulut gölgesi + sıcak ışık: gemi, ada ve denize birlikte düşen tek çizimlik örtü (2·kaynak·hedef)
function havaOrtusuKur(S, hava) {
  const v3 = a => new THREE.Vector3(...a), b = hava.bulut || { esik: [.52, .72], olcek: .0062, ruzgar: [3.2, 1.1] };
  const uniforms = { uNoise: { value: gurultuDokusuAl() }, uT: { value: 0 }, uYon: { value: KAMERA_YON }, uIsikli: { value: v3(hava.isikli) }, uGolge: { value: v3(hava.golge) },
    uEsik: { value: new THREE.Vector2(...b.esik) }, uRuzgar: { value: new THREE.Vector2(...b.ruzgar) }, uOlcek: { value: b.olcek }, uTersPV: { value: new THREE.Matrix4() } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `uniform vec3 uYon;uniform mat4 uTersPV;varying vec2 vP;void main(){gl_Position=vec4(position.xy,0.,1.);
      vec4 w=uTersPV*vec4(position.xy,0.,1.);vP=w.xz-uYon.xz*(w.y/uYon.y);}`,
    fragmentShader: `uniform sampler2D uNoise;uniform float uT;uniform vec3 uIsikli;uniform vec3 uGolge;uniform vec2 uEsik;uniform vec2 uRuzgar;uniform float uOlcek;varying vec2 vP;
      float n(vec2 p){return texture2D(uNoise,p*.0625).r;}
      void main(){vec2 p=vP+uT*uRuzgar;float b=n(p*uOlcek)*.72+n(p*uOlcek*2.4355+3.7)*.28;
      gl_FragColor=vec4(mix(uIsikli,uGolge,smoothstep(uEsik.x,uEsik.y,b))*.5,1.);}`,
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor
  }));
  m.onBeforeRender = (_r, _s, cam) => {
    uniforms.uTersPV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert();
  };
  m.frustumCulled = false; m.renderOrder = 6; m.visible = false; S.add(m);
  return m;
}

// Ada, sis perdesine girmeden bu kadar metre önce işçide çözülüp ekran kartına konur (en hızlı gemide ~3 sn pay)
const ADA_PAY = 120, AYNI_ANDA = 3;
const bekleyenler = []; // açık haritanın henüz kurulmamış adaları: { a, yari, indi, basladi, kur }
let bakisX = NaN, bakisZ = NaN, bakisSis = 0, kurulan = 0;
const adaUzak = b => Math.hypot(b.a.x - bakisX, b.a.z - bakisZ) - b.yari > bakisSis + ADA_PAY;
// Harita geçişi karanlıkta bunu bekler: inmemiş dosyalar ve yakında olup ekran kartına konmamış adalar
export const bekleyenAdaSayisi = () => bekleyenler.reduce((n, b) => n + (!b.indi || !adaUzak(b)), 0);
function adaSirasi(x, z, sisBit) {
  bakisX = x; bakisZ = z; bakisSis = sisBit;
  if (!bekleyenler.length || kurulan >= AYNI_ANDA) return;
  let en = null, enUzak = Infinity;
  for (const b of bekleyenler) {
    const d = Math.hypot(b.a.x - x, b.a.z - z);
    if (b.indi && !b.basladi && d < enUzak && !adaUzak(b)) { en = b; enUzak = d; }
  }
  if (!en) return;
  en.basladi = true; kurulan++;
  en.kur().finally(() => {
    kurulan--;
    const i = bekleyenler.indexOf(en);
    if (i >= 0) bekleyenler.splice(i, 1);
  });
}
export function camDeniziKur(S, { santorini = false, adalar = CAM_ADALAR, hava = null } = {}) {
  const once = S.children.length;
  const deniz = denizKur(S);
  const yeni = S.children.slice(once);
  const denizMesh = yeni.find(m => m.material?.uniforms?.kSag);
  const sisMesh = yeni.find(m => m.material?.uniforms?.uVurguRenk);
  const U = denizMesh.material.uniforms;
  Object.assign(U, {
    uKoyu: { value: KOYU.clone() }, uAcik: { value: ACIK.clone() }, uCam: { value: 0 }, uAkisYon: { value: new THREE.Vector2(0, 1) }, uCizgi: { value: new THREE.Vector2(1, 0) }, uAkisYon2: { value: new THREE.Vector2(0, 1) }, uCizgi2: { value: new THREE.Vector2(1, 0) }, uKabarma: { value: 0 }, uAkisHiz: { value: 0 }, uKostik: { value: .05 }, uKirisik: { value: .12 }, uParilti: { value: .08 },
    uKabar: { value: 0 }, uDalga: { value: 1 }, uDalgaDoku: { value: null },
    // dalga dokusu ekrana hizalı okunur: zemin [x,z] → ekran düzlemi [sağ, yukarı]
    uSag2: { value: new THREE.Vector2(-KAMERA_SAG.x, -KAMERA_SAG.z) }, uYuk2: { value: new THREE.Vector2(KAMERA_YUKARI.x, KAMERA_YUKARI.z) }
  });
  U.uSisRenk.value.copy(SIS_SU);
  sisMesh.material.uniforms.uRenk.value.copy(SIS_HAVA);
  denizMesh.material.fragmentShader = denizShader(denizMesh.material.fragmentShader, santorini);
  if (hava?.derinlik) denizMesh.material.fragmentShader = denizMesh.material.fragmentShader
    .replace('void main(){', DERINLIK_GLSL + 'void main(){')
    .replace('col=mix(uKoyu,uAcik,smoothstep(.28,.72,b));', 'col=derinRenk(mix(uKoyu,uAcik,smoothstep(.28,.72,b)),p);');
  if (santorini) denizMesh.material.fragmentShader = kiyiShader(denizMesh.material.fragmentShader);
  deniz.gorunurAyarla(false);

  const adaU = {
    uNoise: { value: gurultuDokusuAl() }, uT: { value: 0 }, uCanli: { value: 1 },
    uYon: { value: KAMERA_YON }, uKirisik: U.uKirisik, uDeniz: { value: KOYU.clone().lerp(ACIK, .5) }
  };
  const derinU = hava?.derinlik && {
    uDerinlik: { value: derinlikDokusuYap(hava.derinlik, adalar) },
    uOrta: { value: renk(...hava.derinlik.orta) }, uSigT: { value: renk(...hava.derinlik.sig) }
  };
  if (derinU) { Object.assign(U, derinU); Object.assign(adaU, derinU); }
  let adaFs = derinU ? ADA_FS.replace('void main(){', DERINLIK_GLSL + 'void main(){').replace('c=max(c+(uDeniz-bg)*smoothstep(2.,45.,dt),0.);',
    // açık suya benzeyen pikseller kıyının dibine kadar taşınır (koyu halka kalmaz); kuru karada (suGecis=0) derinlik okunmaz
    'float acikSu=1.-smoothstep(.05,.22,distance(c,bg)),suGecis=mix(smoothstep(2.,45.,dt)*SIGKORU,smoothstep(0.,9.,dt),acikSu);if(suGecis>0.)c=max(c+(mix(uDeniz,derinRenk(uDeniz,p),.3+.7*acikSu)-bg)*suGecis,0.);'.replace('SIGKORU', (hava.derinlik.sigKoru ?? 1).toFixed(2))
    // sigMat: resmin kendi parlak turkuazı haritanın sığ su tonuna çekilir ve kısılır (kızıl/sarı toprağın yanında patlamaz)
    + (hava.derinlik.sigMat ? `c=mix(c,uSigT*dot(c,vec3(.3,.59,.11))/dot(uSigT,vec3(.3,.59,.11))*.8,smoothstep(0.,5.,dt)*(1.-acikSu)*${hava.derinlik.sigMat.toFixed(2)});` : '')) : ADA_FS;
  if (hava?.sis) {
    adaFs = sisShader(adaFs);
    const sisU = { uSisR: { value: renk(...hava.sis.renk) }, uSisAyar: { value: new THREE.Vector4(hava.sis.guc, hava.sis.tavan, ...hava.sis.ruzgar) }, uSag3: U.uSag2, uYuk3: U.uYuk2, uSisDeniz: { value: hava.sis.deniz } };
    Object.assign(adaU, sisU); Object.assign(U, sisU);
    denizMesh.material.fragmentShader = denizMesh.material.fragmentShader.replace('void main(){', DENIZ_SISI + 'void main(){')
      .replace('// Radyal ufuk', 'col=mix(col,uSisR,denizSisi(p,t));\n  // Radyal ufuk');
  }
  const grup = new THREE.Group(); S.add(grup);
  let dokular = [], nesil = 0, acik = false, katmanlar = { ada: -1, liste: [] };

  function adalariYukle() {
    const n = ++nesil, dosyalar = new Map(), kayit = new Map(); // aynı resmi kullanan adacıklar tek dokuyu paylaşır
    const dosya = url => dosyalar.get(url) || dosyalar.set(url, adaDosyasi(url)).get(url);
    const doku = (url, ayar) => {
      let p = kayit.get(url);
      if (!p) {
        p = dosya(url).then(b => adaDokusu(b, ayar, { gecerli: () => n === nesil })).then(t => { if (t) dokular.push(t); return t; });
        kayit.set(url, p); dosyalar.delete(url);
      }
      return p;
    };
    doku('/cam/dalga.webp', t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; })
      .then(t => { if (t) U.uDalgaDoku.value = t; }, e => console.warn('Dalga dokusu yüklenemedi:', e));
    if (santorini) return;
    bakisX = bakisZ = NaN; // geminin yeni haritadaki yeri belli olana dek bütün adalar beklenir
    for (const a of adalar) {
      const b = { a, yari: Math.hypot(a.genislik, a.boyM / KAMERA_YON.y) / 2, indi: false, basladi: false, kur: () => adaKur(a, n, doku) };
      Promise.allSettled([a.doku, a.maske, hava?.sis && a.sis, a.ust].filter(Boolean).map(dosya)).then(() => { b.indi = true; });
      bekleyenler.push(b);
    }
  }
  function adaKur(a, n, doku) {
    return Promise.all([
      doku(a.doku, t => { t.anisotropy = grafikAyarAl().adaAnisotropy; }),
      doku(a.maske, t => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }),
      hava?.sis && doku(a.sis, t => { t.format = THREE.RedFormat; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; })
    ]).then(([tex, maske, sis]) => {
      if (n !== nesil || !tex || !maske) return;
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          ...adaU, uTex: { value: tex }, uMaske: { value: maske }, uBias: { value: -.3 }, uTexelM: { value: a.texelM },
          uKirp: { value: new THREE.Vector4(...a.kirp) }, uPx: { value: new THREE.Vector2(...a.uPx) },
          uBg: { value: a.bg.map(c => new THREE.Vector3(...c)) }, uOn: { value: a.uOn }, ...(sis && { uSis: { value: sis } })
        },
        transparent: true, depthWrite: false, vertexShader: ADA_VS, fragmentShader: adaFs
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(a.genislik, a.boyM), mat);
      m.quaternion.copy(KAMERA_DONUS); m.rotateY(Math.PI); m.renderOrder = -1;
      m.position.set(a.x, 0, a.z).addScaledVector(KAMERA_YON, -95);
      grup.add(m);
      if (a.ust) doku(a.ust, t => { t.anisotropy = grafikAyarAl().adaAnisotropy; }).then(t => {
        if (n !== nesil || !t) return;
        const [u, v, en, boy] = a.ustKutu, um = new THREE.Mesh(new THREE.PlaneGeometry(a.genislik * en, a.boyM * boy),
          new THREE.ShaderMaterial({ uniforms: { uTex: { value: t } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: UST_VS, fragmentShader: UST_FS }));
        um.quaternion.copy(m.quaternion); um.renderOrder = 5; // gemilerin üstünde, bulut gölgesinin (6) altında
        um.position.set((u + en / 2 - .5) * a.genislik, (.5 - v - boy / 2) * a.boyM, 0).applyQuaternion(m.quaternion).add(m.position);
        grup.add(um);
      }).catch(e => console.warn('Köprü katmanı yüklenemedi:', a.ust, e));
      m.userData.a = a;
      if (a === adalar[katmanlar.ada]) katmanlariKur();
    }).catch(e => console.warn('Çam adası yüklenemedi:', a.doku, e));
  }
  // Adanın üstüne binen bina seviyeleri. liste: [{ yer, url, kutu }]; aynı yerdeki yeni resim eskisinin üstünde belirir
  function katmanlariKur() {
    const a = adalar[katmanlar.ada], m = grup.children.find(x => x.userData.a && x.userData.a === a), n = nesil;
    if (!m) return;
    for (const k of grup.children.filter(x => x.userData.yer && !katmanlar.liste.some(l => l.url === x.userData.url))) {
      if (!katmanlar.liste.some(l => l.yer === k.userData.yer)) katmanSil(k); // bina geriledi: hemen kalkar
    }
    for (const { yer, url, kutu: [u, v, en, boy] } of katmanlar.liste) {
      if (grup.children.some(x => x.userData.url === url)) continue;
      const ilk = !grup.children.some(x => x.userData.yer) && !m.userData.katmanli;
      const k = new THREE.Mesh(new THREE.PlaneGeometry(a.genislik * en, a.boyM * boy), new THREE.ShaderMaterial({
        uniforms: { uTex: { value: null }, uGec: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: UST_VS, fragmentShader: KATMAN_FS
      }));
      k.userData = { yer, url }; k.visible = false; k.renderOrder = -.95;
      k.quaternion.copy(m.quaternion);
      k.position.set((u + en / 2 - .5) * a.genislik, (.5 - v - boy / 2) * a.boyM, 0).applyQuaternion(m.quaternion).add(m.position);
      grup.add(k);
      adaDosyasi(url).then(b => adaDokusu(b, t => { t.anisotropy = grafikAyarAl().adaAnisotropy; })).then(t => {
        if (n !== nesil || k.parent !== grup) { t.dispose(); return; }
        if (!katmanlar.liste.some(l => l.url === url)) { t.dispose(); katmanSil(k); return; }
        k.material.uniforms.uTex.value = t; k.material.uniforms.uGec.value = ilk ? 1 : 0; k.visible = true;
      }).catch(e => console.warn('Bina katmanı yüklenemedi:', url, e));
    }
    m.userData.katmanli = true;
  }
  function katmanSil(k) { grup.remove(k); k.geometry.dispose(); k.material.uniforms.uTex.value?.dispose(); k.material.dispose(); }
  function katmanKare(dt) {
    for (const k of grup.children) {
      const g = k.userData.yer && k.visible && k.material.uniforms.uGec;
      if (!g || g.value >= 1) continue;
      g.value = Math.min(1, g.value + dt / 2.5);
      if (g.value >= 1) for (const e of grup.children.filter(x => x !== k && x.userData.yer === k.userData.yer && !katmanlar.liste.some(l => l.url === x.userData.url))) katmanSil(e);
    }
  }
  function adalariSil() {
    nesil++;
    for (const k of grup.children.filter(x => x.userData.yer)) katmanSil(k);
    for (let i = bekleyenler.length - 1; i >= 0; i--) if (adalar.includes(bekleyenler[i].a)) bekleyenler.splice(i, 1);
    for (const m of [...grup.children]) { grup.remove(m); m.geometry.dispose(); m.material.dispose(); }
    dokular.forEach(t => t.dispose()); dokular = [];
    U.uDalgaDoku.value = null;
  }

  const arkaplan = KOYU.clone();
  let tipiGuc = 0;
  const ortu = hava && havaOrtusuKur(S, hava);
  const api = {
    arkaplan,
    tonAyarla(t) {
      const r = (hedef, c) => hedef.setRGB(c[0] / 255, c[1] / 255, c[2] / 255);
      r(U.uKoyu.value, t.koyu); r(U.uAcik.value, t.acik); r(arkaplan, t.koyu);
      adaU.uDeniz.value.copy(U.uKoyu.value).lerp(U.uAcik.value, .5); // ada resminin suyu da aynı tona taşınır
      r(U.uSisRenk.value, t.sisSu); r(sisMesh.material.uniforms.uRenk.value, t.sisHava);
      if (derinU && t.orta) { r(derinU.uOrta.value, t.orta); r(derinU.uSigT.value, t.sig); }
      U.uKostik.value = t.kostik; U.uParilti.value = t.parilti;  U.uCam.value = t.cam || 0;
      U.uAkisHiz.value = t.akis?.hiz || 0;
      if (t.akis) {
        const yon = (hedef, derece) => hedef.set(Math.cos(derece * Math.PI / 180), Math.sin(derece * Math.PI / 180));
        const a = t.akis;
        yon(U.uAkisYon.value, a.aci); yon(U.uCizgi.value, a.cizgi ?? a.aci - 90);
        yon(U.uAkisYon2.value, a.aci2 ?? a.aci); yon(U.uCizgi2.value, a.cizgi2 ?? a.cizgi ?? a.aci - 90);
        U.uKabarma.value = a.kabarma || 0;
      }
      sisMesh.material.uniforms.uVurguRenk.value.setHex(t.vurgu ?? 0xfff2d6);
      U.uDalga.value = t.dalga; U.uKirisik.value = t.kirisik;
    },
    adaMaskesi: (...a) => deniz.adaMaskesi(...a),
    adaMaskesiSil: (i) => deniz.adaMaskesiSil(i),
    adaKatmanlari(ada, liste) { katmanlar = { ada, liste }; if (acik) katmanlariKur(); },
    gorunurAyarla(gorunur) {
      deniz.gorunurAyarla(gorunur);
      grup.visible = !!gorunur;
      if (ortu) ortu.visible = !!gorunur;
      if (gorunur && !acik) adalariYukle();
      else if (!gorunur && acik) adalariSil();
      acik = !!gorunur;
    },
    guncelle(t, kamera, x, z, sisBas, sisBit, tipiAktif = false, dt = .016) {
      adaU.uT.value = t;
      if (hava?.tipi && Math.abs(tipiGuc - tipiAktif) > .002) {
        tipiGuc += (tipiAktif - tipiGuc) * (1 - Math.exp(-1.6 * Math.min(.05, dt)));
        U.uSisRenk.value.copy(renk(...hava.deniz.sisSu)).lerp(renk(...hava.tipi.sisSu), tipiGuc);
        sisMesh.material.uniforms.uRenk.value.copy(renk(...hava.deniz.sisHava)).lerp(renk(...hava.tipi.sisHava), tipiGuc);
      }
      if (ortu) ortu.material.uniforms.uT.value = t;
      if (!santorini) adaSirasi(x, z, sisBit);
      if (katmanlar.liste.length) katmanKare(Math.min(.05, dt));
      deniz.guncelle(t, kamera, x, z, sisBas, sisBit);
    },
    sil() {
      acik = false;
      adalariSil();
      S.remove(grup);
      if (ortu) { S.remove(ortu); ortu.geometry.dispose(); ortu.material.dispose(); }
      derinU?.uDerinlik?.value?.dispose?.();
      deniz.sil();
    }
  };
  if (hava) api.tonAyarla(hava.deniz);
  return api;
}
