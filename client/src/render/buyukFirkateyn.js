// ELİT GEMİ V2: gövde + arma bir kez kurulur; kendi gemin, diğer oyuncular ve portre aynı kalıbı paylaşır.
// Yalnız kumaş malzemesi (yelken, flok, flama) ve flamanın köşeleri gemiye özeldir.
import * as THREE from 'three';
import { buyukFirkateynGovde, BITISLER } from './buyukFirkateynGovde.js';
import { buyukFirkateynArma, yelkenGiydir } from './buyukFirkateynArma.js';
import { GIZLI } from './buyukFirkateynGizli.js';
import { grafikAyarAl } from './grafikProfil.js';
import { ilkUcGemi, ILK_UC, ilkUcDokuHazir } from './ilkUcGemi.js';
import { kalipDokuHazir } from './gemiKalip.js';
import { GEMI_MODELLERI } from '../../../shared/ekipman.js';

// Direk düzeni: t = serenin direk boyuna oranı, boy = yelken boyu / direk boyu
export const ARMA = {
  direkler: [
    { x: 6.7, boy: 26.0, kalin: .92, katlar: [{ t: .550, boy: .40, ust: 11.6, alt: 13.4, derin: 3.1, r: .18 }, { t: .935, boy: .405, ust: 8.8, alt: 11.6, derin: 2.7, r: .15 }] },
    { x: -1.5, boy: 30.0, kalin: 1.04, katlar: [{ t: .550, boy: .41, ust: 13.4, alt: 15.4, derin: 3.6, r: .21 }, { t: .940, boy: .41, ust: 10.2, alt: 13.4, derin: 3.1, r: .17 }] },
    { x: -9.1, boy: 23.0, kalin: .82, katlar: [{ t: .545, boy: .385, ust: 9.4, alt: 10.8, derin: 2.5, r: .16, iskota: true }, { t: .920, boy: .39, ust: 7.2, alt: 9.4, derin: 2.2, r: .13 }] }
  ],
  civadra: { demirPruva: true, kok: [17.3, 5.6], aci: 28 * Math.PI / 180, boy: 7.5, demirT: .93, tepeT: .75, arka: [12.1, 7.9], alt: [15.55, 3.20], flokDerin: 1.70 }
};

// Yelken takımları: Elit Gemi V2 'dolgun' kullanır; 'uckat', 'amiral' ve ilk takım (ARMA) saklı durur
const ikiKat = (boyC, enC, derinC) => ARMA.direkler.map(d => ({ ...d, boy: d.boy * boyC, kalin: d.kalin * 1.06, katlar: d.katlar.map(k => ({ ...k, ust: k.ust * enC, alt: k.alt * enC, derin: k.derin * derinC, r: k.r * 1.08 })) }));
const ucKat = (boyC, enC, derinC) => ARMA.direkler.map(d => {
  const [a, b] = d.katlar, kat = (t, boy, ust, alt, derin, r) => ({ t, boy, ust: ust * enC, alt: alt * enC, derin: derin * derinC, r });
  return { ...d, boy: d.boy * boyC, kalin: d.kalin * 1.06, katlar: [
    { ...kat(.505, .365, a.ust, a.alt, a.derin, a.r * 1.08), iskota: a.iskota },
    kat(.775, .300, a.ust * .84, a.ust, b.derin, b.r * 1.08),
    kat(.968, .222, a.ust * .63, a.ust * .84, b.derin * .78, b.r * .85)] };
});
// Direk %5 uzar, yelkenler boyunu koruyup yukarı kayar: alt etek güverteyi ve topları örtmez
const yukselt = direkler => direkler.map(d => ({ ...d, boy: d.boy * 1.05, katlar: d.katlar.map((k, i) => ({ ...k, t: k.t + (i ? .010 : .030), boy: k.boy - (i ? .020 : .015) })) }));
// Klasik piramit kademesi (B): orta direk sabit, ön sıra -%15, arka sıra -%24 (ön sıradan kısa)
const DOLGUN_KADEME = [
  { boy: .85, en: .94, derin: .94 },
  { boy: 1, en: 1, derin: 1 },
  { boy: .76, en: .89, derin: .89 }
];
const kademele = (direkler, oranlar) => direkler.map((d, i) => {
  const o = oranlar[i];
  if (!o || (o.boy === 1 && o.en === 1 && o.derin === 1)) return d;
  const kC = Math.sqrt(o.boy), rC = Math.sqrt(o.en);
  return { ...d, boy: +(d.boy * o.boy).toFixed(3), kalin: +(d.kalin * kC).toFixed(3), katlar: d.katlar.map(k => ({ ...k, ust: +(k.ust * o.en).toFixed(3), alt: +(k.alt * o.en).toFixed(3), derin: +(k.derin * o.derin).toFixed(3), r: +(k.r * rC).toFixed(3) })) };
});
export const ARMALAR = {
  dolgun: { direkler: kademele(yukselt(ikiKat(1.08, 1.17, 1.28)), DOLGUN_KADEME), civadra: { ...ARMA.civadra }, randa: { boy: 5.75, alt: 3.36, tepeT: .80, derin: .75 } },
  uckat: { direkler: ucKat(1.14, 1.06, 1.10), civadra: { ...ARMA.civadra } },
  amiral: { direkler: ucKat(1.20, 1.18, 1.22), civadra: { ...ARMA.civadra, flokDerin: 1.9 } }
};

// Hiçbir kamera açısından görünmeyen üçgenleri atar (liste: buyukFirkateynGizli.js). Model değişip sayı tutmazsa hiçbir şey silinmez.
// Yelken takımı farklıysa listenin yalnız gövde bölümü uygulanır (gövde listede başta durur).
export function gizliSil(govde, arma = [], liste = GIZLI) {
  const say = o => o.geometry.attributes.position.count / 3;
  const topla = l => l.reduce((t, o) => t + say(o), 0), g0 = topla(govde);
  if (g0 !== liste.govde) return;
  const meshler = g0 + topla(arma) === liste.ucgen ? [...govde, ...arma] : govde;
  const ms = atob(liste.maske); let k = 0;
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

// İlk üç gemi (Korvet, Kalyon, Fırkateyn) aynı arayüzü kullanır. Oyun gemiyi `olcek` ile büyüttüğü için (isabet alanı da ona bağlı)
// kalıp o oranda küçük kurulur: ekrandaki boy önizlemede onaylanan boydur, oynanış sayıları değişmez.
const OYUN_OLCEK = Object.fromEntries(GEMI_MODELLERI.filter(m => ILK_UC[m.armaDna?.buyukFirkateyn]).map(m => [m.armaDna.buyukFirkateyn, m.olcek || 1]));
function ilkUcKalip(kimlik) {
  const p = ILK_UC[kimlik], c = 1 / (OYUN_OLCEK[kimlik] || 1), { govde, arma, boy, uclar } = ilkUcGemi(p);
  for (const o of [...govde.children, ...arma.grup.children]) {
    o.position.multiplyScalar(c);
    if (o.userData.kumas === 'flama') { o.scale.multiplyScalar(c); continue; } // köşelerini flamaDalga yazar
    o.geometry.scale(c, c, c);
    if (o.material === arma.mat.halat) { const u = o.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * c); } // uv.x = ip yarıçapı
  }
  const sag = uclar.map(u => u.map(v => v * c)).sort((a, b) => a[0] - b[0]);
  govde.userData = {
    govde: true, boyC: +(boy * c / 16).toFixed(2), enC: +(p.en * c / 2.52).toFixed(3), topY: +(p.yuk * p.top.f * c).toFixed(2), pruvaX: +(p.xb * c * .86).toFixed(2),
    namlular: { sag, sol: sag.map(([x, y, z]) => [x, y, -z]), pruva: [p.xb * c, (p.yuk + p.basKalkis) * c, 0] }
  };
  return { govde, arma };
}
// Market kartı çekilmeden önce işlenmiş dokuların inmesini bekler
export function firkateynDokuHazir(kimlik) { if (!ILK_UC[kimlik]) return null; kalipAl(kimlik); return Promise.all([kalipDokuHazir(), ilkUcDokuHazir()]); }

const kaliplar = new Map();
function paylas(k) {
  for (const o of k.govde.children) { o.userData.rol = 'govde'; o.userData.glbPaylasimli = true; }
  k.arma.grup.traverse(o => { if (o.isMesh) o.userData.glbPaylasimli = true; });
  k.arma.grup.userData.firkateyn = true;
  return k;
}
// kimlik: ilk üç gemide 'korvet' | 'kalyon' | 'firkateyn'; diğerlerinde 'renk' ya da 'renk:yelken takımı' (ör. 'obsidyen:uckat')
function kalipAl(kimlik) {
  const yb = !!grafikAyarAl().yelkenBirlestir;
  const onbellekAnahtar = kimlik + (yb ? '|yb1' : '|yb0');
  let k = kaliplar.get(onbellekAnahtar);
  if (k) return k;
  if (ILK_UC[kimlik]) { k = paylas(ilkUcKalip(kimlik)); kaliplar.set(onbellekAnahtar, k); return k; }
  const [bitis, takim] = kimlik.split(':'), b = BITISLER[bitis], g = buyukFirkateynGovde(bitis), arma = buyukFirkateynArma(g.olcu, { ...ARMA, ...ARMALAR[takim], yelkenBirlestir: yb, renk: { direk: b.direk, altin: b.altin } });
  gizliSil(g.grup.children, arma.grup.children.filter(o => !o.userData.kumas));
  const { max } = g.olcu.kutu, sag = g.uclar.filter(u => u[2] > .5).sort((a, c) => a[0] - c[0]), on = g.uclar.filter(u => u[2] <= .5);
  g.grup.userData = {
    govde: true, boyC: 1.63, enC: +(max.z / 2.52).toFixed(3), topY: 1.6, pruvaX: +(max.x * .86).toFixed(2),
    namlular: { sag, sol: sag.map(([x, y, z]) => [x, y, -z]), pruva: on.length ? on.reduce((a, c) => c[0] > a[0] ? c : a) : [max.x, 3.2, 0] }
  };
  k = paylas({ govde: g.grup, arma }); kaliplar.set(onbellekAnahtar, k);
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
