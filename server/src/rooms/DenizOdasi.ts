import { Room, Client } from '@colyseus/core';
import {
  AYAR, LIMAN, HARITA_YARI, OYUN_MAX_SEVIYE, limanda, karada, yeniGemi, oyuncuSur, kalkanAdim, kalkanAc, tamirAc, tamirKapat, hizAc,
  limanTamirAdim, ficiBirak, bordaAtis, kademeSalvoAtis, yankiSalvoUret, bordaYonu, gulleAdim, isabet, vurusKutusuTest,
  dusmanYerlestir, dusmanAdim, yardimaGelenler, gemiAyirAdim, oyuncuOlumAdim, hasarVer, firtinaYukle, hasarSapma, NPC_HIZ_C, simHaritaSec, limanYakinMi, LIMAN_SAVAS_KILIDI
} from '../../../shared/sim.js';
import { SARAPNEL_YARICAP, gecerliGulle } from '../../../shared/atisMekanik.js';
import { BOGULMUS_BASKIN, yalnizlikAdim } from '../../../shared/bogulmus.js';
import { HARITALAR, gecerliHaritaId } from '../../../shared/haritalar.js';
import { kenarDogrula, kenarGiris } from '../../../shared/haritaDuzeni.js';
import { KUZEY_FILO_AILE, DONMUS_FILO_REF, KAR_BOSS_REF, KAR_BOSS_TETIK_SAYI, tsiSaatBilgi } from '../../../shared/kuzeyIcerik.js';
import { RUH_BOSS_REF, RUH_BOSS_TETIK_SAYI, RUH_DOGUS_AYAR, ruhKristaliHesapla } from '../../../shared/npc/ruhFilo.js';
import { haritaNpcTanimlari, NPC_KAPALI_HARITALAR, FILO_HARITALARI, MAP1_FILO, MAP1_BOLGE_R, dogalGezi, map1GemiEk } from '../../../shared/npcHarita.js';
import {
  MAX_BORDA_SLOT, AKTIF_MAX_INCI_TOP_SV, AKTIF_MAX_OZEL_TOP_SV, MAX_TOP_MENZIL, MAX_KRITIK_SANS, MAX_ZIRH_DELME,
  inciTopSeviyeVeri, TUM_V2_KADEMELER, ozelTopBul, ozelTopTipiAl, ozelTopSeviyeVeri,
  GEMI_MODELLERI, TOP_SEVIYELER, guverteBonusHesapla, bordaStatHesapla, topGruplariHesapla, yelkenHizHesapla, yelkenDonusHesapla, v2SpaceAktifMi
} from '../../../shared/ekipman.js';
import { sunucuKaraKur } from '../../../shared/adaMaskeleri.js';
import {
  DenizDurumu, KaptanSchema, NpcSchema, SandikSchema, FiciSchema
} from '../schema/DenizDurumu.js';
import {
  MAX_AILE_NPC, MAX_TOPLAM_NPC, KORSAN_AILELERI, aileBul, aileKademeBul, aileDusmanlikBilgi, korsanNamiUnvan,
  npcRutbeBilgi, npcTerfiKademeHesapla, aileItibarTemizle, aileItibarGuncelle, aileNpcAtesAcabilirMi, dostKaleSiginakMi, aileCephaneciBonusu
} from '../../../shared/aileler.js';
import {
  skillAgaciDogrula, skillStatHesapla
} from '../../../shared/skiller.js';
import {
  UzamsalIzgara, AOI_GIR, AOI_CIK_KARE, AOI_OLAY
} from '../aoi.js';
import {
  canliOzellestirmeAl, canliOzellestirmeVarMi
} from '../canliOzellestirme.js';
import { geriBildirimEkle } from '../geriBildirim.js';
import { pazarAl, pazarDurum, pazarSat, pazarSnAdim } from '../pazar.js';
import { kaptanOzellikSenkronla } from '../kaptanOzellik.js';
import { ozellikStatHesapla, ozellikKazancUygula } from '../../../shared/ozellikler.js';
import { KAN_AYNI_KAPTAN } from '../../../shared/gunlukGorev.js';
import {
  statTopla, kartVeKaptanStat, gemiYuvaDogrula, kaptanDagilimDogrula, kartBul, KAPTAN_MUHUR_YUVA, KAPTAN_ASAMALARI
} from '../../../shared/kaptanKartlari.js';
import {
  Filo, aktifUyeSay, filoAktifIsaretle, filoBul, filoIdIleBul, filoHazineEkle, filoKaydet, filoGiris, filoKur, filoRenkDegistir, filoVergiDegistir, filodanCikar, filoyaKatil, uyeNoUret,
  filoListesiAl, filoBasvur, filoBasvuruYanitla, filoSubayDegistir, filoDuyuruGuncelle, filoDegisti,
  filoMuttefikMi, filoKarsiDusmanlar, filoOzetListe, filoDiplomasiIsle, filoKacakciHazineAl
} from '../filo.js';
import { MAX_RUTBE, RUTBE_GOSTERI_BEKLEME_MS } from '../../../shared/rutbe.js';
import {
  OC_SOGUMA_MS, OC_ODUL_ALTIN, OC_ODUL_INCI, OC_ODUL_XP, OC_ODUL_SIKKE, kanDavasiSebepBelirle
} from '../../../shared/kanDavasi.js';
import {
  MUHAFIZ_MAX_TOPLAM, MUHAFIZ_MESAFE_M, MUHAFIZ_MIN_KATILIM_ORAN, MUHAFIZ_HARITA_GECIS_SN,
  DENIZ_ADI, muhafizPayTemizle, oyuncuMuhafizHesapla
} from '../../../shared/ticaret.js';
import { filoAdalar, filoAdaKaydet } from '../filoAda.js';
import { ihaleBekleyenOdulleriAl, ihaleIstemciPaketi, ihaleSaatKontrol, ihaleTeklifIsle } from '../ihale.js';
import {
  filoAdaAdi, filoBinaSeviyesi, filoAdaSayisi, SAVUNMA_DONUS_SN, SAVUNMA_TAKIP, ADA_UYARI_SN, adaAcikMi, adaAdim, adaBagis, adaDostMu, adaAskeriDostMu, adaTerkEt, adaInsaatBitir, insaSureMetni, adaKuleDustu, adaKuleGelistir,
  adaBinaGelistir, adaFetihAdim, adaGemiBatti, adaGemiDondu, adaGemiYenile, adaKeresteAdim, adaSaldiriAltinda, adaSavunmaCagir, adaVuruldu, filoLimanindaMi, insaBittiMetni,
  kesintiDegistir, kesintiHesapla, kesintiPayOrani, vergiKazancEkle, vergiMetni, KESINTI_GUN_TAVAN, savunmaGemisiTanimi
} from '../../../shared/filoAda.js';
import {
  aylikNpcEkle, emekIsle, gulleAl, oyuncuIsle, cirakSeviyeKontrol, loncaPrimEkle, keresteSevkiyatBaslat, keresteSevkiyatPayAl
} from '../../../shared/filoEmek.js';
import {
  FILO_MAX_UYE, FILO_ISARET_COOLDOWN_MS, filoHasarCarpani, filoPvpHasarCarpani,
  filoIsaretBul, filoIsaretEngeli, filoRutbeBul, filoYoneticiMi
} from '../../../shared/filo.js';
import {
  KANUNSUZ_SURE_MS, KANUNSUZ_GUC_FARK_ORAN, savasGucuHesapla, batisSikkeKaybi, kanunsuzTetiklenirMi, kanunsuzOdulAltin, pvpMoralCarpaniHesapla
} from '../../../shared/faz2Ekonomi.js';
import { MAP1_BOSS_REF, MAP1_BOSS_TETIK_SAYI } from '../../../shared/haritaCanlilik.js';
import { REFAKAT_TIPLERI, refakatGemiKur, refakatAdim } from '../../../shared/refakat.js';
import { AV_YOK, SURE_C, boySinifi, avOdulu, haritaBaliklari, balikYeri } from '../../../shared/canliHarita.js';
import { KULE_ALARM_SN, KULE_MAX_SEVIYE, kuleAlarmaGirer, kuleEsitle, kuleSirasi } from '../../../shared/kule.js';

export const OYUN_SURUM = 'Return V1.3';
export const TICK_HZ = 20;
const TICK_MS = 1000 / TICK_HZ; // 50 ms = 20 Hz
// Kan Denizi günlük sayımı: "atıcı|kurban" → bugün sayılan hasar ve batırma (bütün odalarda ortak)
const kanSayim = { gun: '', cift: new Map<string, { hasar: number; batirma: number }>() };
const PVP_NEFSI_MUDAFAA_MS = 90_000; // İlk saldıran takibi için aktif PvP çatışma penceresi (90 sn)

interface NpcTanim {
  id: string;
  sv: number;
  ad: string;
  tip: string;
  maxHp: number;
  zirh?: number;
  bazHasar: number;
  olcek: number;
  altin: number;
  xp: number;
  inci: number;
  inciSans?: number;
  inciKademe: string | boolean;
  ruhKristalMin?: number;
  ruhKristalMax?: number;
  yenidenSn?: number;
  dalisSureSn?: number;
  gulleIkmal?: number;
  aileId?: string;
  kademe?: number;
  muhimmat?: string;
  gecici?: boolean;
  catismaId?: string;
  rakipNpcId?: string;
  evX?: number;
  evZ?: number;
  minMenzil?: number;
  maxMenzil?: number;
  takipMax?: number;
}

// Yalnızca 2 Korsan Ailesi (Kara Lotus Hanedanı · Kızıl Jaguarlar) — haritanın her yerinde gezip savaşırlar!
const NPC_TANIM: NpcTanim[] = [];

// Hat Savunması Noktası: gemiyi düşmanın ÜSTÜNE değil, düşmanla kendi ev tarafımız (evX, evZ) ARASINDAKI
// borda hattına yerleştirir; aynı savaştaki dost gemileri birbirinin içine girmeden 46m aralıkla yan yana dizer!
function hatSavunmaNoktasi(evX: number, evZ: number, dusX: number, dusZ: number, siraIdx = 0, toplam = 1, mesafe = 70) {
  let ux = evX - dusX;
  let uz = evZ - dusZ;
  let d = Math.hypot(ux, uz);
  if (d < 12) {
    ux = evX || 1;
    uz = evZ || 0;
    d = Math.max(1, Math.hypot(ux, uz));
  }
  ux /= d; uz /= d;
  // Dik hat ekseni (yan yana dizilim)
  const px = -uz, pz = ux;
  const slot = siraIdx - (toplam - 1) * 0.5;
  const yan = slot * 46;
  // Kanat gemileri hafifçe öne kavis alır (hilal hat savunması: düşmanı kendi tarafımıza sızdırmaz!)
  const ileriKavis = Math.min(10, Math.abs(slot) * 4);
  const sinir = HARITA_YARI - 24;
  const dene = (mEk: number, yCarpan: number) => {
    const x = clamp(dusX + ux * (mesafe - ileriKavis + mEk) + px * (yan * yCarpan), -sinir, sinir);
    const z = clamp(dusZ + uz * (mesafe - ileriKavis + mEk) + pz * (yan * yCarpan), -sinir, sinir);
    if (!karada(x, z, 22) && !limanda(x, z) && Math.hypot(x - LIMAN.guvenli.x, z - LIMAN.guvenli.z) > (LIMAN.guvenli.r || 72) + 32) {
      return { x, z };
    }
    return null;
  };
  return dene(0, 1) || dene(14, 1) || dene(0, 0.5) || dene(24, 0.4) || dene(0, -0.6) || {
    x: clamp(dusX + ux * mesafe, -sinir, sinir),
    z: clamp(dusZ + uz * mesafe, -sinir, sinir)
  };
}

// Hedefin üstüne binmek yerine kendi savunma tarafımızda 68m borda noktası seçer
function bordaNokta(kaynak: any, hedef: any, mesafe = 68) {
  if (Number.isFinite(kaynak.evX) && Number.isFinite(kaynak.evZ)) {
    return hatSavunmaNoktasi(kaynak.evX, kaynak.evZ, hedef.x, hedef.z, 0, 1, mesafe);
  }
  const aci = Math.atan2(kaynak.z - hedef.z, kaynak.x - hedef.x);
  const yon = ((kaynak.ph || 0) % 2) < 1 ? 1 : -1;
  const a = aci + yon * 0.72;
  return {
    x: Math.max(-(HARITA_YARI - 12), Math.min(HARITA_YARI - 12, hedef.x + Math.cos(a) * mesafe)),
    z: Math.max(-(HARITA_YARI - 12), Math.min(HARITA_YARI - 12, hedef.z + Math.sin(a) * mesafe))
  };
}

const BOSS_TETIK_SAYI = 25;
const m2FiloSuyu = HARITALAR.map2.donmusFilo; // Donmuş Filo'nun gece yarısı çıktığı su

// Map 1 Rakip Aile Çifti: Kara Lotus Hanedanı ↔ Kızıl Jaguarlar (tüm haritada dinamik çarpışma!)
const CATISMA_CIFTLERI: [string, string][] = [
  ['lotus', 'kizilbas']
];
// Unutulmuşların Adası: filonun gezdiği sular (shared/npcHarita.js MAP1_FILO). İki ailenin aynı noktada gemisi varsa orası cephedir
const MAP1_CEPHELER: [number, number][] = [...new Map(MAP1_FILO.map(([, , x, z]) => [`${x},${z}`, [x, z] as [number, number]])).values()];
function cepheIcindeMi(s: any, x: number, z: number, pay = 290) {
  if (!Number.isFinite(s?.bolgeX) || !Number.isFinite(s?.bolgeZ)) return true;
  return Math.hypot(x - s.bolgeX, z - s.bolgeZ) <= pay;
}

// Çekirdek Ekonomi İnci & Ganimet Dağılımı (Etkinliksiz · Enflasyonsuz Net Eğri):
// · 'yok' (Gözcü SV.2): 0 İnci (saf Altın + +12 Gülle)
// · 'akinci' (Akıncı SV.3–4): %35 şansla 2–4 İnci (+18 Gülle)
// · 'korvet' (Korvet/Kalyon SV.4–5): Garanti 6–10 İnci (+25 Gülle)
// · 'amiral' (Sancak Gemisi SV.6–7): Garanti 20–30 İnci (+40 Gülle)
function kademeliInciDusur(kademe: string | boolean, ekSans = 0): { miktar: number; jackpot: boolean } {
  if (!kademe || kademe === 'yok' || kademe === 'dusuk') return { miktar: 0, jackpot: false };
  const tur = kademe === true ? 'akinci' : String(kademe);
  const r = Math.random();
  if (tur === 'akinci' || tur === 'orta') {
    const p = Math.max(0, r - ekSans);
    if (p < 0.005) return { miktar: 12 + Math.floor(Math.random() * 5), jackpot: true }; // %0.5 şansla 12–16 nadir inci kesesi
    if (p < 0.35) return { miktar: 2 + Math.floor(Math.random() * 3), jackpot: false };   // %35 şansla 2–4 İnci
    return { miktar: 0, jackpot: false };
  }
  if (tur === 'korvet' || tur === 'yuksek') {
    const ek = r < ekSans ? 2 : 0;
    return { miktar: 6 + Math.floor(Math.random() * 5) + ek, jackpot: false }; // Garanti 6–10 (+2) İnci
  }
  // 'amiral' / 'sancakbeyi' (SV.6–SV.7 Sancak Gemisi)
  const ek = r < ekSans ? 4 : 0;
  return { miktar: 20 + Math.floor(Math.random() * 11) + ek, jackpot: false }; // Garanti 20–30 (+4) İnci
}

const REFERANS_MERKEZ = { id: '', x: 25, z: -20, v: 0, h: 0, hp: 100 };
const BOS_HEDEF = { id: '', x: 25, z: -20, v: 0, h: 0, hp: 0 }; // Denizde yalnız balık avlayan varsa NPC'ler saldırmadan gezer

const SOHBET_MAX_UZUNLUK = 180;
const SOHBET_GECMIS_MAX = 60;
const SOHBET_ARALIK_MS = 450;
const SOHBET_PENCERE_MS = 5000;
const SOHBET_PENCERE_MAX = 4;
const GERI_BILDIRIM_MAX_UZUNLUK = 500;
const GERI_BILDIRIM_ARALIK_MS = 1500;
const GERI_BILDIRIM_PENCERE_MS = 60000;
const GERI_BILDIRIM_PENCERE_MAX = 5;

interface SohbetMesaj {
  id: number;
  gonderenId: string;
  ad: string;
  filoKisaltma: string;
  filoRenk: string;
  harita: string;
  metin: string;
  zaman: number;
}

interface OyuncuSim {
  id: string;
  client: Client;
  ad: string;
  seviye: number;
  batirilan: number;
  pvpSkor: number;
  pvpSeri: number;
  pvpSeriMs: number;
  kralKatiliPuan: number;
  seciliRozet: string;
  bossHasar: number;
  bossHasarKirli?: boolean;
  kanBekleyen?: { hasar: number; batirma: number };
  vurusKuyruk: any[];
  korsanNami: number;
  aileKesilen: Record<string, number>;
  aileItibar: { lotus: number; kizilbas: number };
  kanunsuzBitisMs: number;
  kargoDolu: number;
  seferNo: number;
  koruma: string;
  korumaAdet: number;
  refakatNo: number;
  pvpIlkSaldiran: Map<string, number>;
  skiller: Record<string, number | string>;
  guverteler: number[];
  ozellikSlotlari: (string | null)[];
  kartSistemi: { gemiYuvalari: (string | null)[]; kaptanDagilimi: number[]; kaptanMuhurler: (string | null)[] };
  gemiModeli: string;
  yelken: string;
  yelkenPaket: string;
  yelkenFloat: number;
  govde: string;
  govdeBoya: string;
  grupId: string;
  uyeNo: string; // Filo kaydındaki kalıcı numara (oturumdan bağımsız)
  rutbeSv: number;
  sonRutbeGosterMs?: number;
  acikOcUyeNolar: Set<string>;
  sonOcOdulMap: Map<string, number>;
  sonAdaHaracMs?: number;
  sonLoncaPrimMs?: number;
  sonDefterMs?: number;
  seyirSn?: number; // son sayımdan beri yol aldığı süre (emek)
  emekDegisti?: boolean;
  sonIhaleTeklifMs?: number;
  sonPazarMs?: number;
  sonAvMs?: number;
  sonPazarIsMs?: number;
  filoId: string;
  filoHazir: boolean;
  filoDavet: { filoId: string; gonderenNo: string; bitis: number } | null;
  sonFiloIsaretMs?: number;
  sohbetHazir: boolean;
  sohbetZamanlar: number[];
  geriBildirimZamanlar: number[];
  limanIcinde: boolean;
  korumaSure: number;
  sonKesilenler: Map<string, number[]>;
  hedef: { x: number; z: number } | null;
  otoSaldiri: { aktif: boolean; hedefTip: 'npc' | 'oyuncu' | ''; hedefId: string; muhimmat: string };
  s: any;
  schema: KaptanSchema;
  // AOI (İlgi Alanı) durumu — kişi başı O(1) amortize bellek & CPU!
  slot: number;
  aoiOyuncular: Set<string>;
  aoiNpcler: Set<string>;
  sonAoiX: number;
  sonAoiZ: number;
  sonImza: string;
  sonBenImza: string;
  paket: any[];
  degisti: boolean;
  benZorla: boolean;
}

interface NpcSim {
  tanim: NpcTanim;
  s: any;
  schema: NpcSchema;
  vuranlar: Set<string>;
  sonImza: string;
  paket: any[];
  degisti: boolean;
  gecici: boolean;
  catismaId: string;
  rakipNpcId: string;
  olusturmaMs: number;
  sonSeslenMs: number;
  sonOyuncuVurusMs?: number;
  sonOyuncuVuranId?: string;
  sonKritikMs?: number;
  // Filo rolü (gozcu/akinci/sancak/muhafiz) ve aile içi destek görevi (dost gemiye yardıma koşan gemi)
  rol?: string;
  destekDostId?: string;
  destekHedefId?: string;
  destekTip?: 'npc' | 'oyuncu';
  yardimOyId?: string; // savunmadaki yardımcının karşılık vereceği oyuncu (vuranlar'a yazılmaz: ödül payı doğurmaz)
  // Aile içi zafer & sınıf terfisi (2/4/6 zaferde rütbe + aile içi üst sınıfa terfi; batıp doğunca baslangicKademe'ye döner)
  baslangicKademe: number;
  zafer: number;
  rutbe: number;
  // Kervan refakatçisi: sahibinin yanında seyreder (aile NPC'si değildir)
  refakatSahibi?: string;
  refakatSira?: number;
  nisanId?: string; // fitili yanan NPC'nin nişan aldığı oyuncu
}

interface KaleDurum {
  alarm: number;
  sakinSure: number;
  uretimBekleme: number;
  sonSaldiriMs: number;
  sonAlarmDuyuruMs: number;
  sonSeslenMs: number;
  hakimiyet: number;
}

interface SandikSim {
  id: string;
  x: number;
  z: number;
  altin: number;
  inci: number;
  gulle: number;
  xp: number;
  nadir: boolean;
  omur: number;
  npcTip: string;
  vuranlar: Set<string>;
}

interface FiciSim {
  id: string;
  x: number;
  z: number;
  omur: number;
  hazir: number;
  sahipId: string;
  schema: FiciSchema;
}

const r2 = (n: number) => Math.round((n || 0) * 100) / 100;
const r3 = (n: number) => Math.round((n || 0) * 1000) / 1000;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// Elit gövde boyası yalnızca "bitis|#rrggbb|#rrggbb|#rrggbb" biçiminde kabul edilir (diğer her şey boş → varsayılan boya)
const GOVDE_BOYA_RE = /^(eskitme|lake|zirhli)(\|#[0-9a-fA-F]{6}){3}$/;
const GECERLI_ROZETLER = new Set(['', 'kral_katili', 'buz_taci']);
// Oyuncu bir NPC'yi vurmayı bıraktıktan bu kadar sonra NPC rakip aile gemisiyle savaşına geri döner
const OYUNCU_MESGUL_MS = 7000;
const filoRol = (n: NpcSim | null, rol: string) => { if (n) n.rol = rol; };
const oyuncuMesgul = (n: { sonOyuncuVurusMs?: number }, simdi = Date.now()) => simdi - (n.sonOyuncuVurusMs || 0) < OYUNCU_MESGUL_MS;
const govdeBoyaDogrula = (v: any) => (typeof v === 'string' && GOVDE_BOYA_RE.test(v) ? v : '');

// İstemciden gelen top listesini Demir · Altın · İnci (Sv.1..5) + 4 Özel Top (Sv.1..5) sistemine göre doğrular (hile koruması)
function topListesiDogrula(liste: any, kap: number) {
  if (!Array.isArray(liste)) return [];
  const out: any[] = [];
  for (let i = 0; i < Math.min(liste.length, kap); i++) {
    const t = liste[i];
    if (!t || typeof t !== 'object') continue;
    const oTip = ozelTopTipiAl(t);
    if (oTip) {
      const ot = ozelTopBul(oTip);
      const gSv = clamp(Math.floor(Number(t.gelisimSv) || 1), 1, AKTIF_MAX_OZEL_TOP_SV);
      const gv = ozelTopSeviyeVeri(oTip, gSv);
      if (ot && gv) {
        out.push({
          sv: ot.kademeSv,
          ozelTip: ot.id,
          gelisimSv: gSv,
          para: 'inci',
          hasar: gv.hasar,
          dolum: gv.dolum,
          menzil: Math.min(MAX_TOP_MENZIL, gv.menzil),
          isabet: gv.isabet,
          kritik: gv.kritik,
          kritikHasar: gv.kritikHasar,
          canCalma: 0,
          zirhDelme: 0
        });
        continue;
      }
    }
    const sv = Number(t.sv) || 1;
    const inciMi = t.para === 'inci' || sv >= 3;
    const altinMi = !inciMi && (sv === 2 || t.ad === 'Altın Top');
    const baz = TOP_SEVIYELER[inciMi ? 2 : altinMi ? 1 : 0];
    const gSv = inciMi ? clamp(Math.floor(Number(t.gelisimSv) || 1), 1, AKTIF_MAX_INCI_TOP_SV) : 0;
    const gVeri = inciMi ? inciTopSeviyeVeri(gSv) : null;
    const bazZirh = gVeri ? gVeri.zirhDelme : (baz.zirhDelmeBaz || 0);
    const zirhDelme = clamp(+(bazZirh).toFixed(1), 0, MAX_ZIRH_DELME);
    out.push({
      sv: baz.sv,
      ozelTip: '',
      gelisimSv: gSv,
      para: baz.para,
      hasar: baz.hasar,
      dolum: gVeri ? gVeri.dolum : baz.dolum,
      menzil: Math.min(MAX_TOP_MENZIL, gVeri ? gVeri.menzil : baz.menzil),
      isabet: gVeri ? gVeri.isabet : baz.isabet,
      kritik: +(Math.min(MAX_KRITIK_SANS, gVeri ? gVeri.kritik : baz.kritik)).toFixed(1),
      kritikHasar: gVeri ? gVeri.kritikHasar : 40.0,
      canCalma: 0,
      zirhDelme
    });
  }
  return out;
}

function varsayilanBordalar(model: any) {
  const demir = TOP_SEVIYELER[0];
  const mkTop = () => ({ ...demir, canCalma: 0, zirhDelme: 0 });
  const sol = Array.from({ length: Math.min(4, model.solKap) }, mkTop);
  const sag = Array.from({ length: Math.min(4, model.sagKap) }, mkTop);
  const on = Array.from({ length: Math.min(1, model.onKap) }, mkTop); // yeni oyuncu 9 topla başlar
  return {
    sol: bordaStatHesapla(sol, model.solKap),
    sag: bordaStatHesapla(sag, model.sagKap),
    on: bordaStatHesapla(on, model.onKap),
    gruplar: topGruplariHesapla(sol, on, sag)
  };
}

const GRUP_CAGRI_MS = 10 * 60000; // Başka denizdeki üyeye giden grup daveti bu süre geçerli

export class DenizOdasi extends Room<DenizDurumu> {
  static aktifOyuncuSayisi = 0;
  static aoiTasarrufYuzde = 0;
  static aktifOdalar = new Set<DenizOdasi>();
  static sohbetSeq = 1;
  static sohbetGecmisi: SohbetMesaj[] = [];

  static canliOzellestirmeYayinla(veri: any) {
    for (const oda of DenizOdasi.aktifOdalar) {
      try {
        oda.broadcast('canli_guncelle', veri);
      } catch {}
    }
  }

  static sohbetYayinla(mesaj: SohbetMesaj) {
    DenizOdasi.sohbetGecmisi.push(mesaj);
    if (DenizOdasi.sohbetGecmisi.length > SOHBET_GECMIS_MAX) {
      DenizOdasi.sohbetGecmisi.splice(0, DenizOdasi.sohbetGecmisi.length - SOHBET_GECMIS_MAX);
    }
    for (const oda of DenizOdasi.aktifOdalar) {
      for (const oy of oda.oyuncuSim.values()) {
        if (!oy.sohbetHazir) continue;
        try { oy.client.send('sohbet', mesaj); } catch {}
      }
    }
  }

  static cevrimiciYayinla() {
    let toplam = 0;
    for (const oda of DenizOdasi.aktifOdalar) toplam += oda.oyuncuSim.size;
    DenizOdasi.aktifOyuncuSayisi = toplam;
    for (const oda of DenizOdasi.aktifOdalar) {
      for (const oy of oda.oyuncuSim.values()) {
        if (!oy.sohbetHazir) continue;
        try { oy.client.send('sohbet_cevrimici', { sayi: toplam }); } catch {}
      }
    }
  }

  // Filo sayfasından gönderilen grup davetleri: davet edilen üye no -> davet
  private static grupCagrilari = new Map<string, { gonderenId: string; gonderenNo: string; kabul: boolean; bitis: number }>();
  private static *uyeBaglantilari(no: string) {
    for (const oda of DenizOdasi.aktifOdalar) for (const oy of oda.oyuncuSim.values()) if (no && oy.uyeNo === no) yield oy;
  }

  private static kervanSozlesmeleri = new Map<string, {
    anahtar: string;
    seferNo: number;
    tuccarUyeNo: string;
    tuccarId: string;
    tuccarAd: string;
    haritaId: string;
    hedefHarita: string;
    hedefAd: string;
    teminat: number;
    brutKar: number;
    inciOdul: number;
    itibarOdul: number;
    baslangicMs: number;
    muhafizlar: Map<string, {
      anahtar: string;
      uyeNo: string;
      oyuncuId: string;
      ad: string;
      payYuzde: number;
      kefaletAltin: number;
      yakinSn: number;
      toplamSn: number;
      ayriHaritaSn: number;
      catismaVar: boolean;
      fedakarBatti: boolean;
    }>;
  }>();

  private static oyuncuAnahtar(oy: OyuncuSim): string {
    return oy.uyeNo || `id:${oy.id}`;
  }

  private static oyuncuBulAnahtarla(anahtar: string): { oda: DenizOdasi; oy: OyuncuSim } | null {
    for (const oda of DenizOdasi.aktifOdalar) {
      for (const oy of oda.oyuncuSim.values()) {
        if ((oy.uyeNo && oy.uyeNo === anahtar) || `id:${oy.id}` === anahtar || oy.id === anahtar) {
          return { oda, oy };
        }
      }
    }
    return null;
  }

  private ayniRefakatDostuMu(a: OyuncuSim, b: OyuncuSim): boolean {
    const rtA = a.schema.refakatTuccarNo;
    const rtB = b.schema.refakatTuccarNo;
    const kA = DenizOdasi.oyuncuAnahtar(a);
    const kB = DenizOdasi.oyuncuAnahtar(b);
    if (rtA && (rtA === kB || rtA === rtB)) return true;
    if (rtB && rtB === kA) return true;
    return false;
  }

  /** Grup arkadaşları, aynı filo üyeleri, müttefik filo üyeleri ve aynı kervan refakatçileri birbirini vuramaz. */
  private dostOyuncuMu(a?: OyuncuSim | null, b?: OyuncuSim | null): boolean {
    if (!a || !b) return false;
    if (a.id === b.id) return true;
    if (a.grupId && a.grupId === b.grupId) return true;
    if (a.filoId && b.filoId && filoMuttefikMi(a.filoId, b.filoId)) return true;
    return this.ayniRefakatDostuMu(a, b);
  }

  private static filoUygula(oy: OyuncuSim, f: Filo | null) {
    oy.filoId = f?.id || '';
    oy.schema.filoId = f?.id || '';
    oy.schema.filoKisaltma = f?.kisaltma || '';
    oy.schema.filoRenk = f?.renk || '';
    const aktif = f ? aktifUyeSay(f) : 0;
    oy.s.filoHasarC = f ? filoHasarCarpani(aktif) : 1;
    oy.s.filoPvpHasarC = f ? filoPvpHasarCarpani(aktif) : 1;
  }

  /** Filo değişince çağrılır: her haritadaki üyelerin (ve az önce çıkanların) armasını, hasarını ve panelini yeniler. */
  private static filoYayinla(f: Filo, mesaj = '') {
    const ilgili: OyuncuSim[] = [];
    const cevrimici = new Map<string, string>(); // üye → bulunduğu harita
    for (const oda of DenizOdasi.aktifOdalar) for (const oy of oda.oyuncuSim.values()) {
      const uye = f.uyeler.find(u => u.no === oy.uyeNo);
      if (uye) { cevrimici.set(oy.uyeNo, oda.haritaId); uye.seviye = oy.seviye; uye.rutbeSv = oy.rutbeSv; }
      if (uye || oy.filoId === f.id) ilgili.push(oy);
    }
    const bugunAktif = aktifUyeSay(f);
    const gun = tsiSaatBilgi().gunAnahtar;
    if (oyuncuIsle(f, bugunAktif, gun)) filoKaydet();
    const filo = {
      id: f.id, ad: f.ad, kisaltma: f.kisaltma, renk: f.renk, kurucu: f.kurucu, reis: f.reis,
      subaylar: Array.isArray(f.subaylar) ? f.subaylar : [],
      duyuru: f.duyuru || '', duyuruYazan: f.duyuruYazan || '', duyuruZaman: f.duyuruZaman || 0,
      surum: f.surum, aktif: bugunAktif,
      vergiOran: f.vergiOran || 0, vergiZaman: f.vergiZaman || 0, hazineAltin: f.hazineAltin || 0, hazineInci: f.hazineInci || 0,
      kereste: f.kereste || 0, emek: f.emek || 0, emekGun: f.emekGun, emekDun: f.emekDun, oyuncuGun: f.oyuncuGun, oyuncuDun: f.oyuncuDun, aylik: f.aylik,
      mesai: f.mesai, sevkiyatGun: f.sevkiyatGun || '',
      muttefikler: f.muttefikler || [],
      dusmanlar: f.dusmanlar || [],
      muttefikGelen: f.muttefikGelen || [],
      muttefikGiden: f.muttefikGiden || [],
      muttefikOzet: filoOzetListe(f.muttefikler),
      dusmanOzet: filoOzetListe(f.dusmanlar),
      muttefikGelenOzet: filoOzetListe(f.muttefikGelen),
      karsiDusmanlar: filoKarsiDusmanlar(f.id),
      uyeler: f.uyeler.map(u => ({
        no: u.no, ad: u.ad, rutbe: filoRutbeBul(f, u.no), aktif: u.gun === gun, cevrimici: cevrimici.has(u.no), harita: cevrimici.get(u.no) || '',
        seviye: u.seviye || 1, rutbeSv: u.rutbeSv || 1, bagisAltin: u.bagisAltin || 0, bagisInci: u.bagisInci || 0,
        emek: u.emek, emekDun: u.emekDun, gulleGun: u.gulleGun || '',
        sevkiyatGun: u.sevkiyatGun || '', cirakGun: u.cirakGun || '', cirakSv: u.cirakSv || 0, kacakHazineGun: u.kacakHazineGun || ''
      })),
      basvurular: (f.basvurular || []).map(b => ({ no: b.no, ad: b.ad, seviye: b.seviye, not: b.not, zaman: b.zaman }))
    };
    for (const oy of ilgili) {
      const uye = cevrimici.has(oy.uyeNo);
      DenizOdasi.filoUygula(oy, uye ? f : null);
      if (!oy.filoHazir) continue;
      oy.client.send('filo_durum', { benNo: oy.uyeNo, filo: uye ? filo : null });
      if (mesaj) oy.client.send('filo_bilgi', { mesaj });
    }
  }

  // Defter her üyeye, deniz deniz haraç kazancı yalnız Başkan ve Yöneticilere gider. Büyük olduğu için filo_durum'a girmez; girişte ve sayfa açılınca yollanır
  private static defterYolla(client: any, uyeNo: string) {
    const f = filoBul(uyeNo);
    if (f) client.send('filo_defter', { filoId: f.id, defter: f.defter || [], ...(filoYoneticiMi(f, uyeNo) ? { vergiKazanc: f.vergiKazanc || {} } : {}) });
  }

  // ---- Filo Adası: durum server/src/filoAda.ts'te deniz başına tektir; o denizin bütün odaları ona uyar ----
  private get ada() { return filoAdalar[this.haritaId]; } // bu denizin adası; yoksa undefined
  private static sonAdaPaket = new Map<string, string>();
  private static sonAdaUyariMs = new Map<string, number>();
  private static kesintiGun = '';
  private static kesintiToplam = new Map<string, number>(); // kaptan|para → bugün kasaya giden pay
  private static adaPaketi(haritaId: string) {
    const filoAda = filoAdalar[haritaId], { sahip, kuleler, binalar, gemiStok, gemiMs, kesinti, keresteMs, fetih, fetihMs } = filoAda;
    return { haritaId, sahip, kuleler, binalar, gemiStok, gemiMs: sahip && gemiMs, kesinti, keresteMs: sahip && keresteMs, fetihMs, fetih: fetih && { ...fetih, yuzde: Math.floor(fetih.yuzde) }, saldiri: adaSaldiriAltinda(filoAda, Date.now()) };
  }
  private static adaYayinla(haritaId: string, duyuru = '') {
    for (const oda of DenizOdasi.aktifOdalar) if (oda.haritaId === haritaId) oda.adaEsitle();
    const paket = DenizOdasi.adaPaketi(haritaId), imza = JSON.stringify(paket);
    if (imza === DenizOdasi.sonAdaPaket.get(haritaId) && !duyuru) return;
    DenizOdasi.sonAdaPaket.set(haritaId, imza);
    filoAdaKaydet();
    for (const oda of DenizOdasi.aktifOdalar) for (const oy of oda.oyuncuSim.values()) if (oy.filoHazir) oy.client.send('filo_ada', { ...paket, simdi: Date.now(), duyuru });
  }
  // ---- Seafight Kapalı Teklif İhale: durum server/src/ihale.ts'te tektir ----
  private static sonIhaleAdimMs = 0;
  private static ihaleYayinlaHerkese(simdi = Date.now()) {
    for (const oda of DenizOdasi.aktifOdalar) {
      for (const oy of oda.oyuncuSim.values()) {
        if (!oy.filoHazir) continue;
        oy.client.send('ihale_durum', ihaleIstemciPaketi(oy.uyeNo, simdi));
      }
    }
  }
  private static ihaleOdulleriTeslimEt(uyeNo: string) {
    if (!uyeNo) return;
    let hedefClient: any = null;
    for (const h of DenizOdasi.uyeBaglantilari(uyeNo)) {
      if (h.filoHazir) { hedefClient = h.client; break; }
    }
    if (!hedefClient) return;
    const oduller = ihaleBekleyenOdulleriAl(uyeNo);
    if (!oduller.length) return;
    hedefClient.send('ihale_odul', { oduller });
  }
  private static ihaleSnAdim(simdi: number) {
    if (simdi - DenizOdasi.sonIhaleAdimMs < 950) return;
    DenizOdasi.sonIhaleAdimMs = simdi;
    const r = ihaleSaatKontrol(simdi);
    if (!r.sonuclandi) return;
    for (const uyeNo of r.kazananUyeler) DenizOdasi.ihaleOdulleriTeslimEt(uyeNo);
    DenizOdasi.ihaleYayinlaHerkese(simdi);
  }
  private adaEsitle() {
    for (const n of this.npcSim) {
      if (n.s.tip !== 'kule') continue;
      const k = this.ada?.kuleler[kuleSirasi(n.tanim.id)];
      if (!k) continue;
      if (kuleEsitle(n.s, k)) { n.vuranlar.clear(); n.sonOyuncuVuranId = undefined; }
      if (n.tanim.kademe !== k.seviye) {
        n.tanim.kademe = n.tanim.sv = k.seviye;
        n.tanim.maxHp = n.s.maxHp;
        n.schema.kademe = n.schema.sv = k.seviye;
      }
      this.npcSchemaYaz(n.schema, n.s);
    }
  }
  private adaSaldiranlar = new Map<string, number>(); // bu odada kulelere vuran oyuncu → son vuruş
  private adaKuleVuruldu(oy: OyuncuSim) {
    const simdi = Date.now(), sahip = this.ada.sahip;
    adaVuruldu(this.ada, simdi);
    this.adaSaldiranlar.set(oy.id, simdi);
    if (!sahip || simdi - (DenizOdasi.sonAdaUyariMs.get(this.haritaId) || 0) < ADA_UYARI_SN * 1000) return;
    DenizOdasi.sonAdaUyariMs.set(this.haritaId, simdi);
    const paket = {
      tip: 'ada', ad: `${filoAdaAdi(this.haritaId)} Saldırı Altında`, ikon: '⚔️', renk: '#e2483d', mesaj: 'adaya saldırıyor!', gonderenAd: oy.ad, filoKisaltma: filoBul(oy.uyeNo)?.kisaltma || '—',
      haritaId: this.haritaId, x: Math.round(oy.s.x), z: Math.round(oy.s.z), zaman: simdi
    };
    for (const u of filoIdIleBul(sahip.id)?.uyeler || []) for (const h of DenizOdasi.uyeBaglantilari(u.no)) h.client.send('filo_isaret_geldi', paket);
  }
  // Kuleler yıkıkken iç limandaki filoları o denizin bütün odalarında sayar, adayı doldurur
  private static sonFetihMs = new Map<string, number>();
  private static adaFetih(haritaId: string, simdi: number): string {
    const filoAda = filoAdalar[haritaId], dt = Math.min(2, (simdi - (DenizOdasi.sonFetihMs.get(haritaId) || 0)) / 1000), icerde = new Map<string, any>();
    DenizOdasi.sonFetihMs.set(haritaId, simdi);
    if (adaAcikMi(filoAda)) for (const oda of DenizOdasi.aktifOdalar) if (oda.haritaId === haritaId) for (const oy of oda.oyuncuSim.values()) {
      const filo = oy.s.hp > 0 && filoLimanindaMi(oda.haritaId, oy.s.x, oy.s.z) && filoBul(oy.uyeNo);
      if (!filo) continue;
      if (!adaAskeriDostMu(filoAda, filo.id, filoMuttefikMi)) oda.adaSaldiranlar.set(oy.id, simdi);
      const f = icerde.get(filo.id);
      if (f) f.adet++;
      else icerde.set(filo.id, { id: filo.id, ad: filo.ad, kisaltma: filo.kisaltma, renk: filo.renk, adet: 1, adaSayi: filoAdaSayisi(filoAdalar, filo.id) });
    }
    const r = adaFetihAdim(filoAda, dt, simdi, [...icerde.values()], filoMuttefikMi);
    if (!r) return '';
    for (const oda of DenizOdasi.aktifOdalar) if (oda.haritaId === haritaId) oda.adaSaldiranlar.clear();
    return `${r.yeni.ad} filosu ${filoAdaAdi(haritaId)}'nı ele geçirdi!`;
  }
  // Saniyede bir, hangi denizde oyuncu olursa olsun: biten inşaatlar ve saat başı kereste
  private static sonAdaIsMs = 0;
  private static adaIsAdim(simdi: number) {
    if (simdi - DenizOdasi.sonAdaIsMs < 950) return;
    DenizOdasi.sonAdaIsMs = simdi;
    for (const [haritaId, filoAda] of Object.entries(filoAdalar)) DenizOdasi.adaIs(haritaId, filoAda, simdi);
  }
  private static adaIs(haritaId: string, filoAda: (typeof filoAdalar)[string], simdi: number) {
    const biten = adaInsaatBitir(filoAda, simdi);
    let degisti = adaAdim(filoAda, simdi, filoIdIleBul) || biten.length > 0;
    const filo = filoAda.sahip && filoIdIleBul(filoAda.sahip.id);
    if (filo) for (const b of biten) DenizOdasi.filoYayinla(filo, `${filoAdaAdi(haritaId)}: ${insaBittiMetni(b)}`);
    const once = filoAda.keresteMs, kereste = adaKeresteAdim(filoAda, filo || null, simdi, tsiSaatBilgi(simdi).gunAnahtar, haritaId);
    if (filo && kereste) { filoDegisti(filo); DenizOdasi.filoYayinla(filo, `Kereste Kampı: +${kereste} Kereste Filo Kasasına girdi.`); }
    if (filo && filoAda.keresteMs !== once) degisti = true;
    if (degisti) DenizOdasi.adaYayinla(haritaId);
  }
  /** Üyenin emeği: Filo Seviyesi, kereste, günlük mesai ve gülle payı bundan büyür. */
  private static emekVer(oy: OyuncuSim, tur: string, miktar = 1) {
    const f = filoBul(oy.uyeNo);
    if (!f) return;
    const onceA = f.hazineAltin || 0, onceI = f.hazineInci || 0, onceK = f.kereste || 0;
    if (emekIsle(f, oy.uyeNo, tur, miktar, tsiSaatBilgi().gunAnahtar)) {
      oy.emekDegisti = true;
      if ((f.hazineAltin || 0) !== onceA || (f.hazineInci || 0) !== onceI || (f.kereste || 0) !== onceK) {
        filoDegisti(f);
        DenizOdasi.filoYayinla(f);
      } else {
        filoKaydet();
      }
    }
  }
  // Saniyede bir: savunma gemilerinin çıkışı, hedefi, limana dönüşü ve adanın fethi
  private adaSnAdim() {
    const simdi = Date.now(), filoAda = this.ada;
    const duyuru = DenizOdasi.adaFetih(this.haritaId, simdi);
    let hedef: OyuncuSim | null = null, son = 0;
    for (const [id, ms] of this.adaSaldiranlar) {
      const oy = this.oyuncuSim.get(id);
      if (!oy || oy.s.hp <= 0 || simdi - ms > SAVUNMA_DONUS_SN * 1000 || adaAskeriDostMu(filoAda, oy.filoId, filoMuttefikMi)) { this.adaSaldiranlar.delete(id); continue; }
      if (ms > son) { son = ms; hedef = oy; }
    }
    let denizde = 0;
    for (let i = this.npcSim.length - 1; i >= 0; i--) {
      const n = this.npcSim[i];
      if (n.s.tip !== 'savunma') continue;
      if (n.s.hp > 0 ? !hedef || !filoAda.sahip : n.s.dead >= 5.5) { if (n.s.hp > 0) adaGemiDondu(filoAda); this.dinamikNpcSil(n); continue; }
      if (n.s.hp <= 0) continue;
      denizde++;
      if (!oyuncuMesgul(n, simdi) || !this.oyuncuSim.get(n.sonOyuncuVuranId || '')?.s.hp) this.savunmaHedefle(n, hedef!, simdi);
    }
    if (filoAda.sahip) adaGemiYenile(filoAda, simdi, denizde);
    if (hedef) for (let adet = adaSavunmaCagir(filoAda, simdi, denizde), i = 0; i < adet; i++) {
      this.kuzeyNpcEkle(savunmaGemisiTanimi(this.haritaId, filoAda, denizde + i, `ada_savunma_${this.npcSeq++}`), 0, 0, 0, 0, i, true);
      const n = this.npcSim[this.npcSim.length - 1];
      n.s.takipGorus = SAVUNMA_TAKIP;
      this.savunmaHedefle(n, hedef, simdi);
    }
    DenizOdasi.adaYayinla(this.haritaId, duyuru);
  }
  private savunmaHedefle(n: NpcSim, oy: OyuncuSim, simdi: number) {
    n.s.saldiriSure = KULE_ALARM_SN;
    n.vuranlar.add(oy.id);
    n.sonOyuncuVuranId = oy.id;
    n.sonOyuncuVurusMs = simdi;
  }

  private oyuncuSim = new Map<string, OyuncuSim>();
  private npcSim: NpcSim[] = [];
  private npcById = new Map<string, NpcSim>();
  private bossNpc: NpcSim | null = null;
  private sandikSim: SandikSim[] = [];
  private ficilarSim: FiciSim[] = [];
  private mermiler: any[] = [];
  private bekleyenYankilar: Array<{ aticiId: string; hedefTip: string; hedefId: string; tx: number; tz: number; kalanSn: number; yankiBilgi: any }> = [];
  private sarapnelIslenen = new Set<number>();
  private kiyametIslenen = new Set<number>();
  private gruplar = new Map<string, Set<string>>();
  private oyuncuIzgara = new UzamsalIzgara();
  private npcIzgara = new UzamsalIzgara();
  private tmpAoiSet = new Set<string>();
  private tmpOlaySet = new Set<string>();
  private tmpVurusSet = new Set<string>();
  private tmpNpcVurusSet = new Set<string>();
  private tmpYeniIdSet = new Set<string>();
  private vurusTopluAktif = false;
  private tmpNpcStates: any[] = [];
  private tmpOyStates: any[] = [];
  private tmpCarpismalar: any[] = [];
  private carpismaCd = new Map<string, number>();
  private tickSayac = 0;
  private slotSeq = 0;
  private aoiPotansiyel = 0;
  private aoiGonderilen = 0;
  private grupSeq = 1;
  private salvoSeq = 1;
  private sandikSeq = 1;
  private ficiSeq = 1;
  private npcSeq = 1;
  private kaleDurum = new Map<string, KaleDurum>();
  private catismaSayac = 8;
  private catismaCiftIdx = 0;
  private aktifCatismalar: { id: string; aIds: string[]; bIds: string[]; baslangicMs: number }[] = [];
  private haritaId: 'map1' | 'map2' | 'map3' | 'ruh' | 'cam' | 'baharat' | 'karayip' | 'cin' | 'endulus' | 'avustralya' | 'misir' | 'japonya' | 'afrika' | 'sibirya' | 'kanada' | 'muson' = 'map3';
  private ruhB1Kesilen = 0;
  private tipiSayac = 160; // Map 2: ilk tipi 160 sn sonra, devamında 360 sn'de bir 75 sn sürer
  private tipiKalan = 0;
  private sonGeceYarisiGun = '';
  private geceYarisiKalan = 0;

  onCreate(options: any = {}) {
    DenizOdasi.aktifOdalar.add(this);
    sunucuKaraKur();
    this.haritaId = gecerliHaritaId(options?.harita);
    simHaritaSec(this.haritaId);
    this.maxClients = 100;
    this.setState(new DenizDurumu());
    this.state.surum = OYUN_SURUM;
    this.state.harita = this.haritaId;
    this.state.tickHz = TICK_HZ;
    this.patchRate = TICK_MS; // 50 ms → 20 Hz binary delta sync

    // 1) Bağımsız güney-orta başlangıç korsanları + beklemedeki Dünya Boss'u
    this.npcSim = NPC_TANIM.map((tanim, i) => {
      const s = yeniGemi({
        ph: i * 1.35,
        sv: tanim.sv || 1,
        tip: tanim.tip,
        maxHp: tanim.maxHp,
        zirh: tanim.zirh || 0,
        bazHasar: tanim.bazHasar,
        hp: tanim.tip === 'boss' ? 0 : tanim.maxHp,
        gemiOlcek: tanim.olcek,
        muhimmat: tanim.muhimmat || 'demir',
        evX: tanim.evX,
        evZ: tanim.evZ,
        minMenzil: tanim.minMenzil,
        maxMenzil: tanim.maxMenzil,
        takipMax: tanim.takipMax
      });
      dusmanYerlestir(s, REFERANS_MERKEZ, true);
      if (tanim.tip === 'boss') {
        s.hp = 0;
        s.dead = 99;
      }
      const schema = new NpcSchema();
      schema.id = tanim.id;
      schema.ad = tanim.ad;
      schema.tip = tanim.tip;
      schema.maxHp = tanim.maxHp;
      schema.aileId = tanim.aileId || '';
      schema.kademe = tanim.kademe || 1;
      schema.sv = tanim.sv || 1;
      schema.olcek = tanim.olcek || 1;
      this.state.npcler.set(tanim.id, schema);
      const nSim: NpcSim = {
        tanim,
        s,
        schema,
        vuranlar: new Set<string>(),
        sonImza: '',
        paket: [tanim.id, r2(s.x), r2(s.z), r3(s.h), r2(s.v), Math.max(0, Math.round(s.hp)), 0, r2(s.dead || 0), 0],
        degisti: true,
        gecici: false,
        catismaId: '',
        rakipNpcId: '',
        olusturmaMs: Date.now(),
        sonSeslenMs: 0,
        baslangicKademe: tanim.kademe || 1,
        zafer: 0,
        rutbe: 0
      };
      this.npcById.set(tanim.id, nSim);
      this.npcIzgara.guncelle(tanim.id, s.x, s.z);
      return nSim;
    });
    this.bossNpc = this.npcSim.find(n => n.tanim.tip === 'boss') || null;

    // 2) Harita-bazlı NPC Filosu
    if (NPC_KAPALI_HARITALAR.includes(this.haritaId)) {
      // NPC'ler bu haritada şimdilik kapalı (shared/npcHarita.js)
    } else if (this.haritaId === 'map1') {
      // Map 1: Yalnızca Kara Lotus & Kızılbaşlar (aile başı 6 kalıcı gemi: kendi suları + iki ortak cephe)
      for (let aIdx = 0; aIdx < KORSAN_AILELERI.length; aIdx++) {
        const aile = KORSAN_AILELERI[aIdx];
        this.kaleDurum.set(aile.id, {
          alarm: 0,
          sakinSure: 0,
          uretimBekleme: 3,
          sonSaldiriMs: 0,
          sonAlarmDuyuruMs: 0,
          sonSeslenMs: 0,
          hakimiyet: 10
        });
        const maxK = aile.kademeler.length;
        for (const [aileId, kademe, sx, sz, grup] of MAP1_FILO) {
          if (aileId !== aile.id) continue;
          filoRol(this.aileNpcUret(aile.id, kademe, {
            gecici: false,
            sessiz: true,
            serbestGez: true,
            ilkSektorDogus: true,
            cephedeDiril: true, // Batınca kendi sularında yeniden doğar → hiçbir cephe boş kalmaz!
            agresifGorus: 118,
            bolgeX: sx,
            bolgeZ: sz,
            bolgeR: MAP1_BOLGE_R,
            bolgeOran: 0.90,
            gezi: { ...dogalGezi(aile.id, kademe, sx, sz, MAP1_BOLGE_R), ...map1GemiEk(aile.id, kademe, grup) }
          }), kademe === maxK ? 'sancak' : kademe === 1 ? 'gozcu' : kademe === maxK - 1 && maxK > 3 ? 'muhafiz' : 'akinci');
        }
      }
      this.haritaDevriyeKur('map1', true); // Filo Adası kuleleri
    } else if (this.haritaId === 'map2') {
      // Map 2 (Donmuş Kuzey Fiyordu): Kuzey Buzul Devriyesi
      this.kuzeyDevriyeKur();
    } else if (this.haritaId === 'map3') {
      // Map 3 (Santorini & Ege Suları): Tek tip beyaz yelkenli Ege Filosu devriyesi + beklemede Amaterasu bossu
      this.haritaDevriyeKur('map3');
      const bRef: any = MAP1_BOSS_REF;
      const bSim = this.kuzeyNpcEkle({ ...bRef }, bRef.dogusX || 20, bRef.dogusZ || -20, bRef.dogusMinR || 35, bRef.dogusMaxR || 120, 0, false);
      bSim.s.hp = 0;
      bSim.s.dead = 99;
      this.npcSchemaYaz(bSim.schema, bSim.s);
      this.bossNpc = bSim;
    } else if (this.haritaId === 'ruh') {
      // Ruh Ağacı Koyu (Gizli Gece Boyutu): 6 × B1 Abis Hayaleti + 2 × A1 Obsidyen Ruh Muhafızı
      this.haritaDevriyeKur('ruh');
    } else if (FILO_HARITALARI.includes(this.haritaId)) {
      this.haritaDevriyeKur(this.haritaId);
    }

    this.onMessage('kuzey_test_olay', (client, veri: any) => {
      if (this.haritaId !== 'map2') return;
      simHaritaSec('map2');
      const oy = this.oyuncuSim.get(client.sessionId);
      if (veri?.tip === 'tipi') this.tipiBaslat(65);
      if (veri?.tip === 'geceyarisi') this.geceYarisiBaslat(true);
      if (veri?.tip === 'karli_boss') this.karliBossCagir(oy?.ad || null);
    });

    // İstemci mesajları (tüm kararlar ve hesaplar yalnız sunucuda!)
    this.onMessage('rota', (client, veri: any) => {
      simHaritaSec(this.haritaId); // HARITA_YARI haritaya özel
      const oy = this.oyuncuSim.get(client.sessionId);
      const os = oy?.s as any;
      if (!oy || os.hp <= 0) return;
      if (os.baskinda && os.baskinT >= BOGULMUS_BASKIN.durusSn) { oy.hedef = null; return; }
      if (!veri || veri.dur || !Number.isFinite(veri.x) || !Number.isFinite(veri.z)) {
        oy.hedef = null; os.avHizC = 1;
        return;
      }
      os.avHizC = clamp(Number(veri.h) || 1, 0.1, 1); // balık avında yavaş seyir: yalnız yavaşlatır
      oy.hedef = {
        x: clamp(Number(veri.x), -HARITA_YARI, HARITA_YARI),
        z: clamp(Number(veri.z), -HARITA_YARI, HARITA_YARI)
      };
    });

    // Batan oyuncu "Yeniden Yelken Aç" dedi (dirilme süresi oyuncuOlumAdim içinde yine denetlenir)
    this.onMessage('diril', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (oy && oy.s.hp <= 0) oy.s.dirilIstek = true;
    });

    this.onMessage('ekipman', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy || !veri || typeof veri !== 'object') return;
      this.ekipmanUygula(oy, veri);
    });

    this.onMessage('ates', (client, veri: any) => {
      simHaritaSec(this.haritaId);
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy || !veri || typeof veri !== 'object') return;
      this.atesIsle(oy, veri);
    });

    this.onMessage('oto_saldiri', (client, veri: any) => {
      simHaritaSec(this.haritaId);
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy || !veri || typeof veri !== 'object') return;
      this.otoSaldiriAyarla(oy, veri);
    });

    this.onMessage('yetenek', (client, veri: any) => {
      simHaritaSec(this.haritaId);
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy || !veri || oy.s.hp <= 0) return;
      this.yetenekIsle(oy, String(veri.tur || ''));
    });

    this.onMessage('zipkin', (client, veri: any) => {
      simHaritaSec(this.haritaId);
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy || !veri || oy.s.hp <= 0) return;
      this.zipkinIsle(oy, veri);
    });

    // ---- Balık avı: balığın yeri saatten hesaplanır (shared/canliHarita.js); süreyi ve ödülü sunucu tutar ----
    this.onMessage('av_vur', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId), simdi = Date.now(), no = Number(veri?.no), b = haritaBaliklari(this.haritaId).get(no);
      if (!oy || !b || oy.s.hp <= 0 || simdi - (oy.sonAvMs || 0) < 400) return;
      oy.sonAvMs = simdi;
      const a = this.avlar.get(no), t = Number(veri.t), p = balikYeri(b, Math.abs(t - simdi / 1000) < 900 ? t : simdi / 1000); // istemcinin saati biraz kaymış olabilir
      if ((a && a.bitis > simdi) || Math.hypot(p.x - oy.s.x, p.z - oy.s.z) > 300) { client.send('av_red', { no }); return; }
      for (const [n, q] of this.avlar) if (q.kim === client.sessionId) this.avBirak(n);
      this.avlar.set(no, { kim: client.sessionId, bas: simdi, bitis: simdi + 90000 });
      this.broadcast('av_durum', { no, hal: 'avda', kim: client.sessionId, sn: 90 }, { except: client });
    });
    this.onMessage('av_bitti', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId), simdi = Date.now(), no = Number(veri?.no), b = haritaBaliklari(this.haritaId).get(no), a = this.avlar.get(no);
      if (!oy || !b) return;
      if (!a || a.kim !== client.sessionId || a.bitis < simdi || oy.s.hp <= 0 || simdi - a.bas < boySinifi(b.olcek).sure * SURE_C[SURE_C.length - 1] * 900) { client.send('av_red', { no }); return; }
      this.avlar.set(no, { kim: '', bas: simdi, bitis: simdi + AV_YOK * 1000 });
      this.broadcast('av_durum', { no, hal: 'yok', sn: AV_YOK }, { except: client });
      const o = avOdulu(this.haritaId, b), oz = oy.s.oz;
      client.send('av_odul', { no, ad: b.canli.ad, altin: o.altin && ozellikKazancUygula(o.altin, oz?.altinYuzde || 0), inci: o.inci && ozellikKazancUygula(o.inci, (oz?.inciXpYuzde || 0) + (oz?.inciYuzde || 0)) });
    });
    this.onMessage('av_kac', (client, veri: any) => {
      const no = Number(veri?.no);
      if (this.avlar.get(no)?.kim === client.sessionId) this.avBirak(no);
    });

    // Admin testi: baskını beklemeden yalnız isteyen kaptanın üstüne çağırır
    this.onMessage('bogulmus_test', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (oy && oy.s.hp > 0 && !(oy.s as any).baskinda) this.bogulmusBaslat(oy);
    });

    this.onMessage('boss_cagir', (client) => {
      simHaritaSec(this.haritaId);
      const oy = this.oyuncuSim.get(client.sessionId);
      if (this.haritaId === 'map2') { this.karliBossCagir(oy?.ad || null); return; }
      if (this.haritaId === 'ruh') { this.ruhBossCagir(oy?.ad || null); return; }
      if (this.haritaId === 'map3') { this.bossCagir(oy?.ad || null); return; }
    });

    // Admin denemesi (yayında kapalı): kuleyi bir seviye geliştir ya da yık
    this.onMessage('kule_test', (client, veri: any) => {
      if (process.env.NODE_ENV === 'production') return;
      const n = this.npcById.get(String(veri?.id || ''));
      if (!n || n.s.tip !== 'kule' || n.s.hp <= 0) return;
      if (veri.yik) {
        const oy = this.oyuncuSim.get(client.sessionId);
        if (oy) this.adaKuleVuruldu(oy);
        this.npcBatti(n, client.sessionId);
        return;
      }
      if (n.s.kademe >= KULE_MAX_SEVIYE) return;
      const k = this.ada.kuleler[kuleSirasi(n.tanim.id)];
      k.seviye++; k.bitis = 0;
      DenizOdasi.adaYayinla(this.haritaId);
    });

    // ---- Grup Daveti & Eşit Ödül Bölüşüm Sistemi ----
    // Hedef aynı denizde oturum numarasıyla, filo sayfasından ise üye numarasıyla (her denizde) bulunur
    this.onMessage('grup_davet', (client, veri: any) => {
      const gonderen = this.oyuncuSim.get(client.sessionId);
      if (!gonderen) return;
      const uyeNo = String(veri?.uyeNo || '');
      const hedef = !uyeNo ? this.oyuncuSim.get(String(veri?.hedefId || ''))
        : filoBul(gonderen.uyeNo)?.uyeler.some(u => u.no === uyeNo) ? this.uyeBul(uyeNo) : undefined;
      if (!hedef || hedef.id === gonderen.id) return;
      if (gonderen.grupId && gonderen.grupId === hedef.grupId && this.oyuncuSim.has(hedef.id)) {
        gonderen.client.send('grup_bilgi', { mesaj: `${hedef.ad} zaten grubunda!` });
        return;
      }
      const mevcutGrup = gonderen.grupId ? this.gruplar.get(gonderen.grupId) : null;
      if (mevcutGrup && mevcutGrup.size >= 5) {
        gonderen.client.send('grup_bilgi', { mesaj: 'Grup dolu! (En fazla 5 kaptan)' });
        return;
      }
      const uzakta = !this.oyuncuSim.has(hedef.id);
      if (uyeNo) DenizOdasi.grupCagrilari.set(uyeNo, { gonderenId: gonderen.id, gonderenNo: gonderen.uyeNo, kabul: false, bitis: Date.now() + GRUP_CAGRI_MS });
      hedef.client.send('grup_davet_geldi', { gonderenId: gonderen.id, gonderenAd: gonderen.ad, harita: uzakta ? this.haritaId : '' });
      gonderen.client.send('grup_bilgi', { mesaj: `🤝 ${hedef.ad} kaptanına grup daveti gönderildi!` });
    });

    this.onMessage('grup_cevap', (client, veri: any) => {
      const alan = this.oyuncuSim.get(client.sessionId);
      if (!alan) return;
      const gonderenId = String(veri?.gonderenId || '');
      const kayit = DenizOdasi.grupCagrilari.get(alan.uyeNo);
      const cagri = kayit && kayit.gonderenId === gonderenId && kayit.bitis > Date.now() ? kayit : null;
      const gonderen = this.oyuncuSim.get(gonderenId) || (cagri ? this.uyeBul(cagri.gonderenNo) : undefined);
      if (!gonderen || alan.id === gonderen.id) {
        if (veri?.kabul) alan.client.send('grup_bilgi', { mesaj: 'Grup davetinin süresi doldu.' });
        return;
      }
      if (!veri?.kabul) {
        if (cagri) DenizOdasi.grupCagrilari.delete(alan.uyeNo);
        gonderen.client.send('grup_bilgi', { mesaj: `${alan.ad} grup davetini reddetti.` });
        return;
      }
      if (this.oyuncuSim.has(gonderen.id)) { this.grubaKat(gonderen, alan); return; }
      cagri!.kabul = true;
      cagri!.bitis = Date.now() + GRUP_CAGRI_MS;
      alan.client.send('grup_bilgi', { mesaj: `🤝 Daveti kabul ettin. ${gonderen.ad} ile aynı denize gelince grup kurulur.` });
      gonderen.client.send('grup_bilgi', { mesaj: `🤝 ${alan.ad} daveti kabul etti. Aynı denize gelince grup kurulur.` });
    });

    this.onMessage('grup_ayril', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (oy && oy.grupId) this.gruptanCikar(oy);
    });

    // ---- Filo: kayıt server/src/filo.ts'te, tüm haritalarda ortaktır ----
    this.onMessage('filo_kur', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      const { filo, hata } = filoKur(oy.uyeNo, oy.ad, veri);
      if (!filo) { client.send('filo_bilgi', { hata }); return; }
      oy.filoDavet = null;
      DenizOdasi.filoYayinla(filo, `${filo.ad} filosu kuruldu!`);
    });

    this.onMessage('filo_davet', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      const hedef = this.oyuncuSim.get(String(veri?.hedefId || ''));
      const filo = oy && filoBul(oy.uyeNo);
      if (!oy || !hedef || !filo || hedef.id === oy.id) return;
      const simdi = Date.now();
      const gorunurAlani = oy.aoiOyuncular.has(hedef.id) || Math.hypot(hedef.s.x - oy.s.x, hedef.s.z - oy.s.z) <= AOI_GIR + 40;
      const hata = !filoYoneticiMi(filo, oy.uyeNo) ? 'Daveti yalnız Filo Başkanı ve Yöneticiler gönderir.'
        : !gorunurAlani ? 'Davet etmek için kaptanın görünür alanda olması gerekir.'
        : filo.uyeler.length >= FILO_MAX_UYE ? `Filo dolu (en fazla ${FILO_MAX_UYE} kaptan).`
        : hedef.filoId ? `${hedef.ad} zaten bir filoda.`
        : !hedef.uyeNo ? `${hedef.ad} şu an filoya katılamıyor.`
        : hedef.filoDavet && hedef.filoDavet.bitis > simdi ? `${hedef.ad} kaptanının bekleyen bir daveti var.` : '';
      if (hata) { client.send('filo_bilgi', { hata }); return; }
      hedef.filoDavet = { filoId: filo.id, gonderenNo: oy.uyeNo, bitis: simdi + 60000 };
      hedef.client.send('filo_davet_geldi', { gonderenAd: oy.ad, ad: filo.ad, kisaltma: filo.kisaltma, renk: filo.renk, uye: filo.uyeler.length });
      client.send('filo_bilgi', { mesaj: `${hedef.ad} kaptanına filo daveti gönderildi.` });
    });

    this.onMessage('filo_cevap', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      const davet = oy?.filoDavet;
      if (!oy || !davet) return;
      oy.filoDavet = null;
      if (!veri?.kabul) {
        for (const g of DenizOdasi.uyeBaglantilari(davet.gonderenNo)) g.client.send('filo_bilgi', { mesaj: `${oy.ad} filo davetini reddetti.` });
        return;
      }
      if (davet.bitis < Date.now()) { client.send('filo_bilgi', { hata: 'Davetin süresi dolmuş.' }); return; }
      const { filo, hata } = filoyaKatil(davet.filoId, oy.uyeNo, oy.ad);
      if (!filo) { client.send('filo_bilgi', { hata }); return; }
      DenizOdasi.filoYayinla(filo, `${oy.ad} filoya katıldı!`);
    });

    this.onMessage('filo_ayril', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      const filo = oy && filodanCikar(oy.uyeNo);
      if (oy && filo) DenizOdasi.filoYayinla(filo, filo.uyeler.length ? `${oy.ad} filodan ayrıldı.` : `${filo.ad} filosu dağıldı.`);
    });

    this.onMessage('filo_cikar', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      const filo = oy && filoBul(oy.uyeNo);
      const uye = filo?.uyeler.find(u => u.no === veri?.uyeNo);
      if (!oy || !filo || !uye || filo.reis !== oy.uyeNo || uye.no === oy.uyeNo) return;
      filodanCikar(uye.no);
      DenizOdasi.filoYayinla(filo, `${uye.ad} filodan çıkarıldı.`);
    });

    this.onMessage('filo_renk', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      const filo = oy && filoBul(oy.uyeNo);
      if (!oy || !filo || filo.reis !== oy.uyeNo) return;
      filoRenkDegistir(filo, veri?.renk);
      DenizOdasi.filoYayinla(filo);
    });

    this.onMessage('filo_vergi', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      const filo = oy && filoBul(oy.uyeNo);
      if (!oy || !filo || !filoYoneticiMi(filo, oy.uyeNo)) return;
      if (!filoVergiDegistir(filo, veri?.oran)) return;
      DenizOdasi.filoYayinla(filo, `Günlük filo vergisi %${filo.vergiOran} oldu. 12 saat değiştirilemez.`);
    });

    // Günlük vergi üyenin tarayıcısında birikir, gün değişince tek seferde gelir (oran o arada %0 olsa da borç geçerlidir)
    this.onMessage('filo_hazine_pay', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId), filo = filoBul(oy?.uyeNo || '');
      const altin = Math.min(1e6, Math.round(Number(veri?.altin) || 0));
      if (!filo || altin <= 0) return;
      filoHazineEkle(filo, altin, 'vergi', oy!.ad);
      DenizOdasi.filoYayinla(filo);
    });

    this.onMessage('filo_bagis', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      const filo = oy && filoBul(oy.uyeNo);
      if (!oy || !filo) return;
      const r = adaBagis(filo, oy.uyeNo, veri);
      if (r.hata) { client.send('filo_bilgi', { hata: r.hata }); return; }
      client.send('filo_bagis_ok', { altin: r.altin, inci: r.inci });
      filoDegisti(filo);
      DenizOdasi.filoYayinla(filo);
    });

    this.onMessage('filo_ada_kule', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      const filo = oy && filoBul(oy.uyeNo), sira = Math.floor(Number(veri?.sira));
      const haritaId = String(veri?.haritaId), d = Object.hasOwn(filoAdalar, haritaId) && filoAdalar[haritaId]; // ad istemciden gelir
      if (!oy || !filo || !d) return;
      const r = adaKuleGelistir(d, filo, oy.uyeNo, sira, Date.now(), haritaId);
      if (r.hata) { client.send('filo_bilgi', { hata: r.hata }); return; }
      filoDegisti(filo);
      DenizOdasi.adaYayinla(haritaId);
      DenizOdasi.filoYayinla(filo, `${filoAdaAdi(haritaId)}: ${oy.ad}, ${sira + 1}. kulede Sv.${r.seviye} inşaatını başlattı (${insaSureMetni(r.sn || 0)}).`);
    });

    this.onMessage('filo_ada_bina', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId), filo = oy && filoBul(oy.uyeNo);
      const haritaId = String(veri?.haritaId), d = Object.hasOwn(filoAdalar, haritaId) && filoAdalar[haritaId];
      if (!oy || !filo || !d) return;
      const r = adaBinaGelistir(d, filo, oy.uyeNo, String(veri?.bina), Date.now(), haritaId);
      if (r.hata) { client.send('filo_bilgi', { hata: r.hata }); return; }
      filoDegisti(filo);
      DenizOdasi.adaYayinla(haritaId);
      DenizOdasi.filoYayinla(filo, `${filoAdaAdi(haritaId)}: ${oy.ad}, ${r.ad} için Sv.${r.seviye} inşaatını başlattı (${insaSureMetni(r.sn || 0)}).`);
    });

    this.onMessage('filo_gulle_al', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId), filo = oy && filoBul(oy.uyeNo);
      if (!oy || !filo) return;
      const sv = filoBinaSeviyesi(filoAdalar, filo.id, 'dokumhane'); // çok adası olan filoda en gelişmiş dökümhane sayılır
      const r = sv ? gulleAl(filo, oy.uyeNo, sv, tsiSaatBilgi().gunAnahtar) : { hata: 'Dökümhane yalnız adanın sahibi filoya çalışır.' };
      if (r.hata) { client.send('filo_bilgi', { hata: r.hata }); return; }
      filoDegisti(filo);
      client.send('filo_gulle_ok', { adet: r.adet });
      DenizOdasi.filoYayinla(filo);
    });

    this.onMessage('filo_kesinti', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId), filo = oy && filoBul(oy.uyeNo);
      const haritaId = String(veri?.haritaId), d = Object.hasOwn(filoAdalar, haritaId) && filoAdalar[haritaId];
      if (!oy || !filo || !d) return;
      const r = kesintiDegistir(d, filo, oy.uyeNo, veri?.oran, Date.now());
      if (r.hata) { client.send('filo_bilgi', { hata: r.hata }); return; }
      DenizOdasi.adaYayinla(haritaId);
      DenizOdasi.filoYayinla(filo, `${filoAdaAdi(haritaId)}: Market fiyatları ${vergiMetni(r.oran!)}. 12 saat değiştirilemez.`);
    });

    // Market alışverişi alıcının tarayıcısında olur; filonun payını sunucu tavanlarla sınırlayıp sahip filoya yazar
    this.onMessage('filo_kesinti_pay', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId), ada = this.ada, oran = kesintiPayOrani(ada), sahip = ada?.sahip && filoIdIleBul(ada.sahip.id);
      if (!oy || !sahip || !oran) return;
      const para: 'altin' | 'inci' = veri?.para === 'inci' ? 'inci' : 'altin', gun = tsiSaatBilgi().gunAnahtar, anahtar = `${oy.uyeNo || oy.id}|${para}`;
      if (DenizOdasi.kesintiGun !== gun) { DenizOdasi.kesintiGun = gun; DenizOdasi.kesintiToplam.clear(); }
      const once = DenizOdasi.kesintiToplam.get(anahtar) || 0, pay = Math.min(KESINTI_GUN_TAVAN[para] - once, kesintiHesapla(veri?.fiyat, para, oran));
      if (pay <= 0) return;
      DenizOdasi.kesintiToplam.set(anahtar, once + pay);
      vergiKazancEkle(sahip, this.haritaId, para, pay, Date.now(), oy.ad);
      filoDegisti(sahip);
      DenizOdasi.filoYayinla(sahip);
    });

    // Günlük görev istemcide biter; sunucu günde bir kez sayar
    this.onMessage('filo_gunluk_gorev', (client) => { const oy = this.oyuncuSim.get(client.sessionId); if (oy) DenizOdasi.emekVer(oy, 'gorev'); });

    // Filo Diplomasisi: 3 Müttefik (teklif/kabul/red/iptal/boz) ve Sınırsız Düşman (ekle/çıkar)
    this.onMessage('filo_diplomasi', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      const r = filoDiplomasiIsle(oy.uyeNo, String(veri?.islem || ''), String(veri?.hedefFiloId || ''));
      if (r.hata || !r.filo) {
        client.send('filo_bilgi', { hata: r.hata || 'Diplomasi işlemi yapılamadı.' });
        return;
      }
      DenizOdasi.filoYayinla(r.filo, r.mesaj || '');
      if (r.hedefFilo) DenizOdasi.filoYayinla(r.hedefFilo, r.hedefMesaj || '');
    });

    // 5 Ada sınırında başka denize geçmek isteyen Filo Başkanı kendi adasını terk edebilir
    this.onMessage('filo_ada_terk', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId), filo = oy && filoBul(oy.uyeNo);
      const haritaId = String(veri?.haritaId || ''), d = Object.hasOwn(filoAdalar, haritaId) && filoAdalar[haritaId];
      if (!oy || !filo || !d) return;
      const r = adaTerkEt(d, filo, oy.uyeNo, Date.now());
      if (r.hata) { client.send('filo_bilgi', { hata: r.hata }); return; }
      DenizOdasi.adaYayinla(haritaId, `${filo.ad} filosu ${filoAdaAdi(haritaId)} hakimiyetini bıraktı.`);
      DenizOdasi.filoYayinla(filo, `${filoAdaAdi(haritaId)} terk edildi.`);
    });

    // Sv.4 Dökümhane Kereste Sevkiyatı başlatma ve günlük sevkiyat payı alma
    this.onMessage('filo_sevkiyat_baslat', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId), filo = oy && filoBul(oy.uyeNo);
      if (!oy || !filo) return;
      const sv = filoBinaSeviyesi(filoAdalar, filo.id, 'dokumhane');
      const r = keresteSevkiyatBaslat(filo, oy.uyeNo, sv, tsiSaatBilgi().gunAnahtar);
      if (r.hata) { client.send('filo_bilgi', { hata: r.hata }); return; }
      filoDegisti(filo);
      DenizOdasi.filoYayinla(filo, `🪵 ${oy.ad} Dökümhane Kereste Sevkiyatını başlattı! Tüm üyeler bugünkü cephane payını alabilir.`);
    });

    this.onMessage('filo_sevkiyat_al', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId), filo = oy && filoBul(oy.uyeNo);
      if (!oy || !filo) return;
      const r = keresteSevkiyatPayAl(filo, oy.uyeNo, tsiSaatBilgi().gunAnahtar);
      if (r.hata || !r.paket) { client.send('filo_bilgi', { hata: r.hata || 'Sevkiyat alınamadı.' }); return; }
      filoDegisti(filo);
      client.send('filo_sevkiyat_ok', { paket: r.paket });
      DenizOdasi.filoYayinla(filo);
    });

    // Filo Kaçakçısı: Filo Kasası İkmali sunucu kasasından yetkili düşülür ve Defter'e yazılır
    this.onMessage('filo_kacakci_hazine', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId), filo = oy && filoBul(oy.uyeNo);
      if (!oy || !filo) return;
      const simdi = Date.now();
      let adaSayi = 0, enUzunGun = 0;
      for (const d of Object.values(filoAdalar)) {
        if (d?.sahip?.id === filo.id) {
          adaSayi++;
          const g = d.fetihMs > 0 ? Math.max(0, Math.floor((simdi - d.fetihMs) / 86400000)) : 0;
          if (g > enUzunGun) enUzunGun = g;
        }
      }
      const r = filoKacakciHazineAl(oy.uyeNo, String(veri?.malId || ''), adaSayi, enUzunGun, tsiSaatBilgi().gunAnahtar);
      if (r.hata || !r.filo || !r.mal) { client.send('filo_bilgi', { hata: r.hata || 'Alım yapılamadı.' }); return; }
      client.send('filo_kacakci_ok', { malId: r.mal.id });
      DenizOdasi.filoYayinla(r.filo);
    });

    // Kesintisiz Görev & Solo Kervan Lonca Primi: üyenin ödülünden kesilmeden Filo Kasasına +%10 Altın + İnci yazar
    this.onMessage('filo_lonca_prim', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId), filo = oy && filoBul(oy.uyeNo);
      if (!oy || !filo) return;
      const simdi = Date.now();
      if (simdi - (oy.sonLoncaPrimMs || 0) < 600) return;
      oy.sonLoncaPrimMs = simdi;
      const tur = veri?.tur === 'kervan' ? 'kervan' : 'gorev';
      if (tur === 'kervan') DenizOdasi.emekVer(oy, 'kervan');
      const eklenen = loncaPrimEkle(filo, oy.uyeNo, {
        tur,
        brutAltin: Math.max(0, Math.min(100000, Math.round(Number(veri?.brutAltin) || 0))),
        harita: String(veri?.haritaId || this.haritaId).slice(0, 16)
      }, tsiSaatBilgi().gunAnahtar);
      if (eklenen) {
        filoDegisti(filo);
        DenizOdasi.filoYayinla(filo);
      }
    });

    this.onMessage('filo_defter_iste', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId), simdi = Date.now();
      if (!oy || simdi - (oy.sonDefterMs || 0) < 1000) return;
      oy.sonDefterMs = simdi;
      DenizOdasi.defterYolla(client, oy.uyeNo);
    });

    this.onMessage('filo_liste_iste', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      client.send('filo_liste', { filolar: filoListesiAl(oy.uyeNo) });
    });

    this.onMessage('filo_basvur', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      const r = filoBasvur(String(veri?.filoId || ''), oy.uyeNo, oy.ad, oy.seviye, veri?.not);
      if (r.hata || !r.filo) {
        client.send('filo_bilgi', { hata: r.hata || 'Başvuru gönderilemedi.' });
        return;
      }
      client.send('filo_basvur_ok', { filoId: r.filo.id, filoAd: r.filo.ad });
      client.send('filo_liste', { filolar: filoListesiAl(oy.uyeNo) });
      DenizOdasi.filoYayinla(r.filo, `${oy.ad} filoya katılmak için başvurdu!`);
    });

    this.onMessage('filo_basvuru_cevap', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      const kabul = !!veri?.kabul;
      const r = filoBasvuruYanitla(oy.uyeNo, String(veri?.adayNo || ''), kabul);
      if (r.hata || !r.filo) {
        client.send('filo_bilgi', { hata: r.hata || 'İşlem başarısız.' });
        return;
      }
      DenizOdasi.filoYayinla(r.filo, kabul ? `${r.adayAd} filoya kabul edildi!` : `${r.adayAd} başvurusu reddedildi.`);
      for (const aday of DenizOdasi.uyeBaglantilari(String(veri?.adayNo || ''))) {
        if (!kabul) aday.client.send('filo_bilgi', { mesaj: `${r.filo.ad} filosu başvurunu reddetti.` });
        aday.client.send('filo_liste', { filolar: filoListesiAl(aday.uyeNo) });
      }
    });

    this.onMessage('filo_subay', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      const subayYap = !!veri?.subay;
      const r = filoSubayDegistir(oy.uyeNo, String(veri?.uyeNo || ''), subayYap);
      if (r.hata || !r.filo) { client.send('filo_bilgi', { hata: r.hata || 'İşlem başarısız.' }); return; }
      DenizOdasi.filoYayinla(r.filo, subayYap ? `${r.hedefAd} artık filo yöneticisi!` : `${r.hedefAd} yöneticilikten alındı.`);
    });

    this.onMessage('filo_duyuru', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      const r = filoDuyuruGuncelle(oy.uyeNo, oy.ad, veri?.metin);
      if (r.hata || !r.filo) { client.send('filo_bilgi', { hata: r.hata || 'Duyuru güncellenemedi.' }); return; }
      DenizOdasi.filoYayinla(r.filo, r.filo.duyuru ? 'Filo duyurusu güncellendi.' : 'Filo duyurusu temizlendi.');
    });

    this.onMessage('filo_isaret', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      const filo = oy && filoBul(oy.uyeNo);
      if (!oy || !filo) return;
      const isaret = filoIsaretBul(veri?.tip), engel = filoIsaretEngeli(filo, oy.uyeNo, isaret);
      if (engel) { client.send('filo_bilgi', { hata: engel }); return; }
      const simdi = Date.now();
      if ((oy.sonFiloIsaretMs || 0) + FILO_ISARET_COOLDOWN_MS > simdi) {
        const kalan = Math.ceil(((oy.sonFiloIsaretMs || 0) + FILO_ISARET_COOLDOWN_MS - simdi) / 1000);
        client.send('filo_bilgi', { hata: `Yeni komut için ${kalan} sn bekle.` });
        return;
      }
      oy.sonFiloIsaretMs = simdi;
      const paket = {
        tip: isaret.id,
        ad: isaret.ad,
        ikon: isaret.ikon,
        renk: isaret.renk,
        mesaj: isaret.mesaj,
        gonderenAd: oy.ad,
        filoKisaltma: filo.kisaltma,
        haritaId: this.haritaId,
        x: Math.round(oy.s.x),
        z: Math.round(oy.s.z),
        zaman: simdi
      };
      for (const u of filo.uyeler) {
        for (const hedefOy of DenizOdasi.uyeBaglantilari(u.no)) {
          hedefOy.client.send('filo_isaret_geldi', paket);
        }
      }
    });

    this.onMessage('sohbet', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      const metin = String(veri?.metin ?? '')
        .replace(/[\x00-\x1f\x7f]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, SOHBET_MAX_UZUNLUK);
      if (!metin) return;
      const simdi = Date.now();
      oy.sohbetZamanlar = oy.sohbetZamanlar.filter(t => simdi - t < SOHBET_PENCERE_MS);
      const son = oy.sohbetZamanlar[oy.sohbetZamanlar.length - 1] || 0;
      if (simdi - son < SOHBET_ARALIK_MS || oy.sohbetZamanlar.length >= SOHBET_PENCERE_MAX) {
        client.send('sohbet_uyari', { mesaj: 'Çok hızlı yazıyorsun, biraz bekle.' });
        return;
      }
      oy.sohbetZamanlar.push(simdi);
      DenizOdasi.sohbetYayinla({
        id: DenizOdasi.sohbetSeq++,
        gonderenId: oy.id,
        ad: oy.ad || 'Kaptan',
        filoKisaltma: oy.schema.filoKisaltma || '',
        filoRenk: oy.schema.filoRenk || '',
        harita: this.haritaId,
        metin,
        zaman: simdi
      });
    });

    this.onMessage('geri_bildirim', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      const metin = String(veri?.metin ?? '')
        .replace(/[\x00-\x1f\x7f]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, GERI_BILDIRIM_MAX_UZUNLUK);
      if (!metin) return;
      const simdi = Date.now();
      oy.geriBildirimZamanlar = oy.geriBildirimZamanlar.filter(t => simdi - t < GERI_BILDIRIM_PENCERE_MS);
      const son = oy.geriBildirimZamanlar[oy.geriBildirimZamanlar.length - 1] || 0;
      if (simdi - son < GERI_BILDIRIM_ARALIK_MS || oy.geriBildirimZamanlar.length >= GERI_BILDIRIM_PENCERE_MAX) {
        client.send('geri_bildirim_hata', { mesaj: 'Biraz bekleyip tekrar gönder.' });
        return;
      }
      oy.geriBildirimZamanlar.push(simdi);
      const kayit = geriBildirimEkle({
        ad: oy.ad || 'Kaptan',
        filoKisaltma: oy.schema.filoKisaltma || '',
        harita: this.haritaId,
        seviye: oy.seviye,
        metin
      });
      client.send('geri_bildirim_ok', { kayit });
    });

    this.onMessage('aoi_hazir', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      if (!oy.filoHazir) { // İstemci dinleyicilerini kurdu: ilk filo & ihale durumu şimdi gider
        oy.filoHazir = true;
        for (const h of Object.keys(filoAdalar)) client.send('filo_ada', { ...DenizOdasi.adaPaketi(h), simdi: Date.now() });
        const filo = filoBul(oy.uyeNo);
        if (filo) { DenizOdasi.filoYayinla(filo); DenizOdasi.defterYolla(client, oy.uyeNo); }
        else client.send('filo_durum', { benNo: oy.uyeNo, filo: null });
        this.grupCagriTamamla(oy);
        client.send('ihale_durum', ihaleIstemciPaketi(oy.uyeNo, Date.now()));
        DenizOdasi.ihaleOdulleriTeslimEt(oy.uyeNo);
        client.send('pazar_durum', pazarDurum(Date.now())); // istemci pazar mesajı göndermeden önce bunu bekler
        const avda = [...this.avlar].filter(([, a]) => a.bitis > Date.now()).map(([no, a]) => ({ no, hal: a.kim ? 'avda' : 'yok', kim: a.kim, sn: Math.ceil((a.bitis - Date.now()) / 1000) }));
        if (avda.length) client.send('av_durum', avda);
      }
      if (!oy.sohbetHazir) {
        oy.sohbetHazir = true;
        client.send('sohbet_gecmis', {
          mesajlar: DenizOdasi.sohbetGecmisi,
          cevrimici: DenizOdasi.aktifOyuncuSayisi
        });
        client.send('ozellik_durum', { slotlar: oy.ozellikSlotlari });
      }
      oy.benZorla = true;
      this.oyuncuPaketHazirla(oy);
      this.tekOyuncuAoiGonder(oy, true);
    });

    this.onMessage('rutbe_goster', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy || oy.s.hp <= 0) return;
      const simdi = Date.now();
      if (simdi - (oy.sonRutbeGosterMs || 0) < RUTBE_GOSTERI_BEKLEME_MS - 400) return;
      oy.sonRutbeGosterMs = simdi;
      this.aoiYayinla(oy.s.x, oy.s.z, 'rutbe_goster', {
        id: oy.id,
        rutbeSv: oy.rutbeSv || 1
      }, [oy.id]);
    });

    this.onMessage('filo_ada_harac', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      const simdi = Date.now();
      if (simdi - (oy.sonAdaHaracMs || 0) < 1200) return;
      const miktar = clamp(Math.round(Number(veri?.miktar) || 0), 0, 4000);
      const filoId = String(veri?.filoId || '').slice(0, 32);
      if (miktar <= 0 || !filoId) return;
      const f = filoIdIleBul(filoId);
      if (!f) return;
      oy.sonAdaHaracMs = simdi;
      filoHazineEkle(f, miktar, 'gorev', oy.ad, this.haritaId);
      DenizOdasi.filoYayinla(f);
    });

    this.onMessage('ihale_iste', (client) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      client.send('ihale_durum', ihaleIstemciPaketi(oy.uyeNo, Date.now()));
      DenizOdasi.ihaleOdulleriTeslimEt(oy.uyeNo);
    });

    this.onMessage('ihale_teklif', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId);
      if (!oy) return;
      const simdi = Date.now();
      if (simdi - (oy.sonIhaleTeklifMs || 0) < 350) {
        client.send('ihale_teklif_sonuc', { ok: false, urunId: String(veri?.urunId || ''), hata: 'Çok hızlı teklif veriyorsun.' });
        return;
      }
      oy.sonIhaleTeklifMs = simdi;
      const r: any = ihaleTeklifIsle({
        uyeNo: oy.uyeNo,
        ad: oy.ad || oy.schema.ad || 'Kaptan',
        urunId: String(veri?.urunId || ''),
        tutar: veri?.tutar,
        simdiMs: simdi
      });
      if (!r.ok) {
        client.send('ihale_teklif_sonuc', { ok: false, urunId: String(veri?.urunId || ''), hata: r.hata || 'Teklif verilemedi.' });
        return;
      }
      client.send('ihale_teklif_sonuc', {
        ok: true,
        oneGecti: !!r.oneGecti,
        urunId: r.urun.id,
        ad: r.urun.ad,
        tutar: r.tutar,
        harac: r.harac
      });
      if (r.eskiLiderUyeNo) {
        for (const h of DenizOdasi.uyeBaglantilari(r.eskiLiderUyeNo)) {
          if (h.filoHazir) {
            h.client.send('ihale_gecildin', { urunId: r.urun.id, ad: r.urun.ad, yeniLiderAd: r.yeniLiderAd });
          }
        }
      }
      DenizOdasi.ihaleYayinlaHerkese(simdi);
    });

    // ---- Canlı Pazar: ortak fiyat server/src/pazar.ts'te tektir ----
    this.onMessage('pazar_iste', (client, veri: any) => {
      const oy = this.oyuncuSim.get(client.sessionId), simdi = Date.now();
      if (!oy || simdi - (oy.sonPazarMs || 0) < 350) return;
      oy.sonPazarMs = simdi;
      client.send('pazar_durum', pazarDurum(simdi, !!veri?.tam));
    });
    for (const [tip, isle] of [['pazar_al', pazarAl], ['pazar_sat', pazarSat]] as const) {
      this.onMessage(tip, (client, veri: any) => {
        const oy = this.oyuncuSim.get(client.sessionId), simdi = Date.now();
        if (!oy || simdi - (oy.sonPazarIsMs || 0) < 350) return;
        oy.sonPazarIsMs = simdi;
        simHaritaSec(this.haritaId);
        const r = oy.s.hp > 0 && limanYakinMi(oy.s.x, oy.s.z)
          ? isle(oy.uyeNo || oy.id, this.haritaId, veri, simdi)
          : { ok: false, hata: 'Alım satım limanda yapılır.' };
        client.send(tip + '_sonuc', r);
        client.send('pazar_durum', pazarDurum(simdi));
      });
    }

    this.onMessage('kervan_muhafiz_davet', (client, veri: any) => {
      const tuccar = this.oyuncuSim.get(client.sessionId);
      const hedef = this.oyuncuSim.get(String(veri?.hedefId || ''));
      if (!tuccar || !hedef || tuccar.id === hedef.id) return;
      const payYuzde = muhafizPayTemizle(hedef.schema.muhafizPay);
      const teminat = clamp(Math.round(Number(veri?.teminat) || 600), 60, 500000);
      const brutKar = clamp(Math.round(Number(veri?.brutKar) || 400), 40, 500000);
      const inciOdul = clamp(Math.round(Number(veri?.inciOdul) || 0), 0, 500);
      const itibarOdul = clamp(Math.round(Number(veri?.itibarOdul) || 6), 1, 100);
      const hsp = oyuncuMuhafizHesapla({ teminat, brutKar, inciOdul, itibarOdul, istenenPay: payYuzde });
      hedef.client.send('kervan_muhafiz_davet', {
        tuccarId: tuccar.id,
        tuccarAd: tuccar.ad,
        tuccarRutbe: tuccar.rutbeSv || 1,
        kaynakAd: String(veri?.kaynakAd || DENIZ_ADI[this.haritaId] || 'Liman').slice(0, 28),
        hedefAd: String(veri?.hedefAd || 'Hedef Liman').slice(0, 28),
        hedefHarita: String(veri?.hedefHarita || 'map3').slice(0, 20),
        payYuzde,
        kefaletAltin: hsp.kefaletAltin,
        toplamKazancAltin: hsp.toplamKazancAltin
      });
    });

    this.onMessage('kervan_muhafiz_cevap', (client, veri: any) => {
      const muhafiz = this.oyuncuSim.get(client.sessionId);
      const tuccar = this.oyuncuSim.get(String(veri?.tuccarId || ''));
      if (!muhafiz || !tuccar) return;
      tuccar.client.send('kervan_muhafiz_cevap', {
        muhafizId: muhafiz.id,
        muhafizUyeNo: muhafiz.uyeNo || '',
        muhafizAd: muhafiz.ad,
        payYuzde: muhafizPayTemizle(muhafiz.schema.muhafizPay),
        kabul: !!veri?.kabul
      });
    });

    this.onMessage('kervan_sozlesme_baslat', (client, veri: any) => {
      const tuccar = this.oyuncuSim.get(client.sessionId);
      if (!tuccar) return;
      const tAnahtar = DenizOdasi.oyuncuAnahtar(tuccar);
      const gelenListe = Array.isArray(veri?.muhafizlar) ? veri.muhafizlar.slice(0, MUHAFIZ_MAX_TOPLAM) : [];
      if (!gelenListe.length) return;
      const teminat = clamp(Math.round(Number(veri?.teminat) || 600), 60, 500000);
      const brutKar = clamp(Math.round(Number(veri?.brutKar) || 400), 40, 500000);
      const inciOdul = clamp(Math.round(Number(veri?.inciOdul) || 0), 0, 500);
      const itibarOdul = clamp(Math.round(Number(veri?.itibarOdul) || 6), 1, 100);
      const hedefHarita = String(veri?.hedefHarita || 'map3').slice(0, 20);
      const hedefAd = String(veri?.hedefAd || DENIZ_ADI[hedefHarita] || 'Liman').slice(0, 28);
      const muhafizMap = new Map<string, any>();

      for (const gm of gelenListe) {
        const mOy = this.oyuncuSim.get(String(gm?.id || ''));
        if (!mOy || mOy.id === tuccar.id) continue;
        const mAnahtar = DenizOdasi.oyuncuAnahtar(mOy);
        const payYuzde = muhafizPayTemizle(gm?.istenenPay ?? mOy.schema.muhafizPay);
        const hsp = oyuncuMuhafizHesapla({
          teminat, brutKar, inciOdul, itibarOdul, istenenPay: payYuzde, muhafizSayisi: gelenListe.length
        });
        mOy.schema.refakatTuccarNo = tAnahtar;
        muhafizMap.set(mAnahtar, {
          anahtar: mAnahtar,
          uyeNo: mOy.uyeNo || '',
          oyuncuId: mOy.id,
          ad: mOy.ad,
          payYuzde,
          kefaletAltin: hsp.kefaletAltin,
          yakinSn: 1,
          toplamSn: 1,
          ayriHaritaSn: 0,
          catismaVar: false,
          fedakarBatti: false
        });
        mOy.client.send('kervan_muhafiz_basladi', {
          seferNo: Number(veri?.seferNo) || 0,
          tuccarAd: tuccar.ad,
          tuccarNo: tAnahtar,
          hedefHarita,
          hedefAd,
          payYuzde,
          kefaletAltin: hsp.kefaletAltin,
          toplamKazancAltin: hsp.toplamKazancAltin
        });
      }

      if (muhafizMap.size > 0) {
        DenizOdasi.kervanSozlesmeleri.set(tAnahtar, {
          anahtar: tAnahtar,
          seferNo: Number(veri?.seferNo) || 0,
          tuccarUyeNo: tuccar.uyeNo || '',
          tuccarId: tuccar.id,
          tuccarAd: tuccar.ad,
          haritaId: this.haritaId,
          hedefHarita,
          hedefAd,
          teminat,
          brutKar,
          inciOdul,
          itibarOdul,
          baslangicMs: Date.now(),
          muhafizlar: muhafizMap
        });
      }
    });

    this.onMessage('kervan_teslim_bildir', (client, veri: any) => {
      const tuccar = this.oyuncuSim.get(client.sessionId);
      if (!tuccar) return;
      const tAnahtar = DenizOdasi.oyuncuAnahtar(tuccar);
      const sz = DenizOdasi.kervanSozlesmeleri.get(tAnahtar);
      if (!sz) return;
      DenizOdasi.kervanSozlesmeleri.delete(tAnahtar);
      DenizOdasi.emekVer(tuccar, 'kervan');
      const brutKar = clamp(Math.round(Number(veri?.brutKar) || sz.brutKar), 0, 500000);
      const tFilo = filoBul(tuccar.uyeNo);
      if (tFilo && loncaPrimEkle(tFilo, tuccar.uyeNo, { tur: 'kervan', brutAltin: brutKar, harita: this.haritaId }, tsiSaatBilgi().gunAnahtar)) {
        filoDegisti(tFilo);
        DenizOdasi.filoYayinla(tFilo);
      }
      const inciOdul = clamp(Math.round(Number(veri?.inciOdul) || sz.inciOdul), 0, 500);
      const itibarOdul = clamp(Math.round(Number(veri?.itibarOdul) || sz.itibarOdul), 1, 100);
      const muhafizSayisi = sz.muhafizlar.size;

      for (const m of sz.muhafizlar.values()) {
        const bul = DenizOdasi.oyuncuBulAnahtarla(m.anahtar);
        if (bul) bul.oy.schema.refakatTuccarNo = '';
        const katilimOran = m.yakinSn / Math.max(1, m.toplamSn);
        const hakKazandi = m.fedakarBatti || (katilimOran >= MUHAFIZ_MIN_KATILIM_ORAN && (!bul || bul.oda.haritaId === this.haritaId));
        if (!bul) continue;
        if (hakKazandi) {
          const hsp = oyuncuMuhafizHesapla({
            teminat: sz.teminat,
            brutKar,
            inciOdul,
            itibarOdul,
            istenenPay: m.payYuzde,
            catismaVarMi: m.catismaVar,
            muhafizSayisi
          });
          bul.oy.client.send('kervan_muhafiz_odul', {
            tuccarAd: sz.tuccarAd,
            hedefHarita: this.haritaId,
            kefaletIade: m.kefaletAltin,
            kazancAltin: hsp.toplamKazancAltin,
            primInci: hsp.primInci,
            primItibar: hsp.primItibar,
            fedakarMi: m.fedakarBatti
          });
        } else {
          bul.oy.client.send('kervan_muhafiz_iade', {
            kefaletIade: Math.round(m.kefaletAltin * 0.5)
          });
        }
      }
    });

    this.onMessage('kervan_iptal_bildir', (client) => {
      const tuccar = this.oyuncuSim.get(client.sessionId);
      if (!tuccar) return;
      const tAnahtar = DenizOdasi.oyuncuAnahtar(tuccar);
      const sz = DenizOdasi.kervanSozlesmeleri.get(tAnahtar);
      if (!sz) return;
      DenizOdasi.kervanSozlesmeleri.delete(tAnahtar);
      for (const m of sz.muhafizlar.values()) {
        const bul = DenizOdasi.oyuncuBulAnahtarla(m.anahtar);
        if (bul) {
          bul.oy.schema.refakatTuccarNo = '';
          bul.oy.client.send('kervan_muhafiz_iade', { kefaletIade: m.kefaletAltin });
        }
      }
    });

    this.onMessage('kervan_batti_bildir', (client, veri: any) => {
      const tuccar = this.oyuncuSim.get(client.sessionId);
      if (!tuccar) return;
      this.kervanSozlesmeBatir(DenizOdasi.oyuncuAnahtar(tuccar), veri?.katilBilgi || null);
    });

    // 20 Hz sunucu simülasyon döngüsü (50 ms sabit adım)
    this.setSimulationInterval((dtMs) => {
      this.adim(Math.min(0.1, dtMs / 1000));
    }, TICK_MS);
  }

  onJoin(client: Client, options: any = {}) {
    simHaritaSec(this.haritaId);
    const id = client.sessionId;
    const model = GEMI_MODELLERI.find(m => m.id === options?.gemiModeli) || GEMI_MODELLERI[0];
    // Aynı noktada üst üste binmeyi önlemek için liman içinde ufak doğal dağılım
    const aci = (this.oyuncuSim.size * 2.1) % 6.283;
    const r = this.oyuncuSim.size === 0 ? 0 : 4.2;
    // Yükle ya da savaşın içinden geçitten gelen gemi limanda değil geçidin önünde, kalan canıyla belirir
    // Komşu haritadan kenarı aşarak gelen gemi karşı kenarda belirir
    const kenar = options?.gecittenGir ? kenarDogrula(options?.kenar) : null;
    const gecitGiris = kenar ? kenarGiris(this.haritaId, kenar, karada) : options?.gecittenGir ? HARITALAR[this.haritaId]?.gecitGiris : null;
    const dogus = gecitGiris || LIMAN.baslangic;
    const adayX = dogus.x + Math.cos(aci) * r;
    const adayZ = dogus.z + Math.sin(aci) * r;
    const sx = karada(adayX, adayZ, 10) ? dogus.x : adayX;
    const sz = karada(adayX, adayZ, 10) ? dogus.z : adayZ;

    const s = yeniGemi({
      x: sx,
      z: sz,
      h: dogus.h,
      maxHp: model.maxHp,
      hp: model.maxHp,
      zirh: model.zirh || 0,
      gemiHizEk: model.hizEk || 0,
      gemiDonusEk: model.donusEk || 0,
      gemiHasarC: model.hasarC || 1,
      gemiMenzilEk: model.menzilEk || 0,
      gemiOlcek: model.olcek || 1,
      bordaStat: varsayilanBordalar(model)
    });

    const schema = new KaptanSchema();
    schema.id = id;
    schema.ad = String(options?.ad || 'Kaptan').trim().slice(0, 20) || 'Kaptan';
    schema.seviye = clamp(Math.round(Number(options?.seviye) || 1), 1, OYUN_MAX_SEVIYE);
    schema.batirilan = clamp(Math.round(Number(options?.batirilan) || 0), 0, 99999);
    schema.pvpSkor = clamp(Math.round(Number(options?.pvpBatirilan) || 0), 0, 65535);
    schema.kralKatiliPuan = clamp(Math.round(Number(options?.kralKatiliPuan) || 0), 0, 65535);
    schema.korsanNami = clamp(Math.round(Number(options?.korsanNami) || 0), 0, 65535);
    schema.maxHp = Math.max(50, Math.round(s.maxHp || 100));
    schema.gemiModeli = model.id;
    schema.yelken = String(options?.yelken || '#dfd4bc').slice(0, 16);
    schema.yelkenPaket = String(options?.yelkenPaket || '').slice(0, 40);
    schema.yelkenFloat = clamp(Number(options?.yelkenFloat ?? 0.22), 0, 1);
    schema.govde = String(options?.govde || '#6a3c1d').slice(0, 16);
    schema.govdeBoya = govdeBoyaDogrula(options?.govdeBoya);
    schema.seciliRozet = GECERLI_ROZETLER.has(String(options?.seciliRozet || '')) ? String(options?.seciliRozet || '') : '';
    schema.buzTaci = !!options?.buzTaci;

    const aileKesilen: Record<string, number> = { lotus: 0, uzak_dogu: 0, kizilbas: 0 };
    if (options?.aileKesilen && typeof options.aileKesilen === 'object') {
      for (const aile of KORSAN_AILELERI) {
        aileKesilen[aile.id] = clamp(Math.round(Number(options.aileKesilen[aile.id]) || 0), 0, 50000);
      }
    }

    const ilkSkiller = skillAgaciDogrula(options?.skiller);
    const ilkGuv = guverteBonusHesapla(options?.guverteler);
    const ilkUyeNo = uyeNoUret(options?.filoKimlik);
    schema.uyeNo = ilkUyeNo;
    schema.rutbeSv = clamp(Math.round(Number(options?.rutbeSv) || schema.seviye || 1), 1, MAX_RUTBE);
    schema.muhafizAcik = options?.muhafizAcik !== false;
    schema.muhafizPay = muhafizPayTemizle(options?.muhafizPay);
    schema.kurtarilanKervan = clamp(Math.round(Number(options?.kurtarilanKervan) || 0), 0, 65535);
    const ilkOzellikSlotlari = kaptanOzellikSenkronla(ilkUyeNo, schema.ad, options?.ozellikSlotlari);
    const ilkSinif = this.gemiSinifKodu(model);
    const ilkKartSistemi = this.kartSistemiDogrula(ilkSinif, schema.seviye, options?.kartSistemi);
    const ilkAileItibar = aileItibarTemizle(options?.aileItibar);
    const simdiGirisMs = Date.now();
    const hamKanunsuz = Math.min(simdiGirisMs + KANUNSUZ_SURE_MS, Math.max(0, Number(options?.kanunsuzBitisMs) || 0));
    const ilkKanunsuzBitisMs = hamKanunsuz > simdiGirisMs ? hamKanunsuz : 0;
    s.sk = skillStatHesapla(ilkSkiller);
    s.oz = statTopla(ozellikStatHesapla(ilkOzellikSlotlari), kartVeKaptanStat({ gemiSinif: ilkSinif, ...ilkKartSistemi }), aileCephaneciBonusu(ilkAileItibar));
    schema.guverteler = ilkGuv.duzeltilmis.join('');
    schema.kanunsuz = ilkKanunsuzBitisMs > simdiGirisMs;
    s.guverteHizEk = ilkGuv.hizYuzde;
    s.guverteHasarEngel = ilkGuv.hasarEngel;
    s.maxHp = Math.round((model.maxHp + (s.sk.maxHpEk || 0)) * (1 + ((s.sk.maxHpYuzde || 0) + ilkGuv.hpYuzde + (s.oz.hpYuzde || 0)) / 100));
    s.hp = gecitGiris ? Math.max(1, Math.round(s.maxHp * clamp(Number(options?.hpOran) || 1, 0.01, 1))) : s.maxHp;
    s.barutAktif = !!options?.barutAktif;
    schema.maxHp = s.maxHp;
    schema.muhur = s.sk.muhur || '';

    const oy: OyuncuSim = {
      id,
      client,
      ad: schema.ad,
      seviye: schema.seviye,
      batirilan: schema.batirilan,
      pvpSkor: schema.pvpSkor,
      pvpSeri: 0,
      pvpSeriMs: 0,
      kralKatiliPuan: schema.kralKatiliPuan,
      seciliRozet: schema.seciliRozet,
      bossHasar: 0,
      bossHasarKirli: false,
      vurusKuyruk: [],
      korsanNami: schema.korsanNami,
      aileKesilen,
      aileItibar: ilkAileItibar,
      kanunsuzBitisMs: ilkKanunsuzBitisMs,
      kargoDolu: 0,
      seferNo: 0,
      koruma: '',
      korumaAdet: 0,
      refakatNo: 0,
      pvpIlkSaldiran: new Map<string, number>(),
      skiller: ilkSkiller,
      guverteler: ilkGuv.duzeltilmis,
      ozellikSlotlari: ilkOzellikSlotlari,
      kartSistemi: ilkKartSistemi,
      gemiModeli: schema.gemiModeli,
      yelken: schema.yelken,
      yelkenPaket: schema.yelkenPaket,
      yelkenFloat: schema.yelkenFloat,
      govde: schema.govde,
      govdeBoya: schema.govdeBoya,
      grupId: '',
      uyeNo: ilkUyeNo,
      rutbeSv: schema.rutbeSv,
      acikOcUyeNolar: new Set<string>(Array.isArray(options?.acikOcUyeNolar) ? options.acikOcUyeNolar.filter((x: any) => typeof x === 'string' && /^[0-9a-f]{16}$/.test(x)).slice(0, 40) : []),
      sonOcOdulMap: new Map<string, number>(),
      filoId: '',
      filoHazir: false,
      filoDavet: null,
      sohbetHazir: false,
      sohbetZamanlar: [],
      geriBildirimZamanlar: [],
      limanIcinde: !schema.kanunsuz && !gecitGiris,
      korumaSure: 8,
      sonKesilenler: new Map<string, number[]>(),
      hedef: null,
      otoSaldiri: { aktif: false, hedefTip: '', hedefId: '', muhimmat: 'demir' },
      s,
      schema,
      slot: (this.slotSeq++) % 5,
      aoiOyuncular: new Set<string>(),
      aoiNpcler: new Set<string>(),
      sonAoiX: s.x,
      sonAoiZ: s.z,
      sonImza: '',
      sonBenImza: '',
      paket: [id, r2(s.x), r2(s.z), r3(s.h), r2(s.v), Math.max(0, Math.round(s.hp)), 0, 0],
      degisti: true,
      benZorla: true
    };

    if (options && (options.bordalar || options.yelkenSpec)) {
      this.ekipmanUygula(oy, options);
    }

    const benAnahtar = DenizOdasi.oyuncuAnahtar(oy);
    const benimKervan = DenizOdasi.kervanSozlesmeleri.get(benAnahtar);
    if (benimKervan) {
      benimKervan.tuccarId = oy.id;
      benimKervan.haritaId = this.haritaId;
    }
    for (const sz of DenizOdasi.kervanSozlesmeleri.values()) {
      const mh = sz.muhafizlar.get(benAnahtar);
      if (mh) {
        mh.oyuncuId = oy.id;
        oy.schema.refakatTuccarNo = sz.anahtar;
      }
    }

    const eskiFilo = filoBul(oy.uyeNo);
    const filo = filoGiris(oy.uyeNo, oy.ad, options?.filoKopya);
    if (eskiFilo && !filo) DenizOdasi.filoYayinla(eskiFilo);
    DenizOdasi.filoUygula(oy, filo);

    this.oyuncuSim.set(id, oy);
    this.oyuncuIzgara.guncelle(id, s.x, s.z);
    this.state.oyuncular.set(id, schema);
    DenizOdasi.cevrimiciYayinla();
    this.oyuncuPaketHazirla(oy);
    if (canliOzellestirmeVarMi()) {
      client.send('canli_guncelle', canliOzellestirmeAl());
    }
  }

  avlar = new Map<number, { kim: string; bas: number; bitis: number }>(); // balık no → avcısı; kim boşsa balık alındı, yenisi bekleniyor
  avBirak(no: number) { if (this.avlar.delete(no)) this.broadcast('av_durum', { no, hal: 'serbest' }); }

  onLeave(client: Client) {
    const id = client.sessionId;
    for (const [n, a] of this.avlar) if (a.kim === id) this.avBirak(n);
    const oy = this.oyuncuSim.get(id);
    if (oy && oy.grupId) this.gruptanCikar(oy);
    if (oy) this.refakatKaldir(id);
    this.mermiVeYanmaTemizle('oyuncu', id);
    this.oyuncuIzgara.sil(id);
    this.oyuncuSim.delete(id);
    this.state.oyuncular.delete(id);
    for (const diger of this.oyuncuSim.values()) {
      diger.aoiOyuncular.delete(id);
      diger.pvpIlkSaldiran.delete(id);
    }
    for (const n of this.npcSim) n.vuranlar.delete(id);
    this.pvpLiderYenile();
    DenizOdasi.cevrimiciYayinla();
    const filo = oy && filoBul(oy.uyeNo);
    const ayrilan = filo && filo.uyeler.find(u => u.no === oy.uyeNo);
    if (ayrilan) { ayrilan.seviye = oy.seviye; ayrilan.rutbeSv = oy.rutbeSv; }
    if (filo) DenizOdasi.filoYayinla(filo);
  }

  /** Üyenin bağlantısı; önce bu denizde, yoksa başka denizde aranır */
  private uyeBul(no: string): OyuncuSim | undefined {
    const hepsi = [...DenizOdasi.uyeBaglantilari(no)];
    return hepsi.find(o => this.oyuncuSim.has(o.id)) || hepsi[0];
  }

  private grubaKat(gonderen: OyuncuSim, alan: OyuncuSim) {
    DenizOdasi.grupCagrilari.delete(alan.uyeNo);
    if (alan.grupId) this.gruptanCikar(alan);
    let gid = gonderen.grupId;
    if (!gid || !this.gruplar.has(gid)) {
      gid = 'grp_' + (this.grupSeq++);
      this.gruplar.set(gid, new Set([gonderen.id]));
      gonderen.grupId = gid;
      gonderen.schema.grupId = gid;
    }
    const uyeler = this.gruplar.get(gid)!;
    if (uyeler.size >= 5) {
      alan.client.send('grup_bilgi', { mesaj: 'Grup dolmuş (maksimum 5 üye).' });
      return;
    }
    uyeler.add(alan.id);
    alan.grupId = gid;
    alan.schema.grupId = gid;
    for (const uid of uyeler) {
      const u = this.oyuncuSim.get(uid);
      if (u) u.client.send('grup_bilgi', { mesaj: `🤝 ${alan.ad} gruba katıldı! (${uyeler.size} Kaptan · NPC ödülleri eşit bölünür)` });
    }
  }

  /** Denize gelen kaptanın başka denizdeyken kabul edilmiş davetleri burada gruba dönüşür */
  private grupCagriTamamla(oy: OyuncuSim) {
    for (const [alanNo, c] of DenizOdasi.grupCagrilari) {
      if (c.bitis <= Date.now()) { DenizOdasi.grupCagrilari.delete(alanNo); continue; }
      if (!c.kabul || (alanNo !== oy.uyeNo && c.gonderenNo !== oy.uyeNo)) continue;
      const alan = this.uyeBul(alanNo), gonderen = this.uyeBul(c.gonderenNo);
      if (alan && gonderen && this.oyuncuSim.has(alan.id) && this.oyuncuSim.has(gonderen.id)) this.grubaKat(gonderen, alan);
    }
  }

  private gruptanCikar(oy: OyuncuSim) {
    const gid = oy.grupId;
    if (!gid) return;
    oy.grupId = '';
    oy.schema.grupId = '';
    const uyeler = this.gruplar.get(gid);
    if (!uyeler) return;
    uyeler.delete(oy.id);
    if (uyeler.size <= 1) {
      for (const kalanId of uyeler) {
        const kalan = this.oyuncuSim.get(kalanId);
        if (kalan) {
          kalan.grupId = '';
          kalan.schema.grupId = '';
          kalan.client.send('grup_bilgi', { mesaj: `${oy.ad} gruptan ayrıldı · Grup dağıldı.` });
        }
      }
      this.gruplar.delete(gid);
    } else {
      for (const kalanId of uyeler) {
        const kalan = this.oyuncuSim.get(kalanId);
        if (kalan) kalan.client.send('grup_bilgi', { mesaj: `${oy.ad} gruptan ayrıldı (${uyeler.size} Kaptan kaldı).` });
      }
    }
  }

  onDispose() {
    DenizOdasi.aktifOdalar.delete(this);
    DenizOdasi.cevrimiciYayinla();
  }

  private gemiSinifKodu(model: any): string {
    if (!model) return 'korvet';
    if (model.koleksiyon) return 'koleksiyon';
    if (model.anaElit || model.id === 'elit_gemi') return 'elit';
    if (model.id === 'kalyon') return 'kalyon';
    return 'korvet';
  }

  private kartSistemiDogrula(sinif: string, seviye: number, veri: any) {
    const asamaSayi = KAPTAN_ASAMALARI.length;
    const bos = { gemiYuvalari: [null, null, null, null] as (string | null)[], kaptanDagilimi: Array(asamaSayi).fill(0) as number[], kaptanMuhurler: [null, null, null] as (string | null)[] };
    if (!veri || typeof veri !== 'object') return bos;
    const rawYuva = Array.isArray(veri.gemiYuvalari) ? veri.gemiYuvalari.slice(0, 4).map((x: any) => (typeof x === 'string' && kartBul(x) ? x : null)) : [];
    while (rawYuva.length < 4) rawYuva.push(null);
    const gemiYuvalari = gemiYuvaDogrula(sinif || 'korvet', rawYuva).tamam ? rawYuva : bos.gemiYuvalari;
    const rawDag = Array.isArray(veri.kaptanDagilimi) && veri.kaptanDagilimi.length === asamaSayi
      ? veri.kaptanDagilimi.map((n: any) => Math.max(0, Math.min(6, Math.floor(Number(n) || 0))))
      : bos.kaptanDagilimi;
    const kaptanDagilimi = kaptanDagilimDogrula(seviye || 1, rawDag).tamam ? rawDag : bos.kaptanDagilimi;
    const rawMuh = Array.isArray(veri.kaptanMuhurler) ? veri.kaptanMuhurler.slice(0, KAPTAN_MUHUR_YUVA).map((x: any) => (typeof x === 'string' && kartBul(x) ? x : null)) : [];
    while (rawMuh.length < KAPTAN_MUHUR_YUVA) rawMuh.push(null);
    return { gemiYuvalari, kaptanDagilimi, kaptanMuhurler: rawMuh };
  }

  private ekipmanUygula(oy: OyuncuSim, veri: any) {
    if (typeof veri.ad === 'string' && veri.ad.trim()) {
      oy.ad = veri.ad.trim().slice(0, 20);
      oy.schema.ad = oy.ad;
    }
    if (veri.seviye !== undefined) {
      oy.seviye = clamp(Math.round(Number(veri.seviye) || 1), 1, OYUN_MAX_SEVIYE);
      oy.schema.seviye = oy.seviye;
      const f = filoBul(oy.uyeNo);
      if (f && cirakSeviyeKontrol(f, oy.uyeNo, oy.seviye)) {
        filoDegisti(f);
        DenizOdasi.filoYayinla(f, `🌱 Sancak Çıraklığı: ${oy.ad} Sv.${oy.seviye} oldu! Filo Kasasına bereket girdi.`);
      }
    }
    if (veri.batirilan !== undefined) {
      oy.batirilan = clamp(Math.round(Number(veri.batirilan) || 0), 0, 99999);
      oy.schema.batirilan = oy.batirilan;
    }

    let model = GEMI_MODELLERI.find(m => m.id === oy.gemiModeli) || GEMI_MODELLERI[0];
    if (typeof veri.gemiModeli === 'string') {
      const bulunan = GEMI_MODELLERI.find(m => m.id === veri.gemiModeli);
      if (bulunan) {
        const eskiMax = oy.s.maxHp || 100;
        model = bulunan;
        oy.gemiModeli = bulunan.id;
        oy.schema.gemiModeli = bulunan.id;
        oy.s.zirh = bulunan.zirh || 0;
        oy.s.gemiHizEk = bulunan.hizEk || 0;
        oy.s.gemiDonusEk = bulunan.donusEk || 0;
        oy.s.gemiHasarC = bulunan.hasarC || 1;
        oy.s.gemiMenzilEk = bulunan.menzilEk || 0;
        oy.s.gemiOlcek = bulunan.olcek || 1;
        oy.s.gemiToplamKap = bulunan.toplamKap || 16;
      }
    }

    if (veri.skiller && typeof veri.skiller === 'object') {
      oy.skiller = skillAgaciDogrula(veri.skiller);
      oy.s.sk = skillStatHesapla(oy.skiller);
      oy.schema.muhur = oy.s.sk.muhur || '';
    }
    if (veri.guverteler !== undefined) {
      oy.guverteler = guverteBonusHesapla(veri.guverteler).duzeltilmis;
      oy.schema.guverteler = oy.guverteler.join('');
    }
    if (veri.ozellikSlotlari !== undefined) {
      const yeniSlotlar = kaptanOzellikSenkronla(oy.uyeNo, oy.ad, veri.ozellikSlotlari);
      const degistiMi = JSON.stringify(yeniSlotlar) !== JSON.stringify(oy.ozellikSlotlari);
      oy.ozellikSlotlari = yeniSlotlar;
      if (degistiMi && oy.sohbetHazir) {
        oy.client.send('ozellik_durum', { slotlar: oy.ozellikSlotlari });
      }
    }
    const sinifKodu = this.gemiSinifKodu(model);
    if (veri.kartSistemi !== undefined) {
      oy.kartSistemi = this.kartSistemiDogrula(sinifKodu, oy.seviye, veri.kartSistemi);
    }
    if (veri.aileItibar && typeof veri.aileItibar === 'object') {
      oy.aileItibar = aileItibarTemizle(veri.aileItibar);
    }
    if (veri.kanunsuzBitisMs !== undefined) {
      const simdiMs = Date.now();
      const gelenKanunsuz = Math.min(simdiMs + KANUNSUZ_SURE_MS, Math.max(0, Number(veri.kanunsuzBitisMs) || 0));
      if (gelenKanunsuz > (oy.kanunsuzBitisMs || 0)) oy.kanunsuzBitisMs = gelenKanunsuz;
      oy.schema.kanunsuz = this.kanunsuzAktifMi(oy, simdiMs);
    }
    if (veri.kargoHizC !== undefined) {
      oy.s.kargoHizC = clamp(Number(veri.kargoHizC) || 1, 0.5, 1);
    }
    if (veri.kargoDolu !== undefined) {
      oy.kargoDolu = clamp(Math.round(Number(veri.kargoDolu) || 0), 0, 16);
      oy.schema.kargoDolu = oy.kargoDolu;
      (oy.s as any).kargoDolu = oy.kargoDolu; // NPC'ler yüklü gemiyi (yavaşlamasa da) kervan sayar
      (oy.s as any).kargoIlgi = clamp(Math.round(Number(veri.kargoIlgi ?? 3) || 0), 0, 3); // kendi malını taşıyanın peşine kaç korsan düşer
    }
    if (veri.ticariItibar !== undefined) {
      oy.schema.ticariItibar = clamp(Math.round(Number(veri.ticariItibar) || 0), 0, 65535);
    }
    if (veri.ticaretSefer !== undefined) {
      oy.schema.ticaretSefer = clamp(Math.round(Number(veri.ticaretSefer) || 0), 0, 65535);
    }
    if (veri.rutbeSv !== undefined) {
      oy.rutbeSv = clamp(Math.round(Number(veri.rutbeSv) || oy.seviye || 1), 1, MAX_RUTBE);
      oy.schema.rutbeSv = oy.rutbeSv;
    }
    if (veri.muhafizAcik !== undefined) {
      oy.schema.muhafizAcik = !!veri.muhafizAcik;
    }
    if (veri.muhafizPay !== undefined) {
      oy.schema.muhafizPay = muhafizPayTemizle(veri.muhafizPay);
    }
    if (veri.kurtarilanKervan !== undefined) {
      oy.schema.kurtarilanKervan = clamp(Math.round(Number(veri.kurtarilanKervan) || 0), 0, 65535);
    }
    if (Array.isArray(veri.acikOcUyeNolar)) {
      oy.acikOcUyeNolar = new Set(veri.acikOcUyeNolar.filter((x: any) => typeof x === 'string' && /^[0-9a-f]{16}$/.test(x)).slice(0, 40));
    }
    if (veri.seferNo !== undefined) {
      oy.seferNo = clamp(Math.round(Number(veri.seferNo) || 0), 0, 1e9);
      oy.koruma = veri.koruma === 'altin' || veri.koruma === 'inci' ? veri.koruma : '';
      oy.korumaAdet = clamp(Math.round(Number(veri.korumaAdet) || 0), 0, 2);
    }
    oy.s.oz = statTopla(
      ozellikStatHesapla(oy.ozellikSlotlari),
      kartVeKaptanStat({ gemiSinif: sinifKodu, ...(oy.kartSistemi || {}) }),
      aileCephaneciBonusu(oy.aileItibar)
    );
    const guv = guverteBonusHesapla(oy.guverteler);
    oy.s.guverteHizEk = guv.hizYuzde;
    oy.s.guverteHasarEngel = guv.hasarEngel;
    const sk = oy.s.sk || skillStatHesapla(oy.skiller);
    const oz = oy.s.oz || ozellikStatHesapla(oy.ozellikSlotlari);
    const yeniMaxHp = Math.round((model.maxHp + (sk.maxHpEk || 0)) * (1 + ((sk.maxHpYuzde || 0) + guv.hpYuzde + (oz.hpYuzde || 0)) / 100));
    const eskiMaxHp = oy.s.maxHp || 165;
    if (yeniMaxHp !== eskiMaxHp) {
      oy.s.maxHp = yeniMaxHp;
      if (oy.s.hp > 0) {
        if (yeniMaxHp > eskiMaxHp) oy.s.hp = Math.min(yeniMaxHp, oy.s.hp + (yeniMaxHp - eskiMaxHp));
        else oy.s.hp = Math.min(yeniMaxHp, oy.s.hp);
      }
    }

    if (typeof veri.yelken === 'string') {
      oy.yelken = veri.yelken.slice(0, 16);
      oy.schema.yelken = oy.yelken;
    }
    if (veri.yelkenPaket !== undefined) {
      oy.yelkenPaket = String(veri.yelkenPaket || '').slice(0, 40);
      oy.schema.yelkenPaket = oy.yelkenPaket;
    }
    if (veri.yelkenFloat !== undefined) {
      oy.yelkenFloat = clamp(Number(veri.yelkenFloat) || 0, 0, 1);
      oy.schema.yelkenFloat = r3(oy.yelkenFloat);
    }
    if (typeof veri.govde === 'string') {
      oy.govde = veri.govde.slice(0, 16);
      oy.schema.govde = oy.govde;
    }
    if (veri.govdeBoya !== undefined) {
      oy.govdeBoya = govdeBoyaDogrula(veri.govdeBoya);
      oy.schema.govdeBoya = oy.govdeBoya;
    }
    if (veri.seciliRozet !== undefined) {
      const rz = String(veri.seciliRozet || '');
      oy.seciliRozet = GECERLI_ROZETLER.has(rz) ? rz : '';
      oy.schema.seciliRozet = oy.seciliRozet;
    }
    if (veri.barutAktif !== undefined) {
      oy.s.barutAktif = !!veri.barutAktif;
    }

    if (veri.yelkenSpec && typeof veri.yelkenSpec === 'object') {
      const ys = {
        gorselId: String(veri.yelkenSpec.gorselId || ''),
        para: veri.yelkenSpec.para === 'inci' ? 'inci' : 'altin',
        sv: Number(veri.yelkenSpec.sv) >= 2 ? 2 : 1,
        float: clamp(Number(veri.yelkenSpec.float ?? oy.yelkenFloat), 0, 1)
      };
      oy.s.hizYuzde = clamp(yelkenHizHesapla(ys), 0, 25);
      oy.s.donusYuzde = clamp(yelkenDonusHesapla(ys), 0, 25);
    }

    if (veri.bordalar && typeof veri.bordalar === 'object') {
      const solKap = Math.min(MAX_BORDA_SLOT, model.solKap + guv.solEk + (sk.ekBordaSol || 0));
      const sagKap = Math.min(MAX_BORDA_SLOT, model.sagKap + guv.sagEk + (sk.ekBordaSag || 0));
      const sol = topListesiDogrula(veri.bordalar.sol, solKap);
      const sag = topListesiDogrula(veri.bordalar.sag, sagKap);
      const on = topListesiDogrula(veri.bordalar.on, model.onKap);
      oy.s.bordaStat = {
        sol: bordaStatHesapla(sol, solKap),
        sag: bordaStatHesapla(sag, sagKap),
        on: bordaStatHesapla(on, model.onKap),
        gruplar: topGruplariHesapla(sol, on, sag)
      };
    }

    oy.benZorla = true;
    this.kaptanSchemaYaz(oy.schema, oy.s);
  }

  private yetenekIsle(oy: OyuncuSim, tur: string) {
    if (tur === 'kalkan') {
      if (kalkanAc(oy.s)) {
        oy.client.send('yetenek_ok', { tur: 'kalkan' });
        oy.benZorla = true;
        this.kaptanSchemaYaz(oy.schema, oy.s);
      }
    } else if (tur === 'hiz') {
      if (hizAc(oy.s)) {
        oy.client.send('yetenek_ok', { tur: 'hiz' });
        oy.benZorla = true;
        this.kaptanSchemaYaz(oy.schema, oy.s);
      }
    } else if (tur === 'tamir') {
      if ((oy.s.tamir || 0) > 0) {
        tamirKapat(oy.s);
        oy.client.send('yetenek_ok', { tur: 'tamir', aktif: false });
        oy.benZorla = true;
        this.kaptanSchemaYaz(oy.schema, oy.s);
      } else if (tamirAc(oy.s)) {
        oy.client.send('yetenek_ok', { tur: 'tamir', aktif: true });
        oy.benZorla = true;
        this.kaptanSchemaYaz(oy.schema, oy.s);
      }
    } else if (tur === 'fici') {
      const f = ficiBirak(oy.s);
      if (f) {
        const fid = 'fc_' + (this.ficiSeq++);
        const fSchema = new FiciSchema();
        fSchema.id = fid;
        fSchema.x = r2(f.x);
        fSchema.z = r2(f.z);
        fSchema.sahipId = oy.id;
        fSchema.hazir = r2(f.hazir);
        this.state.ficilar.set(fid, fSchema);
        this.ficilarSim.push({
          id: fid,
          x: f.x,
          z: f.z,
          omur: f.omur,
          hazir: f.hazir,
          sahipId: oy.id,
          schema: fSchema
        });
        oy.client.send('yetenek_ok', { tur: 'fici', id: fid });
        oy.benZorla = true;
        this.kaptanSchemaYaz(oy.schema, oy.s);
      }
    }
  }

  private salvoSonucuYayinla(oy: OyuncuSim, sonuc: any, kilitTip: string, kilitId: string, muh: string, sid: number, gercekYan: number) {
    const gulleler = sonuc.gulleler || [];
    for (const B of gulleler) {
      B.aticiTip = 'oyuncu';
      B.aticiId = oy.id;
      B.kilitli = !!(kilitTip && kilitId);
      B.hedefTip = kilitTip;
      B.hedefId = kilitId;
      this.mermiler.push(B);
    }

    this.aoiYayinla(oy.s.x, oy.s.z, 'ates', {
      aticiTip: 'oyuncu',
      aticiId: oy.id,
      hedefTip: kilitTip,
      hedefId: kilitId,
      yan: gercekYan,
      kademeSv: sonuc.kademeSv || 0,
      ozelTip: sonuc.ozelTip || '',
      kiyametTetik: !!sonuc.kiyametTetik,
      yankiAtis: !!sonuc.yankiAtis,
      harOran: sonuc.harAktif ? r3(sonuc.harOran || 0) : undefined,
      sid,
      x: r2(oy.s.x),
      z: r2(oy.s.z),
      h: r3(oy.s.h),
      tx: r2(sonuc.tx),
      tz: r2(sonuc.tz),
      muhimmat: muh,
      agir: gercekYan === 0 && !sonuc.kademeSv,
      barutlu: !!sonuc.barutlu,
      gulleTuketim: sonuc.gulleTuketim ?? 0,
      barutTuketim: sonuc.barutTuketim ?? 0,
      tasarruf: !!sonuc.tasarruf,
      gulleler: gulleler.map((B: any) => ({
        ox: r2(B.ox),
        oz: r2(B.oz),
        px: r2(B.px),
        pz: r2(B.pz),
        sapX: r2(B.vurur !== false ? clamp(B.sapX || 0, -1.3, 1.3) : (B.sapX || 7)),
        sapZ: r2(B.vurur !== false ? clamp(B.sapZ || 0, -1.3, 1.3) : (B.sapZ || 7)),
        h: r2(B.h),
        t: r3(B.t),
        ft: r3(B.ft),
        dx: r3(B.dx),
        dz: r3(B.dz),
        off: r2(B.off),
        sg: B.sg,
        agir: !!B.agir
      }))
    }, [oy.id, kilitId]);

    // Ruh Yankısı Topu (3. salvo → +0.45 sn sonra bedava hayalet yankı atışı!)
    if (sonuc.yankiBilgi && !sonuc.yankiAtis) {
      this.bekleyenYankilar.push({
        aticiId: oy.id,
        hedefTip: kilitTip,
        hedefId: kilitId,
        tx: sonuc.tx,
        tz: sonuc.tz,
        kalanSn: sonuc.yankiBilgi.gecikmeSn || 0.45,
        yankiBilgi: sonuc.yankiBilgi
      });
    }

    oy.benZorla = true;
    this.kaptanSchemaYaz(oy.schema, oy.s);
  }

  private bekleyenYankiAdim(dt: number) {
    for (let i = this.bekleyenYankilar.length - 1; i >= 0; i--) {
      const y = this.bekleyenYankilar[i];
      y.kalanSn -= dt;
      if (y.kalanSn > 0) continue;
      this.bekleyenYankilar.splice(i, 1);
      const oy = this.oyuncuSim.get(y.aticiId);
      if (!oy || oy.s.hp <= 0 || oy.s.dead > 0) continue;
      let tx = y.tx, tz = y.tz;
      if (y.hedefTip === 'npc' && y.hedefId) {
        const n = this.npcById.get(y.hedefId);
        if (!n || n.s.hp <= 0) continue;
        tx = n.s.x; tz = n.s.z;
      } else if (y.hedefTip === 'oyuncu' && y.hedefId) {
        const hOy = this.oyuncuSim.get(y.hedefId);
        if (!hOy || hOy.s.hp <= 0 || this.oyuncuLimanKorumadaMi(oy) || this.oyuncuLimanKorumadaMi(hOy)) continue;
        tx = hOy.s.x; tz = hOy.s.z;
      }
      const sid = ++this.salvoSeq;
      const ySonuc = yankiSalvoUret(oy.s, y.yankiBilgi, tx, tz, Math.random, sid);
      if (ySonuc && ySonuc.gulleler?.length) {
        this.salvoSonucuYayinla(oy, ySonuc, y.hedefTip, y.hedefId, y.yankiBilgi.muh || 'demir', sid, ySonuc.yan ?? bordaYonu(oy.s, tx, tz));
      }
    }
  }

  // Şarapnel Topu Pasifi: 24m içinde 1→3 yan düşmana %18→%35 sıçrama; yanda düşman yoksa (1v1) ana hedefe +%5→+%13 sekme!
  private sarapnelSicramaUygula(atici: OyuncuSim, B: any, anaTip: 'npc' | 'oyuncu', anaId: string, anaS: any) {
    if (!(B.sarapnelSalvoHasar > 0 && B.sarapnelOran > 0) || !B.sid || this.sarapnelIslenen.has(B.sid)) return;
    this.sarapnelIslenen.add(B.sid);
    if (this.sarapnelIslenen.size > 400) {
      const ilk = this.sarapnelIslenen.values().next().value;
      if (ilk !== undefined) this.sarapnelIslenen.delete(ilk);
    }
    const maxHedef = Math.max(1, Math.min(3, Math.round(B.sarapnelHedef || 1)));
    const bazSalvo = Math.max(4, Number(B.sarapnelSalvoHasar) || (B.hasar || 10));
    const cx = anaS?.x ?? B.px;
    const cz = anaS?.z ?? B.pz;
    const YARICAP = SARAPNEL_YARICAP;
    const adaylar: Array<{ tip: 'npc' | 'oyuncu'; id: string; d: number; obj: any }> = [];

    const yakinNpcIds = this.npcIzgara.yakinindakiler(cx, cz, YARICAP + 10, new Set<string>());
    for (const nid of yakinNpcIds) {
      if (anaTip === 'npc' && nid === anaId) continue;
      const n = this.npcById.get(nid);
      if (!n || n.s.hp <= 0 || this.dostRefakatMi(n, atici)) continue;
      const d = Math.hypot(n.s.x - cx, n.s.z - cz);
      if (d <= YARICAP) adaylar.push({ tip: 'npc', id: nid, d, obj: n });
    }
    if (!this.oyuncuLimanKorumadaMi(atici)) {
      const yakinOyIds = this.oyuncuIzgara.yakinindakiler(cx, cz, YARICAP + 8, new Set<string>());
      for (const hId of yakinOyIds) {
        if (hId === atici.id || (anaTip === 'oyuncu' && hId === anaId)) continue;
        const hOy = this.oyuncuSim.get(hId);
        if (!hOy || hOy.s.hp <= 0 || hOy.korumaSure > 0 || this.oyuncuLimanKorumadaMi(hOy)) continue;
        if (this.dostOyuncuMu(atici, hOy)) continue;
        const d = Math.hypot(hOy.s.x - cx, hOy.s.z - cz);
        if (d <= YARICAP) adaylar.push({ tip: 'oyuncu', id: hId, d, obj: hOy });
      }
    }

    adaylar.sort((a, b) => a.d - b.d);
    const secilenler = adaylar.slice(0, maxHedef);
    const muh = B.muhimmat || 'demir';
    const zirhDelme = B.zirhDelme || 0;

    if (secilenler.length > 0) {
      const sicramaDmg = Math.max(1, Math.round(bazSalvo * (B.sarapnelOran || 0.18)));
      for (const hedef of secilenler) {
        if (hedef.tip === 'npc') {
          const n = hedef.obj;
          const onceki = n.s.hp;
          const r = isabet(n.s, n.s.x, n.s.z, sicramaDmg, muh, zirhDelme, false, atici.id);
          if (!r) continue;
          const gercek = Math.max(0, Math.round(onceki - n.s.hp));
          if (n.s.tip === 'kule') this.adaKuleVuruldu(atici);
          n.s.saldiriSure = Math.max(n.s.saldiriSure || 0, 22);
          n.vuranlar.add(atici.id);
          n.sonOyuncuVurusMs = Date.now();
          n.sonOyuncuVuranId = atici.id;
          if (n.tanim.tip === 'boss' && gercek > 0) { atici.bossHasar += gercek; atici.bossHasarKirli = true; }
          this.npcSchemaYaz(n.schema, n.s);
          this.aoiYayinla(n.s.x, n.s.z, 'vurus', {
            hedefTip: 'npc', hedefId: n.tanim.id, saldiranId: atici.id,
            hasar: gercek, kritik: false, kalkan: r === 2, muhimmat: muh,
            yeniHp: Math.max(0, Math.round(n.s.hp)), maxHp: n.tanim.maxHp,
            x: r2(n.s.x), z: r2(n.s.z), sid: B.sid, kademeSv: 7,
            ozelEfekt: 'sarapnel', kaynakX: r2(cx), kaynakZ: r2(cz)
          }, [atici.id]);
          if (n.s.hp <= 0 && onceki > 0) this.npcBatti(n, atici.id, false, false);
        } else {
          const hOy = hedef.obj;
          const onceki = hOy.s.hp;
          const r = isabet(hOy.s, hOy.s.x, hOy.s.z, sicramaDmg, muh, zirhDelme, false, atici.id);
          if (!r) continue;
          if (atici.korumaSure > 0) atici.korumaSure = 0;
          this.pvpSaldiriKaydet(atici, hOy);
          const gercek = Math.max(0, Math.round(onceki - hOy.s.hp));
          this.kanSay(atici, hOy, onceki - Math.max(0, hOy.s.hp));
          this.kaptanSchemaYaz(hOy.schema, hOy.s);
          this.aoiYayinla(hOy.s.x, hOy.s.z, 'vurus', {
            hedefTip: 'oyuncu', hedefId: hOy.id, hedefAd: hOy.ad,
            saldiranId: atici.id, saldiranAd: atici.ad,
            hasar: gercek, kritik: false, kalkan: r === 2, muhimmat: muh,
            yeniHp: Math.max(0, Math.round(hOy.s.hp)), maxHp: Math.round(hOy.s.maxHp || 165),
            x: r2(hOy.s.x), z: r2(hOy.s.z), sid: B.sid, kademeSv: 7,
            ozelEfekt: 'sarapnel', kaynakX: r2(cx), kaynakZ: r2(cz)
          }, [atici.id, hOy.id]);
          if (hOy.s.hp <= 0 && onceki > 0) this.pvpOlumIsle(atici, hOy);
        }
      }
      return;
    }

    // 1v1 (yanda düşman yok): ana gövdede ek çelik sekme hasarı (+%5..+%13)
    if (anaS && anaS.hp > 0) {
      const tekDmg = Math.max(1, Math.round(bazSalvo * (B.sarapnelTekOran || 0.05)));
      const onceki = anaS.hp;
      const r = isabet(anaS, cx, cz, tekDmg, muh, zirhDelme, false, atici.id);
      if (!r) return;
      const gercek = Math.max(0, Math.round(onceki - anaS.hp));
      if (anaTip === 'npc') {
        const n = this.npcById.get(anaId);
        if (!n) return;
        if (n.tanim.tip === 'boss' && gercek > 0) { atici.bossHasar += gercek; atici.bossHasarKirli = true; }
        this.npcSchemaYaz(n.schema, n.s);
        this.aoiYayinla(cx, cz, 'vurus', {
          hedefTip: 'npc', hedefId: anaId, saldiranId: atici.id,
          hasar: gercek, kritik: false, kalkan: r === 2, muhimmat: muh,
          yeniHp: Math.max(0, Math.round(n.s.hp)), maxHp: n.tanim.maxHp,
          x: r2(cx), z: r2(cz), sid: B.sid, kademeSv: 7, ozelEfekt: 'sarapnel_tek'
        }, [atici.id]);
        if (n.s.hp <= 0 && onceki > 0) this.npcBatti(n, atici.id, false, false);
      } else {
        const hOy = this.oyuncuSim.get(anaId);
        if (!hOy) return;
        this.kanSay(atici, hOy, onceki - Math.max(0, hOy.s.hp));
        this.kaptanSchemaYaz(hOy.schema, hOy.s);
        this.aoiYayinla(cx, cz, 'vurus', {
          hedefTip: 'oyuncu', hedefId: anaId, hedefAd: hOy.ad,
          saldiranId: atici.id, saldiranAd: atici.ad,
          hasar: gercek, kritik: false, kalkan: r === 2, muhimmat: muh,
          yeniHp: Math.max(0, Math.round(hOy.s.hp)), maxHp: Math.round(hOy.s.maxHp || 165),
          x: r2(cx), z: r2(cz), sid: B.sid, kademeSv: 7, ozelEfekt: 'sarapnel_tek'
        }, [atici.id, anaId]);
        if (hOy.s.hp <= 0 && onceki > 0) this.pvpOlumIsle(atici, hOy);
      }
    }
  }

  // V2 Space Oto-Saldırı: Hedef kilitlendiğinde her top kademesini (İnci 2s · Altın 3s · Demir 4s) kendi döngüsünde ateşler!
  private otoSaldiriAyarla(oy: OyuncuSim, veri: any) {
    if (!veri.aktif || oy.s.hp <= 0) {
      oy.otoSaldiri.aktif = false;
      oy.otoSaldiri.hedefTip = '';
      oy.otoSaldiri.hedefId = '';
      return;
    }
    const hTip = veri.hedefTip === 'oyuncu' ? 'oyuncu' : veri.hedefTip === 'npc' ? 'npc' : '';
    const hId = typeof veri.hedefId === 'string' ? veri.hedefId.slice(0, 48) : '';
    if (!hTip || !hId) {
      oy.otoSaldiri.aktif = false;
      return;
    }
    oy.otoSaldiri.aktif = true;
    oy.otoSaldiri.hedefTip = hTip;
    oy.otoSaldiri.hedefId = hId;
    oy.otoSaldiri.muhimmat = gecerliGulle(veri.muhimmat);
    if (veri.barutAktif !== undefined) {
      oy.s.barutAktif = !!veri.barutAktif;
    }
    if (v2SpaceAktifMi()) {
      this.oyuncuOtoSaldiriAdim(oy, true);
    }
  }

  private oyuncuOtoSaldiriAdim(oy: OyuncuSim, ilkBasis = false) {
    if (!oy.otoSaldiri.aktif || !v2SpaceAktifMi() || oy.s.hp <= 0) {
      oy.otoSaldiri.aktif = false;
      return;
    }
    const { hedefTip, hedefId } = oy.otoSaldiri;
    const muh = gecerliGulle(oy.otoSaldiri.muhimmat);
    let hedefS: any = null;

    if (hedefTip === 'npc') {
      const n = this.npcById.get(hedefId);
      if (n && n.s.hp > 0) hedefS = n.s;
    } else if (hedefTip === 'oyuncu') {
      const hOy = this.oyuncuSim.get(hedefId);
      if (hOy && hOy.id !== oy.id && hOy.s.hp > 0) {
        if (this.dostOyuncuMu(oy, hOy)) {
          oy.otoSaldiri.aktif = false;
          oy.client.send('atis_red', { hata: 'grupDost', otoKapat: true });
          return;
        }
        if (this.oyuncuLimanKorumadaMi(oy) || this.oyuncuLimanKorumadaMi(hOy)) {
          oy.otoSaldiri.aktif = false;
          oy.client.send('atis_red', { hata: 'limanPvp', otoKapat: true });
          return;
        }
        hedefS = hOy.s;
      }
    }

    if (!hedefS) {
      oy.otoSaldiri.aktif = false;
      oy.otoSaldiri.hedefTip = '';
      oy.otoSaldiri.hedefId = '';
      return;
    }

    const d = Math.hypot(hedefS.x - oy.s.x, hedefS.z - oy.s.z);
    if (d > AYAR.kilitMenzil + 30) {
      oy.otoSaldiri.aktif = false;
      oy.otoSaldiri.hedefTip = '';
      oy.otoSaldiri.hedefId = '';
      return;
    }

    // 4. Kademe Özel Toplar → İnci → Altın → Demir sırasıyla her hazır kademeyi kendi döngüsünde ateşle!
    let ateslendi = false;
    let enUzakMenzilHata: any = null;
    let topVarMi = false;
    for (const sv of TUM_V2_KADEMELER) {
      const sid = this.salvoSeq + 1;
      const r = kademeSalvoAtis(oy.s, sv, hedefS.x, hedefS.z, Math.random, sid, muh, true, hedefS);
      if (!r.hata) {
        this.salvoSeq = sid;
        ateslendi = true;
        topVarMi = true;
        this.salvoSonucuYayinla(oy, r, hedefTip, hedefId, muh, sid, r.yan ?? bordaYonu(oy.s, hedefS.x, hedefS.z));
      } else {
        if (r.hata !== 'topYok') topVarMi = true;
        if (r.hata === 'menzilDisi' && !enUzakMenzilHata) enUzakMenzilHata = r;
      }
    }

    if (ilkBasis && !ateslendi) {
      if (!topVarMi) {
        oy.otoSaldiri.aktif = false;
        oy.client.send('atis_red', { hata: 'topYok', borda: 'Gemi', otoKapat: true });
      } else if (enUzakMenzilHata) {
        oy.client.send('atis_red', enUzakMenzilHata);
      }
    }
  }

  private atesIsle(oy: OyuncuSim, veri: any) {
    if (oy.s.hp <= 0) return;
    let tx = Number(veri.tx);
    let tz = Number(veri.tz);
    let kilitli = !!veri.kilitli;
    const hedefId = typeof veri.hedefId === 'string' ? veri.hedefId : '';
    const hedefTip = veri.hedefTip === 'oyuncu' ? 'oyuncu' : veri.hedefTip === 'npc' ? 'npc' : '';

    // Kilitli hedef varsa sunucu kendi yetkili konumunu kullanır (menzil & borda testi gerçek konuma göre yapılır;
    // hareket eden gemi uçuş boyunca hem sunucuda hem istemcide canlı takip edilir → hareketli PvP'de ıskalama biter!)
    let kilitTip = '';
    let kilitId = '';
    if (hedefId && hedefTip === 'npc') {
      const n = this.npcSim.find(x => x.tanim.id === hedefId && x.s.hp > 0);
      if (n && !this.dostRefakatMi(n, oy)) {
        tx = n.s.x;
        tz = n.s.z;
        kilitli = true;
        kilitTip = 'npc';
        kilitId = n.tanim.id;
      }
    } else if (hedefId && hedefTip === 'oyuncu') {
      const hOy = this.oyuncuSim.get(hedefId);
      if (hOy && hOy.id !== oy.id && hOy.s.hp > 0) {
        if (this.dostOyuncuMu(oy, hOy)) {
          oy.client.send('atis_red', { hata: 'grupDost' });
          return;
        }
        if (this.oyuncuLimanKorumadaMi(oy) || this.oyuncuLimanKorumadaMi(hOy)) {
          oy.client.send('atis_red', { hata: 'limanPvp' });
          return;
        }
        tx = hOy.s.x;
        tz = hOy.s.z;
        kilitli = true;
        kilitTip = 'oyuncu';
        kilitId = hOy.id;
      }
    } else if (Number.isFinite(tx) && Number.isFinite(tz)) {
      // Kilit olmadan hareketli geminin üstüne nişan alındıysa (14m içinde) yumuşak takip yardımı
      let enD = 14;
      for (const n of this.npcSim) {
        if (n.s.hp <= 0 || this.dostRefakatMi(n, oy)) continue;
        const d = Math.hypot(n.s.x - tx, n.s.z - tz);
        if (d < enD) { enD = d; kilitTip = 'npc'; kilitId = n.tanim.id; tx = n.s.x; tz = n.s.z; }
      }
      if (!this.oyuncuLimanKorumadaMi(oy)) {
        for (const hOy of this.oyuncuSim.values()) {
          if (hOy.id === oy.id || hOy.s.hp <= 0 || this.oyuncuLimanKorumadaMi(hOy)) continue;
          if (this.dostOyuncuMu(oy, hOy)) continue;
          const d = Math.hypot(hOy.s.x - tx, hOy.s.z - tz);
          if (d < enD) { enD = d; kilitTip = 'oyuncu'; kilitId = hOy.id; tx = hOy.s.x; tz = hOy.s.z; }
        }
      }
    }

    if (!Number.isFinite(tx) || !Number.isFinite(tz)) return;
    if (veri.barutAktif !== undefined) {
      oy.s.barutAktif = !!veri.barutAktif;
    }
    const muh = gecerliGulle(veri.muhimmat);
    const istekYan = Number(veri.yan);
    const sid = ++this.salvoSeq;

    const hedefGemi = kilitTip === 'npc'
      ? this.npcById.get(kilitId)?.s || null
      : kilitTip === 'oyuncu'
        ? this.oyuncuSim.get(kilitId)?.s || null
        : null;

    let gercekYan = istekYan;
    let sonuc: any;
    if (v2SpaceAktifMi()) {
      // V2 Space modunda tekil 'ates' isteği gelirse hazır olan tüm uygun kademeleri kendi döngüsünde ateşle
      let ilkHata: any = null;
      let herhangisiAtesledi = false;
      const adaylar = (istekYan >= 101 && istekYan <= 107) ? [Math.min(3, istekYan - 100)] : TUM_V2_KADEMELER;
      for (const sv of adaylar) {
        const kSid = ++this.salvoSeq;
        const r = kademeSalvoAtis(oy.s, sv, tx, tz, Math.random, kSid, muh, kilitli, hedefGemi);
        if (!r.hata) {
          herhangisiAtesledi = true;
          this.salvoSonucuYayinla(oy, r, kilitTip, kilitId, muh, kSid, r.yan ?? bordaYonu(oy.s, tx, tz));
        } else if (!ilkHata || (ilkHata.hata === 'topYok' && r.hata !== 'topYok')) {
          ilkHata = r;
        }
      }
      if (!herhangisiAtesledi && ilkHata) {
        oy.client.send('atis_red', ilkHata);
      }
      return;
    }

    if (istekYan === 99) {
      // V1 Space (otomatik borda): önce hedef tarafındaki bordayı dene, dolmadıysa pruva (0) dene!
      const birincil = bordaYonu(oy.s, tx, tz);
      gercekYan = birincil;
      sonuc = bordaAtis(oy.s, birincil, tx, tz, Math.random, sid, muh, kilitli, hedefGemi);
      if (sonuc.hata && sonuc.hata !== 'menzilDisi') {
        const ikincil = bordaAtis(oy.s, 0, tx, tz, Math.random, sid, muh, kilitli, hedefGemi);
        if (!ikincil.hata) {
          gercekYan = 0;
          sonuc = ikincil;
        }
      }
    } else {
      gercekYan = istekYan < 0 ? -1 : istekYan > 0 ? 1 : 0;
      sonuc = bordaAtis(oy.s, gercekYan, tx, tz, Math.random, sid, muh, kilitli, hedefGemi);
    }

    if (sonuc.hata) {
      oy.client.send('atis_red', sonuc);
      return;
    }

    this.salvoSonucuYayinla(oy, sonuc, kilitTip, kilitId, muh, sid, gercekYan);
  }

  private canliNpcSayisi(): number {
    let say = 0;
    for (let i = 0; i < this.npcSim.length; i++) {
      if (this.npcSim[i].s.hp > 0 && !this.npcSim[i].refakatSahibi && this.npcSim[i].s.tip !== 'kule') say++;
    }
    return say;
  }

  private canliAileNpcSayisi(aileId: string): number {
    let say = 0;
    for (let i = 0; i < this.npcSim.length; i++) {
      const n = this.npcSim[i];
      if (n.s.hp > 0 && n.tanim.aileId === aileId) say++;
    }
    return say;
  }

  private aileNpcUret(
    aileId: string,
    kademe: number,
    opt: {
      gecici?: boolean;
      sessiz?: boolean;
      evX?: number;
      evZ?: number;
      minMenzil?: number;
      maxMenzil?: number;
      takipMax?: number;
      dogusAci?: number;
      catismaId?: string;
      serbestGez?: boolean;
      ilkSektorDogus?: boolean;
      cephedeDiril?: boolean;
      agresifGorus?: number;
      bolgeX?: number;
      bolgeZ?: number;
      bolgeR?: number;
      bolgeOran?: number;
      gezi?: Record<string, any>;
    } = {}
  ): NpcSim | null {
    if (this.canliNpcSayisi() >= MAX_TOPLAM_NPC) return null;
    if (this.canliAileNpcSayisi(aileId) >= MAX_AILE_NPC) return null;
    const aile = aileBul(aileId);
    if (!aile) return null;
    const kdIdx = clamp(Math.round(kademe) - 1, 0, aile.kademeler.length - 1);
    const kt = aile.kademeler[kdIdx];
    const id = `npc_${aile.id}_${this.npcSeq++}`;

    const evX = opt.evX ?? aile.merkezX;
    const evZ = opt.evZ ?? aile.merkezZ;
    const minMenzil = opt.minMenzil ?? aile.devriyeMinR;
    const maxMenzil = opt.maxMenzil ?? aile.devriyeMaxR;
    const takipMax = opt.takipMax ?? aile.takipMaxR;
    const limanVar = Number.isFinite((aile as any).limanX) && Number.isFinite((aile as any).limanZ);
    const serbestGez = opt.serbestGez !== false;
    const limanDogusX = limanVar ? (aile as any).limanX : aile.merkezX;
    const limanDogusZ = limanVar ? (aile as any).limanZ : aile.merkezZ;

    const tanim: NpcTanim = {
      id,
      sv: kt.sv,
      ad: kt.ad,
      tip: kt.tip,
      maxHp: kt.maxHp,
      zirh: kt.zirh || 0,
      bazHasar: kt.bazHasar,
      olcek: kt.olcek,
      altin: kt.altin,
      xp: kt.xp,
      inci: kt.inci,
      inciKademe: kt.inciKademe,
      gulleIkmal: kt.gulleIkmal || 12,
      aileId: aile.id,
      kademe: kt.kademe,
      muhimmat: 'demir',
      gecici: !!opt.gecici,
      catismaId: opt.catismaId || '',
      evX,
      evZ,
      minMenzil,
      maxMenzil,
      takipMax
    };

    const sektorIlk = !!(opt.ilkSektorDogus && Number.isFinite(opt.bolgeX) && Number.isFinite(opt.bolgeZ));
    const s = yeniGemi({
      ph: (this.npcSeq * 1.17) % 6.283,
      sv: tanim.sv || 1,
      tip: tanim.tip,
      maxHp: tanim.maxHp,
      zirh: tanim.zirh || 0,
      bazHasar: tanim.bazHasar,
      hp: tanim.maxHp,
      gemiOlcek: tanim.olcek,
      muhimmat: 'demir',
      serbestGez,
      agresifGorus: opt.agresifGorus ?? 118,
      bolgeX: opt.bolgeX,
      bolgeZ: opt.bolgeZ,
      bolgeR: opt.bolgeR ?? 290,
      bolgeOran: opt.bolgeOran ?? 0.40,
      dogusX: sektorIlk ? opt.bolgeX : limanDogusX,
      dogusZ: sektorIlk ? opt.bolgeZ : limanDogusZ,
      dogusMinR: sektorIlk ? 12 : (limanVar ? 8 : Math.max(54, aile.devriyeMinR - 6)),
      dogusMaxR: sektorIlk ? 55 : (limanVar ? 34 : aile.devriyeMinR + 18),
      evX,
      evZ,
      minMenzil,
      maxMenzil,
      takipMax,
      dogusAci: limanVar ? undefined : opt.dogusAci,
      otomatikDiril: false,
      ...opt.gezi
    });
    dusmanYerlestir(s, REFERANS_MERKEZ, false);
    // Cephede dirilme kapalıysa (kale takviyeleri) yeniden doğuşlar kendi ana limanından çıkar
    if (sektorIlk && !opt.cephedeDiril) {
      s.dogusX = limanDogusX;
      s.dogusZ = limanDogusZ;
      s.dogusMinR = limanVar ? 8 : Math.max(54, aile.devriyeMinR - 6);
      s.dogusMaxR = limanVar ? 34 : aile.devriyeMinR + 18;
    }

    const schema = new NpcSchema();
    schema.id = tanim.id;
    schema.ad = tanim.ad;
    schema.tip = tanim.tip;
    schema.maxHp = tanim.maxHp;
    schema.aileId = aile.id;
    schema.kademe = kt.kademe;
    schema.sv = kt.sv;
    schema.olcek = tanim.olcek;
    this.state.npcler.set(tanim.id, schema);

    const nSim: NpcSim = {
      tanim,
      s,
      schema,
      vuranlar: new Set<string>(),
      sonImza: '',
      paket: [tanim.id, r2(s.x), r2(s.z), r3(s.h), r2(s.v), Math.max(0, Math.round(s.hp)), 0, 0, 0],
      degisti: true,
      gecici: !!opt.gecici,
      catismaId: opt.catismaId || '',
      rakipNpcId: '',
      olusturmaMs: Date.now(),
      sonSeslenMs: 0,
      baslangicKademe: kt.kademe || 1,
      zafer: 0,
      rutbe: 0
    };
    this.npcSim.push(nSim);
    this.npcById.set(tanim.id, nSim);
    this.npcIzgara.guncelle(tanim.id, s.x, s.z);

    if (!opt.sessiz) {
      this.aoiYayinla(s.x, s.z, 'npc_dogdu', {
        id: tanim.id,
        ad: tanim.ad,
        aileId: aile.id,
        aileAd: aile.ad,
        kademe: kt.kademe,
        x: r2(s.x),
        z: r2(s.z),
        renk: aile.dogusRenk,
        olcek: tanim.olcek,
        catisma: !!opt.catismaId
      });
    }
    return nSim;
  }

  // Batan gemi veya NPC'nin havadaki TÜM mermilerini ve hedefler üzerinde bıraktığı alev (yanma DoT) hasarını ANINDA temizler!
  private mermiVeYanmaTemizle(batanTip: 'oyuncu' | 'npc', batanId: string) {
    for (let i = this.mermiler.length - 1; i >= 0; i--) {
      if (this.mermiler[i].aticiTip === batanTip && this.mermiler[i].aticiId === batanId) {
        this.mermiler.splice(i, 1);
      }
    }
    for (const oy of this.oyuncuSim.values()) {
      (oy.s as any).firtinaYuk?.delete?.(batanId);
      if (oy.s.yanmaKaynakId === batanId) {
        oy.s.yanmaSure = 0;
        oy.s.yanmaTik = 0;
        oy.s.yanmaKaynakId = '';
      }
    }
    for (const n of this.npcSim) {
      (n.s as any).firtinaYuk?.delete?.(batanId);
      if (n.s.yanmaKaynakId === batanId) {
        n.s.yanmaSure = 0;
        n.s.yanmaTik = 0;
        n.s.sonYanma = 0;
        n.s.yanmaKaynakId = '';
      }
    }
  }

  private zipkinIsle(oy: OyuncuSim, veri: any) {
    if (oy.s.hp <= 0 || oy.s.zipkinCd > 0) return;
    const sk = oy.s.sk || {};
    const hedefId = String(veri.hedefId || '');
    const hedefTip = veri.hedefTip === 'oyuncu' ? 'oyuncu' : 'npc';
    const guc = clamp(Number(veri.guc) || 20, 15, 36);
    const kritikSans = clamp(Number(veri.kritik) || 5, 0, 25) + (sk.gazapKritikBasi || 0) * (oy.s.gazapIstif || 0);
    const zirhDelme = Math.min(9, sk.zirhDelme || 0);
    const maxMenzil = 96 + (sk.zipkinMenzilEk || 0);

    if (hedefTip === 'oyuncu') {
      if (this.oyuncuLimanKorumadaMi(oy)) return;
      const hOy = this.oyuncuSim.get(hedefId);
      if (!hOy || hOy.id === oy.id || hOy.s.hp <= 0 || this.oyuncuLimanKorumadaMi(hOy) || hOy.korumaSure > 0) return;
      if (this.dostOyuncuMu(oy, hOy)) return;
      const dist = Math.hypot(hOy.s.x - oy.s.x, hOy.s.z - oy.s.z);
      if (dist > Math.min(72, maxMenzil)) return;
      oy.s.zipkinCd = +(11.0 * (1 - (sk.zipkinCdAzalt || 0))).toFixed(2);
      oy.s.sonAtisSure = 0;
      if (oy.korumaSure > 0) oy.korumaSure = 0;
      tamirKapat(oy.s);
      this.pvpSaldiriKaydet(oy, hOy);
      const dmg = hasarSapma(guc * 0.65);
      const onceki = hOy.s.hp;
      const bitti = hasarVer(hOy.s, dmg);
      this.kanSay(oy, hOy, onceki - Math.max(0, hOy.s.hp));
      hOy.s.yavasSure = Math.max(hOy.s.yavasSure || 0, 1.2);
      hOy.s.sonHasarSure = 0;
      hOy.benZorla = true;
      if (sk.muhur === 'IV-6' && (oy.s.fermanIstif || 0) >= 5) {
        oy.s.fermanHedef = hOy.id;
        oy.s.fermanIsaretSure = 2.5;
      }
      this.skillVurusTetikle(oy, hOy.id, hOy.s, 2, false, true);
      this.kaptanSchemaYaz(hOy.schema, hOy.s);
      this.aoiYayinla(hOy.s.x, hOy.s.z, 'vurus', {
        hedefTip: 'oyuncu', hedefId: hOy.id, hedefAd: hOy.ad,
        saldiranId: oy.id, saldiranAd: oy.ad,
        hasar: Math.max(1, Math.round(onceki - hOy.s.hp)), kritik: false, zipkin: true, kalkan: false, muhimmat: 'demir',
        yeniHp: Math.max(0, Math.round(hOy.s.hp)), maxHp: Math.round(hOy.s.maxHp || 165),
        x: r2(hOy.s.x), z: r2(hOy.s.z)
      }, [oy.id, hOy.id]);
      if (bitti && onceki > 0) this.pvpOlumIsle(oy, hOy);
      oy.benZorla = true;
      return;
    }

    const n = this.npcById.get(hedefId);
    if (!n || n.s.hp <= 0 || n.s.tip === 'kule' || this.dostRefakatMi(n, oy)) return;
    this.refakatVuruldu(n, oy);
    const dist = Math.hypot(n.s.x - oy.s.x, n.s.z - oy.s.z);
    if (dist > maxMenzil) return;

    oy.s.zipkinCd = +(AYAR.zipkinBekleme * (1 - (sk.zipkinCdAzalt || 0))).toFixed(2);
    oy.s.sonAtisSure = 0;
    tamirKapat(oy.s);
    const krakenMi = n.tanim.tip === 'kraken';
    const kritikMi = Math.random() * 100 < kritikSans;
    const efZirh = Math.max(0, (n.s.zirh || 0) - zirhDelme) / 100;
    const kritikEk = kritikMi ? (AYAR.kritikBonusMin + Math.random() * (AYAR.kritikBonusMax - AYAR.kritikBonusMin)) : 0;
    const aileC = (n.tanim.aileId && sk.aileHasar) ? (1 + sk.aileHasar) : 1;
    const bazZipkin = (krakenMi ? guc * 3 : guc * 1.35) * (1 + kritikEk) * (1 - efZirh) * aileC;
    const dmg = hasarSapma(bazZipkin);
    const onceki = n.s.hp;
    const bitti = hasarVer(n.s, dmg);
    n.s.saldiriSure = Math.max(n.s.saldiriSure || 0, 22);
    n.s.wt = 0;
    n.vuranlar.add(oy.id);
    n.sonOyuncuVurusMs = Date.now();
    n.sonOyuncuVuranId = oy.id;
    this.aileYardimCagir(n, oy.id);
    if (sk.muhur === 'IV-6' && (oy.s.fermanIstif || 0) >= 5) {
      oy.s.fermanHedef = n.tanim.id;
      oy.s.fermanIsaretSure = 2.5;
    }
    this.skillVurusTetikle(oy, n.tanim.id, n.s, 2, true, n.tanim.tip === 'boss' || n.tanim.tip === 'buyuk' || n.tanim.tip === 'kraken');
    if (n.tanim.tip === 'boss' && dmg > 0) {
      oy.bossHasar += Math.min(onceki, dmg);
      oy.bossHasarKirli = true;
    }
    this.npcSchemaYaz(n.schema, n.s);
    this.aoiYayinla(n.s.x, n.s.z, 'vurus', {
      hedefTip: 'npc',
      hedefId: n.tanim.id,
      saldiranId: oy.id,
      hasar: Math.max(1, Math.round(onceki - n.s.hp)),
      kritik: kritikMi,
      zipkin: true,
      kalkan: false,
      muhimmat: 'demir',
      yeniHp: Math.max(0, Math.round(n.s.hp)),
      maxHp: n.tanim.maxHp,
      x: r2(n.s.x),
      z: r2(n.s.z)
    }, [oy.id]);
    if (bitti && onceki > 0) this.npcBatti(n, oy.id, true);
    oy.benZorla = true;
  }

  // 25 Yetenek ortak vuruş tetikleyicileri: Korsan Gazabı (20 sn), Volkan Kıyameti (I-6), Dokuz Kuyruklu Fırtına (II-6)
  private skillVurusTetikle(oy: OyuncuSim, hedefId: string, hedefS: any, yonKod: number, npcMi: boolean, gazapUygun: boolean, salvoId = 0) {
    const s = oy.s;
    const sk = s.sk;
    if (!sk) return;

    // Aynı salvodan gelen çoklu görsel gülleler istifleri yalnız 1 kez artırır!
    const yeniSalvoGazap = !salvoId || s.gazapSonSid !== salvoId;
    if (gazapUygun && sk.gazapKritikBasi > 0 && yeniSalvoGazap) {
      if (salvoId) s.gazapSonSid = salvoId;
      s.gazapIstif = Math.min(5, (s.gazapIstif || 0) + 1);
      s.gazapSure = 20.0;
    }

    // II-6: Dokuz Kuyruklu Fırtına (3.5 sn içinde 2 salvo → +%24 Hız & +%30 Dönüş)
    const yeniSalvoFirtina = !salvoId || s.firtinaSonSid !== salvoId;
    if (sk.muhur === 'II-6' && (s.firtinaCd || 0) <= 0 && yeniSalvoFirtina) {
      if (salvoId) s.firtinaSonSid = salvoId;
      s.firtinaVurus = (s.firtinaPencere || 0) > 0 ? (s.firtinaVurus || 0) + 1 : 1;
      s.firtinaPencere = 3.5;
      if (s.firtinaVurus >= 2) {
        s.firtinaSure = 3.5;
        s.firtinaCd = 15.0;
        s.firtinaVurus = 0;
        s.firtinaPencere = 0;
      }
    }

    // I-6: Volkan Kıyameti (V2: 10 sn içinde aynı hedefe 4 salvo | V1: 7 sn içinde 3 farklı yön → Kor Patlaması!)
    const yeniSalvoVolkan = !salvoId || s.volkanSonSid !== salvoId;
    if (sk.muhur === 'I-6' && (s.volkanCd || 0) <= 0 && hedefS && hedefS.hp > 0 && yeniSalvoVolkan) {
      if (salvoId) s.volkanSonSid = salvoId;
      let patlat = false;
      if (v2SpaceAktifMi()) {
        if (s.volkanHedef !== hedefId || (s.volkanPencere || 0) <= 0) {
          s.volkanHedef = hedefId;
          s.volkanSayac = 1;
          s.volkanPencere = 10.0;
        } else {
          s.volkanSayac = (s.volkanSayac || 0) + 1;
          s.volkanPencere = 10.0;
        }
        if ((s.volkanSayac || 0) >= 4) patlat = true;
      } else {
        const bit = 1 << clamp(yonKod + 1, 0, 3);
        if (s.volkanHedef !== hedefId || (s.volkanPencere || 0) <= 0) {
          s.volkanHedef = hedefId;
          s.volkanYonMask = bit;
          s.volkanPencere = 7.0;
        } else {
          s.volkanYonMask = (s.volkanYonMask || 0) | bit;
        }
        const m = s.volkanYonMask || 0;
        const say = ((m & 1) ? 1 : 0) + ((m & 2) ? 1 : 0) + ((m & 4) ? 1 : 0) + ((m & 8) ? 1 : 0);
        if (say >= 3) patlat = true;
      }

      if (patlat) {
        s.volkanCd = 14.0;
        s.volkanYonMask = 0;
        s.volkanSayac = 0;
        s.volkanPencere = 0;
        const cdIndir = v2SpaceAktifMi() ? 0.8 : 1.5;
        s.solCd = Math.max(0, (s.solCd || 0) - cdIndir);
        s.sagCd = Math.max(0, (s.sagCd || 0) - cdIndir);
        s.ortaCd = Math.max(0, (s.ortaCd || 0) - cdIndir);
        s.kiyametCd = Math.max(0, (s.kiyametCd || 0) - cdIndir);
        s.abisCd = Math.max(0, (s.abisCd || 0) - cdIndir);
        s.gazapCd = Math.max(0, (s.gazapCd || 0) - cdIndir);
        s.sarapnelCd = Math.max(0, (s.sarapnelCd || 0) - cdIndir);
        const patDmg = Math.min(npcMi ? 90 : 120, Math.round(26 + (hedefS.maxHp || 165) * 0.07));
        hasarVer(hedefS, patDmg);
        this.aoiYayinla(hedefS.x, hedefS.z, 'vurus', {
          hedefTip: npcMi ? 'npc' : 'oyuncu',
          hedefId,
          saldiranId: oy.id,
          hasar: patDmg,
          kritik: true,
          mayin: true,
          kalkan: false,
          muhimmat: 'demir',
          yeniHp: Math.max(0, Math.round(hedefS.hp)),
          maxHp: Math.round(hedefS.maxHp || 165),
          x: r2(hedefS.x),
          z: r2(hedefS.z)
        }, [oy.id]);
      }
    }
  }

  // IV-5 Zafer Yağması & IV-6 Altın Şelale Ferman istifi
  private zaferTetikle(oy: OyuncuSim, elitMi: boolean) {
    const s = oy.s;
    const sk = s.sk;
    if (!sk || !elitMi || s.hp <= 0) return;
    if (sk.zaferCdOran > 0) {
      const k = 1 - sk.zaferCdOran;
      s.shCd = +(Math.max(0, s.shCd || 0) * k).toFixed(2);
      s.tamirCd = +(Math.max(0, s.tamirCd || 0) * k).toFixed(2);
      s.hizCd = +(Math.max(0, s.hizCd || 0) * k).toFixed(2);
      s.zipkinCd = +(Math.max(0, s.zipkinCd || 0) * k).toFixed(2);
      s.ficiCd = +(Math.max(0, s.ficiCd || 0) * k).toFixed(2);
    }
    if (sk.zaferCanOran > 0) {
      const eksik = Math.max(0, (s.maxHp || 165) - s.hp);
      if (eksik > 0) s.hp = Math.min(s.maxHp, s.hp + Math.round(eksik * sk.zaferCanOran));
    }
    if (sk.muhur === 'IV-6') {
      s.fermanIstif = Math.min(5, (s.fermanIstif || 0) + 1);
    }
    oy.benZorla = true;
  }

  private pvpLiderYenile() {
    let enIyi: OyuncuSim | null = null;
    for (const oy of this.oyuncuSim.values()) {
      if (oy.pvpSeri < 1 || oy.s.hp <= 0) continue;
      if (
        !enIyi ||
        oy.pvpSeri > enIyi.pvpSeri ||
        (oy.pvpSeri === enIyi.pvpSeri && oy.pvpSeriMs < enIyi.pvpSeriMs)
      ) {
        enIyi = oy;
      }
    }
    const yeniId = enIyi ? enIyi.id : '';
    if (this.state.pvpLiderId !== yeniId) {
      this.state.pvpLiderId = yeniId;
    }
  }

  private pvpSeriSifirla(oy: OyuncuSim, liderGuncelle = true) {
    if (oy.pvpSeri > 0) {
      oy.pvpSeri = 0;
      oy.pvpSeriMs = 0;
      oy.schema.pvpSeri = 0;
    }
    if (liderGuncelle) this.pvpLiderYenile();
  }

  private kanunsuzAktifMi(oy: OyuncuSim, simdiMs = Date.now()): boolean {
    return (oy.kanunsuzBitisMs || 0) > simdiMs;
  }

  private oyuncuLimanKorumadaMi(oy: OyuncuSim, simdiMs = Date.now()): boolean {
    return !this.kanunsuzAktifMi(oy, simdiMs) && !(oy.s as any).limanSavasta && limanda(oy.s.x, oy.s.z);
  }

  private pvpSaldiriKaydet(saldiran: OyuncuSim, hedef: OyuncuSim, simdiMs = Date.now()) {
    if (!saldiran || !hedef || saldiran.id === hedef.id) return;
    for (const [k, ts] of saldiran.pvpIlkSaldiran) if (simdiMs - ts > PVP_NEFSI_MUDAFAA_MS) saldiran.pvpIlkSaldiran.delete(k);
    for (const [k, ts] of hedef.pvpIlkSaldiran) if (simdiMs - ts > PVP_NEFSI_MUDAFAA_MS) hedef.pvpIlkSaldiran.delete(k);
    // Hedef daha önce saldırana ilk ateşi açtıysa bu vuruş nefsi müdafaadır; çatışma penceresini tazele
    if (saldiran.pvpIlkSaldiran.has(hedef.id)) {
      saldiran.pvpIlkSaldiran.set(hedef.id, simdiMs);
      return;
    }
    // Kışkırtmasız ilk saldırı: hedefin nefsi müdafaa hakkını kaydet
    hedef.pvpIlkSaldiran.set(saldiran.id, simdiMs);
  }

  // ---- Kervan refakatçileri ----
  private dostRefakatMi(n: NpcSim, oy: OyuncuSim) {
    if (n.s.tip === 'kule' || n.s.tip === 'savunma') return adaAskeriDostMu(this.ada, oy.filoId, filoMuttefikMi); // kendi filosunun veya müttefikinin adası
    if (!n.refakatSahibi) return false;
    if (n.refakatSahibi === oy.id) return true;
    const sahip = this.oyuncuSim.get(n.refakatSahibi);
    return this.dostOyuncuMu(oy, sahip);
  }

  // Refakatçiye saldıran, sahibine saldırmış sayılır
  private refakatVuruldu(n: NpcSim, saldiran: OyuncuSim) {
    const sahip = n.refakatSahibi ? this.oyuncuSim.get(n.refakatSahibi) : null;
    if (sahip) this.pvpSaldiriKaydet(saldiran, sahip);
  }

  private refakatKaldir(sahipId: string) {
    for (let i = this.npcSim.length - 1; i >= 0; i--) {
      if (this.npcSim[i].refakatSahibi === sahipId) this.refakatSil(this.npcSim[i]);
    }
  }

  private refakatSil(n: NpcSim) {
    for (const m of this.npcSim) if (m.rakipNpcId === n.tanim.id) m.rakipNpcId = '';
    this.dinamikNpcSil(n);
  }

  // Saniyede 1: sefer başlayınca refakatçileri doğurur, sefer bitince kaldırır
  private refakatEslestir(oy: OyuncuSim) {
    const no = oy.s.hp > 0 && oy.kargoDolu > 0 ? oy.seferNo : 0;
    if (no === oy.refakatNo) return; // aynı seferde batan refakatçi yeniden doğmaz
    this.refakatKaldir(oy.id);
    oy.refakatNo = no;
    if (!no || !oy.koruma) return;
    const tip = oy.koruma as 'altin' | 'inci';
    const t = REFAKAT_TIPLERI[tip];
    for (let sira = 0; sira < oy.korumaAdet; sira++) {
      const s = refakatGemiKur(tip, sira, oy.s);
      const id = `refakat_${this.npcSeq++}`;
      const schema = new NpcSchema();
      schema.id = id;
      schema.ad = t.ad;
      schema.tip = 'refakat';
      schema.maxHp = t.maxHp;
      schema.kademe = tip === 'inci' ? 2 : 1;
      schema.sv = t.sv;
      schema.olcek = t.olcek;
      schema.sahipId = oy.id;
      const tanim: NpcTanim = {
        id, sv: t.sv, ad: t.ad, tip: 'refakat', maxHp: t.maxHp, zirh: t.zirh, bazHasar: t.salvoHasar, olcek: t.olcek,
        altin: 0, xp: 0, inci: 0, inciKademe: false, aileId: ''
      } as NpcTanim;
      this.state.npcler.set(id, schema);
      const n: NpcSim = {
        tanim, s, schema, vuranlar: new Set<string>(), sonImza: '',
        paket: [id, r2(s.x), r2(s.z), r3(s.h), r2(s.v), Math.round(s.hp), 0, 0, 0],
        degisti: true, gecici: false, catismaId: '', rakipNpcId: '', olusturmaMs: Date.now(), sonSeslenMs: 0,
        baslangicKademe: 1, zafer: 0, rutbe: 0, refakatSahibi: oy.id, refakatSira: sira
      };
      this.npcSim.push(n);
      this.npcById.set(id, n);
      this.npcIzgara.guncelle(id, s.x, s.z);
    }
  }

  private refakatNpcAdim(n: NpcSim, dt: number) {
    const sahip = this.oyuncuSim.get(n.refakatSahibi!);
    if (!sahip) return;
    const sonuc = refakatAdim(n.s, sahip.s, n.refakatSira || 0, (id: string) => {
      const h = this.npcById.get(id);
      if (h) return h.s.hp > 0 && !this.dostRefakatMi(h, sahip) ? h.s : null;
      const o = this.oyuncuSim.get(id);
      if (!o || o.id === sahip.id || o.s.hp <= 0 || this.oyuncuLimanKorumadaMi(o)) return null;
      return this.dostOyuncuMu(sahip, o) ? null : o.s;
    }, dt, Math.random, () => this.npcSim.find(m => m.nisanId === sahip.id && m.s.hp > 0 && Math.hypot(m.s.x - sahip.s.x, m.s.z - sahip.s.z) < 150)?.tanim.id || '');
    if (n.s.soz) {
      this.aoiYayinla(n.s.x, n.s.z, 'npc_seslen', { npcId: n.tanim.id, metin: n.s.soz, renk: REFAKAT_TIPLERI[n.s.refTip as 'altin' | 'inci'].renk, sure: 3.4 }, [sahip.id]);
      n.s.soz = '';
    }
    if (sonuc) {
      const h = this.npcById.get(sonuc.hedefId);
      n.rakipNpcId = h ? h.tanim.id : '';
      if (h && !h.rakipNpcId) h.rakipNpcId = n.tanim.id; // vurulan NPC de refakatçiye dönebilsin
      this.npcAtisYayinla(n, sonuc.atis, h ? 'npc' : 'oyuncu', sonuc.hedefId);
    }
  }

  private savasGucu(oy: OyuncuSim): number {
    return savasGucuHesapla({
      maxHp: oy.s.maxHp,
      topAdet: oy.s.bordaStat?.gruplar?.toplamAdet || 16,
      inciTopAdet: oy.s.bordaStat?.gruplar?.inci?.adet || 0,
      seviye: oy.seviye
    });
  }

  // Kan Denizi: çok zayıf kaptan sayılmaz, aynı kaptandan günlük pay sınırlıdır; sonuç istemciye saniyede bir gider
  private kanSay(atici: OyuncuSim, kurban: OyuncuSim, hasar: number, batirma = 0) {
    const guc = this.savasGucu(atici);
    if ((guc - this.savasGucu(kurban)) / guc >= KANUNSUZ_GUC_FARK_ORAN) return;
    const gun = tsiSaatBilgi().gunAnahtar;
    if (kanSayim.gun !== gun) { kanSayim.gun = gun; kanSayim.cift.clear(); }
    const anahtar = `${atici.uyeNo || atici.ad}|${kurban.uyeNo || kurban.ad}`;
    let c = kanSayim.cift.get(anahtar);
    if (!c) kanSayim.cift.set(anahtar, c = { hasar: 0, batirma: 0 });
    const h = Math.max(0, Math.min(Math.round(hasar), KAN_AYNI_KAPTAN.hasar - c.hasar));
    const b = Math.max(0, Math.min(batirma, KAN_AYNI_KAPTAN.batirma - c.batirma));
    if (!h && !b) return;
    c.hasar += h; c.batirma += b;
    const k = atici.kanBekleyen ||= { hasar: 0, batirma: 0 };
    k.hasar += h; k.batirma += b;
  }

  private pvpOlumIsle(atici: OyuncuSim, hOy: OyuncuSim) {
    this.kanSay(atici, hOy, 0, 1);
    const kirilanSeri = hOy.pvpSeri || 0;
    this.pvpSeriSifirla(hOy, false);
    hOy.hedef = null;
    hOy.otoSaldiri.aktif = false;
    hOy.s.sh = 0; hOy.s.yanmaSure = 0; hOy.s.yanmaTik = 0; hOy.s.yavasSure = 0; hOy.s.yanmaKaynakId = ''; (hOy.s as any).firtinaYuk = null;
    hOy.s.gazapIstif = 0; hOy.s.gazapSure = 0; hOy.s.fermanIstif = 0;
    this.mermiVeYanmaTemizle('oyuncu', hOy.id);
    atici.batirilan++;
    atici.pvpSkor++;
    atici.schema.batirilan = atici.batirilan;
    atici.schema.pvpSkor = atici.pvpSkor;
    this.zaferTetikle(atici, true);
    const simdiMs = Date.now();
    const gecmis = (atici.sonKesilenler.get(hOy.id) || []).filter(ts => simdiMs - ts < 300000);
    const tekrar = gecmis.length;
    gecmis.push(simdiMs);
    atici.sonKesilenler.set(hOy.id, gecmis);
    atici.pvpSeri = Math.min(999, (atici.pvpSeri || 0) + 1);
    if (atici.pvpSeri === 1 || !atici.pvpSeriMs) atici.pvpSeriMs = simdiMs;
    atici.schema.pvpSeri = atici.pvpSeri;
    this.pvpLiderYenile();
    const aticiGuc = this.savasGucu(atici);
    const kurbanGuc = this.savasGucu(hOy);
    const ilkVurusTs = atici.pvpIlkSaldiran.get(hOy.id) || 0;
    const kurbanKanunsuzdu = this.kanunsuzAktifMi(hOy, simdiMs);
    const kurbanIlkVurdu = (ilkVurusTs > 0 && simdiMs - ilkVurusTs <= PVP_NEFSI_MUDAFAA_MS) || kurbanKanunsuzdu;
    atici.pvpIlkSaldiran.delete(hOy.id);
    hOy.pvpIlkSaldiran.clear();
    const tuccaraSaldiri = (hOy.kargoDolu || 0) > 0 && !kurbanIlkVurdu;
    const kanunsuzOldu = tuccaraSaldiri || kanunsuzTetiklenirMi({
      haritaId: this.haritaId,
      saldiranGuc: aticiGuc,
      kurbanGuc,
      kurbanSancakli: !!hOy.seciliRozet,
      kurbanIlkVurdu
    });
    const kurbanSikkeKaybi = batisSikkeKaybi(kurbanGuc);
    if (kanunsuzOldu) {
      atici.kanunsuzBitisMs = simdiMs + KANUNSUZ_SURE_MS;
      atici.schema.kanunsuz = true;
    }
    // Kral Katili Sikkesi & Puanı: Kanunsuz gank yapan Sikke alamaz; normal zaferde seri + suikast sikkesi kazanılır!
    const seriSikke = kanunsuzOldu ? 0 : atici.pvpSeri;
    const suikastSikke = kanunsuzOldu ? 0 : (kirilanSeri >= 1 ? kirilanSeri : 0);
    const kazanilanSikke = seriSikke + suikastSikke;
    if (kazanilanSikke > 0) {
      atici.kralKatiliPuan = Math.min(65535, (atici.kralKatiliPuan || 0) + kazanilanSikke);
      atici.schema.kralKatiliPuan = atici.kralKatiliPuan;
    }
    const odulOran = tekrar === 0 ? 1 : tekrar === 1 ? 0.5 : tekrar === 2 ? 0.15 : 0;
    const kelleKademe = kirilanSeri >= 3 ? Math.min(10, kirilanSeri) : 0;
    const kelleAltin = kelleKademe * 150 + (kurbanKanunsuzdu ? kanunsuzOdulAltin(kurbanGuc) : 0);
    if (kurbanKanunsuzdu) {
      hOy.kanunsuzBitisMs = 0;
      hOy.schema.kanunsuz = false;
    }
    const kelleInci = kelleKademe * 2;
    const altinOdul = Math.round(550 * odulOran) + kelleAltin;
    const bazInci = clamp(10 + Math.floor(Math.max(0, (hOy.s.maxHp || 750) - 750) / 140) + Math.floor((hOy.korsanNami || 0) / 25), 10, 25);
    let inciOdul = (tekrar === 0 ? bazInci : tekrar === 1 ? Math.round(bazInci * 0.5) : 0) + kelleInci;
    let xpOdul = Math.round(180 * odulOran);
    let toplamAltinOdul = altinOdul;
    let toplamSikke = kazanilanSikke;

    const pvpSebep = kanDavasiSebepBelirle({
      haritaId: this.haritaId,
      kurbanKargoDolu: hOy.kargoDolu || 0,
      x: hOy.s.x,
      z: hOy.s.z
    });
    const kurbanAnahtar = hOy.uyeNo || hOy.id;
    let ocAlindi = false;
    let ocOdulVerildi = false;
    if (hOy.uyeNo && atici.acikOcUyeNolar.has(hOy.uyeNo)) {
      ocAlindi = true;
      atici.acikOcUyeNolar.delete(hOy.uyeNo);
      const sonOcTs = atici.sonOcOdulMap.get(kurbanAnahtar) || 0;
      if (!kanunsuzOldu && (!sonOcTs || simdiMs - sonOcTs >= OC_SOGUMA_MS)) {
        ocOdulVerildi = true;
        atici.sonOcOdulMap.set(kurbanAnahtar, simdiMs);
        toplamAltinOdul += OC_ODUL_ALTIN;
        inciOdul += OC_ODUL_INCI;
        xpOdul += OC_ODUL_XP;
        toplamSikke += OC_ODUL_SIKKE;
        atici.kralKatiliPuan = Math.min(65535, (atici.kralKatiliPuan || 0) + OC_ODUL_SIKKE);
        atici.schema.kralKatiliPuan = atici.kralKatiliPuan;
      }
    }

    const hAnahtar = DenizOdasi.oyuncuAnahtar(hOy);
    if (DenizOdasi.kervanSozlesmeleri.has(hAnahtar)) {
      this.kervanSozlesmeBatir(hAnahtar, {
        katilUyeNo: atici.uyeNo || '',
        katilAd: atici.ad,
        katilSv: atici.seviye || 1,
        katilRutbe: atici.rutbeSv || 1,
        katilFilo: atici.schema.filoKisaltma || '',
        haritaId: this.haritaId
      });
    }
    if (hOy.schema.refakatTuccarNo) {
      const aktifSz = DenizOdasi.kervanSozlesmeleri.get(hOy.schema.refakatTuccarNo);
      const mhKayit = aktifSz?.muhafizlar.get(hAnahtar);
      if (mhKayit) mhKayit.fedakarBatti = true;
    }

    hOy.client.send('pvp_kayip', {
      katilId: atici.id,
      katilUyeNo: atici.uyeNo || '',
      katilAd: atici.ad,
      katilSv: atici.seviye || 1,
      katilRutbe: atici.rutbeSv || 1,
      katilFilo: atici.schema.filoKisaltma || '',
      haritaId: this.haritaId,
      sebep: pvpSebep,
      sikkeKaybi: kurbanSikkeKaybi,
      savasGucu: kurbanGuc,
      kanunsuzTemizlendi: kurbanKanunsuzdu
    });
    atici.client.send('pvp_zafer', {
      kurbanId: hOy.id,
      kurbanUyeNo: hOy.uyeNo || '',
      kurbanAd: hOy.ad,
      kurbanSv: hOy.seviye || 1,
      kurbanRutbe: hOy.rutbeSv || 1,
      kurbanFilo: hOy.schema.filoKisaltma || '',
      haritaId: this.haritaId,
      sebep: pvpSebep,
      ocAlindi,
      ocOdulVerildi,
      odulOran,
      altinOdul: toplamAltinOdul,
      inciOdul,
      xpOdul,
      tekrar,
      aticiSeri: atici.pvpSeri,
      kirilanSeri,
      kelleAltin,
      kelleInci,
      kazanilanSikke: toplamSikke,
      seriSikke,
      suikastSikke,
      kralKatiliPuan: atici.kralKatiliPuan,
      kanunsuzOldu,
      kanunsuzBitisMs: atici.kanunsuzBitisMs || 0
    });
    this.aoiYayinla(hOy.s.x, hOy.s.z, 'batma', { hedefTip: 'oyuncu', hedefId: hOy.id, ad: hOy.ad, katilId: atici.id, katilAd: atici.ad, katilSv: atici.seviye || 1, x: r2(hOy.s.x), z: r2(hOy.s.z) }, [atici.id, hOy.id]);
    this.broadcast('pvp_duyuru', {
      katilId: atici.id,
      katilAd: atici.ad,
      kurbanId: hOy.id,
      kurbanAd: hOy.ad,
      aticiSeri: atici.pvpSeri,
      kirilanSeri,
      suikastSikke,
      ocAlindi,
      liderId: this.state.pvpLiderId
    });
  }

  private npcAtisYayinla(n: NpcSim, atis: any[], hedefTip: string, hedefId: string) {
    const sid = ++this.salvoSeq;
    // Tüm hedefli NPC atışları hareket eden gemiyi uçuş boyunca takip eder (vururMu zarı %100 korunur → havada/boşlukta kayma sıfır!)
    const elitKilit = !!(hedefId && (hedefTip === 'oyuncu' || hedefTip === 'npc'));
    for (const B of atis) {
      B.aticiTip = 'npc';
      B.aticiId = n.tanim.id;
      B.hedefTip = hedefTip;
      B.hedefId = hedefId;
      B.kilitli = elitKilit;
      B.sid = sid;
      this.mermiler.push(B);
    }
    const g0 = atis[0];
    this.aoiYayinla(n.s.x, n.s.z, 'ates', {
      aticiTip: 'npc',
      aticiId: n.tanim.id,
      hedefTip,
      hedefId,
      sid,
      x: r2(n.s.x),
      z: r2(n.s.z),
      h: r3(n.s.h),
      tx: r2(g0.px),
      tz: r2(g0.pz),
      muhimmat: g0.muhimmat || 'demir',
      agir: !!g0.agir,
      gulleler: atis.map((B: any) => ({
        ox: r2(B.ox),
        oz: r2(B.oz),
        px: r2(B.px),
        pz: r2(B.pz),
        sapX: elitKilit ? r2(B.vurur !== false ? clamp(B.sapX || 0, -1.3, 1.3) : (B.sapX || 7)) : 0,
        sapZ: elitKilit ? r2(B.vurur !== false ? clamp(B.sapZ || 0, -1.3, 1.3) : (B.sapZ || 7)) : 0,
        h: r2(B.h),
        t: r3(B.t),
        ft: r3(B.ft),
        dx: r3(B.dx),
        dz: r3(B.dz),
        off: r2(B.off),
        sg: B.sg,
        agir: !!B.agir
      }))
    }, hedefTip === 'oyuncu' ? [hedefId] : undefined);
  }

  private dinamikNpcSil(npc: NpcSim) {
    const id = npc.tanim.id;
    this.mermiVeYanmaTemizle('npc', id);
    const idx = this.npcSim.indexOf(npc);
    if (idx >= 0) this.npcSim.splice(idx, 1);
    this.npcById.delete(id);
    this.npcIzgara.sil(id);
    this.state.npcler.delete(id);
    for (const oy of this.oyuncuSim.values()) {
      oy.aoiNpcler.delete(id);
    }
  }

  // Saniyede 1 kez: Kale yakınlığı + aciliyet + oyuncu düşmanlığına göre kademeli savunma üretimi ve temizlik (<= 20 sert sınır!)
  private kaleSavunmaAdim(canliOyuncular: OyuncuSim[]) {
    const simdi = Date.now();
    // 1) Batmış geçici savunma / sınır çatışması gemilerini batış animasyonu (5.5 sn) bitince temizle
    for (let i = this.npcSim.length - 1; i >= 0; i--) {
      const n = this.npcSim[i];
      if (n.gecici && n.s.hp <= 0 && n.s.dead >= 5.5) {
        this.dinamikNpcSil(n);
      }
    }

    const acikOyuncular = canliOyuncular.filter(o => !limanda(o.s.x, o.s.z));
    // Hakimiyet ortalaması (geriye düşen taraf üretim hızını artırıp daha yüksek seviyeli gemi çıkarır!)
    let topHak = 0;
    for (const a of KORSAN_AILELERI) topHak += (this.kaleDurum.get(a.id)?.hakimiyet ?? 10);
    const ortHak = topHak / Math.max(1, KORSAN_AILELERI.length);

    for (const aile of KORSAN_AILELERI) {
      const kd = this.kaleDurum.get(aile.id);
      if (!kd) continue;
      if (kd.uretimBekleme > 0) kd.uretimBekleme = Math.max(0, kd.uretimBekleme - 1);

      let enYakinOy: OyuncuSim | null = null;
      let enUzak = 1e9;
      let enEfektif = 1e9;
      for (const oy of acikOyuncular) {
        if (!aileNpcAtesAcabilirMi(aile.id, (oy as any).aileItibar, 0)) continue;
        const d = Math.hypot(oy.s.x - aile.merkezX, oy.s.z - aile.merkezZ);
        const dusSv = aileDusmanlikBilgi(oy.aileKesilen[aile.id] || 0).seviye;
        const ef = d - dusSv * 18;
        if (ef < enEfektif) {
          enEfektif = ef;
          enUzak = d;
          enYakinOy = oy;
        }
      }

      const alandakiOyuncu = !!enYakinOy && enUzak <= aile.takipMaxR;
      const sonSaldiriAktif = simdi - kd.sonSaldiriMs < 24000;
      let alarm = 0;
      if (alandakiOyuncu) {
        // Oyuncu alandan çıkana kadar teyakkuz ASLA sönmez; yaklaştıkça kademeli sertleşir (1 → 2 → 3)!
        if (enEfektif <= aile.alarmMenzil[2]) alarm = 3;
        else if (enEfektif <= aile.alarmMenzil[1] || sonSaldiriAktif) alarm = 2;
        else alarm = Math.max(1, kd.alarm >= 2 ? 2 : 1);
      } else if (sonSaldiriAktif && enYakinOy && enUzak <= aile.takipMaxR + 35) {
        alarm = 1;
      }
      kd.alarm = alarm;

      const aileTumGemiler = this.npcSim.filter(n => n.tanim.aileId === aile.id);
      const kaleGemileri = aileTumGemiler.filter(n => !n.catismaId);
      const canliKale = kaleGemileri.filter(n => n.s.hp > 0);
      const gerideMi = kd.hakimiyet < ortHak - 1 || aileTumGemiler.filter(n => n.s.hp > 0).length < 6;
      const uretimHizC = gerideMi ? 0.60 : 1.0;

      // Kalıcı filo gemisi batmışsa 14–20 sn sonra (sancak ve ağır gemi kendi süresinde) yeniden doğar ve açık denize açılır!
      if (kd.uretimBekleme <= 0 && this.canliNpcSayisi() < MAX_TOPLAM_NPC && this.canliAileNpcSayisi(aile.id) < MAX_AILE_NPC) {
        const oluKalici = kaleGemileri.find(n => !n.gecici && n.s.hp <= 0 && n.s.dead >= (n.s.yenidenSn || (gerideMi ? 14 : 20)));
        if (oluKalici) {
          oluKalici.s.gorevX = undefined;
          oluKalici.s.gorevZ = undefined;
          this.npcRutbeSifirla(oluKalici);
          dusmanYerlestir(oluKalici.s, REFERANS_MERKEZ, false);
          oluKalici.vuranlar.clear();
          oluKalici.rakipNpcId = '';
          oluKalici.destekDostId = oluKalici.destekHedefId = undefined;
          this.npcSchemaYaz(oluKalici.schema, oluKalici.s);
          this.npcIzgara.guncelle(oluKalici.tanim.id, oluKalici.s.x, oluKalici.s.z);
          this.aoiYayinla(oluKalici.s.x, oluKalici.s.z, 'npc_dogdu', {
            id: oluKalici.tanim.id,
            ad: oluKalici.tanim.ad,
            aileId: aile.id,
            aileAd: aile.ad,
            kademe: oluKalici.tanim.kademe || 1,
            x: r2(oluKalici.s.x),
            z: r2(oluKalici.s.z),
            renk: aile.dogusRenk,
            olcek: oluKalici.tanim.olcek,
            catisma: false
          });
          kd.uretimBekleme = Math.max(6, Math.round(9.0 * uretimHizC));
          continue;
        }
      }

      if (alarm === 0) {
        kd.sakinSure += 1;
        // Oyuncu bölgeden tamamen çıktıktan 65 sn sonra yalnız fazla geçici takviyeler çekilir (kalıcı filo kalır!)
        if (kd.sakinSure >= 65) {
          const fazla = canliKale.find(n => n.gecici && n.s.saldiriSure <= 0 && !n.rakipNpcId);
          if (fazla) {
            this.dinamikNpcSil(fazla);
            kd.sakinSure = 48;
          }
        }
        continue;
      }

      // ---- TEYAKKUZ AKTİF: Kademeli "Hrrrrr..." Konuşma Balonları & Adım Adım Üzerine Gelme! ----
      kd.sakinSure = 0;
      if (enYakinOy && simdi - kd.sonSeslenMs >= 2300) {
        // Henüz oyuncuya kilitlenmemiş veya en yakın teyakkuzdaki savunmacıyı adım adım üstüne sal!
        const siradaki = canliKale
          .filter(n => simdi - n.sonSeslenMs >= 7500)
          .sort((a, b) => {
            const aMes = Math.hypot(a.s.x - enYakinOy!.s.x, a.s.z - enYakinOy!.s.z);
            const bMes = Math.hypot(b.s.x - enYakinOy!.s.x, b.s.z - enYakinOy!.s.z);
            return aMes - bMes;
          })[0];
        if (siradaki) {
          kd.sonSeslenMs = simdi;
          siradaki.sonSeslenMs = simdi;
          siradaki.rakipNpcId = ''; // Kale savunması her şeyden öncelikli!
          siradaki.s.saldiriSure = Math.max(siradaki.s.saldiriSure || 0, 42);
          const bn = bordaNokta(siradaki.s, enYakinOy.s, 54);
          siradaki.s.wx = bn.x;
          siradaki.s.wz = bn.z;
          siradaki.s.wt = 2.6;
          siradaki.s.v = Math.max(siradaki.s.v || 0, 12 * NPC_HIZ_C);
          const sozGrup = (aile as any).sozler?.[Math.min(2, Math.max(0, alarm - 1))] || ['Hrrrrr... Sularımızdan çık!'];
          const metin = sozGrup[Math.floor(Math.random() * sozGrup.length)];
          this.aoiYayinla(siradaki.s.x, siradaki.s.z, 'npc_seslen', {
            npcId: siradaki.tanim.id,
            aileId: aile.id,
            metin,
            renk: aile.renkHex,
            sure: 3.4
          }, [enYakinOy.id]);
        }
      }

      // Dengeli Ada Savunma Eşikleri (normalde 6 kalıcı gezgin gemi, Kırmızı Alarm 3'te +2 takviye = en fazla 9!)
      const hedefSayi = alarm === 3 ? MAX_AILE_NPC : MAX_AILE_NPC - 2;
      if (canliKale.length < hedefSayi && kd.uretimBekleme <= 0 && this.canliNpcSayisi() < MAX_TOPLAM_NPC && this.canliAileNpcSayisi(aile.id) < MAX_AILE_NPC) {
        const maxKademe = aile.kademeler.length - 1; // en büyük gemi (sancak, ağır) takviye gelmez: yalnız kendi süresinde doğar
        const ustVar = canliKale.some(n => (n.tanim.kademe || 1) >= maxKademe);
        const ortaKademe = Math.max(2, maxKademe - 1);
        const ortaSay = canliKale.filter(n => (n.tanim.kademe || 1) === ortaKademe).length;
        let secKademe = 1;
        if (alarm >= 3 && !ustVar) secKademe = maxKademe;
        else if (alarm >= 2 && ortaSay < 2) secKademe = ortaKademe;
        else if (alarm >= 1 && canliKale.length >= 2) secKademe = Math.min(2, maxKademe);
        // Geriye düşen taraf bir üst seviye gemi sürer!
        if (gerideMi && secKademe < maxKademe) secKademe++;

        const dogusAci = enYakinOy
          ? Math.atan2(enYakinOy.s.z - aile.merkezZ, enYakinOy.s.x - aile.merkezX)
          : undefined;
        const yeni = this.aileNpcUret(aile.id, secKademe, {
          gecici: true,
          evX: aile.merkezX,
          evZ: aile.merkezZ,
          minMenzil: Math.max(46, aile.devriyeMinR - 14),
          maxMenzil: aile.devriyeMinR + 14,
          dogusAci,
          gezi: { akil: { is: 'devriye' } }
        });
        if (yeni) {
          yeni.s.saldiriSure = 48;
          yeni.s.cd = 1.2;
          yeni.sonSeslenMs = simdi;
          if (enYakinOy) {
            const bn = bordaNokta(yeni.s, enYakinOy.s, 56);
            yeni.s.h = Math.atan2(-(bn.z - yeni.s.z), bn.x - yeni.s.x);
            yeni.s.wx = bn.x;
            yeni.s.wz = bn.z;
            yeni.s.wt = 2.8;
            yeni.s.v = 12.5 * NPC_HIZ_C;
            const sozGrup = (aile as any).sozler?.[Math.min(2, Math.max(0, alarm - 1))] || ['Hrrrrr... Batırın şunu!'];
            const metin = sozGrup[Math.floor(Math.random() * sozGrup.length)];
            this.aoiYayinla(yeni.s.x, yeni.s.z, 'npc_seslen', {
              npcId: yeni.tanim.id,
              aileId: aile.id,
              metin,
              renk: aile.renkHex,
              sure: 3.6
            }, [enYakinOy.id]);
          }
          kd.uretimBekleme = Math.max(4, Math.round(7.0 * uretimHizC));
          if (alarm >= 2 && simdi - kd.sonAlarmDuyuruMs > 18000) {
            kd.sonAlarmDuyuruMs = simdi;
            const mesaj = secKademe >= maxKademe
              ? `🏯 ${aile.ad} KALESİ KIRMIZI ALARMDA! ${yeni.tanim.ad} savunmaya indirildi!`
              : `🏯 ${aile.ad} kalesi takviye çıkardı: ${yeni.tanim.ad} denize açıldı!`;
            this.aoiYayinla(aile.merkezX, aile.merkezZ, 'grup_bilgi', { mesaj });
          }
        }
      }
    }
  }

  // Aile Savaşları: Her gemi kendi cephesindeki rakip filoyla çarpışır → tüm harita canlı, yığılma 0!
  private aileCatismaAdim() {
    const simdi = Date.now();
    // 1) Kendi cephesi içinde (<= 295m) ve 230m görüş mesafesinde rakip aile gemisi gören her boşta gemi savaşa girer!
    const canliAileler = this.npcSim.filter(n => n.s.hp > 0 && !!n.tanim.aileId);
    for (let i = 0; i < canliAileler.length; i++) {
      const a = canliAileler[i];
      if (oyuncuMesgul(a, simdi)) continue;
      const eskiR = a.rakipNpcId ? this.npcById.get(a.rakipNpcId) : null;
      if (eskiR && eskiR.s.hp > 0 && Math.hypot(eskiR.s.x - a.s.x, eskiR.s.z - a.s.z) < 310 && cepheIcindeMi(a.s, eskiR.s.x, eskiR.s.z, 310)) continue;
      a.rakipNpcId = '';
      let enYakin: NpcSim | null = null, enD = 230;
      for (let j = 0; j < canliAileler.length; j++) {
        const b = canliAileler[j];
        if (b.tanim.aileId === a.tanim.aileId) continue;
        if (!cepheIcindeMi(a.s, b.s.x, b.s.z, 295)) continue;
        const d = Math.hypot(b.s.x - a.s.x, b.s.z - a.s.z);
        if (d < enD) { enD = d; enYakin = b; }
      }
      if (enYakin) {
        a.rakipNpcId = enYakin.tanim.id;
        a.s.saldiriSure = Math.max(a.s.saldiriSure || 0, 32);
        const bn = bordaNokta(a.s, enYakin.s, 68);
        a.s.wx = bn.x;
        a.s.wz = bn.z;
        a.s.wt = 2.2;
        if (simdi - a.sonSeslenMs > 12000) {
          a.sonSeslenMs = simdi;
          const aile = aileBul(a.tanim.aileId);
          const nida = a.tanim.aileId === 'lotus'
            ? ['Jaguar görüldü, bordaya!', 'Kara Lotus ateş açsın!', 'Hattı koruyun, batırın!']
            : ['Lotus gemisi göründü, saldırın!', 'Jaguar topçuları ateş!', 'Hattı tutun, tam salvo!'];
          this.aoiYayinla(a.s.x, a.s.z, 'npc_seslen', {
            npcId: a.tanim.id, aileId: a.tanim.aileId, metin: nida[Math.floor(Math.random() * nida.length)], renk: aile?.renkHex || '#ffd27a', sure: 2.8
          });
        }
      }
    }

    // 2) Biten cephe buluşmalarını temizle
    for (let i = this.aktifCatismalar.length - 1; i >= 0; i--) {
      const c = this.aktifCatismalar[i];
      const aGemi = c.aIds[0] ? this.npcById.get(c.aIds[0]) : null;
      const bGemi = c.bIds[0] ? this.npcById.get(c.bIds[0]) : null;
      const aCanli = !!aGemi && aGemi.s.hp > 0;
      const bCanli = !!bGemi && bGemi.s.hp > 0;
      if (!aCanli || !bCanli || simdi - c.baslangicMs > 70000) {
        for (const g of [aGemi, bGemi]) {
          if (g) {
            g.s.gorevX = undefined;
            g.s.gorevZ = undefined;
            if (!aCanli || !bCanli) g.rakipNpcId = '';
            g.s.wt = 0;
          }
        }
        this.aktifCatismalar.splice(i, 1);
      }
    }

    // Cephelerin her birinde sırayla boşta olan Lotus + Kızılbaş çiftini kendi cephesinde buluştur!
    if (this.aktifCatismalar.length >= 5) return;
    if (this.oyuncuSim.size === 0) return;
    this.catismaSayac -= 1;
    if (this.catismaSayac > 0) return;

    const mesgul = new Set<string>();
    for (const c of this.aktifCatismalar) { for (const id of c.aIds) mesgul.add(id); for (const id of c.bIds) mesgul.add(id); }

    let kuruldu = false;
    for (let deneme = 0; deneme < MAP1_CEPHELER.length; deneme++) {
      const [cx, cz] = MAP1_CEPHELER[(this.catismaCiftIdx + deneme) % MAP1_CEPHELER.length];
      const lotusAday = canliAileler.find(n =>
        n.tanim.aileId === 'lotus' && !oyuncuMesgul(n, simdi) && !n.rakipNpcId && !n.destekDostId && !mesgul.has(n.tanim.id)
        && Number.isFinite(n.s.bolgeX) && Math.hypot(n.s.bolgeX - cx, n.s.bolgeZ - cz) < 40
      );
      const kizilAday = canliAileler.find(n =>
        n.tanim.aileId === 'kizilbas' && !oyuncuMesgul(n, simdi) && !n.rakipNpcId && !n.destekDostId && !mesgul.has(n.tanim.id)
        && Number.isFinite(n.s.bolgeX) && Math.hypot(n.s.bolgeX - cx, n.s.bolgeZ - cz) < 40
      );
      if (!lotusAday || !kizilAday) continue;

      this.catismaCiftIdx = (this.catismaCiftIdx + deneme + 1) % MAP1_CEPHELER.length;
      lotusAday.s.gorevX = cx; lotusAday.s.gorevZ = cz;
      lotusAday.s.wx = cx - 42; lotusAday.s.wz = cz; lotusAday.s.wt = 3.0;
      lotusAday.rakipNpcId = kizilAday.tanim.id;
      lotusAday.s.saldiriSure = 55;

      kizilAday.s.gorevX = cx; kizilAday.s.gorevZ = cz;
      kizilAday.s.wx = cx + 42; kizilAday.s.wz = cz; kizilAday.s.wt = 3.0;
      kizilAday.rakipNpcId = lotusAday.tanim.id;
      kizilAday.s.saldiriSure = 55;

      this.aktifCatismalar.push({
        id: 'cat_' + (this.npcSeq++),
        aIds: [lotusAday.tanim.id],
        bIds: [kizilAday.tanim.id],
        baslangicMs: simdi
      });
      kuruldu = true;
      break;
    }
    this.catismaSayac = kuruldu ? 8 : 6;
  }

  // ---- Harita Geneli Dost NPC Dayanışması (saniyede 1, sıfır ağ paketi) ----
  // Haritanın neresinde olursa olsun savaşan dost gemiye 480m içindeki boşta aile gemileri yardıma koşar!
  private npcGuc(n: NpcSim) {
    const t = n.tanim.tip;
    const atisAralik = t === 'buyuk' || t === 'kraken' || t === 'boss' ? 1.1 : 3.6;
    return Math.max(0, n.s.hp) * (n.tanim.bazHasar || 8) / atisAralik;
  }

  private oyuncuGuc(o: OyuncuSim) {
    return Math.max(0, o.s.hp) * (9 + Math.max(0, (o.s.maxHp || 165) - 165) / 60);
  }

  // Oyuncu bir aile NPC'sine saldırdığında yakındaki aynı aile gemilerini anında yardıma çağırır!
  private aileYardimCagir(hedefNpc: NpcSim, saldiranOyId?: string) {
    if (!saldiranOyId) return;
    if (hedefNpc.s.tip === 'kule') { this.kuleAlarm(saldiranOyId); return; }
    const dayanisma = !!hedefNpc.s?.dayanisma;
    if (hedefNpc.s?.savunmaModu && !dayanisma) return; // Santorini: savunma modundaki NPC yalnız kendisine sıkan oyuncuyla savaşır
    const aileId = hedefNpc.tanim.aileId;
    if (!aileId) return;
    const oy = this.oyuncuSim.get(saldiranOyId);
    if (!oy || oy.s.hp <= 0 || limanda(oy.s.x, oy.s.z)) return;
    const simdi = Date.now();
    const YARDIM_MENZIL = 290;
    // En yakın iki boş gemi (shared/sim.js yardimaGelenler). Santorini'de eski kural: 290 m içindekiler
    const gelenler: NpcSim[] | null = dayanisma ? yardimaGelenler(hedefNpc.s, this.npcSim) : null;
    for (const dost of gelenler || this.npcSim) {
      if (dost === hedefNpc || dost.s.hp <= 0 || dost.tanim.aileId !== aileId) continue;
      if (oyuncuMesgul(dost, simdi) && dost.sonOyuncuVuranId !== saldiranOyId) continue;
      const mesDosta = Math.hypot(dost.s.x - hedefNpc.s.x, dost.s.z - hedefNpc.s.z);
      const mesOy = Math.hypot(dost.s.x - oy.s.x, dost.s.z - oy.s.z);
      if (gelenler || mesDosta <= YARDIM_MENZIL || mesOy <= YARDIM_MENZIL) {
        const yeniDestek = dost.destekHedefId !== saldiranOyId || (dost.s.saldiriSure || 0) <= 0;
        dost.destekDostId = hedefNpc.tanim.id;
        dost.destekHedefId = saldiranOyId;
        dost.destekTip = 'oyuncu';
        dost.yardimOyId = saldiranOyId;
        dost.rakipNpcId = '';
        dost.s.saldiriSure = Math.max(dost.s.saldiriSure || 0, 20);
        if (yeniDestek) {
          dost.s.wt = 0;
          if ((dost.s.cd || 0) > 0.45) dost.s.cd = 0.45;
        }
      }
    }
  }

  // Filo Adası: bir kule vurulunca saldırganı gören bütün kuleler ateşe başlar
  private kuleAlarm(saldiranOyId: string) {
    const oy = this.oyuncuSim.get(saldiranOyId);
    if (!oy || oy.s.hp <= 0) return;
    const simdi = Date.now();
    for (const n of this.npcSim) {
      if (!kuleAlarmaGirer(n.s, oy.s.x, oy.s.z)) continue;
      n.s.saldiriSure = KULE_ALARM_SN;
      n.vuranlar.add(oy.id);
      if (n.sonOyuncuVuranId === oy.id || !oyuncuMesgul(n, simdi)) {
        n.sonOyuncuVuranId = oy.id;
        n.sonOyuncuVurusMs = simdi;
      }
    }
  }

  private npcDusmanBul(n: NpcSim, simdi: number): { tip: 'npc' | 'oyuncu'; id: string; s: any } | null {
    if (n.s.hp <= 0) return null;
    if (n.sonOyuncuVuranId && oyuncuMesgul(n, simdi)) {
      const oy = this.oyuncuSim.get(n.sonOyuncuVuranId);
      if (oy && oy.s.hp > 0 && !limanda(oy.s.x, oy.s.z) && Math.hypot(oy.s.x - n.s.x, oy.s.z - n.s.z) < 340) return { tip: 'oyuncu', id: oy.id, s: oy.s };
    }
    if (n.rakipNpcId) {
      const r = this.npcById.get(n.rakipNpcId);
      if (r && r.s.hp > 0 && Math.hypot(r.s.x - n.s.x, r.s.z - n.s.z) < 380) return { tip: 'npc', id: r.tanim.id, s: r.s };
    }
    return null;
  }

  private destekBirak(n: NpcSim) {
    if (n.destekTip === 'npc' && n.rakipNpcId === n.destekHedefId) n.rakipNpcId = '';
    n.destekDostId = undefined;
    n.destekHedefId = undefined;
    n.destekTip = undefined;
    n.s.wt = 0;
  }

  private aileDestekAdim() {
    const simdi = Date.now();
    const catismadaki = new Set<string>();
    for (const c of this.aktifCatismalar) { for (const id of c.aIds) catismadaki.add(id); for (const id of c.bIds) catismadaki.add(id); }

    // 1) Bitmiş/geçersiz destek görevlerini bırak (dost battı, düşman battı ya da savaş durdu)
    for (const n of this.npcSim) {
      if (!n.destekDostId) continue;
      const dost = this.npcById.get(n.destekDostId);
      const dDusman = dost ? this.npcDusmanBul(dost, simdi) : null;
      const hedefCanli = n.destekTip === 'npc'
        ? n.rakipNpcId === n.destekHedefId && (this.npcById.get(n.destekHedefId || '')?.s.hp ?? 0) > 0
        : (this.oyuncuSim.get(n.destekHedefId || '')?.s.hp ?? 0) > 0;
      if (n.s.hp <= 0 || !dost || !dDusman || !hedefCanli) this.destekBirak(n);
    }

    for (const aile of KORSAN_AILELERI) {
      const filo = this.npcSim.filter(n => n.tanim.aileId === aile.id && n.s.hp > 0);
      if (!filo.length) continue;

      // 2) Muhafız Eskortu: Yalnız aynı cephedeki Muhafız, savaşta değilse Sancak Gemisi'ne refakat eder (diğer cepheler boşalmaz!)
      const sancak = filo.find(n => n.rol === 'sancak');
      let eskortAtandi = false;
      for (const m of filo) {
        if (m.rol !== 'muhafiz' || m.destekDostId || m.rakipNpcId || oyuncuMesgul(m, simdi) || catismadaki.has(m.tanim.id)) continue;
        const ayniCephe = !!sancak && (!Number.isFinite(m.s.bolgeX) || Math.hypot(sancak.s.x - m.s.bolgeX, sancak.s.z - m.s.bolgeZ) < 230);
        if (ayniCephe && !eskortAtandi) {
          eskortAtandi = true;
          m.s.gorevX = sancak!.s.x; m.s.gorevZ = sancak!.s.z;
        } else if (Number.isFinite(m.s.gorevX)) {
          m.s.gorevX = undefined; m.s.gorevZ = undefined; m.s.wt = 0;
        }
      }

      // 3) Savaşan dostlar için harita geneli yardım çağrısı (hem rakip aileye hem oyuncuya karşı!)
      const boslar = () => filo.filter(n => !n.destekDostId && !n.rakipNpcId && !oyuncuMesgul(n, simdi) && !catismadaki.has(n.tanim.id));
      for (const dost of filo) {
        if (dost.destekDostId) continue;
        const dusman = this.npcDusmanBul(dost, simdi);
        if (!dusman) continue;
        const fx = dost.s.x, fz = dost.s.z;
        const yardimcilar = filo.filter(n => n.destekDostId === dost.tanim.id);

        let dusGuc = 0, dostGuc = this.npcGuc(dost);
        for (const y of yardimcilar) dostGuc += this.npcGuc(y);
        if (dusman.tip === 'npc') {
          const dAile = this.npcById.get(dusman.id)?.tanim.aileId;
          for (const r of this.npcSim) {
            if (r.s.hp > 0 && r.tanim.aileId && r.tanim.aileId === dAile && Math.hypot(r.s.x - fx, r.s.z - fz) < 210) dusGuc += this.npcGuc(r);
          }
        } else {
          for (const o of this.oyuncuSim.values()) {
            if (o.s.hp > 0 && !limanda(o.s.x, o.s.z) && (o.id === dusman.id || dost.vuranlar.has(o.id)) && Math.hypot(o.s.x - fx, o.s.z - fz) < 210) dusGuc += this.oyuncuGuc(o);
          }
        }
        for (const f of filo) {
          if (f === dost || f.destekDostId === dost.tanim.id) continue;
          const fMes = Math.hypot(f.s.x - fx, f.s.z - fz);
          if (fMes >= 190) continue;
          const fd = this.npcDusmanBul(f, simdi);
          if ((fd && fd.id === dusman.id) || (!fd && !f.destekDostId && fMes < 120)) dostGuc += this.npcGuc(f);
        }

        // Dengeli & dağınık dayanışma: her cepheye en fazla 2 yardımcı (3v3 hat savunması), uzak gemiler diğer bölgelerde kalır!
        const destekGerekli = (yardimcilar.length === 0 && dusGuc >= dostGuc * 0.80)
          || (yardimcilar.length < 2 && dusGuc > dostGuc * 1.10);
        if (destekGerekli) {
          const bos = boslar();
          if (bos.length <= 2) continue; // En az 2 gemi diğer harita bölgelerinde gezip savaşmaya devam eder!
          let sec: NpcSim | null = null, secD = 1e9;
          for (const b of bos) {
            if (!cepheIcindeMi(b.s, fx, fz, 290)) continue; // Yalnız kendi cephesindeki dosta koşar → diğer cepheler boşalmaz!
            const d = Math.hypot(b.s.x - fx, b.s.z - fz);
            if (d < 270 && d < secD) { secD = d; sec = b; }
          }
          if (sec) {
            sec.destekDostId = dost.tanim.id;
            sec.destekHedefId = dusman.id;
            sec.destekTip = dusman.tip;
            if (dusman.tip === 'npc') sec.rakipNpcId = dusman.id;
            sec.s.saldiriSure = Math.max(sec.s.saldiriSure || 0, 24);
            sec.s.gorevX = undefined;
            sec.s.gorevZ = undefined;
            if (simdi - sec.sonSeslenMs > 9000) {
              sec.sonSeslenMs = simdi;
              const sozler = aile.id === 'lotus'
                ? ['Dayan kardeş, Lotus geliyor!', 'Sancak yardıma yetişiyor!', 'Kardeşimizi yalnız bırakmayız!']
                : ['Dayan kardeş, Jaguar geliyor!', 'Kardeşimize dokunan bizi bulur!', 'Tam yelken yardıma!'];
              this.aoiYayinla(sec.s.x, sec.s.z, 'npc_seslen', {
                npcId: sec.tanim.id, aileId: aile.id, metin: sozler[Math.floor(Math.random() * sozler.length)], renk: aile.renkHex, sure: 3.0
              }, dusman.tip === 'oyuncu' ? [dusman.id] : undefined);
            }
          }
        } else if (yardimcilar.length) {
          let uzak = yardimcilar[0], uD = -1;
          for (const y of yardimcilar) { const d = Math.hypot(y.s.x - fx, y.s.z - fz); if (d > uD) { uD = d; uzak = y; } }
          if (dostGuc - this.npcGuc(uzak) > dusGuc * 1.75) this.destekBirak(uzak);
        }
      }
    }

    // 4) Yardıma giden gemi, dostunun dövüşü bitene kadar savaşta sayılır. Dizilişi kaptan aklı kurar (shared/npcAkil.js)
    for (const n of this.npcSim) if (n.destekDostId && n.s.hp > 0) n.s.saldiriSure = Math.max(n.s.saldiriSure || 0, 12);
  }

  private bossCagir(tetikleyenAd: string | null) {
    if (!this.bossNpc || this.bossNpc.s.hp > 0) return false;
    // Boss doğarken sert 20 NPC üst sınırını koru: doluysa 1 geçici takviyeyi çek
    if (this.canliNpcSayisi() >= MAX_TOPLAM_NPC) {
      const feda = this.npcSim.find(n => n.gecici && n.s.hp > 0 && n.s.saldiriSure <= 0)
        || this.npcSim.find(n => n.gecici && n.s.hp > 0);
      if (feda) this.dinamikNpcSil(feda);
    }
    this.state.bossSayac = 0;
    for (const oy of this.oyuncuSim.values()) {
      oy.bossHasar = 0;
      oy.schema.bossHasar = 0;
    }
    const canliOy = [...this.oyuncuSim.values()].find(o => o.s.hp > 0);
    dusmanYerlestir(this.bossNpc.s, canliOy ? canliOy.s : REFERANS_MERKEZ, false);
    this.bossNpc.vuranlar.clear();
    this.npcSchemaYaz(this.bossNpc.schema, this.bossNpc.s);
    this.aoiYayinla(this.bossNpc.s.x, this.bossNpc.s.z, 'npc_dogdu', {
      id: this.bossNpc.tanim.id,
      ad: this.bossNpc.tanim.ad,
      aileId: '',
      kademe: 3,
      x: r2(this.bossNpc.s.x),
      z: r2(this.bossNpc.s.z),
      renk: 0xffb838,
      olcek: this.bossNpc.tanim.olcek,
      catisma: false
    });
    this.broadcast('boss_geldi', {
      bossSayac: 0,
      npcId: this.bossNpc.tanim.id,
      mesaj: tetikleyenAd
        ? `☀️ ${tetikleyenAd}, AMATERASU'YU (Güneş Tutulması Kalyonu) ÇAĞIRDI! (12.000 HP · Gökyüzü kararıyor!)`
        : '☀️ 25/25 — AMATERASU (Güneş Tutulması Kalyonu) SANTORİNİ SULARINA İNDİ! (12.000 HP · Hasara göre 380–480 İnci!)'
    });
    return true;
  }

  private npcBatti(npc: NpcSim, sonVuranId: string | null, sonVurusZipkin = false, sonVurusKritik = false) {
    const t = npc.tanim;
    // Batan NPC'nin HP, kalkan, fitil, alev DoT ve havadaki tüm mermilerini ANINDA temizle (battıktan sonra asla hasar vermez!)
    npc.s.hp = 0;
    npc.s.sh = 0;
    npc.s.fitil = 0;
    npc.s.saldiriSure = 0;
    npc.s.yanmaSure = 0;
    npc.s.yanmaTik = 0;
    npc.s.sonYanma = 0;
    npc.s.yanmaKaynakId = '';
    npc.s.yavasSure = 0;
    (npc.s as any).firtinaYuk = null;
    this.mermiVeYanmaTemizle('npc', t.id);

    if (t.tip === 'kule') { // Filo Adası kulesi: ödül, görev veya rütbe ilerletmez; yıkık hâliyle bekler
      npc.s.dead = 0;
      npc.vuranlar.clear();
      this.aoiYayinla(npc.s.x, npc.s.z, 'batma', { hedefTip: 'npc', hedefId: t.id, ad: t.ad, sonVuranId, x: r2(npc.s.x), z: r2(npc.s.z) });
      const f = adaKuleDustu(this.ada, kuleSirasi(t.id));
      DenizOdasi.adaYayinla(this.haritaId, f.acildi ? `${filoAdaAdi(this.haritaId)}'nın bütün kuleleri yıkıldı! İç limanı dolduran filo adayı alır.` : '');
      return;
    }

    if (t.tip === 'savunma') { // Filo Savunma Gemisi: ganimet bırakmaz
      npc.s.dead = 0;
      adaGemiBatti(this.ada, Date.now());
      this.npcSchemaYaz(npc.schema, npc.s);
      this.aoiYayinla(npc.s.x, npc.s.z, 'batma', { hedefTip: 'npc', hedefId: t.id, ad: t.ad, sonVuranId, x: r2(npc.s.x), z: r2(npc.s.z) });
      return;
    }

    if (npc.refakatSahibi) { // kervan refakatçisi: ödül, nam veya sefer ilerlemesi vermez
      npc.s.dead = 0;
      this.npcSchemaYaz(npc.schema, npc.s);
      this.aoiYayinla(npc.s.x, npc.s.z, 'batma', { hedefTip: 'npc', hedefId: t.id, ad: t.ad, x: r2(npc.s.x), z: r2(npc.s.z) });
      const sahip = this.oyuncuSim.get(npc.refakatSahibi);
      if (sahip && sahip.korumaAdet > 0) {
        sahip.korumaAdet--;
        sahip.client.send('refakat_batti', {});
      }
      return;
    }

    const etkinSonVuranId = sonVuranId || (npc.sonOyuncuVuranId && this.oyuncuSim.has(npc.sonOyuncuVuranId) ? npc.sonOyuncuVuranId : null);
    const vuranSet = new Set<string>(npc.vuranlar);
    if (etkinSonVuranId) vuranSet.add(etkinSonVuranId);
    const oyuncuKatildi = vuranSet.size > 0;
    const sayilanFilo = new Set<Filo>(); // gemi, vuran her üyeye emek; filosuna bir gemi yazar
    for (const vid of vuranSet) {
      const oy = this.oyuncuSim.get(vid), f = oy && filoBul(oy.uyeNo);
      if (!oy || !f) continue;
      DenizOdasi.emekVer(oy, 'npc');
      if (sayilanFilo.has(f)) continue;
      sayilanFilo.add(f);
      for (const o of aylikNpcEkle(f, tsiSaatBilgi().gunAnahtar)) { filoDegisti(f); DenizOdasi.filoYayinla(f, `Aylık ödül: filo ${o.npc} gemi batırdı, kasaya ${o.inci} İnci girdi.`); }
    }

    // Aile düşmanlığı & Korsan Namı güncellemesi (oyuncu katkısı varsa!)
    let dusmanlikBonus = 1;
    if (t.aileId && oyuncuKatildi) {
      const kd = this.kaleDurum.get(t.aileId);
      if (kd) kd.sonSaldiriMs = Date.now();
      const aile = aileBul(t.aileId);
      const namKazanc = (t.kademe || 1) * 2;

      const odulluKaptanlar = new Set<string>(vuranSet);
      for (const vid of [...odulluKaptanlar]) {
        const k = this.oyuncuSim.get(vid);
        if (k?.grupId && this.gruplar.has(k.grupId)) {
          for (const uid of this.gruplar.get(k.grupId)!) odulluKaptanlar.add(uid);
        }
      }

      for (const oid of odulluKaptanlar) {
        const oy = this.oyuncuSim.get(oid);
        if (!oy) continue;
        const oncekiKesilen = oy.aileKesilen[t.aileId] || 0;
        const oncekiDus = aileDusmanlikBilgi(oncekiKesilen);
        const yeniKesilen = oncekiKesilen + 1;
        oy.aileKesilen[t.aileId] = yeniKesilen;
        const yeniDus = aileDusmanlikBilgi(yeniKesilen);
        const itSonuc = aileItibarGuncelle(oy.aileItibar, t.aileId, t.kademe || 1);
        oy.aileItibar = itSonuc.itibar;
        if (itSonuc.yeniDost || itSonuc.ihanet) {
          const modelOy = GEMI_MODELLERI.find(m => m.id === oy.gemiModeli) || GEMI_MODELLERI[0];
          oy.s.oz = statTopla(
            ozellikStatHesapla(oy.ozellikSlotlari),
            kartVeKaptanStat({ gemiSinif: this.gemiSinifKodu(modelOy), ...(oy.kartSistemi || {}) }),
            aileCephaneciBonusu(oy.aileItibar)
          );
        }

        const oncekiNam = oy.korsanNami || 0;
        const namC = oy.s.sk?.namCarpan || 1;
        oy.korsanNami = Math.min(65535, oncekiNam + Math.max(1, Math.round(namKazanc * namC)));
        oy.schema.korsanNami = oy.korsanNami;

        if (oid === etkinSonVuranId) dusmanlikBonus = Math.max(dusmanlikBonus, yeniDus.bonusCarpan);

        oy.client.send('nam_guncelle', {
          korsanNami: oy.korsanNami,
          unvan: korsanNamiUnvan(oy.korsanNami),
          aileId: t.aileId,
          aileAd: aile?.ad || t.aileId,
          kesilen: yeniKesilen,
          aileItibar: oy.aileItibar,
          dusmanlikSeviye: yeniDus.seviye,
          dusmanlikAd: yeniDus.ad,
          dusmanlikYildiz: yeniDus.yildiz,
          yildizAtladi: yeniDus.seviye > oncekiDus.seviye
        });

        if (yeniDus.seviye > oncekiDus.seviye && yeniDus.seviye >= 2) {
          this.broadcast('nam_duyuru', {
            mesaj: `☠ KORSAN NAMI YAYILDI! ${oy.ad}, ${aile?.ad || t.aileId} için ${yeniDus.yildiz} ${yeniDus.ad} ilan edildi!`,
            renk: aile?.renkHex || '#ff6b4a'
          });
        } else {
          for (const esik of [20, 50, 100]) {
            if (oncekiNam < esik && oy.korsanNami >= esik) {
              this.broadcast('nam_duyuru', {
                mesaj: `🏴‍☠️ DENİZLERDE ŞÖHRET! ${oy.ad}, ${oy.korsanNami} Korsan Namı ile "${korsanNamiUnvan(oy.korsanNami)}" unvanını aldı!`,
                renk: '#ffd56b'
              });
              break;
            }
          }
        }
      }
    }

    const sonVuranOy = etkinSonVuranId ? this.oyuncuSim.get(etkinSonVuranId) : null;
    if (sonVuranOy) {
      sonVuranOy.batirilan = Math.min(65535, (sonVuranOy.batirilan || 0) + 1);
      sonVuranOy.schema.batirilan = sonVuranOy.batirilan;
    }
    const sonVuranSk = sonVuranOy?.s?.sk || {};
    const aileDusSv = (t.aileId && sonVuranOy) ? aileDusmanlikBilgi(sonVuranOy.aileKesilen[t.aileId] || 0).seviye : 0;
    const rutbeInciEk = (npc.rutbe || 0) >= 3 ? 0.25 : (npc.rutbe || 0) >= 2 ? 0.15 : (npc.rutbe || 0) >= 1 ? 0.06 : 0;
    const ekInciSans = (aileDusSv >= 2 ? (sonVuranSk.aileInciEk || 0) : 0) + rutbeInciEk + (sonVuranSk.muhur === 'IV-6' ? (sonVuranOy?.s?.fermanIstif || 0) * 0.01 : 0);
    const kademeInci = t.inciKademe && oyuncuKatildi ? kademeliInciDusur(t.inciKademe, ekInciSans) : { miktar: 0, jackpot: false };
    const bazInci = (typeof t.inciSans === 'number' && Math.random() > t.inciSans) ? 0 : (t.inci || 0);
    const dusenInci = oyuncuKatildi ? bazInci + kademeInci.miktar : 0;
    const dusenRuhKristal = (oyuncuKatildi && t.ruhKristalMin) ? ruhKristaliHesapla(t.ruhKristalMin, t.ruhKristalMax) : 0;
    if (kademeInci.jackpot) {
      this.broadcast('grup_bilgi', {
        mesaj: `💎 EFSANEVİ İNCİ ŞANSI! ${sonVuranOy ? sonVuranOy.ad : 'Bir kaptan'} ${t.ad}'ndan tam +${kademeInci.miktar} İNCİ düşürdü!`
      });
    }
    const zipkinAltinC = (sonVurusZipkin && sonVuranSk.zipkinSonVurusAltin) ? (1 + sonVuranSk.zipkinSonVurusAltin) : 1;
    const fermanAltinC = sonVuranSk.muhur === 'IV-6' ? (1 + (sonVuranOy?.s?.fermanIstif || 0) * 0.05) : 1;
    const temelAltinC = sonVuranSk.altinCarpan || 1;
    const dogalSapma = 0.85 + Math.random() * 0.30;
    const altinMiktar = Math.max(20, Math.round(t.altin * dogalSapma * (oyuncuKatildi ? dusmanlikBonus * zipkinAltinC * fermanAltinC * temelAltinC : 0.6)));
    const gulleMiktar = oyuncuKatildi ? (t.gulleIkmal || 12) : 6;

    // NPC batınca sandık bekletmeden ödülü katkıda bulunan kaptanlara (ve aktif grup üyelerine) anında dağıt!
    if (oyuncuKatildi && t.tip !== 'boss') {
      const odulluIdSet = new Set<string>();
      if (etkinSonVuranId && this.oyuncuSim.has(etkinSonVuranId)) odulluIdSet.add(etkinSonVuranId);
      for (const vid of vuranSet) {
        if (this.oyuncuSim.has(vid)) odulluIdSet.add(vid);
      }
      for (const vid of [...odulluIdSet]) {
        const k = this.oyuncuSim.get(vid);
        if (k?.grupId && this.gruplar.has(k.grupId)) {
          for (const uid of this.gruplar.get(k.grupId)!) {
            if (this.oyuncuSim.has(uid)) odulluIdSet.add(uid);
          }
        }
      }
      const bol = Math.max(1, odulluIdSet.size);
      const grupPayMi = bol > 1 && [...odulluIdSet].some(uid => !!this.oyuncuSim.get(uid)?.grupId);
      const payAltin = Math.max(1, Math.round(altinMiktar / bol));
      const payGulle = Math.max(2, Math.round(gulleMiktar / bol));
      const payXp = Math.max(1, Math.round((t.xp || 30) / bol));
      const payInciBaz = dusenInci > 0 ? Math.floor(dusenInci / bol) : 0;
      let kalanInci = dusenInci > 0 ? (dusenInci - payInciBaz * bol) : 0;
      const donmusMu = String(t.ad || '').includes('Donmuş') || String(t.id || '').startsWith('donmus_');

      for (const oid of odulluIdSet) {
        const k = this.oyuncuSim.get(oid);
        if (!k) continue;
        const kisiInci = payInciBaz + (kalanInci > 0 ? 1 : 0);
        if (kalanInci > 0) kalanInci--;
        const kOz = k.s.oz;
        const kAltin = ozellikKazancUygula(payAltin, kOz?.altinYuzde || 0);
        const kInci = ozellikKazancUygula(kisiInci, (kOz?.inciXpYuzde || 0) + (kOz?.inciYuzde || 0));
        const kXp = ozellikKazancUygula(payXp, (kOz?.inciXpYuzde || 0) + (kOz?.xpYuzde || 0));
        k.client.send('npc_odul', {
          npcId: t.id,
          ad: t.ad,
          npcTip: t.tip,
          aileId: t.aileId || '',
          sv: t.sv || 1,
          kademe: t.kademe || 1,
          x: r2(npc.s.x),
          z: r2(npc.s.z),
          altin: kAltin,
          inci: kInci,
          ruhKristal: dusenRuhKristal > 0 ? Math.max(1, Math.round(dusenRuhKristal / bol)) : 0,
          gulle: payGulle,
          xp: kXp,
          jackpot: !!kademeInci.jackpot,
          sonVuran: k.id === etkinSonVuranId,
          paySayisi: bol > 1 ? bol : 0,
          grupPay: grupPayMi,
          donmusFilo: donmusMu
        });
      }
    }

    // IV-5 Zafer Yağması & IV-6 Altın Şelale Ferman istifi (Elit / Amiral / Boss batırılınca)
    const elitNpcMi = t.tip === 'boss' || t.tip === 'buyuk' || t.tip === 'kraken';
    if (elitNpcMi && oyuncuKatildi) {
      for (const vid of vuranSet) {
        const k = this.oyuncuSim.get(vid);
        if (k) this.zaferTetikle(k, true);
      }
    }

    if (t.tip === 'boss') {
      const hasarlilar = [...this.oyuncuSim.values()]
        .filter(k => (k.bossHasar || 0) > 0)
        .sort((a, b) => b.bossHasar - a.bossHasar);
      const toplamHasar = Math.max(1, hasarlilar.reduce((acc, k) => acc + k.bossHasar, 0));
      const kuzeyBossMu = this.haritaId === 'map2' && t.id === DONMUS_FILO_REF.boss.id;
      const karliBossMu = this.haritaId === 'map2' && t.id === KAR_BOSS_REF.id;
      const ruhBossMu = this.haritaId === 'ruh' && t.id === RUH_BOSS_REF.id;
      const amaterasuBossMu = this.haritaId === 'map3' && t.id === MAP1_BOSS_REF.id;
      const siraPrim = ruhBossMu ? [110, 60, 35] : karliBossMu ? [80, 45, 25] : amaterasuBossMu ? [60, 35, 20] : [40, 20, 10];
      const inciHavuz = ruhBossMu ? (RUH_BOSS_REF.inciHavuz || 650) : karliBossMu ? (KAR_BOSS_REF.inciHavuz || 480) : kuzeyBossMu ? (DONMUS_FILO_REF.boss.inciHavuz || 650) : amaterasuBossMu ? (MAP1_BOSS_REF.inciHavuz || 380) : 300;
      const inciTavan = ruhBossMu ? (RUH_BOSS_REF.inciTavan || 900) : karliBossMu ? (KAR_BOSS_REF.inciTavan || 600) : kuzeyBossMu ? (DONMUS_FILO_REF.boss.inciTavan || 800) : amaterasuBossMu ? (MAP1_BOSS_REF.inciTavan || 480) : 375;
      const altinHavuz = ruhBossMu ? (RUH_BOSS_REF.altin || 32000) : karliBossMu ? (KAR_BOSS_REF.altin || 12500) : kuzeyBossMu ? (DONMUS_FILO_REF.boss.altin || 18000) : amaterasuBossMu ? (MAP1_BOSS_REF.altin || 9500) : 0;
      const xpHavuz = ruhBossMu ? (RUH_BOSS_REF.xp || 8500) : karliBossMu ? (KAR_BOSS_REF.xp || 3200) : kuzeyBossMu ? (DONMUS_FILO_REF.boss.xp || 4800) : amaterasuBossMu ? (MAP1_BOSS_REF.xp || 2600) : 0;
      const bossKristalHavuz = ruhBossMu ? ruhKristaliHesapla(RUH_BOSS_REF.ruhKristalMin, RUH_BOSS_REF.ruhKristalMax) : 0;
      const tasarimKazananlar = new Set<string>();
      if (karliBossMu && KAR_BOSS_REF.tasarimId && hasarlilar.length) {
        const adaylar = new Set<string>();
        adaylar.add(hasarlilar[0].id); // En çok hasarı vuran
        if (etkinSonVuranId && hasarlilar.some(k => k.id === etkinSonVuranId)) adaylar.add(etkinSonVuranId); // Son vuruşu yapan
        for (const aid of adaylar) {
          if (Math.random() < (KAR_BOSS_REF.tasarimSans || 0.66)) tasarimKazananlar.add(aid);
        }
        if (tasarimKazananlar.size) {
          const adlar = [...tasarimKazananlar].map(id => this.oyuncuSim.get(id)?.ad || 'Kaptan').join(' & ');
          this.broadcast('kuzey_olay', {
            tip: 'tasarim_kazan',
            mesaj: `🏆 ${adlar}, ${t.ad}'ndan %66 şansla "${KAR_BOSS_REF.tasarimAd}" gemi tasarımını kazandı!`
          });
        }
      }
      if (kuzeyBossMu && hasarlilar.length) {
        const hukumdar = hasarlilar[0];
        this.state.buzTaciSahip = hukumdar.ad;
        for (const o of this.oyuncuSim.values()) o.schema.buzTaci = (o.id === hukumdar.id);
        this.broadcast('kuzey_olay', {
          tip: 'buz_taci_zafer',
          kazanan: hukumdar.ad,
          mesaj: `👑 BUZ TACI ELE GEÇİRİLDİ! ${hukumdar.ad}, ${t.ad}'ni devirip Donmuş Kuzey Fiyordu'nun Buz Hükümdarı oldu!`
        });
        this.geceYarisiKalan = Math.min(this.geceYarisiKalan, 12);
      }
      hasarlilar.forEach((k, idx) => {
        const oran = k.bossHasar / toplamHasar;
        const pay = Math.max(karliBossMu ? 25 : 15, Math.round(inciHavuz * oran));
        const prim = (siraPrim[idx] || 0) + (k.id === etkinSonVuranId ? (karliBossMu ? 35 : 15) : 0);
        const kOz = k.s.oz;
        const toplamInci = Math.min(inciTavan, ozellikKazancUygula(pay + prim, (kOz?.inciXpYuzde || 0) + (kOz?.inciYuzde || 0)));
        const altinOdul = altinHavuz > 0 ? ozellikKazancUygula(Math.max(1200, Math.round(altinHavuz * oran)), kOz?.altinYuzde || 0) : 0;
        const xpOdul = xpHavuz > 0 ? ozellikKazancUygula(Math.max(350, Math.round(xpHavuz * oran)), (kOz?.inciXpYuzde || 0) + (kOz?.xpYuzde || 0)) : 0;
        const karGulleOdul = (karliBossMu || kuzeyBossMu) ? Math.round(120 + oran * 130) : 0;
        const tasarimKazandi = tasarimKazananlar.has(k.id);
        k.client.send('boss_odul', {
          inci: toplamInci,
          altin: altinOdul,
          xp: xpOdul,
          ruhKristal: ruhBossMu ? Math.max(8, Math.round(bossKristalHavuz * oran) + (idx === 0 ? 10 : 0) + (k.id === etkinSonVuranId ? 6 : 0)) : 0,
          karGulle: karGulleOdul,
          ad: t.ad,
          hasarYuzde: Math.round(oran * 100),
          sira: idx + 1,
          tasarimId: tasarimKazandi ? KAR_BOSS_REF.tasarimId : '',
          tasarimAd: tasarimKazandi ? KAR_BOSS_REF.tasarimAd : '',
          buzTaci: kuzeyBossMu && k.bossHasar >= (DONMUS_FILO_REF.boss.minKatkiHasar || 250),
          buzHukumdari: kuzeyBossMu && idx === 0
        });
        k.bossHasar = 0;
        k.schema.bossHasar = 0;
      });
    } else if (oyuncuKatildi && this.haritaId === 'ruh') {
      if (t.aileId === 'ruh_filo') {
        if (t.kademe === 1) {
          this.ruhB1Kesilen++;
          if (this.ruhB1Kesilen >= RUH_DOGUS_AYAR.a1B1Tetik) {
            this.ruhB1Kesilen = 0;
            const oluA1 = this.npcSim.find(n => n.tanim.aileId === 'ruh_filo' && n.tanim.kademe === 2 && n.s.hp <= 0);
            if (oluA1) oluA1.s.dead = (oluA1.s.yenidenSn || RUH_DOGUS_AYAR.a1YenidenSn) + 1;
          }
        }
        const mevcutRuhBoss = this.npcById.get(RUH_BOSS_REF.id);
        if (!mevcutRuhBoss || mevcutRuhBoss.s.hp <= 0) {
          this.state.bossSayac = Math.min(RUH_BOSS_TETIK_SAYI, this.state.bossSayac + 1);
          if (this.state.bossSayac >= RUH_BOSS_TETIK_SAYI) {
            this.ruhBossCagir(null);
          }
        }
      }
    } else if (oyuncuKatildi && this.haritaId === 'map2') {
      // Map 2'de yalnızca Sv.7 Fiyort Muhafızı (kademe === 2) batırıldıkça Karlı Boss sayacı ilerler (25/25)!
      if (t.aileId === 'kuzey_filo' && t.kademe === 2 && !String(t.id).startsWith('donmus_eslikci_')) {
        const mevcutKarBoss = this.npcById.get(KAR_BOSS_REF.id);
        if (!mevcutKarBoss || mevcutKarBoss.s.hp <= 0) {
          this.state.bossSayac = Math.min(KAR_BOSS_TETIK_SAYI, this.state.bossSayac + 1);
          if (this.state.bossSayac >= KAR_BOSS_TETIK_SAYI) {
            this.karliBossCagir(null);
          }
        }
      }
    } else if (oyuncuKatildi && this.haritaId === 'map3' && this.bossNpc && this.bossNpc.s.hp <= 0) {
      this.state.bossSayac = Math.min(MAP1_BOSS_TETIK_SAYI, this.state.bossSayac + 1);
      if (this.state.bossSayac >= MAP1_BOSS_TETIK_SAYI) {
        this.bossCagir(null);
      }
    }

    // V4.5.1: 'batma' gönderilmeden önce bekleyen 'vurus' kuyruğunu boşalt → kritik vuruş her zaman batıştan önce işlenir
    if (this.vurusTopluAktif) this.vurusKuyrukBosalt(false);
    const kritikBitirici = !!sonVurusKritik || (Date.now() - (npc.sonKritikMs || 0) < 650);
    npc.sonKritikMs = 0;

    this.aoiYayinla(npc.s.x, npc.s.z, 'batma', {
      hedefTip: 'npc',
      hedefId: t.id,
      ad: t.ad,
      tipi: t.tip,
      aileId: t.aileId || '',
      x: r2(npc.s.x),
      z: r2(npc.s.z),
      sonVuranId: etkinSonVuranId,
      bossSayac: this.state.bossSayac,
      kritik: kritikBitirici
    }, vuranSet.size ? [...vuranSet] : undefined);
    npc.vuranlar.clear();
    npc.sonOyuncuVuranId = '';
  }

  private kaptanSchemaYaz(sc: KaptanSchema, s: any) {
    const mhp = Math.max(50, Math.round(s.maxHp || 100));
    if (sc.maxHp !== mhp) sc.maxHp = mhp;
  }

  private npcSchemaYaz(sc: NpcSchema, s: any) {
    const mhp = Math.max(50, Math.round(s.maxHp || 100));
    if (sc.maxHp !== mhp) sc.maxHp = mhp;
  }

  // Aile NPC'sinin mevcut kademe + zafer rütbesine göre stat, tanım ve şemasını uygular (0 yeni nesne).
  private npcKademeVeRutbeUygula(n: NpcSim, tamCan = false, sifaOran = 0) {
    const aileId = n.tanim.aileId;
    if (!aileId) return;
    const kt = aileKademeBul(aileId, n.tanim.kademe || 1);
    if (!kt) return;
    const rb = npcRutbeBilgi(n.zafer || 0, aileId);
    const eskiMaxHp = Math.max(1, n.s.maxHp || n.tanim.maxHp || 100);
    const eskiOran = clamp((n.s.hp || 0) / eskiMaxHp, 0, 1);

    const yeniMaxHp = Math.max(50, Math.round(kt.maxHp * rb.gucCarpan));
    const yeniBazHasar = Math.max(4, Math.round(kt.bazHasar * rb.gucCarpan));
    const yeniZirh = kt.zirh || 0;
    const yeniOlcek = +(kt.olcek * rb.olcekEk).toFixed(3);
    const yeniAltin = Math.round(kt.altin * rb.odulCarpan);
    const yeniXp = Math.round(kt.xp * rb.odulCarpan);

    n.tanim.kademe = kt.kademe;
    n.tanim.sv = kt.sv;
    n.tanim.ad = kt.ad;
    n.tanim.tip = kt.tip;
    n.tanim.maxHp = yeniMaxHp;
    n.tanim.zirh = yeniZirh;
    n.tanim.bazHasar = yeniBazHasar;
    n.tanim.olcek = yeniOlcek;
    n.tanim.altin = yeniAltin;
    n.tanim.xp = yeniXp;
    n.tanim.inciKademe = kt.inciKademe;
    n.tanim.gulleIkmal = kt.gulleIkmal || 12;

    n.s.kademe = kt.kademe;
    n.s.sv = kt.sv;
    n.s.tip = kt.tip;
    n.s.maxHp = yeniMaxHp;
    n.s.zirh = yeniZirh;
    n.s.bazHasar = yeniBazHasar;
    n.s.gemiOlcek = yeniOlcek;
    if (tamCan) {
      n.s.hp = yeniMaxHp;
    } else if (n.s.hp > 0) {
      n.s.hp = Math.min(yeniMaxHp, Math.max(1, Math.round(eskiOran * yeniMaxHp + yeniMaxHp * sifaOran)));
    }

    n.schema.ad = kt.ad;
    n.schema.tip = kt.tip;
    n.schema.maxHp = yeniMaxHp;
    n.schema.kademe = kt.kademe;
    n.schema.sv = kt.sv;
    n.schema.olcek = yeniOlcek;
    n.schema.zafer = n.zafer || 0;
    n.schema.rutbe = rb.rutbe;
    n.sonImza = '';
  }

  private npcRutbeSifirla(n: NpcSim) {
    if (!n.tanim.aileId) return;
    const bazK = n.baslangicKademe || n.tanim.kademe || 1;
    if ((n.zafer || 0) === 0 && (n.rutbe || 0) === 0 && (n.tanim.kademe || 1) === bazK) return;
    n.zafer = 0;
    n.rutbe = 0;
    n.tanim.kademe = bazK;
    this.npcKademeVeRutbeUygula(n, true, 0);
  }

  // Düşman (rakip aile NPC'si veya oyuncu) batıran aile gemisi zafer kazanır, 2/4/6 zaferde aile içi sınıf atlar ve rütbe alır!
  private npcZaferIsle(kazanan: NpcSim | null | undefined, kurbanAd: string, kurbanOyuncuMu = false) {
    if (!kazanan || kazanan.s.hp <= 0 || !kazanan.tanim.aileId || kazanan.tanim.tip === 'boss') return;
    const aile = aileBul(kazanan.tanim.aileId);
    if (!aile || !aile.kademeler?.length) return;

    const oncekiKademe = kazanan.tanim.kademe || 1;
    const oncekiAd = kazanan.tanim.ad;
    const oncekiRutbe = kazanan.rutbe || 0;

    kazanan.zafer = Math.min(99, (kazanan.zafer || 0) + 1);
    const yeniKademe = npcTerfiKademeHesapla(kazanan.baslangicKademe || oncekiKademe, kazanan.zafer, aile.terfiYok ? 1 : (aile.terfiUst || aile.kademeler.length));
    const rb = npcRutbeBilgi(kazanan.zafer, aile.id);
    kazanan.rutbe = rb.rutbe;
    kazanan.tanim.kademe = yeniKademe;

    const sinifAtladi = yeniKademe > oncekiKademe;
    const rutbeAtladi = rb.rutbe > oncekiRutbe;
    const sifaOran = sinifAtladi ? 0.42 : rutbeAtladi ? 0.30 : 0.15;
    this.npcKademeVeRutbeUygula(kazanan, false, sifaOran);

    if (sinifAtladi || rutbeAtladi || kazanan.zafer === 1) {
      this.aoiYayinla(kazanan.s.x, kazanan.s.z, 'npc_terfi', {
        id: kazanan.tanim.id,
        ad: kazanan.tanim.ad,
        eskiAd: oncekiAd,
        aileId: aile.id,
        aileAd: aile.kisaAd || aile.ad,
        kademe: yeniKademe,
        eskiKademe: oncekiKademe,
        sv: kazanan.tanim.sv,
        zafer: kazanan.zafer,
        rutbe: rb.rutbe,
        yildiz: rb.yildiz,
        unvan: rb.unvan,
        etiket: rb.etiket,
        sinifAtladi,
        rutbeAtladi,
        olcek: kazanan.tanim.olcek,
        renk: aile.dogusRenk,
        x: r2(kazanan.s.x),
        z: r2(kazanan.s.z)
      });
    }

    if (sinifAtladi || rutbeAtladi) {
      const simdi = Date.now();
      kazanan.sonSeslenMs = simdi;
      const soz = sinifAtladi
        ? `${rb.yildiz} Terfi aldım! Artık ${kazanan.tanim.ad}!`
        : `${rb.etiket}! Sıradaki gelsin!`;
      this.aoiYayinla(kazanan.s.x, kazanan.s.z, 'npc_seslen', {
        npcId: kazanan.tanim.id,
        aileId: aile.id,
        metin: soz,
        renk: '#ffe07a',
        sure: 3.4
      });
    }

    if ((rutbeAtladi && rb.rutbe >= 2) || (sinifAtladi && yeniKademe >= (aile.terfiUst || aile.kademeler.length)) || (kurbanOyuncuMu && rutbeAtladi)) {
      const hedefYazi = kurbanOyuncuMu ? `Kaptan ${kurbanAd}` : kurbanAd;
      const detay = sinifAtladi
        ? `${aile.kisaAd || aile.ad} — ${oncekiAd}, ${hedefYazi} gemisini batırıp ${kazanan.tanim.ad} sınıfına terfi etti! (${rb.etiket})`
        : `${aile.kisaAd || aile.ad} — ${kazanan.tanim.ad}, ${rb.etiket} unvanını aldı!`;
      this.broadcast('nam_duyuru', {
        mesaj: `⚔️ ${detay}`,
        renk: '#ffd56b'
      });
    }
  }

  // V4.4: Boss hasarı şema senkronunu 2 Hz'de (veya ölüm/sıfırlama anında) yaz — 50 oyuncuda küresel şema fırtınasını önler!
  private bossHasarSchemaSenkron() {
    for (const oy of this.oyuncuSim.values()) {
      if (!oy.bossHasarKirli) continue;
      oy.bossHasarKirli = false;
      oy.schema.bossHasar = Math.min(65535, Math.round(oy.bossHasar));
    }
  }

  private vurusKuyrukBosalt(kapat = true) {
    if (kapat) this.vurusTopluAktif = false;
    for (const oy of this.oyuncuSim.values()) {
      const k = oy.vurusKuyruk;
      if (!k.length) continue;
      if (k.length === 1) oy.client.send('vurus', k[0]);
      else oy.client.send('vurus_toplu', k);
      k.length = 0;
    }
  }

  // O(1) Uzamsal Izgara üzerinden sadece olayın yakınındaki (380m) oyunculara paket yayınlar!
  private aoiYayinla(x: number, z: number, tip: string, veri: any, zorunluIds?: (string | null | undefined)[]) {
    const alicilar = this.oyuncuIzgara.yakinindakiler(x, z, AOI_OLAY, this.tmpOlaySet);
    if (zorunluIds) {
      for (const zid of zorunluIds) {
        if (zid && this.oyuncuSim.has(zid)) alicilar.add(zid);
      }
    }
    const toplam = this.oyuncuSim.size;
    if (toplam > 1) {
      this.aoiPotansiyel += toplam;
      this.aoiGonderilen += alicilar.size;
    }
    const topluVurus = this.vurusTopluAktif && tip === 'vurus';
    for (const pid of alicilar) {
      const oy = this.oyuncuSim.get(pid);
      if (!oy) continue;
      if (topluVurus) oy.vurusKuyruk.push(veri);
      else oy.client.send(tip, veri);
    }
  }

  // Her hareketli oyuncu için kompakt 20Hz paketini tik başına YALNIZ 1 KEZ hazırla (izleyici başına sıfır tekrar hesap!)
  private oyuncuPaketHazirla(oy: OyuncuSim) {
    const s = oy.s;
    const x = r2(s.x), z = r2(s.z), h = r3(s.h), v = r2(s.v);
    const hp = s.hp > 0 ? Math.max(1, Math.round(s.hp)) : 0;
    const sh = r2(Math.max(0, s.sh || 0));
    const dead = r2(Math.max(0, s.dead || 0));
    const imza = `${x}|${z}|${h}|${v}|${hp}|${sh}|${dead}`;
    if (imza !== oy.sonImza) {
      oy.sonImza = imza;
      oy.paket = [oy.id, x, z, h, v, hp, sh, dead];
      oy.degisti = true;
    } else {
      oy.degisti = false;
    }
    this.oyuncuIzgara.guncelle(oy.id, s.x, s.z);
  }

  private npcPaketHazirla(n: NpcSim) {
    const s = n.s;
    const x = r2(s.x), z = r2(s.z), h = r3(s.h), v = r2(s.v);
    const hp = s.hp > 0 ? Math.max(1, Math.round(s.hp)) : 0;
    const sh = r2(Math.max(0, s.sh || 0));
    const dead = r2(Math.max(0, s.dead || 0));
    const fitil = r2(Math.max(0, s.fitil || 0));
    const imza = `${x}|${z}|${h}|${v}|${hp}|${sh}|${dead}|${fitil}`;
    if (imza !== n.sonImza) {
      n.sonImza = imza;
      n.paket = [n.tanim.id, x, z, h, v, hp, sh, dead, fitil];
      n.degisti = true;
    } else {
      n.degisti = false;
    }
    this.npcIzgara.guncelle(n.tanim.id, s.x, s.z);
  }

  private benPaketYap(oy: OyuncuSim): any[] | null {
    const s = oy.s;
    const x = r2(s.x), z = r2(s.z), h = r3(s.h), v = r2(s.v);
    const hp = s.hp > 0 ? Math.max(1, Math.round(s.hp)) : 0;
    const maxHp = Math.max(50, Math.round(s.maxHp || 100));
    const sh = r2(Math.max(0, s.sh || 0));
    const shCd = r2(Math.max(0, s.shCd || 0));
    const solCd = r2(Math.max(0, s.solCd || 0));
    const ortaCd = r2(Math.max(0, s.ortaCd || 0));
    const sagCd = r2(Math.max(0, s.sagCd || 0));
    const kiyametCd = r2(Math.max(0, s.kiyametCd || 0));
    const abisCd = r2(Math.max(0, s.abisCd || 0));
    const gazapCd = r2(Math.max(0, s.gazapCd || 0));
    const sarapnelCd = r2(Math.max(0, s.sarapnelCd || 0));
    const harOran = r3(Math.max(0, Math.min(1, s.harOran || 0)));
    const harVurus = Math.round(Math.max(0, s.harVurus || 0));
    const harEsik = Math.round(Math.max(100, s.harEsik || 400));
    const tamir = r2(Math.max(0, s.tamir || 0));
    const tamirCd = r2(Math.max(0, s.tamirCd || 0));
    const hizSure = r2(Math.max(0, s.hizSure || 0));
    const hizCd = r2(Math.max(0, s.hizCd || 0));
    const ficiCd = r2(Math.max(0, s.ficiCd || 0));
    const dead = r2(Math.max(0, s.dead || 0));
    const limanTamir = s.limanTamir ? 1 : 0;
    const gazapIstif = s.gazapIstif || 0;
    const gazapSure = r2(Math.max(0, s.gazapSure || 0));
    const firtinaSure = r2(Math.max(0, s.firtinaSure || 0));
    const sonSancakSure = r2(Math.max(0, s.sonSancakSure || 0));
    const fermanIstif = s.fermanIstif || 0;
    const armadaHazir = s.armadaHazir ? 1 : 0;
    const zipkinCd = r2(Math.max(0, s.zipkinCd || 0));
    // Hızı etkileyen savaş sayaçları: istemci tahmini sunucuyla aynı hızda kalsın (8 sn'den sonra sabit → boşta ek paket yok)
    const yavasSure = r2(Math.max(0, s.yavasSure || 0));
    const sonHasarSure = r2(Math.min(LIMAN_SAVAS_KILIDI, s.sonHasarSure ?? LIMAN_SAVAS_KILIDI));
    const sonAtisSure = r2(Math.min(LIMAN_SAVAS_KILIDI, s.sonAtisSure ?? LIMAN_SAVAS_KILIDI));
    const imza = `${x}|${z}|${h}|${v}|${hp}|${maxHp}|${sh}|${shCd}|${solCd}|${ortaCd}|${sagCd}|${kiyametCd}|${abisCd}|${gazapCd}|${sarapnelCd}|${harVurus}|${tamir}|${tamirCd}|${hizSure}|${hizCd}|${ficiCd}|${dead}|${limanTamir}|${gazapIstif}|${Math.ceil(gazapSure)}|${Math.ceil(firtinaSure)}|${Math.ceil(sonSancakSure)}|${fermanIstif}|${armadaHazir}|${zipkinCd}|${yavasSure > 0 ? 1 : 0}`;
    if (!oy.benZorla && imza === oy.sonBenImza) return null;
    oy.sonBenImza = imza;
    oy.benZorla = false;
    return [x, z, h, v, hp, maxHp, sh, shCd, solCd, ortaCd, sagCd, tamir, tamirCd, hizSure, hizCd, ficiCd, dead, limanTamir, gazapIstif, gazapSure, firtinaSure, sonSancakSure, fermanIstif, armadaHazir, zipkinCd, yavasSure, sonHasarSure, sonAtisSure, kiyametCd, abisCd, gazapCd, sarapnelCd, harOran, harVurus, harEsik];
  }

  // Tek oyuncu için Uzamsal Izgara AOI yenileme + histerezis giriş/çıkış + kompakt delta paketi
  private tekOyuncuAoiGonder(oy: OyuncuSim, zorlaYenile: boolean) {
    const oyGuncel: any[][] = [];
    const oyCik: string[] = [];
    const npcGuncel: any[][] = [];
    const npcCik: string[] = [];

    const hareketKare = (oy.s.x - oy.sonAoiX) ** 2 + (oy.s.z - oy.sonAoiZ) ** 2;
    const aoiYenile = zorlaYenile || hareketKare >= 24 * 24 || ((this.tickSayac + oy.slot) % 5 === 0);

    if (aoiYenile) {
      oy.sonAoiX = oy.s.x;
      oy.sonAoiZ = oy.s.z;

      // 1) Yakındaki diğer kaptanlar (380m ön-hazırlama giriş + grup üyeleri daima görünür)
      const adayOy = this.oyuncuIzgara.yakinindakiler(oy.s.x, oy.s.z, AOI_GIR, this.tmpAoiSet);
      if (oy.grupId) {
        const uyeler = this.gruplar.get(oy.grupId);
        if (uyeler) {
          for (const uid of uyeler) if (uid !== oy.id) adayOy.add(uid);
        }
      }
      if (oy.filoId) {
        for (const diger of this.oyuncuSim.values()) {
          if (diger.id !== oy.id && diger.filoId === oy.filoId) adayOy.add(diger.id);
        }
      }
      // Giriş (yeni girenler hemen anlık konumla gönderilir → 110m önceden hazır, 0ms gecikme!)
      for (const pid of adayOy) {
        if (pid === oy.id) continue;
        if (!oy.aoiOyuncular.has(pid)) {
          oy.aoiOyuncular.add(pid);
          const diger = this.oyuncuSim.get(pid);
          if (diger) oyGuncel.push(diger.paket);
        }
      }
      // Çıkış (450m histerezis sınırı aşılınca bırakılır → sınırda titreme yok!)
      for (const pid of oy.aoiOyuncular) {
        if (adayOy.has(pid)) continue;
        const diger = this.oyuncuSim.get(pid);
        if (!diger) {
          oy.aoiOyuncular.delete(pid);
          oyCik.push(pid);
          continue;
        }
        const d2 = (diger.s.x - oy.s.x) ** 2 + (diger.s.z - oy.s.z) ** 2;
        if (d2 > AOI_CIK_KARE) {
          oy.aoiOyuncular.delete(pid);
          oyCik.push(pid);
        }
      }

      // 2) Yakındaki NPC'ler (aktif Boss harita genelinde takip edilebilir)
      const adayNpc = this.npcIzgara.yakinindakiler(oy.s.x, oy.s.z, AOI_GIR, this.tmpAoiSet);
      if (this.bossNpc && this.bossNpc.s.hp > 0) adayNpc.add(this.bossNpc.tanim.id);
      for (const nid of adayNpc) {
        if (!oy.aoiNpcler.has(nid)) {
          oy.aoiNpcler.add(nid);
          const n = this.npcById.get(nid);
          if (n) npcGuncel.push(n.paket);
        }
      }
      for (const nid of oy.aoiNpcler) {
        if (adayNpc.has(nid)) continue;
        const n = this.npcById.get(nid);
        if (!n) {
          oy.aoiNpcler.delete(nid);
          npcCik.push(nid);
          continue;
        }
        const d2 = (n.s.x - oy.s.x) ** 2 + (n.s.z - oy.s.z) ** 2;
        if (d2 > AOI_CIK_KARE) {
          oy.aoiNpcler.delete(nid);
          npcCik.push(nid);
        }
      }
    }

    // Zaten AOI içinde olup bu tikte değişen varlıkları tek kopyayla ekle (Zero-GC tekrar kullanılan Set)
    if (oyGuncel.length) {
      this.tmpYeniIdSet.clear();
      for (let i = 0; i < oyGuncel.length; i++) this.tmpYeniIdSet.add(oyGuncel[i][0]);
      for (const pid of oy.aoiOyuncular) {
        if (this.tmpYeniIdSet.has(pid)) continue;
        const diger = this.oyuncuSim.get(pid);
        if (diger && (zorlaYenile || diger.degisti)) oyGuncel.push(diger.paket);
      }
    } else {
      for (const pid of oy.aoiOyuncular) {
        const diger = this.oyuncuSim.get(pid);
        if (diger && (zorlaYenile || diger.degisti)) oyGuncel.push(diger.paket);
      }
    }
    if (npcGuncel.length) {
      this.tmpYeniIdSet.clear();
      for (let i = 0; i < npcGuncel.length; i++) this.tmpYeniIdSet.add(npcGuncel[i][0]);
      for (const nid of oy.aoiNpcler) {
        if (this.tmpYeniIdSet.has(nid)) continue;
        const n = this.npcById.get(nid);
        if (n && (zorlaYenile || n.degisti)) npcGuncel.push(n.paket);
      }
    } else {
      for (const nid of oy.aoiNpcler) {
        const n = this.npcById.get(nid);
        if (n && (zorlaYenile || n.degisti)) npcGuncel.push(n.paket);
      }
    }

    const ben = this.benPaketYap(oy);
    const toplamDiger = Math.max(0, this.oyuncuSim.size - 1);
    if (toplamDiger > 0) {
      this.aoiPotansiyel += toplamDiger;
      this.aoiGonderilen += oy.aoiOyuncular.size;
    }

    if (!ben && !oyGuncel.length && !oyCik.length && !npcGuncel.length && !npcCik.length) return;
    const msg: any = {};
    if (ben) msg.b = ben;
    if (oyGuncel.length) msg.o = oyGuncel;
    if (oyCik.length) msg.oc = oyCik;
    if (npcGuncel.length) msg.n = npcGuncel;
    if (npcCik.length) msg.nc = npcCik;
    oy.client.send('aoi', msg);
  }

  private aoiSenkronla() {
    for (const oy of this.oyuncuSim.values()) this.oyuncuPaketHazirla(oy);
    for (const n of this.npcSim) this.npcPaketHazirla(n);
    for (const oy of this.oyuncuSim.values()) this.tekOyuncuAoiGonder(oy, false);

    if (this.tickSayac % 20 === 0) {
      if (this.aoiPotansiyel > 0) {
        const oran = Math.max(0, Math.min(100, Math.round((1 - this.aoiGonderilen / this.aoiPotansiyel) * 100)));
        DenizOdasi.aoiTasarrufYuzde = oran;
      } else {
        DenizOdasi.aoiTasarrufYuzde = 0;
      }
      this.aoiPotansiyel = 0;
      this.aoiGonderilen = 0;
    }
  }

  // ---- 20 Hz Sunucu-Yetkili Simülasyon Adımı ----
  private bogulmusBaslat(oy: OyuncuSim) {
    const s = oy.s as any;
    s.baskinda = true; s.baskinT = 0; s.yalnizSn = 0;
    oy.client.send('bogulmus_basla', {});
  }

  // Yalnız kalan kaptan izole Abis Denizi'ne çekilir: limana kaçış yok, 17.9 sn'de kilitlenir, 42.8 sn'de kararmayla doğrudan limanda başlar (kayıp yok)
  private bogulmusAdim(oy: OyuncuSim, dt: number) {
    const s = oy.s as any;
    if (!s.baskinda) {
      let gordu = false;
      for (const o of this.oyuncuSim.values()) {
        if (o !== oy && o.s.hp > 0 && Math.hypot(o.s.x - s.x, o.s.z - s.z) < BOGULMUS_BASKIN.gorusM) { gordu = true; break; }
      }
      if (yalnizlikAdim(s, dt, gordu)) this.bogulmusBaslat(oy);
      return;
    }
    if (s.hp <= 0) { s.baskinda = false; return; }
    s.baskinT += dt;
    if (s.baskinT >= BOGULMUS_BASKIN.durusSn) { oy.hedef = null; s.v = 0; }
    if (s.baskinT >= BOGULMUS_BASKIN.bitisSn) {
      s.baskinda = false;
      s.baskinT = 0;
      s.yalnizSn = 0;
      s.hp = s.maxHp || 100;
      s.dead = 0;
      s.v = 0;
      s.turn = 0;
      s.sh = 0;
      s.tamir = 0;
      s.yanmaSure = 0;
      s.yavasSure = 0;
      (s as any).firtinaYuk = null;
      s.x = LIMAN.baslangic.x;
      s.z = LIMAN.baslangic.z;
      s.h = LIMAN.baslangic.h;
      oy.hedef = null;
      oy.limanIcinde = this.oyuncuLimanKorumadaMi(oy);
      oy.korumaSure = 8;
      oy.benZorla = true;
      this.mermiVeYanmaTemizle('oyuncu', oy.id);
      oy.client.send('bogulmus_bitti', {});
    }
  }

  private adim(dt: number) {
    if (this.oyuncuSim.size === 0) return;
    simHaritaSec(this.haritaId);
    this.vurusTopluAktif = true;
    try {
      this.adimIc(dt);
    } finally {
      this.vurusKuyrukBosalt();
    }
  }

  private adimIc(dt: number) {
    this.tickSayac++;
    if (this.tickSayac % 600 === 0) { // 30 sn: gece yarısından sonra denizde kalan üyeler yeni günde de aktif sayılır
      const yenile = new Set<Filo>();
      for (const oy of this.oyuncuSim.values()) {
        const f = filoBul(oy.uyeNo);
        if (!f) continue;
        if (oy.seyirSn) { DenizOdasi.emekVer(oy, 'seyir', oy.seyirSn); oy.seyirSn = 0; }
        if (filoAktifIsaretle(oy.uyeNo) || oy.emekDegisti) { oy.emekDegisti = false; yenile.add(f); }
      }
      for (const f of yenile) DenizOdasi.filoYayinla(f);
    }

    // 1) Oyuncu hareket, cooldown, yanma, tamir ve dirilme
    const canliOyuncular: OyuncuSim[] = [];
    for (const oy of this.oyuncuSim.values()) {
      const s = oy.s;
      if (oyuncuOlumAdim(s, dt)) {
        s.x = LIMAN.baslangic.x;
        s.z = LIMAN.baslangic.z;
        s.h = LIMAN.baslangic.h;
        oy.hedef = null;
        oy.limanIcinde = true;
        oy.korumaSure = 8;
        oy.benZorla = true;
      }
      if (s.hp > 0) {
        if (oy.hedef && Math.hypot(oy.hedef.x - s.x, oy.hedef.z - s.z) < 6) {
          oy.hedef = null;
        }
        this.bogulmusAdim(oy, dt);
        if (s.hp <= 0) continue;
        oyuncuSur(s, oy.hedef, dt);
        const limanSavasta = !!(s as any).limanSavasta;
        if (oy.schema.limanSavasta !== limanSavasta) oy.schema.limanSavasta = limanSavasta;
        const simdiLimanda = !(s as any).baskinda && this.oyuncuLimanKorumadaMi(oy);
        if (simdiLimanda) {
          oy.limanIcinde = true;
          oy.korumaSure = 8;
        } else if (oy.limanIcinde) {
          oy.limanIcinde = false;
          if (!this.kanunsuzAktifMi(oy)) {
            oy.korumaSure = 8;
            oy.client.send('grup_bilgi', { mesaj: '🛡️ Açık denize çıktın — 8 sn PvP geçiş koruması aktif!' });
          }
        } else if (oy.korumaSure > 0) {
          oy.korumaSure = Math.max(0, oy.korumaSure - dt);
        }
        const oncekiHp = s.hp;
        const yanma = kalkanAdim(s, dt);
        if (simdiLimanda) limanTamirAdim(s, dt);
        else s.limanTamir = false;
        if (this.haritaId === 'map1' && s.hp > 0 && s.hp < s.maxHp && (s.sonHasarSure ?? 99) >= 5 && (s.sonAtisSure ?? 99) >= 5) {
          if (dostKaleSiginakMi(s.x, s.z, oy.aileItibar, this.haritaId)) {
            s.hp = Math.min(s.maxHp, s.hp + 55 * dt);
          }
        }
        if (yanma > 0 && oncekiHp > 0) {
          this.aoiYayinla(s.x, s.z, 'vurus', {
            hedefTip: 'oyuncu',
            hedefId: oy.id,
            saldiranId: null,
            hasar: yanma,
            kritik: false,
            yanma: true,
            kalkan: false,
            muhimmat: 'alev',
            yeniHp: Math.max(0, Math.round(s.hp)),
            maxHp: Math.round(s.maxHp || 100),
            x: r2(s.x),
            z: r2(s.z)
          }, [oy.id]);
          if (s.hp <= 0) {
            const katilNpc = s.yanmaKaynakId ? this.npcById.get(s.yanmaKaynakId) : null;
            this.pvpSeriSifirla(oy);
            oy.hedef = null;
            oy.otoSaldiri.aktif = false;
            s.yanmaSure = 0; s.yanmaTik = 0; s.yavasSure = 0; s.yanmaKaynakId = ''; (s as any).firtinaYuk = null;
            this.mermiVeYanmaTemizle('oyuncu', oy.id);
            this.aoiYayinla(s.x, s.z, 'batma', { hedefTip: 'oyuncu', hedefId: oy.id, ad: oy.ad, katilAd: katilNpc?.tanim.ad, katilSv: katilNpc?.tanim.sv, x: r2(s.x), z: r2(s.z) }, [oy.id]);
            if (katilNpc && katilNpc.s.hp > 0) this.npcZaferIsle(katilNpc, oy.ad, true);
          }
        }
        if (s.hp > 0) canliOyuncular.push(oy);
      }
      this.kaptanSchemaYaz(oy.schema, s);
    }

    // 1.2) V2 Space Sunucu-Yetkili Oto-Saldırı Döngüsü + Ruh Yankısı gecikmeli hayalet atışları
    if (v2SpaceAktifMi()) {
      for (let i = 0; i < canliOyuncular.length; i++) {
        const oy = canliOyuncular[i];
        if (oy.otoSaldiri.aktif) this.oyuncuOtoSaldiriAdim(oy, false);
      }
    }
    if (this.bekleyenYankilar.length > 0) this.bekleyenYankiAdim(dt);

    // Refakatçiye dönen NPC, kervan uzaklaşınca peşini bırakır
    if (this.tickSayac % 20 === 0) {
      for (const n of this.npcSim) {
        const r = n.rakipNpcId && !n.refakatSahibi ? this.npcById.get(n.rakipNpcId) : null;
        if (r?.refakatSahibi && (r.s.hp <= 0 || Math.hypot(r.s.x - n.s.x, r.s.z - n.s.z) > 200)) n.rakipNpcId = '';
      }
    }

    // 1.5) Saniyede 1 kez: Süresi dolan Kanunsuz damgalarını temizle + Map 1/2/Ruh harita olayları
    if (this.tickSayac % 20 === 0) {
      const simdiSnMs = Date.now();
      DenizOdasi.ihaleSnAdim(simdiSnMs);
      pazarSnAdim(simdiSnMs);
      DenizOdasi.adaIsAdim(simdiSnMs);
      for (const oy of this.oyuncuSim.values()) {
        if (oy.s.hp > 0 && Math.abs(oy.s.v) > 2) oy.seyirSn = (oy.seyirSn || 0) + 1;
        if (oy.schema.kanunsuz && !this.kanunsuzAktifMi(oy, simdiSnMs)) {
          oy.kanunsuzBitisMs = 0;
          oy.schema.kanunsuz = false;
        }
        this.refakatEslestir(oy);
        if (oy.kanBekleyen) { oy.client.send('kan_denizi', oy.kanBekleyen); oy.kanBekleyen = undefined; }
      }
      if (this.ada) this.adaSnAdim();
      if (this.haritaId === 'map2') {
        this.kuzeyOlayAdim(canliOyuncular);
      } else if (this.haritaId === 'ruh') {
        this.ruhOlayAdim();
      } else if (this.haritaId === 'map1' && !NPC_KAPALI_HARITALAR.includes('map1')) {
        this.kaleSavunmaAdim(canliOyuncular);
        this.aileCatismaAdim();
        this.aileDestekAdim();
      }
    }

    // 2) ÖNCE Sunucu-yetkili mermi uçuşu ve isabet/hasar hesaplaması (bu tikte batan NPC/oyuncu aynı tikte ateş edemez!)
    const { inen } = gulleAdim(this.mermiler, dt);
    if (inen.length > 1) {
      inen.sort((a: any, b: any) => (a.aticiTip === 'oyuncu' ? 0 : 1) - (b.aticiTip === 'oyuncu' ? 0 : 1));
    }
    for (const B of inen) {
      if (B.aticiTip === 'oyuncu') {
        const atici = this.oyuncuSim.get(B.aticiId);
        // Batmış oyuncu gemisinin veya görsel ıska güllesinin havadaki mermisi ASLA hasar vermez!
        if (!atici || atici.s.hp <= 0 || atici.s.dead > 0 || B.gorselIska) continue;
        // Kilitli hareketli hedef (PvP / NPC) takibi: %80 isabet (%20 sapma) zarı aynen korunur!
        if (B.kilitli && B.hedefId) {
          const kilitHedef = B.hedefTip === 'oyuncu'
            ? this.oyuncuSim.get(B.hedefId)?.s
            : B.hedefTip === 'npc'
              ? this.npcById.get(B.hedefId)?.s
              : null;
          if (kilitHedef && kilitHedef.hp > 0) {
            if (B.vurur !== false) {
              B.px = kilitHedef.x + clamp(B.sapX || 0, -1.3, 1.3);
              B.pz = kilitHedef.z + clamp(B.sapZ || 0, -1.3, 1.3);
            } else {
              B.px = kilitHedef.x + (B.sapX || 7);
              B.pz = kilitHedef.z + (B.sapZ || 7);
            }
          }
        }
        const kritik = B.kritikSans > 0 && Math.random() * 100 < B.kritikSans;
        const kritikEk = kritik ? (AYAR.kritikBonusMin + Math.random() * (AYAR.kritikBonusMax - AYAR.kritikBonusMin) + (B.kritikHasarEk || 0)) : 0;
        const yakinKritikC = (kritik && B.yakinMenzil) ? (B.kritikHasarC || 1.12) : 1;
        const bazSapmali = B.sapmaHazir ? (B.hasar || AYAR.hasar) : hasarSapma(B.hasar || AYAR.hasar);
        const vurusDmg = Math.max(1, Math.round(bazSapmali * (1 + kritikEk) * yakinKritikC));
        const zirhDelme = B.zirhDelme || 0;
        const muh = B.muhimmat || 'demir';
        let vurdu = false;

        // 2a) NPC isabet kontrolü (V4.4: O(1) Uzamsal Izgara — 400 mermide tüm NPC listesini taramaz!)
        const aticiSk = atici.s.sk || {};
        const yakinNpcIds = this.npcIzgara.yakinindakiler(B.px, B.pz, 38, this.tmpNpcVurusSet);
        for (const nid of yakinNpcIds) {
          const n = this.npcById.get(nid);
          if (!n || n.s.hp <= 0 || this.dostRefakatMi(n, atici)) continue;
          // V4.4.1: Zırh kırma, Ferman ve Armada yalnız gerçekten vuruş kutusuna isabet eden tek hedefe uygulanır!
          if (!vurusKutusuTest(n.s, B.px, B.pz)) continue;
          const onceki = n.s.hp;
          let npcDmg = vurusDmg;
          const aileSkEk = (n.tanim.aileId || n.tanim.tip === 'boss') ? (aticiSk.aileHasar || 0) : 0;
          const npcKartEk = (atici.s.oz?.aileHasar || 0) / 100;
          if (aileSkEk + npcKartEk > 0) npcDmg = Math.round(npcDmg * (1 + aileSkEk + npcKartEk));
          if (atici.s.fermanHedef === n.tanim.id && (atici.s.fermanIsaretSure || 0) > 0) {
            npcDmg = Math.round(npcDmg * 1.18);
            atici.s.fermanHedef = '';
            atici.s.fermanIsaretSure = 0;
          }
          if (B.infazHasar > 0 && n.s.hp <= (n.s.maxHp || n.tanim.maxHp || 130) * 0.30) {
            npcDmg = Math.round(npcDmg * (1 + B.infazHasar));
          }
          if (B.zirhKirma > 0) {
            n.s.zirhKirmaDeger = B.zirhKirma;
            n.s.zirhKirmaBitisMs = Date.now() + 4000;
          }
          if (B.armadaTetik) {
            const armDmg = Math.min(95, Math.max(8, Math.round((atici.s.maxHp || 750) * 0.035)));
            npcDmg += armDmg;
            atici.s.hp = Math.min(atici.s.maxHp, atici.s.hp + armDmg);
            this.kaptanSchemaYaz(atici.schema, atici.s);
          }
          const r = isabet(n.s, B.px, B.pz, npcDmg, muh, zirhDelme, true, B.aticiId);
          if (!r) continue;
          vurdu = true;
          const firtina = r === 1 && muh === 'firtina' ? firtinaYukle(n.s, B.aticiId, B.sid || 0, onceki - n.s.hp) : null;
          const gercek = Math.max(0, Math.round(onceki - n.s.hp));
          const oncekiMesgul = oyuncuMesgul(n);
          if (n.s.tip === 'kule') this.adaKuleVuruldu(atici);
          n.s.saldiriSure = Math.max(n.s.saldiriSure || 0, 22);
          if (!oncekiMesgul) n.s.wt = 0;
          if (B.aticiId) n.vuranlar.add(B.aticiId);
          this.refakatVuruldu(n, atici);
          n.sonOyuncuVurusMs = Date.now();
          if (kritik) n.sonKritikMs = n.sonOyuncuVurusMs;
          if (B.aticiId) {
            n.sonOyuncuVuranId = B.aticiId;
            this.aileYardimCagir(n, B.aticiId);
          }
          if (!oncekiMesgul && (n.s.cd || 0) > 0.3) n.s.cd = 0.3;
          this.skillVurusTetikle(atici, n.tanim.id, n.s, B.yan ?? 0, true, n.tanim.tip === 'boss' || n.tanim.tip === 'buyuk' || n.tanim.tip === 'kraken', B.sid || 0);
          if (n.tanim.tip === 'boss' && gercek > 0) {
            atici.bossHasar += gercek;
            atici.bossHasarKirli = true;
          }

          let sifa = 0;
          if (B.canCalma > 0 && atici.s.hp > 0 && atici.s.hp < atici.s.maxHp && gercek > 0) {
            const oncekiAticiHp = atici.s.hp;
            atici.s.hp = Math.min(atici.s.maxHp, oncekiAticiHp + gercek * (Math.min(20, B.canCalma) / 100));
            sifa = atici.s.hp - oncekiAticiHp;
            this.kaptanSchemaYaz(atici.schema, atici.s);
          }

          let ozelEfekt = '';
          if (B.kiyametTetik && B.sid && !this.kiyametIslenen.has(B.sid)) {
            this.kiyametIslenen.add(B.sid);
            if (this.kiyametIslenen.size > 400) {
              const ilk = this.kiyametIslenen.values().next().value;
              if (ilk !== undefined) this.kiyametIslenen.delete(ilk);
            }
            ozelEfekt = 'kiyamet';
          } else if (B.yankiAtis) {
            ozelEfekt = 'yanki';
          }
          this.npcSchemaYaz(n.schema, n.s);
          this.aoiYayinla(B.px, B.pz, 'vurus', {
            hedefTip: 'npc',
            hedefId: n.tanim.id,
            saldiranId: B.aticiId,
            hasar: gercek,
            kritik,
            yakinKritik: !!(kritik && B.yakinMenzil),
            kalkan: r === 2,
            muhimmat: muh,
            barutlu: !!B.barutlu,
            yeniHp: Math.max(0, Math.round(n.s.hp)),
            maxHp: n.tanim.maxHp,
            x: r2(B.px),
            z: r2(B.pz),
            sid: B.sid,
            kademeSv: B.kademeSv || 0,
            ozelEfekt,
            sifa: r3(sifa),
            ...(firtina && { firtina: firtina.kac, firtinaEk: firtina.ek })
          }, [B.aticiId]);

          if (n.s.hp <= 0 && onceki > 0) {
            this.npcBatti(n, B.aticiId, false, !!kritik);
          }
          if (B.sarapnelSalvoHasar > 0 && B.sarapnelOran > 0) {
            this.sarapnelSicramaUygula(atici, B, 'npc', n.tanim.id, n.s);
          }
          break;
        }

        // 2b) Açık deniz PvP isabet kontrolü (O(1) Uzamsal Izgara — 100 oyuncuda tüm odayı taramaz!)
        if (!vurdu && !this.oyuncuLimanKorumadaMi(atici)) {
          const yakinOyIds = this.oyuncuIzgara.yakinindakiler(B.px, B.pz, 22, this.tmpVurusSet);
          for (const hId of yakinOyIds) {
            if (hId === atici.id) continue;
            const hOy = this.oyuncuSim.get(hId);
            if (!hOy || hOy.s.hp <= 0 || this.oyuncuLimanKorumadaMi(hOy)) continue;
            if (this.dostOyuncuMu(atici, hOy)) continue;
            if (atici.schema.refakatTuccarNo) {
              const aktifSz = DenizOdasi.kervanSozlesmeleri.get(atici.schema.refakatTuccarNo);
              const mhK = aktifSz?.muhafizlar.get(DenizOdasi.oyuncuAnahtar(atici));
              if (mhK) mhK.catismaVar = true;
            }
            if (hOy.korumaSure > 0) continue;
            // V4.4.1: Vuruş kutusu testi — ıskalayan mermi zırh kırma, Ferman veya Armada şifası tetikleyemez!
            if (!vurusKutusuTest(hOy.s, B.px, B.pz)) continue;
            const onceki = hOy.s.hp;
            const filoPvpOran = (atici.s.filoHasarC || 1) > 1
              ? ((atici.s.filoPvpHasarC || 1) / (atici.s.filoHasarC || 1))
              : 1;
            let pvpDmg = Math.max(1, Math.round(vurusDmg * filoPvpOran));
            // PvP Moral Bozukluğu: Azami savaş gücü farkı %25'i aşarsa güçlü geminin genel savaş gücü
            // (saldırıda hasar + zırh delme; savunmada zırh + hasar engelleme) %5 kademelerle maks %20 azalır!
            const aticiGuc = savasGucuHesapla({
              maxHp: atici.s.maxHp,
              topAdet: atici.s.bordaStat?.gruplar?.toplamAdet || 16,
              inciTopAdet: (atici.s.bordaStat?.gruplar?.inci?.adet || 0) + (atici.s.bordaStat?.gruplar?.ozelAdet || 0),
              seviye: atici.seviye
            });
            const hedefGuc = savasGucuHesapla({
              maxHp: hOy.s.maxHp,
              topAdet: hOy.s.bordaStat?.gruplar?.toplamAdet || 16,
              inciTopAdet: (hOy.s.bordaStat?.gruplar?.inci?.adet || 0) + (hOy.s.bordaStat?.gruplar?.ozelAdet || 0),
              seviye: hOy.seviye
            });
            const saldiriMoral = pvpMoralCarpaniHesapla({
              saldiranGuc: aticiGuc,
              hedefGuc,
              cokluSavunma: !!atici.s.yalnizKurtAktif
            });
            const savunmaMoral = pvpMoralCarpaniHesapla({
              saldiranGuc: hedefGuc,
              hedefGuc: aticiGuc,
              cokluSavunma: !!hOy.s.yalnizKurtAktif
            });
            let pvpZirhDelme = zirhDelme;
            if (saldiriMoral.aktif) {
              pvpDmg = Math.max(1, Math.round(pvpDmg * saldiriMoral.carpan));
              pvpZirhDelme = +(pvpZirhDelme * saldiriMoral.carpan).toFixed(2);
            }
            if (atici.s.fermanHedef === hOy.id && (atici.s.fermanIsaretSure || 0) > 0) {
              pvpDmg = Math.round(pvpDmg * 1.18);
              atici.s.fermanHedef = '';
              atici.s.fermanIsaretSure = 0;
            }
            if (B.infazHasar > 0 && hOy.s.hp <= (hOy.s.maxHp || 750) * 0.30) {
              pvpDmg = Math.round(pvpDmg * (1 + B.infazHasar));
            }
            if (B.zirhKirma > 0) {
              hOy.s.zirhKirmaDeger = B.zirhKirma;
              hOy.s.zirhKirmaBitisMs = Date.now() + 4000;
            }
            if (B.armadaTetik) {
              const armDmg = Math.min(95, Math.max(8, Math.round((atici.s.maxHp || 750) * 0.035)));
              pvpDmg += armDmg;
              atici.s.hp = Math.min(atici.s.maxHp, atici.s.hp + armDmg);
              this.kaptanSchemaYaz(atici.schema, atici.s);
            }
            const r = isabet(hOy.s, B.px, B.pz, pvpDmg, muh, pvpZirhDelme, true, atici.id, savunmaMoral.cezaOran);
            if (!r) continue;
            const firtina = r === 1 && muh === 'firtina' ? firtinaYukle(hOy.s, atici.id, B.sid || 0, onceki - hOy.s.hp) : null;
            if (atici.korumaSure > 0) atici.korumaSure = 0;
            this.pvpSaldiriKaydet(atici, hOy);
            const gercek = Math.max(0, Math.round(onceki - hOy.s.hp));
            this.kanSay(atici, hOy, onceki - Math.max(0, hOy.s.hp));
            // PvP vuruşta 20 sn Korsan Gazabı & diğer Mühür tetikleyicileri!
            this.skillVurusTetikle(atici, hOy.id, hOy.s, B.yan ?? 0, false, true, B.sid || 0);
            if (kritik && aticiSk.infazKalkanGecikme > 0 && hOy.s.hp > 0 && hOy.s.hp <= (hOy.s.maxHp || 165) * 0.30) {
              hOy.s.shCd = Math.min(20, (hOy.s.shCd || 0) + aticiSk.infazKalkanGecikme);
            }

            let sifa = 0;
            if (B.canCalma > 0 && atici.s.hp > 0 && atici.s.hp < atici.s.maxHp && gercek > 0) {
              const oncekiAticiHp = atici.s.hp;
              atici.s.hp = Math.min(atici.s.maxHp, oncekiAticiHp + gercek * (Math.min(20, B.canCalma) / 100));
              sifa = atici.s.hp - oncekiAticiHp;
              this.kaptanSchemaYaz(atici.schema, atici.s);
            }

            let ozelEfekt = '';
            if (B.kiyametTetik && B.sid && !this.kiyametIslenen.has(B.sid)) {
              this.kiyametIslenen.add(B.sid);
              if (this.kiyametIslenen.size > 400) {
                const ilk = this.kiyametIslenen.values().next().value;
                if (ilk !== undefined) this.kiyametIslenen.delete(ilk);
              }
              ozelEfekt = 'kiyamet';
            } else if (B.yankiAtis) {
              ozelEfekt = 'yanki';
            }
            this.kaptanSchemaYaz(hOy.schema, hOy.s);
            this.aoiYayinla(B.px, B.pz, 'vurus', {
              hedefTip: 'oyuncu',
              hedefId: hOy.id,
              hedefAd: hOy.ad,
              saldiranId: atici.id,
              saldiranAd: atici.ad,
              hasar: gercek,
              kritik,
              yakinKritik: !!(kritik && B.yakinMenzil),
              kalkan: r === 2,
              muhimmat: muh,
              barutlu: !!B.barutlu,
              yeniHp: Math.max(0, Math.round(hOy.s.hp)),
              maxHp: Math.round(hOy.s.maxHp || 165),
              x: r2(B.px),
              z: r2(B.pz),
              sid: B.sid,
              kademeSv: B.kademeSv || 0,
              ozelEfekt,
              sifa: r3(sifa),
              moralCeza: saldiriMoral.cezaYuzde || savunmaMoral.cezaYuzde || 0,
              ...(firtina && { firtina: firtina.kac, firtinaEk: firtina.ek })
            }, [atici.id, hOy.id]);

            if (hOy.s.hp <= 0 && onceki > 0) {
              this.pvpOlumIsle(atici, hOy);
            }
            if (B.sarapnelSalvoHasar > 0 && B.sarapnelOran > 0) {
              this.sarapnelSicramaUygula(atici, B, 'oyuncu', hOy.id, hOy.s);
            }
            break;
          }
        }
      } else {
        // NPC mermisi: batan NPC'nin havadaki mermisi ASLA hasar vermez!
        const aticiNpc = this.npcById.get(B.aticiId);
        if (!aticiNpc || aticiNpc.s.hp <= 0 || aticiNpc.s.dead > 0) continue;
        const dmg = hasarSapma(B.hasar || AYAR.hasar);
        const muh = B.muhimmat || 'demir';
        let vurdu = false;

        if (aticiNpc.rakipNpcId) {
          const rakip = this.npcById.get(aticiNpc.rakipNpcId);
          if (rakip && rakip.s.hp > 0) {
            if (B.kilitli && B.hedefTip === 'npc' && B.hedefId === rakip.tanim.id) {
              if (B.vurur !== false) {
                B.px = rakip.s.x + clamp(B.sapX || 0, -1.3, 1.3);
                B.pz = rakip.s.z + clamp(B.sapZ || 0, -1.3, 1.3);
              } else {
                B.px = rakip.s.x + (B.sapX || 7);
                B.pz = rakip.s.z + (B.sapZ || 7);
              }
            }
            const onceki = rakip.s.hp;
            const r = isabet(rakip.s, B.px, B.pz, dmg, muh, 0, true, rakip.refakatSahibi ? B.aticiId : undefined);
            if (r) {
              vurdu = true;
              if (r === 1 && muh === 'alev' && rakip.s.hp > 0) rakip.s.yanmaKaynakId = B.aticiId;
              const gercek = Math.max(0, Math.round(onceki - rakip.s.hp));
              this.npcSchemaYaz(rakip.schema, rakip.s);
              this.aoiYayinla(B.px, B.pz, 'vurus', {
                hedefTip: 'npc',
                hedefId: rakip.tanim.id,
                saldiranTip: 'npc',
                saldiranId: B.aticiId,
                hasar: gercek,
                kritik: false,
                kalkan: r === 2,
                muhimmat: muh,
                yeniHp: Math.max(0, Math.round(rakip.s.hp)),
                maxHp: rakip.tanim.maxHp,
                x: r2(B.px),
                z: r2(B.pz)
              });
              if (rakip.s.hp <= 0 && onceki > 0) {
                // Aileler arası batırma hakimiyet skorunu günceller (geriye düşen taraf savaşı sertleştirir!)
                const kazananAile = aticiNpc.tanim.aileId;
                const kaybedenAile = rakip.tanim.aileId;
                const kurbanAd = rakip.tanim.ad;
                if (kazananAile && kaybedenAile && kazananAile !== kaybedenAile) {
                  const kKaz = this.kaleDurum.get(kazananAile);
                  const kKay = this.kaleDurum.get(kaybedenAile);
                  if (kKaz) kKaz.hakimiyet = clamp(kKaz.hakimiyet + 2, 0, 30);
                  if (kKay) kKay.hakimiyet = clamp(kKay.hakimiyet - 2, 0, 30);
                }
                this.npcBatti(rakip, null);
                this.npcZaferIsle(aticiNpc, kurbanAd, false);
              }
            }
          }
        }

        if (!vurdu) {
          // SV.6+ ve Boss NPC'lerin kilitli atışları hareket eden oyuncuyu takip eder → ıskalamaz!
          if (B.kilitli && B.hedefTip === 'oyuncu' && B.hedefId) {
            const hOy = this.oyuncuSim.get(B.hedefId);
            if (hOy && hOy.s.hp > 0 && !limanda(hOy.s.x, hOy.s.z)) {
              if (B.vurur !== false) {
                B.px = hOy.s.x + clamp(B.sapX || 0, -1.3, 1.3);
                B.pz = hOy.s.z + clamp(B.sapZ || 0, -1.3, 1.3);
              } else {
                B.px = hOy.s.x + (B.sapX || 7);
                B.pz = hOy.s.z + (B.sapZ || 7);
              }
            }
          }
          const yakinOyIds = this.oyuncuIzgara.yakinindakiler(B.px, B.pz, 22, this.tmpVurusSet);
          for (const oId of yakinOyIds) {
            const oy = this.oyuncuSim.get(oId);
            if (!oy || oy.s.hp <= 0 || limanda(oy.s.x, oy.s.z)) continue;
            if (aticiNpc.refakatSahibi && (B.hedefTip !== 'oyuncu' || B.hedefId !== oId)) continue; // refakatçi yalnız saldırganı vurur
            const onceki = oy.s.hp;
            const r = isabet(oy.s, B.px, B.pz, dmg, muh, 0, false, B.aticiId);
            if (!r) continue;
            if (r === 1 && muh === 'alev' && oy.s.hp > 0) oy.s.yanmaKaynakId = B.aticiId;
            const gercek = Math.max(0, Math.round(onceki - oy.s.hp));
            // Boss %20 Can Çalma fazı aktifse verdiği hasarın %20'sini can olarak çeker!
            if (aticiNpc.tanim.tip === 'boss' && (aticiNpc.s.bossCanCalmaSure || 0) > 0 && gercek > 0 && aticiNpc.s.hp > 0 && aticiNpc.s.hp < aticiNpc.s.maxHp) {
              const bossSifa = Math.max(1, Math.round(gercek * 0.20));
              aticiNpc.s.hp = Math.min(aticiNpc.s.maxHp, aticiNpc.s.hp + bossSifa);
              this.npcSchemaYaz(aticiNpc.schema, aticiNpc.s);
            }
            this.kaptanSchemaYaz(oy.schema, oy.s);
            this.aoiYayinla(B.px, B.pz, 'vurus', {
              hedefTip: 'oyuncu',
              hedefId: oy.id,
              saldiranTip: 'npc',
              saldiranId: B.aticiId,
              hasar: gercek,
              kritik: false,
              kalkan: r === 2,
              muhimmat: muh,
              yeniHp: Math.max(0, Math.round(oy.s.hp)),
              maxHp: Math.round(oy.s.maxHp || 100),
              x: r2(B.px),
              z: r2(B.pz)
            }, [oy.id]);
            if (oy.s.hp <= 0 && onceki > 0) {
              this.pvpSeriSifirla(oy);
              oy.hedef = null;
              oy.s.sh = 0; oy.s.yanmaSure = 0; oy.s.yanmaTik = 0; oy.s.yavasSure = 0; oy.s.yanmaKaynakId = ''; (oy.s as any).firtinaYuk = null;
              this.mermiVeYanmaTemizle('oyuncu', oy.id);
              this.aoiYayinla(oy.s.x, oy.s.z, 'batma', { hedefTip: 'oyuncu', hedefId: oy.id, ad: oy.ad, katilAd: aticiNpc.tanim.ad, katilSv: aticiNpc.tanim.sv, x: r2(oy.s.x), z: r2(oy.s.z) }, [oy.id]);
              this.npcZaferIsle(aticiNpc, oy.ad, true);
            }
            break;
          }
        }
      }
    }

    // 3) Sunucu-yetkili barut fıçıları (deniz mayınları)
    for (let i = this.ficilarSim.length - 1; i >= 0; i--) {
      const f = this.ficilarSim[i];
      f.omur -= dt;
      f.hazir = Math.max(0, f.hazir - dt);
      f.schema.hazir = r2(f.hazir);
      let patladi = false;
      if (f.hazir <= 0) {
        const sahipOy = this.oyuncuSim.get(f.sahipId);
        const fSk = sahipOy?.s?.sk || {};
        const fYaricap = AYAR.ficiYaricap * (fSk.ficiYaricapC || 1);
        const ficiNpcIds = this.npcIzgara.yakinindakiler(f.x, f.z, fYaricap + 16, this.tmpNpcVurusSet);
        for (const nid of ficiNpcIds) {
          const n = this.npcById.get(nid);
          if (!n || (sahipOy && this.dostRefakatMi(n, sahipOy))) continue;
          if (n.s.hp > 0 && Math.hypot(n.s.x - f.x, n.s.z - f.z) < fYaricap + (n.tanim.tip === 'boss' ? 4 : 0)) {
            patladi = true;
            const onceki = n.s.hp;
            const bazFici = Math.min(95, AYAR.ficiHasar + Math.round((n.tanim.maxHp || 100) * (AYAR.ficiYuzdeHp || 0.08)));
            const dmg = hasarSapma(bazFici);
            const bitti = hasarVer(n.s, dmg);
            if (sahipOy && n.s.tip === 'kule') this.adaKuleVuruldu(sahipOy);
            if (fSk.ficiYavasSure > 0) n.s.yavasSure = Math.max(n.s.yavasSure || 0, fSk.ficiYavasSure);
            n.s.saldiriSure = Math.max(n.s.saldiriSure || 0, 22);
            n.s.wt = 0;
            n.vuranlar.add(f.sahipId);
            n.sonOyuncuVurusMs = Date.now();
            n.sonOyuncuVuranId = f.sahipId;
            this.aileYardimCagir(n, f.sahipId);
            this.npcSchemaYaz(n.schema, n.s);
            this.aoiYayinla(n.s.x, n.s.z, 'vurus', {
              hedefTip: 'npc', hedefId: n.tanim.id, saldiranId: f.sahipId,
              hasar: dmg, kritik: false, mayin: true, kalkan: false, muhimmat: 'demir',
              yeniHp: Math.max(0, Math.round(n.s.hp)), maxHp: n.tanim.maxHp,
              x: r2(n.s.x), z: r2(n.s.z)
            }, [f.sahipId]);
            if (bitti && onceki > 0) this.npcBatti(n, f.sahipId);
          }
        }
        const ficiOyIds = this.oyuncuIzgara.yakinindakiler(f.x, f.z, fYaricap + 12, this.tmpVurusSet);
        for (const hId of ficiOyIds) {
          const hOy = this.oyuncuSim.get(hId);
          if (!hOy || hOy.id === f.sahipId || hOy.s.hp <= 0 || this.oyuncuLimanKorumadaMi(hOy)) continue;
          if (this.dostOyuncuMu(sahipOy, hOy)) continue;
          if (Math.hypot(hOy.s.x - f.x, hOy.s.z - f.z) < fYaricap) {
            patladi = true;
            if (sahipOy) this.pvpSaldiriKaydet(sahipOy, hOy);
            const onceki = hOy.s.hp;
            const bazFici = AYAR.ficiHasar + Math.round((hOy.s.maxHp || 750) * (AYAR.ficiYuzdeHp || 0.08));
            const dmg = hasarSapma(bazFici);
            const bitti = hasarVer(hOy.s, dmg);
            if (sahipOy) this.kanSay(sahipOy, hOy, onceki - Math.max(0, hOy.s.hp));
            hOy.s.sonHasarSure = 0;
            hOy.benZorla = true;
            if (fSk.ficiYavasSure > 0) hOy.s.yavasSure = Math.max(hOy.s.yavasSure || 0, fSk.ficiYavasSure);
            this.kaptanSchemaYaz(hOy.schema, hOy.s);
            this.aoiYayinla(hOy.s.x, hOy.s.z, 'vurus', {
              hedefTip: 'oyuncu', hedefId: hOy.id, hedefAd: hOy.ad,
              saldiranId: f.sahipId, saldiranAd: sahipOy?.ad || 'Kaptan',
              hasar: dmg, kritik: false, mayin: true, kalkan: false, muhimmat: 'demir',
              yeniHp: Math.max(0, Math.round(hOy.s.hp)), maxHp: Math.round(hOy.s.maxHp || 165),
              x: r2(hOy.s.x), z: r2(hOy.s.z)
            }, [f.sahipId, hOy.id]);
            if (bitti && onceki > 0) {
              if (sahipOy) this.pvpOlumIsle(sahipOy, hOy);
              else this.pvpSeriSifirla(hOy);
            }
          }
        }
      }
      if (patladi || f.omur <= 0) {
        if (patladi) this.aoiYayinla(f.x, f.z, 'fici_patla', { id: f.id, x: r2(f.x), z: r2(f.z) }, [f.sahipId]);
        this.ficilarSim.splice(i, 1);
        this.state.ficilar.delete(f.id);
      }
    }

    // 4) Ortak NPC yapay zekâsı ve atışları (yalnız hâlâ canlı olan NPC'ler hareket & ateş eder!)
    const canliKalan = canliOyuncular.filter(o => o.s.hp > 0);
    const acikDeniz = canliKalan.filter(o => !limanda(o.s.x, o.s.z));
    const adaylar = acikDeniz.length ? acikDeniz : canliKalan;

    const adimMs = Date.now();
    for (let i = this.npcSim.length - 1; i >= 0; i--) {
      const n = this.npcSim[i];
      if (n.refakatSahibi && n.s.hp <= 0 && n.s.dead >= 5.5) this.refakatSil(n);
    }
    for (const n of this.npcSim) {
      if (n.refakatSahibi) {
        this.refakatNpcAdim(n, dt);
        this.npcSchemaYaz(n.schema, n.s);
        continue;
      }
      let hedefO: any = REFERANS_MERKEZ;
      let hedefTip = 'oyuncu';
      let hedefId = '';
      let enD = 1e9;

      const rakipNpc = n.rakipNpcId ? this.npcById.get(n.rakipNpcId) : null;
      const saldiranOy = oyuncuMesgul(n, adimMs) && n.sonOyuncuVuranId ? this.oyuncuSim.get(n.sonOyuncuVuranId) : undefined;
      const saldiranAktif = !!(saldiranOy && saldiranOy.s.hp > 0 && !limanda(saldiranOy.s.x, saldiranOy.s.z) && Math.hypot(saldiranOy.s.x - n.s.x, saldiranOy.s.z - n.s.z) < (n.s.tip === 'savunma' ? SAVUNMA_TAKIP : 240));
      let enYakinOy: OyuncuSim | null = null;
      let enYakinOyD = 1e9;
      const yakinAdayIds = this.oyuncuIzgara.yakinindakiler(n.s.x, n.s.z, 320, this.tmpNpcVurusSet);
      for (const oid of yakinAdayIds) {
        const oy = this.oyuncuSim.get(oid);
        if (!oy || oy.s.hp <= 0) continue;
        if (acikDeniz.length && limanda(oy.s.x, oy.s.z)) continue;
        const d = Math.hypot(oy.s.x - n.s.x, oy.s.z - n.s.z);
        if (d < enYakinOyD) { enYakinOyD = d; enYakinOy = oy; }
      }
      if (!enYakinOy) {
        for (const oy of adaylar) {
          const d = Math.hypot(oy.s.x - n.s.x, oy.s.z - n.s.z);
          if (d < enYakinOyD) { enYakinOyD = d; enYakinOy = oy; }
        }
      }
      const rakipD = rakipNpc && rakipNpc.s.hp > 0 ? Math.hypot(rakipNpc.s.x - n.s.x, rakipNpc.s.z - n.s.z) : 1e9;
      // Rakip NPC uzaktayken dibinde açık deniz oyuncusu varsa NPC dönüp oyalanmadan yakındaki tehdide ateş eder
      const yakinOyOncelik = !!(enYakinOy && !limanda(enYakinOy.s.x, enYakinOy.s.z) && enYakinOyD < 96 && rakipD > 115);
      const rakipAktif = !saldiranAktif && !yakinOyOncelik && !!(rakipNpc && rakipNpc.s.hp > 0 && !oyuncuMesgul(n, adimMs));
      // Dövüş bitti: yardımcı oyuncuyu bırakır, kendi sularına döner (Unutulmuşların Adası dışında bunu yapan başka adım yok)
      if (n.destekTip === 'oyuncu' && !(n.s.saldiriSure > 0)) this.destekBirak(n);
      const destekOy = !saldiranAktif && !rakipAktif && n.destekTip === 'oyuncu' && n.destekHedefId ? this.oyuncuSim.get(n.destekHedefId) : undefined;
      const destekAktif = !!(destekOy && destekOy.s.hp > 0 && !limanda(destekOy.s.x, destekOy.s.z));
      if (n.s.savunmaModu) {
        // Savunma modu (Santorini): yalnız kendisine sıkan çevrimiçi oyuncuyla savaşır; sıkmayan oyunculara saldırmaz
        let vuranOy: OyuncuSim | null = null;
        let vuranD = 1e9;
        if (saldiranAktif && saldiranOy) {
          vuranOy = saldiranOy;
          vuranD = Math.hypot(saldiranOy.s.x - n.s.x, saldiranOy.s.z - n.s.z);
        } else if (destekAktif && destekOy && n.s.dayanisma) {
          vuranOy = destekOy;
          vuranD = Math.hypot(destekOy.s.x - n.s.x, destekOy.s.z - n.s.z);
        } else if ((n.s.saldiriSure || 0) > 0 && (n.vuranlar.size > 0 || n.yardimOyId)) {
          for (const oy of adaylar) {
            if (!n.vuranlar.has(oy.id) && n.yardimOyId !== oy.id) continue;
            const d = Math.hypot(oy.s.x - n.s.x, oy.s.z - n.s.z);
            if (d < 240 && d < vuranD) { vuranD = d; vuranOy = oy; }
          }
        }
        if (vuranOy) {
          n.s.rakipKilit = true;
          n.s.ateskesHedef = false;
          hedefO = vuranOy.s;
          hedefTip = 'oyuncu';
          hedefId = vuranOy.id;
          enD = vuranD;
        } else {
          n.s.rakipKilit = false;
          n.s.ateskesHedef = true;
        }
      } else {
        n.s.rakipKilit = saldiranAktif || rakipAktif || destekAktif;
        if (enYakinOy) {
          n.s.ateskesHedef = !aileNpcAtesAcabilirMi(n.tanim.aileId || '', (enYakinOy as any).aileItibar, n.s.saldiriSure || 0);
        } else {
          n.s.ateskesHedef = false;
        }
        if (saldiranAktif && saldiranOy) {
          n.s.ateskesHedef = false;
          hedefO = saldiranOy.s;
          hedefTip = 'oyuncu';
          hedefId = saldiranOy.id;
          enD = Math.hypot(saldiranOy.s.x - n.s.x, saldiranOy.s.z - n.s.z);
        } else if (rakipAktif && rakipNpc) {
          n.s.ateskesHedef = false;
          hedefO = rakipNpc.s;
          hedefTip = 'npc';
          hedefId = rakipNpc.tanim.id;
          enD = rakipD;
        } else if (destekAktif && destekOy) {
          n.s.ateskesHedef = false;
          hedefO = destekOy.s;
          hedefTip = 'oyuncu';
          hedefId = destekOy.id;
          enD = Math.hypot(destekOy.s.x - n.s.x, destekOy.s.z - n.s.z);
        } else if (enYakinOy) {
          enD = enYakinOyD;
          hedefO = enYakinOy.s;
          hedefTip = 'oyuncu';
          hedefId = enYakinOy.id;
        }
      }

      const oncekiHp = n.s.hp;
      n.s.goz = enYakinOy ? enYakinOy.s : null; // kaptan yaklaşan gemiyi görür (shared/npcAkil.js)
      const atis = dusmanAdim(n.s, hedefO, dt, Math.random, this.npcSim);
      if (n.tanim.tip === 'boss' && n.s.bossFazTetik) {
        const yuzde = n.s.bossFazTetik;
        n.s.bossFazTetik = 0;
        this.broadcast('kuzey_olay', {
          tip: 'boss_can_calma',
          mesaj: `🩸 ${n.tanim.ad.toLocaleUpperCase('tr-TR')} %${yuzde} CANA İNDİ — 30 SN BOYUNCA %20 CAN ÇALMA AKTİF!`
        });
      }
      if (n.s.sonYanma > 0 && oncekiHp > 0) {
        this.aoiYayinla(n.s.x, n.s.z, 'vurus', {
          hedefTip: 'npc',
          hedefId: n.tanim.id,
          saldiranId: null,
          hasar: n.s.sonYanma,
          kritik: false,
          yanma: true,
          kalkan: false,
          muhimmat: 'alev',
          yeniHp: Math.max(0, Math.round(n.s.hp)),
          maxHp: n.tanim.maxHp,
          x: r2(n.s.x),
          z: r2(n.s.z)
        });
        if (n.s.hp <= 0) {
          const katilNpc = n.s.yanmaKaynakId ? this.npcById.get(n.s.yanmaKaynakId) : null;
          const kurbanAd = n.tanim.ad;
          this.npcBatti(n, n.sonOyuncuVuranId || null);
          if (katilNpc && katilNpc.s.hp > 0 && katilNpc.tanim.aileId !== n.tanim.aileId) {
            this.npcZaferIsle(katilNpc, kurbanAd, false);
          }
        }
      }
      if (n.s.dirildi) {
        n.s.dirildi = false;
        n.vuranlar.clear();
        this.npcRutbeSifirla(n);
      }
      n.nisanId = hedefTip === 'oyuncu' && (n.s.fitil || 0) > 0 && n.s.fitil <= AYAR.fitilSure ? hedefId : '';
      if (n.s.hp > 0 && atis && atis.length && hedefId) this.npcAtisYayinla(n, atis, hedefTip, hedefId);
      this.npcSchemaYaz(n.schema, n.s);
    }

    // 4b) Doğal Gemi-Gemi Çarpışma Kaçınması, İttirme Koruması & Karşılıklı Çarpışma Hasarı (Zero-GC!)
    this.tmpNpcStates.length = 0;
    for (let i = 0; i < this.npcSim.length; i++) this.tmpNpcStates.push(this.npcSim[i].s);
    this.tmpOyStates.length = 0;
    for (let i = 0; i < canliKalan.length; i++) {
      if (!(canliKalan[i].s as any).baskinda) this.tmpOyStates.push(canliKalan[i].s);
    }
    gemiAyirAdim(this.tmpNpcStates, this.tmpOyStates, dt, this.tmpCarpismalar);
    for (const n of this.npcSim) {
      if (n.s.hp > 0) {
        this.npcIzgara.guncelle(n.tanim.id, n.s.x, n.s.z);
        this.npcSchemaYaz(n.schema, n.s);
      }
    }
    for (const oy of canliKalan) {
      if (oy.s.hp > 0) {
        this.oyuncuIzgara.guncelle(oy.id, oy.s.x, oy.s.z);
        this.kaptanSchemaYaz(oy.schema, oy.s);
      }
    }
    // Çarpışma sırasında her iki taraf azaltılmış (-%80) hasar verir: mevcut canın %1.6–%2.4'ü, tavan %5 maxHp (çift başına 2.2 sn bekleme)
    for (let ci = 0; ci < this.tmpCarpismalar.length; ci++) {
      const c = this.tmpCarpismalar[ci];
      if (c.aTip === 'oyuncu' && c.bTip === 'oyuncu') {
        const oyA = canliKalan[c.aIdx], oyB = canliKalan[c.bIdx];
        if (!oyA || !oyB || oyA.s.hp <= 0 || oyB.s.hp <= 0) continue;
        if (this.dostOyuncuMu(oyA, oyB)) continue;
        const anahtar = oyA.id < oyB.id ? `o:${oyA.id}|${oyB.id}` : `o:${oyB.id}|${oyA.id}`;
        if (adimMs - (this.carpismaCd.get(anahtar) || 0) < 2200) continue;
        this.carpismaCd.set(anahtar, adimMs);
        const oncekiA = oyA.s.hp, oncekiB = oyB.s.hp;
        const dmgAtoB = Math.max(1, Math.min(Math.round((oyB.s.maxHp || 165) * 0.05), Math.round(oncekiA * (0.016 + Math.random() * 0.008))));
        const dmgBtoA = Math.max(1, Math.min(Math.round((oyA.s.maxHp || 165) * 0.05), Math.round(oncekiB * (0.016 + Math.random() * 0.008))));
        const battiB = hasarVer(oyB.s, dmgAtoB);
        const battiA = hasarVer(oyA.s, dmgBtoA);
        this.kanSay(oyA, oyB, oncekiB - Math.max(0, oyB.s.hp));
        this.kanSay(oyB, oyA, oncekiA - Math.max(0, oyA.s.hp));
        oyA.s.sonHasarSure = 0; oyB.s.sonHasarSure = 0;
        this.kaptanSchemaYaz(oyA.schema, oyA.s);
        this.kaptanSchemaYaz(oyB.schema, oyB.s);
        this.aoiYayinla(oyB.s.x, oyB.s.z, 'vurus', {
          hedefTip: 'oyuncu', hedefId: oyB.id, hedefAd: oyB.ad, saldiranId: oyA.id, saldiranAd: oyA.ad,
          hasar: dmgAtoB, kritik: false, carpisma: true, kalkan: false, muhimmat: 'demir',
          yeniHp: Math.max(0, Math.round(oyB.s.hp)), maxHp: Math.round(oyB.s.maxHp || 165),
          x: r2(oyB.s.x), z: r2(oyB.s.z)
        }, [oyA.id, oyB.id]);
        this.aoiYayinla(oyA.s.x, oyA.s.z, 'vurus', {
          hedefTip: 'oyuncu', hedefId: oyA.id, hedefAd: oyA.ad, saldiranId: oyB.id, saldiranAd: oyB.ad,
          hasar: dmgBtoA, kritik: false, carpisma: true, kalkan: false, muhimmat: 'demir',
          yeniHp: Math.max(0, Math.round(oyA.s.hp)), maxHp: Math.round(oyA.s.maxHp || 165),
          x: r2(oyA.s.x), z: r2(oyA.s.z)
        }, [oyA.id, oyB.id]);
        if (battiB && oncekiB > 0) this.pvpOlumIsle(oyA, oyB);
        if (battiA && oncekiA > 0) this.pvpOlumIsle(oyB, oyA);
      } else if (c.aTip === 'npc' && c.bTip === 'oyuncu') {
        const n = this.npcSim[c.aIdx], oy = canliKalan[c.bIdx];
        if (!n || !oy || n.s.hp <= 0 || oy.s.hp <= 0 || this.dostRefakatMi(n, oy)) continue;
        const anahtar = `n:${n.tanim.id}|${oy.id}`;
        if (adimMs - (this.carpismaCd.get(anahtar) || 0) < 2200) continue;
        this.carpismaCd.set(anahtar, adimMs);
        const oncekiN = n.s.hp, oncekiO = oy.s.hp;
        const dmgOtoN = Math.max(1, Math.min(Math.round((n.tanim.maxHp || 120) * 0.05), Math.round(oncekiO * (0.016 + Math.random() * 0.008))));
        const dmgNtoO = Math.max(1, Math.min(Math.round((oy.s.maxHp || 165) * 0.05), Math.round(oncekiN * (0.016 + Math.random() * 0.008))));
        const battiN = hasarVer(n.s, dmgOtoN);
        const battiO = hasarVer(oy.s, dmgNtoO);
        // Savunmadaki gemiye ancak oyuncu yürürken bindirirse saldırı sayılır; takip sürerken ya da duran oyuncuya
        // geminin kendisi sürtünürse sayılmaz (yoksa takip hiç bitmez)
        const surtunme = !!n.s.savunmaModu && ((n.s.saldiriSure || 0) > 0 || Math.abs(oy.s.v || 0) < 2);
        n.s.wt = 0; n.vuranlar.add(oy.id); n.sonOyuncuVurusMs = adimMs; n.sonOyuncuVuranId = oy.id;
        if (!surtunme) {
          n.s.saldiriSure = Math.max(n.s.saldiriSure || 0, 22);
          this.aileYardimCagir(n, oy.id);
        }
        if ((n.s.cd || 0) > 0.35) n.s.cd = 0.35;
        oy.s.sonHasarSure = 0;
        this.npcSchemaYaz(n.schema, n.s);
        this.kaptanSchemaYaz(oy.schema, oy.s);
        this.aoiYayinla(n.s.x, n.s.z, 'vurus', {
          hedefTip: 'npc', hedefId: n.tanim.id, saldiranId: oy.id, saldiranAd: oy.ad,
          hasar: dmgOtoN, kritik: false, carpisma: true, kalkan: false, muhimmat: 'demir',
          yeniHp: Math.max(0, Math.round(n.s.hp)), maxHp: n.tanim.maxHp,
          x: r2(n.s.x), z: r2(n.s.z)
        }, [oy.id]);
        this.aoiYayinla(oy.s.x, oy.s.z, 'vurus', {
          hedefTip: 'oyuncu', hedefId: oy.id, hedefAd: oy.ad, saldiranId: n.tanim.id, saldiranAd: n.tanim.ad,
          hasar: dmgNtoO, kritik: false, carpisma: true, kalkan: false, muhimmat: 'demir',
          yeniHp: Math.max(0, Math.round(oy.s.hp)), maxHp: Math.round(oy.s.maxHp || 165),
          x: r2(oy.s.x), z: r2(oy.s.z)
        }, [oy.id]);
        if (battiN && oncekiN > 0) this.npcBatti(n, oy.id);
        if (battiO && oncekiO > 0) {
          this.pvpSeriSifirla(oy);
          oy.s.sh = 0; oy.s.yanmaSure = 0; oy.s.yanmaTik = 0; oy.s.yavasSure = 0; oy.s.yanmaKaynakId = ''; (oy.s as any).firtinaYuk = null;
          this.mermiVeYanmaTemizle('oyuncu', oy.id);
          this.aoiYayinla(oy.s.x, oy.s.z, 'batma', { hedefTip: 'oyuncu', hedefId: oy.id, ad: oy.ad, katilAd: n.tanim.ad, katilSv: n.tanim.sv, x: r2(oy.s.x), z: r2(oy.s.z) }, [oy.id]);
          if (n.s.hp > 0) this.npcZaferIsle(n, oy.ad, true);
        }
      }
    }
    if (this.carpismaCd.size > 120 && (this.tickSayac & 63) === 0) {
      for (const [k, tMs] of this.carpismaCd) if (adimMs - tMs > 10000) this.carpismaCd.delete(k);
    }

    // 5) Yüzen ganimet sandıkları toplama ve ömür
    for (let i = this.sandikSim.length - 1; i >= 0; i--) {
      const sd = this.sandikSim[i];
      sd.omur -= dt;
      let toplayan: OyuncuSim | null = null;
      for (const oy of canliOyuncular) {
        const cap = oy.s.sk?.sandikYaricap || 13.5;
        if (Math.hypot(oy.s.x - sd.x, oy.s.z - sd.z) < cap) {
          toplayan = oy;
          break;
        }
      }
      if (toplayan) {
        this.sandikSim.splice(i, 1);
        this.state.sandiklar.delete(sd.id);
        const odulluler = new Set<string>();
        let grupBol = 1;
        if (toplayan.grupId && this.gruplar.has(toplayan.grupId)) {
          const uyeler = [...this.gruplar.get(toplayan.grupId)!].filter(uid => this.oyuncuSim.has(uid));
          grupBol = Math.max(1, uyeler.length);
          for (const uid of uyeler) odulluler.add(uid);
        } else {
          odulluler.add(toplayan.id);
        }
        const payAltin = Math.max(1, Math.round(sd.altin / grupBol));
        const payGulle = Math.max(2, Math.round((sd.gulle || 12) / grupBol));
        const payXp = Math.max(1, Math.round(sd.xp / grupBol));
        const payInciBaz = sd.inci > 0 ? Math.floor(sd.inci / grupBol) : 0;
        let kalanInci = sd.inci > 0 ? (sd.inci - payInciBaz * grupBol) : 0;

        for (const oid of odulluler) {
          const k = this.oyuncuSim.get(oid);
          if (!k) continue;
          const kisiInci = payInciBaz + (kalanInci > 0 ? 1 : 0);
          if (kalanInci > 0) kalanInci--;
          const kOz = k.s.oz;
          k.client.send('sandik_odul', {
            id: sd.id,
            altin: ozellikKazancUygula(payAltin, kOz?.altinYuzde || 0),
            inci: ozellikKazancUygula(kisiInci, (kOz?.inciXpYuzde || 0) + (kOz?.inciYuzde || 0)),
            gulle: payGulle,
            xp: ozellikKazancUygula(payXp, (kOz?.inciXpYuzde || 0) + (kOz?.xpYuzde || 0)),
            npcTip: sd.npcTip,
            toplayanAd: toplayan.ad,
            grupUyeSayisi: grupBol > 1 ? grupBol : 0
          });
        }
        continue;
      }
      if (sd.omur <= 0) {
        this.sandikSim.splice(i, 1);
        this.state.sandiklar.delete(sd.id);
      }
    }


    // 6) Uzamsal Izgara AOI 20Hz Senkronu + 2 Hz Boss Hasar Şema Flaşlama + 1 Hz Kervan Refakat Takibi
    if (this.tickSayac % 10 === 0) this.bossHasarSchemaSenkron();
    if (this.tickSayac % 20 === 0) this.kervanRefakatAdim();
    this.aoiSenkronla();
  }

  private kervanSozlesmeBatir(tAnahtar: string, katilBilgi: any = null) {
    const sz = DenizOdasi.kervanSozlesmeleri.get(tAnahtar);
    if (!sz) return;
    DenizOdasi.kervanSozlesmeleri.delete(tAnahtar);
    for (const m of sz.muhafizlar.values()) {
      const bul = DenizOdasi.oyuncuBulAnahtarla(m.anahtar);
      if (bul) {
        bul.oy.schema.refakatTuccarNo = '';
        const hsp = oyuncuMuhafizHesapla({
          teminat: sz.teminat,
          brutKar: sz.brutKar,
          inciOdul: sz.inciOdul,
          itibarOdul: sz.itibarOdul,
          istenenPay: m.payYuzde
        });
        bul.oy.client.send('kervan_muhafiz_kayip', {
          tuccarAd: sz.tuccarAd,
          kefaletAltin: m.kefaletAltin,
          itibarKaybi: hsp.batistaItibarKaybi,
          ...(katilBilgi || {})
        });
      }
    }
  }

  private kervanRefakatAdim() {
    for (const [tAnahtar, sz] of DenizOdasi.kervanSozlesmeleri) {
      if (sz.haritaId !== this.haritaId) continue;
      const tBul = DenizOdasi.oyuncuBulAnahtarla(tAnahtar);
      if (!tBul) {
        if (Date.now() - sz.baslangicMs > 180000) DenizOdasi.kervanSozlesmeleri.delete(tAnahtar);
        continue;
      }
      const tuccar = tBul.oy;
      for (const [mAnahtar, m] of sz.muhafizlar) {
        const mBul = DenizOdasi.oyuncuBulAnahtarla(mAnahtar);
        if (!mBul) continue;
        if (mBul.oy.s.hp <= 0) {
          m.fedakarBatti = true;
          continue;
        }
        m.toplamSn++;
        if (mBul.oda.haritaId === tBul.oda.haritaId) {
          m.ayriHaritaSn = 0;
          const dist = Math.round(Math.hypot(mBul.oy.s.x - tuccar.s.x, mBul.oy.s.z - tuccar.s.z));
          if (dist <= MUHAFIZ_MESAFE_M) m.yakinSn++;
          mBul.oy.client.send('kervan_muhafiz_durum', {
            mesafeMetin: `${dist} m · %${Math.round((m.yakinSn / Math.max(1, m.toplamSn)) * 100)} Yakın`
          });
        } else {
          m.ayriHaritaSn++;
          const kalan = Math.max(0, MUHAFIZ_HARITA_GECIS_SN - m.ayriHaritaSn);
          mBul.oy.client.send('kervan_muhafiz_durum', {
            mesafeMetin: `${DENIZ_ADI[tBul.oda.haritaId] || 'Diğer Deniz'} (${kalan}s)`
          });
          if (m.ayriHaritaSn > MUHAFIZ_HARITA_GECIS_SN) {
            sz.muhafizlar.delete(mAnahtar);
            mBul.oy.schema.refakatTuccarNo = '';
            mBul.oy.client.send('kervan_muhafiz_iade', { kefaletIade: Math.round(m.kefaletAltin * 0.5) });
          }
        }
      }
    }
  }

  // ---- Map 2 (Donmuş Kuzey Fiyordu): Ayrı Agresif Serbest NPC Sistemi (10+2+2+2+2 = 18 NPC, liman korumasız!) ----
  private kuzeyNpcEkle(tanim: any, evX: number, evZ: number, minR: number, maxR: number, aci: number, gecici = false) {
    const dx = Number.isFinite(tanim.dogusX) ? tanim.dogusX : Math.max(-(HARITA_YARI - 50), Math.min(HARITA_YARI - 50, evX + Math.cos(aci) * (minR + 18)));
    const dz = Number.isFinite(tanim.dogusZ) ? tanim.dogusZ : Math.max(-(HARITA_YARI - 50), Math.min(HARITA_YARI - 50, evZ + Math.sin(aci) * (minR + 18)));
    const s = yeniGemi({
      ph: aci,
      sv: tanim.sv,
      tip: tanim.tip,
      maxHp: tanim.maxHp,
      zirh: tanim.zirh || 0,
      bazHasar: tanim.bazHasar,
      hp: tanim.maxHp,
      gemiOlcek: tanim.olcek,
      muhimmat: tanim.muhimmat || 'demir',
      aileId: tanim.tip === 'kule' || tanim.tip === 'savunma' ? '' : tanim.aileId || 'kuzey_filo',
      kademe: tanim.kademe || 1,
      serbestGez: tanim.serbestGez !== false,
      dogalSeyir: !!tanim.dogalSeyir,
      akil: tanim.akil,
      dayanisma: !!tanim.dayanisma,
      yerinde: !!tanim.yerinde,
      agresifGorus: tanim.agresifGorus || 165,
      hizCarpani: Number.isFinite(tanim.hizCarpani) ? tanim.hizCarpani : 1,
      savunmaModu: !!tanim.savunmaModu,
      cift: tanim.cift || 0,
      ciftOnder: !!tanim.ciftOnder,
      vurKac: !!tanim.vurKac,
      yardim: tanim.yardim,
      yardimGecikme: tanim.yardimGecikme,
      rota: tanim.rota,
      saf: tanim.saf,
      seyirHiz: tanim.seyirHiz,
      esUzak: tanim.esUzak,
      ortakSalvo: tanim.ortakSalvo,
      gizliDogus: !!tanim.gizliDogus,
      kusakTip: tanim.kusakTip,
      kusakMerkezX: tanim.kusakMerkezX,
      kusakMerkezZ: tanim.kusakMerkezZ,
      kusakMinR: tanim.kusakMinR,
      kusakMaxR: tanim.kusakMaxR,
      kusakKenarMin: tanim.kusakKenarMin,
      kusakKenarMax: tanim.kusakKenarMax,
      bolgeX: tanim.bolgeX,
      bolgeZ: tanim.bolgeZ,
      bolgeR: tanim.bolgeR,
      bolgeOran: tanim.bolgeOran,
      yenidenSn: tanim.yenidenSn || 0,
      dalisSureSn: tanim.dalisSureSn || 0,
      dogusX: dx, dogusZ: dz, dogusMinR: tanim.dogusMinR || 10, dogusMaxR: tanim.dogusMaxR || 26
    });
    dusmanYerlestir(s, REFERANS_MERKEZ, true);
    const schema = new NpcSchema();
    schema.id = tanim.id;
    schema.ad = tanim.ad;
    schema.tip = tanim.tip;
    schema.maxHp = tanim.maxHp;
    schema.aileId = tanim.tip === 'kule' || tanim.tip === 'savunma' ? '' : tanim.aileId || 'kuzey_filo';
    schema.kademe = tanim.kademe || 1;
    schema.sv = tanim.sv;
    schema.olcek = tanim.olcek;
    this.state.npcler.set(tanim.id, schema);
    const nSim: NpcSim = {
      tanim: { ...tanim, gecici },
      s, schema,
      vuranlar: new Set<string>(),
      sonImza: '',
      paket: [tanim.id, r2(s.x), r2(s.z), r3(s.h), r2(s.v), Math.max(0, Math.round(s.hp)), 0, 0, 0],
      degisti: true, gecici, catismaId: '', rakipNpcId: '', olusturmaMs: Date.now(), sonSeslenMs: 0,
      baslangicKademe: tanim.kademe || 1, zafer: 0, rutbe: 0
    };
    this.npcSim.push(nSim);
    this.npcById.set(tanim.id, nSim);
    this.npcIzgara.guncelle(tanim.id, s.x, s.z);
    return nSim;
  }

  private haritaDevriyeKur(hid: string, yalnizKule = false) {
    const tanimlar = haritaNpcTanimlari(hid).filter((t: any) => !t.offlineOnly && t.tip !== 'boss' && (!yalnizKule || t.tip === 'kule'));
    tanimlar.forEach((t: any, idx: number) => {
      const id = `${t.id}_${this.npcSeq++}`;
      this.kuzeyNpcEkle({ ...t, id }, t.dogusX || 0, t.dogusZ || 0, 40, 220, idx * 1.15, false);
    });
  }

  private ruhOlayAdim() {
    // 110 sn savaşsız kalan B1 Abis Hayaletleri karanlık abise dalarak başka bir koya yer değiştirir!
    for (const n of this.npcSim) {
      const s = n.s;
      if (s.hp <= 0 || n.tanim.aileId !== 'ruh_filo' || n.tanim.kademe !== 1) continue;
      const dalisLim = s.dalisSureSn || RUH_DOGUS_AYAR.b1DalisSureSn;
      if (!dalisLim) continue;
      if ((s.saldiriSure || 0) > 0 || n.vuranlar.size > 0) {
        s.ruhBosSure = 0;
        continue;
      }
      s.ruhBosSure = (s.ruhBosSure || 0) + 1;
      if (s.ruhBosSure >= dalisLim) {
        s.ruhBosSure = 0;
        this.aoiYayinla(s.x, s.z, 'npc_daldi', { id: n.tanim.id, x: r2(s.x), z: r2(s.z), kademe: 1 });
        s.hp = 0;
        s.dead = Math.max(0, (s.yenidenSn || RUH_DOGUS_AYAR.b1YenidenSn) - 8); // 8 sn sonra yeni koyda 3D uçurumla uyanır!
      }
    }
  }

  private ruhBossCagir(tetikleyenAd: string | null) {
    const eski = this.npcById.get(RUH_BOSS_REF.id);
    if (eski && eski.s.hp > 0) return false;
    if (eski) {
      this.npcSim = this.npcSim.filter(n => n.tanim.id !== eski.tanim.id);
      this.npcById.delete(eski.tanim.id);
      this.state.npcler.delete(eski.tanim.id);
    }
    this.state.bossSayac = 0;
    for (const oy of this.oyuncuSim.values()) {
      oy.bossHasar = 0;
      oy.schema.bossHasar = 0;
    }
    const rb = RUH_BOSS_REF;
    const rx = 5, rz = 45;
    const bossSim = this.kuzeyNpcEkle({
      id: rb.id, sv: rb.sv, ad: rb.ad, tip: 'boss', stilId: rb.stilId,
      maxHp: rb.maxHp, zirh: rb.zirh, bazHasar: rb.bazHasar, olcek: rb.olcek,
      altin: rb.altin, xp: rb.xp, inci: rb.inci, inciKademe: 'amiral',
      ruhKristalMin: rb.ruhKristalMin, ruhKristalMax: rb.ruhKristalMax,
      gulleIkmal: rb.gulleIkmal, aileId: 'ruh_filo', kademe: 2, muhimmat: 'ruh',
      serbestGez: true, agresifGorus: 260, bolgeX: rx, bolgeZ: rz, bolgeR: 360,
      dogusX: rx, dogusZ: rz
    }, rx, rz, 25, 140, Math.random() * Math.PI * 2, true);
    this.aoiYayinla(bossSim.s.x, bossSim.s.z, 'npc_dogdu', {
      id: rb.id, ad: rb.ad, aileId: 'ruh_filo', kademe: 2,
      x: r2(bossSim.s.x), z: r2(bossSim.s.z), renk: 0x9638ff, olcek: rb.olcek, catisma: false
    });
    this.broadcast('boss_geldi', {
      bossSayac: 0,
      npcId: rb.id,
      mesaj: tetikleyenAd
        ? `💎 ${tetikleyenAd}, SV.${rb.sv} ${rb.ad.toLocaleUpperCase('tr-TR')}'NI UYANDIRDI! (${rb.maxHp.toLocaleString('tr-TR')} HP · ${rb.ruhKristalMin}–${rb.ruhKristalMax} Ruh Kristali!)`
        : `💎 30/30 SAF RUH! SV.${rb.sv} ${rb.ad.toLocaleUpperCase('tr-TR')} ABİS UÇURUMUNDAN UYANDI! (${rb.maxHp.toLocaleString('tr-TR')} HP · ${rb.ruhKristalMin}–${rb.ruhKristalMax} Ruh Kristali!)`
    });
    return true;
  }

  private kuzeyDevriyeKur() {
    this.haritaDevriyeKur('map2');
  }

  private tipiBaslat(sureSn = 75) {
    this.tipiKalan = sureSn;
    this.tipiSayac = 360;
    this.state.tipiAktif = true;
    this.broadcast('kuzey_olay', {
      tip: 'tipi_basla',
      sure: sureSn,
      mesaj: '🌨️ TİPİ BASTIRDI! Görüş halkası daraldı, pusula sis altında — dikkatli seyret kaptan!'
    });
  }

  private karliBossCagir(tetikleyenAd: string | null) {
    const eski = this.npcById.get(KAR_BOSS_REF.id);
    if (eski && eski.s.hp > 0) return false;
    if (eski) {
      this.npcSim = this.npcSim.filter(n => n.tanim.id !== eski.tanim.id);
      this.npcById.delete(eski.tanim.id);
      this.state.npcler.delete(eski.tanim.id);
    }
    this.state.bossSayac = 0;
    for (const oy of this.oyuncuSim.values()) {
      oy.bossHasar = 0;
      oy.schema.bossHasar = 0;
    }
    const kb = KAR_BOSS_REF;
    // Haritanın herhangi bir açık deniz noktasında (adalardan ve limandan güvenli uzaklıkta) rastgele doğuş!
    let rx = m2FiloSuyu.x, rz = m2FiloSuyu.z;
    const m2Adalar = HARITALAR.map2?.adalar || [];
    for (let deneme = 0; deneme < 30; deneme++) {
      const ax = (Math.random() * 2 - 1) * 740;
      const az = (Math.random() * 2 - 1) * 740;
      if (limanYakinMi(ax, az)) continue;
      if (m2Adalar.every((a: number[]) => Math.hypot(ax - a[0], az - a[1]) > (a[2] || 60) + 34)) {
        rx = ax; rz = az; break;
      }
    }
    const bossSim = this.kuzeyNpcEkle({
      id: kb.id, sv: kb.sv, ad: kb.ad, tip: 'boss',
      maxHp: kb.maxHp, zirh: kb.zirh, bazHasar: kb.bazHasar, olcek: kb.olcek,
      altin: kb.altin, xp: kb.xp, inci: kb.inci, inciKademe: 'amiral',
      gulleIkmal: kb.gulleIkmal, aileId: 'kuzey_filo', kademe: 2, muhimmat: 'kar',
      serbestGez: true, agresifGorus: 240, bolgeX: rx, bolgeZ: rz, bolgeR: 340,
      dogusX: rx, dogusZ: rz
    }, rx, rz, 30, 180, Math.random() * Math.PI * 2, true);
    this.aoiYayinla(bossSim.s.x, bossSim.s.z, 'npc_dogdu', {
      id: kb.id, ad: kb.ad, aileId: 'kuzey_filo', kademe: 2,
      x: r2(bossSim.s.x), z: r2(bossSim.s.z), renk: 0x7be3ff, olcek: kb.olcek, catisma: false
    });
    this.tipiBaslat(120); // Boss çıktığında haritaya yoğun sis/tipi iner!
    this.broadcast('boss_geldi', {
      bossSayac: 0,
      npcId: kb.id,
      mesaj: tetikleyenAd
        ? `❄️ ${tetikleyenAd}, SV.${kb.sv} ${kb.ad.toLocaleUpperCase('tr-TR')}'NU ÇAĞIRDI! (${kb.maxHp.toLocaleString('tr-TR')} HP · %66 Tasarım Hediyesi!)`
        : `❄️ 25/25 FİYORT MUHAFIZI! SV.${kb.sv} ${kb.ad.toLocaleUpperCase('tr-TR')} FİYORTA İNDİ! (${kb.maxHp.toLocaleString('tr-TR')} HP · En çok hasar & son vuruşa %66 tasarım!)`
    });
    return true;
  }

  private geceYarisiBaslat(zorla = false) {
    const tsi = tsiSaatBilgi();
    if (!zorla && this.sonGeceYarisiGun === tsi.gunAnahtar) return;
    if (!zorla) this.sonGeceYarisiGun = tsi.gunAnahtar;
    this.geceYarisiKalan = 20 * 60; // 20 dk gece yarısı seferi
    this.state.auroraAktif = true;
    this.tipiBaslat(150); // Gece 12 Büyük Boss çıktığında haritaya yoğun sis/tipi iner!
    this.broadcast('kuzey_olay', {
      tip: 'geceyarisi',
      mesaj: '🔔 SAAT KULESİ GECE YARISINI VURDU! Kuzey Işıkları parladı — Donmuş Filo ve En Büyük Boss (Buz Tacı) buzu kırıp çıkıyor!'
    });
    // Eski gece yarısı boss'u yoksa doğur
    const eskiBoss = this.npcById.get(DONMUS_FILO_REF.boss.id);
    if (!eskiBoss || eskiBoss.s.hp <= 0) {
      if (eskiBoss) {
        this.npcSim = this.npcSim.filter(n => n.tanim.id !== eskiBoss.tanim.id);
        this.npcById.delete(eskiBoss.tanim.id);
        this.state.npcler.delete(eskiBoss.tanim.id);
      }
      const b = DONMUS_FILO_REF.boss;
      this.kuzeyNpcEkle({
        id: b.id, sv: b.sv, ad: b.ad, tip: 'boss',
        maxHp: b.maxHp, zirh: b.zirh, bazHasar: b.bazHasar, olcek: b.olcek,
        altin: b.altin, xp: b.xp, inci: b.inci, inciKademe: 'amiral',
        gulleIkmal: b.gulleIkmal, aileId: 'kuzey_filo', kademe: 2, muhimmat: b.muhimmat || 'kar',
        serbestGez: true, agresifGorus: 240, bolgeX: m2FiloSuyu.x, bolgeZ: m2FiloSuyu.z, bolgeR: 340
      }, m2FiloSuyu.x, m2FiloSuyu.z, 35, 160, 0.8, true);
    }
    // 3 Hayalet Eşlikçi Korvet doğur
    const e = DONMUS_FILO_REF.eslikci;
    for (let i = 0; i < 3; i++) {
      const id = `donmus_eslikci_${this.npcSeq++}`;
      this.kuzeyNpcEkle({
        id, sv: e.sv, ad: e.ad, tip: e.tip,
        maxHp: e.maxHp, zirh: e.zirh, bazHasar: e.bazHasar, olcek: e.olcek,
        altin: e.altin, xp: e.xp, inci: e.inci, inciKademe: 'korvet',
        gulleIkmal: e.gulleIkmal, aileId: 'kuzey_filo', kademe: 2, muhimmat: e.muhimmat || 'kar',
        serbestGez: true, agresifGorus: 200, bolgeX: m2FiloSuyu.x, bolgeZ: m2FiloSuyu.z, bolgeR: 300
      }, m2FiloSuyu.x, m2FiloSuyu.z, 55, 175, i * 2.1 + 0.3, true);
    }
  }

  private kuzeyOlayAdim(canliOyuncular: OyuncuSim[]) {
    // 1) Periyodik Tipi (Kar Fırtınası)
    if (this.tipiKalan > 0) {
      this.tipiKalan--;
      if (this.tipiKalan <= 0) {
        this.state.tipiAktif = false;
        this.broadcast('kuzey_olay', {
          tip: 'tipi_bit',
          mesaj: '❄️ Tipi dindi; fiyort suları yeniden berraklaşıyor.'
        });
        for (const oy of canliOyuncular) {
          if (!limanda(oy.s.x, oy.s.z)) {
            oy.client.send('kuzey_olay', { tip: 'tipi_hayatta' });
          }
        }
      }
    } else {
      this.tipiSayac--;
      if (this.tipiSayac <= 0) this.tipiBaslat(75);
    }

    // 2) TSİ 00:00 Saat Kulesi & Donmuş Filo kontrolü
    const tsi = tsiSaatBilgi();
    if (tsi.geceYarisiPenceresi && this.sonGeceYarisiGun !== tsi.gunAnahtar) {
      this.geceYarisiBaslat(false);
    }
    if (this.geceYarisiKalan > 0) {
      this.geceYarisiKalan--;
      if (this.geceYarisiKalan <= 0) {
        this.state.auroraAktif = false;
        // Gece yarısı seferi bitince kalan geçici Donmuş Filo eşlikçilerini ve büyük boss'u temizle
        const silinecekler = this.npcSim.filter(n =>
          n.tanim.id === DONMUS_FILO_REF.boss.id || String(n.tanim.id).startsWith('donmus_eslikci_')
        );
        for (const n of silinecekler) this.dinamikNpcSil(n);
        this.broadcast('kuzey_olay', {
          tip: 'geceyarisi_bit',
          mesaj: '🌌 Kuzey Işıkları söndü; Donmuş Filo yeniden buzların derinliğine çekildi.'
        });
      }
    }
  }
}
