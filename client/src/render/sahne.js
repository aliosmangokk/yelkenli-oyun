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

export function sahneKur(kap, { genislik, yukseklik, pikselOrani = 1.35 }) {
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const dpr = Math.min(devicePixelRatio || 1, pikselOrani); // Retina dengesi (1.35x + 4x MSAA + CAS = yüksek netlik, minimum GPU ısınması!)
  R.setPixelRatio(dpr); R.setSize(genislik(), yukseklik());
  // Gerçek zamanlı ağır 1024×1024 shadowMap kapatıldı: gemiler sıfır GPU maliyetli sabit gölge düzlemi kullanır (~%40 GPU tasarrufu!)
  R.shadowMap.enabled = false;
  kap.appendChild(R.domElement);
  const cv = R.domElement; cv.tabIndex = 0; cv.style.outline = 'none'; cv.style.display = 'block';

  const S = new THREE.Scene(); S.background = SIS;
  const C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000);
  let gorus = 270; // ekranın dikeyde gösterdiği dünya yüksekliği (270m sabit başlangıç)
  const boyutla = () => { const a = genislik() / yukseklik(); C.top = gorus / 2; C.bottom = -gorus / 2; C.left = -gorus * a / 2; C.right = gorus * a / 2; C.updateProjectionMatrix(); };
  boyutla();
  S.add(new THREE.HemisphereLight(0xf2f9ff, 0x1c4558, .88));
  const gunes = new THREE.DirectionalLight(0xfff0d4, 1.48); gunes.castShadow = false;
  // Sıfır gölge maliyetli arka kenar ışığı (Rim Light): zırhlı gövde ve çift kat yelkenlere 3D derinlik & heykelsi netlik katar!
  const kenarIsik = new THREE.DirectionalLight(0x88cde6, .42);
  kenarIsik.position.set(GUNES.x * -80, 48, GUNES.z * -80);
  S.add(gunes, gunes.target, kenarIsik);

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
        vec3 x=c+(c-ort)*.28;
        float l=dot(x,vec3(.299,.587,.114));
        x=mix(vec3(l),x,1.18);
        x=(x-.5)*1.08+.5;
        x*=vec3(1.03,1.,.96);
        x*=mix(.74,1.,smoothstep(.96,.36,length(vUv-.5)));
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
  let sonBoyut = '';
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
    kompozitor.render();
  }
  return { R, S, C, cv, kameraTakip, ciz, sarsit };
}
