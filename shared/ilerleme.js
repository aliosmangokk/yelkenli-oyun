// Pirates of Goktuga — İlk 10 Seviye Kademeli Açılış Tablosu (Tek Kaynak)
// Yeni oyuncu ilk dakikada tüm menülerle boğulmaz; sistemler Sv.1 → Sv.8 arasında adım adım açılır.
// Kilitli özellikler gizlenmez; kilit rozeti ve net seviye hedefiyle görünür.

import { HARITA_PARCALARI } from './haritalar.js';

export const ILERLEME_KILITLERI = {
  // Üst Menü & Sistemler
  kaptan:      { sv: 2, ad: 'Kaptan & Yetenekler', aciklama: 'Kaptan ustalığı ve Yetenek Ağacı 2. Seviyede açılır.' },
  barut:       { sv: 2, ad: 'Kara Barut',          aciklama: 'Kara Barut savaş yuvası 2. Seviyede açılır.' },
  mayin:       { sv: 3, ad: 'Deniz Mayını',        aciklama: 'Deniz Mayını savaş yuvası 3. Seviyede açılır.' },
  demirci:     { sv: 3, ad: 'Demirci · Top Dövme', aciklama: 'Liman Demircisi 3. Seviyede açılır.' },
  kazan:       { sv: 3, ad: 'Kara Bakır Kazanı',   aciklama: 'Kara Bakır Kazanı 3. Seviyede açılır.' },
  toplar:      { sv: 3, ad: 'Market · Toplar',     aciklama: 'Market top kataloğu 3. Seviyede açılır.' },
  guverte:     { sv: 3, ad: 'Market · Güverteler', aciklama: 'Güverte yükseltmeleri 3. Seviyede açılır.' },
  yelken:      { sv: 5, ad: 'Elit Yelkenler',      aciklama: 'Elit Yelken vitrini 5. Seviyede açılır.' },
  filo:        { sv: 5, ad: 'Filo Sistemi',        aciklama: 'Filo kurma ve katılma 5. Seviyede açılır.' },
  siralama:    { sv: 8, ad: 'PvP Sıralaması',      aciklama: 'Kral Katili & PvP sıralaması 8. Seviyede açılır.' },
  kral_katili: { sv: 8, ad: 'Kral Katili Loncası', aciklama: 'Kral Katili Karaborsası ve Aranıyor panosu 8. Seviyede açılır.' },
  ihale:       { sv: 8, ad: 'Gizli Koy İhalesi',   aciklama: 'Saatlik ve 22:00 İhale sistemi 8. Seviyede açılır.' }
};

export function ozellikGerekSeviye(id) {
  return ILERLEME_KILITLERI[id]?.sv || 1;
}

export function ozellikAcikMi(id, seviye = 1, zorlaAcik = false) {
  if (zorlaAcik) return true;
  return Math.max(1, Math.floor(Number(seviye) || 1)) >= ozellikGerekSeviye(id);
}

export function kilitMesaji(id, seviye = 1) {
  const k = ILERLEME_KILITLERI[id];
  if (!k) return '';
  const sv = Math.max(1, Math.floor(Number(seviye) || 1));
  return `🔒 ${k.ad} ${k.sv}. Seviyede açılır (Şu an: Sv.${sv}).`;
}

export const HARITA_GIRIS_SV = {
  map3: 1,
  map2: 1,
  map1: 6,
  ruh: 10
};

export function haritaGirisKontrol(hedefId, { seviye = 1, kuzeyAcik = false, zorlaAcik = false } = {}) {
  const id = hedefId === 'map1' || hedefId === 'map2' || hedefId === 'ruh' ? hedefId : 'map3';
  const sv = Math.max(1, Math.floor(Number(seviye) || 1));
  const gerekSv = HARITA_GIRIS_SV[id] || 1;
  if (zorlaAcik) return { acik: true, sebep: '', kisa: 'Açık Deniz', gerekSv };
  if (id === 'map2') {
    if (!kuzeyAcik) {
      return {
        acik: false,
        sebep: `Donmuş Kuzey Fiyordu kilitli! Önce Santorini'de ${HARITA_PARCALARI.length} Kuzey Haritası parçasını topla ([M]).`,
        kisa: `${HARITA_PARCALARI.length} Parça`,
        gerekSv
      };
    }
    return { acik: true, sebep: '', kisa: 'Açık Deniz', gerekSv };
  }
  if (id === 'map1') {
    if (!kuzeyAcik && sv < gerekSv) {
      return {
        acik: false,
        sebep: `Unutulmuşların Adası için önce Donmuş Kuzey açılmalı ve ${gerekSv}. Seviyeye ulaşmalısın (Şu an: Sv.${sv}).`,
        kisa: `Kuzey + Sv.${gerekSv}`,
        gerekSv
      };
    }
    if (!kuzeyAcik) {
      return {
        acik: false,
        sebep: 'Unutulmuşların Adası için önce Donmuş Kuzey haritasını açmalısın ([M]).',
        kisa: 'Önce Kuzey',
        gerekSv
      };
    }
    if (sv < gerekSv) {
      return {
        acik: false,
        sebep: `Unutulmuşların Adası ${gerekSv}. Seviyede açılır (Şu an: Sv.${sv}).`,
        kisa: `Sv.${gerekSv} Gerek`,
        gerekSv
      };
    }
    return { acik: true, sebep: '', kisa: 'Açık Deniz', gerekSv };
  }
  if (id === 'ruh') {
    if (sv < gerekSv) {
      return {
        acik: false,
        sebep: `Ruh Ağacı Koyu ${gerekSv}. Seviyede açılır (Şu an: Sv.${sv}).`,
        kisa: `Sv.${gerekSv} Gerek`,
        gerekSv
      };
    }
    return { acik: true, sebep: '', kisa: 'Açık Deniz', gerekSv };
  }
  return { acik: true, sebep: '', kisa: 'Açık Deniz', gerekSv };
}

export function seviyedeAcilanlar(yeniSeviye) {
  const sv = Math.floor(Number(yeniSeviye) || 1);
  return Object.entries(ILERLEME_KILITLERI)
    .filter(([, v]) => v.sv === sv)
    .map(([id, v]) => ({ id, ...v }));
}
