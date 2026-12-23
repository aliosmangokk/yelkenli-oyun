import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// RENK MASKELİ GEMİ
// Kenney Pirate Kit (CC0) modelleri tek bir renk paleti dokusu (colormap.png) kullanır: her parça UV'siyle paletin
// belli bir kutusuna bakar. Bu kutular bizim "renk maskemiz": gövde, şerit (küpeşte), direk, süsleme, yelken, bayrak, metal.
// Oyuncunun seçtiği renk yalnız o kutuya boyanır, paletin gölgelendirme (açık→koyu) geçişi korunur.
// İleride sipariş edilecek özel modelde de aynı kural geçerli: sanatçı aynı bölgeleri ayrı palet kutularına koyar.

export const KLASOR = 'modeller/kenney/';
export const MODELLER = {
  'ship-large': 'Büyük Fırkateyn', 'ship-medium': 'Orta Brik', 'ship-small': 'Küçük Şalupa'
};

// Paletin alt sırası 8 kutu (her biri 64 piksel genişlik, y 384–512). Hangi kutu hangi boya yuvası:
// 0 koyu gri → metal (toplar, demir) · 4 beyaz → süsleme (pencereler) / yelken / bayrak · 5 somon ahşap → gövde + güverte
// 6 koyu ahşap → direk, seren, merdiven · 7 açık ahşap → şerit (küpeşte bandı). (Tezgâhta "Bölgeleri göster" ile doğrulandı.) Yelken ve bayrak ayrı parçalar olduğu için beyaz kutu parçaya göre ayrılır.
const KUTU = { metal: 0, flok: 3, beyaz: 4, govde: 5, direk: 6, serit: 7 };
export const YUVALAR = ['govde', 'serit', 'direk', 'susleme', 'yelken', 'bayrak', 'metal'];
export const YUVA_AD = { govde: 'Gövde', serit: 'Şerit (küpeşte)', direk: 'Direk / Seren', susleme: 'Süsleme', yelken: 'Yelken', bayrak: 'Bayrak', metal: 'Toplar / Demir' };

export const VARSAYILAN = { govde: '#8a4b26', serit: '#c89a62', direk: '#4a2614', susleme: '#e9dfc8', yelken: '#efe6cf', bayrak: '#e9dfc8', metal: '#3a3d44' };

const parcaTuru = ad => /^sail/i.test(ad) ? 'yelken' : /^flag/i.test(ad) ? 'bayrak' : 'govde';
const turBul = o => { for (let p = o; p; p = p.parent) if (p.name && parcaTuru(p.name) !== 'govde') return parcaTuru(p.name); return 'govde'; };

let paletImg = null; const sablonlar = {};
const yukleyici = new GLTFLoader();

function paletYukle() {
  if (paletImg) return Promise.resolve(paletImg);
  return new Promise((ok, hata) => { const i = new Image(); i.onload = () => ok(paletImg = i); i.onerror = hata; i.src = KLASOR + 'Textures/colormap.png'; });
}
export function sablonYukle(ad = 'ship-large') {
  if (sablonlar[ad]) return sablonlar[ad];
  return sablonlar[ad] = Promise.all([paletYukle(), new Promise((ok, hata) => yukleyici.load(KLASOR + ad + '.glb', g => ok(g.scene), undefined, hata))]).then(([, s]) => floklariAyir(s));
}

// Gövde parçasına gömülü ön (flok) yelkenler de beyaz kutuyu kullanır, pencerelerle karışır. Beyaz kutudaki yüksek
// üçgenleri (en üst noktası güverteden belirgin yukarıda) boş bir palet kutusuna (3) taşı: o kutu da yelken rengini alır.
function floklariAyir(sahne) {
  sahne.updateMatrixWorld(true);
  sahne.traverse(o => {
    if (!o.isMesh || turBul(o) !== 'govde' || o.geometry.userData.flokAyrildi) return;
    const g = o.geometry, uv = g.attributes.uv, pos = g.attributes.position, ix = g.index; if (!uv || !ix) return;
    const box = new THREE.Box3().setFromBufferAttribute(pos), esik = box.min.y + (box.max.y - box.min.y) * .42, tasi = new Set();
    const beyaz = i => { const x = uv.getX(i) * 512; return x >= 256 && x < 320; };
    for (let t = 0; t < ix.count; t += 3) {
      const a = ix.getX(t), b = ix.getX(t + 1), c = ix.getX(t + 2);
      if (beyaz(a) && beyaz(b) && beyaz(c) && Math.max(pos.getY(a), pos.getY(b), pos.getY(c)) > esik) { tasi.add(a); tasi.add(b); tasi.add(c); }
    }
    tasi.forEach(i => uv.setX(i, uv.getX(i) - 64 / 512)); uv.needsUpdate = true; g.userData.flokAyrildi = true;
  });
  return sahne;
}

const hex = h => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
const parlaklik = (d, i) => .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2];

// Bir kutuyu boya: her pikselin kutudaki en parlak piksele oranı = gölge; yeni renk × gölge.
function kutuBoya(d, kutu, renk, guc = 1) {
  const [r, g, b] = hex(renk); let enP = 1;
  for (let y = 384; y < 512; y++) for (let x = kutu * 64; x < kutu * 64 + 64; x++) enP = Math.max(enP, parlaklik(d, (y * 512 + x) * 4));
  for (let y = 384; y < 512; y++) for (let x = kutu * 64; x < kutu * 64 + 64; x++) {
    const i = (y * 512 + x) * 4, t = Math.pow(parlaklik(d, i) / enP, guc);
    d[i] = Math.min(255, r * t); d[i + 1] = Math.min(255, g * t); d[i + 2] = Math.min(255, b * t);
  }
}

// Parça türüne göre (gövde/yelken/bayrak) boyanmış palet dokusu.
function boyaliDoku(tur, renk, ornek) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.drawImage(paletImg, 0, 0); g.drawImage(paletImg, 256, 384, 64, 128, 192, 384, 64, 128); const im = g.getImageData(0, 0, 512, 512), d = im.data;
  kutuBoya(d, KUTU.govde, renk.govde); kutuBoya(d, KUTU.serit, renk.serit); kutuBoya(d, KUTU.direk, renk.direk); kutuBoya(d, KUTU.metal, renk.metal);
  kutuBoya(d, KUTU.beyaz, tur === 'yelken' ? renk.yelken : tur === 'bayrak' ? renk.bayrak : renk.susleme, .8);
  kutuBoya(d, KUTU.flok, renk.yelken, .8);
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  if (ornek) { t.flipY = ornek.flipY; t.encoding = ornek.encoding; t.wrapS = ornek.wrapS; t.wrapT = ornek.wrapT; t.magFilter = ornek.magFilter; t.minFilter = ornek.minFilter; }
  return t;
}

// Şablondan yeni, kendi renkleri olan bir gemi kopyası. Dönen grup: .boya(renkler) ile sonradan yeniden boyanır.
export function renkliGemi(sablon, renkler = {}) {
  const grup = sablon.clone(true), mats = { govde: [], yelken: [], bayrak: [] };
  grup.traverse(o => {
    if (!o.isMesh) return;
    const tur = turBul(o);
    const eski = o.material; o.material = new THREE.MeshStandardMaterial({ roughness: .78, metalness: 0, side: tur === 'govde' ? THREE.FrontSide : THREE.DoubleSide });
    o.material.userData.ornek = eski.map; o.castShadow = o.receiveShadow = true; o.userData.parcaTuru = tur; mats[tur].push(o.material);
  });
  grup.userData.renk = { ...VARSAYILAN };
  grup.boya = (yeni = {}) => {
    Object.assign(grup.userData.renk, yeni); const r = grup.userData.renk;
    for (const tur of ['govde', 'yelken', 'bayrak']) {
      if (!mats[tur].length) continue;
      const t = boyaliDoku(tur, r, mats[tur][0].userData.ornek);
      mats[tur].forEach(m => { if (m.map) m.map.dispose(); m.map = t; m.needsUpdate = true; });
    }
    return grup;
  };
  return grup.boya(renkler);
}

// Hata ayıklama: her yuvayı çarpıcı bir renge boyar, hangi parçanın hangi yuvada olduğu görünür.
export const BOLGE_RENK = { govde: '#ff3b30', serit: '#34c759', direk: '#ffcc00', susleme: '#00c7ff', yelken: '#ffffff', bayrak: '#ff2fd0', metal: '#111111' };
