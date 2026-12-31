// Deniz canlısı üretim hattı, tek komut:  node tools/deniz-canlisi/uret.mjs orka [--govde] [--kayit]
// 1) Blender gövdeyi üç kademede üretir  2) desen dokusu  3) Chrome görünmeden açılır, hareketi + suyu + damlayı kaydeder  4) hepsi tek dosyaya paketlenir
// Seçenek verilmezse eksik olanı üretir; --govde / --kayit yalnız o adımı yeniler. Ara dosyalar: node_modules/.canli/<tür>
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import zlib from 'node:zlib'; import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process'; import { createServer } from 'vite';
const [tur = 'orka', ...sec] = process.argv.slice(2), KOK = path.resolve(import.meta.dirname, '../..'), TUR = path.join(import.meta.dirname, 'turler'), ARA = path.join(KOK, 'node_modules/.canli', tur), bas = performance.now();
const BLENDER = process.env.BLENDER || '/Applications/Blender.app/Contents/MacOS/Blender', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ayar = JSON.parse(fs.readFileSync(path.join(TUR, tur + '.json'), 'utf8')), A = f => path.join(ARA, f), var_ = f => fs.existsSync(A(f)), sn = () => ((performance.now() - bas) / 1000).toFixed(0) + ' sn'; fs.mkdirSync(ARA, { recursive: true });

// 1-2) Gövde kademeleri aynı anda üretilir
if (sec.includes('--govde') || !ayar.kademe.every((_, i) => var_(`k${i}.bin`)) || !var_('desen.bin')) {
  await Promise.all(ayar.kademe.map((u, i) => new Promise((ok, ret) => {
    const c = A('k' + i); fs.mkdirSync(c, { recursive: true }); const p = spawn(BLENDER, ['-b', '--factory-startup', '-P', path.join(TUR, tur + '-govde.py')], { env: { ...process.env, UCGEN: u, CIKTI: c } }); let y = ''; p.stdout.on('data', d => { y += d; }); p.stderr.on('data', d => { y += d; });
    p.on('exit', () => { if (!fs.existsSync(path.join(c, 'govde.bin'))) return ret(Error(y.slice(-1500))); fs.renameSync(path.join(c, 'govde.bin'), A(`k${i}.bin`)); console.log(`gövde ${u} üçgen · ${sn()}`); ok(); });
  })));
  execFileSync('python3', [path.join(TUR, tur + '-desen.py')], { env: { ...process.env, CIKTI: ARA }, stdio: 'inherit' });
}
// 3) Kayıt
if (sec.includes('--kayit') || !var_('pisik.bin')) {
  let bitti, kir; const son = new Promise((a, b) => { bitti = a; kir = b; });
  const alici = http.createServer((q, c) => { const p = []; q.on('data', d => p.push(d)); q.on('end', () => { c.writeHead(200, { 'Access-Control-Allow-Origin': '*' }); c.end(); const b = Buffer.concat(p), ad = path.basename(q.url); if (ad === 'log') { console.log('  ' + b); if (/^HATA/.test(b)) kir(Error(String(b))); if (/^BİTTİ/.test(b)) bitti(); } else if (/^pisik\.(bin|json)$/.test(ad)) fs.writeFileSync(A(ad), b); }); });
  await new Promise(a => alici.listen(0, '127.0.0.1', a)); const v = await createServer({ configFile: path.join(KOK, 'vite.config.js'), server: { port: 5290, open: false, hmr: false }, logLevel: 'error' }); await v.listen();
  for (const f of ['canliPisir', 'canliKaynak']) await v.transformRequest(`/src/${f}.js`); // kod hatası varsa beklemeden burada durur
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'canli-')), c = spawn(CHROME, ['--headless=new', '--no-first-run', '--use-angle=metal', '--user-data-dir=' + prof, `${v.resolvedUrls.local[0]}canli-pisir.html?tur=${tur}&alici=${alici.address().port}&ayar=${encodeURIComponent(JSON.stringify({ kuyruk: ayar.kuyruk, nefes: ayar.nefes }))}`], { stdio: 'ignore' }), z = setTimeout(() => kir(Error('kayıt 180 saniyede bitmedi')), 180000);
  try { await son; console.log('kayıt · ' + sn()); } finally { clearTimeout(z); c.kill(); await v.close(); alici.closeAllConnections(); alici.close(); setTimeout(() => fs.rmSync(prof, { recursive: true, force: true }), 500); }
}
// 4) Paket: [u32 başlık boyu][JSON][parçalar], gzip
const h = JSON.parse(fs.readFileSync(A('pisik.json'), 'utf8')), B = [fs.readFileSync(A('pisik.bin'))]; let of = B[0].length; const ekle = (ad, b) => { h.parca[ad] = [of, b.length]; const e = Buffer.alloc((4 - b.length % 4) % 4); B.push(b, e); of += b.length + e.length; };
// Yüzüş izinin gerçek kenarı: şerit bu genişliğe göre biçilir, boş piksel boyanmaz (köpük dilimler arasında kaydığı için iki yana pay)
{ const { nx, nz, d, sure, tex } = h.iz, v = B[0].subarray(...(([o, n]) => [o, o + n])(h.parca.iz)), sut = new Float64Array(nx), PAR = 12, pay = Math.ceil(h.klip.suz.v * sure / tex) + 1, eg = q => { q = (q - 128) / 127; return q * q * 3; };
  for (let k = 0, o = 0; k < d; k++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++, o += 4) if (v[o] / 255 * 1.4 + v[o + 1] / 255 + eg(v[o + 2]) + eg(v[o + 3]) > .012) sut[x] = Math.max(sut[x], Math.abs(z - nz / 2 + .5) + 1.5);
  const en = (a, b) => { let m = 0; for (let x = Math.max(0, a); x <= Math.min(nx - 1, b); x++) m = Math.max(m, sut[x]); return m; }; h.iz.yari = Array.from({ length: PAR + 1 }, (_, i) => +Math.min(.5, en((i - 1) * nx / PAR - pay, (i + 1) * nx / PAR + pay) / nz).toFixed(4)); }
h.kademe = ayar.kademe.map((_, k) => {
  const d = fs.readFileSync(A(`k${k}.bin`)), nv = d.readUInt32LE(0), ni = d.readUInt32LE(4), pz = new Int16Array(d.buffer.slice(d.byteOffset + 8, d.byteOffset + 8 + nv * 8)), I = new Uint16Array(d.buffer.slice(d.byteOffset + 8 + nv * 16, d.byteOffset + 8 + nv * 16 + ni * 2));
  // Üçgenler yukarıdan aşağı sıralı: kamera hep üstten baktığı için yarı saydam gövde ayrı bir derinlik geçişi istemeden doğru çizilir
  const T = []; for (let i = 0; i < ni; i += 3) { const y = (pz[I[i] * 4 + 1] + pz[I[i + 1] * 4 + 1] + pz[I[i + 2] * 4 + 1]) / 3, x = pz[I[i] * 4]; T.push([Math.round(-y / 32767 * 1.1 / .03), x, I[i], I[i + 1], I[i + 2]]); } T.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const yeni = new Map(), dizin = new Uint16Array(ni), sira = []; T.forEach((t, i) => { for (let j = 0; j < 3; j++) { const q = t[2 + j]; if (!yeni.has(q)) { yeni.set(q, sira.length); sira.push(q); } dizin[i * 3 + j] = yeni.get(q); } });
  const kose = Buffer.alloc(sira.length * 16); sira.forEach((q, i) => { d.copy(kose, i * 16, 8 + q * 8, 8 + q * 8 + 8); d.copy(kose, i * 16 + 8, 8 + nv * 8 + q * 4, 8 + nv * 8 + q * 4 + 4); d.copy(kose, i * 16 + 12, 8 + nv * 12 + q * 4, 8 + nv * 12 + q * 4 + 4); });
  ekle('v' + k, kose); ekle('i' + k, Buffer.from(dizin.buffer)); return { kose: sira.length, ucgen: ni / 3 };
});
ekle('desen', fs.readFileSync(A('desen.bin'))); h.renk = ayar.renk; h.tur = tur; h.gercekBoy = ayar.boy; h.kuyruk = ayar.kuyruk;
let j = Buffer.from(JSON.stringify(h)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); const u = Buffer.alloc(4); u.writeUInt32LE(j.length);
const ham = Buffer.concat([u, j, ...B]), gz = zlib.gzipSync(ham, { level: 9 }), cik = path.join(KOK, 'client/public/canli', tur + '.bin'); fs.writeFileSync(cik, gz);
console.log(`${path.relative(KOK, cik)}: indirme ${(gz.length / 1e6).toFixed(2)} MB, bellekte ${(ham.length / 1e6).toFixed(1)} MB, üçgen ${h.kademe.map(k => k.ucgen).join(' / ')} · toplam ${sn()}`); process.exit(0);
