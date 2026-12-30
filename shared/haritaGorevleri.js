// Haritaya özel görev zincirleri: Santorini, Kuzey, Unutulmuşlar ve Ruh dışındaki 12 harita (o dördü kendi dosyalarında).
// Görev türleri (hepsi haritanın kendi ailesine karşı; sancak gemisi istenmez, 12 dakikada bir doğar):
//   filo_<rol>   ailenin o roldeki gemisini batır (shared/npc → kademeler[].rol)
//   filo_hasar   aile gemilerine toplam hasar ver            filo_kritik  yalnız kritik vuruşların hasarı sayılır
//   filo_seri    `sure` saniye içinde `hedef` gemi batır     filo_saglam  can yarının üstündeyken batırılan gemi sayılır
//   gecit        haritanın köprüsünün altından geç (`nokta`: kanalın ortası)
// Hiçbir görev kaybedilmez: süre dolunca yalnız eskiyen batırma düşer.
// Ödül: göreve giden gemilerin kendi altınının %72'si; şartlı görevde %75-115. Ölçüyü `npm run check` denetler.
const gorev = (harita, no, tip, hedef, ad, altin, xp, inci, ek) => ({ id: `${harita}_gorev_${no}`, tip, ad, hedef, altin, xp, inci, ...ek });
const gecit = (harita, no, x, z, ad, altin, xp, inci) => gorev(harita, no, 'gecit', 1, ad, altin, xp, inci, { nokta: [x, z] });
const seri = (harita, no, hedef, dk, ad, altin, xp, inci) => gorev(harita, no, 'filo_seri', hedef, ad, altin, xp, inci, { sure: dk * 60 });

export const GECIT_YARICAP = 16;   // kanal yaklaşık 25 m geniş
export const SAGLAM_CAN_ORANI = .5; // filo_saglam: batırma anında canın en az bu kadarı durmalı

// Görev adının altında, yalnız sıradaki görevde görünen kısa açıklama
const IPUCU = {
  filo_hasar: 'Haritanın filosuna verdiğin her hasar sayılır, sancak gemisi dahil.',
  filo_kritik: 'Yalnız kritik vuruşların hasarı sayılır. Yarım menzile gir, kritik şansın artar.',
  filo_seri: 'Süre ilk batırmayla başlar. Yetişmezse yalnız en eski batırma düşer.',
  filo_saglam: 'Canın yarının altındayken batırdığın gemi sayılmaz. Önce tamir ol.',
  gecit: 'Yön ve mesafe soldaki görev kartında.'
};
export const gorevIpucu = g => IPUCU[g?.tip] || '';

// Süreli seri: penceresi dolan batırmalar düşer
export const seriTaze = (g, simdi = Date.now()) => (g.anlar || []).filter(t => simdi - t < g.sure * 1000);

// Yazılış sırası zorluk sırası değildir; harita güçleri docs/agent-v2/40-npc-aileleri.md içinde
export const HARITA_GOREVLERI = {
  endulus: { aile: 'herkul_sutunlari', gorevler: [
    gorev('endulus', 1, 'filo_akinci', 5, 'Altın Elma: 5 Altın Elma Korsanı Batır', 4000, 850, 25),
    gecit('endulus', 2, 537, -445, 'İki Yaka: Kemerli Boğaz\'ın Altından Geç', 1000, 350, 30),
    gorev('endulus', 3, 'filo_agir', 2, 'Yüz Başlı Ladon: 2 Ladon Kalyonu Batır', 4500, 500, 35),
    seri('endulus', 4, 4, 6, 'Boğazı Aç: 6 Dakikada 4 Gemi Batır', 5000, 1050, 40),
    gorev('endulus', 5, 'filo_hasar', 6500, 'Dünyanın Ucu: Filoya 6.500 Hasar Ver', 13000, 1900, 55)
  ] },
  misir: { aile: 'apofis_filosu', gorevler: [
    gecit('misir', 1, -20, -410, 'Nil Yolu: Dev Kapı\'nın Altından Geç', 1000, 250, 30),
    gorev('misir', 2, 'filo_hasar', 2500, 'Güneşi İten: Filoya 2.500 Hasar Ver', 5000, 750, 35),
    gorev('misir', 3, 'filo_agir', 2, 'Yürek Yiyen: 2 Ammit Kalyonu Batır', 4500, 650, 40),
    gorev('misir', 4, 'filo_saglam', 6, 'Kalbin Tartısı: Canın Yarıdan Fazlayken 6 Gemi Batır', 6000, 1050, 45),
    gorev('misir', 5, 'filo_muhafiz', 6, 'Güneş Kayığı: 6 Sobek Kadırgası Batır', 7500, 1250, 60)
  ] },
  afrika: { aile: 'anansi_kardesligi', gorevler: [
    gorev('afrika', 1, 'filo_akinci', 6, 'Ağın Ucu: 6 Anansi Korsanı Batır', 5500, 800, 35),
    gecit('afrika', 2, -23, -435, 'Altın Yolu: Toron Köprüsü\'nün Altından Geç', 1300, 250, 40),
    gorev('afrika', 3, 'filo_kritik', 1500, 'Zayıf Düğüm: Kritik Vuruşla 1.500 Hasar Ver', 5500, 700, 45),
    seri('afrika', 4, 5, 8, 'Ağı Yırt: 8 Dakikada 5 Gemi Batır', 7000, 1100, 55),
    gorev('afrika', 5, 'filo_hasar', 7500, 'Masalın Sonu: Filoya 7.500 Hasar Ver', 13000, 1950, 70)
  ] },
  cam: { aile: 'sis_kurtlari', gorevler: [
    gorev('cam', 1, 'filo_hasar', 3500, 'Sisteki Fenerler: Filoya 3.500 Hasar Ver', 6000, 600, 40),
    gorev('cam', 2, 'filo_kritik', 2000, 'Rün Kıran: Kritik Vuruşla 2.000 Hasar Ver', 7000, 650, 45),
    gorev('cam', 3, 'filo_agir', 2, 'Zinciri Kopan: 2 Garm Zırhlısı Batır', 8500, 800, 55),
    seri('cam', 4, 5, 8, 'Sürü Dağılıyor: 8 Dakikada 5 Gemi Batır', 10000, 1100, 65),
    gorev('cam', 5, 'filo_muhafiz', 6, 'Fiyordun Kapısı: 6 Stav Muhafızı Batır', 15500, 1450, 85)
  ] },
  sibirya: { aile: 'mamut_disi', gorevler: [
    gecit('sibirya', 1, 437, -452, 'Buz Kapısı: Taş Kemerin Altından Geç', 2000, 300, 45),
    gorev('sibirya', 2, 'filo_akinci', 5, 'İlk Ayaz: 5 Ateş Kuşu Akıncısı Batır', 7000, 750, 50),
    gorev('sibirya', 3, 'filo_hasar', 7500, 'Buzun Altındaki Dişler: Filoya 7.500 Hasar Ver', 12000, 1150, 60),
    gorev('sibirya', 4, 'filo_saglam', 6, 'Yalnız Avcı: Canın Yarıdan Fazlayken 6 Gemi Batır', 11000, 1150, 70),
    gorev('sibirya', 5, 'filo_muhafiz', 6, 'Ayaz Dede: 6 Morozko Buzkıranı Batır', 17500, 1450, 95)
  ] },
  baharat: { aile: 'altin_kervan', gorevler: [
    gorev('baharat', 1, 'filo_akinci', 5, 'Kervanın Kalkanı: 5 Sinbad Levendi Batır', 4000, 650, 50),
    gorev('baharat', 2, 'filo_hazine', 2, 'Kaçan Hazine: 2 Karun Hazine Gemisi Batır', 3500, 450, 55),
    gorev('baharat', 3, 'filo_saglam', 5, 'Boğaz Bekçisi: Canın Yarıdan Fazlayken 5 Gemi Batır', 5500, 850, 65),
    gorev('baharat', 4, 'filo_kritik', 1500, 'Simurg\'un Kanadı: Kritik Vuruşla 1.500 Hasar Ver', 6000, 1050, 75),
    gorev('baharat', 5, 'filo_hasar', 5000, 'Boğaz Bizim: Filoya 5.000 Hasar Ver', 9500, 1650, 100)
  ] },
  kanada: { aile: 'lanetli_kurkculer', gorevler: [
    seri('kanada', 1, 4, 6, 'Dolunay Sürüsü: 6 Dakikada 4 Gemi Batır', 11500, 850, 55),
    gecit('kanada', 2, 130, -240, 'Kürk Yolu: Kapalı Köprü\'nün Altından Geç', 2500, 250, 60),
    gorev('kanada', 3, 'filo_agir', 2, 'Doymayan Açlık: 2 Wendigo Yağmacısı Batır', 11500, 900, 70),
    gorev('kanada', 4, 'filo_kritik', 4500, 'Gümüş Gülle: Kritik Vuruşla 4.500 Hasar Ver', 14500, 1050, 85),
    gorev('kanada', 5, 'filo_hasar', 15500, 'Lanet Bozulur: Filoya 15.500 Hasar Ver', 24000, 1900, 110)
  ] },
  karayip: { aile: 'kara_fener', gorevler: [
    gorev('karayip', 1, 'filo_yem', 4, 'Sahte Işık: 4 Yaralı Denizkızı Batır', 3000, 500, 55),
    gorev('karayip', 2, 'filo_kritik', 1000, 'Sirenleri Sustur: Kritik Vuruşla 1.000 Hasar Ver', 3500, 750, 65),
    gorev('karayip', 3, 'filo_agir', 2, 'Girdabın Ağzı: 2 Karibdis Zırhlısı Batır', 6000, 1000, 80),
    seri('karayip', 4, 4, 6, 'Tuzağı Boz: 6 Dakikada 4 Gemi Batır', 6000, 1150, 90),
    gorev('karayip', 5, 'filo_hasar', 6500, 'Kıyı Temizliği: Filoya 6.500 Hasar Ver', 11500, 2100, 120)
  ] },
  muson: { aile: 'muson_kaplanlari', gorevler: [
    gorev('muson', 1, 'filo_kritik', 1500, 'Dalgalı Hançer: Kritik Vuruşla 1.500 Hasar Ver', 5500, 850, 65),
    gecit('muson', 2, 237, -516, 'Dar Geçitler: Yaşayan Kök Köprü\'nün Altından Geç', 1400, 300, 75),
    gorev('muson', 3, 'filo_agir', 2, 'Yağmurun Yılanı: 2 Naga Zırhlısı Batır', 5500, 1000, 85),
    seri('muson', 4, 5, 8, 'Kaplan Avı: 8 Dakikada 5 Gemi Batır', 8000, 1300, 100),
    gorev('muson', 5, 'filo_muhafiz', 6, 'Yüzen Pazarın Yolu: 6 Barong Kalyonu Batır', 9000, 1850, 130)
  ] },
  cin: { aile: 'yesim_nobet', gorevler: [
    gorev('cin', 1, 'filo_akinci', 5, 'Davulun Sesi: 5 Jiao Akıncısı Batır', 7500, 950, 70),
    gorev('cin', 2, 'filo_hasar', 5500, 'Taş Kaplumbağa: Filoya 5.500 Hasar Ver', 9000, 1150, 80),
    gorev('cin', 3, 'filo_agir', 2, 'Kunpeng\'in Gölgesi: 2 Kunpeng Kalyonu Batır', 10000, 1200, 95),
    seri('cin', 4, 5, 8, 'Sabah Nöbeti: 8 Dakikada 5 Gemi Batır', 11500, 1500, 110),
    gorev('cin', 5, 'filo_kritik', 4000, 'Yeşim Kapı: Kritik Vuruşla 4.000 Hasar Ver', 13500, 1700, 145)
  ] },
  japonya: { aile: 'dokuz_kuyruk', gorevler: [
    gecit('japonya', 1, 424, -463, 'Kiraz Denizi: Beş Kemer Boğazı\'nın Altından Geç', 2500, 400, 80),
    gorev('japonya', 2, 'filo_kritik', 3000, 'Tilki Ateşi: Kritik Vuruşla 3.000 Hasar Ver', 9500, 950, 90),
    gorev('japonya', 3, 'filo_agir', 2, 'Sekiz Başlı Orochi: 2 Orochi Kalyonu Batır', 12500, 1250, 105),
    gorev('japonya', 4, 'filo_saglam', 7, 'Geçidin Bekçisi: Canın Yarıdan Fazlayken 7 Gemi Batır', 16500, 1800, 125),
    gorev('japonya', 5, 'filo_hasar', 17000, 'Klanın Hesabı: Filoya 17.000 Hasar Ver', 25000, 2600, 160)
  ] },
  avustralya: { aile: 'guneyin_disleri', gorevler: [
    gorev('avustralya', 1, 'filo_saglam', 5, 'Resifin Üstünde: Canın Yarıdan Fazlayken 5 Gemi Batır', 11000, 1350, 85),
    gecit('avustralya', 2, 489, -512, 'Kızıl Sütunlar: Doğal Kemerin Altından Geç', 2500, 400, 100),
    gorev('avustralya', 3, 'filo_agir', 2, 'Bataklığın Sesi: 2 Bunyip Kalyonu Batır', 11000, 1300, 120),
    seri('avustralya', 4, 5, 8, 'Bilinmeyen Güney: 8 Dakikada 5 Gemi Batır', 14000, 1650, 135),
    gorev('avustralya', 5, 'filo_hasar', 15500, 'Dünyanın Öbür Ucu: Filoya 15.500 Hasar Ver', 24500, 2950, 180)
  ] }
};
