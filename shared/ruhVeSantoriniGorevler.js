// Adalar Denizi · Santorini (Map 3) ve Ruh Ağacı Koyu (Ruh) — Haritaya Özel Görev Zincirleri
// Map 1 (MAP1_GOREV_SABLON) ve Map 2 (KUZEY_GOREV_SABLON) ile aynı veri şablonunu paylaşır.

export const SANTORINI_GOREV_SABLON = [
  { id: 'snt_ilk_av',    tip: 'santorini_batir', ad: 'Adalar Denizi\'nde 3 Beyaz Filo Gemisi Batır',              hedef: 3, altin: 900,  xp: 260,  inci: 6,  ruhKristal: 0,
    yelken: { paket: 'muhafiz', kademe: 2, ad: 'Muhafız Yelkeni' } },
  { id: 'snt_sandik',    tip: 'santorini_agir',  ad: '2 Triton Fırkateyni veya Poseidon Kalyonu Batır',               hedef: 2, altin: 1400, xp: 360,  inci: 8,  ruhKristal: 0 },
  { id: 'snt_devriye',   tip: 'santorini_batir', ad: 'Kaldera Boğazlarında 8 Beyaz Filo Gemisi Batır',         hedef: 8, altin: 2200, xp: 620,  inci: 14, ruhKristal: 0 },
  { id: 'snt_amaterasu', tip: 'santorini_agir',  ad: '5 Triton Fırkateyni veya Poseidon Kalyonu Batır',               hedef: 5, altin: 4800, xp: 1400, inci: 35, ruhKristal: 0 },
  { id: 'snt_kuzey_harita', tip: 'santorini_kalyon', ad: 'Açık Denize Yol İçin 3 Poseidon Kalyonu Batır', hedef: 3, altin: 5000, xp: 1500, inci: 38, ruhKristal: 0 }
];

// Santorini Limanı görev vericisi (Antik Roma: Aurelia "altın", Marina "denizden gelen").
export const SANTORINI_GOREV_VERICI = {
  id: 'aurelia',
  harita: 'map3',
  tema: 'map3',
  simge: '☀',
  bolgeAd: 'SANTORİNİ GÖREVLERİ',
  limanAd: 'Santorini Limanı',
  unvanTamam: '♛ SANTORİNİ\'NİN DOSTU',
  ad: 'Aurelia Marina',
  kime: 'Aurelia’ya',
  kimden: 'Aurelia’dan',
  unvan: 'Santorini Liman Reisi',
  imza: 'Aurelia Marina',
  konum: { x: -237, z: -600 },
  konusmaR: 170,
  hitap: 'Denizden gelen kaptana,',
  mektuplar: {
    snt_ilk_av: {
      baslik: 'Kalderada İlk Rüzgâr',
      metin: 'Santorini\'ye hoş geldin kaptan. Bu beyaz duvarlar huzurlu görünür ama kalderanın ağzını Beyaz Filo tutuyor; onlara haraç vermeyen gemi geçemez. Üç gemilerini batır ki bu limanda yeni bir kaptan olduğunu öğrensinler.',
      tamam: 'Üç beyaz yelken de suya gömüldü. Zarif bir başlangıç kaptan.'
    },
    snt_sandik: {
      baslik: 'Daha Büyük Yelkenler',
      metin: 'Gözcüleri kaybeden Beyaz Filo boğazlara daha ağır gemiler sürdü. Fırkateyn ya da kalyon, ikisini dibe gönder; gemini büyütmek için altına ihtiyacın olacak.',
      tamam: 'İki ağır gemi de sulara gömüldü. Beyaz Filo artık adını biliyor kaptan.'
    },
    snt_devriye: {
      baslik: 'Boğazların Hesabı',
      metin: 'Beyaz Filo kayıplarının öcünü almak için devriyelerini çoğalttı. Sekiz gemilerini daha batır; balıkçılarımız yeniden ağ atabilsin, yel değirmenlerimize yeniden buğday gelsin.',
      tamam: 'Boğazlar yeniden nefes alıyor. Kasabada çanlar senin için çaldı kaptan.'
    },
    snt_amaterasu: {
      baslik: 'Filonun Bel Kemiği',
      metin: 'Beyaz Filo gözcüyle değil, ağır gemileriyle ayakta duruyor. Fırkateyn ya da kalyon, beşini daha dibe gönder; bel kemiği kırılan filo boğazları tutamaz.',
      tamam: 'Beş ağır gemi daha eksildi. Battıklarını falezlerden izledim kaptan.'
    },
    snt_kuzey_harita: {
      baslik: 'Açık Denize Yol',
      metin: 'Bu denizden dört yöne yol çıkar, dördünü de Beyaz Filo\'nun kalyonları tutuyor. Dış sularda dolaşırlar; üçünü batır, yollar açılsın.',
      tamam: 'Kalyonlar battı, dört yön de senin. Rotanı seç kaptan.'
    }
  },
  bitis: {
    baslik: 'Santorini\'nin Dostu',
    metin: 'Sana verdiğim bütün emirleri yerine getirdin kaptan. Bu limanın feneri senin için hep yanacak. Kuzeyde Donmuş Kuzey, batıda Endülüs, doğuda Baharat, güneyde Mısır var. Dört yön de senin: [M] haritasını aç, rotanı seç.'
  }
};

export const RUH_GOREV_SABLON = [
  { id: 'ruh_hayalet_av', tip: 'ruh_b1_batir',       ad: 'Ruh Ağacı Koyu\'nda 5 Abis Hayaleti Batır',      hedef: 5,  altin: 3500,  xp: 900,  inci: 12, ruhKristal: 15 },
  { id: 'ruh_muhafiz_av', tip: 'ruh_a1_batir',       ad: '2 Obsidyen Ruh Muhafızı Batır',                  hedef: 2,  altin: 6500,  xp: 1800, inci: 25, ruhKristal: 30 },
  { id: 'ruh_buyuk_av',   tip: 'ruh_herhangi_batir', ad: 'Saf Ruh Filosundan Toplam 15 Gemi Batır',             hedef: 15, altin: 9000,  xp: 2600, inci: 35, ruhKristal: 45 },
  { id: 'ruh_boss_sefer', tip: 'ruh_boss_katil',     ad: '30 Ruhu Uyandır, Abis Hükümdarı\'nı Batır',      hedef: 1,  altin: 16000, xp: 4500, inci: 60, ruhKristal: 80 }
];
