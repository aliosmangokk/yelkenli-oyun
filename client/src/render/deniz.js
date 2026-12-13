import * as THREE from 'three';
import { GUNES, KAMERA_SAG, KAMERA_YUKARI, SIS } from './sahne.js';

// 2.5D deniz + AOI Görüş Sınırı & Atmosferik Ufuk Sisi (ekran dışı bölgeler yumuşak deniz sisine karışır).
// Kıyı geçişi: her ada görselinin bulanık siluet maskesi zemine eşlenir → sığlık ve kum, adanın gerçek şeklini izler.
export const ADA_SAYISI = 12; // 4K ada kıyı maskesi tavanı (Map 1 Unutulmuşlar 12 ada · Map 2 & 3 6 ada)
const dalgaGLSL = `float h(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}`;
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1); bosDoku.needsUpdate = true;

export function denizKur(S) {
  // 920×920 (88×88) → aynı dalga çözünürlüğü (~10.4m/hücre), %60 daha az üçgen/vertex, sıfır görsel kayıp!
  const OG = new THREE.PlaneGeometry(920, 920, 88, 88); OG.rotateX(-Math.PI / 2);
  const U = {
    t: { value: 0 }, cam: { value: new THREE.Vector3() }, sun: { value: GUNES },
    kSag: { value: KAMERA_SAG }, kYuk: { value: KAMERA_YUKARI },
    uOyuncu: { value: new THREE.Vector2(0, 0) },
    uSisBas: { value: 195 },
    uSisBit: { value: 300 },
    uSisRenk: { value: SIS.clone().lerp(new THREE.Color(0x9ce8ec), 0.36) },
    ac: { value: Array.from({ length: ADA_SAYISI }, () => new THREE.Vector2(9e4, 9e4)) }, ab: { value: Array.from({ length: ADA_SAYISI }, () => new THREE.Vector3(1, 1, 0)) }
  };
  for (let i = 0; i < ADA_SAYISI; i++) U['mk' + i] = { value: bosDoku };
  const OM = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `uniform float t;varying vec3 vW;varying vec3 vN;${dalgaGLSL}
void main(){vec4 w=modelMatrix*vec4(position,1.);w.y=h(w.xz);float e=.6;
vN=normalize(vec3(h(w.xz-vec2(e,0.))-h(w.xz+vec2(e,0.)),2.*e,h(w.xz-vec2(0.,e))-h(w.xz+vec2(0.,e))));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float t;uniform vec3 cam;uniform vec3 sun;uniform vec3 kSag;uniform vec3 kYuk;
uniform vec2 uOyuncu;uniform float uSisBas;uniform float uSisBit;uniform vec3 uSisRenk;
uniform vec2 ac[${ADA_SAYISI}];uniform vec3 ab[${ADA_SAYISI}];
${Array.from({ length: ADA_SAYISI }, (_, i) => `uniform sampler2D mk${i};`).join('')}
varying vec3 vW;varying vec3 vN;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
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
vec4 mg=vec4(0.);${Array.from({ length: ADA_SAYISI }, (_, i) => `mg=max(mg,adaOrnekCift(mk${i},p,pg,ac[${i}],ab[${i}]));`).join('')}
vec3 m=mg.rgb;
float adaGolge=mg.a;
float raf=m.r,kum=m.g,kiyi=m.b;
float b=fbm(p*.009+vec2(t*.006,0.)),b2=vn(p*.03-vec2(0.,t*.01)),n3=vn(p*1.4-vec2(t*.18,t*.05));
vec3 col;vec3 kumRenk=vec3(.90,.85,.66);float parilti=.065;
// Adaların kıyı turkuazıyla %100 uyumlu tropikal Karayip-turkuaz açık deniz paleti (#0f758a ↔ #21919e)
col=mix(vec3(.06,.46,.54),vec3(.13,.57,.62),smoothstep(.28,.72,b));
vec2 cq=p*.13+vec2(t*.11,t*.07);
float fc1=fbm(cq),fc2=vn(cq*1.3+5.);
float ca1=max(1e-4,1.-abs(sin(fc1*7.+t*.4))), ca2=max(1e-4,1.-abs(sin(fc2*7.-t*.3)));
float ca=pow(ca1,8.)+pow(ca2,8.);
col+=vec3(.11,.19,.18)*ca*.34;
col*=.97+.05*n3;
// 1) Adanın kıyı turkuazına sıfır dikişle bağlanan geniş tropikal sığlık geçişi
if(raf>.006){
  vec3 sigRenk=vec3(.19,.66,.65);
  float r1=pow(max(1e-4,smoothstep(0.,.60,raf)),1.15), r2=smoothstep(.05,.62,kum);
  vec3 dipKum=kumRenk*(.88+.24*vn(p*.22))*(.95+.05*sin(dot(p,vec2(.33,.21))+b*5.));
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
  float nefes=sin(t*1.45+vn(p*.12)*4.5)*.045;
  float kDalga=kiyi+nefes;
  float disBant=smoothstep(.04,.18,kDalga)*(1.-smoothstep(.28,.46,kDalga));
  float icBant=smoothstep(.26,.40,kDalga)*(1.-smoothstep(.54,.70,kDalga));
  float kopukDesen=smoothstep(.26,.66,vn(p*.42+vec2(t*.09,-t*.04)));
  float kopuk1=disBant*(.55+.45*sin(t*1.8-kDalga*22.+vn(p*.32)*5.))*kopukDesen;
  float kopuk2=icBant*(.65+.35*cos(t*1.5-kDalga*16.+vn(p*.28)*4.))*(.55+.45*kopukDesen);
  col=mix(col,vec3(.94,.99,1.),clamp(kopuk1*.44+kopuk2*.38,0.,.68));
  // Islak kıyı kumu geçişi
  col=mix(col,kumRenk*.88,smoothstep(.46,.70,kiyi)*.55);
}
col+=vec3(.04)*clamp(vW.y*2.,-1.,1.);
vec3 v=normalize(cam-vW);vec3 nn=normalize(vN+vec3(n3-.5,0.,b2-.5)*.28);
float spD=max(1e-4,dot(reflect(-sun,nn),v));
float spec=pow(spD,58.);
float g1=vn(p*.82+vec2(t*.36,-t*.22))-.5,g2=vn(p*.90-vec2(t*.25,t*.30))-.5;
float glD=max(1e-4,dot(reflect(-sun,normalize(vN+vec3(g1,0.,g2)*.52)),v));
float glint=pow(glD,120.);
col+=(spec*.095+glint*.20)*vec3(1.,.97,.89);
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
    uVurguRenk: { value: new THREE.Color(0xfff2d6) }
  };
  const sisMat = new THREE.ShaderMaterial({
    uniforms: sisUniform,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float t;uniform vec2 uOyuncu;uniform float uSisBas;uniform float uSisBit;uniform vec3 uRenk;uniform vec2 uGunesXZ;uniform vec3 uVurguRenk;
varying vec3 vW;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
void main(){
  vec2 d=vW.xz-uOyuncu;
  float dist=length(d);
  if(dist<uSisBas-78.0) discard;
  vec2 p=vW.xz;
  // 2 farklı hız ve yönde akan organik atmosferik sis katmanı (alt yoğun sis + üst ince rüzgâr tülü)
  float n1=vn(p*.0095+vec2(t*.036,-t*.022));
  float n2=vn(p*.022-vec2(t*.026,t*.031));
  float n3=vn(p*.048+vec2(t*.018,t*.014));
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

  // Gerçek 3D gemi & yelken gölgelerini suya düşüren saydam düzlem (sinematik 3D derinlik!)
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.ShadowMaterial({ opacity: .52, depthWrite: false }));
  golge.rotation.x = -Math.PI / 2; golge.receiveShadow = true; golge.position.y = .42; S.add(golge);

  return {
    adaMaskesi(i, kiyi, x, z, en, boy, ayna) { U['mk' + i].value = kiyi; U.ac.value[i].set(x, z); U.ab.value[i].set(en, boy, ayna ? 1 : 0); },
    adaMaskesiSil(i) { U['mk' + i].value = bosDoku; U.ac.value[i].set(9e4, 9e4); },
    guncelle(t, kamera, x, z, sisBas = 195, sisBit = 300, ortam = null) {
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
    }
  };
}
