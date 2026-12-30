// Emek: üyenin oyunda yaptığı işin filoya kazandırdığı. Kereste, gülle payı, Filo Seviyesi ve aylık ödüller buradan büyür.
// Kural: hiçbir kazanç üye sayısına bölünmez. Çalışan üye herkese kazandırır, girmeyen üye kimseden bir şey eksiltmez.
import { defterYaz } from './filoDefter.js';

const tam = v => Math.max(0, Math.round(Number(v) || 0));

export const EMEK_GUN_TAVAN = 100;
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
// tur: seyir (sn) | npc | kervan | gorev. Filoya eklenen emek puanını döner
export function emekIsle(f, uyeNo, tur, miktar, gun) {
  const u = f?.uyeler?.find(x => x.no === uyeNo);
  if (!u || !EMEK_KAYNAK.some(k => k.id === tur)) return 0;
  filoGunYenile(f, gun);
  const e = uyeGun(u, gun), once = emekPuani(e);
  e[tur] = tur === 'gorev' ? 1 : Math.min(1e5, tam(e[tur]) + tam(miktar));
  const artis = emekPuani(e) - once;
  f.emekGun.puan += artis;
  f.emek = tam(f.emek) + artis;
  return artis;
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
  const gunluk = g => /^\d{4}-\d\d-\d\d$/.test(g?.gun) ? { gun: g.gun, puan: Math.min(1e5, tam(g.puan)) } : undefined;
  return {
    kereste: Math.min(1e7, tam(f?.kereste)), emek: Math.min(1e8, tam(f?.emek)), emekGun: gunluk(f?.emekGun), emekDun: gunluk(f?.emekDun), oyuncuGun: gunluk(f?.oyuncuGun), oyuncuDun: gunluk(f?.oyuncuDun),
    aylik: /^\d{4}-\d\d$/.test(f?.aylik?.ay) ? { ay: f.aylik.ay, npc: tam(f.aylik.npc), alinan: Math.min(AYLIK_ODUL.length, tam(f.aylik.alinan)) } : undefined
  };
}
export function uyeEmekTemizle(u) {
  const g = x => /^\d{4}-\d\d-\d\d$/.test(x || '');
  return {
    emek: g(u?.emek?.gun) ? { gun: u.emek.gun, seyir: tam(u.emek.seyir), npc: tam(u.emek.npc), kervan: tam(u.emek.kervan), gorev: u.emek.gorev ? 1 : 0 } : undefined,
    emekDun: g(u?.emekDun?.gun) ? { gun: u.emekDun.gun, puan: Math.min(EMEK_GUN_TAVAN, tam(u.emekDun.puan)) } : undefined,
    gulleGun: g(u?.gulleGun) ? u.gulleGun : ''
  };
}
