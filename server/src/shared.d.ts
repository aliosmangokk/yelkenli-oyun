// Ambient TypeScript declarations for shared ESM simulation modules.

declare module "*shared/sim.js" {
  export const NPC_HIZ_C: number;
  export const HARITA_YARI: number;
  export function limanYakinMi(x: number, z: number): boolean;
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
  export function gemiMaxTopMenzili(s: any): number;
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
  export function isabet(
    s: any,
    px: number,
    pz: number,
    dmg?: number,
    muhimmat?: string,
    zirhDelme?: number,
    yavaslat?: boolean
  ): number;
  export function dusmanYerlestir(E: any, p: any, ilk: boolean, rnd?: () => number): void;
  export function dusmanAdim(E: any, p: any, dt: number, rnd?: () => number): any[] | null;
  export function gemiAyirAdim(npcler: any[], oyuncular: any[], dt: number, carpismaOlaylari?: any[]): void;
  export function oyuncuOlumAdim(p: any, dt: number): boolean;
  export function hasarVer(s: any, miktar: number): boolean;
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
  export const RESPEC_UCRETSIZ_SV: number;
  export const RESPEC_UCRET_ALTIN: number;
  export const KADEME_SART: Record<number, number>;
  export function kaptanlikPuaniHesapla(seviye?: number, aileKesilen?: Record<string, number> | null): number;
  export function skillAgaciDogrula(ham: any, maxPuan?: number, seviye?: number): Record<string, number>;
  export function skillStatHesapla(skiller?: Record<string, number>): Record<string, any>;
  export function skillAtisModuUygula(mod?: 'v1' | 'v2'): void;
}

declare module "*shared/atisMekanik.js" {
  export const VARSAYILAN_ATIS_MODU: 'v1' | 'v2';
  export function atisModuAl(): 'v1' | 'v2';
  export function atisModuSec(mod?: 'v1' | 'v2'): 'v1' | 'v2';
  export function v2SpaceAktifMi(): boolean;
  export function v2GorselGulleSayisi(topAdet: number): number;
  export function gulleCarpaniAl(muhimmat?: string): number;
}

declare module "*shared/haritalar.js" {
  export const HARITA_PARCALARI: Array<{ id: string; parcaNo: number; ad: string; kaynakAile: string; sancakGemisi: string; kademe: number; renkHex: string; ipucu: string }>;
  export const HARITALAR: Record<string, any>;
  export const HARITA_SIRASI: string[];
  export function haritaBul(haritaId?: string): any;
  export function gecerliHaritaId(haritaId?: string): 'map1' | 'map2';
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

declare module "*shared/npcHarita.js" {
  export function haritaNpcTanimlari(haritaId?: string): any[];
}

declare module "*shared/filo.js" {
  export const FILO_BEDEL: number;
  export const FILO_MAX_UYE: number;
  export function kisaltmaTemizle(s: any): string;
  export function filoAdTemizle(s: any): string;
  export function filoRenkDogrula(r: any): string;
  export function filoHasarCarpani(aktifUye: number): number;
  export function filoBilgiHatasi(ad: string, kisaltma: string): string;
}

declare module "*shared/balik.js" {
  export const YANASMA: number;
  export function agKademeDogrula(k: any): number;
  export function ambarDogrula(o: any): any;
  export function ambarAdet(a: any): number;
  export function ambarDeger(a: any): number;
  export function ambarDok(a: any): number;
  export function avKur(kademe: number, sure: number, ambar: any, yerler: { x: number; z: number }[][]): any;
  export function avAdim(av: any, dt: number, yay: (tip: string, veri: any) => void): void;
  export function avKes(av: any, neden: string, yay: (tip: string, veri: any) => void): void;
  export function avYerleri(s: any, suruX: number, suruZ: number, kademe: number): { x: number; z: number }[][];
  export function avEngeli(s: any, ambar: any): string;
  export function suruHavuzuKur(kacin?: any[]): any;
}

declare module "*shared/kizilbasKale.js" {
  export const KIZILBAS_ADA_IDX: number;
  export const KIZILBAS_KALE_ID: string;
  export const KIZILBAS_MERKEZ: { x: number; z: number; genislik: number; en: number; boy: number; ayna: boolean };
  export const KIZILBAS_LIMAN: { x: number; z: number; cikisH: number };
  export const KIZILBAS_KULELER: Array<{ id: string; ad: string; u: number; v: number; y0: number; minSv: number }>;
  export const KIZILBAS_VURUS_NOKTALARI: Array<{ u: number; v: number }>;
  export const KIZILBAS_SEVIYELER: Array<{
    sv: number; ad: string; kisa: string; url: string;
    maxHp: number; menzil: number; hasar: number; atisAralik: number;
    topSayi: number; muhimmat: string; yukseltmeGerek: number; renk: string;
  }>;
  export const KIZILBAS_SEVIYE_URLS: string[];
  export const KIZILBAS_KUSATMA_NOKTALARI: Array<{ x: number; z: number }>;
  export const KIZILBAS_YONETIM_MENZIL: number;
  export const KIZILBAS_YUKSELTME_BEDEL: Record<number, number>;
  export const KIZILBAS_TOP_BEDEL: number[];
  export const KIZILBAS_SUR_BEDEL: number[];
  export const KIZILBAS_SUR_HP_EK: number;
  export function kizilbasOnarimBedel(sv?: number): number;
  export function kizilbasEtkinStat(sv?: number, topSv?: number, surSv?: number): typeof KIZILBAS_SEVIYELER[number] & { topSv: number; surSv: number };
  export function kizilbasUvDunya(u: number, v: number, y0?: number, merkez?: any): { x: number; y: number; z: number };
  export function kizilbasSeviyeBilgi(sv?: number): typeof KIZILBAS_SEVIYELER[number];
  export function kizilbasKulePoz(sv?: number, sira?: number, merkez?: any): { id: string; ad: string; u: number; v: number; y0: number; minSv: number; x: number; y: number; z: number };
  export function kizilbasVurusNoktasi(sira?: number, merkez?: any): { x: number; y: number; z: number };
  export function kizilbasEtiketPoz(merkez?: any): { x: number; y: number; z: number };
}
