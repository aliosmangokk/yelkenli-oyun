import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { Server } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { DenizOdasi, OYUN_SURUM, TICK_HZ } from './rooms/DenizOdasi.js';
import {
  canliOzellestirmeAl, canliAnaElitKaydet, canliAnaElitSifirla,
  canliElitYelkenKaydet, canliYelkenDosyaYolu
} from './canliOzellestirme.js';
import { geriBildirimListele, geriBildirimHtml } from './geriBildirim.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIZIN = path.resolve(__dirname, '../../dist');
const PORT = Number(process.env.PORT) || 8080;

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
  '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav'
};

const SIKISTIRILIR = new Set(['.html', '.js', '.css', '.svg', '.json']);
const gzipOnbellek = new Map<string, Buffer>();

function jsonBodyOku(req: http.IncomingMessage, maxBayt = 3 * 1024 * 1024): Promise<any> {
  return new Promise((ok, err) => {
    const parcalar: Buffer[] = [];
    let toplam = 0;
    req.on('data', (c: Buffer) => {
      toplam += c.length;
      if (toplam > maxBayt) { err(new Error('İstek gövdesi çok büyük')); req.destroy(); return; }
      parcalar.push(c);
    });
    req.on('end', () => {
      try { ok(JSON.parse(Buffer.concat(parcalar).toString('utf8') || '{}')); }
      catch (e) { err(e); }
    });
    req.on('error', err);
  });
}

function jsonYanit(res: http.ServerResponse, kod: number, veri: any) {
  res.writeHead(kod, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Atolye-Anahtar'
  });
  res.end(JSON.stringify(veri));
}

function atolyeYetkiKontrol(req: http.IncomingMessage, res: http.ServerResponse): boolean {
  const beklenen = (process.env.ATOLYE_ANAHTAR || '').trim();
  if (!beklenen) return true; // shortcut: ATOLYE_ANAHTAR env tanımlanmazsa açık kalır; Render panelinden env girerek kilitle
  const baslik = String(req.headers['x-atolye-anahtar'] || '');
  const sorgu = new URL(req.url || '/', 'http://localhost').searchParams.get('anahtar') || '';
  if (baslik === beklenen || sorgu === beklenen) return true;
  jsonYanit(res, 401, { ok: false, hata: 'Yetkisiz atölye isteği (ATOLYE_ANAHTAR gerekli)' });
  return false;
}

// HTTP Statik Sunucu (dist/ — gzip sıkıştırmalı & önbellekli hızlı dağıtım)
// Colyseus /matchmake/* isteklerini otomatik olarak önce yakalar, gerisi buradan sunulur.
const httpServer = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];

  if (req.method === 'OPTIONS' && (u.startsWith('/api/canli-'))) {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Atolye-Anahtar'
    });
    res.end();
    return;
  }

  // ---- Canlı Online Özelleştirme API (Ana Elit Gemi + Elit Yelken Seviyeleri → Tüm Online Oyunculara Anında Dağıtım!) ----
  if (u === '/api/canli-ozellestirme' && req.method === 'GET') {
    jsonYanit(res, 200, { ok: true, ...canliOzellestirmeAl() });
    return;
  }
  if (u === '/api/canli-ozellestirme/ana-elit' && req.method === 'POST') {
    if (!atolyeYetkiKontrol(req, res)) return;
    jsonBodyOku(req).then(d => {
      const guncel = canliAnaElitKaydet(d);
      DenizOdasi.canliOzellestirmeYayinla(guncel);
      jsonYanit(res, 200, { ok: true, oyuncular: DenizOdasi.aktifOyuncuSayisi, ...guncel });
    }).catch(e => jsonYanit(res, 400, { ok: false, hata: String(e?.message || e) }));
    return;
  }
  if (u === '/api/canli-ozellestirme/ana-elit-sifirla' && req.method === 'POST') {
    if (!atolyeYetkiKontrol(req, res)) return;
    const guncel = canliAnaElitSifirla();
    DenizOdasi.canliOzellestirmeYayinla(guncel);
    jsonYanit(res, 200, { ok: true, oyuncular: DenizOdasi.aktifOyuncuSayisi, ...guncel });
    return;
  }
  if (u === '/api/canli-ozellestirme/yelken' && req.method === 'POST') {
    if (!atolyeYetkiKontrol(req, res)) return;
    jsonBodyOku(req).then(d => {
      const r = canliElitYelkenKaydet(d);
      if (!r.ok || !r.durum) { jsonYanit(res, 400, { ok: false, hata: r.hata || 'Kaydedilemedi' }); return; }
      DenizOdasi.canliOzellestirmeYayinla(r.durum);
      jsonYanit(res, 200, { ok: true, oyuncular: DenizOdasi.aktifOyuncuSayisi, gorselUrl: r.gorselUrl, ...r.durum });
    }).catch(e => jsonYanit(res, 400, { ok: false, hata: String(e?.message || e) }));
    return;
  }
  if (u.startsWith('/api/canli-yelken/') && req.method === 'GET') {
    const dosyaAd = u.slice('/api/canli-yelken/'.length);
    const yol = canliYelkenDosyaYolu(dosyaAd);
    if (!yol) { res.writeHead(404); res.end('Bulunamadı'); return; }
    const ext = path.extname(yol).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Access-Control-Allow-Origin': '*'
    });
    fs.createReadStream(yol).pipe(res);
    return;
  }

  if (u === '/api/geri-bildirimler' && req.method === 'GET') {
    if (!atolyeYetkiKontrol(req, res)) return;
    const kayitlar = geriBildirimListele();
    jsonYanit(res, 200, { ok: true, toplam: kayitlar.length, kayitlar });
    return;
  }
  if (u === '/geri-bildirimler' && req.method === 'GET') {
    if (!atolyeYetkiKontrol(req, res)) return;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(geriBildirimHtml());
    return;
  }

  if (u === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({
      ok: true,
      engine: 'colyseus',
      tickHz: TICK_HZ,
      surum: OYUN_SURUM,
      oyuncular: DenizOdasi.aktifOyuncuSayisi,
      aoiTasarrufYuzde: DenizOdasi.aoiTasarrufYuzde
    }));
    return;
  }

  let dosya = path.join(DIST_DIZIN, u === '/' ? 'index.html' : u);
  if (!dosya.startsWith(DIST_DIZIN)) {
    res.writeHead(403);
    res.end('Yasak');
    return;
  }
  if (!fs.existsSync(dosya) || fs.statSync(dosya).isDirectory()) {
    dosya = path.join(DIST_DIZIN, 'index.html');
  }
  if (!fs.existsSync(dosya)) {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Önce "npm run build" çalıştırın; ardından http://localhost:' + PORT + ' üzerinden oyuna girebilirsiniz.');
    return;
  }

  const ext = path.extname(dosya).toLowerCase();
  const hashliAsset = u.startsWith('/assets/');
  const baslik: Record<string, string | number> = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': hashliAsset ? 'public, max-age=31536000, immutable' : 'no-cache, no-store, must-revalidate'
  };
  // Ada görselleri, 3D modeller, sesler: tarayıcı saklar, her seferinde yalnız "değişti mi" diye sorar (304, 0 bayt).
  // no-store iken her harita geçişinde ~7 MB ada yeniden iniyordu.
  if (!hashliAsset && !SIKISTIRILIR.has(ext)) {
    const st = fs.statSync(dosya);
    const etag = `"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`;
    baslik['Cache-Control'] = 'no-cache';
    baslik['ETag'] = etag;
    if (String(req.headers['if-none-match'] || '').replace(/^W\//, '') === etag) {
      res.writeHead(304, baslik);
      res.end();
      return;
    }
    baslik['Content-Length'] = st.size;
  }

  const gzipIstiyor = SIKISTIRILIR.has(ext) && /\bgzip\b/i.test(req.headers['accept-encoding'] || '');
  if (gzipIstiyor) {
    try {
      const stat = fs.statSync(dosya);
      const anahtar = `${dosya}:${stat.mtimeMs}`;
      let veri = gzipOnbellek.get(anahtar);
      if (!veri) {
        veri = zlib.gzipSync(fs.readFileSync(dosya), { level: 6 });
        if (gzipOnbellek.size > 48) gzipOnbellek.clear();
        gzipOnbellek.set(anahtar, veri);
      }
      baslik['Content-Encoding'] = 'gzip';
      baslik['Vary'] = 'Accept-Encoding';
      baslik['Content-Length'] = veri.length;
      res.writeHead(200, baslik);
      res.end(veri);
      return;
    } catch {
      // Sıkıştırma başarısız olursa düz akışla gönder
    }
  }

  res.writeHead(200, baslik);
  fs.createReadStream(dosya).pipe(res);
});

const gameServer = new Server({
  greet: false,
  transport: new WebSocketTransport({
    server: httpServer,
    pingInterval: 10000,
    pingMaxRetries: 3,
    maxPayload: 64 * 1024
  })
});

gameServer.define('deniz', DenizOdasi).filterBy(['harita']);

gameServer.listen(PORT, '0.0.0.0').then(() => {
  console.log(`\n⚓ Yelkenli Oyun Colyseus (TypeScript) Sunucusu v${OYUN_SURUM} hazır! (${TICK_HZ} Hz)`);
  console.log(`   Yerel adres : http://localhost:${PORT}\n`);
});
