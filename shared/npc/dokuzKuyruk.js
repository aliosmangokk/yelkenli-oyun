// Dokuz Kuyruk Klanı · Japonya ('japonya') · NPC ailesi
// Deniz efsanelerinin klanı: Kitsune çiftinden biri kendini gösterir, öteki gecikerek gelir. Oni geçidi bekler, Umibozu sakin denizde yükselir.
// Görünüm: client/src/render/npcAileGemi.js
export const KUYRUK_AILE = {
  id: 'dokuz_kuyruk',
  ad: 'Dokuz Kuyruk Klanı',
  kisaAd: 'Dokuz Kuyruk',
  harf: 'D',
  renkHex: '#a5304e',
  yelkenRenk: 0x3a4254,
  yelkenKoyu: '#7c2a40',
  bayrakRenk: 0x7c2a40,
  dogusRenk: 0xf0a0b4,
  halkaRenk: 0xc05070,
  terfiYok: true,
  sozler: [
    ['Tilki yolu iki kez gösterir.', 'Kiraz çiçeği düşer, sis kalkar.', 'Deniz çok sakin, değil mi?'],
    ['Baktığın gemi asıl gemi değil!', 'Maske indi!', 'Dokuz kuyruk açıldı!'],
    ['Oni kapıyı kapattı!', 'Umibozu ayağa kalktı!', 'Son gördüğün şey maske olacak!']
  ],
  kademeler: [
    { kademe: 1, sv: 14, ad: 'Kitsune Kaçakçısı', rol: 'akinci', tip: 'normal', maxHp: 1300, zirh: 8, bazHasar: 72, olcek: 1.3, altin: 2650, xp: 270, inci: 0, inciKademe: 'akinci', gulleIkmal: 32, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 15, ad: 'Oni Zırhlısı', rol: 'muhafiz', tip: 'buyuk', maxHp: 2600, zirh: 12, bazHasar: 80, olcek: 1.6, altin: 5400, xp: 560, inci: 0, inciKademe: 'korvet', gulleIkmal: 46, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 15, ad: 'Kara Kaptan Umibozu', rol: 'sancak', tip: 'buyuk', maxHp: 6500, zirh: 13, bazHasar: 94, olcek: 2.0, altin: 16000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 15, ad: 'Orochi Kalyonu', rol: 'agir', tip: 'normal', maxHp: 4200, zirh: 13, bazHasar: 116, olcek: 1.7, altin: 8700, xp: 910, inci: 0, inciKademe: 'korvet', gulleIkmal: 50, muhimmat: 'demir', armaDna: {} }
  ]
};
export const KUYRUK_GORUNUM = { ozelGemiler: ['kitsune', 'onigemi', 'umibozu', 'orochi'] };
