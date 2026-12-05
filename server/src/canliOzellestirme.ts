import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Compiled location is server/dist -> parent is server/
const SUNUCU_KOK = path.resolve(__dirname, '..');
const DURUM_DOSYA = path.join(SUNUCU_KOK, 'canli-ozellestirme.json');
const YELKEN_KLASOR = path.join(SUNUCU_KOK, 'canli-yelkenler');

export interface CanliAnaElit {
  olcek: number;
  govdeUzunluk: number;
  boya: Record<string, any>;
  armaDna: Record<string, any>;
  dnaOzet: string;
}

export interface CanliYelkenOge {
  id: string;
  elitSira: number;
  ad: string;
  kisaAd: string;
  fiyat: number;
  minFiyat: number;
  maxFiyat: number;
  para: string;
  gorselId: string;
  temelRenk: string;
  amblem: string;
  amblem2: string;
  desen: string;
  renkKod: string;
  aciklama: string;
  gorselUrl?: string;
  gorselSurum?: number;
}

export interface CanliOzellestirmeDurumu {
  surum: number;
  anaElit: CanliAnaElit | null;
  elitYelkenler: CanliYelkenOge[] | null;
  sonMesaj?: string;
}

const elitModelRef = () => GEMI_MODELLERI.find((m: any) => m.id === 'elit_gemi' || m.anaElit);

// Başlangıçtaki varsayılan ELİT GEMİ şeklini sıfırlama için sakla
const varsayilanAnaElit: CanliAnaElit | null = (() => {
  const m: any = elitModelRef();
  if (!m) return null;
  return {
    olcek: m.olcek,
    govdeUzunluk: m.govdeUzunluk,
    boya: m.boya ? JSON.parse(JSON.stringify(m.boya)) : {},
    armaDna: m.armaDna ? JSON.parse(JSON.stringify(m.armaDna)) : {},
    dnaOzet: m.dnaOzet || ''
  };
})();

let durum: CanliOzellestirmeDurumu = {
  surum: 0,
  anaElit: null,
  elitYelkenler: null,
  sonMesaj: ''
};

function anaElitModelineUygula(veri: CanliAnaElit | null) {
  const m: any = elitModelRef();
  const kaynak = veri || varsayilanAnaElit;
  if (!m || !kaynak) return;
  if (typeof kaynak.olcek === 'number' && Number.isFinite(kaynak.olcek)) {
    m.olcek = Math.max(0.75, Math.min(1.8, +kaynak.olcek.toFixed(2)));
  }
  if (typeof kaynak.govdeUzunluk === 'number' && Number.isFinite(kaynak.govdeUzunluk)) {
    m.govdeUzunluk = Math.max(0.8, Math.min(1.6, +kaynak.govdeUzunluk.toFixed(2)));
  }
  if (kaynak.boya && typeof kaynak.boya === 'object') {
    m.boya = { ...kaynak.boya };
  }
  if (kaynak.armaDna && typeof kaynak.armaDna === 'object') {
    m.armaDna = { ...kaynak.armaDna, boya: m.boya };
  }
  if (typeof kaynak.dnaOzet === 'string' && kaynak.dnaOzet.trim()) {
    m.dnaOzet = kaynak.dnaOzet.trim().slice(0, 140);
  }
}

function disktenYukle() {
  try {
    if (!fs.existsSync(DURUM_DOSYA)) return;
    const ham = JSON.parse(fs.readFileSync(DURUM_DOSYA, 'utf8'));
    if (ham && typeof ham === 'object') {
      durum = {
        surum: Number(ham.surum) || 1,
        anaElit: ham.anaElit || null,
        elitYelkenler: Array.isArray(ham.elitYelkenler) && ham.elitYelkenler.length ? ham.elitYelkenler : null,
        sonMesaj: typeof ham.sonMesaj === 'string' ? ham.sonMesaj : ''
      };
      if (durum.anaElit) anaElitModelineUygula(durum.anaElit);
    }
  } catch (e) {
    console.warn('[CanliOzellestirme] Diskten yüklenemedi:', e);
  }
}

function diskeKaydet() {
  try {
    fs.writeFileSync(DURUM_DOSYA, JSON.stringify(durum, null, 2), 'utf8');
  } catch (e) {
    console.warn('[CanliOzellestirme] Diske kaydedilemedi:', e);
  }
}

disktenYukle();

export function canliOzellestirmeAl(): CanliOzellestirmeDurumu {
  return {
    surum: durum.surum,
    anaElit: durum.anaElit,
    elitYelkenler: durum.elitYelkenler,
    sonMesaj: durum.sonMesaj || ''
  };
}

export function canliOzellestirmeVarMi(): boolean {
  return !!(durum.anaElit || (durum.elitYelkenler && durum.elitYelkenler.length));
}

export function canliAnaElitKaydet(d: any): CanliOzellestirmeDurumu {
  const mevcut: any = elitModelRef() || {};
  const boya = (d?.boya && typeof d.boya === 'object') ? { ...d.boya } : (mevcut.boya ? { ...mevcut.boya } : {});
  const armaDna: Record<string, any> = (d?.armaDna && typeof d.armaDna === 'object') ? { ...d.armaDna, boya } : { ...(mevcut.armaDna || {}), boya };
  const olcek = Math.max(0.75, Math.min(1.8, Number(d?.olcek) || mevcut.olcek || 1.22));
  const govdeUzunluk = Math.max(0.8, Math.min(1.6, Number(d?.govdeUzunluk) || Number(armaDna.govdeUzunluk) || mevcut.govdeUzunluk || 1.18));
  armaDna.govdeUzunluk = +govdeUzunluk.toFixed(2);

  const temiz: CanliAnaElit = {
    olcek: +olcek.toFixed(2),
    govdeUzunluk: +govdeUzunluk.toFixed(2),
    boya,
    armaDna,
    dnaOzet: String(d?.dnaOzet || mevcut.dnaOzet || 'ELİT GEMİ Özel Tasarım').slice(0, 140)
  };
  durum.anaElit = temiz;
  durum.surum = Date.now();
  durum.sonMesaj = '👑 Ana Elit Gemi şekli güncellendi ve tüm kaptanlara dağıtıldı!';
  anaElitModelineUygula(temiz);
  diskeKaydet();
  return canliOzellestirmeAl();
}

export function canliAnaElitSifirla(): CanliOzellestirmeDurumu {
  durum.anaElit = null;
  durum.surum = Date.now();
  durum.sonMesaj = '↺ Ana Elit Gemi varsayılan tasarımına döndürüldü!';
  anaElitModelineUygula(null);
  diskeKaydet();
  return canliOzellestirmeAl();
}

export function canliYelkenDosyaYolu(dosyaAd: string): string | null {
  const temiz = String(dosyaAd || '').replace(/[^a-z0-9_.-]/gi, '');
  if (!temiz || temiz.includes('..')) return null;
  const tam = path.join(YELKEN_KLASOR, temiz);
  if (!tam.startsWith(YELKEN_KLASOR)) return null;
  return fs.existsSync(tam) ? tam : null;
}

export function canliElitYelkenKaydet(d: any): { ok: boolean; hata?: string; durum?: CanliOzellestirmeDurumu; gorselUrl?: string } {
  const liste = d?.liste;
  if (!Array.isArray(liste) || !liste.length) {
    return { ok: false, hata: 'Yelken listesi boş' };
  }

  let yeniGorselUrl: string | undefined;
  const gorselIdHam = d?.yeniGorselId ? String(d.yeniGorselId).replace(/[^a-z0-9_]/gi, '_') : '';
  const imageDataUrl = typeof d?.imageDataUrl === 'string' ? d.imageDataUrl : '';
  const ts = Date.now();

  if (gorselIdHam && imageDataUrl) {
    const m = imageDataUrl.match(/^data:image\/(webp|png|jpeg|jpg);base64,(.+)$/);
    if (!m) return { ok: false, hata: 'Geçersiz yelken görseli verisi' };
    const ext = m[1] === 'png' ? 'png' : (m[1] === 'jpeg' || m[1] === 'jpg') ? 'jpg' : 'webp';
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length > 2 * 1024 * 1024) return { ok: false, hata: 'Yelken görseli 2 MB sınırını aşıyor' };
    fs.mkdirSync(YELKEN_KLASOR, { recursive: true });
    // Aynı gorselId'nin eski uzantılı dosyası varsa temizle
    for (const e of ['webp', 'png', 'jpg']) {
      const eskiYol = path.join(YELKEN_KLASOR, `${gorselIdHam}.${e}`);
      if (e !== ext && fs.existsSync(eskiYol)) {
        try { fs.unlinkSync(eskiYol); } catch {}
      }
    }
    fs.writeFileSync(path.join(YELKEN_KLASOR, `${gorselIdHam}.${ext}`), buf);
    yeniGorselUrl = `/api/canli-yelken/${gorselIdHam}.${ext}?v=${ts}`;
  }

  // Önceki özel yüklenmiş gorselUrl'leri koru
  const eskiUrlMap = new Map<string, { url: string; surum: number }>();
  for (const prev of (durum.elitYelkenler || [])) {
    if (prev?.gorselId && prev?.gorselUrl) {
      eskiUrlMap.set(prev.gorselId, { url: prev.gorselUrl, surum: prev.gorselSurum || 0 });
    }
  }

  const temizListe: CanliYelkenOge[] = liste.slice(0, 60).map((p: any, idx: number) => {
    const sira = Math.max(1, Math.round(Number(p?.elitSira) || (idx + 1)));
    const gid = String(p?.gorselId || p?.id || `elit_sv${sira}`).replace(/[^a-z0-9_]/gi, '_');
    const id = String(p?.id || gid).replace(/[^a-z0-9_]/gi, '_');
    const ad = String(p?.ad || `${sira}. Seviye Elit Yelken`).trim().slice(0, 36);
    const kisaAd = String(p?.kisaAd || `${sira} · ${ad.slice(0, 14)}`).trim().slice(0, 26);
    const prevUrl = eskiUrlMap.get(gid);
    const gorselUrl = (gorselIdHam && gid === gorselIdHam && yeniGorselUrl)
      ? yeniGorselUrl
      : (typeof p?.gorselUrl === 'string' && p.gorselUrl.startsWith('/api/canli-yelken/') ? p.gorselUrl : prevUrl?.url);
    const gorselSurum = (gorselIdHam && gid === gorselIdHam && yeniGorselUrl)
      ? ts
      : (prevUrl?.surum || p?.gorselSurum || 0);

    const oge: CanliYelkenOge = {
      id,
      elitSira: sira,
      ad,
      kisaAd,
      fiyat: Number(p?.fiyat) || 80,
      minFiyat: Number(p?.minFiyat) || 80,
      maxFiyat: Number(p?.maxFiyat) || 250,
      para: 'inci',
      gorselId: gid,
      temelRenk: String(p?.temelRenk || '#241e18').slice(0, 16),
      amblem: String(p?.amblem || '#ffe278').slice(0, 16),
      amblem2: String(p?.amblem2 || '#ffffff').slice(0, 16),
      desen: String(p?.desen || 'tac').slice(0, 16),
      renkKod: String(p?.renkKod || '#ffe278').slice(0, 16),
      aciklama: String(p?.aciklama || `${sira}. Seviye Elit Yelken.`).trim().slice(0, 180)
    };
    if (gorselUrl) {
      oge.gorselUrl = gorselUrl;
      oge.gorselSurum = gorselSurum;
    }
    return oge;
  });

  durum.elitYelkenler = temizListe;
  durum.surum = ts;
  const hedefBilgi = d?.degisenAd
    ? `⛵ Elit Yelken Güncellendi: ${d.degisenSira ? `${d.degisenSira}. Seviye · ` : ''}${String(d.degisenAd).slice(0, 32)}!`
    : '⛵ Elit Yelken Seviyeleri güncellendi ve tüm kaptanlara dağıtıldı!';
  durum.sonMesaj = hedefBilgi;
  diskeKaydet();
  return { ok: true, durum: canliOzellestirmeAl(), gorselUrl: yeniGorselUrl };
}
