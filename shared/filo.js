// Filo kuralları: sunucu ve istemci aynı sayıları ve aynı ad/kısaltma temizliğini kullanır.
export const FILO_BEDEL = 30000; // Altın
export const FILO_MAX_UYE = 10;
export const FILO_AD_EN_AZ = 3;
export const FILO_AD_EN_COK = 20;
export const FILO_UYE_HASAR = 0.01; // O gün denize açılan üye başına +%1 hasar
export const FILO_RENKLERI = [
  ['Kızıl', '#d8392b'], ['Kor', '#ef7a26'], ['Altın', '#e2b035'], ['Zümrüt', '#2fae6b'],
  ['Turkuaz', '#27b9cf'], ['Lacivert', '#3f6fe0'], ['Mor', '#8e55d8'], ['Gümüş', '#b9c6d0']
];

export const kisaltmaTemizle = s => String(s || '').normalize('NFC').replace(/[^A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû]/g, '').slice(0, 3).toLocaleUpperCase('tr-TR');
export const filoAdTemizle = s => String(s || '').normalize('NFC').replace(/[^\p{L}\p{N} '’.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, FILO_AD_EN_COK).trim();
export const filoRenkDogrula = r => (FILO_RENKLERI.some(([, h]) => h === r) ? r : FILO_RENKLERI[0][1]);
export const filoHasarCarpani = aktifUye => 1 + FILO_UYE_HASAR * Math.max(0, Math.min(FILO_MAX_UYE, aktifUye || 0));

/** Boş metin = geçerli; dolu metin = oyuncuya gösterilecek hata. Temizlenmiş değerlerle çağrılır. */
export function filoBilgiHatasi(ad, kisaltma) {
  if (ad.length < FILO_AD_EN_AZ) return `Filo adı en az ${FILO_AD_EN_AZ} harf olmalı.`;
  if (!kisaltma) return 'Kısaltma için en az 1 harf yaz.';
  return '';
}
