import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CINSLER, DK, LIMAN_MALLARI, alisBedeli, derinlik, pazarAdim, pazarPaketle, pazarTemizle, sat, satinAl, satisBedeli, tazelik
} from '../../shared/pazar.js';

// Canlı Pazar'ın tek ortak kaydı: bütün harita odalarındaki kaptanlar aynı fiyatı oynatır.
// Kurallar shared/pazar.js'te; burada yalnız kayıt, aktif tüccar sayısı ve isteklerin denetimi durur.
// Altın ve ambar oyuncunun kendi kaydındadır (oyunun geri kalanı gibi); sunucu yalnız fiyatı belirler.
const DOSYA = process.env.PAZAR_DOSYA || path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'pazar.json');
const AKTIF_MS = 15 * DK; // son 15 dakikada alıp satan kaptan aktif tüccardır, pazar onlara göre derinleşir

function oku() {
  try { return JSON.parse(fs.readFileSync(DOSYA, 'utf8')); }
  catch (e: any) { if (e?.code !== 'ENOENT') console.error('[pazar] Kayıt okunamadı:', e?.message); return null; }
}
const depo = pazarTemizle(oku(), Date.now());

let kayitBekliyor: NodeJS.Timeout | null = null;
function kaydet() {
  if (kayitBekliyor) return;
  kayitBekliyor = setTimeout(() => {
    kayitBekliyor = null;
    const gecici = DOSYA + '.tmp';
    fs.promises.writeFile(gecici, JSON.stringify(depo))
      .then(() => fs.promises.rename(gecici, DOSYA))
      .catch(e => console.error('[pazar] Kayıt yazılamadı:', e?.message));
  }, 2000);
}

const tuccarlar = new Map<string, number>(); // uyeNo → son alışveriş
function pazarDerinligi(simdi: number, ekle = '') {
  if (ekle) tuccarlar.set(ekle, simdi);
  for (const [no, ms] of tuccarlar) if (simdi - ms > AKTIF_MS) tuccarlar.delete(no);
  return derinlik(tuccarlar.size);
}

// Pazar duvar saatiyle yürür: kimse bakmazken de dakikada bir geçmiş yazılır
export function pazarSnAdim(simdi: number) {
  if (simdi - depo.ms >= 5000) pazarAdim(depo, simdi);
}
export function pazarDurum(simdi: number, tam = false) {
  pazarAdim(depo, simdi);
  return { ...pazarPaketle(depo, tam), der: pazarDerinligi(simdi) };
}

const cinsAl = (v: any) => (Object.hasOwn(CINSLER, String(v)) ? String(v) : '');
const limanAl = (v: any) => (Object.hasOwn(LIMAN_MALLARI, String(v)) ? String(v) : '');
const adetAl = (v: any) => (Number.isInteger(v) && v >= 1 && v <= 4 ? v : 0);

// enCok / enAz: ekranda görülen tutarın payı. Fiyat o arada kaçtıysa işlem yapılmaz, oyuncu yeni fiyatı görür
export function pazarAl(uyeNo: string, harita: string, veri: any, simdi: number) {
  const cins = cinsAl(veri?.cins), adet = adetAl(veri?.adet);
  if (!cins || !adet || !limanAl(harita)) return { ok: false, hata: 'Bu mal burada satılmıyor.' };
  pazarAdim(depo, simdi);
  const der = pazarDerinligi(simdi, uyeNo);
  if (alisBedeli(depo, harita, cins, adet, der) > Number(veri?.enCok)) return { ok: false, hata: 'Fiyat değişti. Yeni fiyata bakıp tekrar dene.' };
  const bedel = satinAl(depo, harita, cins, adet, der);
  kaydet();
  return { ok: true, cins, adet, bedel, ms: simdi };
}
export function pazarSat(uyeNo: string, harita: string, veri: any, simdi: number) {
  const cins = cinsAl(veri?.cins), adet = adetAl(veri?.adet), kaynak = limanAl(veri?.kaynak);
  if (!cins || !adet || !kaynak || !limanAl(harita)) return { ok: false, hata: 'Bu mal burada satılmıyor.' };
  pazarAdim(depo, simdi);
  const der = pazarDerinligi(simdi, uyeNo), taze = tazelik(cins, Math.max(0, simdi - (Number(veri?.alisMs) || simdi)) / DK);
  if (satisBedeli(depo, kaynak, harita, cins, adet, der, taze) < Number(veri?.enAz)) return { ok: false, hata: 'Fiyat değişti. Yeni fiyata bakıp tekrar dene.' };
  const gelir = sat(depo, kaynak, harita, cins, adet, der, taze);
  kaydet();
  return { ok: true, cins, adet, gelir };
}
