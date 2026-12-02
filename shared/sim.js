// Yelkenli Oyun — ortak oyun mantığı (simülasyon).
// Bu dosya çizimden (three.js) bağımsızdır: hem tarayıcı hem ileride oyun sunucusu aynı kuralları kullanır.
// Konum düzlemi x/z; gemi yönü h radyan, ileri yön (cos h, -sin h).

export const AYAR = {
  hasar: 7,                 // gülle başına hasar
  kalkanSure: 5,            // kalkan açık kalma süresi (sn)
  kalkanBekleme: 15,        // kalkan bekleme süresi (sn)
  dusmanAtisAraligi: [6, 9],// düşman salvoları arası (sn)
  menzilMin: 10, menzilMax: 95, menzilHiz: 57, // Q menzili ve dolma hızı (birim/sn) — en uzağa ~1.5 sn'de ulaşır
  ucusSure: 1.04,           // gülle uçuş süresi (sn) — 1.5 → 1.3 (%15) → 1.04 (%25 daha hızlı)
  oyuncuDirilme: 7, dusmanDirilme: 8,
  azamiHiz: 24,             // sabit seyir hızı (rüzgâr yok; 28.2'den %15 azaltıldı)
  donus: 2.4,               // dönüş hızı çarpanı; keskin dönüşte gemi yavaşlar → dar dönüş çapı
  kritikOran: .5,           // bir salvonun en az bu oranı aynı düşmana isabet ederse KRİTİK ATIŞ
  kritikBonus: .4           // kritik atışta salvo hasarına eklenen oran (ileride yeteneklerle artacak)
};
// (Rüzgâr 3 Ara 2026'da kaldırıldı: gemi her yöne aynı hızla gider.)
// Adalar: x, z, çarpışma yarıçapı. 2.5D ada görselleri (client) bu konumlara yerleşir. İndeks 0 başlangıç limanı (Büyük Kale Limanı).
// (Görsel boyutları ev/gemi oranına göre 1,7x büyütüldü. Yarıçap yalnız kaba tahmin; asıl çarpışma ada siluetinden gelir: karaAyarla.)
export const ADALAR = [[0, -175, 78], [230, 60, 62], [-235, 90, 50], [40, 270, 52], [-270, -140, 54], [275, -150, 54], [330, 330, 66]]; // 3 Ara: binalar gemiye oranlı olsun diye %35 küçültüldü
// Başlangıç limanı: gemi kale limanının önünden, burnu açık denize dönük başlar. Çevresi güvenli bölge.
export const LIMAN = {
  ada: 0,
  baslangic: { x: -6.5, z: -171.5, h: -1.89 },        // kale limanının iç havuzu, burnu güneybatıdaki çıkış kanalına dönük
  duvarlar: [],                                    // (eski kodla çizilen dalgakıranlar kaldırıldı)
  guvenli: { x: -10, z: -152, r: 46 }              // havuz + çıkış kanalı: içinde düşmanlar ateş etmez
};
const parcaUzaklik = (x, z, [ax, az], [bx, bz]) => {
  const vx = bx - ax, vz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
  return Math.hypot(x - ax - vx * k, z - az - vz * k);
};
const duvara = (x, z, pay) => LIMAN.duvarlar.some(c => c.slice(1).some((p, i) => parcaUzaklik(x, z, c[i], p) < 1.6 + pay));
export const limanda = (x, z) => Math.hypot(x - LIMAN.guvenli.x, z - LIMAN.guvenli.z) < LIMAN.guvenli.r;

export function dalga(x, z, t) {
  return .45 * (.35 * Math.sin(x * .12 + t * 1.1) + .25 * Math.sin(z * .17 + t * 1.4 + x * .05) + .15 * Math.sin((x + z) * .31 + t * 2) + .08 * Math.sin((x - z) * .55 + t * 2.6));
}
// Kara testi: istemci ada görsellerinin siluetinden bir kara fonksiyonu verir (karaAyarla). Yoksa kaba daireler kullanılır.
let karaFn = null;
export function karaAyarla(fn) { karaFn = fn; }
export const karada = (x, z, pay = 0) => adaya(x, z, pay);
const adaya = (x, z, pay) => (karaFn ? karaFn(x, z, pay) : ADALAR.some(([ix, iz, r]) => Math.hypot(x - ix, z - iz) < r + pay)) || duvara(x, z, Math.min(pay, 2.5));
const aciFark = a => Math.atan2(Math.sin(a), Math.cos(a));

export function yeniGemi(o = {}) {
  return Object.assign({ x: 0, z: 0, h: 0, v: 0, turn: 0, open: .4, roll: 0, hp: 100, dead: 0, sh: 0, shCd: 0 }, o);
}

// Oyuncu gemisini hedefe (veya null) göre bir adım ilerletir.
export function oyuncuSur(s, hedef, dt) {
  const MAX = AYAR.azamiHiz; // sabit hız
  const go = !!hedef && s.hp > 0;
  if (go) {
    const dx = hedef.x - s.x, dz = hedef.z - s.z; let tr = 0, hedefHiz = MAX;
    if (dx * dx + dz * dz > 16) {
      const da = aciFark(Math.atan2(-dz, dx) - s.h), lim = (1.1 + .9 * Math.min(1, s.v / 5)) * AYAR.donus * dt;
      tr = Math.max(-lim, Math.min(lim, da));
      hedefHiz = MAX * Math.max(.3, 1 - Math.abs(da) / Math.PI * 1.4); // keskin dönüşte yavaşla: neredeyse yerinde döner
    }
    s.h += tr; s.turn += (tr / dt - s.turn) * .1;
    s.v += Math.max(-MAX * 3 * dt, Math.min(MAX * 4 * dt, hedefHiz - s.v));
  } else { s.v = Math.max(0, s.v - MAX * 3 * dt); s.turn *= .95; } // ~0.35 sn'de durur
  s.open += ((go ? 1 : s.v > 1.5 ? .55 : .4) - s.open) * Math.min(1, dt * 1.6); // dururken yelkenler yarı açık
  let nx = s.x + Math.cos(s.h) * s.v * dt, nz = s.z - Math.sin(s.h) * s.v * dt;
  if (adaya(nx, nz, 5)) { nx = s.x; nz = s.z; s.v *= .9; }
  s.x = nx; s.z = nz;
}

export function kalkanAdim(s, dt) { if (s.shCd > 0) s.shCd -= dt; if (s.sh > 0) s.sh -= dt; }
export function kalkanAc(s) {
  if (s.hp > 0 && s.shCd <= 0) { s.sh = AYAR.kalkanSure; s.shCd = AYAR.kalkanBekleme; return true; }
  return false;
}

export const yayYuksekligi = r => 3 + r * .15;
const gs = rnd => (rnd() + rnd() + rnd() - 1.5) * 1.4;

// Salvo: 4–6 gülle, bordanın farklı noktalarından, hedef çevresine dağınık. Yükseklikleri çizim tarafı ekler.
export function salvo(x0, z0, h0, tx, tz, sahip, rnd = Math.random, sid = 0) {
  const rr = Math.max(1, Math.hypot(tx - x0, tz - z0)), n = 4 + Math.floor(rnd() * 3), dx = (tx - x0) / rr, dz = (tz - z0) / rr;
  const hx = Math.cos(h0), hz = -Math.sin(h0), sx = Math.sin(h0), sz = Math.cos(h0), sg = Math.sign(dx * sx + dz * sz) || 1;
  const sl = 1.2 + rr * .07, sa = .8 + rr * .06, out = [];
  for (let i = 0; i < n; i++) {
    const off = (i / (n - 1) - .5) * 9 + (rnd() - .5), a = gs(rnd) * sa, l = gs(rnd) * sl;
    out.push({
      ox: x0 + hx * off + sx * sg * 2.3, oz: z0 + hz * off + sz * sg * 2.3,
      px: tx + dx * a - dz * l, pz: tz + dz * a + dx * l,
      h: yayYuksekligi(rr) * (.88 + rnd() * .24), t: -rnd() * .35, ft: AYAR.ucusSure * (.93 + rnd() * .14), dx, dz, sahip, sid, cikti: false
    });
  }
  return out;
}

// Güllelerin zamanını ilerletir; o adımda ateşlenenleri ve suya inenleri döndürür.
export function gulleAdim(balls, dt) {
  const cikan = [], inen = [];
  for (let i = balls.length - 1; i >= 0; i--) {
    const B = balls[i]; B.t += dt;
    if (B.t < 0) continue;
    if (!B.cikti) { B.cikti = true; cikan.push(B); }
    if (B.t >= B.ft) { inen.push(B); balls.splice(i, 1); }
  }
  return { cikan, inen };
}

// Gemiye isabet: 0 = ıska, 1 = hasar, 2 = kalkana çarptı.
export function isabet(s, px, pz) {
  if (s.hp <= 0) return 0;
  const dx = px - s.x, dz = pz - s.z, c = Math.cos(s.h), sn = Math.sin(s.h);
  if (Math.abs(dx * c - dz * sn) < 9 && Math.abs(dx * sn + dz * c) < 3.8) {
    if (s.sh > 0) return 2;
    s.hp = Math.max(0, s.hp - AYAR.hasar);
    if (s.hp === 0) { s.dead = 0; s.sh = 0; }
    return 1;
  }
  return 0;
}

export function dusmanYerlestir(E, p, ilk, rnd = Math.random) {
  for (let k = 0; k < 25; k++) {
    const a = rnd() * 6.283, r = (ilk ? 70 : 100) + rnd() * 40;
    E.x = p.x + Math.cos(a) * r; E.z = p.z + Math.sin(a) * r;
    if (!adaya(E.x, E.z, 11) && !limanda(E.x, E.z)) break;
  }
  Object.assign(E, { hp: 100, dead: 0, v: 0, wt: 0, sh: 0, shCd: 0, h: rnd() * 6.28, cd: 3 + rnd() * 4, wx: E.x, wz: E.z });
}

// Düşman yapay zekâsı: dolaş, menzildeysen ateş et, canı azalınca kalkan aç. Salvo isterse döndürür.
export function dusmanAdim(E, p, dt, rnd = Math.random) {
  if (E.hp <= 0) { E.dead += dt; if (E.dead > AYAR.dusmanDirilme) { dusmanYerlestir(E, p, false, rnd); E.dirildi = true; } return null; }
  E.wt -= dt;
  if (E.wt <= 0 || Math.hypot(E.wx - E.x, E.wz - E.z) < 8) {
    const a = rnd() * 6.283, r = 45 + rnd() * 35; E.wx = p.x + Math.cos(a) * r; E.wz = p.z + Math.sin(a) * r; E.wt = 6 + rnd() * 4;
    if (limanda(E.wx, E.wz)) { const g = LIMAN.guvenli, d = Math.hypot(E.wx - g.x, E.wz - g.z) || 1; E.wx = g.x + (E.wx - g.x) / d * (g.r + 20); E.wz = g.z + (E.wz - g.z) / d * (g.r + 20); }
  }
  const da = aciFark(Math.atan2(-(E.wz - E.z), E.wx - E.x) - E.h), el = .45 * dt;
  E.h += Math.max(-el, Math.min(el, da)); E.v += (5.5 - E.v) * dt * .5;
  let ex = E.x + Math.cos(E.h) * E.v * dt, ez = E.z - Math.sin(E.h) * E.v * dt;
  if (adaya(ex, ez, 5)) { ex = E.x; ez = E.z; E.wt = 0; }
  E.x = ex; E.z = ez;
  kalkanAdim(E, dt);
  if (E.hp < 60 && E.shCd <= 0 && rnd() < dt * .3) { E.sh = AYAR.kalkanSure; E.shCd = AYAR.kalkanBekleme * 1.4; }
  E.cd -= dt;
  const ed = Math.hypot(p.x - E.x, p.z - E.z);
  if (E.cd <= 0 && p.hp > 0 && !limanda(p.x, p.z) && ed < AYAR.menzilMax - 5 && ed > 15) {
    const [a0, a1] = AYAR.dusmanAtisAraligi; E.cd = a0 + rnd() * (a1 - a0);
    const ld = p.v * AYAR.ucusSure * (.5 + rnd() * .5);
    return salvo(E.x, E.z, E.h, p.x + Math.cos(p.h) * ld + (rnd() - .5) * 8, p.z - Math.sin(p.h) * ld + (rnd() - .5) * 8, 'e', rnd);
  }
  return null;
}

// Oyuncu battıysa süre sayar; dirilince true döner (çağıran düşmanları uzağa taşır).
export function oyuncuOlumAdim(p, dt) {
  if (p.hp > 0) return false;
  p.dead += dt;
  if (p.dead > AYAR.oyuncuDirilme) { p.hp = 100; p.dead = 0; p.v = 0; p.sh = 0; return true; }
  return false;
}

// Doğrudan ek hasar (kritik atış gibi). Gemi batarsa true döner.
export function hasarVer(s, miktar) {
  if (s.hp <= 0) return false;
  s.hp = Math.max(0, s.hp - miktar);
  if (s.hp === 0) { s.dead = 0; s.sh = 0; return true; }
  return false;
}
