import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Yelkenli Oyun — %100 ücretsiz, sıfır dış bağımlılıklı (saf Node.js) Çok Oyunculu Sunucu + Statik Oyun Sunucusu.
// Kullanım: npm run build && npm run server → http://localhost:8080 (arkadaşlarınla ücretsiz tünel/bulut linkiyle anında paylaşılabilir).
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIZIN = path.resolve(__dirname, '../dist');
const PORT = Number(process.env.PORT) || 8080;

const MIME = {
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

// ---- RFC 6455 Minimal WebSocket Yardımcıları (0 bağımlılık) ----
function wsFrameYap(metin, opcode = 0x1) {
  const veri = Buffer.isBuffer(metin) ? metin : Buffer.from(metin, 'utf8');
  const L = veri.length;
  let bas;
  if (L < 126) { bas = Buffer.from([0x80 | opcode, L]); }
  else if (L < 65536) { bas = Buffer.alloc(4); bas[0] = 0x80 | opcode; bas[1] = 126; bas.writeUInt16BE(L, 2); }
  else { bas = Buffer.alloc(10); bas[0] = 0x80 | opcode; bas[1] = 127; bas.writeBigUInt64BE(BigInt(L), 2); }
  return Buffer.concat([bas, veri]);
}

function wsCoz(tampon) {
  const mesajlar = [];
  let off = 0;
  while (off + 2 <= tampon.length) {
    const b1 = tampon[off], b2 = tampon[off + 1];
    const opcode = b1 & 0x0f, maskeli = (b2 & 0x80) !== 0;
    let L = b2 & 0x7f, pos = off + 2;
    if (L === 126) { if (pos + 2 > tampon.length) break; L = tampon.readUInt16BE(pos); pos += 2; }
    else if (L === 127) { if (pos + 8 > tampon.length) break; L = Number(tampon.readBigUInt64BE(pos)); pos += 8; }
    const maskeBoy = maskeli ? 4 : 0;
    if (pos + maskeBoy + L > tampon.length) break;
    const maske = maskeli ? tampon.subarray(pos, pos + 4) : null;
    pos += maskeBoy;
    const yuk = Buffer.alloc(L);
    for (let i = 0; i < L; i++) yuk[i] = maskeli ? (tampon[pos + i] ^ maske[i & 3]) : tampon[pos + i];
    off = pos + L;
    mesajlar.push({ opcode, yuk });
  }
  return { mesajlar, kalan: tampon.subarray(off) };
}

// ---- Oyun Odası Durumu ----
const oyuncular = new Map(); // id -> { id, soket, ad, seviye, batirilan, altin, x, z, h, hp, yelken, govde }
let ilanNo = 100;
const pazarIlanlari = [
  { id: 'npc_1', saticiId: 'npc', saticiAd: 'Korsan Tüccar', fiyat: 320, esya: { id: 'p_y1', tip: 'yelken', seriId: 'zumrut', ad: 'Zümrüt Yeşili Yelkeni', temelRenk: '#1fb05c', amblem: '#f7d872', amblem2: '#ffffff', desen: 'pusula', float: 0.04, tohum: 412 } },
  { id: 'npc_2', saticiId: 'npc', saticiAd: 'Amiral Tersanesi', fiyat: 480, esya: { id: 'p_t1', tip: 'top', idTur: 'altin32', ad: '32-Librelik Altın Top', renk: '#d99e26', kenar: '#ffe89c', hasarCarpan: 1.32, dolumCarpan: .88, nadir: 'Efsane', renkKod: '#ffd56b' } },
  { id: 'npc_3', saticiId: 'npc', saticiAd: 'Kızıl Liman', fiyat: 260, esya: { id: 'p_z1', tip: 'zipkin', idTur: 'kraken_z', ad: 'Altın Kraken Zıpkını', renk: '#d89b28', kenar: '#ffe994', zipkinGuc: 50, nadir: 'Efsane', renkKod: '#ffd56b' } }
];

function gonder(soket, obj) {
  if (soket && !soket.destroyed) {
    try { soket.write(wsFrameYap(JSON.stringify(obj))); } catch {}
  }
}
function herkeseYay(obj, haricId = null) {
  const frame = wsFrameYap(JSON.stringify(obj));
  for (const [id, o] of oyuncular) {
    if (id !== haricId && !o.soket.destroyed) {
      try { o.soket.write(frame); } catch {}
    }
  }
}
function liderlikListesi() {
  return [...oyuncular.values()]
    .map(o => ({ id: o.id, ad: o.ad, seviye: o.seviye, batirilan: o.batirilan, altin: o.altin, cevrimici: true }))
    .sort((a, b) => b.batirilan - a.batirilan || b.seviye - a.seviye)
    .slice(0, 12);
}

// ---- HTTP Statik Sunucu (dist/) ----
const server = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
  if (u === '/health') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true, oyuncular: oyuncular.size })); return; }
  let dosya = path.join(DIST_DIZIN, u === '/' ? 'index.html' : u);
  if (!dosya.startsWith(DIST_DIZIN)) { res.writeHead(403); res.end('Yasak'); return; }
  if (!fs.existsSync(dosya) || fs.statSync(dosya).isDirectory()) dosya = path.join(DIST_DIZIN, 'index.html');
  if (!fs.existsSync(dosya)) {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Önce "npm run build" çalıştırın; ardından http://localhost:' + PORT + ' üzerinden oyuna girebilirsiniz.');
    return;
  }
  const ext = path.extname(dosya).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(dosya).pipe(res);
});

// ---- WebSocket Upgrade ----
server.on('upgrade', (req, soket) => {
  const anahtar = req.headers['sec-websocket-key'];
  if (!anahtar) { soket.destroy(); return; }
  const kabul = crypto.createHash('sha1').update(anahtar + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  soket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    'Sec-WebSocket-Accept: ' + kabul + '\r\n\r\n'
  );

  const id = 'k_' + crypto.randomBytes(4).toString('hex');
  const kaptan = { id, soket, ad: 'Kaptan', seviye: 1, batirilan: 0, altin: 0, x: -4, z: -173, h: -1.89, hp: 100, yelken: '#f2ede2', govde: '#1c2c4a' };
  oyuncular.set(id, kaptan);

  // Hoş geldin + mevcut denizdeki diğer kaptanlar + pazar + liderlik
  gonder(soket, {
    tip: 'hosgeldin',
    id,
    oyuncular: [...oyuncular.values()].filter(o => o.id !== id).map(({ soket: _, ...veri }) => veri),
    pazar: pazarIlanlari,
    liderlik: liderlikListesi()
  });

  let biriken = Buffer.alloc(0);
  soket.on('data', parca => {
    biriken = Buffer.concat([biriken, parca]);
    if (biriken.length > 262144) { soket.destroy(); return; }
    const { mesajlar, kalan } = wsCoz(biriken);
    biriken = kalan;
    for (const m of mesajlar) {
      if (m.opcode === 0x8) { soket.end(); return; }
      if (m.opcode === 0x9) { soket.write(wsFrameYap(m.yuk, 0xA)); continue; }
      if (m.opcode !== 0x1) continue;
      let veri;
      try { veri = JSON.parse(m.yuk.toString('utf8')); } catch { continue; }
      if (!veri || typeof veri !== 'object') continue;

      if (veri.tip === 'durum') {
        kaptan.ad = String(veri.ad || 'Kaptan').slice(0, 20);
        kaptan.seviye = Number(veri.seviye) || 1;
        kaptan.batirilan = Number(veri.batirilan) || 0;
        kaptan.altin = Number(veri.altin) || 0;
        kaptan.x = Number(veri.x) || 0; kaptan.z = Number(veri.z) || 0; kaptan.h = Number(veri.h) || 0;
        kaptan.hp = Number(veri.hp) || 0;
        if (veri.yelken) kaptan.yelken = String(veri.yelken).slice(0, 16);
        if (veri.govde) kaptan.govde = String(veri.govde).slice(0, 16);
        herkeseYay({ tip: 'oyuncu', oyuncu: { id, ad: kaptan.ad, seviye: kaptan.seviye, batirilan: kaptan.batirilan, x: kaptan.x, z: kaptan.z, h: kaptan.h, hp: kaptan.hp, yelken: kaptan.yelken, govde: kaptan.govde } }, id);
      } else if (veri.tip === 'ates') {
        herkeseYay({ tip: 'ates', id, x: veri.x, z: veri.z, tx: veri.tx, tz: veri.tz, agir: !!veri.agir }, id);
      } else if (veri.tip === 'pazar_ekle' && veri.esya && veri.fiyat > 0) {
        const ilan = { id: 'il_' + (++ilanNo), saticiId: id, saticiAd: kaptan.ad, fiyat: Math.max(10, Math.round(veri.fiyat)), esya: veri.esya };
        pazarIlanlari.unshift(ilan);
        if (pazarIlanlari.length > 24) pazarIlanlari.pop();
        herkeseYay({ tip: 'pazar', pazar: pazarIlanlari });
      } else if (veri.tip === 'pazar_al' && veri.ilanId) {
        const idx = pazarIlanlari.findIndex(x => x.id === veri.ilanId);
        if (idx >= 0) {
          const ilan = pazarIlanlari.splice(idx, 1)[0];
          gonder(soket, { tip: 'pazar_alindi', ilan });
          const satici = oyuncular.get(ilan.saticiId);
          if (satici) gonder(satici.soket, { tip: 'pazar_satildi', fiyat: ilan.fiyat, esyaAd: ilan.esya?.ad || 'Eşya', aliciAd: kaptan.ad });
          herkeseYay({ tip: 'pazar', pazar: pazarIlanlari });
        }
      }
    }
  });

  const temizle = () => {
    if (oyuncular.delete(id)) {
      herkeseYay({ tip: 'ayrildi', id });
      herkeseYay({ tip: 'liderlik', liderlik: liderlikListesi() });
    }
  };
  soket.on('close', temizle);
  soket.on('error', temizle);
});

// Her 4 saniyede bir canlı liderlik tablosunu tüm bağlı kaptanlara yayınla
setInterval(() => {
  if (oyuncular.size > 0) herkeseYay({ tip: 'liderlik', liderlik: liderlikListesi() });
}, 4000);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n⚓ Yelkenli Oyun Çok Oyunculu Sunucusu hazır!`);
  console.log(`   Yerel adres : http://localhost:${PORT}`);
  console.log(`   Arkadaşlarla ücretsiz paylaşmak için: cloudflared tunnel --url http://localhost:${PORT}\n`);
});
