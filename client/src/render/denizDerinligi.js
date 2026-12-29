// Kıyıdan açığa yumuşak derinlik geçişi (Fırtına Kıyısı). Kara maskelerinden bir kez hesaplanan küçük doku:
// 1 = sığ, 0 = derin. Deniz ve ada resimlerinin suyu rengini aynı dokudan alır → arada dikiş olmaz.
import * as THREE from 'three';
import { KAMERA_YUKARI } from './sahne.js';
import { gurultuDokusuAl } from './grafikProfil.js';
import { haritaKaraTestiAl } from '../../../shared/adaMaskeleri.js';

const N = 480, DOKU_N = 1024, BOY = 2160; // taban uzaklık 4,5 m; kıvrımı pişmiş çıktı 2,1 m/piksel (1 MB)

export const DERINLIK_GLSL = `uniform sampler2D uDerinlik;uniform vec3 uOrta;uniform vec3 uSigT;
vec3 derinRenk(vec3 taban,vec2 p){
  float d=texture2D(uDerinlik,p/${BOY}.+.5).r;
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
  const ham = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = yer(i), z = yer(j);
    let d = Math.exp(-Math.pow(U[j * N + i] * h / genislik, 1.35) * 1.6);
    for (const [cx, cz, r] of cukur) d *= 1 - Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r)); // mavi delik derin kalır
    ham[j * N + i] = d * 255;
  }
  // Zamandan bağımsız kıyı kıvrımı (4× vnT) açılışta bir kez dokuya pişirilir → karede piksel başına 4 doku okuması kalkar
  const nd = gurultuDokusuAl().image.data;
  const pTablo = new Float32Array(DOKU_N);
  for (let k = 0; k < DOKU_N; k++) pTablo[k] = ((k + .5) / DOKU_N - .5) * BOY;
  const tabloYap = (olcek, kayma) => {
    const i0 = new Int32Array(DOKU_N), i1 = new Int32Array(DOKU_N), f = new Float32Array(DOKU_N);
    for (let k = 0; k < DOKU_N; k++) {
      const t = (pTablo[k] * olcek + kayma) * 16 - .5, fl = Math.floor(t);
      i0[k] = fl & 255; i1[k] = (fl + 1) & 255; f[k] = t - fl;
    }
    return { i0, i1, f };
  };
  const T0 = tabloYap(.05, 0), T1 = tabloYap(.05, 7.3), T2 = tabloYap(.17, 2.1), T3 = tabloYap(.17, 9.4);
  const vnOku = (T, oi, y0, y1, fy) => {
    const x0 = T.i0[oi], x1 = T.i1[oi], fx = T.f[oi];
    const a = nd[(y0 + x0) << 2], b0 = nd[(y0 + x1) << 2], c0 = nd[(y1 + x0) << 2], d0 = nd[(y1 + x1) << 2];
    return ((a + (b0 - a) * fx) * (1 - fy) + (c0 + (d0 - c0) * fx) * fy) * (1 / 255);
  };
  const veri = new Uint8Array(DOKU_N * DOKU_N);
  const invH = N / BOY, sonIdx = N - 1;
  for (let oj = 0; oj < DOKU_N; oj++) {
    const pz = pTablo[oj], sat = oj * DOKU_N;
    const y0a = T0.i0[oj] << 8, y1a = T0.i1[oj] << 8, fya = T0.f[oj];
    const y0b = T1.i0[oj] << 8, y1b = T1.i1[oj] << 8, fyb = T1.f[oj];
    const y0c = T2.i0[oj] << 8, y1c = T2.i1[oj] << 8, fyc = T2.f[oj];
    const y0d = T3.i0[oj] << 8, y1d = T3.i1[oj] << 8, fyd = T3.f[oj];
    for (let oi = 0; oi < DOKU_N; oi++) {
      const kx = (vnOku(T0, oi, y0a, y1a, fya) - .5) * 30 + (vnOku(T2, oi, y0c, y1c, fyc) - .5) * 9;
      const kz = (vnOku(T1, oi, y0b, y1b, fyb) - .5) * 30 + (vnOku(T3, oi, y0d, y1d, fyd) - .5) * 9;
      const u = (pTablo[oi] + kx + BOY * .5) * invH - .5;
      const v = (pz + kz + BOY * .5) * invH - .5;
      let ux0, ux1, ufx;
      if (u <= 0) { ux0 = ux1 = 0; ufx = 0; }
      else if (u >= sonIdx) { ux0 = ux1 = sonIdx; ufx = 0; }
      else { ux0 = u | 0; ux1 = ux0 + 1; ufx = u - ux0; }
      let vy0, vy1, vfy;
      if (v <= 0) { vy0 = vy1 = 0; vfy = 0; }
      else if (v >= sonIdx) { vy0 = vy1 = sonIdx; vfy = 0; }
      else { vy0 = v | 0; vy1 = vy0 + 1; vfy = v - vy0; }
      const r0 = vy0 * N, r1 = vy1 * N;
      const h00 = ham[r0 + ux0], h10 = ham[r0 + ux1], h01 = ham[r1 + ux0], h11 = ham[r1 + ux1];
      veri[sat + oi] = Math.round((h00 + (h10 - h00) * ufx) * (1 - vfy) + (h01 + (h11 - h01) * ufx) * vfy);
    }
  }
  const t = new THREE.DataTexture(veri, DOKU_N, DOKU_N, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}
