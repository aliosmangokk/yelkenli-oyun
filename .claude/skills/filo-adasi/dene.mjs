// Filo Adası denetimi: tarayıcı açmaz, yalnız adaya özel olanı ölçer. Depo kökünden: node .claude/skills/filo-adasi/dene.mjs [harita]
import fs from 'node:fs';
import { haritaKaraTestiAl } from '../../../shared/adaMaskeleri.js';
import { HARITALAR } from '../../../shared/haritalar.js';
import { FILO_ADALAR, filoAdasiVar } from '../../../shared/filoAdaYer.js';
import { filoAdaTemizle, icLiman, savunmaGemisiTanimi } from '../../../shared/filoAda.js';
import { kuleYerleri } from '../../../shared/kule.js';
import { haritaNpcTanimlari } from '../../../shared/npcHarita.js';

const H = process.argv[2] || 'baharat', bas = performance.now();
if (!filoAdasiVar(H)) { console.log(`HATA  ${H}: shared/filoAdaYer.js'te yok`); process.exit(1); }
const kara = haritaKaraTestiAl(H), { sira } = FILO_ADALAR[H], IC_LIMAN = icLiman(H);
const g = HARITALAR[H].adaGorsel[sira], [ax, az] = HARITALAR[H].adalar[sira];
let hata = 0;
const bak = (ad, tamam, ek = '') => { if (!tamam) hata++; console.log(`${tamam ? 'TAMAM' : 'HATA '}  ${ad}${ek ? ' · ' + ek : ''}`); };
const rahat = (x, z) => { let r = 0; while (r < 60 && !kara(x, z, r)) r += 1; return r; };

// Kuleler
const k = kuleYerleri(H);
bak('8 kule yeri', k.length === 8, k.map(y => y.w).join(' ') + ' m');
bak('Kule genişliği 16-25 m', k.every(y => y.w >= 16 && y.w <= 25));
bak('Kuleler karada', k.every(y => kara(y.x, y.z, 0)), k.filter(y => !kara(y.x, y.z, 0)).map(y => y.id).join(' '));
let yakin = 1e9; k.forEach((a, i) => k.slice(i + 1).forEach(b => { yakin = Math.min(yakin, Math.hypot(a.x - b.x, a.z - b.z) - (a.w + b.w) / 2); }));
bak('Kuleler birbirine değmiyor', yakin > 4, `en yakın ara ${yakin.toFixed(0)} m`);
const denizden = y => { for (let r = 10; r <= 70; r += 5) for (let a = 0; a < 6.28; a += .2) if (!kara(y.x + r * Math.cos(a), y.z + r * Math.sin(a), 8)) return true; return false; };
bak('Her kule 70 m içinden vurulabilir', k.every(denizden), k.filter(y => !denizden(y)).map(y => y.id).join(' '));

// Kanal: iç limandan açık denize varan yolun en dar yarı genişliği
const ADIM = 2, uzak = g.genislik * .75;
let bx = IC_LIMAN.x, bz = IC_LIMAN.z; // koyun en geniş yeri
for (let x = -IC_LIMAN.r; x <= IC_LIMAN.r; x += 4) for (let z = -IC_LIMAN.r; z <= IC_LIMAN.r; z += 4) if (Math.hypot(x, z) < IC_LIMAN.r && rahat(IC_LIMAN.x + x, IC_LIMAN.z + z) > rahat(bx, bz)) { bx = IC_LIMAN.x + x; bz = IC_LIMAN.z + z; }
const cikar = pay => {
  const gor = new Set(['0,0']), kuyruk = [[0, 0]];
  while (kuyruk.length) {
    const [i, j] = kuyruk.pop(), x = bx + i * ADIM, z = bz + j * ADIM;
    if (Math.hypot(x - ax, z - az) > uzak) return true;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = `${i + a},${j + b}`; if (!gor.has(n) && !kara(x + a * ADIM, z + b * ADIM, pay)) { gor.add(n); kuyruk.push([i + a, j + b]); } }
  }
  return false;
};
bak('İç liman geniş suda', rahat(bx, bz) >= 14, `en geniş yerinde her yana ${rahat(bx, bz)} m boş`);
let dar = 0; for (let p = 2; p <= 40 && cikar(p); p++) dar = p;
bak('Kanaldan gemi geçer', dar >= 9, `en dar yer yaklaşık ${Math.round(dar * 2 + 6.8)} m`);

// Savunma gemileri
const d = filoAdaTemizle({}), cik = [0, 1, 2].map(i => savunmaGemisiTanimi(H, d, i, 'x'));
bak('Gemi çıkış noktaları suda', cik.every(t => rahat(t.dogusX, t.dogusZ) >= 10), cik.map(t => rahat(t.dogusX, t.dogusZ) + ' m').join(' '));
bak('Gemi bekleme alanı açık denizde', rahat(cik[0].bolgeX, cik[0].bolgeZ) >= 40);

// NPC yolları: o denizin rotaları ve doğuşları adaya değmesin
const kotu = new Set(), adada = (x, z) => Math.hypot(x - ax, z - az) < g.genislik * .6 && kara(x, z, 6);
for (const t of haritaNpcTanimlari(H)) {
  const r = t.rota || [];
  for (let i = 0; i < r.length; i++) {
    const [x1, z1] = r[i], [x2, z2] = r[(i + 1) % r.length], n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 5);
    for (let q = 0; q <= n; q++) if (adada(x1 + (x2 - x1) * q / n, z1 + (z2 - z1) * q / n)) { kotu.add(`${t.id} ${r[i]}→${r[(i + 1) % r.length]}`); break; }
  }
  if (t.tip !== 'kule' && Number.isFinite(t.dogusX) && adada(t.dogusX, t.dogusZ)) kotu.add(`${t.id} doğuş`);
}
bak('NPC yolları adaya değmiyor', !kotu.size, [...kotu].slice(0, 6).join(' | '));

// Dosyalar
const kok = 'client/public', kls = g.doku.replace(/[^/]+$/, ''), ad = [];
for (const b of ['kamp', 'dokumhane', 'tersane', 'pazar']) { for (const s of [2, 3, 4]) ad.push(`${kls}filo_${b}${s}.webp`); for (const s of [1, 2, 3, 4]) ad.push(`${kls}filo_ikon_${b}${s}.webp`); }
ad.push(g.doku, g.url, g.maske, `${kls}filo_panel.webp`);
const eksik = ad.filter(a => !fs.existsSync(kok + a)), mb = ad.reduce((t, a) => t + (fs.existsSync(kok + a) ? fs.statSync(kok + a).size : 0), 0) / 1048576;
bak('Resimler yerinde', !eksik.length, eksik.join(' ') || `${ad.length} dosya, ${mb.toFixed(1)} MB`);
bak('Netlik en az 2 piksel/m', 1 / g.texelM >= 2, `${(1 / g.texelM).toFixed(1)} piksel/m`);
console.log(`${hata ? hata + ' HATA' : 'HEPSİ TAMAM'} · ${((performance.now() - bas) / 1000).toFixed(1)} sn`);
process.exit(hata ? 1 : 0);
