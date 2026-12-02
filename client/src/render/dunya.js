import * as THREE from 'three';
import { ADALAR } from '../../../shared/sim.js';
import { doku } from './doku.js';
import { GUNES } from './sahne.js';
import kaleLimani from '../../../adalar/ada_buyuk_kale_limani_seffaf.png';
import fenerLimani from '../../../adalar/ada_fener_limani_seffaf.png';
import korsanKoyu from '../../../adalar/ada_korsan_koyu_seffaf.png';

// 2.5D adalar: sabit kamera açısına uygun çizilmiş hazır ada görselleri (proje kökündeki adalar/ klasörü).
// Her ada kameraya dönük bir düzlemde durur, denizin hemen üstünde ve gemilerin altında çizilir (Pirate Storm yöntemi).
// Görsel genişliği (dünya birimi) ve ayna çevirme ADA_GORSEL'de; çarpışma yarıçapı ve konum shared/sim.js ADALAR'da.
const ADA_GORSEL = [
  { url: kaleLimani, genislik: 175, en: 1248, boy: 912 },               // 0: başlangıç limanı
  { url: fenerLimani, genislik: 140, en: 988, boy: 815 },
  { url: korsanKoyu, genislik: 150, en: 1074, boy: 805 },
  { url: korsanKoyu, genislik: 150, en: 1074, boy: 805, ayna: true }
];

export function dunyaKur(S) {
  const yukleyici = new THREE.TextureLoader(), adalar = [];
  ADALAR.forEach(([x, z], i) => {
    const a = ADA_GORSEL[i % ADA_GORSEL.length], tex = yukleyici.load(a.url);
    tex.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: .45, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(a.genislik, a.genislik * a.boy / a.en), mat);
    if (a.ayna) m.scale.x = -1;
    m.position.set(x, 0, z); m.renderOrder = -1; // denizden sonra, gemilerden önce
    S.add(m); adalar.push(m);
  });

  const bulutDoku = doku(256, 256, g => { for (let i = 0; i < 16; i++) { const x = 50 + Math.random() * 156, y = 70 + Math.random() * 116, r = 28 + Math.random() * 48, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
  const bulutlar = [];
  for (let i = 0; i < 12; i++) {
    const sx = 40 + Math.random() * 45, sz = 30 + Math.random() * 30, y = 30 + Math.random() * 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bulutDoku, transparent: true, depthWrite: false, opacity: .32, fog: false })); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.renderOrder = 8;
    const sd = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bulutDoku, color: 0x000000, transparent: true, depthWrite: false, opacity: .12 })); sd.rotation.x = -Math.PI / 2; sd.scale.set(sx, sz, 1);
    S.add(m, sd); bulutlar.push({ m, sd, x: (Math.random() - .5) * 600, z: (Math.random() - .5) * 600, y });
  }
  const cwx = 1.4, cwz = -.9; // bulutların yavaş, sabit süzülüşü (yalnız görsel)
  return {
    guncelle(t, dt, px, pz, kamera) {
      adalar.forEach(m => m.quaternion.copy(kamera.quaternion)); // ada görseli hep kameraya dönük
      bulutlar.forEach(c => {
        c.x += cwx * dt; c.z += cwz * dt;
        if (c.x - px > 300) c.x -= 600; if (c.x - px < -300) c.x += 600; if (c.z - pz > 300) c.z -= 600; if (c.z - pz < -300) c.z += 600;
        c.m.position.set(c.x, c.y, c.z); c.sd.position.set(c.x - GUNES.x / GUNES.y * c.y, .5, c.z - GUNES.z / GUNES.y * c.y);
      });
    }
  };
}
