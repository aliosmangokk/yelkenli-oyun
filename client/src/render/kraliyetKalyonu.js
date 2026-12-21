// KRALİYET SAVAŞ KALYONU: gövde + 3×3 arma + namlu/ölçü paketi.
// Elit Gemi V2 ile aynı arayüzü izler; oyuna bağlanırken hem yerel gemi hem uzak kaptanlar aynı kalıbı paylaşır.
import { kraliyetKalyonuGovde, KALYON_BITISLER } from './kraliyetKalyonuGovde.js';
import { kraliyetKalyonuArma, kalyonYelkenGiydir, kalyonFlamaDalga } from './kraliyetKalyonuArma.js';
import { grafikAyarAl } from './grafikProfil.js';
import { kalipDokuHazir } from './gemiKalip.js';
import { gizliSil } from './buyukFirkateyn.js';
import { GIZLI, GIZLI_ULTRA } from './kraliyetKalyonuGizli.js';

// Fotoğraftaki 3 direk × 3 katlı yüksek ve ferah yelken düzeni (alt etek güverteden açıkta, güverte & toplar tamamen görünür!)
export const KALYON_ARMA = {
  direkler: [
    // Ön direk (Fore): ince gergin rüzgâr şişkinliği (gövde -%8 direk bileziğine tam hizalı)
    {
      x: 5.796, boy: 31.8, kalin: 1.02,
      katlar: [
        { t: .555, boy: .340, ust: 12.6, alt: 14.4, derin: 3.5, r: .20, iskota: true },
        { t: .795, boy: .265, ust: 9.4, alt: 12.0, derin: 2.8, r: .16 },
        { t: .970, boy: .195, ust: 6.2, alt: 8.8, derin: 2.1, r: .12 }
      ]
    },
    // Ana direk (Main): heybetli yüksek ve gergin 3 kat
    {
      x: -1.104, boy: 36.8, kalin: 1.15,
      katlar: [
        { t: .550, boy: .348, ust: 15.2, alt: 17.2, derin: 4.1, r: .23, iskota: true },
        { t: .795, boy: .270, ust: 11.4, alt: 14.4, derin: 3.3, r: .18 },
        { t: .972, boy: .200, ust: 7.6, alt: 10.8, derin: 2.5, r: .13 }
      ]
    },
    // Arka direk (Mizzen): zarif ve ferah 3 kat
    {
      x: -7.636, boy: 27.2, kalin: .92,
      katlar: [
        { t: .565, boy: .315, ust: 9.8, alt: 11.2, derin: 2.7, r: .17, iskota: true },
        { t: .800, boy: .255, ust: 7.2, alt: 9.2, derin: 2.1, r: .14 },
        { t: .968, boy: .190, ust: 4.9, alt: 6.8, derin: 1.6, r: .11 }
      ]
    }
  ],
  civadra: { x: 9.936, y: 5.474, aci: .43, boy: 15.6 },
  pruvaAlt: { t: .78, ust: 7.4, alt: 9.2, boy: 5.0, derin: 2.3 },
  pruvaUst: { t: .60, direkBoy: 5.4, ust: 5.2, alt: 7.0, boy: 4.1, derin: 1.8 },
  flamaDizisi: true
};

const kaliplar = new Map();
function kalipAl(kimlik = 'kraliyet:tam') {
  const yb = !!grafikAyarAl().yelkenBirlestir;
  const onbellekAnahtar = kimlik + (yb ? '|yb1' : '|yb0');
  let k = kaliplar.get(onbellekAnahtar);
  if (k) return k;
  const [bitis = 'kraliyet', mod = 'tam'] = kimlik.split(':');
  const b = KALYON_BITISLER[bitis] || KALYON_BITISLER.kraliyet;
  const ultra = mod !== 'eski', g = kraliyetKalyonuGovde(bitis, ultra);
  gizliSil(g.grup.children, [], ultra ? GIZLI_ULTRA : GIZLI);
  const armaSec = {
    ...KALYON_ARMA,
    flamaDizisi: mod !== 'flamasiz',
    yelkenBirlestir: yb,
    renk: { direk: b.direk, altin: b.altin, gumus: b.gumus, gercekAltin: b.gercekAltin }
  };
  const arma = kraliyetKalyonuArma(g.olcu, armaSec);
  const { max } = g.olcu.kutu;
  const sag = g.uclar.filter(u => u[2] > .5).sort((a, c) => a[0] - c[0]);
  g.grup.userData = {
    govde: true,
    boyC: 1.72,
    enC: +(max.z / 2.52).toFixed(3),
    topY: 2.4,
    pruvaX: +(max.x * .90).toFixed(2),
    namlular: {
      sag,
      sol: sag.map(([x, y, z]) => [x, y, -z]),
      pruva: [10.86, 5.52, 0]
    }
  };
  for (const o of g.grup.children) { o.userData.rol = 'govde'; o.userData.glbPaylasimli = true; }
  arma.grup.traverse(o => { if (o.isMesh) o.userData.glbPaylasimli = true; });
  arma.grup.userData.kraliyetKalyonu = true;
  k = { govde: g.grup, arma };
  kaliplar.set(onbellekAnahtar, k);
  return k;
}

export const kalyonGovde = (kimlik = 'kraliyet:tam') => kalipAl(kimlik).govde.clone();

// Market kartı çekilmeden önce kalıp dokularının inmesini bekler
export function kalyonDokuHazir(kimlik) { kalipAl(kimlik); return kalipDokuHazir(); }

export function kalyonArma(kimlik = 'kraliyet:tam') {
  const k = kalipAl(kimlik).arma, grup = k.grup.clone(), yelkenler = [];
  let bayrak = null;
  grup.traverse(o => {
    if (o.userData.kumas === 'flama') bayrak = o;
    else if (o.userData.kumas) yelkenler.push(o);
  });
  if (bayrak) {
    bayrak.geometry = bayrak.geometry.clone();
    bayrak.userData.glbPaylasimli = false;
  }
  return { grup, yelkenler, bayrakG: bayrak?.geometry || null, bayrak, mat: k.mat };
}

// Çevrimiçi diğer oyuncular kendi yelken/flama materyal kopyasını giyer (ortak kalıbı bozmaz)
export function kalyonKumasAyir(kok) {
  let mat = null;
  kok.traverse(o => {
    const ad = o.userData?.kumas; if (!ad) return;
    mat ||= { yelken: null, yelkenArmali: null, flok: null, flama: null };
    o.material = mat[ad] ||= o.material.clone();
  });
  return mat;
}

export { kalyonYelkenGiydir, kalyonFlamaDalga, KALYON_BITISLER };
