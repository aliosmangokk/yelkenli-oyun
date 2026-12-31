// V2 Can Barı: geminin ekranda o an en yüksek duran noktası (yelken ve direk).
// Kamera ortografik olduğu için yükseklik = köşe · KAMERA_YUKARI. Model başına bir kez, her yönün en uç köşesi seçilir;
// karede yalnız bu birkaç köşe geminin dönüşüne (yön, yatış, baş-kıç) göre karşılaştırılır.
import * as THREE from 'three';
import { KAMERA_YUKARI } from './sahne.js';

const YON = 24, YATAY = Math.hypot(KAMERA_YUKARI.x, KAMERA_YUKARI.z), DIK = KAMERA_YUKARI.y;
const COS = Array.from({ length: YON }, (_, k) => Math.cos(k / YON * Math.PI * 2) * YATAY);
const SIN = Array.from({ length: YON }, (_, k) => Math.sin(k / YON * Math.PI * 2) * YATAY);
const _q = new THREE.Quaternion(), _u = new THREE.Vector3(), _ters = new THREE.Matrix4(), _kure = new THREE.Sphere();
const kayitlar = new WeakMap(); // gemi kökü → { imza, sayac, uc }

const BAYRAK_PAYI = 2.5; // ince bayrak, plakayla direk arasındaki boşluğa bu kadar girebilir; plakayı boşuna yukarı itmez
const parcaMi = o => o.isMesh && !!o.geometry?.attributes?.position;
// Yelken, gövde veya kaplama değişince görünen geometriler değişir; imza bunu yakalar.
function imzaAl(kok) {
  let imza = 0;
  for (const c of kok.children) c.traverseVisible(o => { if (parcaMi(o)) imza = (imza * 31 + o.geometry.id + 1) | 0; });
  return imza;
}
function uclariBul(kok) {
  kok.updateWorldMatrix(true, true);
  _ters.copy(kok.matrixWorld).invert();
  const en = new Float64Array(YON).fill(-Infinity), uc = new Float32Array(YON * 3);
  // Yüksek parçalar önce: yelken ve direk ölçülünce altta kalan gövde (köşelerin çoğu) hiç taranmaz
  const parcalar = [];
  for (const c of kok.children) c.traverseVisible(o => {
    if (!parcaMi(o)) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const m = new THREE.Matrix4().multiplyMatrices(_ters, o.matrixWorld), k = _kure.copy(o.geometry.boundingSphere).applyMatrix4(m), q = k.center;
    parcalar.push({ o, e: m.elements, ust: q.y * DIK + Math.hypot(q.x, q.z) * YATAY + k.radius });
  });
  parcalar.sort((a, b) => b.ust - a.ust);
  let taban = -Infinity;
  for (const { o, e, ust } of parcalar) {
    if (ust <= taban) break;
    const p = o.geometry.attributes.position, pay = o.userData.bayrak ? BAYRAK_PAYI : 0;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i), b = p.getY(i), c = p.getZ(i);
      const x = e[0] * a + e[4] * b + e[8] * c + e[12], y = e[1] * a + e[5] * b + e[9] * c + e[13] - pay, z = e[2] * a + e[6] * b + e[10] * c + e[14];
      if (y * DIK + Math.hypot(x, z) * YATAY <= taban) continue; // hiçbir yönde en yüksek olamaz
      let yeni = false;
      for (let k = 0; k < YON; k++) {
        const h = y * DIK + x * COS[k] + z * SIN[k];
        if (h > en[k]) { en[k] = h; uc[k * 3] = x; uc[k * 3 + 1] = y; uc[k * 3 + 2] = z; yeni = true; }
      }
      if (yeni) taban = Math.min(...en);
    }
  }
  return taban > -Infinity ? uc : null;
}

// Gemi konumunun KAMERA_YUKARI boyunca kaç birim üstüne çıktığı
export function gemiTepesi(kok) {
  let k = kayitlar.get(kok);
  if (!k) kayitlar.set(kok, k = { imza: 0, sayac: 0, uc: null });
  if (--k.sayac <= 0) {
    k.sayac = 30; // yarım saniyede bir bakılır
    const imza = imzaAl(kok);
    if (imza && imza !== k.imza) { k.imza = imza; k.uc = uclariBul(kok); }
  }
  if (!k.uc) return 20;
  _u.copy(KAMERA_YUKARI).applyQuaternion(_q.copy(kok.quaternion).invert()).multiply(kok.scale);
  let h = -Infinity;
  for (let i = 0; i < k.uc.length; i += 3) h = Math.max(h, k.uc[i] * _u.x + k.uc[i + 1] * _u.y + k.uc[i + 2] * _u.z);
  return h;
}
