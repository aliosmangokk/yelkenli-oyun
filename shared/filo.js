// Filo kuralları: sunucu ve istemci aynı sayıları, rütbeleri, işaretleri ve haftalık sefer kurallarını kullanır.
export const FILO_BEDEL = 30000; // Altın
export const FILO_MAX_UYE = 10;
export const FILO_MAX_SUBAY = 2; // Reis yokken başvuru onaylayıp davet atabilen Subay tavanı
export const FILO_AD_EN_AZ = 3;
export const FILO_AD_EN_COK = 20;
export const FILO_DUYURU_EN_COK = 140;
export const FILO_UYE_HASAR = 0.01; // PvE: O gün denize açılan üye başına +%1 hasar (maks +%10)
export const FILO_UYE_PVP_HASAR = 0.005; // PvP: O gün denize açılan üye başına +%0.5 hasar (maks +%5)
export const FILO_MAX_VERGI = 7; // Filo yönetimi / başkanı üyelerin altın kazancından kademeli %0–%7 vergi belirleyebilir
export const FILO_VERGI_KADEMELER = [0, 1, 2, 3, 4, 5, 6, 7];
export const FILO_ISARET_COOLDOWN_MS = 8000;
export const FILO_ISARET_SURE_MS = 18000;

export const FILO_RENKLERI = [
  ['Kızıl', '#d8392b'], ['Kor', '#ef7a26'], ['Altın', '#e2b035'], ['Zümrüt', '#2fae6b'],
  ['Turkuaz', '#27b9cf'], ['Lacivert', '#3f6fe0'], ['Mor', '#8e55d8'], ['Gümüş', '#b9c6d0']
];

export const FILO_ISARETLERI = [
  { id: 'toplan', ad: 'Toplan', ikon: '⚓', renk: '#7ee4ff', mesaj: 'Filo bu noktada toplanıyor!' },
  { id: 'boss', ad: 'Boss', ikon: '☠', renk: '#ff9c54', mesaj: 'Boss hedefte, tüm toplar desteğe!' },
  { id: 'kusatma', ad: 'Kuşatma', ikon: '🏰', renk: '#ffe078', mesaj: 'Ada kuşatması başlıyor!' },
  { id: 'yardim', ad: 'Yardım', ikon: '🆘', renk: '#ff6b5e', mesaj: 'Acil yardım çağrısı!' }
];

export const FILO_SEFER_AYAKLAR = [
  {
    id: 'ayak_map1',
    haritalar: ['map1'],
    haritaAd: 'Unutulmuşların Adası',
    ad: 'Başkent Suları Temizliği',
    aciklama: 'Unutulmuşların Adası sularında korsan / aile gemileri batır.',
    bazHedef: 8,
    odulAltin: 2500,
    odulInci: 25,
    hazineAltin: 1500
  },
  {
    id: 'ayak_map2',
    haritalar: ['map2'],
    haritaAd: 'Donmuş Kuzey',
    ad: 'Buzul Fiyordu Seferi',
    aciklama: 'Donmuş Kuzey sularında devriye veya buz gemisi batır.',
    bazHedef: 6,
    odulAltin: 3500,
    odulInci: 40,
    hazineAltin: 2000
  },
  {
    id: 'ayak_ege_ruh',
    haritalar: ['map3', 'ruh'],
    haritaAd: 'Santorini · Ruh Koyu',
    ad: 'Derin Sular & Boss Harekatı',
    aciklama: 'Santorini / Ruh Ağacı Koyu gemileri veya herhangi bir haritada Boss batır.',
    bossGecerli: true,
    bazHedef: 6,
    odulAltin: 4500,
    odulInci: 60,
    hazineAltin: 2500
  }
];

export const FILO_SEFER_BUYUK_ODUL = { altin: 10000, inci: 120, hazineAltin: 5000 };

export const FILO_KACAKCI_MALLAR = [
  {
    id: 'kacak_cephane',
    ad: 'Kaçakçı Cephane Sandığı',
    ozet: '+2.000 Demir Gülle · +1.500 Barut · +15 Mayın',
    aciklama: 'Piyasa fiyatının %40 altında tam savaş ikmali.',
    para: 'altin',
    fiyat: 3600,
    limit: 1,
    periyot: 'gun',
    gerekAda: 1,
    gerekGun: 0,
    ikonTip: 'demir'
  },
  {
    id: 'kacak_kar',
    ad: 'Kaçak Kar Güllesi Kasası',
    ozet: '+1.000 Kar Güllesi (%40 İndirimli)',
    aciklama: 'Market fiyatı 30 İnci olan Kar Güllesi ada sahiplerine özel 18 İnci.',
    para: 'inci',
    fiyat: 18,
    limit: 2,
    periyot: 'gun',
    gerekAda: 1,
    gerekGun: 0,
    ikonTip: 'kar'
  },
  {
    id: 'kacak_har',
    ad: 'Sıcak Kor Şişesi',
    ozet: 'Demirci Harı +%35 Dolar',
    aciklama: 'İnci Top yükseltme şansını hızla garantiye yaklaştırır.',
    para: 'altin',
    fiyat: 12000,
    limit: 1,
    periyot: 'gun',
    gerekAda: 1,
    gerekGun: 0,
    ikonTip: 'barut'
  },
  {
    id: 'kacak_hazine_ikmal',
    ad: 'Filo Hazine İkmali',
    ozet: '+1.000 Gülle · +500 Barut · +25 İnci',
    aciklama: 'Reis veya Subay Filo Hazinesinden açar (kişisel altın harcanmaz).',
    para: 'hazine',
    fiyat: 12000,
    limit: 1,
    periyot: 'gun',
    gerekAda: 1,
    gerekGun: 0,
    yoneticiGerek: true,
    ikonTip: 'mayin'
  },
  {
    id: 'kacak_inci_top',
    ad: 'Kaçakçı İnci Topu',
    ozet: '%100 Nadir Özellikli 1 İnci Top',
    aciklama: 'Can Çalma, Zırh Delme, Keskin Nişan veya Uzun Namlu garantili elit top.',
    para: 'inci',
    fiyat: 650,
    limit: 2,
    periyot: 'hafta',
    gerekAda: 1,
    gerekGun: 10,
    ikonTip: 'inci_top'
  },
  {
    id: 'kacak_tam_har',
    ad: 'Usta Demirci Mührü',
    ozet: 'Demirci Harı %100 GARANTİ',
    aciklama: 'Bir sonraki İnci Top dövmesini %100 kesin başarıya kilitler.',
    para: 'inci',
    fiyat: 45,
    limit: 1,
    periyot: 'hafta',
    gerekAda: 1,
    gerekGun: 10,
    ikonTip: 'inci_top'
  },
  {
    id: 'kacak_ruh_sandik',
    ad: 'Kaçakçı Kaptan Sandığı',
    ozet: '+2 Ruh Kristali · +120 İnci · +1.500 Barut',
    aciklama: '10 gündür adasını koruyan köklü filolara özel haftalık kaçak ganimet.',
    para: 'altin',
    fiyat: 24000,
    limit: 1,
    periyot: 'hafta',
    gerekAda: 1,
    gerekGun: 10,
    ikonTip: 'guverte_inci'
  },
  {
    id: 'kacak_kraliyet_kalyonu',
    ad: 'Kraliyet Savaş Kalyonu V2',
    ozet: 'Özel Filo Sancak Gemisi · 1.750 Can · 10 Zırh · 32 Top',
    aciklama: 'Adasını 10 gün kesintisiz koruyan lider filolara özel 3 katlı ağır kalyon: sert çelik kurukafa mahmuz, kubbeli köşk, 3×3 imparator armalı yelkenler.',
    para: 'inci',
    fiyat: 1500,
    limit: 1,
    periyot: 'omur',
    gemiId: 'kraliyet_kalyonu',
    gerekAda: 1,
    gerekGun: 10,
    ikonTip: 'gemi_kraliyet'
  }
];

export function filoAdaHakimiyetBilgi(filoId, filoAdalari, simdiMs = Date.now()) {
  if (!filoId || !filoAdalari || typeof filoAdalari !== 'object') {
    return { adaSayi: 0, enUzunGun: 0 };
  }
  let adaSayi = 0;
  let enUzunGun = 0;
  for (const d of Object.values(filoAdalari)) {
    if (!d || d.sahipFiloId !== filoId) continue;
    adaSayi++;
    const fetihMs = Number(d.sonFetihMs) || 0;
    const gun = fetihMs > 0 ? Math.max(0, Math.floor((simdiMs - fetihMs) / 86400000)) : 0;
    if (gun > enUzunGun) enUzunGun = gun;
  }
  return { adaSayi, enUzunGun };
}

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
export const filoDuyuruTemizle = s => String(s ?? '').replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, FILO_DUYURU_EN_COK);
export const filoRenkDogrula = r => (FILO_RENKLERI.some(([, h]) => h === r) ? r : FILO_RENKLERI[0][1]);
export const filoHasarCarpani = aktifUye => 1 + FILO_UYE_HASAR * Math.max(0, Math.min(FILO_MAX_UYE, aktifUye || 0));
export const filoPvpHasarCarpani = aktifUye => 1 + FILO_UYE_PVP_HASAR * Math.max(0, Math.min(FILO_MAX_UYE, aktifUye || 0));

export function filoSubaylarTemizle(subaylar, uyeler = [], reis = '') {
  const gecerliSet = new Set((Array.isArray(uyeler) ? uyeler : []).map(u => typeof u === 'string' ? u : u?.no).filter(Boolean));
  const sonuc = [];
  for (const no of (Array.isArray(subaylar) ? subaylar : [])) {
    const id = String(no || '');
    if (!id || id === reis || !gecerliSet.has(id) || sonuc.includes(id)) continue;
    sonuc.push(id);
    if (sonuc.length >= FILO_MAX_SUBAY) break;
  }
  return sonuc;
}

export function filoYoneticiMi(filo, uyeNo) {
  if (!filo || !uyeNo) return false;
  if (filo.reis === uyeNo) return true;
  return Array.isArray(filo.subaylar) && filo.subaylar.includes(uyeNo);
}

export function filoRutbeBul(filo, uyeNo) {
  if (!filo || !uyeNo) return 'kaptan';
  if (filo.reis === uyeNo) return 'reis';
  if (Array.isArray(filo.subaylar) && filo.subaylar.includes(uyeNo)) return 'subay';
  return 'kaptan';
}

export function filoIsaretBul(tip) {
  return FILO_ISARETLERI.find(x => x.id === tip) || FILO_ISARETLERI[0];
}

/** Pazartesi TSİ (UTC+3) 00:00 tabanlı deterministik hafta anahtarı (örn. 2026-H51) */
export function filoHaftaAnahtari(simdiMs = Date.now()) {
  const tsi = new Date(simdiMs + 3 * 3600 * 1000);
  const gun = (tsi.getUTCDay() + 6) % 7; // 0 = Pazartesi .. 6 = Pazar
  const pzt = new Date(Date.UTC(tsi.getUTCFullYear(), tsi.getUTCMonth(), tsi.getUTCDate() - gun));
  const yilBasi = new Date(Date.UTC(pzt.getUTCFullYear(), 0, 1));
  const haftaNo = Math.floor((pzt.getTime() - yilBasi.getTime()) / (7 * 86400000)) + 1;
  return `${pzt.getUTCFullYear()}-H${String(haftaNo).padStart(2, '0')}`;
}

/** Üye sayısına göre hedef ölçeği: 1–2 üye = 1×, 3–4 = 2×, 5–6 = 3×, 7–8 = 4×, 9–10 = 5× */
export function filoSeferOlcek(uyeSayi = 1) {
  return Math.max(1, Math.min(5, Math.ceil(Math.max(1, Number(uyeSayi) || 1) / 2)));
}

export function filoSeferOlustur(uyeSayi = 1, hafta = filoHaftaAnahtari()) {
  const olcek = filoSeferOlcek(uyeSayi);
  const ayaklar = {};
  for (const a of FILO_SEFER_AYAKLAR) {
    ayaklar[a.id] = {
      ilerleme: 0,
      hedef: a.bazHedef * olcek,
      bitti: false,
      alanlar: []
    };
  }
  return {
    hafta,
    olcek,
    ayaklar,
    katilimcilar: [],
    buyukAlanlar: []
  };
}

export function filoSeferTemizle(ham, uyeSayi = 1, hafta = filoHaftaAnahtari()) {
  const baz = filoSeferOlustur(uyeSayi, hafta);
  if (!ham || typeof ham !== 'object' || ham.hafta !== hafta) return baz;
  const olcek = Math.max(1, Math.min(5, Math.round(Number(ham.olcek) || baz.olcek)));
  const ayaklar = {};
  for (const a of FILO_SEFER_AYAKLAR) {
    const h = ham.ayaklar?.[a.id];
    const hedef = Math.max(a.bazHedef, Math.round(Number(h?.hedef) || a.bazHedef * olcek));
    const ilerleme = Math.max(0, Math.min(hedef, Math.round(Number(h?.ilerleme) || 0)));
    ayaklar[a.id] = {
      ilerleme,
      hedef,
      bitti: ilerleme >= hedef,
      alanlar: Array.isArray(h?.alanlar) ? [...new Set(h.alanlar.map(String))].slice(0, 20) : []
    };
  }
  return {
    hafta,
    olcek,
    ayaklar,
    katilimcilar: Array.isArray(ham.katilimcilar) ? [...new Set(ham.katilimcilar.map(String))].slice(0, 20) : [],
    buyukAlanlar: Array.isArray(ham.buyukAlanlar) ? [...new Set(ham.buyukAlanlar.map(String))].slice(0, 20) : []
  };
}

export function filoSeferHaritaUygunMu(ayakTanim, haritaId, bossMu = false) {
  if (!ayakTanim) return false;
  if (ayakTanim.bossGecerli && bossMu) return true;
  return Array.isArray(ayakTanim.haritalar) && ayakTanim.haritalar.includes(haritaId);
}

/** Boş metin = geçerli; dolu metin = oyuncuya gösterilecek hata. Temizlenmiş değerlerle çağrılır. */
export function filoBilgiHatasi(ad, kisaltma) {
  if (ad.length < FILO_AD_EN_AZ) return `Filo adı en az ${FILO_AD_EN_AZ} harf olmalı.`;
  if (!kisaltma) return 'Kısaltma için en az 1 harf yaz.';
  return '';
}
