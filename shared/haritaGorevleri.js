// Haritaya özel görev zincirleri: Santorini, Kuzey, Unutulmuşlar ve Ruh dışındaki 12 harita (o dördü kendi dosyalarında).
// Zincir: akıncı → bekçi → ağır gemi → büyük av → son görev. Sancak gemisi istenmez (12 dakikada bir doğar).
// tip 'filo_<rol>': ailenin o roldeki gemisi (shared/npc → kademeler[].rol); 'filo_batir': ailenin herhangi bir gemisi.
// Görev altını, o gemileri batırınca zaten kazanılan altının yaklaşık %72'sidir; avlanmak hep değerli kalır.
const gorev = (harita, no, rol, hedef, ad, altin, xp, inci) => ({ id: `${harita}_gorev_${no}`, tip: `filo_${rol}`, ad, hedef, altin, xp, inci });

// Kolaydan zora
export const HARITA_GOREVLERI = {
  endulus: { aile: 'herkul_sutunlari', gorevler: [
    gorev('endulus', 1, 'akinci', 5, 'Altın Elma: 5 Hesperia Batır', 5000, 850, 25),
    gorev('endulus', 2, 'muhafiz', 4, 'İki Sütun: 4 Kalpe Batır', 6000, 800, 30),
    gorev('endulus', 3, 'agir', 2, 'Yüz Başlı Ladon: 2 Ladon Batır', 6500, 500, 35),
    gorev('endulus', 4, 'batir', 8, 'Boğazı Aç: 8 Herkül Sütunları Gemisi Batır', 9000, 1450, 40),
    gorev('endulus', 5, 'muhafiz', 6, 'Dünyanın Ucu: 6 Kalpe Batır', 10000, 1200, 55)
  ] },
  misir: { aile: 'apofis_filosu', gorevler: [
    gorev('misir', 1, 'akinci', 5, 'Güneşi İten: 5 Skarabe Batır', 6000, 700, 30),
    gorev('misir', 2, 'muhafiz', 3, 'Timsahın Payı: 3 Sobek Batır', 7500, 650, 35),
    gorev('misir', 3, 'agir', 2, 'Yürek Yiyen: 2 Ammit Batır', 8500, 650, 40),
    gorev('misir', 4, 'batir', 8, 'Nil Ağzında Temizlik: 8 Apofis Gemisi Batır', 12000, 1300, 45),
    gorev('misir', 5, 'muhafiz', 5, 'Güneş Kayığı: 5 Sobek Batır', 13500, 1050, 60)
  ] },
  afrika: { aile: 'anansi_kardesligi', gorevler: [
    gorev('afrika', 1, 'akinci', 6, 'Ağın Ucu: 6 Ağ Ören Batır', 8000, 800, 35),
    gorev('afrika', 2, 'muhafiz', 3, 'Nehrin Ejderi: 3 Ninki Nanka Batır', 8500, 700, 40),
    gorev('afrika', 3, 'agir', 2, 'Ormanın Gölgesi: 2 Sasabonsam Batır', 9500, 700, 45),
    gorev('afrika', 4, 'batir', 8, 'Ağı Yırt: 8 Anansi Gemisi Batır', 13500, 1300, 55),
    gorev('afrika', 5, 'muhafiz', 5, 'Altın Yolu: 5 Ninki Nanka Batır', 15500, 1150, 70)
  ] },
  cam: { aile: 'sis_kurtlari', gorevler: [
    gorev('cam', 1, 'akinci', 4, 'Sisteki Fenerler: 4 Sköll veya Hati Batır', 6500, 550, 40),
    gorev('cam', 2, 'muhafiz', 3, 'Rün Kıran: 3 Stav Muhafızı Batır', 9500, 700, 45),
    gorev('cam', 3, 'agir', 2, 'Zinciri Kopan: 2 Garm Batır', 11000, 800, 55),
    gorev('cam', 4, 'akinci', 8, 'Sürü Dağılıyor: 8 Sköll veya Hati Batır', 12000, 1100, 65),
    gorev('cam', 5, 'muhafiz', 5, 'Fiyordun Kapısı: 5 Stav Muhafızı Batır', 17500, 1200, 85)
  ] },
  sibirya: { aile: 'mamut_disi', gorevler: [
    gorev('sibirya', 1, 'akinci', 4, 'İlk Ayaz: 4 Samur Batır', 7500, 600, 45),
    gorev('sibirya', 2, 'muhafiz', 3, 'Ayaz Dede: 3 Morozko Batır', 10000, 750, 50),
    gorev('sibirya', 3, 'agir', 2, 'Buzun Altındaki Dişler: 2 Mamut Batır', 12500, 850, 60),
    gorev('sibirya', 4, 'batir', 8, 'Yalnız Avcılar: 8 Mamut Dişi Gemisi Batır', 19500, 1600, 70),
    gorev('sibirya', 5, 'muhafiz', 5, 'Buz Kapısı: 5 Morozko Batır', 20000, 1250, 95)
  ] },
  baharat: { aile: 'altin_kervan', gorevler: [
    gorev('baharat', 1, 'akinci', 5, 'Kervanın Kalkanı: 5 Sambuk Batır', 8500, 650, 50),
    gorev('baharat', 2, 'hazine', 2, 'Kaçan Hazine: 2 Bağla Batır', 9000, 450, 55),
    gorev('baharat', 3, 'muhafiz', 3, 'Boğaz Bekçileri: 3 Gurab Batır', 10500, 750, 65),
    gorev('baharat', 4, 'agir', 2, 'Simurg\'un Kanadı: 2 Simurg Batır', 11000, 800, 75),
    gorev('baharat', 5, 'muhafiz', 5, 'Boğaz Bizim: 5 Gurab Batır', 19000, 1250, 100)
  ] },
  kanada: { aile: 'lanetli_kurkculer', gorevler: [
    gorev('kanada', 1, 'akinci', 6, 'Dolunay Sürüsü: 6 Loup-Garou Batır', 11000, 800, 55),
    gorev('kanada', 2, 'muhafiz', 3, 'Ormanın Devi: 3 Sasquatch Batır', 11500, 850, 60),
    gorev('kanada', 3, 'agir', 2, 'Doymayan Açlık: 2 Wendigo Batır', 13000, 900, 70),
    gorev('kanada', 4, 'batir', 8, 'Kürk Yolu: 8 Lanetli Kürkçü Gemisi Batır', 19000, 1450, 85),
    gorev('kanada', 5, 'muhafiz', 5, 'Lanet Bozulur: 5 Sasquatch Batır', 21500, 1400, 110)
  ] },
  karayip: { aile: 'kara_fener', gorevler: [
    gorev('karayip', 1, 'yem', 4, 'Sahte Işık: 4 Yaralı Brik Batır', 7000, 500, 55),
    gorev('karayip', 2, 'akinci', 6, 'Sirenleri Sustur: 6 Siren Şalopası Batır', 14500, 1100, 65),
    gorev('karayip', 3, 'muhafiz', 3, 'Yağmacının Payı: 3 Enkaz Kalyonu Batır', 15000, 950, 80),
    gorev('karayip', 4, 'agir', 2, 'Girdabın Ağzı: 2 Karibdis Batır', 15500, 1000, 90),
    gorev('karayip', 5, 'muhafiz', 5, 'Kıyı Temizliği: 5 Enkaz Kalyonu Batır', 24000, 1550, 120)
  ] },
  muson: { aile: 'muson_kaplanlari', gorevler: [
    gorev('muson', 1, 'akinci', 5, 'Dalgalı Hançer: 5 Kris Batır', 10500, 800, 65),
    gorev('muson', 2, 'muhafiz', 3, 'Dar Geçitler: 3 Makara Batır', 12500, 900, 75),
    gorev('muson', 3, 'agir', 2, 'Yağmurun Yılanı: 2 Naga Batır', 14000, 1000, 85),
    gorev('muson', 4, 'batir', 8, 'Kaplan Avı: 8 Muson Kaplanı Gemisi Batır', 21000, 1650, 100),
    gorev('muson', 5, 'muhafiz', 5, 'Yüzen Pazarın Yolu: 5 Makara Batır', 23500, 1550, 130)
  ] },
  cin: { aile: 'yesim_nobet', gorevler: [
    gorev('cin', 1, 'akinci', 5, 'Davulun Sesi: 5 Jiao Cunku Batır', 12500, 950, 70),
    gorev('cin', 2, 'muhafiz', 3, 'Taş Kaplumbağa: 3 Bixi Kulesi Batır', 15500, 1100, 80),
    gorev('cin', 3, 'agir', 2, 'Kunpeng\'in Gölgesi: 2 Kunpeng Batır', 17000, 1200, 95),
    gorev('cin', 4, 'akinci', 8, 'Sabah Nöbeti: 8 Jiao Cunku Batır', 19000, 1500, 110),
    gorev('cin', 5, 'muhafiz', 5, 'Yeşim Kapı: 5 Bixi Kulesi Batır', 29000, 1850, 145)
  ] },
  japonya: { aile: 'dokuz_kuyruk', gorevler: [
    gorev('japonya', 1, 'akinci', 5, 'Tilki Ateşi: 5 Kitsune Batır', 13500, 1000, 80),
    gorev('japonya', 2, 'muhafiz', 3, 'Geçidin Bekçisi: 3 Oni Batır', 17000, 1200, 90),
    gorev('japonya', 3, 'agir', 2, 'Sekiz Başlı Orochi: 2 Orochi Batır', 18500, 1250, 105),
    gorev('japonya', 4, 'batir', 8, 'Klanın Hesabı: 8 Dokuz Kuyruk Gemisi Batır', 27500, 2100, 125),
    gorev('japonya', 5, 'muhafiz', 5, 'Kiraz Denizi: 5 Oni Batır', 31500, 2000, 160)
  ] },
  avustralya: { aile: 'guneyin_disleri', gorevler: [
    gorev('avustralya', 1, 'akinci', 5, 'Resifin Üstünde: 5 Vatoz Batır', 14500, 1050, 85),
    gorev('avustralya', 2, 'muhafiz', 3, 'Pusudaki Diş: 3 Tuzlu Diş Batır', 18000, 1250, 100),
    gorev('avustralya', 3, 'agir', 2, 'Bataklığın Sesi: 2 Bunyip Batır', 19500, 1300, 120),
    gorev('avustralya', 4, 'batir', 8, 'Bilinmeyen Güney: 8 Güneyin Dişleri Gemisi Batır', 32500, 2500, 135),
    gorev('avustralya', 5, 'muhafiz', 5, 'Dünyanın Öbür Ucu: 5 Tuzlu Diş Batır', 33000, 2050, 180)
  ] }
};
