// NPC aileleri: gemilerle ilgili her şey bu klasörde.
//   lotus.js · uzakDogu.js · kizilbas.js   Map 1 aileleri
//   kuzeyFilo.js · donmusFilo.js           Map 2 devriyesi ve gece yarısı filosu
//   sisKurtlari.js                         Niflheim Fiyordu ailesi
//   baharatKervani.js · karaFener.js       Baharat Denizi ve Fırtına Kıyısı aileleri
//   yesimNobet.js · batikMuhafizlar.js     Penglai Adaları ve Abisin Laneti aileleri
//   herkulSutunlari.js · apofisFilosu.js  Endülüs ve Mısır aileleri
//   anansiKardesligi.js · mamutDisi.js     Batı Afrika ve Sibirya aileleri
//   lanetliKurkculer.js · musonKaplanlari.js  Kanada ve Muson aileleri
//   dokuzKuyruk.js · guneyinDisleri.js     Japonya ve Avustralya aileleri
//   gemiTipleri.js                         ortak 6 gemi tipi (Donmuş Filo ve eski görünüm)
// `ozelGemiler`: kademe sırasıyla ailenin kendi gövde ve yelkenleri (client/src/render/npcAileGemi.js)
// Aile dosyasında: kimlik ve sınırlar, `kademeler` (can, hasar, ödül, ölçek), `..._GORUNUM` (gövde tipi, boya, yelken, bayrak).
// Önizleme: npm run dev → /npc-atolyesi.html
import { LOTUS, LOTUS_GORUNUM } from './lotus.js';
import { UZAK_DOGU, UZAK_DOGU_GORUNUM } from './uzakDogu.js';
import { KIZILBAS, KIZILBAS_GORUNUM } from './kizilbas.js';
import { KUZEY_FILO_GORUNUM } from './kuzeyFilo.js';
import { SIS_KURTLARI_AILE, SIS_KURTLARI_GORUNUM } from './sisKurtlari.js';
import { BAHARAT_AILE, BAHARAT_GORUNUM } from './baharatKervani.js';
import { KARA_FENER_AILE, KARA_FENER_GORUNUM } from './karaFener.js';
import { YESIM_NOBET_AILE, YESIM_NOBET_GORUNUM } from './yesimNobet.js';
import { BATIK_TAC_AILE, BATIK_TAC_GORUNUM } from './batikMuhafizlar.js';
import { SANTORINI_FILO_AILE, SANTORINI_FILO_GORUNUM } from './santoriniFilo.js';
import { HERKUL_AILE, HERKUL_GORUNUM } from './herkulSutunlari.js';
import { APOFIS_AILE, APOFIS_GORUNUM } from './apofisFilosu.js';
import { ANANSI_AILE, ANANSI_GORUNUM } from './anansiKardesligi.js';
import { MAMUT_AILE, MAMUT_GORUNUM } from './mamutDisi.js';
import { KURKCU_AILE, KURKCU_GORUNUM } from './lanetliKurkculer.js';
import { KAPLAN_AILE, KAPLAN_GORUNUM } from './musonKaplanlari.js';
import { KUYRUK_AILE, KUYRUK_GORUNUM } from './dokuzKuyruk.js';
import { GUNEY_AILE, GUNEY_GORUNUM } from './guneyinDisleri.js';
import { RUH_FILO_AILE, RUH_FILO_GORUNUM, RUH_BOSS_REF, RUH_DOGUS_AYAR, RUH_BOSS_TETIK_SAYI, ruhKristaliHesapla } from './ruhFilo.js';

export { SIS_KURTLARI_AILE, BAHARAT_AILE, KARA_FENER_AILE, YESIM_NOBET_AILE, BATIK_TAC_AILE, SANTORINI_FILO_AILE, HERKUL_AILE, APOFIS_AILE, ANANSI_AILE, MAMUT_AILE, KURKCU_AILE, KAPLAN_AILE, KUYRUK_AILE, GUNEY_AILE, RUH_FILO_AILE, RUH_BOSS_REF, RUH_DOGUS_AYAR, RUH_BOSS_TETIK_SAYI, ruhKristaliHesapla };

// Map 1: Yalnızca Kara Lotus Hanedanı & Kara Kanlı Kızılbaşlar (tüm haritada gezen rakip filolar)
export const MAP1_AILELERI = [LOTUS, KIZILBAS];
export const AILE_GORUNUM = {
  lotus: LOTUS_GORUNUM,
  uzak_dogu: UZAK_DOGU_GORUNUM,
  kizilbas: KIZILBAS_GORUNUM,
  kuzey_filo: KUZEY_FILO_GORUNUM,
  santorini_filo: SANTORINI_FILO_GORUNUM,
  sis_kurtlari: SIS_KURTLARI_GORUNUM,
  altin_kervan: BAHARAT_GORUNUM,
  kara_fener: KARA_FENER_GORUNUM,
  yesim_nobet: YESIM_NOBET_GORUNUM,
  batik_tac: BATIK_TAC_GORUNUM,
  herkul_sutunlari: HERKUL_GORUNUM,
  apofis_filosu: APOFIS_GORUNUM,
  anansi_kardesligi: ANANSI_GORUNUM,
  mamut_disi: MAMUT_GORUNUM,
  lanetli_kurkculer: KURKCU_GORUNUM,
  muson_kaplanlari: KAPLAN_GORUNUM,
  dokuz_kuyruk: KUYRUK_GORUNUM,
  guneyin_disleri: GUNEY_GORUNUM,
  ruh_filo: RUH_FILO_GORUNUM
};
