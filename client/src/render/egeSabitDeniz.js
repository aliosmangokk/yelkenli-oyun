// Batık İmparatorluk — Fırınlanmış Ege Sabit Denizi (Seçenek 1: Oia Altın Kaldera · %45 Sabitlenmiş)
// · Filtre oyun içinde her karede yeniden hesaplanmaz ve ikinci bir post-process render geçişi ALMAZ!
// · Açılışta 1 kez 256×256 periyodik fırınlanmış su baz dokusu (firinliSuDokusu) üretilip kaydedilir;
//   tüm sığlık, kum, köpük ve dalga parıltısı katsayıları doğrudan sabitlenmiş (pre-baked) değerlerdir.
// · Sahne ışıklarına (DirectionalLight / HemisphereLight), ADALARA ve GEMİLERE kesinlikle dokunmaz!
// · Ana oyundaki `client/src/render/deniz.js` -> `denizKur(S)` ile %100 birebir aynı API'ye sahiptir;
//   ileride varsayılan deniz olarak tek satırla takılabilir.

import * as THREE from 'three';
import { GUNES, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import { grafikAyarAl, grafikProfilAl, grafikProfilDinle, gurultuDokusuAl } from './grafikProfil.js';

export const ADA_SAYISI = 12;
const GPU_ADA = 6;
const dalgaGLSL = `float h(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}`;
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1);
bosDoku.needsUpdate = true;

// Resimdeki %45 Oia Altın Kaldera ayarının birebir fırınlanmış sabit arka plan / ufuk rengi
export const EGE_SABIT_ARKAPLAN = new THREE.Color(0x256582);

// Denizin kendi iç yansıması için %45 ayarındaki sabit sağ-güneş vektörü (Sahne/Gemi/Ada ışıklarını ETKİLEMEZ!)
const DENIZ_IC_GUNES = (() => {
  const sagUfuk = new THREE.Vector3()
    .addScaledVector(KAMERA_SAG, 0.94)
    .addScaledVector(KAMERA_YUKARI, 0.14)
    .setY(0)
    .normalize();
  return new THREE.Vector3(
    sagUfuk.x * 0.88 + 0.08,
    0.5055, // 0.78 - 0.61 * 0.45
    sagUfuk.z * 0.88 + 0.21225
  ).normalize();
})();

// --- TEK SEFERLİK FIRINLAMA (PRE-BAKE): Orijinal uNoise.g (fbm) üzerinden %45 Oia Altın Kaldera Su Baz Dokusu ---
let _firinliSuDokusu = null;
export function firinliEgeSuDokusuAl() {
  if (_firinliSuDokusu) return _firinliSuDokusu;
  const bazGurultu = gurultuDokusuAl();
  const N = bazGurultu.image.width || 256;
  const gData = bazGurultu.image.data;
  const veri = new Uint8Array(N * N * 4);

  // %45 Oia Altın Kaldera sabitlenmiş derin & açık su RGB uçları:
  // derinSu = mix((0.06, 0.46, 0.54), 0x081e38, 0.45) = (0.04712, 0.30594, 0.39582)
  // acikSu  = mix((0.13, 0.57, 0.62), 0x13385c, 0.45) = (0.10503, 0.41232, 0.50335)
  const dR = 0.04712, dG = 0.30594, dB = 0.39582;
  const aR = 0.10503, aG = 0.41232, aB = 0.50335;

  for (let i = 0; i < N * N; i++) {
    const idx = i * 4;
    // Orijinal deniz.js'nin kullandığı birebir aynı periyodik fbm kanalı (.g)!
    const fbm = gData[idx + 1] / 255;
    const t = Math.max(0, Math.min(1, (fbm - 0.28) / (0.72 - 0.28)));
    const k = t * t * (3 - 2 * t);

    veri[idx]     = Math.round((dR + (aR - dR) * k) * 255);
    veri[idx + 1] = Math.round((dG + (aG - dG) * k) * 255);
    veri[idx + 2] = Math.round((dB + (aB - dB) * k) * 255);
    veri[idx + 3] = gData[idx + 1];
  }

  const tex = new THREE.DataTexture(veri, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  _firinliSuDokusu = tex;
  return tex;
}

export function egeSabitDenizKur(S) {
  const gurultuDoku = gurultuDokusuAl();
  const firinliBazDoku = firinliEgeSuDokusuAl();

  const OG = new THREE.PlaneGeometry(920, 920, 88, 88);
  OG.rotateX(-Math.PI / 2);

  // %45 Oia Altın Kaldera ufuk su sisi rengi (1 kez fırınlanmış)
  const firinliSuSis = new THREE.Color(0x3a9fbd)
    .lerp(new THREE.Color(0x9ce8ec), 0.36)
    .lerp(new THREE.Color(0x26385c), 0.45);
  const firinliUstSis = new THREE.Color(0x3a9fbd)
    .lerp(new THREE.Color(0xdcf5fa), 0.42)
    .lerp(new THREE.Color(0x26385c), 0.45);

  const U = {
    t: { value: 0 },
    cam: { value: new THREE.Vector3() },
    sun: { value: DENIZ_IC_GUNES },
    kSag: { value: KAMERA_SAG },
    kYuk: { value: KAMERA_YUKARI },
    uOyuncu: { value: new THREE.Vector2(0, 0) },
    uSisBas: { value: 195 },
    uSisBit: { value: 300 },
    uSisRenk: { value: firinliSuSis.clone() },
    uNoise: { value: gurultuDoku },
    uFirinliBaz: { value: firinliBazDoku },
    uV3: { value: grafikProfilAl() === 'v3' ? 1.0 : 0.0 },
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

  // Tüm %45 Oia Altın Kaldera filtre sabitleri doğrudan GLSL sabitleri ve uFirinliBaz dokusu olarak gömülüdür!
  // Her karede SIFIR dinamik filtre/mix hesabı, SIFIR ekstra render pass!
  const OM = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `uniform float t;varying vec3 vW;varying vec3 vN;${dalgaGLSL}
void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  w.y=h(w.xz);float e=.6;
  vN=normalize(vec3(h(w.xz-vec2(e,0.))-h(w.xz+vec2(e,0.)),2.*e,h(w.xz-vec2(0.,e))-h(w.xz+vec2(0.,e))));
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`,
    fragmentShader: `uniform float t;uniform vec3 cam;uniform vec3 sun;uniform vec3 kSag;uniform vec3 kYuk;
uniform vec2 uOyuncu;uniform float uSisBas;uniform float uSisBit;uniform vec3 uSisRenk;
uniform sampler2D uNoise;uniform sampler2D uFirinliBaz;uniform float uV3;
uniform vec2 ac[${GPU_ADA}];uniform vec3 ab[${GPU_ADA}];
${Array.from({ length: GPU_ADA }, (_, i) => `uniform sampler2D mk${i};`).join('')}
varying vec3 vW;varying vec3 vN;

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

// --- %45 Oia Altın Kaldera Birebir Fırınlanmış Sabitler ---
const vec3 K_GUNES_YANSIMA = vec3(1.0, 0.6039, 0.3020);
const vec3 K_KAUSTIK       = vec3(0.1540, 0.1588, 0.1234);
const vec3 K_KUM           = vec3(0.6934, 0.6581, 0.5714);
const vec3 K_SIG           = vec3(0.1469, 0.4954, 0.5410);
const vec3 K_DIP_TINT      = vec3(0.7310, 0.9010, 0.9445);
const vec3 K_GOLGE_SU      = vec3(0.0298, 0.1831, 0.2469);
const vec3 K_KOPUK         = vec3(0.8157, 0.8129, 0.7923);
const vec3 K_DALGA_SIRT    = vec3(0.1535, 0.1476, 0.1150);
const vec3 K_PARILTI       = vec3(1.0810, 0.8602, 0.6611);
const vec3 K_KIYI_SICAK    = vec3(1.0, 0.6784, 0.3294);

void main(){
  vec2 p=vW.xz;
  vec2 gKay=-normalize(sun.xz)*12.65;
  vec2 pg=p-gKay;
  vec4 mg=vec4(0.);
  ${Array.from({ length: GPU_ADA }, (_, i) => `mg=max(mg,adaOrnekCift(mk${i},p,pg,ac[${i}],ab[${i}]));`).join('')}
  vec3 m=mg.rgb;
  float adaGolge=mg.a;
  float raf=m.r, kum=m.g, kiyi=m.b;

  // 1 kez fırınlanmış 256×256 su baz dokusundan (deniz.js ile birebir aynı 0.009 * 0.0625 = 0.0005625 ölçeğinde) tek okuma!
  vec4 baz = texture2D(uFirinliBaz, (p * .009 + vec2(t * .006, 0.)) * .0625);
  vec3 col = baz.rgb;
  float b = baz.a;

  float b2 = vnT(p*.03-vec2(0.,t*.01));
  float n3 = vnT(p*1.4-vec2(t*.18,t*.05));

  // Sağ tarafa doğru hafif sıcak Ege güneş gradyanı (%45 sabitlenmiş)
  float sagUfukPay = smoothstep(-380.0, 580.0, dot(p, normalize(kSag.xz)));
  col += K_GUNES_YANSIMA * (0.063 * sagUfukPay * (1.0 - raf * 0.55));

  // Analitik su kaustiği (%45 sabitlenmiş)
  float ca;
  if(uV3 > .5){
    vec2 c1=p*.16+vec2(t*.26,t*.18);
    vec2 c2=vec2(p.x*.11-p.y*.13,p.x*.13+p.y*.11)+vec2(-t*.21,t*.15);
    float w1=sin(c1.x+sin(c1.y*1.25+t*.55)*.95)*sin(c1.y+cos(c1.x*.9-t*.45)*.95);
    float w2=sin(c2.x+cos(c2.y*1.15-t*.48)*.90)*sin(c2.y+sin(c2.x*1.05+t*.40)*.90);
    ca=pow(max(0.,1.-abs(w1*1.45)),6.)*.55+pow(max(0.,1.-abs(w2*1.45)),6.)*.45;
  }else{
    vec2 cq=p*.13+vec2(t*.11,t*.07);
    float fc1=fbmT(cq), fc2=vnT(cq*1.3+5.);
    ca=pow(max(1e-4,1.-abs(sin(fc1*7.+t*.4))),8.)+pow(max(1e-4,1.-abs(sin(fc2*7.-t*.3))),8.);
  }
  col += K_KAUSTIK * ca * 0.2275;
  col *= .97 + .05 * n3;

  // 1) DOĞAL KIRILIMLI ŞEFFAF RESİF SIĞLIĞI (0 düz örtü, tek .rg doku okuması!)
  if(raf>.006){
    vec2 resifRg = texture2D(uNoise, p * (.18 * .0625)).rg;
    float organikRaf = clamp(raf + (resifRg.g - 0.5) * 0.26 * smoothstep(0.02, 0.48, raf), 0.0, 1.0);
    float r1 = pow(max(1e-4, smoothstep(0.02, 0.64, organikRaf)), 1.25);
    float r2 = smoothstep(0.10, 0.68, kum + (resifRg.r - 0.5) * 0.16);
    vec3 dipKum = K_KUM * (.82 + .34 * resifRg.r) * (.94 + .06 * sin(dot(p, vec2(.33, .21)) + b * 5.));
    vec3 sigSu = mix(K_SIG, dipKum * K_DIP_TINT, pow(max(1e-4, r2), 1.30) * 0.60);
    col = mix(col, sigSu, r1 * 0.58);
    col += K_KAUSTIK * ca * r1 * 0.26;
  }

  // 2) Kıyı derinlik gölgesi
  float disGolge=smoothstep(.16,.72,adaGolge)*(1.-smoothstep(.40,.74,kiyi));
  if(disGolge>.005){
    col=mix(col, K_GOLGE_SU, disGolge * 0.20);
  }

  // 3) DOĞAL PARÇALI KIYI KÖPÜĞÜ (fract halkası 0, sadece 2 doku okuması!)
  if(kiyi>.018){
    vec2 kRg1 = texture2D(uNoise, p * (.14 * .0625)).rg;
    vec2 kRg2 = texture2D(uNoise, (p * .44 + vec2(t * .09, -t * .04)) * .0625).rg;
    float kDalga = kiyi + sin(t * 1.45 + kRg1.r * 5.2) * .048 + (kRg1.g - .5) * .07;
    float disBant = smoothstep(.06, .20, kDalga) * (1. - smoothstep(.28, .46, kDalga));
    float icBant  = smoothstep(.28, .42, kDalga) * (1. - smoothstep(.54, .72, kDalga));
    float kopukKume = smoothstep(.34, .74, kRg2.r) * (.55 + .45 * kRg2.g);
    float kopuk1 = disBant * (.52 + .48 * sin(t * 1.75 - kDalga * 20. + kRg1.g * 5.5)) * kopukKume;
    float kopuk2 = icBant  * (.60 + .40 * cos(t * 1.45 - kDalga * 15. + kRg1.r * 4.2)) * (.35 + .65 * kopukKume);
    col = mix(col, K_KOPUK, clamp(kopuk1 * .40 + kopuk2 * .34, 0., .54));
    col = mix(col, K_KUM * .86, smoothstep(.50, .74, kiyi) * 0.34);
  }

  col += vec3(0.0378, 0.0315, 0.0268) * clamp(vW.y*2.,-1.,1.);

  // 4) Dalga yüzey parıltısı (%45 sabitlenmiş)
  vec3 v=normalize(cam-vW);
  vec2 w1=texture2D(uNoise,p*.016+vec2(t*.015,-t*.010)).ba*2.-1.;
  vec2 w2=texture2D(uNoise,p*.029+vec2(-t*.012,t*.014)).ba*2.-1.;
  vec2 mikro=(w1*.58+w2*.42);
  vec3 nn=normalize(vN+vec3(mikro.x,0.,mikro.y)*0.296+vec3(n3-.5,0.,b2-.5)*.14);

  float dalgaIsik=clamp(dot(nn,sun)-dot(vN,sun),-.22,.22);
  col += K_DALGA_SIRT * dalgaIsik * 1.575 * (1.0 - disGolge * 0.65);

  float spD=max(1e-4,dot(reflect(-sun,nn),v));
  float spec=pow(spD, 46.9);
  vec3 gn=normalize(vN+vec3(w1.x-w2.y,0.,w1.y+w2.x)*.34);
  float glD=max(1e-4,dot(reflect(-sun,gn),v));
  float glint=pow(glD, 115.25);
  float yakamozAlan = (1.0 - disGolge * 0.85) * (0.7975 + 0.3825 * sagUfukPay);
  col += (spec * 0.1685 + glint * 0.296) * K_PARILTI * yakamozAlan;

  // 5) Radyal görüş sınırı sisi
  float uzak=length(p-uOyuncu)+(b-.5)*32.0;
  float sisIc=smoothstep(uSisBas-38.0,uSisBit,uzak);
  float sisK=smoothstep(uSisBas,uSisBit+12.0,uzak);
  if(sisIc>.001){
    float bulutSis=.86+.14*b;
    float sisYum=sisK*sisK*(3.0-2.0*sisK);
    float sisOran=clamp(sisIc*.12+sisYum*.74,0.,.86);
    vec3 ufukSis = uSisRenk + K_GUNES_YANSIMA * (0.099 * sagUfukPay);
    col=mix(col, ufukSis * bulutSis, sisOran);
  }
  gl_FragColor=vec4(clamp(col, 0.0, 1.0), 1.);
}`
  });
  OM.depthWrite = false;
  const deniz = new THREE.Mesh(OG, OM);
  deniz.renderOrder = -2;
  S.add(deniz);

  // AOI atmosferik çevre sisi perdesi (deniz.js ile birebir uyumlu, %45 su tonuna sabitlenmiş)
  const sisGeo = new THREE.RingGeometry(52, 680, 64, 1);
  sisGeo.rotateX(-Math.PI / 2);
  const gunesXZ = new THREE.Vector2(GUNES.x, GUNES.z).normalize();
  const sisUniform = {
    t: { value: 0 },
    uOyuncu: { value: new THREE.Vector2(0, 0) },
    uSisBas: { value: 195 },
    uSisBit: { value: 300 },
    uRenk: { value: firinliUstSis.clone() },
    uGunesXZ: { value: gunesXZ },
    uVurguRenk: { value: new THREE.Color(0xffe0b5) },
    uNoise: { value: gurultuDoku }
  };
  const sisMat = new THREE.ShaderMaterial({
    uniforms: sisUniform,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float t;uniform vec2 uOyuncu;uniform float uSisBas;uniform float uSisBit;uniform vec3 uRenk;uniform vec2 uGunesXZ;uniform vec3 uVurguRenk;
uniform sampler2D uNoise;varying vec3 vW;
float vnT(vec2 p){return texture2D(uNoise,p*.0625).r;}
void main(){
  vec2 d=vW.xz-uOyuncu;
  float dist=length(d);
  if(dist<uSisBas-78.0) discard;
  vec2 p=vW.xz;
  float n1=vnT(p*.0095+vec2(t*.036,-t*.022));
  float n2=vnT(p*.022-vec2(t*.026,t*.031));
  float n3=vnT(p*.048+vec2(t*.018,t*.014));
  float bulutAlt=n1*.62+n2*.38;
  float bulutUst=n2*.58+n3*.42;
  float bulut=bulutAlt*.64+bulutUst*.36;
  float r=dist+(n1-.5)*44.0+(n2-.5)*20.0;
  float k1=smoothstep(uSisBas-38.0,uSisBit,r);
  float k2=smoothstep(uSisBas,uSisBit,r);
  float k2Yum=k2*k2*(3.0-2.0*k2);
  float k3=smoothstep(uSisBit-14.0,uSisBit+26.0,r);
  float k3Yum=k3*k3*(3.0-2.0*k3);
  float a=clamp(k1*(.07+.07*bulutUst)+k2Yum*(.30+.42*bulut)+k3Yum*(.26+.16*bulutAlt),0.,.96);
  if(a<.003) discard;
  float gunesYonu=dot(d/max(1.0,dist),uGunesXZ)*.5+.5;
  vec3 col=mix(uRenk*.85,uRenk*1.07,bulut);
  col=mix(col,uVurguRenk,gunesYonu*(.08+.10*bulutUst)*(1.0-k3Yum*.45));
  gl_FragColor=vec4(col,a);
}`,
    transparent: true,
    depthWrite: false,
    depthTest: false
  });
  const sisPerde = new THREE.Mesh(sisGeo, sisMat);
  sisPerde.position.y = 26;
  sisPerde.renderOrder = 7;
  sisPerde.frustumCulled = false;
  S.add(sisPerde);

  // Gemi gölgesini suya düşüren standart düzlem (orijinal gündüz sahne ışığının gölgesini alır!)
  const golgeMat = new THREE.ShadowMaterial({ color: grafikAyarAl().suGolgeRenk ?? 0x052836, opacity: 0.48, depthWrite: false });
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), golgeMat);
  golge.rotation.x = -Math.PI / 2;
  golge.receiveShadow = true;
  golge.position.y = 0.42;
  S.add(golge);

  grafikProfilDinle((profil, cfg) => {
    U.uV3.value = profil === 'v3' ? 1.0 : 0.0;
    golgeMat.color.setHex(cfg.suGolgeRenk ?? 0x000000);
  });

  return {
    mesh: deniz,
    sisPerde,
    golge,
    firinliBazDoku,
    gorunurAyarla(acik) {
      deniz.visible = acik;
      sisPerde.visible = acik;
      golge.visible = acik;
    },
    adaMaskesi(i, kiyi, x, z, en, boy, ayna) {
      if (i < 0 || i >= ADA_SAYISI) return;
      const a = adaKayit[i];
      a.kiyi = kiyi || bosDoku; a.x = x; a.z = z; a.en = en; a.boy = boy; a.ayna = ayna ? 1 : 0;
      a.aktif = !!(kiyi && kiyi !== bosDoku && Math.abs(x) < 5e4 && Math.abs(z) < 5e4);
      _maskeKirli = true;
      if (i < GPU_ADA && _sonSecX > 1e8) {
        U['mk' + i].value = a.kiyi; U.ac.value[i].set(x, z); U.ab.value[i].set(en, boy, a.ayna);
      }
    },
    adaMaskesiSil(i) {
      if (i < 0 || i >= ADA_SAYISI) return;
      const a = adaKayit[i];
      a.kiyi = bosDoku; a.x = 9e4; a.z = 9e4; a.aktif = false;
      _maskeKirli = true;
    },
    guncelle(t, kamera, x, z, sisBas = 195, sisBit = 300) {
      if (_maskeKirli || Math.abs(x - _sonSecX) > 28 || Math.abs(z - _sonSecZ) > 28) {
        _enYakinAdalariBagla(x, z);
      }
      const k = 920 / 88;
      deniz.position.set(Math.round(x / k) * k, 0, Math.round(z / k) * k);
      U.t.value = t;
      U.cam.value.copy(kamera.position);
      U.uOyuncu.value.set(x, z);
      U.uSisBas.value = sisBas;
      U.uSisBit.value = sisBit;
      sisUniform.t.value = t;
      sisUniform.uOyuncu.value.set(x, z);
      sisUniform.uSisBas.value = sisBas;
      sisUniform.uSisBit.value = sisBit;
      sisPerde.position.set(x, 26, z);
      golge.position.set(x, 0.42, z);
    }
  };
}
