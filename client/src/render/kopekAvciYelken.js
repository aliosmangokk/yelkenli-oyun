// Dövme Zırh gemisinin 1-5 avcı yelken takımları (önizleme): her takım kendi kumaşını taşır, oyunun ortak yelken malzemesine dokunmaz.
import * as THREE from 'three';

const yukle = new THREE.TextureLoader();
let dokuGeldi = () => {};
export const avciDokuDinle = fn => { dokuGeldi = fn; };
const doku = url => { const t = yukle.load(url, () => dokuGeldi()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
let duzDoku = null;
// Arka, ara ve flok yelkenleri: armasız siyah kumaş, dikiş panelleri ve çelik kenar
function duzKumas() {
  if (duzDoku) return duzDoku;
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  for (let x = 0; x < 512; x += 64) { const d = g.createLinearGradient(x, 0, x + 64, 0); d.addColorStop(0, '#0b0f15'); d.addColorStop(.5, '#1b2330'); d.addColorStop(1, '#0b0f15'); g.fillStyle = d; g.fillRect(x, 0, 64, 512); }
  for (let x = 64; x < 512; x += 64) { g.fillStyle = '#05070a'; g.fillRect(x - 1, 0, 3, 512); g.fillStyle = '#1c232d'; g.fillRect(x + 2, 0, 1, 512); }
  // Alt kenarda köpekbalığı dişi şeridi: başın dişleriyle aynı dil
  for (let x = 16; x < 496; x += 60) { g.fillStyle = '#8fa3b5'; g.beginPath(); g.moveTo(x, 500); g.lineTo(x + 30, 400); g.lineTo(x + 60, 500); g.fill(); g.fillStyle = '#e6eef4'; g.beginPath(); g.moveTo(x + 5, 500); g.lineTo(x + 30, 412); g.lineTo(x + 33, 500); g.fill(); }
  g.strokeStyle = '#5b6978'; g.lineWidth = 18; g.strokeRect(5, 5, 502, 502);
  duzDoku = new THREE.CanvasTexture(c); duzDoku.colorSpace = THREE.SRGBColorSpace; duzDoku.anisotropy = 8; return duzDoku;
}
// Üç direğin yelkeni tek geometride birleşiktir: orta direğin üçgenleri armalı (0), ötekiler düz kumaş (1) grubuna ayrılır
function anaAyir(o) {
  const g = o.geometry, p = g.attributes.position, n = g.index ? g.index.count : p.count, ix = g.index ? g.index.array : null, ana = [], yan = [];
  for (let i = 0; i < n; i += 3) {
    const t = ix ? [ix[i], ix[i + 1], ix[i + 2]] : [i, i + 1, i + 2];
    const x = t.reduce((a, k) => a + p.getX(k) + .12 * (p.getY(k) - 3.3), 0) / 3;
    (x > -2 && x < 2.6 ? ana : yan).push(...t);
  }
  g.setIndex([...ana, ...yan]); g.clearGroups(); g.addGroup(0, ana.length, 0); g.addGroup(ana.length, yan.length, 1);
}
const soguk = new WeakMap();
// Direk, seren, halat ve bayraktaki altın/kahve tonları çeliğe, fenerler buz mavisine çevrilir (kopya malzemede)
function sogut(m) {
  if (soguk.has(m)) return soguk.get(m);
  const y = m.clone(); y.userData.ozelYama = true; const fener = m.emissive && m.emissiveIntensity > .5 && m.emissive.r > .5; soguk.set(m, y);
  if (fener) { y.userData.ozelYama = false; y.color.set('#bfe9ff'); y.emissive.set('#49b8ff'); return y; }
  y.customProgramCacheKey = () => 'kopek-soguk-1';
  y.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
    float sL = dot(outgoingLight, vec3(.3, .59, .11));
    outgoingLight = mix(vec3(sL) * vec3(.62, .72, .86), vec3(sL) * vec3(.86, .97, 1.10), smoothstep(.12, .45, sL));
    #include <opaque_fragment>`); };
  return y;
}
// Oyuncunun gövde boyası ortak malzemeleri sonradan değiştirir: çelik kopyalar boyadan önce, bir kez alınır
export function avciMalzemeHazirla(M) { for (const m of [M.altin, M.siyah, M.kahve, M.koyu, M.halat]) if (m) sogut(m); }
const kumaslar = new Map(); // desen → malzeme: gemi her yeniden kurulduğunda resimler yeniden yüklenmesin
let duzMat = null;
export function avciYelkenTak(gemi, desen, yalnizAna = false) {
  const arma = kumaslar.get(desen) || new THREE.MeshStandardMaterial({ map: doku(`/yelken-onizleme/${desen}.webp`), emissiveMap: doku(`/yelken-onizleme/${desen}-isik.webp`), emissive: 0xffffff, emissiveIntensity: 1.1, color: new THREE.Color(1.75, 1.8, 1.9), side: THREE.DoubleSide, roughness: .92 });
  kumaslar.set(desen, arma);
  const duz = duzMat ||= new THREE.MeshStandardMaterial({ map: duzKumas(), color: new THREE.Color(1.9, 1.95, 2.05), side: THREE.DoubleSide, roughness: .92 });
  gemi.arma.traverse(o => {
    if (!o.material) return;
    if (o.userData.rol === 'yelken') o.material = yalnizAna ? (anaAyir(o), [arma, duz]) : arma;
    else if (o.userData.rol === 'yelkenDuz') o.material = duz;
    else o.material = Array.isArray(o.material) ? o.material.map(sogut) : sogut(o.material);
  });
  return { arma, duz };
}
