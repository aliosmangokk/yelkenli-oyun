// ELİT GEMİ V2: gövde + arma bir kez kurulur; kendi gemin, diğer oyuncular ve portre aynı kalıbı paylaşır.
// Yalnız kumaş malzemesi (yelken, flok, flama) ve flamanın köşeleri gemiye özeldir.
import * as THREE from 'three';
import { buyukFirkateynGovde, BITISLER } from './buyukFirkateynGovde.js';
import { buyukFirkateynArma, yelkenGiydir } from './buyukFirkateynArma.js';
import { GIZLI } from './buyukFirkateynGizli.js';

// Direk düzeni: t = serenin direk boyuna oranı, boy = yelken boyu / direk boyu
export const ARMA = {
  direkler: [
    { x: 6.7, boy: 26.0, kalin: .92, katlar: [{ t: .550, boy: .40, ust: 11.6, alt: 13.4, derin: 3.1, r: .18 }, { t: .935, boy: .405, ust: 8.8, alt: 11.6, derin: 2.7, r: .15 }] },
    { x: -1.5, boy: 30.0, kalin: 1.04, katlar: [{ t: .550, boy: .41, ust: 13.4, alt: 15.4, derin: 3.6, r: .21 }, { t: .940, boy: .41, ust: 10.2, alt: 13.4, derin: 3.1, r: .17 }] },
    { x: -9.1, boy: 23.0, kalin: .82, katlar: [{ t: .545, boy: .385, ust: 9.4, alt: 10.8, derin: 2.5, r: .16, iskota: true }, { t: .920, boy: .39, ust: 7.2, alt: 9.4, derin: 2.2, r: .13 }] }
  ],
  civadra: { x: 11.3, y: 4.95, aci: .42, boy: 11.4, alt: [15.61, 3.27], flokArka: 4.3, flokDerin: 1.7 }
};

// Hiçbir kamera açısından görünmeyen üçgenleri atar (liste: buyukFirkateynGizli.js). Model değişip sayı tutmazsa hiçbir şey silinmez.
function gizliSil(meshler) {
  const say = o => o.geometry.attributes.position.count / 3;
  if (meshler.reduce((t, o) => t + say(o), 0) !== GIZLI.ucgen) return;
  const ms = atob(GIZLI.maske); let k = 0;
  for (const o of meshler) {
    const n = say(o), kal = []; for (let i = 0; i < n; i++, k++) if (!(ms.charCodeAt(k >> 3) >> (k & 7) & 1)) kal.push(i);
    const g = o.geometry;
    for (const ad of Object.keys(g.attributes)) {
      const a = g.attributes[ad], b = a.itemSize * 3, y = new a.array.constructor(kal.length * b);
      kal.forEach((i, j) => y.set(a.array.subarray(i * b, (i + 1) * b), j * b));
      g.setAttribute(ad, new THREE.BufferAttribute(y, a.itemSize, a.normalized));
    }
  }
}

const kaliplar = new Map();
function kalipAl(bitis) {
  let k = kaliplar.get(bitis);
  if (k) return k;
  const b = BITISLER[bitis], g = buyukFirkateynGovde(bitis), arma = buyukFirkateynArma(g.olcu, { ...ARMA, renk: { direk: b.direk, altin: b.altin } });
  gizliSil([...g.grup.children, ...arma.grup.children.filter(o => !o.userData.kumas)]);
  const { max } = g.olcu.kutu, sag = g.uclar.filter(u => u[2] > .5).sort((a, c) => a[0] - c[0]), on = g.uclar.filter(u => u[2] <= .5);
  g.grup.userData = {
    govde: true, boyC: 1.63, enC: +(max.z / 2.52).toFixed(3), topY: 1.6, pruvaX: +(max.x * .86).toFixed(2),
    namlular: { sag, sol: sag.map(([x, y, z]) => [x, y, -z]), pruva: on.length ? on.reduce((a, c) => c[0] > a[0] ? c : a) : [max.x, 3.2, 0] }
  };
  for (const o of g.grup.children) { o.userData.rol = 'govde'; o.userData.glbPaylasimli = true; }
  arma.grup.traverse(o => { if (o.isMesh) o.userData.glbPaylasimli = true; });
  arma.grup.userData.firkateyn = true;
  k = { govde: g.grup, arma }; kaliplar.set(bitis, k);
  return k;
}

export const firkateynGovde = bitis => kalipAl(bitis).govde.clone();

// Kendi gemin kalıbın kumaşını, diğer oyuncular `firkateynKumasAyir` ile kendi kopyasını giyer
export function firkateynArma(bitis) {
  const k = kalipAl(bitis).arma, grup = k.grup.clone(), yelkenler = [];
  let bayrak = null;
  grup.traverse(o => { if (o.userData.kumas === 'flama') bayrak = o; else if (o.userData.kumas) yelkenler.push(o); });
  bayrak.geometry = bayrak.geometry.clone(); bayrak.userData.glbPaylasimli = false;
  return { grup, yelkenler, bayrakG: bayrak.geometry, bayrak, mat: k.mat };
}

export function firkateynKumasAyir(kok) {
  let mat = null;
  kok.traverse(o => {
    const ad = o.userData?.kumas; if (!ad) return;
    mat ||= { yelken: null, flok: null, flama: null };
    o.material = mat[ad] ||= o.material.clone();
  });
  return mat;
}

export { yelkenGiydir as firkateynGiydir };
