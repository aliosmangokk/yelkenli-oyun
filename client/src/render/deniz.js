import * as THREE from 'three';
import { ADALAR } from '../../../shared/sim.js';
import { SIS, GUNES } from './sahne.js';

// Turkuaz deniz: dalga yüksekliği (shared/sim.js dalga() ile aynı formül), rüzgâr köpüğü, sığlık ve kıyı köpüğü.
const dalgaGLSL = `float h(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}`;

export function denizKur(S) {
  const OG = new THREE.PlaneGeometry(1100, 1100, 200, 200); OG.rotateX(-Math.PI / 2);
  const OM = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, cam: { value: new THREE.Vector3() }, sun: { value: GUNES }, fogc: { value: SIS }, isl: { value: ADALAR.map(([x, z, r]) => new THREE.Vector3(x, z, r)) } },
    vertexShader: `uniform float t;varying vec3 vW;varying vec3 vN;${dalgaGLSL}
void main(){vec4 w=modelMatrix*vec4(position,1.);w.y=h(w.xz);float e=.6;
vN=normalize(vec3(h(w.xz-vec2(e,0.))-h(w.xz+vec2(e,0.)),2.*e,h(w.xz-vec2(0.,e))-h(w.xz+vec2(0.,e))));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float t;uniform vec3 cam;uniform vec3 sun;uniform vec3 fogc;uniform vec3 isl[4];varying vec3 vW;varying vec3 vN;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec2 p=vW.xz;
// Boyanmış 2.5D deniz: parlak turkuaz zemin, koyu mavi derin lekeler, el çizimi gibi kısa dalga fırça izleri, kıyıda açık sığlık.
vec2 q=vec2(p.x*.62-p.y*.78,p.x*.78+p.y*.62);
float b=fbm(p*.009+vec2(t*.006,0.)), b2=fbm(p*.03-vec2(0.,t*.01));
vec3 derin=vec3(.09,.40,.58), orta=vec3(.13,.55,.68), acik=vec3(.24,.66,.73); // daha yumuşak, göz yormayan tonlar
vec3 col=mix(derin,orta,smoothstep(.3,.62,b));col=mix(col,acik,smoothstep(.55,.85,b2)*.2);
float w=fbm(q*vec2(.05,.16)+vec2(t*.025,0.));
float firca=smoothstep(.8,.97,.5+.5*sin(q.y*.85+w*9.+t*.25))*smoothstep(.4,.75,fbm(p*.07+vec2(3.,t*.02)));
col=mix(col,vec3(.5,.8,.86),firca*.2);
float n3=fbm(p*1.4-vec2(t*.18,t*.05));col*=.97+.05*n3;
float kopukCizgi=smoothstep(.66,.74,fbm(q*vec2(.04,.22)+vec2(t*.04,0.)))*smoothstep(.45,.7,n3);col=mix(col,vec3(.8,.92,.94),kopukCizgi*.16);
float sh=0.,kum=0.;for(int i=0;i<4;i++){float d=length(p-isl[i].xy)-isl[i].z;sh=max(sh,1.-smoothstep(-6.,34.,d));kum=max(kum,1.-smoothstep(-8.,8.,d));}
col=mix(col,vec3(.38,.86,.84),sh*.7);col=mix(col,vec3(.74,.84,.68),kum*.45);
col+=vec3(.04)*clamp(vW.y*2.,-1.,1.);
vec3 v=normalize(cam-vW);vec3 nn=normalize(vN+vec3(n3-.5,0.,b2-.5)*.25);col+=pow(max(dot(reflect(-sun,nn),v),0.),70.)*vec3(1.,.97,.9)*.06;
gl_FragColor=vec4(col,1.);}`
  });
  const deniz = new THREE.Mesh(OG, OM); deniz.renderOrder = -2; S.add(deniz); // önce deniz, sonra ada katmanı, sonra gemiler
  // Gemi gölgelerini suya düşüren saydam düzlem.
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.ShadowMaterial({ opacity: .55 }));
  golge.rotation.x = -Math.PI / 2; golge.receiveShadow = true; golge.position.y = .42; S.add(golge);
  return {
    guncelle(t, kamera, x, z) {
      deniz.position.set(Math.round(x / 5.5) * 5.5, 0, Math.round(z / 5.5) * 5.5);
      OM.uniforms.t.value = t; OM.uniforms.cam.value.copy(kamera.position); golge.position.set(x, .42, z);
    }
  };
}
