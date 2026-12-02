import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

// Renderer, sahne, sabit açılı 2.5D kamera, altın saat güneş ışığı ve olgun sinematik renk düzeltme.
export const SIS = new THREE.Color(0x163642);
// Güneş hafif sol-önden sıcak altın saat açısıyla vurur: yelkenler ve ahşap dokular derin ışık-gölge kazanır.
export const GUNES = new THREE.Vector3(-.55, .74, .38).normalize();
// Kamera yönü: hep aynı açı (yaklaşık 55° yukarıdan, hafif sağdan). Ortografik kamera → perspektif bozulması yok, gerçek 2.5D görünüm.
export const KAMERA_YON = new THREE.Vector3(.12, .82, .56).normalize();
// Kameranın ekran-sağ ve ekran-yukarı yönleri (dünya uzayında): 2.5D ada görsellerini zemine eşlemek için.
const _k = new THREE.Object3D(); _k.position.copy(KAMERA_YON); _k.lookAt(0, 0, 0);
export const KAMERA_DONUS = _k.quaternion.clone();
export const KAMERA_SAG = new THREE.Vector3(1, 0, 0).applyQuaternion(KAMERA_DONUS), KAMERA_YUKARI = new THREE.Vector3(0, 1, 0).applyQuaternion(KAMERA_DONUS);

export function sahneKur(kap, { genislik, yukseklik, pikselOrani = 1.5, golgeBoyu = 2048 }) {
  const R = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  const dpr = Math.min(devicePixelRatio, pikselOrani); // retina ekranda 2–3x yerine en fazla 1.5x: büyük performans kazancı
  R.setPixelRatio(dpr); R.setSize(genislik(), yukseklik());
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  kap.appendChild(R.domElement);
  const cv = R.domElement; cv.tabIndex = 0; cv.style.outline = 'none'; cv.style.display = 'block';

  const S = new THREE.Scene(); S.background = SIS;
  const C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000);
  let gorus = 148; // ekranın dikeyde gösterdiği dünya yüksekliği (büyüdükçe daha geniş alan)
  const boyutla = () => { const a = genislik() / yukseklik(); C.top = gorus / 2; C.bottom = -gorus / 2; C.left = -gorus * a / 2; C.right = gorus * a / 2; C.updateProjectionMatrix(); };
  boyutla();
  S.add(new THREE.HemisphereLight(0xd4e4ef, 0x162c34, .82));
  const gunes = new THREE.DirectionalLight(0xffe5bd, 1.48); gunes.castShadow = true; gunes.shadow.mapSize.set(golgeBoyu, golgeBoyu);
  Object.assign(gunes.shadow.camera, { left: -165, right: 165, top: 165, bottom: -165, near: 1, far: 300 }); gunes.shadow.bias = -.0004; gunes.shadow.normalBias = .03;
  S.add(gunes, gunes.target);

  // Kenar yumuşatma: WebGL2'de donanımsal çoklu örnekleme (MSAA x4) ile çizilen ara hedef.
  const hedef = R.capabilities.isWebGL2
    ? new THREE.WebGLMultisampleRenderTarget(genislik() * dpr, yukseklik() * dpr, { format: THREE.RGBAFormat })
    : undefined;
  const kompozitor = new EffectComposer(R, hedef);
  kompozitor.addPass(new RenderPass(S, C));
  kompozitor.addPass(new UnrealBloomPass(new THREE.Vector2(genislik() / 2, yukseklik() / 2), .20, .35, .92));
  // Olgun sinematik renk düzeltme: yapay neon doygunluk yerine filmik kontrast, sıcak altın vurgular ve serin derin gölgeler.
  kompozitor.addPass(new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D tDiffuse;varying vec2 vUv;
void main(){
  vec4 c=texture2D(tDiffuse,vUv);vec3 x=c.rgb;
  float l=dot(x,vec3(.299,.587,.114));
  x=mix(vec3(l),x,.93); // olgun, ağırbaşlı doygunluk (plastik/çocuksu parıltı yok)
  x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); // yumuşak ACES filmik eğri
  x=mix(x*vec3(.93,.98,1.04),x*vec3(1.06,1.01,.93),smoothstep(.18,.78,l)); // serin gölgeler + sıcak altın saat ışığı
  x*=mix(.66,1.,smoothstep(.96,.30,length(vUv-.5))); // derin sinematik vinyet
  gl_FragColor=vec4(clamp(x,0.,1.),1.);
}`
  }));

  const bak = new THREE.Vector3(), yeniBak = new THREE.Vector3();
  let sars = 0, sarsGuc = 0; // kritikte hafif ekran sarsıntısı
  const sarsit = (guc = 1.1, sure = .35) => { sarsGuc = Math.max(sarsGuc, guc); sars = Math.max(sars, sure); };
  // Kamera oyuncuyu sabit açıdan takip eder; hedefGorus değişince yumuşakça yakınlaşır/uzaklaşır. sagKayma: envanter açıkken gemiyi sol vitrine alır.
  function kameraTakip(x, z, hedefGorus, dt, sagKayma = 0) {
    if (Math.abs(hedefGorus - gorus) > .05) { gorus += (hedefGorus - gorus) * Math.min(1, dt * 4.5); boyutla(); }
    yeniBak.set(x, 2, z).addScaledVector(KAMERA_SAG, sagKayma);
    bak.lerp(yeniBak, Math.min(1, dt * 5.5));
    C.position.copy(bak).addScaledVector(KAMERA_YON, 600); C.lookAt(bak);
    if (sars > 0) { sars -= dt; const g = sarsGuc * Math.max(0, sars) / .35; C.position.x += (Math.random() - .5) * 2 * g; C.position.z += (Math.random() - .5) * 2 * g; if (sars <= 0) sarsGuc = 0; }
    gunes.position.set(x + GUNES.x * 100, GUNES.y * 100, z + GUNES.z * 100); gunes.target.position.set(x, 0, z);
  }
  let sonBoyut = '';
  // Pencere sıfır boyuttayken (arka plan sekmesi) çizme; boyut değişmişse önce uyarla.
  function ciz() {
    const w = genislik(), h = yukseklik(); if (!w || !h) return;
    const b = w + 'x' + h; if (b !== sonBoyut) { sonBoyut = b; R.setSize(w, h); boyutla(); kompozitor.setSize(w, h); }
    kompozitor.render();
  }
  return { R, S, C, cv, kameraTakip, ciz, sarsit };
}
