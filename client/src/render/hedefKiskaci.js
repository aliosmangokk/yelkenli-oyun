// Hedef Kıskacı: geminin çevresinde denize yatan dört parçalı altın işaret. Kullanıcı beğendi (2026-12-30), ileride kullanılacak;
// oyuna bağlı değildir, yalnız ozel-top-efekt-onizleme.html kullanır. renk: 0xffd481 altın, 0xffb060 kor.
import * as THREE from 'three';

const FS = `
uniform float uT,uO,uR; uniform vec3 uC; varying vec3 vW; varying vec2 vP;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float cizgi(float d,float g){float w=fwidth(d);return 1.-smoothstep(g,g+w*1.4,abs(d));}
void main(){
  float d=length(vP)+(gr(vW.xz*.32+uT*.25)-.5)*.3, yay=smoothstep(.55,.62,abs(cos(atan(vP.y,vP.x)*2.)));   // çizgi dalgayla hafifçe oynar
  float k=(cizgi(d-uR,.24)*.95+cizgi(d-uR*.88,.08)*.55)*yay+(1.-smoothstep(0.,uR,d))*.10;
  gl_FragColor=vec4(uC,k*uO);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function hedefKiskaciKur(S, renk = 0xffd481) {
  const R = 9.5, u = { uT: { value: 0 }, uO: { value: 0 }, uR: { value: R }, uC: { value: new THREE.Color(renk).multiplyScalar(1.15) } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(R * 2.3, R * 2.3), new THREE.ShaderMaterial({
    uniforms: u, fragmentShader: FS, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vW;varying vec2 vP;void main(){vP=position.xy;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}'
  }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 2; m.visible = false; S.add(m);
  // acik: yumuşak açılıp söner; s: işaretlenen geminin x, z, gemiOlcek değerleri
  return { guncelle(dt, acik, s) {
    u.uT.value += dt; u.uO.value += ((acik ? 1 : 0) - u.uO.value) * Math.min(1, dt * 7);
    if (!(m.visible = u.uO.value > .01) || !s) return;
    m.position.set(s.x, .55, s.z); m.scale.setScalar(s.gemiOlcek || 1);
  } };
}
