// Unutulmuşların Adası (Map 1) — 6 Adımlı Hikâye Görev Zinciri & Başkent Tersanesi Görev Vericisi
// Map 2'deki KUZEY_GOREV_SABLON / KUZEY_GOREV_VERICI ile birebir aynı veri şablonunu kullanır.

export const MAP1_GOREV_SABLON = [
  { id: 'map1_ilk_av',       tip: 'map1_batir',     ad: 'Açık Denizde 3 Korsan Gemisi Batır',            hedef: 3, altin: 900,  xp: 240,  inci: 5  },
  { id: 'map1_lotus_av',     tip: 'lotus_batir',    ad: 'Kara Lotus Filosundan 4 Gemi Batır',            hedef: 4, altin: 1500, xp: 380,  inci: 8  },
  { id: 'map1_sandik',       tip: 'sandik',         ad: 'Denizde Yüzen 3 Hazine Sandığı Topla',          hedef: 3, altin: 1200, xp: 320,  inci: 6  },
  { id: 'map1_kizilbas_av',  tip: 'kizilbas_batir', ad: 'Kara Kanlı Kızılbaşlardan 4 Gemi Batır',        hedef: 4, altin: 2100, xp: 520,  inci: 12 },
  { id: 'map1_sancak',       tip: 'sancak_batir',   ad: 'Bir Aile Sancak Gemisi Batır (Hükümdar / Sancakbeyi)', hedef: 1, altin: 3200, xp: 850,  inci: 20 },
  { id: 'map1_kuzey_harita', tip: 'harita_parca',   ad: 'Kayıp Kuzey Haritasının 2 Parçasını Topla',     hedef: 2, altin: 4500, xp: 1200, inci: 35 }
];

// Başkent Tersanesi görev vericisi: Unutulmuşların Adası (Map 1) görevlerini iskelede sırayla, mühürlü emir olarak verir.
export const MAP1_GOREV_VERICI = {
  id: 'rodrigo',
  harita: 'map1',
  tema: 'map1',
  simge: '⚓',
  bolgeAd: 'UNUTULMUŞLAR GÖREVLERİ',
  limanAd: 'Başkent Tersanesi',
  unvanTamam: '♛ TAKIMADA KAHRAMANI',
  ad: 'Amiral Rodrigo de Solis',
  unvan: 'Başkent Tersanesi Liman Reisi',
  imza: 'R. de Solis',
  konum: { x: -170, z: -376 },
  konusmaR: 155,
  hitap: 'Genç kaptana,',
  mektuplar: {
    map1_ilk_av: {
      baslik: 'Yağmur Altında İlk Sınav',
      metin: 'Unutulmuşların Adası\'na hoş geldin kaptan. Dışarıda Kara Lotus ile Kızılbaşlar boğazları paylaşıyor, tüccarlarımız limandan çıkamıyor. Açık denize açıl, hangi bayraktan olursa olsun üç korsan gemisini dibe gönder de topçuların barut kokusuna alışsın.',
      tamam: 'Üç korsan da denizin dibini boyladı. Güverteden fırtına gibi esmişsin kaptan. Rıhtıma yanaş, ilk ödülünü al.'
    },
    map1_lotus_av: {
      baslik: 'Kara Lotus\'un Gölgesi',
      metin: 'Batıdaki Güneş Piramidi çevresinden çıkan Kara Lotus gözcüleri ve korvetleri fırtınayı fırsat bilip liman yolumuzu kapatıyor. Dört Kara Lotus gemisini batır; karanlık yelkenlerinin bu sularda hükmü olmadığını görsünler.',
      tamam: 'Kara Lotus\'un dördü de sulara gömüldü. Batı geçidi biraz olsun nefes aldı kaptan. Gel, hakkını teslim edeyim.'
    },
    map1_sandik: {
      baslik: 'Batık İmparatorluğun Sandıkları',
      metin: 'Yağmur ve fırtına eski batıklardan kalma hazine sandıklarını yüzeye vuruyor. Akıntı onları Kızılbaşlara sürüklemeden denizde yüzen üç sandığı topla; içindeki altın da barut da donanmana güç katar.',
      tamam: 'Üç sandığı da kurtardın. Tersane marangozları ganimeti görünce yüzü güldü kaptan. Gel, ödülünü al.'
    },
    map1_kizilbas_av: {
      baslik: 'Kızıl Yelkenlere Karşı',
      metin: 'Doğu rasathanesinden yayılan Kara Kanlı Kızılbaşlar en zırhlı teknelerle saldırıyor. Onların hat savunmasını yarmak yürek ister. Dört Kızılbaş gemisini batır; o zaman sana kuzeye giden gizli geçitten söz ederim.',
      tamam: 'Kızılbaş zırhlıları bile önünde duramadı. Artık bu takımadada adını bilmeyen kalmadı kaptan. Gel, ödülünü al.'
    },
    map1_sancak: {
      baslik: 'Sancak Gemisinin Düşüşü',
      metin: 'İki hanedanın da başını çeken dev sancak gemileri açık denizde geziyor: Kara Lotus Hükümdarı ya da Kara Kanlı Sancakbeyi. Birini dibe göndermeden bu sular durulmaz. Toplarını hazırla ve sancak gemisini avla.',
      tamam: 'Bir sancak gemisi daha tarihe karıştı! Tayfalar iskelede senin için kadeh kaldırıyor kaptan. Gel, büyük ödülünü al.'
    },
    map1_kuzey_harita: {
      baslik: 'Kuzeye Açılan Mühür',
      metin: 'İmparatorluğun kayıp tacının diğer yarısı kuzey buzlarında yatıyor. Buz Geçidi\'ni açan haritanın iki parçası Kara Lotus Hükümdarı ile Kara Kanlı Sancakbeyi\'nde. İki parçayı da ele geçir; [M] Dünya Haritası\'ndan Donmuş Kuzey Fiyordu\'na yelken açma zamanı geldi.',
      tamam: 'Kayıp Kuzey Haritası tamamlandı! Kuzeydeki Buzul Tersanesi\'nde eski dostum Magnus Eisenbart seni bekliyor olacak kaptan. Son ödülünü al ve kuzeye açıl!'
    }
  },
  bitis: {
    baslik: 'Unutulmuşların Hakimi',
    metin: 'Başkent Tersanesi\'nin bütün emirlerini eksiksiz yerine getirdin kaptan. Bu yağmur ormanı takımadası artık senin adınla anılıyor. [M] ile Donmuş Kuzey Fiyordu\'na yelken açıp Magnus Eisenbart\'ın yeni emirlerini alabilirsin.'
  }
};
