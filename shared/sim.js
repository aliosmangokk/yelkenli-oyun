// Yelkenli Oyun — ortak oyun mantığı (simülasyon).
// Bu dosya çizimden (three.js) bağımsızdır: hem tarayıcı hem ileride oyun sunucusu aynı kuralları kullanır.
// Konum düzlemi x/z; gemi yönü h radyan, ileri yön (cos h, -sin h).

export const AYAR = {
  hasar: 7,                 // gülle başına hasar (Q/E borda)
  ortaHasar: 10,            // W ağır salvo gülle başına hasar
  kalkanSure: 5,            // kalkan açık kalma süresi (sn)
  kalkanBekleme: 15,        // kalkan bekleme süresi (sn)
  tamirSure: 4,             // 8: tamir süresi (sn)
  tamirMiktar: 36,          // tamir boyunca yenilenen toplam can
  tamirBekleme: 20,         // tamir bekleme süresi (sn)
  limanTamirHiz: 14,        // liman içinde otomatik tamir hızı (can/sn)
  yelkenDusmeSansi: .65,    // düşman batırıldığında yelken düşme olasılığı (%65)
  dusmanAtisAraligi: [6, 9],// düşman salvoları arası (sn)
  menzilMax: 95,            // en uzak atış mesafesi (işaret bunun ötesindeyse gülle bu mesafeye düşer)
  kilitMenzil: 115,         // hedef kilidi bu mesafenin dışına çıkınca bozulur (ileride top menziline bağlanacak)
  kilitYaricap: 14,         // fare düşmana bu kadar yakınsa düşmana kilitlenir
  solBekleme: 2,            // Q: sol borda bekleme süresi (sn) — ileride topun kalitesine göre değişecek
  ortaBekleme: 3.5,         // W: ağır merkez salvo bekleme süresi (sn) — her yöne ateş eder
  sagBekleme: 2.5,          // E: sağ borda bekleme süresi (sn)
  ucusSure: 1.04,           // gülle uçuş süresi (sn) — 1.5 → 1.3 (%15) → 1.04 (%25 daha hızlı)
  oyuncuDirilme: 7, dusmanDirilme: 8,
  azamiHiz: 23.56,          // sabit seyir hızı (rüzgâr yok; 22.44'ten %5 artırıldı)
  donus: 1.93,              // dönüş hızı çarpanı (2.14'ten %10 yavaşlatıldı); keskin dönüşte gemi yavaşlar → dar dönüş çapı
  fitilSure: .45,           // düşman ateşten önce bordasında bu kadar fitil parlatır (kaçma/kalkan fırsatı)
  kritikOran: .5,           // bir salvonun en az bu oranı aynı düşmana isabet ederse KRİTİK ATIŞ
  kritikBonus: .4           // kritik atışta salvo hasarına eklenen oran (ileride yeteneklerle artacak)
};
// (Rüzgâr 3 Ara 2026'da kaldırıldı: gemi her yöne aynı hızla gider.)
// Adalar: x, z, çarpışma yarıçapı. 2.5D ada görselleri (client) bu konumlara yerleşir. İndeks 0 başlangıç limanı (Büyük Kale Limanı).
// (Görsel boyutları ev/gemi oranına göre 1,7x büyütüldü. Yarıçap yalnız kaba tahmin; asıl çarpışma ada siluetinden gelir: karaAyarla.)
export const ADALAR = [[0, -175, 48], [215, 40, 38], [-215, 80, 31], [40, 245, 32], [-245, -130, 33], [250, -140, 33], [300, 300, 41]]; // 3 Ara (2): binalar gemiye göre hâlâ büyüktü → görseller %38 daha küçültüldü // 3 Ara: binalar gemiye oranlı olsun diye %35 küçültüldü
// Başlangıç limanı: gemi kale limanının önünden, burnu açık denize dönük başlar. Çevresi güvenli bölge.
export const LIMAN = {
  ada: 0,
  baslangic: { x: -4, z: -173, h: -1.89 },        // kale limanının iç havuzu, burnu güneybatıdaki çıkış kanalına dönük
  duvarlar: [],                                    // (eski kodla çizilen dalgakıranlar kaldırıldı)
  guvenli: { x: -6, z: -160, r: 32 }              // havuz + çıkış kanalı: içinde düşmanlar ateş etmez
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
export function karaAyarla(fn) { karaFn = fn; karaYenile(); }
// --- Yol bulma (A*): gemiler adaların etrafından dolaşır, kıyıya takılmaz ---
// Izgara hücresi YH birim. Hücre durumu önbellekte: 1 açık deniz, 2 kıyıya yakın (pahalı ama geçilir), 3 kara.
const YH = 4, hucreOn = new Map();
export function karaYenile() { hucreOn.clear(); } // ada siluetleri yüklendikçe çağrılır
const hucre = (i, j) => {
  const k = i * 4096 + j; let d = hucreOn.get(k);
  if (d === undefined) { const x = (i + .5) * YH, z = (j + .5) * YH; d = adaya(x, z, 5.2) ? 3 : adaya(x, z, 11) ? 2 : 1; hucreOn.set(k, d); }
  return d;
};
// İki nokta arası düz çizgi denizde mi (kıyıya pay bırakarak)?
export function gorusAcik(x0, z0, x1, z1, pay = 6.5) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 2);
  for (let k = 1; k <= n; k++) { const t = k / n; if (adaya(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, pay)) return false; }
  return true;
}
// Başlangıçtan hedefe ara noktalar listesi döndürür (hedef karadaysa en yakın denize götürür). Yol yoksa null.
export function yolBul(x0, z0, x1, z1) {
  if (gorusAcik(x0, z0, x1, z1)) return [{ x: x1, z: z1 }];
  const si = Math.floor(x0 / YH), sj = Math.floor(z0 / YH); let gi = Math.floor(x1 / YH), gj = Math.floor(z1 / YH);
  if (hucre(gi, gj) === 3) { // hedef karada: halka halka en yakın deniz hücresini ara
    let en = null, ed = 1e9;
    for (let r = 1; r < 40 && r < ed; r++) for (let a = -r; a <= r; a++) for (const [di, dj] of [[a, -r], [a, r], [-r, a], [r, a]])
      if (hucre(gi + di, gj + dj) === 1) { const d = Math.hypot(di, dj) + .3 * Math.hypot(gi + di - si, gj + dj - sj); if (d < ed) { ed = d; en = [gi + di, gj + dj]; } } // hedefe en yakın, gemiye dönük kıyı
    if (!en) return null; [gi, gj] = en;
  }
  const pay = 30, i0 = Math.min(si, gi) - pay, j0 = Math.min(sj, gj) - pay, W = Math.abs(si - gi) + 2 * pay + 1, H = Math.abs(sj - gj) + 2 * pay + 1;
  const N = W * H, g = new Float32Array(N).fill(1e9), ok = new Uint8Array(N), geldi = new Int32Array(N).fill(-1);
  const id = (i, j) => (i - i0) * H + (j - j0), sid = id(si, sj), gid = id(gi, gj);
  const yigin = [], f = new Float32Array(N);
  const it = n => { yigin.push(n); let c = yigin.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (f[yigin[p]] <= f[n]) break; yigin[c] = yigin[p]; c = p; } yigin[c] = n; };
  const al = () => { const top = yigin[0], son = yigin.pop(); if (yigin.length) { let c = 0; for (;;) { let m = c * 2 + 1; if (m >= yigin.length) break; if (m + 1 < yigin.length && f[yigin[m + 1]] < f[yigin[m]]) m++; if (f[yigin[m]] >= f[son]) break; yigin[c] = yigin[m]; c = m; } yigin[c] = son; } return top; };
  const hs = n => { const i = Math.floor(n / H) + i0, j = (n % H) + j0; return Math.hypot(i - gi, j - gj); };
  g[sid] = 0; f[sid] = hs(sid); it(sid); let say = 0;
  while (yigin.length && say++ < 60000) {
    const n = al(); if (ok[n]) continue; ok[n] = 1; if (n === gid) break;
    const ci = Math.floor(n / H) + i0, cj = (n % H) + j0;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      if (!di && !dj) continue; const ni = ci + di, nj = cj + dj;
      if (ni < i0 || nj < j0 || ni >= i0 + W || nj >= j0 + H) continue;
      const m = id(ni, nj); if (ok[m]) continue;
      const d = hucre(ni, nj); if (d === 3 && m !== gid) continue;
      if (di && dj && (hucre(ci + di, cj) === 3 || hucre(ci, cj + dj) === 3)) continue; // köşeden kara kesme
      const ng = g[n] + (di && dj ? 1.414 : 1) * (d === 2 ? 12 : 1);
      if (ng < g[m]) { g[m] = ng; geldi[m] = n; f[m] = ng + hs(m); it(m); }
    }
  }
  if (!ok[gid]) return null;
  const ham = []; for (let n = gid; n !== -1 && n !== sid; n = geldi[n]) ham.push({ x: (Math.floor(n / H) + i0 + .5) * YH, z: ((n % H) + j0 + .5) * YH });
  ham.reverse(); if (gi === Math.floor(x1 / YH) && gj === Math.floor(z1 / YH)) ham[ham.length - 1] = { x: x1, z: z1 };
  // İp çekme: görüşü açık olan en uzak noktaya atla → az sayıda düz bacak
  const yol = []; let cx = x0, cz = z0, k = 0;
  while (k < ham.length) { let son = k; for (let m = k + 1; m < ham.length; m++) { if (gorusAcik(cx, cz, ham[m].x, ham[m].z, 6)) son = m; else break; } yol.push(ham[son]); cx = ham[son].x; cz = ham[son].z; k = son + 1; }
  return yol;
}
// Gemi s'yi (x,z) hedefine yol üzerinden götürür: o anki ara noktayı döndürür (varınca null).
function yolTakip(s, hx, hz, dt) {
  s.yolT = (s.yolT || 0) - dt;
  const degisti = !s.yolH || Math.hypot(s.yolH.x - hx, s.yolH.z - hz) > 6;
  if (degisti && s.yolT <= 0 || s.takildi > .8) { s.yol = yolBul(s.x, s.z, hx, hz); s.yolH = { x: hx, z: hz }; s.yolT = .25; s.takildi = 0; }
  if (!s.yol || !s.yol.length) return null;
  while (s.yol.length > 1 && Math.hypot(s.yol[0].x - s.x, s.yol[0].z - s.z) < 8) s.yol.shift();
  const w = s.yol[0]; if (s.yol.length === 1 && Math.hypot(w.x - s.x, w.z - s.z) < 4) { s.yol = []; return null; }
  return w;
}
// Kıyıya sıkışan gemi için: 16 yönde en açık denizi ara (koya değil, geniş suya çıkar).
function kacisNoktasi(s) {
  let en = null, enPuan = -1e9;
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.283, c = Math.cos(a), sn = -Math.sin(a);
    const x1 = s.x + c * 18, z1 = s.z + sn * 18, x2 = s.x + c * 32, z2 = s.z + sn * 32;
    if (adaya(x1, z1, 8) || !gorusAcik(s.x, s.z, x1, z1, 5)) continue;
    const acik = !adaya(x2, z2, 11) && gorusAcik(x1, z1, x2, z2, 6) ? 2 : 0;
    const puan = acik - Math.abs(aciFark(a - s.h)) * .4;
    if (puan > enPuan) { enPuan = puan; en = { x: acik ? x2 : x1, z: acik ? z2 : z1, t: 3 }; }
  }
  return en || { x: s.x - Math.cos(s.h) * 14, z: s.z + Math.sin(s.h) * 14, t: 2 };
}
// Kıyıya sürtünce durmak yerine kıyı boyunca kayar.
function kaydir(s, nx, nz) {
  if (!adaya(nx, nz, 5)) { s.takildi = 0; return [nx, nz]; }
  const ax = !adaya(nx, s.z, 5), az = !adaya(s.x, nz, 5);
  s.takildi = (s.takildi || 0) + 1 / 30; s.v *= .9;
  if (ax && (!az || Math.abs(nx - s.x) >= Math.abs(nz - s.z))) return [nx, s.z];
  if (az) return [s.x, nz];
  return [s.x, s.z];
}
export const karada = (x, z, pay = 0) => adaya(x, z, pay);
const adaya = (x, z, pay) => (karaFn ? karaFn(x, z, pay) : ADALAR.some(([ix, iz, r]) => Math.hypot(x - ix, z - iz) < r + pay)) || duvara(x, z, Math.min(pay, 2.5));
const aciFark = a => Math.atan2(Math.sin(a), Math.cos(a));

export function yeniGemi(o = {}) {
  return Object.assign({ x: 0, z: 0, h: 0, v: 0, turn: 0, open: .4, roll: 0, hp: 100, dead: 0, sh: 0, shCd: 0, solCd: 0, ortaCd: 0, sagCd: 0, tamir: 0, tamirCd: 0, hasarCarpan: 1, dolumCarpan: 1, zipkinGuc: 0, saldiriSure: 0 }, o);
}

// Can yüzdesine göre kademeli hız çarpanı: %75+ tam hız, %50-75 %85, %25-50 %68, %0-25 %50 (toplamda %50 azalma).
export function canHizCarpani(hp) {
  if (hp >= 75) return 1;
  if (hp >= 50) return .85;
  if (hp >= 25) return .68;
  return .50;
}

// Oyuncu gemisini hedefe (veya null) göre bir adım ilerletir.
export function oyuncuSur(s, hedef0, dt) {
  const MAX = AYAR.azamiHiz * canHizCarpani(s.hp); // can düştükçe kademeli %50'ye kadar yavaşlar
  const hedef = hedef0 && s.hp > 0 ? yolTakip(s, hedef0.x, hedef0.z, dt) : (s.yolH = null, null); // adaların çevresinden dolaşan yol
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
  const [nx, nz] = kaydir(s, s.x + Math.cos(s.h) * s.v * dt, s.z - Math.sin(s.h) * s.v * dt);
  s.x = nx; s.z = nz;
}

export function kalkanAdim(s, dt) {
  if (s.shCd > 0) s.shCd -= dt; if (s.sh > 0) s.sh -= dt;
  if (s.solCd > 0) s.solCd -= dt; if (s.ortaCd > 0) s.ortaCd -= dt; if (s.sagCd > 0) s.sagCd -= dt;
  if (s.tamirCd > 0) s.tamirCd -= dt;
  if (s.tamir > 0 && s.hp > 0) {
    const adimSure = Math.min(dt, s.tamir);
    s.tamir -= dt;
    s.hp = Math.min(100, s.hp + (AYAR.tamirMiktar / AYAR.tamirSure) * adimSure);
  } else if (s.hp <= 0) s.tamir = 0;
}
export function tamirAc(s) {
  if (s.hp > 0 && s.hp < 100 && s.tamirCd <= 0) { s.tamir = AYAR.tamirSure; s.tamirCd = AYAR.tamirBekleme; return true; }
  return false;
}
// Liman güvenli bölgesine girildiğinde gemi otomatik olarak tamir olur.
export function limanTamirAdim(s, dt) {
  if (s.hp > 0 && s.hp < 100 && limanda(s.x, s.z)) {
    s.hp = Math.min(100, s.hp + AYAR.limanTamirHiz * dt);
    s.limanTamir = true;
    return true;
  }
  s.limanTamir = false;
  return false;
}
// Hedef geminin hangi bordasında? 1 = sağ (sancak), -1 = sol (iskele). Gemi doğuya (h=0) bakarken sağı +z'dir.
export const bordaYonu = (s, x, z) => Math.sign((x - s.x) * Math.sin(s.h) + (z - s.z) * Math.cos(s.h)) || 1;
// Silah atışı: yan = -1 sol borda (Q), 0 ağır merkez salvo (W, her yöne), 1 sağ borda (E).
export function bordaAtis(s, yan, tx, tz, rnd = Math.random, sid = 0) {
  if (s.hp <= 0) return { hata: 'batik' };
  const cd = yan < 0 ? 'solCd' : yan > 0 ? 'sagCd' : 'ortaCd';
  if (s[cd] > 0) return { hata: 'dolmadi', kalan: s[cd] };
  if (yan !== 0 && bordaYonu(s, tx, tz) !== yan) return { hata: 'yanlisBorda' };
  let dx = tx - s.x, dz = tz - s.z; const d = Math.hypot(dx, dz) || 1;
  if (d > AYAR.menzilMax) { tx = s.x + dx / d * AYAR.menzilMax; tz = s.z + dz / d * AYAR.menzilMax; } // menzil dışı: en uzağa düşer
  const dc = s.dolumCarpan || 1, hc = s.hasarCarpan || 1;
  s[cd] = (yan < 0 ? AYAR.solBekleme : yan > 0 ? AYAR.sagBekleme : AYAR.ortaBekleme) * dc;
  const agir = yan === 0;
  return { gulleler: salvo(s.x, s.z, s.h, tx, tz, 'p', rnd, sid, agir, hc), tx, tz };
}
export function kalkanAc(s) {
  if (s.hp > 0 && s.shCd <= 0) { s.sh = AYAR.kalkanSure; s.shCd = AYAR.kalkanBekleme; return true; }
  return false;
}

export const yayYuksekligi = r => 3 + r * .15;
const gs = rnd => (rnd() + rnd() + rnd() - 1.5) * 1.4;

// Salvo: Q/E için 4–6 dağınık borda güllesi; W (agir=true) için 3 adet sıkı ve ağır merkez güllesi.
export function salvo(x0, z0, h0, tx, tz, sahip, rnd = Math.random, sid = 0, agir = false, hasarCarpan = 1) {
  const rr = Math.max(1, Math.hypot(tx - x0, tz - z0)), n = agir ? 3 : 4 + Math.floor(rnd() * 3), dx = (tx - x0) / rr, dz = (tz - z0) / rr;
  const hx = Math.cos(h0), hz = -Math.sin(h0), sx = Math.sin(h0), sz = Math.cos(h0), sg = Math.sign(dx * sx + dz * sz) || 1;
  const dar = agir ? .58 : 1, sl = (1.2 + rr * .07) * dar, sa = (.8 + rr * .06) * dar, out = [];
  for (let i = 0; i < n; i++) {
    const off = agir ? (i - 1) * 1.4 : (i / (n - 1) - .5) * 8.2 + (rnd() - .5) * .6;
    const a = gs(rnd) * sa, l = gs(rnd) * sl;
    out.push({
      ox: agir ? x0 + hx * 5.2 + sx * off : x0 + hx * off + sx * sg * 3.15,
      oz: agir ? z0 + hz * 5.2 + sz * off : z0 + hz * off + sz * sg * 3.15,
      off, sg,
      px: tx + dx * a - dz * l, pz: tz + dz * a + dx * l,
      h: yayYuksekligi(rr) * (agir ? 1.05 : .88 + rnd() * .24), t: -rnd() * (agir ? .14 : .35),
      ft: AYAR.ucusSure * (agir ? .92 : .93 + rnd() * .14), dx, dz, sahip, sid, hasar: Math.round((agir ? AYAR.ortaHasar : AYAR.hasar) * hasarCarpan), agir, cikti: false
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
export function isabet(s, px, pz, dmg = AYAR.hasar) {
  if (s.hp <= 0) return 0;
  const dx = px - s.x, dz = pz - s.z, c = Math.cos(s.h), sn = Math.sin(s.h);
  if (Math.abs(dx * c - dz * sn) < 9 && Math.abs(dx * sn + dz * c) < 3.8) {
    if (s.sh > 0) return 2;
    s.hp = Math.max(0, s.hp - dmg);
    if (s.hp === 0) { s.dead = 0; s.sh = 0; }
    return 1;
  }
  return 0;
}

export function dusmanYerlestir(E, p, ilk, rnd = Math.random) {
  let bulundu = false;
  for (let k = 0; k < 40; k++) {
    const a = rnd() * 6.283, r = (ilk ? 70 : 100) + rnd() * (40 + k * 2);
    const nx = p.x + Math.cos(a) * r, nz = p.z + Math.sin(a) * r;
    if (!adaya(nx, nz, 14) && !limanda(nx, nz)) { E.x = nx; E.z = nz; bulundu = true; break; }
  }
  if (!bulundu) { E.x = 0; E.z = 0; }
  Object.assign(E, { hp: 100, dead: 0, v: 0, wt: 0, sh: 0, shCd: 0, fitil: 0, saldiriSure: 0, kacis: null, takildi: 0, yol: null, yolH: null, h: rnd() * 6.28, cd: 3 + rnd() * 4, wx: E.x, wz: E.z });
}

// Düşman yapay zekâsı: dolaş, menzildeysen ateş et, canı azalınca kalkan aç. Salvo isterse döndürür.
export function dusmanAdim(E, p, dt, rnd = Math.random) {
  if (E.hp <= 0) { E.saldiriSure = 0; E.dead += dt; if (E.dead > AYAR.dusmanDirilme) { dusmanYerlestir(E, p, false, rnd); E.dirildi = true; } return null; }
  if (E.saldiriSure > 0) E.saldiriSure = Math.max(0, E.saldiriSure - dt);
  E.wt -= dt;
  if (E.wt <= 0 || Math.hypot(E.wx - E.x, E.wz - E.z) < 9) {
    let secildi = false;
    for (let k = 0; k < 24; k++) {
      const a = rnd() * 6.283, r = 45 + rnd() * (40 + k * 3);
      const wx = p.x + Math.cos(a) * r, wz = p.z + Math.sin(a) * r;
      if (!adaya(wx, wz, 14) && !limanda(wx, wz)) { E.wx = wx; E.wz = wz; secildi = true; break; }
    }
    if (!secildi) { E.wx = 0; E.wz = 0; }
    E.wt = 6 + rnd() * 4;
  }
  // Önünde kıyı varsa veya sürtündüyse: en açık denize dönüp çık (adaya asla saplanmaz).
  const onKiyi = adaya(E.x + Math.cos(E.h) * 11, E.z - Math.sin(E.h) * 11, 6);
  if (!E.kacis && (E.takildi > .22 || onKiyi)) { E.kacis = kacisNoktasi(E); E.takildi = 0; }
  let w = null;
  if (E.kacis) { E.kacis.t -= dt; if (E.kacis.t <= 0 || Math.hypot(E.kacis.x - E.x, E.kacis.z - E.z) < 4) { E.kacis = null; E.yolH = null; E.wt = 0; } else w = E.kacis; }
  if (!w) { w = yolTakip(E, E.wx, E.wz, dt); if (!w) E.wt = 0; }
  const da = w ? aciFark(Math.atan2(-(w.z - E.z), w.x - E.x) - E.h) : 0;
  const donusHizi = E.kacis ? 2.4 : 1.5;
  const el = (.6 + donusHizi * Math.min(1, Math.abs(da))) * dt;
  E.h += Math.max(-el, Math.min(el, da));
  const keskin = Math.abs(da) > 1.3; // keskin dönüşte yerinde dön, burnu kıyıya sokma
  const hedefHiz = (!w ? 0 : keskin ? .8 : 5.5 * Math.max(.35, 1 - Math.abs(da) / Math.PI * 1.2)) * canHizCarpani(E.hp);
  E.v += (hedefHiz - E.v) * Math.min(1, dt * 2.2);
  const [ex, ez] = kaydir(E, E.x + Math.cos(E.h) * E.v * dt, E.z - Math.sin(E.h) * E.v * dt);
  E.x = ex; E.z = ez;
  kalkanAdim(E, dt);
  if (E.hp < 60 && E.shCd <= 0 && rnd() < dt * .3) { E.sh = AYAR.kalkanSure; E.shCd = AYAR.kalkanBekleme * 1.4; }
  E.cd -= dt;
  const ed = Math.hypot(p.x - E.x, p.z - E.z), uygun = p.hp > 0 && !limanda(p.x, p.z) && ed < AYAR.menzilMax - 5 && ed > 15;
  if (E.fitil > 0) { // fitil yanıyor: süre bitince borda ateşlenir
    E.fitil -= dt;
    if (E.fitil <= 0) {
      E.fitil = 0; if (!uygun) { E.cd = 1; return null; }
      const [a0, a1] = AYAR.dusmanAtisAraligi; E.cd = a0 + rnd() * (a1 - a0);
      E.saldiriSure = 12; // 12 sn boyunca sol taraftaki "bize ateş edenler" listesinde görünür
      const ld = p.v * AYAR.ucusSure * (.5 + rnd() * .5);
      return salvo(E.x, E.z, E.h, p.x + Math.cos(p.h) * ld + (rnd() - .5) * 8, p.z - Math.sin(p.h) * ld + (rnd() - .5) * 8, 'e', rnd);
    }
  } else if (E.cd <= 0 && uygun) { E.fitil = AYAR.fitilSure; E.fitilBasladi = true; E.saldiriSure = 12; }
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
