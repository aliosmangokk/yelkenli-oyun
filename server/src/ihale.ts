import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  IHALE_URUNLERI,
  ihaleSaatBilgi,
  ihaleTeklifTutarTemizle,
  ihaleHaracPayi
} from '../../shared/faz2Ekonomi.js';

// Sunucu-yetkili ortak Seafight Kapalı Teklif İhale deposu:
// · Tüm harita odalarındaki kaptanlar aynı saatlik ihalede yarışır.
// · Mevcut en yüksek teklif tutarı (`gizliEnYuksek`) istemcilere ASLA gönderilmez!
// · Saat başı otomatik sonuçlanır; çevrimdışı kazananın ödülü `bekleyenOduller`de bekler ve ilk girişte teslim edilir.
const DOSYA = process.env.IHALE_DOSYA || path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'ihale.json');

export interface IhaleSlot {
  gizliEnYuksek: number;
  liderUyeNo: string;
  liderAd: string;
  teklifler: Record<string, number>;
}

export interface IhaleGecmisKayit {
  saatAnahtar: string;
  zamanMs: number;
  urunId: string;
  ad: string;
  kazananUyeNo: string;
  kazananAd: string;
  tutar: number;
}

export interface IhaleBekleyenOdul {
  odulId: string;
  saatAnahtar: string;
  urunId: string;
  kod: string;
  ad: string;
  tutar: number;
  zamanMs: number;
}

interface IhaleDepo {
  saatAnahtar: string;
  filoHaracHavuz: number;
  slotlar: Record<string, IhaleSlot>;
  gecmis: IhaleGecmisKayit[];
  bekleyenOduller: Record<string, IhaleBekleyenOdul[]>;
}

function bosSlotlar(): Record<string, IhaleSlot> {
  const out: Record<string, IhaleSlot> = {};
  for (const u of IHALE_URUNLERI) {
    out[u.id] = { gizliEnYuksek: 0, liderUyeNo: '', liderAd: '', teklifler: {} };
  }
  return out;
}

function temizle(ham: any): IhaleDepo {
  const { saatAnahtar } = ihaleSaatBilgi();
  const slotlar = bosSlotlar();
  if (ham?.slotlar && typeof ham.slotlar === 'object') {
    for (const u of IHALE_URUNLERI) {
      const s = ham.slotlar[u.id];
      if (!s || typeof s !== 'object') continue;
      const teklifler: Record<string, number> = {};
      if (s.teklifler && typeof s.teklifler === 'object') {
        for (const [k, v] of Object.entries(s.teklifler)) {
          const n = ihaleTeklifTutarTemizle(v);
          if (k && n > 0) teklifler[String(k).slice(0, 48)] = n;
        }
      }
      slotlar[u.id] = {
        gizliEnYuksek: ihaleTeklifTutarTemizle(s.gizliEnYuksek),
        liderUyeNo: String(s.liderUyeNo || '').slice(0, 48),
        liderAd: String(s.liderAd || '').slice(0, 28),
        teklifler
      };
    }
  }
  const gecmis: IhaleGecmisKayit[] = Array.isArray(ham?.gecmis)
    ? ham.gecmis.slice(0, 40).map((g: any) => ({
        saatAnahtar: String(g?.saatAnahtar || ''),
        zamanMs: Math.max(0, Number(g?.zamanMs) || 0),
        urunId: String(g?.urunId || ''),
        ad: String(g?.ad || ''),
        kazananUyeNo: String(g?.kazananUyeNo || ''),
        kazananAd: String(g?.kazananAd || ''),
        tutar: ihaleTeklifTutarTemizle(g?.tutar)
      })).filter((g: IhaleGecmisKayit) => g.urunId && g.kazananAd)
    : [];
  const bekleyenOduller: Record<string, IhaleBekleyenOdul[]> = {};
  if (ham?.bekleyenOduller && typeof ham.bekleyenOduller === 'object') {
    for (const [uyeNo, liste] of Object.entries(ham.bekleyenOduller)) {
      if (!uyeNo || !Array.isArray(liste) || !liste.length) continue;
      bekleyenOduller[String(uyeNo).slice(0, 48)] = (liste as any[]).slice(0, 20).map(o => ({
        odulId: String(o?.odulId || `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`),
        saatAnahtar: String(o?.saatAnahtar || ''),
        urunId: String(o?.urunId || ''),
        kod: String(o?.kod || ''),
        ad: String(o?.ad || ''),
        tutar: ihaleTeklifTutarTemizle(o?.tutar),
        zamanMs: Math.max(0, Number(o?.zamanMs) || Date.now())
      })).filter(o => o.kod);
    }
  }
  return {
    saatAnahtar: typeof ham?.saatAnahtar === 'string' && ham.saatAnahtar ? ham.saatAnahtar : saatAnahtar,
    filoHaracHavuz: Math.max(0, Math.round(Number(ham?.filoHaracHavuz) || 0)),
    slotlar,
    gecmis,
    bekleyenOduller
  };
}

function oku() {
  try { return JSON.parse(fs.readFileSync(DOSYA, 'utf8')); }
  catch (e: any) { if (e?.code !== 'ENOENT') console.error('[ihale] Kayıt okunamadı:', e?.message); return null; }
}

const depo: IhaleDepo = temizle(oku());

let kayitBekliyor: NodeJS.Timeout | null = null;
function ihaleKaydet() {
  if (kayitBekliyor) return;
  kayitBekliyor = setTimeout(() => {
    kayitBekliyor = null;
    const gecici = DOSYA + '.tmp';
    fs.promises.writeFile(gecici, JSON.stringify(depo))
      .then(() => fs.promises.rename(gecici, DOSYA))
      .catch(e => console.error('[ihale] Kayıt yazılamadı:', e?.message));
  }, 400);
}

export function ihaleSaatKontrol(simdiMs = Date.now()): { sonuclandi: boolean; kazananUyeler: string[] } {
  const { saatAnahtar } = ihaleSaatBilgi(simdiMs);
  if (depo.saatAnahtar === saatAnahtar) return { sonuclandi: false, kazananUyeler: [] };

  const bitenAnahtar = depo.saatAnahtar;
  const kazananSet = new Set<string>();

  for (const u of IHALE_URUNLERI) {
    const s = depo.slotlar[u.id];
    if (s && s.liderUyeNo && s.gizliEnYuksek > 0) {
      depo.gecmis.unshift({
        saatAnahtar: bitenAnahtar,
        zamanMs: simdiMs,
        urunId: u.id,
        ad: u.ad,
        kazananUyeNo: s.liderUyeNo,
        kazananAd: s.liderAd || 'Kaptan',
        tutar: s.gizliEnYuksek
      });
      if (!depo.bekleyenOduller[s.liderUyeNo]) depo.bekleyenOduller[s.liderUyeNo] = [];
      depo.bekleyenOduller[s.liderUyeNo].push({
        odulId: `${bitenAnahtar}_${u.id}`,
        saatAnahtar: bitenAnahtar,
        urunId: u.id,
        kod: u.kod,
        ad: u.ad,
        tutar: s.gizliEnYuksek,
        zamanMs: simdiMs
      });
      kazananSet.add(s.liderUyeNo);
    }
  }
  if (depo.gecmis.length > 40) depo.gecmis.length = 40;
  depo.saatAnahtar = saatAnahtar;
  depo.slotlar = bosSlotlar();
  ihaleKaydet();
  return { sonuclandi: true, kazananUyeler: [...kazananSet] };
}

export function ihaleTeklifIsle({
  uyeNo,
  ad,
  urunId,
  tutar,
  simdiMs = Date.now()
}: {
  uyeNo: string;
  ad: string;
  urunId: string;
  tutar: any;
  simdiMs?: number;
}) {
  ihaleSaatKontrol(simdiMs);
  const uye = String(uyeNo || '').trim().slice(0, 48);
  const kaptanAd = String(ad || 'Kaptan').trim().slice(0, 28) || 'Kaptan';
  const u = IHALE_URUNLERI.find(x => x.id === urunId);
  if (!uye || !u) return { ok: false, hata: 'Geçersiz ihale eşyası.' };

  const miktar = ihaleTeklifTutarTemizle(tutar);
  if (miktar <= 0) return { ok: false, hata: 'Bir Altın miktarı yaz.' };

  const slot = depo.slotlar[u.id] || (depo.slotlar[u.id] = { gizliEnYuksek: 0, liderUyeNo: '', liderAd: '', teklifler: {} });
  if (slot.liderUyeNo === uye) {
    return { ok: false, hata: 'Zaten en yüksek teklif sende.' };
  }

  const harac = ihaleHaracPayi(miktar);
  depo.filoHaracHavuz += harac;
  slot.teklifler[uye] = miktar;

  let oneGecti = false;
  let eskiLiderUyeNo = '';
  if (miktar > slot.gizliEnYuksek) {
    oneGecti = true;
    if (slot.liderUyeNo && slot.liderUyeNo !== uye) eskiLiderUyeNo = slot.liderUyeNo;
    slot.gizliEnYuksek = miktar;
    slot.liderUyeNo = uye;
    slot.liderAd = kaptanAd;
  }

  ihaleKaydet();
  return {
    ok: true,
    oneGecti,
    tutar: miktar,
    harac,
    urun: u,
    eskiLiderUyeNo,
    yeniLiderAd: kaptanAd
  };
}

export function ihaleBekleyenOdulleriAl(uyeNo: string): IhaleBekleyenOdul[] {
  const uye = String(uyeNo || '').trim();
  if (!uye) return [];
  const liste = depo.bekleyenOduller[uye];
  if (!liste || !liste.length) return [];
  delete depo.bekleyenOduller[uye];
  ihaleKaydet();
  return liste;
}

export function ihaleIstemciPaketi(uyeNo: string, simdiMs = Date.now()) {
  ihaleSaatKontrol(simdiMs);
  const { saatAnahtar, kalanSn } = ihaleSaatBilgi(simdiMs);
  const uye = String(uyeNo || '').trim();
  return {
    saatAnahtar,
    kalanSn,
    simdiMs,
    filoHaracHavuz: depo.filoHaracHavuz,
    urunler: IHALE_URUNLERI.map(u => {
      const s = depo.slotlar[u.id] || { gizliEnYuksek: 0, liderUyeNo: '', liderAd: '', teklifler: {} };
      const ondeMi = !!uye && s.liderUyeNo === uye;
      const benimTeklif = (uye && s.teklifler[uye]) || 0;
      return {
        id: u.id,
        liderAd: s.liderAd || '',
        ondeMi,
        benimTeklif,
        gecildim: !ondeMi && benimTeklif > 0
      };
    }),
    gecmis: depo.gecmis.slice(0, 25).map(g => {
      const kazandim = !!uye && g.kazananUyeNo === uye;
      return {
        zamanMs: g.zamanMs,
        urunId: g.urunId,
        ad: g.ad,
        kazananAd: g.kazananAd,
        kazandim,
        benimTutar: kazandim ? g.tutar : 0
      };
    })
  };
}
