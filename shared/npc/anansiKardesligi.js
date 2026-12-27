// Anansi Kardeşliği · Batı Afrika ('afrika') · NPC ailesi
// Hileci örümcek Anansi gibi avlanırlar: ağın ortasında tek gemi görünür, ona vurulunca iki uçtaki gemiler ağı kapatır.
// Görünüm: client/src/render/npcAileGemi.js
export const ANANSI_AILE = {
  id: 'anansi_kardesligi',
  ad: 'Anansi Kardeşliği',
  kisaAd: 'Anansi',
  harf: 'N',
  renkHex: '#dfa63c',
  yelkenRenk: 0x2e3a77,
  yelkenKoyu: '#2e3a77',
  bayrakRenk: 0xb4482a,
  dogusRenk: 0xefc060,
  halkaRenk: 0xdfa63c,
  terfiYok: true,
  sozler: [
    ['Her hikâyenin sahibi Anansi’dir.', 'Baobabın gölgesi uzundur.', 'Yaklaş kaptan, sana bir masal anlatayım.'],
    ['Ağa bir şey takıldı!', 'İpleri çekin, ağı kapatın!', 'Kımıldadıkça dolanırsın!'],
    ['Masalın burada bitti!', 'Sekiz kol, tek av!', 'Bu hikâyeyi biz anlatacağız!']
  ],
  kademeler: [
    { kademe: 1, sv: 10, ad: 'Ağ Ören', rol: 'akinci', tip: 'normal', maxHp: 880, zirh: 7, bazHasar: 64, olcek: 1.2, altin: 1900, xp: 270, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 12, ad: 'Ninki Nanka', rol: 'muhafiz', tip: 'buyuk', maxHp: 1700, zirh: 10, bazHasar: 64, olcek: 1.5, altin: 3900, xp: 450, inci: 0, inciKademe: 'korvet', gulleIkmal: 38, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 14, ad: 'Anansi', rol: 'sancak', tip: 'buyuk', maxHp: 5300, zirh: 12, bazHasar: 90, olcek: 1.8, altin: 12700, xp: 1300, inci: 0, inciKademe: 'amiral', gulleIkmal: 56, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 13, ad: 'Sasabonsam', rol: 'agir', tip: 'normal', maxHp: 2700, zirh: 12, bazHasar: 96, olcek: 1.6, altin: 6500, xp: 710, inci: 0, inciKademe: 'korvet', gulleIkmal: 42, muhimmat: 'demir', armaDna: {} }
  ]
};
export const ANANSI_GORUNUM = { ozelGemiler: ['agoren', 'ninkinanka', 'anansi', 'sasabonsam'] };
