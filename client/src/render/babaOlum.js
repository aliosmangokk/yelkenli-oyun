// BABA ÖLÜM: gövde + arma + namlu/ölçü paketi (Paladin ve Yacumama ile aynı arayüz); aynı kalıbı bütün kaptanlar paylaşır.
import * as THREE from 'three';
import { babaOlumGovde, babaOlumKalipHazir } from './babaOlumGovde.js';
import { babaOlumArma, babaFlamaDalga } from './babaOlumArma.js';
import { yelkenArmaHazir } from './babaOlumYelken.js';
import { kalipDokuHazir } from './gemiKalip.js';

const kaliplar = new Map();
const bekleyenKlonlar = new Map(); // kimlik -> Set<Group> (kalıp yüklenirken erken kurulan canlı gövde klonları)
// kimlik: 'palet:yelken' (ör. 'hayalet:kara')
function kalipAl(kimlik = 'hayalet:kara') {
  let k = kaliplar.get(kimlik); if (k) return k;
  const [palet, yelken] = kimlik.split(':'), g = babaOlumGovde(palet, 'kanat'), arma = babaOlumArma(g.olcu, palet, yelken);
  const { max } = new THREE.Box3().setFromObject(g.grup), sag = [...g.uclar].sort((a, c) => a[0] - c[0]);
  g.grup.userData = { govde: true, boyC: 1.34, enC: +(max.z / 2.52).toFixed(3), topY: 2.4, pruvaX: +(max.x * .90).toFixed(2), namlular: { sag, sol: sag.map(([x, y, z]) => [x, y, -z]), pruva: g.agiz /* baş figürünün ağzı */ } };
  for (const o of g.grup.children) { o.userData.rol = 'govde'; o.userData.glbPaylasimli = true; }
  arma.grup.traverse(o => { if (o.isMesh) o.userData.glbPaylasimli = true; });
  arma.grup.userData.babaOlum = true;
  if (!g.grup.getObjectByName('figur')) {
    babaOlumKalipHazir().then(() => {
      const fig = g.grup.getObjectByName('figur');
      if (!fig) return;
      fig.userData.rol = 'govde'; fig.userData.glbPaylasimli = true;
      const set = bekleyenKlonlar.get(kimlik);
      if (set) {
        set.forEach(klon => {
          if (!klon.getObjectByName('figur')) {
            const fk = fig.clone();
            fk.userData.rol = 'govde'; fk.userData.glbPaylasimli = true;
            klon.add(fk);
          }
        });
        bekleyenKlonlar.delete(kimlik);
      }
    }).catch(() => {});
  }
  k = { govde: g.grup, arma }; kaliplar.set(kimlik, k); return k;
}
export function babaOlumOyunGovde(kimlik = 'hayalet:kara') {
  const prot = kalipAl(kimlik).govde, klon = prot.clone();
  if (!prot.getObjectByName('figur')) {
    let set = bekleyenKlonlar.get(kimlik);
    if (!set) { set = new Set(); bekleyenKlonlar.set(kimlik, set); }
    set.add(klon);
  }
  return klon;
}
export async function babaOlumDokuHazir(kimlik = 'hayalet:kara') {
  await babaOlumKalipHazir();
  kalipAl(kimlik);
  await Promise.all([kalipDokuHazir(), yelkenArmaHazir()]);
}
export function babaOlumOyunArma(kimlik) {
  const k = kalipAl(kimlik).arma, grup = k.grup.clone(), yelkenler = []; let bayrak = null;
  grup.traverse(o => { if (o.userData.kumas === 'flama') bayrak = o; else if (o.userData.kumas) yelkenler.push(o); });
  bayrak.geometry = bayrak.geometry.clone(); bayrak.userData.glbPaylasimli = false;
  return { grup, yelkenler, bayrakG: bayrak.geometry, bayrak, mat: null };
}
export { babaFlamaDalga };
