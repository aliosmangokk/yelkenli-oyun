// Filo Adası kuralları (her denizin adası ayrı kayıttır; yerleri filoAdaYer.js): sahiplik, kuleler, dört bina, savunma gemisi, market vergisi.
// Sunucu (server/src/filoAda.ts) ve tek oyunculu mod (client/src/filoAda.js) aynı durum nesnesi üzerinde aynı işlevleri çalıştırır.
import { defterYaz } from './filoDefter.js';
import { FILO_ADALAR, FILO_ADA_HARITALAR, filoAdasiVar } from './filoAdaYer.js';
import { haritaBul } from './haritalar.js';
import { FILO_MAX_ADA, FILO_ORAN_KILIT_MS, filoYoneticiMi } from './filo.js';
import { keresteEmek, keresteSaatlik } from './filoEmek.js';
import { KULE_ACILIS, KULE_ALARM_SN, KULE_MAX_SEVIYE, KULE_YENIDEN_SN, adaNoktasi } from './kule.js';

export const FILO_ADA_AD = 'Filo Adası';
export const filoAdaAdi = haritaId => `${haritaBul(haritaId).ad} ${FILO_ADA_AD}`;
// Kule bedeli Filo Kasasından çıkar. 1: yıkılan kuleyi yeniden kurmak, diğerleri o seviyeye geçmek
export const KULE_BEDELLERI = [null, { altin: 15000, inci: 0 }, { altin: 25000, inci: 30 }, { altin: 45000, inci: 75 }, { altin: 80000, inci: 150 }];
// İnşaat süresi (sn), aynı sırayla: seviye yükseldikçe uzar. Kule bu sürede eski seviyesiyle savaşmayı sürdürür
export const KULE_INSA_SN = [0, 600, 1800, 7200, 21600];
export const BAGIS_ALTIN = [5000, 25000, 100000];
export const BAGIS_INCI = [50, 250, 1000];
// Adanın dört binası. bedel[seviye]: o seviyeye geçmenin Filo Kasası bedeli ve süresi
export const BINALAR = {
  kamp: { ad: 'Kereste Kampı', bedel: [null, null, { altin: 60000, inci: 150, sn: 7200 }, { altin: 140000, inci: 350, sn: 21600 }, { altin: 280000, inci: 700, sn: 43200 }] },
  tersane: { ad: 'Tersane', bedel: [null, null, { altin: 75000, kereste: 1500, sn: 21600 }, { altin: 200000, kereste: 2500, sn: 43200 }, { altin: 360000, kereste: 3600, sn: 86400 }] },
  dokumhane: { ad: 'Dökümhane', bedel: [null, null, { altin: 60000, kereste: 1000, sn: 14400 }, { altin: 150000, kereste: 1700, sn: 36000 }, { altin: 240000, kereste: 2400, sn: 72000 }] },
  pazar: { ad: 'Pazar', bedel: [null, null, { altin: 60000, inci: 100, sn: 14400 }, { altin: 150000, inci: 250, sn: 36000 }, { altin: 240000, inci: 500, sn: 72000 }] }
};
export const BINA_MAX_SEVIYE = 4;
// hazir: tersanede bekleyen gemi · ayni: saldırıda aynı anda denizde olan · cikis: iki gemi arasında geçen süre (sn)
// Gövde o denizin NPC ailesinden gelir (filoAdaYer.js · savunma), ayrı model yüklenmez
export const TERSANE_SEVIYELERI = [
  { seviye: 1, hazir: 2, ayni: 1, cikis: 120, maxHp: 3000, zirh: 5, bazHasar: 60, olcek: 1.2 },
  { seviye: 2, hazir: 3, ayni: 2, cikis: 80, maxHp: 4500, zirh: 7, bazHasar: 75, olcek: 1.4 },
  { seviye: 3, hazir: 5, ayni: 2, cikis: 45, maxHp: 6000, zirh: 9, bazHasar: 90, olcek: 1.6 },
  { seviye: 4, hazir: 6, ayni: 3, cikis: 20, maxHp: 7500, zirh: 11, bazHasar: 105, olcek: 1.7 }
];
export const GEMI_YENILE_SN = 1200;  // tersane eksilen gemiyi bu sürede tamamlar
export const KERESTE_SAAT_MS = 3600000;
const KERESTE_BIRIKIM = 24;          // sunucu kapalı kaldıysa en çok bu kadar saat geriye yazılır
export const PAZAR_KESINTI = [0, 2, 3, 4, 5]; // pazar seviyesi → fiyat en çok bu kadar iner ya da çıkar (± %)
export const KESINTI_TAVAN = { altin: 10000, inci: 1000 };      // tek alışverişten kasaya (en pahalı gemi 10.000 inci × %10)
export const KESINTI_GUN_TAVAN = { altin: 50000, inci: 2000 };  // bir kaptandan bir günde kasaya
export const SAVUNMA_TAKIP = 700;    // m · adanın arkasındaki saldırganın da peşine düşer
export const SAVUNMA_DONUS_SN = 45;  // saldırı kesilince gemiler bu süre sonunda limana döner
export const ADA_INSA_BEKLEME_SN = 60; // son vuruştan sonra bu süre geçmeden kule kurulamaz, geliştirilemez
export const FETIH_YUZDE_SN = 1;      // iç limanda tek gemi saniyede %1 doldurur (100 sn)
export const FETIH_UYE_EK = .25;      // filodan her ek gemi hızı bu oranda artırır (4 gemi 57 sn, 10 gemi 31 sn)
export const ADA_UYARI_SN = 60;

const tam = v => Math.max(0, Math.round(Number(v) || 0));
const filoOzet = f => f ? { id: String(f.id), ad: String(f.ad || ''), kisaltma: String(f.kisaltma || ''), renk: String(f.renk || '#d4a756') } : null;
const npcKuleleri = () => KULE_ACILIS.map(seviye => ({ seviye, yikik: false }));

const ESKI_TERSANE = [0, 150000, 450000, 1000000]; // eski kayıtta tersane bağış puanıydı
function binaTemizle(h) {
  const b = {};
  for (const ad of Object.keys(BINALAR)) {
    const x = h?.binalar?.[ad], eski = ad === 'tersane' && !h?.binalar ? ESKI_TERSANE.filter(e => tam(h?.tersane) >= e).length : 1;
    b[ad] = { seviye: Math.max(1, Math.min(BINA_MAX_SEVIYE, tam(x?.seviye) || eski)), bitis: tam(x?.bitis) };
  }
  return b;
}

export function filoAdaTemizle(h) {
  const k = Array.isArray(h?.kuleler) && h.kuleler.length === KULE_ACILIS.length ? h.kuleler : npcKuleleri();
  const binalar = binaTemizle(h);
  return {
    sahip: h?.sahip?.id ? filoOzet(h.sahip) : null,
    kuleler: k.map(x => ({ seviye: Math.max(1, Math.min(KULE_MAX_SEVIYE, tam(x?.seviye) || 1)), yikik: !!x?.yikik, bitis: tam(x?.bitis) })),
    binalar, gemiStok: Math.min(TERSANE_SEVIYELERI[binalar.tersane.seviye - 1].hazir, h?.gemiStok === undefined ? 99 : tam(h.gemiStok)), gemiMs: tam(h?.gemiMs),
    kesinti: { oran: Math.max(-5, Math.min(5, Math.round(Number(h?.kesinti?.oran) || 0))), zaman: tam(h?.kesinti?.zaman) }, keresteMs: tam(h?.keresteMs), fetih: h?.fetih?.icerde ? h.fetih : null,
    sonSaldiri: tam(h?.sonSaldiri), sonGemi: tam(h?.sonGemi), fetihMs: tam(h?.fetihMs)
  };
}

// Bütün adaların kaydı: { baharat: {...}, ... }. Tek adalı eski kayıt Baharat'a taşınır
export function adaKayitlariTemizle(h) {
  const eski = Array.isArray(h?.kuleler) ? { baharat: h } : h;
  return Object.fromEntries(FILO_ADA_HARITALAR.map(k => [k, filoAdaTemizle(eski?.[k])]));
}
// Filonun elindeki adalardan binası en gelişmiş olanın seviyesi (0: adası yok)
export const filoBinaSeviyesi = (adalar, filoId, bina) => Math.max(0, ...Object.values(adalar).filter(d => adaDostMu(d, filoId)).map(d => d.binalar[bina].seviye));
export const filoAdaSayisi = (adalar, filoId) => (!filoId || !adalar) ? 0 : Object.values(adalar).filter(d => adaDostMu(d, filoId)).length;

export const tersaneBilgi = d => TERSANE_SEVIYELERI[d.binalar.tersane.seviye - 1];
export const adaDostMu = (d, filoId) => !!filoId && d.sahip?.id === filoId;
export const adaAskeriDostMu = (d, filoId, muttefikTest = null) => !!filoId && !!d?.sahip?.id && (d.sahip.id === filoId || !!muttefikTest?.(d.sahip.id, filoId));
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

// Saniyede bir. icerde: iç limandaki filolar [{ id, ad, kisaltma, renk, adet, adaSayi? }]. İçeride en kalabalık filo doldurur;
// önce başkasının doldurduğunu boşaltır. Eşitlikte durur, liman boşsa ya da sahip/müttefik kalabalıksa geriler.
// FILO_MAX_ADA (5) sınırına ulaşmış filo 6. adayı dolduramaz (durum = 'sinir'). %100'de { eski, yeni }, yoksa null döner.
export function adaFetihAdim(d, dt, simdi, icerde, muttefikTest = null) {
  if (!adaAcikMi(d)) { d.fetih = null; return null; }
  const l = [...icerde].sort((a, b) => b.adet - a.adet), lider = l[0]?.adet > (l[1]?.adet || 0) ? l[0] : null;
  if (l.some(f => !adaAskeriDostMu(d, f.id, muttefikTest))) d.sonSaldiri = simdi;
  let { filo = null, yuzde = 0 } = d.fetih || {}, durum = 'esit';
  if (lider || !l.length) {
    const adim = dt * FETIH_YUZDE_SN * (1 + ((lider?.adet || 1) - 1) * FETIH_UYE_EK);
    const liderDost = lider ? adaAskeriDostMu(d, lider.id, muttefikTest) : false;
    const liderSinirda = !!(lider && !liderDost && Number(lider.adaSayi) >= FILO_MAX_ADA);
    if (lider && !liderDost && !liderSinirda && (!yuzde || filo?.id === lider.id)) {
      filo = filoOzet(lider); yuzde += adim; durum = 'doluyor';
    } else {
      yuzde = Math.max(0, yuzde - adim);
      durum = liderSinirda && yuzde <= 0 ? 'sinir' : 'bosaliyor';
    }
  }
  if (yuzde < 100) {
    d.fetih = l.length || yuzde ? { filo: yuzde ? filo : null, yuzde, durum, icerde: l.slice(0, 3).map(f => ({ ...filoOzet(f), adet: f.adet })) } : null;
    return null;
  }
  const eski = d.sahip;
  d.sahip = filo;
  d.kuleler = KULE_ACILIS.map(() => ({ seviye: 1, yikik: false, bitis: 0 })); // yeni sahip sekiz kuleyi de Sv.1 devralır
  for (const b of Object.values(d.binalar)) { b.bitis = 0; if (eski) b.seviye = Math.max(1, b.seviye - 1); } // yağma: her bina bir seviye geriler
  d.gemiStok = tersaneBilgi(d).hazir; d.gemiMs = simdi; d.keresteMs = simdi; d.kesinti = { oran: 0, zaman: 0 };
  d.fetih = null; d.sonSaldiri = 0; d.sonGemi = 0; d.fetihMs = simdi;
  return { eski, yeni: filo };
}

// 5 ada sınırındaki filonun başka bir denize geçebilmesi için Başkan saldırı dışındayken kendi adasını terk edebilir
export function adaTerkEt(d, filo, uyeNo, simdi) {
  if (!d || !filo || !adaDostMu(d, filo.id)) return { hata: 'Bu ada senin filona ait değil.' };
  if (filo.reis !== uyeNo) return { hata: 'Filo Adasını yalnız Filo Başkanı terk edebilir.' };
  if (adaSaldiriAltinda(d, simdi)) return { hata: 'Ada saldırı altındayken terk edilemez.' };
  Object.assign(d, filoAdaTemizle(null));
  return { hata: '' };
}

// Saniyede bir. filoAl(id): yaşayan filo ya da null. Durum değiştiyse true
export function adaAdim(d, simdi, filoAl) {
  let degisti = false;
  const sakin = simdi - d.sonSaldiri;
  if (d.sahip) {
    const f = filoOzet(filoAl(d.sahip.id));
    if (!f) { d.sahip = null; Object.assign(d, filoAdaTemizle(null)); degisti = true; }
    else if (f.ad !== d.sahip.ad || f.kisaltma !== d.sahip.kisaltma || f.renk !== d.sahip.renk) { d.sahip = f; degisti = true; }
  } else if (sakin > KULE_YENIDEN_SN * 1000 && d.kuleler.some(k => k.yikik)) {
    for (const k of d.kuleler) k.yikik = false;
    degisti = true;
  }
  return degisti;
}

// Süresi dolan inşaatları tamamlar. Döner: [{ sira, seviye, onarim } ya da { bina, seviye }]
export function adaInsaatBitir(d, simdi) {
  const biten = [];
  d.kuleler.forEach((k, sira) => {
    if (!k.bitis || simdi < k.bitis) return;
    const onarim = k.yikik;
    k.seviye = onarim ? 1 : Math.min(KULE_MAX_SEVIYE, k.seviye + 1); k.yikik = false; k.bitis = 0;
    biten.push({ sira, seviye: k.seviye, onarim });
  });
  for (const [bina, b] of Object.entries(d.binalar)) {
    if (!b.bitis || simdi < b.bitis) continue;
    b.seviye = Math.min(BINA_MAX_SEVIYE, b.seviye + 1); b.bitis = 0;
    biten.push({ bina, seviye: b.seviye });
  }
  return biten;
}
export const insaBittiMetni = b => b.bina ? `${BINALAR[b.bina].ad} Sv.${b.seviye} oldu.` : `${b.sira + 1}. kule ${b.onarim ? 'yeniden kuruldu' : `Sv.${b.seviye} oldu`}.`;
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
const uyeAdi = (f, no) => f.uyeler?.find(u => u.no === no)?.ad || '';
export function adaKuleGelistir(d, filo, uyeNo, sira, simdi, haritaId = '') {
  const hata = adaKuleEngeli(d, filo, uyeNo, sira, simdi);
  if (hata) return { hata };
  const k = d.kuleler[sira], b = adaKuleBedeli(k), onarim = k.yikik;
  filo.hazineAltin = tam(filo.hazineAltin) - b.altin;
  filo.hazineInci = tam(filo.hazineInci) - b.inci;
  k.bitis = simdi + b.sn * 1000;
  defterYaz(filo, 'insaat', { kim: uyeAdi(filo, uyeNo), harita: haritaId, ek: `${sira + 1}. kule Sv.${b.hedef}`, altin: -b.altin, inci: -(b.inci || 0) }, simdi);
  return { hata: '', seviye: b.hedef, onarim, sn: b.sn };
}

// Bina geliştirme: kamp ve pazar altın + inci, tersane ve dökümhane altın + kereste ister
export function adaBinaEngeli(d, filo, uyeNo, bina, simdi) {
  const b = Object.hasOwn(BINALAR, bina) && d.binalar[bina]; // ad istemciden gelir
  if (!b || !filo || !adaDostMu(d, filo.id)) return 'Ada senin filonun değil.';
  if (!filoYoneticiMi(filo, uyeNo)) return 'Binaları yalnız Filo Başkanı ve Yöneticiler geliştirebilir.';
  if (b.bitis) return 'Bu binada inşaat sürüyor.';
  const f = BINALAR[bina].bedel[b.seviye + 1];
  if (!f) return 'Bina son seviyede.';
  if (adaSaldiriAltinda(d, simdi)) return 'Ada saldırı altındayken inşaat yapılamaz.';
  if (tam(filo.kereste) < (f.kereste || 0)) return 'Kereste yetmiyor.';
  if (tam(filo.hazineAltin) < f.altin || tam(filo.hazineInci) < (f.inci || 0)) return 'Filo Kasası yetmiyor.';
  return '';
}
export function adaBinaGelistir(d, filo, uyeNo, bina, simdi, haritaId = '') {
  const hata = adaBinaEngeli(d, filo, uyeNo, bina, simdi);
  if (hata) return { hata };
  const b = d.binalar[bina], f = BINALAR[bina].bedel[b.seviye + 1];
  filo.hazineAltin = tam(filo.hazineAltin) - f.altin;
  filo.hazineInci = tam(filo.hazineInci) - (f.inci || 0);
  filo.kereste = tam(filo.kereste) - (f.kereste || 0);
  b.bitis = simdi + f.sn * 1000;
  defterYaz(filo, 'insaat', { kim: uyeAdi(filo, uyeNo), harita: haritaId, ek: `${BINALAR[bina].ad} Sv.${b.seviye + 1}`, altin: -f.altin, inci: -(f.inci || 0), kereste: -(f.kereste || 0) }, simdi);
  return { hata: '', seviye: b.seviye + 1, sn: f.sn, ad: BINALAR[bina].ad };
}

// Üyenin Filo Kasasına bağışı
export function adaBagis(filo, uyeNo, veri) {
  const altin = Math.min(1e6, tam(veri?.altin)), inci = Math.min(1e5, tam(veri?.inci));
  const uye = filo?.uyeler?.find(u => u.no === uyeNo);
  if (!uye || !(altin + inci)) return { hata: 'Bağış yapılamadı.' };
  filo.hazineAltin = tam(filo.hazineAltin) + altin; filo.hazineInci = tam(filo.hazineInci) + inci;
  uye.bagisAltin = tam(uye.bagisAltin) + altin;
  uye.bagisInci = tam(uye.bagisInci) + inci;
  defterYaz(filo, 'bagis', { kim: uye.ad, altin, inci });
  return { hata: '', altin, inci };
}

// Saat başı kereste: sahip filonun kasasına girer. Eklenen miktarı döner
export function adaKeresteAdim(d, filo, simdi, gun, haritaId = '') {
  if (!d.sahip || !filo) { d.keresteMs = simdi; return 0; }
  if (!d.keresteMs || d.keresteMs > simdi) d.keresteMs = simdi;
  const saat = Math.floor((simdi - d.keresteMs) / KERESTE_SAAT_MS);
  if (!saat) return 0;
  d.keresteMs += saat * KERESTE_SAAT_MS;
  const adet = Math.min(KERESTE_BIRIKIM, saat) * keresteSaatlik(d.binalar.kamp.seviye, keresteEmek(filo, gun));
  filo.kereste = tam(filo.kereste) + adet;
  defterYaz(filo, 'kereste', { harita: haritaId, kereste: adet }, simdi);
  return adet;
}

// ---- Market vergisi: sahip filo bu denizin market fiyatını normalin altına ya da üstüne çeker (oran, ± %) ----
// Normal fiyatın içinde filonun payı vardır (pazarın tavanı kadar); ucuzlatan payından verir, pahalılaştıran üstüne alır.
// Sv.4 pazar: -5 → pay %0 · 0 → pay %5 · +5 → pay %10. Sahipsiz denizde fiyat normaldir, pay yoktur.
export const kesintiTavani = d => PAZAR_KESINTI[d.binalar.pazar.seviye];
export const kesintiOrani = d => { if (!d?.sahip) return 0; const t = kesintiTavani(d); return Math.max(-t, Math.min(t, d.kesinti.oran)); };
export const kesintiPayOrani = d => d?.sahip ? kesintiOrani(d) + kesintiTavani(d) : 0;
export const kesintiliFiyat = (fiyat, oran) => oran && fiyat > 0 ? Math.max(1, Math.round(fiyat * (100 + oran) / 100)) : fiyat;
export const kesintiKilidi = (d, simdi) => Math.min(FILO_ORAN_KILIT_MS, Math.max(0, d.kesinti.zaman + FILO_ORAN_KILIT_MS - simdi));
export function kesintiDegistir(d, filo, uyeNo, oran, simdi) {
  const yeni = Math.round(Number(oran) || 0);
  if (!filo || !adaDostMu(d, filo.id) || filo.reis !== uyeNo) return { hata: 'Market fiyatını yalnız adanın sahibi filonun Başkanı belirler.' };
  if (Math.abs(yeni) > kesintiTavani(d)) return { hata: 'Pazarın seviyesi bu orana yetmiyor.' };
  if (yeni === d.kesinti.oran) return { hata: 'Oran zaten bu.' };
  if (kesintiKilidi(d, simdi)) return { hata: 'Oran 12 saatte bir değişir.' };
  d.kesinti = { oran: yeni, zaman: simdi };
  return { hata: '', oran: yeni };
}
export const kesintiHesapla = (fiyat, para, payOran) => Math.min(KESINTI_TAVAN[para] || 0, Math.floor(tam(fiyat) * tam(payOran) / 100));
export const vergiMetni = oran => oran > 0 ? `artık %${oran} pahalı` : oran < 0 ? `artık %${-oran} ucuz` : 'normale döndü';

// ---- Market kazancı: filo kaydında deniz deniz tutulur. saat = son 24 saatin saatlik dilimleri [saatNo, altın, inci] ----
const SAAT_MS = 3600e3;
export function vergiKazancTemizle(v) {
  const c = {};
  for (const h of FILO_ADA_HARITALAR) {
    const k = v?.[h];
    if (!k) continue;
    c[h] = { altin: tam(k.altin), inci: tam(k.inci), saat: (Array.isArray(k.saat) ? k.saat : []).slice(-24).filter(Array.isArray).map(s => [tam(s[0]), tam(s[1]), tam(s[2])]) };
  }
  return c;
}
// Payı filonun kasasına koyar; hangi denizden ve kimin alışverişinden geldiğini yazar
export function vergiKazancEkle(f, haritaId, para, pay, simdi, kim = '') {
  const inciMi = para === 'inci', no = Math.floor(simdi / SAAT_MS), alan = inciMi ? 'hazineInci' : 'hazineAltin';
  f[alan] = (f[alan] || 0) + pay;
  const k = ((f.vergiKazanc ||= {})[haritaId] ||= { altin: 0, inci: 0, saat: [] });
  k[inciMi ? 'inci' : 'altin'] += pay;
  k.saat = k.saat.filter(s => s[0] > no - 24);
  let dilim = k.saat.find(s => s[0] === no);
  if (!dilim) k.saat.push(dilim = [no, 0, 0]);
  dilim[inciMi ? 2 : 1] += pay;
  defterYaz(f, 'harac', { kim, harita: haritaId, [inciMi ? 'inci' : 'altin']: pay }, simdi);
}
// [{ harita, altin, inci, gunAltin, gunInci }]: kazanç gelmiş denizler ve `elde` listesindekiler, çok kazandırandan aza
export function vergiKazancOzet(f, simdi, elde = []) {
  const no = Math.floor(simdi / SAAT_MS), v = f?.vergiKazanc || {};
  return FILO_ADA_HARITALAR.filter(h => v[h] || elde.includes(h)).map(h => {
    const k = v[h] || { altin: 0, inci: 0, saat: [] }, gun = k.saat.filter(s => s[0] > no - 24);
    return { harita: h, altin: k.altin, inci: k.inci, gunAltin: gun.reduce((t, s) => t + s[1], 0), gunInci: gun.reduce((t, s) => t + s[2], 0) };
  }).sort((a, b) => b.altin + b.inci * 100 - a.altin - a.inci * 100);
}

// ---- Savunma gemileri ----
// Saldırı sürerken gemiler tek tek çıkar; ilki hemen, sonrakiler son çıkan ya da batan gemiden `cikis` sn sonra. Çıkanı stoktan düşer
export function adaSavunmaCagir(d, simdi, denizde) {
  if (!d.sahip || simdi - d.sonSaldiri > KULE_ALARM_SN * 1000) return 0;
  const t = tersaneBilgi(d), adet = denizde < t.ayni && d.gemiStok > 0 && simdi - d.sonGemi >= t.cikis * 1000 ? 1 : 0;
  if (adet && d.gemiStok >= t.hazir) d.gemiMs = simdi; // eksilme şimdi başladı: süre buradan sayılır
  if (adet) d.sonGemi = simdi;
  d.gemiStok -= adet;
  return adet;
}
export function adaGemiBatti(d, simdi) { d.sonGemi = simdi; }
export function adaGemiDondu(d) { d.gemiStok = Math.min(tersaneBilgi(d).hazir, d.gemiStok + 1); }
// Tersane eksik gemileri sırayla tamamlar; denizdeki gemiler de sayılır
export function adaGemiYenile(d, simdi, denizde) {
  const hazir = tersaneBilgi(d).hazir;
  if (d.gemiStok + denizde >= hazir) { d.gemiMs = simdi; return false; }
  if (simdi - d.gemiMs < GEMI_YENILE_SN * 1000) return false;
  d.gemiMs = simdi; d.gemiStok++;
  return true;
}
// Adanın iç limanı: buraya giren kaptan Filo sayfasını açabilir, kuleler yıkıkken adayı doldurur
const icLimanlar = {};
export function icLiman(haritaId) {
  const [ix, iy, r] = FILO_ADALAR[haritaId].icLiman;
  return icLimanlar[haritaId] ||= { ...adaNoktasi(haritaId, ix, iy), r };
}
export function filoLimanindaMi(haritaId, x, z) {
  if (!filoAdasiVar(haritaId)) return false;
  const l = icLiman(haritaId);
  return Math.hypot(x - l.x, z - l.z) < l.r;
}
export const adaAcigi = haritaId => adaNoktasi(haritaId, ...FILO_ADALAR[haritaId].acik);

// Tersanenin önünden, koyun içinden çıkar; ada açığında dolanır, yalnız adaya saldıranla savaşır
export function savunmaGemisiTanimi(haritaId, d, sira, id) {
  const t = tersaneBilgi(d), koy = adaNoktasi(haritaId, ...FILO_ADALAR[haritaId].cikis[sira % 3]), acik = adaAcigi(haritaId);
  return {
    id, ad: 'Filo Savunma Gemisi', tip: 'savunma', sv: 6, kademe: t.seviye, maxHp: t.maxHp, zirh: t.zirh, bazHasar: t.bazHasar, olcek: t.olcek,
    altin: 0, xp: 0, inci: 0, aileId: '', serbestGez: true, savunmaModu: true, agresifGorus: 200, takipGorus: SAVUNMA_TAKIP, hizCarpani: 1.1,
    dogusX: koy.x, dogusZ: koy.z, dogusMinR: 0, dogusMaxR: 6, bolgeX: acik.x, bolgeZ: acik.z, bolgeR: 60, bolgeOran: 1, yenidenSn: 1e6
  };
}
