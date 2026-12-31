// Sunucu-taraflı piksel-doğru ada siluet maskeleri (Map 1 · 4K · client/src/render/dunya.js ile birebir eşleşir)
// Otomatik üretildi: 6 adet 4K ada × 240px 1-bit kuru-kara maskesi + ayna/kamera izdüşüm vektörleri.
import { karaAyarla } from './sim.js';
import { HARITALAR } from './haritalar.js';
import { HAM_MASKELER_KUZEY } from './adaMaskeleriKuzey.js';
import { HAM_MASKELER_MAP3 } from './adaMaskeleriMap3.js';
import { HAM_MASKELER_RUH } from './adaMaskeleriRuh.js';
import { HAM_MASKELER_CAM } from './adaMaskeleriCam.js';
import { HAM_MASKELER_BAHARAT } from './adaMaskeleriBaharat.js';
import { HAM_MASKELER_KARAYIP } from './adaMaskeleriKarayip.js';
import { HAM_MASKELER_ENDULUS } from './adaMaskeleriEndulus.js';
import { HAM_MASKELER_AVUSTRALYA } from './adaMaskeleriAvustralya.js';
import { HAM_MASKELER_MISIR } from './adaMaskeleriMisir.js';
import { HAM_MASKELER_JAPONYA } from './adaMaskeleriJaponya.js';
import { HAM_MASKELER_AFRIKA } from './adaMaskeleriAfrika.js';
import { HAM_MASKELER_SIBIRYA } from './adaMaskeleriSibirya.js';
import { HAM_MASKELER_KANADA } from './adaMaskeleriKanada.js';
import { HAM_MASKELER_MUSON } from './adaMaskeleriMuson.js';
import { HAM_MASKELER_CIN } from './adaMaskeleriCin.js';
import { HAM_MASKELER_AMAZON } from './adaMaskeleriAmazon.js'; // map1

const SAG_X = -0.9778024140774095;
const SAG_Z = 0.20952908873087345;
const YUK_X = -0.17177950029416045;
const YUK_Z = -0.8016376680394156;

let kuruldu = false;
const onbellekTest = new Map();

function b64Coz(b64) {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function haritaKaraFnUret(hamListe, haritaId) {
  const adalar = HARITALAR[haritaId]?.adalar || [], gorsel = HARITALAR[haritaId]?.adaGorsel || [];
  const veri = hamListe.map((m, i) => ({
    adaIdx: i,
    x: gorsel[i]?.mx != null ? m.x : adalar[i]?.[0] ?? m.x, // mx: resim kutusunun merkezi ada merkezinden ayrı
    z: gorsel[i]?.mx != null ? m.z : adalar[i]?.[1] ?? m.z,
    en: m.en,
    boy: m.boy,
    ayna: !!m.ayna,
    kw: m.kw,
    kh: m.kh,
    bits: b64Coz(m.b64)
  }));

  const karaMi = (A, x, z) => {
    const dx = x - A.x;
    const dz = z - A.z;
    let u = (dx * SAG_X + dz * SAG_Z) / A.en + 0.5;
    const w = (dx * YUK_X + dz * YUK_Z) / A.boy + 0.5;
    if (A.ayna) u = 1 - u;
    if (u < 0 || u > 1 || w < 0 || w > 1) return false;
    const ix = Math.min(A.kw - 1, (u * A.kw) | 0);
    const iy = Math.min(A.kh - 1, ((1 - w) * A.kh) | 0);
    const idx = iy * A.kw + ix;
    return ((A.bits[idx >> 3] >> (idx & 7)) & 1) === 1;
  };

  const test = (x, z, pay) => {
    for (let i = 0; i < veri.length; i++) {
      const A = veri[i];
      const r = (pay || 0) + (A.adaIdx === 0 ? 4.2 : 3.4);
      if (Math.abs(x - A.x) > A.en * 0.65 + r || Math.abs(z - A.z) > A.boy * 0.65 + r) continue;
      if (karaMi(A, x, z)) return true;
      if (r > 0) {
        const d = r * 0.7071;
        if (
          karaMi(A, x + r, z) || karaMi(A, x - r, z) || karaMi(A, x, z + r) || karaMi(A, x, z - r) ||
          karaMi(A, x + d, z + d) || karaMi(A, x - d, z + d) || karaMi(A, x + d, z - d) || karaMi(A, x - d, z - d)
        ) return true;
        // Geniş payda (NPC) dış halka küçük kayaları ıskalamasın: yarı yarıçapta ikinci halka
        if (r > 9) {
          const h = r * 0.5, e = h * 0.7071;
          if (
            karaMi(A, x + h, z) || karaMi(A, x - h, z) || karaMi(A, x, z + h) || karaMi(A, x, z - h) ||
            karaMi(A, x + e, z + e) || karaMi(A, x - e, z + e) || karaMi(A, x + e, z - e) || karaMi(A, x - e, z - e)
          ) return true;
        }
      }
    }
    return false;
  };
  test.adalar = veri;
  test.karaMi = karaMi;
  return test;
}

export function haritaKaraTestiAl(haritaId = 'map3') {
  const hid = haritaId === 'map1' ? 'map1' : haritaId === 'map2' ? 'map2' : haritaId === 'ruh' ? 'ruh' : haritaId === 'cam' ? 'cam' : haritaId === 'baharat' ? 'baharat' : haritaId === 'karayip' ? 'karayip' : haritaId === 'endulus' ? 'endulus' : haritaId === 'avustralya' ? 'avustralya' : haritaId === 'misir' ? 'misir' : haritaId === 'japonya' ? 'japonya' : haritaId === 'afrika' ? 'afrika' : haritaId === 'sibirya' ? 'sibirya' : haritaId === 'kanada' ? 'kanada' : haritaId === 'muson' ? 'muson' : haritaId === 'cin' ? 'cin' : 'map3';
  if (!onbellekTest.has(hid)) {
    const ham = hid === 'map2' ? HAM_MASKELER_KUZEY : hid === 'map3' ? HAM_MASKELER_MAP3 : hid === 'ruh' ? HAM_MASKELER_RUH : hid === 'cam' ? HAM_MASKELER_CAM : hid === 'baharat' ? HAM_MASKELER_BAHARAT : hid === 'karayip' ? HAM_MASKELER_KARAYIP : hid === 'endulus' ? HAM_MASKELER_ENDULUS : hid === 'avustralya' ? HAM_MASKELER_AVUSTRALYA : hid === 'misir' ? HAM_MASKELER_MISIR : hid === 'japonya' ? HAM_MASKELER_JAPONYA : hid === 'afrika' ? HAM_MASKELER_AFRIKA : hid === 'sibirya' ? HAM_MASKELER_SIBIRYA : hid === 'kanada' ? HAM_MASKELER_KANADA : hid === 'muson' ? HAM_MASKELER_MUSON : hid === 'cin' ? HAM_MASKELER_CIN : HAM_MASKELER_AMAZON;
    onbellekTest.set(hid, haritaKaraFnUret(ham, hid));
  }
  return onbellekTest.get(hid);
}

// ── Kıyıya gerçek uzaklık (m) · denizde +, karada − ──
// Seyir (rota, kayma, takılma) yalnız bunu kullanır: 8 noktalı halka testi dar yerde kendisiyle çelişip gemiyi kilitliyor,
// uzun rotada da kareyi 20–60 ms durduruyordu. Tablo harita başına ilk soruda bir kez kurulur.
const UZ_H = 2, UZ_TAVAN = 64; // hücre boyu ve ölçülen en büyük uzaklık (m)
const HALKA_PAY = 3.4, HALKA_C = .94; // eski halka testinin gövde payı ve ortalama erişimi: gemi kıyıya eskisi kadar yaklaşır

// Kare uzaklık dönüşümü (Felzenszwalb), tek satır
function uzaklikSatiri(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -1e12; z[1] = 1e12;
  for (let q = 1; q < n; q++) {
    let s;
    do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k >= 0);
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e12;
  }
  for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; d[q] = (q - v[j]) * (q - v[j]) + f[v[j]]; }
}
// dolu[i] === deger olan en yakın hücreye uzaklık (hücre sayısı)
function uzaklikAlani(dolu, deger, W, H) {
  const n = Math.max(W, H), A = new Float64Array(W * H), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let i = 0; i < W * H; i++) A[i] = dolu[i] === deger ? 0 : 1e9;
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = A[y * W + x]; uzaklikSatiri(f, H, d, v, z); for (let y = 0; y < H; y++) A[y * W + x] = d[y]; }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = A[y * W + x]; uzaklikSatiri(f, W, d, v, z); for (let x = 0; x < W; x++) A[y * W + x] = Math.sqrt(d[x]); }
  return A;
}
function uzaklikTablosu(kara, Y) {
  const N = Math.ceil(2 * Y / UZ_H) + 1, T = new Int16Array(N * N).fill(UZ_TAVAN * 100);
  const sinirla = i => Math.max(0, Math.min(N - 1, i));
  for (const A of kara.adalar) {
    const gx = A.en * .5 + A.boy * .13 + UZ_TAVAN, gz = A.en * .11 + A.boy * .6 + UZ_TAVAN; // eğik resim kutusunun dünyadaki sınırı
    const i0 = sinirla(Math.floor((A.x - gx + Y) / UZ_H)), i1 = sinirla(Math.ceil((A.x + gx + Y) / UZ_H));
    const j0 = sinirla(Math.floor((A.z - gz + Y) / UZ_H)), j1 = sinirla(Math.ceil((A.z + gz + Y) / UZ_H));
    const W = i1 - i0 + 1, H = j1 - j0 + 1, dolu = new Uint8Array(W * H), c = UZ_H / 4;
    let say = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = (i0 + i) * UZ_H - Y, z = (j0 + j) * UZ_H - Y;
      const n = kara.karaMi(A, x - c, z - c) + kara.karaMi(A, x + c, z - c) + kara.karaMi(A, x - c, z + c) + kara.karaMi(A, x + c, z + c);
      if (n >= 2) { dolu[j * W + i] = 1; say++; }
    }
    if (!say) continue;
    const dis = uzaklikAlani(dolu, 1, W, H), ic = uzaklikAlani(dolu, 0, W, H), ek = A.adaIdx === 0 ? .8 : 0; // liman adasının payı 0,8 m fazladır
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i, m = Math.round(((dolu[k] ? .5 - ic[k] : dis[k] - .5) * UZ_H - ek) * 100), g = (j0 + j) * N + i0 + i;
      if (m < T[g]) T[g] = m;
    }
  }
  return { T, N };
}

const onbellekKiyi = new Map();
// Seyir testi: (x, z, pay) → kıyıya pay + gövde payından yakın mı? `.mesafe(x, z)` kıyıya uzaklığı verir.
export function haritaKiyiTestiAl(haritaId = 'map3') {
  const kara = haritaKaraTestiAl(haritaId);
  if (!onbellekKiyi.has(kara)) {
    const Y = HARITALAR[haritaId]?.yaricap || 900;
    let T = null, N = 0;
    const mesafe = (x, z) => {
      if (!T) ({ T, N } = uzaklikTablosu(kara, Y));
      const u = Math.max(0, Math.min(N - 1.001, (x + Y) / UZ_H)), w = Math.max(0, Math.min(N - 1.001, (z + Y) / UZ_H));
      const i = u | 0, j = w | 0, fu = u - i, fw = w - j, k = j * N + i;
      return ((T[k] * (1 - fu) + T[k + 1] * fu) * (1 - fw) + (T[k + N] * (1 - fu) + T[k + N + 1] * fu) * fw) * .01;
    };
    const test = (x, z, pay) => mesafe(x, z) < ((pay || 0) + HALKA_PAY) * HALKA_C;
    test.mesafe = mesafe;
    onbellekKiyi.set(kara, test);
  }
  return onbellekKiyi.get(kara);
}

// İstemcide harita değiştiğinde eski haritaların ~1.62 MB Int16Array SDF kıyı tablolarını ve maske dizilerini serbest bırakır (sunucu tüm odalar için sıcak tutar)
export function istemciHaritaMaskeTahliye(aktifHaritaId) {
  if (kuruldu) return;
  const tut = haritaKaraTestiAl(aktifHaritaId);
  for (const k of [...onbellekKiyi.keys()]) if (k !== tut) onbellekKiyi.delete(k);
  for (const [hid, fn] of [...onbellekTest.entries()]) if (fn !== tut) onbellekTest.delete(hid);
}

export function sunucuKaraKur() {
  if (kuruldu) return;
  kuruldu = true;
  karaAyarla(haritaKiyiTestiAl('map1'), 'map1');
  karaAyarla(haritaKiyiTestiAl('map2'), 'map2');
  karaAyarla(haritaKiyiTestiAl('map3'), 'map3');
  karaAyarla(haritaKiyiTestiAl('ruh'), 'ruh');
  karaAyarla(haritaKiyiTestiAl('cam'), 'cam');
  karaAyarla(haritaKiyiTestiAl('baharat'), 'baharat');
  karaAyarla(haritaKiyiTestiAl('karayip'), 'karayip');
  karaAyarla(haritaKiyiTestiAl('endulus'), 'endulus');
  karaAyarla(haritaKiyiTestiAl('avustralya'), 'avustralya');
  karaAyarla(haritaKiyiTestiAl('misir'), 'misir');
  karaAyarla(haritaKiyiTestiAl('japonya'), 'japonya');
  karaAyarla(haritaKiyiTestiAl('afrika'), 'afrika');
  karaAyarla(haritaKiyiTestiAl('sibirya'), 'sibirya');
  karaAyarla(haritaKiyiTestiAl('kanada'), 'kanada');
  karaAyarla(haritaKiyiTestiAl('muson'), 'muson');
  karaAyarla(haritaKiyiTestiAl('cin'), 'cin');
}
