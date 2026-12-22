// Günlük görevler · Kan Denizi: gerçek oyuncuları batır VE hasar ver (sayımı sunucu yapar, 00:00 TSİ'de yenilenir).
// Sayılar günün toplamıdır; görevler sırayla biter.
export const KAN_DENIZI = [
  { batirma: 1, hasar: 5000,  altin: 300,  inci: 5 },
  { batirma: 3, hasar: 10000, altin: 500,  inci: 8 },
  { batirma: 5, hasar: 15000, altin: 1000, inci: 17 }
];
// Anlaşmalı batırmaya karşı: bir kaptandan günde en çok bu kadarı sayılır
export const KAN_AYNI_KAPTAN = { batirma: 2, hasar: 5000 };

export const kanBittiMi = (k, d) => (d.batirma || 0) >= k.batirma && (d.hasar || 0) >= k.hasar;
export const kanAd = k => `${k.batirma} Oyuncu Batır ve ${k.hasar.toLocaleString('tr-TR')} Hasar Ver`;
