// Kıyıdan açığa yumuşak derinlik geçişi (Fırtına Kıyısı). Kara maskelerinden bir kez hesaplanan küçük doku:
// 1 = sığ, 0 = derin. Deniz ve ada resimlerinin suyu rengini aynı dokudan alır → arada dikiş olmaz.
import * as THREE from 'three';
import { KAMERA_YUKARI } from './sahne.js';
import { haritaKaraTestiAl } from '../../../shared/adaMaskeleri.js';

const N = 480, BOY = 2160; // hücre 4,5 m; harita 1800 m + kenar payı

export const DERINLIK_GLSL = `uniform sampler2D uDerinlik;uniform vec3 uOrta;uniform vec3 uSigT;
vec3 derinRenk(vec3 taban,vec2 p){
  vec2 k=(vec2(vnT(p*.05),vnT(p*.05+7.3))-.5)*30.+(vec2(vnT(p*.17+2.1),vnT(p*.17+9.4))-.5)*9.; // kenar kıyı gibi düzensiz
  float d=texture2D(uDerinlik,(p+k)/${BOY}.+.5).r;
  vec3 c=mix(taban,uOrta,smoothstep(.0,.7,d));
  return mix(c,uSigT,smoothstep(.42,1.,d)*.72);
}
`;

export function derinlikDokusuYap({ harita, genislik, dik = {}, cukur = [] }, adalar) {
  const kara = haritaKaraTestiAl(harita), h = BOY / N;
  const yer = i => (i + .5) * h - BOY / 2;
  const K = new Uint8Array(N * N), U = new Float32Array(N * N).fill(1e6);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) K[j * N + i] = kara(yer(i), yer(j), -3.4) ? 1 : 0;
  // Su çizgisi: yalnız ekranda altı su olan kara. Uçurumun arkası sığ görünmez, orada su derindir.
  const b = Math.hypot(KAMERA_YUKARI.x, KAMERA_YUKARI.z), ax = -KAMERA_YUKARI.x / b * 10, az = -KAMERA_YUKARI.z / b * 10;
  for (let j = 3; j < N - 3; j++) for (let i = 3; i < N - 3; i++) {
    if (K[j * N + i] && !K[Math.round(j + az / h) * N + Math.round(i + ax / h)]) U[j * N + i] = 0;
  }
  // Her su çizgisi kendi adasının derinliğiyle başlar
  const ada = adalar.map(a => [a.x, a.z, a.genislik, (dik[a.doku.split('/').pop().replace('.webp', '')] || 0) / h]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (U[j * N + i] === 0) {
    let en = 1e9, der = 0;
    for (const [x, z, g, k] of ada) { const u = Math.hypot(yer(i) - x, yer(j) - z) / g; if (u < en) { en = u; der = k; } }
    U[j * N + i] = der;
  }
  // Uzaklık (iki geçişli)
  const c = Math.SQRT2;
  for (let j = 1; j < N; j++) for (let i = 1; i < N - 1; i++) {
    const q = j * N + i; U[q] = Math.min(U[q], U[q - 1] + 1, U[q - N] + 1, U[q - N - 1] + c, U[q - N + 1] + c);
  }
  for (let j = N - 2; j >= 0; j--) for (let i = N - 2; i > 0; i--) {
    const q = j * N + i; U[q] = Math.min(U[q], U[q + 1] + 1, U[q + N] + 1, U[q + N + 1] + c, U[q + N - 1] + c);
  }
  const veri = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = yer(i), z = yer(j);
    let d = Math.exp(-Math.pow(U[j * N + i] * h / genislik, 1.35) * 1.6);
    for (const [cx, cz, r] of cukur) d *= 1 - Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r)); // mavi delik derin kalır
    veri[j * N + i] = Math.round(d * 255);
  }
  const t = new THREE.DataTexture(veri, N, N, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}
