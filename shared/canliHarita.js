// Haritaların deniz canlıları ve avın ödülü. İstemci çizer, sunucu aynı saatten yerini bulur ve ödülü verir.
// Bir türü yeni haritaya koymak: HARITA_CANLISI'na satır, yolu tools/deniz-canlisi/yol.mjs. Yeni tür: .claude/skills/deniz-canlisi
import { CANLI_YOLLARI } from './canliYollari.js';

export const ARALIK = 25; // yol noktaları (m)
// Gövde boyu (m) ve gezinti hızı (m/sn). hiz = kayıttaki yüzüş hızı * kök(boy / 38) * .93; denetim: tools/deniz-canlisi/denetle.mjs
export const TURLER = {
  orka: { boy: 38, hiz: 13.607 }, cekicbas: { boy: 19, hiz: 9.621 }, kilic: { boy: 20, hiz: 9.871 }, marlin: { boy: 21, hiz: 10.115 }, yelken: { boy: 19, hiz: 9.621 }, orkinos: { boy: 19, hiz: 9.621 }, barakuda: { boy: 19, hiz: 9.621 }, somon: { boy: 18, hiz: 9.365 },
  beyaz: { boy: 24, hiz: 10.814 }, gronland: { boy: 25, hiz: 11.037 }, balinakopek: { boy: 34, hiz: 12.871 }, mersin: { boy: 20, hiz: 9.871 }, sazan: { boy: 18, hiz: 9.365 }, morina: { boy: 18, hiz: 9.365 },
  timsah: { boy: 24, hiz: 10.814 }, arapaima: { boy: 20, hiz: 9.871 }, orfoz: { boy: 18, hiz: 9.365 }, narval: { boy: 22, hiz: 10.353 }, beluga: { boy: 20, hiz: 9.871 }, manta: { boy: 18, hiz: 9.365 }, kurek: { boy: 32, hiz: 12.486 }, testere: { boy: 24, hiz: 10.814 }, mahseer: { boy: 19, hiz: 9.621 }
};
// Sürü dizilişleri. Üye: yana, geriye (m, 38 m'lik canlıda; küçük türde oranla daralır), boy (1 = yetişkin)
const KUME = [[0, 0, 1], [-34, -30, .8], [32, -42, 1.05], [-18, -86, .78], [38, -104, 1.4]], KUME2 = [[0, 0, 1.05], [36, -28, .8], [-32, -52, 1], [14, -92, .8]], IRI = [[0, 0, 1], [-40, -46, .82], [36, -78, 1.2]], IRI2 = [[0, 0, 1.15], [38, -40, .85]], TEK = [[0, 0, 1.05]], TEK2 = [[0, 0, .85]];
const ORKA = [[[0, 0, 1], [-31, -28, .88], [28, -37, .9], [-20, -78, .85], [-36, -88, .56]], [[0, 0, .92], [30, -26, .86], [-27, -40, .84], [16, -80, 1]], [[0, 0, .87], [22, -18, .55], [-28, -44, .98]]];
// odul: 'altin' | 'inci'. yol: haritanın CANLI_YOLLARI içindeki halkaları. renk: aynı gövdenin o denizdeki rengi (sırt, ikinci ton, karın)
export const HARITA_CANLISI = {
  map3: { altin: 300, inci: 1, canlilar: [
    { tur: 'kilic', ad: 'Kılıç Balığı', odul: 'inci', yol: [0, 3], suruler: [KUME2, IRI] },
    { tur: 'orkinos', ad: 'Orkinos', odul: 'altin', yol: [1, 4], suruler: [KUME, KUME2] },
    { tur: 'orfoz', ad: 'Orfoz', odul: 'altin', yol: [2, 5], suruler: [KUME2, IRI] }] },
  endulus: { altin: 1000, inci: 1, canlilar: [
    { tur: 'orkinos', ad: 'Kızıl Orkinos', odul: 'altin', yol: [0, 2], suruler: [KUME, KUME2] },
    { tur: 'kilic', ad: 'Kılıç Balığı', odul: 'inci', yol: [1, 3], suruler: [KUME2, IRI] }] },
  karayip: { altin: 900, inci: 1, canlilar: [
    { tur: 'cekicbas', ad: 'Çekiçbaş', odul: 'altin', yol: [0, 3], suruler: [KUME, KUME2] },
    { tur: 'marlin', ad: 'Mavi Marlin', odul: 'inci', yol: [1, 4], suruler: [KUME2, IRI] },
    { tur: 'barakuda', ad: 'Barakuda', odul: 'altin', yol: [2, 5], suruler: [KUME, KUME2] }] },
  baharat: { altin: 1000, inci: 1, canlilar: [
    { tur: 'balinakopek', ad: 'Balina Köpekbalığı', odul: 'inci', yol: [0, 2], suruler: [IRI2, TEK] },
    { tur: 'yelken', ad: 'Yelken Balığı', odul: 'altin', yol: [1, 3], suruler: [KUME, KUME2] }] },
  misir: { altin: 1000, inci: 1, canlilar: [
    { tur: 'timsah', ad: 'Nil Timsahı', odul: 'inci', yol: [0, 2], suruler: [IRI, IRI2] },
    { tur: 'orfoz', ad: 'Nil Levreği', odul: 'altin', yol: [1, 3], suruler: [KUME, KUME2], renk: { koyu: [.36, .41, .36], ikinci: [.66, .69, .56], acik: [.80, .80, .70] } }] },
  map1: { altin: 1000, inci: 1, canlilar: [
    { tur: 'arapaima', ad: 'Arapaima', odul: 'altin', yol: [0, 2], suruler: [KUME, KUME2] },
    { tur: 'timsah', ad: 'Kara Kayman', odul: 'inci', yol: [1, 3], suruler: [IRI, IRI2], renk: { koyu: [.085, .09, .078], ikinci: [.34, .33, .23], acik: [.60, .58, .44] } }] },
  afrika: { altin: 1100, inci: 1, canlilar: [
    { tur: 'yelken', ad: 'Atlantik Yelken Balığı', odul: 'inci', yol: [0, 2], suruler: [KUME2, IRI] },
    { tur: 'testere', ad: 'Testere Balığı', odul: 'altin', yol: [1, 3], suruler: [KUME2, IRI] }] },
  muson: { altin: 1200, inci: 1, canlilar: [
    { tur: 'manta', ad: 'Dev Manta', odul: 'inci', yol: [0, 2], suruler: [IRI, IRI2] },
    { tur: 'mahseer', ad: 'Altın Mahseer', odul: 'altin', yol: [1, 3], suruler: [KUME, KUME2] }] },
  map2: { altin: 1200, inci: 1, canlilar: [
    { tur: 'orka', ad: 'Orka', odul: 'inci', yol: [0, 1, 2], suruler: ORKA },
    { tur: 'morina', ad: 'Morina', odul: 'altin', yol: [3, 4], suruler: [KUME, KUME2] }] },
  cam: { altin: 1500, inci: 1.5, canlilar: [
    { tur: 'gronland', ad: 'Grönland Köpekbalığı', odul: 'altin', yol: [0, 2], suruler: [IRI, IRI2] },
    { tur: 'narval', ad: 'Narval', odul: 'inci', yol: [1, 3], suruler: [KUME2, IRI] }] },
  cin: { altin: 1700, inci: 1.5, canlilar: [
    { tur: 'mersin', ad: 'Çin Mersini', odul: 'altin', yol: [0, 2], suruler: [KUME2, IRI] },
    { tur: 'sazan', ad: 'Ejder Sazanı', odul: 'inci', yol: [1, 3], suruler: [KUME2, IRI] }] },
  sibirya: { altin: 1700, inci: 1.5, canlilar: [
    { tur: 'beluga', ad: 'Beluga', odul: 'inci', yol: [0, 2], suruler: [KUME2, IRI] },
    { tur: 'mersin', ad: 'Sibirya Mersini', odul: 'altin', yol: [1, 3], suruler: [KUME, KUME2], renk: { koyu: [.30, .325, .34], ikinci: [.80, .82, .80], acik: [.82, .82, .78] } }] },
  avustralya: { altin: 2000, inci: 1.5, canlilar: [
    { tur: 'beyaz', ad: 'Büyük Beyaz', odul: 'altin', yol: [0, 3], suruler: [IRI, IRI2] },
    { tur: 'marlin', ad: 'Kara Marlin', odul: 'altin', yol: [1, 4], suruler: [KUME2, IRI], renk: { koyu: [.17, .22, .31], ikinci: [.38, .45, .54], acik: [.80, .82, .84] } },
    { tur: 'manta', ad: 'Resif Mantası', odul: 'inci', yol: [2, 5], suruler: [IRI, IRI2] }] },
  kanada: { altin: 2000, inci: 1.5, canlilar: [
    { tur: 'somon', ad: 'Kızıl Somon', odul: 'altin', yol: [0, 3], suruler: [KUME, KUME2] },
    { tur: 'beluga', ad: 'St. Lawrence Belugası', odul: 'inci', yol: [1, 4], suruler: [KUME2, IRI] },
    { tur: 'mersin', ad: 'Göl Mersini', odul: 'altin', yol: [2, 5], suruler: [IRI, KUME2], renk: { koyu: [.52, .51, .44], ikinci: [.90, .88, .78], acik: [.88, .87, .82] } }] },
  japonya: { altin: 2200, inci: 1.5, canlilar: [
    { tur: 'kurek', ad: 'Ejder Sarayı Elçisi', odul: 'inci', yol: [0, 3], suruler: [TEK, TEK2] },
    { tur: 'orkinos', ad: 'Maguro', odul: 'altin', yol: [1, 4], suruler: [KUME, KUME2] },
    { tur: 'sazan', ad: 'Koi', odul: 'altin', yol: [2, 5], suruler: [KUME2, IRI], renk: { koyu: [.72, .11, .045], ikinci: [.92, .88, .80], acik: [.93, .90, .84] } }] },
  ruh: { altin: 2400, inci: 4, canlilar: [
    { tur: 'gronland', ad: 'Hayalet Köpekbalığı', odul: 'altin', yol: [0], suruler: [IRI], renk: { koyu: [.42, .50, .52], ikinci: [.62, .72, .72], acik: [.80, .88, .86] } },
    { tur: 'kurek', ad: 'Ruh Şeridi', odul: 'inci', yol: [1], suruler: [IRI2], renk: { koyu: [.50, .62, .66], ikinci: [.45, .30, .66], acik: [.80, .90, .90] } }] }
};

// ---- Boy ve ödül ----
export const BOYLAR = [ // sure: halatı koparmadan takip (sn) · hiz: kaçış (m/sn) · savrulma: ne kadar keskin döner · asil: atılmalar arası (sn)
  { ad: 'Küçük', sure: 12, hiz: 15, savrulma: .7, asil: 4.6, altin: .7, inci: 1 },
  { ad: 'İri', sure: 15, hiz: 17, savrulma: .85, asil: 4.2, altin: 1, inci: 2 },
  { ad: 'Dev', sure: 19, hiz: 19, savrulma: 1, asil: 3.8, altin: 1.6, inci: 3 }
];
export const boySinifi = olcek => BOYLAR[olcek < .9 ? 0 : olcek < 1.18 ? 1 : 2];
export const SURE_C = [1, .96, .92, .88, .84]; // zıpkın seviyesi avı biraz kısaltır
export const AV_YOK = 180; // alınan balığın yerine yenisi gelene kadar (sn)
/** { altin, inci }: biri hep 0. Haritanın sıradan gemisinden biraz az kazandırır. */
export function avOdulu(harita, b, rnd = Math.random) {
  const H = HARITA_CANLISI[harita], s = boySinifi(b.olcek), sap = .85 + rnd() * .3;
  return b.canli.odul === 'inci' ? { altin: 0, inci: Math.max(1, Math.round(s.inci * H.inci * sap)) } : { altin: Math.max(20, Math.round(H.altin * s.altin * sap)), inci: 0 };
}

// ---- Yer: yalnız saatten ----
/** Kapalı yolun s. metresi: yer, yön, kıyı payı (Catmull-Rom) */
export function yolda(Y, s, o) {
  const n = Y.length, u = s / ARALIK, i = Math.floor(u), f = u - i, a = Y[((i - 1) % n + n) % n], b = Y[(i % n + n) % n], c = Y[((i + 1) % n + n) % n], d = Y[((i + 2) % n + n) % n], f2 = f * f, f3 = f2 * f;
  const kn = q => .5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f3), tr = q => .5 * (c[q] - a[q] + 2 * (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f + 3 * (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f2);
  o.x = kn(0); o.z = kn(1); o.h = Math.atan2(-tr(1), tr(0)); o.pay = b[2] + (c[2] - b[2]) * f; return o;
}
/** Üyenin sürüdeki yeri: kıyıya yaklaşınca sıra daralır, zamanla ağır ağır kayar */
export function uyeYeri(c, s, sn, o) { yolda(c.Y, s - c.geri, o); const y = c.yan * Math.max(.2, Math.min(1, (o.pay - 34) / 28)) + Math.sin(sn * .05 + c.no * 2.1) * 5; o.x += Math.sin(o.h) * y; o.z += Math.cos(o.h) * y; o.pay -= Math.abs(y); return o; }
const onbellek = {};
/** Haritadaki bütün balıklar: no → { canli, tur, olcek, Y, L, yan, geri, hiz } */
export function haritaBaliklari(harita) {
  if (onbellek[harita]) return onbellek[harita]; const M = new Map(), H = HARITA_CANLISI[harita], yollar = CANLI_YOLLARI[harita];
  if (H && yollar) H.canlilar.forEach((canli, t) => { const T = TURLER[canli.tur], oran = T.boy / 38; canli.suruler.forEach((uye, g) => { const Y = yollar[canli.yol[g]]; if (!Y) return; uye.forEach(([yan, geri, olcek], i) => { const no = t * 256 + g * 16 + i; M.set(no, { no, canli, tur: canli.tur, olcek, Y, L: Y.length * ARALIK, yan: yan * oran, geri: -geri * oran, hiz: T.hiz }); }); }); });
  return onbellek[harita] = M;
}
const P = { x: 0, z: 0, h: 0, pay: 0 };
export function balikYeri(b, sn) { return uyeYeri(b, sn * b.hiz % b.L, sn, P); }
