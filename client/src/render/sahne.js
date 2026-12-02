import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

// Renderer, sahne, kamera, güneş ışığı ve son işlem (parlama + renk düzeltme).
export const SIS = new THREE.Color(0x3a9fbd);
export const GUNES = new THREE.Vector3(-.55, .72, -.25).normalize();

export function sahneKur(kap, { genislik, yukseklik, pikselOrani = 2, golgeBoyu = 2048 }) {
  const R = new THREE.WebGLRenderer({ antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio, pikselOrani)); R.setSize(genislik(), yukseklik());
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  kap.appendChild(R.domElement);
  const cv = R.domElement; cv.tabIndex = 0; cv.style.outline = 'none'; cv.style.display = 'block';

  const S = new THREE.Scene(); S.background = SIS; S.fog = new THREE.Fog(SIS, 520, 1100);
  const C = new THREE.PerspectiveCamera(22, genislik() / yukseklik(), 1, 1600); C.position.set(23, 155, 106);
  S.add(new THREE.HemisphereLight(0xeaf6ff, 0x2a5a6a, .9));
  const gunes = new THREE.DirectionalLight(0xfff0d8, 1.25); gunes.castShadow = true; gunes.shadow.mapSize.set(golgeBoyu, golgeBoyu);
  Object.assign(gunes.shadow.camera, { left: -165, right: 165, top: 165, bottom: -165, near: 1, far: 300 }); gunes.shadow.bias = -.0004; gunes.shadow.normalBias = .03;
  S.add(gunes, gunes.target);

  const kompozitor = new EffectComposer(R);
  kompozitor.addPass(new RenderPass(S, C));
  kompozitor.addPass(new UnrealBloomPass(new THREE.Vector2(genislik(), yukseklik()), .28, .4, .92));
  kompozitor.addPass(new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 x=c.rgb;float l=dot(x,vec3(.299,.587,.114));x=mix(vec3(l),x,1.2);x=(x-.5)*1.1+.5;x*=vec3(1.04,1.,.95);x*=mix(.7,1.,smoothstep(.95,.35,length(vUv-.5)));gl_FragColor=vec4(clamp(x,0.,1.),1.);}`
  }));

  addEventListener('resize', () => { R.setSize(genislik(), yukseklik()); C.aspect = genislik() / yukseklik(); C.updateProjectionMatrix(); kompozitor.setSize(genislik(), yukseklik()); });

  const bak = new THREE.Vector3();
  // Kamera oyuncuyu yukarıdan, hafif açılı ve az perspektifle takip eder.
  function kameraTakip(x, z, yakinlik, dt) {
    const d = 44 * yakinlik;
    C.position.lerp(new THREE.Vector3(x + d * .12, d * .82, z + d * .56), Math.min(1, dt * 3));
    bak.lerp(new THREE.Vector3(x, 2, z), Math.min(1, dt * 5)); C.lookAt(bak);
    gunes.position.set(x + GUNES.x * 100, GUNES.y * 100, z + GUNES.z * 100); gunes.target.position.set(x, 0, z);
  }
  let sonBoyut = '';
  // Pencere sıfır boyuttayken (arka plan sekmesi) çizme; boyut değişmişse önce uyarla.
  function ciz() {
    const w = genislik(), h = yukseklik(); if (!w || !h) return;
    const b = w + 'x' + h; if (b !== sonBoyut) { sonBoyut = b; R.setSize(w, h); C.aspect = w / h; C.updateProjectionMatrix(); kompozitor.setSize(w, h); }
    kompozitor.render();
  }
  return { R, S, C, cv, kameraTakip, ciz };
}
