// Zafer ışığı: düşman batınca altınlardan kıçtan pruvaya geçen parıltı her direğe tırmanır, tepede parlar ve söner.
import * as THREE from 'three';
import { hale, ham } from './korAgiz.js';
import { BUZ_GLSL, buzla } from './kopekBuz.js';

// Tek cephe formülü bütün malzemelerde aynıdır: gövde boyunca 1 sn, direk boyunca 1,3 sn. Dinlenmede uZafer = -99 (ışık yok).
export const ZAFER_GLSL = `uniform float uZafer;
float zaferIsik(vec3 p) { float f = uZafer - (p.x + 11.) / 28. - max(p.y - 4., 0.) / 24. * 1.3; return exp(-min(f * f / .010, 60.)) + step(0., f) * exp(-max(f, 0.) / .42) * .40; }`;
export const ZAFER_SURE = 4.2;
const varis = (x, y) => (x + 11) / 28 + Math.max(y - 4, 0) / 24 * 1.3;

// Malzemeye ışığı ekler (konum gemi uzayında olmalı); guc: parça rengine binen ışık
export function zaferYama(mat, uZafer, ad, guc) {
  mat.customProgramCacheKey = () => 'kopek-zafer-' + ad;
  mat.onBeforeCompile = s => {
    s.uniforms.uZafer = uZafer;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vZf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZf = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vZf;\n${ZAFER_GLSL}\n${BUZ_GLSL}`)
      .replace('#include <opaque_fragment>', `outgoingLight += vec3(1., .74, .34) * zaferIsik(vZf) * ${guc.toFixed(2)};\noutgoingLight = buzTon(outgoingLight);\n#include <opaque_fragment>`);
  };
  return mat;
}

// Yıldız parıltısı: yumuşak çekirdek + dört ince ışın
const yildiz = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const a = Math.abs(x - 127.5) / 127.5, b = Math.abs(y - 127.5) / 127.5, r = Math.hypot(a, b);
    const v = Math.min(1, Math.exp(-r * r * 60) + .9 * (Math.exp(-b * 70) * Math.max(0, 1 - a) ** 3 + Math.exp(-a * 70) * Math.max(0, 1 - b) ** 3)) * Math.max(0, 1 - r);
    im.data.set([255, 255, 255, v * 255], (y * 256 + x) * 4);
  }
  g.putImageData(im, 0, 0); return new THREE.CanvasTexture(c);
})();

export function kopekZaferTak(gemi, direkler, uZafer) {
  const grup = new THREE.Group(), pos = [], orta = [], oran = [], idx = [], parca = [];
  grup.visible = false;
  // Her direğin çevresinde karşılıklı iki ışık kordonu: yukarı çıktıkça daralır, uçları incelir
  const N = 110, K = 6;
  for (const [x, y0, y1] of direkler) for (const faz of [0, Math.PI]) {
    const bas = pos.length / 3, nokta = t => { const q = faz + t * Math.PI * 7, r = 1.5 - .95 * t; return new THREE.Vector3(x + Math.cos(q) * r, y0 + (y1 - y0) * t, Math.sin(q) * r); };
    for (let i = 0; i <= N; i++) {
      const t = i / N, m = nokta(t), tan = nokta(Math.min(1, t + .002)).sub(nokta(Math.max(0, t - .002))).normalize(), a = new THREE.Vector3(0, 1, 0).cross(tan).normalize(), b = tan.clone().cross(a), kal = .21 * Math.min(1, t * 12, (1 - t) * 8 + .15);
      for (let j = 0; j < K; j++) { const q = j / K * Math.PI * 2; pos.push(...m.clone().addScaledVector(a, Math.cos(q) * kal).addScaledVector(b, Math.sin(q) * kal)); orta.push(m.x, m.y, m.z); oran.push(varis(x, 4 + (y1 - 4) * t)); }
      if (i < N) for (let j = 0; j < K; j++) { const p = bas + i * K + j, r = bas + i * K + (j + 1) % K; idx.push(p, p + K, r, r, p + K, r + K); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('varis', new THREE.Float32BufferAttribute(oran, 1)); g.setAttribute('orta', new THREE.Float32BufferAttribute(orta, 3)); g.setIndex(idx);
  const kordon = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uZafer }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute float varis; attribute vec3 orta; uniform float uZafer; varying float vA; void main() { vA = varis; float f = max(uZafer - varis, 0.);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(mix(orta, position, exp(-f / .30)), 1.); } // geride kalan iz solmadan incelir`,
    fragmentShader: `${BUZ_GLSL}\nvarying float vA; uniform float uZafer; void main() { float f = uZafer - vA; float a = smoothstep(-.02, .03, f) * exp(-max(f, 0.) / .50);
      gl_FragColor = vec4(buzTon(mix(vec3(1., .56, .10), vec3(1., .93, .50), smoothstep(.45, .95, a))), smoothstep(.0, .40, a)); }` }));
  kordon.frustumCulled = false; kordon.renderOrder = 7; grup.add(kordon);
  const isik = (x, y, z, cap, an, map, renk, guc) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: renk, transparent: true, blending: map === hale ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, depthTest: false, fog: false }));
    s.position.set(x, y, z); s.renderOrder = 8; s.userData = { cap, an, guc }; grup.add(s); parca.push(s);
  };
  for (const [x, , y1] of direkler) { isik(x, y1, 0, 15, varis(x, y1), yildiz, ham(1, .90, .58), 1); isik(x, y1, 0, 11, varis(x, y1), hale, ham(1, .42, .05), .75); }
  buzla(grup); gemi.arma.add(grup);
  let t0 = null;
  return {
    baslat(T) { if (t0 === null || T - t0 > 1.6) t0 = T; }, // ardışık batırmada ışık yarıda kesilmez
    guncelle(T) {
      const t = t0 === null ? -99 : T - t0, acik = t >= 0 && t < ZAFER_SURE;
      if (!acik) t0 = t0 !== null && t >= ZAFER_SURE ? null : t0;
      uZafer.value = acik ? t : -99; grup.visible = acik; if (!acik) return;
      for (const s of parca) { const f = t - s.userData.an, k = f < 0 ? Math.max(0, 1 + f / .12) : Math.exp(-f / .42); s.material.opacity = s.userData.guc * k; s.scale.setScalar(s.userData.cap * (.45 + .75 * k)); s.visible = k > .01; }
    }
  };
}
