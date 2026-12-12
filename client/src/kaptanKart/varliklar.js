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
  portreCerceve: K + 'flow/portre-cerceve.webp', // portre + çerçeve + şerit yeri
  serit:         K + 'flow/serit.webp',          // rütbe şeridi (yazısız)
  kutu:          K + 'flow/kutu.webp',           // bilgi kutusu
  btnAltin:      K + 'flow/btn-altin.webp',
  btnCelik:      K + 'flow/btn-celik.webp',
  kgSahne:       K + 'flow/kg-sahne.webp',       // Kaptan Geliştirme sahnesi (Flow 8K, yazısız, 2576×1449)
  kgKartAltin:   K + 'flow/kg-kart-altin.webp'   // seçili aşama kartının altın hâli
};
export const INCI_IKON = K + 'ikon/inci.png';

export const KAPTAN_PORTRE = '/yemin-ikon/amiral_rodrigo.webp';

// Kaptan geliştirme aşama ikonları, KAPTAN_ASAMALARI sırasıyla (Flow 8K tasarımından kesildi)
export const KAPTAN_ASAMA_IKON = Array.from({ length: 9 }, (_, i) => K + `ikon/asama-${i + 1}.png`);

// Özellik kartı ikonları (KARTLAR[].ik). YER TUTUCU: eski yemin ikonları.
export const KART_IKON = {
  hasar: '/yemin-ikon/barutcu.webp', hiz: '/yemin-ikon/ruzgar_hirsizi.webp', can: '/yemin-ikon/demir_kalkan.webp',
  kritik: '/yemin-ikon/kizil_nisanci.webp', ekonomi: '/yemin-ikon/kara_kacakci.webp'
};

// Gemi profili görselleri. YER TUTUCU: 20_ozgun_gemi_tek_onizleme.png'den kesildi (#05, #02, #20).
export const GEMI_GORSEL = {
  korvet: K + 'gemi/korvet.png', kalyon: K + 'gemi/kalyon.png',
  elit: K + 'gemi/elit.png', koleksiyon: K + 'gemi/elit.png'
};
export const GEMI_AD = { korvet: 'Hızlı Korvet', kalyon: 'Savaş Kalyonu', elit: 'Elit Gemi', koleksiyon: 'Koleksiyon Gemisi' };

export function temaUygula(kok = document.documentElement) {
  for (const [ad, yol] of Object.entries(CSS_VARLIK))
    kok.style.setProperty('--kk-' + ad.replace(/[A-Z]/g, h => '-' + h.toLowerCase()), `url("${yol}")`);
}
