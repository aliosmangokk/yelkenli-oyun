// Açılış hazırlığı izleyicisi: giriş ekranındaki çubuk (B · altta çubuk + adımlar).
// Gemi modelleri, ada görselleri, sesler indirilir; efektler ekran kartında derlenir. Hepsi bitince "Denize Açıl" açılır.
// Hazırlık bittikten sonra başlayan indirmeler sayılmaz (oyun içi geç yüklemeler çubuğu etkilemez).
export const HAZIRLIK_ADIMLAR = [
  { tur: 'model', ad: 'Gemi modelleri', pay: 34 },
  { tur: 'ada', ad: 'Ada haritaları', pay: 26 },
  { tur: 'ses', ad: 'Sesler', pay: 10 },
  { tur: 'efekt', ad: 'Efektler (ekran kartı)', pay: 30 }
];
const S = Object.fromEntries(HAZIRLIK_ADIMLAR.map(a => [a.tur, { bas: 0, bit: 0 }]));
S.efekt.bas = 1; // efekt ısıtma her zaman bir iş
let hazir = false, sakinT = 0;
const dinleyiciler = new Set();
const t0 = performance.now();
const EN_AZ_MS = 600; // işler başlamadan "bitti" denmesin
const EN_COK_MS = 25000; // ağ takılırsa oyuncu beklemede kalmasın

function durum() {
  let yuzde = 0;
  for (const a of HAZIRLIK_ADIMLAR) {
    const s = S[a.tur];
    yuzde += a.pay * (s.bas ? s.bit / s.bas : 0);
  }
  const simdi = HAZIRLIK_ADIMLAR.find(a => S[a.tur].bit < S[a.tur].bas || !S[a.tur].bas) || null;
  return { yuzde: hazir ? 100 : Math.min(99, yuzde), adim: simdi, bitenler: HAZIRLIK_ADIMLAR.filter(a => S[a.tur].bas && S[a.tur].bit >= S[a.tur].bas).map(a => a.tur), hazir };
}
function bildir() {
  if (!hazir) {
    const hepsi = HAZIRLIK_ADIMLAR.every(a => S[a.tur].bit >= S[a.tur].bas);
    const gecen = performance.now() - t0;
    if (gecen > EN_COK_MS) hazir = true;
    else if (hepsi && gecen > EN_AZ_MS) {
      // Kısa bir sakin an bekle: zincirleme başlayan indirme varsa onu da say
      clearTimeout(sakinT);
      sakinT = setTimeout(() => { if (HAZIRLIK_ADIMLAR.every(a => S[a.tur].bit >= S[a.tur].bas)) { hazir = true; bildir(); } }, 350);
    }
  }
  const d = durum();
  dinleyiciler.forEach(f => { try { f(d); } catch (e) { /* */ } });
}
setTimeout(bildir, EN_COK_MS + 50);

// Bir indirmeyi izle; aynı promise'i geri verir
export function hazirlikIzle(tur, p) {
  if (hazir || !S[tur]) return p;
  S[tur].bas++; bildir();
  Promise.resolve(p).catch(() => {}).finally(() => { S[tur].bit++; bildir(); });
  return p;
}
// Efekt ısıtma bitti
export function hazirlikEfektBitti() { S.efekt.bit = S.efekt.bas; bildir(); }
export function hazirlikDinle(f) { dinleyiciler.add(f); f(durum()); return () => dinleyiciler.delete(f); }
export const hazirlikHazirMi = () => hazir;
