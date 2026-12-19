// NPC aileleri: gemilerle ilgili her şey bu klasörde.
//   lotus.js · uzakDogu.js · kizilbas.js   Map 1 aileleri
//   kuzeyFilo.js · donmusFilo.js           Map 2 devriyesi ve gece yarısı filosu
//   gemiTipleri.js                         ortak 6 gemi tipi (gövde modeli, direk, yelken düzeni)
// Aile dosyasında: kimlik ve sınırlar, `kademeler` (can, hasar, ödül, ölçek), `..._GORUNUM` (gövde tipi, boya, yelken, bayrak).
// Önizleme: npm run dev → /npc-atolyesi.html
import { LOTUS, LOTUS_GORUNUM } from './lotus.js';
import { UZAK_DOGU, UZAK_DOGU_GORUNUM } from './uzakDogu.js';
import { KIZILBAS, KIZILBAS_GORUNUM } from './kizilbas.js';
import { KUZEY_FILO_GORUNUM } from './kuzeyFilo.js';
import { SANTORINI_FILO_AILE, SANTORINI_FILO_GORUNUM } from './santoriniFilo.js';
import { RUH_FILO_AILE, RUH_FILO_GORUNUM, RUH_BOSS_REF, RUH_DOGUS_AYAR, RUH_BOSS_TETIK_SAYI, ruhKristaliHesapla } from './ruhFilo.js';

export { SANTORINI_FILO_AILE, RUH_FILO_AILE, RUH_BOSS_REF, RUH_DOGUS_AYAR, RUH_BOSS_TETIK_SAYI, ruhKristaliHesapla };

// Map 1: Yalnızca Kara Lotus Hanedanı & Kara Kanlı Kızılbaşlar (tüm haritada gezen rakip filolar)
export const MAP1_AILELERI = [LOTUS, KIZILBAS];
export const AILE_GORUNUM = {
  lotus: LOTUS_GORUNUM,
  uzak_dogu: UZAK_DOGU_GORUNUM,
  kizilbas: KIZILBAS_GORUNUM,
  kuzey_filo: KUZEY_FILO_GORUNUM,
  santorini_filo: SANTORINI_FILO_GORUNUM,
  ruh_filo: RUH_FILO_GORUNUM
};
