// Donmuş Kuzey Fiyordu (Map 2) — Modüler İçerik, Donmuş Filo, Gece Yarısı (TSİ 00:00) Boss & Buz Tacı Sistemi
// Tüm statlar, gemi/yelken şablonları ve görevler ileride kolayca zenginleştirilebilecek şekilde tek merkezde tutulur.
// Map 2 NPC gemileri: shared/npc/kuzeyFilo.js ve shared/npc/donmusFilo.js
import { KUZEY_BOYA_BUZUL, KUZEY_FILO_AILE } from './npc/kuzeyFilo.js';
import { KUZEY_BOYA_HAYALET, DONMUS_FILO_REF, KAR_BOSS_REF, KAR_BOSS_TETIK_SAYI } from './npc/donmusFilo.js';
export { KUZEY_BOYA_BUZUL, KUZEY_BOYA_HAYALET, KUZEY_FILO_AILE, DONMUS_FILO_REF, KAR_BOSS_REF, KAR_BOSS_TETIK_SAYI };

// Map 2'ye özgü görev şablonları (ileride kolayca genişletilebilir)
export const KUZEY_GOREV_SABLON = [
  { id: 'kuzey_devriye',  tip: 'kuzey_batir', ad: '5 Kuzey Buzul Devriyesi Batır', hedef: 5, altin: 2800, xp: 900, inci: 18 },
  { id: 'kuzey_tipi',     tip: 'tipi_hayatta',ad: 'Tipi Fırtınasında Hayatta Kal', hedef: 1, altin: 3000, xp: 950, inci: 20 },
  { id: 'kuzey_hayalet',  tip: 'kuzey_muhafiz', ad: '3 Fiyort Muhafızı Batır',   hedef: 3, altin: 4400, xp: 1250, inci: 36 },
  { id: 'kuzey_buz_taci', tip: 'buz_taci',    ad: 'Buz Tacı\'nı Ele Geçir (Her Gece 00:00)', hedef: 1, altin: 6200, xp: 1650, inci: 45 }
];

// Buzul Kraliyet Tersanesi görev vericisi: Map 2 görevlerini iskelede sırayla, mühürlü emir olarak verir.
// Her harita kendi görev vericisini aynı şablonla tanımlar (ad, unvan, iskele konumu, görev başına mektup).
export const KUZEY_GOREV_VERICI = {
  id: 'magnus',
  ad: 'Magnus Eisenbart',
  kime: 'Magnus’a',
  kimden: 'Magnus’tan',
  unvan: 'Buzul Tersanesi Liman Reisi',
  imza: 'M. Eisenbart',
  konum: { x: -14, z: -588 },
  konusmaR: 150,
  hitap: 'Santorini\'den gelen kaptana,',
  mektuplar: {
    kuzey_devriye: {
      baslik: 'Fiyort Ağzındaki Kurtlar',
      metin: 'Kuzeyde kral yok, yalnız kış var. Buzul devriyeleri erzak yolumuzu kesiyor. Beşini dibe gönder; o zaman sana bu sularda kime güvenebileceğini yazarım.',
      tamam: 'Beşi de buzun altında. Limandaki tayfalar adını fısıldamaya başladı kaptan. Gel, ödülünü al.'
    },
    kuzey_tipi: {
      baslik: 'Beyaz Karanlık',
      metin: 'Tipi bastırınca pusulalar çıldırır, gözler kör olur. Kaptanlarımın yarısı o beyaz karanlıkta kayboldu. Bir tipiyi baştan sona atlat; kuzeyde ancak buna denizci derler.',
      tamam: 'Tipiden sağ çıktın. Artık sana denizci diyebilirim. Gel, ödülünü al.'
    },
    kuzey_hayalet: {
      baslik: 'Fiyordun Muhafızları',
      metin: 'Buz Tacı\'nın yolunu Fiyort Muhafızları tutuyor. Kuzeyin en ağır zırhlı devriyeleri onlar; geçen kimseyi sağ bırakmazlar. Üçünü buza göm; sonra sana tacın nerede yattığını anlatırım.',
      tamam: 'Muhafızlar artık buzun altında. Söz verdiğim gibi: tacın diğer yarısı Donmuş Filo\'nun Amiral Gemisinde, kamarada. Gel, ödülünü al.'
    },
    kuzey_buz_taci: {
      baslik: 'Buz Tacı',
      metin: 'Her gece saat kulesi on ikiyi vurduğunda Donmuş Filo\'nun Amiral Gemisi buzu kırıp çıkar, yirmi dakika sonra yine kaybolur. Tek başına gitme, yanına kaptan topla. Tacın diğer yarısı onun kamarasında. Parçalanan taç yeniden bir olsun kaptan; bu günü kırk yıldır bekliyorum.',
      tamam: 'Buz Tacı senin. Kırk yıllık bekleyişim bitti. Kuzey artık senin adını anıyor. Gel, son ödülünü al.'
    }
  },
  bitis: {
    baslik: 'Kuzeyin Dostu',
    metin: 'Verdiğim bütün emirleri yerine getirdin. Bu limanın kapısı sana her zaman açık kaptan. Şimdi rüzgâr güneyden yağmur ormanının kokusunu getiriyor. Güney Geçidi\'nden geçip Unutulmuşların Adası\'na yelken aç; Başkent Tersanesi\'nde eski dostum Amiral Rodrigo seni bekliyor.'
  }
};

// Buzul Kraliyet Tersanesi'ne özgü Elit Gemi & Özel Yelken şablonları
// (Oyuncu Map 2 — Buzul Kraliyet Tersanesi'ndeyken Tersane [B] ekranında açılır; ileride kendi JSON tasarımlarınla birebir değiştirilebilir!)
export const KUZEY_OZEL_GEMILER = [
  {
    id: 'buzkiran_firkateyn',
    kuzeyOzel: true,
    harita: 'map2',
    ad: 'Buzkıran Fırkateyn',
    sinif: 'Kuzey Tersanesi · Zırhlı Fırkateyn',
    gerekSv: 1,
    para: 'altin',
    fiyat: 26000,
    maxHp: 1320,
    zirh: 8,
    olcek: 1.18,
    govdeUzunluk: 1.16,
    solKap: 10,
    sagKap: 10,
    onKap: 4,
    toplamKap: 24,
    hizEk: 8,
    donusEk: 8,
    hasarC: 1.00,
    menzilEk: 4,
    renkKod: '#8ae8ff',
    kaliteSinif: 4,
    boya: KUZEY_BOYA_BUZUL,
    armaDna: {
      govdeTip: 'okyanus_hukumdari',
      direkTip: '3',
      kat: 2,
      kesim: 'kemer',
      yanKanat: 'ara',
      pruva: 'cift',
      tepe: 'flama',
      yelkenOlcek: 1.24,
      kavis: 1.32,
      egimDeg: 4,
      govdeUzunluk: 1.16,
      boya: KUZEY_BOYA_BUZUL
    },
    aciklama: 'Yalnızca Buzul Kraliyet Tersanesi\'nde üretilir. Buzlu fiyort suları için güçlendirilmiş pruva · 1.320 Can · 8 Zırh · 24 Top · +4m Menzil.'
  },
  {
    id: 'kuzey_imparatoru',
    kuzeyOzel: true,
    harita: 'map2',
    ad: 'Kuzey İmparatoru',
    sinif: 'Kuzey Tersanesi · Elit Buz Kalyonu',
    gerekSv: 1,
    para: 'inci',
    fiyat: 9000,
    maxHp: 2250,
    zirh: 12,
    olcek: 1.26,
    govdeUzunluk: 1.22,
    solKap: 14,
    sagKap: 14,
    onKap: 7,
    toplamKap: 35,
    hizEk: 10,
    donusEk: 10,
    hasarC: 1.00,
    menzilEk: 7,
    renkKod: '#c4f6ff',
    kaliteSinif: 5,
    boya: KUZEY_BOYA_HAYALET,
    armaDna: {
      govdeTip: 'okyanus_hukumdari',
      direkTip: '3',
      kat: 2,
      kesim: 'duz',
      yanKanat: 'tam',
      pruva: 'uclu',
      tepe: 'imparator',
      yelkenOlcek: 1.34,
      kavis: 1.38,
      egimDeg: 5,
      govdeUzunluk: 1.22,
      boya: KUZEY_BOYA_HAYALET
    },
    aciklama: 'Donmuş Kuzey Fiyordu\'nun zirve elit gemisi! Buz Tacı seferine özel ağır borda · 2.250 Can · 12 Zırh · 35 Top (14+14+7) · +%10 Hız · +7m Menzil.'
  },
  {
    id: 'buzul_fiyort_lordu',
    kuzeyOzel: true,
    bossDrop: true,
    bossKaynak: 'Buzul Fiyort Lordu (Map 2 · %66 Şans)',
    harita: 'map2',
    ad: 'Buzul Fiyort Lordu',
    sinif: 'Boss Tasarımı · Buz Grisi Zırhlı',
    gerekSv: 1,
    para: 'inci',
    fiyat: 0,
    maxHp: 2250,
    zirh: 12,
    olcek: 1.24,
    govdeUzunluk: 1.20,
    solKap: 14,
    sagKap: 14,
    onKap: 7,
    toplamKap: 35,
    hizEk: 10,
    donusEk: 10,
    hasarC: 1.00,
    menzilEk: 7,
    renkKod: '#8be8ff',
    kaliteSinif: 5,
    boya: KUZEY_BOYA_BUZUL,
    armaDna: {
      govdeTip: 'okyanus_hukumdari',
      glbGovde: { url: '/modeller3d/pirate_storm_amiral.glb', tema: 'kuzey_filo', olcek: 1.04, yOfset: 0.48 },
      direkTip: '3',
      kat: 2,
      kesim: 'duz',
      yanKanat: 'tam',
      pruva: 'uclu',
      tepe: 'imparator',
      yelkenOlcek: 1.32,
      kavis: 1.34,
      egimDeg: 4,
      govdeUzunluk: 1.20,
      boya: KUZEY_BOYA_BUZUL
    },
    aciklama: 'Satın alınamaz! Map 2\'de 25 Fiyort Muhafızı sonrası inen Sv.8 Buzul Fiyort Lordu\'nda en çok hasar ve son vuruşa %66 şansla hediye edilir · 2.250 Can · 35 Top (14+14+7) · 12 Zırh · +%10 Hız · +7m Menzil.'
  }
];

export const KUZEY_OZEL_YELKENLER = [
  {
    id: 'buzul_arma_yelken',
    kuzeyOzel: true,
    harita: 'map2',
    ad: 'Kuzey Buzul Arması',
    renk: '#d8f4ff',
    para: 'altin',
    fiyat: 3200,
    hiz: 6,
    donus: 6,
    hasarC: 1.06,
    aciklama: 'Buzul Kraliyet Tersanesi\'ne özgü ayaz dokumalı yelken (+6 Hız, +6 Dönüş, +%6 Hasar).'
  },
  {
    id: 'kuzey_isigi_yelken',
    kuzeyOzel: true,
    harita: 'map2',
    ad: 'Kuzey Işıkları İpeği',
    renk: '#78f5dc',
    para: 'inci',
    fiyat: 380,
    hiz: 10,
    donus: 9,
    hasarC: 1.10,
    aciklama: 'Aurora parıltılı nadir Kuzey yelkeni; tipi rüzgârında dahi yüksek hız korur (+10 Hız, +9 Dönüş, +%10 Hasar).'
  }
];

// TSİ (UTC+3 · Türkiye Saati) zaman yardımcıları
const TSI_OFSET_MS = 3 * 3600 * 1000;

export function tsiSaatBilgi(simdiMs = Date.now()) {
  const d = new Date(simdiMs + TSI_OFSET_MS);
  const saat = d.getUTCHours();
  const dk = d.getUTCMinutes();
  const sn = d.getUTCSeconds();
  const gunAnahtar = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  const gecenSn = saat * 3600 + dk * 60 + sn;
  const kalanGeceYarisiSn = (86400 - gecenSn) % 86400;
  // Gece yarısı penceresi: TSİ 00:00 – 00:45 arası Donmuş Filo & Amiral Boss uyanık kalabilir
  const geceYarisiPenceresi = saat === 0 && dk < 45;
  return {
    saat, dk, sn, gunAnahtar,
    kalanGeceYarisiSn,
    geceYarisiPenceresi,
    etiket: `${String(saat).padStart(2, '0')}:${String(dk).padStart(2, '0')}`
  };
}

export function sureBicimle(snToplam = 0) {
  const s = Math.max(0, Math.floor(snToplam));
  const sa = Math.floor(s / 3600);
  const dk = Math.floor((s % 3600) / 60);
  const sn = s % 60;
  return `${String(sa).padStart(2, '0')}:${String(dk).padStart(2, '0')}:${String(sn).padStart(2, '0')}`;
}
