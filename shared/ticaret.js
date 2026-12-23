// Kervan Loncası & Canlı Liman Ticaret Sistemi — Ortak Saf JS Motor (İstemci + Sunucu)
// · 4 Ana Gemi Ambar Slotu (4 / 7 / 11 / 16) + Tüm Özel Gemiler Büyük Fırkateyn ile eşit (16 Slot)
// · Yük arttıkça seyir hızı %0 → -%50 düşer
// · 3 Risk Seviyesi (Yeşil Düşük → Kehribar Orta → Kızıl Yüksek; mor yok) — TÜM TESLİMATLAR DİĞER LİMANLARA
// · Teminat Yatırma (%30 / %40 / %50): teslimde tam iade + kâr, batışta yanar
// · Anti-sömürü: yağma değeri yanan teminatın %68'ini aşamaz, itibar yük oranına ve muhafıza göre ölçeklenir
// · NPC Lonca Kervanları: harita genelinde ticaret yaptıkça Sv.1 → Sv.5 gemi/can/ateş gücü büyütür
// · Batışta %40 ziyan, kalan %60 yük denizde EN FAZLA 3 büyük koyu ahşap küp paketine bölünür

export const TICARI_ITIBAR_KADEMELER = [
  { sv: 1, ad: 'Çırak Tüccar', min: 0, bonus: 0 },
  { sv: 2, ad: 'Kıyı Kaptanı', min: 100, bonus: 5 },
  { sv: 3, ad: 'Kervan Ustası', min: 300, bonus: 10 },
  { sv: 4, ad: 'Deniz Tekeli', min: 700, bonus: 17 },
  { sv: 5, ad: 'İmparatorluk Armatörü', min: 1500, bonus: 25 }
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

// Teminat Yatırma: mal değerinin riske göre belirli oranı (%30 / %40 / %50)
export function teminatHesapla(malDegeri = 0, risk = 'dusuk') {
  const d = Math.max(0, Number(malDegeri) || 0);
  const oran = risk === 'dusuk' ? 0.30 : risk === 'orta' ? 0.40 : 0.50;
  return {
    oranYuzde: Math.round(oran * 100),
    tutar: Math.max(60, Math.round(d * oran))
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
    { id: 'm2_dogu', ad: 'Doğu İskelesi', x: 255, z: -175, r: 68, risk: 'dusuk' },
    { id: 'm2_bati', ad: 'Batı İskelesi', x: -215, z: 255, r: 68, risk: 'orta' }
  ],
  map1: [
    { id: 'm1_dogu', ad: 'Doğu İskelesi', x: 425, z: -495, r: 72, risk: 'dusuk' },
    { id: 'm1_bati', ad: 'Güney İskelesi', x: 195, z: -165, r: 72, risk: 'orta' }
  ],
  ruh: []
};

// Her limanın kendi mitolojisine özel teklif havuzu — TÜM TESLİMATLAR DİĞER BAŞKENT LİMANLARINA (rastgele 5 teklif)
export const TICARET_TEKLIFLERI = {
  map3: {
    durakNo: 1, baslik: 'Santorini Kervan Loncası', kaynakAd: 'Santorini',
    teklifler: [
      { id: 's_sedef',   ikon: 's_sedef',   risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Poseidon Sedefi',      hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Unutulmuşlar', bazKar: 0.22, itibar: 10 },
      { id: 's_nektar',  ikon: 's_nektar',  risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Olimpos Nektarı',      hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Unutulmuşlar', bazKar: 0.24, itibar: 11 },
      { id: 's_apollon', ikon: 's_apollon', risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Apollon Külçesi',      hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Unutulmuşlar', bazKar: 0.26, itibar: 12 },
      { id: 's_athena',  ikon: 's_athena',  risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Athena Zırh Parçası',  hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.42, itibar: 22 },
      { id: 's_medusa',  ikon: 's_medusa',  risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Medusa Yılan Taşı',    hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.45, itibar: 24 },
      { id: 's_kaldera', ikon: 's_kaldera', risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Kaldera Ateş Özü',     hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.40, itibar: 20 },
      { id: 's_ipek',    ikon: 's_ipek',    risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Kraliyet İpeği',       hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.70, itibar: 40 },
      { id: 's_muhur',   ikon: 's_muhur',   risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Poseidon Mührü',       hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.76, itibar: 44 }
    ]
  },
  map2: {
    durakNo: 2, baslik: 'Donmuş Kuzey Kervan Loncası', kaynakAd: 'Donmuş Kuzey',
    teklifler: [
      { id: 'k_run',      ikon: 'k_run',      risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Runik Buz Taşı',    hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Unutulmuşlar', bazKar: 0.22, itibar: 10 },
      { id: 'k_kehribar', ikon: 'k_kehribar', risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Kuzey Kehribarı',   hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Unutulmuşlar', bazKar: 0.24, itibar: 11 },
      { id: 'k_celik',    ikon: 'k_celik',    risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Fiyort Çeliği',     hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Unutulmuşlar', bazKar: 0.26, itibar: 12 },
      { id: 'k_ymir',     ikon: 'k_ymir',     risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Ymir Buz Özü',      hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.42, itibar: 22 },
      { id: 'k_kurk',     ikon: 'k_kurk',     risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Valkür Kürkü',      hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.45, itibar: 24 },
      { id: 'k_kraken',   ikon: 'k_kraken',   risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Kraken Mürekkebi',  hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.40, itibar: 20 },
      { id: 'k_odin',     ikon: 'k_odin',     risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Odin Kuzgun Mührü', hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.72, itibar: 40 },
      { id: 'k_aurora',   ikon: 'k_aurora',   risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Aurora Kristali',   hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.78, itibar: 44 }
    ]
  },
  map1: {
    durakNo: 3, baslik: 'Unutulmuşlar Kervan Loncası', kaynakAd: 'Unutulmuşlar',
    teklifler: [
      { id: 'u_obsidyen', ikon: 'u_obsidyen', risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Aztek Obsidyeni',         hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.22, itibar: 10 },
      { id: 'u_tutsu',    ikon: 'u_tutsu',    risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Tapınak Tütsüsü',         hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.24, itibar: 11 },
      { id: 'u_dokuma',   ikon: 'u_dokuma',   risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'İnka Dokuması',           hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.26, itibar: 12 },
      { id: 'u_zumrut',   ikon: 'u_zumrut',   risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Quetzal Zümrüdü',         hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.42, itibar: 22 },
      { id: 'u_gunes',    ikon: 'u_gunes',    risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Güneş Kurbanı Altını',    hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.45, itibar: 24 },
      { id: 'u_lanet',    ikon: 'u_lanet',    risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Lanetli Şişe Özü',        hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.40, itibar: 20 },
      { id: 'u_eldorado', ikon: 'u_eldorado', risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'El Dorado Külçesi',       hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.72, itibar: 40 },
      { id: 'u_tac',      ikon: 'u_tac',      risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Kayıp İmparatorluk Tacı', hedefTur: 'liman', hedefHarita: 'ruh',  hedefId: 'ruh_liman',  hedefAd: 'Ruh Koyu',     bazKar: 0.78, itibar: 46 }
    ]
  },
  ruh: {
    durakNo: 4, baslik: 'Ruh Koyu Kervan Loncası', kaynakAd: 'Ruh Koyu',
    teklifler: [
      { id: 'r_nektar',  ikon: 's_nektar',  risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Kutsal Ruh Özü',       hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.26, itibar: 12 },
      { id: 'r_lanet',   ikon: 'u_lanet',   risk: 'dusuk',  riskAd: 'Düşük Risk',  mal: 'Abis Feneri Özü',      hedefTur: 'liman', hedefHarita: 'map3', hedefId: 'map3_liman', hedefAd: 'Santorini',    bazKar: 0.28, itibar: 14 },
      { id: 'r_aurora',  ikon: 'k_aurora',  risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Ruh Kristali Sandığı', hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.46, itibar: 24 },
      { id: 'r_odin',    ikon: 'k_odin',    risk: 'orta',   riskAd: 'Orta Risk',   mal: 'Kuzgun Kehaneti',      hedefTur: 'liman', hedefHarita: 'map2', hedefId: 'map2_liman', hedefAd: 'Donmuş Kuzey', bazKar: 0.48, itibar: 26 },
      { id: 'r_tac',     ikon: 'u_tac',     risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Ebedi Ruh Tacı',       hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Unutulmuşlar', bazKar: 0.76, itibar: 44 },
      { id: 'r_muhur',   ikon: 's_muhur',   risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Abis Hükümdar Mührü',  hedefTur: 'liman', hedefHarita: 'map1', hedefId: 'map1_liman', hedefAd: 'Unutulmuşlar', bazKar: 0.80, itibar: 48 }
    ]
  }
};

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
  return secilen;
}

// Zorlu (yüksek riskli) uzak seferlerin inci primi. İki muhafız ve Fırkateyn bedelinin altında kalır.
export const seferInciOdulu = (risk, kutu = 1) => (risk === 'yuksek' ? 3 + Math.max(1, Math.min(4, kutu)) : 0);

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
