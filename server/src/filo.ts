import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  FILO_MAX_UYE, FILO_MAX_SUBAY, FILO_SEFER_AYAKLAR, FILO_SEFER_BUYUK_ODUL,
  filoAdTemizle, filoBilgiHatasi, filoDuyuruTemizle, filoHaftaAnahtari,
  filoRenkDogrula, filoSeferHaritaUygunMu, filoSeferTemizle,
  filoSubaylarTemizle, filoVergiTemizle, filoYoneticiMi, kisaltmaTemizle
} from '../../shared/filo.js';
import { tsiSaatBilgi } from '../../shared/kuzeyIcerik.js';

// Filolar tüm haritaların (odaların) ortak kaydıdır. Oyuncu hesabı olmadığı için üye, tarayıcısındaki gizli
// anahtarın özetiyle tanınır. Render yeniden başlayınca diski sildiğinden her üyenin tarayıcısı filosunun son
// kopyasını saklar; kayıt yoksa filo girişte bu kopyadan geri kurulur.
// shortcut: kopyalar imzasızdır, kalıcı çözüm gerçek bir veritabanıdır.
const DOSYA = process.env.FILO_DOSYA || path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'filolar.json');

export interface FiloUye { no: string; ad: string; gun: string; onayli: boolean; bagisAltin?: number; bagisInci?: number }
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
  sefer?: any;
  surum: number;
  geriYuklendi: boolean;
  vergiOran?: number;
  hazineAltin?: number;
  hazineInci?: number;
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
  f.hazineAltin = Math.max(0, Math.round(Number(f.hazineAltin) || 0));
  f.hazineInci = Math.max(0, Math.round(Number(f.hazineInci) || 0));
  f.subaylar = filoSubaylarTemizle(f.subaylar, f.uyeler, f.reis);
  f.duyuru = filoDuyuruTemizle(f.duyuru || '');
  f.duyuruYazan = String(f.duyuruYazan || '').slice(0, 20);
  f.duyuruZaman = Math.max(0, Number(f.duyuruZaman) || 0);
  f.sefer = filoSeferTemizle(f.sefer, f.uyeler.length);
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
    duyuru: 'Yeni kaptanlar hoş geldi! Haftalık sefere katılıp tüm denizlerde sancağımızı dalgalandırın.',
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
function kopyadanYukle(no: string, k: any) {
  if (!k || typeof k !== 'object' || !/^f_[0-9a-f]{12}$/.test(String(k.id)) || dagilan.has(k.id)) return;
  const mevcut = filolar.get(k.id);
  const surum = Math.max(1, Math.min(1e6, Math.floor(Number(k.surum)) || 1));
  if (mevcut && !(mevcut.geriYuklendi && surum > mevcut.surum && mevcut.uyeler.some(u => u.no === no))) return;
  const ad = filoAdTemizle(k.ad), kisaltma = kisaltmaTemizle(k.kisaltma);
  if (filoBilgiHatasi(ad, kisaltma) || !Array.isArray(k.uyeler)) return;
  const uyeler: FiloUye[] = [];
  for (const u of k.uyeler.slice(0, FILO_MAX_UYE)) {
    const uno = String(u?.no || '');
    const baska = uyeFilo.get(uno);
    if (!/^[0-9a-f]{16}$/.test(uno) || uyeler.some(x => x.no === uno) || (baska && baska !== k.id)) continue;
    const eski = mevcut?.uyeler.find(x => x.no === uno);
    uyeler.push({ no: uno, ad: String(u.ad || 'Kaptan').slice(0, 20), gun: eski?.gun || '', onayli: !!eski?.onayli, bagisAltin: Math.max(0, Math.round(Number(u.bagisAltin) || 0)), bagisInci: Math.max(0, Math.round(Number(u.bagisInci) || 0)) });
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
    subaylar: filoSubaylarTemizle(k.subaylar, uyeler, reis),
    duyuru: filoDuyuruTemizle(k.duyuru || ''),
    duyuruYazan: String(k.duyuruYazan || '').slice(0, 20),
    duyuruZaman: Math.max(0, Number(k.duyuruZaman) || 0),
    sefer: filoSeferTemizle(k.sefer, uyeler.length),
    surum,
    geriYuklendi: true,
    vergiOran: filoVergiTemizle(k.vergiOran),
    hazineAltin: Math.max(0, Math.round(Number(k.hazineAltin) || 0)),
    hazineInci: Number(k.hazineInci) || 0,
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
  f.sefer = filoSeferTemizle(f.sefer, f.uyeler.length);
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
    sefer: filoSeferTemizle(null, 1),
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

/** Ayrılma ve çıkarılma. Reis ayrılırsa sancak önce en eski Subaya, yoksa en eski üyeye geçer; son üye ayrılınca filo dağılır. */
export function filodanCikar(no: string): Filo | null {
  const f = filoBul(no);
  if (!f) return null;
  f.uyeler = f.uyeler.filter(u => u.no !== no);
  f.subaylar = filoSubaylarTemizle((f.subaylar || []).filter(s => s !== no), f.uyeler, f.reis);
  uyeFilo.delete(no);
  f.surum++;
  if (!f.uyeler.length) { filolar.delete(f.id); dagilan.add(f.id); }
  else if (f.reis === no) {
    const devirSubay = (f.subaylar || []).find(s => f.uyeler.some(u => u.no === s));
    f.reis = devirSubay || f.uyeler[0].no;
    f.subaylar = filoSubaylarTemizle(f.subaylar, f.uyeler, f.reis);
  }
  kaydet();
  return f;
}

export function filoSubayDegistir(reisNo: string, hedefNo: string, subayYap: boolean): { filo?: Filo; hedefAd?: string; hata?: string } {
  const f = filoBul(reisNo);
  if (!f || f.reis !== reisNo) return { hata: 'Sadece Sancak Reisi Subay atayabilir.' };
  if (!hedefNo || hedefNo === reisNo) return { hata: 'Geçersiz üye.' };
  const uye = f.uyeler.find(u => u.no === hedefNo);
  if (!uye) return { hata: 'Üye bulunamadı.' };
  const mevcut = filoSubaylarTemizle(f.subaylar, f.uyeler, f.reis);
  if (subayYap) {
    if (mevcut.includes(hedefNo)) return { filo: f, hedefAd: uye.ad };
    if (mevcut.length >= FILO_MAX_SUBAY) return { hata: `En fazla ${FILO_MAX_SUBAY} Subay atanabilir.` };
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
  if (!f || !filoYoneticiMi(f, uyeNo)) return { hata: 'Duyuruyu yalnızca Sancak Reisi veya Subaylar düzenleyebilir.' };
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

export function filoVergiDegistir(f: Filo, oran: any): number {
  f.vergiOran = filoVergiTemizle(oran);
  f.surum++;
  kaydet();
  return f.vergiOran;
}

/** Hazine ya da bağış dışarıda değişti (Filo Adası): sürümü artırır, kaydeder. */
export function filoDegisti(f: Filo) { f.surum++; kaydet(); }

export function filoHazineEkle(f: Filo, miktar: number): number {
  const m = Math.max(0, Math.round(Number(miktar) || 0));
  if (m <= 0) return f.hazineAltin || 0;
  f.hazineAltin = Math.max(0, Math.round((f.hazineAltin || 0) + m));
  f.surum++;
  kaydet();
  return f.hazineAltin;
}

export function filoIdIleBul(filoId: string): Filo | null {
  return filolar.get(String(filoId || '')) || null;
}

export function filoSeferIlerlet(f: Filo, haritaId: string, bossMu: boolean, uyeNo: string): { degisti: boolean; tamamlananAd?: string } {
  const hafta = filoHaftaAnahtari();
  f.sefer = filoSeferTemizle(f.sefer, f.uyeler.length, hafta);
  let degisti = false;
  let tamamlananAd: string | undefined;
  for (const a of FILO_SEFER_AYAKLAR) {
    if (!filoSeferHaritaUygunMu(a, haritaId, bossMu)) continue;
    const durum = f.sefer.ayaklar[a.id];
    if (!durum || durum.bitti) continue;
    durum.ilerleme = Math.min(durum.hedef, (durum.ilerleme || 0) + (bossMu ? 2 : 1));
    degisti = true;
    if (uyeNo && !f.sefer.katilimcilar.includes(uyeNo)) f.sefer.katilimcilar.push(uyeNo);
    if (durum.ilerleme >= durum.hedef && !durum.bitti) {
      durum.bitti = true;
      tamamlananAd = a.ad;
      f.hazineAltin = Math.max(0, Math.round((f.hazineAltin || 0) + a.hazineAltin));
    }
  }
  if (degisti) {
    f.surum++;
    kaydet();
  }
  return { degisti, tamamlananAd };
}

export function filoSeferOdulAl(uyeNo: string, ayakId: string): { filo?: Filo; altin?: number; inci?: number; baslik?: string; hata?: string } {
  const f = filoBul(uyeNo);
  if (!f) return { hata: 'Önce bir filoda olmalısın.' };
  const hafta = filoHaftaAnahtari();
  f.sefer = filoSeferTemizle(f.sefer, f.uyeler.length, hafta);
  const katildi = f.sefer.katilimcilar.includes(uyeNo) || f.uyeler.length <= 1;
  if (!katildi) return { hata: 'Ödül almak için bu hafta sefere en az 1 gemi batırarak katılmalısın.' };

  if (ayakId === 'buyuk') {
    const hepsiBitti = FILO_SEFER_AYAKLAR.every(a => f.sefer.ayaklar[a.id]?.bitti);
    if (!hepsiBitti) return { hata: 'Büyük sandık için 3 sefer ayağının da bitmesi gerekir.' };
    if (f.sefer.buyukAlanlar.includes(uyeNo)) return { hata: 'Bu haftanın büyük sefer sandığını zaten aldın.' };
    f.sefer.buyukAlanlar.push(uyeNo);
    f.surum++;
    kaydet();
    return { filo: f, altin: FILO_SEFER_BUYUK_ODUL.altin, inci: FILO_SEFER_BUYUK_ODUL.inci, baslik: 'Haftalık Büyük Sefer Sandığı' };
  }

  const tanim = FILO_SEFER_AYAKLAR.find(a => a.id === ayakId);
  const durum = tanim ? f.sefer.ayaklar[tanim.id] : null;
  if (!tanim || !durum) return { hata: 'Sefer ayağı bulunamadı.' };
  if (!durum.bitti) return { hata: 'Bu sefer ayağı henüz tamamlanmadı.' };
  if (durum.alanlar.includes(uyeNo)) return { hata: 'Bu ayağın ödülünü zaten aldın.' };
  durum.alanlar.push(uyeNo);
  f.surum++;
  kaydet();
  return { filo: f, altin: tanim.odulAltin, inci: tanim.odulInci, baslik: tanim.ad };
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
  if (!f || !filoYoneticiMi(f, yetkiliNo)) return { hata: 'Başvuruları yalnızca Sancak Reisi veya Subaylar yanıtlayabilir.' };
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
