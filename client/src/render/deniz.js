import * as THREE from 'three';
import { GUNES, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

// 2.5D deniz. Dalga yüksekliği shared/sim.js dalga() ile aynı formül.
// Kıyı geçişi: her ada görselinin bulanık siluet maskesi zemine eşlenir → sığlık ve kum, adanın gerçek şeklini izler.
export const ADA_SAYISI = 8; // deniz maskesi en fazla bu kadar adayı taşır
// Stil seçenekleri (D tuşu ile denenir): 0 Sakin Turkuaz · 1 Parlak Korsan · 2 Derin Okyanus · 3 Koyu Lagün (varsayılan)
export const DENIZ_STILLERI = ['Sakin Turkuaz', 'Parlak Korsan', 'Derin Okyanus', 'Koyu Lagün'];
export const VARSAYILAN_DENIZ = 3; // kullanıcı seçimi (3 Ara): ağ desenli lagün dokusu, biraz koyulaştırılmış
const dalgaGLSL = `float h(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}`;
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1); bosDoku.needsUpdate = true;

export function denizKur(S) {
  const OG = new THREE.PlaneGeometry(1400, 1400, 220, 220); OG.rotateX(-Math.PI / 2);
  const U = {
    t: { value: 0 }, cam: { value: new THREE.Vector3() }, sun: { value: GUNES }, stil: { value: VARSAYILAN_DENIZ },
    kSag: { value: KAMERA_SAG }, kYuk: { value: KAMERA_YUKARI },
    ac: { value: Array.from({ length: ADA_SAYISI }, () => new THREE.Vector2(9e4, 9e4)) }, ab: { value: Array.from({ length: ADA_SAYISI }, () => new THREE.Vector3(1, 1, 0)) }
  };
  for (let i = 0; i < ADA_SAYISI; i++) U['mk' + i] = { value: bosDoku };
  const OM = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `uniform float t;varying vec3 vW;varying vec3 vN;${dalgaGLSL}
void main(){vec4 w=modelMatrix*vec4(position,1.);w.y=h(w.xz);float e=.6;
vN=normalize(vec3(h(w.xz-vec2(e,0.))-h(w.xz+vec2(e,0.)),2.*e,h(w.xz-vec2(0.,e))-h(w.xz+vec2(0.,e))));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float t;uniform vec3 cam;uniform vec3 sun;uniform float stil;uniform vec3 kSag;uniform vec3 kYuk;uniform vec2 ac[${ADA_SAYISI}];uniform vec3 ab[${ADA_SAYISI}];
${Array.from({ length: ADA_SAYISI }, (_, i) => `uniform sampler2D mk${i};`).join('')}
varying vec3 vW;varying vec3 vN;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
vec2 adaUV(vec2 p,vec2 c,vec3 b){vec3 d=vec3(p.x-c.x,0.,p.y-c.y);vec2 uv=vec2(dot(d,kSag)/b.x+.5,dot(d,kYuk)/b.y+.5);if(b.z>.5)uv.x=1.-uv.x;return uv;}
vec3 ornek(sampler2D tx,vec2 uv){return (uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)?vec3(0.):texture2D(tx,uv).rgb;}
void main(){vec2 p=vW.xz;vec2 q=vec2(p.x*.62-p.y*.78,p.x*.78+p.y*.62);
vec3 m=vec3(0.);${Array.from({ length: ADA_SAYISI }, (_, i) => `m=max(m,ornek(mk${i},adaUV(p,ac[${i}],ab[${i}])));`).join('')}
float raf=m.r,kum=m.g,kiyi=m.b; // raf: geniş kumlu sığlık · kum: kıyıya yakın · kiyi: keskin kıyı çizgisi
float b=fbm(p*.009+vec2(t*.006,0.)),b2=fbm(p*.03-vec2(0.,t*.01)),n3=fbm(p*1.4-vec2(t*.18,t*.05));
vec3 col;vec3 sigRenk;vec3 kumRenk=vec3(.80,.78,.60);float parilti=.06;
if(stil<.5){
  col=mix(vec3(.04,.25,.37),vec3(.07,.35,.47),smoothstep(.3,.62,b));col=mix(col,vec3(.13,.45,.55),smoothstep(.55,.85,b2)*.18); // koyu, gemiyi öne çıkaran sakin turkuaz
  float w=fbm(q*vec2(.05,.16)+vec2(t*.025,0.));float f=smoothstep(.8,.97,.5+.5*sin(q.y*.85+w*9.+t*.25))*smoothstep(.4,.75,fbm(p*.07+vec2(3.,t*.02)));
  col=mix(col,vec3(.32,.6,.68),f*.16);col*=.97+.05*n3;sigRenk=vec3(.2,.6,.6);
}else if(stil<1.5){
  col=mix(vec3(.08,.50,.72),vec3(.16,.70,.84),smoothstep(.3,.65,b));
  float w=fbm(q*vec2(.05,.16)+vec2(t*.03,0.));float f=smoothstep(.78,.96,.5+.5*sin(q.y*.9+w*9.+t*.3))*smoothstep(.35,.7,fbm(p*.07+vec2(3.,t*.02)));
  col=mix(col,vec3(.75,.95,.97),f*.42);col*=.95+.09*n3;sigRenk=vec3(.42,.88,.86);parilti=.12;
}else if(stil<2.5){
  col=mix(vec3(.03,.18,.36),vec3(.06,.30,.50),smoothstep(.25,.7,b));
  float swell=.5+.5*sin(q.y*.12+fbm(q*.02)*4.+t*.35);col+=vec3(.02,.05,.07)*swell;col*=.96+.06*n3;sigRenk=vec3(.16,.55,.66);parilti=.1;
}else{
  col=mix(vec3(.09,.39,.51),vec3(.15,.51,.60),smoothstep(.3,.7,b)); // eski parlak lagünün ~%30 koyusu
  vec2 cq=p*.13+vec2(t*.11,t*.07);float ca=pow(1.-abs(sin(fbm(cq)*7.+t*.4)),8.)+pow(1.-abs(sin(fbm(cq*1.3+5.)*7.-t*.3)),8.); // uzak kamerada da okunsun diye ağ biraz iri
  col+=vec3(.13,.18,.17)*ca*.42;col*=.97+.05*n3;sigRenk=vec3(.20,.58,.62);kumRenk=vec3(.84,.82,.64);
}
// --- Windward tarzı kıyı: geniş kumlu raf, suyun altından görünen kum, kıyı köpüğü, ıslak kum ---
float r1=pow(smoothstep(0.,.55,raf),1.6), r2=smoothstep(.05,.6,kum); // geniş ve yumuşak: koyu denizden sığlığa sert sıçrama yok
vec3 dipKum=kumRenk*(.84+.3*fbm(p*.22))*(.94+.06*sin(dot(p,vec2(.33,.21))+fbm(p*.09)*5.)); // dipteki dalgalı kum
vec3 sigSu=mix(sigRenk,dipKum*vec3(.78,1.,.96),pow(r2,1.3)*.9);   // sığ su: kum rengini taşıyan berrak turkuaz
col=mix(col,sigSu,r1*.88);
vec2 cq=p*.16+vec2(t*.12,t*.08);float ca=pow(1.-abs(sin(fbm(cq)*7.+t*.35)),12.)+pow(1.-abs(sin(fbm(cq*1.3+5.)*7.-t*.28)),12.);
col+=vec3(.12,.16,.14)*ca*r1*.35;                         // sığlıkta ışık oyunları
float bant=smoothstep(.02,.16,kiyi)*(1.-smoothstep(.34,.5,kiyi));
float kopuk=bant*(.55+.45*sin(t*1.3-kiyi*18.+fbm(p*.35)*6.))*smoothstep(.3,.62,fbm(p*.45+vec2(t*.08,0.)));
col=mix(col,vec3(.9,.96,.95),kopuk*.4);                  // kıyıya vuran köpük
col=mix(col,kumRenk*.95,smoothstep(.4,.62,kiyi)*.8);      // ıslak kum (adanın yumuşak kenarının altı)
col+=vec3(.04)*clamp(vW.y*2.,-1.,1.);
vec3 v=normalize(cam-vW);vec3 nn=normalize(vN+vec3(n3-.5,0.,b2-.5)*.25);col+=pow(max(dot(reflect(-sun,nn),v),0.),70.)*vec3(1.,.97,.9)*parilti;
gl_FragColor=vec4(col,1.);}`
  });
  const deniz = new THREE.Mesh(OG, OM); deniz.renderOrder = -2; S.add(deniz); // önce deniz, sonra ada katmanı, sonra gemiler
  // Gemi gölgelerini suya düşüren saydam düzlem.
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.ShadowMaterial({ opacity: .55 }));
  golge.rotation.x = -Math.PI / 2; golge.receiveShadow = true; golge.position.y = .42; S.add(golge);
  return {
    stil(i) { U.stil.value = i; },
    // Ada i'nin kıyı maskelerini ve zemine eşleme bilgisini verir.
    adaMaskesi(i, kiyi, x, z, en, boy, ayna) { U['mk' + i].value = kiyi; U.ac.value[i].set(x, z); U.ab.value[i].set(en, boy, ayna ? 1 : 0); },
    guncelle(t, kamera, x, z) {
      const k = 1400 / 220; deniz.position.set(Math.round(x / k) * k, 0, Math.round(z / k) * k);
      U.t.value = t; U.cam.value.copy(kamera.position); golge.position.set(x, .42, z);
    }
  };
}
