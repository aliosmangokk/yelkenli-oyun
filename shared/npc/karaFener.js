// Kara Fener Kardeşliği · Fırtına Kıyısı ('karayip') · NPC ailesi
// Sahte ışıkla gemileri kayalara çeken enkaz yağmacıları: feneri kızaran Yaralı Brik tuzaktır. Görünüm: client/src/render/npcAileGemi.js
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
    { kademe: 1, sv: 14, ad: 'Yaralı Brik', rol: 'yem', tip: 'normal', maxHp: 1250, zirh: 8, bazHasar: 66, olcek: 1.2, altin: 2500, xp: 260, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 16, ad: 'Siren Şalopası', rol: 'akinci', tip: 'normal', maxHp: 1700, zirh: 9, bazHasar: 80, olcek: 1.2, altin: 3400, xp: 360, inci: 0, inciKademe: 'akinci', gulleIkmal: 30, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 17, ad: 'Enkaz Kalyonu', rol: 'muhafiz', tip: 'buyuk', maxHp: 3000, zirh: 12, bazHasar: 88, olcek: 1.5, altin: 6000, xp: 620, inci: 0, inciKademe: 'korvet', gulleIkmal: 40, muhimmat: 'demir', armaDna: {} },
    { kademe: 4, sv: 20, ad: 'Son Işık', rol: 'sancak', tip: 'buyuk', maxHp: 10400, zirh: 14, bazHasar: 118, olcek: 1.8, altin: 22000, xp: 2000, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 5, sv: 18, ad: 'Karibdis', rol: 'agir', tip: 'normal', maxHp: 4700, zirh: 13, bazHasar: 125, olcek: 1.6, altin: 9600, xp: 1000, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};
export const KARA_FENER_GORUNUM = { ozelGemiler: ['yaralibrik', 'sirensalopa', 'enkaz', 'sonisik', 'karibdis'] };
