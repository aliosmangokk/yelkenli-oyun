import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { topUret, zipkinUret, GEMI_MODELLERI } from '../shared/ekipman.js';
import { AYAR, LIMAN, limanda, yeniGemi, dusmanYerlestir, dusmanAdim } from '../shared/sim.js';

// Yelkenli Oyun — %100 ücretsiz, sıfır dış bağımlılıklı (saf Node.js)
// Sunucu-Yetkili Ortak Dünya (Shared NPC + Boss + Sandıklar) + Gerçek Zamanlı PvP Çok Oyunculu Sunucu!
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIZIN = path.resolve(__dirname, '../dist');
const PORT = Number(process.env.PORT) || 8080;
const OYUN_SURUM = '2.0.0';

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
const oyuncular = new Map(); // id -> kaptan objesi
let ilanNo = 100;
const pazarIlanlari = [
  { id: 'npc_1', saticiId: 'npc', saticiAd: 'Korsan Tüccar', fiyat: 320, esya: { id: 'p_y1', tip: 'yelken', seriId: 'zumrut', sv: 4, para: 'inci', hizYuzde: 4.3, renkKod: '#6effb8', etiket: 'Sv.4 İnci', ad: 'Kasırga Zümrüt Yeşili', temelRenk: '#1fb05c', amblem: '#f7d872', amblem2: '#ffffff', desen: 'pusula', float: 0.04, tohum: 412 } },
  { id: 'npc_2', saticiId: 'npc', saticiAd: 'Amiral Tersanesi', fiyat: 380, esya: topUret(2, 'denge', Math.random, true) },
  { id: 'npc_3', saticiId: 'npc', saticiAd: 'Kızıl Liman', fiyat: 340, esya: topUret(2, 'denge', Math.random, true) },
  { id: 'npc_4', saticiId: 'npc', saticiAd: 'Kraken Avcıları', fiyat: 310, esya: zipkinUret(4) }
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
function kaptanOzet(o) {
  return {
    id: o.id, ad: o.ad, seviye: o.seviye, batirilan: o.batirilan,
    x: +o.x.toFixed(2), z: +o.z.toFixed(2), h: +o.h.toFixed(3), v: +(o.v || 0).toFixed(2),
    hp: Math.round(o.hp), maxHp: Math.round(o.maxHp), sh: +(o.sh || 0).toFixed(2),
    gemiModeli: o.gemiModeli, yelken: o.yelken, yelkenPaket: o.yelkenPaket,
    yelkenFloat: +((o.yelkenFloat ?? .22).toFixed(3)), govde: o.govde
  };
}
function liderlikListesi() {
  return [...oyuncular.values()]
    .map(o => ({ id: o.id, ad: o.ad, seviye: o.seviye, batirilan: o.batirilan, altin: o.altin, cevrimici: true }))
    .sort((a, b) => b.batirilan - a.batirilan || b.seviye - a.seviye)
    .slice(0, 12);
}

// ---- Sunucu-Yetkili Ortak NPC Dünyası (Tüm Oyuncular Aynı NPC, Boss & Sandıkları Görür!) ----
const NPC_TANIM = [
  { id: 'npc_0', sv: 1, ad: 'SV.1 ŞALOPA KORSANI', tip: 'korsan', maxHp: 75, olcek: .86, altin: 45, xp: 28, inci: 0, inciSans: 0 },
  { id: 'npc_1', sv: 3, ad: 'SV.3 ORTA SAVAŞ KALYONU', tip: 'korsan', maxHp: 165, olcek: 1.10, altin: 125, xp: 70, inci: 0, inciSans: .40 },
  { id: 'npc_2', sv: 4, ad: 'SV.4 AĞIR FIRKATEYN', tip: 'buyuk', maxHp: 230, olcek: 1.24, altin: 185, xp: 110, inci: 0, inciSans: .70 },
  { id: 'npc_boss', sv: 5, ad: 'SV.5 AMİRAL KALYONU', tip: 'boss', maxHp: 420, olcek: 1.42, altin: 380, xp: 260, inci: 1, inciSans: 0 }
];
const REFERANS_MERKEZ = { x: 0, z: -40, v: 0, h: 0, hp: 100 };
const npcler = NPC_TANIM.map((t, i) => {
  const s = yeniGemi({ ph: i * 1.35, tip: t.tip, maxHp: t.maxHp, hp: t.tip === 'boss' ? 0 : t.maxHp, gemiOlcek: t.olcek });
  dusmanYerlestir(s, REFERANS_MERKEZ, true);
  if (t.tip === 'boss') { s.hp = 0; s.dead = 99; }
  return { ...t, s, vuranlar: new Set() };
});
const bossNpc = npcler.find(n => n.tip === 'boss');
let bossSayac = 0;
let sandikSeq = 1;
const sandiklar = []; // { id, x, z, altin, inci, xp, nadir, omur, vuranlar: Set, npcTip }

function npcOzet(n) {
  return {
    id: n.id, x: +n.s.x.toFixed(2), z: +n.s.z.toFixed(2), h: +n.s.h.toFixed(3), v: +(n.s.v || 0).toFixed(2),
    hp: Math.round(n.s.hp), maxHp: n.maxHp, sh: +(n.s.sh || 0).toFixed(2),
    dead: +(n.s.dead || 0).toFixed(2), fitil: +(n.s.fitil || 0).toFixed(2)
  };
}
function sandikOzet(s) {
  return { id: s.id, x: +s.x.toFixed(1), z: +s.z.toFixed(1), altin: s.altin, inci: s.inci, xp: s.xp, nadir: s.nadir, npcTip: s.npcTip };
}

function bossCagir(tetikleyenAd = null) {
  if (!bossNpc || bossNpc.s.hp > 0) return false;
  bossSayac = 0;
  const hedefO = [...oyuncular.values()].find(o => o.hp > 0) || REFERANS_MERKEZ;
  dusmanYerlestir(bossNpc.s, hedefO, false);
  bossNpc.vuranlar.clear();
  herkeseYay({
    tip: 'boss_geldi',
    bossSayac,
    npc: npcOzet(bossNpc),
    mesaj: tetikleyenAd
      ? `☠ ${tetikleyenAd} DEV SV.5 AMİRAL BOSS'U ÇAĞIRDI!`
      : '☠ 10/10 — SV.5 AMİRAL KALYONU (BOSS) DENİZE İNDİ! Batırınca +3 İnci garanti!'
  });
  return true;
}

function npcBatti(npc, sonVuranId) {
  const dusenInci = (npc.inci || 0) + (npc.inciSans && Math.random() < npc.inciSans ? 1 : 0);
  const nadir = npc.tip === 'boss' || dusenInci > 0;
  const sd = {
    id: 'sd_' + (sandikSeq++),
    x: npc.s.x, z: npc.s.z,
    altin: npc.altin, inci: dusenInci, xp: npc.xp,
    nadir, omur: 65, npcTip: npc.tip,
    vuranlar: new Set(npc.vuranlar)
  };
  if (sonVuranId) sd.vuranlar.add(sonVuranId);
  sandiklar.push(sd);

  // Boss ölünce tüm katılımcılara anında +2 İnci bonus!
  let bossBonus = 0;
  if (npc.tip === 'boss') {
    bossBonus = 2;
    for (const vid of sd.vuranlar) {
      const k = oyuncular.get(vid);
      if (k) gonder(k.soket, { tip: 'boss_odul', inci: bossBonus, ad: npc.ad });
    }
  } else if (bossNpc && bossNpc.s.hp <= 0) {
    bossSayac++;
    if (bossSayac >= 10) {
      bossCagir(null);
    }
  }

  herkeseYay({
    tip: 'npc_batti',
    npcId: npc.id,
    ad: npc.ad,
    tipi: npc.tip,
    x: +npc.s.x.toFixed(1),
    z: +npc.s.z.toFixed(1),
    sonVuranId,
    bossSayac,
    sandik: sandikOzet(sd)
  });
  npc.vuranlar.clear();
}

// 15 Hz Sunucu Simülasyon Döngüsü (Tüm oyuncular için %100 senkronize NPC + Sandık dünyası!)
let sonTik = Date.now();
setInterval(() => {
  const simdi = Date.now();
  const dt = Math.min(.1, (simdi - sonTik) / 1000);
  sonTik = simdi;
  if (oyuncular.size === 0) return;

  const canliOyuncular = [...oyuncular.values()].filter(o => o.hp > 0);
  const acikDenizOyuncular = canliOyuncular.filter(o => !limanda(o.x, o.z));

  for (const n of npcler) {
    // En yakın canlı (tercihen açık denizdeki) oyuncuyu hedef al
    let hedefO = REFERANS_MERKEZ, enD = 1e9;
    const adaylar = acikDenizOyuncular.length ? acikDenizOyuncular : (canliOyuncular.length ? canliOyuncular : [REFERANS_MERKEZ]);
    for (const o of adaylar) {
      const d = Math.hypot(o.x - n.s.x, o.z - n.s.z);
      if (d < enD) { enD = d; hedefO = o; }
    }
    const oncekiHp = n.s.hp;
    const atis = dusmanAdim(n.s, hedefO, dt);
    if (n.s.sonYanma > 0) {
      herkeseYay({ tip: 'npc_hasar', npcId: n.id, hasar: n.s.sonYanma, kritik: false, yanma: true, hp: Math.round(n.s.hp), maxHp: n.maxHp, kalkan: false });
      if (n.s.hp <= 0 && oncekiHp > 0) npcBatti(n, null);
    }
    if (n.s.dirildi) {
      n.s.dirildi = false;
      n.vuranlar.clear();
    }
    if (atis && atis.length && hedefO.id) {
      const g0 = atis[0];
      herkeseYay({
        tip: 'npc_ates',
        npcId: n.id,
        hedefId: hedefO.id,
        x: +n.s.x.toFixed(1), z: +n.s.z.toFixed(1), h: +n.s.h.toFixed(3),
        tx: +g0.px.toFixed(1), tz: +g0.pz.toFixed(1),
        agir: !!g0.agir, muhimmat: g0.muhimmat || 'demir', hasar: g0.hasar || AYAR.hasar
      });
    }
  }

  // Yüzen ganimet sandıklarının ömrü ve toplama kontrolü
  for (let i = sandiklar.length - 1; i >= 0; i--) {
    const sd = sandiklar[i];
    sd.omur -= dt;
    let toplayan = null;
    for (const o of canliOyuncular) {
      if (Math.hypot(o.x - sd.x, o.z - sd.z) < 13.5) { toplayan = o; break; }
    }
    if (toplayan) {
      sandiklar.splice(i, 1);
      // Hem toplayan hem de o NPC'ye hasar vermiş olan tüm takım arkadaşları ödül alır!
      const odulluler = new Set(sd.vuranlar);
      odulluler.add(toplayan.id);
      for (const oid of odulluler) {
        const k = oyuncular.get(oid);
        if (k) gonder(k.soket, { tip: 'sandik_odul', id: sd.id, altin: sd.altin, inci: sd.inci, xp: sd.xp, npcTip: sd.npcTip, toplayanAd: toplayan.ad });
      }
      herkeseYay({ tip: 'sandik_sil', id: sd.id });
      continue;
    }
    if (sd.omur <= 0) {
      sandiklar.splice(i, 1);
      herkeseYay({ tip: 'sandik_sil', id: sd.id });
    }
  }

  // Tüm oyunculara 15 Hz senkronize NPC paketi (çok hafif ~300 byte)
  herkeseYay({
    tip: 'npc_durum',
    bossSayac,
    npcler: npcler.map(npcOzet)
  });
}, 67);

// ---- HTTP Statik Sunucu (dist/ — gzip sıkıştırmalı & önbellekli hızlı dağıtım) ----
const SIKISTIRILIR = new Set(['.html', '.js', '.css', '.svg', '.json']);
const gzipOnbellek = new Map();

const server = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
  if (u === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ ok: true, surum: OYUN_SURUM, oyuncular: oyuncular.size }));
    return;
  }
  let dosya = path.join(DIST_DIZIN, u === '/' ? 'index.html' : u);
  if (!dosya.startsWith(DIST_DIZIN)) { res.writeHead(403); res.end('Yasak'); return; }
  if (!fs.existsSync(dosya) || fs.statSync(dosya).isDirectory()) dosya = path.join(DIST_DIZIN, 'index.html');
  if (!fs.existsSync(dosya)) {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Önce "npm run build" çalıştırın; ardından http://localhost:' + PORT + ' üzerinden oyuna girebilirsiniz.');
    return;
  }
  const ext = path.extname(dosya).toLowerCase();
  const hashliAsset = u.startsWith('/assets/');
  const baslik = {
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
    } catch {}
  }
  res.writeHead(200, baslik);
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
  const kaptan = {
    id, soket, ad: 'Kaptan', seviye: 1, batirilan: 0, altin: 0,
    x: LIMAN.baslangic.x, z: LIMAN.baslangic.z, h: LIMAN.baslangic.h, v: 0,
    hp: 100, maxHp: 100, sh: 0,
    gemiModeli: 'salopa', yelken: '#dfd4bc', yelkenPaket: '', yelkenFloat: 0.22, govde: '#6a3c1d',
    pvpSonKilit: 0
  };
  oyuncular.set(id, kaptan);

  // Hoş geldin: tüm aktif kaptanlar + ortak NPC'ler + aktif sandıklar + Boss sayacı + sürüm
  gonder(soket, {
    tip: 'hosgeldin',
    surum: OYUN_SURUM,
    id,
    bossSayac,
    oyuncular: [...oyuncular.values()].filter(o => o.id !== id).map(kaptanOzet),
    npcler: npcler.map(npcOzet),
    sandiklar: sandiklar.map(sandikOzet),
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
        kaptan.x = Number(veri.x) || 0;
        kaptan.z = Number(veri.z) || 0;
        kaptan.h = Number(veri.h) || 0;
        kaptan.v = Math.max(0, Math.min(40, Number(veri.v) || 0));
        const gelenMax = Math.max(50, Math.min(2000, Number(veri.maxHp) || 100));
        kaptan.maxHp = gelenMax;
        // PvP hasarı aldıktan sonraki 450ms boyunca istemcinin eski HP'si sunucudaki PvP hasarını ezmesin!
        if (Date.now() - kaptan.pvpSonKilit > 450) {
          kaptan.hp = Math.max(0, Math.min(gelenMax, Number(veri.hp) || 0));
        }
        kaptan.sh = Math.max(0, Number(veri.sh) || 0);
        if (veri.gemiModeli) {
          const gecerli = GEMI_MODELLERI.find(g => g.id === veri.gemiModeli);
          if (gecerli) kaptan.gemiModeli = gecerli.id;
        }
        if (veri.yelken) kaptan.yelken = String(veri.yelken).slice(0, 16);
        if (veri.yelkenPaket !== undefined) kaptan.yelkenPaket = String(veri.yelkenPaket || '').slice(0, 24);
        if (veri.yelkenFloat !== undefined) kaptan.yelkenFloat = Math.max(0, Math.min(1, Number(veri.yelkenFloat) || 0));
        if (veri.govde) kaptan.govde = String(veri.govde).slice(0, 16);
        herkeseYay({ tip: 'oyuncu', oyuncu: kaptanOzet(kaptan) }, id);
      } else if (veri.tip === 'ates') {
        // Anlık çok oyunculu salvo yayını: tüm arkadaşlar uçan gülleleri ve namlu dumanını canlı görür!
        herkeseYay({
          tip: 'ates', id,
          x: Number(veri.x) || 0, z: Number(veri.z) || 0, h: Number(veri.h) || 0,
          tx: Number(veri.tx) || 0, tz: Number(veri.tz) || 0,
          agir: !!veri.agir,
          adet: Math.max(1, Math.min(10, Math.round(Number(veri.adet) || 4))),
          muhimmat: String(veri.muhimmat || 'demir').slice(0, 12)
        }, id);
      } else if (veri.tip === 'npc_vurus' && veri.npcId) {
        const npc = npcler.find(n => n.id === String(veri.npcId));
        if (!npc || npc.s.hp <= 0) continue;
        const dmg = Math.max(1, Math.min(300, Math.round(Number(veri.hasar) || 0)));
        const zirhDelme = Math.max(0, Math.min(25, Number(veri.zirhDelme) || 0));
        const muh = String(veri.muhimmat || 'demir').slice(0, 12);
        const kritik = !!veri.kritik;
        const onceki = npc.s.hp;
        let gercek = 0, kalkan = false;
        if (npc.s.sh > 0) {
          kalkan = true;
          if (zirhDelme > 0) {
            gercek = Math.max(1, Math.round(dmg * (zirhDelme / 100) * 2.2));
            npc.s.hp = Math.max(0, npc.s.hp - gercek);
          }
        } else {
          const delmeBonus = 1 + (zirhDelme / 100);
          gercek = Math.max(1, Math.round(dmg * delmeBonus));
          npc.s.hp = Math.max(0, npc.s.hp - gercek);
          if (muh === 'zincir') npc.s.yavasSure = Math.max(npc.s.yavasSure || 0, 5.0);
          if (muh === 'alev') npc.s.yanmaSure = Math.max(npc.s.yanmaSure || 0, 4.2);
        }
        npc.s.saldiriSure = 12;
        npc.vuranlar.add(id);
        herkeseYay({
          tip: 'npc_hasar', npcId: npc.id, saldiranId: id,
          hasar: gercek, kritik, muhimmat: muh, kalkan,
          hp: Math.round(npc.s.hp), maxHp: npc.maxHp
        });
        if (npc.s.hp <= 0 && onceki > 0) {
          npc.s.dead = 0; npc.s.sh = 0; npc.s.yanmaSure = 0;
          npcBatti(npc, id);
        }
      } else if (veri.tip === 'pvp_vurus' && veri.hedefId) {
        // SUNUCU-YETKİLİ GERÇEK PVP: Hasarı doğrudan sunucu hesaplar ve herkese yayınlar!
        const hedef = oyuncular.get(String(veri.hedefId));
        if (!hedef || hedef.id === id || hedef.soket.destroyed || hedef.hp <= 0) continue;
        if (limanda(kaptan.x, kaptan.z) || limanda(hedef.x, hedef.z)) continue;
        const dmg = Math.max(1, Math.min(300, Math.round(Number(veri.hasar) || 0)));
        const zirhDelme = Math.max(0, Math.min(25, Number(veri.zirhDelme) || 0));
        const muh = String(veri.muhimmat || 'demir').slice(0, 12);
        const kritik = !!veri.kritik;
        const onceki = hedef.hp;
        let gercek = 0, kalkan = false;
        if (hedef.sh > 0) {
          kalkan = true;
          if (zirhDelme > 0) {
            gercek = Math.max(1, Math.round(dmg * (zirhDelme / 100) * 2.0));
            hedef.hp = Math.max(0, hedef.hp - gercek);
          }
        } else {
          gercek = Math.max(1, Math.round(dmg * (1 + zirhDelme / 100)));
          hedef.hp = Math.max(0, hedef.hp - gercek);
        }
        hedef.pvpSonKilit = Date.now();
        herkeseYay({
          tip: 'pvp_hasar',
          saldiranId: id, saldiranAd: kaptan.ad,
          hedefId: hedef.id, hedefAd: hedef.ad,
          hasar: gercek, kritik, muhimmat: muh, kalkan,
          yeniHp: Math.round(hedef.hp), maxHp: Math.round(hedef.maxHp)
        });
        if (hedef.hp <= 0 && onceki > 0) {
          kaptan.batirilan++;
          gonder(soket, { tip: 'pvp_zafer', kurbanId: hedef.id, kurbanAd: hedef.ad });
          herkeseYay({ tip: 'pvp_duyuru', katilId: id, katilAd: kaptan.ad, kurbanId: hedef.id, kurbanAd: hedef.ad });
        }
      } else if (veri.tip === 'boss_cagir') {
        bossCagir(kaptan.ad);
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

// Bulut proxy'lerinin (Render / Cloudflare) WebSocket bağlantısını koparmaması için 25 sn'de bir ping gönder
const PING_FRAME = wsFrameYap('', 0x9);
setInterval(() => {
  for (const o of oyuncular.values()) {
    if (!o.soket.destroyed) {
      try { o.soket.write(PING_FRAME); } catch {}
    }
  }
}, 25000);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n⚓ Yelkenli Oyun Sunucu-Yetkili Çok Oyunculu Sunucu v${OYUN_SURUM} hazır!`);
  console.log(`   Yerel adres : http://localhost:${PORT}\n`);
});
