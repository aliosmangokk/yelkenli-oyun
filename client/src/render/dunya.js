import * as THREE from 'three';
import { ADALAR, HARITA_YARI, karaAyarla, karaYenile, simHaritaSec } from '../../../shared/sim.js';
import { haritaBul, gecerliHaritaId } from '../../../shared/haritalar.js';
import { haritaKaraTestiAl } from '../../../shared/adaMaskeleri.js';
import { doku } from './doku.js';
import { MPAY } from './adaMaske.js';
import { adaYukle, adaOnYukle, adaMaxBoyutAyarla } from './adaYukle.js';
import { GUNES, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import { grafikAyarAl, grafikProfilDinle, gurultuDokusuAl } from './grafikProfil.js';

// Çoklu Harita 2.5D Ada Görsel Kayıt Defteri (Map 1: 4K Tropikal · Map 2: Donmuş Kuzey Fiyordu)
export const ADA_GORSEL = haritaBul('map3').adaGorsel;
// Santorini kıyı dalgasının renkleri; deniz değişince (main.js) güncellenir
export const ADA_KIYI = { uKenar: { value: new THREE.Vector3(0.135, 0.49, 0.545) }, uEtek: { value: new THREE.Vector3(0.115, 0.52, 0.51) } };
// Kuru kara ızgarasından kıyıya uzaklık dokusu (maske pikseli × 8); tek piksellik benekler sayılmaz
function mesafeDokusu(kara, w, h) {
  const d = new Float32Array(w * h), px = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0;
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) n += kara[Math.min(h - 1, Math.max(0, y + v)) * w + Math.min(w - 1, Math.max(0, x + u))] || 0;
    d[y * w + x] = n >= 5 ? 0 : 1e4;
  }
  const bak = (x, y, ek, i) => { if (x >= 0 && y >= 0 && x < w && y < h) d[i] = Math.min(d[i], d[y * w + x] + ek); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; bak(x - 1, y, 1, i); bak(x, y - 1, 1, i); bak(x - 1, y - 1, 1.414, i); bak(x + 1, y - 1, 1.414, i); }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; bak(x + 1, y, 1, i); bak(x, y + 1, 1, i); bak(x + 1, y + 1, 1.414, i); bak(x - 1, y + 1, 1.414, i); }
  for (let i = 0; i < px.length; i++) px[i] = Math.min(255, Math.round(d[i] * 8));
  const t = new THREE.DataTexture(px, w, h, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

export function dunyaKur(S, deniz, ilkHaritaId = 'map3', R = null) {
  let aktifHaritaId = gecerliHaritaId(ilkHaritaId);
  let haritaCfg = haritaBul(aktifHaritaId);
  simHaritaSec(aktifHaritaId);
  const adalar = [], karaVeri = [];
  const adaGrup = new THREE.Group();
  S.add(adaGrup);
  const v = new THREE.Vector3();
  // Zemin noktası → ada görselinin uv'si (kamera ekran eksenleri boyunca izdüşüm).
  const uvBul = (A, x, z) => { v.set(x - A.x, 0, z - A.z); let u = v.dot(KAMERA_SAG) / A.en + .5; const w = v.dot(KAMERA_YUKARI) / A.boy + .5; if (A.ayna) u = 1 - u; return [u, w]; };
  const karaMi = (A, x, z) => { const [u, w] = uvBul(A, x, z); if (u < 0 || u > 1 || w < 0 || w > 1) return false; const ix = Math.min(A.kw - 1, (u * A.kw) | 0), iy = Math.min(A.kh - 1, ((1 - w) * A.kh) | 0); return A.kara[iy * A.kw + ix] === 1; };
  // 8 yönlü dairesel kıyı çarpışma kontrolü + görsel gövde payı:
  // 4K ada görselleri henüz yüklenirken dahi ön-hesaplı 240px kara maskesi (adaMaskeleri.js) anında devrede olur —
  // böylece NPC'ler asla ilk karede adanın içine doğmaz veya adadan geçmez!
  let oncedenKaraFn = haritaKaraTestiAl(aktifHaritaId);
  const karaTestFn = (x, z, pay) => {
    if (karaVeri.length < haritaCfg.adalar.length && oncedenKaraFn) {
      return oncedenKaraFn(x, z, pay);
    }
    for (let i = 0; i < karaVeri.length; i++) {
      const A = karaVeri[i];
      const r = (pay || 0) + (A.adaIdx === 0 ? 4.2 : 3.4);
      if (Math.abs(x - A.x) > A.en * 0.65 + r || Math.abs(z - A.z) > A.boy * 0.65 + r) continue;
      if (karaMi(A, x, z)) return true;
      if (r > 0) {
        const d = r * 0.7071;
        if (
          karaMi(A, x + r, z) || karaMi(A, x - r, z) || karaMi(A, x, z + r) || karaMi(A, x, z - r) ||
          karaMi(A, x + d, z + d) || karaMi(A, x - d, z + d) || karaMi(A, x + d, z - d) || karaMi(A, x - d, z - d)
        ) return true;
        // Geniş payda (NPC) dış halka küçük kayaları ıskalamasın: yarı yarıçapta ikinci halka
        if (r > 9) {
          const h = r * 0.5, e = h * 0.7071;
          if (
            karaMi(A, x + h, z) || karaMi(A, x - h, z) || karaMi(A, x, z + h) || karaMi(A, x, z - h) ||
            karaMi(A, x + e, z + e) || karaMi(A, x - e, z + e) || karaMi(A, x + e, z - e) || karaMi(A, x - e, z - e)
          ) return true;
        }
      }
    }
    return false;
  };
  karaAyarla(karaTestFn, aktifHaritaId);

  // Tropikal, Karlı, Santorini & Ruh Ağacı Koyu Ada Shader'ı (Map 1/2/3 birebir korunur; 'ruh' derin gece ametist kristali)
  const uAbisGorunur = { value: 1.0 };
  const adaMatYap = (tex, karli = false, santorini = false, ruh = false) => new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uLagun: { value: new THREE.Color(ruh ? 0x040819 : santorini ? 0x0e6e84 : karli ? 0x0f6e80 : 0x147b89) },
      uGunes: { value: new THREE.Color(ruh ? 0x7a96d4 : santorini ? 0xfff5e4 : karli ? 0xf6faff : 0xf6ead0) },
      uDoygun: { value: haritaCfg.doygunluk ?? 1.12 },
      uMipBias: { value: grafikAyarAl().adaMipBias || 0.0 },
      uSantorini: { value: santorini ? 1.0 : 0.0 },
      uRuh: { value: ruh ? 1.0 : 0.0 },
      uT: { value: 0.0 },
      uAbis: uAbisGorunur,
      uKenar: ADA_KIYI.uKenar, uEtek: ADA_KIYI.uEtek,
      uMesafe: { value: null }, uMesafeM: { value: 0 }, uUvM: { value: new THREE.Vector2(1, 1) }, uNoise: { value: gurultuDokusuAl() }
    },
    vertexShader: `varying vec2 vUv; varying vec2 vW; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform sampler2D uTex; uniform vec3 uLagun; uniform vec3 uGunes; uniform float uDoygun; uniform float uMipBias; uniform float uSantorini; uniform float uRuh; uniform float uT; uniform float uAbis; uniform vec3 uKenar; uniform vec3 uEtek;
uniform float uMesafeM; uniform sampler2D uMesafe; uniform sampler2D uNoise; uniform vec2 uUvM;
varying vec2 vUv;
varying vec2 vW;
float rHash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rHucre(vec2 uv){ vec2 g = uv * vec2(13.0, 8.0); vec2 id = floor(g); vec2 f = fract(g); f = f * f * (3.0 - 2.0 * f); return mix(mix(rHash(id), rHash(id + vec2(1.0, 0.0)), f.x), mix(rHash(id + vec2(0.0, 1.0)), rHash(id + vec2(1.0, 1.0)), f.x), f.y); }
float vnT(vec2 p){ return texture2D(uNoise, p * 0.0625).r; }
void main(){
  vec4 c = texture2D(uTex, vUv, uMipBias);
  bool yeniKiyi = uMesafeM > 0.0; // yalnız Santorini adalarında kıyı verisi var
  if (c.a < 0.015 && !yeniKiyi) discard;
  vec3 col = c.rgb;
  float kenarA;
  if (uRuh > 0.5) {
    float morFark = (col.b - col.g) * 0.96 + (col.r - col.g) * 0.74;
    float morMaske = smoothstep(0.08, 0.36, morFark) * smoothstep(0.14, 0.50, max(col.b, col.r));
    if (morMaske > 0.004) {
      vec3 koyuMorCol = vec3(pow(col.r, 1.32) * 0.78, pow(col.g, 1.75) * 0.40, pow(col.b, 1.08) * 1.06);
      float hFaz = rHucre(vUv) * 6.283185;
      float loop1 = 0.5 + 0.5 * sin(uT * 1.95 + hFaz);
      float loop2 = 0.5 + 0.5 * sin(uT * 3.15 - hFaz * 1.7 + vUv.x * 16.0);
      float nefes = mix(0.56, 1.48, pow(loop1 * 0.74 + loop2 * 0.26, 1.42));
      float cekirdek = smoothstep(0.62, 0.95, col.b) * pow(loop2, 3.2) * 0.34;
      vec3 kristalIsik = koyuMorCol * nefes + vec3(0.36, 0.14, 0.85) * cekirdek;
      col = mix(col, kristalIsik, morMaske);
    }
    col = mix(col * 0.84, col, morMaske);
    kenarA = smoothstep(0.02, 0.48, c.a);
    float kiyiTint = (1.0 - smoothstep(0.12, 0.72, c.a)) * 0.52;
    col = mix(col, vec3(0.016, 0.032, 0.105), kiyiTint);
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), kenarA * uAbis);
    return;
  }
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(luma), col, uDoygun);
  float golgeK = (1.0 - smoothstep(0.16, 0.68, luma)) * 0.11;
  col = mix(col, uLagun * (0.62 + luma * 0.55), golgeK);
  float aydinK = smoothstep(0.48, 0.92, luma) * 0.07;
  col = mix(col, col * uGunes * 1.02, aydinK);
  if (yeniKiyi) {
    float t = uT;
    float dm = texture2D(uMesafe, vUv).r * 31.875 * uMesafeM;          // kıyıya uzaklık (m)
    vec2 yon = dFdy(vUv) / uUvM; yon /= max(length(yon), 1e-7);
    vec2 ust = yon * uUvM;                                              // ekranda 1 m yukarı
    float on = smoothstep(0.3, 2.2, dm - texture2D(uMesafe, vUv + ust * 4.0).r * 31.875 * uMesafeM); // 1 = ön kıyı
    float maxC = max(col.r, max(col.g, col.b)), minC = min(col.r, min(col.g, col.b));
    float beyazKopuk = smoothstep(0.60, 0.84, luma) * (1.0 - smoothstep(0.08, 0.24, maxC - minC));
    float suKarakter = smoothstep(0.015, 0.13, col.b - col.r) * smoothstep(-0.01, 0.09, col.g - col.r) * (1.0 - beyazKopuk);
    float yariSaydam = 1.0 - smoothstep(0.45, 0.96, c.a);
    float kenarFade = smoothstep(0.0, 0.03, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
    // 1) Su altı eteği: kaya ekranda aşağı doğru biraz daha devam eder, suyla hafif kırılır
    vec2 kir = vec2(sin(vW.y * 0.55 + t * 1.3) + sin(vW.x * 0.23 - t * 0.9), sin(vW.x * 0.47 + t * 1.1)) * uUvM * 0.22;
    float eA = 0.0; vec3 eRenk = vec3(0.0);
    float uzanti = 0.65 + 0.8 * vnT(vW * 0.11 + 3.0);                    // etek her yerde aynı boyda değil
    float eT = 0.0;
    for (int k = 1; k <= 12; k++) {
      float kk = float(k);
      vec4 s = texture2D(uTex, vUv + ust * (kk * 0.85 * uzanti) + kir * (0.5 + kk * 0.22), 1.6 + kk * 0.2);
      float w = smoothstep(0.25, 0.95, s.a) * (1.0 - (kk - 1.0) / 12.0);
      eRenk += s.rgb * w; eT += w; eA = max(eA, w);
    }
    eRenk /= max(eT, 1e-4);
    eA = mix(eA, min(1.0, eT / 4.5), 0.6);
    eRenk = mix(eRenk * 0.78, uEtek, 0.50);           // su altındaki kaya: yeşile çalan, yarı seçilen
    eA *= 0.80 * (1.0 - smoothstep(0.55, 0.95, c.a)) * kenarFade;
    // 2) Resmin kendi boyalı suyu: deniz rengine yaklaşır, arka yüzde silinir, uzakta erir
    col = mix(col, uKenar * (0.62 + 0.58 * luma), yariSaydam * suKarakter * 0.55);
    float disSu = smoothstep(0.2, 1.8, dm);
    float ca = c.a;
    ca *= 1.0 - disSu * (1.0 - on) * yariSaydam * max(suKarakter, beyazKopuk) * 0.92;
    ca *= 1.0 - smoothstep(5.0, 13.0, dm) * yariSaydam;
    ca *= mix(1.0, kenarFade, yariSaydam);
    // 3) Kıyı canlılığı, yalnız ön kıyıda: kayaya yapışıp nefes alan köpük + tek sakin dalga
    float kopuk = 0.0, kabar = 0.0;
    if (dm > 0.15 && dm < 9.0 && on > 0.0) {
      float dUst = (texture2D(uMesafe, vUv + ust * 3.0).r + texture2D(uMesafe, vUv + ust * 7.0).r) * 15.9375 * uMesafeM;
      float onK = smoothstep(0.1, 3.2, dm - dUst);                           // yumuşak ön kıyı: dikey dilim bırakmaz
      float sahil = vnT(vW * 0.045);
      vec2 kvr = vec2(vnT(vW * 0.21 + vec2(t * 0.06, 0.0)), vnT(vW * 0.21 + vec2(5.2, -t * 0.05)));
      vec2 lp = vW * 0.7 + kvr * 2.0;
      float kopN = vnT(lp * 1.5 - vec2(t * 0.04, 0.0)) * 0.6 + vnT(lp * 3.7 + vec2(0.0, t * 0.06)) * 0.4;
      float kivrim = dm + (vnT(vW * 0.17 + vec2(t * 0.04, 0.0)) - 0.5) * 1.8;
      float nefes = 0.5 + 0.5 * sin(t * 0.85 + sahil * 14.0);
      float yapis = (1.0 - smoothstep(0.4, 1.3 + 1.2 * nefes, kivrim)) * smoothstep(0.30, 0.68, kopN);
      float faz = t * 0.13 + sahil * 1.6; float x = fract(faz);
      float cephe = mix(6.5, 0.7, smoothstep(0.0, 0.78, x));
      float guc = smoothstep(0.05, 0.45, x) * (1.0 - smoothstep(0.70, 1.0, x));
      float parca = smoothstep(0.30, 0.66, vnT(vW * 0.12 + vec2(t * 0.03, 0.0)));
      float d = kivrim - cephe;
      float tepe = smoothstep(-0.8, 0.0, d) * (1.0 - smoothstep(0.0, 1.2, d));
      float iz = smoothstep(0.0, 0.9, d) * (1.0 - smoothstep(1.0, 3.2, d)) * smoothstep(0.46, 0.70, kopN);
      float bant = onK * kenarFade * smoothstep(0.15, 0.7, dm) * (1.0 - smoothstep(6.0, 9.0, dm));
      float karaUstu = 1.0 - smoothstep(0.75, 0.95, c.a) * (1.0 - suKarakter) * (1.0 - beyazKopuk);
      kopuk = clamp(yapis * 0.85 + (tepe * (0.3 + 0.7 * kopN) + iz * 0.45) * guc * parca * 0.8, 0.0, 1.0) * bant * karaUstu;
      kabar = smoothstep(-2.4, -0.7, d) * (1.0 - smoothstep(-0.7, 0.0, d)) * guc * parca * bant * karaUstu;
    }
    // alttan üste: etek → ada resmi → köpük
    vec3 rgb = eRenk; float A = ca + eA * (1.0 - ca);
    rgb = mix(rgb, col, ca / max(A, 1e-4));
    // katmanlar: camsı kabarma → köpük
    float k3 = kabar * 0.16;   float A4 = k3 + A * (1.0 - k3); rgb = mix(rgb, uEtek * 1.3, k3 / max(A4, 1e-4));
    float k4 = kopuk * 0.70;   float A2 = k4 + A4 * (1.0 - k4);
    rgb = mix(rgb, mix(vec3(0.62, 0.80, 0.83), vec3(0.88, 0.95, 0.96), kopuk), k4 / max(A2, 1e-4));
    if (A2 < 0.004) discard;
    gl_FragColor = vec4(clamp(rgb, 0.0, 1.0), A2 * uAbis);
    return;
  }
  if (uSantorini > 0.5) {
    // 1) Kuru kara/kaya/kumsal tam net kalırken dış boyalı su denizle pürüzsüz bütünleşir
    float maxC = max(col.r, max(col.g, col.b));
    float minC = min(col.r, min(col.g, col.b));
    float doygunluk = maxC - minC;
    float beyazKopuk = smoothstep(0.60, 0.84, luma) * (1.0 - smoothstep(0.08, 0.24, doygunluk));
    float suKarakter = smoothstep(0.015, 0.13, col.b - col.r) * smoothstep(-0.01, 0.09, col.g - col.r) * (1.0 - beyazKopuk);
    float yariSaydam = 1.0 - smoothstep(0.45, 0.96, c.a);
    // Bize bakan yüz: ekranda yukarı çıkınca kara (alfa) artıyorsa ön kıyı, azalıyorsa adanın arkası
    vec2 yukari = dFdy(vUv);
    yukari *= 0.03 / max(length(yukari), 1e-7);
    float onYuz = smoothstep(-0.02, 0.14, texture2D(uTex, vUv + yukari, 2.0).a - texture2D(uTex, vUv - yukari, 2.0).a);
    float boyaliSu = yariSaydam * suKarakter;

    // Kıyıdaki su altı sığlık rengini Zümrüt-Safir sığlığına tam eşle (sert sınır yok!)
    vec3 hedefSig = vec3(0.115, 0.485, 0.545) * (0.62 + 0.58 * luma);
    col = mix(col, hedefSig, boyaliSu * 0.58);

    // Rastgele gitgelli dalga yalaması: denizden gelen köpükler adanın ıslak kıyı kenarına vurup geri çekilir!
    float faz = sin(vW.x * 0.11 + vW.y * 0.09) * 3.1 + cos(vW.x * 0.17 - vW.y * 0.14) * 2.4;
    float gitGel = (sin(uT * 1.48 + faz) * 0.11 + sin(uT * 0.85 - faz * 0.7) * 0.05) * onYuz;
    float kiyiHatti = smoothstep(0.16, 0.52, c.a + gitGel) * (1.0 - smoothstep(0.58, 0.86, c.a + gitGel * 0.6));
    float kopukKirik = smoothstep(0.15, 0.85, 0.5 + 0.5 * sin(vW.x * 0.42 + vW.y * 0.36 + uT * 0.6) * cos(vW.x * 0.29 - vW.y * 0.48 - uT * 0.5));
    float canliKopuk = kiyiHatti * kopukKirik * smoothstep(-0.15, 0.85, sin(uT * 1.75 + faz * 1.2)) * (0.45 + 0.55 * suKarakter);
    canliKopuk *= onYuz;
    col = mix(col, vec3(0.92, 0.965, 0.975), clamp(canliKopuk * 0.55, 0.0, 0.52));
    // Arka yüzde resme boyalı köpük ve sığlık halesi silinir: kıyı net biter
    float arkaSil = (1.0 - onYuz) * yariSaydam * max(beyazKopuk, suKarakter);

    float aHam = clamp(c.a + gitGel * 0.45 * yariSaydam, 0.0, 1.0);
    kenarA = smoothstep(0.03, 0.82, aHam);
    kenarA = pow(max(1e-4, kenarA), 1.0 + suKarakter * 1.45 * yariSaydam);
    kenarA = max(kenarA, smoothstep(0.14, 0.62, c.a) * beyazKopuk * 0.78);
    kenarA = max(kenarA, canliKopuk * 0.55);
    kenarA *= 1.0 - arkaSil * 0.92;
  } else {
    kenarA = smoothstep(0.02, 0.42, c.a);
    float kiyiTint = (1.0 - smoothstep(0.12, 0.78, c.a)) * 0.47;
    col = mix(col, vec3(0.10, 0.53, 0.60), kiyiTint);
  }
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), kenarA * uAbis);
}`,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const adaMatHavuz = [];
  function adaMatAl(karli, santorini = false, ruh = false) {
    const eski = adaMatHavuz.pop();
    if (!eski) return adaMatYap(null, karli, santorini, ruh);
    const u = eski.uniforms;
    u.uTex.value = null;
    u.uLagun.value.setHex(ruh ? 0x040819 : santorini ? 0x0e6e84 : karli ? 0x0f6e80 : 0x147b89);
    u.uGunes.value.setHex(ruh ? 0x7a96d4 : santorini ? 0xfff5e4 : karli ? 0xf6faff : 0xf6ead0);
    u.uDoygun.value = haritaCfg.doygunluk ?? 1.12;
    u.uMipBias.value = grafikAyarAl().adaMipBias || 0.0;
    u.uSantorini.value = santorini ? 1.0 : 0.0;
    u.uRuh.value = ruh ? 1.0 : 0.0;
    u.uT.value = 0.0;
    return eski;
  }

  // Arka planda hazırlanan adaları kare başına 1 tane ekrana al (Ada 0 başlangıç limanı öncelikli!)
  const adaKuyruk = [];
  const urlDokuCache = new Map(); // Aynı 4K görseli paylaşan adalar (ör. Ada 3 & Ada 7) tek GPU dokusunu paylaşır → kapalı ImageBitmap siyahlığı 0!
  let adaRaf = 0;
  let yuklemeNesil = 1;
  function adaKuyrukIsle() {
    adaRaf = 0;
    const is = adaKuyruk.shift();
    if (is && is.nesil === yuklemeNesil) {
      const { i, ayna, M, gecitler, url } = is;
      const mMesh = adalar[i], ud = mMesh.userData;
      let kayit = urlDokuCache.get(url);
      if (!kayit) {
        const tex = new THREE.Texture(M.img);
        tex.flipY = false; // ImageBitmap çevrilemez; dikey çevirme düzlemin uv'sinde yapılır
        tex.anisotropy = grafikAyarAl().adaAnisotropy;
        tex.onUpdate = () => { M.img.close?.(); tex.onUpdate = null; }; // GPU'ya geçince RAM kopyasını bırak
        tex.needsUpdate = true;
        R?.initTexture(tex);
        // Köprü altı geçit kanallarını kuru-kara çarpışma maskesinden aç (kemer ayakları katı kalır!)
        const karaKopya = new Uint8Array(M.kara);
        if (Array.isArray(gecitler) && gecitler.length) {
          for (const [u0, v0, u1, v1] of gecitler) {
            const ix0 = Math.max(0, Math.floor(u0 * M.kw)), ix1 = Math.min(M.kw - 1, Math.ceil(u1 * M.kw));
            const iy0 = Math.max(0, Math.floor(v0 * M.kh)), iy1 = Math.min(M.kh - 1, Math.ceil(v1 * M.kh));
            for (let iy = iy0; iy <= iy1; iy++) {
              for (let ix = ix0; ix <= ix1; ix++) karaKopya[iy * M.kw + ix] = 0;
            }
          }
        }
        const kiyi = new THREE.DataTexture(M.kiyi, M.W, M.H, THREE.RGBAFormat);
        kiyi.flipY = true;
        kiyi.minFilter = kiyi.magFilter = THREE.LinearFilter;
        kiyi.needsUpdate = true;
        kayit = { tex, kiyi, kara: karaKopya, kw: M.kw, kh: M.kh, mesafe: aktifHaritaId === 'map3' ? mesafeDokusu(M.kara, M.kw, M.kh) : null };
        urlDokuCache.set(url, kayit);
      }
      mMesh.material.uniforms.uTex.value = kayit.tex;
      if (kayit.mesafe) {
        const U = mMesh.material.uniforms;
        U.uMesafe.value = ud.mesafeTex = kayit.mesafe;
        U.uMesafeM.value = ud.genislik / M.kw;
        U.uUvM.value.set(1 / ud.genislik, 1 / (ud.genislik * ud.oran));
      }
      ud.hazir = true;
      ud.kiyiTex = kayit.kiyi;
      const boy = ud.genislik * ud.oran;
      deniz.adaMaskesi(i, kayit.kiyi, ud.wx, ud.wz, ud.genislik * (1 + 2 * MPAY), boy + 2 * MPAY * ud.genislik, ayna);
      karaVeri.push({ adaIdx: i, x: ud.wx, z: ud.wz, en: ud.genislik, boy, ayna, kara: kayit.kara, kw: kayit.kw, kh: kayit.kh });
      karaYenile(aktifHaritaId);
    } else if (is) {
      is.M?.img?.close?.();
    }
    if (adaKuyruk.length) adaRaf = requestAnimationFrame(adaKuyrukIsle);
  }

  const ustTexYukleyici = new THREE.TextureLoader();
  function adalariYukle(hid) {
    yuklemeNesil++;
    const nesil = yuklemeNesil;
    aktifHaritaId = gecerliHaritaId(hid);
    haritaCfg = haritaBul(aktifHaritaId);
    oncedenKaraFn = haritaKaraTestiAl(aktifHaritaId);
    simHaritaSec(aktifHaritaId);
    karaAyarla(karaTestFn, aktifHaritaId);
    karaVeri.length = 0;
    // Eski haritanın adalarını (ve köprü üst katmanlarını) GPU belleğinden sil (paylaşımlı dokular 1 kez silinir)
    const silinenTex = new Set();
    adalar.forEach((m, i) => {
      adaGrup.remove(m);
      deniz.adaMaskesiSil(i);
      if (m.userData.kiyiTex && !silinenTex.has(m.userData.kiyiTex)) { silinenTex.add(m.userData.kiyiTex); m.userData.kiyiTex.dispose(); }
      const ut = m.material.uniforms.uTex.value;
      if (ut && !silinenTex.has(ut)) { silinenTex.add(ut); ut.dispose(); }
      m.material.uniforms.uTex.value = null;
      m.userData.mesafeTex?.dispose();
      m.material.uniforms.uMesafe.value = null;
      m.material.uniforms.uMesafeM.value = 0;
      m.geometry.dispose();
      adaMatHavuz.push(m.material);
      const um = m.userData.ustMesh;
      if (um) {
        adaGrup.remove(um);
        um.material.uniforms.uTex.value?.dispose();
        um.geometry.dispose();
        um.material.dispose();
      }
    });
    urlDokuCache.clear();
    adalar.length = 0;
    if (haritaCfg.ozelAda) return; // render/camDenizi.js çizer; çarpışma ön-hesaplı maskeden
    const gorseller = haritaCfg.adaGorsel;
    adaMaxBoyutAyarla(R?.capabilities?.maxTextureSize || 4096);
    haritaCfg.adalar.forEach(([x, z], i) => {
      const a = gorseller[i % gorseller.length], boy = a.genislik * a.boy / a.en;
      adaYukle(a.url, !!a.karli).then(M => {
        if (nesil !== yuklemeNesil) { M?.img?.close?.(); return; }
        const oge = { nesil, i, ayna: !!a.ayna, M, gecitler: a.gecitler || null, url: a.url };
        if (i === 0) adaKuyruk.unshift(oge);
        else adaKuyruk.push(oge);
        if (!adaRaf) adaRaf = requestAnimationFrame(adaKuyrukIsle);
      }, e => console.warn('Ada görseli yüklenemedi:', a.url, e));
      const sntMi = !!a.santorini || aktifHaritaId === 'map3';
      const ruhMi = !!a.ruh || aktifHaritaId === 'ruh';
      const mat = adaMatAl(!!a.karli, sntMi, ruhMi);
      const geo = new THREE.PlaneGeometry(a.genislik, boy), uv = geo.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - uv.getY(k));
      const m = new THREE.Mesh(geo, mat);
      if (a.ayna) m.scale.x = -1;
      m.position.set(x, 0, z).addScaledVector(KAMERA_YON, -95); m.quaternion.copy(KAMERA_DONUS); m.renderOrder = -1;
      m.userData = { wx: x, wz: z, genislik: a.genislik, bazGenislik: a.genislik, oran: a.boy / a.en, ayna: !!a.ayna, url: a.url, kiyiTex: null, hazir: false, ustMesh: null };
      m.visible = false;
      adaGrup.add(m); adalar.push(m);
      // 2. Katman: Köprü kemerleri & asma köprüler geminin ÜSTÜNDE çizilir (gerçek altından geçme derinliği!)
      if (a.ustKatman) {
        ustTexYukleyici.load(a.ustKatman, ustTex => {
          if (nesil !== yuklemeNesil) { ustTex.dispose(); return; }
          ustTex.anisotropy = grafikAyarAl().adaAnisotropy;
          const ustMat = adaMatYap(ustTex, !!a.karli, sntMi, ruhMi);
          ustMat.depthTest = false;
          const ustGeo = new THREE.PlaneGeometry(a.genislik, boy);
          const um = new THREE.Mesh(ustGeo, ustMat);
          if (a.ayna) um.scale.x = -1;
          um.position.copy(m.position);
          um.quaternion.copy(KAMERA_DONUS);
          um.renderOrder = 10;
          um.visible = m.visible;
          m.userData.ustMesh = um;
          adaGrup.add(um);
        }, undefined, () => {});
      }
    });
  }
  adalariYukle(aktifHaritaId);

  // ---- 3) Canlı 3D Ada Mikro Detayları (InstancedMesh: Fener Işıkları + Uçan Martılar + Liman/Volkan Dumanı = Toplam 3 Draw Call!) ----
  const fenerDoku = doku(64, 64, g => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,248,200,1)');
    gr.addColorStop(0.28, 'rgba(255,186,74,0.82)');
    gr.addColorStop(0.62, 'rgba(255,122,36,0.26)');
    gr.addColorStop(1, 'rgba(255,90,20,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
  const martiDoku = doku(64, 64, g => {
    g.strokeStyle = 'rgba(252,250,242,0.95)';
    g.lineWidth = 4.5; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(8, 36); g.quadraticCurveTo(20, 18, 32, 32); g.quadraticCurveTo(44, 18, 56, 36); g.stroke();
  });
  const dumanDoku = doku(64, 64, g => {
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(218,214,205,0.46)');
    gr.addColorStop(0.55, 'rgba(170,174,178,0.20)');
    gr.addColorStop(1, 'rgba(150,158,165,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });

  const FENER_KAP = 96, MARTI_KAP = 64, DUMAN_KAP = 48;
  const fenerler = [];
  const martilar = [];
  const dumanlar = [];
  function adaMikroDetayKur() {
    fenerler.length = 0;
    martilar.length = 0;
    dumanlar.length = 0;
    if (haritaCfg.ozelAda) return; // fener/martı/duman yok
    const hAdalar = haritaCfg.adalar || ADALAR;
    const hGorsel = haritaCfg.adaGorsel || ADA_GORSEL;
    hAdalar.forEach(([ax, az], i) => {
      const a = hGorsel[i % hGorsel.length];
      const r = a.genislik * 0.28;
      // Fenerler: Ana kale limanında 8 sıcak liman feneri, diğer adalarda 3'er fener/meşale
      const fSay = i === 0 ? 8 : 3;
      for (let k = 0; k < fSay && fenerler.length < FENER_KAP; k++) {
        const aci = (k / fSay) * Math.PI * 2 + i * 0.7;
        const uzak = i === 0 ? r * (0.72 + (k % 2) * 0.28) : r * (0.45 + (k % 2) * 0.35);
        fenerler.push({
          x: ax + Math.cos(aci) * uzak,
          z: az + Math.sin(aci) * uzak,
          y: 2.8 + (k % 3) * 1.4,
          boy: i === 0 ? 6.8 : 5.4,
          faz: i * 1.9 + k * 2.3,
          hiz: 2.2 + (k % 3) * 0.7
        });
      }
      // Martılar: Her ada üstünde süzülen 3'er deniz kuşu
      for (let k = 0; k < 3 && martilar.length < MARTI_KAP; k++) {
        martilar.push({
          ax, az,
          yaricap: a.genislik * (0.28 + k * 0.14),
          aci: i * 1.4 + k * 2.1,
          hiz: (0.26 + k * 0.08) * (k % 2 ? 1 : -1),
          yuk: 14 + k * 4.2,
          boy: 3.1 + (k % 2) * 0.7
        });
      }
      // Liman Baca Dumanı: 3 Ana Liman (0, 2, 5)
      if (i === 0 || i === 2 || i === 5) {
        const dSay = i === 0 ? 7 : 5;
        for (let k = 0; k < dSay && dumanlar.length < DUMAN_KAP; k++) {
          dumanlar.push({
            ox: ax + (i === 0 ? -14 : 0) + (k % 3 - 1) * 5,
            oz: az + (i === 0 ? -12 : 0) + (k % 2 - 0.5) * 4,
            faz: k / dSay,
            omur: 6.4,
            maxBoy: 13,
            yuk: 16
          });
        }
      }
    });
  }
  adaMikroDetayKur();

  const billGeo = new THREE.PlaneGeometry(1, 1);
  const fenerInst = new THREE.InstancedMesh(
    billGeo,
    new THREE.MeshBasicMaterial({ map: fenerDoku, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0.78, fog: false }),
    FENER_KAP
  );
  fenerInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  fenerInst.frustumCulled = false;
  fenerInst.renderOrder = 2;

  const martiGeo = new THREE.PlaneGeometry(1, 1);
  martiGeo.rotateX(-Math.PI / 2);
  const martiInst = new THREE.InstancedMesh(
    martiGeo,
    new THREE.MeshBasicMaterial({ map: martiDoku, transparent: true, depthWrite: false, opacity: 0.85, fog: false }),
    MARTI_KAP
  );
  martiInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  martiInst.frustumCulled = false;
  martiInst.renderOrder = 6;

  const dumanInst = new THREE.InstancedMesh(
    billGeo,
    new THREE.MeshBasicMaterial({ map: dumanDoku, transparent: true, depthWrite: false, depthTest: false, opacity: 0.42, fog: false }),
    DUMAN_KAP
  );
  dumanInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  dumanInst.frustumCulled = false;
  dumanInst.renderOrder = 3;

  S.add(fenerInst, martiInst, dumanInst);

  const bulutDoku = doku(256, 256, g => { for (let i = 0; i < 16; i++) { const x = 50 + Math.random() * 156, y = 70 + Math.random() * 116, r = 28 + Math.random() * 48, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
  // InstancedMesh Batching: 12 bulut + 12 gölge = 24 draw call yerine 2 draw call!
  const BULUT_SAYI = 12;
  const bulutGeo = new THREE.PlaneGeometry(1, 1);
  bulutGeo.rotateX(-Math.PI / 2);
  const bulutInst = new THREE.InstancedMesh(
    bulutGeo,
    new THREE.MeshBasicMaterial({ map: bulutDoku, transparent: true, depthWrite: false, opacity: .32, fog: false }),
    BULUT_SAYI
  );
  bulutInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  bulutInst.frustumCulled = false;
  bulutInst.renderOrder = 8;
  const golgeInst = new THREE.InstancedMesh(
    bulutGeo,
    new THREE.MeshBasicMaterial({ map: bulutDoku, color: 0x000000, transparent: true, depthWrite: false, opacity: .12 }),
    BULUT_SAYI
  );
  golgeInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  golgeInst.frustumCulled = false;
  S.add(bulutInst, golgeInst);

  const bulutlar = [];
  for (let i = 0; i < BULUT_SAYI; i++) {
    bulutlar.push({
      x: (Math.random() - .5) * 1050,
      z: (Math.random() - .5) * 1050,
      y: 30 + Math.random() * 8,
      sx: 40 + Math.random() * 45,
      sz: 30 + Math.random() * 30
    });
  }
  const _bm = new THREE.Matrix4();
  const _be = _bm.elements;
  const _pos = new THREE.Vector3();
  const _scl = new THREE.Vector3();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const cwx = 1.4, cwz = -.9; // bulutların yavaş, sabit süzülüşü (yalnız görsel)
  const gunesOranX = GUNES.x / GUNES.y, gunesOranZ = GUNES.z / GUNES.y;

  // ---- 4) Map 2 Kış Atmosferi: Zero-GC Kar Yağışı (620 adet sabit, boyut 5.6, opaklık 0.96, 6 kollu kristal doku, rüzgârla savrulma yok!) + 3D Buz Geçidi ----
  const KAR_SAYI = 620;
  const karPos = new Float32Array(KAR_SAYI * 3);
  const karHiz = new Float32Array(KAR_SAYI * 2);
  for (let i = 0; i < KAR_SAYI; i++) {
    karPos[i * 3]     = (Math.random() - 0.5) * 440;
    karPos[i * 3 + 1] = Math.random() * 130 + 4;
    karPos[i * 3 + 2] = (Math.random() - 0.5) * 440;
    karHiz[i * 2]     = 14 + Math.random() * 15;
    karHiz[i * 2 + 1] = Math.random() * Math.PI * 2;
  }
  // Doğal 6 kollu kristal kar tanesi dokusu (yuvarlak top gibi değil, size 4.0 ölçeğinde net okunur!)
  const karDoku = doku(64, 64, g => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 24);
    gr.addColorStop(0, 'rgba(255,255,255,0.96)');
    gr.addColorStop(0.35, 'rgba(242,250,255,0.62)');
    gr.addColorStop(0.72, 'rgba(220,242,255,0.16)');
    gr.addColorStop(1, 'rgba(205,238,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.save();
    g.translate(32, 32);
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      g.rotate(Math.PI / 3);
      g.lineWidth = 3.6;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -24); g.stroke();
      g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(0, -13); g.lineTo(-7, -19); g.moveTo(0, -13); g.lineTo(7, -19); g.stroke();
    }
    g.restore();
  });
  const karGeo = new THREE.BufferGeometry();
  karGeo.setAttribute('position', new THREE.BufferAttribute(karPos, 3));
  const karMat = new THREE.PointsMaterial({ map: karDoku, color: 0xf4fbff, size: 5.6, transparent: true, opacity: 0.96, depthWrite: false, fog: false });
  const karPoints = new THREE.Points(karGeo, karMat);
  karPoints.renderOrder = 9;
  karPoints.frustumCulled = false;
  karPoints.visible = !!haritaCfg.karYagisi;
  S.add(karPoints);

  // ---- 5) Oyun İçi Görsel Kare Harita Sınır Çizgisi (±HARITA_YARI · 1 Draw Call, Zero-GC!) ----
  const sinirMat = new THREE.ShaderMaterial({
    uniforms: {
      uYari: { value: HARITA_YARI },
      uT: { value: 0 },
      uRenk: { value: new THREE.Color(aktifHaritaId === 'ruh' ? 0x8e56ff : aktifHaritaId === 'map2' ? 0x7ceaff : 0xffd072) },
      uDisRenk: { value: new THREE.Color(aktifHaritaId === 'ruh' ? 0x040413 : aktifHaritaId === 'map2' ? 0x051420 : 0x06151b) }
    },
    vertexShader: `varying vec2 vW;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,
    fragmentShader: `uniform float uYari;
uniform float uT;
uniform vec3 uRenk;
uniform vec3 uDisRenk;
varying vec2 vW;
void main(){
  float dMax = max(abs(vW.x), abs(vW.y));
  float fark = dMax - uYari; // < 0 içerisi, > 0 dışarısı
  if (fark < -16.0) discard;

  // Kenar boyunca ilerleyen koordinat (kesikli çizgi ve şamandıra noktaları için)
  float kenar = abs(vW.x) >= abs(vW.y) ? vW.y : vW.x;

  // 1) Ana net sınır çizgisi (tam harita sınırında)
  float anaCizgi = smoothstep(2.2, 0.45, abs(fark));
  // 2) İçeride yavaş kayan kesikli denizcilik hattı (-5.5m içeride)
  float kesikFaz = fract((kenar + uT * 10.0) / 28.0);
  float kesik = smoothstep(0.06, 0.14, kesikFaz) * (1.0 - smoothstep(0.56, 0.64, kesikFaz));
  float icCizgi = smoothstep(1.3, 0.25, abs(fark + 5.5)) * kesik * 0.72;
  // 3) Her 80m'de ve 4 köşede parlayan yön işareti
  float noktaUzak = abs(mod(kenar + 40.0, 80.0) - 40.0);
  float samandira = smoothstep(4.2, 1.0, length(vec2(fark, noktaUzak)));
  // 4) İç kenar yumuşak uyarı parıltısı
  float icParilti = smoothstep(-15.0, 0.0, fark) * step(fark, 0.0) * 0.14;
  // 5) Dışarıda yasak bölge koyu su perdesi + ince diyagonal tarama
  float dis = smoothstep(0.0, 4.0, fark);
  float tarama = 0.5 + 0.5 * sin((vW.x + vW.y) * 0.24 - uT * 1.4);
  float disTarama = dis * smoothstep(0.65, 0.95, tarama) * smoothstep(90.0, 0.0, fark) * 0.14;

  vec3 col = mix(uDisRenk, uRenk, clamp(anaCizgi + icCizgi + samandira + icParilti, 0.0, 1.0));
  col += vec3(0.28) * samandira;
  float alpha = clamp(dis * 0.42 + disTarama + anaCizgi * 0.92 + icCizgi + samandira * 0.95 + icParilti, 0.0, 0.96);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
}`,
    transparent: true,
    depthWrite: false,
    fog: false
  });
  const sinirGeo = new THREE.PlaneGeometry(2, 2);
  sinirGeo.rotateX(-Math.PI / 2);
  const sinirMesh = new THREE.Mesh(sinirGeo, sinirMat);
  sinirMesh.position.y = 0.68;
  const sinirBoyutla = () => { sinirMat.uniforms.uYari.value = HARITA_YARI; sinirMesh.scale.set(HARITA_YARI + 320, 1, HARITA_YARI + 320); };
  sinirBoyutla();
  sinirMesh.renderOrder = 3;
  sinirMesh.frustumCulled = false;
  S.add(sinirMesh);

  // 3D Buz Geçidi / Güney Geçidi Portal Halkası (yalnız Map 1 geçit açıldığında veya Map 2 güney ucunda görünür)
  const gecitDoku = doku(128, 128, g => {
    const gr = g.createRadialGradient(64, 64, 24, 64, 64, 62);
    gr.addColorStop(0, 'rgba(130,240,255,0.08)');
    gr.addColorStop(0.62, 'rgba(120,235,255,0.58)');
    gr.addColorStop(0.84, 'rgba(255,222,132,0.85)');
    gr.addColorStop(1, 'rgba(120,235,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(235,252,255,0.92)'; g.lineWidth = 3;
    g.beginPath(); g.arc(64, 64, 48, 0, Math.PI * 2); g.stroke();
  });
  const gecitGeo = new THREE.PlaneGeometry(54, 54);
  gecitGeo.rotateX(-Math.PI / 2);
  const gecitMesh = new THREE.Mesh(gecitGeo, new THREE.MeshBasicMaterial({ map: gecitDoku, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85, fog: false }));
  gecitMesh.renderOrder = 4;
  gecitMesh.visible = false;
  S.add(gecitMesh);

  // 3D Liman Giriş Sınırı: Limana giriş çizgisini açık su üzerinde küçük kesikli çizgilerle gösterir (1 draw call, Zero-GC!)
  const limanCizgiMat = new THREE.MeshBasicMaterial({
    color: aktifHaritaId === 'ruh' ? 0xb47cff : aktifHaritaId === 'map2' ? 0xb8f0ff : 0xffe08a,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const limanCizgiMesh = new THREE.Mesh(new THREE.BufferGeometry(), limanCizgiMat);
  limanCizgiMesh.position.y = 0.62;
  limanCizgiMesh.renderOrder = 4;
  limanCizgiMesh.frustumCulled = false;
  S.add(limanCizgiMesh);
  let limanCizgiKaraSay = -1;

  function limanGirisCizgisiKur() {
    const g = haritaCfg.liman?.guvenli;
    const adaIdx = haritaCfg.liman?.ada ?? 0;
    const ada0 = haritaCfg.adalar?.[adaIdx];
    if (!g) { limanCizgiMesh.visible = false; return; }
    const gx = g.x, gz = g.z, gr = g.r || 74;
    const ax = ada0 ? ada0[0] : gx, az = ada0 ? ada0[1] : gz, ar = ada0 ? (ada0[2] + 38) : 0;
    const cizgiBoy = 4.2, cizgiEn = 0.85, adim = 8.4;
    const verts = [];
    const parcaEkle = (cx, cz, tx, tz) => {
      // Yalnız açık su yüzeyindeki çizgileri çiz (adanın üstüne taşmaz)
      if (karaTestFn(cx, cz, 2.2)) return;
      const hx = tx * (cizgiBoy * 0.5), hz = tz * (cizgiBoy * 0.5);
      const nx = -tz * (cizgiEn * 0.5), nz = tx * (cizgiEn * 0.5);
      const x1 = cx - hx - nx, z1 = cz - hz - nz;
      const x2 = cx + hx - nx, z2 = cz + hz - nz;
      const x3 = cx + hx + nx, z3 = cz + hz + nz;
      const x4 = cx - hx + nx, z4 = cz - hz + nz;
      verts.push(
        x1, 0, z1,  x2, 0, z2,  x3, 0, z3,
        x1, 0, z1,  x3, 0, z3,  x4, 0, z4
      );
    };
    // 1) Ana liman güvenli havuz yayı (ada0+38 dairesinin dışındaki kısım)
    const n1 = Math.max(24, Math.round((2 * Math.PI * gr) / adim));
    for (let i = 0; i < n1; i++) {
      const a = (i / n1) * Math.PI * 2;
      const cx = gx + Math.cos(a) * gr;
      const cz = gz + Math.sin(a) * gr;
      if (ar > 0 && Math.hypot(cx - ax, cz - az) < ar - 0.5) continue;
      parcaEkle(cx, cz, -Math.sin(a), Math.cos(a));
    }
    // 2) Liman adası giriş kuşağı yayı (güvenli havuzun dışındaki kısım)
    if (ar > 0) {
      const n2 = Math.max(28, Math.round((2 * Math.PI * ar) / adim));
      for (let i = 0; i < n2; i++) {
        const a = (i / n2) * Math.PI * 2;
        const cx = ax + Math.cos(a) * ar;
        const cz = az + Math.sin(a) * ar;
        if (Math.hypot(cx - gx, cz - gz) < gr - 0.5) continue;
        parcaEkle(cx, cz, -Math.sin(a), Math.cos(a));
      }
    }
    const yeniGeo = new THREE.BufferGeometry();
    yeniGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    limanCizgiMesh.geometry.dispose();
    limanCizgiMesh.geometry = yeniGeo;
    limanCizgiMat.color.setHex(aktifHaritaId === 'ruh' ? 0xb47cff : aktifHaritaId === 'map2' ? 0xb8f0ff : 0xffe08a);
    limanCizgiMesh.visible = verts.length > 0;
    limanCizgiKaraSay = karaVeri.length;
  }
  limanGirisCizgisiKur();

  let oncekiFn = 0, oncekiMarti = 0, oncekiDuman = 0, mikroKare = 0;
  grafikProfilDinle((_profil, cfg) => {
    const bias = cfg.adaMipBias || 0.0;
    // NOT: 4K ada ImageBitmap'leri GPU yüklemesi sonrası close() edildiği için tex.needsUpdate ASLA tetiklenmez (siyah doku olur!)
    for (let i = 0; i < adalar.length; i++) {
      if (adalar[i].material?.uniforms?.uMipBias) adalar[i].material.uniforms.uMipBias.value = bias;
      const um = adalar[i].userData?.ustMesh;
      if (um?.material?.uniforms?.uMipBias) um.material.uniforms.uMipBias.value = bias;
    }
    for (let i = 0; i < adaMatHavuz.length; i++) {
      if (adaMatHavuz[i]?.uniforms?.uMipBias) adaMatHavuz[i].uniforms.uMipBias.value = bias;
    }
  });
  return {
    digerHaritayiOnYukle() {
      const h = haritaCfg.buzGecidi && haritaBul(haritaCfg.buzGecidi.hedefHarita);
      if (h?.ozelAda) for (const a of h.adaGorsel) { fetch(a.doku).catch(() => {}); fetch(a.maske).catch(() => {}); } // camDenizi.js önbellekten okur
      else if (h) adaOnYukle(h.adaGorsel.map(a => a.url));
    },
    haritaDegistir(yeniHaritaId) {
      adalariYukle(yeniHaritaId);
      adaMikroDetayKur();
      karPoints.visible = !!haritaCfg.karYagisi;
      sinirMat.uniforms.uRenk.value.setHex(aktifHaritaId === 'ruh' ? 0x8e56ff : aktifHaritaId === 'map2' ? 0x7ceaff : 0xffd072);
      sinirMat.uniforms.uDisRenk.value.setHex(aktifHaritaId === 'ruh' ? 0x040413 : aktifHaritaId === 'map2' ? 0x051420 : 0x06151b);
      sinirBoyutla();
      limanGirisCizgisiKur();
    },
    adaListesiAl() {
      return haritaCfg.adalar.map(([x, z, r], i) => {
        const a = haritaCfg.adaGorsel[i % haritaCfg.adaGorsel.length];
        const m = adalar[i];
        const gen = Math.round(m?.userData?.genislik ?? a.genislik);
        const boyM = Math.round(gen * a.boy / a.en);
        const adParca = String(a.url || '').split('/').pop().replace(/\.webp$/i, '');
        return { idx: i, url: a.url, kodAd: adParca, genislik: gen, boyMetre: boyM, en: a.en, boy: a.boy, x: Math.round(x), z: Math.round(z), r: Math.round(r) };
      });
    },
    adaOlcekAyarla(adaIdx, yeniGenislik, yeniX = null, yeniZ = null) {
      const m = adalar[adaIdx];
      const a = haritaCfg.adaGorsel[adaIdx];
      const d = haritaCfg.adalar[adaIdx];
      if (!m || !a || !d) return false;
      const gen = Math.max(80, Math.min(600, Math.round(Number(yeniGenislik) || a.genislik)));
      const x = yeniX !== null && Number.isFinite(Number(yeniX)) ? Math.round(Number(yeniX)) : d[0];
      const z = yeniZ !== null && Number.isFinite(Number(yeniZ)) ? Math.round(Number(yeniZ)) : d[1];
      const oran = a.boy / a.en;
      const boyM = gen * oran;
      a.genislik = gen;
      d[0] = x; d[1] = z;
      if (ADALAR[adaIdx]) { ADALAR[adaIdx][0] = x; ADALAR[adaIdx][1] = z; }
      const ud = m.userData;
      ud.wx = x; ud.wz = z; ud.genislik = gen;
      const olc = gen / (ud.bazGenislik || gen);
      m.scale.set((ud.ayna ? -1 : 1) * olc, olc, 1);
      m.position.set(x, 0, z).addScaledVector(KAMERA_YON, -95);
      if (ud.ustMesh) {
        ud.ustMesh.scale.set((ud.ayna ? -1 : 1) * olc, olc, 1);
        ud.ustMesh.position.copy(m.position);
      }
      if (ud.kiyiTex) {
        deniz.adaMaskesi(adaIdx, ud.kiyiTex, x, z, gen * (1 + 2 * MPAY), boyM + 2 * MPAY * gen, ud.ayna);
      }
      const kv = karaVeri.find(k => k.adaIdx === adaIdx);
      if (kv) { kv.x = x; kv.z = z; kv.en = gen; kv.boy = boyM; }
      karaYenile(aktifHaritaId);
      return true;
    },
    guncelle(t, dt, px, pz, kamera, sisYaricap = 360, ortam = null) {
      const abisGor = ortam?.abisGorunurluk !== undefined ? ortam.abisGorunurluk : 1.0;
      uAbisGorunur.value = abisGor;
      if (abisGor <= 0.005) {
        adaGrup.visible = false;
        sinirMesh.visible = false;
        limanCizgiMesh.visible = false;
        gecitMesh.visible = false;
        karPoints.visible = false;
        bulutInst.visible = golgeInst.visible = fenerInst.visible = martiInst.visible = dumanInst.visible = false;
        return;
      }
      adaGrup.visible = true;
      // V3: Harita kenarından uzaktayken 1840x1840 tam-ekran sınır düzlemini tamamen kapat (0 overdraw, 0 görsel fark!)
      const sinirPay = Math.max(360, sisYaricap + 45);
      const sinirGorunur = abisGor > 0.65 && (grafikAyarAl().denizNoiseDoku
        ? (Math.abs(px) > HARITA_YARI - sinirPay || Math.abs(pz) > HARITA_YARI - sinirPay)
        : true);
      sinirMesh.visible = sinirGorunur;
      if (sinirGorunur) sinirMat.uniforms.uT.value = t;
      const gorR = sisYaricap + 90;
      const gorRKare = gorR * gorR;
      // Ekran & sis menzili dışındaki adaları gizle (gerçek dünya koordinatı üzerinden!)
      for (let i = 0; i < adalar.length; i++) {
        const m = adalar[i];
        const gen = m.userData?.genislik || 240;
        const dx = (m.userData?.wx ?? m.position.x) - px, dz = (m.userData?.wz ?? m.position.z) - pz, lim = sisYaricap + gen * 0.9;
        m.visible = m.userData.hazir && (dx * dx + dz * dz) < lim * lim;
        if (m.visible && m.material?.uniforms?.uT) m.material.uniforms.uT.value = t;
        if (m.userData.ustMesh) {
          m.userData.ustMesh.visible = m.visible;
          if (m.visible && m.userData.ustMesh.material?.uniforms?.uT) m.userData.ustMesh.material.uniforms.uT.value = t;
        }
      }
      // Kar Yağışı (620 adet sabit, boyut 5.6, opaklık 0.96, rüzgârla savrulma yok!) — Abis geçişinde yumuşakça silinir
      const karAktif = !!haritaCfg.karYagisi && abisGor > 0.02 && !ortam?.yeniKar;
      karPoints.visible = karAktif;
      if (karAktif) {
        const tipi = !!ortam?.tipiAktif;
        karMat.size = tipi ? 6.4 : 5.6;
        karMat.opacity = (tipi ? 1.0 : 0.96) * abisGor;
        const dusC = tipi ? 1.45 : 1.0;
        const arr = karGeo.attributes.position.array;
        for (let i = 0; i < KAR_SAYI; i++) {
          const i3 = i * 3;
          arr[i3 + 1] -= karHiz[i * 2] * dusC * dt;
          if (arr[i3 + 1] < 1) {
            arr[i3]     = px + (Math.random() - 0.5) * 420;
            arr[i3 + 1] = 120 + Math.random() * 35;
            arr[i3 + 2] = pz + (Math.random() - 0.5) * 420;
          } else {
            if (arr[i3] - px > 220) arr[i3] -= 440;
            else if (arr[i3] - px < -220) arr[i3] += 440;
            if (arr[i3 + 2] - pz > 220) arr[i3 + 2] -= 440;
            else if (arr[i3 + 2] - pz < -220) arr[i3 + 2] += 440;
          }
        }
        karGeo.attributes.position.needsUpdate = true;
      }
      // 3D Liman Giriş Çizgileri: 4K ada maskesi gelince bir kez güncellenir ve yumuşak nefes alır (Abis'te eriyerek kaybolur)
      if (limanCizgiKaraSay !== karaVeri.length && karaVeri.length >= haritaCfg.adalar.length) {
        limanGirisCizgisiKur();
      }
      limanCizgiMesh.visible = abisGor > 0.02 && limanCizgiKaraSay > 0;
      if (limanCizgiMesh.visible) {
        limanCizgiMat.opacity = (0.50 + 0.14 * Math.sin(t * 2.1)) * abisGor;
      }
      // 3D Buz Geçidi / Ruh Geçidi Portalı
      const bg = haritaCfg.buzGecidi;
      const gecitGoster = abisGor > 0.25 && !!bg && (bg.hedefHarita !== 'map2' || !!ortam?.gecitAcik);
      gecitMesh.visible = gecitGoster;
      if (gecitGoster) {
        gecitMesh.position.set(bg.x, 1.2, bg.z);
        gecitMesh.rotation.y = t * 0.55;
        const sc = 0.94 + 0.08 * Math.sin(t * 2.6);
        gecitMesh.scale.set(sc, 1, sc);
      }
      // Ruh Ağacı Koyu gece atmosferi: gündüz sarı fenerleri, martıları, bacaları ve beyaz bulutları gizle
      const ruhHaritaMi = aktifHaritaId === 'ruh';
      const sadeMi = ruhHaritaMi || aktifHaritaId === 'cam' || aktifHaritaId === 'baharat' || aktifHaritaId === 'karayip' || aktifHaritaId === 'cin' || aktifHaritaId === 'map2' || aktifHaritaId === 'map1' || abisGor < 0.72;
      bulutInst.visible = !sadeMi;
      golgeInst.visible = !sadeMi;
      fenerInst.visible = !sadeMi;
      martiInst.visible = !sadeMi;
      dumanInst.visible = !sadeMi;
      // Yavaş ortam detayları (fener, martı, duman) 2 karede 1 güncellenir + boşken GPU upload atlanır!
      if (!sadeMi && (mikroKare++ & 1) === 0) {
        let fnSay = 0;
        for (let i = 0; i < fenerler.length; i++) {
          const f = fenerler[i];
          const dx = f.x - px, dz = f.z - pz;
          if (dx * dx + dz * dz > gorRKare) continue;
          const nabiz = 0.84 + 0.16 * Math.sin(t * f.hiz + f.faz) + 0.06 * Math.sin(t * f.hiz * 2.7 + f.faz);
          const s = f.boy * nabiz;
          _pos.set(f.x, f.y, f.z);
          _scl.set(s, s, 1);
          _bm.compose(_pos, KAMERA_DONUS, _scl);
          fenerInst.setMatrixAt(fnSay++, _bm);
        }
        fenerInst.count = fnSay;
        if (fnSay > 0 || oncekiFn > 0) { fenerInst.instanceMatrix.needsUpdate = true; oncekiFn = fnSay; }

        let mSay = 0;
        for (let i = 0; i < martilar.length; i++) {
          const g = martilar[i];
          const dx0 = g.ax - px, dz0 = g.az - pz;
          if (dx0 * dx0 + dz0 * dz0 > gorRKare) continue;
          const aci = g.aci + t * g.hiz;
          const mx = g.ax + Math.cos(aci) * g.yaricap;
          const mz = g.az + Math.sin(aci) * g.yaricap;
          const my = g.yuk + Math.sin(t * 2.1 + i) * 1.1;
          const yon = -aci + (g.hiz > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
          const kanat = 0.82 + 0.22 * Math.sin(t * 7.5 + i * 1.7);
          _pos.set(mx, my, mz);
          _e.set(0, yon, 0);
          _q.setFromEuler(_e);
          _scl.set(g.boy, 1, g.boy * kanat);
          _bm.compose(_pos, _q, _scl);
          martiInst.setMatrixAt(mSay++, _bm);
        }
        martiInst.count = mSay;
        if (mSay > 0 || oncekiMarti > 0) { martiInst.instanceMatrix.needsUpdate = true; oncekiMarti = mSay; }

        let dSay = 0;
        for (let i = 0; i < dumanlar.length; i++) {
          const d = dumanlar[i];
          const dx = d.ox - px, dz = d.oz - pz;
          if (dx * dx + dz * dz > gorRKare) continue;
          const k = (t / d.omur + d.faz) % 1;
          const s = (0.28 + k * 0.92) * d.maxBoy * (1 - Math.pow(k, 3) * 0.72);
          if (s < 0.8) continue;
          _pos.set(d.ox + k * 9.5 + Math.sin(t * 0.8 + i) * 1.6, 3.5 + k * d.yuk, d.oz - k * 6.0);
          _scl.set(s, s, 1);
          _bm.compose(_pos, KAMERA_DONUS, _scl);
          dumanInst.setMatrixAt(dSay++, _bm);
        }
        dumanInst.count = dSay;
        if (dSay > 0 || oncekiDuman > 0) { dumanInst.instanceMatrix.needsUpdate = true; oncekiDuman = dSay; }
      }

      if (!ruhHaritaMi) {
      for (let i = 0; i < BULUT_SAYI; i++) {
        const c = bulutlar[i];
        c.x += cwx * dt; c.z += cwz * dt;
        if (c.x - px > 300) c.x -= 600; if (c.x - px < -300) c.x += 600;
        if (c.z - pz > 300) c.z -= 600; if (c.z - pz < -300) c.z += 600;
        _be[0] = c.sx; _be[1] = 0; _be[2] = 0; _be[3] = 0;
        _be[4] = 0; _be[5] = 1; _be[6] = 0; _be[7] = 0;
        _be[8] = 0; _be[9] = 0; _be[10] = c.sz; _be[11] = 0;
        _be[12] = c.x; _be[13] = c.y; _be[14] = c.z; _be[15] = 1;
        bulutInst.setMatrixAt(i, _bm);
        _be[12] = c.x - gunesOranX * c.y; _be[13] = .5; _be[14] = c.z - gunesOranZ * c.y;
        golgeInst.setMatrixAt(i, _bm);
      }
      bulutInst.instanceMatrix.needsUpdate = true;
      golgeInst.instanceMatrix.needsUpdate = true;
      }
    }
  };
}
