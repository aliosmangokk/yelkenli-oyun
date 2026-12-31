// Ambient TypeScript declarations for shared ESM simulation modules.

declare module "*shared/ozellikler.js" {
  export const OZELLIK_SLOT_SAYISI: number;
  export const BASLANGIC_YEMINLERI: any[];
  export const TUM_OZELLIKLER: any[];
  export const OZELLIK_BY_ID: Record<string, any>;
  export function ozellikBul(id: any): any | null;
  export function ozellikSlotlariDogrula(slotlar: any): (string | null)[];
  export function ozellikStatHesapla(slotlar: any): {
    hasarYuzde: number;
    menzilEk: number;
    dolumYuzde: number;
    kritikSans: number;
    kritikHasarYuzde: number;
    hpYuzde: number;
    hasarEngel: number;
    tamirYuzde: number;
    hizYuzde: number;
    donusYuzde: number;
    altinYuzde: number;
    inciXpYuzde: number;
    gulleTasarruf: number;
    canCalma?: number;
    dolumMs?: number;
    topIsabetEk?: number;
    zirhDelme?: number;
    zirh?: number;
    kacinmaEk?: number;
    rakipIsabetDusur?: number;
    aileHasar?: number;
    xpYuzde?: number;
    inciYuzde?: number;
    marketIndirim?: number;
  };
  export function ozellikKazancUygula(miktar: number, yuzde: number, rnd?: () => number): number;
}

declare module "*shared/kaptanKartlari.js" {
  export const KAPTAN_MUHUR_YUVA: number;
  export const KAPTAN_ASAMALARI: { id: string; kat: string; ad: string; alan: string; puanBasi?: number; seviyeler?: number[] }[];
  export function kartBul(id: any): any | null;
  export function statTopla(...liste: any[]): Record<string, number>;
  export function gemiYuvaDogrula(sinif: string, yuvalar: any): { tamam: boolean; hata?: string };
  export function kaptanDagilimDogrula(seviye: number, dagilim: any): { tamam: boolean; hata?: string };
  export function kartVeKaptanStat(veri: {
    gemiSinif?: string;
    gemiYuvalari?: (string | null)[];
    kaptanDagilimi?: number[];
    kaptanMuhurler?: (string | null)[];
  }): Record<string, number>;
}

declare module "*shared/sim.js" {
  export const NPC_HIZ_C: number;
  export let HARITA_YARI: number;
  export const OYUN_MAX_SEVIYE: number;
  export const MIN_TOP_DOLUM_SN: number;
  export const OPTIMUM_MENZIL_FARK: number;
  export function optimumMenzildeMi(d: number, menzil: number): boolean;
  export function limanYakinMi(x: number, z: number): boolean;
  export const LIMAN_SAVAS_KILIDI: number;
  export const AYAR: {
    hasar: number;
    ortaHasar: number;
    kalkanSure: number;
    kalkanBekleme: number;
    kalkanSiperPencere: number;
    kalkanAzaltma: number;
    kalkanSiperAzaltma: number;
    tamirSure: number;
    tamirMiktar: number;
    tamirBekleme: number;
    limanTamirHiz: number;
    hizSure: number;
    hizBekleme: number;
    hizCarpan: number;
    zipkinBekleme: number;
    zipkinMenzil: number;
    ficiBekleme: number;
    ficiHasar: number;
    ficiYuzdeHp: number;
    ficiYaricap: number;
    ficiOmur: number;
    gulleFiyat: number;
    yelkenDusmeSansi: number;
    dusmanAtisAraligi: number[];
    menzilMax: number;
    kilitMenzil: number;
    kilitYaricap: number;
    solBekleme: number;
    ortaBekleme: number;
    sagBekleme: number;
    ucusSure: number;
    oyuncuDirilme: number;
    dusmanDirilme: number;
    azamiHiz: number;
    donus: number;
    fitilSure: number;
    hasarSapma: number;
    kritikBonusMin: number;
    kritikBonusMax: number;
  };
  export const ADALAR: number[][];
  export const LIMAN: {
    ada: number;
    baslangic: { x: number; z: number; h: number };
    duvarlar: any[];
    guvenli: { x: number; z: number; r: number };
  };
  export function hasarSapma(baz: number, rnd?: () => number): number;
  export function limanda(x: number, z: number): boolean;
  export function karada(x: number, z: number, pay?: number): boolean;
  export function karaAyarla(fn: (x: number, z: number, pay: number) => boolean, haritaId?: string): void;
  export function simHaritaSec(haritaId?: string): string;
  export function aktifHaritaAl(): string;
  export function yeniGemi(o?: Record<string, any>): any;
  export function canHizCarpani(hp: number, maxHp?: number): number;
  export function oyuncuSur(s: any, hedef: { x: number; z: number } | null, dt: number): void;
  export function kalkanAdim(s: any, dt: number): number;
  export function kalkanAc(s: any): boolean;
  export function tamirAc(s: any): boolean;
  export function tamirKapat(s: any): boolean;
  export function hizAc(s: any): boolean;
  export function limanTamirAdim(s: any, dt: number): boolean;
  export function ficiBirak(s: any): { x: number; z: number; omur: number; hazir: number; sahip: string } | null;
  export function bordaYonu(s: any, x: number, z: number): number;
  export function bordaAtis(
    s: any,
    yan: number,
    tx: number,
    tz: number,
    rnd?: () => number,
    sid?: number,
    muhimmat?: string,
    kilitli?: boolean,
    hedefGemi?: any
  ): any;
  export function bordaAtisV1(
    s: any,
    yan: number,
    tx: number,
    tz: number,
    rnd?: () => number,
    sid?: number,
    muhimmat?: string,
    kilitli?: boolean,
    hedefGemi?: any
  ): any;
  export function kademeSalvoAtis(
    s: any,
    kademeSv: number,
    tx: number,
    tz: number,
    rnd?: () => number,
    sid?: number,
    muhimmat?: string,
    kilitli?: boolean,
    hedefGemi?: any
  ): any;
  export function yankiSalvoUret(
    s: any,
    yankiBilgi: any,
    tx: number,
    tz: number,
    rnd?: () => number,
    sid?: number
  ): any;
  export function gemiMaxTopMenzili(s: any): number;
  export function vurusKutusuTest(s: any, px: number, pz: number): boolean;
  export function salvo(
    x0: number,
    z0: number,
    h0: number,
    tx: number,
    tz: number,
    sahip: string,
    rnd?: () => number,
    sid?: number,
    agir?: boolean,
    hasarCarpan?: number,
    muhimmat?: string,
    adet?: number,
    stat?: any
  ): any[];
  export function gulleAdim(balls: any[], dt: number): { cikan: any[]; inen: any[] };
  export function manevraKacinmaYuzde(hedef: any, rnd?: () => number): number;
  export function sabitAtisIsabet(bazIsabet?: number, atici?: any, hedef?: any, rnd?: () => number): number;
  export function saldiranKaydet(s: any, kaynakId: any, simdiMs?: number): boolean;
  export function isabet(
    s: any,
    px: number,
    pz: number,
    dmg?: number,
    muhimmat?: string,
    zirhDelme?: number,
    yavaslat?: boolean,
    kaynakId?: any,
    moralSavunmaCeza?: number
  ): number;
  export function dusmanYerlestir(E: any, p: any, ilk: boolean, rnd?: () => number): void;
  export function dusmanAdim(E: any, p: any, dt: number, rnd?: () => number, digerleri?: any[] | null): any[] | null;
  export function yardimaGelenler(kurban: any, digerleri: any[]): any[];
  export function gemiAyirAdim(npcler: any[], oyuncular: any[], dt: number, carpismaOlaylari?: any[]): void;
  export function oyuncuOlumAdim(p: any, dt: number): boolean;
  export function hasarVer(s: any, miktar: number): boolean;
  export function firtinaYukle(s: any, atanId: string, sid: number, hasar: number): { kac: number; ek: number };
}

declare module "*shared/ekipman.js" {
  export const TOP_SEVIYELER: Array<{
    sv: number;
    para: string;
    fiyat: number;
    ad: string;
    hasar: number;
    dolum: number;
    menzil: number;
    isabet: number;
    kritik: number;
    zirhDelmeBaz?: number;
    sans: number;
    renkKod: string;
    etiket: string;
    kaliteSinif: number;
  }>;
  export const GEMI_MODELLERI: Array<{
    id: string;
    ad: string;
    sinif: string;
    para: string;
    fiyat: number;
    gerekSv?: number;
    maxHp: number;
    zirh?: number;
    olcek: number;
    govdeUzunluk?: number;
    solKap: number;
    sagKap: number;
    onKap: number;
    toplamKap: number;
    hizEk: number;
    donusEk: number;
    hasarC: number;
    menzilEk: number;
    renkKod: string;
    kaliteSinif: number;
    armaDna?: Record<string, any>;
  }>;
  export const MAX_BORDA_SLOT: number;
  export const AKTIF_MAX_INCI_TOP_SV: number;
  export const AKTIF_MAX_OZEL_TOP_SV: number;
  export const MAX_TOP_MENZIL: number;
  export const MAX_KRITIK_SANS: number;
  export const MAX_ZIRH_DELME: number;
  export const TUM_V2_KADEMELER: number[];
  export const OZEL_TOPLAR: any[];
  export const OZEL_TOP_BY_ID: Record<string, any>;
  export const OZEL_TOP_BY_SV: Record<number, any>;
  export const OZEL_TOP_BIRLESIM_GIRD: number;
  export const OZEL_TOP_BIRLESIM_CIKT: number;
  export const OZEL_TOP_DEMIRCI_MALIYET: Record<number, { inci: number; ruhKristal: number }>;
  export function ozelTopBul(idVeyaSv?: any): any | null;
  export function ozelTopTipiAl(esya?: any): string;
  export function ozelTopSeviyeVeri(ozelTip: any, gSv?: number): any | null;
  export function ozelTopPasifMetin(ozelTip: any, gSv?: number): string;
  export function ozelTopPasifDegerKisa(ozelTip: any, gSv?: number): string;
  export const INCI_TOP_GELISIM_TABLO: Array<{
    sv: number;
    isabet: number;
    kritik: number;
    menzil: number;
    kritikHasar: number;
    dolum: number;
    zirhDelme: number;
    maliyet: number;
    renk: string;
  }>;
  export function inciTopSeviyeVeri(gSv?: number): {
    sv: number;
    isabet: number;
    kritik: number;
    menzil: number;
    kritikHasar: number;
    dolum: number;
    zirhDelme: number;
    maliyet: number;
    renk: string;
  };
  export const GUVERTE_SAYISI: number;
  export const GUVERTE_DAYANIKLILIK: Record<number, number>;
  export const GUVERTE_KADEMELER: Array<Record<string, any>>;
  export function guverteCanlariDuzelt(guverteler?: any, guverteCanlar?: any): number[];
  export function guverteBonusHesapla(guverteler?: any): {
    solEk: number; sagEk: number; topEk: number;
    hizYuzde: number; hpYuzde: number; hasarEngel: number;
    kuruluSayi: number; ahsapSayi: number; inciSayi: number;
    duzeltilmis: number[];
  };
  export function bordaStatHesapla(liste: any[], kapasite?: number): any;
  export function kademeStatHesapla(toplar: any[], sv?: number): any;
  export function topGruplariHesapla(solListe?: any[], onListe?: any[], sagListe?: any[]): any;
  export function v2SpaceAktifMi(): boolean;
  export function atisModuAl(): 'v1' | 'v2';
  export function ekipmanAtisModuUygula(mod?: 'v1' | 'v2'): 'v1' | 'v2';
  export function yelkenHizHesapla(yelkenListesi: any): number;
  export function yelkenDonusHesapla(yelkenListesi: any): number;
}

declare module "*shared/adaMaskeleri.js" {
  export function sunucuKaraKur(): void;
}

declare module "*shared/aileler.js" {
  export const EVREN_ADI: string;
  export const BASLANGIC_LIMAN_ADI: string;
  export const MAX_AILE_NPC: number;
  export const MAX_TOPLAM_NPC: number;
  export interface AileKademeTanim {
    kademe: number;
    sv: number;
    ad: string;
    rol?: string;
    tip: string;
    maxHp: number;
    zirh?: number;
    bazHasar: number;
    olcek: number;
    altin: number;
    xp: number;
    inci: number;
    inciKademe: string | boolean;
    gulleIkmal?: number;
    muhimmat: string;
    boya?: Record<string, any>;
    yelken?: { paketId: string; float: number };
    armaDna: Record<string, any>;
  }
  export interface KorsanAilesiTanim {
    id: string;
    ad: string;
    kisaAd: string;
    harf: string;
    adaIdx: number;
    merkezX: number;
    merkezZ: number;
    devriyeMinR: number;
    devriyeMaxR: number;
    takipMaxR: number;
    alarmMenzil: number[];
    renkHex: string;
    yelkenRenk: number;
    yelkenKoyu: string;
    bayrakRenk: number;
    dogusRenk: number;
    halkaRenk: number;
    govdeTip: string;
    boya?: Record<string, any>;
    terfiYok?: boolean;
    terfiUst?: number;
    kademeler: AileKademeTanim[];
  }
  export const KORSAN_AILELERI: KorsanAilesiTanim[];
  export const AILE_BY_ID: Record<string, KorsanAilesiTanim>;
  export function aileBul(aileId?: string): KorsanAilesiTanim | null;
  export function aileKademeBul(aileId?: string, kademe?: number): AileKademeTanim | null;
  export function aileDusmanlikBilgi(kesilen?: number): {
    seviye: number;
    yildiz: string;
    ad: string;
    bonusCarpan: number;
  };
  export const AILE_ITIBAR_ATESKES_ESIK: number;
  export const AILE_ITIBAR_DOST_ESIK: number;
  export const AILE_IHANET_BEDELI_ALTIN: number;
  export function aileItibarTemizle(ham?: any): { lotus: number; kizilbas: number };
  export function aileItibarGuncelle(mevcut: any, kesilenAileId: string, kademe?: number): {
    itibar: { lotus: number; kizilbas: number };
    ihanet: boolean;
    yeniDost: string | null;
    dusmanAcildi: boolean;
    kesilenAileId?: string;
    rakipId?: string;
    artis?: number;
  };
  export function aileNpcAtesAcabilirMi(aileId: string, itibarObj?: any, saldiriSure?: number): boolean;
  export function dostAileIdBul(itibarObj?: any): string | null;
  export function dostKaleSiginakMi(x: number, z: number, itibarObj?: any, haritaId?: string): KorsanAilesiTanim | null;
  export function aileCephaneciBonusu(itibarObj?: any): { aileId: string; ad: string; hizYuzde: number; donusYuzde: number; zirh: number; hasarYuzde: number } | null;
  export function korsanNamiUnvan(nam?: number): string;
  export const NPC_RUTBE_ESIKLER: number[];
  export function npcRutbeBilgi(zafer?: number, aileId?: string): {
    zafer: number;
    rutbe: number;
    yildiz: string;
    unvan: string;
    etiket: string;
    gucCarpan: number;
    odulCarpan: number;
    olcekEk: number;
  };
  export function npcTerfiKademeHesapla(baslangicKademe?: number, zafer?: number, maxKademe?: number): number;
  export function bolgeBilgisiBul(x: number, z: number, limandaFn?: (x: number, z: number) => boolean): {
    tip: string;
    ad: string;
    altAd: string;
    renkHex: string;
    aile: KorsanAilesiTanim | null;
    mesafe: number;
  };
}

declare module "*shared/skiller.js" {
  export const MAX_KP: number;
  export const TOPLAM_YETENEK_KRISTAL: number;
  export const RUH_KRISTAL_YETENEK_BEDEL: Record<number, number[]>;
  export const RESPEC_UCRETSIZ_SV: number;
  export const RESPEC_UCRET_ALTIN: number;
  export const KADEME_SART: Record<number, number>;
  export function kaptanlikPuaniHesapla(): number;
  export function skillKristalBedel(id: string, mevcutSv?: number): number;
  export function harcananKristal(skiller?: Record<string, number | string>): number;
  export function aktifMuhurBul(skiller?: Record<string, number | string>): string;
  export function skillAgaciDogrula(ham: any, maxPuan?: number): Record<string, number | string>;
  export function skillStatHesapla(skiller?: Record<string, number | string>): Record<string, any>;
  export function skillAtisModuUygula(mod?: 'v1' | 'v2'): void;
}

declare module "*shared/atisMekanik.js" {
  export const SARAPNEL_YARICAP: number;
  export const VARSAYILAN_ATIS_MODU: 'v1' | 'v2';
  export const MIN_TOP_DOLUM_SN: number;
  export const OPTIMUM_MENZIL_FARK: number;
  export function atisModuAl(): 'v1' | 'v2';
  export function atisModuSec(mod?: 'v1' | 'v2'): 'v1' | 'v2';
  export function v2SpaceAktifMi(): boolean;
  export function v2GorselGulleSayisi(topAdet: number): number;
  export const DEMIRCI_HAR_TABLO: Record<number, { sans: number; harArtis: number }>;
  export function demirciHarBilgi(kaynakSv?: number): { sans: number; harArtis: number };
  export function gulleCarpaniAl(muhimmat?: string): number;
  export function gecerliGulle(muhimmat?: any): 'demir' | 'kar' | 'kor' | 'firtina' | 'havai';
  export const KOR_YANMA_SN: number;
  export const FIRTINA_YUK_SALVO: number;
  export const FIRTINA_PAY: number;
  export const FIRTINA_BAG_SN: number;
}

declare module "*shared/canliHarita.js" {
  export const AV_YOK: number;
  export const SURE_C: number[];
  export function boySinifi(olcek: number): { ad: string; sure: number };
  export function avOdulu(harita: string, b: any): { altin: number; inci: number };
  export function haritaBaliklari(harita: string): Map<number, any>;
  export function balikYeri(b: any, sn: number): { x: number; z: number };
}

declare module "*shared/haritalar.js" {
  export const HARITALAR: Record<string, any>;
  export const HARITA_SIRASI: string[];
  export function haritaBul(haritaId?: string): any;
  export function gecerliHaritaId(haritaId?: string): 'map1' | 'map2' | 'map3' | 'ruh' | 'cam' | 'baharat' | 'karayip' | 'cin' | 'endulus' | 'avustralya' | 'misir' | 'japonya' | 'afrika' | 'sibirya' | 'kanada' | 'muson';
}

declare module "*shared/haritaDuzeni.js" {
  export function kenarDogrula(k: any): { dx: number; dz: number; ox: number; oz: number; h: number } | null;
  export function kenarGiris(haritaId: string, kenar: any, karada: (x: number, z: number, pay?: number) => boolean): { x: number; z: number; h: number };
}

declare module "*shared/npc/ruhFilo.js" {
  export const RUH_FILO_AILE: any;
  export const RUH_BOSS_REF: any;
  export const RUH_BOSS_TETIK_SAYI: number;
  export const RUH_DOGUS_AYAR: {
    b1Aktif: number; b1YenidenSn: number; b1DalisSureSn: number;
    a1Aktif: number; a1YenidenSn: number; a1B1Tetik: number; bossTetik: number;
  };
  export const RUH_KRISTAL_YETENEK_BEDEL: Record<number, number[]>;
  export function ruhKristaliHesapla(min?: number, max?: number, rnd?: () => number): number;
}

declare module "*shared/kuzeyIcerik.js" {
  export const KUZEY_FILO_AILE: any;
  export const DONMUS_FILO_REF: any;
  export const KAR_BOSS_REF: any;
  export const KAR_BOSS_TETIK_SAYI: number;
  export const KUZEY_GOREV_SABLON: any[];
  export const KUZEY_OZEL_GEMILER: any[];
  export const KUZEY_OZEL_YELKENLER: any[];
  export function tsiSaatBilgi(simdiMs?: number): {
    saat: number; dk: number; sn: number; gunAnahtar: string;
    kalanGeceYarisiSn: number; geceYarisiPenceresi: boolean; etiket: string;
  };
  export function sureBicimle(snToplam?: number): string;
}

declare module "*shared/kule.js" {
  export const KULE_MAX_SEVIYE: number;
  export const KULE_ALARM_SN: number;
  export function kuleAlarmaGirer(s: any, x: number, z: number): boolean;
  export function kuleSirasi(id: string): number;
  export function kuleEsitle(s: any, k: { seviye: number; yikik: boolean }): boolean;
  export function kuleSeviyeAyarla(s: any, seviye: number): { seviye: number; maxHp: number; bazHasar: number; gulle: number; menzil: number };
}

declare module '*/shared/filoDefter.js' {
  export interface DefterKayit { z: number; t: string; k: string; h: string; e: string; a: number; i: number; w: number }
  export function defterYaz(f: any, tur: string, veri: { kim?: string; harita?: string; ek?: string; altin?: number; inci?: number; kereste?: number }, simdi?: number): void;
  export function defterTemizle(v: any): DefterKayit[];
}

declare module "*shared/filoEmek.js" {
  export const GUNLUK_MESAI_ODUL: { emek: number; altin: number; inci: number }[];
  export const CIRAK_MAX_SV: number;
  export const CIRAK_ODUL: { altin: number; kereste: number; inci: number };
  export const LONCA_PRIM_ORAN: number;
  export const LONCA_PRIM_GUN_LIMIT: number;
  export const KERESTE_SEVKIYAT_BEDEL: number;
  export const KERESTE_SEVKIYAT_PAKET: { demir: number; kar: number; barut: number };
  export function gunlukMesaiAl(f: any, gun: string): { gun: string; alinan: number };
  export function gunlukMesaiKontrol(f: any, gun: string): { emek: number; altin: number; inci: number }[];
  export function emekIsle(f: any, uyeNo: string, tur: string, miktar: number, gun: string): number;
  export function cirakSeviyeKontrol(f: any, uyeNo: string, yeniSeviye: number): boolean;
  export function loncaPrimHesapla(brutAltin?: number, tur?: string): { altin: number; inci: number };
  export function loncaPrimEkle(f: any, uyeNo: string, veri?: { tur?: string; brutAltin?: number; harita?: string }, gun?: string): { altin: number; inci: number } | null;
  export function keresteSevkiyatBaslat(f: any, uyeNo: string, dokumhaneSv: number, gun: string): { hata: string };
  export function keresteSevkiyatPayAl(f: any, uyeNo: string, gun: string): { hata: string; paket?: { demir: number; kar: number; barut: number } };
  export function aylikNpcEkle(f: any, gun: string): { npc: number; inci: number }[];
  export function oyuncuIsle(f: any, sayi: number, gun: string): boolean;
  export function gulleAl(f: any, uyeNo: string, dokumhaneSv: number, gun: string): { hata: string; adet?: number };
  export function filoYoneticiTavan(f: any): number;
  export function filoEmekTemizle(f: any): { kereste: number; emek: number; emekGun?: { gun: string; puan: number }; emekDun?: { gun: string; puan: number }; oyuncuGun?: { gun: string; puan: number }; oyuncuDun?: { gun: string; puan: number }; aylik?: { ay: string; npc: number; alinan: number }; mesai?: { gun: string; alinan: number }; sevkiyatGun?: string };
  export function uyeEmekTemizle(u: any): { emek?: any; emekDun?: { gun: string; puan: number }; gulleGun: string; sevkiyatGun?: string; cirakGun?: string; cirakSv?: number; primGun?: string; primSayi?: number; kacakHazineGun?: string };
}

declare module "*shared/filoAda.js" {
  export const FILO_ADA_AD: string;
  export function filoAdaAdi(haritaId: string): string;
  export function adaKayitlariTemizle(h: any): Record<string, AdaDurum>;
  export function filoBinaSeviyesi(adalar: Record<string, AdaDurum>, filoId: string, bina: 'kamp' | 'tersane' | 'dokumhane' | 'pazar'): number;
  export function filoAdaSayisi(adalar: Record<string, AdaDurum>, filoId?: string | null): number;
  export const SAVUNMA_DONUS_SN: number;
  export const SAVUNMA_TAKIP: number;
  export const ADA_UYARI_SN: number;
  export interface AdaFilo { id: string; ad: string; kisaltma: string; renk: string }
  export interface AdaDurum { sahip: AdaFilo | null; kuleler: { seviye: number; yikik: boolean; bitis: number }[]; binalar: Record<'kamp' | 'tersane' | 'dokumhane' | 'pazar', { seviye: number; bitis: number }>; gemiStok: number; gemiMs: number; kesinti: { oran: number; zaman: number }; keresteMs: number; fetih: { filo: AdaFilo | null; yuzde: number; durum: string; icerde: (AdaFilo & { adet: number })[] } | null; sonSaldiri: number; sonGemi: number; fetihMs: number }
  export function filoAdaTemizle(h: any): AdaDurum;
  export function adaDostMu(d: AdaDurum, filoId?: string | null): boolean;
  export function adaAskeriDostMu(d: AdaDurum, filoId?: string | null, muttefikTest?: ((a: string, b: string) => boolean) | null): boolean;
  export function adaTerkEt(d: AdaDurum, filo: any, uyeNo: string, simdi: number): { hata: string };
  export function adaSaldiriAltinda(d: AdaDurum, simdi: number): boolean;
  export function adaVuruldu(d: AdaDurum, simdi: number): void;
  export function adaAcikMi(d: AdaDurum): boolean;
  export function filoLimanindaMi(haritaId: string, x: number, z: number): boolean;
  export function adaFetihAdim(d: AdaDurum, dt: number, simdi: number, icerde: (AdaFilo & { adet: number; adaSayi?: number })[], muttefikTest?: ((a: string, b: string) => boolean) | null): { eski: AdaFilo | null; yeni: AdaFilo } | null;
  export function adaKuleDustu(d: AdaDurum, sira: number): { acildi: boolean };
  export function adaAdim(d: AdaDurum, simdi: number, filoAl: (id: string) => any): boolean;
  export function adaKuleGelistir(d: AdaDurum, filo: any, uyeNo: string, sira: number, simdi: number, haritaId?: string): { hata: string; seviye?: number; onarim?: boolean; sn?: number };
  export function adaInsaatBitir(d: AdaDurum, simdi: number): AdaBiten[];
  export interface AdaBiten { sira?: number; bina?: string; seviye: number; onarim?: boolean }
  export function insaBittiMetni(b: AdaBiten): string;
  export function adaBinaGelistir(d: AdaDurum, filo: any, uyeNo: string, bina: string, simdi: number, haritaId?: string): { hata: string; seviye?: number; sn?: number; ad?: string };
  export function adaKeresteAdim(d: AdaDurum, filo: any, simdi: number, gun: string, haritaId?: string): number;
  export const KESINTI_GUN_TAVAN: { altin: number; inci: number };
  export function kesintiPayOrani(d: AdaDurum): number;
  export function vergiMetni(oran: number): string;
  export function vergiKazancTemizle(v: any): Record<string, { altin: number; inci: number; saat: number[][] }>;
  export function vergiKazancEkle(f: any, haritaId: string, para: string, pay: number, simdi: number, kim?: string): void;
  export function kesintiDegistir(d: AdaDurum, filo: any, uyeNo: string, oran: any, simdi: number): { hata: string; oran?: number };
  export function kesintiHesapla(fiyat: any, para: string, payOran: number): number;
  export function adaGemiBatti(d: AdaDurum, simdi: number): void;
  export function adaGemiDondu(d: AdaDurum): void;
  export function adaGemiYenile(d: AdaDurum, simdi: number, denizde: number): boolean;
  export function insaSureMetni(sn: number): string;
  export function adaBagis(filo: any, uyeNo: string, veri: any): { hata: string; altin?: number; inci?: number };
  export function adaSavunmaCagir(d: AdaDurum, simdi: number, denizde: number): number;
  export function savunmaGemisiTanimi(haritaId: string, d: AdaDurum, sira: number, id: string): any;
}

declare module "*shared/npcHarita.js" {
  export const NPC_KAPALI_HARITALAR: string[];
  export const MAP1_BOLGE_R: number;
  export const MAP1_FILO: [string, number, number, number, (number | 'kolacan')?][];
  export const FILO_HARITALARI: string[];
  export function haritaNpcTanimlari(haritaId?: string): any[];
  export function dogalGezi(aileId: string, kademe: number, x: number, z: number, r: number): Record<string, any>;
  export function map1GemiEk(aileId: string, kademe: number, grup?: number | 'kolacan'): Record<string, any>;
}

declare module "*shared/filo.js" {
  export const FILO_BEDEL: number;
  export const FILO_MAX_UYE: number;
  export const FILO_MAX_ADA: number;
  export const FILO_MAX_MUTTEFIK: number;
  export const FILO_MAX_DUSMAN: number;
  export const FILO_MAX_SUBAY: number;
  export const FILO_AD_EN_AZ: number;
  export const FILO_AD_EN_COK: number;
  export const FILO_DUYURU_EN_COK: number;
  export const FILO_ISARET_COOLDOWN_MS: number;
  export const FILO_ISARET_SURE_MS: number;
  export const FILO_RENKLERI: [string, string][];
  export const FILO_ISARETLERI: { id: string; ad: string; ikon: string; renk: string; mesaj: string; baskan?: boolean }[];
  export const FILO_KACAKCI_MALLAR: any[];
  export function filoAdaHakimiyetBilgi(filoId: string, filoAdalari: any, simdiMs?: number): { adaSayi: number; enUzunGun: number };
  export function filoIdListeTemizle(liste: any, kendiId?: string, tavan?: number): string[];
  export function filoDiplomasiTemizle(f: any): { muttefikler: string[]; dusmanlar: string[]; muttefikGelen: string[]; muttefikGiden: string[] };
  export function filoDostMu(filoAId?: string | null, filoBId?: string | null, muttefikListesi?: any): boolean;
  export function filoIliskiDurumu(benimFilo: any, digerFiloId?: string | null, karsiDusmanListesi?: any): 'ayni' | 'muttefik' | 'dusman' | 'tarafsiz';
  export function kisaltmaTemizle(s: any): string;
  export function filoAdTemizle(s: any): string;
  export function filoDuyuruTemizle(s: any): string;
  export function filoRenkDogrula(r: any): string;
  export function filoHasarCarpani(aktifUye: number): number;
  export function filoPvpHasarCarpani(aktifUye: number): number;
  export function filoBilgiHatasi(ad: string, kisaltma: string): string;
  export const FILO_MAX_VERGI: number;
  export function filoVergiTemizle(v: any): number;
  export function filoVergiKilidi(f: any, simdi?: number): number;
  export function filoSubaylarTemizle(subaylar: any, uyeler?: any[], reis?: string, tavan?: number): string[];
  export function filoYoneticiMi(filo: any, uyeNo: string): boolean;
  export function filoRutbeBul(filo: any, uyeNo: string): 'reis' | 'subay' | 'kaptan';
  export function filoIsaretBul(tip: any): { id: string; ad: string; ikon: string; renk: string; mesaj: string; baskan?: boolean };
  export function filoIsaretEngeli(filo: any, uyeNo: string, isaret: any): string;
  export function filoHaftaAnahtari(simdiMs?: number): string;
}

declare module "*shared/gunlukGorev.js" {
  export const KAN_AYNI_KAPTAN: { batirma: number; hasar: number };
}

declare module "*shared/faz2Ekonomi.js" {
  export const KANUNSUZ_SURE_MS: number;
  export const KANUNSUZ_GUC_FARK_ORAN: number;
  export const MORAL_FARK_ESIK: number;
  export const MORAL_ADIM_YUZDE: number;
  export const MORAL_MAX_CEZA: number;
  export const IHALE_KAYIP_KESINTI: number;
  export const IHALE_YANAN_ORAN: number;
  export const IHALE_FILO_HARAC_ORAN: number;
  export const IHALE_URUNLERI: Array<{ id: string; kod: string; ad: string; stat: string; renk: string; elit?: boolean; gemiId?: string }>;
  export function savasGucuHesapla(o?: { maxHp?: number; topAdet?: number; inciTopAdet?: number; seviye?: number }): number;
  export function pvpMoralCarpaniHesapla(o?: { saldiranGuc?: number; hedefGuc?: number; cokluSavunma?: boolean }): { carpan: number; cezaOran: number; cezaYuzde: number; kademe: number; farkYuzde: number; aktif: boolean };
  export function batisSikkeKaybi(savasGucu?: number): number;
  export function kanunsuzTetiklenirMi(o?: { haritaId?: string; saldiranGuc?: number; kurbanGuc?: number; kurbanSancakli?: boolean; kurbanIlkVurdu?: boolean }): boolean;
  export function kanunsuzOdulAltin(saldiranGuc?: number): number;
  export function ihaleTeklifTutarTemizle(deger: any): number;
  export function ihaleSaatBilgi(simdiMs?: number): { saatAnahtar: string; kalanSn: number };
  export function ihaleHaracPayi(tutar?: number): number;
  export function aktifIhaleSlotlariAl(simdiMs?: number): any;
  export function ihaleHaracDagit(kazananTeklif?: number, kaybedenToplam?: number, adaSahibiFilolar?: any): {
    kazananTeklif: number;
    kaybedenToplam: number;
    kayipIade: number;
    kayipKesinti: number;
    toplamHarac: number;
    netSilinen: number;
    filoSayi: number;
    filoBasiHarac: number;
  };
}

declare module "*shared/haritaCanlilik.js" {
  export const HARITA_AKINTILAR: Record<string, any[]>;
  export const MUHURLU_SISE_SANS: number;
  export const MAX_MUHURLU_SISE: number;
  export const SISE_BILMECELER: any[];
  export const SISE_BY_ID: Record<string, any>;
  export const MAP1_BOSS_TETIK_SAYI: number;
  export const MAP1_BOSS_REF: any;
  export const FILO_KUSATMA_MAX_TARAF: number;
  export const FILO_KUSATMA_SURE_SN: number;
  export const FILO_ADALARI: any[];
  export function denizAkintiVeSigSuHesapla(x: number, z: number, h?: number, toplamKap?: number, haritaId?: string): any;
  export function muhurluSiseleriTemizle(ham: any): any[];
  export function muhurluSiseUret(haritaId?: string, mevcutSiseler?: any[], rnd?: () => number): any;
  export function siseHazineKontrol(x: number, z: number, haritaId?: string, mevcutSiseler?: any[]): any;
  export function siseKazandaErit(siseId: string, rnd?: () => number): any;
  export function filoAdalariVarsayilan(): Record<string, any>;
  export function filoAdalariTemizle(ham: any): Record<string, any>;
  export function filoHaracPayiHesapla(o?: { filoId?: string; filoAdalari?: any; ihaleHaracHavuzu?: number; simdiMs?: number }): any;
  export const ADA_GOREV_HARAC_ORAN: number;
  export function adaGorevHaraciHesapla(o?: { haritaId?: string; altin?: number; xp?: number; filoAdalari?: any; oyuncuFiloId?: string }): {
    durum: 'tarafsiz' | 'vatan' | 'harac';
    netAltin: number;
    netXp: number;
    haracAltin: number;
    vatanBonusAltin: number;
    vatanBonusXp: number;
    adaId: string;
    sahipFiloId: string;
    sahipFiloAd: string;
    sahipKisaltma: string;
  };
}

declare module "*shared/rutbe.js" {
  export const MAX_RUTBE: number;
  export const RUTBE_GOSTERI_BEKLEME_MS: number;
  export const RUTBE_GOSTERI_SURE_MS: number;
  export const RUTBE_KADEMELER: Record<string, any>;
  export const RUTBELER: { sv: number; ad: string; kademe: string; minPuan: number; sembol: string; aciklama: string }[];
  export function rutbeRomen(sv?: number): string;
  export function rutbeBul(sv?: number): any;
  export function rutbePuanHesapla(veri?: any): number;
  export function rutbeBilgi(puanVeyaVeri?: any): any;
  export function rutbeMadalyonSvg(sv?: number, opt?: { romenGoster?: boolean }): string;
}

declare module "*shared/seyirDefteri.js" {
  export const SEYIR_GUNLUK_MAX: number;
  export const SEYIR_KATEGORILER: { id: string; ad: string; ikon: string }[];
  export const SEYIR_BASARIMLARI: any[];
  export function gemiSicilBos(simdiMs?: number): any;
  export function seyirVarsayilan(): any;
  export function seyirTemizle(ham: any): any;
  export function seyirGemiSicilAl(seyir: any, gemiModelId?: string, profilVeri?: any): any;
  export function seyirGemiToplamBatirma(sicil: any): number;
  export function seyirGemiOzetMetni(sicil: any): string;
  export function seyirGunlukEkle(seyir: any, o?: { harita?: string; ikon?: string; metin?: string; simdiMs?: number }): void;
  export function seyirIlerlemeHaritasi(profilVeri?: any): Record<string, number>;
  export function seyirBasarimKontrol(profilVeri: any, o?: { harita?: string; simdiMs?: number }): any[];
}

declare module "*shared/kanDavasi.js" {
  export const KAN_DAVASI_MAX_KAYIT: number;
  export const OC_SOGUMA_MS: number;
  export const OC_ODUL_ALTIN: number;
  export const OC_ODUL_INCI: number;
  export const OC_ODUL_XP: number;
  export const OC_ODUL_SIKKE: number;
  export function kanDavasiVarsayilan(): any;
  export function kanDavasiKimlikUret(uyeNo?: string, ad?: string): string;
  export function kanDavasiSebepBelirle(o?: { haritaId?: string; kurbanKargoDolu?: number; x?: number; z?: number }): 'acik_deniz' | 'kervan' | 'ada';
  export function kanDavasiSebepEtiket(sebep?: string): string;
  export function kanDavasiTemizle(ham: any): any;
  export function kanDavasiBatirildimKaydet(veri: any, o?: any): any;
  export function kanDavasiZaferKaydet(veri: any, o?: any): { kayitVar: boolean; ocAlindi: boolean; odulHakki: boolean; kayit: any };
  export function kanDavasiAcikHedefMi(veri: any, o?: { uyeNo?: string; ad?: string }): boolean;
  export function kanDavasiAcikUyeNolar(veri: any): string[];
  export function kanDavasiOzetHesapla(veri: any): { acikKanDavasi: number; alinanOc: number; toplamBatirilma: number; ezeliRakip: string };
}

declare module "*shared/pazar.js" {
  export interface PazarDurumu { ms: number; q: Record<string, number>; gecmis: { t: number; q: Record<string, number> }[]; olaylar: any[] }
  export const DK: number;
  export const CINSLER: Record<string, { ad: string; agirlik: number; ilgi: number; huy: string; tarz: string }>;
  export const LIMAN_MALLARI: Record<string, Record<string, string[]>>;
  export function pazarTemizle(ham: any, simdi: number): PazarDurumu;
  export function pazarAdim(d: PazarDurumu, simdi: number): void;
  export function pazarPaketle(d: PazarDurumu, tam?: boolean): { ms: number; q: number[]; g?: [number, number[]][] };
  export function derinlik(aktifTuccar: number): number;
  export function tazelik(cins: string, yolDk: number): number;
  export function alisBedeli(d: PazarDurumu, harita: string, cins: string, adet: number, der?: number): number;
  export function satisBedeli(d: PazarDurumu, kaynak: string, harita: string, cins: string, adet: number, der?: number, taze?: number): number;
  export function satinAl(d: PazarDurumu, harita: string, cins: string, adet: number, der?: number): number;
  export function sat(d: PazarDurumu, kaynak: string, harita: string, cins: string, adet: number, der?: number, taze?: number): number;
}

declare module "*shared/ticaret.js" {
  export const TICARI_ITIBAR_KADEMELER: { sv: number; ad: string; min: number; bonus: number }[];
  export const NPC_KERVAN_SEVIYELER: any[];
  export const DENIZ_ADI: Record<string, string>;
  export const MUHAFIZ_PAY_MIN: number;
  export const MUHAFIZ_PAY_MAX: number;
  export const MUHAFIZ_VARSAYILAN_PAY: number;
  export const MUHAFIZ_MAX_TOPLAM: number;
  export const MUHAFIZ_MESAFE_M: number;
  export const MUHAFIZ_MIN_KATILIM_ORAN: number;
  export const MUHAFIZ_HARITA_GECIS_SN: number;
  export function muhafizPayTemizle(v?: any): number;
  export function oyuncuMuhafizHesapla(o?: {
    teminat?: number;
    brutKar?: number;
    inciOdul?: number;
    itibarOdul?: number;
    istenenPay?: number;
    catismaVarMi?: boolean;
    muhafizSayisi?: number;
  }): {
    payYuzde: number;
    kefaletOranYuzde: number;
    kefaletAltin: number;
    tuccardanKesilenAltin: number;
    loncaPrimAltin: number;
    toplamKazancAltin: number;
    primInci: number;
    primItibar: number;
    batistaItibarKaybi: number;
  };
  export function ticariItibarBilgi(puan?: number): any;
  export function gemiAmbarSlotu(gemiModeliId?: string): number;
  export function kargoHizBilgi(doluSlot?: number, maxSlot?: number): { yavaslamaYuzde: number; hizCarpan: number };
  export function teminatHesapla(malDegeri?: number, risk?: string, rota?: number): { oranYuzde: number; tutar: number };
  export function yagmaSlotDegeri(teminatTutar?: number, toplamSlot?: number, haritaId?: string, npcCarpan?: number): number;
  export function batisPaketleriHesapla(doluSlot?: number): { ziyan: number; sacilan: number; kutuSayi: number; paketler: number[] };
  export function ticaretVarsayilan(): any;
  export function ticaretVeriTemizle(ham: any): any;
}

declare module "*shared/refakat.js" {
  export const REFAKAT_TIPLERI: Record<'altin' | 'inci', { ad: string; gemiModeli: string; sv: number; maxHp: number; zirh: number; salvoHasar: number; gulle: number; olcek: number; renk: string }>;
  export function refakatGemiKur(tip: string, sira: number, sahip: any): any;
  export function refakatAdim(E: any, sahip: any, sira: number, hedefAl: (id: string) => any, dt: number, rnd?: () => number, tehditAl?: () => string): { atis: any[]; hedefId: string } | null;
}

declare module "*shared/bogulmus.js" {
  export const BOGULMUS_BASKIN: {
    yalnizSn: number;
    gorusM: number;
    durusSn: number;
    cikisSn: number;
    zincirSn: number;
    kilitSn: number;
    bitisSn: number;
    muzikOfset: number;
  };
  export function bogulmusHareketCarpani(baskinT: number): { hizC: number; donusC: number };
  export function bogulmusKalanSureEtkin(baskinT: number): number;
  export function baskinAlaniUygunMu(x: number, z: number): boolean;
  export function yalnizlikAdim(s: any, dt: number, oyuncuGordu: boolean): boolean;
}
