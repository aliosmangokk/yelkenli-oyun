import * as THREE from 'three';
import { GUNES, KAMERA_SAG, KAMERA_YUKARI, SIS } from './sahne.js';
import { grafikAyarAl, grafikProfilAl, grafikProfilDinle, gurultuDokusuAl } from './grafikProfil.js';

// 2.5D deniz + AOI Görüş Sınırı & Atmosferik Ufuk Sisi (ekran dışı bölgeler yumuşak deniz sisine karışır).
// Kıyı geçişi: her ada görselinin bulanık siluet maskesi zemine eşlenir → sığlık ve kum, adanın gerçek şeklini izler.
export const ADA_SAYISI = 12; // 4K ada kıyı maskesi tavanı (Map 1 Unutulmuşlar 12 ada · Map 2 & 3 6 ada)
const GPU_ADA = 6; // Ekranda aynı anda en fazla 6 en yakın ada maskesi GPU'ya bağlanır (12→6: %50 daha az döngü, 0 görsel kayıp)
const dalgaGLSL = `float h(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}`;
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1); bosDoku.needsUpdate = true;

export function denizKur(S) {
  const gurultuDoku = gurultuDokusuAl();
  // 920×920 (88×88) → aynı dalga çözünürlüğü (~10.4m/hücre), %60 daha az üçgen/vertex, sıfır görsel kayıp!
  const OG = new THREE.PlaneGeometry(920, 920, 88, 88); OG.rotateX(-Math.PI / 2);
  const U = {
    t: { value: 0 }, cam: { value: new THREE.Vector3() }, sun: { value: GUNES },
    kSag: { value: KAMERA_SAG }, kYuk: { value: KAMERA_YUKARI },
    uOyuncu: { value: new THREE.Vector2(0, 0) },
    uSisBas: { value: 195 },
    uSisBit: { value: 300 },
    uSisRenk: { value: SIS.clone().lerp(new THREE.Color(0x9ce8ec), 0.36) },
    uNoise: { value: gurultuDoku },
    uV3: { value: grafikProfilAl() === 'v3' ? 1.0 : 0.0 },
    uDoku: { value: grafikAyarAl().denizNoiseDoku ? 1.0 : 0.0 }, // V4: V2 görünümü + doku gürültüsü
    ac: { value: Array.from({ length: GPU_ADA }, () => new THREE.Vector2(9e4, 9e4)) },
    ab: { value: Array.from({ length: GPU_ADA }, () => new THREE.Vector3(1, 1, 0)) }
  };
  for (let i = 0; i < GPU_ADA; i++) U['mk' + i] = { value: bosDoku };

  // 12 ada kaydı CPU'da tutulur; karede oyuncuya en yakın 6 ada Zero-GC olarak GPU slotlarına bağlanır.
  const adaKayit = Array.from({ length: ADA_SAYISI }, () => ({ kiyi: bosDoku, x: 9e4, z: 9e4, en: 1, boy: 1, ayna: 0, aktif: false }));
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
      // En büyük mesafeli slotu bulup daha yakınsa değiştir (Zero-GC insertion)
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
void main(){vec4 w=modelMatrix*vec4(position,1.);
// V4: denizin ana renk deseni (en ince dalga boyu 27 m) aynı formülle 10 m'lik köşelerde hesaplanır
vB=(uDoku>.5&&uV3<.5)?fbm(w.xz*.009+vec2(t*.006,0.)):0.;
w.y=h(w.xz);float e=.6;
vN=normalize(vec3(h(w.xz-vec2(e,0.))-h(w.xz+vec2(e,0.)),2.*e,h(w.xz-vec2(0.,e))-h(w.xz+vec2(0.,e))));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float t;uniform vec3 cam;uniform vec3 sun;uniform vec3 kSag;uniform vec3 kYuk;
uniform vec2 uOyuncu;uniform float uSisBas;uniform float uSisBit;uniform vec3 uSisRenk;
uniform sampler2D uNoise;uniform float uV3;uniform float uDoku;
uniform vec2 ac[${GPU_ADA}];uniform vec3 ab[${GPU_ADA}];
${Array.from({ length: GPU_ADA }, (_, i) => `uniform sampler2D mk${i};`).join('')}
varying vec3 vW;varying vec3 vN;varying float vB;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
// V3: 256x256 periyodik doku okuması (R=vn, G=fbm, BA=mikrodalga eğim) — 44 sin() yerine 1 doku erişimi!
float vnT(vec2 p){return texture2D(uNoise,p*.0625).r;}
float fbmT(vec2 p){return texture2D(uNoise,p*.0625).g;}
vec2 adaUV(vec2 p,vec2 c,vec3 b){vec3 d=vec3(p.x-c.x,0.,p.y-c.y);vec2 uv=vec2(dot(d,kSag)/b.x+.5,dot(d,kYuk)/b.y+.5);if(b.z>.5)uv.x=1.-uv.x;return uv;}
// Tek geçişli birleşik ada maskesi + gölge örneklemesi: açık deniz piksellerinde AABB sayısını yarıya indirir!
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
void main(){vec2 p=vW.xz;
vec2 gKay=-normalize(sun.xz)*9.5;
vec2 pg=p-gKay;
vec4 mg=vec4(0.);${Array.from({ length: GPU_ADA }, (_, i) => `mg=max(mg,adaOrnekCift(mk${i},p,pg,ac[${i}],ab[${i}]));`).join('')}
vec3 m=mg.rgb;
float adaGolge=mg.a;
float raf=m.r,kum=m.g,kiyi=m.b;
bool v3=uV3>.5;
bool tx=v3||uDoku>.5;
float b=v3?fbmT(p*.009+vec2(t*.006,0.)):(tx?vB:fbm(p*.009+vec2(t*.006,0.)));
float b2=tx?vnT(p*.03-vec2(0.,t*.01)):vn(p*.03-vec2(0.,t*.01));
float n3=tx?vnT(p*1.4-vec2(t*.18,t*.05)):vn(p*1.4-vec2(t*.18,t*.05));
vec3 col;vec3 kumRenk=vec3(.90,.85,.66);
// Adaların kıyı turkuazıyla %100 uyumlu tropikal Karayip-turkuaz açık deniz paleti (#0f758a ↔ #21919e)
col=mix(vec3(.06,.46,.54),vec3(.13,.57,.62),smoothstep(.28,.72,b));
float ca;
if(v3){
  // V3: Pürüzsüz analitik güneş kaustiği (8-bit doku halka/kare artefaktı 0, çok hızlı & kristal!)
  vec2 c1=p*.16+vec2(t*.26,t*.18);
  vec2 c2=vec2(p.x*.11-p.y*.13,p.x*.13+p.y*.11)+vec2(-t*.21,t*.15);
  float w1=sin(c1.x+sin(c1.y*1.25+t*.55)*.95)*sin(c1.y+cos(c1.x*.9-t*.45)*.95);
  float w2=sin(c2.x+cos(c2.y*1.15-t*.48)*.90)*sin(c2.y+sin(c2.x*1.05+t*.40)*.90);
  ca=pow(max(0.,1.-abs(w1*1.45)),6.)*.55+pow(max(0.,1.-abs(w2*1.45)),6.)*.45;
  col+=vec3(.10,.18,.17)*ca*.34;
}else{
  vec2 cq=p*.13+vec2(t*.11,t*.07);
  float fc1=tx?fbmT(cq):fbm(cq),fc2=tx?vnT(cq*1.3+5.):vn(cq*1.3+5.);
  float ca1=max(1e-4,1.-abs(sin(fc1*7.+t*.4))), ca2=max(1e-4,1.-abs(sin(fc2*7.-t*.3)));
  ca=pow(ca1,8.)+pow(ca2,8.);
  col+=vec3(.11,.19,.18)*ca*.34;
}
col*=.97+.05*n3;
// 1) Adanın kıyı turkuazına sıfır dikişle bağlanan geniş tropikal sığlık geçişi
if(raf>.006){
  vec3 sigRenk=vec3(.19,.66,.65);
  float r1=pow(max(1e-4,smoothstep(0.,.60,raf)),1.15), r2=smoothstep(.05,.62,kum);
  float dipN=tx?vnT(p*.22):vn(p*.22);
  vec3 dipKum=kumRenk*(.88+.24*dipN)*(.95+.05*sin(dot(p,vec2(.33,.21))+b*5.));
  vec3 sigSu=mix(sigRenk,dipKum*vec3(.74,1.,.94),pow(max(1e-4,r2),1.25)*.78);
  col=mix(col,sigSu,r1*.90);
  col+=vec3(.14,.23,.20)*ca*r1*.34;
}
// 2) Yumuşak tropikal derinlik gölgesi (kıyı etrafında koyu çerçeve yapmaz!)
float disGolge=smoothstep(.16,.72,adaGolge)*(1.-smoothstep(.40,.74,kiyi));
if(disGolge>.005){
  col=mix(col,vec3(.04,.28,.35),disGolge*.16);
}
// 3) Kıyıyla uyumlu yumuşak nefes alan beyaz köpük şeridi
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
  col=mix(col,vec3(.94,.99,1.),clamp(kopuk1*.44+kopuk2*.38,0.,.68));
  // Islak kıyı kumu geçişi
  col=mix(col,kumRenk*.88,smoothstep(.46,.70,kiyi)*.55);
}
col+=vec3(.04)*clamp(vW.y*2.,-1.,1.);
vec3 v=normalize(cam-vW);
if(v3){
  // V3: Çift yönlü akan mikrodalga normal haritası → 2K ekranda piksellenmeyen kristal güneş parıltısı & hacimli su kıpırtısı
  vec2 w1=texture2D(uNoise,p*.016+vec2(t*.015,-t*.010)).ba*2.-1.;
  vec2 w2=texture2D(uNoise,p*.029+vec2(-t*.012,t*.014)).ba*2.-1.;
  vec2 mikro=(w1*.58+w2*.42);
  vec3 nn=normalize(vN+vec3(mikro.x,0.,mikro.y)*.26+vec3(n3-.5,0.,b2-.5)*.14);
  // İnce dalga sırtı ışık/gölge hacmi (tropikal renk paletini bozmadan derinlik)
  float dalgaIsik=clamp(dot(nn,sun)-dot(vN,sun),-.18,.18);
  col+=vec3(.05,.13,.14)*dalgaIsik*1.35;
  float spD=max(1e-4,dot(reflect(-sun,nn),v));
  float spec=pow(spD,64.);
  vec3 gn=normalize(vN+vec3(w1.x-w2.y,0.,w1.y+w2.x)*.34);
  float glD=max(1e-4,dot(reflect(-sun,gn),v));
  float glint=pow(glD,140.);
  col+=(spec*.11+glint*.26)*vec3(1.,.98,.91);
}else{
  vec3 nn=normalize(vN+vec3(n3-.5,0.,b2-.5)*.28);
  float spD=max(1e-4,dot(reflect(-sun,nn),v));
  float spec=pow(spD,58.);
  float g1=(tx?vnT(p*.82+vec2(t*.36,-t*.22)):vn(p*.82+vec2(t*.36,-t*.22)))-.5,g2=(tx?vnT(p*.90-vec2(t*.25,t*.30)):vn(p*.90-vec2(t*.25,t*.30)))-.5;
  float glD=max(1e-4,dot(reflect(-sun,normalize(vN+vec3(g1,0.,g2)*.52)),v));
  float glint=pow(glD,120.);
  col+=(spec*.095+glint*.20)*vec3(1.,.97,.89);
}
// Radyal ufuk & görüş sınırı sisi: üst sis perdesiyle uyumlu organik derinlik geçişi
float uzak=length(p-uOyuncu)+(b-.5)*32.0;
float sisIc=smoothstep(uSisBas-38.0,uSisBit,uzak);
float sisK=smoothstep(uSisBas,uSisBit+12.0,uzak);
if(sisIc>.001){
  float bulutSis=.86+.14*b;
  float sisYum=sisK*sisK*(3.0-2.0*sisK);
  float sisOran=clamp(sisIc*.12+sisYum*.74,0.,.86);
  col=mix(col,uSisRenk*bulutSis,sisOran);
}
gl_FragColor=vec4(col,1.);}`
  });
  OM.depthWrite = false;
  const deniz = new THREE.Mesh(OG, OM); deniz.renderOrder = -2; S.add(deniz);

  // Ekran/AOI çevresinde adaları ve gemileri 3 katmanlı yumuşak derinlik sisine eriten sinematik atmosferik perde (y = 26, 0 ek draw call!)
  // İç yarıçap 52m: Tipi fırtınasında görüş daraldığında keskin geometri kenarı oluşmaz, organik sis dalgalanır!
  const sisGeo = new THREE.RingGeometry(52, 680, 64, 1); sisGeo.rotateX(-Math.PI / 2);
  const gunesXZ = new THREE.Vector2(GUNES.x, GUNES.z).normalize();
  const sisUniform = {
    t: { value: 0 },
    uOyuncu: { value: new THREE.Vector2(0, 0) },
    uSisBas: { value: 195 },
    uSisBit: { value: 300 },
    uRenk: { value: SIS.clone().lerp(new THREE.Color(0xdcf5fa), 0.42) },
    uGunesXZ: { value: gunesXZ },
    uVurguRenk: { value: new THREE.Color(0xfff2d6) },
    uNoise: { value: gurultuDoku },
    uV3: { value: grafikProfilAl() === 'v3' ? 1.0 : 0.0 },
    uDoku: { value: grafikAyarAl().sisNoiseDoku ? 1.0 : 0.0 },
    uSisOpt: { value: grafikAyarAl().sisNoiseDoku ? 1.0 : 0.0 }
  };
  const sisMat = new THREE.ShaderMaterial({
    uniforms: sisUniform,
    vertexShader: `uniform float uSisBas;uniform float uSisOpt;varying vec3 vW; void main(){ vec3 pos=position; if(uSisOpt>0.5){ float r0=length(pos.xz); if(r0>0.001&&r0<60.0){ float rYeni=max(52.0,uSisBas-82.0); pos.xz*=(rYeni/r0); } } vec4 w=modelMatrix*vec4(pos,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float t;uniform vec2 uOyuncu;uniform float uSisBas;uniform float uSisBit;uniform vec3 uRenk;uniform vec2 uGunesXZ;uniform vec3 uVurguRenk;
uniform sampler2D uNoise;uniform float uV3;uniform float uDoku;
varying vec3 vW;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float vnT(vec2 p){return texture2D(uNoise,p*.0625).r;}
void main(){
  vec2 d=vW.xz-uOyuncu;
  float dist=length(d);
  if(dist<uSisBas-78.0) discard;
  vec2 p=vW.xz;
  bool v3=uV3>.5||uDoku>.5;
  // 2 farklı hız ve yönde akan organik atmosferik sis katmanı (alt yoğun sis + üst ince rüzgâr tülü)
  float n1=v3?vnT(p*.0095+vec2(t*.036,-t*.022)):vn(p*.0095+vec2(t*.036,-t*.022));
  float n2=v3?vnT(p*.022-vec2(t*.026,t*.031)):vn(p*.022-vec2(t*.026,t*.031));
  float n3=v3?vnT(p*.048+vec2(t*.018,t*.014)):vn(p*.048+vec2(t*.018,t*.014));
  float bulutAlt=n1*.62+n2*.38;
  float bulutUst=n2*.58+n3*.42;
  float bulut=bulutAlt*.64+bulutUst*.36;
  // Organik kıvrımlı mesafe
  float r=dist+(n1-.5)*44.0+(n2-.5)*20.0;
  // Katman 1: İnce hava perspektifi (uzak adalar ve gemiler yumuşak derinliğe girer, merkez %100 net!)
  float k1=smoothstep(uSisBas-38.0,uSisBit,r);
  // Katman 2: Orta sinematik akan bulut perdesi
  float k2=smoothstep(uSisBas,uSisBit,r);
  float k2Yum=k2*k2*(3.0-2.0*k2);
  // Katman 3: Kusursuz dış erime (animYaricap sınırından önce 0 pop-in!)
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

  // Harita & hava durumuna uyumlu Zero-GC atmosfer sis paletleri
  const _tropikSis = SIS.clone().lerp(new THREE.Color(0xdcf5fa), 0.42);
  const _tropikYagmurSis = new THREE.Color(0x5e9aa6);
  const _kuzeySis = new THREE.Color(0xb6dae8);
  const _kuzeyTipiSis = new THREE.Color(0xd2e9f5);
  const _tropikSuSis = SIS.clone().lerp(new THREE.Color(0x9ce8ec), 0.36);
  const _tropikYagmurSu = new THREE.Color(0x4a8290);
  const _kuzeySuSis = new THREE.Color(0x88b8cc);
  const _kuzeyTipiSu = new THREE.Color(0xb6d6e6);
  const _tropikVurgu = new THREE.Color(0xfff2d6);
  const _kuzeyVurgu = new THREE.Color(0xe6f6ff);
  const _hedefSis = new THREE.Color();
  const _hedefSuSis = new THREE.Color();

  // Gerçek 3D gemi & yelken gölgelerini suya düşüren saydam düzlem (V3: siyah yerine derin lagün tonu!)
  const golgeMat = new THREE.ShadowMaterial({ color: grafikAyarAl().suGolgeRenk ?? 0x052836, opacity: .52, depthWrite: false });
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), golgeMat);
  golge.rotation.x = -Math.PI / 2; golge.receiveShadow = true; golge.position.y = .42; S.add(golge);

  grafikProfilDinle((profil, cfg) => {
    const v3Val = profil === 'v3' ? 1.0 : 0.0;
    U.uV3.value = v3Val;
    sisUniform.uV3.value = v3Val;
    sisUniform.uDoku.value = cfg.sisNoiseDoku ? 1.0 : 0.0;
    sisUniform.uSisOpt.value = cfg.sisNoiseDoku ? 1.0 : 0.0;
    U.uDoku.value = cfg.denizNoiseDoku ? 1.0 : 0.0; // V4: yalnız ince deniz detayları dokudan
    golgeMat.color.setHex(cfg.suGolgeRenk ?? 0x000000);
  });

  return {
    gorunurAyarla(gorunur) {
      const g = !!gorunur;
      deniz.visible = g;
      sisPerde.visible = g;
      golge.visible = g;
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
    guncelle(t, kamera, x, z, sisBas = 195, sisBit = 300, ortam = null) {
      if (_maskeKirli || Math.abs(x - _sonSecX) > 28 || Math.abs(z - _sonSecZ) > 28) {
        _enYakinAdalariBagla(x, z);
      }
      const k = 920 / 88; deniz.position.set(Math.round(x / k) * k, 0, Math.round(z / k) * k);
      U.t.value = t; U.cam.value.copy(kamera.position);
      U.uOyuncu.value.set(x, z); U.uSisBas.value = sisBas; U.uSisBit.value = sisBit;
      sisUniform.t.value = t; sisUniform.uOyuncu.value.set(x, z); sisUniform.uSisBas.value = sisBas; sisUniform.uSisBit.value = sisBit;
      if (ortam) {
        const renkK = 1 - Math.exp(-3.2 * Math.min(0.05, ortam.dt || 0.016));
        if (ortam.map2Mi) {
          _hedefSis.copy(ortam.tipiAktif ? _kuzeyTipiSis : _kuzeySis);
          _hedefSuSis.copy(ortam.tipiAktif ? _kuzeyTipiSu : _kuzeySuSis);
          sisUniform.uVurguRenk.value.lerp(_kuzeyVurgu, renkK);
        } else {
          const yag = Math.max(0, Math.min(1, ortam.yagmurSis || 0));
          _hedefSis.copy(_tropikSis).lerp(_tropikYagmurSis, yag * 0.68);
          _hedefSuSis.copy(_tropikSuSis).lerp(_tropikYagmurSu, yag * 0.65);
          sisUniform.uVurguRenk.value.lerp(_tropikVurgu, renkK);
        }
        sisUniform.uRenk.value.lerp(_hedefSis, renkK);
        U.uSisRenk.value.lerp(_hedefSuSis, renkK);
      }
      sisPerde.position.set(x, 26, z);
      golge.position.set(x, .42, z);
    },
    sil() {
      S.remove(deniz, sisPerde, golge);
      OG.dispose(); OM.dispose();
      sisGeo.dispose(); sisMat.dispose();
      golge.geometry.dispose(); golgeMat.dispose();
    }
  };
}
