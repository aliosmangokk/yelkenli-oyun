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
    { kademe: 1, sv: 19, ad: 'Kitsune', rol: 'akinci', tip: 'normal', maxHp: 2150, zirh: 10, bazHasar: 96, olcek: 1.3, altin: 3900, xp: 395, inci: 0, inciKademe: 'akinci', gulleIkmal: 32, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 21, ad: 'Oni', rol: 'muhafiz', tip: 'buyuk', maxHp: 4300, zirh: 13, bazHasar: 108, olcek: 1.6, altin: 7900, xp: 790, inci: 0, inciKademe: 'korvet', gulleIkmal: 46, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 24, ad: 'Umibozu', rol: 'sancak', tip: 'buyuk', maxHp: 15200, zirh: 15, bazHasar: 152, olcek: 2.0, altin: 31000, xp: 2600, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 22, ad: 'Orochi', rol: 'agir', tip: 'normal', maxHp: 6700, zirh: 15, bazHasar: 157, olcek: 1.7, altin: 12600, xp: 1260, inci: 0, inciKademe: 'korvet', gulleIkmal: 50, muhimmat: 'demir', armaDna: {} }
  ]
};
export const KUYRUK_GORUNUM = { ozelGemiler: ['kitsune', 'onigemi', 'umibozu', 'orochi'] };
