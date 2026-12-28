// Kervan Loncası & Canlı Liman Ticaret Sistemi — Ortak Saf JS Motor (İstemci + Sunucu)
// · 4 Ana Gemi Ambar Slotu (4 / 7 / 11 / 16) + Tüm Özel Gemiler Büyük Fırkateyn ile eşit (16 Slot)
// · Yük arttıkça seyir hızı %0 → -%50 düşer
// · 3 Risk Seviyesi (Yeşil Düşük → Kehribar Orta → Kızıl Yüksek; mor yok) — TÜM TESLİMATLAR DİĞER LİMANLARA
// · Teminat Yatırma (%40 / %60 / %80): teslimde tam iade + kâr, batışta yanar
// · Kazanç, aynı sürede o haritada avlanmaya denk: Kervan Ustası (Sv.3) tam eşit, rütbeyle %60 → %125
// · Anti-sömürü: yağma değeri yanan teminatın %68'ini aşamaz, itibar yük oranına ve muhafıza göre ölçeklenir
// · NPC Lonca Kervanları: harita genelinde ticaret yaptıkça Sv.1 → Sv.5 gemi/can/ateş gücü büyütür
// · Batışta %40 ziyan, kalan %60 yük denizde EN FAZLA 3 büyük koyu ahşap küp paketine bölünür

import { HARITA_DUZENI } from './haritaDuzeni.js';
import { HARITALAR } from './haritalar.js';

export const TICARI_ITIBAR_KADEMELER = [
  { sv: 1, ad: 'Çırak Tüccar', min: 0, bonus: 0 },
  { sv: 2, ad: 'Kıyı Kaptanı', min: 100, bonus: 33 },
  { sv: 3, ad: 'Kervan Ustası', min: 300, bonus: 67 },
  { sv: 4, ad: 'Deniz Tekeli', min: 700, bonus: 87 },
  { sv: 5, ad: 'İmparatorluk Armatörü', min: 1500, bonus: 108 }
];

// Haritada doğal ticaret yaptıkça güçlenen NPC Lonca Kervanı kademeleri (Sv.1 → Sv.5)
export const NPC_KERVAN_SEVIYELER = [
  { sv: 1, ad: 'Çırak Kervan',              protoTip: 'korvet', yelken: '#dfd2b5', bayrak: '#b89a64', olcek: 0.84, maxHp: 520,  hasar: 0,   dolum: 3.0, kupAdet: 1, slotSayisi: 4,  ganimetCarpan: 0.90 },
  { sv: 2, ad: 'Kıyı Kervanı',              protoTip: 'kalyon', yelken: '#e5d4a6', bayrak: '#d4ae68', olcek: 0.92, maxHp: 840,  hasar: 28,  dolum: 2.8, kupAdet: 2, slotSayisi: 6,  ganimetCarpan: 1.05 },
  { sv: 3, ad: 'Zırhlı Kervan',             protoTip: 'kalyon', yelken: '#edd28c', bayrak: '#e8b85c', olcek: 1.00, maxHp: 1250, hasar: 52,  dolum: 2.4, kupAdet: 2, slotSayisi: 8,  ganimetCarpan: 1.25 },
  { sv: 4, ad: 'Kraliyet Kervanı',          protoTip: 'elit',   yelken: '#f5d67e', bayrak: '#f2c56b', olcek: 1.08, maxHp: 1750, hasar: 78,  dolum: 2.1, kupAdet: 3, slotSayisi: 11, ganimetCarpan: 1.45 },
  { sv: 5, ad: 'İmparatorluk Kervanı',      protoTip: 'elit',   yelken: '#ffe58f', bayrak: '#ffd052', olcek: 1.16, maxHp: 2400, hasar: 108, dolum: 1.8, kupAdet: 3, slotSayisi: 15, ganimetCarpan: 1.75 }
];

export function npcKervanSeviyeVeri(sv = 1) {
  const idx = Math.max(0, Math.min(NPC_KERVAN_SEVIYELER.length - 1, Math.floor(Number(sv) || 1) - 1));
  return NPC_KERVAN_SEVIYELER[idx];
}

export function ticariItibarBilgi(puan = 0) {
  const p = Math.max(0, Math.floor(Number(puan) || 0));
  let k = TICARI_ITIBAR_KADEMELER[0];
  for (let i = 0; i < TICARI_ITIBAR_KADEMELER.length; i++) {
    if (p >= TICARI_ITIBAR_KADEMELER[i].min) k = TICARI_ITIBAR_KADEMELER[i];
  }
  const sonraki = TICARI_ITIBAR_KADEMELER.find(x => x.sv === k.sv + 1) || null;
  return { ...k, puan: p, sonraki };
}

export function gemiAmbarSlotu(gemiModeliId = 'korvet') {
  if (gemiModeliId === 'korvet') return 1;
  if (gemiModeliId === 'kalyon') return 2;
  if (gemiModeliId === 'elit_gemi') return 3;
  // Büyük Fırkateyn ('elit_gemi_v2', Elit Gemi) ve tüm özel gemiler 4 kutu
  return 4;
}

export function kargoHizBilgi(doluSlot = 0, maxSlot = 4) {
  const max = Math.max(1, Number(maxSlot) || 4);
  const dolu = Math.max(0, Math.min(max, Math.floor(Number(doluSlot) || 0)));
  if (dolu <= 0) return { yavaslamaYuzde: 0, hizCarpan: 1 };
  const r = dolu / max;
  const yavaslamaYuzde = Math.min(50, Math.round(50 * Math.pow(r, 1.12)));
  return {
    yavaslamaYuzde,
    hizCarpan: +(1 - yavaslamaYuzde / 100).toFixed(3)
  };
}

export function slotSermaye(haritaId = 'map3') {
  if (haritaId === 'map2') return 440;
  if (haritaId === 'map1') return 560;
  if (haritaId === 'ruh') return 620;
  return 320; // map3 (1. Durak · Santorini)
}

// Oyuncu sözleşmesinde bir kutunun değeri: limanın av kazancıyla orantılı (Santorini 830). NPC kervan ganimeti slotSermaye'de kalır.
const YUK_DEGERI = {
  map3: 830, map2: 1600, endulus: 2400, map1: 2900, misir: 2900, afrika: 3300, karayip: 3600, cam: 3800,
  muson: 4000, kanada: 4500, baharat: 4700, cin: 4800, sibirya: 4900, japonya: 5300, avustralya: 6200
};
export const yukDegeri = haritaId => YUK_DEGERI[haritaId] || YUK_DEGERI.map3;

// Teminat Yatırma: mal değerinin riske göre belirli oranı (%40 / %60 / %80)
// rota: uzun yol hem daha çok kazandırır hem daha büyük teminat ister (kayıp/kazanç oranı aynı kalır)
export function teminatHesapla(malDegeri = 0, risk = 'dusuk', rota = 1) {
  const d = Math.max(0, Number(malDegeri) || 0);
  const oran = risk === 'dusuk' ? 0.40 : risk === 'orta' ? 0.60 : 0.80;
  return {
    oranYuzde: Math.round(oran * 100),
    tutar: Math.max(60, Math.round(d * oran * rota))
  };
}

// Anti-sömürü yağma tavanı: denizde kalan %60 kutunun toplam karaborsa değeri, yanan teminatın %68'ini ASLA geçemez
export function yagmaSlotDegeri(teminatTutar = 0, toplamSlot = 1, haritaId = 'map3', npcCarpan = 1) {
  const slot = Math.max(1, Number(toplamSlot) || 1);
  if (teminatTutar > 0) {
    return Math.max(45, Math.round((teminatTutar * 0.68) / Math.max(1, Math.round(slot * 0.60))));
  }
  return Math.round(slotSermaye(haritaId) * 0.34 * Math.max(0.8, Math.min(1.8, Number(npcCarpan) || 1)));
}

export function arzTalepCarpan(stok = 50) {
  const s = Math.max(10, Math.min(90, Number(stok) || 50));
  return +(1.28 - ((s - 10) / 80) * 0.53).toFixed(2); // 0.75× (Doygun) ↔ 1.28× (Yüksek Talep)
}

export function arzTalepDurum(stok = 50) {
  const s = Math.max(10, Math.min(90, Number(stok) || 50));
  if (s <= 32) return { ad: 'Yüksek Talep', sinif: 'kitlik', carpan: arzTalepCarpan(s) };
  if (s >= 68) return { ad: 'Doygun Pazar', sinif: 'doygun', carpan: arzTalepCarpan(s) };
  return { ad: 'Normal Pazar', sinif: '', carpan: arzTalepCarpan(s) };
}

// Muhafız kiralanınca ve ambar yarı-boş çıkılınca ticari itibar orantılı ayarlanır (tam ambar = %100 itibar)
export function korumaItibarHesapla(bazItibar = 6, korumaTipi = 'yok', doluSlot = 0, maxSlot = 0, adet = 1) {
  const baz = Math.max(1, Math.round(Number(bazItibar) || 1));
  const yukOran = (doluSlot > 0 && maxSlot > 0) ? Math.max(0.25, Math.min(1, doluSlot / maxSlot)) : 1;
  const iki = adet >= 2; // ikinci muhafız itibardan biraz daha yer
  const dususYuzde = korumaTipi === 'altin' ? (iki ? 40 : 25) : korumaTipi === 'inci' ? (iki ? 65 : 45) : 0;
  const korC = 1 - dususYuzde / 100;
  return {
    itibar: Math.max(1, Math.round(baz * yukOran * korC)),
    dususYuzde,
    yukOranYuzde: Math.round(yukOran * 100)
  };
}

// Başarısız sefer (batma, iptal, yükü denize atma) o seferin itibar kazancından çeyrek fazlasını götürür.
// Kazanç zaten riske, yüke ve muhafıza göre ölçekli olduğu için kayıp da zorlukla birlikte büyür.
export const seferItibarKaybi = odul => Math.ceil(Math.max(0, odul) * 1.25);

export function batisPaketleriHesapla(doluSlot = 0) {
  const dolu = Math.max(0, Math.floor(Number(doluSlot) || 0));
  if (dolu <= 0) return { ziyan: 0, sacilan: 0, kutuSayi: 0, paketler: [] };
  const ziyan = Math.max(1, Math.round(dolu * 0.40));
  const sacilan = Math.max(0, dolu - ziyan);
  if (sacilan <= 0) return { ziyan, sacilan: 0, kutuSayi: 0, paketler: [] };
  const kutuSayi = Math.min(3, sacilan === 1 ? 1 : sacilan <= 5 ? 2 : 3); // Denizde MAKS 3 büyük küp
  const paketler = [];
  let kalan = sacilan;
  for (let i = 0; i < kutuSayi; i++) {
    const pay = Math.ceil(kalan / (kutuSayi - i));
    paketler.push(pay);
    kalan -= pay;
  }
  return { ziyan, sacilan, kutuSayi, paketler };
}

export function korumaFiyatHesapla(malDegeri = 0, doluSlot = 1, risk = 'dusuk', adet = 1) {
  const s = Math.max(0, Number(malDegeri) || 0);
  const d = Math.max(1, Number(doluSlot) || 1);
  const gemiAdet = adet >= 2 ? 2 : 1;
  const altinOran = risk === 'dusuk' ? 0.08 : risk === 'orta' ? 0.14 : 0.20;
  const inciC = risk === 'dusuk' ? 0.75 : risk === 'orta' ? 1.15 : 1.55;
  return {
    gemiAdet,
    altin: Math.round(s * altinOran) * gemiAdet,
    inci: Math.max(5, Math.min(32, Math.round((3 + d * 0.95) * inciC))) * gemiAdet
  };
}

// Harita içi dış noktalar: NPC Lonca Kervanları devriye rotaları ve yağma bozdurma iskeleleri için
export const TICARET_ISKELELERI = {
  map3: [
    { id: 'm3_dogu', ad: 'Doğu İskelesi', x: 505, z: -365, r: 72, risk: 'dusuk' },
    { id: 'm3_bati', ad: 'Batı Hisarı',   x: -435, z: 125, r: 72, risk: 'orta' }
  ],
  map2: [
    { id: 'm2_dogu', ad: 'Doğu İskelesi', x: 470, z: -285, r: 68, risk: 'dusuk' },
    { id: 'm2_bati', ad: 'Batı İskelesi', x: -470, z: 365, r: 68, risk: 'orta' }
  ],
  map1: [
    { id: 'm1_dogu', ad: 'Doğu İskelesi', x: 340, z: -470, r: 72, risk: 'dusuk' },
    { id: 'm1_bati', ad: 'Güney İskelesi', x: 185, z: -130, r: 72, risk: 'orta' }
  ],
  ruh: []
};

// Her limanın kendi mitolojisine özel teklif havuzu — TÜM TESLİMATLAR DİĞER BAŞKENT LİMANLARINA (rastgele 5 teklif)
export const TICARET_TEKLIFLERI = {
  map3: {
    durakNo: 1, baslik: 'Santorini Kervan Loncası', kaynakAd: 'Santorini',
    teklifler: [
      { id: 's_sedef',   ikon: 's_sedef',   risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Poseidon Sedefi',      hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Amazon', bazKar: 0.22, itibar: 5 },
      { id: 's_nektar',  ikon: 's_nektar',  risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Olimpos Nektarı',      hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Amazon', bazKar: 0.24, itibar: 6 },
      { id: 's_apollon', ikon: 's_apollon', risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Apollon Külçesi',      hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Amazon', bazKar: 0.26, itibar: 7 },
      { id: 's_athena',  ikon: 's_athena',  risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Athena Zırh Parçası',  hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.42, itibar: 12 },
      { id: 's_medusa',  ikon: 's_medusa',  risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Medusa Yılan Taşı',    hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.45, itibar: 13 },
      { id: 's_kaldera', ikon: 's_kaldera', risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Kaldera Ateş Özü',     hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.40, itibar: 11 },
      { id: 's_ipek',    ikon: 's_ipek',    risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Kraliyet İpeği',       hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.78, itibar: 21 },
      { id: 's_muhur',   ikon: 's_muhur',   risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Poseidon Mührü',       hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.84, itibar: 23 }
    ]
  },
  map2: {
    durakNo: 2, baslik: 'Donmuş Kuzey Kervan Loncası', kaynakAd: 'Donmuş Kuzey',
    teklifler: [
      { id: 'k_run',      ikon: 'k_run',      risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Runik Buz Taşı',    hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Amazon', bazKar: 0.22, itibar: 5 },
      { id: 'k_kehribar', ikon: 'k_kehribar', risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Kuzey Kehribarı',   hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Amazon', bazKar: 0.24, itibar: 6 },
      { id: 'k_celik',    ikon: 'k_celik',    risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Fiyort Çeliği',     hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Amazon', bazKar: 0.26, itibar: 7 },
      { id: 'k_ymir',     ikon: 'k_ymir',     risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Ymir Buz Özü',      hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.42, itibar: 12 },
      { id: 'k_kurk',     ikon: 'k_kurk',     risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Valkür Kürkü',      hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.45, itibar: 13 },
      { id: 'k_kraken',   ikon: 'k_kraken',   risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Kraken Mürekkebi',  hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.40, itibar: 11 },
      { id: 'k_odin',     ikon: 'k_odin',     risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Odin Kuzgun Mührü', hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.78, itibar: 21 },
      { id: 'k_aurora',   ikon: 'k_aurora',   risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Aurora Kristali',   hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.84, itibar: 23 }
    ]
  },
  map1: {
    durakNo: 3, baslik: 'Amazon Kervan Loncası', kaynakAd: 'Amazon',
    teklifler: [
      { id: 'u_obsidyen', ikon: 'u_obsidyen', risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Aztek Obsidyeni',         hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.22, itibar: 5 },
      { id: 'u_tutsu',    ikon: 'u_tutsu',    risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Tapınak Tütsüsü',         hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.24, itibar: 6 },
      { id: 'u_dokuma',   ikon: 'u_dokuma',   risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'İnka Dokuması',           hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.26, itibar: 7 },
      { id: 'u_zumrut',   ikon: 'u_zumrut',   risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Quetzal Zümrüdü',         hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.42, itibar: 12 },
      { id: 'u_gunes',    ikon: 'u_gunes',    risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Güneş Kurbanı Altını',    hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.45, itibar: 13 },
      { id: 'u_lanet',    ikon: 'u_lanet',    risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Lanetli Şişe Özü',        hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.40, itibar: 11 },
      { id: 'u_eldorado', ikon: 'u_eldorado', risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'El Dorado Külçesi',       hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.78, itibar: 21 },
      { id: 'u_tac',      ikon: 'u_tac',      risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Kayıp İmparatorluk Tacı', hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.84, itibar: 23 }
    ]
  }
};

// ---- 15 haritalık dünya: sefer riski uzaklığa göre (1 deniz düşük, 2 deniz orta, 3+ yüksek) ----
export const DENIZ_ADI = {
  karayip: 'Karayip', endulus: 'Endülüs', map3: 'Santorini', baharat: 'Baharat Denizi', cin: 'Doğu Çin',
  kanada: 'Kanada', cam: 'Niflheim', map2: 'Donmuş Kuzey', sibirya: 'Sibirya', japonya: 'Japonya',
  map1: 'Amazon', afrika: 'Batı Afrika', misir: 'Mısır', muson: 'Muson Adaları', avustralya: 'Avustralya'
};
const HARITA_KARE = Object.fromEntries(HARITA_DUZENI.flatMap((sira, r) => sira.map((id, c) => [id, [c, r]])));

// Kaç deniz ötede (yalnız kenardan geçilir, çapraz yok). Ruh Koyu ve Abis kervanın dışındadır: ne liman ne hedef.
export function denizUzakligi(a, b) {
  if (a === b) return 0;
  const x = HARITA_KARE[a], y = HARITA_KARE[b];
  return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]);
}
const uzaklikRiski = d => (d === 1 ? 'dusuk' : d === 2 ? 'orta' : 'yuksek');

// Kazanç yolda geçen süreye göre ölçeklenir: limandan limana uzun rota daha çok, kısa rota daha az öder
const ROTA_ORT = { dusuk: 1810, orta: 2890, yuksek: 5040 }; // o riskteki rotaların ortalama mesafesi
function limanYeri(h) {
  const [c, r] = HARITA_KARE[h], l = HARITALAR[h].liman, x = l.x ?? l.baslangic.x, z = l.z ?? l.baslangic.z;
  return [c * HARITALAR[h].yaricap * 2 + x, r * HARITALAR[h].yaricap * 2 + z];
}
export function rotaCarpani(a, b, risk = 'dusuk') {
  const [ax, az] = limanYeri(a), [bx, bz] = limanYeri(b);
  return Math.max(0.6, Math.min(1.5, Math.hypot(ax - bx, az - bz) / ROTA_ORT[risk]));
}

// Yeni limanların malları "Ad:ikon". Sıra: 3 düşük, 3 orta, 2 yüksek
const YENI_LIMAN_MALLARI = {
  karayip: ['Şeker Romu:s_nektar', 'Resif İncisi:s_sedef', 'Yelken Bezi:u_dokuma', 'Korsan Barutu:s_kaldera', 'Fırtına Pusulası:k_run', 'Batık Dublonu:u_eldorado', 'Kaptan Mührü:s_muhur', 'Lanetli Hazine:u_tac'],
  endulus: ['Zeytinyağı Küpü:s_nektar', 'Kurtuba Tütsüsü:u_tutsu', 'Gırnata İpeği:s_ipek', 'Toledo Çeliği:k_celik', 'Safran Kesesi:u_gunes', 'Mozaik Çini:k_run', 'Altın Kule Külçesi:s_apollon', 'Halife Mührü:s_muhur'],
  baharat: ['Zencefil Küpü:s_nektar', 'Tarçın Balyası:s_kaldera', 'Sandal Ağacı Özü:u_tutsu', 'Hint Dokuması:u_dokuma', 'Kehribar Reçinesi:k_kehribar', 'Hürmüz İncisi:s_sedef', 'Yakut Sandığı:s_muhur', 'Sultan Tacı:u_tac'],
  cin: ['Yeşil Çay Sandığı:s_nektar', 'Porselen Vazo:s_sedef', 'Çin İpeği:s_ipek', 'Yeşim Heykeli:u_zumrut', 'Havai Fişek Barutu:s_kaldera', 'Ejder Tütsüsü:u_tutsu', 'İmparator Mührü:s_muhur', 'Ejder İncisi:k_aurora'],
  japonya: ['Kiraz Çiçeği Özü:s_nektar', 'Pirinç Kâğıdı:u_dokuma', 'Kimono İpeği:s_ipek', 'Samuray Çeliği:k_celik', 'Lake Kutu:u_obsidyen', 'Tapınak Zırhı:s_athena', 'Gece İncisi:k_aurora', 'Şogun Mührü:s_muhur'],
  cam: ['Çam Reçinesi:k_kehribar', 'Bal Likörü:s_nektar', 'Tilki Kürkü:k_kurk', 'Rün Tableti:k_run', 'Savaş Baltası:k_celik', 'Kuzgun Tılsımı:k_odin', 'Buz Yüreği:k_ymir', 'Jarl Tacı:u_tac'],
  sibirya: ['Samur Kürkü:k_kurk', 'Huş Balı:s_nektar', 'Kutup Amberi:k_kehribar', 'Gök Demiri:k_celik', 'Mamut Oyması:k_run', 'Şaman Tılsımı:k_odin', 'Buz Elması:k_aurora', 'Çar Mührü:s_muhur'],
  kanada: ['Akçaağaç Şurubu:s_nektar', 'Kunduz Kürkü:k_kurk', 'Somon Fıçısı:s_sedef', 'Battaniye Balyası:u_dokuma', 'Irmak Altını:u_gunes', 'Totem Oyması:s_medusa', 'Kuzey Safiri:k_aurora', 'Şef Mührü:s_muhur'],
  afrika: ['Kakao Çuvalı:s_nektar', 'Kola Cevizi:k_kehribar', 'Boyalı Kumaş:u_dokuma', 'Baobab Yağı:s_sedef', 'Kaya Tuzu:k_ymir', 'Tunç Kalkan:s_athena', 'Kral Altını:u_eldorado', 'Ata Maskesi:s_medusa'],
  misir: ['Papirüs Tomarı:u_dokuma', 'Lotus Yağı:s_nektar', 'Mür Reçinesi:u_tutsu', 'Lacivert Taşı:k_aurora', 'Skarabe Taşı:u_zumrut', 'Bronz Ayna:s_athena', 'Firavun Altını:u_eldorado', 'Firavun Tacı:u_tac'],
  muson: ['Yasemin Özü:s_nektar', 'Hindistan Cevizi:k_kehribar', 'Batik Kumaşı:u_dokuma', 'Muson İncisi:s_sedef', 'Kaplan Gözü:u_gunes', 'Tik Oyması:s_medusa', 'Tapınak Zümrüdü:u_zumrut', 'Raca Tacı:u_tac'],
  avustralya: ['Okaliptüs Yağı:s_nektar', 'Kızıl Mercan:s_sedef', 'Yün Balyası:k_kurk', 'Demir Cevheri:k_celik', 'Kızıl Toprak Özü:s_kaldera', 'Opal Taşı:k_aurora', 'Altın Damarı:s_apollon', 'Yıldız Opali:s_muhur']
};
const MAL_KADEME = [['dusuk', 0.22, 5], ['dusuk', 0.24, 6], ['dusuk', 0.26, 7], ['orta', 0.42, 12], ['orta', 0.45, 13], ['orta', 0.40, 11], ['yuksek', 0.78, 21], ['yuksek', 0.84, 23]];
const RISK_AD = { dusuk: 'Düşük Risk', orta: 'Orta Risk', yuksek: 'Yüksek Risk' };
for (const [hid, mallar] of Object.entries(YENI_LIMAN_MALLARI)) {
  TICARET_TEKLIFLERI[hid] = {
    baslik: `${DENIZ_ADI[hid]} Kervan Loncası`, kaynakAd: DENIZ_ADI[hid],
    teklifler: mallar.map((m, i) => {
      const [mal, ikon] = m.split(':'), [risk, bazKar, itibar] = MAL_KADEME[i];
      return { id: `${hid}_${i}`, ikon, risk, riskAd: RISK_AD[risk], mal, hedefTur: 'liman', bazKar, itibar };
    })
  };
}

// Her 3 risk seviyesinden en az 1 garanti edecek şekilde havuzdan rastgele 5 teklif seç
export function rastgeleTekliflerSec(haritaId = 'map3', adet = 5) {
  const bolge = TICARET_TEKLIFLERI[haritaId] || TICARET_TEKLIFLERI.map3;
  const havuz = bolge.teklifler.slice();
  const karistir = arr => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  };
  const dusuk = karistir(havuz.filter(t => t.risk === 'dusuk'));
  const orta = karistir(havuz.filter(t => t.risk === 'orta'));
  const yuksek = karistir(havuz.filter(t => t.risk === 'yuksek'));
  const secilen = [];
  if (dusuk.length) secilen.push(dusuk.pop());
  if (orta.length) secilen.push(orta.pop());
  if (yuksek.length) secilen.push(yuksek.pop());
  const kalan = karistir([...dusuk, ...orta, ...yuksek]);
  while (secilen.length < adet && kalan.length) secilen.push(kalan.pop());
  const sira = { dusuk: 0, orta: 1, yuksek: 2 };
  secilen.sort((a, b) => (sira[a.risk] - sira[b.risk]));
  // Her limanda hedef, riskin gerektirdiği uzaklıktaki denizlerden seçilir
  return secilen.map(t => {
    const aday = Object.keys(DENIZ_ADI).filter(h => h !== haritaId && uzaklikRiski(denizUzakligi(haritaId, h)) === t.risk);
    const h = aday[Math.floor(Math.random() * aday.length)];
    const rota = rotaCarpani(haritaId, h, t.risk);
    return { ...t, bazKar: +(t.bazKar * rota).toFixed(2), rota, hedefHarita: h, hedefId: `${h}_liman`, hedefAd: DENIZ_ADI[h] };
  });
}

// İnci primi: Kervan Ustası'nda 4 kutuyla 7 / 12 / 23; kâr gibi rütbe ve rota süresiyle büyür
const INCI_USTA = { dusuk: 7, orta: 12, yuksek: 23 };
export const seferInciOdulu = (risk, kutu = 1, bonus = 0, rota = 1) =>
  Math.max(1, Math.round((INCI_USTA[risk] || INCI_USTA.dusuk) * Math.max(1, Math.min(4, kutu)) / 4 * (1 + bonus / 100) / 1.67 * rota));

export function ticaretVarsayilan() {
  return {
    itibar: 0,
    tamamlanan: 0,
    aktifSefer: null,
    stoklar: {}
  };
}

export function ticaretVeriTemizle(ham) {
  const v = ticaretVarsayilan();
  if (!ham || typeof ham !== 'object') return v;
  v.itibar = Math.max(0, Math.floor(Number(ham.itibar) || 0));
  v.tamamlanan = Math.max(0, Math.floor(Number(ham.tamamlanan) || 0));
  if (ham.stoklar && typeof ham.stoklar === 'object') {
    for (const [k, s] of Object.entries(ham.stoklar)) {
      v.stoklar[k] = Math.max(10, Math.min(90, Math.round(Number(s) || 50)));
    }
  }
  if (ham.aktifSefer && typeof ham.aktifSefer === 'object' && Number(ham.aktifSefer.dolu) > 0) {
    const sf = { ...ham.aktifSefer, dolu: Math.max(1, Math.floor(Number(ham.aktifSefer.dolu) || 1)) };
    if (sf.teminat === undefined) sf.teminat = teminatHesapla(sf.sermaye || 0, sf.risk).tutar;
    v.aktifSefer = sf;
  }
  return v;
}
