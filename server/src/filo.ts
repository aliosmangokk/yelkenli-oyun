import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  FILO_MAX_UYE, FILO_MAX_MUTTEFIK, FILO_KACAKCI_MALLAR,
  filoAdTemizle, filoBilgiHatasi, filoDiplomasiTemizle, filoDuyuruTemizle,
  filoRenkDogrula,
  filoSubaylarTemizle, filoVergiKilidi, filoVergiTemizle, filoYoneticiMi, kisaltmaTemizle
} from '../../shared/filo.js';
import { filoEmekTemizle, filoYoneticiTavan, uyeEmekTemizle } from '../../shared/filoEmek.js';
import { DefterKayit, defterTemizle, defterYaz } from '../../shared/filoDefter.js';
import { vergiKazancTemizle } from '../../shared/filoAda.js';
import { tsiSaatBilgi } from '../../shared/kuzeyIcerik.js';

// Filolar tüm haritaların (odaların) ortak kaydıdır. Oyuncu hesabı olmadığı için üye, tarayıcısındaki gizli
// anahtarın özetiyle tanınır. Render yeniden başlayınca diski sildiğinden her üyenin tarayıcısı filosunun son
// kopyasını saklar; kayıt yoksa filo girişte bu kopyadan geri kurulur.
// shortcut: kopyalar imzasızdır, kalıcı çözüm gerçek bir veritabanıdır.
const DOSYA = process.env.FILO_DOSYA || path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'filolar.json');

export interface FiloUye {
  no: string; ad: string; gun: string; onayli: boolean;
  bagisAltin?: number; bagisInci?: number; seviye?: number; rutbeSv?: number;
  emek?: any; emekDun?: { gun: string; puan: number }; gulleGun?: string;
  sevkiyatGun?: string; cirakGun?: string; cirakSv?: number; primGun?: string; primSayi?: number; kacakHazineGun?: string;
}
export interface FiloBasvuru { no: string; ad: string; seviye: number; not: string; zaman: number }
export interface Filo {
  id: string;
  ad: string;
  kisaltma: string;
  renk: string;
  kurucu: string;
  reis: string;
  subaylar?: string[];
  duyuru?: string;
  duyuruYazan?: string;
  duyuruZaman?: number;
  surum: number;
  geriYuklendi: boolean;
  vergiOran?: number;
  vergiZaman?: number; // son değişiklik (ms): 12 saat kilidi
  hazineAltin?: number;
  hazineInci?: number;
  vergiKazanc?: ReturnType<typeof vergiKazancTemizle>; // market payı hangi denizden geldi
  defter?: DefterKayit[]; // kasaya giren ve çıkanlar
  kereste?: number;
  emek?: number; // toplam: Filo Seviyesi
  emekGun?: { gun: string; puan: number };
  emekDun?: { gun: string; puan: number };
  oyuncuGun?: { gun: string; puan: number }; // o gün oyuna giren üye sayısı: Dökümhane üretimi
  oyuncuDun?: { gun: string; puan: number };
  aylik?: { ay: string; npc: number; alinan: number };
  mesai?: { gun: string; alinan: number };
  sevkiyatGun?: string;
  muttefikler?: string[];
  dusmanlar?: string[];
  muttefikGelen?: string[];
  muttefikGiden?: string[];
  uyeler: FiloUye[];
  basvurular?: FiloBasvuru[];
}

const filolar = new Map<string, Filo>();
const uyeFilo = new Map<string, string>();
const dagilan = new Set<string>(); // Dağıtılan filolar eski bir kopyadan yeniden canlanmasın
const bugun = () => tsiSaatBilgi().gunAnahtar;
const ayni = (a: string, b: string) => a.toLocaleLowerCase('tr-TR') === b.toLocaleLowerCase('tr-TR');

try {
  const kayit = JSON.parse(fs.readFileSync(DOSYA, 'utf8'));
  for (const id of kayit.dagilan || []) dagilan.add(id);
  for (const f of kayit.filolar || []) ekle(f);
} catch (e: any) {
  if (e?.code !== 'ENOENT') console.error('[filo] Kayıt okunamadı:', e?.message);
}

function ekle(f: Filo) {
  if (!Array.isArray(f.basvurular)) f.basvurular = [];
  f.vergiOran = filoVergiTemizle(f.vergiOran);
  f.vergiZaman = Math.min(Date.now(), Math.max(0, Number(f.vergiZaman) || 0));
  f.hazineAltin = Math.max(0, Math.round(Number(f.hazineAltin) || 0));
  f.hazineInci = Math.max(0, Math.round(Number(f.hazineInci) || 0));
  f.vergiKazanc = vergiKazancTemizle(f.vergiKazanc);
  f.defter = defterTemizle(f.defter);
  Object.assign(f, filoEmekTemizle(f));
  Object.assign(f, filoDiplomasiTemizle(f));
  f.subaylar = filoSubaylarTemizle(f.subaylar, f.uyeler, f.reis, filoYoneticiTavan(f));
  f.duyuru = filoDuyuruTemizle(f.duyuru || '');
  f.duyuruYazan = String(f.duyuruYazan || '').slice(0, 20);
  f.duyuruZaman = Math.max(0, Number(f.duyuruZaman) || 0);
  filolar.set(f.id, f);
  for (const u of f.uyeler) uyeFilo.set(u.no, f.id);
}

// Sunucu ilk açıldığında liste tamamen boş kalmasın diye başlangıç limanının öncü filosu hazır bulunur
function varsayilanFiloKontrol() {
  if (filolar.size > 0) return;
  const oncu: Filo = {
    id: 'f_demirtac0001',
    ad: 'Adalar Öncüleri',
    kisaltma: 'ADA',
    renk: '#d4a756',
    kurucu: 'npc_rodrigo_0001',
    reis: 'npc_rodrigo_0001',
    subaylar: [],
    duyuru: 'Yeni kaptanlar hoş geldi! Tüm denizlerde sancağımızı dalgalandırın.',
    duyuruYazan: 'Amiral Rodrigo',
    duyuruZaman: Date.now(),
    surum: 1,
    geriYuklendi: false,
    uyeler: [{ no: 'npc_rodrigo_0001', ad: 'Amiral Rodrigo', gun: bugun(), onayli: true }],
    basvurular: []
  };
  ekle(oncu);
}
varsayilanFiloKontrol();

let yazimBekliyor: NodeJS.Timeout | null = null;
function kaydet() {
  if (yazimBekliyor) return;
  yazimBekliyor = setTimeout(() => {
    yazimBekliyor = null;
    const gecici = DOSYA + '.tmp';
    const veri = JSON.stringify({ filolar: [...filolar.values()], dagilan: [...dagilan].slice(-2000) });
    fs.promises.writeFile(gecici, veri).then(() => fs.promises.rename(gecici, DOSYA)).catch(e => console.error('[filo] Kayıt yazılamadı:', e?.message));
  }, 500);
}

export const uyeNoUret = (kimlik: any): string =>
  typeof kimlik === 'string' && /^[0-9a-f]{32}$/.test(kimlik) ? createHash('sha256').update(kimlik).digest('hex').slice(0, 16) : '';
export const filoBul = (no: string): Filo | null => (no && filolar.get(uyeFilo.get(no) || '')) || null;
export const aktifUyeSay = (f: Filo): number => { const g = bugun(); return f.uyeler.filter(u => u.gun === g).length; };

/** Üyenin kendi kopyası filoyu yalnız sunucuda yoksa (ya da kopyadan kurulmuş daha eski hâli varsa) geri getirir. */
const sv15 = (v: any) => Math.max(1, Math.min(15, Math.round(Number(v)) || 1));

function kopyadanYukle(no: string, k: any) {
  if (!k || typeof k !== 'object' || !/^f_[0-9a-f]{12}$/.test(String(k.id)) || dagilan.has(k.id)) return;
  const mevcut = filolar.get(k.id);
  const surum = Math.max(1, Math.min(1e6, Math.floor(Number(k.surum)) || 1));
  // Haraç kazancı yalnız yöneticilerin kopyasındadır: filo önce bir üyenin kopyasından kurulduysa sonradan tamamlanır
  if (mevcut?.geriYuklendi && filoYoneticiMi(mevcut, no) && !Object.keys(mevcut.vergiKazanc || {}).length) mevcut.vergiKazanc = vergiKazancTemizle(k.vergiKazanc);
  if (mevcut && !(mevcut.geriYuklendi && surum > mevcut.surum && mevcut.uyeler.some(u => u.no === no))) return;
  const ad = filoAdTemizle(k.ad), kisaltma = kisaltmaTemizle(k.kisaltma);
  if (filoBilgiHatasi(ad, kisaltma) || !Array.isArray(k.uyeler)) return;
  const uyeler: FiloUye[] = [];
  for (const u of k.uyeler.slice(0, FILO_MAX_UYE)) {
    const uno = String(u?.no || '');
    const baska = uyeFilo.get(uno);
    if (!/^[0-9a-f]{16}$/.test(uno) || uyeler.some(x => x.no === uno) || (baska && baska !== k.id)) continue;
    const eski = mevcut?.uyeler.find(x => x.no === uno);
    uyeler.push({ no: uno, ad: String(u.ad || 'Kaptan').slice(0, 20), gun: eski?.gun || '', onayli: !!eski?.onayli, bagisAltin: Math.max(0, Math.round(Number(u.bagisAltin) || 0)), bagisInci: Math.max(0, Math.round(Number(u.bagisInci) || 0)), seviye: sv15(u.seviye), rutbeSv: sv15(u.rutbeSv), ...uyeEmekTemizle(u) });
  }
  if (!uyeler.some(u => u.no === no)) return;
  for (const u of mevcut?.uyeler || []) uyeFilo.delete(u.no);
  const reis = uyeler.some(u => u.no === k.reis) ? k.reis : uyeler[0].no;
  ekle({
    id: k.id,
    ad,
    kisaltma,
    renk: filoRenkDogrula(k.renk),
    kurucu: String(k.kurucu || '').slice(0, 16),
    reis,
    subaylar: filoSubaylarTemizle(k.subaylar, uyeler, reis, filoYoneticiTavan(k)),
    duyuru: filoDuyuruTemizle(k.duyuru || ''),
    duyuruYazan: String(k.duyuruYazan || '').slice(0, 20),
    duyuruZaman: Math.max(0, Number(k.duyuruZaman) || 0),
    surum,
    geriYuklendi: true,
    vergiOran: filoVergiTemizle(k.vergiOran),
    vergiZaman: k.vergiZaman,
    hazineAltin: Math.max(0, Math.round(Number(k.hazineAltin) || 0)),
    hazineInci: Number(k.hazineInci) || 0,
    vergiKazanc: k.vergiKazanc,
    defter: k.defter,
    ...filoEmekTemizle(k),
    ...filoDiplomasiTemizle(k),
    uyeler
  });
}

/** Girişte çağrılır: gerekirse kopyadan geri kurar, üyeyi bugün aktif sayar. */
export function filoGiris(no: string, ad: string, kopya: any): Filo | null {
  if (!no) return null;
  if (!filoBul(no) || filoBul(no)!.id === kopya?.id) kopyadanYukle(no, kopya);
  const f = filoBul(no);
  const u = f?.uyeler.find(x => x.no === no);
  if (!f || !u) return null;
  // Başkasının kopyasında adı geçen kaptan, kendi kopyası da aynı filoyu göstermiyorsa üye sayılmaz
  if (!u.onayli && kopya?.id !== f.id) { filodanCikar(no); return null; }
  u.onayli = true;
  u.ad = ad;
  u.gun = bugun();
  kaydet();
  return f;
}

export function filoAktifIsaretle(no: string): boolean {
  const u = filoBul(no)?.uyeler.find(x => x.no === no);
  const g = bugun();
  if (!u || u.gun === g) return false;
  u.gun = g;
  kaydet();
  return true;
}

export function filoKur(no: string, kaptanAd: string, veri: any): { filo?: Filo; hata?: string } {
  if (!no) return { hata: 'Filo kurmak için sayfayı yenile.' };
  if (filoBul(no)) return { hata: 'Zaten bir filodasın.' };
  const ad = filoAdTemizle(veri?.ad), kisaltma = kisaltmaTemizle(veri?.kisaltma);
  const hata = filoBilgiHatasi(ad, kisaltma);
  if (hata) return { hata };
  for (const f of filolar.values()) {
    if (ayni(f.ad, ad)) return { hata: `“${ad}” adında bir filo zaten var.` };
    if (f.kisaltma === kisaltma) return { hata: `${kisaltma} kısaltması alınmış, başka bir tane seç.` };
  }
  const filo: Filo = {
    id: 'f_' + randomBytes(6).toString('hex'),
    ad,
    kisaltma,
    renk: filoRenkDogrula(veri?.renk),
    kurucu: no,
    reis: no,
    subaylar: [],
    duyuru: '',
    duyuruYazan: '',
    duyuruZaman: 0,
    surum: 1,
    geriYuklendi: false,
    vergiOran: 0,
    hazineAltin: 0,
    uyeler: [{ no, ad: kaptanAd, gun: bugun(), onayli: true }]
  };
  ekle(filo);
  kaydet();
  return { filo };
}

export function filoyaKatil(filoId: string, no: string, ad: string): { filo?: Filo; hata?: string } {
  const filo = filolar.get(filoId);
  if (!filo) return { hata: 'Bu filo dağılmış.' };
  if (!no || filoBul(no)) return { hata: 'Zaten bir filodasın.' };
  if (filo.uyeler.length >= FILO_MAX_UYE) return { hata: `Filo dolu (en fazla ${FILO_MAX_UYE} kaptan).` };
  filo.uyeler.push({ no, ad, gun: bugun(), onayli: true });
  filo.surum++;
  uyeFilo.set(no, filo.id);
  kaydet();
  return { filo };
}

/** Ayrılma ve çıkarılma. Başkan ayrılırsa filo önce en eski Yöneticiye, yoksa en eski üyeye geçer; son üye ayrılınca filo dağılır. */
export function filodanCikar(no: string): Filo | null {
  const f = filoBul(no);
  if (!f) return null;
  f.uyeler = f.uyeler.filter(u => u.no !== no);
  f.subaylar = filoSubaylarTemizle((f.subaylar || []).filter(s => s !== no), f.uyeler, f.reis, filoYoneticiTavan(f));
  uyeFilo.delete(no);
  f.surum++;
  if (!f.uyeler.length) {
    filolar.delete(f.id);
    dagilan.add(f.id);
    for (const d of filolar.values()) {
      d.muttefikler = (d.muttefikler || []).filter(id => id !== f.id);
      d.dusmanlar = (d.dusmanlar || []).filter(id => id !== f.id);
      d.muttefikGelen = (d.muttefikGelen || []).filter(id => id !== f.id);
      d.muttefikGiden = (d.muttefikGiden || []).filter(id => id !== f.id);
    }
  }
  else if (f.reis === no) {
    const devirSubay = (f.subaylar || []).find(s => f.uyeler.some(u => u.no === s));
    f.reis = devirSubay || f.uyeler[0].no;
    f.subaylar = filoSubaylarTemizle(f.subaylar, f.uyeler, f.reis, filoYoneticiTavan(f));
  }
  kaydet();
  return f;
}

export function filoSubayDegistir(reisNo: string, hedefNo: string, subayYap: boolean): { filo?: Filo; hedefAd?: string; hata?: string } {
  const f = filoBul(reisNo);
  if (!f || f.reis !== reisNo) return { hata: 'Yöneticiyi yalnız Filo Başkanı atar.' };
  if (!hedefNo || hedefNo === reisNo) return { hata: 'Geçersiz üye.' };
  const uye = f.uyeler.find(u => u.no === hedefNo);
  if (!uye) return { hata: 'Üye bulunamadı.' };
  const tavan = filoYoneticiTavan(f), mevcut = filoSubaylarTemizle(f.subaylar, f.uyeler, f.reis, tavan);
  if (subayYap) {
    if (mevcut.includes(hedefNo)) return { filo: f, hedefAd: uye.ad };
    if (mevcut.length >= tavan) return { hata: `En fazla ${tavan} Yönetici atanabilir.` };
    f.subaylar = [...mevcut, hedefNo];
  } else {
    f.subaylar = mevcut.filter(s => s !== hedefNo);
  }
  f.surum++;
  kaydet();
  return { filo: f, hedefAd: uye.ad };
}

export function filoDuyuruGuncelle(uyeNo: string, yazanAd: string, metin: any): { filo?: Filo; hata?: string } {
  const f = filoBul(uyeNo);
  if (!f || !filoYoneticiMi(f, uyeNo)) return { hata: 'Duyuruyu yalnız Filo Başkanı ve Yöneticiler düzenler.' };
  f.duyuru = filoDuyuruTemizle(metin);
  f.duyuruYazan = String(yazanAd || 'Yönetim').slice(0, 20);
  f.duyuruZaman = Date.now();
  f.surum++;
  kaydet();
  return { filo: f };
}

export function filoRenkDegistir(f: Filo, renk: any) {
  f.renk = filoRenkDogrula(renk);
  f.surum++;
  kaydet();
}

/** Oran değiştiyse true; aynı oran ya da 12 saat kilidi sürüyorsa hiçbir şey yapmaz. */
export function filoVergiDegistir(f: Filo, oran: any): boolean {
  const yeni = filoVergiTemizle(oran);
  if (yeni === f.vergiOran || filoVergiKilidi(f) > 0) return false;
  f.vergiOran = yeni;
  f.vergiZaman = Date.now();
  f.surum++;
  kaydet();
  return true;
}

/** Hazine ya da bağış dışarıda değişti (Filo Adası): sürümü artırır, kaydeder. */
export function filoDegisti(f: Filo) { f.surum++; kaydet(); }

export function filoHazineEkle(f: Filo, miktar: number, tur: 'vergi' | 'gorev', kim: string, harita = ''): number {
  const m = Math.max(0, Math.round(Number(miktar) || 0));
  if (m <= 0) return f.hazineAltin || 0;
  f.hazineAltin = Math.max(0, Math.round((f.hazineAltin || 0) + m));
  defterYaz(f, tur, { kim, harita, altin: m });
  f.surum++;
  kaydet();
  return f.hazineAltin;
}

/** Hazine dışındaki sayaçlar (emek, gemi sayısı) sık değişir: sürüm artmadan kaydedilir. */
export const filoKaydet = () => kaydet();

export function filoIdIleBul(filoId: string): Filo | null {
  return filolar.get(String(filoId || '')) || null;
}

export function filoListesiAl(benNo: string) {
  varsayilanFiloKontrol();
  return [...filolar.values()]
    .map(f => {
      const reis = f.uyeler.find(u => u.no === f.reis) || f.uyeler[0];
      const aktif = aktifUyeSay(f);
      const basvurdum = !!(benNo && (f.basvurular || []).some(b => b.no === benNo));
      return {
        id: f.id,
        ad: f.ad,
        kisaltma: f.kisaltma,
        renk: f.renk,
        reisAd: reis?.ad || 'Kaptan',
        uyeSayi: f.uyeler.length,
        maxUye: FILO_MAX_UYE,
        aktif,
        emek: f.emek || 0,
        vergiOran: filoVergiTemizle(f.vergiOran),
        hazineAltin: Math.max(0, Math.round(Number(f.hazineAltin) || 0)),
        duyuru: filoDuyuruTemizle(f.duyuru || ''),
        basvurdum
      };
    })
    .sort((a, b) => b.uyeSayi - a.uyeSayi || b.aktif - a.aktif || a.ad.localeCompare(b.ad, 'tr'));
}

export function filoBasvur(filoId: string, no: string, ad: string, seviye: number, notMetin: any): { filo?: Filo; hata?: string } {
  const f = filolar.get(String(filoId || ''));
  if (!f) return { hata: 'Bu filo bulunamadı.' };
  if (!no) return { hata: 'Başvuru için sayfayı yenile.' };
  if (filoBul(no)) return { hata: 'Zaten bir filodasın.' };
  if (f.uyeler.length >= FILO_MAX_UYE) return { hata: `Bu filo dolu (${FILO_MAX_UYE}/${FILO_MAX_UYE}).` };
  if (!Array.isArray(f.basvurular)) f.basvurular = [];
  if (f.basvurular.some(b => b.no === no)) return { hata: 'Bu filoya zaten başvurdun.' };
  const not = String(notMetin ?? '').replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
  f.basvurular.push({
    no,
    ad: String(ad || 'Kaptan').slice(0, 20),
    seviye: Math.max(1, Math.round(Number(seviye) || 1)),
    not: not || 'Filonuza katılmak istiyorum!',
    zaman: Date.now()
  });
  if (f.basvurular.length > 25) f.basvurular.splice(0, f.basvurular.length - 25);
  kaydet();
  return { filo: f };
}

export function filoBasvuruYanitla(yetkiliNo: string, adayNo: string, kabul: boolean): { filo?: Filo; adayAd?: string; hata?: string } {
  const f = filoBul(yetkiliNo);
  if (!f || !filoYoneticiMi(f, yetkiliNo)) return { hata: 'Başvuruları yalnız Filo Başkanı ve Yöneticiler yanıtlar.' };
  if (!Array.isArray(f.basvurular)) f.basvurular = [];
  const idx = f.basvurular.findIndex(b => b.no === adayNo);
  if (idx < 0) return { hata: 'Başvuru bulunamadı.' };
  const [basvuru] = f.basvurular.splice(idx, 1);
  if (!kabul) {
    kaydet();
    return { filo: f, adayAd: basvuru.ad };
  }
  const sonuc = filoyaKatil(f.id, basvuru.no, basvuru.ad);
  if (sonuc.hata) {
    kaydet();
    return { hata: sonuc.hata };
  }
  // Kabul edilen kaptanın diğer filolardaki açık başvurularını temizle
  for (const diger of filolar.values()) {
    if (diger.basvurular?.length) diger.basvurular = diger.basvurular.filter(b => b.no !== basvuru.no);
  }
  kaydet();
  return { filo: f, adayAd: basvuru.ad };
}

// ---- Filo Diplomasisi (3 Müttefik + Sınırsız Düşman) & Kaçakçı Hazine Senkronu ----
export function filoMuttefikMi(filoAId?: string | null, filoBId?: string | null): boolean {
  if (!filoAId || !filoBId) return false;
  if (filoAId === filoBId) return true;
  const a = filolar.get(filoAId);
  return !!(a?.muttefikler?.includes(filoBId));
}

export function filoDusmanMi(filoAId?: string | null, filoBId?: string | null): boolean {
  if (!filoAId || !filoBId || filoAId === filoBId) return false;
  const a = filolar.get(filoAId), b = filolar.get(filoBId);
  return !!(a?.dusmanlar?.includes(filoBId) || b?.dusmanlar?.includes(filoAId));
}

export function filoKarsiDusmanlar(filoId: string): string[] {
  const cikti: string[] = [];
  for (const d of filolar.values()) {
    if (d.id !== filoId && d.dusmanlar?.includes(filoId)) cikti.push(d.id);
  }
  return cikti;
}

export function filoOzetListe(ids?: string[]): Array<{ id: string; ad: string; kisaltma: string; renk: string }> {
  const sonuc: Array<{ id: string; ad: string; kisaltma: string; renk: string }> = [];
  for (const id of ids || []) {
    const f = filolar.get(id);
    if (f) sonuc.push({ id: f.id, ad: f.ad, kisaltma: f.kisaltma, renk: f.renk });
  }
  return sonuc;
}

function muttefikBagla(a: Filo, b: Filo) {
  a.muttefikGelen = (a.muttefikGelen || []).filter(x => x !== b.id);
  a.muttefikGiden = (a.muttefikGiden || []).filter(x => x !== b.id);
  b.muttefikGelen = (b.muttefikGelen || []).filter(x => x !== a.id);
  b.muttefikGiden = (b.muttefikGiden || []).filter(x => x !== a.id);
  a.dusmanlar = (a.dusmanlar || []).filter(x => x !== b.id);
  b.dusmanlar = (b.dusmanlar || []).filter(x => x !== a.id);
  a.muttefikler = [...new Set([...(a.muttefikler || []), b.id])].slice(0, FILO_MAX_MUTTEFIK);
  b.muttefikler = [...new Set([...(b.muttefikler || []), a.id])].slice(0, FILO_MAX_MUTTEFIK);
}

function muttefikKopar(a: Filo, b: Filo) {
  a.muttefikler = (a.muttefikler || []).filter(x => x !== b.id);
  b.muttefikler = (b.muttefikler || []).filter(x => x !== a.id);
  a.muttefikGelen = (a.muttefikGelen || []).filter(x => x !== b.id);
  a.muttefikGiden = (a.muttefikGiden || []).filter(x => x !== b.id);
  b.muttefikGelen = (b.muttefikGelen || []).filter(x => x !== a.id);
  b.muttefikGiden = (b.muttefikGiden || []).filter(x => x !== a.id);
}

export function filoDiplomasiIsle(uyeNo: string, islem: string, hedefFiloId: string): {
  filo?: Filo;
  hedefFilo?: Filo;
  mesaj?: string;
  hedefMesaj?: string;
  hata?: string;
} {
  const f = filoBul(uyeNo);
  if (!f || !filoYoneticiMi(f, uyeNo)) return { hata: 'Diplomasiyi yalnız Filo Başkanı ve Yöneticiler yönetir.' };
  const h = filolar.get(String(hedefFiloId || ''));
  if (!h || h.id === f.id) return { hata: 'Hedef filo bulunamadı.' };

  Object.assign(f, filoDiplomasiTemizle(f));
  Object.assign(h, filoDiplomasiTemizle(h));

  if (islem === 'muttefik_teklif') {
    if (f.muttefikler!.includes(h.id)) return { hata: `${h.ad} zaten müttefikin.` };
    if (f.muttefikler!.length >= FILO_MAX_MUTTEFIK) return { hata: `En fazla ${FILO_MAX_MUTTEFIK} müttefik eklenebilir.` };
    if (h.muttefikler!.length >= FILO_MAX_MUTTEFIK) return { hata: `${h.ad} filosunun müttefik kontenjanı (${FILO_MAX_MUTTEFIK}/${FILO_MAX_MUTTEFIK}) dolu.` };
    // Karşı taraf zaten bize teklif yolladıysa doğrudan müttefikliği mühürle
    if (f.muttefikGelen!.includes(h.id)) {
      muttefikBagla(f, h);
      f.surum++; h.surum++; kaydet();
      return {
        filo: f, hedefFilo: h,
        mesaj: `🤝 ${h.ad} [${h.kisaltma}] ile müttefiklik kuruldu!`,
        hedefMesaj: `🤝 ${f.ad} [${f.kisaltma}] ile müttefiklik kuruldu!`
      };
    }
    if (f.muttefikGiden!.includes(h.id)) return { hata: `${h.ad} filosuna zaten müttefiklik teklifi gönderildi.` };
    f.dusmanlar = f.dusmanlar!.filter(x => x !== h.id);
    f.muttefikGiden!.push(h.id);
    if (!h.muttefikGelen!.includes(f.id)) h.muttefikGelen!.push(f.id);
    f.surum++; h.surum++; kaydet();
    return {
      filo: f, hedefFilo: h,
      mesaj: `✉ ${h.ad} [${h.kisaltma}] filosuna müttefiklik teklifi gönderildi.`,
      hedefMesaj: `🤝 ${f.ad} [${f.kisaltma}] filosu müttefiklik teklif ediyor! (Yönetim sekmesinden yanıtla)`
    };
  }

  if (islem === 'muttefik_iptal') {
    f.muttefikGiden = f.muttefikGiden!.filter(x => x !== h.id);
    h.muttefikGelen = h.muttefikGelen!.filter(x => x !== f.id);
    f.surum++; h.surum++; kaydet();
    return { filo: f, hedefFilo: h, mesaj: `${h.ad} müttefiklik teklifi geri çekildi.` };
  }

  if (islem === 'muttefik_kabul') {
    if (!f.muttefikGelen!.includes(h.id)) return { hata: 'Bekleyen müttefiklik teklifi bulunamadı.' };
    if (f.muttefikler!.length >= FILO_MAX_MUTTEFIK) return { hata: `Filonuzda en fazla ${FILO_MAX_MUTTEFIK} müttefik olabilir.` };
    if (h.muttefikler!.length >= FILO_MAX_MUTTEFIK) return { hata: `${h.ad} filosunun müttefik sınırı dolmuş.` };
    muttefikBagla(f, h);
    f.surum++; h.surum++; kaydet();
    return {
      filo: f, hedefFilo: h,
      mesaj: `🤝 ${h.ad} [${h.kisaltma}] artık müttefikiniz!`,
      hedefMesaj: `🤝 ${f.ad} [${f.kisaltma}] müttefiklik teklifinizi kabul etti!`
    };
  }

  if (islem === 'muttefik_red') {
    f.muttefikGelen = f.muttefikGelen!.filter(x => x !== h.id);
    h.muttefikGiden = h.muttefikGiden!.filter(x => x !== f.id);
    f.surum++; h.surum++; kaydet();
    return {
      filo: f, hedefFilo: h,
      mesaj: `${h.ad} müttefiklik teklifi reddedildi.`,
      hedefMesaj: `${f.ad} [${f.kisaltma}] müttefiklik teklifini reddetti.`
    };
  }

  if (islem === 'muttefik_boz') {
    if (!f.muttefikler!.includes(h.id)) return { hata: 'Bu filoyla müttefik değilsiniz.' };
    muttefikKopar(f, h);
    f.surum++; h.surum++; kaydet();
    return {
      filo: f, hedefFilo: h,
      mesaj: `${h.ad} [${h.kisaltma}] ile müttefiklik sonlandırıldı.`,
      hedefMesaj: `${f.ad} [${f.kisaltma}] müttefikliği sonlandırdı.`
    };
  }

  if (islem === 'dusman_ekle') {
    const eskiMuttefik = f.muttefikler!.includes(h.id);
    muttefikKopar(f, h);
    if (!f.dusmanlar!.includes(h.id)) f.dusmanlar!.push(h.id);
    f.surum++; if (eskiMuttefik) h.surum++;
    kaydet();
    return {
      filo: f, hedefFilo: h,
      mesaj: `⚔ ${h.ad} [${h.kisaltma}] düşman ilan edildi!`,
      hedefMesaj: `⚔ ${f.ad} [${f.kisaltma}] filonuza düşmanlık ilan etti!`
    };
  }

  if (islem === 'dusman_cikar') {
    f.dusmanlar = f.dusmanlar!.filter(x => x !== h.id);
    f.surum++; kaydet();
    return {
      filo: f, hedefFilo: h,
      mesaj: `${h.ad} [${h.kisaltma}] düşman listesinden çıkarıldı.`
    };
  }

  return { hata: 'Geçersiz diplomasi işlemi.' };
}

export function filoKacakciHazineAl(uyeNo: string, malId: string, adaSayi: number, enUzunGun: number, gun: string): {
  filo?: Filo;
  mal?: any;
  hata?: string;
} {
  const f = filoBul(uyeNo);
  const u = f?.uyeler.find(x => x.no === uyeNo);
  const m = FILO_KACAKCI_MALLAR.find((x: any) => x.id === malId && x.para === 'hazine');
  if (!f || !u || !m) return { hata: 'Geçersiz kaçakçı ürünü.' };
  if (m.yoneticiGerek && !filoYoneticiMi(f, uyeNo)) return { hata: 'Filo Kasası İkmalini yalnız Başkan ve Yöneticiler alabilir.' };
  if (adaSayi < (m.gerekAda || 1)) return { hata: 'Bu ürün için filonuzun en az 1 Filo Adasına sahip olması gerekir.' };
  if ((m.gerekGun || 0) > 0 && enUzunGun < m.gerekGun) return { hata: `Bu ürün için ${m.gerekGun} günlük kesintisiz ada hakimiyeti gerekir.` };
  if (u.kacakHazineGun === gun) return { hata: 'Bugünkü Filo Kasası İkmali hakkını kullandın.' };
  const fiyat = Math.max(0, Math.round(Number(m.fiyat) || 0));
  if ((f.hazineAltin || 0) < fiyat) return { hata: `Filo Kasasında yeterli Altın yok! (${fiyat.toLocaleString('tr-TR')} Altın gerekli)` };
  f.hazineAltin = Math.max(0, Math.round((f.hazineAltin || 0) - fiyat));
  u.kacakHazineGun = gun;
  defterYaz(f, 'kacakci', { kim: u.ad, ek: m.ad, altin: -fiyat });
  f.surum++;
  kaydet();
  return { filo: f, mal: m };
}
