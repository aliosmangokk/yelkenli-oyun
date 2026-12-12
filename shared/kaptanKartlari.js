// Kaptan Kartları & Kaptan Geliştirme — KURAL KAYNAĞI (istemci + sunucu ortak, saf JS, DOM yok)
// Durum: TASLAK. Oyuna henüz bağlı değil. Bağlama adımları: docs/KAPTAN_KART_SISTEMI.md
//
// Bu dosyada yalnız sayılar ve kurallar vardır. Görünüm (renk, çerçeve, ikon) burada YOKTUR:
//   görünüm → client/src/kaptanKart/tema.css + client/src/kaptanKart/varliklar.js
//
// Stat alan adları shared/ozellikler.js ile aynıdır (s.oz). Tek yeni alan: canCalma (oyuncunun
// kendi can çalması; toplam tavan 9, bkz. docs/agent-v2/20-hasar-hesaplama.md).

// ─────────────────────────────────────────────────────────────── Güç ölçüsü
// "Güç %" = statların savaştaki yaklaşık etkisinin tek sayıya çevrilmiş hâli.
// GUC_AGIRLIK[alan] = o alanın 1 biriminin kaç "güç %" ettiği.
export const GUC_AGIRLIK = {
  hasarYuzde: 1,        // +%1 top hasarı  = %1 güç
  hpYuzde: 1,           // +%1 gövde canı  = %1 güç
  hasarEngel: 1,        // %1 hasar önleme ≈ %1 daha uzun dayanma
  dolumYuzde: 1,        // %1 hızlı dolum  ≈ %1 saniye başı hasar
  canCalma: 0.8,
  kritikSans: 0.4,      // ortalama kritik eki ~%40-45
  kritikHasarYuzde: 0.15,
  hizYuzde: 0.5,
  donusYuzde: 0.2,
  tamirYuzde: 0.25,
  menzilEk: 0.25,       // metre başına
  altinYuzde: 0, inciXpYuzde: 0, gulleTasarruf: 0   // ekonomi: savaş gücü sayılmaz
};
export function gucHesapla(stat) {
  let g = 0;
  for (const [k, v] of Object.entries(stat || {})) g += (GUC_AGIRLIK[k] || 0) * v;
  return Math.round(g * 100) / 100;
}

export const STAT_ETIKET = {
  hasarYuzde: ['Top Hasarı', '%'], hpYuzde: ['Gövde Canı', '%'], hasarEngel: ['Hasar Önleme', '%'],
  dolumYuzde: ['Dolum Hızı', '%'], canCalma: ['Can Çalma', '%'], kritikSans: ['Kritik Şansı', '%'],
  kritikHasarYuzde: ['Kritik Hasar', '%'], hizYuzde: ['Seyir Hızı', '%'], donusYuzde: ['Dönüş', '%'],
  tamirYuzde: ['Tamir', '%'], menzilEk: ['Menzil', ' m'], altinYuzde: ['Altın', '%'],
  inciXpYuzde: ['İnci ve XP', '%'], gulleTasarruf: ['Gülle Tasarrufu', '%']
};
export function statYazi(stat) {
  return Object.entries(stat).map(([k, v]) => {
    const [ad, b] = STAT_ETIKET[k] || [k, ''];
    const s = +(+v).toFixed(2);
    return b === '%' ? `${ad} +%${s}` : `${ad} +${s}${b}`;
  }).join(' · ');
}
export function statTopla(...liste) {
  const t = {};
  for (const st of liste) for (const [k, v] of Object.entries(st || {})) t[k] = (t[k] || 0) + v;
  for (const k in t) t[k] = Math.round(t[k] * 100) / 100;
  return t;
}

// ─────────────────────────────────────────────────────────────── Özellik kartları (gemi taşları)
export const KADEMELER = ['S', 'A', 'B', 'C'];
export const BASLANGIC_ORAN = { S: 10, A: 20, B: 30, C: 40 };   // kart başına yüzde
export const BASLANGIC_KART_SAYISI = 6;
export const YENIDEN_CEKIM_INCI = 750;                          // ilki ücretsiz
export const S_KART_TAVAN = 7;                                  // hiçbir S kartı %7'yi geçmez

// ik: varliklar.js içindeki KART_IKON anahtarı (görsel kararı orada)
export const KARTLAR = [
  { id: 'kanli_hasat',    k: 'S', ad: 'Kanlı Hasat',    ik: 'can',     stat: { canCalma: 7 },         soz: 'Her gülle karşı gövdeden kan çeker.' },
  { id: 'barut_lordu',    k: 'S', ad: 'Barut Lordu',    ik: 'hasar',   stat: { hasarYuzde: 7 },       soz: 'Barutun dilini bilen, gemiyi tek salvoda böler.' },
  { id: 'firtina_kanadi', k: 'S', ad: 'Fırtına Kanadı', ik: 'hiz',     stat: { hizYuzde: 7 },         soz: 'Rüzgâr onun yelkenine kendiliğinden döner.' },
  { id: 'demir_govde',    k: 'S', ad: 'Demir Gövde',    ik: 'can',     stat: { hasarEngel: 7 },       soz: 'Gülleler gövdesinden sekip denize düşer.' },

  { id: 'kalafat_piri',   k: 'A', ad: 'Kalafat Piri',   ik: 'can',     stat: { tamirYuzde: 10 },      soz: 'Delik açılmadan kapatılır.' },
  { id: 'keskin_goz',     k: 'A', ad: 'Keskin Göz',     ik: 'kritik',  stat: { kritikSans: 6 },       soz: 'Direğin zayıf yerini uzaktan görür.' },
  { id: 'kizil_darbe',    k: 'A', ad: 'Kızıl Darbe',    ik: 'kritik',  stat: { kritikHasarYuzde: 14 },soz: 'İsabet ettiği yerde iz kalır.' },
  { id: 'uzun_namlu',     k: 'A', ad: 'Uzun Namlu',     ik: 'hasar',   stat: { menzilEk: 6 },         soz: 'Düşman yaklaşmadan ilk salvo gider.' },
  { id: 'mese_omurga',    k: 'A', ad: 'Meşe Omurga',    ik: 'can',     stat: { hpYuzde: 8 },          soz: 'Yüz yıllık meşeden kaburga.' },
  { id: 'hizli_topcu',    k: 'A', ad: 'Hızlı Topçu',    ik: 'hasar',   stat: { dolumYuzde: 6 },       soz: 'Tayfası namluyu soğumadan doldurur.' },

  { id: 'usta_dumenci',   k: 'B', ad: 'Usta Dümenci',   ik: 'hiz',     stat: { donusYuzde: 10 },      soz: 'Dar boğazda bile borda çevirir.' },
  { id: 'kalin_kaplama',  k: 'B', ad: 'Kalın Kaplama',  ik: 'can',     stat: { hasarEngel: 3 },       soz: 'Bakır levha, çift kat kalas.' },
  { id: 'altin_burun',    k: 'B', ad: 'Altın Burun',    ik: 'ekonomi', stat: { altinYuzde: 12 },      soz: 'Sandığın kokusunu dalgadan alır.' },
  { id: 'deniz_bilgesi',  k: 'B', ad: 'Deniz Bilgesi',  ik: 'ekonomi', stat: { inciXpYuzde: 10 },     soz: 'Her savaştan bir ders çıkarır.' },
  { id: 'tutumlu_topcu',  k: 'B', ad: 'Tutumlu Topçu',  ik: 'ekonomi', stat: { gulleTasarruf: 12 },   soz: 'Boşa gülle atmaz.' },

  { id: 'barut_kokusu',   k: 'C', ad: 'Barut Kokusu',   ik: 'hasar',   stat: { hasarYuzde: 2.5 },     soz: 'Güvertesi hep barut kokar.' },
  { id: 'hafif_govde',    k: 'C', ad: 'Hafif Gövde',    ik: 'hiz',     stat: { hizYuzde: 4 },         soz: 'Fazla yükü limanda bırakır.' },
  { id: 'kalafatci',      k: 'C', ad: 'Kalafatçı',      ik: 'can',     stat: { tamirYuzde: 6 },       soz: 'Ziftle katran hep elinin altında.' },
  { id: 'saglam_kaburga', k: 'C', ad: 'Sağlam Kaburga', ik: 'can',     stat: { hpYuzde: 3 },          soz: 'Gıcırdar ama kırılmaz.' },
  { id: 'nisanci_ciragi', k: 'C', ad: 'Nişancı Çırağı', ik: 'kritik',  stat: { kritikSans: 2 },       soz: 'Ustasından bir iki şey kapmış.' }
];
export const KART_BY_ID = Object.fromEntries(KARTLAR.map(c => [c.id, c]));
export const kartBul = id => KART_BY_ID[id] || null;

export function kademeCek(oran = BASLANGIC_ORAN, rnd = Math.random) {
  let r = rnd() * 100;
  for (const k of KADEMELER) { if ((r -= oran[k] || 0) < 0) return k; }
  return 'C';
}
// Kopyasız çekiliş: aynı kart iki kez çıkmaz. Kademe boşalırsa bir alt kademeye iner.
export function kartCek(adet, oran = BASLANGIC_ORAN, rnd = Math.random) {
  const secilen = [];
  for (let i = 0; i < adet; i++) {
    let k = kademeCek(oran, rnd);
    let havuz = KARTLAR.filter(c => c.k === k && !secilen.includes(c));
    for (let j = KADEMELER.indexOf(k); !havuz.length && j < KADEMELER.length; j++)
      havuz = KARTLAR.filter(c => c.k === KADEMELER[j] && !secilen.includes(c));
    if (!havuz.length) break;
    secilen.push(havuz[Math.floor(rnd() * havuz.length)]);
  }
  return secilen;
}
export const baslangicCekilisi = (rnd = Math.random) => kartCek(BASLANGIC_KART_SAYISI, BASLANGIC_ORAN, rnd);

// ─────────────────────────────────────────────────────────────── Gemi taşı yuvaları
// Kartlar kaptana değil GEMİYE takılır. Yuva sayısı gemi sınıfına bağlı.
export const GEMI_YUVA = { korvet: 1, kalyon: 2, elit: 4, koleksiyon: 4 };
export const GEMI_S_SINIR = 2;   // bir gemide en fazla 2 S kartı

export function gemiYuvaDogrula(sinif, yuvalar) {
  const n = GEMI_YUVA[sinif] ?? 1;
  const takili = (yuvalar || []).slice(0, n).filter(Boolean);
  if ((yuvalar || []).slice(n).some(Boolean)) return { tamam: false, hata: 'Bu gemide o kadar yuva yok.' };
  if (takili.some(id => !kartBul(id))) return { tamam: false, hata: 'Bilinmeyen kart.' };
  if (new Set(takili).size !== takili.length) return { tamam: false, hata: 'Aynı kart bir gemide 1 kez takılabilir.' };
  if (takili.filter(id => kartBul(id).k === 'S').length > GEMI_S_SINIR) return { tamam: false, hata: `Bir gemide en fazla ${GEMI_S_SINIR} S kartı takılabilir.` };
  return { tamam: true };
}
export function gemiKartStat(sinif, yuvalar) {
  const n = GEMI_YUVA[sinif] ?? 1;
  return statTopla(...(yuvalar || []).slice(0, n).filter(Boolean).map(id => kartBul(id)?.stat));
}

// ─────────────────────────────────────────────────────────────── Kaptan geliştirme
// Kaptan 1→50 seviye. Her seviye 1 Geliştirme Puanı verir (Sv.50 = 50 puan).
// 9 aşamanın hepsi baştan açık; bir aşamaya en fazla 7 puan basılır (9×7 = 63 > 50 → oyuncu seçer).
// 50 puanın hepsi nereye basılırsa basılsın toplam güç = %10 (KAPTAN_TAM_GUC).
export const KAPTAN_MAX_SEVIYE = 50;
export const ASAMA_MAX = 7;
export const KAPTAN_TAM_GUC = 10;                                       // %
export const PUAN_BASI_GUC = KAPTAN_TAM_GUC / KAPTAN_MAX_SEVIYE;         // 0.2

// alan: s.oz alanı. Puan başı değer = PUAN_BASI_GUC / GUC_AGIRLIK[alan] → hepsi aynı güce denk.
export const KAPTAN_ASAMALARI = [
  { id: 'mico',        ad: 'Miço',           alan: 'hpYuzde',    ik: 'can' },
  { id: 'denizci',     ad: 'Denizci',        alan: 'tamirYuzde', ik: 'tamir' },
  { id: 'topcu_basi',  ad: 'Topçu Başı',     alan: 'hasarYuzde', ik: 'top' },
  { id: 'reis',        ad: 'Reis',           alan: 'hizYuzde',   ik: 'hiz' },
  { id: 'kaptan',      ad: 'Kaptan',         alan: 'kritikSans', ik: 'kritik' },
  { id: 'kidemli',     ad: 'Kıdemli Kaptan', alan: 'hpYuzde',    ik: 'can' },
  { id: 'korsan_beyi', ad: 'Korsan Beyi',    alan: 'hasarYuzde', ik: 'top' },
  { id: 'filo_amirali',ad: 'Filo Amirali',   alan: 'hasarEngel', ik: 'onleme' },
  { id: 'efsane',      ad: 'Efsane Amiral',  alan: 'menzilEk',   ik: 'menzil' }
].map(a => ({ ...a, puanBasi: Math.round(PUAN_BASI_GUC / GUC_AGIRLIK[a.alan] * 1000) / 1000 }));

export const kaptanPuan = seviye => Math.max(0, Math.min(KAPTAN_MAX_SEVIYE, seviye | 0));

// dagilim: [9 sayı] her aşamaya basılan puan
export function kaptanDagilimDogrula(seviye, dagilim) {
  if (!Array.isArray(dagilim) || dagilim.length !== KAPTAN_ASAMALARI.length) return { tamam: false, hata: 'Dağılım 9 aşama olmalı.' };
  if (dagilim.some(v => !Number.isInteger(v) || v < 0 || v > ASAMA_MAX)) return { tamam: false, hata: `Bir aşama 0–${ASAMA_MAX} olabilir.` };
  if (dagilim.reduce((s, v) => s + v, 0) > kaptanPuan(seviye)) return { tamam: false, hata: 'Puan yetmiyor.' };
  return { tamam: true };
}
export function kaptanStat(dagilim) {
  return statTopla(...KAPTAN_ASAMALARI.map((a, i) => (dagilim?.[i] ? { [a.alan]: a.puanBasi * dagilim[i] } : null)));
}
export const kaptanBosPuan = (seviye, dagilim) => kaptanPuan(seviye) - (dagilim || []).reduce((s, v) => s + v, 0);

// ─────────────────────────────────────────────────────────────── Kazan (ad geçici: Kara Bakır Kazanı)
export const KAZAN_TABLO = [
  { t: 'S', p: 1 }, { t: 'A', p: 4 }, { t: 'B', p: 10 }, { t: 'C', p: 15 },
  { t: 'toz', p: 30, miktar: 10 }, { t: 'altin', p: 40, miktar: 1500 }
];
export const KAZAN_GARANTI = 40;     // 40 karıştırmada A veya S gelmezse 40. karıştırma A+ (%20 S)
export const KAZAN_INCI = 120;       // anahtar yoksa İnci bedeli
// sayac: son A+ sonrası karıştırma sayısı. Döner: { t, kart?, sayac }
export function kazanKaristir(sayac, rnd = Math.random) {
  let r = rnd() * 100, t = 'altin';
  for (const o of KAZAN_TABLO) { if ((r -= o.p) < 0) { t = o.t; break; } }
  sayac++;
  if (sayac >= KAZAN_GARANTI && t !== 'S' && t !== 'A') t = rnd() < 0.2 ? 'S' : 'A';
  if (t === 'S' || t === 'A') sayac = 0;
  let kart = null;
  if (KADEMELER.includes(t)) { const h = KARTLAR.filter(c => c.k === t); kart = h[Math.floor(rnd() * h.length)]; }
  return { t, kart, sayac };
}

// ─────────────────────────────────────────────────────────────── Oyuna bağlarken tek giriş
// s.oz = statTopla(ozellikStatHesapla(eskiYuvalar), kartVeKaptanStat(...))
export function kartVeKaptanStat({ gemiSinif, gemiYuvalari, kaptanDagilimi }) {
  return statTopla(gemiKartStat(gemiSinif, gemiYuvalari), kaptanStat(kaptanDagilimi));
}
