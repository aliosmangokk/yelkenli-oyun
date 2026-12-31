// Canlı Pazar — ortak saf JS motoru (kurallar: docs/CANLI_PAZAR.md).
// Sunucu (server/src/pazar.ts) ve tek oyunculu mod (client/src/pazarPanel.js) aynı durum nesnesinde aynı işlevleri çalıştırır.
//
// Fiyat = malın çıktığı limanın kutu değeri × varış limanının çarpanı. Çarpan dört nedenin toplamıdır:
//   coğrafya (liman üretir ya da ister) + mevsim (yavaş dalga) + haber (geçici olay) − doygunluk (kaptanların taşıdığı)
// Coğrafya, mevsim ve haber saatten hesaplanır, kaydedilmez. Kaydedilen tek şey doygunluktur: 15 liman × 5 cins = 75 sayı.
import { AYAR } from './sim.js';
import { DENIZ_ADI, denizUzakligi, limanYeri, yukDegeri } from './ticaret.js';

export const DK = 60000;
export const PAZAR_HARITALAR = Object.keys(DENIZ_ADI);

// Beş mal cinsi, beş oyun tarzı. agirlik: dolu ambarda hız kaybı payı · ilgi: korsanı ne kadar çeker (kutu başına)
export const CINSLER = {
  erzak:    { ad: 'Erzak',    agirlik: .55, ilgi: .5, huy: 'Tazeyken satılır',        tarz: 'Hızlı kaptan' },
  kumas:    { ad: 'Kumaş',    agirlik: .70, ilgi: .6, huy: 'Fiyatı sakindir',         tarz: 'Sağlamcı' },
  agir:     { ad: 'Ağır Yük', agirlik: 1,   ilgi: .3, huy: 'Pazarı zor doyar',        tarz: 'Konvoy' },
  mucevher: { ad: 'Mücevher', agirlik: .25, ilgi: 1,  huy: 'Her korsan peşine düşer', tarz: 'Gözü kara' },
  kacak:    { ad: 'Kaçak',    agirlik: .45, ilgi: .8, huy: 'Lonca korumaz',           tarz: 'Kaçakçı' }
};
export const CINS_SIRASI = Object.keys(CINSLER);

// Her limanın her cinsten bir malı: [ad, ikon]. Adlar oyundaki mal listesinden (shared/ticaret.js)
const m = (erzak, kumas, agir, mucevher, kacak) => Object.fromEntries([erzak, kumas, agir, mucevher, kacak].map((x, i) => [CINS_SIRASI[i], x.split(':')]));
export const LIMAN_MALLARI = {
  kanada: m('Akçaağaç Şurubu:s_nektar', 'Kunduz Kürkü:k_kurk', 'Totem Oyması:s_medusa', 'Kuzey Safiri:k_aurora', 'Şef Mührü:s_muhur'),
  cam: m('Bal Likörü:s_nektar', 'Tilki Kürkü:k_kurk', 'Savaş Baltası:k_celik', 'Buz Yüreği:k_ymir', 'Kuzgun Tılsımı:k_odin'),
  map2: m('Kraken Mürekkebi:k_kraken', 'Valkür Kürkü:k_kurk', 'Fiyort Çeliği:k_celik', 'Aurora Kristali:k_aurora', 'Odin Kuzgun Mührü:k_odin'),
  sibirya: m('Huş Balı:s_nektar', 'Samur Kürkü:k_kurk', 'Gök Demiri:k_celik', 'Buz Elması:k_aurora', 'Şaman Tılsımı:k_odin'),
  japonya: m('Kiraz Çiçeği Özü:s_nektar', 'Kimono İpeği:s_ipek', 'Samuray Çeliği:k_celik', 'Gece İncisi:k_aurora', 'Şogun Mührü:s_muhur'),
  karayip: m('Şeker Romu:s_nektar', 'Yelken Bezi:u_dokuma', 'Batık Dublonu:u_eldorado', 'Resif İncisi:s_sedef', 'Korsan Barutu:s_kaldera'),
  endulus: m('Zeytinyağı Küpü:s_nektar', 'Gırnata İpeği:s_ipek', 'Toledo Çeliği:k_celik', 'Altın Kule Külçesi:s_apollon', 'Halife Mührü:s_muhur'),
  map3: m('Olimpos Nektarı:s_nektar', 'Kraliyet İpeği:s_ipek', 'Athena Zırh Parçası:s_athena', 'Poseidon Sedefi:s_sedef', 'Medusa Yılan Taşı:s_medusa'),
  baharat: m('Zencefil Küpü:s_nektar', 'Hint Dokuması:u_dokuma', 'Sandal Ağacı:u_tutsu', 'Hürmüz İncisi:s_sedef', 'Sultan Tacı:u_tac'),
  cin: m('Yeşil Çay Sandığı:s_nektar', 'Çin İpeği:s_ipek', 'Porselen Vazo:s_sedef', 'Yeşim Heykeli:u_zumrut', 'Havai Fişek Barutu:s_kaldera'),
  map1: m('Tapınak Tütsüsü:u_tutsu', 'İnka Dokuması:u_dokuma', 'Aztek Obsidyeni:u_obsidyen', 'Quetzal Zümrüdü:u_zumrut', 'Lanetli Şişe Özü:u_lanet'),
  afrika: m('Kakao Çuvalı:s_nektar', 'Boyalı Kumaş:u_dokuma', 'Tunç Kalkan:s_athena', 'Kral Altını:u_eldorado', 'Ata Maskesi:s_medusa'),
  misir: m('Lotus Yağı:s_nektar', 'Papirüs Tomarı:u_dokuma', 'Bronz Ayna:s_athena', 'Skarabe Taşı:u_zumrut', 'Firavun Tacı:u_tac'),
  muson: m('Yasemin Özü:s_nektar', 'Batik Kumaşı:u_dokuma', 'Tik Oyması:s_medusa', 'Muson İncisi:s_sedef', 'Raca Tacı:u_tac'),
  avustralya: m('Okaliptüs Yağı:s_nektar', 'Yün Balyası:k_kurk', 'Demir Cevheri:k_celik', 'Opal Taşı:k_aurora', 'Yıldız Opali:s_muhur')
};

// Coğrafya: -1 üretir (ucuz) … +1 ister (pahalı). Sıra: erzak, kumaş, ağır yük, mücevher, kaçak
// Kural: her komşu yolun iki yönünde de iş yapan en az bir mal var; uzun yolun farkı kısa yoldan büyük; beş cins eşit sayıda yolda en iyi.
// Bu denge elle bozulursa bazı limanlar ölür: değiştirince `node scripts/pazar-denge.mjs` çalıştır.
const COGRAFYA = {
  kanada: [.6, .1, -.4, -.5, .1],    cam: [.7, 1, -1, 0, -.8],         map2: [.3, .1, -.8, 1, -.4],     sibirya: [.6, -.4, -.8, -.1, .7], japonya: [.3, -.6, 0, -1, 1],
  karayip: [-.4, 1, .1, 0, -.7],     endulus: [-.4, .2, -.4, .4, .2],  map3: [.6, -.8, -.8, .6, .5],    baharat: [-.4, -.8, .2, .9, .1],  cin: [-.7, -1, .6, 0, 1],
  map1: [0, 1, 1, -.9, -1],          afrika: [-1, .6, .4, -.4, .1],    misir: [-.4, 0, .1, -.4, .5],    muson: [-1, -.4, 1, .1, -.4],     avustralya: [-.4, -.1, 0, -.9, .6]
};
export const cografya = (h, c) => COGRAFYA[h][CINS_SIRASI.indexOf(c)];

export const AYAR_PAZAR = {
  genlik: { erzak: .56, kumas: .62, agir: .48, mucevher: .62, kacak: .66 }, // coğrafyanın çarpana etkisi
  dalga: .07,          // mevsim (±)
  etki: { erzak: .009, kumas: .007, agir: .008, mucevher: .010, kacak: .010 }, // tek kutunun fiyatı oynatması
  yariOmurDk: 10,      // doygunluğun yarıya inme süresi
  derinlikKaptan: 6,   // pazar bu kadar aktif tüccar için bir kat daha derinleşir (kalabalık sunucuda pazar ölmez)
  uzakPrim: .12,       // uzaktan gelen mal kıymetlidir: ilk denizden sonraki her deniz satışa bunu ekler
  makas: .06,          // alış-satış farkı: aynı limanda al-sat her zaman zarar
  altSinir: .35, ustSinir: 2.1,
  haberDkDeniz: 4,     // haber gemi hızıyla yayılır: her deniz bu kadar gecikme
  tazeDk: 4, bozulmaDk: .06, tazeTaban: .45 // erzak: ilk 4 dk tam değer, sonra dakikada %6
};
const A = AYAR_PAZAR;
const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));

// Tohumlu sayı: aynı girdi her makinede aynı sonucu verir (sunucu ile oyuncu aynı haberi görür)
function karma(...x) {
  let h = 2166136261;
  for (const c of x.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// Mevsim: iki yavaş dalga (yaklaşık 3 saat ve 70 dakika), her liman ve cins için ayrı evrede
const _evre = {};
export function mevsim(h, c, t) {
  const [e, i] = _evre[h + c] ||= [karma(h, c, 'e') * 6.283, karma(h, c, 'i') * 6.283];
  return A.dalga * (.65 * Math.sin(t / (178 * DK) * 6.283 + e) + .35 * Math.sin(t / (71 * DK) * 6.283 + i));
}

// ---- Haberler: her 10 dakikada bir yeni haber çıkabilir, 40-90 dakika sürer ----
const HABER_TURLERI = [
  { c: 'erzak', etki: .42, ad: 'Kıtlık', yazi: l => `${l} ambarları boşaldı, erzak bekleniyor` },
  { c: 'erzak', etki: -.24, ad: 'Bol hasat', yazi: l => `${l} hasadı bol, erzak ucuzladı` },
  { c: 'kumas', etki: .34, ad: 'Düğün', yazi: l => `${l} sarayında düğün var, kumaş kapışılıyor` },
  { c: 'agir', etki: .40, ad: 'Kale inşaatı', yazi: l => `${l} surları yükseliyor, ağır yük aranıyor` },
  { c: 'agir', etki: -.22, ad: 'Yeni maden', yazi: l => `${l} yeni maden açtı, ağır yük ucuzladı` },
  { c: 'mucevher', etki: .36, ad: 'Taç giyme', yazi: l => `${l} taç giyme törenine hazırlanıyor` },
  { c: 'mucevher', etki: -.22, ad: 'Batık bulundu', yazi: l => `${l} açıklarında hazine batığı bulundu` },
  { c: 'kacak', etki: .40, ad: 'Sıkı gümrük', yazi: l => `${l} gümrüğü sıkılaştı, kaçak malın değeri fırladı` }
];
const HABER_ARALIK = 10 * DK;
function haberHam(i) {
  if (karma(i, 'var') > .5) return null;
  const bas = i * HABER_ARALIK, tur = HABER_TURLERI[Math.floor(karma(i, 'tur') * HABER_TURLERI.length)];
  const h = PAZAR_HARITALAR[Math.floor(karma(i, 'yer') * PAZAR_HARITALAR.length)];
  return { no: i, harita: h, cins: tur.c, etki: tur.etki, ad: tur.ad, yazi: tur.yazi(DENIZ_ADI[h]), bas, bit: bas + (40 + karma(i, 'sure') * 50) * DK };
}
const _haber = new Map(); // aralık numarası → haber ya da null (hep aynı sonuç, bir kez hesaplanır)
function haberUret(i) {
  if (_haber.has(i)) return _haber.get(i);
  let n = haberHam(i);
  // Aynı limanın aynı malına üst üste haber çıkmaz
  for (let k = 1; n && k <= 8; k++) { const o = haberHam(i - k); if (o && o.harita === n.harita && o.cins === n.cins) n = null; }
  if (_haber.size > 400) _haber.clear();
  _haber.set(i, n);
  return n;
}
export function haberler(t) {
  const L = [], son = Math.floor(t / HABER_ARALIK);
  for (let i = son; i > son - 9; i--) { const n = haberUret(i); if (n && t < n.bit) L.push(n); }
  return L;
}
// İlk 4 dakikada yükselir, son 10 dakikada söner
const haberGucu = (n, t) => n.etki * sinirla((t - n.bas) / (4 * DK), 0, 1) * sinirla((n.bit - t) / (10 * DK), 0, 1);

// ---- Durum ----
const anahtar = (h, c) => `${h}:${c}`;
export const pazarKur = simdi => ({ ms: simdi, q: {}, gecmis: [], olaylar: [] });

// Kayıttan ya da ağdan gelen durum: bilinmeyen liman, bozuk sayı ve gelecekten gelen zaman ayıklanır
const doygunlukTemizle = ham => {
  const q = {};
  for (const h of PAZAR_HARITALAR) for (const c of CINS_SIRASI) { const v = Number(ham?.[anahtar(h, c)]); if (v) q[anahtar(h, c)] = sinirla(v, -2, 2); }
  return q;
};
export function pazarTemizle(ham, simdi) {
  const ms = Number(ham?.ms);
  if (!(ms > 0) || ms > simdi) return pazarKur(simdi);
  const gecmis = (Array.isArray(ham.gecmis) ? ham.gecmis : []).filter(g => Number(g?.t) > 0 && g.t <= ms).slice(-60).map(g => ({ t: Number(g.t), q: doygunlukTemizle(g.q) }));
  return { ms, q: doygunlukTemizle(ham.q), gecmis, olaylar: [] };
}

// Ağ paketi: doygunluk binde bir tam sayılarla sabit sırada gider. tam: ekran ilk açılırken geçmiş de gelir (uzak limanın eski fiyatı ve çizgi için)
const SIRA = PAZAR_HARITALAR.flatMap(h => CINS_SIRASI.map(c => anahtar(h, c)));
const sik = q => SIRA.map(k => Math.round((q[k] || 0) * 1000));
const ac = a => { const q = {}; if (Array.isArray(a)) SIRA.forEach((k, i) => { if (a[i]) q[k] = a[i] / 1000; }); return q; };
export const pazarPaketle = (d, tam) => ({ ms: d.ms, q: sik(d.q), ...(tam && { g: d.gecmis.map(x => [x.t, sik(x.q)]) }) });
export function pazarPaketAc(p, eski) {
  return pazarTemizle({ ms: p.ms, q: ac(p.q), gecmis: p.g ? p.g.map(([t, q]) => ({ t, q: ac(q) })) : eski?.gecmis }, p.ms);
}

// Doygunluğu şimdiye taşır, dakikada bir geçmişe yazar (uzak limanın eski fiyatı buradan okunur)
export function pazarAdim(d, simdi) {
  if (simdi <= d.ms) return;
  const c = Math.pow(.5, (simdi - d.ms) / (A.yariOmurDk * DK));
  for (const k in d.q) { d.q[k] *= c; if (Math.abs(d.q[k]) < .002) delete d.q[k]; }
  d.ms = simdi;
  const son = d.gecmis[d.gecmis.length - 1];
  if (!son || simdi - son.t >= DK) { d.gecmis.push({ t: simdi, q: { ...d.q } }); if (d.gecmis.length > 60) d.gecmis.shift(); }
  d.olaylar = d.olaylar.filter(o => o.bit > simdi);
}

// Oyunda gerçekten olan bir şey fiyatı oynatır: batan kervan, kuşatılan Filo Adası, inşaat
export function olayEkle(d, { harita, cins, etki, dk = 30, ad, yazi }) {
  d.olaylar.push({ harita, cins, etki, ad, yazi, bas: d.ms, bit: d.ms + dk * DK, gercek: true });
}

// Çarpanın nedenleri: ekranda "Neden pahalı?" sorusunun cevabı
export function nedenler(d, h, c, t = d.ms, haberL = haberler(t), q = d.q) {
  const L = [{ tur: 'cografya', etki: cografya(h, c) * A.genlik[c] }, { tur: 'mevsim', etki: mevsim(h, c, t) }];
  for (const n of haberL) if (n.harita === h && n.cins === c) L.push({ tur: 'haber', etki: haberGucu(n, t), ad: n.ad, yazi: n.yazi, bit: n.bit });
  for (const n of d.olaylar) if (n.harita === h && n.cins === c && n.bas <= t) L.push({ tur: 'olay', etki: haberGucu(n, t), ad: n.ad, yazi: n.yazi, bit: n.bit });
  const doy = q[anahtar(h, c)] || 0;
  if (doy) L.push({ tur: 'doygunluk', etki: -doy });
  return L;
}
const topla = L => sinirla(1 + L.reduce((t, n) => t + n.etki, 0), A.altSinir, A.ustSinir);
export const carpan = (d, h, c, t, haberL) => topla(nedenler(d, h, c, t, haberL));

// Bulunduğun limandan bakınca bilinen çarpan: uzaktaki liman, haberin geldiği andaki hâliyle görünür.
// canli: o limanda filodaşın varsa haber beklenmez.
export function bilinenCarpan(d, burasi, h, c, simdi = d.ms, canli = false) {
  const gecikme = canli ? 0 : denizUzakligi(burasi, h) * A.haberDkDeniz * DK, t = simdi - gecikme;
  let q = d.q;
  if (gecikme) { q = {}; for (const g of d.gecmis) { if (g.t > t) break; q = g.q; } }
  return { carpan: topla(nedenler(d, h, c, t, undefined, q)), yasDk: Math.round(gecikme / DK) };
}

// ---- Alım ve satım ----
export const derinlik = aktifTuccar => 1 + Math.max(0, aktifTuccar - 1) / A.derinlikKaptan;
export const uzakPrimi = (kaynak, h) => Math.max(0, denizUzakligi(kaynak, h) - 1) * A.uzakPrim;
export const tazelik = (c, yolDk) => c !== 'erzak' ? 1 : Math.max(A.tazeTaban, 1 - Math.max(0, yolDk - A.tazeDk) * A.bozulmaDk);

// n kutunun toplam bedeli: her kutu fiyatı biraz oynatır, çok alan pahalıya alır
export function alisBedeli(d, h, c, n, der = 1) {
  const f = carpan(d, h, c), e = A.etki[c] / der, V = yukDegeri(h);
  let t = 0;
  for (let i = 0; i < n; i++) t += V * Math.min(A.ustSinir, f + e * (i + .5)) * (1 + A.makas / 2);
  return Math.round(t);
}
// f: bilinen (belki eskimiş) çarpan. Ekrandaki tahmin ile gerçek satış aynı hesabı kullanır
export function satisTahmini(kaynak, h, c, n, f, der = 1, taze = 1) {
  const e = A.etki[c] / der, V = yukDegeri(kaynak), p = f + uzakPrimi(kaynak, h);
  let t = 0;
  for (let i = 0; i < n; i++) t += V * Math.max(A.altSinir, p - e * (i + .5)) * (1 - A.makas / 2) * taze;
  return Math.round(t);
}
// kaynak: malın yüklendiği liman (kutunun değeri oradan gelir)
export function satisBedeli(d, kaynak, h, c, n, der = 1, taze = 1) {
  return satisTahmini(kaynak, h, c, n, carpan(d, h, c), der, taze);
}
const oynat = (d, h, c, v) => { const k = anahtar(h, c); d.q[k] = (d.q[k] || 0) + v; };
export function satinAl(d, h, c, n, der = 1) { const b = alisBedeli(d, h, c, n, der); oynat(d, h, c, -n * A.etki[c] / der); return b; }
export function sat(d, kaynak, h, c, n, der = 1, taze = 1) { const b = satisBedeli(d, kaynak, h, c, n, der, taze); oynat(d, h, c, n * A.etki[c] / der); return b; }

// ---- Ambar: kutular farklı cinsten olabilir. yuk = { erzak: 2, mucevher: 1 } ----
const kutuSay = yuk => Object.values(yuk).reduce((t, n) => t + n, 0);
export function ambarYavasligi(yuk, maxKutu) {
  const dolu = Object.entries(yuk).reduce((t, [c, n]) => t + n * CINSLER[c].agirlik, 0);
  return Math.round(50 * Math.pow(Math.min(1, dolu / Math.max(1, maxKutu)), 1.12));
}
// ---- Yol ----
export function limanMetre(a, b) { const p = limanYeri(a), q = limanYeri(b); return Math.hypot(p[0] - q[0], p[1] - q[1]); }
const LIMAN_DK = .7; // yanaşma, panel, harita geçişi
export const seferDk = (a, b, yuk, maxKutu) => limanMetre(a, b) / (AYAR.azamiHiz * (1 - ambarYavasligi(yuk, maxKutu) / 100)) / 60 + LIMAN_DK;

// Kaç korsan peşine düşer (0-3). Az ve ucuz yük fark edilmeden geçer
export const korsanIlgisi = yuk => {
  const p = Object.entries(yuk).reduce((t, [c, n]) => t + n * CINSLER[c].ilgi, 0);
  return !kutuSay(yuk) ? 0 : p <= .6 ? 0 : p <= 1.3 ? 1 : p <= 2.5 ? 2 : 3;
};

// Ticaret de seviye atlatır: yalnız net kâr XP verir, o denizde avlanmanın altın/XP oranının %80'i
const XP_ORANI = { map3: .26, karayip: .15, endulus: .17, baharat: .16, cin: .11, kanada: .10, cam: .12, map2: .18, sibirya: .11, japonya: .10, map1: .16, afrika: .15, misir: .17, muson: .15, avustralya: .10 };
export const ticaretXp = (kaynak, netKar) => Math.round(Math.max(0, netKar) * XP_ORANI[kaynak] * .8);

// ---- Tek oyunculu mod: pazarı canlı tutan robot kaptanlar. Çok oyunculuda yoktur, orada herkes gerçek kaptandır ----
export const ROBOT_SAYI = 14;
export const robotKur = simdi => PAZAR_HARITALAR.slice(0, ROBOT_SAYI).map(yer => ({ yer, t: simdi + Math.random() * 4 * DK, is: null }));
const ROBOT_DER = derinlik(ROBOT_SAYI + 1);
// Bildiği fiyatlardan en iyi altı işten birini seçer
function robotSec(d, b) {
  const L = [];
  for (const h of PAZAR_HARITALAR) if (h !== b.yer && denizUzakligi(b.yer, h) <= 3) for (const c of CINS_SIRASI) {
    const dk = seferDk(b.yer, h, { [c]: 4 }, 4);
    L.push({ h, c, dk, puan: (satisTahmini(b.yer, h, c, 4, bilinenCarpan(d, b.yer, h, c).carpan, ROBOT_DER, tazelik(c, dk)) - alisBedeli(d, b.yer, c, 4, ROBOT_DER)) / dk });
  }
  return L.sort((x, y) => y.puan - x.puan)[Math.floor(Math.random() * 6)];
}
export function robotAdim(d, robotlar, simdi) {
  while (d.ms < simdi) { // uzun ara yarım dakikalık adımlarla işlenir
    pazarAdim(d, Math.min(simdi, d.ms + DK / 2));
    for (const b of robotlar) if (b.t <= d.ms) {
      if (b.is) { sat(d, b.yer, b.is.h, b.is.c, 4, ROBOT_DER); b.yer = b.is.h; b.is = null; b.t = d.ms + Math.random() * DK; }
      else { b.is = robotSec(d, b); satinAl(d, b.yer, b.is.c, 4, ROBOT_DER); b.t = d.ms + b.is.dk * DK; }
    }
  }
}
