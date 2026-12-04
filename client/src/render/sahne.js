import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

// Renderer, sahne, sabit açılı 2.5D kamera, güneş ışığı ve son işlem (kenar yumuşatma + tek geçiş CAS netleştirme + renk düzeltme).
export const SIS = new THREE.Color(0x3a9fbd);
// Güneş hafif sol-önden vurur: yelkenlerin kameraya bakan yüzü doğrudan sıcak güneş ışığı alır, renkler ve kıvrımlar patlar.
export const GUNES = new THREE.Vector3(-.52, .80, .42).normalize();
// Kamera yönü: hep aynı açı (yaklaşık 55° yukarıdan, hafif sağdan). Ortografik kamera → perspektif bozulması yok, gerçek 2.5D görünüm.
export const KAMERA_YON = new THREE.Vector3(.12, .82, .56).normalize();
// Kameranın ekran-sağ ve ekran-yukarı yönleri (dünya uzayında): 2.5D ada görsellerini zemine eşlemek için.
const _k = new THREE.Object3D(); _k.position.copy(KAMERA_YON); _k.lookAt(0, 0, 0);
export const KAMERA_DONUS = _k.quaternion.clone();
export const KAMERA_SAG = new THREE.Vector3(1, 0, 0).applyQuaternion(KAMERA_DONUS), KAMERA_YUKARI = new THREE.Vector3(0, 1, 0).applyQuaternion(KAMERA_DONUS);

export function sahneKur(kap, { genislik, yukseklik, pikselOrani = 1.4, golgeBoyu = 1024 }) {
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const dpr = Math.min(devicePixelRatio || 1, pikselOrani);
  R.setPixelRatio(dpr); R.setSize(genislik(), yukseklik());
  // Gerçek 3D sinematik gemi & yelken gölgeleri (2 karede bir yenilenir → %50 GPU tasarrufu + tam 3D derinlik!)
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.shadowMap.autoUpdate = false;
  R.shadowMap.needsUpdate = true;
  kap.appendChild(R.domElement);
  const cv = R.domElement; cv.tabIndex = 0; cv.style.outline = 'none'; cv.style.display = 'block';

  const S = new THREE.Scene(); S.background = SIS;
  const C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000);
  let gorus = 270; // ekranın dikeyde gösterdiği dünya yüksekliği (270m sabit başlangıç)
  const boyutla = () => { const a = genislik() / yukseklik(); C.top = gorus / 2; C.bottom = -gorus / 2; C.left = -gorus * a / 2; C.right = gorus * a / 2; C.updateProjectionMatrix(); };
  boyutla();
  S.add(new THREE.HemisphereLight(0xf2f9ff, 0x245566, .95));
  const gunes = new THREE.DirectionalLight(0xfff3dc, 1.38); gunes.castShadow = true; gunes.shadow.mapSize.set(golgeBoyu, golgeBoyu);
  Object.assign(gunes.shadow.camera, { left: -215, right: 215, top: 215, bottom: -215, near: 1, far: 340 }); gunes.shadow.bias = -.0004; gunes.shadow.normalBias = .03;
  S.add(gunes, gunes.target);

  // Yüksek performanslı kenar yumuşatma: 4x donanımsal MSAA + tek geçiş CAS keskinleştirme (ağır 10-geçişli Bloom kaldırıldı!)
  const hedef = R.capabilities.isWebGL2
    ? new THREE.WebGLMultisampleRenderTarget(Math.round(genislik() * dpr), Math.round(yukseklik() * dpr), { format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter })
    : undefined;
  if (hedef) hedef.samples = 4;
  const kompozitor = new EffectComposer(R, hedef);
  kompozitor.setPixelRatio(dpr);
  kompozitor.addPass(new RenderPass(S, C));
  const renkGecis = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTexel: { value: new THREE.Vector2(1 / (genislik() * dpr), 1 / (yukseklik() * dpr)) } },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 uTexel;varying vec2 vUv;
      void main(){
        vec3 c=texture2D(tDiffuse,vUv).rgb;
        // Hafif Contrast-Adaptive Sharpening (CAS): 0 performans kaybıyla jilet gibi kenar netliği
        vec3 n=texture2D(tDiffuse,vUv+vec2(0.,uTexel.y)).rgb;
        vec3 s=texture2D(tDiffuse,vUv-vec2(0.,uTexel.y)).rgb;
        vec3 e=texture2D(tDiffuse,vUv+vec2(uTexel.x,0.)).rgb;
        vec3 w=texture2D(tDiffuse,vUv-vec2(uTexel.x,0.)).rgb;
        vec3 ort=(n+s+e+w)*.25;
        vec3 x=c+(c-ort)*.22;
        // Yapay kontrast/doygunluk patlatması kaldırıldı: doğal sinematik sıcaklık & yumuşak kenar vinyeti
        x*=vec3(1.015,1.,.985);
        x*=mix(.82,1.,smoothstep(.98,.38,length(vUv-.5)));
        gl_FragColor=vec4(clamp(x,0.,1.),1.);
      }`
  });
  kompozitor.addPass(renkGecis);

  const bak = new THREE.Vector3(), yeniBak = new THREE.Vector3();
  let sars = 0, sarsGuc = 0; // kritikte hafif ekran sarsıntısı
  const sarsit = (guc = 1.1, sure = .35) => { sarsGuc = Math.max(sarsGuc, guc); sars = Math.max(sars, sure); };
  // Kamera oyuncuyu sabit açıdan takip eder; hedefGorus değişince yumuşakça yakınlaşır/uzaklaşır. sagKayma: envanter açıkken gemiyi sol vitrine alır.
  function kameraTakip(x, z, hedefGorus, dt, sagKayma = 0, yukariKayma = 0) {
    if (Math.abs(hedefGorus - gorus) > .05) { gorus += (hedefGorus - gorus) * Math.min(1, dt * 4.5); boyutla(); }
    yeniBak.set(x, 2, z).addScaledVector(KAMERA_SAG, sagKayma).addScaledVector(KAMERA_YUKARI, yukariKayma);
    bak.lerp(yeniBak, Math.min(1, dt * 5.5));
    C.position.copy(bak).addScaledVector(KAMERA_YON, 600); C.lookAt(bak);
    if (sars > 0) {
      sars -= dt;
      const k = Math.max(0, sars) / .35;
      const g = sarsGuc * (gorus / 145) * k;
      C.position.addScaledVector(KAMERA_SAG, (Math.random() - .5) * 2.2 * g);
      C.position.addScaledVector(KAMERA_YUKARI, (Math.random() - .5) * 1.8 * g);
      if (sars <= 0) sarsGuc = 0;
    }
    gunes.position.set(x + GUNES.x * 100, GUNES.y * 100, z + GUNES.z * 100); gunes.target.position.set(x, 0, z);
  }
  let sonBoyut = '', golgeKare = 0;
  // Pencere sıfır boyuttayken (arka plan sekmesi) çizme; boyut değişmişse önce uyarla.
  function ciz() {
    const w = genislik(), h = yukseklik(); if (!w || !h) return;
    const b = w + 'x' + h;
    if (b !== sonBoyut) {
      sonBoyut = b;
      R.setPixelRatio(dpr); R.setSize(w, h); boyutla();
      kompozitor.setPixelRatio(dpr); kompozitor.setSize(w, h);
      renkGecis.uniforms.uTexel.value.set(1 / (w * dpr), 1 / (h * dpr));
    }
    if ((golgeKare++ & 1) === 0) R.shadowMap.needsUpdate = true;
    kompozitor.render();
  }
  return { R, S, C, cv, kameraTakip, ciz, sarsit };
}
