import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { adaKayitlariTemizle } from '../../shared/filoAda.js';

// Filo Adalarının ortak kaydı (deniz koduna göre): bir denizin bütün odaları aynı sahibi, kule seviyelerini ve tersaneyi görür
const DOSYA = process.env.FILO_ADA_DOSYA || path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'filoAda.json');

function oku() {
  try { return JSON.parse(fs.readFileSync(DOSYA, 'utf8')); }
  catch (e: any) { if (e?.code !== 'ENOENT') console.error('[filoAda] Kayıt okunamadı:', e?.message); return null; }
}
export const filoAdalar = adaKayitlariTemizle(oku());

let bekliyor: NodeJS.Timeout | null = null;
export function filoAdaKaydet() {
  if (bekliyor) return;
  bekliyor = setTimeout(() => {
    bekliyor = null;
    const gecici = DOSYA + '.tmp';
    fs.promises.writeFile(gecici, JSON.stringify(filoAdalar)).then(() => fs.promises.rename(gecici, DOSYA)).catch(e => console.error('[filoAda] Kayıt yazılamadı:', e?.message));
  }, 500);
}
