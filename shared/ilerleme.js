// Pirates of Goktuga — Harita Giriş Koşulları (Tek Kaynak)
// Menü ve sistemlerde seviye kilidi yoktur; Elit Yelkenler elit gemi sahipliğine bağlıdır (elitGemiyeSahipMi, ekipman.js).

import { HARITA_PARCALARI } from './haritalar.js';

export const HARITA_GIRIS_SV = {
  map3: 1,
  map2: 1,
  map1: 6,
  cam: 10,
  baharat: 1,
  karayip: 1,
  endulus: 1,
  avustralya: 1,
  misir: 1,
  japonya: 1,
  afrika: 1,
  sibirya: 1,
  kanada: 1,
  muson: 1,
  cin: 1,
  ruh: 1 // bilerek herkese açık, kilit konmaz
};

export function haritaGirisKontrol(hedefId, { seviye = 1, kuzeyAcik = false, zorlaAcik = false } = {}) {
  const id = hedefId === 'map1' || hedefId === 'map2' || hedefId === 'ruh' || hedefId === 'cam' || hedefId === 'baharat' || hedefId === 'karayip' || hedefId === 'endulus' || hedefId === 'avustralya' || hedefId === 'misir' || hedefId === 'japonya' || hedefId === 'afrika' || hedefId === 'sibirya' || hedefId === 'kanada' || hedefId === 'muson' || hedefId === 'cin' ? hedefId : 'map3';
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
  if (id === 'cam' && (!kuzeyAcik || sv < gerekSv)) {
    return {
      acik: false,
      sebep: `Niflheim Fiyordu için Donmuş Kuzey açık olmalı ve ${gerekSv}. Seviyeye ulaşmalısın (Şu an: Sv.${sv}).`,
      kisa: kuzeyAcik ? `Sv.${gerekSv} Gerek` : `Kuzey + Sv.${gerekSv}`,
      gerekSv
    };
  }
  return { acik: true, sebep: '', kisa: 'Açık Deniz', gerekSv };
}
