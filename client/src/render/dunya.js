import * as THREE from 'three';
import { ADALAR, karaAyarla, karaYenile } from '../../../shared/sim.js';
import { doku } from './doku.js';
import { GUNES, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import ada01Imparatorluk from '../../../adalar/ada_01_imparatorluk_limani.webp';
import ada02GunesBurcu from '../../../adalar/ada_02_gunes_burcu_limani.webp';
import ada03Armada from '../../../adalar/ada_03_armada_limani.webp';
import ada04Kurukafa from '../../../adalar/ada_04_kurukafa_koyu.webp';
import ada05BatikKalyon from '../../../adalar/ada_05_batik_kalyon_adasi.webp';
import ada06Volkan from '../../../adalar/ada_06_volkan_dovme_adasi.webp';
import ada07GunesTapinagi from '../../../adalar/ada_07_gunes_tapinagi_adasi.webp';
import ada08YelDegirmeni from '../../../adalar/ada_08_yel_degirmeni_adasi.webp';
import ada09KrakenDisi from '../../../adalar/ada_09_kraken_disi_adasi.webp';
import ada10AltinSelale from '../../../adalar/ada_10_altin_selale_adasi.webp';

// 2.5D adalar: sıcak Akdeniz/Karayip izometrik temalı 3.04× Dev Kale Limanı + 9 Sinematik Kale/Korsan Adası!
// Her ada kameraya dönük düzlemde durur; sığlık/kum geçişi ve piksel-doğru çarpışma görselin saydamlık siluetinden üretilir.
const ADA_GORSEL = [
  { url: ada01Imparatorluk, genislik: 248, en: 1162, boy: 852 }, // 0: 01 — Altın Hilal İmparatorluk Kale Limanı (%50 kompakt · 29.8m kapı)
  { url: ada02GunesBurcu,   genislik: 142, en: 1164, boy: 880 }, // 1: 02 — Güneş Burcu Tersane Kalesi
  { url: ada03Armada,       genislik: 148, en: 1158, boy: 879 }, // 2: 03 — Kızıl Kuleli Akdeniz Armada Limanı
  { url: ada04Kurukafa,     genislik: 100, en: 1152, boy: 858 }, // 3: 04 — Kuru Kafa Mağarası Korsan İni
  { url: ada05BatikKalyon,  genislik:  98, en: 1106, boy: 874 }, // 4: 05 — Batık Kalyon İskeleti & Ganimet Koyu
  { url: ada06Volkan,       genislik: 105, en: 1152, boy: 853 }, // 5: 06 — Sönmeyen Volkan & Obsidyen Top Dökümhanesi
  { url: ada07GunesTapinagi,genislik:  99, en: 1021, boy: 828 }, // 6: 07 — Batık Güneş Tapınağı & Zümrüt Orman
  { url: ada08YelDegirmeni, genislik:  89, en: 1004, boy: 909 }, // 7: 08 — Yel Değirmeni & Baharat Ticaret Adası
  { url: ada09KrakenDisi,   genislik:  95, en: 1080, boy: 828 }, // 8: 09 — Kraken Dişi Kayalıkları & Gözetleme Kulesi
  { url: ada10AltinSelale,  genislik: 101, en: 1152, boy: 860 }  // 9: 10 — Altın Şelale & Gizli Hazine Koyu
];

const MPAY = .3; // maske kenar payı (geniş sığlık rafı için)
// Görselin saydamlığından: geniş bulanık maske (sığlık), dar maske (kum geçişi) ve kara ızgarası (çarpışma).
function maskeler(img) {
  // pay: maskenin her yanına eklenen boşluk (görsel genişliğinin oranı) → bulanıklık kenarda kesilmez.
  const kucult = (w, bulanik, pay = 0) => {
    const oran = img.height / img.width, iw = w / (1 + 2 * pay), ih = iw * oran, p = iw * pay;
    const c = document.createElement('canvas'); c.width = w; c.height = Math.max(2, Math.round(ih + 2 * p));
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    if (bulanik > 0) { const ara = document.createElement('canvas'); const bw = bulanik / (1 + 2 * pay); ara.width = bulanik; ara.height = Math.max(2, Math.round(bw * oran + 2 * bw * pay)); ara.getContext('2d').drawImage(img, bw * pay, bw * pay, bw, bw * oran); g.drawImage(ara, 0, 0, c.width, c.height); }
    else g.drawImage(img, p, p, iw, ih);
    return c;
  };
  const tx = c => { const t = new THREE.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
  // Tek doku, üç kanal: R = çok bulanık (geniş kumlu raf), G = orta (kuma yakın sığlık), B = keskin (kıyı çizgisi: köpük ve ıslak kum).
  const W = 200, kat = [kucult(W, 7, MPAY), kucult(W, 16, MPAY), kucult(W, 70, MPAY)].map(c => c.getContext('2d').getImageData(0, 0, c.width, c.height));
  const H = kat[0].height, birlesik = document.createElement('canvas'); birlesik.width = W; birlesik.height = H;
  const bg = birlesik.getContext('2d'), out = bg.createImageData(W, H);
  for (let i = 0; i < W * H; i++) { out.data[i * 4] = kat[0].data[i * 4 + 3]; out.data[i * 4 + 1] = kat[1].data[i * 4 + 3]; out.data[i * 4 + 2] = kat[2].data[i * 4 + 3]; out.data[i * 4 + 3] = 255; }
  bg.putImageData(out, 0, 0); const kiyi = tx(birlesik);
  const kc = kucult(240), d = kc.getContext('2d').getImageData(0, 0, kc.width, kc.height).data, kara = new Uint8Array(kc.width * kc.height);
  // Görsel kıyı kenarı & liman giriş kuleleriyle birebir uyumlu eşik (alpha > 26) → gemi kulelerin üstüne binmez!
  for (let i = 0; i < kara.length; i++) kara[i] = d[i * 4 + 3] > 26 ? 1 : 0;
  return { kiyi, kara, kw: kc.width, kh: kc.height };
}

export function dunyaKur(S, deniz) {
  const yukleyici = new THREE.TextureLoader(), adalar = [], karaVeri = [];
  const v = new THREE.Vector3();
  // Zemin noktası → ada görselinin uv'si (kamera ekran eksenleri boyunca izdüşüm).
  const uvBul = (A, x, z) => { v.set(x - A.x, 0, z - A.z); let u = v.dot(KAMERA_SAG) / A.en + .5; const w = v.dot(KAMERA_YUKARI) / A.boy + .5; if (A.ayna) u = 1 - u; return [u, w]; };
  const karaMi = (A, x, z) => { const [u, w] = uvBul(A, x, z); if (u < 0 || u > 1 || w < 0 || w > 1) return false; const ix = Math.min(A.kw - 1, (u * A.kw) | 0), iy = Math.min(A.kh - 1, ((1 - w) * A.kh) | 0); return A.kara[iy * A.kw + ix] === 1; };
  // 8 yönlü dairesel kıyı çarpışma kontrolü + görsel gövde payı: gemiler asla ada piksellerinin üstüne binmez / iç içe geçmez!
  karaAyarla((x, z, pay) => {
    for (let i = 0; i < karaVeri.length; i++) {
      const A = karaVeri[i];
      const r = (pay || 0) + (A.adaIdx === 0 ? 3.4 : 2.6);
      if (Math.abs(x - A.x) > A.en * 0.65 + r || Math.abs(z - A.z) > A.boy * 0.65 + r) continue;
      if (karaMi(A, x, z)) return true;
      if (r > 0) {
        const d = r * 0.7071;
        if (
          karaMi(A, x + r, z) || karaMi(A, x - r, z) || karaMi(A, x, z + r) || karaMi(A, x, z - r) ||
          karaMi(A, x + d, z + d) || karaMi(A, x - d, z + d) || karaMi(A, x + d, z - d) || karaMi(A, x - d, z - d)
        ) return true;
      }
    }
    return false;
  });
  // 4) Grafiksel Bütünlük Shader'ı (Palette Cohesion & Figure-Ground Separation):
  // Tüm 10 adayı aynı okyanus turkuazı gölge & sıcak Akdeniz güneşi renk skalasında birleştirir;
  // adaların aşırı doygunluğunu ve kontrastını hafifçe dengeler → oyuncu ve NPC gemileri odak noktası olarak parlar!
  const adaMatYap = (tex, volkanMi = false) => new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uLagun: { value: new THREE.Color(0x135266) },
      uGunes: { value: new THREE.Color(0xf6e9ce) },
      uVolkan: { value: volkanMi ? 1.0 : 0.0 }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D uTex; uniform vec3 uLagun; uniform vec3 uGunes; uniform float uVolkan;
varying vec2 vUv;
void main(){
  vec4 c = texture2D(uTex, vUv);
  if (c.a < 0.025) discard;
  vec3 col = c.rgb;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  // 1) Doğal sinematik ada uyumu: renkleri soldurmadan gölgeleri deniz turkuazına, ışıkları sıcak Akdeniz güneşine bağlar
  col = mix(vec3(luma), col, 0.94);
  // 2) Gölgelere derin deniz turkuazı ortam yansıması (çiğ yapıştırma hissini kırar)
  float golgeK = (1.0 - smoothstep(0.16, 0.70, luma)) * 0.18;
  col = mix(col, uLagun * (0.58 + luma * 0.58), golgeK);
  // 3) Aydınlık yüzeylerde yumuşak sıcak güneş birliği
  float aydinK = smoothstep(0.48, 0.92, luma) * 0.10;
  col = mix(col, col * uGunes * 1.03, aydinK);
  if (uVolkan > 0.5) {
    float kizil = smoothstep(0.32, 0.78, c.r - c.b * 0.85);
    col += vec3(0.11, 0.035, 0.0) * kizil;
  }
  // 4) Kıyı kenarında yumuşak alpha & sığ su geçişi (sert piksel kesimi yok!)
  float kenarA = smoothstep(0.025, 0.24, c.a);
  float kiyiTint = (1.0 - smoothstep(0.18, 0.66, c.a)) * 0.22;
  col = mix(col, vec3(0.24, 0.62, 0.66), kiyiTint);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), kenarA);
}`,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // Ada maskelerini kare başına 1 ada işleyerek açılıştaki takılmayı sıfırla (Ada 0 başlangıç limanı öncelikli!)
  const maskeKuyruk = [];
  let maskeRaf = 0;
  function maskeKuyrukIsle() {
    maskeRaf = 0;
    const is = maskeKuyruk.shift();
    if (is) {
      const M = maskeler(is.img);
      deniz.adaMaskesi(is.i, M.kiyi, is.x, is.z, is.gen * (1 + 2 * MPAY), is.boy + 2 * MPAY * is.gen, is.ayna);
      karaVeri.push({ adaIdx: is.i, x: is.x, z: is.z, en: is.gen, boy: is.boy, ayna: is.ayna, kara: M.kara, kw: M.kw, kh: M.kh });
      karaYenile();
    }
    if (maskeKuyruk.length) maskeRaf = requestAnimationFrame(maskeKuyrukIsle);
  }

  ADALAR.forEach(([x, z], i) => {
    const a = ADA_GORSEL[i % ADA_GORSEL.length], boy = a.genislik * a.boy / a.en;
    const tex = yukleyici.load(a.url, t => {
      const oge = { i, x, z, gen: a.genislik, boy, ayna: !!a.ayna, img: t.image };
      if (i === 0) maskeKuyruk.unshift(oge);
      else maskeKuyruk.push(oge);
      if (!maskeRaf) maskeRaf = requestAnimationFrame(maskeKuyrukIsle);
    });
    tex.anisotropy = 8;
    const mat = adaMatYap(tex, i === 5);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(a.genislik, boy), mat);
    if (a.ayna) m.scale.x = -1;
    m.position.set(x, 0, z); m.quaternion.copy(KAMERA_DONUS); m.renderOrder = -1; // denizden sonra, gemilerden önce
    m.visible = i === 0;
    S.add(m); adalar.push(m);
  });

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

  const fenerler = [];
  const martilar = [];
  const dumanlar = [];
  ADALAR.forEach(([ax, az], i) => {
    const a = ADA_GORSEL[i % ADA_GORSEL.length];
    const r = a.genislik * 0.28;
    // Fenerler: Ana kale limanında 8 sıcak liman feneri, diğer adalarda 3'er fener/meşale
    const fSay = i === 0 ? 8 : 3;
    for (let k = 0; k < fSay; k++) {
      const aci = (k / fSay) * Math.PI * 2 + i * 0.7;
      const uzak = i === 0 ? r * (0.72 + (k % 2) * 0.28) : r * (0.45 + (k % 2) * 0.35);
      fenerler.push({
        x: ax + Math.cos(aci) * uzak,
        z: az + Math.sin(aci) * uzak,
        y: 2.8 + (k % 3) * 1.4,
        boy: i === 5 ? 9.5 : i === 0 ? 6.8 : 5.4,
        faz: i * 1.9 + k * 2.3,
        hiz: 2.2 + (k % 3) * 0.7
      });
    }
    // Martılar: Her ada üstünde süzülen 3'er deniz kuşu
    for (let k = 0; k < 3; k++) {
      martilar.push({
        ax, az,
        yaricap: a.genislik * (0.28 + k * 0.14),
        aci: i * 1.4 + k * 2.1,
        hiz: (0.26 + k * 0.08) * (k % 2 ? 1 : -1),
        yuk: 14 + k * 4.2,
        boy: 3.1 + (k % 2) * 0.7
      });
    }
    // Baca & Volkan Dumanı: Limanlar (0, 1, 2) + Volkan Adası (5)
    if (i === 0 || i === 1 || i === 2 || i === 5) {
      const dSay = i === 5 ? 10 : i === 0 ? 8 : 5;
      for (let k = 0; k < dSay; k++) {
        dumanlar.push({
          ox: ax + (i === 0 ? -18 : 0) + (k % 3 - 1) * 5,
          oz: az + (i === 0 ? -14 : 0) + (k % 2 - 0.5) * 4,
          faz: k / dSay,
          omur: i === 5 ? 5.2 : 6.4,
          maxBoy: i === 5 ? 24 : 13,
          yuk: i === 5 ? 26 : 16
        });
      }
    }
  });

  const billGeo = new THREE.PlaneGeometry(1, 1);
  const fenerInst = new THREE.InstancedMesh(
    billGeo,
    new THREE.MeshBasicMaterial({ map: fenerDoku, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0.78, fog: false }),
    fenerler.length
  );
  fenerInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  fenerInst.frustumCulled = false;
  fenerInst.renderOrder = 2;

  const martiGeo = new THREE.PlaneGeometry(1, 1);
  martiGeo.rotateX(-Math.PI / 2);
  const martiInst = new THREE.InstancedMesh(
    martiGeo,
    new THREE.MeshBasicMaterial({ map: martiDoku, transparent: true, depthWrite: false, opacity: 0.85, fog: false }),
    martilar.length
  );
  martiInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  martiInst.frustumCulled = false;
  martiInst.renderOrder = 6;

  const dumanInst = new THREE.InstancedMesh(
    billGeo,
    new THREE.MeshBasicMaterial({ map: dumanDoku, transparent: true, depthWrite: false, depthTest: false, opacity: 0.42, fog: false }),
    dumanlar.length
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
  let oncekiFn = 0, oncekiMarti = 0, oncekiDuman = 0, mikroKare = 0;
  return {
    guncelle(t, dt, px, pz, kamera, sisYaricap = 360) {
      const gorR = sisYaricap + 90;
      const gorRKare = gorR * gorR;
      // Ekran & sis menzili dışındaki adaları gizle (karesel mesafe → sıfır sqrt!)
      for (let i = 0; i < adalar.length; i++) {
        const m = adalar[i];
        const a = ADA_GORSEL[i % ADA_GORSEL.length];
        const dx = m.position.x - px, dz = m.position.z - pz, lim = sisYaricap + a.genislik * 0.85;
        m.visible = (dx * dx + dz * dz) < lim * lim;
      }
      // Yavaş ortam detayları (fener, martı, duman) 2 karede 1 güncellenir + boşken GPU upload atlanır!
      if ((mikroKare++ & 1) === 0) {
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
  };
}
