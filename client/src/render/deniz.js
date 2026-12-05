import * as THREE from 'three';
import { GUNES, KAMERA_SAG, KAMERA_YUKARI, SIS } from './sahne.js';

// 2.5D deniz + AOI Görüş Sınırı & Atmosferik Ufuk Sisi (ekran dışı bölgeler yumuşak deniz sisine karışır).
// Kıyı geçişi: her ada görselinin bulanık siluet maskesi zemine eşlenir → sığlık ve kum, adanın gerçek şeklini izler.
export const ADA_SAYISI = 10; // 3.04× Dev Kale Limanı + 9 sinematik korsan/kale adası kıyı maskesi!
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
    uSisRenk: { value: SIS.clone().lerp(new THREE.Color(0xcceef4), 0.28) },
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
// Hızlı AABB ön-eleme: açık deniz piksellerinde 20 ada maskesi doku okumasını tamamen atlar (0 görsel fark, dev GPU kazancı!)
vec3 adaOrnek(sampler2D tx,vec2 p,vec2 c,vec3 b){
  vec2 d=abs(p-c);
  float r=max(b.x,b.y)*.72;
  if(d.x>r||d.y>r)return vec3(0.);
  vec2 uv=adaUV(p,c,b);
  return (uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)?vec3(0.):texture2D(tx,uv).rgb;
}
void main(){vec2 p=vW.xz;
vec3 m=vec3(0.);${Array.from({ length: ADA_SAYISI }, (_, i) => `m=max(m,adaOrnek(mk${i},p,ac[${i}],ab[${i}]));`).join('')}
// Güneşin ters yönüne düşen yumuşak derin ada su gölgesi + kıyı temas AO'su (sıfır ekstra doku!)
vec2 gKay=-normalize(sun.xz)*9.5;
vec2 pg=p-gKay;
float adaGolge=0.;${Array.from({ length: ADA_SAYISI }, (_, i) => `adaGolge=max(adaGolge,adaOrnek(mk${i},pg,ac[${i}],ab[${i}]).g);`).join('')}
float raf=m.r,kum=m.g,kiyi=m.b;
float b=fbm(p*.009+vec2(t*.006,0.)),b2=vn(p*.03-vec2(0.,t*.01)),n3=vn(p*1.4-vec2(t*.18,t*.05));
vec3 col;vec3 kumRenk=vec3(.88,.84,.65);float parilti=.065;
col=mix(vec3(.09,.39,.51),vec3(.15,.51,.60),smoothstep(.3,.7,b));
vec2 cq=p*.13+vec2(t*.11,t*.07);
float fc1=fbm(cq),fc2=vn(cq*1.3+5.);
float ca=pow(1.-abs(sin(fc1*7.+t*.4)),8.)+pow(1.-abs(sin(fc2*7.-t*.3)),8.);
col+=vec3(.13,.18,.17)*ca*.40;
col*=.97+.05*n3;
// 1) Canlı Sığ Su & Turkuaz Kıyı Geçişi (geniş turkuaz resif + ışıldayan dip kumu)
if(raf>.008){
  vec3 sigRenk=vec3(.16,.66,.68);
  float r1=pow(smoothstep(0.,.52,raf),1.45), r2=smoothstep(.04,.58,kum);
  vec3 dipKum=kumRenk*(.86+.28*vn(p*.22))*(.94+.06*sin(dot(p,vec2(.33,.21))+b*5.));
  vec3 sigSu=mix(sigRenk,dipKum*vec3(.76,1.,.96),pow(r2,1.25)*.92);
  col=mix(col,sigSu,r1*.92);
  col+=vec3(.16,.22,.19)*ca*r1*.38;
}
// 2) Güneş Açılı Derin Su Gölgesi (Drop Shadow + kıyı temas AO'su)
float disGolge=smoothstep(.12,.68,adaGolge)*(1.-smoothstep(.38,.72,kiyi));
if(disGolge>.005){
  col=mix(col,vec3(.025,.13,.20),disGolge*.48);
}
// 3) Dalgayla Nefes Alan Çift Katmanlı Beyaz Kıyı Köpük Şeridi
if(kiyi>.012){
  float nefes=sin(t*1.45+vn(p*.12)*4.5)*.05;
  float kDalga=kiyi+nefes;
  float disBant=smoothstep(.02,.15,kDalga)*(1.-smoothstep(.26,.44,kDalga));
  float icBant=smoothstep(.24,.38,kDalga)*(1.-smoothstep(.52,.68,kDalga));
  float kopukDesen=smoothstep(.24,.64,vn(p*.42+vec2(t*.09,-t*.04)));
  float kopuk1=disBant*(.55+.45*sin(t*1.8-kDalga*22.+vn(p*.32)*5.))*kopukDesen;
  float kopuk2=icBant*(.65+.35*cos(t*1.5-kDalga*16.+vn(p*.28)*4.))*(.55+.45*kopukDesen);
  col=mix(col,vec3(.95,.99,1.),clamp(kopuk1*.68+kopuk2*.58,0.,.84));
  // Islak kıyı kumu & temas gölgesi
  col=mix(col,kumRenk*.86,smoothstep(.42,.66,kiyi)*.78);
  col=mix(col,vec3(.04,.14,.18),smoothstep(.60,.88,kiyi)*.32);
}
col+=vec3(.04)*clamp(vW.y*2.,-1.,1.);
vec3 v=normalize(cam-vW);vec3 nn=normalize(vN+vec3(n3-.5,0.,b2-.5)*.28);
float spec=pow(max(dot(reflect(-sun,nn),v),0.),58.);
float g1=vn(p*.82+vec2(t*.36,-t*.22))-.5,g2=vn(p*.90-vec2(t*.25,t*.30))-.5;
float glint=pow(max(dot(reflect(-sun,normalize(vN+vec3(g1,0.,g2)*.52)),v),0.),120.);
col+=(spec*.095+glint*.20)*vec3(1.,.97,.89);
// Radyal ufuk & görüş sınırı sisi: uzak bölgeler yumuşak deniz sisine erir
float uzak=length(p-uOyuncu);
float sisK=smoothstep(uSisBas,uSisBit,uzak);
if(sisK>.001){
  float bulutSis=.82+.18*b;
  col=mix(col,uSisRenk*bulutSis,sisK*.72);
}
gl_FragColor=vec4(col,1.);}`
  });
  const deniz = new THREE.Mesh(OG, OM); deniz.renderOrder = -2; S.add(deniz);

  // Ekran/AOI çevresinde adaları ve gemileri yumuşakça örten atmosferik deniz sisi halkası (y = 26)
  // RingGeometry: ekranın orta %70'inde gereksiz şeffaf overdraw & discard yapmaz!
  const sisGeo = new THREE.RingGeometry(184, 620, 48, 1); sisGeo.rotateX(-Math.PI / 2);
  const sisUniform = {
    t: { value: 0 },
    uOyuncu: { value: new THREE.Vector2(0, 0) },
    uSisBas: { value: 195 },
    uSisBit: { value: 300 },
    uRenk: { value: SIS.clone().lerp(new THREE.Color(0xdcf5fa), 0.42) }
  };
  const sisMat = new THREE.ShaderMaterial({
    uniforms: sisUniform,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float t;uniform vec2 uOyuncu;uniform float uSisBas;uniform float uSisBit;uniform vec3 uRenk;
varying vec3 vW;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
void main(){
  vec2 p=vW.xz;
  float r=length(p-uOyuncu);
  float s=smoothstep(uSisBas,uSisBit,r);
  if(s<.004) discard;
  float n=vn(p*.014+vec2(t*.04,-t*.025))*0.6+vn(p*.031-vec2(t*.02,t*.035))*0.4;
  float a=clamp(s*(.52+.32*n),0.,.84);
  gl_FragColor=vec4(uRenk*(.92+.12*n),a);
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

  // Gerçek 3D gemi & yelken gölgelerini suya düşüren saydam düzlem (sinematik 3D derinlik!)
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.ShadowMaterial({ opacity: .52 }));
  golge.rotation.x = -Math.PI / 2; golge.receiveShadow = true; golge.position.y = .42; S.add(golge);

  return {
    adaMaskesi(i, kiyi, x, z, en, boy, ayna) { U['mk' + i].value = kiyi; U.ac.value[i].set(x, z); U.ab.value[i].set(en, boy, ayna ? 1 : 0); },
    guncelle(t, kamera, x, z, sisBas = 195, sisBit = 300) {
      const k = 920 / 88; deniz.position.set(Math.round(x / k) * k, 0, Math.round(z / k) * k);
      U.t.value = t; U.cam.value.copy(kamera.position);
      U.uOyuncu.value.set(x, z); U.uSisBas.value = sisBas; U.uSisBit.value = sisBit;
      sisUniform.t.value = t; sisUniform.uOyuncu.value.set(x, z); sisUniform.uSisBas.value = sisBas; sisUniform.uSisBit.value = sisBit;
      sisPerde.position.set(x, 26, z);
      golge.position.set(x, .42, z);
    }
  };
}
