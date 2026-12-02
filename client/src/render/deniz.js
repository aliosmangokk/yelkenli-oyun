import * as THREE from 'three';
import { GUNES, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

// 2.5D deniz. Dalga yüksekliği shared/sim.js dalga() ile aynı formül.
// Kıyı geçişi: her ada görselinin bulanık siluet maskesi zemine eşlenir → sığlık ve kum, adanın gerçek şeklini izler.
// Stil seçenekleri (D tuşu ile denenir): 0 Sakin Turkuaz · 1 Parlak Korsan · 2 Derin Okyanus · 3 Tropik Lagün
export const DENIZ_STILLERI = ['Sakin Turkuaz', 'Parlak Korsan', 'Derin Okyanus', 'Tropik Lagün'];
const dalgaGLSL = `float h(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}`;
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1); bosDoku.needsUpdate = true;

export function denizKur(S) {
  const OG = new THREE.PlaneGeometry(1400, 1400, 220, 220); OG.rotateX(-Math.PI / 2);
  const U = {
    t: { value: 0 }, cam: { value: new THREE.Vector3() }, sun: { value: GUNES }, stil: { value: 0 },
    kSag: { value: KAMERA_SAG }, kYuk: { value: KAMERA_YUKARI },
    ac: { value: [0, 1, 2, 3].map(() => new THREE.Vector2(9e4, 9e4)) }, ab: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(1, 1, 0)) }
  };
  for (let i = 0; i < 4; i++) { U['mg' + i] = { value: bosDoku }; U['md' + i] = { value: bosDoku }; }
  const OM = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `uniform float t;varying vec3 vW;varying vec3 vN;${dalgaGLSL}
void main(){vec4 w=modelMatrix*vec4(position,1.);w.y=h(w.xz);float e=.6;
vN=normalize(vec3(h(w.xz-vec2(e,0.))-h(w.xz+vec2(e,0.)),2.*e,h(w.xz-vec2(0.,e))-h(w.xz+vec2(0.,e))));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float t;uniform vec3 cam;uniform vec3 sun;uniform float stil;uniform vec3 kSag;uniform vec3 kYuk;uniform vec2 ac[4];uniform vec3 ab[4];
uniform sampler2D mg0;uniform sampler2D mg1;uniform sampler2D mg2;uniform sampler2D mg3;uniform sampler2D md0;uniform sampler2D md1;uniform sampler2D md2;uniform sampler2D md3;
varying vec3 vW;varying vec3 vN;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
vec2 adaUV(vec2 p,vec2 c,vec3 b){vec3 d=vec3(p.x-c.x,0.,p.y-c.y);vec2 uv=vec2(dot(d,kSag)/b.x+.5,dot(d,kYuk)/b.y+.5);if(b.z>.5)uv.x=1.-uv.x;return uv;}
float ornek(sampler2D tx,vec2 uv){return (uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)?0.:texture2D(tx,uv).a;}
void main(){vec2 p=vW.xz;vec2 q=vec2(p.x*.62-p.y*.78,p.x*.78+p.y*.62);
vec2 u0=adaUV(p,ac[0],ab[0]),u1=adaUV(p,ac[1],ab[1]),u2=adaUV(p,ac[2],ab[2]),u3=adaUV(p,ac[3],ab[3]);
float sig=max(max(ornek(mg0,u0),ornek(mg1,u1)),max(ornek(mg2,u2),ornek(mg3,u3)));
float kum=max(max(ornek(md0,u0),ornek(md1,u1)),max(ornek(md2,u2),ornek(md3,u3)));
float b=fbm(p*.009+vec2(t*.006,0.)),b2=fbm(p*.03-vec2(0.,t*.01)),n3=fbm(p*1.4-vec2(t*.18,t*.05));
vec3 col;vec3 sigRenk;vec3 kumRenk=vec3(.80,.78,.60);float parilti=.06;
if(stil<.5){
  col=mix(vec3(.09,.40,.58),vec3(.13,.55,.68),smoothstep(.3,.62,b));col=mix(col,vec3(.24,.66,.73),smoothstep(.55,.85,b2)*.2);
  float w=fbm(q*vec2(.05,.16)+vec2(t*.025,0.));float f=smoothstep(.8,.97,.5+.5*sin(q.y*.85+w*9.+t*.25))*smoothstep(.4,.75,fbm(p*.07+vec2(3.,t*.02)));
  col=mix(col,vec3(.5,.8,.86),f*.2);col*=.97+.05*n3;sigRenk=vec3(.34,.78,.78);
}else if(stil<1.5){
  col=mix(vec3(.08,.50,.72),vec3(.16,.70,.84),smoothstep(.3,.65,b));
  float w=fbm(q*vec2(.05,.16)+vec2(t*.03,0.));float f=smoothstep(.78,.96,.5+.5*sin(q.y*.9+w*9.+t*.3))*smoothstep(.35,.7,fbm(p*.07+vec2(3.,t*.02)));
  col=mix(col,vec3(.75,.95,.97),f*.42);col*=.95+.09*n3;sigRenk=vec3(.42,.88,.86);parilti=.12;
}else if(stil<2.5){
  col=mix(vec3(.03,.18,.36),vec3(.06,.30,.50),smoothstep(.25,.7,b));
  float swell=.5+.5*sin(q.y*.12+fbm(q*.02)*4.+t*.35);col+=vec3(.02,.05,.07)*swell;col*=.96+.06*n3;sigRenk=vec3(.16,.55,.66);parilti=.1;
}else{
  col=mix(vec3(.18,.62,.74),vec3(.30,.78,.82),smoothstep(.3,.7,b));
  vec2 cq=p*.18+vec2(t*.15,t*.1);float ca=pow(1.-abs(sin(fbm(cq)*7.+t*.4)),10.)+pow(1.-abs(sin(fbm(cq*1.3+5.)*7.-t*.3)),10.);
  col+=vec3(.16,.2,.18)*ca*.45;col*=.97+.05*n3;sigRenk=vec3(.52,.9,.86);kumRenk=vec3(.86,.84,.66);
}
col=mix(col,sigRenk,smoothstep(.02,.55,sig)*.75);col=mix(col,kumRenk,smoothstep(.2,.75,kum)*.6);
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
    adaMaskesi(i, genis, dar, x, z, en, boy, ayna) { U['mg' + i].value = genis; U['md' + i].value = dar; U.ac.value[i].set(x, z); U.ab.value[i].set(en, boy, ayna ? 1 : 0); },
    guncelle(t, kamera, x, z) {
      const k = 1400 / 220; deniz.position.set(Math.round(x / k) * k, 0, Math.round(z / k) * k);
      U.t.value = t; U.cam.value.copy(kamera.position); golge.position.set(x, .42, z);
    }
  };
}
