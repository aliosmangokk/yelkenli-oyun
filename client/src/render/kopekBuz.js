// Buz tonu: gemideki her sıcak rengi (kırmızı, turuncu, sarı, altın) aydınlığını koruyarak siyah → mavi → buz mavisi hattına taşır.
// Sıcak renk kuralı gölgelendiricide (BUZ_GLSL) ve sabit renklerde (buzRenk) aynıdır, birlikte değişmelidir.
import * as THREE from 'three';

export const BUZ_GLSL = `vec3 buzTon(vec3 c) {
  float m = max(c.r, max(c.g, c.b)), w = clamp((c.r - c.b) / max(m, .001), 0., 1.), k = min(m, 1.) * mix(.50, 1., smoothstep(.20, .85, c.g / max(c.r, .001)));
  vec3 h = k < .5 ? mix(vec3(.003, .007, .014), vec3(.03, .30, .76), k * 2.) : mix(vec3(.03, .30, .76), vec3(.66, .94, 1.), k * 2. - 1.);
  float d = (m - min(c.r, min(c.g, c.b))) / max(m, .001); // renksiz gri çelik mavisine çekilir
  return mix(mix(c, dot(c, vec3(.3, .59, .11)) * vec3(.74, 1.02, 1.36), 1. - smoothstep(.12, .34, d)), h * max(m, 1.), smoothstep(.10, .36, w)); }`;
const gec = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function buzRenk([r, g, b]) {
  const m = Math.max(r, g, b), w = Math.max(0, (r - b) / Math.max(m, .001)), k = Math.min(m, 1) * (.5 + .5 * gec(.20, .85, g / Math.max(r, .001)));
  const A = [.003, .007, .014], B = [.03, .30, .76], C = [.66, .94, 1], h = k < .5 ? A.map((v, i) => v + (B[i] - v) * k * 2) : B.map((v, i) => v + (C[i] - v) * (k * 2 - 1));
  const q = gec(.10, .36, w), l = .3 * r + .59 * g + .11 * b, n = b <= r ? [l * .84, l * 1.01, l * 1.20] : [r, g, b]; return n.map((v, i) => v * (1 - q) + h[i] * Math.max(m, 1) * q);
}
const biten = new WeakSet();
function dokuBuzla(t) {
  if (!t?.isCanvasTexture || biten.has(t)) return; biten.add(t);
  const c = t.image, g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { if (d[i] <= d[i + 2]) continue; const r = buzRenk([d[i] / 255, d[i + 1] / 255, d[i + 2] / 255]); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, r[j] * 255); }
  g.putImageData(im, 0, 0); t.needsUpdate = true;
}
// Kendi ürettiğimiz parçaların köşe renkleri, malzeme renkleri ve çizilmiş dokuları (gölgelendiricisi yamalı olanlar zaten BUZ_GLSL'den geçer)
export function buzla(kok) {
  kok.traverse(o => {
    const r = o.geometry?.attributes?.color;
    if (r && !biten.has(r)) { biten.add(r); for (let i = 0; i < r.count; i++) r.setXYZ(i, ...buzRenk([r.getX(i), r.getY(i), r.getZ(i)])); r.needsUpdate = true; }
    const m = o.material; if (!m?.color || biten.has(m) || /^kopek-/.test(m.customProgramCacheKey?.() || '')) return;
    biten.add(m); m.color.setRGB(...buzRenk([m.color.r, m.color.g, m.color.b])); dokuBuzla(m.map); dokuBuzla(m.emissiveMap);
  });
}
// Yalnız rengi buza çeviren sade yama (bayrak gibi ortak malzemelerin bu gemiye özel kopyası)
export function buzYama(mat) {
  mat.customProgramCacheKey = () => 'kopek-buz-' + (mat.map ? 1 : 0);
  mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + BUZ_GLSL).replace('#include <opaque_fragment>', 'outgoingLight = buzTon(outgoingLight);\n#include <opaque_fragment>'); };
  return mat;
}
