// Filo kuralları: sunucu ve istemci aynı sayıları, rütbeleri ve işaretleri kullanır.
export const FILO_BEDEL = 30000; // Altın
export const FILO_MAX_UYE = 30;
export const FILO_MAX_ADA = 5; // Bir filo aynı anda en fazla 5 Filo Adası tutabilir (tekel koruması)
export const FILO_MAX_MUTTEFIK = 3; // Karşılıklı onaylı en fazla 3 müttefik filo
export const FILO_MAX_DUSMAN = 200; // Sınırsız düşman ilanı (bellek güvenlik tavanı)
export const FILO_BONUS_UYE = 10; // Hasar bonusu en fazla bu kadar aktif üyeyle büyür (denge: tavan +%10 / PvP +%5)
export const FILO_MAX_SUBAY = 3; // Başkan yokken başvuru onaylayıp davet atabilen Yönetici tavanı
export const FILO_AD_EN_AZ = 3;
export const FILO_AD_EN_COK = 20;
export const FILO_DUYURU_EN_COK = 140;
export const FILO_UYE_HASAR = 0.01; // PvE: O gün denize açılan üye başına +%1 hasar (maks +%10)
export const FILO_UYE_PVP_HASAR = 0.005; // PvP: O gün denize açılan üye başına +%0.5 hasar (maks +%5)
export const FILO_MAX_VERGI = 7; // Başkan ve Yöneticiler üyelerin altın kazancından %0–%7 günlük vergi belirler
export const FILO_ORAN_KILIT_MS = 12 * 3600e3; // vergi değişince bu süre bitene kadar yeniden değiştirilemez
export const FILO_ISARET_COOLDOWN_MS = 8000;
export const FILO_ISARET_SURE_MS = 18000;

export const FILO_RENKLERI = [
  ['Kızıl', '#d8392b'], ['Kor', '#ef7a26'], ['Altın', '#e2b035'], ['Zümrüt', '#2fae6b'],
  ['Turkuaz', '#27b9cf'], ['Lacivert', '#3f6fe0'], ['Mor', '#8e55d8'], ['Gümüş', '#b9c6d0']
];

// Filo komutları: Yardım'ı her üye ister, Toplan emrini yalnız Filo Başkanı verir
export const FILO_ISARETLERI = [
  { id: 'yardim', ad: 'Yardım', ikon: '🆘', renk: '#ff6b5e', mesaj: 'Yardım istiyor!' },
  { id: 'toplan', ad: 'Toplan', ikon: '⚓', renk: '#7ee4ff', mesaj: 'Filo bu noktada toplanıyor!', baskan: true }
];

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
    ozet: '+1.000 Kar Güllesi (%82 İndirimli)',
    aciklama: 'Market fiyatı 100 İnci olan Kar Güllesi ada sahiplerine özel 18 İnci.',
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
    ad: 'Filo Kasası İkmali',
    ozet: '+1.000 Gülle · +500 Barut · +25 İnci',
    aciklama: 'Filo Başkanı veya Yönetici, Filo Kasasından açar (kişisel altın harcanmaz).',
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
    ozet: 'İndirimli 1 İnci Top',
    aciklama: 'Filo üyelerine özel haftalık indirimli İnci Top.',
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
    ad: 'Paladin',
    ozet: 'Özel Filo Sancak Gemisi · 2.250 Can · 12 Zırh · 35 Top',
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

// Verginin yeniden değiştirilebilmesine kalan süre (ms)
export const filoVergiKilidi = (f, simdi = Date.now()) => Math.min(FILO_ORAN_KILIT_MS, Math.max(0, (Number(f?.vergiZaman) || 0) + FILO_ORAN_KILIT_MS - simdi));

// Günlük üye vergisi: pay, kazanç anındaki oranla borca yazılır (birim: altının yüzde biri, küçük kazançlar kaybolmasın) ve gün (TSİ) değişince bir kez alınır.
export function filoVergiYaz(v, filoId, altin, oran, gun) {
  const eski = v?.filoId === filoId ? v : { filoId, gun, borc: 0 };
  return { ...eski, borc: eski.borc + altin * filoVergiTemizle(oran) };
}
// Cepte yetmezse olan kadarı alınır, kalanı sonraki güne kalır
export function filoVergiAl(v, cep, gun) {
  const pay = Math.min(Math.floor(v.borc / 100), Math.max(0, Math.floor(cep)));
  return { pay, kalan: { ...v, gun, borc: v.borc - pay * 100 } };
}

export const kisaltmaTemizle = s => String(s || '').normalize('NFC').replace(/[^A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû]/g, '').slice(0, 3).toLocaleUpperCase('tr-TR');
export const filoAdTemizle = s => String(s || '').normalize('NFC').replace(/[^\p{L}\p{N} '’.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, FILO_AD_EN_COK).trim();
export const filoDuyuruTemizle = s => String(s ?? '').replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, FILO_DUYURU_EN_COK);
export const filoRenkDogrula = r => (FILO_RENKLERI.some(([, h]) => h === r) ? r : FILO_RENKLERI[0][1]);
export const filoHasarCarpani = aktifUye => 1 + FILO_UYE_HASAR * Math.max(0, Math.min(FILO_BONUS_UYE, aktifUye || 0));
export const filoPvpHasarCarpani = aktifUye => 1 + FILO_UYE_PVP_HASAR * Math.max(0, Math.min(FILO_BONUS_UYE, aktifUye || 0));

export function filoSubaylarTemizle(subaylar, uyeler = [], reis = '', tavan = FILO_MAX_SUBAY) {
  const gecerliSet = new Set((Array.isArray(uyeler) ? uyeler : []).map(u => typeof u === 'string' ? u : u?.no).filter(Boolean));
  const sonuc = [];
  for (const no of (Array.isArray(subaylar) ? subaylar : [])) {
    const id = String(no || '');
    if (!id || id === reis || !gecerliSet.has(id) || sonuc.includes(id)) continue;
    sonuc.push(id);
    if (sonuc.length >= tavan) break;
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

/** Boş metin = komut verilebilir */
export function filoIsaretEngeli(filo, uyeNo, isaret) {
  return isaret?.baskan && filo?.reis !== uyeNo ? 'Toplan emrini yalnız Filo Başkanı verir.' : '';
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

/** Boş metin = geçerli; dolu metin = oyuncuya gösterilecek hata. Temizlenmiş değerlerle çağrılır. */
export function filoBilgiHatasi(ad, kisaltma) {
  if (ad.length < FILO_AD_EN_AZ) return `Filo adı en az ${FILO_AD_EN_AZ} harf olmalı.`;
  if (!kisaltma) return 'Kısaltma için en az 1 harf yaz.';
  return '';
}

// ---- Filo Diplomasisi: 3 Müttefik (karşılıklı onaylı) + Sınırsız Düşman (tek taraflı ilan) ----
export function filoIdListeTemizle(liste, kendiId = '', tavan = FILO_MAX_DUSMAN) {
  if (!Array.isArray(liste)) return [];
  const cikti = [];
  for (const ham of liste) {
    const id = typeof ham === 'string' ? ham.trim() : String(ham?.id || '').trim();
    if (!id || id === kendiId || !/^f_[a-z0-9_]{4,24}$/i.test(id) || cikti.includes(id)) continue;
    cikti.push(id);
    if (cikti.length >= tavan) break;
  }
  return cikti;
}

export function filoDiplomasiTemizle(f) {
  const kendiId = String(f?.id || '');
  const muttefikler = filoIdListeTemizle(f?.muttefikler, kendiId, FILO_MAX_MUTTEFIK);
  const dusmanlar = filoIdListeTemizle(f?.dusmanlar, kendiId, FILO_MAX_DUSMAN).filter(id => !muttefikler.includes(id));
  const muttefikGelen = filoIdListeTemizle(f?.muttefikGelen, kendiId, 25).filter(id => !muttefikler.includes(id));
  const muttefikGiden = filoIdListeTemizle(f?.muttefikGiden, kendiId, 25).filter(id => !muttefikler.includes(id));
  return { muttefikler, dusmanlar, muttefikGelen, muttefikGiden };
}

const idListedeMi = (liste, hedefId) => Array.isArray(liste) && liste.some(x => (typeof x === 'string' ? x : x?.id) === hedefId);

export function filoDostMu(filoAId, filoBId, muttefikListesi = null) {
  if (!filoAId || !filoBId) return false;
  if (filoAId === filoBId) return true;
  return idListedeMi(muttefikListesi, filoBId);
}

export function filoIliskiDurumu(benimFilo, digerFiloId, karsiDusmanListesi = null) {
  if (!benimFilo?.id || !digerFiloId) return 'tarafsiz';
  if (benimFilo.id === digerFiloId) return 'ayni';
  if (idListedeMi(benimFilo.muttefikler, digerFiloId)) return 'muttefik';
  if (idListedeMi(benimFilo.dusmanlar, digerFiloId) || idListedeMi(karsiDusmanListesi || benimFilo.karsiDusmanlar, digerFiloId)) return 'dusman';
  return 'tarafsiz';
}
