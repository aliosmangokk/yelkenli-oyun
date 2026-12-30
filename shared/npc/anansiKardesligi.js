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
    { kademe: 1, sv: 7, ad: 'Anansi Korsanı', rol: 'akinci', tip: 'normal', maxHp: 530, zirh: 6, bazHasar: 48, olcek: 1.2, altin: 1250, xp: 310, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 8, ad: 'Nanka Kalyonu', rol: 'muhafiz', tip: 'buyuk', maxHp: 800, zirh: 8, bazHasar: 56, olcek: 1.5, altin: 1950, xp: 400, inci: 0, inciKademe: 'korvet', gulleIkmal: 38, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 15, ad: 'Kaptan Anansi', rol: 'sancak', tip: 'buyuk', maxHp: 6500, zirh: 13, bazHasar: 94, olcek: 1.8, altin: 16000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 56, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 10, ad: 'Sasabonsam Zırhlısı', rol: 'agir', tip: 'normal', maxHp: 1500, zirh: 9, bazHasar: 78, olcek: 1.6, altin: 3850, xp: 585, inci: 0, inciKademe: 'korvet', gulleIkmal: 42, muhimmat: 'demir', armaDna: {} }
  ]
};
export const ANANSI_GORUNUM = { ozelGemiler: ['agoren', 'ninkinanka', 'anansi', 'sasabonsam'] };
