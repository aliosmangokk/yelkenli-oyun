import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface GeriBildirimKayit {
  id: number;
  ad: string;
  filoKisaltma: string;
  harita: string;
  seviye: number;
  metin: string;
  zaman: number;
  tarih: string;
}

const MAX_KAYIT = 500;
const DOSYA =
  process.env.GERI_BILDIRIM_DOSYA ||
  path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'geri_bildirimler.json');

let kayitlar: GeriBildirimKayit[] = [];
let seq = 1;

try {
  const ham = JSON.parse(fs.readFileSync(DOSYA, 'utf8'));
  if (Array.isArray(ham?.kayitlar)) {
    kayitlar = ham.kayitlar.slice(-MAX_KAYIT);
    seq = Math.max(1, ...kayitlar.map(k => (Number(k?.id) || 0) + 1));
  }
} catch (e: any) {
  if (e?.code !== 'ENOENT') console.error('[geri-bildirim] Kayıt okunamadı:', e?.message);
}

let yazimBekliyor: NodeJS.Timeout | null = null;
function diskeKaydet() {
  if (yazimBekliyor) return;
  yazimBekliyor = setTimeout(() => {
    yazimBekliyor = null;
    const gecici = DOSYA + '.tmp';
    const veri = JSON.stringify({ kayitlar }, null, 2);
    fs.promises
      .writeFile(gecici, veri)
      .then(() => fs.promises.rename(gecici, DOSYA))
      .catch(e => console.error('[geri-bildirim] Kayıt yazılamadı:', e?.message));
  }, 300);
}

function tsiTarih(ms: number): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString();
  }
}

export function geriBildirimEkle(veri: {
  ad: string;
  filoKisaltma?: string;
  harita?: string;
  seviye?: number;
  metin: string;
}): GeriBildirimKayit {
  const zaman = Date.now();
  const kayit: GeriBildirimKayit = {
    id: seq++,
    ad: String(veri.ad || 'Kaptan').slice(0, 20),
    filoKisaltma: String(veri.filoKisaltma || '').slice(0, 4),
    harita: String(veri.harita || 'map1').slice(0, 16),
    seviye: Math.max(1, Math.round(Number(veri.seviye) || 1)),
    metin: String(veri.metin || '').slice(0, 500),
    zaman,
    tarih: tsiTarih(zaman)
  };
  kayitlar.push(kayit);
  if (kayitlar.length > MAX_KAYIT) {
    kayitlar.splice(0, kayitlar.length - MAX_KAYIT);
  }
  diskeKaydet();
  // Render log akışında kalıcı arama/okuma için tek satır yapılandırılmış kayıt
  console.log('[GERI_BILDIRIM]', JSON.stringify(kayit));
  return kayit;
}

export function geriBildirimListele(): GeriBildirimKayit[] {
  return [...kayitlar].reverse();
}

const esc = (s: any) =>
  String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export function geriBildirimHtml(): string {
  const liste = geriBildirimListele();
  const satirlar = liste.length
    ? liste
        .map(
          k => `<article class="kart">
        <header>
          <span class="ad">${k.filoKisaltma ? `<b class="filo">[${esc(k.filoKisaltma)}]</b> ` : ''}${esc(k.ad)}</span>
          <span class="meta">Sv.${k.seviye} · ${esc(k.harita)} · ${esc(k.tarih)} · #${k.id}</span>
        </header>
        <p>${esc(k.metin)}</p>
      </article>`
        )
        .join('')
    : '<p class="bos">Henüz geri bildirim yok.</p>';

  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Yelkenli Oyun — Geri Bildirimler</title>
<style>
  body{margin:0;padding:24px;background:#100d0a;color:#efe3cc;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
  main{max-width:860px;margin:0 auto}
  h1{margin:0 0 6px;font:700 22px/1.2 Georgia,serif;color:#ffe294}
  .alt{margin:0 0 18px;color:#b8a27c;font-size:13px}
  .kart{margin-bottom:12px;padding:12px 15px;border-radius:6px;background:#1b150f;border:1px solid #7d6136}
  .kart header{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px}
  .ad{font-weight:700;color:#8ce6ff}
  .filo{color:#ffd878}
  .meta{color:#9d8b6f;font-size:12px;font-variant-numeric:tabular-nums}
  .kart p{margin:0;white-space:pre-wrap;word-break:break-word;color:#f7eedb}
  .bos{color:#9d8b6f;padding:24px 0}
</style>
</head>
<body>
<main>
  <h1>⚓ Oyuncu Geri Bildirimleri (${liste.length})</h1>
  <p class="alt">En yeniden eskiye · JSON: <a href="/api/geri-bildirimler" style="color:#ffd878">/api/geri-bildirimler</a></p>
  ${satirlar}
</main>
</body>
</html>`;
}
