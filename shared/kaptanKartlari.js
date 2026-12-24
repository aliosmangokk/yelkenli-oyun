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
  dolumMs: 0.04,        // 15 ms dolum kısaltması ≈ %0.6 savaş gücü
  canCalma: 0.8,
  topIsabetEk: 0.9,     // V2'de isabet doğrudan çekirdek salvo hasarını artırır
  zirhDelme: 0.95,      // elit & kale zırhına karşı yüksek değer
  zirh: 0.9,            // doğrudan gemi zırhı
  aileHasar: 0.65,      // PvE aile & boss hasarı
  kacinmaEk: 0.65,      // hareket hâlinde düşman isabetini düşürür
  rakipIsabetDusur: 0.8,// rakibin bize karşı isabet olasılığını düşürür
  kritikSans: 0.4,      // ortalama kritik eki ~%40-45
  kritikHasarYuzde: 0.15,
  hizYuzde: 0.5,
  donusYuzde: 0.2,
  tamirYuzde: 0.25,
  menzilEk: 0.25,       // metre başına
  altinYuzde: 0, inciXpYuzde: 0, xpYuzde: 0, inciYuzde: 0, marketIndirim: 0, gulleTasarruf: 0   // ekonomi: savaş gücü sayılmaz
};
export function gucHesapla(stat) {
  let g = 0;
  for (const [k, v] of Object.entries(stat || {})) g += (GUC_AGIRLIK[k] || 0) * v;
  return Math.round(g * 100) / 100;
}

export const STAT_ETIKET = {
  hasarYuzde: ['Top Hasarı', '%'], hpYuzde: ['Gövde Canı', '%'], hasarEngel: ['Hasar Önleme', '%'],
  dolumYuzde: ['Dolum Hızı', '%'], dolumMs: ['Dolum Süresi', '-ms'], canCalma: ['Can Çalma', '%'],
  kritikSans: ['Kritik Şansı', '%'], kritikHasarYuzde: ['Kritik Hasar', '%'],
  hizYuzde: ['Seyir Hızı', '%'], donusYuzde: ['Dönüş Hızı', '%'],
  tamirYuzde: ['Tamir Gücü', '%'], menzilEk: ['Atış Menzili', ' m'], altinYuzde: ['Altın Ganimeti', '%'],
  inciXpYuzde: ['İnci ve XP', '%'], xpYuzde: ['XP Kazancı', '%'], inciYuzde: ['İnci Kazancı', '%'],
  marketIndirim: ['Market İndirimi', '%'], gulleTasarruf: ['Gülle Tasarrufu', '%'],
  topIsabetEk: ['İsabet Olasılığı', '%'], zirhDelme: ['Zırh Delme', '%'], zirh: ['Zırh', '%'],
  kacinmaEk: ['Manevra Kaçınma', '%'], rakipIsabetDusur: ['Rakip İsabeti', '-%'],
  aileHasar: ['NPC Hasarı', '%']
};
export function statYazi(stat) {
  return Object.entries(stat)
    .filter(([k, v]) => v && k !== 'ekBordaSol' && k !== 'ekBordaSag')
    .map(([k, v]) => {
      const [ad, b] = STAT_ETIKET[k] || [k, ''];
      const s = +(+v).toFixed(2);
      if (b === '-%') return `${ad} -%${s}`;
      if (b === '-ms') return `${ad} -${s} ms`;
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
export const BASLANGIC_ORAN = { S: 1.5, A: 8.5, B: 25, C: 65 }; // kart başına yüzde (6 kartta S çıkma şansı ~%8.7 — gerçek nadirlik)
export const BASLANGIC_KART_SAYISI = 6;
export const YENIDEN_CEKIM_INCI = 750;                          // ilki ücretsiz
export const S_KART_TAVAN = 7;                                  // hiçbir S kartı %7'yi geçmez

// ik: varliklar.js içindeki KART_IKON anahtarı (görsel kararı orada)
export const KARTLAR = [
  { id: 'kanli_hasat',    k: 'S', ad: 'Kanlı Hasat',    ik: 'can',     stat: { canCalma: 7 },         soz: 'Her gülle karşı gövdeden kan çeker.' },
  { id: 'barut_lordu',    k: 'S', ad: 'Barut Lordu',    ik: 'hasar',   stat: { hasarYuzde: 7 },       soz: 'Barutun dilini bilen, gemiyi tek salvoda böler.' },
  { id: 'firtina_kanadi', k: 'S', ad: 'Fırtına Kanadı', ik: 'hiz',     stat: { hizYuzde: 7 },         soz: 'Rüzgâr onun yelkenine kendiliğinden döner.' },
  { id: 'demir_govde',    k: 'S', ad: 'Demir Gövde',    ik: 'can',     stat: { hasarEngel: 7 },       soz: 'Gülleler gövdesinden sekip denize düşer.' },
  { id: 'obsidyen_delici',k: 'S', ad: 'Obsidyen Delici',ik: 'hasar',   stat: { zirhDelme: 6 },        soz: 'En kalın elit zırhı bile kâğıt gibi yarar.' },

  { id: 'kalafat_piri',   k: 'A', ad: 'Kalafat Piri',   ik: 'can',     stat: { tamirYuzde: 10 },      soz: 'Delik açılmadan kapatılır.' },
  { id: 'keskin_goz',     k: 'A', ad: 'Keskin Göz',     ik: 'kritik',  stat: { kritikSans: 6 },       soz: 'Direğin zayıf yerini uzaktan görür.' },
  { id: 'kizil_darbe',    k: 'A', ad: 'Kızıl Darbe',    ik: 'kritik',  stat: { kritikHasarYuzde: 14 },soz: 'İsabet ettiği yerde iz kalır.' },
  { id: 'uzun_namlu',     k: 'A', ad: 'Uzun Namlu',     ik: 'hasar',   stat: { menzilEk: 6 },         soz: 'Düşman yaklaşmadan ilk salvo gider.' },
  { id: 'mese_omurga',    k: 'A', ad: 'Meşe Omurga',    ik: 'can',     stat: { hpYuzde: 8 },          soz: 'Yüz yıllık meşeden kaburga.' },
  { id: 'hizli_topcu',    k: 'A', ad: 'Hızlı Topçu',    ik: 'hasar',   stat: { dolumYuzde: 6 },       soz: 'Tayfası namluyu soğumadan doldurur.' },
  { id: 'altin_nisangah', k: 'A', ad: 'Altın Nişangâh', ik: 'kritik',  stat: { topIsabetEk: 6 },      soz: 'Dalga boyu ne olursa olsun salvoyu oturtur.' },
  { id: 'zirhli_kaplama', k: 'A', ad: 'Zırhlı Kaplama', ik: 'can',     stat: { zirh: 5 },             soz: 'Dövme çelik levhalar gövdeyi sarar.' },
  { id: 'hayalet_rota',   k: 'A', ad: 'Hayalet Rota',   ik: 'hiz',     stat: { kacinmaEk: 6 },        soz: 'Gülle düştüğünde gemi çoktan dönmüştür.' },
  { id: 'hanedan_avcisi', k: 'A', ad: 'Hanedan Avcısı', ik: 'hasar',   stat: { aileHasar: 7 },        soz: 'Denizdeki tüm NPC filoları ve bosslar ondan çekinir.' },

  { id: 'usta_dumenci',   k: 'B', ad: 'Usta Dümenci',   ik: 'hiz',     stat: { donusYuzde: 10 },      soz: 'Dar boğazda bile borda çevirir.' },
  { id: 'kalin_kaplama',  k: 'B', ad: 'Kalın Kaplama',  ik: 'can',     stat: { hasarEngel: 3 },       soz: 'Bakır levha, çift kat kalas.' },
  { id: 'altin_burun',    k: 'B', ad: 'Altın Burun',    ik: 'ekonomi', stat: { altinYuzde: 12 },      soz: 'Sandığın kokusunu dalgadan alır.' },
  { id: 'deniz_bilgesi',  k: 'B', ad: 'Deniz Bilgesi',  ik: 'ekonomi', stat: { inciXpYuzde: 10 },     soz: 'Her savaştan bir ders çıkarır.' },
  { id: 'tutumlu_topcu',  k: 'B', ad: 'Tutumlu Topçu',  ik: 'ekonomi', stat: { gulleTasarruf: 12 },   soz: 'Boşa gülle atmaz.' },
  { id: 'celik_civi',     k: 'B', ad: 'Çelik Çivi',     ik: 'hasar',   stat: { zirhDelme: 3 },        soz: 'Sertleştirilmiş gülle zırhı çatlatır.' },
  { id: 'siyrilis_ustasi',k: 'B', ad: 'Sıyrılış Ustası',ik: 'hiz',     stat: { kacinmaEk: 3.5 },      soz: 'Sert dümenle düşman nişanını bozar.' },
  { id: 'korsan_avcisi',  k: 'B', ad: 'Korsan Avcısı',  ik: 'hasar',   stat: { aileHasar: 4 },        soz: 'Korsan devriyeleri ve NPC gemilerinin korkulu rüyası.' },

  { id: 'barut_kokusu',   k: 'C', ad: 'Barut Kokusu',   ik: 'hasar',   stat: { hasarYuzde: 2.5 },     soz: 'Güvertesi hep barut kokar.' },
  { id: 'hafif_govde',    k: 'C', ad: 'Hafif Gövde',    ik: 'hiz',     stat: { hizYuzde: 4 },         soz: 'Fazla yükü limanda bırakır.' },
  { id: 'kalafatci',      k: 'C', ad: 'Kalafatçı',      ik: 'can',     stat: { tamirYuzde: 6 },       soz: 'Ziftle katran hep elinin altında.' },
  { id: 'saglam_kaburga', k: 'C', ad: 'Sağlam Kaburga', ik: 'can',     stat: { hpYuzde: 3 },          soz: 'Gıcırdar ama kırılmaz.' },
  { id: 'nisanci_ciragi', k: 'C', ad: 'Nişancı Çırağı', ik: 'kritik',  stat: { kritikSans: 2 },       soz: 'Ustasından bir iki şey kapmış.' },
  { id: 'usta_gozcu',     k: 'C', ad: 'Usta Gözcü',     ik: 'kritik',  stat: { topIsabetEk: 2.5 },    soz: 'Çanaklıktan rüzgârı ve mesafeyi ölçer.' }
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
// Faz 0 Kuralı: Gemi Kartları sistemi şimdilik devre dışıdır ("Yakında Gelecek"); savaş statlarına etki etmez.
export const GEMI_KARTLARI_AKTIF = false;

export function gemiKartStat(sinif, yuvalar) {
  if (!GEMI_KARTLARI_AKTIF) return {};
  const n = GEMI_YUVA[sinif] ?? 1;
  return statTopla(...(yuvalar || []).slice(0, n).filter(Boolean).map(id => kartBul(id)?.stat));
}

// ─────────────────────────────────────────────────────────────── Kaptan geliştirme
// Kaptan 1→30 seviye. Her seviye 1 Geliştirme Puanı verir (Sv.30 = 30 puan).
// 4 kategori altında toplam 16 yetenek (4 Hasar · 4 Gövde ve Savunma · 4 Hız ve Dönüş · 4 Ganimet Artırma).
// Her yetenek en fazla 6. seviyeye çıkar (ASAMA_MAX = 6); puan bedeli ivmeli artar: 1 → 2 → 3 → 4 → 6 → 8 puan.
export const KAPTAN_MAX_SEVIYE = 30;
export const ASAMA_MAX = 6;
export const ASAMA_PUAN_BEDEL = [1, 2, 3, 4, 6, 8];                     // sv→sv+1 için gereken puan
export const KAPTAN_TAM_GUC = 25;                                       // referans güç ölçeği (%)

export const KAPTAN_KATEGORILER = [
  { id: 'hasar',   ad: 'Hasar',            tur: 'saldiri' },
  { id: 'savunma', ad: 'Gövde ve Savunma', tur: 'savunma' },
  { id: 'hiz',     ad: 'Hız ve Dönüş',     tur: 'hiz' },
  { id: 'ganimet', ad: 'Ganimet Artırma',  tur: 'ekonomi' }
];

export const KAPTAN_ASAMALARI = [
  // 1) Hasar (4 yetenek: Dolum Hızı 6 eşit kademede -20/-40/-60/-80/-100/-120 ms!)
  { id: 'top_hasari',     kat: 'hasar',   ad: 'Top Hasarı',           alan: 'hasarYuzde',       puanBasi: 1.25 },
  { id: 'isabet_olas',    kat: 'hasar',   ad: 'İsabet Olasılığı',     alan: 'topIsabetEk',      puanBasi: 1.2 },
  { id: 'kritik_sans',    kat: 'hasar',   ad: 'Kritik Şansı',         alan: 'kritikSans',       puanBasi: 1.2 },
  { id: 'dolum_hizi',     kat: 'hasar',   ad: 'Dolum Hızı',           alan: 'dolumMs',          seviyeler: [0, 20, 40, 60, 80, 100, 120] },
  // 2) Gövde ve Savunma (4 yetenek)
  { id: 'govde_cani',     kat: 'savunma', ad: 'Gövde Canı',           alan: 'hpYuzde',          puanBasi: 1.75 },
  { id: 'hasar_onleme',   kat: 'savunma', ad: 'Hasar Önleme',         alan: 'hasarEngel',       puanBasi: 1.1 },
  { id: 'zirh',           kat: 'savunma', ad: 'Zırh',                 alan: 'zirh',             puanBasi: 1 },
  { id: 'tamir_gucu',     kat: 'savunma', ad: 'Tamir Gücü',           alan: 'tamirYuzde',       puanBasi: 2 },
  // 3) Hız ve Dönüş (4 yetenek)
  { id: 'seyir_hizi',     kat: 'hiz',     ad: 'Seyir Hızı',           alan: 'hizYuzde',         puanBasi: 1 },
  { id: 'donus_hizi',     kat: 'hiz',     ad: 'Dönüş Hızı',           alan: 'donusYuzde',       puanBasi: 1.5 },
  { id: 'manevra_kacinma',kat: 'hiz',     ad: 'Manevra Kaçınma',      alan: 'kacinmaEk',        puanBasi: 1 },
  { id: 'rakip_isabet',   kat: 'hiz',     ad: 'Rakip İsabet Düşürme', alan: 'rakipIsabetDusur', puanBasi: 1 },
  // 4) Ganimet Artırma (4 yetenek)
  { id: 'altin_ganimet',  kat: 'ganimet', ad: 'Altın Ganimeti',       alan: 'altinYuzde',       puanBasi: 2 },
  { id: 'xp_kazanci',     kat: 'ganimet', ad: 'XP Kazancı',           alan: 'xpYuzde',          puanBasi: 1.5 },
  { id: 'inci_kazanci',   kat: 'ganimet', ad: 'İnci Kazancı',         alan: 'inciYuzde',        puanBasi: 1 },
  { id: 'market_indirim', kat: 'ganimet', ad: 'Market İndirimi',      alan: 'marketIndirim',    seviyeler: [0, 0.5, 1, 2, 3, 4, 5] }
];

export function asamaDeger(a, sv) {
  const s = Math.max(0, Math.min(ASAMA_MAX, sv | 0));
  if (!a || s <= 0) return 0;
  if (Array.isArray(a.seviyeler)) return a.seviyeler[s] ?? a.seviyeler[a.seviyeler.length - 1] ?? 0;
  return Math.round((a.puanBasi || 0) * s * 100) / 100;
}
export function asamaSonrakiArtis(a, sv) {
  const s = Math.max(0, Math.min(ASAMA_MAX - 1, sv | 0));
  return Math.round((asamaDeger(a, s + 1) - asamaDeger(a, s)) * 100) / 100;
}

export const kaptanPuan = seviye => Math.max(0, Math.min(KAPTAN_MAX_SEVIYE, seviye | 0));
export const asamaSonrakiBedel = sv => (sv >= 0 && sv < ASAMA_MAX ? ASAMA_PUAN_BEDEL[sv] : null);
export const asamaHarcananPuan = sv => {
  let t = 0;
  for (let i = 0; i < Math.min(ASAMA_MAX, Math.max(0, sv | 0)); i++) t += ASAMA_PUAN_BEDEL[i];
  return t;
};
export const kaptanHarcananPuan = (dagilim) =>
  (dagilim || []).reduce((s, v) => s + asamaHarcananPuan(v), 0);

// dagilim: [16 sayı] her yeteneğin seviyesi (0..6)
export function kaptanDagilimDogrula(seviye, dagilim) {
  if (!Array.isArray(dagilim) || dagilim.length !== KAPTAN_ASAMALARI.length) return { tamam: false, hata: `Dağılım ${KAPTAN_ASAMALARI.length} yetenek olmalı.` };
  if (dagilim.some(v => !Number.isInteger(v) || v < 0 || v > ASAMA_MAX)) return { tamam: false, hata: `Bir yetenek 0–${ASAMA_MAX} seviye olabilir.` };
  if (kaptanHarcananPuan(dagilim) > kaptanPuan(seviye)) return { tamam: false, hata: 'Geliştirme puanı yetmiyor.' };
  return { tamam: true };
}
export function kaptanStat(dagilim) {
  return statTopla(...KAPTAN_ASAMALARI.map((a, i) => {
    const val = asamaDeger(a, dagilim?.[i] || 0);
    return val ? { [a.alan]: val } : null;
  }));
}
export const kaptanBosPuan = (seviye, dagilim) => Math.max(0, kaptanPuan(seviye) - kaptanHarcananPuan(dagilim));

// Kaptan Mühürleri (3 kalıcı yemin yuvası — dünya turunun 3 durağıyla açılır; shared/ozellikler.js 3-yuva yapısıyla uyumlu)
// 1. Yuva: Açılış (Santorini · Aurelia Marina)
// 2. Yuva: Donmuş Kuzey (Magnus Eisenbart — ileride açılacak)
// 3. Yuva: Unutulmuşların Adası (Amiral Rodrigo — ileride açılacak)
export const KAPTAN_MUHUR_YUVA = 3;
export const KAPTAN_MUHUR_TANIM = [
  { no: 1, ad: 'Açılış Mührü',    yer: 'Santorini',            rehber: 'Aurelia Marina',   acik: true },
  { no: 2, ad: 'Kuzey Mührü',     yer: 'Donmuş Kuzey',         rehber: 'Magnus Eisenbart', acik: false },
  { no: 3, ad: 'Unutulmuşlar Mührü', yer: 'Unutulmuşların Adası', rehber: 'Amiral Rodrigo',   acik: false }
];
export function kaptanMuhurStat(muhurler) {
  return statTopla(...(muhurler || []).slice(0, KAPTAN_MUHUR_YUVA).filter(Boolean).map(id => kartBul(id)?.stat));
}

// ─────────────────────────────────────────────────────────────── Kara Bakır Kazanı
// Ekonomi dengesi (1 İnci = 100 Altın, 1 karıştırma = 40 İnci = 4.000 Altın değer):
// · Toplam beklenen getiri (EV) = 41,81 İnci / 40 İnci → +%4,53 net kâr (maks. +%7 tavanının altında!).
// · İnci Top (800 İnci, yalnızca seviyesiz 1. Sv): %3,5 → 28,00 İnci EV.
// · Diğer 7 kalem (toplar, gülleler, barut, mayın, altın): %96,5 → 13,81 İnci EV.
// · Sarf & Altın kalemleri her çekişte baz miktarının -%20 ile +%35 arasında rastgele dalgalanır.
export const KAZAN_INCI = 40;        // anahtar yoksa karıştırma başına İnci bedeli
export const KAZAN_GARANTI = 0;      // saf olasılık (toplam kâr oranını %7 üzerine taşımaz)

export const KAZAN_TABLO = [
  { t: 'inci_top',    ad: 'İnci Top',      alt: 'Seviyesiz (Temel)',   miktar: 1,    baz: 1,    min: 1,    max: 1,    adim: 1,  p: 3.5,  kademe: 'S', renk: '#68d4ee' },
  { t: 'altin_top',   ad: 'Altın Top',     alt: 'Savaş Topu',          miktar: 1,    baz: 1.30, min: 1,    max: 2,    adim: 1,  ustSans: 0.30, p: 7.5,  kademe: 'A', renk: '#f0c878' },
  { t: 'demir_top',   ad: 'Demir Top',     alt: 'Başlangıç Topu',      miktar: 4,    baz: 4.5,  min: 4,    max: 5,    adim: 1,  ustSans: 0.50, p: 9.0,  kademe: 'B', renk: '#cbd5e1' },
  { t: 'kar_gulle',   ad: 'Kar Güllesi',   alt: '+%8 Hasar · Yavaşlat',miktar: 400,  baz: 400,  min: 320,  max: 540,  adim: 5,  p: 18.0, kademe: 'B', renk: '#8ceeff' },
  { t: 'demir_gulle', ad: 'Demir Gülle',   alt: 'Standart Mühimmat',   miktar: 600,  baz: 600,  min: 480,  max: 810,  adim: 10, p: 22.0, kademe: 'C', renk: '#d8c298' },
  { t: 'barut',       ad: 'Kara Barut',    alt: '+%6 Salvo Hasarı',    miktar: 400,  baz: 400,  min: 320,  max: 540,  adim: 5,  p: 15.0, kademe: 'C', renk: '#ffb866' },
  { t: 'mayin',       ad: 'Deniz Mayını',  alt: 'Alan Patlaması',      miktar: 40,   baz: 40,   min: 32,   max: 54,   adim: 1,  p: 10.0, kademe: 'C', renk: '#ff9468' },
  { t: 'altin',       ad: 'Altın Hazinesi',alt: 'Korsan Altını',       miktar: 2000, baz: 2000, min: 1600, max: 2700, adim: 50, p: 15.0, kademe: 'C', renk: '#e6c95a' }
];
export const KAZAN_ODUL_BY_ID = Object.fromEntries(KAZAN_TABLO.map(o => [o.t, o]));

function kazanMiktarCek(o, rnd) {
  if (o.min === o.max) return o.min;
  if (typeof o.ustSans === 'number') return rnd() < o.ustSans ? o.max : o.min;
  const adim = o.adim || 1;
  const ham = o.min + rnd() * (o.max - o.min);
  const yuvar = Math.round(ham / adim) * adim;
  return Math.max(o.min, Math.min(o.max, yuvar));
}

// Döner: { t, ad, alt, miktar, farkYuzde, kademe, renk, sayac }
export function kazanKaristir(sayac = 0, rnd = Math.random) {
  let r = rnd() * 100;
  let secilen = KAZAN_TABLO[KAZAN_TABLO.length - 1];
  for (const o of KAZAN_TABLO) {
    if ((r -= o.p) < 0) { secilen = o; break; }
  }
  const miktar = kazanMiktarCek(secilen, rnd);
  const farkYuzde = secilen.min !== secilen.max && secilen.baz > 0
    ? Math.round(((miktar - secilen.baz) / secilen.baz) * 100)
    : null;
  const yeniSayac = secilen.t === 'inci_top' ? 0 : (Number(sayac) || 0) + 1;
  return { ...secilen, miktar, farkYuzde, sayac: yeniSayac };
}

// ─────────────────────────────────────────────────────────────── Oyuna bağlarken tek giriş
// s.oz = statTopla(ozellikStatHesapla(eskiYuvalar), kartVeKaptanStat(...))
// Kaptan Mühür yuvaları Kaptan Geliştirme'den kaldırıldı (2026-12-13): mühür kartları stata katılmaz.
export function kartVeKaptanStat({ gemiSinif, gemiYuvalari, kaptanDagilimi }) {
  return statTopla(gemiKartStat(gemiSinif, gemiYuvalari), kaptanStat(kaptanDagilimi));
}
