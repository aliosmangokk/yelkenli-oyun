// Kaptan Kartları — TÜM GÖRSEL YOLLARI BURADA.
// Tasarım değişince yalnız bu dosyadaki yolları (ve tema.css'i) değiştir; kural ve arayüz koduna dokunma.
// Klasör: client/public/kaptan-kart/  (flow/ = Google Flow 4K tasarımından kesilen parçalar)

const K = '/kaptan-kart/';

// CSS'in kullandığı görseller. temaUygula() bunları --kk-* değişkenlerine çevirir; tema.css var(--kk-*) okur.
export const CSS_VARLIK = {
  panel:         K + 'flow/panel.webp',          // dış pencere çerçevesi (9 dilim, kesim 96)
  zemin:         K + 'flow/zemin.webp',          // pencere içi zemin
  kart:          K + 'flow/kart.webp',           // aşama / yuva kartı çerçevesi (9 dilim, kesim 80)
  kartDoku:      K + 'flow/kart-doku.webp',      // kart içi doku
  portreCerceve: K + 'flow/portre-cerceve.webp',        // Amiral Rodrigo portre + çerçeve (615:705)
  vitrinCerceve: K + 'flow/vitrin-cerceve.webp',        // Gemi / Kazan vitrin çerçevesi (aynı 615:705)
  serit:         K + 'flow/serit.webp',                 // rütbe / isim şeridi (yazısız)
  kutu:          K + 'flow/kutu.webp',                  // bilgi kutusu
  btnAltin:      K + 'flow/btn-altin.webp',
  btnCelik:      K + 'flow/btn-celik.webp',
  sahneZemin:    K + 'flow/sahne-zemin.webp',           // Ortak 8K sahne zemini (2560×1440, sol çerçeve bağımsız 615:705)
  kgSahne:       K + 'flow/sahne-zemin.webp',
  gpSahne:       K + 'flow/sahne-zemin.webp',
  kgKart:        K + 'flow/kg-rodrigo-kart.webp',       // Kaptan / deste kartı (bronz çerçeve, kurdelesiz)
  kgKartAltin:   K + 'flow/kg-rodrigo-kart-altin.webp', // Seçili kart (altın kabartmalı)
  kgKartTam:     K + 'flow/kg-rodrigo-kart-tam.webp',   // Tamamlanmış (6/6) yetenek kartı (safir çerçeve)
  basKartS:      K + 'flow/bas-kart-S.webp',            // S kademe yuvalı kart (altın kurdele)
  basKartA:      K + 'flow/bas-kart-A.webp',            // A kademe yuvalı kart (mor kurdele)
  basKartB:      K + 'flow/bas-kart-B.webp',            // B kademe yuvalı kart (safir kurdele)
  basKartC:      K + 'flow/bas-kart-C.webp',            // C kademe yuvalı kart (bronz kurdele)
  basBtnAltin:   K + 'flow/bas-btn-altin.webp',         // Halatlı altın düğme
  basBtnCelik:   K + 'flow/bas-btn-celik.webp'          // Perçinli çelik düğme
};
export const INCI_IKON = K + 'ikon/inci.png';

export const KAPTAN_PORTRE = '/yemin-ikon/amiral_rodrigo.webp';

// Stat cinsine göre tek standart 1:1 ikon (her yetenek benzersiz Flow 4K ikonu kullanır)
export const STAT_IKON = {
  hasarYuzde:       K + 'ikon/kart-top-hasari.webp',
  hpYuzde:          K + 'ikon/kart-hp-arti.webp',
  hasarEngel:       K + 'ikon/kart-kalkan-can.webp',
  zirh:             K + 'ikon/kart-mese-omurga.webp',
  tamirYuzde:       K + 'ikon/kart-tamir-arti.webp',
  hizYuzde:         K + 'ikon/kart-gemi-hizi.webp',
  donusYuzde:       K + 'ikon/kart-dumen-hizi.webp',
  kacinmaEk:        K + 'ikon/kart-ruzgar-yelken.webp',
  rakipIsabetDusur: K + 'ikon/kart-rakip-isabet.webp',
  topIsabetEk:      K + 'ikon/kart-keskin-goz.webp',
  kritikSans:       K + 'ikon/kart-kiliclar.webp',
  kritikHasarYuzde: K + 'ikon/kart-kiliclar.webp',
  canCalma:         K + 'ikon/kart-can-calma.webp',
  zirhDelme:        K + 'ikon/kart-zirh-delme.webp',
  dolumYuzde:       K + 'ikon/kart-barut-kokusu.webp',
  dolumMs:          K + 'ikon/kart-barut-kokusu.webp',
  menzilEk:         K + 'ikon/kart-dumen-pusula.webp',
  gulleTasarruf:    K + 'ikon/kart-barut-kokusu.webp',
  altinYuzde:       K + 'ikon/kart-altin-ganimet.webp',
  inciXpYuzde:      K + 'ikon/kart-xp-kazanci.webp',
  xpYuzde:          K + 'ikon/kart-xp-kazanci.webp',
  inciYuzde:        K + 'ikon/kart-inci-kazanci.webp',
  marketIndirim:    K + 'ikon/kart-market-indirim.webp',
  aileHasar:        K + 'ikon/kart-kanli-hasat.webp'
};

// Kaptan geliştirme 9 yetenek ikonu — KAPTAN_ASAMALARI alanlarıyla birebir aynı STAT_IKON'u kullanır
export const KAPTAN_ASAMA_IKON = [
  STAT_IKON.hpYuzde,    // 1. Miço (Gövde Canı)
  STAT_IKON.tamirYuzde, // 2. Denizci (Tamir)
  STAT_IKON.hasarYuzde, // 3. Topçu Başı (Top Hasarı)
  STAT_IKON.hizYuzde,   // 4. Reis (Seyir Hızı)
  STAT_IKON.kritikSans, // 5. Kaptan (Kritik Şansı)
  STAT_IKON.hpYuzde,    // 6. Kıdemli Kaptan (Gövde Canı)
  STAT_IKON.hasarYuzde, // 7. Korsan Beyi (Top Hasarı)
  STAT_IKON.hasarEngel, // 8. Filo Amirali (Hasar Önleme)
  STAT_IKON.menzilEk    // 9. Efsane Amiral (Menzil)
];

// Stat cinsine göre renk grubu: saldiri (kırmızı) · hiz (mavi) · savunma (yeşil) · ekonomi (altın)
export const STAT_TUR = {
  hasarYuzde: 'saldiri', kritikSans: 'saldiri', kritikHasarYuzde: 'saldiri',
  canCalma: 'saldiri', dolumYuzde: 'saldiri', dolumMs: 'saldiri', menzilEk: 'saldiri',
  topIsabetEk: 'saldiri', zirhDelme: 'saldiri', aileHasar: 'saldiri',
  hizYuzde: 'hiz', donusYuzde: 'hiz', kacinmaEk: 'hiz', rakipIsabetDusur: 'hiz',
  hpYuzde: 'savunma', hasarEngel: 'savunma', tamirYuzde: 'savunma', zirh: 'savunma',
  altinYuzde: 'ekonomi', inciXpYuzde: 'ekonomi', xpYuzde: 'ekonomi', inciYuzde: 'ekonomi', marketIndirim: 'ekonomi', gulleTasarruf: 'ekonomi'
};
export const kartTur = c => {
  const alan = c?.alan || (c?.stat && Object.keys(c.stat)[0]);
  return STAT_TUR[alan] || 'saldiri';
};

// Kategori yedeği
export const KART_IKON = {
  hasar:   STAT_IKON.hasarYuzde,
  hiz:     STAT_IKON.hizYuzde,
  can:     STAT_IKON.hasarEngel,
  kritik:  STAT_IKON.kritikSans,
  ekonomi: STAT_IKON.inciXpYuzde
};
export const kartIkon = c => {
  const alan = c?.alan || (c?.stat && Object.keys(c.stat)[0]);
  return STAT_IKON[alan] || KART_IKON[c?.ik] || STAT_IKON.hasarYuzde;
};

// Gemi profili görselleri (temizlenmiş şeffaf kesim)
export const GEMI_GORSEL = {
  korvet: K + 'gemi/korvet-temiz.webp', kalyon: K + 'gemi/kalyon-temiz.webp',
  elit: K + 'gemi/elit-temiz.webp', koleksiyon: K + 'gemi/elit-temiz.webp'
};
export const GEMI_AD = { korvet: 'Hızlı Korvet', kalyon: 'Savaş Kalyonu', elit: 'Elit Gemi', koleksiyon: 'Koleksiyon Gemisi' };

export function temaUygula(kok = document.documentElement) {
  for (const [ad, yol] of Object.entries(CSS_VARLIK))
    kok.style.setProperty('--kk-' + ad.replace(/[A-Z]/g, h => '-' + h.toLowerCase()), `url("${yol}")`);
}
