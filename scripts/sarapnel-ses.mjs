// Şarapnelin uçuş ("fiuvvv") ve gövdeye saplanma ("zınk") sesini fizikten hesaplar, client/src/assets/ses altına WAV yazar.
// Oyun bunu çalıştırmaz, yalnız dosyaları çalar (ses.js → sarapnelUcus). Ses değişecekse: node scripts/sarapnel-ses.mjs
import fs from 'node:fs';
const TAU = Math.PI * 2;
const rast = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const tepeye = (a, h) => { let m = 0; for (const x of a) m = Math.max(m, Math.abs(x)); for (let i = 0; i < a.length; i++) a[i] *= h / m; return a; };

// Dönerek uçan çelik: dar bir rüzgâr sesi; yükselip düşer, sona doğru pervane gibi "vvv" diye çırpar. Kayıt çarpma anında biter.
function fiuvUret(sr, sure = .47) {
  const n = Math.round(sr * sure), o = new Float32Array(n), R = rast(4177);
  const S = [[1, 15, 1], [1.51, 20, .34], [.5, 5, .5]].map(q => ({ k: q[0], q: q[1], g: q[2], a: 0, b: 0, a2: 0, b2: 0 }));
  let faz = 0, w = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, g = R() * 2 - 1;
    const f = t < .3 ? 1250 * Math.pow(3150 / 1250, Math.sin(t / .3 * Math.PI / 2)) : 3150 * Math.pow(1080 / 3150, Math.pow((t - .3) / .7, 1.15));
    let y = 0;
    for (const s of S) { const F = 2 * Math.sin(Math.PI * Math.min(.16, f * s.k / sr)); s.a += F * s.b; const h = g - s.a - s.b / s.q; s.b += F * h; s.a2 += F * s.b2; s.b2 += F * (s.b / s.q - s.a2 - s.b2 / s.q); y += s.b2 * s.g / Math.sqrt(s.q); }
    w += (g - w) * .10; // geniş hava uğultusu
    faz += TAU * (62 - 30 * t) / sr;
    const cirp = 1 - (.12 + .55 * t) * (.5 + .5 * Math.sin(faz));
    const z = Math.min(1, t / .10) * (.42 + .58 * Math.pow(t, 1.3)) * Math.min(1, (1 - t) * sure / .010);
    o[i] = (y * 1.0 + w * .28) * cirp * z;
  }
  tepeye(o, 1.5); for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i]);
  return tepeye(o, .9);
}

// Tahtaya saplanan çelik: iğne gibi bir çıt, kısa çelik çınlaması, tok tahta, sapın titremesi
function zinkUret(sr, perde = 1, tohum = 91) {
  const n = Math.round(sr * .75), o = new Float32Array(n), R = rast(tohum);
  const cel = [[1, .44, .075], [1.012, .30, .10], [2.756, .74, .085], [2.785, .40, .11], [5.404, .52, .045], [8.93, .28, .022]].map(([k, g, d]) => [TAU * 1180 * perde * k, g, d, R() * TAU]);
  const tah = [[128, 1.1, .055], [205, .95, .046], [330, .7, .030], [560, .5, .018], [940, .3, .010]].map(([f, g, d]) => [TAU * f * (1 + (perde - 1) * .4), g, d]);
  const kiy = Array.from({ length: 7 }, () => [.012 + R() * R() * .15, .25 + R() * .3, .0015 + R() * .003]);
  let hp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, g = R() * 2 - 1; hp += (g - hp) * .45; const tiz = g - hp;
    let c = 0, w = 0, k = 0;
    for (const [f, a, d, p] of cel) c += Math.sin(f * t + p) * a * Math.exp(-t / d);
    for (const [f, a, d] of tah) w += Math.sin(f * t * (1 + .25 * Math.exp(-t * 90))) * a * Math.exp(-t / d);
    for (const [t0, a, d] of kiy) if (t > t0) k += tiz * a * Math.exp(-(t - t0) / d);
    const tit = 1 - .5 * Math.min(1, t / .02) * Math.exp(-t / .22) * (.5 + .5 * Math.cos(TAU * (31 - 14 * t) * t)); // sapı titrer: "nnk"
    const basla = Math.min(1, t / .0004);
    o[i] = Math.tanh((tiz * 1.7 * Math.exp(-t / .0016) + c * .62 * tit + w * .85 + k * .5) * basla * 1.15) * Math.min(1, (.75 - t) / .05);
  }
  return tepeye(o, .95);
}

const SR = 32000, yer = new URL('../client/src/assets/ses/', import.meta.url);
function wavYaz(ad, a) {
  const b = Buffer.alloc(44 + a.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + a.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(a.length * 2, 40);
  a.forEach((x, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x)) * 32767), 44 + i * 2));
  fs.writeFileSync(new URL(ad, yer), b);
}
wavYaz('sarapnel_ucus.wav', fiuvUret(SR));
wavYaz('sarapnel_saplanma.wav', zinkUret(SR).slice(0, SR * .5).map((x, i, a) => x * Math.min(1, (a.length - i) / (SR * .06))));
