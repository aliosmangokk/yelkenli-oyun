// Kara Fener Kardeşliği · Fırtına Kıyısı ('karayip') · NPC ailesi
// Sahte ışıkla gemileri kayalara çeken enkaz yağmacıları: feneri kızaran Yaralı Denizkızı tuzaktır. Görünüm: client/src/render/npcAileGemi.js
export const KARA_FENER_AILE = {
  id: 'kara_fener',
  ad: 'Kara Fener Kardeşliği',
  kisaAd: 'Kara Fener',
  harf: 'F',
  renkHex: '#e0a24a',
  yelkenRenk: 0x59636b,
  yelkenKoyu: '#e0a24a',
  bayrakRenk: 0x2a2e33,
  dogusRenk: 0xf0b660,
  halkaRenk: 0xd8963e,
  terfiYok: true,
  sozler: [
    ['Kıyıda yanan her ışık liman değildir.', 'Yardım et kaptan, su alıyoruz...', 'Işığa gel, ışığa gel.'],
    ['Fener kızardı, avı kapatın!', 'Kaçış yolun kapandı!', 'Sirenler şarkıya başladı!'],
    ['Gemin yarın bizim tahtamız olur!', 'Enkazın sayılır artık!', 'Son ışığı sen gördün!']
  ],
  kademeler: [
    { kademe: 1, sv: 7, ad: 'Yaralı Denizkızı', rol: 'yem', tip: 'normal', maxHp: 430, zirh: 5, bazHasar: 41, olcek: 1.2, altin: 1000, xp: 230, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 8, ad: 'Siren Korsanı', rol: 'akinci', tip: 'normal', maxHp: 580, zirh: 6, bazHasar: 50, olcek: 1.2, altin: 1350, xp: 320, inci: 0, inciKademe: 'akinci', gulleIkmal: 30, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 9, ad: 'Lusca Kalyonu', rol: 'muhafiz', tip: 'buyuk', maxHp: 850, zirh: 8, bazHasar: 60, olcek: 1.5, altin: 2050, xp: 400, inci: 0, inciKademe: 'korvet', gulleIkmal: 40, muhimmat: 'demir', armaDna: {} },
    { kademe: 4, sv: 15, ad: 'Kara Fener Kaptanı', rol: 'sancak', tip: 'buyuk', maxHp: 6500, zirh: 13, bazHasar: 94, olcek: 1.8, altin: 16000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 5, sv: 10, ad: 'Karibdis Zırhlısı', rol: 'agir', tip: 'normal', maxHp: 1600, zirh: 10, bazHasar: 82, olcek: 1.6, altin: 4000, xp: 555, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};
export const KARA_FENER_GORUNUM = { ozelGemiler: ['yaralibrik', 'sirensalopa', 'enkaz', 'sonisik', 'karibdis'] };
