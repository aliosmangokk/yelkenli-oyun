import { HARITALAR } from './haritalar.js';
import { v2SpaceAktifMi, v2GorselGulleSayisi, MAX_TOP_MENZIL, MAX_KRITIK_SANS, MAX_ZIRH_DELME, MIN_TOP_DOLUM_SN, OPTIMUM_MENZIL_FARK, TUM_V2_KADEMELER, KOR_YANMA_SN, FIRTINA_YUK_SALVO, FIRTINA_PAY, FIRTINA_BAG_SN, gecerliGulle, gulleCarpaniAl } from './atisMekanik.js';
import { bogulmusHareketCarpani } from './bogulmus.js';
import { kaptanAdim, kaptanDumen, bordadaMi } from './npcAkil.js';
import { kuleSeviyesi, KULE_ATIS_SN, KULE_MENZIL, KULE_ONARIM_ORAN, KULE_VURUS_R } from './kule.js';
export { MIN_TOP_DOLUM_SN, OPTIMUM_MENZIL_FARK };

// 20m Optimum Atış Halkası: her topun [Azami Menzil - 20m .. Azami Menzil] aralığı en verimli atış kuşağıdır!
export const optimumMenzildeMi = (d, menzil) => d >= Math.max(18, menzil - OPTIMUM_MENZIL_FARK) && d <= menzil + 3;

// Yelkenli Oyun — ortak oyun mantığı (simülasyon).
// Bu dosya çizimden (three.js) bağımsızdır: hem tarayıcı hem ileride oyun sunucusu aynı kuralları kullanır.
// Konum düzlemi x/z; gemi yönü h radyan, ileri yön (cos h, -sin h).

export const AYAR = {
  hasar: 7,                 // gülle başına hasar (Q/E borda)
  ortaHasar: 10,            // W ağır salvo gülle başına hasar
  kalkanSure: 2.6,          // kalkan açık kalma süresi (sn) — %65 hasar sönümleme
  kalkanBekleme: 16,        // kalkan bekleme süresi (sn)
  kalkanSiperPencere: 0.75, // ilk 0.75 sn "Kusursuz Siper": %85 hasar sönümleme!
  kalkanAzaltma: 0.65,      // normal kalkan hasar azaltma (%65)
  kalkanSiperAzaltma: 0.85, // kusursuz siper hasar azaltma (%85)
  tamirSure: 0,             // 8: sürekli tamir (süre sınırı yok; 1=açık, 0=kapalı)
  tamirTikAralik: 1.0,      // her 1 sn'de tamir tiki
  tamirTikOran: 0.10,       // tik başına maxHp'nin %10'u (can %100 dolana kadar sürer)
  tamirMiktar: 100,         // eski uyumluluk alanı
  tamirBekleme: 0,          // bekleme süresi yok (aç/kapa)
  limanTamirHiz: 48,        // liman içinde otomatik tamir hızı (can/sn)
  hizSure: 6,               // 5: rüzgâr patlaması süresi (sn)
  hizBekleme: 18,           // 5: rüzgâr patlaması dolum süresi (sn)
  hizCarpan: 1.38,          // 5: rüzgâr patlaması hız çarpanı (+%38)
  zipkinBekleme: 5.5,       // 4: zıpkın dolum süresi (sn)
  zipkinMenzil: 88,         // 4: zıpkın menzili
  ficiBekleme: 14,          // 6: barut fıçısı (mayını) dolum süresi (sn)
  ficiHasar: 38,            // 6: barut fıçısı taban hasarı (+ %8 hedef maxHp)
  ficiYuzdeHp: 0.08,        // 6: barut fıçısı hedef maxHp ölçeği
  ficiYaricap: 9.5,         // 6: fıçı tetiklenme yarıçapı
  ficiOmur: 32,             // 6: suda kalma süresi (sn)
  gulleFiyat: 2,            // 1 standart demir gülle maliyeti (100 gülle = 200 Altın)
  barutFiyat: 3,            // 1 kara barut maliyeti (100 barut = 300 Altın)
  barutHasarC: 1.06,        // Barutlu atış hasar çarpanı (+%6 hasar)
  yelkenDusmeSansi: .35,    // düşman batırıldığında ekipman düşme olasılığı
  dusmanAtisAraligi: [6, 9],// düşman salvoları arası (sn)
  menzilMax: 96,            // referans menzil çemberi (toplar kendi menzil değerini kullanır)
  gorusNet: 230,            // deniz bu uzaklığa kadar sissiz (m); bütün haritalarda ve ekranlarda aynı
  gorusTam: 340,            // sis burada tamamen kapanır (m); sunucu gemileri AOI_GIR (380 m) sınırından gönderir
  kilitMenzil: 340,         // görünen tüm gemiler top menzili dışında bile seçilebilir; tam sisin arkası seçilemez
  kilitYaricap: 14,         // fare düşmana bu kadar yakınsa düşmana kilitlenir
  solBekleme: 2.4,          // Q: sol borda bekleme süresi (sn)
  ortaBekleme: 3.3,         // W: ön/pruva salvo bekleme süresi (sn) — ileri ±75° koni
  sagBekleme: 2.4,          // E: sağ borda bekleme süresi (sn)
  ucusSure: 1.28,           // gülle uçuş süresi (sn) — 2026-12-25: 1.30 → 1.28
  oyuncuDirilme: 7, dusmanDirilme: 8,
  azamiHiz: 28.50,          // sabit seyir hızı (oyuncu/PvP; 25.91 → +%10)
  donus: 1.48,              // dönüş hızı çarpanı
  fitilSure: .45,           // düşman ateşten önce bordasında bu kadar fitil parlatır (Kusursuz Siper fırsatı!)
  hasarSapma: .20,          // her vuruşta ±%20 rastgele hasar sapması (0.80× – 1.20×)
  kritikBonusMin: .30,      // kritik vuruşta normal hasara ek minimum oran (+%30)
  kritikBonusMax: .60       // kritik vuruşta normal hasara ek maksimum oran (+%60)
};

// Her gemi hasarına ortalama ±%15 sapma payı uygular (0.85× – 1.15×)
export function hasarSapma(baz, rnd = Math.random) {
  const s = AYAR.hasarSapma || .15;
  return Math.max(1, Math.round(baz * (1 - s + rnd() * (s * 2))));
}
// (Rüzgâr 3 Ara 2026'da kaldırıldı: gemi her yöne aynı hızla gider.)
// Adalar & Başlangıç Limanı doğrudan HARITALAR.map3 (1. Durak · Santorini & Ege Suları) üzerinden başlatılır.
// Asıl piksel-doğru çarpışma shared/adaMaskeleri.js + client/src/render/dunya.js siluetlerinden gelir.
export const ADALAR = HARITALAR.map3.adalar.map(a => [...a]);
export const LIMAN = {
  ada: HARITALAR.map3.liman.ada,
  baslangic: { ...HARITALAR.map3.liman.baslangic },
  duvarlar: HARITALAR.map3.liman.duvarlar || [],
  guvenli: { ...HARITALAR.map3.liman.guvenli }
};
const parcaUzaklik = (x, z, [ax, az], [bx, bz]) => {
  const vx = bx - ax, vz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
  return Math.hypot(x - ax - vx * k, z - az - vz * k);
};
export let HARITA_YARI = HARITALAR.map3.yaricap; // Kare harita sınırı (±yarı): haritaya özel, simHaritaSec günceller (map1/map3 900 · map2/ruh 600)
const duvara = (x, z, pay) => LIMAN.duvarlar.some(c => c.slice(1).some((p, i) => parcaUzaklik(x, z, c[i], p) < 1.6 + pay));
export const limanYakinMi = (x, z) => Math.hypot(x - LIMAN.guvenli.x, z - LIMAN.guvenli.z) < LIMAN.guvenli.r;
// Limana yalnız önden girilir: havuzun ortasını araya kara girmeden gören gemi "önde"dir (burnun, falezin ardındaki gemi değildir)
export const limanOndenMi = (x, z) => limanYakinMi(x, z) && gorusAcik(LIMAN.guvenli.x, LIMAN.guvenli.z, x, z, 1);
// Savaştaki (ateş eden / vurulan) oyuncu limana serbestçe girer, ama son çatışmadan 15 sn geçmeden liman onu korumaz, tamir etmez, ekranı da açılmaz (s.limanSavasta).
export const LIMAN_SAVAS_KILIDI = 15;
export const limanKilitSn = s => Math.max(0, LIMAN_SAVAS_KILIDI - Math.min(s.sonHasarSure ?? 99, s.sonAtisSure ?? 99));
// Map 2'de (limanKoruma: false) liman koruma kalkanı yoktur; NPC'ler tüm haritada serbest & agresif saldırır!
export const limanda = (x, z) => (HARITALAR[aktifHaritaId]?.limanKoruma === false) ? false : limanYakinMi(x, z);
// NPC'lerin ana liman koyunun içine girip iskelede ateş etmesini önleyen mesafe halkası (Map 1 & Map 2 ortak!)
export const limanNpcSinir = (x, z) => Math.hypot(x - LIMAN.guvenli.x, z - LIMAN.guvenli.z) < ((LIMAN.guvenli.r || 72) + 48);
// NPC'lerin başlangıç limanının kapısına yığılmasını önleyen dış tampon halka
const limanTampon = (x, z) => Math.hypot(x - LIMAN.guvenli.x, z - LIMAN.guvenli.z) < 118;

export function dalga(x, z, t) {
  return .45 * (.35 * Math.sin(x * .12 + t * 1.1) + .25 * Math.sin(z * .17 + t * 1.4 + x * .05) + .15 * Math.sin((x + z) * .31 + t * 2) + .08 * Math.sin((x - z) * .55 + t * 2.6));
}
// Kara testi: harita bazlı siluet çarpışma fonksiyonu + A* önbelleği (çoklu oda eşzamanlı güvenli!)
let aktifHaritaId = 'map3';
let karaFn = null;
const karaFnHarita = new Map();
// Rota ızgarasının hücre durumları (0 = daha sorulmadı): harita başına iki düz dizi, arama Map yerine doğrudan okur
const HUCRE_YARI = 230, HUCRE_EN = HUCRE_YARI * 2 + 1; // 900 m / 4 m = 225
const hucreOnHarita = new Map(), hucreNpcOnHarita = new Map();
const hucreAl = (depo, hid) => { if (!depo.has(hid)) depo.set(hid, new Uint8Array(HUCRE_EN * HUCRE_EN)); return depo.get(hid); };
const bolgeOn = new WeakMap(); // hücre dizisi → suyla bağlı bölge numaraları
let hucreOn = hucreAl(hucreOnHarita, 'map3');
let hucreNpcOn = hucreAl(hucreNpcOnHarita, 'map3');

export function aktifHaritaAl() { return aktifHaritaId; }
export function karaAyarla(fn, haritaId = null) {
  const hid = haritaId || aktifHaritaId;
  karaFnHarita.set(hid, fn);
  if (hid === aktifHaritaId) karaFn = fn;
  for (const depo of [hucreOnHarita, hucreNpcOnHarita]) { const c = hucreAl(depo, hid); c.fill(0); bolgeOn.delete(c); }
}
export function simHaritaSec(haritaId = 'map3') {
  const hid = HARITALAR[haritaId] ? haritaId : 'map3';
  if (hid === aktifHaritaId) return hid;
  aktifHaritaId = hid;
  const h = HARITALAR[hid];
  HARITA_YARI = h.yaricap;
  ADALAR.splice(0, ADALAR.length, ...h.adalar.map(a => [...a]));
  LIMAN.ada = h.liman.ada;
  LIMAN.baslangic = { ...h.liman.baslangic };
  LIMAN.duvarlar = h.liman.duvarlar || [];
  LIMAN.guvenli = { ...h.liman.guvenli };
  karaFn = karaFnHarita.get(hid) || null;
  hucreOn = hucreAl(hucreOnHarita, hid);
  hucreNpcOn = hucreAl(hucreNpcOnHarita, hid);
  return hid;
}
// --- Yol bulma (A*): gemiler adaların etrafından dolaşır, kıyıya takılmaz ---
// Izgara hücresi YH birim. Hücre durumu önbellekte: 1 açık deniz, 2 kıyıya yakın (pahalı ama geçilir), 3 kara.
const YH = 4;
export function karaYenile(haritaId = null) {
  const hid = haritaId || aktifHaritaId;
  for (const depo of [hucreOnHarita, hucreNpcOnHarita]) { const c = hucreAl(depo, hid); c.fill(0); bolgeOn.delete(c); }
} // ada siluetleri yüklendikçe çağrılır
const hucre = (i, j, npcMi = false) => {
  const k = (i + HUCRE_YARI) * HUCRE_EN + j + HUCRE_YARI;
  const cache = npcMi ? hucreNpcOn : hucreOn;
  let d = cache[k];
  if (!d) {
    const x = (i + .5) * YH, z = (j + .5) * YH;
    d = npcMi
      ? (adaya(x, z, 13.5) ? 3 : adaya(x, z, 22) ? 2 : 1)
      : (adaya(x, z, 5.2) ? 3 : adaya(x, z, 11) ? 2 : 1);
    cache[k] = d;
  }
  return d;
};
// Suyla birbirine bağlı bölgeler: çevresi kapalı göle rota aranmaz (bütün haritayı boşuna taramak kareyi durduruyordu)
function bolgeNo(i, j, npcMi) {
  const cache = npcMi ? hucreNpcOn : hucreOn;
  let B = bolgeOn.get(cache);
  if (!B) {
    B = new Uint16Array(HUCRE_EN * HUCRE_EN); bolgeOn.set(cache, B);
    const lim = Math.ceil(HARITA_YARI / YH), kuyruk = new Int32Array(HUCRE_EN * HUCRE_EN);
    let no = 0;
    for (let a = -lim; a <= lim; a++) for (let b = -lim; b <= lim; b++) {
      const k0 = (a + HUCRE_YARI) * HUCRE_EN + b + HUCRE_YARI;
      if (B[k0] || hucre(a, b, npcMi) === 3) continue;
      no++; B[k0] = no; kuyruk[0] = k0;
      for (let bas = 0, son = 1; bas < son; bas++) {
        const k = kuyruk[bas], x = Math.floor(k / HUCRE_EN) - HUCRE_YARI, z = k % HUCRE_EN - HUCRE_YARI;
        for (let y = 0; y < 4; y++) {
          const nx = x + (y === 0) - (y === 1), nz = z + (y === 2) - (y === 3), m = (nx + HUCRE_YARI) * HUCRE_EN + nz + HUCRE_YARI;
          if (nx < -lim || nz < -lim || nx > lim || nz > lim || B[m] || hucre(nx, nz, npcMi) === 3) continue;
          B[m] = no; kuyruk[son++] = m;
        }
      }
    }
  }
  return B[(i + HUCRE_YARI) * HUCRE_EN + j + HUCRE_YARI];
}
// NPC (x0,z0)'dan (x1,z1)'e suyla gidebilir mi?
export function suBagliMi(x0, z0, x1, z1) {
  const b = bolgeNo(Math.floor(x0 / YH), Math.floor(z0 / YH), true);
  return !b || b === bolgeNo(Math.floor(x1 / YH), Math.floor(z1 / YH), true);
}
// Harita açılırken (perde kapalıyken) kıyı tablosunu ve rota ızgarasını hazırlar: ilk rotada kare takılmaz
export function rotaHazirla() { bolgeNo(0, 0, false); bolgeNo(0, 0, true); }
// İki nokta arası düz çizgi denizde mi (kıyıya pay bırakarak)?
export function gorusAcik(x0, z0, x1, z1, pay = 6.5) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 2);
  for (let k = 1; k <= n; k++) { const t = k / n; if (adaya(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, pay)) return false; }
  return true;
}
// V4.4: yolBul A* geçici tamponları tek seferlik önbelleklenir (50 gemide 0 TypedArray GC!)
let _ybKap = 0;
let _ybG = null, _ybOk = null, _ybGeldi = null, _ybF = null;
const _ybYigin = [];
function _ybHazirla(N) {
  if (N > _ybKap) {
    _ybKap = Math.max(N, _ybKap ? _ybKap * 2 : 16384);
    _ybG = new Float32Array(_ybKap);
    _ybOk = new Uint8Array(_ybKap);
    _ybGeldi = new Int32Array(_ybKap);
    _ybF = new Float32Array(_ybKap);
  }
  _ybG.fill(1e9, 0, N);
  _ybOk.fill(0, 0, N);
  _ybGeldi.fill(-1, 0, N);
  _ybYigin.length = 0;
}

// Başlangıçtan hedefe ara noktalar listesi döndürür (başlangıç veya hedef karadaysa en yakın denize çeker). Yol yoksa null.
export function yolBul(x0, z0, x1, z1, npcMi = false) {
  const gPay = npcMi ? 13.5 : 6.5;
  if (gorusAcik(x0, z0, x1, z1, gPay)) return [{ x: x1, z: z1 }];
  const mapLim = Math.ceil(HARITA_YARI / YH);
  let si = Math.max(-mapLim, Math.min(mapLim, Math.floor(x0 / YH)));
  let sj = Math.max(-mapLim, Math.min(mapLim, Math.floor(z0 / YH)));
  let gi = Math.max(-mapLim, Math.min(mapLim, Math.floor(x1 / YH)));
  let gj = Math.max(-mapLim, Math.min(mapLim, Math.floor(z1 / YH)));
  let baslangicKaydi = false;
  if (hucre(si, sj, npcMi) === 3) { // kıyıya sürten gemi kara hücresinde kaldıysa en yakın geçilebilir su hücresinden başla
    let enS = null, edS = 1e9;
    for (let r = 1; r <= 18 && !enS; r++) {
      for (let a = -r; a <= r; a++) for (const [di, dj] of [[a, -r], [a, r], [-r, a], [r, a]]) {
        const ni = si + di, nj = sj + dj;
        if (ni < -mapLim || nj < -mapLim || ni > mapLim || nj > mapLim) continue;
        const hd = hucre(ni, nj, npcMi);
        if (hd !== 3) {
          const d = Math.hypot(di, dj) + (hd === 2 ? 0.6 : 0) + 0.15 * Math.hypot(ni - gi, nj - gj);
          if (d < edS) { edS = d; enS = [ni, nj]; }
        }
      }
    }
    if (!enS) return null;
    [si, sj] = enS;
    baslangicKaydi = true;
  }
  const bolge = bolgeNo(si, sj, npcMi);
  const kapali = hucre(gi, gj, npcMi) !== 3 && bolgeNo(gi, gj, npcMi) !== bolge;
  if (kapali && npcMi) return null;
  if (kapali || hucre(gi, gj, npcMi) === 3) { // hedef karada ya da kapalı gölde: halka halka en yakın ulaşılır deniz hücresini ara
    let en = null, ed = 1e9;
    for (let r = 1; r < 45 && r < ed; r++) for (let a = -r; a <= r; a++) for (const [di, dj] of [[a, -r], [a, r], [-r, a], [r, a]]) {
      const ni = gi + di, nj = gj + dj;
      if (ni < -mapLim || nj < -mapLim || ni > mapLim || nj > mapLim) continue;
      if (hucre(ni, nj, npcMi) === 1 && bolgeNo(ni, nj, npcMi) === bolge) { const d = Math.hypot(di, dj) + .3 * Math.hypot(ni - si, nj - sj); if (d < ed) { ed = d; en = [ni, nj]; } } // hedefe en yakın, gemiye dönük kıyı
    }
    if (!en) return null; [gi, gj] = en;
  }
  if (si === gi && sj === gj) return [{ x: (gi + .5) * YH, z: (gj + .5) * YH }];
  // Büyük 4K adaların (325–425m) etrafından dolanabilmek için geniş harita-sınırlı arama çerçevesi
  const pay = 72;
  const i0 = Math.max(-mapLim, Math.min(si, gi) - pay), j0 = Math.max(-mapLim, Math.min(sj, gj) - pay);
  const i1 = Math.min(mapLim, Math.max(si, gi) + pay), j1 = Math.min(mapLim, Math.max(sj, gj) + pay);
  const W = i1 - i0 + 1, H = j1 - j0 + 1;
  const N = W * H;
  _ybHazirla(N);
  const g = _ybG, ok = _ybOk, geldi = _ybGeldi, f = _ybF, yigin = _ybYigin;
  const id = (i, j) => (i - i0) * H + (j - j0), sid = id(si, sj), gid = id(gi, gj);
  const it = n => { yigin.push(n); let c = yigin.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (f[yigin[p]] <= f[n]) break; yigin[c] = yigin[p]; c = p; } yigin[c] = n; };
  const al = () => { const top = yigin[0], son = yigin.pop(); if (yigin.length) { let c = 0; for (;;) { let m = c * 2 + 1; if (m >= yigin.length) break; if (m + 1 < yigin.length && f[yigin[m + 1]] < f[yigin[m]]) m++; if (f[yigin[m]] >= f[son]) break; yigin[c] = yigin[m]; c = m; } yigin[c] = son; } return top; };
  const hs = n => { const i = Math.floor(n / H) + i0, j = (n % H) + j0; return Math.hypot(i - gi, j - gj); };
  g[sid] = 0; f[sid] = hs(sid); it(sid); let say = 0;
  const adimTavan = Math.max(95000, N * 1.1); // 1800 m haritada ızgara 203 bin hücre
  while (yigin.length && say++ < adimTavan) {
    const n = al(); if (ok[n]) continue; ok[n] = 1; if (n === gid) break;
    const ci = Math.floor(n / H) + i0, cj = (n % H) + j0;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      if (!di && !dj) continue; const ni = ci + di, nj = cj + dj;
      if (ni < i0 || nj < j0 || ni >= i0 + W || nj >= j0 + H) continue;
      const m = id(ni, nj); if (ok[m]) continue;
      const d = hucre(ni, nj, npcMi); if (d === 3 && m !== gid) continue;
      if (di && dj && (hucre(ci + di, cj, npcMi) === 3 || hucre(ci, cj + dj, npcMi) === 3)) continue; // köşeden kara kesme
      const ng = g[n] + (di && dj ? 1.414 : 1) * (d === 2 ? 14 : 1);
      if (ng < g[m]) { g[m] = ng; geldi[m] = n; f[m] = ng + hs(m); it(m); }
    }
  }
  if (!ok[gid]) return null;
  const ham = []; for (let n = gid; n !== -1 && n !== sid; n = geldi[n]) ham.push({ x: (Math.floor(n / H) + i0 + .5) * YH, z: ((n % H) + j0 + .5) * YH });
  if (baslangicKaydi) ham.push({ x: (si + .5) * YH, z: (sj + .5) * YH });
  ham.reverse(); if (gi === Math.floor(x1 / YH) && gj === Math.floor(z1 / YH) && ham.length) ham[ham.length - 1] = { x: x1, z: z1 };
  // İp çekme: görüşü açık olan en uzak noktaya atla → az sayıda düz bacak
  const yol = []; let cx = baslangicKaydi ? (si + .5) * YH : x0, cz = baslangicKaydi ? (sj + .5) * YH : z0, k = 0;
  const ipPay = npcMi ? 13 : 6;
  if (baslangicKaydi && ham.length) { yol.push(ham[0]); k = 1; }
  while (k < ham.length) { let son = k; for (let m = k + 1; m < ham.length; m++) { if (gorusAcik(cx, cz, ham[m].x, ham[m].z, ipPay)) son = m; else break; } yol.push(ham[son]); cx = ham[son].x; cz = ham[son].z; k = son + 1; }
  return yol;
}
// Gemi s'yi (x,z) hedefine yol üzerinden götürür: o anki ara noktayı döndürür (varınca null).
// --- Oyuncu rotası: A*'ın köşeli yolunu kıyıdan açılan geniş kavise çevirir (NPC'ler yolBul'u olduğu gibi kullanır) ---
function kiyidanYon(x, z, pay) {
  let dx = 0, dz = 0;
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.2832, c = Math.cos(a), sn = Math.sin(a);
    if (adaya(x + c * pay * .6, z + sn * pay * .6, pay * .5)) { dx -= c; dz -= sn; }
  }
  const n = Math.hypot(dx, dz);
  return n ? [dx / n, dz / n] : [0, 0];
}
export function rotaBul(x0, z0, x1, z1) {
  const ham = yolBul(x0, z0, x1, z1);
  if (!ham || ham.length < 2) return ham; // açık denizde düz rota: ek hesap yok
  const P = [{ x: x0, z: z0 }];
  for (const w of ham) {
    const o = P[P.length - 1], n = Math.max(1, Math.ceil(Math.hypot(w.x - o.x, w.z - o.z) / 4));
    for (let k = 1; k <= n; k++) P.push({ x: o.x + (w.x - o.x) * k / n, z: o.z + (w.z - o.z) * k / n });
  }
  // Açık sudaki nokta kıyı payına (A* engeli) asla geri çekilmez: yoksa yumuşatma ince kayaların üstünden keser
  const tasi = (i, x, z) => {
    const p = P[i];
    if (adaya(x, z, 5.2) && !(adaya(p.x, p.z, 5.2) && !adaya(x, z, 2))) return;
    if (adaya(x, z, 8)) { // kıyı yakını: nokta suda kalsa da komşu parçalardan biri kayanın üstünden geçmesin
      const a = P[i - 1], b = P[i + 1];
      if ((!gorusAcik(a.x, a.z, x, z, 2) && gorusAcik(a.x, a.z, p.x, p.z, 2)) || (!gorusAcik(x, z, b.x, b.z, 2) && gorusAcik(p.x, p.z, b.x, b.z, 2))) return;
    }
    p.x = x; p.z = z;
  };
  for (let t = 0; t < 110; t++) {
    for (let i = 1; i < P.length - 1; i++) {
      const p = P[i];
      tasi(i, p.x + ((P[i - 1].x + P[i + 1].x) / 2 - p.x) * .5, p.z + ((P[i - 1].z + P[i + 1].z) / 2 - p.z) * .5);
      const pay = Math.min(20, 6 + Math.min(i, P.length - 1 - i) * 2);
      if (adaya(p.x, p.z, pay)) { const [dx, dz] = kiyidanYon(p.x, p.z, pay); tasi(i, p.x + dx * 1.6, p.z + dz * 1.6); }
    }
  }
  for (let t = 0; t < 24; t++) for (let i = 1; i < P.length - 1; i++) {
    const p = P[i], x = (P[i - 1].x + P[i + 1].x) / 2, z = (P[i - 1].z + P[i + 1].z) / 2;
    if (!adaya(x, z, 7)) tasi(i, p.x + (x - p.x) * .5, p.z + (z - p.z) * .5);
  }
  return P.slice(1);
}
function yolTakip(s, hx, hz, dt, npcMi = false) {
  s.yolT = (s.yolT || 0) - dt;
  const degisti = !s.yolH || Math.hypot(s.yolH.x - hx, s.yolH.z - hz) > 6;
  if ((degisti && s.yolT <= 0) || ((s.takildi || 0) > (npcMi ? .32 : .24) && (npcMi || s.yol?.length))) {
    if (npcMi) s.yol = yolBul(s.x, s.z, hx, hz, true);
    else { const yol = rotaBul(s.x, s.z, hx, hz); s.rota = yol && [{ x: s.x, z: s.z }, ...yol]; s.yol = yol && yol.slice(); } // s.rota: çizim için tam rota
    s.yolH = { x: hx, z: hz }; s.yolT = .25; s.takildi = 0;
  }
  if (!s.yol || !s.yol.length) return null;
  while (s.yol.length > 1) {
    const d = Math.hypot(s.yol[0].x - s.x, s.yol[0].z - s.z);
    // Oyuncu, arada kara varken sonraki noktaya atlamaz (köşeyi kesip kayaya dayanmasın)
    if (d >= 9 || (!npcMi && d >= 2.5 && !gorusAcik(s.x, s.z, s.yol[1].x, s.yol[1].z, 2))) break;
    s.yol.shift();
  }
  const w = s.yol[0], son = s.yol.length === 1 ? Math.hypot(w.x - s.x, w.z - s.z) : 1e9;
  // Oyuncunun gövdesi kıyıdaki varış noktasına sığmıyorsa (yarım saniyedir yaklaşamıyor) gemi orada durur; kayaya sürtünüp titremez
  let dayandi = false;
  if (!npcMi) {
    const v = s.varis;
    if (son > 18) s.varis = null;
    else if (!v || Math.hypot(v.x - w.x, v.z - w.z) > 6 || son < v.en - .3) s.varis = { x: w.x, z: w.z, en: son, t: 0 };
    else dayandi = (v.t += dt) > .5 && adaya(w.x, w.z, 16);
  }
  if (son < 4 || dayandi) { s.yol = []; if (dayandi) { s.yolH = { x: hx, z: hz }; s.takildi = 0; } return null; }
  return w;
}
// NPC gövde ölçeğine göre ada kıyı tamponu (gemi pruva/kıç/yelkeni adaya asla değmez!)
export function npcKaraPay(s) {
  return Math.max(11.5, Math.round(10.5 * (s?.gemiOlcek || 1)));
}
// Ada siluetine yaklaşan veya içine düşen gemiyi en yakın açık suya çıkarır.
// dt verilirse (oyun içi) gemi ışınlanmaz: CIKIS_HIZ ile birkaç tikte yumuşakça itilir, pruvası değişmez.
// dt verilmezse (doğuş yerleşimi) eski anlık yerleştirme yapılır.
const CIKIS_HIZ = 14; // m/sn
export function karadanCikar(s, minPay = 14, zorla = false, dt = 0) {
  if (dt > 0 && s.cikis) {
    const dx = s.cikis.x - s.x, dz = s.cikis.z - s.z, d = Math.hypot(dx, dz), adim = CIKIS_HIZ * dt;
    if (d > 120) { s.cikis = null; } // dirilme/ışınlanma sonrası bayat hedef
    else if (d <= adim) { s.x = s.cikis.x; s.z = s.cikis.z; s.cikis = null; return true; }
    else { s.x += dx / d * adim; s.z += dz / d * adim; return true; }
  }
  if (!zorla && !adaya(s.x, s.z, minPay - 3.5)) return false;
  const ox = s.x, oz = s.z;
  const sinir = HARITA_YARI - 14;
  for (let r = 6; r <= 96; r += 6) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283185;
      const nx = Math.max(-sinir, Math.min(sinir, ox + Math.cos(a) * r));
      const nz = Math.max(-sinir, Math.min(sinir, oz + Math.sin(a) * r));
      if (!adaya(nx, nz, minPay + 2)) {
        s.yol = null; s.yolH = null; s.kacis = null; s.takildi = 0;
        if (dt > 0) { s.cikis = { x: nx, z: nz }; return karadanCikar(s, minPay, zorla, dt); }
        s.x = nx; s.z = nz;
        s.h = Math.atan2(-(nz - oz), nx - ox);
        return true;
      }
    }
  }
  return false;
}
// Kıyıya sıkışan gemi için: 16 yönde hem yakın çıkışı (kaydir ile uyumlu) hem açık denizi doğrula!
export function kacisNoktasi(s, npcMi = false) {
  let en = null, enPuan = -1e9;
  const nPay = npcMi ? npcKaraPay(s) : 5;
  const yakinPay = npcMi ? Math.max(10.5, nPay - 1.5) : 4.2;
  const p1 = npcMi ? Math.max(13, nPay) : 8;
  const p2 = npcMi ? p1 + 5 : 11;
  const sinir = HARITA_YARI - 18;
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.283, c = Math.cos(a), sn = -Math.sin(a);
    // İlk 4m ve 11m adımında kaydir() takılmayacak yönleri seç!
    if (adaya(s.x + c * 4, s.z + sn * 4, yakinPay) || adaya(s.x + c * 11, s.z + sn * 11, yakinPay)) continue;
    const x1 = Math.max(-sinir, Math.min(sinir, s.x + c * 24));
    const z1 = Math.max(-sinir, Math.min(sinir, s.z + sn * 24));
    const x2 = Math.max(-sinir, Math.min(sinir, s.x + c * 44));
    const z2 = Math.max(-sinir, Math.min(sinir, s.z + sn * 44));
    if (adaya(x1, z1, p1)) continue;
    const acik = !adaya(x2, z2, p2) && gorusAcik(x1, z1, x2, z2, npcMi ? 12 : 6) ? 2.4 : 0;
    const puan = acik - Math.abs(aciFark(a - s.h)) * .32;
    if (puan > enPuan) { enPuan = puan; en = { x: acik ? x2 : x1, z: acik ? z2 : z1, t: 2.6 }; }
  }
  return en || { x: s.x - Math.cos(s.h) * 24, z: s.z + Math.sin(s.h) * 24, t: 1.8 };
}
// NPC gövdesinin pruva, pruva omuzları ve kıçından kaçı adanın içinde (merkez payı gövde boyunu karşılamaz:
// 26 m × ölçek gövdenin pruvası merkezden 13–20 m ileride, kara payı ise 11.5–16 m).
export function npcUcKara(s, x, z, h) {
  const o = s.gemiOlcek || 1, fx = Math.cos(h), fz = -Math.sin(h), yx = -fz, yz = fx;
  const pr = 13 * o, om = 7.5 * o, yan = 2.6 * o, kc = 11.5 * o;
  return (adaya(x + fx * pr, z + fz * pr, 2) ? 1 : 0)
    + (adaya(x + fx * om + yx * yan, z + fz * om + yz * yan, 1.5) ? 1 : 0)
    + (adaya(x + fx * om - yx * yan, z + fz * om - yz * yan, 1.5) ? 1 : 0)
    + (adaya(x - fx * kc, z - fz * kc, 1.5) ? 1 : 0);
}
// Niflheim Fiyordu ('cam'), Baharat Denizi ve Fırtına Kıyısı: adalar resimden geliyor ve oyuncunun merkez payı (~9 m) pruva/kıça yetmez.
// Gövde boyunca 4 nokta (× gemiOlcek) adanın içine giremez. Diğer haritalarda davranış aynı.
const GOVDE_UC = [12, 7, -7, -11];
const GOVDE_UC_DAR = [6.5, -6.5];
// Kıyı payının içine düşmüş gemi (dönüş, itme, dalga) her yönde "engel" görüp kilitlenmesin: kıyıdan uzaklaştıran adım serbesttir.
const kiyiyaSokulur = (x0, z0, x, z) => !karaFn?.mesafe || karaFn.mesafe(x, z) < karaFn.mesafe(x0, z0);
// (x, z)'ye adım, karadaki bir uca doğru ilerletiyorsa engeldir (pruva karadaysa ileri, kıç karadaysa geri gidilemez).
const govdeGirer = (s, x, z) => {
  const o = s.gemiOlcek || 1, fx = Math.cos(s.h), fz = -Math.sin(s.h);
  const ilerleme = (x - s.x) * fx + (z - s.z) * fz;
  const uclar = (s.durT || 0) > 1.1 ? GOVDE_UC_DAR : GOVDE_UC;
  return uclar.some(u => ilerleme * u > 0 && adaya(x + fx * u * o, z + fz * u * o, 2.5) && kiyiyaSokulur(s.x + fx * u * o, s.z + fz * u * o, x + fx * u * o, z + fz * u * o));
};
// Yerinde dönerken pruva/kıç kıyıya girerse gemiyi yumuşakça dışarı kaydır (ışınlama yok).
function govdeItKaradan(s, dt) {
  const o = s.gemiOlcek || 1, fx = Math.cos(s.h), fz = -Math.sin(s.h);
  let it = 0;
  for (const u of GOVDE_UC) if (adaya(s.x + fx * u * o, s.z + fz * u * o, 2.5)) it -= Math.sign(u);
  if (!it) return;
  const nx = s.x + fx * Math.sign(it) * GOVDE_IT_HIZ * dt, nz = s.z + fz * Math.sign(it) * GOVDE_IT_HIZ * dt;
  if (!adaya(nx, nz, 1.2)) { s.x = nx; s.z = nz; }
}
const GOVDE_IT_HIZ = 10; // m/sn
// Kıyıya sürtünce durmak yerine çapraz/eğik ada kıyıları boyunca pürüzsüz kayar!
const KAYDIR_ACILAR = [0.6, -0.6, 1.1, -1.1, 1.5, -1.5, 2.1, -2.1];
// dt: çağıranın adım süresi. Sürtünme ve takılma sayacı kare hızından bağımsızdır
// (eskiden 144 FPS istemci, 20 Hz sunucudan 7 kat sert frenleyip konumu ayrıştırıyordu). Varsayılan = sunucu tiki.
export function kaydir(s, nx, nz, npcMi = false, dt = 0.05) {
  const pay = npcMi
    ? Math.max(10.5, (s.durT || 0) > 1.5 ? npcKaraPay(s) - 1.8 : npcKaraPay(s))
    : ((s.durT || 0) > 2.5 ? 1.2 : (s.durT || 0) > 1.0 ? 2.8 : 4.6);
  // NPC: gövde uçlarından karaya giren sayısı artmamalı (zaten girmişse çıkışa izin verir)
  const govdeli = !npcMi && (aktifHaritaId === 'cam' || aktifHaritaId === 'baharat' || aktifHaritaId === 'karayip' || aktifHaritaId === 'endulus' || aktifHaritaId === 'avustralya' || aktifHaritaId === 'misir' || aktifHaritaId === 'japonya' || aktifHaritaId === 'afrika' || aktifHaritaId === 'sibirya' || aktifHaritaId === 'kanada' || aktifHaritaId === 'muson' || aktifHaritaId === 'cin' || aktifHaritaId === 'map2' || aktifHaritaId === 'map1');
  const ucSimdi = npcMi ? npcUcKara(s, s.x, s.z, s.h) : 0;
  const merkezEngel = (x, z) => adaya(x, z, pay) && kiyiyaSokulur(s.x, s.z, x, z);
  const engel = npcMi
    ? (x, z) => merkezEngel(x, z) || npcUcKara(s, x, z, s.h) > ucSimdi
    : govdeli ? (x, z) => merkezEngel(x, z) || govdeGirer(s, x, z)
    : merkezEngel;
  if (!engel(nx, nz)) { s.takildi = 0; return [nx, nz]; }
  const dx = nx - s.x, dz = nz - s.z;
  const adim = Math.hypot(dx, dz);
  const ax = !engel(nx, s.z), az = !engel(s.x, nz);
  const tk = dt * 20; // sunucu tikine göre üs
  s.takildi = (s.takildi || 0) + dt / 1.5;
  if (ax && (!az || Math.abs(dx) >= Math.abs(dz))) { s.v *= Math.pow(.94, tk); return [nx, s.z]; }
  if (az) { s.v *= Math.pow(.94, tk); return [s.x, nz]; }
  // Çapraz/kavisli kıyılarda eksen kayması yetmezse ±35°/±63°/±86° teğet kayma dene
  if (adim > 0.02) {
    const bazAci = Math.atan2(dz, dx);
    const kayAdim = adim * 0.85;
    for (let k = 0; k < KAYDIR_ACILAR.length; k++) {
      const a = bazAci + KAYDIR_ACILAR[k];
      const tx = s.x + Math.cos(a) * kayAdim;
      const tz = s.z + Math.sin(a) * kayAdim;
      if (!engel(tx, tz)) {
        s.v *= Math.pow(.92, tk);
        return [tx, tz];
      }
    }
  }
  s.v *= Math.pow(.84, tk);
  return [s.x, s.z];
}
export const karada = (x, z, pay = 0) => adaya(x, z, pay);
export const kiyiMesafe = (x, z) => karaFn?.mesafe ? karaFn.mesafe(x, z) : 64; // kıyıya uzaklık (m)
const adaya = (x, z, pay) => (karaFn ? karaFn(x, z, pay) : ADALAR.some(([ix, iz, r]) => Math.hypot(x - ix, z - iz) < r + pay)) || duvara(x, z, Math.min(pay, 2.5));
const aciFark = a => Math.atan2(Math.sin(a), Math.cos(a));
export const NPC_HIZ_C = 1.45475;

export function yeniGemi(o = {}) {
  const maxHp = o.maxHp || 165;
  return Object.assign({
    x: 0, z: 0, h: 0, v: 0, turn: 0, open: .4, roll: 0,
    recoilRoll: 0, recoilRollV: 0, recoilPitch: 0, recoilPitchV: 0,
    hp: maxHp, maxHp, zirh: 0, dead: 0, sh: 0, shCd: 0, wt: 0, cd: 0, fitil: 0,
    siperKalan: 0, siperDepo: 0, siperDepoSure: 0, siperTetiklendi: false,
    solCd: 0, ortaCd: 0, sagCd: 0,
    kiyametCd: 0, abisCd: 0, gazapCd: 0, sarapnelCd: 0,
    kiyametSayac: 0, abisSayac: 0, harVurus: 0, harOran: 0, harEsik: 400, harSonAtisSure: 99,
    tamir: 0, tamirCd: 0,
    hizSure: 0, hizCd: 0, zipkinCd: 0, ficiCd: 0,
    yavasSure: 0, yanmaSure: 0, yanmaTik: 0,
    sonHasarSure: 99, sonAtisSure: 99,
    bossCanCalmaSure: 0, bossCanCalmaEsik: 3, bossFazTetik: 0,
    sonBordaYan: 0, sonBordaSure: 0,
    gazapIstif: 0, gazapSure: 0,
    sonSancakSure: 0, sonSancakCd: 0,
    kanliGuverteSure: 0, kanliGuverteCd: 0,
    firtinaSure: 0, firtinaCd: 0, firtinaVurus: 0, firtinaPencere: 0, firtinaSonSid: 0,
    volkanCd: 0, volkanHedef: '', volkanYonMask: 0, volkanSayac: 0, volkanPencere: 0, volkanSonSid: 0,
    gazapSonSid: 0,
    armadaSayac: 0, armadaHazir: false, armadaCd: 0,
    fermanIstif: 0, fermanHedef: '', fermanIsaretSure: 0,
    sk: null,
    hasarCarpan: 1, dolumCarpan: 1, hizYuzde: 0, donusYuzde: 0,
    gemiHizEk: 0, gemiDonusEk: 0, gemiHasarC: 1, filoHasarC: 1, gemiMenzilEk: 0, gemiOlcek: 1,
    guverteHizEk: 0, guverteHasarEngel: 0,
    zipkinGuc: 20, zipkinMenzil: 88, zipkinDolumC: 1, zipkinKritik: 5, zipkinZirhDelme: 0,
    bordaStat: null,
    saldiriSure: 0, tip: 'korsan', muhimmat: 'demir', barutAktif: false
  }, o);
}

// Oyunun toplam seviye tavanı: her seviye 1 Kaptan Geliştirme puanı verir (maks 15 seviye).
export const OYUN_MAX_SEVIYE = 15;

// Bir sonraki seviye için gereken XP: her seviyede büyüyen eğri (190 → 17.200, toplam ~75.000).
// Santorini'nin görevleri ve o görevlerde batan gemiler Sv.8'e getirir; sonra her harita yaklaşık bir seviye, Sv.15 yedinci haritada.
export const seviyeGerek = lvl => {
  const n = Math.max(1, Math.floor(Number(lvl) || 1));
  return Math.round((180 + 12 * Math.pow(n, 2.75)) / 10) * 10;
};
// Unvanlar bütün yolculuğa yayılır: ilk ikisi hızlı gelir, sonuncusu azami seviyenin ödülüdür
const RUTBELER = [[1, 'Miço'], [2, 'Denizci'], [3, 'Topçu Başı'], [5, 'Reis'], [7, 'Kaptan'], [9, 'Kıdemli Kaptan'], [11, 'Korsan Beyi'], [13, 'Filo Amirali'], [15, 'Efsane Amiral']];
export const rutbeAdi = lvl => RUTBELER.findLast(r => lvl >= r[0])?.[1] || RUTBELER[0][1];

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
  const sk = s.sk;
  const hizBonus = s.hizSure > 0 ? AYAR.hizCarpan : 1;
  const catismada = (s.sonHasarSure ?? 99) < 5 || (s.sonAtisSure ?? 99) < 5;
  const savasDisiEk = (sk?.savasDisiHiz && (s.sonHasarSure ?? 99) >= 6 && (s.sonAtisSure ?? 99) >= 6) ? sk.savasDisiHiz : 0;
  const catismaHiz = catismada ? (sk?.catismaHizEk || 0) : 0;
  const catismaDonus = catismada ? (sk?.catismaDonusEk || 0) : 0;
  const firtinaHiz = (s.firtinaSure || 0) > 0 ? 24 : 0;
  const fermanHiz = (sk?.muhur === 'IV-6' && (s.fermanIstif || 0) > 0) ? s.fermanIstif * 1.5 : 0;
  let kiyiDonus = 0;
  if (sk?.kiyiDonus > 0) {
    for (let i = 0; i < ADALAR.length; i++) {
      const a = ADALAR[i];
      if (Math.hypot(s.x - a[0], s.z - a[1]) <= a[2] + 38) { kiyiDonus = sk.kiyiDonus; break; }
    }
  }
  const ozel = s.oz;
  const yelkenBonus = Math.max(0.55, 1 + ((s.hizYuzde || 0) + (s.gemiHizEk || 0) + (s.guverteHizEk || 0) + (ozel?.hizYuzde || 0) + savasDisiEk + catismaHiz + firtinaHiz + fermanHiz) / 100);
  const donusBonus = Math.max(0.55, 1 + ((s.donusYuzde || 0) + (s.gemiDonusEk || 0) + (sk?.donusYuzde || 0) + (ozel?.donusYuzde || 0) + catismaDonus + (s.hizSure > 0 ? (sk?.hizDonusEk || 0) : 0) + ((s.firtinaSure || 0) > 0 ? 30 : 0) + kiyiDonus) / 100);
  const yavas = s.yavasSure > 0 ? .68 : 1;
  const kargoC = Math.max(0.5, Math.min(1, Number(s.kargoHizC) || 1));
  const baskinda = !!s.baskinda;
  const bh = baskinda ? bogulmusHareketCarpani(s.baskinT || 0) : null;
  const MAX = AYAR.azamiHiz * canHizCarpani(s.hp, s.maxHp) * yelkenBonus * hizBonus * yavas * kargoC * (bh ? bh.hizC : 1) * (s.avHizC || 1); // avHizC: balık avında yavaş seyir (1'i geçmez)
  const frenIvme = baskinda ? Math.max(MAX * 3, 24) : MAX * 3;
  // Baskında oyuncu izole Abis Denizi'ne çekilir: ada çarpışması, kıyı itmesi ve liman kilidi devre dışıdır
  if (s.cikis && !adaya(s.x, s.z, 4.1)) s.cikis = null; // gemi suya çıktı: itme biter, seyrine karşı çekmez
  if (!baskinda && s.hp > 0 && (s.cikis || adaya(s.x, s.z, .6))) karadanCikar(s, 4.1, false, dt);
  if (!baskinda && s.kacis) {
    s.kacis.t -= dt;
    if (s.kacis.t <= 0 || !hedef0 || Math.hypot(s.kacis.x - s.x, s.kacis.z - s.z) < 8) s.kacis = null;
  }
  const hedef = hedef0 && s.hp > 0
    ? (baskinda ? (s.yolH = null, hedef0) : s.kacis ? s.kacis : yolTakip(s, hedef0.x, hedef0.z, dt))
    : (s.yolH = null, s.kacis = null, null);
  const go = !!hedef && s.hp > 0 && (!bh || bh.hizC > 0);
  if (go) {
    const dx = hedef.x - s.x, dz = hedef.z - s.z; let tr = 0, hedefHiz = MAX;
    if (dx * dx + dz * dz > 16) {
      const da = aciFark(Math.atan2(-dz, dx) - s.h);
      const lim = (1.1 + .9 * Math.min(1, s.v / 5)) * AYAR.donus * donusBonus * (bh ? bh.donusC : 1) * dt;
      tr = Math.max(-lim, Math.min(lim, da));
      hedefHiz = MAX * (baskinda ? 1 : Math.max(.3, 1 - Math.abs(da) / Math.PI * 1.4));
    }
    s.h += tr;
    const tYum = 1 - Math.exp(-6.5 * dt);
    s.turn += (tr / Math.max(0.004, dt) - s.turn) * tYum;
    s.v += Math.max(-frenIvme * dt, Math.min(MAX * 4 * dt, hedefHiz - s.v));
  } else { s.v = Math.max(0, s.v - frenIvme * dt); s.turn *= Math.exp(-3.4 * dt); }
  if (baskinda && s.v > MAX) s.v = Math.max(MAX, s.v - frenIvme * dt);
  s.open += ((go ? 1 : s.v > 1.5 ? .55 : .4) - s.open) * Math.min(1, dt * 1.6);
  if (baskinda) {
    s.x = Math.max(-HARITA_YARI, Math.min(HARITA_YARI, s.x + Math.cos(s.h) * s.v * dt));
    s.z = Math.max(-HARITA_YARI, Math.min(HARITA_YARI, s.z - Math.sin(s.h) * s.v * dt));
    s.limanSavasta = false;
    s.durT = 0; s.capaX = s.x; s.capaZ = s.z;
    return;
  }
  const limanDisinda = !limanYakinMi(s.x, s.z);
  const [nx, nz] = kaydir(s, s.x + Math.cos(s.h) * s.v * dt, s.z - Math.sin(s.h) * s.v * dt, false, dt);
  s.x = Math.max(-HARITA_YARI, Math.min(HARITA_YARI, nx));
  s.z = Math.max(-HARITA_YARI, Math.min(HARITA_YARI, nz));
  if ((aktifHaritaId === 'cam' || aktifHaritaId === 'baharat' || aktifHaritaId === 'karayip' || aktifHaritaId === 'endulus' || aktifHaritaId === 'avustralya' || aktifHaritaId === 'misir' || aktifHaritaId === 'japonya' || aktifHaritaId === 'afrika' || aktifHaritaId === 'sibirya' || aktifHaritaId === 'kanada' || aktifHaritaId === 'muson' || aktifHaritaId === 'cin' || aktifHaritaId === 'map2' || aktifHaritaId === 'map1') && s.hp > 0) govdeItKaradan(s, dt);
  // Limana savaşarak giren gemi işaretlenir; işaret çatışma bitince (15 sn) ya da limandan çıkınca silinir
  s.limanSavasta = (limanDisinda || !!s.limanSavasta) && s.hp > 0 && limanKilitSn(s) > 0 && limanYakinMi(s.x, s.z);
  // Sıkışma, gerçek ilerlemeden ölçülür: kıyı sınırında ileri-geri titreyen gemi her karede kımıldar ama yol almaz
  if (go && Math.hypot(s.x - s.capaX, s.z - s.capaZ) <= 1.2) s.durT = (s.durT || 0) + dt;
  else { s.durT = 0; s.capaX = s.x; s.capaZ = s.z; }
  if (s.durT > 0.65 && go) { s.yolH = null; s.yolT = 0; }
  if (s.durT > 1.15 && go && !s.kacis) {
    const k = kacisNoktasi(s, false);
    if (k) { k.t = 0.85; s.kacis = k; s.durT = 0.4; }
  }
}

export function kalkanAdim(s, dt) {
  if (s.shCd > 0) s.shCd = Math.max(0, s.shCd - dt);
  if (s.sh > 0) {
    s.sh = Math.max(0, s.sh - dt);
    if (s.sh <= 0) s.siperTetiklendi = false;
  }
  if (s.siperKalan > 0) s.siperKalan = Math.max(0, s.siperKalan - dt);
  if (s.siperDepoSure > 0) {
    s.siperDepoSure = Math.max(0, s.siperDepoSure - dt);
    if (s.siperDepoSure <= 0) s.siperDepo = 0;
  }
  if (s.solCd > 0) s.solCd = s.solCd > dt + 1e-6 ? s.solCd - dt : 0;
  if (s.ortaCd > 0) s.ortaCd = s.ortaCd > dt + 1e-6 ? s.ortaCd - dt : 0;
  if (s.sagCd > 0) s.sagCd = s.sagCd > dt + 1e-6 ? s.sagCd - dt : 0;
  if (s.kiyametCd > 0) s.kiyametCd = s.kiyametCd > dt + 1e-6 ? s.kiyametCd - dt : 0;
  if (s.abisCd > 0) s.abisCd = s.abisCd > dt + 1e-6 ? s.abisCd - dt : 0;
  if (s.gazapCd > 0) s.gazapCd = s.gazapCd > dt + 1e-6 ? s.gazapCd - dt : 0;
  if (s.sarapnelCd > 0) s.sarapnelCd = s.sarapnelCd > dt + 1e-6 ? s.sarapnelCd - dt : 0;
  // Kızıl Har Topu: 30 sn saldırı olmazsa Har Barı yumuşakça boşalır
  s.harSonAtisSure = Math.min(99, (s.harSonAtisSure ?? 99) + dt);
  if (s.harSonAtisSure >= 30 && (s.harVurus || 0) > 0) {
    const esik = Math.max(100, s.harEsik || 400);
    s.harVurus = Math.max(0, s.harVurus - esik * 0.14 * dt);
    s.harOran = +(Math.min(1, s.harVurus / esik)).toFixed(3);
  }
  if (s.tamirCd > 0) s.tamirCd = Math.max(0, s.tamirCd - dt);
  if (s.hizCd > 0) s.hizCd = Math.max(0, s.hizCd - dt);
  if (s.hizSure > 0) s.hizSure = Math.max(0, s.hizSure - dt);
  if (s.zipkinCd > 0) s.zipkinCd = Math.max(0, s.zipkinCd - dt);
  if (s.ficiCd > 0) s.ficiCd = Math.max(0, s.ficiCd - dt);
  if (s.yavasSure > 0) s.yavasSure = Math.max(0, s.yavasSure - dt);

  // Kaptanlık Kodeksi süre & istif sayaçları (Zero-GC)
  s.sonHasarSure = Math.min(99, (s.sonHasarSure ?? 99) + dt);
  s.sonAtisSure = Math.min(99, (s.sonAtisSure ?? 99) + dt);
  if (s.sonBordaSure > 0) { s.sonBordaSure = Math.max(0, s.sonBordaSure - dt); if (s.sonBordaSure <= 0) s.sonBordaYan = 0; }
  if (s.gazapSure > 0) { s.gazapSure = Math.max(0, s.gazapSure - dt); if (s.gazapSure <= 0) s.gazapIstif = 0; }
  if (s.sonSancakSure > 0) s.sonSancakSure = Math.max(0, s.sonSancakSure - dt);
  if (s.sonSancakCd > 0) s.sonSancakCd = Math.max(0, s.sonSancakCd - dt);
  if (s.kanliGuverteSure > 0) s.kanliGuverteSure = Math.max(0, s.kanliGuverteSure - dt);
  if (s.kanliGuverteCd > 0) s.kanliGuverteCd = Math.max(0, s.kanliGuverteCd - dt);
  if (s.firtinaSure > 0) s.firtinaSure = Math.max(0, s.firtinaSure - dt);
  if (s.firtinaCd > 0) s.firtinaCd = Math.max(0, s.firtinaCd - dt);
  if (s.firtinaPencere > 0) { s.firtinaPencere = Math.max(0, s.firtinaPencere - dt); if (s.firtinaPencere <= 0) s.firtinaVurus = 0; }
  if (s.volkanCd > 0) s.volkanCd = Math.max(0, s.volkanCd - dt);
  if (s.volkanPencere > 0) { s.volkanPencere = Math.max(0, s.volkanPencere - dt); if (s.volkanPencere <= 0) { s.volkanYonMask = 0; s.volkanSayac = 0; s.volkanHedef = ''; } }
  if (s.armadaCd > 0) s.armadaCd = Math.max(0, s.armadaCd - dt);
  if (s.fermanIsaretSure > 0) { s.fermanIsaretSure = Math.max(0, s.fermanIsaretSure - dt); if (s.fermanIsaretSure <= 0) s.fermanHedef = ''; }
  if (s.sk?.muhur === 'III-6' && s.hp > 0) {
    const catismada = s.sonHasarSure < 5 || s.sonAtisSure < 5;
    if (catismada && s.armadaCd <= 0) {
      s.armadaSayac = Math.min(4, (s.armadaSayac || 0) + dt);
      if (s.armadaSayac >= 4) s.armadaHazir = true;
    } else if (!catismada) {
      s.armadaSayac = Math.max(0, (s.armadaSayac || 0) - dt * 0.5);
      if (s.armadaSayac < 4) s.armadaHazir = false;
    }
  } else {
    s.armadaSayac = 0; s.armadaHazir = false;
  }

  // Kor Güllesi yanması: can götürmez (dönüş hep 0), sürdükçe tamir çalışmaz
  s.yanmaSure = Math.max(0, (s.yanmaSure || 0) - dt); s.yanmaTik = 0;

  // 8: Sürekli Kalafat Tamiri — Can %100 dolana kadar kesintisiz tamir eder; hasar alınca, ateş edince veya tekrar basınca durur.
  if (s.tamir > 0 && s.hp > 0 && !(s.yanmaSure > 0)) {
    const maxHp = s.maxHp || 165;
    if (s.hp >= maxHp) {
      s.tamir = 0; s.tamirTik = 0;
    } else {
      s.tamirTik = (s.tamirTik || 0) + dt;
      const aralik = AYAR.tamirTikAralik || 1.0;
      const tamirC = Math.max(0.25, 1 + (s.oz?.tamirYuzde || 0) / 100 + (s.sk?.tamirHizOran || s.sk?.catismaTamirKoruma || 0));
      while (s.tamirTik >= aralik && s.hp > 0 && s.hp < maxHp) {
        s.tamirTik -= aralik;
        const miktar = Math.max(1, Math.round(maxHp * (AYAR.tamirTikOran || 0.10) * tamirC));
        s.hp = Math.min(maxHp, s.hp + miktar);
      }
      if (s.hp >= maxHp) { s.tamir = 0; s.tamirTik = 0; }
    }
  } else { s.tamir = 0; s.tamirTik = 0; }
  return 0;
}
export function tamirKapat(s) {
  if (!s || !(s.tamir > 0)) return false;
  s.tamir = 0;
  s.tamirTik = 0;
  return true;
}
export function tamirAc(s) {
  if (!s || s.hp <= 0) return false;
  if (s.tamir > 0) { s.tamir = 0; s.tamirTik = 0; return false; }
  if (s.hp >= (s.maxHp || 165)) return false;
  if (s.yanmaSure > 0) return false; // Kor Güllesi: yangın sönmeden tamir açılmaz
  s.tamir = 1;
  s.tamirTik = 0;
  s.tamirCd = 0;
  return true;
}
export function hizAc(s) {
  if (s.hp > 0 && s.hizCd <= 0) {
    s.hizSure = AYAR.hizSure;
    s.hizCd = Math.max(8, AYAR.hizBekleme - (s.sk?.hizCdAzalt || 0));
    return true;
  }
  return false;
}
// Liman güvenli bölgesine girildiğinde gemi otomatik olarak tamir olur ve yangın söner.
export function limanTamirAdim(s, dt) {
  const maxHp = s.maxHp || 100;
  if (limanda(s.x, s.z) && !s.limanSavasta) {
    s.yanmaSure = 0;
    s.yanmaTik = 0;
    s.firtinaYuk = null;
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
  return { x: s.x - Math.cos(s.h) * 8.5, z: s.z + Math.sin(s.h) * 8.5, omur: AYAR.ficiOmur, hazir: s.sk?.ficiHazirSure ?? 1.0, sahip: 'p' };
}
// Hedef geminin hangi bordasında? 1 = sağ (sancak), -1 = sol (iskele). Gemi doğuya (h=0) bakarken sağı +z'dir.
export const bordaYonu = (s, x, z) => Math.sign((x - s.x) * Math.sin(s.h) + (z - s.z) * Math.cos(s.h)) || 1;
// Manevra bazlı kaçınma yüzdesi: %0 ile %20 (Alacakaranlık Dümeni ile %29'a kadar).
export function manevraKacinmaYuzde(hedef, rnd = Math.random) {
  if (!hedef) return 0;
  const hizOran = Math.min(1, Math.abs(hedef.v || 0) / Math.max(1, AYAR.azamiHiz));
  const donusOran = Math.min(1, Math.abs(hedef.turn || 0) / 0.85);
  const manevra = Math.min(1, hizOran * 0.65 + donusOran * 0.35);
  if (manevra < 0.03) return 0;
  const tavan = Math.min(38, (hedef.sk?.kacinmaTavan || 20) + (hedef.oz?.kacinmaEk || 0));
  return Math.min(tavan, Math.max(0, manevra * (rnd() * tavan)));
}

// Hasarlı gemi isabet kaybı: can %50'nin altına inince 5 kademede (%50/%40/%30/%20/%10 altı) %5'er, en fazla %25 düşer.
// Oyuncu, NPC ve boss için aynı kural; çarpan olarak etkin isabete (çekirdek hasar oranına) uygulanır.
export function hasarIsabetC(s) {
  const mx = s?.maxHp || 0;
  if (!mx || !(s.hp > 0)) return 1;
  const can = s.hp / mx;
  if (can >= .5) return 1;
  const kademe = Math.min(5, Math.max(1, Math.ceil((.5 - can) / .1 - 1e-9)));
  return 1 - kademe * .05;
}
// Görsel ıska: isabet kaybı oranında bazı gülleler hedefin yanına suya düşer (hasarları isabet eden güllelere aktarılır, toplam değişmez)
export function hasarIskaSay(s, adet, rnd = Math.random) {
  const c = hasarIsabetC(s);
  if (c >= 1 || adet <= 1) return 0;
  const p = (1 - c) * 1.6;
  let n = 0;
  for (let i = 1; i < adet; i++) if (rnd() < p) n++;
  return Math.min(adet - 1, n);
}

// Etkin isabet (çekirdek hasar oranı): sabit duruyorsa +%8 + I-4 yeteneği + kaptan/kart isabeti - hedef manevra kaçınması - rakip isabet düşürme
export function sabitAtisIsabet(bazIsabet = 65, atici = null, hedef = null, rnd = Math.random) {
  const sabit = atici && Math.abs(atici.v || 0) < 1.2;
  const skEk = (atici?.sk?.topIsabetEk || 0) + (atici?.oz?.topIsabetEk || 0);
  const kacinma = hedef ? manevraKacinmaYuzde(hedef, rnd) : 0;
  const rakipDusur = Math.min(6, hedef?.oz?.rakipIsabetDusur || 0);
  return Math.max(25, Math.min(100, (bazIsabet ?? 65) + skEk + (sabit ? 8 : 0) - kacinma - rakipDusur)) * hasarIsabetC(atici);
}

// ============================================================================
// V1 ARŞİVLİ ATIŞ MEKANİĞİ: Q (Sol Borda) / W (Ön Pruva) / E (Sağ Borda)
// İleride V1 moduna geri dönüldüğünde birebir çalışmaya devam eder!
// ============================================================================
export function bordaAtisV1(s, yan, tx, tz, rnd = Math.random, sid = 0, muhimmat = 'demir', kilitli = false, hedefGemi = null) {
  if (s.hp <= 0) return { hata: 'batik' };
  const muh = gecerliGulle(muhimmat);
  const cd = yan < 0 ? 'solCd' : yan > 0 ? 'sagCd' : 'ortaCd';
  if (s[cd] > 0) return { hata: 'dolmadi', kalan: s[cd] };
  if (yan !== 0 && bordaYonu(s, tx, tz) !== yan) return { hata: 'yanlisBorda' };
  if (yan === 0) {
    const hedefAci = Math.atan2(-(tz - s.z), tx - s.x);
    if (Math.abs(aciFark(hedefAci - s.h)) > 1.32) return { hata: 'pruvaDisi' };
  }

  const bs = s.bordaStat ? (yan < 0 ? s.bordaStat.sol : yan > 0 ? s.bordaStat.sag : s.bordaStat.on) : null;
  const bordaAd = yan < 0 ? 'Sol' : yan > 0 ? 'Sağ' : 'Ön';
  if (bs && bs.adet <= 0) return { hata: 'topYok', borda: bordaAd };

  const sk = s.sk;
  const oz = s.oz;
  const pusuAktif = !!(sk?.pusuMenzil > 0 && (s.sonAtisSure ?? 99) >= 8);
  const menzil = Math.min(MAX_TOP_MENZIL, (bs ? bs.menzil : AYAR.menzilMax) + (s.gemiMenzilEk || 0) + (oz?.menzilEk || 0) + (pusuAktif ? sk.pusuMenzil : 0));
  let dx = tx - s.x, dz = tz - s.z; const d = Math.hypot(dx, dz) || 1;
  if (kilitli && d > menzil + 3) {
    return { hata: 'menzilDisi', mesafe: Math.round(d), menzil, borda: bordaAd };
  }
  const yakinMenzil = optimumMenzildeMi(d, menzil);
  if (d > menzil) { tx = s.x + dx / d * menzil; tz = s.z + dz / d * menzil; }

  // Kaptanlık Kodeksi saldırı çarpanları
  const ikizAktif = !!(yan !== 0 && sk?.ikizBordaHasar > 0 && s.sonBordaYan === -yan && (s.sonBordaSure || 0) > 0);
  const ikizC = ikizAktif ? (1 + sk.ikizBordaHasar) : 1;
  const fermanC = (sk?.muhur === 'IV-6' && (s.fermanIstif || 0) > 0) ? (1 + s.fermanIstif * 0.02) : 1;
  const gazapKrit = (sk?.gazapKritikBasi || 0) * (s.gazapIstif || 0);
  const pusuKrit = pusuAktif ? (sk?.pusuKritik || 0) : 0;
  const yakinKritikHasarC = yakinMenzil ? (1.12 + (sk?.yakinKritikEk || 0)) : 1.0;

  // Kusursuz Siper yansıtması & Ölümsüz Armada hazır darbesi (salvo başına tek sefer!)
  let ekSalvoHasar = 0;
  if ((s.siperDepo || 0) > 0 && (s.siperDepoSure || 0) > 0) {
    ekSalvoHasar += Math.min(35, s.siperDepo);
    s.siperDepo = 0;
    s.siperDepoSure = 0;
  }
  let armadaTetik = false;
  if (s.armadaHazir && sk?.muhur === 'III-6') {
    armadaTetik = true;
    s.armadaHazir = false;
    s.armadaSayac = 0;
    s.armadaCd = 10;
  }

  const barutlu = !!s.barutAktif;
  const barutC = barutlu ? (AYAR.barutHasarC || 1.06) : 1;
  const ozHasarC = Math.max(0.5, 1 + (oz?.hasarYuzde || 0) / 100);
  const muhCarpan = (s.gemiHasarC || 1) * (s.filoHasarC || 1) * ikizC * fermanC * barutC * ozHasarC;
  const agir = yan === 0;
  const ozDolumC = Math.max(0.75, 1 - (oz?.dolumYuzde || 0) / 100);
  const dolumMod = (yan !== 0 ? (1 - (sk?.dolumAzalt || 0)) : 1) * ozDolumC;
  s.sonAtisSure = 0;
  s.tamir = 0; s.tamirTik = 0;
  if (yan !== 0) { s.sonBordaYan = yan; s.sonBordaSure = 4.5; }

  const topAdet = bs ? bs.adet : 4;
  const tasarrufSans = (sk?.gulleTasarruf || 0) + (oz?.gulleTasarruf || 0) / 100;
  const tasarruf = tasarrufSans > 0 && rnd() < tasarrufSans;
  const gulleTuketim = tasarruf ? 0 : topAdet;
  const barutTuketim = barutlu ? gulleTuketim : 0;

  if (bs) {
    const ozDolumSn = (oz?.dolumMs || 0) / 1000;
    s[cd] = +Math.max(MIN_TOP_DOLUM_SN, bs.dolum * 0.75, bs.dolum * dolumMod - ozDolumSn).toFixed(3);
    const dusukCanAktif = (s.kanliGuverteSure || 0) > 0;
    const skCanCalma = dusukCanAktif ? (sk?.canCalmaDusukCan || 0) : (sk?.canCalma || 0);
    const toplamCanCalma = Math.min(20, (bs.canCalma || 0) + skCanCalma);
    const toplamZirhDelme = Math.min(MAX_ZIRH_DELME, (bs.zirhDelme || 0) + (sk?.zirhDelme || 0) + (yakinMenzil ? (sk?.optZirhDelme || 0) : 0));
    const gulleEk = ekSalvoHasar > 0 ? Math.round(ekSalvoHasar / Math.max(1, bs.gulleSayi)) : 0;
    const etkinIsabet = sabitAtisIsabet(bs.isabet ?? 80, s, hedefGemi, rnd);
    const topKritEk = Math.max(0, ((bs.kritikHasar ?? 45.0) - 45.0) / 100);
    const gulleler = salvo(s.x, s.z, s.h, tx, tz, 'p', rnd, sid, agir, 1, muh, bs.gulleSayi, {
      gulleHasar: Math.max(2, Math.round(bs.gulleHasar * (etkinIsabet / 100) * muhCarpan) + gulleEk),
      zorlaVurur: true,
      iskaSay: hasarIskaSay(s, bs.gulleSayi, rnd),
      isabet: 100,
      kritik: Math.min(MAX_KRITIK_SANS, bs.kritik + gazapKrit + pusuKrit + (oz?.kritikSans || 0)),
      kritikHasarC: yakinKritikHasarC,
      kritikHasarEk: topKritEk + (oz?.kritikHasarYuzde || 0) / 100,
      canCalma: toplamCanCalma,
      zirhDelme: toplamZirhDelme,
      infazHasar: sk?.infazHasar || 0,
      yakinMenzil,
      yan,
      armadaTetik,
      barutlu
    });
    return { gulleler, tx, tz, menzil, yakinMenzil, gulleTuketim, barutTuketim, barutlu, tasarruf, ikizAktif };
  }
  const dc = (s.dolumCarpan || 1) * dolumMod, hc = (s.hasarCarpan || 1) * muhCarpan;
  s[cd] = Math.max(MIN_TOP_DOLUM_SN, (yan < 0 ? AYAR.solBekleme : yan > 0 ? AYAR.sagBekleme : AYAR.ortaBekleme) * dc);
  const etkinIsabetYedek = sabitAtisIsabet(80, s, hedefGemi, rnd);
  return {
    gulleler: salvo(s.x, s.z, s.h, tx, tz, 'p', rnd, sid, agir, hc * (etkinIsabetYedek / 100), muh, 0, {
      zorlaVurur: true,
      isabet: 100,
      kritik: Math.min(MAX_KRITIK_SANS, 12 + gazapKrit + pusuKrit),
      kritikHasarC: yakinKritikHasarC,
      canCalma: Math.min(9, sk?.canCalma || 0),
      zirhDelme: Math.min(MAX_ZIRH_DELME, sk?.zirhDelme || 0),
      yakinMenzil,
      yan,
      armadaTetik,
      barutlu
    }),
    tx, tz, menzil, yakinMenzil, gulleTuketim, barutTuketim, barutlu, tasarruf, ikizAktif
  };
}

// ============================================================================
// V2 SEAFIGHT SPACE MEKANİĞİ:
// · Gemideki toplar kademelerine göre kendi bağımsız dolum (reload) döngüsüyle ateş eder:
//   kademeSv = 1 → Demir Top (4.0s · 60m · %50 İsabet · solCd)
//   kademeSv = 2 → Altın Top (3.0s · 80m · %65 İsabet · ortaCd)
//   kademeSv = 3 → İnci Top  (2.0s · 120m · %75 İsabet · sagCd)
// · Havada her 10 top için 1 görsel gülle gider (60 top = 6 gülle, 70 top = 7 gülle).
// · Hasar ve isabet/kaçınma salvo bazında hesaplanır; gülle yalnızca hasar çarpanı (Demir ×1.0 · Kar ×1.15) ve görsel taşıyıcıdır!
// ============================================================================
const V2_YEDEK_KADEME = {
  1: { sv: 1, ozelTip: '', ad: 'Demir Top', adet: 10, toplamHasar: 23.5, gulleSayi: 2, dolum: 5.0, menzil: 80, isabet: 54, kritik: 10.0, kritikHasar: 40.0, canCalma: 0, zirhDelme: 0 },
  2: { sv: 2, ozelTip: '', ad: 'Altın Top', adet: 0,  toplamHasar: 0,    gulleSayi: 0, dolum: 4.0, menzil: 105, isabet: 64, kritik: 15.0, kritikHasar: 40.0, canCalma: 0, zirhDelme: 0 },
  3: { sv: 3, ozelTip: '', ad: 'İnci Top',  adet: 0,  toplamHasar: 0,    gulleSayi: 0, dolum: 3.0, menzil: 150, isabet: 75, kritik: 20.0, kritikHasar: 40.0, canCalma: 0, zirhDelme: 0 },
  4: { sv: 4, ozelTip: 'kiyamet',  ad: 'Kıyamet Topu',     adet: 0, toplamHasar: 0, gulleSayi: 0, dolum: 3.0, menzil: 150, isabet: 75, kritik: 20.0, kritikHasar: 40.0, canCalma: 0, zirhDelme: 0 },
  5: { sv: 5, ozelTip: 'abis',     ad: 'Ruh Yankısı Topu', adet: 0, toplamHasar: 0, gulleSayi: 0, dolum: 3.0, menzil: 150, isabet: 75, kritik: 20.0, kritikHasar: 40.0, canCalma: 0, zirhDelme: 0 },
  6: { sv: 6, ozelTip: 'gazap',    ad: 'Kızıl Har Topu',   adet: 0, toplamHasar: 0, gulleSayi: 0, dolum: 3.0, menzil: 150, isabet: 75, kritik: 20.0, kritikHasar: 40.0, canCalma: 0, zirhDelme: 0 },
  7: { sv: 7, ozelTip: 'sarapnel', ad: 'Şarapnel Topu',    adet: 0, toplamHasar: 0, gulleSayi: 0, dolum: 3.0, menzil: 150, isabet: 75, kritik: 20.0, kritikHasar: 40.0, canCalma: 0, zirhDelme: 0 }
};

export function kademeCdAlani(kademeSv) {
  if (kademeSv === 1) return 'solCd';
  if (kademeSv === 2) return 'ortaCd';
  if (kademeSv >= 3) return 'sagCd';
  return 'solCd';
}

export function kademeGrubuAl(s, kademeSv) {
  const gr = s?.bordaStat?.gruplar;
  if (gr) {
    if (kademeSv === 1) return gr.demir;
    if (kademeSv === 2) return gr.altin;
    if (kademeSv >= 3) return gr.ana || gr.inci || V2_YEDEK_KADEME[3];
  }
  return V2_YEDEK_KADEME[kademeSv >= 3 ? 3 : kademeSv] || V2_YEDEK_KADEME[1];
}

export function gemiMaxTopMenzili(s) {
  const sk = s?.sk;
  const pusuEk = (sk?.pusuMenzil > 0 && (s?.sonAtisSure ?? 99) >= 8) ? sk.pusuMenzil : 0;
  const gr = s?.bordaStat?.gruplar;
  const baz = gr ? (gr.maxMenzil || 80) : (s?.bordaStat?.sol?.menzil || 80);
  return Math.min(MAX_TOP_MENZIL, baz + (s?.gemiMenzilEk || 0) + (s?.oz?.menzilEk || 0) + pusuEk);
}

// Ruh Yankısı Topu (+0.45 sn sonra bedava 2. hayalet yankı salvosu — 0 cephane, 0 barut!)
export function yankiSalvoUret(s, yankiBilgi, tx, tz, rnd = Math.random, sid = 0) {
  if (!s || s.hp <= 0 || !yankiBilgi) return null;
  const gulleSayi = Math.max(1, yankiBilgi.gulleSayi || 1);
  const hamHasar = Math.max(gulleSayi, Math.round((yankiBilgi.hamSalvoHasar || 10) * (yankiBilgi.oran || 0.15)));
  const parcaBaz = Math.floor(hamHasar / gulleSayi);
  const parcaArtik = hamHasar - parcaBaz * gulleSayi;
  const gorselYan = bordaYonu(s, tx, tz);
  const gulleler = salvo(s.x, s.z, s.h, tx, tz, 'p', rnd, sid, false, 1, yankiBilgi.muh || 'demir', gulleSayi, {
    gulleHasar: Math.max(1, parcaBaz),
    parcaArtik,
    sapmaHazir: true,
    zorlaVurur: true,
    iskaSay: 0,
    isabet: 100,
    kritik: yankiBilgi.kritik || 20,
    kritikHasarC: yankiBilgi.kritikHasarC || 1.0,
    kritikHasarEk: yankiBilgi.kritikHasarEk || 0,
    canCalma: yankiBilgi.canCalma || 0,
    zirhDelme: yankiBilgi.zirhDelme || 0,
    infazHasar: yankiBilgi.infazHasar || 0,
    yakinMenzil: !!yankiBilgi.yakinMenzil,
    yan: gorselYan,
    kademeSv: 5,
    ozelTip: 'abis',
    yankiAtis: true,
    barutlu: false
  });
  return {
    gulleler, tx, tz, menzil: yankiBilgi.menzil || 150, yakinMenzil: !!yankiBilgi.yakinMenzil,
    gulleTuketim: 0, barutTuketim: 0, barutlu: false, tasarruf: true,
    yan: gorselYan, kademeSv: 5, kademeAd: 'Ruh Yankısı Topu', ozelTip: 'abis', yankiAtis: true
  };
}

export function kademeSalvoAtis(s, kademeSv, tx, tz, rnd = Math.random, sid = 0, muhimmat = 'demir', kilitli = true, hedefGemi = null) {
  if (s.hp <= 0) return { hata: 'batik' };
  const rawSv = Math.floor(Number(kademeSv) || 1);
  // İnci Top + 4 Efsanevi Top aynı 3.00 sn dolum ve 150 m menzili paylaşır → tek birleşik Ana Salvo (sv = 3)!
  const sv = rawSv >= 3 ? 3 : rawSv === 2 ? 2 : 1;
  const cdAlan = kademeCdAlani(sv);
  if ((s[cdAlan] || 0) > 0) return { hata: 'dolmadi', kalan: s[cdAlan], kademeSv: sv };

  const ks = kademeGrubuAl(s, sv);
  if (!ks || ks.adet <= 0) return { hata: 'topYok', borda: ks?.ad || 'Top', kademeSv: sv };
  const gr = s?.bordaStat?.gruplar;

  const muh = gecerliGulle(muhimmat);
  const sk = s.sk;
  const oz = s.oz;
  const pusuAktif = !!(sk?.pusuMenzil > 0 && (s.sonAtisSure ?? 99) >= 8);
  const fermanAcilis = !!(sk?.muhur === 'IV-6' && (s.fermanIstif || 0) >= 5 && (s.sonAtisSure ?? 99) >= 8);
  const menzil = Math.min(MAX_TOP_MENZIL, ks.menzil + (s.gemiMenzilEk || 0) + (oz?.menzilEk || 0) + (pusuAktif ? sk.pusuMenzil : 0));

  let dx = tx - s.x, dz = tz - s.z;
  const d = Math.hypot(dx, dz) || 1;
  if (kilitli && d > menzil + 3) {
    return { hata: 'menzilDisi', mesafe: Math.round(d), menzil, borda: ks.ad, kademeSv: sv };
  }
  const yakinMenzil = optimumMenzildeMi(d, menzil);
  if (d > menzil) { tx = s.x + (dx / d) * menzil; tz = s.z + (dz / d) * menzil; }

  // Kademe bazlı dolum süresi (mutlak alt sınır MIN_TOP_DOLUM_SN = 1.80 sn!)
  const dolumMod = Math.max(0.75, 1 - (sk?.dolumAzalt || 0)) * Math.max(0.75, 1 - (oz?.dolumYuzde || 0) / 100);
  const ozDolumSn = (oz?.dolumMs || 0) / 1000;
  s[cdAlan] = +Math.max(MIN_TOP_DOLUM_SN, ks.dolum * 0.75, ks.dolum * dolumMod - ozDolumSn).toFixed(3);

  // Salvo başı Kusursuz Siper yansıtması & Ölümsüz Armada hazır darbesi
  let ekSalvoHasar = 0;
  if ((s.siperDepo || 0) > 0 && (s.siperDepoSure || 0) > 0) {
    ekSalvoHasar += Math.min(35, s.siperDepo);
    s.siperDepo = 0;
    s.siperDepoSure = 0;
  }
  let armadaTetik = false;
  if (s.armadaHazir && sk?.muhur === 'III-6') {
    armadaTetik = true;
    s.armadaHazir = false;
    s.armadaSayac = 0;
    s.armadaCd = 10;
  }

  const barutlu = !!s.barutAktif;
  const barutC = barutlu ? (AYAR.barutHasarC || 1.06) : 1;
  const fermanC = (sk?.muhur === 'IV-6' && (s.fermanIstif || 0) > 0) ? (1 + s.fermanIstif * 0.02) : 1;
  const acilisC = fermanAcilis ? 1.10 : 1;
  const gazapKrit = (sk?.gazapKritikBasi || 0) * (s.gazapIstif || 0);
  const pusuKrit = pusuAktif ? (sk?.pusuKritik || 0) : 0;
  const yakinKritikHasarC = yakinMenzil ? (1.12 + (sk?.yakinKritikEk || 0)) : 1.0;
  const ozHasarC = Math.max(0.5, 1 + (oz?.hasarYuzde || 0) / 100);
  const muhCarpan = (s.gemiHasarC || 1) * (s.filoHasarC || 1) * fermanC * acilisC * barutC * ozHasarC;
  s.sonAtisSure = 0;
  s.tamir = 0; s.tamirTik = 0;

  // İsabet çekirdek hasar yüzdesini belirler; 20m Optimum Atış Halkası içinde +%10 isabet bonusu kazanılır!
  const etkinIsabet = Math.min(100, sabitAtisIsabet(ks.isabet ?? 66, s, hedefGemi, rnd) + (yakinMenzil ? 10 : 0));
  const vuranTop = ks.adet;

  // Her 10 top için 1 görsel gülle (60 top = 6 gülle, 80 top = 8 gülle — karışık 3s toplar tek salvoda birleşir!)
  const gulleSayi = Math.max(1, ks.gulleSayi || v2GorselGulleSayisi(ks.adet));
  const tasarrufSans = (sk?.gulleTasarruf || 0) + (oz?.gulleTasarruf || 0) / 100;
  const tasarruf = tasarrufSans > 0 && rnd() < tasarrufSans;
  const gulleTuketim = tasarruf ? 0 : gulleSayi;
  const barutTuketim = barutlu ? gulleTuketim : 0;

  // III-2 Kanlı Güverte: Can %40'ın altına indiğinde 8 sn boyunca aktif olur (30 sn bekleme)
  const dusukCanAktif = (s.kanliGuverteSure || 0) > 0;
  const skCanCalma = dusukCanAktif ? (sk?.canCalmaDusukCan || 0) : (sk?.canCalma || 0);
  const toplamCanCalma = Math.min(20, (ks.canCalma || 0) + skCanCalma + (oz?.canCalma || 0));
  const toplamZirhDelme = Math.min(MAX_ZIRH_DELME, (ks.zirhDelme || 0) + (sk?.zirhDelme || 0) + (yakinMenzil ? (sk?.optZirhDelme || 0) : 0) + (oz?.zirhDelme || 0));
  const gorselYan = bordaYonu(s, tx, tz);
  const salvoVurdu = true;
  const topKritEk = Math.max(-0.15, ((ks.kritikHasar ?? 40.0) - 45.0) / 100);
  const etkinKritik = Math.min(MAX_KRITIK_SANS, ks.kritik + gazapKrit + pusuKrit + (oz?.kritikSans || 0));
  const etkinKritikHasarEk = topKritEk + (oz?.kritikHasarYuzde || 0) / 100;

  // Temel birleşik salvo hasarı (tüm 3.00 sn topları tek havuzda toplanır; her Efsanevi pasif YALNIZ kendi top payına bağımsız işler!)
  const isabetCarpan = (etkinIsabet / 100) * muhCarpan;
  const anaTemelHasar = ks.toplamHasar * isabetCarpan;
  let ekPasifHasar = 0;
  let kiyametTetik = false;
  let yankiBilgi = null;
  let harAktif = false;
  let sarapnelHedef = 0, sarapnelOran = 0, sarapnelTekOran = 0, sarapnelSalvoHasar = 0;

  if (sv === 3 && gr) {
    // 1) Kıyamet Topu Pasifi (bağımsız 4. salvo sayacı — yalnız Kıyamet toplarının hasar payına +%20..+%60!)
    if ((gr.kiyamet?.adet || 0) > 0) {
      s.kiyametSayac = ((s.kiyametSayac || 0) % 4) + 1;
      if (s.kiyametSayac === 4) {
        kiyametTetik = true;
        ekPasifHasar += (gr.kiyamet.toplamHasar * isabetCarpan) * ((gr.kiyamet.pasifDeger || 20) / 100);
      }
    }
    // 2) Ruh Yankısı Topu Pasifi (bağımsız 3. salvo sayacı — +0.45 sn sonra yalnız Ruh Yankısı topları yankılanır!)
    if ((gr.abis?.adet || 0) > 0) {
      s.abisSayac = ((s.abisSayac || 0) % 3) + 1;
      if (s.abisSayac === 3) {
        const abisHam = Math.max(1, Math.round(gr.abis.toplamHasar * isabetCarpan));
        yankiBilgi = {
          gecikmeSn: 0.45,
          oran: (gr.abis.pasifDeger || 15) / 100,
          hamSalvoHasar: abisHam,
          gulleSayi: Math.max(1, gr.abis.gulleSayi || v2GorselGulleSayisi(gr.abis.adet)),
          muh,
          menzil,
          yakinMenzil,
          kritik: etkinKritik,
          kritikHasarC: yakinKritikHasarC,
          kritikHasarEk: etkinKritikHasarEk,
          canCalma: toplamCanCalma,
          zirhDelme: toplamZirhDelme,
          infazHasar: sk?.infazHasar || 0
        };
      }
    }
    // 3) Kızıl Har Topu Pasifi (bağımsız Har Barı — yalnız Kızıl Har toplarının payına +%5..+%15 × harOran!)
    if ((gr.gazap?.adet || 0) > 0) {
      const esik = Math.max(100, gr.gazap.pasifEsik || 400);
      s.harEsik = esik;
      s.harSonAtisSure = 0;
      s.harVurus = Math.min(esik, (s.harVurus || 0) + gr.gazap.adet);
      s.harOran = +(Math.min(1, s.harVurus / esik)).toFixed(3);
      harAktif = true;
      ekPasifHasar += (gr.gazap.toplamHasar * isabetCarpan) * ((gr.gazap.pasifDeger || 5) / 100) * s.harOran;
    }
    // 4) Şarapnel Topu Pasifi (bağımsız sıçrama/düello — yalnız Şarapnel toplarının hasar payından sıçrar!)
    if ((gr.sarapnel?.adet || 0) > 0) {
      sarapnelHedef = gr.sarapnel.pasifHedef || 1;
      sarapnelOran = (gr.sarapnel.pasifDeger || 18) / 100;
      sarapnelTekOran = (gr.sarapnel.pasifTekDeger || 5) / 100;
      sarapnelSalvoHasar = Math.max(1, Math.round(gr.sarapnel.toplamHasar * isabetCarpan));
    }
  }

  const ozelTip = kiyametTetik ? 'kiyamet' : (ks.ozelTip || '');

  // ±%20 sapma payı birleşik salvo toplamına tek ve net uygulanır!
  const hamSalvoHasar = Math.max(
    gulleSayi,
    hasarSapma(anaTemelHasar + ekPasifHasar + ekSalvoHasar * barutC, rnd)
  );
  const parcaBaz = Math.floor(hamSalvoHasar / gulleSayi);
  const parcaArtik = hamSalvoHasar - parcaBaz * gulleSayi;

  const gulleler = salvo(s.x, s.z, s.h, tx, tz, 'p', rnd, sid, false, 1, muh, gulleSayi, {
    gulleHasar: Math.max(1, parcaBaz),
    parcaArtik,
    sapmaHazir: true,
    zorlaVurur: salvoVurdu,
    iskaSay: hasarIskaSay(s, gulleSayi, rnd),
    isabet: 100,
    kritik: etkinKritik,
    kritikHasarC: yakinKritikHasarC,
    kritikHasarEk: etkinKritikHasarEk,
    canCalma: toplamCanCalma,
    zirhDelme: toplamZirhDelme,
    infazHasar: sk?.infazHasar || 0,
    zirhKirma: fermanAcilis ? 5 : 0,
    yakinMenzil,
    yan: gorselYan,
    kademeSv: sv,
    ozelTip,
    kiyametTetik,
    sarapnelHedef,
    sarapnelOran,
    sarapnelTekOran,
    sarapnelSalvoHasar,
    armadaTetik,
    barutlu
  });

  return {
    gulleler, tx, tz, menzil, yakinMenzil, gulleTuketim, barutTuketim, barutlu, tasarruf,
    yan: gorselYan, kademeSv: sv, kademeAd: ks.ad, vuranTop, topAdet: ks.adet, etkinIsabet: Math.round(etkinIsabet),
    ozelTip, kiyametTetik, yankiBilgi, harAktif,
    harVurus: s.harVurus || 0, harEsik: s.harEsik || 400, harOran: s.harOran || 0
  };
}

// Aktif moda göre yönlendirici: V1 modunda klasik Q/W/E, V2 modunda en hazır top kademesini ateşler!
export function bordaAtis(s, yan, tx, tz, rnd = Math.random, sid = 0, muhimmat = 'demir', kilitli = false, hedefGemi = null) {
  if (!v2SpaceAktifMi()) {
    return bordaAtisV1(s, yan, tx, tz, rnd, sid, muhimmat, kilitli, hedefGemi);
  }
  // V2'de doğrudan kademe istendiyse (101..107) o kademeyi ateşle
  if (yan >= 101 && yan <= 107) {
    return kademeSalvoAtis(s, yan - 100, tx, tz, rnd, sid, muhimmat, kilitli, hedefGemi);
  }
  // Hazır olan en üst kademeyi (4. Kademe Özel → İnci → Altın → Demir) dene
  let sonHata = null;
  for (const sv of TUM_V2_KADEMELER) {
    const r = kademeSalvoAtis(s, sv, tx, tz, rnd, sid, muhimmat, kilitli, hedefGemi);
    if (!r.hata) return r;
    if (!sonHata || r.hata === 'menzilDisi' || (sonHata.hata === 'topYok' && r.hata !== 'topYok')) sonHata = r;
  }
  return sonHata || { hata: 'topYok', borda: 'Gemi' };
}
export function kalkanAc(s) {
  if (s.hp > 0 && s.shCd <= 0) {
    s.sh = AYAR.kalkanSure;
    s.siperKalan = AYAR.kalkanSiperPencere;
    s.siperTetiklendi = false;
    s.shCd = AYAR.kalkanBekleme;
    return true;
  }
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
    const off = agir ? (i - (n - 1) / 2) * 0.95 : (n === 1 ? 0 : (i / Math.max(1, n - 1) - .5) * Math.min(6.0, 1.35 * n) + (rnd() - .5) * .30);
    let a, l, vururMu = true;
    if (typeof stat?.zorlaVurur === 'boolean') {
      vururMu = stat.zorlaVurur;
      if (vururMu) {
        // İsabet hasar çarpanıdır; gülleler güverte içine sıkı oturur (en küçük gemide bile ıska/sekme olmaz!)
        const sl = (.38 + rr * .009) * dar, sa = (.30 + rr * .008) * dar;
        a = Math.max(-1.3, Math.min(1.3, gs(rnd) * sa));
        l = Math.max(-1.3, Math.min(1.3, gs(rnd) * sl));
      } else {
        const yonA = rnd() < .5 ? -1 : 1, yonL = rnd() < .5 ? -1 : 1;
        a = yonA * (4.8 + rnd() * 4.2);
        l = yonL * (6.2 + rnd() * 5.2);
      }
    } else if (isabetOran !== null) {
      vururMu = rnd() * 100 < isabetOran;
      if (vururMu) {
        // İsabet zarı tuttu: güverte genişliği içinde sıkı oturum → gövdeden sekme/ıska yok!
        const sl = (.38 + rr * .009) * dar, sa = (.30 + rr * .008) * dar;
        a = Math.max(-1.3, Math.min(1.3, gs(rnd) * sa));
        l = Math.max(-1.3, Math.min(1.3, gs(rnd) * sl));
      } else {
        // Sapma (ıska): hedef geminin hemen yanına suya düşüp net sıçrama bırakır!
        const yonA = rnd() < .5 ? -1 : 1, yonL = rnd() < .5 ? -1 : 1;
        a = yonA * (4.8 + rnd() * 4.2);
        l = yonL * (6.2 + rnd() * 5.2);
      }
    } else {
      const sl = (1.2 + rr * .07) * dar, sa = (.8 + rr * .06) * dar;
      a = gs(rnd) * sa; l = gs(rnd) * sl;
    }
    const sapX = dx * a - dz * l, sapZ = dz * a + dx * l;
    const parcaEk = (stat?.parcaArtik > 0 && i < stat.parcaArtik) ? 1 : 0;
    out.push({
      ox: agir ? x0 + hx * 5.8 + sx * off : x0 + hx * off + sx * sg * 2.55,
      oz: agir ? z0 + hz * 5.8 + sz * off : z0 + hz * off + sz * sg * 2.55,
      off, sg, muhimmat,
      px: tx + sapX, pz: tz + sapZ,
      sapX, sapZ, vurur: vururMu,
      h: yayYuksekligi(rr) * (agir ? 1.05 : .88 + rnd() * .24), t: -(i * (agir ? .038 : .046) + rnd() * .018),
      ft: AYAR.ucusSure * (.85 + .15 * Math.min(1, rr / AYAR.menzilMax)) * (agir ? .92 : .93 + rnd() * .14), dx, dz, sahip, sid,
      hasar: bazHasar + parcaEk,
      sapmaHazir: !!stat?.sapmaHazir,
      ilkTop: i === 0,
      kademeSv: stat?.kademeSv || 0,
      ozelTip: stat?.ozelTip || '',
      kiyametTetik: !!stat?.kiyametTetik,
      yankiAtis: !!stat?.yankiAtis,
      sarapnelHedef: stat?.sarapnelHedef || 0,
      sarapnelOran: stat?.sarapnelOran || 0,
      sarapnelTekOran: stat?.sarapnelTekOran || 0,
      sarapnelSalvoHasar: stat?.sarapnelSalvoHasar || 0,
      kritikSans: bazKritik + (yakinMenzil ? 12 : 0),
      kritikHasarC: stat?.kritikHasarC ?? (yakinMenzil ? 1.12 : 1.0),
      kritikHasarEk: stat?.kritikHasarEk || 0,
      yakinMenzil,
      canCalma: stat?.canCalma || 0,
      zirhDelme: stat?.zirhDelme || 0,
      infazHasar: stat?.infazHasar || 0,
      zirhKirma: stat?.zirhKirma || 0,
      yan: stat?.yan ?? 0,
      armadaTetik: !!(stat?.armadaTetik && i === 0),
      barutlu: !!stat?.barutlu,
      agir: agir || muhimmat === 'alev', cikti: false
    });
  }
  // Hasarlı gemi görsel ıskası: seçilen gülleler hedefin yanına suya düşer, hasarları isabet edenlere aktarılır (toplam aynı kalır)
  const iska = Math.min(out.length - 1, stat?.iskaSay || 0);
  if (iska > 0) {
    const adaylar = [];
    for (let i = 1; i < out.length; i++) adaylar.push(i); // ilk gülle (armada/ilkTop) daima isabet eder
    for (let k = 0; k < iska; k++) {
      const B = out[adaylar.splice(Math.floor(rnd() * adaylar.length), 1)[0]];
      const yonA = rnd() < .5 ? -1 : 1, yonL = rnd() < .5 ? -1 : 1;
      // en az ~15 m: en büyük geminin vuruş kutusunun da dışında, gemi boyunun hemen ötesinde suya düşer
      const a = yonA * (9 + rnd() * 3), l = yonL * (12 + rnd() * 3);
      B.sapX = dx * a - dz * l; B.sapZ = dz * a + dx * l;
      B.px = tx + B.sapX; B.pz = tz + B.sapZ;
      B.vurur = false; B.gorselIska = true;
    }
    const vuranlar = out.filter(B => B.vurur !== false);
    let j = 0;
    for (const B of out) if (B.gorselIska) { vuranlar[j++ % vuranlar.length].hasar += B.hasar; B.hasar = 0; }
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

// III-3 Yalnız Kurt Siperi: Son 4 sn içinde 2+ farklı rakipten hasar alan gemiyi işaretler!
export function saldiranKaydet(s, kaynakId, simdiMs = Date.now()) {
  if (!s || !kaynakId) return false;
  if (!s._saldiranlar) s._saldiranlar = Object.create(null);
  const idStr = String(kaynakId);
  s._saldiranlar[idStr] = simdiMs;
  let aktifSay = 0;
  for (const k in s._saldiranlar) {
    if (simdiMs - s._saldiranlar[k] > 4000) delete s._saldiranlar[k];
    else aktifSay++;
  }
  s.yalnizKurtAktif = aktifSay >= 2;
  s.yalnizKurtBitisMs = s.yalnizKurtAktif ? simdiMs + 4000 : 0;
  return s.yalnizKurtAktif;
}

// Tek kaynaklı vuruş kutusu testi (V4.4.1: zırh kırma, armada ve ferman etkileri yalnız isabet eden hedefe uygulanır!)
export function vurusKutusuTest(s, px, pz) {
  if (!s || s.hp <= 0) return false;
  const dx = px - s.x, dz = pz - s.z;
  if (s.tip === 'kraken') return Math.hypot(dx, dz) < 7.8;
  if (s.tip === 'kule') return Math.hypot(dx, dz) < KULE_VURUS_R;
  const olcek = s.gemiOlcek || (s.tip === 'boss' ? 1.42 : s.tip === 'buyuk' ? 1.24 : s.tip === 'tuccar' ? .88 : 1);
  const c = Math.cos(s.h), sn = Math.sin(s.h);
  return Math.abs(dx * c - dz * sn) < 9 * olcek && Math.abs(dx * sn + dz * c) < 3.8 * olcek;
}

// Fırtına Çağıran bağı: her hasar süreyi baştan başlatır; gemi FIRTINA_BAG_SN boyunca hiç hasar almadıysa biriken yük silinir
function firtinaBagi(s) {
  if (!s.firtinaYuk) return;
  const simdi = Date.now();
  if (simdi - s.firtinaMs > FIRTINA_BAG_SN * 1000) s.firtinaYuk = null;
  s.firtinaMs = simdi;
}

// Fırtına Çağıran yükü: isabet() 1 döndürünce çağrılır (kalkana çarpan gülle ve şarapnel yük biriktirmez). hasar: güllenin gemiye gerçekten verdiği hasar.
// Her kaptanın yükü kendinedir, bir salvonun bütün gülleleri tek salvo sayılır (sid). Döner: { kac: 1-3 yükleyen salvo · 4 patlatan gülle · 0 patlatan salvonun kalanı, ek: patlama hasarı }
const _FIRTINA_BOS = { kac: 0, ek: 0 };
export function firtinaYukle(s, atanId, sid, hasar) {
  if (s.hp <= 0) return _FIRTINA_BOS;
  if (!s.firtinaYuk) { s.firtinaYuk = new Map(); s.firtinaMs = Date.now(); }
  let y = s.firtinaYuk.get(atanId);
  if (!y) s.firtinaYuk.set(atanId, y = { salvolar: [], toplam: 0, biten: [] });
  let kac = y.salvolar.indexOf(sid) + 1;
  if (!kac) {
    if (y.biten.includes(sid)) return _FIRTINA_BOS; // patlayan dörtlünün geç düşen güllesi yeni yük açmaz
    if (y.salvolar.length >= FIRTINA_YUK_SALVO) {
      const ek = Math.max(1, Math.round(y.toplam * FIRTINA_PAY));
      y.biten.length = 0;
      for (let i = 0; i < y.salvolar.length; i++) y.biten.push(y.salvolar[i]);
      y.biten.push(sid);
      y.salvolar.length = 0;
      y.toplam = 0;
      hasarVer(s, ek);
      return { kac: FIRTINA_YUK_SALVO + 1, ek };
    }
    kac = y.salvolar.push(sid);
  }
  y.toplam += hasar;
  return { kac, ek: 0 };
}

// Gemiye / canavara isabet: 0 = ıska, 1 = hasar, 2 = kalkan sönümledi (%65 veya Kusursuz Siper %85!).
// yavaslat = false: NPC'nin kar güllesi oyuncuya buz hasarı verir ama hızını kesmez; şarapnel sıçraması da yavaşlatmaz/yakmaz.
export function isabet(s, px, pz, dmg = AYAR.hasar, muhimmat = 'demir', zirhDelme = 0, yavaslat = true, kaynakId = null, moralSavunmaCeza = 0) {
  if (s.baskinda || !vurusKutusuTest(s, px, pz)) return 0; // Boğulmuş Filo baskınındaki gemiye başkası dokunamaz
  {
    s.sonHasarSure = 0;
    s.tamir = 0; s.tamirTik = 0;
    firtinaBagi(s);
    const simdiMs = Date.now();
    if (kaynakId) saldiranKaydet(s, kaynakId, simdiMs);
    else if (s.yalnizKurtAktif && (s.yalnizKurtBitisMs || 0) < simdiMs) s.yalnizKurtAktif = false;
    const savunmaMoralC = Math.max(0.80, 1 - Math.max(0, Math.min(0.20, Number(moralSavunmaCeza) || 0)));
    const zirhKirma = (s.zirhKirmaBitisMs || 0) > simdiMs ? (s.zirhKirmaDeger || 5) : 0;
    const toplamZirh = Math.max(0, ((s.zirh || 0) + (s.sk?.zirh || 0) + (s.oz?.zirh || 0)) * savunmaMoralC - zirhKirma);
    const delme = Math.min(MAX_ZIRH_DELME, Math.max(0, zirhDelme || 0));
    const efZirh = Math.max(0, toplamZirh - delme) / 100;
    const guvEngelC = 1 - Math.min(35, Math.max(0, ((s.guverteHasarEngel || 0) + (s.oz?.hasarEngel || 0)) * savunmaMoralC)) / 100;
    const sonSancakC = (s.sonSancakSure || 0) > 0 && s.sk?.sonSancakAzalt ? (1 - s.sk.sonSancakAzalt) : 1;
    const yalnizKurtC = (s.yalnizKurtAktif && (s.sk?.yalnizKurtAzalt || 0) > 0) ? (1 - s.sk.yalnizKurtAzalt) : 1;

    if (s.sh > 0) {
      const siperMi = (s.siperKalan || 0) > 0;
      const azalt = siperMi ? AYAR.kalkanSiperAzaltma : AYAR.kalkanAzaltma;
      const emilen = dmg * azalt;
      if (siperMi && s.sk?.siperCdAzalt > 0 && !s.siperTetiklendi) {
        s.siperTetiklendi = true;
        s.shCd = Math.max(1, s.shCd - s.sk.siperCdAzalt);
      }
      if (s.sk?.siperYansit > 0) {
        s.siperDepo = Math.min(35, (s.siperDepo || 0) + emilen * s.sk.siperYansit);
        s.siperDepoSure = 5.0;
      }
      const kalkanDmg = Math.max(1, Math.round(dmg * (1 - azalt) * (1 - efZirh) * guvEngelC * sonSancakC * yalnizKurtC));
      s.hp = Math.max(0, s.hp - kalkanDmg);
      if (s.hp === 0) { s.dead = 0; s.sh = 0; s.yanmaSure = 0; s.yanmaTik = 0; s.sonYanma = 0; s.yavasSure = 0; s.firtinaYuk = null; }
      return 2;
    }

    const muhBonus = gulleCarpaniAl(muhimmat);
    const bazNet = dmg * muhBonus * (1 - efZirh) * guvEngelC * sonSancakC * yalnizKurtC;
    const gercekDmg = s.tip === 'kraken' ? Math.max(2, Math.round(bazNet * .65)) : Math.max(1, Math.round(bazNet));
    s.hp = Math.max(0, s.hp - gercekDmg);
    if (s.hp > 0 && yavaslat) {
      if (muhimmat === 'kar') s.yavasSure = Math.max(s.yavasSure || 0, 3.5);
      else if (muhimmat === 'kor' && s.tip !== 'kule') s.yanmaSure = KOR_YANMA_SN; // yeni isabet ateşi tazeler, üst üste binmez
    }
    if (s.hp === 0) {
      s.dead = 0; s.sh = 0; s.yanmaSure = 0; s.yanmaTik = 0; s.sonYanma = 0; s.yavasSure = 0; s.firtinaYuk = null;
    } else {
      if (s.sk?.canCalmaDusukCan > 0 && (s.kanliGuverteCd || 0) <= 0 && s.hp <= (s.maxHp || 750) * 0.40) {
        s.kanliGuverteSure = 8.0;
        s.kanliGuverteCd = 30.0;
      }
      if (s.sk?.sonSancakAzalt > 0 && (s.sonSancakCd || 0) <= 0 && s.hp <= (s.maxHp || 750) * 0.30) {
        s.sonSancakSure = 3.0;
        s.sonSancakCd = 45.0;
        const cdIndir = v2SpaceAktifMi() ? 0.8 : 1.0;
        s.solCd = Math.max(0, (s.solCd || 0) - cdIndir);
        s.sagCd = Math.max(0, (s.sagCd || 0) - cdIndir);
        s.ortaCd = Math.max(0, (s.ortaCd || 0) - cdIndir);
        s.kiyametCd = Math.max(0, (s.kiyametCd || 0) - cdIndir);
        s.abisCd = Math.max(0, (s.abisCd || 0) - cdIndir);
        s.gazapCd = Math.max(0, (s.gazapCd || 0) - cdIndir);
        s.sarapnelCd = Math.max(0, (s.sarapnelCd || 0) - cdIndir);
      }
    }
    return 1;
  }
  return 0;
}

// Gezi sınırı (dogalSeyir): Santorini'de zorluk kuşağı (liman önü / orta / dış kenar), diğer haritalarda geminin kendi suları.
export function kusakUygunMu(E, x, z) {
  if (!E?.kusakTip) return true;
  const mx = Number.isFinite(E.kusakMerkezX) ? E.kusakMerkezX : LIMAN.guvenli.x;
  const mz = Number.isFinite(E.kusakMerkezZ) ? E.kusakMerkezZ : LIMAN.guvenli.z;
  const d = Math.hypot(x - mx, z - mz);
  if (Number.isFinite(E.kusakMinR) && d < E.kusakMinR) return false;
  if (Number.isFinite(E.kusakMaxR) && d > E.kusakMaxR) return false;
  const kenar = Math.max(Math.abs(x), Math.abs(z));
  if (Number.isFinite(E.kusakKenarMin) && kenar < E.kusakKenarMin) return false;
  if (Number.isFinite(E.kusakKenarMax) && kenar > E.kusakKenarMax) return false;
  return true;
}

// Doğal yelken seyri: pruva yönüne uyumlu geniş kavisli rota + diğer NPC'lerden uzak boş sulara yayılım
function dogalSeyirHedefSec(E, sinirG, rnd, digerleri) {
  if (!E.seyirYon) E.seyirYon = (((E.ph || 0) % 2) < 1 ? 1 : -1);
  else if (rnd() < 0.28) E.seyirYon = -E.seyirYon;
  const yon = E.seyirYon;
  let enIyiPuan = -1e9;
  let enIyiX = NaN;
  let enIyiZ = NaN;

  for (let i = 0; i < 18; i++) {
    let wx, wz;
    if (i < 11) {
      const sapma = i < 7
        ? yon * (0.12 + rnd() * 0.92)
        : -yon * (0.14 + rnd() * 1.05);
      const a = E.h + sapma;
      const mes = 120 + rnd() * 170;
      wx = Math.max(-sinirG, Math.min(sinirG, E.x + Math.cos(a) * mes));
      wz = Math.max(-sinirG, Math.min(sinirG, E.z - Math.sin(a) * mes));
    } else if (i < 16 && Number.isFinite(E.bolgeX) && Number.isFinite(E.bolgeZ)) {
      const bAci = rnd() * 6.283;
      const bR = 45 + rnd() * (E.bolgeR || 220);
      wx = Math.max(-sinirG, Math.min(sinirG, E.bolgeX + Math.cos(bAci) * bR));
      wz = Math.max(-sinirG, Math.min(sinirG, E.bolgeZ + Math.sin(bAci) * bR));
    } else {
      wx = (rnd() * 2 - 1) * sinirG;
      wz = (rnd() * 2 - 1) * sinirG;
    }

    const legMes = Math.hypot(wx - E.x, wz - E.z);
    if (legMes < 65) continue;
    if (adaya(wx, wz, 26) || limanda(wx, wz) || limanNpcSinir(wx, wz)) continue;
    if (!kusakUygunMu(E, wx, wz)) continue;

    const hedefH = Math.atan2(-(wz - E.z), wx - E.x);
    const aciF = Math.abs(aciFark(hedefH - E.h));
    let puan = Math.cos(aciF) * 38 + rnd() * 22;
    if (gorusAcik(E.x, E.z, wx, wz)) puan += 42;

    if (digerleri && digerleri.length) {
      let enYakin = 999;
      for (let j = 0; j < digerleri.length; j++) {
        const ham = digerleri[j];
        const D = ham?.s || ham;
        if (!D || D === E || D.hp <= 0 || D.tip === 'boss') continue;
        const dKon = Math.hypot(wx - D.x, wz - D.z);
        if (dKon < enYakin) enYakin = dKon;
        if (Number.isFinite(D.wx) && Number.isFinite(D.wz)) {
          const dHed = Math.hypot(wx - D.wx, wz - D.wz);
          if (dHed < enYakin) enYakin = dHed;
        }
      }
      puan += Math.min(260, enYakin) * 0.45;
      if (enYakin < 115) puan -= (115 - enYakin) * 0.9;
    }

    if (Number.isFinite(E.bolgeX) && Number.isFinite(E.bolgeZ)) {
      const bD = Math.hypot(wx - E.bolgeX, wz - E.bolgeZ);
      const bR = E.bolgeR || 220;
      if (bD > bR) puan -= (bD - bR) * 0.22;
    }

    if (puan > enIyiPuan) {
      enIyiPuan = puan;
      enIyiX = wx;
      enIyiZ = wz;
    }
  }

  if (Number.isFinite(enIyiX)) {
    E.wx = enIyiX;
    E.wz = enIyiZ;
    return true;
  }
  return false;
}

export function dusmanYerlestir(E, p, ilk, rnd = Math.random) {
  if (E.tip === 'kule') {
    Object.assign(E, { x: E.dogusX, z: E.dogusZ, h: 0, v: 0, hp: E.maxHp, dead: 0, cd: KULE_ATIS_SN, saldiriSure: 0, yanmaSure: 0, yanmaTik: 0, firtinaYuk: null });
    return;
  }
  let bulundu = false;
  // Her aile gemisi her zaman KENDİ ANA LİMANINDAN (dogusX/dogusZ) doğar, asla haritanın ortasından doğmaz!
  const dogusVar = Number.isFinite(E.dogusX) && Number.isFinite(E.dogusZ);
  const bolgeli = dogusVar || (Number.isFinite(E.evX) && Number.isFinite(E.evZ));
  const sinir = HARITA_YARI - 14;
  if (bolgeli) {
    const cX = dogusVar ? E.dogusX : E.evX;
    const cZ = dogusVar ? E.dogusZ : E.evZ;
    const minR = dogusVar ? (E.dogusMinR || 58) : (E.minMenzil || 56);
    const maxR = Math.max(minR + 10, dogusVar ? (E.dogusMaxR || (minR + 22)) : (E.maxMenzil || 135));
    const bazAci = Number.isFinite(E.dogusAci) ? E.dogusAci : null;
    for (let k = 0; k < 72; k++) {
      const a = bazAci !== null && k < 28 ? bazAci + (rnd() - .5) * 1.4 : rnd() * 6.283;
      const r = minR + rnd() * (maxR - minR);
      const nx = Math.max(-sinir, Math.min(sinir, cX + Math.cos(a) * r));
      const nz = Math.max(-sinir, Math.min(sinir, cZ + Math.sin(a) * r));
      if (!adaya(nx, nz, 22) && !limanda(nx, nz) && !limanNpcSinir(nx, nz) && (!E.dogalSeyir || kusakUygunMu(E, nx, nz))) { E.x = nx; E.z = nz; bulundu = true; break; }
    }
    if (!bulundu) {
      // Güvenli yedek: kendi adası çevresinde 12 açıda açık deniz ara (asla adanın içine veya limana düşme!)
      const aMerkez = Math.atan2(-cZ, -cX);
      for (let r = minR; r <= maxR + 95 && !bulundu; r += 12) {
        for (let ai = 0; ai < 12; ai++) {
          const a = aMerkez + (ai * Math.PI * 2) / 12;
          const nx = Math.max(-sinir, Math.min(sinir, cX + Math.cos(a) * r));
          const nz = Math.max(-sinir, Math.min(sinir, cZ + Math.sin(a) * r));
          if (!adaya(nx, nz, 20) && !limanda(nx, nz) && !limanNpcSinir(nx, nz)) { E.x = nx; E.z = nz; bulundu = true; break; }
        }
      }
    }
  } else {
    const minR = E.tip === 'boss' ? 95 : E.tip === 'kraken' ? 82 : ilk ? 68 : 74;
    for (let k = 0; k < 56; k++) {
      const a = rnd() * 6.283, r = minR + rnd() * (65 + k * 3.5);
      const nx = Math.max(-sinir, Math.min(sinir, p.x + Math.cos(a) * r));
      const nz = Math.max(-sinir, Math.min(sinir, p.z + Math.sin(a) * r));
      if (!adaya(nx, nz, 22) && !limanda(nx, nz) && !limanNpcSinir(nx, nz)) { E.x = nx; E.z = nz; bulundu = true; break; }
    }
  }
  if (!bulundu) { E.x = 30; E.z = 10; karadanCikar(E, 20); }
  const maxHp = E.maxHp || 100;
  const cikisH = E.dogalSeyir ? rnd() * 6.283 : dogusVar ? Math.atan2(-(E.z - E.dogusZ), E.x - E.dogusX) : rnd() * 6.28;
  Object.assign(E, { hp: maxHp, dead: 0, v: 0, wt: 0, sh: 0, shCd: 0, fitil: 0, saldiriSure: 0, yavasSure: 0, yanmaSure: 0, yanmaTik: 0, firtinaYuk: null, kacis: null, cikis: null, takildi: 0, yol: null, yolH: null, yardimDost: null, dumen: 0, savasta: false, savasHedef: null, cekT: 0, cekX: undefined, kacti: false, gozT: 0, birakT: 0, acT: 0, vurSay: 0, yon: 0, durak: null, h: cikisH, cd: 0.8 + rnd() * 0.9, wx: E.x, wz: E.z });
}

// ── Kervan kuşatması: yük taşıyan gemiyi en çok 3 korsan görüş alanı dışından fark eder, farklı yönlerden yaklaşıp çevresini sarar ──
// p.kargoIlgi (0-3): kendi malını taşıyan geminin yükü uzaktan kaç korsan çeker (shared/pazar.js); yakından geçen korsan yine saldırır
const KERVAN_AVCI = 3, KERVAN_FARK_M = 330, KERVAN_GORUNMEZ_M = 300;
const kervanMi = p => !!p && (p.kargoDolu > 0 || p.kargoHizC < 1 || p.tip === 'refakat');
function kervanAvci(E, p, mes, digerleri) {
  if (mes > (E.kervanAv ? KERVAN_FARK_M + 60 : KERVAN_FARK_M)) return false;
  if (E.kervanAv || !digerleri) return !!E.kervanAv;
  let say = 0;
  for (let i = 0; i < digerleri.length; i++) {
    const o = digerleri[i].s;
    if (o !== E && o.kervanAv && o.hp > 0 && Math.hypot(o.x - p.x, o.z - p.z) < KERVAN_FARK_M + 60) say++;
  }
  return say < (mes < (E.agresifGorus || 155) ? KERVAN_AVCI : p.kargoIlgi ?? KERVAN_AVCI);
}
const ORTAK_SALVO_SN = 1.5;
// Kervan yolu: sıradaki dönemece yelken açar; kaçarken yolun düşmandan en uzak ucuna yönelir
export function rotaHedefi(E, kacilan) {
  const r = E.rota;
  if (kacilan) E.rotaNo = r.reduce((en, n, i) => Math.hypot(n[0] - kacilan.x, n[1] - kacilan.z) > Math.hypot(r[en][0] - kacilan.x, r[en][1] - kacilan.z) ? i : en, 0);
  else if (Math.hypot(r[(E.rotaNo || 0) % r.length][0] - E.x, r[(E.rotaNo || 0) % r.length][1] - E.z) < 50) E.rotaNo = ((E.rotaNo || 0) + 1) % r.length;
  return r[(E.rotaNo || 0) % r.length];
}
// Saf tutma: `saf` = [geride, yanda] m. Dar geçitte önderin tam arkasına girilir, geride kalan önce öndere yetişir
export function safHedefi(E, es) {
  E.rotaNo = es.rotaNo;
  const c = Math.cos(es.h), sn = Math.sin(es.h), [geri, yan] = E.saf, yer = (g, y) => [es.x - c * g + sn * y, es.z + sn * g + c * y];
  if (Math.hypot(es.x - E.x, es.z - E.z) > 110) { E.safHiz = 1.7; return [es.x, es.z]; }
  const kapali = (x, z) => adaya(x, z, 24);
  let n = yer(geri, yan);
  if (!gorusAcik(E.x, E.z, n[0], n[1], 16) || kapali(n[0], n[1])) n = yer(Math.abs(geri) + 34, 0);
  // Yerine geride kaldıkça hızlanır, öne geçtikçe yavaşlar; öne geçen gemi geri dönmez, aynı yönde bekleyerek süzülür
  const onde = (E.x - n[0]) * c - (E.z - n[1]) * sn, ileri = Math.max(0, onde) + 45;
  E.safHiz = Math.max(.45, Math.min(1.35, 1 - onde / 70));
  const h = [n[0] + c * ileri, n[1] - sn * ileri];
  return kapali(h[0], h[1]) ? [es.x, es.z] : h;
}
function ciftEsi(E, digerleri) {
  const bas = grupBasi(E, digerleri);
  return bas === E ? null : bas;
}
// Aynı `cift` numaralı gemiler bir gruptur (kurt çifti, kervan, tuzak, üçlü hat). Önder batarsa sıradaki sağ gemi başa geçer
export function grupBasi(E, digerleri) {
  let ilk = null;
  if (E.cift && digerleri) for (let i = 0; i < digerleri.length; i++) {
    const o = digerleri[i].s;
    if (o.cift !== E.cift || o.hp <= 0) continue;
    if (o.ciftOnder) return o;
    ilk = ilk || o;
  }
  return ilk || E;
}
// `yardim`: grubundan biri vurulunca (yardimGecikme sn sonra) savunmadaki gemi de savaşa girer.
// Süre çağıranınkini aşmaz: iki gemi birbirini sonsuza dek kışkırtamaz
function grupYardimi(E, digerleri, dt) {
  if ((E.saldiriSure || 0) > 0 || !digerleri) { E.cagriT = undefined; return; }
  if (E.cagriT === undefined) {
    const o = digerleri.find(d => d.s !== E && d.s.cift === E.cift && d.s.hp > 0 && d.s.saldiriSure > 1 && !d.s.yardimDost && Math.hypot(d.s.x - E.x, d.s.z - E.z) < 420);
    if (!o) return;
    E.cagriT = E.yardimGecikme || 0; E.cagriSure = o.s.saldiriSure;
    const ben = o.vuranlar && digerleri.find(d => d.s === E); // sunucu: kime karşılık verileceği
    if (ben) for (const id of o.vuranlar) ben.vuranlar.add(id);
  }
  E.cagriT -= dt; E.cagriSure -= dt;
  if (E.cagriT > 0) return;
  E.cagriT = undefined;
  if (E.cagriSure > 0) { E.saldiriSure = Math.min(20, E.cagriSure); E.wt = 0; }
}
// Aile dayanışması (`dayanisma`): oyuncunun vurduğu gemiye en yakın boş aile gemileri gelir; bir dövüşte en çok iki yardımcı olur.
// Zaten yanında dövüşenler ve kendi grubu (`yardim`) sayıya girer. Yardıma gelen gemi vurulunca yeni yardım çağırmaz.
// Dönen gemilere (eski ve yeni yardımcılar) çağıran taraf hedefi ve savaş süresini yazar.
const YARDIM_SAYI = 2, YARDIM_MENZIL = 420;
export function yardimaGelenler(kurban, digerleri) {
  if (kurban.yardimDost) return [];
  const gelen = [], aday = [];
  let dolu = 0;
  for (const d of digerleri) {
    const s = d.s;
    if (s === kurban || s.hp <= 0 || s.aileId !== kurban.aileId || s.tip === 'tuccar' || s.tip === 'boss') continue;
    const m = Math.hypot(s.x - kurban.x, s.z - kurban.z), dovuste = s.saldiriSure > 0 && !d.rakipNpcId;
    if (s.yardimDost === kurban) { gelen.push(d); dolu++; }
    else if ((s.yardim && s.cift && s.cift === kurban.cift && m < YARDIM_MENZIL) || (dovuste && m < 290)) dolu++;
    // Eşi olan önder yerinden ayrılmaz, yoksa bütün grubu peşinden sürükler
    else if (s.dayanisma && !s.yerinde && !dovuste && !s.yardimDost && m < YARDIM_MENZIL
      && !(s.cift && grupBasi(s, digerleri) === s && digerleri.some(o => o.s !== s && o.s.cift === s.cift && o.s.hp > 0))) aday.push([gorusAcik(s.x, s.z, kurban.x, kurban.z) ? m : m * 1.5, d]); // ada arkasındaki dolanacağı için sona kalır
  }
  aday.sort((a, b) => a[0] - b[0]);
  for (const [, d] of aday.slice(0, Math.max(0, YARDIM_SAYI - dolu))) { d.s.yardimDost = kurban; gelen.push(d); }
  return gelen;
}
// Diğer avcıların yönlerine en uzak, kendi geldiği yöne yakın borda noktası (hepsi aynı yöne döner, yolları kesişmez)
function kusatmaNoktasi(E, p, digerleri, rnd) {
  const kendi = Math.atan2(E.z - p.z, E.x - p.x);
  const r = 66 + rnd() * 14, sinir = HARITA_YARI - 15;
  let enIyi = -1e9, sec = null;
  for (let k = 0; k < 16; k++) {
    const f = (k < 11 ? 0.5 + k * 0.14 : -0.5 - (k - 11) * 0.35);
    const a = kendi + f;
    const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
    if (Math.abs(x) > sinir || Math.abs(z) > sinir || adaya(x, z, 22) || limanda(x, z) || limanNpcSinir(x, z)) continue;
    let bosluk = 2.1;
    if (digerleri) for (let i = 0; i < digerleri.length; i++) {
      const o = digerleri[i].s;
      if (o === E || !o.kervanAv || o.hp <= 0 || !Number.isFinite(o.kusatAci) || Math.hypot(o.x - p.x, o.z - p.z) > KERVAN_FARK_M + 60) continue;
      bosluk = Math.min(bosluk, Math.abs(aciFark(a - o.kusatAci)));
    }
    const puan = bosluk - Math.abs(f) * 0.3 - (f < 0 ? 0.25 : 0);
    if (puan > enIyi) { enIyi = puan; sec = { x, z, a }; }
  }
  return sec;
}

// Vurulan gemi, oyuncunun son isabetinden sonra bir süre (saldiriSure) ve yalnız görüş alanındaki oyuncuyu takip eder.
const TAKIP_GORUS = 240; // m; sunucudaki savunma hedef seçimiyle aynı
// Kendi atışı savunmadaki geminin süresini uzatmaz: uzatsaydı oyuncu ateşi kesse de menzilde kaldıkça takip hiç bitmezdi
function atisKavgasi(E) { if (!E.savunmaModu) E.saldiriSure = Math.max(E.saldiriSure || 0, 12); }

// Düşman yapay zekâsı: Normal NPC'ler 1'er gülle sıkar; Büyük NPC'ler (Büyük Kalyon / Kraken / Aile Amirali) saniyede 1 "tak-tak" sıkar; Boss 10'da 1 çağrılır!
// Filo Adası kulesi: yerinden kıpırdamaz, yalnız vurulunca (saldiriSure) menzilindeki saldırgana ateş eder
function kuleAdim(E, p, dt, rnd) {
  E.v = 0; E.fitil = 0;
  if (E.hp <= 0) {
    E.saldiriSure = 0; E.yanmaSure = 0; E.yanmaTik = 0;
    E.dead = Math.min(9, E.dead + dt); // yeniden kurulmasına shared/filoAda.js karar verir
    return null;
  }
  E.saldiriSure = Math.max(0, (E.saldiriSure || 0) - dt);
  const yanma = kalkanAdim(E, dt);
  E.sonYanma = yanma;
  if (yanma > 0 && E.hp <= 0) { E.dead = 0; E.saldiriSure = 0; E.firtinaYuk = null; return null; }
  E.cd = Math.max(0, (E.cd || 0) - dt);
  if (E.saldiriSure <= 0) {
    if (E.hp < E.maxHp) E.hp = Math.min(E.maxHp, E.hp + E.maxHp * KULE_ONARIM_ORAN * dt);
    return null;
  }
  if (E.cd > 0 || E.ateskesHedef || !p || p.hp <= 0 || p.baskinda || limanda(p.x, p.z)) return null;
  const kuleMenzil = kuleSeviyesi(E.kademe).menzil || KULE_MENZIL;
  if (Math.hypot(p.x - E.x, p.z - E.z) > kuleMenzil) return null;
  E.cd = KULE_ATIS_SN + rnd() * .5;
  const n = kuleSeviyesi(E.kademe).gulle;
  const isabetC = Math.max(25, 95 - Math.min(6, p.oz?.rakipIsabetDusur || 0)) * hasarIsabetC(E) / 100;
  const toplam = Math.max(n, Math.round(E.bazHasar * isabetC)), hasar = Math.floor(toplam / n);
  return salvo(E.x, E.z, E.h, p.x, p.z, 'e', rnd, 0, false, 1, 'demir', n, {
    gulleHasar: hasar, parcaArtik: toplam - hasar * n, hasar, zorlaVurur: true, iskaSay: hasarIskaSay(E, n, rnd),
    isabet: 100, kritik: 0, canCalma: 0, zirhDelme: 0
  });
}

const _durum = {}; // kaptanAdim'a her tikte yeniden doldurulan tek nesne
// Kaptanlı gemi hep bordasından vurur ve yardıma daha çok gemiyle gelir; toplam tehlike eskisi gibi kalsın diye atışı %10 hafiftir
const KAPTAN_HASAR = .9;
export function dusmanAdim(E, p, dt, rnd = Math.random, digerleri = null) {
  // Her tikin başında sonYanma sıfırlanır: batan NPC'de eski alev tikinin sonsuz tekrarlanması önlenir!
  E.sonYanma = 0;
  if (E.tip === 'kule') return kuleAdim(E, p, dt, rnd);
  // Boss ve dinamik kale/çatışma gemileri kendi kendine dirilmez: sunucu kale yöneticisi üretir!
  if ((E.tip === 'boss' || E.otomatikDiril === false) && E.hp <= 0) {
    E.saldiriSure = 0; E.fitil = 0; E.yanmaSure = 0; E.yanmaTik = 0; E.yavasSure = 0; E.firtinaYuk = null; E.dead += dt;
    return null;
  }
  const dirilSure = E.yenidenSn || (E.tip === 'buyuk' ? 16 : E.tip === 'kraken' ? 18 : AYAR.dusmanDirilme);
  if (E.hp <= 0) { E.saldiriSure = 0; E.fitil = 0; E.yanmaSure = 0; E.yanmaTik = 0; E.yavasSure = 0; E.firtinaYuk = null; E.dead += dt; E.kervanAv = false;
    // Yük taşıyan geminin görüş alanında birden belirmez: kervan uzaklaşınca doğar
    const gozOnunde = !!p && p.hp > 0 && Number.isFinite(E.dogusX) && Math.hypot(E.dogusX - p.x, E.dogusZ - p.z) < (kervanMi(p) ? KERVAN_GORUNMEZ_M : E.gizliDogus && E.dead < dirilSure + 45 ? 220 : 0);
    if (E.dead > dirilSure && !gozOnunde) { dusmanYerlestir(E, p, false, rnd); E.dirildi = true; } return null; }
  if (E.saldiriSure > 0) E.saldiriSure = Math.max(0, E.saldiriSure - dt);
  if (E.tip === 'boss') {
    E.sonHasarSure = Math.min(99, (E.sonHasarSure ?? 99) + dt);
    if (E.bossCanCalmaSure > 0) E.bossCanCalmaSure = Math.max(0, E.bossCanCalmaSure - dt);
    // Saldırı almazsa (10 sn savaş dışı) saniyede %2.5 pasif tamir
    if (E.sonHasarSure >= 10 && E.hp > 0 && E.hp < E.maxHp) {
      E.hp = Math.min(E.maxHp, E.hp + E.maxHp * 0.025 * dt);
    }
    // Her %25 can azalmasında (%75, %50, %25) 30 saniye boyunca %20 Can Çalma fazı açılır!
    const hpOran = E.hp / Math.max(1, E.maxHp);
    const esik = E.bossCanCalmaEsik ?? 3;
    if (esik >= 3 && hpOran <= 0.75) { E.bossCanCalmaEsik = 2; E.bossCanCalmaSure = 30; E.bossFazTetik = 75; }
    else if (esik >= 2 && hpOran <= 0.50) { E.bossCanCalmaEsik = 1; E.bossCanCalmaSure = 30; E.bossFazTetik = 50; }
    else if (esik >= 1 && hpOran <= 0.25) { E.bossCanCalmaEsik = 0; E.bossCanCalmaSure = 30; E.bossFazTetik = 25; }
  }

  // Sıkı Bölge Tasması: Map 1 aile gemileri kendi kalesini korur; Map 2 serbestGez NPC'leri tüm haritada gezer!
  const sinirNpc = HARITA_YARI - 14;
  // Eşik (pay − 3.5) kaydir'in en dar NPC payının altında: kıyı boyunca kayan gemi ışınlanıp geri dönmez
  karadanCikar(E, npcKaraPay(E), false, dt);
  const bolgeli = !E.serbestGez && Number.isFinite(E.evX) && Number.isFinite(E.evZ);
  if (E.yardim) grupYardimi(E, digerleri, dt);
  if (E.yardimDost && !(E.saldiriSure > 0)) E.yardimDost = null; // dövüş bitti, kendi sularına döner
  const merkezX = Number.isFinite(E.gorevX) ? E.gorevX : E.evX;
  const merkezZ = Number.isFinite(E.gorevZ) ? E.gorevZ : E.evZ;
  const savunmaBekle = !!E.savunmaModu && (E.saldiriSure || 0) <= 0;
  const kiskirtildi = (E.saldiriSure || 0) > 0 && !E.ateskesHedef && !savunmaBekle;
  const takipMax = kiskirtildi
    ? Math.max(E.takipMax || 165, 320)
    : (E.rakipKilit ? Math.max(E.takipMax || 165, 220) : (E.takipMax || 165));
  const evUzak = bolgeli ? Math.hypot(E.x - merkezX, E.z - merkezZ) : 0;
  const hedefEvUzak = bolgeli && p ? Math.hypot(p.x - merkezX, p.z - merkezZ) : 0;
  const tasmaAsildi = bolgeli && evUzak > takipMax;
  const hedefBolgede = !bolgeli || kiskirtildi || (!!p && p.hp > 0 && hedefEvUzak <= takipMax + 15);

  E.wt = (Number.isFinite(E.wt) ? E.wt : 0) - dt;
  const limanIcindeNpc = limanNpcSinir(E.x, E.z);
  const hedefLimanda = !!(p && (limanda(p.x, p.z) || limanYakinMi(p.x, p.z)));
  const edNow = p && p.hp > 0 ? Math.hypot(p.x - E.x, p.z - E.z) : 999;
  const avci = kervanMi(p) && p.hp > 0 && !hedefLimanda && !limanIcindeNpc && !E.ateskesHedef && !savunmaBekle
    && E.tip !== 'tuccar' && E.tip !== 'boss' && (kiskirtildi ? edNow < 310 : E.serbestGez && kervanAvci(E, p, edNow, digerleri));
  // Kervana sıra bekleyen korsan karışmaz (üst üste binme olmaz); vurulan her korsan yine karşılık verir
  const siraBekler = !avci && !kiskirtildi && !!E.serbestGez && E.tip !== 'boss' && kervanMi(p);
  if (avci && !E.kervanAv) E.wt = 0;
  E.kervanAv = avci;
  if (!avci) E.kusatAci = undefined;
  // Hedefe 54m'den fazla yaklaştıysa üstüne binmek yerine kendi savunma hattına açıl!
  const cokYakin = edNow < 54 && p && p.hp > 0 && !hedefLimanda;
  if (cokYakin && E.wt > 0.45) E.wt = 0.45;
  const hedefCokUzak = tasmaAsildi && Math.hypot((E.wx ?? merkezX) - merkezX, (E.wz ?? merkezZ) - merkezZ) > (E.maxMenzil || 145);
  const akilli = !!E.akil && !bolgeli && !limanIcindeNpc; // kararı kaptan aklı verir (shared/npcAkil.js)
  const varisEsik = (E.dogalSeyir && !kiskirtildi && !cokYakin) ? 30 : 11;
  const kusakDisi = !!(E.dogalSeyir && !kiskirtildi && E.kusakTip && !kusakUygunMu(E, E.wx ?? E.x, E.wz ?? E.z));
  if (akilli) {
    _durum.ed = edNow; _durum.kiskirtildi = kiskirtildi; _durum.avci = avci; _durum.siraBekler = siraBekler; _durum.hedefLimanda = hedefLimanda; _durum.savunmaBekle = savunmaBekle;
    kaptanAdim(E, p, dt, rnd, digerleri, _durum);
  } else if (E.wt <= 0 || limanIcindeNpc || hedefCokUzak || kusakDisi || Math.hypot(E.wx - E.x, E.wz - E.z) < varisEsik) {
    let secildi = false, kusatma = null;
    if (limanIcindeNpc) {
      // Ana liman koyuna çok yaklaşan NPC açık denize doğru geri döner!
      const lx = LIMAN.guvenli.x, lz = LIMAN.guvenli.z;
      const dAci = Math.atan2(E.z - lz, E.x - lx) || Math.PI * 0.5;
      const uzakR = (LIMAN.guvenli.r || 72) + 105;
      for (let k = 0; k < 12; k++) {
        const a = dAci + (k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.35);
        const wx = Math.max(-sinirNpc, Math.min(sinirNpc, lx + Math.cos(a) * uzakR));
        const wz = Math.max(-sinirNpc, Math.min(sinirNpc, lz + Math.sin(a) * uzakR));
        if (!adaya(wx, wz, 22) && !limanNpcSinir(wx, wz)) { E.wx = wx; E.wz = wz; secildi = true; break; }
      }
      if (!secildi) { E.wx = 20; E.wz = 40; }
      E.wt = 4.5;
    } else if (avci && (kusatma = kusatmaNoktasi(E, p, digerleri, rnd))) {
      E.wx = kusatma.x; E.wz = kusatma.z; E.kusatAci = kusatma.a;
      E.wt = cokYakin ? 2.2 : 3 + rnd() * 1.4;
    } else if (bolgeli) {
      const minR = Number.isFinite(E.gorevX) ? 34 : (E.minMenzil || 74);
      const maxR = Math.max(minR + 18, Number.isFinite(E.gorevX) ? 88 : (E.maxMenzil || 158));
      const ed = edNow;
      const bordaYakin = !siraBekler && !E.ateskesHedef && !savunmaBekle && (!tasmaAsildi || kiskirtildi) && hedefBolgede && p && p.hp > 0 && !hedefLimanda && ed < (kiskirtildi ? 290 : E.rakipKilit ? 190 : 128);
      const yorungeYon = ((E.ph || 0) % 2) < 1 ? 1 : -1;
      const hedefAci = p ? Math.atan2(E.z - p.z, E.x - p.x) : 0;
      // Hikâyeye uygun sakin dairesel kale devriyesi: gemiler rastgele zikzak çizmez, adanın etrafında düzenli yelken açar!
      E.devriyeAci = Number.isFinite(E.devriyeAci)
        ? E.devriyeAci + yorungeYon * (0.52 + rnd() * 0.18)
        : Math.atan2(E.z - merkezZ, E.x - merkezX) + yorungeYon * 0.55;
      const devR = minR + (((E.ph || 0) * 37) % 1) * (maxR - minR) * 0.75 + rnd() * 14;
      for (let k = 0; k < 32; k++) {
        let wx, wz;
        if (bordaYakin && k < 18) {
          // Doğal deniz savaşı manevrası: 58–76m ideal top menzilinden teğetsel borda çizer!
          const aciSapma = k < 10
            ? yorungeYon * (0.62 + rnd() * 0.42)
            : -yorungeYon * (0.62 + rnd() * 0.42);
          const a = hedefAci + aciSapma;
          const r = (cokYakin ? 64 : 58) + rnd() * 18;
          wx = Math.max(-sinirNpc, Math.min(sinirNpc, p.x + Math.cos(a) * r));
          wz = Math.max(-sinirNpc, Math.min(sinirNpc, p.z + Math.sin(a) * r));
          if (Math.hypot(wx - merkezX, wz - merkezZ) > takipMax) continue;
        } else {
          const a = k < 14 ? (E.devriyeAci + k * yorungeYon * 0.24) : rnd() * 6.283;
          const r = k < 14 ? Math.min(maxR, Math.max(minR, devR)) : (minR + rnd() * (maxR - minR));
          wx = Math.max(-sinirNpc, Math.min(sinirNpc, merkezX + Math.cos(a) * r));
          wz = Math.max(-sinirNpc, Math.min(sinirNpc, merkezZ + Math.sin(a) * r));
        }
        if (!adaya(wx, wz, 22) && !limanTampon(wx, wz)) { E.wx = wx; E.wz = wz; secildi = true; break; }
      }
      if (!secildi) {
        const aMerkez = Math.atan2(-merkezZ, -merkezX);
        E.wx = Math.max(-sinirNpc, Math.min(sinirNpc, merkezX + Math.cos(aMerkez) * (minR + 28)));
        E.wz = Math.max(-sinirNpc, Math.min(sinirNpc, merkezZ + Math.sin(aMerkez) * (minR + 28)));
      }
      // Savaşta kısa, devriyede hedefe varış süresi kadar (yol uzunluğu / ~9 m/sn) — gemi yarı yolda dönüp yerinde saymaz
      const wMes = Math.hypot(E.wx - E.x, E.wz - E.z);
      E.wt = cokYakin ? 2.2 : bordaYakin ? 4.2 + rnd() * 2.6 : tasmaAsildi ? Math.max(3.8, Math.min(24, wMes / 9 + 3)) : Math.max(5, Math.min(Number.isFinite(E.gorevX) ? 6 : 28, wMes / 9 + 3)); // görev/eskort merkezi hareketliyse sık tazelenir
    } else {
      const kaciyor = E.tip === 'tuccar' && kiskirtildi;
      const gorusR = E.savunmaModu ? (E.takipGorus || TAKIP_GORUS) : (kiskirtildi || E.rakipKilit) ? Math.max(E.agresifGorus || 155, 310) : (E.agresifGorus || 155);
      const agresifTakip = !siraBekler && !kaciyor && !E.ateskesHedef && !savunmaBekle && (E.serbestGez || kiskirtildi) && p && p.hp > 0 && !hedefLimanda && edNow < gorusR;
      // Çift gezen gemi: önder yol seçer, eşi onun çevresinde kalır
      const dost = !agresifTakip && E.yardimDost?.hp > 0 ? E.yardimDost : null; // vurulan dosta doğru yelken açar
      const es = !agresifTakip && !dost && E.cift && !E.ciftOnder ? ciftEsi(E, digerleri) : null;
      const gorevX = (dost || es || { x: E.gorevX }).x, gorevZ = (dost || es || { z: E.gorevZ }).z;
      const rotaSer = !agresifTakip && !es && !dost && E.rota ? rotaHedefi(E, kaciyor ? p : null) : null;
      const saf = es && E.saf && !kaciyor ? safHedefi(E, es) : null;
      if (!saf) E.safHiz = 1;
      if (rotaSer || saf) { [E.wx, E.wz] = rotaSer || saf; secildi = true; }
      const gorevAktif = !agresifTakip && E.serbestGez && Number.isFinite(gorevX) && Number.isFinite(gorevZ);
      // Vur-kaç: her dört manevrada bir menzil dışına açılır, sonra yeniden sokulur
      const acil = agresifTakip && E.vurKac && (E.vurSay = (E.vurSay || 0) + 1) % 4 === 0;
      const yorungeYon = ((E.ph || 0) % 2) < 1 ? 1 : -1;
      const bolgeOran = Number.isFinite(E.bolgeOran) ? E.bolgeOran : 0.78;
      if (!secildi && !agresifTakip && !gorevAktif && !kaciyor && E.dogalSeyir && E.serbestGez) {
        secildi = dogalSeyirHedefSec(E, HARITA_YARI - 36, rnd, digerleri);
      }
      for (let k = 0; !secildi && k < 28; k++) {
        let wx, wz;
        if (agresifTakip && k < 18) {
          const a = Math.atan2(E.z - p.z, E.x - p.x) + (k < 10 ? yorungeYon : -yorungeYon) * (0.62 + rnd() * 0.42);
          const r = (acil ? 135 : cokYakin ? 72 : 64) + rnd() * 16;
          wx = Math.max(-HARITA_YARI + 15, Math.min(HARITA_YARI - 15, p.x + Math.cos(a) * r));
          wz = Math.max(-HARITA_YARI + 15, Math.min(HARITA_YARI - 15, p.z + Math.sin(a) * r));
        } else if (gorevAktif && k < 16) {
          // Doğal seyirde önderin çevresinde hep aynı yöne dolanır, bir o yana bir bu yana dönmez
          const gAci = E.dogalSeyir ? Math.atan2(E.z - gorevZ, E.x - gorevX) + yorungeYon * (0.45 + rnd() * 0.5 + k * 0.3) : rnd() * 6.283;
          const gR = (E.esUzak || 36) + rnd() * 54;
          wx = Math.max(-HARITA_YARI + 15, Math.min(HARITA_YARI - 15, gorevX + Math.cos(gAci) * gR));
          wz = Math.max(-HARITA_YARI + 15, Math.min(HARITA_YARI - 15, gorevZ + Math.sin(gAci) * gR));
        } else if (E.serbestGez) {
          // Haritanın her yerine doğal yayılım: geniş sektör + tüm açık deniz rotaları!
          const sinirG = HARITA_YARI - 35;
          if (Number.isFinite(E.bolgeX) && Number.isFinite(E.bolgeZ) && (k < 20 && rnd() < bolgeOran)) {
            const bAci = rnd() * 6.283;
            const bR = 45 + rnd() * (E.bolgeR || 240);
            wx = Math.max(-sinirG, Math.min(sinirG, E.bolgeX + Math.cos(bAci) * bR));
            wz = Math.max(-sinirG, Math.min(sinirG, E.bolgeZ + Math.sin(bAci) * bR));
          } else {
            wx = (rnd() * 2 - 1) * sinirG;
            wz = (rnd() * 2 - 1) * sinirG;
          }
        } else {
          const a = kaciyor ? Math.atan2(E.z - p.z, E.x - p.x) + (rnd() - .5) * 1.2 : rnd() * 6.283;
          const r = kaciyor ? 115 + rnd() * 65 : (E.tip === 'boss' || E.tip === 'buyuk' ? 85 : 60) + rnd() * (65 + k * 4);
          wx = Math.max(-HARITA_YARI + 15, Math.min(HARITA_YARI - 15, (kaciyor ? E.x : p.x) + Math.cos(a) * r));
          wz = Math.max(-HARITA_YARI + 15, Math.min(HARITA_YARI - 15, (kaciyor ? E.z : p.z) + Math.sin(a) * r));
        }
        if (!adaya(wx, wz, 22) && !limanda(wx, wz) && !limanNpcSinir(wx, wz)) { E.wx = wx; E.wz = wz; secildi = true; break; }
      }
      if (!secildi) {
        E.wx = Number.isFinite(E.bolgeX) ? E.bolgeX : 30;
        E.wz = Number.isFinite(E.bolgeZ) ? E.bolgeZ : 20;
      }
      const wMes = Math.hypot(E.wx - E.x, E.wz - E.z);
      E.wt = saf ? .7 : kaciyor ? 3.5 : agresifTakip ? 3.6 + rnd() * 2.0 : gorevAktif ? Math.max(3.5, Math.min(8, wMes / 10 + 2)) : E.serbestGez ? Math.max(6, Math.min(24, wMes / 10 + 3)) : 6 + rnd() * 4;
    }
  }
  const nPay = npcKaraPay(E);
  const cH = Math.cos(E.h), sH = Math.sin(E.h);
  const cL = Math.cos(E.h + 0.42), sL = Math.sin(E.h + 0.42);
  const cR = Math.cos(E.h - 0.42), sR = Math.sin(E.h - 0.42);
  const onKiyi = E.akil ? E.onuKapali > .25 :
    adaya(E.x + cH * 15, E.z - sH * 15, nPay) ||
    adaya(E.x + cH * 26, E.z - sH * 26, nPay - 1) ||
    adaya(E.x + cL * 17, E.z - sL * 17, nPay - 1) ||
    adaya(E.x + cR * 17, E.z - sR * 17, nPay - 1);
  // Takılma bekçisi: 1.2 sn'den uzun süre ~durgun kalan gemi yolunu sıfırlar, açık suya kaçış noktası seçer
  // (durT gerçek yer değiştirmeden ölçülür: aşağıda kaydir sonrası güncellenir)
  if (E.durT > 1.2 && !E.kacis) { E.kacis = kacisNoktasi(E, true); E.kacis.t = 2.2; E.yolH = null; E.wt = Math.min(E.wt, 2.2); }
  if (E.durT > 2.2) { karadanCikar(E, npcKaraPay(E) + 4, true, dt);E.devriyeAci = undefined; E.yol = null; E.yolH = null; E.wt = 0; E.durT = 0; }
  if (!E.kacis && (E.takildi > .14 || onKiyi)) { E.kacis = kacisNoktasi(E, true); E.takildi = 0; }
  let w = null;
  if (E.kacis) { E.kacis.t -= dt; if (E.kacis.t <= 0 || Math.hypot(E.kacis.x - E.x, E.kacis.z - E.z) < 6) { E.kacis = null; E.yolH = null; E.wt = 0; } else w = E.kacis; }
  if (!w) { w = yolTakip(E, E.wx, E.wz, dt, true); if (!w) E.wt = 0; E.yolsuz = w ? 0 : (E.yolsuz || 0) + dt; }
  let da = !E.akil && w ? aciFark(Math.atan2(-(w.z - E.z), w.x - E.x) - E.h) : 0;
  // Yaklaşana saldıran gemi menziline girilince savaş manevrasına geçer (Santorini'de sakin seyir ilk atışa kadar sürer)
  const kovaliyor = !!E.dayanisma && !savunmaBekle && !hedefLimanda && (avci || edNow < (E.agresifGorus || 155));
  const sakinDogal = !!(E.dogalSeyir && !E.kacis && !kiskirtildi && !kovaliyor);
  if (E.akil) da = kaptanDumen(E, w, dt, digerleri, p);
  else {
    const donusHizi = E.kacis ? 3.0 : sakinDogal ? 1.15 : E.tip === 'boss' ? 1.05 : E.tip === 'buyuk' ? 1.25 : 1.55;
    const el = ((sakinDogal ? .52 : .7) + donusHizi * Math.min(1, Math.abs(da))) * dt;
    let tr = Math.max(-el, Math.min(el, da));
    // Dönüş pruvayı/kıçı adanın içine sokacaksa o tikte dönmez (gemi önce kıyıdan uzaklaşır)
    if (tr && npcUcKara(E, E.x, E.z, E.h + tr) > npcUcKara(E, E.x, E.z, E.h)) tr = 0;
    E.h += tr;
    E.turn = (E.turn || 0) + (tr / Math.max(0.004, dt) - (E.turn || 0)) * (1 - Math.exp(-6 * dt));
  }
  const keskin = Math.abs(da) > 1.55;
  // NPC_HIZ_C: tüm NPC'ler +%10 daha hızlı (1.3225 × 1.10 = 1.45475, tip oranları korunur); harita/NPC bazlı hizCarpani desteklenir
  const kendiHizC = Number.isFinite(E.hizCarpani) ? E.hizCarpani : 1;
  // Yardıma giden ağır tempolu gemi dostunun yanına varana kadar tam yelken gider
  const npcHizC = E.yardimDost?.hp > 0 && Math.hypot(E.yardimDost.x - E.x, E.yardimDost.z - E.z) > 80 ? Math.max(1.05, kendiHizC) : kendiHizC;
  // Kervan ve üçlü hat sakinken ortak seyir hızında gider; dövüşte ve kaçarken kendi hızına döner
  const bazHiz = E.seyirHiz && !kiskirtildi && !E.rakipKilit ? E.seyirHiz * (E.safHiz || 1) : NPC_HIZ_C * npcHizC * (E.tip === 'tuccar' ? 13.5 : E.tip === 'boss' ? 9.6 : E.tip === 'buyuk' ? 10.6 : E.tip === 'kraken' ? 11.2 : 11.8);
  const yavas = E.yavasSure > 0 ? .55 : 1;
  const hedefHiz = (!w ? 0 : E.akil
    ? bazHiz * (E.dayandi ? .05 : E.kacis ? .6 : (E.hizIst || 1) * (E.kacFren || 1)) * (1 - .5 * Math.min(1, Math.abs(da) / 1.7))
    : sakinDogal
    ? bazHiz * Math.max(.48, 1 - (Math.abs(da) / Math.PI) * .56)
    : keskin ? .8 : bazHiz * Math.max(.35, 1 - Math.abs(da) / Math.PI * 1.2)) * canHizCarpani(E.hp, E.maxHp) * yavas;
  E.v += (hedefHiz - E.v) * Math.min(1, dt * (E.akil ? 1.5 / (E.gemiOlcek || 1) + .3 : 2.2)); // büyük gemi ağır hızlanır
  const [ex, ez] = kaydir(E, E.x + Math.cos(E.h) * E.v * dt, E.z - Math.sin(E.h) * E.v * dt, true, dt);
  const cx = Math.max(-HARITA_YARI + 10, Math.min(HARITA_YARI - 10, ex));
  const cz = Math.max(-HARITA_YARI + 10, Math.min(HARITA_YARI - 10, ez));
  // Gerçekte ~1.2 m/sn'den yavaş ilerleyen gemi "durgun" sayılır (kıyı cebine sıkışma dahil)
  E.durT = Math.hypot(cx - E.x, cz - E.z) < 1.2 * dt && !E.dayandi ? (E.durT || 0) + dt : 0;
  E.x = cx; E.z = cz;
  const yanma = kalkanAdim(E, dt);
  E.sonYanma = yanma;
  // Alev yakması bu tikte NPC'yi batırdıysa kalkan açamaz ve asla ateş edemez!
  if (E.hp <= 0) {
    E.fitil = 0; E.saldiriSure = 0; E.sh = 0; E.yanmaSure = 0; E.yanmaTik = 0; E.yavasSure = 0;
    return null;
  }
  // NPC'lerde hasar engelleyen koruma kalkanı kapalı
  E.sh = 0;
  E.cd = (Number.isFinite(E.cd) ? E.cd : 0) - dt;
  const ed = p ? Math.hypot(p.x - E.x, p.z - E.z) : 999;
  const menzil = E.tip === 'boss' ? 160 : E.tip === 'buyuk' ? 108 : E.tip === 'kraken' ? 68 : 104;
  const aileAtesIzin = !E.ateskesHedef && !savunmaBekle && !siraBekler;
  const temelUygun = aileAtesIzin && (!tasmaAsildi || kiskirtildi) && hedefBolgede && !!p && p.hp > 0 && !hedefLimanda && !limanIcindeNpc && ed > 3;
  // Kaptanlı gemi yalnız dövüşürken ve hedefi bordasındayken ateş eder
  const uygun = temelUygun && ed < menzil && (!E.akil || ((E.savasta || E.cekT > 0) && bordadaMi(E, p)));
  const uygunAtis = temelUygun && ed < menzil + 12;
  if (E.tip === 'tuccar') return null; // hazine gemisi silahsızdır

  const seriBuyuk = E.tip === 'buyuk' || E.tip === 'kraken' || E.tip === 'boss';
  if (E.fitil > 0) {
    E.fitil -= dt;
    if (E.fitil <= 0) {
      E.fitil = 0; if (!uygunAtis) { E.cd = .2; return null; }
      atisKavgasi(E);
      if (E.akil) E.vurSay = (E.vurSay || 0) + 1;
      const sv = E.sv || 1;
      const yuksekSv = sv >= 6 || E.tip === 'boss';
      const tx = p.x;
      const tz = p.z;
      // İsabet ıska yaratmaz — doğrudan hasar çarpanıdır (Diğer Hasar Çarpanları × isabet/100)!
      const rakipDusur = Math.min(6, p?.oz?.rakipIsabetDusur || 0);
      const npcIsabet = yuksekSv ? Math.max(25, (sv >= 7 || E.tip === 'boss' ? 98 : 95) - rakipDusur) * hasarIsabetC(E) : sabitAtisIsabet(80, E, p, rnd);
      const isabetC = npcIsabet / 100;
      const atisMuh = E.muhimmat === 'kar' ? 'kar' : 'demir';
      if (E.tip === 'boss') {
        // Boss: aynı şekilde kalır (saniyede 1 tok, ağır tek gülle — hasar isabet/100 ile ölçeklenir)
        const bossHam = E.bazHasar || Math.round(AYAR.ortaHasar * 1.55);
        const bossHasar = Math.max(1, Math.round(bossHam * isabetC));
        const bossStat = { gulleHasar: bossHasar, hasar: bossHasar, zorlaVurur: true, isabet: 100, kritik: 0, canCalma: 0, zirhDelme: 0 };
        E.cd = 1.05;
        return salvo(E.x, E.z, E.h, tx, tz, 'e', rnd, 0, true, 1, atisMuh, 1, bossStat);
      }
      // Seviye 3–5 havada 2 gülle, Seviye 6+ havada 3 gülle (SV.1–2 tek gülle · toplam salvo hasarı isabet/100 ile ölçeklenir)
      const gulleAdet = sv >= 6 ? 3 : sv >= 3 ? 2 : 1;
      const varsayilanSalvo = Math.round(AYAR.hasar * gulleAdet * (E.tip === 'buyuk' || E.tip === 'kraken' ? 1.25 : 1.8));
      const etkinSalvo = Math.max(gulleAdet, Math.round((E.bazHasar || varsayilanSalvo) * isabetC * (E.akil ? KAPTAN_HASAR : 1)));
      const topHasar = Math.max(1, Math.floor(etkinSalvo / gulleAdet));
      const parcaArtik = Math.max(0, etkinSalvo - topHasar * gulleAdet);
      const npcStat = { gulleHasar: topHasar, parcaArtik, hasar: topHasar, zorlaVurur: true, iskaSay: hasarIskaSay(E, gulleAdet, rnd), isabet: 100, kritik: 0, canCalma: 0, zirhDelme: 0 };
      if (E.tip === 'buyuk' || E.tip === 'kraken') {
        E.cd = 1.1;
        return salvo(E.x, E.z, E.h, tx, tz, 'e', rnd, 0, false, 1, atisMuh, gulleAdet, npcStat);
      }
      E.cd = E.ortakSalvo ? 1.1 : 1.8 + rnd() * 0.7;
      return salvo(E.x, E.z, E.h, tx, tz, 'e', rnd, 0, false, 1, atisMuh, gulleAdet, npcStat);
    }
  } else if (E.ortakSalvo) {
    // Üçlü hat: önder davulu çalar, menzildeki gemiler 1,5 sn sonra aynı anda ateş eder
    const bas = grupBasi(E, digerleri);
    const yalniz = bas !== E && E.cd < -4; // önder menzile giremiyorsa gemi susup beklemez
    if (uygun && (bas === E ? E.cd <= 0 : bas.fitil > .3 || yalniz)) {
      E.fitil = bas === E ? ORTAK_SALVO_SN : yalniz ? .25 : bas.fitil;
      E.davulBasladi = bas === E;
      atisKavgasi(E);
    }
  } else if (E.cd <= 0 && uygun) {
    E.fitil = seriBuyuk ? .2 : .25;
    E.fitilBasladi = !seriBuyuk;
    atisKavgasi(E);
  }
  return null;
}

// Oyuncu battıysa süre sayar; süre dolup oyuncu isteyince (dirilIstek) dirilir ve true döner (çağıran düşmanları uzağa taşır).
export function oyuncuOlumAdim(p, dt) {
  if (p.hp > 0) return false;
  p.yanmaSure = 0; p.yanmaTik = 0; p.yavasSure = 0; p.firtinaYuk = null; p.sh = 0; p.tamir = 0; p.tamirTik = 0; p.cikis = null;
  p.dead += dt;
  if (p.dead >= AYAR.oyuncuDirilme && p.dirilIstek) { p.dirilIstek = false; p.hp = p.maxHp || 100; p.dead = 0; p.v = 0; p.sh = 0; p.tamir = 0; p.tamirTik = 0; p.yanmaSure = 0; p.yanmaTik = 0; p.yavasSure = 0; p.firtinaYuk = null; p.sonHasarSure = 99; p.sonAtisSure = 99; return true; }
  return false;
}

// Doğrudan ek hasar (kritik atış / zıpkın / barut fıçısı). Gemi batarsa true döner.
export function hasarVer(s, miktar) {
  if (s.hp <= 0 || s.baskinda) return false;
  if (miktar > 0) { s.tamir = 0; s.tamirTik = 0; firtinaBagi(s); }
  s.hp = Math.max(0, s.hp - miktar);
  if (s.hp === 0) { s.dead = 0; s.sh = 0; s.tamir = 0; s.tamirTik = 0; s.yanmaSure = 0; s.yanmaTik = 0; s.sonYanma = 0; s.yavasSure = 0; s.firtinaYuk = null; return true; }
  return false;
}

// Gemi-Gemi Doğal Kaçınma, Katı Gövde Çarpışması & İttirme Koruması (Zero-GC):
// · NPC–NPC, Oyuncu–Oyuncu ve Oyuncu–NPC gemileri asla birbirinin içinden geçmez!
// · Oyuncu başka gemiye çarptığında yalnızca ilk çarpma anında hafif ittirir (~0.32 sn), ardından NPC sürüklenmez; çarpışma hiçbir gemide hızı kesmez.
// · Çarpışan çiftler isteğe bağlı carpismaOlaylari dizisine yazılır (sunucu/istemci ~%10 mevcut can hasarı uygular).
// Pruvası h olan gemi, (ux, uz) yönündeki gövdeye çarptığında kendisinin itileceği birim yön.
// Üstüne sürüyorsa itme ~24° yana yatırılır: burun buruna çarpışmada yapışıp kalmaz, gövdenin yanından süzülür.
export function govdeItmeYonu(h, ux, uz) {
  const fx = Math.cos(h || 0), fz = -Math.sin(h || 0);
  let px = -ux, pz = -uz;
  if (fx * ux + fz * uz > 0.35) {
    const yx = fz, yz = -fx; // pruvaya dik
    const taraf = (px * yx + pz * yz) >= 0 ? 1 : -1; // geminin zaten durduğu taraf
    px += yx * taraf * 0.45; pz += yz * taraf * 0.45;
    const L = Math.hypot(px, pz) || 1; px /= L; pz /= L;
  }
  return [px, pz];
}

// V4.4: gemiAyirAdim için Zero-GC düz bağlı-liste uzamsal ızgara (120m hücre > maks kacinMes 110m → O(N), 0 tahsis!)
const _AY_HUCRE = 120;
const _AY_EN = 16; // 16 × 120m = 1920m (±960m tüm haritayı kapsar)
const _AY_OFSET = 960;
const _ayNpcBas = new Int16Array(_AY_EN * _AY_EN);
const _ayOyBas = new Int16Array(_AY_EN * _AY_EN);
let _ayNpcSon = new Int16Array(256);
let _ayOySon = new Int16Array(256);
const _ayHucreIdx = (x, z) => {
  const cx = Math.max(0, Math.min(_AY_EN - 1, Math.floor((x + _AY_OFSET) / _AY_HUCRE)));
  const cz = Math.max(0, Math.min(_AY_EN - 1, Math.floor((z + _AY_OFSET) / _AY_HUCRE)));
  return (cx << 4) | cz;
};

export function gemiAyirAdim(npcler, oyuncular, dt, carpismaOlaylari = null) {
  const sinir = HARITA_YARI - 10;
  const nLen = npcler.length;
  const oLen = oyuncular.length;
  if (carpismaOlaylari) carpismaOlaylari.length = 0;
  if (nLen > _ayNpcSon.length) _ayNpcSon = new Int16Array(Math.max(nLen, _ayNpcSon.length * 2));
  if (oLen > _ayOySon.length) _ayOySon = new Int16Array(Math.max(oLen, _ayOySon.length * 2));
  _ayNpcBas.fill(-1);
  _ayOyBas.fill(-1);
  // İtmeler saniye başı hızla sınırlı (eskiden tik başı 3.2–4.2 m = 64–84 m/sn yanal akma).
  // Çarpışma hızı KESMEZ: gemiler birbirini NPC'ler gibi hafifçe iter, yalnız konum düzeltilir;
  // pruvadan çarpan gemi karşı gövdenin yanından süzülür.
  // İttirme kapalı: oyuncu-NPC ve oyuncu-oyuncu arasında gövde itmesi yapılmaz; yalnız NPC-NPC üst üste binmesin diye çok hafif ayrışma kalır
  const npcAyirMax = 3.5 * dt;  // NPC–NPC hafif ayrışma (en fazla 3.5 m/sn)
  const itUygula = (g, ux, uz, miktar, npcMi, tavan = npcAyirMax) => {
    const kalan = Math.max(0, tavan - (g._tikIt || 0));
    const it = Math.min(miktar, kalan);
    if (it <= 0.001) return;
    const [nx, nz] = kaydir(g, g.x + ux * it, g.z + uz * it, npcMi, 0);
    g.x = Math.max(-sinir, Math.min(sinir, nx));
    g.z = Math.max(-sinir, Math.min(sinir, nz));
    g._tikIt = (g._tikIt || 0) + it;
  };

  // Oyuncuların itme bütçelerini izle + canlı oyuncuları ızgaraya yerleştir
  for (let k = 0; k < oLen; k++) {
    const p = oyuncular[k];
    if (!p) continue;
    p._tikIt = 0;
    if (p._oyTemas) p._oyTemas = false;
    else p._oyItmeKalan = Math.min(1, (p._oyItmeKalan ?? 1) + dt / 2.4);
    if (p._npcTemas) p._npcTemas = false;
    else p._npcItmeKalan = Math.min(1, (p._npcItmeKalan ?? 1) + dt / 2.4);
    if (p.hp > 0 && !limanda(p.x, p.z)) {
      const h = _ayHucreIdx(p.x, p.z);
      _ayOySon[k] = _ayOyBas[h];
      _ayOyBas[h] = k;
    }
  }
  for (let i = 0; i < nLen; i++) {
    const a = npcler[i];
    if (!a || a.hp <= 0 || a.tip === 'kule') continue; // kule karada durur, kimseyi itmez
    a._tikIt = 0;
    const h = _ayHucreIdx(a.x, a.z);
    _ayNpcSon[i] = _ayNpcBas[h];
    _ayNpcBas[h] = i;
  }

  // 1) NPC–NPC Gövde Ayırma & Doğal Teğetsel Kaçınma + 2) Oyuncu–NPC Çarpışması (3×3 komşu hücre O(N))
  for (let i = 0; i < nLen; i++) {
    const a = npcler[i];
    if (!a || a.hp <= 0 || a.tip === 'kule') continue;
    const oA = a.gemiOlcek || 1;
    const cx0 = Math.max(0, Math.min(_AY_EN - 1, Math.floor((a.x + _AY_OFSET) / _AY_HUCRE)));
    const cz0 = Math.max(0, Math.min(_AY_EN - 1, Math.floor((a.z + _AY_OFSET) / _AY_HUCRE)));
    const xMin = cx0 > 0 ? cx0 - 1 : 0, xMax = cx0 < _AY_EN - 1 ? cx0 + 1 : _AY_EN - 1;
    const zMin = cz0 > 0 ? cz0 - 1 : 0, zMax = cz0 < _AY_EN - 1 ? cz0 + 1 : _AY_EN - 1;

    for (let cx = xMin; cx <= xMax; cx++) {
      for (let cz = zMin; cz <= zMax; cz++) {
        const h = (cx << 4) | cz;
        for (let j = _ayNpcBas[h]; j !== -1; j = _ayNpcSon[j]) {
          if (j <= i) continue;
          const b = npcler[j];
          if (!b || b.hp <= 0) continue;
          const dx = a.x - b.x;
          const dz = a.z - b.z;
          const minMes = 31.0 * ((oA + (b.gemiOlcek || 1)) * 0.5);
          const kacinMes = minMes * 2.15;
          const d2 = dx * dx + dz * dz;
          if (d2 >= kacinMes * kacinMes) continue;
          const d = Math.sqrt(d2);
          const ux = d > 0.05 ? dx / d : Math.cos((a.ph || i) * 1.7);
          const uz = d > 0.05 ? dz / d : Math.sin((a.ph || i) * 1.7);
          if (d < minMes) {
            const it = Math.min(0.85, (minMes - d) * 0.36, npcAyirMax);
            itUygula(a, ux, uz, it, true, npcAyirMax);
            itUygula(b, -ux, -uz, it, true, npcAyirMax);
          }
          // Sakin gezen grup arkadaşları veya kervan refakatçileri birbirinden pruva kaçırmaz: saf hâlinde yan yana yelken açar (gövde ayrımı yukarıda sürer)
          if (a.tip === 'refakat' && b.tip === 'refakat') continue;
          if (a.dayanisma && a.cift && a.cift === b.cift && a.aileId === b.aileId && !(a.saldiriSure > 0) && !(b.saldiriSure > 0)) continue;
          const guc = (1 - d / kacinMes) * 1.85 * dt;
          const aciA = Math.atan2(-(uz + ux * 0.35), ux - uz * 0.35);
          const aciB = Math.atan2(-(-uz - ux * 0.35), -ux + uz * 0.35);
          if (!a.akil && !a.kacis && !adaya(a.x + Math.cos(aciA) * 18, a.z - Math.sin(aciA) * 18, npcKaraPay(a))) a.h += aciFark(aciA - a.h) * guc;
          if (!b.akil && !b.kacis && !adaya(b.x + Math.cos(aciB) * 18, b.z - Math.sin(aciB) * 18, npcKaraPay(b))) b.h += aciFark(aciB - b.h) * guc;
          if (d < minMes * 1.45 && a.wt > 0.5) a.wt = 0.5;
          if (d < minMes * 1.45 && b.wt > 0.5) b.wt = 0.5;
        }

        // 2) Oyuncu–NPC Çarpışma Tespiti (ittirme kapalı: gemiler birbirini itmez, yalnız çarpışma olayı bildirilir)
        for (let k = _ayOyBas[h]; k !== -1; k = _ayOySon[k]) {
          const p = oyuncular[k];
          if (!p || p.hp <= 0 || limanda(p.x, p.z) || a.tip === 'refakat') continue;
          const dx = a.x - p.x;
          const dz = a.z - p.z;
          const minMes = 21.0 * ((oA + (p.gemiOlcek || 1)) * 0.5);
          if (dx * dx + dz * dz >= minMes * minMes) continue;
          if (carpismaOlaylari) carpismaOlaylari.push({ aTip: 'npc', aIdx: i, bTip: 'oyuncu', bIdx: k });
        }
      }
    }
  }

  // 3) Oyuncu–Oyuncu Çarpışma Tespiti (ittirme kapalı: gemiler birbirini itmez, yalnız çarpışma olayı bildirilir)
  for (let i = 0; i < oLen; i++) {
    const a = oyuncular[i];
    if (!a || a.hp <= 0 || limanda(a.x, a.z)) continue;
    const oA = a.gemiOlcek || 1;
    const cx0 = Math.max(0, Math.min(_AY_EN - 1, Math.floor((a.x + _AY_OFSET) / _AY_HUCRE)));
    const cz0 = Math.max(0, Math.min(_AY_EN - 1, Math.floor((a.z + _AY_OFSET) / _AY_HUCRE)));
    const xMin = cx0 > 0 ? cx0 - 1 : 0, xMax = cx0 < _AY_EN - 1 ? cx0 + 1 : _AY_EN - 1;
    const zMin = cz0 > 0 ? cz0 - 1 : 0, zMax = cz0 < _AY_EN - 1 ? cz0 + 1 : _AY_EN - 1;
    for (let cx = xMin; cx <= xMax; cx++) {
      for (let cz = zMin; cz <= zMax; cz++) {
        const h = (cx << 4) | cz;
        for (let j = _ayOyBas[h]; j !== -1; j = _ayOySon[j]) {
          if (j <= i) continue;
          const b = oyuncular[j];
          if (!b || b.hp <= 0 || limanda(b.x, b.z)) continue;
          const dx = a.x - b.x;
          const dz = a.z - b.z;
          const minMes = 19.0 * ((oA + (b.gemiOlcek || 1)) * 0.5);
          if (dx * dx + dz * dz >= minMes * minMes) continue;
          if (carpismaOlaylari) carpismaOlaylari.push({ aTip: 'oyuncu', aIdx: i, bTip: 'oyuncu', bIdx: j });
        }
      }
    }
  }
}
