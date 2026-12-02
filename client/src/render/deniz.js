import * as THREE from 'three';
import { ADALAR } from '../../../shared/sim.js';
import { SIS, GUNES } from './sahne.js';

// Turkuaz deniz: dalga yüksekliği (shared/sim.js dalga() ile aynı formül), rüzgâr köpüğü, sığlık ve kıyı köpüğü.
const dalgaGLSL = `float h(vec2 p){return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6));}`;

export function denizKur(S) {
  const OG = new THREE.PlaneGeometry(900, 900, 170, 170); OG.rotateX(-Math.PI / 2);
  const OM = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, cam: { value: new THREE.Vector3() }, sun: { value: GUNES }, fogc: { value: SIS }, isl: { value: ADALAR.map(([x, z, r]) => new THREE.Vector3(x, z, r)) } },
    vertexShader: `uniform float t;varying vec3 vW;varying vec3 vN;${dalgaGLSL}
void main(){vec4 w=modelMatrix*vec4(position,1.);w.y=h(w.xz);float e=.6;
vN=normalize(vec3(h(w.xz-vec2(e,0.))-h(w.xz+vec2(e,0.)),2.*e,h(w.xz-vec2(0.,e))-h(w.xz+vec2(0.,e))));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float t;uniform vec3 cam;uniform vec3 sun;uniform vec3 fogc;uniform vec3 isl[4];varying vec3 vW;varying vec3 vN;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec2 p=vW.xz;vec2 q=vec2(p.x*.62-p.y*.78,p.x*.78+p.y*.62);
float n1=fbm(q*vec2(.045,.2)+vec2(t*.05,0.));float n2=fbm(p*.55+vec2(t*.28,t*.17));float n3=fbm(p*1.6-vec2(t*.45,t*.12));
float b=fbm(p*.012+vec2(t*.01));
vec3 col=mix(vec3(.05,.40,.56),vec3(.11,.56,.68),smoothstep(.25,.75,b));
col*=.84+.3*n2;
float streak=smoothstep(.6,.7,n1)*smoothstep(.42,.72,n3);col=mix(col,vec3(.86,.96,.97),streak*.6);
col+=smoothstep(.8,.92,n2*n3*1.7)*.12;
float sh=0.,fo=0.;for(int i=0;i<4;i++){float d=length(p-isl[i].xy)-isl[i].z*1.22;sh=max(sh,1.-smoothstep(0.,24.,d));fo=max(fo,(1.-smoothstep(0.,3.+1.6*sin(t*1.4+p.x*.3+p.y*.2),d)));}
col=mix(col,vec3(.32,.78,.80),sh*.75);col=mix(col,vec3(.93,.98,.96),fo*.75*(.55+.45*n3));
col+=vec3(.05)*clamp(vW.y*2.,-1.,1.);
vec3 v=normalize(cam-vW);vec3 nn=normalize(vN+vec3(n2-.5,0.,n3-.5)*.3);col+=pow(max(dot(reflect(-sun,nn),v),0.),60.)*vec3(1.,.97,.9)*.22;
col=mix(col,fogc,smoothstep(420.,900.,length(cam-vW)));gl_FragColor=vec4(col,1.);}`
  });
  const deniz = new THREE.Mesh(OG, OM); S.add(deniz);
  // Gemi gölgelerini suya düşüren saydam düzlem.
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), new THREE.ShadowMaterial({ opacity: .55 }));
  golge.rotation.x = -Math.PI / 2; golge.receiveShadow = true; golge.position.y = .42; S.add(golge);
  return {
    guncelle(t, kamera, x, z) {
      deniz.position.set(Math.round(x / 5.294) * 5.294, 0, Math.round(z / 5.294) * 5.294);
      OM.uniforms.t.value = t; OM.uniforms.cam.value.copy(kamera.position); golge.position.set(x, .42, z);
    }
  };
}
