// Emek: üyenin oyunda yaptığı işin filoya kazandırdığı. Kereste, gülle payı, Filo Seviyesi ve aylık ödüller buradan büyür.
// Kural: hiçbir kazanç üye sayısına bölünmez. Çalışan üye herkese kazandırır, girmeyen üye kimseden bir şey eksiltmez.
import { defterYaz } from './filoDefter.js';
import { filoYoneticiMi } from './filo.js';

const tam = v => Math.max(0, Math.round(Number(v) || 0));

export const EMEK_GUN_TAVAN = 100;
// Günlük Ortak Filo Mesaisi: çalışan aktif üyelerin günlük toplam emeği barajları aştıkça Filo Kasasına otomatik Altın + İnci girer
export const GUNLUK_MESAI_ODUL = [
  { emek: 500,  altin: 15000, inci: 25 },
  { emek: 1200, altin: 35000, inci: 60 },
  { emek: 2200, altin: 75000, inci: 140 }
];
// Sancak Çıraklığı (Sv.1–10 genç kaptanlar 100 Emek doldurunca veya seviye atlayınca Filo Kasasına ekstra bereket)
export const CIRAK_MAX_SV = 10;
export const CIRAK_ODUL = { altin: 750, kereste: 10, inci: 3 };
// Kesintisiz Görev & Kervan Lonca Primi (üyenin ödülünden kesilmeden kasaya +%10 Altın + İnci)
export const LONCA_PRIM_ORAN = 0.10;
export const LONCA_PRIM_GUN_LIMIT = 15;
// Sv.4 Dökümhane Kereste Sevkiyatı: biriken Kereste ile tüm filo üyelerine günlük ekstra cephane ikmali
export const KERESTE_SEVKIYAT_BEDEL = 400;
export const KERESTE_SEVKIYAT_PAKET = { demir: 1500, kar: 250, barut: 500 };
export const EMEK_KAYNAK = [
  { id: 'seyir', ad: 'Denizde seyir', birim: '10 dk', tavan: 20 },
  { id: 'npc', ad: 'Gemi batırma', birim: 'gemi başına 1', tavan: 50 },
  { id: 'kervan', ad: 'Kervan teslimi', birim: 'teslim başına 10', tavan: 20 },
  { id: 'gorev', ad: 'Günlük görev', birim: 'günde bir', tavan: 10 }
];
const SEYIR_SN = 600; // bu kadar seyir 20 emek eder

// Bir günün sayaçları → kaynak başına puan
export const emekParcala = e => ({
  seyir: Math.floor(Math.min(1, tam(e?.seyir) / SEYIR_SN) * 20), npc: Math.min(50, tam(e?.npc)),
  kervan: Math.min(20, tam(e?.kervan) * 10), gorev: e?.gorev ? 10 : 0
});
export const emekPuani = e => { const p = emekParcala(e); return p.seyir + p.npc + p.kervan + p.gorev; };
export const oncekiGun = gun => new Date(Date.parse(gun + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10);

// Üyenin sayaçlarını güne getirir; biten günün puanı emekDun'e geçer
function uyeGun(u, gun) {
  if (u.emek?.gun === gun) return u.emek;
  if (u.emek?.gun) u.emekDun = { gun: u.emek.gun, puan: emekPuani(u.emek) };
  return u.emek = { gun, seyir: 0, npc: 0, kervan: 0, gorev: 0 };
}
export function filoGunYenile(f, gun) {
  if (f.emekGun?.gun === gun) return;
  if (f.emekGun?.gun) f.emekDun = { gun: f.emekGun.gun, puan: tam(f.emekGun.puan) };
  f.emekGun = { gun, puan: 0 };
}
// tur: seyir (sn) | npc | kervan | gorev. Filoya eklenen emek puanını döner; günlük mesai ve çıraklık barajlarını da işler.
export function gunlukMesaiAl(f, gun) {
  return f?.mesai?.gun === gun ? f.mesai : { gun, alinan: 0 };
}

export function gunlukMesaiKontrol(f, gun) {
  if (!f) return [];
  const m = f.mesai = gunlukMesaiAl(f, gun);
  const bugunPuan = filoEmekBugun(f, gun);
  const acilan = [];
  while (GUNLUK_MESAI_ODUL[m.alinan] && bugunPuan >= GUNLUK_MESAI_ODUL[m.alinan].emek) {
    const o = GUNLUK_MESAI_ODUL[m.alinan++];
    f.hazineAltin = tam(f.hazineAltin) + o.altin;
    f.hazineInci = tam(f.hazineInci) + o.inci;
    defterYaz(f, 'mesai', { ek: `${o.emek} Emek`, altin: o.altin, inci: o.inci });
    acilan.push(o);
  }
  return acilan;
}

export function emekIsle(f, uyeNo, tur, miktar, gun) {
  const u = f?.uyeler?.find(x => x.no === uyeNo);
  if (!u || !EMEK_KAYNAK.some(k => k.id === tur)) return 0;
  filoGunYenile(f, gun);
  const e = uyeGun(u, gun), once = emekPuani(e);
  e[tur] = tur === 'gorev' ? 1 : Math.min(1e5, tam(e[tur]) + tam(miktar));
  const yeniPuan = emekPuani(e);
  const artis = yeniPuan - once;
  f.emekGun.puan += artis;
  f.emek = tam(f.emek) + artis;
  if (artis > 0) {
    gunlukMesaiKontrol(f, gun);
    // Sancak Çıraklığı: Sv.1–10 arası genç üye günlük 100 Emeğini tamamladığında Filo Kasasına bereket yazar
    if (Math.max(1, tam(u.seviye) || 1) <= CIRAK_MAX_SV && yeniPuan >= EMEK_GUN_TAVAN && u.cirakGun !== gun) {
      u.cirakGun = gun;
      f.hazineAltin = tam(f.hazineAltin) + CIRAK_ODUL.altin;
      f.hazineInci = tam(f.hazineInci) + CIRAK_ODUL.inci;
      f.kereste = tam(f.kereste) + CIRAK_ODUL.kereste;
      defterYaz(f, 'cirak', { kim: u.ad, ek: '100 Emek', altin: CIRAK_ODUL.altin, inci: CIRAK_ODUL.inci, kereste: CIRAK_ODUL.kereste });
    }
  }
  return artis;
}

// Sancak Çıraklığı Seviye Terfisi: Sv.1–10 arasındaki genç üye seviye atladığında Filo Kasasına ödül yazar
export function cirakSeviyeKontrol(f, uyeNo, yeniSeviye) {
  const u = f?.uyeler?.find(x => x.no === uyeNo);
  const sv = Math.max(1, Math.min(15, tam(yeniSeviye) || 1));
  if (!u) return false;
  if (!u.cirakSv) { u.cirakSv = Math.max(1, tam(u.seviye) || sv); }
  u.seviye = sv;
  if (sv <= u.cirakSv || u.cirakSv >= CIRAK_MAX_SV) {
    u.cirakSv = Math.max(u.cirakSv, sv);
    return false;
  }
  const odulAdet = Math.min(CIRAK_MAX_SV, sv) - u.cirakSv;
  u.cirakSv = Math.max(u.cirakSv, sv);
  if (odulAdet <= 0) return false;
  const altin = CIRAK_ODUL.altin * odulAdet;
  const inci = CIRAK_ODUL.inci * odulAdet;
  const kereste = CIRAK_ODUL.kereste * odulAdet;
  f.hazineAltin = tam(f.hazineAltin) + altin;
  f.hazineInci = tam(f.hazineInci) + inci;
  f.kereste = tam(f.kereste) + kereste;
  defterYaz(f, 'cirak', { kim: u.ad, ek: `Sv.${Math.min(CIRAK_MAX_SV, sv)} terfisi`, altin, inci, kereste });
  return true;
}

// Kesintisiz Görev & Kervan Lonca Primi: üyenin cebinden kesmeden görev/kervan başarısına göre kasaya katkı
export function loncaPrimHesapla(brutAltin = 0, tur = 'gorev') {
  const ham = tam(brutAltin);
  if (ham <= 0) return { altin: 0, inci: 0 };
  const altin = Math.max(80, Math.min(5000, Math.round(ham * LONCA_PRIM_ORAN)));
  const inci = tur === 'kervan'
    ? (ham >= 5000 ? 3 : ham >= 2200 ? 2 : 1)
    : (ham >= 4000 ? 2 : 1);
  return { altin, inci };
}

export function loncaPrimEkle(f, uyeNo, { tur = 'gorev', brutAltin = 0, harita = '' } = {}, gun = '') {
  const u = f?.uyeler?.find(x => x.no === uyeNo);
  if (!u || !gun) return null;
  if (u.primGun !== gun) { u.primGun = gun; u.primSayi = 0; }
  if (tam(u.primSayi) >= LONCA_PRIM_GUN_LIMIT) return null;
  const { altin, inci } = loncaPrimHesapla(brutAltin, tur);
  if (!altin && !inci) return null;
  u.primSayi = tam(u.primSayi) + 1;
  f.hazineAltin = tam(f.hazineAltin) + altin;
  f.hazineInci = tam(f.hazineInci) + inci;
  defterYaz(f, 'prim', { kim: u.ad, harita, ek: tur === 'kervan' ? 'Kervan primi' : 'Görev primi', altin, inci });
  return { altin, inci };
}

// Kereste Yakıtlı Dökümhane Sevkiyatı (Dökümhane Sv.4 olduğunda biriken Kereste tüm üyelere ekstra cephane üretir)
export function keresteSevkiyatBaslat(f, uyeNo, dokumhaneSv, gun) {
  const u = f?.uyeler?.find(x => x.no === uyeNo);
  if (!f || !u) return { hata: 'Filo üyesi değilsin.' };
  if (!filoYoneticiMi(f, uyeNo)) return { hata: 'Kereste sevkiyatını yalnız Filo Başkanı ve Yöneticiler başlatabilir.' };
  if (tam(dokumhaneSv) < 4) return { hata: 'Kereste sevkiyatı için Dökümhane Seviye 4 olmalı.' };
  if (f.sevkiyatGun === gun) return { hata: 'Bugünkü Kereste Sevkiyatı zaten başlatıldı.' };
  if (tam(f.kereste) < KERESTE_SEVKIYAT_BEDEL) return { hata: `${KERESTE_SEVKIYAT_BEDEL} Kereste gerekiyor.` };
  f.kereste = tam(f.kereste) - KERESTE_SEVKIYAT_BEDEL;
  f.sevkiyatGun = gun;
  defterYaz(f, 'sevkiyat', { kim: u.ad, ek: 'Dökümhane Sevkiyatı', kereste: -KERESTE_SEVKIYAT_BEDEL });
  return { hata: '' };
}

export function keresteSevkiyatPayAl(f, uyeNo, gun) {
  const u = f?.uyeler?.find(x => x.no === uyeNo);
  if (!f || !u) return { hata: 'Filo üyesi değilsin.' };
  if (f.sevkiyatGun !== gun) return { hata: 'Bugün başlatılmış bir Kereste Sevkiyatı yok.' };
  if (u.sevkiyatGun === gun) return { hata: 'Bugünkü sevkiyat payını zaten aldın.' };
  u.sevkiyatGun = gun;
  return { hata: '', paket: { ...KERESTE_SEVKIYAT_PAKET } };
}
export const uyeEmekBugun = (u, gun) => u?.emek?.gun === gun ? emekPuani(u.emek) : 0;
export const uyeEmekDun = (u, gun) => { const d = oncekiGun(gun); return u?.emekDun?.gun === d ? tam(u.emekDun.puan) : u?.emek?.gun === d ? emekPuani(u.emek) : 0; };
export const filoEmekBugun = (f, gun) => f?.emekGun?.gun === gun ? tam(f.emekGun.puan) : 0;
export const filoEmekDun = (f, gun) => { const d = oncekiGun(gun); return f?.emekDun?.gun === d ? tam(f.emekDun.puan) : f?.emekGun?.gun === d ? tam(f.emekGun.puan) : 0; };

// ---- Kereste: kampın seviyesi × filonun emeği (bugün daha azsa dünkü emek geçerli) ----
export const KERESTE_TABAN = [0, 6, 12, 18, 24]; // saatte
export const keresteEmek = (f, gun) => Math.max(filoEmekBugun(f, gun), filoEmekDun(f, gun));
export const keresteSaatlik = (kampSv, emek) => Math.round((KERESTE_TABAN[kampSv] || 0) * (1 + tam(emek) / 100 * .12));

// ---- Dökümhane: filonun her kaptanına günde bir kez aynı sayıda gülle. Filo kalabalıklaştıkça ve oyuna giren arttıkça büyür ----
export const GULLE_TABAN = [0, 400, 800, 1400, 2000];
export const GULLE_UYE_EK = 1;    // her üye için %
export const GULLE_OYUNCU_EK = 2; // o gün oyuna giren her kaptan için %
export const gulleUretim = (dokumhaneSv, uye, oyuncu) => Math.round((GULLE_TABAN[dokumhaneSv] || 0) * (100 + tam(uye) * GULLE_UYE_EK + tam(oyuncu) * GULLE_OYUNCU_EK) / 100);
// Günlük oyuncu: dün giren kaptan sayısı, bugün daha çok giren olduysa bugünkü (sabah ilk giren zararlı çıkmaz)
export function filoOyuncu(f, gun) {
  const say = x => x?.gun === gun || x?.gun === oncekiGun(gun) ? tam(x.puan) : 0;
  return Math.max(1, Math.min(f?.uyeler?.length || 1, Math.max(say(f?.oyuncuGun), say(f?.oyuncuDun))));
}
export function oyuncuIsle(f, sayi, gun) {
  if (f.oyuncuGun?.gun !== gun) { f.oyuncuDun = f.oyuncuGun; f.oyuncuGun = { gun, puan: 0 }; }
  if (sayi <= f.oyuncuGun.puan) return false;
  f.oyuncuGun.puan = sayi;
  return true;
}
export function gulleAl(f, uyeNo, dokumhaneSv, gun) {
  const u = f?.uyeler?.find(x => x.no === uyeNo);
  if (!u) return { hata: 'Filo üyesi değilsin.' };
  if (u.gulleGun === gun) return { hata: 'Bugünkü payını aldın.' };
  const adet = gulleUretim(dokumhaneSv, f.uyeler.length, filoOyuncu(f, gun));
  if (!adet) return { hata: 'Dökümhane yalnız adanın sahibi filoya çalışır.' };
  u.gulleGun = gun;
  return { hata: '', adet };
}

// ---- Filo Seviyesi: biriken emek. Savaş gücü vermez ----
export const FILO_SEVIYE_ESIK = [0, 2000, 6000, 15000, 30000, 55000, 90000, 140000, 210000, 300000];
export const FILO_SEVIYE_ODUL = { 3: 'Armaya bronz çelenk', 5: 'Armaya gümüş çelenk', 6: '4. Yönetici', 7: 'Armaya altın çelenk', 10: 'Armaya taçlı altın çelenk' };
export function filoSeviyeBilgi(emek) {
  const e = tam(emek), sv = FILO_SEVIYE_ESIK.findLastIndex(x => e >= x) + 1, son = sv >= FILO_SEVIYE_ESIK.length;
  const bas = FILO_SEVIYE_ESIK[sv - 1], hedef = son ? bas : FILO_SEVIYE_ESIK[sv];
  return { seviye: sv, emek: e, bas, hedef, son, oran: son ? 1 : (e - bas) / (hedef - bas) };
}
export const armaCelenk = sv => sv >= 10 ? 4 : sv >= 7 ? 3 : sv >= 5 ? 2 : sv >= 3 ? 1 : 0;
export const filoYoneticiTavan = f => filoSeviyeBilgi(f?.emek).seviye >= 6 ? 4 : 3;

// ---- Aylık ödül: filonun o ay batırdığı gemi; İnci kendiliğinden Filo Kasasına girer ----
export const AYLIK_ODUL = [{ npc: 1500, inci: 250 }, { npc: 5000, inci: 750 }, { npc: 12000, inci: 1500 }, { npc: 30000, inci: 3000 }];
export const aylikAl = (f, gun) => f?.aylik?.ay === gun.slice(0, 7) ? f.aylik : { ay: gun.slice(0, 7), npc: 0, alinan: 0 };
// Yeni geçilen basamakların ödüllerini döner
export function aylikNpcEkle(f, gun) {
  const a = f.aylik = aylikAl(f, gun), yeni = [];
  a.npc++;
  while (AYLIK_ODUL[a.alinan] && a.npc >= AYLIK_ODUL[a.alinan].npc) {
    const o = AYLIK_ODUL[a.alinan++];
    f.hazineInci = tam(f.hazineInci) + o.inci;
    defterYaz(f, 'odul', { ek: `${o.npc} gemi`, inci: o.inci });
    yeni.push(o);
  }
  return yeni;
}

// Kayıttan ya da oyuncunun kopyasından gelen alanları süzer
export function filoEmekTemizle(f) {
  const g = x => /^\d{4}-\d\d-\d\d$/.test(x || '');
  const gunluk = x => g(x?.gun) ? { gun: x.gun, puan: Math.min(1e5, tam(x.puan)) } : undefined;
  return {
    kereste: Math.min(1e7, tam(f?.kereste)), emek: Math.min(1e8, tam(f?.emek)), emekGun: gunluk(f?.emekGun), emekDun: gunluk(f?.emekDun), oyuncuGun: gunluk(f?.oyuncuGun), oyuncuDun: gunluk(f?.oyuncuDun),
    aylik: /^\d{4}-\d\d$/.test(f?.aylik?.ay) ? { ay: f.aylik.ay, npc: tam(f.aylik.npc), alinan: Math.min(AYLIK_ODUL.length, tam(f.aylik.alinan)) } : undefined,
    mesai: g(f?.mesai?.gun) ? { gun: f.mesai.gun, alinan: Math.min(GUNLUK_MESAI_ODUL.length, tam(f.mesai.alinan)) } : undefined,
    sevkiyatGun: g(f?.sevkiyatGun) ? f.sevkiyatGun : ''
  };
}
export function uyeEmekTemizle(u) {
  const g = x => /^\d{4}-\d\d-\d\d$/.test(x || '');
  return {
    emek: g(u?.emek?.gun) ? { gun: u.emek.gun, seyir: tam(u.emek.seyir), npc: tam(u.emek.npc), kervan: tam(u.emek.kervan), gorev: u.emek.gorev ? 1 : 0 } : undefined,
    emekDun: g(u?.emekDun?.gun) ? { gun: u.emekDun.gun, puan: Math.min(EMEK_GUN_TAVAN, tam(u.emekDun.puan)) } : undefined,
    gulleGun: g(u?.gulleGun) ? u.gulleGun : '',
    sevkiyatGun: g(u?.sevkiyatGun) ? u.sevkiyatGun : '',
    cirakGun: g(u?.cirakGun) ? u.cirakGun : '',
    cirakSv: Math.max(0, Math.min(15, tam(u?.cirakSv))),
    primGun: g(u?.primGun) ? u.primGun : '',
    primSayi: Math.min(LONCA_PRIM_GUN_LIMIT, tam(u?.primSayi)),
    kacakHazineGun: g(u?.kacakHazineGun) ? u.kacakHazineGun : ''
  };
}
