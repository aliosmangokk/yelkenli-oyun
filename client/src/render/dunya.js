import * as THREE from 'three';
import { ADALAR, karaAyarla, karaYenile } from '../../../shared/sim.js';
import { doku } from './doku.js';
import { GUNES, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import kaleLimani from '../../../adalar/ada_buyuk_kale_limani_seffaf.png';
import fenerLimani from '../../../adalar/ada_fener_limani_seffaf.png';
import korsanKoyu from '../../../adalar/ada_korsan_koyu_seffaf.png';
import orman1 from '../../../adalar/orman_1.webp';
import orman2 from '../../../adalar/orman_2.webp';
import orman3 from '../../../adalar/orman_3.webp';
import orman4 from '../../../adalar/orman_4.webp';

// 2.5D adalar: sabit kamera açısına uygun çizilmiş hazır ada görselleri (proje kökündeki adalar/ klasörü).
// Her ada kameraya dönük bir düzlemde durur; denizden sonra, gemilerden önce, yumuşak kenarlı (alfa karışımlı) çizilir.
// Boyut: binalar gemiye oranlı olsun diye iki kez küçültüldü (3 Ara: %35, sonra %38) — ada ekranın küçük bir kısmını kaplar.
// Kıyı ve çarpışma: görselin saydamlık siluetinden üretilir (deniz sığlığı/kum geçişi + kara testi).
const ADA_GORSEL = [
  { url: kaleLimani, genislik: 121, en: 1248, boy: 912 },               // 0: başlangıç limanı
  { url: fenerLimani, genislik: 97, en: 988, boy: 815 },
  { url: orman1, genislik: 76, en: 1600, boy: 1002 },                   // Windward tarzı yemyeşil orman adaları (Flow, 3 Ara)
  { url: orman2, genislik: 81, en: 1600, boy: 973 },
  { url: orman3, genislik: 83, en: 1600, boy: 951 },
  { url: orman4, genislik: 83, en: 1600, boy: 961 },
  { url: korsanKoyu, genislik: 103, en: 1074, boy: 805 }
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
  const kc = kucult(200), d = kc.getContext('2d').getImageData(0, 0, kc.width, kc.height).data, kara = new Uint8Array(kc.width * kc.height);
  for (let i = 0; i < kara.length; i++) kara[i] = d[i * 4 + 3] > 150 ? 1 : 0;
  return { kiyi, kara, kw: kc.width, kh: kc.height };
}

export function dunyaKur(S, deniz) {
  const yukleyici = new THREE.TextureLoader(), adalar = [], karaVeri = [];
  const v = new THREE.Vector3();
  // Zemin noktası → ada görselinin uv'si (kamera ekran eksenleri boyunca izdüşüm).
  const uvBul = (A, x, z) => { v.set(x - A.x, 0, z - A.z); let u = v.dot(KAMERA_SAG) / A.en + .5; const w = v.dot(KAMERA_YUKARI) / A.boy + .5; if (A.ayna) u = 1 - u; return [u, w]; };
  const karaMi = (A, x, z) => { const [u, w] = uvBul(A, x, z); if (u < 0 || u > 1 || w < 0 || w > 1) return false; const ix = Math.min(A.kw - 1, (u * A.kw) | 0), iy = Math.min(A.kh - 1, ((1 - w) * A.kh) | 0); return A.kara[iy * A.kw + ix] === 1; };
  karaAyarla((x, z, pay) => karaVeri.some(A => karaMi(A, x, z) || (pay > 0 && (karaMi(A, x + pay, z) || karaMi(A, x - pay, z) || karaMi(A, x, z + pay) || karaMi(A, x, z - pay)))));
  ADALAR.forEach(([x, z], i) => {
    const a = ADA_GORSEL[i % ADA_GORSEL.length], boy = a.genislik * a.boy / a.en;
    const mat = new THREE.MeshBasicMaterial({ alphaTest: .02, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false,
      blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); // opak sırada ama yumuşak kenarlı
    const tex = yukleyici.load(a.url, t => {
      const M = maskeler(t.image);
      deniz.adaMaskesi(i, M.kiyi, x, z, a.genislik * (1 + 2 * MPAY), boy + 2 * MPAY * a.genislik, !!a.ayna);
      karaVeri.push({ x, z, en: a.genislik, boy, ayna: !!a.ayna, kara: M.kara, kw: M.kw, kh: M.kh }); karaYenile();
    });
    tex.anisotropy = 8; mat.map = tex;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(a.genislik, boy), mat);
    if (a.ayna) m.scale.x = -1;
    m.position.set(x, 0, z); m.quaternion.copy(KAMERA_DONUS); m.renderOrder = -1; // denizden sonra, gemilerden önce
    S.add(m); adalar.push(m);
  });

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
      x: (Math.random() - .5) * 600,
      z: (Math.random() - .5) * 600,
      y: 30 + Math.random() * 8,
      sx: 40 + Math.random() * 45,
      sz: 30 + Math.random() * 30
    });
  }
  const _bm = new THREE.Matrix4();
  const _be = _bm.elements;
  const cwx = 1.4, cwz = -.9; // bulutların yavaş, sabit süzülüşü (yalnız görsel)
  const gunesOranX = GUNES.x / GUNES.y, gunesOranZ = GUNES.z / GUNES.y;
  return {
    guncelle(t, dt, px, pz, kamera, sisYaricap = 360) {
      // Ekran & sis menzili dışındaki adaları gizle (GPU fill-rate tasarrufu)
      for (let i = 0; i < adalar.length; i++) {
        const m = adalar[i];
        const a = ADA_GORSEL[i % ADA_GORSEL.length];
        const dist = Math.hypot(m.position.x - px, m.position.z - pz);
        m.visible = dist < sisYaricap + a.genislik * 0.85;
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
