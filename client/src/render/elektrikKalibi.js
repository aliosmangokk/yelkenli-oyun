// Fırtına Çağıran'ın elektrik kalıbı: bir gemi türünün üstünde elektriğin yürüyeceği hazır yollar.
// Tür başına bir kez çıkarılır, o türün bütün gemileri aynı kalıbı kullanır; savaşta gemi yüzeyi taranmaz.
// Noktalar gemi yereldir: gemi dönse, yatsa, ilerlese de kalıp geçerlidir, yalnız geminin o anki yerine taşınır.
import * as THREE from 'three';
import { KAMERA_YON, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

const TAU = Math.PI * 2, R = Math.random;
const YON_N = 12;      // geminin kameraya göre yönü: 30°'lik dilimler. Her dilimde yalnız kameranın gördüğü yüzey kullanılır
const YOL_N = 24;      // dilim başına hazır yol
const DIREK_N = 16;    // direk ve yelkende gezen yollar (yönden bağımsız)
const VURUS = [.15, .50, .85], VURUS_N = 6; // şimşeğin düşeceği yerler: gövde boyunca oran, her birinde kaç nokta
const ORNEK = 7000;    // gemi başına en çok yüzey örneği

// Geminin kendi parçaları. Gölge kopyası, parlama katmanı, görünmeyen parça ve bayrak (her kaptanda ayrı kopyadır) sayılmaz
function parcalar(mesh, f, hepsi = false) {
  for (const c of mesh.children) gez(c, f, hepsi);
  if (mesh.isMesh) f(mesh);
}
function gez(o, f, hepsi) {
  const u = o.userData;
  if (!(o.visible || hepsi) || u?.sabitGolge || u?.parlamaKatmani || u?.bayrak || u?.rol === 'bayrak') return;
  if (o.isMesh && o.geometry?.attributes?.position) f(o);
  for (const c of o.children) gez(c, f, hepsi);
}

const kaliplar = new Map(), sira = []; // tür anahtarı → kalıp · çıkarılmayı bekleyen dilimler
// Anahtar parçaların biçimidir (aynı türün gemileri biçimi paylaşır). Savaşta gizlenip açılan parça türü değiştirmez
const anahtar = mesh => { let k = Math.round(mesh.scale.x * 4) + ''; parcalar(mesh, o => { k += ':' + o.geometry.id; }, true); return k; };

// 1. adım: yüzeyden nokta örnekleri
function ornekle(mesh) {
  mesh.updateMatrixWorld(true);
  const ters = mesh.matrixWorld.clone().invert(), m = new THREE.Matrix4(), v = new THREE.Vector3(), L = [], N = [];
  let top = 0; parcalar(mesh, o => { L.push(o); top += Math.min(520, o.geometry.attributes.position.count); });
  const pay = Math.min(1, ORNEK / Math.max(1, top)); let en = 0;
  for (const o of L) {
    const p = o.geometry.attributes.position, n = Math.max(1, Math.round(Math.min(520, p.count) * pay)); m.multiplyMatrices(ters, o.matrixWorld);
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, (R() * p.count) | 0).applyMatrix4(m); N.push(v.x, v.y, v.z); if (v.y > en) en = v.y; }
  }
  return { N: new Float32Array(N), en, ol: mesh.scale.x };
}

const KN = 96, KARE = new Int32Array(KN * KN), ONDE = new Float32Array(KN * KN); // 134 m'lik ekran ızgarası: en büyük gemiye bol gelir
const donus = new THREE.Matrix4(), _s = new THREE.Vector3(), _y = new THREE.Vector3(), _d = new THREE.Vector3();
// 2. adım: bir yön diliminde görünen yüzey ve üstünden geçen yollar
function dilimCikar(K, d) {
  const { N, en, ol } = K, su = en * .02;
  donus.makeRotationY(-d / YON_N * TAU); // kamera eksenlerini geminin yereline çevirir
  _s.copy(KAMERA_SAG).transformDirection(donus); _y.copy(KAMERA_YUKARI).transformDirection(donus); _d.copy(KAMERA_YON).transformDirection(donus);
  // Ekranı 1,4 metrelik karelere böl, her karede en öndeki noktayı tut: yelkenin arkasında kalan borda elenir
  const sx = _s.x * ol, sy = _s.y * ol, sz = _s.z * ol, yx = _y.x * ol, yy = _y.y * ol, yz = _y.z * ol, dx1 = _d.x, dy1 = _d.y, dz1 = _d.z;
  KARE.fill(-1);
  for (let i = 0; i < N.length; i += 3) {
    const a = N[i], b = N[i + 1], c = N[i + 2]; if (b <= su) continue;
    const kx = ((a * sx + b * sy + c * sz) / 1.4 + KN / 2) | 0, ky = ((a * yx + b * yy + c * yz) / 1.4 + KN / 2) | 0; if (kx < 0 || ky < 0 || kx >= KN || ky >= KN) continue;
    const k = kx * KN + ky, z = a * dx1 + b * dy1 + c * dz1; if (KARE[k] < 0 || z > ONDE[k]) { KARE[k] = i; ONDE[k] = z; }
  }
  const Y = []; for (let k = 0; k < KARE.length; k++) if (KARE[k] >= 0) { const i = KARE[k], a = N[i], b = N[i + 1], c = N[i + 2]; Y.push({ i, x: a * sx + b * sy + c * sz, y: a * yx + b * yy + c * yz, gz: -1 }); }
  const D = { yol: [], vurus: VURUS.map(() => []) };
  if (Y.length < 8) return D;
  // Yollar: başlangıçlar yüzeye eşit dağılır, her adım 1,8-6 m ötedeki gerçek bir noktaya tutunur
  const baslar = [];
  for (let n = 0; n < YOL_N * 2 && D.yol.length < YOL_N; n++) {
    let p = null, uz = -1;
    for (let j = 0; j < 8; j++) { const q = Y[(R() * Y.length) | 0]; let e = 1e9; for (const b of baslar) e = Math.min(e, (b.x - q.x) ** 2 + (b.y - q.y) ** 2); if (e > uz) { uz = e; p = q; } }
    baslar.push(p);
    let a = R() * TAU; p.gz = n; const P = [p], adim = 4 + (R() * 4 | 0);
    for (let j = 0; j < adim; j++) {
      let q = null, enD = 1e9; const c = Math.cos(a), s = Math.sin(a);
      for (let i = 0; i < Y.length; i++) {
        const w = Y[i], dx = w.x - p.x, dy = w.y - p.y, u2 = dx * dx + dy * dy; if (u2 < 3.24 || u2 > 36 || w.gz === n) continue; // gz: bu yolun geçtiği nokta
        const u = Math.sqrt(u2), ile = (dx * c + dy * s) / u; if (ile < .5) continue;
        const m = u * .35 + (1 - ile) * 3 + R() * 2.4; if (m < enD) { q = w; enD = m; }
      }
      if (!q) break;
      a = Math.atan2(q.y - p.y, q.x - p.x) + (R() - .5) * .5; q.gz = n; P.push(q); p = q;
    }
    if (P.length > 2) D.yol.push(yolYaz(N, P.map(q => q.i)));
  }
  // Şimşeğin düştüğü yerler: gövdenin kameraya bakan yüzünde, küpeşteye yakın noktalar
  const on = []; let x0 = 1e9, x1 = -1e9;
  for (let i = 0; i < N.length; i += 3) if (N[i + 1] < en * .24 && N[i + 1] > su && N[i] * _d.x + N[i + 2] * _d.z > 0) { on.push(i); x0 = Math.min(x0, N[i]); x1 = Math.max(x1, N[i]); }
  if (on.length) VURUS.forEach((o, z) => { for (let n = 0; n < VURUS_N; n++) {
    const hx = x0 + (x1 - x0) * (o + (R() - .5) * .12); let e = on[0], enD = 1e9;
    for (let j = 0; j < 40; j++) { const i = on[(R() * on.length) | 0], u = Math.abs(N[i] - hx) - N[i + 1] * .6; if (u < enD) { enD = u; e = i; } }
    D.vurus[z].push(new THREE.Vector3(N[e], N[e + 1], N[e + 2]));
  } });
  return D;
}
const yolYaz = (N, I) => { const F = new Float32Array(I.length * 3); I.forEach((i, j) => { F[j * 3] = N[i]; F[j * 3 + 1] = N[i + 1]; F[j * 3 + 2] = N[i + 2]; }); return F; };

function direkCikar({ N, en, ol }) {
  const U = [], L = []; for (let i = 0; i < N.length; i += 3) if (N[i + 1] > en * .22) U.push(i);
  const uz = (a, b) => Math.hypot(N[a] - N[b], N[a + 1] - N[b + 1], N[a + 2] - N[b + 2]) * ol;
  if (U.length) for (let n = 0; n < DIREK_N * 4 && L.length < DIREK_N; n++) {
    let p = U[(R() * U.length) | 0]; const P = [p], adim = 2 + (R() * 3 | 0);
    for (let j = 0; j < adim; j++) {
      let q = -1, enD = 1e9; // rastgele denenen noktalardan 1,5-6,5 m ötede en yakını
      for (let d = 0; d < 14; d++) { const w = U[(R() * U.length) | 0], u = uz(p, w); if (u > 1.5 && u < 6.5 && u < enD) { q = w; enD = u; } }
      if (q < 0) break; P.push(p = q);
    }
    if (P.length > 1) L.push(yolYaz(N, P));
  }
  return L;
}

function kalipAl(mesh) {
  const k = anahtar(mesh); let K = kaliplar.get(k);
  if (!K) { kaliplar.set(k, K = { ...ornekle(mesh), dilim: new Array(YON_N).fill(null), kalan: YON_N, direk: null }); K.direk = direkCikar(K); }
  return K;
}
const dilimNo = mesh => { const m = mesh.matrixWorld.elements; return ((Math.round(Math.atan2(-m[2], m[0]) / TAU * YON_N) % YON_N) + YON_N) % YON_N; };
function dilimAl(K, d) {
  let D = K.dilim[d];
  if (!D) { D = K.dilim[d] = dilimCikar(K, d); if (!--K.kalan) K.N = null; } // bütün dilimler çıkınca örnekler bırakılır
  return D;
}

export const elektrikKalibi = {
  // Gülle havadayken çağrılır: türün kalıbı yoksa sıraya girer, isabetten önce kare kare çıkarılır
  hazirla(mesh) {
    const k = anahtar(mesh); if (kaliplar.has(k) || sira.some(q => q.k === k)) return;
    sira.push({ k, mesh, d: -1 });
  },
  // Yükleme ekranında kendi gemimin kalıbı bütünüyle çıkarılır (kod da böylece ısınır)
  hemen(mesh) { const K = kalipAl(mesh); for (let d = 0; d < YON_N; d++) dilimAl(K, d); },
  // Karede en çok bir dilim çıkarır. İş yoksa hiçbir şey yapmaz
  adim() {
    const q = sira[0]; if (!q) return;
    if (q.d < 0) { q.K = kalipAl(q.mesh); q.d = 0; q.bas = dilimNo(q.mesh); return; }
    dilimAl(q.K, (q.bas + (q.d & 1 ? (q.d + 1) >> 1 : YON_N - (q.d >> 1))) % YON_N); // önce geminin o anki yönü ve komşuları
    if (++q.d >= YON_N) sira.shift();
  },
  // Geminin o anki yönüne uyan yollar ve vuruş noktaları (gemi yerel)
  al(mesh) { const K = kalipAl(mesh); return dilimAl(K, dilimNo(mesh)); },
  direk: mesh => kalipAl(mesh).direk,
  get sayi() { return kaliplar.size; }
};
