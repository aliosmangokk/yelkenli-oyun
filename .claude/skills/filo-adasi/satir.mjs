// Bir adanın shared/filoAdaYer.js satırını yazar. Depo kökünden: node .claude/skills/filo-adasi/satir.mjs <tarif.json> <pişirici adı> <yamalar.json>
// tarif[ad]: noktalar kaynak resmin 1584 px genişliğindeki [x, y] yeridir. kuleler [x, y, en] zayıftan güçlüye; koy [x, y, yarıçap m]; cikis üç nokta; acik; harita (oyundaki kod); savunma; deniz [r, g, b] (oyundan ölçülen açık su, panelin zemini)
// Koy ve çıkış noktaları yakındaki en açık suya kendiliğinden çekilir, elle ince ayar gerekmez.
import fs from 'node:fs';
import { haritaKaraTestiAl } from '../../../shared/adaMaskeleri.js';
import { HARITALAR } from '../../../shared/haritalar.js';
import { resimNoktasi } from '../../../shared/kule.js';
const [tarifYolu, ad, yamaYolu] = process.argv.slice(2), oku = y => JSON.parse(fs.readFileSync(y));
const t = oku(tarifYolu)[ad], K = `.claude/skills/cam-denizi/kaynak/${ad}/`, { ada } = oku(K + 'filo_satir.json'), bolge = oku(K + 'filo_bolge.json'), yama = oku(yamaYolu);
const H = t.harita || ad, HR = HARITALAR[H], sira = HR.adaGorsel.findIndex(a => a?.doku === ada.doku), kara = haritaKaraTestiAl(H);
const [kx, ky, kw, kh] = ada.kirp, ORAN = 2624 / 6122, yv = (v, n = 4) => +v.toFixed(n);
const uv = (x, y) => [(x / 1584 - kx) / kw, (y / 1584 + (1 - ORAN) / 2 - (1 - ky - kh)) / kh];
const dunya = ([u, v]) => { const p = resimNoktasi(H, sira, u, v); return [p.x, p.z]; };
const rahat = (x, z) => { let r = 0; while (r < 60 && !kara(x, z, r)) r++; return r; };
const suya = (n, yari) => { // yakındaki en rahat nokta
  let en = [-1]; for (let a = -yari; a <= yari; a += 2) for (let b = -yari; b <= yari; b += 2) { const m = Math.hypot(a, b); if (m > yari) continue; const u = [n[0] + a / ada.genislik, n[1] + b / ada.boyM], r = Math.min(22, rahat(...dunya(u))) - m * .05; if (r > en[0]) en = [r, u]; }
  console.error(ad, 'en açık su', en[0].toFixed(0), 'm'); return en[1];
};
const nk = (u, n = 3) => `[${u.map(v => yv(v, n)).join(', ')}]`, orta = b => { const x = b.map(k => k[0]), y = b.map(k => k[1]); return [uv((Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2), (Math.max(...x) - Math.min(...x)) / 1584 / kw]; };
const kuleler = t.kuleler.map(([x, y, w]) => `[${uv(x, y).map(v => yv(v)).join(', ')}, ${Math.max(16, Math.min(25, w / 1584 / kw * ada.genislik)).toFixed(1)}]`);
const kuleUv = t.kuleler.map(([x, y]) => uv(x, y));
// Paneldeki yazılar birbirine ve kule numaralarına binmesin
const yazilar = b => { const p = b.map(k => [...orta(bolge[k])[0]]);
  for (let n = 0; n < 200; n++) p.forEach((a, i) => { [...p.filter((_, j) => j !== i).map(q => [q, .175, .1]), ...kuleUv.map(q => [q, .115, .095])].forEach(([q, w, h]) => { const dx = a[0] - q[0], dy = a[1] - q[1]; if (Math.abs(dx) < w && Math.abs(dy) < h) a[1] += (dy < 0 || (!dy && i % 2) ? -1 : 1) * .004; }); });
  return Object.fromEntries(b.map((k, i) => [k, p[i]])); };
const IS = ['kamp', 'dokumhane', 'tersane', 'pazar'], s = t.savunma, yazi = yazilar(IS);
console.log(`  ${H}: {
    sira: ${sira},
    kuleler: [${kuleler.join(', ')}],
    icLiman: [${suya(uv(t.koy[0], t.koy[1]), 8).map(v => yv(v, 3)).join(', ')}, ${t.koy[2]}], cikis: [${t.cikis.map(c => nk(suya(uv(...c), 14))).join(', ')}], acik: ${nk(t.acik)},
    savunma: { aile: '${s[0]}', yelken: '${s[1]}', gemi: [${s[2].join(', ')}] },
    binaYer: { ${IS.map(b => `${b}: ${nk(yazi[b])}`).join(', ')} }, deniz: '${`rgb(${t.deniz.join(', ')})`}',
    kutu: {
${IS.map(b => `      ${b}: { ${[2, 3, 4].map(n => `${n}: [${yama[b][n].join(', ')}]`).join(', ')} }`).join(',\n')}
    }
  }`);
fs.writeFileSync(K + 'ikon.txt', IS.map(b => { const [u, en] = orta(bolge[b]); return `${b}=${yv(u[0])},${yv(u[1])},${yv(Math.max(.12, en * 1.08))}`; }).join(' '));
