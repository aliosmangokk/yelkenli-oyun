// YACUMAMA (dosya ve kimlik adı: celikRuzgar / celik_ruzgar): gövde + arma + namlu/ölçü paketi. Paladin ile aynı arayüz; aynı kalıbı bütün kaptanlar paylaşır.
import { celikRuzgarGovde, RUZGAR_BITISLER } from './celikRuzgarGovde.js';
import { celikRuzgarArma, ruzgarFlamaDalga, ruzgarYelkenGiydir, yuzIsigiEkle } from './celikRuzgarArma.js';
import { grafikAyarAl } from './grafikProfil.js';
import { kalipDokuHazir } from './gemiKalip.js';

const kaliplar = new Map();
// kimlik: 'renk' ya da 'renk:yelken tasarımı' (ör. 'kizil:kanat')
function kalipAl(kimlik = 'kizil') {
  let [bitis, tasarim = ''] = kimlik.split(':'); if (!RUZGAR_BITISLER[bitis]) bitis = 'kizil';
  const yb = !!grafikAyarAl().yelkenBirlestir, ad = bitis + ':' + tasarim + yb; let k = kaliplar.get(ad); if (k) return k;
  const g = celikRuzgarGovde(bitis), arma = celikRuzgarArma(g.olcu, RUZGAR_BITISLER[bitis], yb, tasarim), { max } = g.olcu.kutu, sag = g.uclar.sort((a, c) => a[0] - c[0]);
  g.grup.userData = { govde: true, boyC: 1.34, enC: +(max.z / 2.52).toFixed(3), topY: 2.4, pruvaX: +(max.x * .90).toFixed(2), namlular: { sag, sol: sag.map(([x, y, z]) => [x, y, -z]), pruva: [16.6, 6.45, 0] /* yılanın ağzı */ } };
  for (const o of g.grup.children) { o.userData.rol = 'govde'; o.userData.glbPaylasimli = true; }
  arma.grup.traverse(o => { if (o.isMesh) o.userData.glbPaylasimli = true; });
  arma.mat.bitis = RUZGAR_BITISLER[bitis]; arma.mat.tasarim = tasarim; arma.grup.userData.celikRuzgar = true;
  k = { govde: g.grup, arma }; kaliplar.set(ad, k); return k;
}
export const ruzgarGovde = bitis => kalipAl(bitis).govde.clone();
export function ruzgarDokuHazir(bitis) { kalipAl(bitis); return kalipDokuHazir(); }
export function ruzgarArma(bitis) {
  const k = kalipAl(bitis).arma, grup = k.grup.clone(), yelkenler = []; let bayrak = null;
  grup.traverse(o => { if (o.userData.kumas === 'flama') bayrak = o; else if (o.userData.kumas) yelkenler.push(o); });
  bayrak.geometry = bayrak.geometry.clone(); bayrak.userData.glbPaylasimli = false;
  return { grup, yelkenler, bayrakG: bayrak.geometry, bayrak, mat: k.mat, dalga: ruzgarFlamaDalga };
}
// Çevrimiçi diğer kaptanlar kendi yelken/flama kopyasını giyer (ortak kalıbı bozmaz)
const yuzluKopya = m => { const k = m.clone(); if (!m.userData.uYuz) return k; yuzIsigiEkle(k).userData.uYuz.value.copy(m.userData.uYuz.value); return k; };
export function ruzgarKumasAyir(kok, bitis) {
  const mat = {};
  kok.traverse(o => { const ad = o.userData?.kumas; if (ad) o.material = mat[ad] ||= yuzluKopya(o.material); });
  const [b, t = ''] = bitis.split(':'); mat.bitis = RUZGAR_BITISLER[b]; mat.tasarim = t; return mat;
}
export { RUZGAR_YELKENLER } from './celikRuzgarYelken.js';
export { RUZGAR_BITISLER, ruzgarFlamaDalga, ruzgarYelkenGiydir };
