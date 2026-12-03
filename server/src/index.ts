import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { Server } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { DenizOdasi, OYUN_SURUM, TICK_HZ } from './rooms/DenizOdasi.js';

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
  '.ico': 'image/x-icon'
};

const SIKISTIRILIR = new Set(['.html', '.js', '.css', '.svg', '.json']);
const gzipOnbellek = new Map<string, Buffer>();

// HTTP Statik Sunucu (dist/ — gzip sıkıştırmalı & önbellekli hızlı dağıtım)
// Colyseus /matchmake/* isteklerini otomatik olarak önce yakalar, gerisi buradan sunulur.
const httpServer = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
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

gameServer.define('deniz', DenizOdasi);

gameServer.listen(PORT, '0.0.0.0').then(() => {
  console.log(`\n⚓ Yelkenli Oyun Colyseus (TypeScript) Sunucusu v${OYUN_SURUM} hazır! (${TICK_HZ} Hz)`);
  console.log(`   Yerel adres : http://localhost:${PORT}\n`);
});
