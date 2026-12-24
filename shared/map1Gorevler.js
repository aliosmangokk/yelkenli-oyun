// Unutulmuşların Adası (Map 1) — 5 Adımlı Hikâye Görev Zinciri & Başkent Tersanesi Görev Vericisi
// Map 2'deki KUZEY_GOREV_SABLON / KUZEY_GOREV_VERICI ile birebir aynı veri şablonunu kullanır.

export const MAP1_GOREV_SABLON = [
  { id: 'map1_ilk_av',       tip: 'map1_batir',     ad: 'Açık Denizde 3 Korsan Gemisi Batır',            hedef: 3, altin: 3200,  xp: 1000,  inci: 20  },
  { id: 'map1_lotus_av',     tip: 'lotus_batir',    ad: 'Kara Lotus Filosundan 4 Gemi Batır',            hedef: 4, altin: 3600, xp: 1150,  inci: 24  },
  { id: 'map1_sandik',       tip: 'map1_batir',     ad: 'Açık Denizde 5 Korsan Gemisi Batır',            hedef: 5, altin: 4200, xp: 1300,  inci: 28  },
  { id: 'map1_kizilbas_av',  tip: 'kizilbas_batir', ad: 'Kara Kanlı Kızılbaşlardan 4 Gemi Batır',        hedef: 4, altin: 5200, xp: 1500,  inci: 36 },
  { id: 'map1_sancak',       tip: 'sancak_batir',   ad: 'Bir Aile Sancak Gemisi Batır (Hükümdar / Sancakbeyi)', hedef: 1, altin: 7500, xp: 2200,  inci: 55 }
];

// Başkent Tersanesi görev vericisi: Unutulmuşların Adası (Map 1) görevlerini iskelede sırayla, mühürlü emir olarak verir.
export const MAP1_GOREV_VERICI = {
  id: 'rodrigo',
  harita: 'map1',
  tema: 'map1',
  simge: '⚓',
  bolgeAd: 'UNUTULMUŞLAR GÖREVLERİ',
  limanAd: 'Başkent Tersanesi',
  kime: 'Amiral Rodrigo’ya',
  kimden: 'Amiral Rodrigo’dan',
  unvanTamam: '♛ TAKIMADA KAHRAMANI',
  ad: 'Amiral Rodrigo de Solis',
  unvan: 'Başkent Tersanesi Liman Reisi',
  imza: 'R. de Solis',
  konum: { x: -266, z: -587 },
  konusmaR: 155,
  hitap: 'Kuzeyden gelen kaptana,',
  mektuplar: {
    map1_ilk_av: {
      baslik: 'Tahtı Boş Kalan Başkent',
      metin: 'Magnus\'un mektubu senden önce vardı kaptan; kuzeyin buzlarından sağ çıkanı burada kimse hafife almaz. Son imparator tacının yarısını kuzeye kaçırdığında bu başkent tahtsız kaldı. Şimdi Kara Lotus ile Kızılbaşlar o boş taht için dövüşüyor, bizi de limana hapsettiler. Hangi bayraktan olursa olsun üç gemilerini batır.',
      tamam: 'Üçü de denizin dibini boyladı. Magnus seni az bile anlatmış kaptan. Rıhtıma yanaş, ilk ödülünü al.'
    },
    map1_lotus_av: {
      baslik: 'Kara Lotus\'un Gölgesi',
      metin: 'Batıdaki Güneş Piramidi çevresinden çıkan Kara Lotus gözcüleri ve korvetleri fırtınayı fırsat bilip liman yolumuzu kapatıyor. Dört Kara Lotus gemisini batır; taht üzerinde hak iddia eden kara yelkenlerin burada hükmü olmadığını görsünler.',
      tamam: 'Kara Lotus\'un dördü de sulara gömüldü. Batı geçidi biraz olsun nefes aldı kaptan. Gel, hakkını teslim edeyim.'
    },
    map1_sandik: {
      baslik: 'Boğazlarda Temizlik',
      metin: 'Kara Lotus geri çekilince boğazlara her bayraktan korsan doluştu. Hangi sancaktan olursa olsun beş gemi daha batır; tüccarlarımız yeniden yelken açabilsin.',
      tamam: 'Beş gemi de dipte. Boğazlar sonunda sessiz kaptan. Gel, ödülünü al.'
    },
    map1_kizilbas_av: {
      baslik: 'Kızıl Yelkenlere Karşı',
      metin: 'Doğu rasathanesinden yayılan Kara Kanlı Kızılbaşlar en zırhlı teknelerle saldırıyor. Onların hat savunmasını yarmak yürek ister. Dört Kızılbaş gemisini batır; o zaman sana hanedanların sancak gemilerinden söz ederim.',
      tamam: 'Kızılbaş zırhlıları bile önünde duramadı. Artık bu takımadada adını bilmeyen kalmadı kaptan. Gel, ödülünü al.'
    },
    map1_sancak: {
      baslik: 'Sancak Gemisinin Düşüşü',
      metin: 'İki hanedanın da başını çeken dev sancak gemileri açık denizde geziyor: Kara Lotus Hükümdarı ya da Kara Kanlı Sancakbeyi. İkisi de kendini yeni imparator sanıyor. Birini dibe göndermeden bu sular durulmaz. Toplarını hazırla ve sancak gemisini avla.',
      tamam: 'Bir sancak gemisi daha tarihe karıştı! Tayfalar iskelede senin için kadeh kaldırıyor kaptan. Gel, büyük ödülünü al.'
    }
  },
  bitis: {
    baslik: 'Tahtın Bekçisi',
    metin: 'Başkent Tersanesi\'nin bütün emirlerini eksiksiz yerine getirdin kaptan. Boş tahta kim oturacak bilmem ama onu sen bekliyorsun artık. Önünde iki yol var: Ruh Ağacı Koyu\'nda imparatorluğun batan gemileri hâlâ uyumuyor; en kuzeyde ise Niflheim\'ın sisi kaptanını arıyor. [M] haritanı aç ve seç.'
  }
};
