// Yelkenli Oyun — ortak oyun mantığı (simülasyon).
// Bu dosya çizimden (three.js) bağımsızdır: hem tarayıcı hem ileride oyun sunucusu aynı kuralları kullanır.
// Konum düzlemi x/z; gemi yönü h radyan, ileri yön (cos h, -sin h).

export const AYAR = {
  hasar: 7,                 // gülle başına hasar (Q/E borda)
  ortaHasar: 10,            // W ağır salvo gülle başına hasar
  kalkanSure: 5,            // kalkan açık kalma süresi (sn)
  kalkanBekleme: 15,        // kalkan bekleme süresi (sn)
  tamirSure: 8,             // 8: tamir süresi (sn) — 8 sn'de %15'er kademeli FULL tamir
  tamirTikAralik: 1.0,      // her 1 sn'de +15% maxHp tamir tiki
  tamirTikOran: 0.15,       // tik başına maxHp'nin %15'i
  tamirMiktar: 100,         // eski uyumluluk alanı
  tamirBekleme: 20,         // tamir bekleme süresi (sn)
  limanTamirHiz: 14,        // liman içinde otomatik tamir hızı (can/sn)
  hizSure: 6,               // 5: rüzgâr patlaması süresi (sn)
  hizBekleme: 18,           // 5: rüzgâr patlaması dolum süresi (sn)
  hizCarpan: 1.38,          // 5: rüzgâr patlaması hız çarpanı (+%38)
  zipkinBekleme: 3.2,       // 4: zıpkın dolum süresi (sn)
  zipkinMenzil: 86,         // 4: zıpkın menzili
  ficiBekleme: 12,          // 6: barut fıçısı (mayını) dolum süresi (sn)
  ficiHasar: 54,            // 6: barut fıçısı patlama hasarı
  ficiYaricap: 9.5,         // 6: fıçı tetiklenme yarıçapı
  ficiOmur: 32,             // 6: suda kalma süresi (sn)
  yelkenDusmeSansi: .65,    // düşman batırıldığında ekipman düşme olasılığı (%65)
  dusmanAtisAraligi: [6, 9],// düşman salvoları arası (sn)
  menzilMax: 96,            // referans menzil çemberi (toplar kendi menzil değerini kullanır)
  kilitMenzil: 150,         // hedef kilidi bu mesafenin dışına çıkınca bozulur
  kilitYaricap: 14,         // fare düşmana bu kadar yakınsa düşmana kilitlenir
  solBekleme: 2,            // Q: sol borda bekleme süresi (sn) — ileride topun kalitesine göre değişecek
  ortaBekleme: 3.5,         // W: ağır merkez salvo bekleme süresi (sn) — her yöne ateş eder
  sagBekleme: 2.5,          // E: sağ borda bekleme süresi (sn)
  ucusSure: 1.04,           // gülle uçuş süresi (sn) — 1.5 → 1.3 (%15) → 1.04 (%25 daha hızlı)
  oyuncuDirilme: 7, dusmanDirilme: 8,
  azamiHiz: 25.91,          // sabit seyir hızı (22.53'ten +%15 artırıldı — tüm gemiler için)
  donus: 1.48,              // dönüş hızı çarpanı (1.74'ten %15 daha azaltıldı → ağırbaşlı gemi dönüşü)
  fitilSure: .45,           // düşman ateşten önce bordasında bu kadar fitil parlatır (kaçma/kalkan fırsatı)
  hasarSapma: .15,          // her vuruşta ±%15 rastgele hasar sapması (0.85× – 1.15×)
  kritikBonusMin: .30,      // kritik vuruşta normal hasara ek minimum oran (+%30)
  kritikBonusMax: .60       // kritik vuruşta normal hasara ek maksimum oran (+%60)
};

// Her gemi hasarına ortalama ±%15 sapma payı uygular (0.85× – 1.15×)
export function hasarSapma(baz, rnd = Math.random) {
  const s = AYAR.hasarSapma || .15;
  return Math.max(1, Math.round(baz * (1 - s + rnd() * (s * 2))));
}
// (Rüzgâr 3 Ara 2026'da kaldırıldı: gemi her yöne aynı hızla gider.)
// Adalar: x, z, yaklaşık çarpışma yarıçapı (asıl piksel-doğru çarpışma adaMaskeleri.js + dunya.js siluetinden gelir).
// Genişletilmiş Takımada (YARICAP = 600): Her ada arasında 215m–490m ferah açık deniz koridoru!
export const ADALAR = [
  [0, -270, 98],     // 0: 01 — Demir Taç Tersanesi (Başlangıç Başkenti · dz = -95 kaydırıldı)
  [445, -170, 58],   // 1: 02 — Uzak Doğu Tarikatı Kalesi
  [-450, -165, 60],  // 2: 03 — Kara Lotus Hanedanı Kalesi
  [-310, 225, 42],   // 3: 04 — Kuru Kafa Mağarası Korsan İni
  [300, 215, 40],    // 4: 05 — Batık Kalyon İskeleti & Ganimet Koyu
  [475, 390, 44],    // 5: 06 — Kara Kanlı Kızılbaşlar Volkan Kalesi
  [-475, 395, 42],   // 6: 07 — Batık Güneş Tapınağı & Zümrüt Orman
  [245, 0, 38],      // 7: 08 — Yel Değirmeni & Baharat Ticaret Adası
  [-245, 20, 40],    // 8: 09 — Kraken Dişi Kayalıkları & Gözetleme Kulesi
  [15, 410, 42]      // 9: 10 — Altın Şelale & Gizli Hazine Koyu
];
// Başlangıç limanı: Demir Taç Tersanesi (Ada 0 ile birebir dz = -95 kaydırılmış havuz & kapı kanalı!)
export const LIMAN = {
  ada: 0,
  baslangic: { x: 6, z: -233, h: -1.323 },
  duvarlar: [],
  guvenli: { x: 12, z: -211, r: 58 }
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
  const maxHp = o.maxHp || 100;
  return Object.assign({
    x: 0, z: 0, h: 0, v: 0, turn: 0, open: .4, roll: 0,
    recoilRoll: 0, recoilRollV: 0, recoilPitch: 0, recoilPitchV: 0,
    hp: maxHp, maxHp, dead: 0, sh: 0, shCd: 0,
    solCd: 0, ortaCd: 0, sagCd: 0, tamir: 0, tamirCd: 0,
    hizSure: 0, hizCd: 0, zipkinCd: 0, ficiCd: 0,
    yavasSure: 0, yanmaSure: 0, yanmaTik: 0,
    hasarCarpan: 1, dolumCarpan: 1, hizYuzde: 0, donusYuzde: 0,
    gemiHizEk: 0, gemiDonusEk: 0, gemiHasarC: 1, gemiMenzilEk: 0, gemiOlcek: 1,
    zipkinGuc: 20, zipkinMenzil: 82, zipkinDolumC: 1, zipkinKritik: 5, zipkinZirhDelme: 0,
    bordaStat: null,
    saldiriSure: 0, tip: 'korsan', muhimmat: 'demir'
  }, o);
}

// Seviye & Kaptan Rütbesi yardımcıları (Faz 1 RPG ilerleme)
export const seviyeGerek = lvl => Math.round(100 * Math.pow(1.35, Math.max(0, lvl - 1)));
const RUTBELER = ['Miço', 'Denizci', 'Topçu Başı', 'Reis', 'Kaptan', 'Kıdemli Kaptan', 'Korsan Beyi', 'Filo Amirali', 'Efsane Amiral'];
export const rutbeAdi = lvl => RUTBELER[Math.min(RUTBELER.length - 1, Math.floor((Math.max(1, lvl) - 1) / 2))];

// Can yüzdesine göre kademeli hız çarpanı: %75+ tam hız, %50-75 %94, %25-50 %87, %0-25 %80 (maksimum %20 hız kaybı).
export function canHizCarpani(hp, maxHp = 100) {
  const y = (hp / (maxHp || 100)) * 100;
  if (y >= 75) return 1;
  if (y >= 50) return .94;
  if (y >= 25) return .87;
  return .80;
}

// Oyuncu gemisini hedefe (veya null) göre bir adım ilerletir.
export function oyuncuSur(s, hedef0, dt) {
  const hizBonus = s.hizSure > 0 ? AYAR.hizCarpan : 1;
  const yelkenBonus = 1 + ((s.hizYuzde || 0) + (s.gemiHizEk || 0)) / 100; // 5 yelken yuvası + gemi modeli hız bonusu
  const donusBonus = 1 + ((s.donusYuzde || 0) + (s.gemiDonusEk || 0)) / 100; // 5 Altın maks +%10 · 5 İnci maks +%25 kendi etrafında dönüş!
  const yavas = s.yavasSure > 0 ? .58 : 1;
  const MAX = AYAR.azamiHiz * canHizCarpani(s.hp, s.maxHp) * yelkenBonus * hizBonus * yavas;
  const hedef = hedef0 && s.hp > 0 ? yolTakip(s, hedef0.x, hedef0.z, dt) : (s.yolH = null, null);
  const go = !!hedef && s.hp > 0;
  if (go) {
    const dx = hedef.x - s.x, dz = hedef.z - s.z; let tr = 0, hedefHiz = MAX;
    if (dx * dx + dz * dz > 16) {
      const da = aciFark(Math.atan2(-dz, dx) - s.h), lim = (1.1 + .9 * Math.min(1, s.v / 5)) * AYAR.donus * donusBonus * dt;
      tr = Math.max(-lim, Math.min(lim, da));
      hedefHiz = MAX * Math.max(.3, 1 - Math.abs(da) / Math.PI * 1.4);
    }
    s.h += tr;
    const tYum = 1 - Math.exp(-6.5 * dt);
    s.turn += (tr / Math.max(0.004, dt) - s.turn) * tYum;
    s.v += Math.max(-MAX * 3 * dt, Math.min(MAX * 4 * dt, hedefHiz - s.v));
  } else { s.v = Math.max(0, s.v - MAX * 3 * dt); s.turn *= Math.exp(-3.4 * dt); }
  s.open += ((go ? 1 : s.v > 1.5 ? .55 : .4) - s.open) * Math.min(1, dt * 1.6);
  const [nx, nz] = kaydir(s, s.x + Math.cos(s.h) * s.v * dt, s.z - Math.sin(s.h) * s.v * dt);
  s.x = nx; s.z = nz;
}

export function kalkanAdim(s, dt) {
  if (s.shCd > 0) s.shCd -= dt; if (s.sh > 0) s.sh -= dt;
  if (s.solCd > 0) s.solCd -= dt; if (s.ortaCd > 0) s.ortaCd -= dt; if (s.sagCd > 0) s.sagCd -= dt;
  if (s.tamirCd > 0) s.tamirCd -= dt;
  if (s.hizCd > 0) s.hizCd -= dt; if (s.hizSure > 0) s.hizSure -= dt;
  if (s.zipkinCd > 0) s.zipkinCd -= dt;
  if (s.ficiCd > 0) s.ficiCd -= dt;
  if (s.yavasSure > 0) s.yavasSure = Math.max(0, s.yavasSure - dt);
  // Alevli gülle yakma (DoT)
  let yanmaHasar = 0;
  if (s.yanmaSure > 0 && s.hp > 0) {
    s.yanmaSure = Math.max(0, s.yanmaSure - dt);
    s.yanmaTik = (s.yanmaTik || 0) + dt;
    if (s.yanmaTik >= .8) {
      s.yanmaTik -= .8;
      yanmaHasar = 5;
      hasarVer(s, yanmaHasar);
    }
  } else { s.yanmaSure = 0; s.yanmaTik = 0; }
  if (s.tamir > 0 && s.hp > 0) {
    s.tamir = Math.max(0, s.tamir - dt);
    s.tamirTik = (s.tamirTik || 0) + dt;
    const aralik = AYAR.tamirTikAralik || 1.0;
    while (s.tamirTik >= aralik && s.hp > 0) {
      s.tamirTik -= aralik;
      const maxHp = s.maxHp || 100;
      const miktar = Math.max(1, Math.ceil(maxHp * (AYAR.tamirTikOran || 0.15)));
      s.hp = Math.min(maxHp, s.hp + miktar);
    }
    if (s.tamir <= 0) {
      const maxHp = s.maxHp || 100;
      if (s.hp > 0 && s.hp < maxHp) s.hp = maxHp;
      s.tamirTik = 0;
    }
  } else { s.tamir = 0; s.tamirTik = 0; }
  return yanmaHasar;
}
export function tamirAc(s) {
  if (s.hp > 0 && s.hp < (s.maxHp || 100) && s.tamirCd <= 0) { s.tamir = AYAR.tamirSure; s.tamirTik = 0; s.tamirCd = AYAR.tamirBekleme; return true; }
  return false;
}
export function hizAc(s) {
  if (s.hp > 0 && s.hizCd <= 0) { s.hizSure = AYAR.hizSure; s.hizCd = AYAR.hizBekleme; return true; }
  return false;
}
// Liman güvenli bölgesine girildiğinde gemi otomatik olarak tamir olur ve yangın söner.
export function limanTamirAdim(s, dt) {
  const maxHp = s.maxHp || 100;
  if (limanda(s.x, s.z)) {
    s.yanmaSure = 0;
    s.yanmaTik = 0;
    if (s.hp > 0 && s.hp < maxHp) {
      s.hp = Math.min(maxHp, s.hp + AYAR.limanTamirHiz * dt);
      s.limanTamir = true;
      return true;
    }
  }
  s.limanTamir = false;
  return false;
}
// 6: Barut Fıçısı (Deniz Mayını) — geminin hemen kıçından suya bırakılır.
export function ficiBirak(s) {
  if (s.hp <= 0 || s.ficiCd > 0) return null;
  s.ficiCd = AYAR.ficiBekleme;
  return { x: s.x - Math.cos(s.h) * 8.5, z: s.z + Math.sin(s.h) * 8.5, omur: AYAR.ficiOmur, hazir: 1.0, sahip: 'p' };
}
// Hedef geminin hangi bordasında? 1 = sağ (sancak), -1 = sol (iskele). Gemi doğuya (h=0) bakarken sağı +z'dir.
export const bordaYonu = (s, x, z) => Math.sign((x - s.x) * Math.sin(s.h) + (z - s.z) * Math.cos(s.h)) || 1;
// Manevra bazlı kaçınma yüzdesi: %0 ile %20 arasında (duran hedef = %0, hız + dönüş manevrasında %20'ye kadar rastgele).
// Rakibin isabet yüzdesini bu oranda doğrudan düşürür!
export function manevraKacinmaYuzde(hedef, rnd = Math.random) {
  if (!hedef) return 0;
  const hizOran = Math.min(1, Math.abs(hedef.v || 0) / Math.max(1, AYAR.azamiHiz));
  const donusOran = Math.min(1, Math.abs(hedef.turn || 0) / 0.85);
  const manevra = Math.min(1, hizOran * 0.65 + donusOran * 0.35);
  if (manevra < 0.03) return 0;
  return Math.min(20, Math.max(0, manevra * (rnd() * 20)));
}

// Etkin isabet yüzdesi: ateş eden sabit duruyorsa +%8 bonus (80% -> 88%), hedefin manevrasına göre -%0..%20 düşer!
export function sabitAtisIsabet(bazIsabet = 80, atici = null, hedef = null, rnd = Math.random) {
  const sabit = atici && Math.abs(atici.v || 0) < 1.2;
  const kacinma = hedef ? manevraKacinmaYuzde(hedef, rnd) : 0;
  return Math.max(15, Math.min(98, (bazIsabet ?? 80) + (sabit ? 8 : 0) - kacinma));
}

// Silah atışı: yan = -1 sol borda (Q, 10 top), 0 ön/pruva (W, 5 top), 1 sağ borda (E, 10 top).
export function bordaAtis(s, yan, tx, tz, rnd = Math.random, sid = 0, muhimmat = 'demir', kilitli = false, hedefGemi = null) {
  if (s.hp <= 0) return { hata: 'batik' };
  const cd = yan < 0 ? 'solCd' : yan > 0 ? 'sagCd' : 'ortaCd';
  if (s[cd] > 0) return { hata: 'dolmadi', kalan: s[cd] };
  if (yan !== 0 && bordaYonu(s, tx, tz) !== yan) return { hata: 'yanlisBorda' };

  const bs = s.bordaStat ? (yan < 0 ? s.bordaStat.sol : yan > 0 ? s.bordaStat.sag : s.bordaStat.on) : null;
  const bordaAd = yan < 0 ? 'Sol' : yan > 0 ? 'Sağ' : 'Ön';
  if (bs && bs.adet <= 0) return { hata: 'topYok', borda: bordaAd };

  const menzil = (bs ? bs.menzil : AYAR.menzilMax) + (s.gemiMenzilEk || 0);
  let dx = tx - s.x, dz = tz - s.z; const d = Math.hypot(dx, dz) || 1;
  if (kilitli && d > menzil + 3) {
    return { hata: 'menzilDisi', mesafe: Math.round(d), menzil, borda: bordaAd };
  }
  const yakinMenzil = d <= menzil * 0.5; // Mevcut topların maks menzilinin yarısı ve içi: +%25 kritik şans & +%15 kritik hasar!
  if (d > menzil) { tx = s.x + dx / d * menzil; tz = s.z + dz / d * menzil; }

  const muhCarpan = (muhimmat === 'alev' ? 1.3 : muhimmat === 'zincir' ? .88 : 1) * (s.gemiHasarC || 1);
  const agir = yan === 0;
  if (bs) {
    s[cd] = bs.dolum;
    const gulleler = salvo(s.x, s.z, s.h, tx, tz, 'p', rnd, sid, agir, 1, muhimmat, bs.gulleSayi, {
      gulleHasar: Math.max(2, Math.round(bs.gulleHasar * muhCarpan)),
      isabet: sabitAtisIsabet(bs.isabet ?? 80, s, hedefGemi, rnd),
      kritik: bs.kritik,
      canCalma: bs.canCalma,
      zirhDelme: 0,
      yakinMenzil
    });
    return { gulleler, tx, tz, menzil, yakinMenzil };
  }
  const dc = s.dolumCarpan || 1, hc = (s.hasarCarpan || 1) * muhCarpan;
  s[cd] = (yan < 0 ? AYAR.solBekleme : yan > 0 ? AYAR.sagBekleme : AYAR.ortaBekleme) * dc;
  return {
    gulleler: salvo(s.x, s.z, s.h, tx, tz, 'p', rnd, sid, agir, hc, muhimmat, 0, {
      isabet: sabitAtisIsabet(80, s, hedefGemi, rnd),
      kritik: 12.5,
      yakinMenzil
    }),
    tx, tz, menzil, yakinMenzil
  };
}
export function kalkanAc(s) {
  if (s.hp > 0 && s.shCd <= 0) { s.sh = AYAR.kalkanSure; s.shCd = AYAR.kalkanBekleme; return true; }
  return false;
}

export const yayYuksekligi = r => 3 + r * .15;
const gs = rnd => (rnd() + rnd() + rnd() - 1.5) * 1.4;

// Salvo: %80 gerçek isabet oranı (%20 sapma!), yarım menzil içinde +%25 kritik şansı & +%15 kritik hasarı!
export function salvo(x0, z0, h0, tx, tz, sahip, rnd = Math.random, sid = 0, agir = false, hasarCarpan = 1, muhimmat = 'demir', adet = 0, stat = null) {
  const rr = Math.max(1, Math.hypot(tx - x0, tz - z0)), n = adet || (agir ? 3 : 4 + Math.floor(rnd() * 3)), dx = (tx - x0) / rr, dz = (tz - z0) / rr;
  const hx = Math.cos(h0), hz = -Math.sin(h0), sx = Math.sin(h0), sz = Math.cos(h0), sg = Math.sign(dx * sx + dz * sz) || 1;
  const isabetOran = stat?.isabet ?? (sahip === 'p' ? 80 : null);
  const yakinMenzil = !!stat?.yakinMenzil;
  const dar = agir ? .64 : 1, out = [];
  const bazHasar = stat?.gulleHasar ?? Math.round((agir ? AYAR.ortaHasar : AYAR.hasar) * hasarCarpan);
  const bazKritik = stat?.kritik || 0;
  for (let i = 0; i < n; i++) {
    const off = agir ? (i - (n - 1) / 2) * 1.1 : (i / Math.max(1, n - 1) - .5) * 8.2 + (rnd() - .5) * .6;
    let a, l, vururMu = true;
    if (isabetOran !== null) {
      vururMu = rnd() * 100 < isabetOran;
      if (vururMu) {
        // İsabet zarı (%80) tuttu: güverte genişliği içinde sıkı oturum → gövdeden sekme/ıska yok!
        const sl = (.55 + rr * .014) * dar, sa = (.42 + rr * .012) * dar;
        a = Math.max(-2.1, Math.min(2.1, gs(rnd) * sa));
        l = Math.max(-2.1, Math.min(2.1, gs(rnd) * sl));
      } else {
        // %20 Sapma (ıska): hedef geminin hemen yanına suya düşüp net sıçrama bırakır!
        const yonA = rnd() < .5 ? -1 : 1, yonL = rnd() < .5 ? -1 : 1;
        a = yonA * (4.8 + rnd() * 4.2);
        l = yonL * (6.2 + rnd() * 5.2);
      }
    } else {
      const sl = (1.2 + rr * .07) * dar, sa = (.8 + rr * .06) * dar;
      a = gs(rnd) * sa; l = gs(rnd) * sl;
    }
    const sapX = dx * a - dz * l, sapZ = dz * a + dx * l;
    out.push({
      ox: agir ? x0 + hx * 5.2 + sx * off : x0 + hx * off + sx * sg * 3.15,
      oz: agir ? z0 + hz * 5.2 + sz * off : z0 + hz * off + sz * sg * 3.15,
      off, sg, muhimmat,
      px: tx + sapX, pz: tz + sapZ,
      sapX, sapZ, vurur: vururMu,
      h: yayYuksekligi(rr) * (agir ? 1.05 : .88 + rnd() * .24), t: -(i * (agir ? .038 : .046) + rnd() * .018),
      ft: AYAR.ucusSure * (.85 + .15 * Math.min(1, rr / AYAR.menzilMax)) * (agir ? .92 : .93 + rnd() * .14), dx, dz, sahip, sid,
      hasar: bazHasar,
      kritikSans: bazKritik + (yakinMenzil ? 25 : 0),
      kritikHasarC: yakinMenzil ? 1.15 : 1.0,
      yakinMenzil,
      canCalma: stat?.canCalma || 0,
      zirhDelme: stat?.zirhDelme || 0,
      agir: agir || muhimmat === 'alev', cikti: false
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

// Gemiye / canavara isabet: 0 = ıska, 1 = hasar, 2 = kalkana çarptı.
export function isabet(s, px, pz, dmg = AYAR.hasar, muhimmat = 'demir', zirhDelme = 0) {
  if (s.hp <= 0) return 0;
  const dx = px - s.x, dz = pz - s.z;
  let vurdu = false;
  if (s.tip === 'kraken') {
    vurdu = Math.hypot(dx, dz) < 7.8;
  } else {
    const olcek = s.gemiOlcek || (s.tip === 'boss' ? 1.42 : s.tip === 'buyuk' ? 1.24 : s.tip === 'tuccar' ? .88 : 1);
    const c = Math.cos(s.h), sn = Math.sin(s.h);
    vurdu = Math.abs(dx * c - dz * sn) < 9 * olcek && Math.abs(dx * sn + dz * c) < 3.8 * olcek;
  }
  if (vurdu) {
    if (s.sh > 0) return 2;
    const gercekDmg = s.tip === 'kraken' ? Math.max(2, Math.round(dmg * .65)) : Math.round(dmg);
    s.hp = Math.max(0, s.hp - gercekDmg);
    if (s.hp === 0) {
      s.dead = 0; s.sh = 0; s.yanmaSure = 0; s.yanmaTik = 0; s.sonYanma = 0; s.yavasSure = 0;
    } else {
      if (muhimmat === 'zincir') s.yavasSure = Math.max(s.yavasSure || 0, 5.0);
      if (muhimmat === 'alev') s.yanmaSure = Math.max(s.yanmaSure || 0, 4.2);
    }
    return 1;
  }
  return 0;
}

export function dusmanYerlestir(E, p, ilk, rnd = Math.random) {
  let bulundu = false;
  const bolgeli = Number.isFinite(E.evX) && Number.isFinite(E.evZ);
  if (bolgeli) {
    const minR = E.minMenzil || 56;
    const maxR = Math.max(minR + 12, E.maxMenzil || 135);
    const bazAci = Number.isFinite(E.dogusAci) ? E.dogusAci : null;
    for (let k = 0; k < 72; k++) {
      const a = bazAci !== null && k < 28 ? bazAci + (rnd() - .5) * 1.4 : rnd() * 6.283;
      const r = minR + rnd() * (maxR - minR);
      const nx = Math.max(-575, Math.min(575, E.evX + Math.cos(a) * r));
      const nz = Math.max(-575, Math.min(575, E.evZ + Math.sin(a) * r));
      if (!adaya(nx, nz, 15) && !limanda(nx, nz)) { E.x = nx; E.z = nz; bulundu = true; break; }
    }
    if (!bulundu) {
      // Güvenli yedek: kendi adası çevresinde 12 açıda açık deniz ara (asla harita ortasına düşme!)
      const aMerkez = Math.atan2(-E.evZ, -E.evX);
      for (let r = minR; r <= maxR + 40 && !bulundu; r += 10) {
        for (let ai = 0; ai < 12; ai++) {
          const a = aMerkez + (ai * Math.PI * 2) / 12;
          const nx = Math.max(-575, Math.min(575, E.evX + Math.cos(a) * r));
          const nz = Math.max(-575, Math.min(575, E.evZ + Math.sin(a) * r));
          if (!adaya(nx, nz, 12) && !limanda(nx, nz)) { E.x = nx; E.z = nz; bulundu = true; break; }
        }
      }
    }
  } else {
    const minR = E.tip === 'boss' ? 95 : E.tip === 'kraken' ? 82 : ilk ? 68 : 74;
    for (let k = 0; k < 56; k++) {
      const a = rnd() * 6.283, r = minR + rnd() * (65 + k * 3.5);
      const nx = Math.max(-575, Math.min(575, p.x + Math.cos(a) * r));
      const nz = Math.max(-575, Math.min(575, p.z + Math.sin(a) * r));
      if (!adaya(nx, nz, 18) && !limanda(nx, nz)) { E.x = nx; E.z = nz; bulundu = true; break; }
    }
  }
  if (!bulundu) { E.x = 30; E.z = 10; }
  const maxHp = E.maxHp || 100;
  Object.assign(E, { hp: maxHp, dead: 0, v: 0, wt: 0, sh: 0, shCd: 0, fitil: 0, saldiriSure: 0, yavasSure: 0, yanmaSure: 0, yanmaTik: 0, kacis: null, takildi: 0, yol: null, yolH: null, h: rnd() * 6.28, cd: 2.5 + rnd() * 3.5, wx: E.x, wz: E.z });
}

// Düşman yapay zekâsı: Normal NPC'ler 1'er gülle sıkar; Büyük NPC'ler (Büyük Kalyon / Kraken / Aile Amirali) saniyede 1 "tak-tak" sıkar; Boss 10'da 1 çağrılır!
export function dusmanAdim(E, p, dt, rnd = Math.random) {
  // Her tikin başında sonYanma sıfırlanır: batan NPC'de eski alev tikinin sonsuz tekrarlanması önlenir!
  E.sonYanma = 0;
  // Boss ve dinamik kale/çatışma gemileri kendi kendine dirilmez: sunucu kale yöneticisi üretir!
  if ((E.tip === 'boss' || E.otomatikDiril === false) && E.hp <= 0) {
    E.saldiriSure = 0; E.fitil = 0; E.yanmaSure = 0; E.yanmaTik = 0; E.yavasSure = 0; E.dead += dt;
    return null;
  }
  const dirilSure = E.tip === 'buyuk' ? 16 : E.tip === 'kraken' ? 18 : AYAR.dusmanDirilme;
  if (E.hp <= 0) { E.saldiriSure = 0; E.fitil = 0; E.yanmaSure = 0; E.yanmaTik = 0; E.yavasSure = 0; E.dead += dt; if (E.dead > dirilSure) { dusmanYerlestir(E, p, false, rnd); E.dirildi = true; } return null; }
  if (E.saldiriSure > 0) E.saldiriSure = Math.max(0, E.saldiriSure - dt);

  // Sıkı Bölge Tasması (Strict Leash): Aile gemileri asla haritanın her tarafına dağılmaz!
  const bolgeli = Number.isFinite(E.evX) && Number.isFinite(E.evZ);
  const takipMax = E.takipMax || 155;
  const evUzak = bolgeli ? Math.hypot(E.x - E.evX, E.z - E.evZ) : 0;
  const hedefEvUzak = bolgeli && p ? Math.hypot(p.x - E.evX, p.z - E.evZ) : 0;
  const tasmaAsildi = bolgeli && evUzak > takipMax;
  const hedefBolgede = !bolgeli || (!!p && p.hp > 0 && hedefEvUzak <= takipMax + 15);

  E.wt -= dt;
  const hedefCokUzak = tasmaAsildi && Math.hypot((E.wx ?? E.evX) - E.evX, (E.wz ?? E.evZ) - E.evZ) > (E.maxMenzil || 132);
  if (E.wt <= 0 || hedefCokUzak || Math.hypot(E.wx - E.x, E.wz - E.z) < 9) {
    let secildi = false;
    if (bolgeli) {
      const minR = E.minMenzil || 56;
      const maxR = Math.max(minR + 12, E.maxMenzil || 132);
      const ed = p ? Math.hypot(p.x - E.x, p.z - E.z) : 999;
      const bordaYakin = !tasmaAsildi && hedefBolgede && p && p.hp > 0 && !limanda(p.x, p.z) && ed < 118;
      for (let k = 0; k < 32; k++) {
        let wx, wz;
        if (bordaYakin && k < 14) {
          // Bölge içi hedefe borda açısıyla yaklaş ama asla kale halkasını aşma!
          const a = rnd() * 6.283;
          const r = 34 + rnd() * 34;
          wx = Math.max(-575, Math.min(575, p.x + Math.cos(a) * r));
          wz = Math.max(-575, Math.min(575, p.z + Math.sin(a) * r));
          if (Math.hypot(wx - E.evX, wz - E.evZ) > maxR) continue;
        } else {
          const a = rnd() * 6.283;
          const r = minR + rnd() * (maxR - minR);
          wx = Math.max(-575, Math.min(575, E.evX + Math.cos(a) * r));
          wz = Math.max(-575, Math.min(575, E.evZ + Math.sin(a) * r));
        }
        if (!adaya(wx, wz, 15) && !limanda(wx, wz)) { E.wx = wx; E.wz = wz; secildi = true; break; }
      }
      if (!secildi) {
        const aMerkez = Math.atan2(-E.evZ, -E.evX);
        E.wx = Math.max(-575, Math.min(575, E.evX + Math.cos(aMerkez) * (minR + 18)));
        E.wz = Math.max(-575, Math.min(575, E.evZ + Math.sin(aMerkez) * (minR + 18)));
      }
      E.wt = tasmaAsildi ? 4.0 : 5.5 + rnd() * 4;
    } else {
      const kaciyor = E.tip === 'tuccar' && E.hp < E.maxHp;
      for (let k = 0; k < 28; k++) {
        const a = kaciyor ? Math.atan2(E.z - p.z, E.x - p.x) + (rnd() - .5) * 1.2 : rnd() * 6.283;
        const r = kaciyor ? 115 + rnd() * 65 : (E.tip === 'boss' || E.tip === 'buyuk' ? 85 : 60) + rnd() * (65 + k * 4);
        const wx = Math.max(-575, Math.min(575, (kaciyor ? E.x : p.x) + Math.cos(a) * r));
        const wz = Math.max(-575, Math.min(575, (kaciyor ? E.z : p.z) + Math.sin(a) * r));
        if (!adaya(wx, wz, 16) && !limanda(wx, wz)) { E.wx = wx; E.wz = wz; secildi = true; break; }
      }
      if (!secildi) { E.wx = 30; E.wz = 20; }
      E.wt = kaciyor ? 3.5 : 6 + rnd() * 4;
    }
  }
  const onKiyi = adaya(E.x + Math.cos(E.h) * 11, E.z - Math.sin(E.h) * 11, 6);
  if (!E.kacis && (E.takildi > .22 || onKiyi)) { E.kacis = kacisNoktasi(E); E.takildi = 0; }
  let w = null;
  if (E.kacis) { E.kacis.t -= dt; if (E.kacis.t <= 0 || Math.hypot(E.kacis.x - E.x, E.kacis.z - E.z) < 4) { E.kacis = null; E.yolH = null; E.wt = 0; } else w = E.kacis; }
  if (!w) { w = yolTakip(E, E.wx, E.wz, dt); if (!w) E.wt = 0; }
  const da = w ? aciFark(Math.atan2(-(w.z - E.z), w.x - E.x) - E.h) : 0;
  const donusHizi = E.kacis ? 2.4 : E.tip === 'boss' ? 1.05 : E.tip === 'buyuk' ? 1.2 : 1.5;
  const el = (.6 + donusHizi * Math.min(1, Math.abs(da))) * dt;
  const tr = Math.max(-el, Math.min(el, da));
  E.h += tr;
  E.turn = (E.turn || 0) + (tr / Math.max(0.004, dt) - (E.turn || 0)) * (1 - Math.exp(-6 * dt));
  const keskin = Math.abs(da) > 1.3;
  const bazHiz = E.tip === 'tuccar' ? 8.97 : E.tip === 'boss' ? 5.06 : E.tip === 'buyuk' ? 5.64 : E.tip === 'kraken' ? 5.98 : 6.32;
  const yavas = E.yavasSure > 0 ? .55 : 1;
  const hedefHiz = (!w ? 0 : keskin ? .8 : bazHiz * Math.max(.35, 1 - Math.abs(da) / Math.PI * 1.2)) * canHizCarpani(E.hp, E.maxHp) * yavas;
  E.v += (hedefHiz - E.v) * Math.min(1, dt * 2.2);
  const [ex, ez] = kaydir(E, E.x + Math.cos(E.h) * E.v * dt, E.z - Math.sin(E.h) * E.v * dt);
  E.x = ex; E.z = ez;
  const yanma = kalkanAdim(E, dt);
  E.sonYanma = yanma;
  // Alev yakması bu tikte NPC'yi batırdıysa kalkan açamaz ve asla ateş edemez!
  if (E.hp <= 0) {
    E.fitil = 0; E.saldiriSure = 0; E.sh = 0; E.yanmaSure = 0; E.yanmaTik = 0; E.yavasSure = 0;
    return null;
  }
  // NPC'lerde hasar engelleyen koruma kalkanı kapalı
  E.sh = 0;
  E.cd -= dt;
  const ed = p ? Math.hypot(p.x - E.x, p.z - E.z) : 999;
  const menzil = E.tip === 'boss' ? AYAR.menzilMax + 8 : E.tip === 'buyuk' ? AYAR.menzilMax : E.tip === 'kraken' ? 62 : AYAR.menzilMax - 5;
  const uygun = !tasmaAsildi && hedefBolgede && !!p && p.hp > 0 && !limanda(p.x, p.z) && ed < menzil && ed > 14;
  if (E.tip === 'tuccar' && E.hp >= E.maxHp) return null;

  const seriBuyuk = E.tip === 'buyuk' || E.tip === 'kraken' || E.tip === 'boss';
  if (E.fitil > 0) {
    E.fitil -= dt;
    if (E.fitil <= 0) {
      E.fitil = 0; if (!uygun) { E.cd = .6; return null; }
      E.saldiriSure = 12;
      const ld = (p.v || 0) * AYAR.ucusSure * (.5 + rnd() * .5);
      const tx = p.x + Math.cos(p.h || 0) * ld + (rnd() - .5) * 6, tz = p.z - Math.sin(p.h || 0) * ld + (rnd() - .5) * 6;
      const npcIsabet = sabitAtisIsabet(80, E, p, rnd);
      const npcStat = E.bazHasar
        ? { gulleHasar: E.bazHasar, hasar: E.bazHasar, isabet: npcIsabet, kritik: 0, canCalma: 0, zirhDelme: 0 }
        : { isabet: npcIsabet };
      const atisMuh = E.muhimmat || (E.tip === 'boss' ? 'alev' : 'demir');
      if (E.tip === 'boss') {
        // Boss: saniyede 1 tok, ağır alevli tek gülle (temiz ama tehlikeli!)
        E.cd = 1.05;
        return salvo(E.x, E.z, E.h, tx, tz, 'e', rnd, 0, true, npcStat ? 1 : 1.55, 'alev', 1, npcStat);
      }
      if (E.tip === 'buyuk' || E.tip === 'kraken') {
        // Büyük NPC'ler / Aile Amiralleri: tam saniyede 1 "tak - tak" tekli ritmik atış!
        E.cd = 1.1;
        return salvo(E.x, E.z, E.h, tx, tz, 'e', rnd, 0, atisMuh === 'alev', npcStat ? 1 : 1.25, atisMuh, 1, npcStat);
      }
      // Normal NPC'ler: 1'er tane tok tekli atış (asla ekranı gülleyle boğmaz!)
      E.cd = E.tip === 'tuccar' ? 5.5 : 3.0 + rnd() * 1.3;
      return salvo(E.x, E.z, E.h, tx, tz, 'e', rnd, 0, false, npcStat ? 1 : 1.8, atisMuh, 1, npcStat);
    }
  } else if (E.cd <= 0 && uygun) {
    E.fitil = seriBuyuk ? .2 : AYAR.fitilSure;
    E.fitilBasladi = !seriBuyuk;
    E.saldiriSure = 12;
  }
  return null;
}

// Oyuncu battıysa süre sayar; dirilince true döner (çağıran düşmanları uzağa taşır).
export function oyuncuOlumAdim(p, dt) {
  if (p.hp > 0) return false;
  p.yanmaSure = 0; p.yanmaTik = 0; p.yavasSure = 0; p.sh = 0;
  p.dead += dt;
  if (p.dead > AYAR.oyuncuDirilme) { p.hp = p.maxHp || 100; p.dead = 0; p.v = 0; p.sh = 0; p.yanmaSure = 0; p.yanmaTik = 0; p.yavasSure = 0; return true; }
  return false;
}

// Doğrudan ek hasar (kritik atış / zıpkın / barut fıçısı). Gemi batarsa true döner.
export function hasarVer(s, miktar) {
  if (s.hp <= 0) return false;
  s.hp = Math.max(0, s.hp - miktar);
  if (s.hp === 0) { s.dead = 0; s.sh = 0; s.yanmaSure = 0; s.yanmaTik = 0; s.sonYanma = 0; s.yavasSure = 0; return true; }
  return false;
}
