// Filo kuralları: sunucu ve istemci aynı sayıları ve aynı ad/kısaltma temizliğini kullanır.
export const FILO_BEDEL = 30000; // Altın
export const FILO_MAX_UYE = 10;
export const FILO_AD_EN_AZ = 3;
export const FILO_AD_EN_COK = 20;
export const FILO_UYE_HASAR = 0.01; // PvE: O gün denize açılan üye başına +%1 hasar (maks +%10)
export const FILO_UYE_PVP_HASAR = 0.005; // PvP: O gün denize açılan üye başına +%0.5 hasar (maks +%5)
export const FILO_MAX_VERGI = 7; // Filo yönetimi / başkanı üyelerin altın kazancından kademeli %0–%7 vergi belirleyebilir
export const FILO_VERGI_KADEMELER = [0, 1, 2, 3, 4, 5, 6, 7];
export const FILO_RENKLERI = [
  ['Kızıl', '#d8392b'], ['Kor', '#ef7a26'], ['Altın', '#e2b035'], ['Zümrüt', '#2fae6b'],
  ['Turkuaz', '#27b9cf'], ['Lacivert', '#3f6fe0'], ['Mor', '#8e55d8'], ['Gümüş', '#b9c6d0']
];

export const filoVergiTemizle = v => Math.max(0, Math.min(FILO_MAX_VERGI, Math.round(Number(v) || 0)));

export function filoVergiAyir(altin = 0, vergiOran = 0) {
  const ham = Math.max(0, Math.round(Number(altin) || 0));
  const oran = filoVergiTemizle(vergiOran);
  if (ham <= 0 || oran <= 0) return { uyePay: ham, filoHazinePay: 0, vergiOran: oran };
  const filoHazinePay = Math.max(0, Math.floor((ham * oran) / 100));
  return { uyePay: ham - filoHazinePay, filoHazinePay, vergiOran: oran };
}

export const kisaltmaTemizle = s => String(s || '').normalize('NFC').replace(/[^A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû]/g, '').slice(0, 3).toLocaleUpperCase('tr-TR');
export const filoAdTemizle = s => String(s || '').normalize('NFC').replace(/[^\p{L}\p{N} '’.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, FILO_AD_EN_COK).trim();
export const filoRenkDogrula = r => (FILO_RENKLERI.some(([, h]) => h === r) ? r : FILO_RENKLERI[0][1]);
export const filoHasarCarpani = aktifUye => 1 + FILO_UYE_HASAR * Math.max(0, Math.min(FILO_MAX_UYE, aktifUye || 0));
export const filoPvpHasarCarpani = aktifUye => 1 + FILO_UYE_PVP_HASAR * Math.max(0, Math.min(FILO_MAX_UYE, aktifUye || 0));

/** Boş metin = geçerli; dolu metin = oyuncuya gösterilecek hata. Temizlenmiş değerlerle çağrılır. */
export function filoBilgiHatasi(ad, kisaltma) {
  if (ad.length < FILO_AD_EN_AZ) return `Filo adı en az ${FILO_AD_EN_AZ} harf olmalı.`;
  if (!kisaltma) return 'Kısaltma için en az 1 harf yaz.';
  return '';
}
