// Filo Adası kuralları (Santorini · kod map3): sahiplik, kule geliştirme bedelleri, tersane ve savunma gemisi.
// Sunucu (server/src/filoAda.ts) ve tek oyunculu mod (client/src/filoAda.js) aynı durum nesnesi üzerinde aynı işlevleri çalıştırır.
import { filoYoneticiMi } from './filo.js';
import { KULE_ACILIS, KULE_ALARM_SN, KULE_MAX_SEVIYE, KULE_YENIDEN_SN, adaNoktasi } from './kule.js';

export const FILO_ADA_AD = 'Filo Adası';
export const FILO_ADA_HARITA = 'map3';
// Kule bedeli Filo Kasasından çıkar. 1: yıkılan kuleyi yeniden kurmak, diğerleri o seviyeye geçmek
export const KULE_BEDELLERI = [null, { altin: 15000, inci: 0 }, { altin: 25000, inci: 100 }, { altin: 45000, inci: 250 }, { altin: 80000, inci: 600 }];
// İnşaat süresi (sn), aynı sırayla: seviye yükseldikçe uzar. Kule bu sürede eski seviyesiyle savaşmayı sürdürür
export const KULE_INSA_SN = [0, 600, 1800, 7200, 21600];
export const BAGIS_INCI_PUAN = 100; // 1 İnci bağışı tersanede 100 Altın bağışına denktir
export const BAGIS_ALTIN = [5000, 25000, 100000];
export const BAGIS_INCI = [50, 250, 1000];
// esik: toplam bağış puanı · araSn: saldırı sürerken iki sefer arası · adet: her seferde çıkan gemi
export const TERSANE_SEVIYELERI = [
  { seviye: 1, esik: 0, araSn: 300, adet: 1, maxHp: 2000, zirh: 5, bazHasar: 60 },
  { seviye: 2, esik: 150000, araSn: 240, adet: 1, maxHp: 3000, zirh: 7, bazHasar: 75 },
  { seviye: 3, esik: 450000, araSn: 240, adet: 2, maxHp: 4000, zirh: 9, bazHasar: 90 },
  { seviye: 4, esik: 1000000, araSn: 180, adet: 2, maxHp: 5200, zirh: 11, bazHasar: 105 }
];
export const SAVUNMA_EN_COK = 4;     // aynı anda denizde olabilecek savunma gemisi
export const SAVUNMA_TAKIP = 700;    // m · adanın arkasındaki saldırganın da peşine düşer
export const SAVUNMA_DONUS_SN = 45;  // saldırı kesilince gemiler bu süre sonunda limana döner
export const ADA_INSA_BEKLEME_SN = 60; // son vuruştan sonra bu süre geçmeden kule kurulamaz, geliştirilemez
export const FETIH_YUZDE_SN = 1;      // iç limanda tek gemi saniyede %1 doldurur (100 sn)
export const FETIH_UYE_EK = .25;      // filodan her ek gemi hızı bu oranda artırır (4 gemi 57 sn, 10 gemi 31 sn)
export const ADA_UYARI_SN = 60;

const tam = v => Math.max(0, Math.round(Number(v) || 0));
const filoOzet = f => f ? { id: String(f.id), ad: String(f.ad || ''), kisaltma: String(f.kisaltma || ''), renk: String(f.renk || '#d4a756') } : null;
const npcKuleleri = () => KULE_ACILIS.map(seviye => ({ seviye, yikik: false }));

export function filoAdaTemizle(h) {
  const k = Array.isArray(h?.kuleler) && h.kuleler.length === KULE_ACILIS.length ? h.kuleler : npcKuleleri();
  return {
    sahip: h?.sahip?.id ? filoOzet(h.sahip) : null,
    kuleler: k.map(x => ({ seviye: Math.max(1, Math.min(KULE_MAX_SEVIYE, tam(x?.seviye) || 1)), yikik: !!x?.yikik, bitis: tam(x?.bitis) })),
    tersane: tam(h?.tersane), fetih: h?.fetih?.icerde ? h.fetih : null,
    sonSaldiri: tam(h?.sonSaldiri), sonGemi: tam(h?.sonGemi), fetihMs: tam(h?.fetihMs)
  };
}

export const bagisPuani = (altin, inci) => tam(altin) + tam(inci) * BAGIS_INCI_PUAN;
export const tersaneBilgi = puan => TERSANE_SEVIYELERI.findLast(t => tam(puan) >= t.esik);
export const adaDostMu = (d, filoId) => !!filoId && d.sahip?.id === filoId;
export const adaSaldiriAltinda = (d, simdi) => simdi - d.sonSaldiri < ADA_INSA_BEKLEME_SN * 1000;

export const adaAcikMi = d => d.kuleler.every(k => k.yikik); // sekiz kule de yıkık: iç limana giren adayı alabilir

export function adaVuruldu(d, simdi) { d.sonSaldiri = simdi; }

// Son kule de yıkılınca ada açılır ama el değiştirmez: iç limanın doldurulması gerekir (adaFetihAdim)
export function adaKuleDustu(d, sira) {
  const k = d.kuleler[sira];
  if (!k || k.yikik) return { acildi: false };
  k.yikik = true; k.bitis = 0; // süren inşaat kuleyle birlikte yanar, bedeli geri gelmez
  return { acildi: adaAcikMi(d) };
}

// Saniyede bir. icerde: iç limandaki filolar [{ id, ad, kisaltma, renk, adet }]. İçeride en kalabalık filo doldurur;
// önce başkasının doldurduğunu boşaltır. Eşitlikte durur, liman boşsa ya da sahip kalabalıksa geriler.
// %100'de { eski, yeni }, yoksa null döner
export function adaFetihAdim(d, dt, simdi, icerde) {
  if (!adaAcikMi(d)) { d.fetih = null; return null; }
  const l = [...icerde].sort((a, b) => b.adet - a.adet), lider = l[0]?.adet > (l[1]?.adet || 0) ? l[0] : null;
  if (l.some(f => !adaDostMu(d, f.id))) d.sonSaldiri = simdi;
  let { filo = null, yuzde = 0 } = d.fetih || {}, durum = 'esit';
  if (lider || !l.length) {
    const adim = dt * FETIH_YUZDE_SN * (1 + ((lider?.adet || 1) - 1) * FETIH_UYE_EK);
    if (lider && !adaDostMu(d, lider.id) && (!yuzde || filo?.id === lider.id)) { filo = filoOzet(lider); yuzde += adim; durum = 'doluyor'; }
    else { yuzde = Math.max(0, yuzde - adim); durum = 'bosaliyor'; }
  }
  if (yuzde < 100) {
    d.fetih = l.length || yuzde ? { filo: yuzde ? filo : null, yuzde, durum, icerde: l.slice(0, 3).map(f => ({ ...filoOzet(f), adet: f.adet })) } : null;
    return null;
  }
  const eski = d.sahip;
  d.sahip = filo;
  d.kuleler = KULE_ACILIS.map(() => ({ seviye: 1, yikik: false, bitis: 0 })); // yeni sahip sekiz kuleyi de Sv.1 devralır
  if (eski) d.tersane = TERSANE_SEVIYELERI[Math.max(0, tersaneBilgi(d.tersane).seviye - 2)].esik; // tersane bir seviye geriler
  d.fetih = null; d.sonSaldiri = 0; d.sonGemi = 0; d.fetihMs = simdi;
  return { eski, yeni: filo };
}

// Saniyede bir. filoAl(id): yaşayan filo ya da null. Durum değiştiyse true
export function adaAdim(d, simdi, filoAl) {
  let degisti = false;
  const sakin = simdi - d.sonSaldiri;
  if (d.sahip) {
    const f = filoOzet(filoAl(d.sahip.id));
    if (!f) { d.sahip = null; d.kuleler = npcKuleleri(); d.tersane = 0; degisti = true; }
    else if (f.ad !== d.sahip.ad || f.kisaltma !== d.sahip.kisaltma || f.renk !== d.sahip.renk) { d.sahip = f; degisti = true; }
  } else if (sakin > KULE_YENIDEN_SN * 1000 && d.kuleler.some(k => k.yikik)) {
    for (const k of d.kuleler) k.yikik = false;
    degisti = true;
  }
  return degisti;
}

// Süresi dolan inşaatları tamamlar. Döner: [{ sira, seviye, onarim }]
export function adaInsaatBitir(d, simdi) {
  const biten = [];
  d.kuleler.forEach((k, sira) => {
    if (!k.bitis || simdi < k.bitis) return;
    const onarim = k.yikik;
    k.seviye = onarim ? 1 : Math.min(KULE_MAX_SEVIYE, k.seviye + 1); k.yikik = false; k.bitis = 0;
    biten.push({ sira, seviye: k.seviye, onarim });
  });
  return biten;
}
export function insaSureMetni(sn) {
  const s = Math.max(0, Math.ceil(sn)), sa = Math.floor(s / 3600), dk = Math.floor(s % 3600 / 60);
  return sa ? `${sa} sa${dk ? ` ${dk} dk` : ''}` : dk ? `${dk} dk` : `${s} sn`;
}

// Geliştirme ya da yeniden kurma: yalnız Filo Başkanı ve Yöneticiler, bedel Filo Kasasından
export function adaKuleBedeli(k) {
  const hedef = k.yikik ? 1 : k.seviye + 1;
  return hedef > KULE_MAX_SEVIYE ? null : { hedef, sn: KULE_INSA_SN[hedef], ...KULE_BEDELLERI[hedef] };
}
export function adaKuleEngeli(d, filo, uyeNo, sira, simdi) {
  const k = d.kuleler[sira];
  if (!k || !filo || !adaDostMu(d, filo.id)) return 'Ada senin filonun değil.';
  if (!filoYoneticiMi(filo, uyeNo)) return 'Kuleleri yalnız Filo Başkanı ve Yöneticiler geliştirebilir.';
  if (k.bitis) return 'Bu kulede inşaat sürüyor.';
  const b = adaKuleBedeli(k);
  if (!b) return 'Kule son seviyede.';
  if (adaSaldiriAltinda(d, simdi)) return 'Ada saldırı altındayken inşaat yapılamaz.';
  if (tam(filo.hazineAltin) < b.altin || tam(filo.hazineInci) < b.inci) return 'Filo Kasası yetmiyor.';
  return '';
}
export function adaKuleGelistir(d, filo, uyeNo, sira, simdi) {
  const hata = adaKuleEngeli(d, filo, uyeNo, sira, simdi);
  if (hata) return { hata };
  const k = d.kuleler[sira], b = adaKuleBedeli(k), onarim = k.yikik;
  filo.hazineAltin = tam(filo.hazineAltin) - b.altin;
  filo.hazineInci = tam(filo.hazineInci) - b.inci;
  k.bitis = simdi + b.sn * 1000;
  return { hata: '', seviye: b.hedef, onarim, sn: b.sn };
}

// Üyenin bağışı: hazineye (kuleler için) ya da filonun kendi adasındaki tersaneye
export function adaBagis(d, filo, uyeNo, veri) {
  const altin = Math.min(1e6, tam(veri?.altin)), inci = Math.min(1e5, tam(veri?.inci)), tersane = veri?.hedef === 'tersane';
  const uye = filo?.uyeler?.find(u => u.no === uyeNo);
  if (!uye || !(altin + inci)) return { hata: 'Bağış yapılamadı.' };
  if (tersane && !adaDostMu(d, filo.id)) return { hata: 'Tersaneye bağış için filonun adaya sahip olması gerekir.' };
  if (tersane) d.tersane += bagisPuani(altin, inci);
  else { filo.hazineAltin = tam(filo.hazineAltin) + altin; filo.hazineInci = tam(filo.hazineInci) + inci; }
  uye.bagisAltin = tam(uye.bagisAltin) + altin;
  uye.bagisInci = tam(uye.bagisInci) + inci;
  return { hata: '', altin, inci, tersane };
}

// Saldırı sürüyorsa ve sefer süresi dolduysa kaç savunma gemisi çıkacağını söyler, zamanı yazar
export function adaSavunmaCagir(d, simdi, denizde) {
  if (!d.sahip || simdi - d.sonSaldiri > KULE_ALARM_SN * 1000) return 0;
  const t = tersaneBilgi(d.tersane);
  if (simdi - d.sonGemi < t.araSn * 1000) return 0;
  const adet = Math.min(t.adet, SAVUNMA_EN_COK - denizde);
  if (adet > 0) d.sonGemi = simdi;
  return Math.max(0, adet);
}
// Tersanenin önünden, koyun içinden çıkar; ada açığında dolanır, yalnız adaya saldıranla savaşır
// Adanın iç limanı: buraya giren kaptan Filo sayfasını açabilir, kuleler yıkıkken adayı doldurur
const IC_LIMAN = { ...adaNoktasi(FILO_ADA_HARITA, .47, .64), r: 39 };
export const filoLimanindaMi = (haritaId, x, z) => haritaId === FILO_ADA_HARITA && Math.hypot(x - IC_LIMAN.x, z - IC_LIMAN.z) < IC_LIMAN.r;

export function savunmaGemisiTanimi(d, sira, id) {
  const t = tersaneBilgi(d.tersane), koy = adaNoktasi(FILO_ADA_HARITA, sira % 2 ? .49 : .42, .6), acik = adaNoktasi(FILO_ADA_HARITA, .5, 1.14);
  return {
    id, ad: 'Filo Savunma Gemisi', tip: 'savunma', sv: 6, kademe: t.seviye, maxHp: t.maxHp, zirh: t.zirh, bazHasar: t.bazHasar, olcek: 1.16,
    altin: 0, xp: 0, inci: 0, aileId: '', serbestGez: true, savunmaModu: true, agresifGorus: 200, takipGorus: SAVUNMA_TAKIP, hizCarpani: 1.1,
    dogusX: koy.x, dogusZ: koy.z, dogusMinR: 0, dogusMaxR: 6, bolgeX: acik.x, bolgeZ: acik.z, bolgeR: 60, bolgeOran: 1, yenidenSn: 1e6
  };
}
