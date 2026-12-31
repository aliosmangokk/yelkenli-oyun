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

const kaliplar = new Map(), meshKalip = new WeakMap(), sira = []; // tür anahtarı → kalıp · mesh → önbellek · çıkarılmayı bekleyen dilimler
// O(1) hiyerarşi imzası: tersanede gövde/arma değişimini ve asenkron GLB yüklemesini (govde içindeki sar grubunu) 0 tahsisle anında yakalar
const meshImza = mesh => {
  const ch = mesh.children, n = ch.length;
  let h = (2166136261 ^ n) >>> 0;
  for (let i = 0; i < n; i++) {
    const c = ch[i], cn = c.children.length;
    h = Math.imul(h ^ c.id, 16777619) >>> 0;
    h = Math.imul(h ^ cn, 16777619) >>> 0;
    if (cn) {
      const c0 = c.children[0];
      h = Math.imul(h ^ c0.id ^ (c0.children.length << 16), 16777619) >>> 0;
    }
  }
  return h;
};
// Anahtar parçaların biçimidir (aynı türün gemileri biçimi paylaşır; aynı GLB'nin farklı boyC ölçekleri ayrışır). 32-bit FNV-1a: string üretimi sıfır!
const anahtar = mesh => {
  let h = (2166136261 ^ Math.round(mesh.scale.x * 16) ^ Math.round((mesh.userData?.boyC || 1) * 32)) >>> 0;
  parcalar(mesh, o => { h = Math.imul(h ^ (o.geometry.id >>> 0), 16777619) >>> 0; }, true);
  return h;
};

// 1. adım: yüzeyden nokta örnekleri (0 geçici dizi / matris üretimi)
const _ters = new THREE.Matrix4(), _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _L = [];
function ornekle(mesh) {
  mesh.updateMatrixWorld(true);
  _ters.copy(mesh.matrixWorld).invert(); _L.length = 0;
  let top = 0; parcalar(mesh, o => { _L.push(o); top += Math.min(520, o.geometry.attributes.position.count); });
  const pay = Math.min(1, ORNEK / Math.max(1, top));
  let adet = 0;
  for (let li = 0; li < _L.length; li++) adet += Math.max(1, Math.round(Math.min(520, _L[li].geometry.attributes.position.count) * pay));
  const N = new Float32Array(adet * 3);
  let en = 0, w = 0;
  for (let li = 0; li < _L.length; li++) {
    const o = _L[li], p = o.geometry.attributes.position, n = Math.max(1, Math.round(Math.min(520, p.count) * pay));
    _m.multiplyMatrices(_ters, o.matrixWorld);
    for (let i = 0; i < n; i++) {
      _v.fromBufferAttribute(p, (R() * p.count) | 0).applyMatrix4(_m);
      N[w++] = _v.x; N[w++] = _v.y; N[w++] = _v.z;
      if (_v.y > en) en = _v.y;
    }
  }
  _L.length = 0;
  return { N, en, ol: mesh.scale.x };
}

const KN = 96, KARE = new Int32Array(KN * KN), ONDE = new Float32Array(KN * KN); // 134 m'lik ekran ızgarası: en büyük gemiye bol gelir
const YI = new Int32Array(KN * KN), YX = new Float32Array(KN * KN), YY = new Float32Array(KN * KN), YGZ = new Int16Array(KN * KN), YKX = new Uint8Array(KN * KN), YKY = new Uint8Array(KN * KN);
const _basIdx = new Int32Array(YOL_N * 2), _yolP = new Int32Array(16), _on = [];
const donus = new THREE.Matrix4(), _s = new THREE.Vector3(), _y = new THREE.Vector3(), _d = new THREE.Vector3();
// 2. adım: bir yön diliminde görünen yüzey ve üstünden geçen yollar (2B ızgara komşuluğu: O(1) aday tarama, 0 nesne üretimi!)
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
  let ySay = 0;
  for (let kx = 0; kx < KN; kx++) {
    const taban = kx * KN;
    for (let ky = 0; ky < KN; ky++) {
      const k = taban + ky, i = KARE[k];
      if (i < 0) continue;
      const a = N[i], b = N[i + 1], c = N[i + 2], yi = ySay++;
      YI[yi] = i; YX[yi] = a * sx + b * sy + c * sz; YY[yi] = a * yx + b * yy + c * yz; YGZ[yi] = -1; YKX[yi] = kx; YKY[yi] = ky;
      KARE[k] = yi; // hücre artık doğrudan Y dizisindeki indisi tutar (6 m = en çok ±5 hücre!)
    }
  }
  const D = { yol: [], vurus: VURUS.map(() => []) };
  if (ySay < 8) return D;
  // Yollar: başlangıçlar yüzeye eşit dağılır, her adım 1,8-6 m ötedeki gerçek bir noktaya tutunur
  let basSay = 0;
  for (let n = 0; n < YOL_N * 2 && D.yol.length < YOL_N; n++) {
    let p = 0, uz = -1;
    for (let j = 0; j < 8; j++) {
      const q = (R() * ySay) | 0, qx = YX[q], qy = YY[q]; let e = 1e9;
      for (let bi = 0; bi < basSay; bi++) { const b = _basIdx[bi], dx = YX[b] - qx, dy = YY[b] - qy, d2 = dx * dx + dy * dy; if (d2 < e) e = d2; }
      if (e > uz) { uz = e; p = q; }
    }
    _basIdx[basSay++] = p;
    let a = R() * TAU, pSay = 1; YGZ[p] = n; _yolP[0] = YI[p]; const adim = 4 + (R() * 4 | 0);
    for (let j = 0; j < adim; j++) {
      let q = -1, enD = 1e9; const c = Math.cos(a), s = Math.sin(a), px = YX[p], py = YY[p];
      const kx0 = Math.max(0, YKX[p] - 5), kx1 = Math.min(KN - 1, YKX[p] + 5);
      const ky0 = Math.max(0, YKY[p] - 5), ky1 = Math.min(KN - 1, YKY[p] + 5);
      for (let kx = kx0; kx <= kx1; kx++) {
        const taban = kx * KN;
        for (let ky = ky0; ky <= ky1; ky++) {
          const w = KARE[taban + ky]; if (w < 0 || YGZ[w] === n) continue;
          const dx = YX[w] - px, dy = YY[w] - py, u2 = dx * dx + dy * dy; if (u2 < 3.24 || u2 > 36) continue;
          const u = Math.sqrt(u2), ile = (dx * c + dy * s) / u; if (ile < .5) continue;
          const m = u * .35 + (1 - ile) * 3 + R() * 2.4; if (m < enD) { q = w; enD = m; }
        }
      }
      if (q < 0) break;
      a = Math.atan2(YY[q] - py, YX[q] - px) + (R() - .5) * .5; YGZ[q] = n; _yolP[pSay++] = YI[q]; p = q;
    }
    if (pSay > 2) D.yol.push(yolYazSay(N, _yolP, pSay));
  }
  // Şimşeğin düştüğü yerler: gövdenin kameraya bakan yüzünde, küpeşteye yakın noktalar
  _on.length = 0; let x0 = 1e9, x1 = -1e9;
  for (let i = 0; i < N.length; i += 3) if (N[i + 1] < en * .24 && N[i + 1] > su && N[i] * _d.x + N[i + 2] * _d.z > 0) { _on.push(i); if (N[i] < x0) x0 = N[i]; if (N[i] > x1) x1 = N[i]; }
  if (_on.length) VURUS.forEach((o, z) => { for (let n = 0; n < VURUS_N; n++) {
    const hx = x0 + (x1 - x0) * (o + (R() - .5) * .12); let e = _on[0], enD = 1e9;
    for (let j = 0; j < 40; j++) { const i = _on[(R() * _on.length) | 0], u = Math.abs(N[i] - hx) - N[i + 1] * .6; if (u < enD) { enD = u; e = i; } }
    D.vurus[z].push(new THREE.Vector3(N[e], N[e + 1], N[e + 2]));
  } });
  return D;
}
const yolYazSay = (N, I, say) => { const F = new Float32Array(say * 3); for (let j = 0; j < say; j++) { const i = I[j]; F[j * 3] = N[i]; F[j * 3 + 1] = N[i + 1]; F[j * 3 + 2] = N[i + 2]; } return F; };
const _direkU = new Int32Array(ORNEK), _direkP = new Int32Array(8);

function direkCikar({ N, en, ol }) {
  const L = [], esik = en * .22; let uSay = 0;
  for (let i = 0; i < N.length; i += 3) if (N[i + 1] > esik) _direkU[uSay++] = i;
  const uz = (a, b) => Math.hypot(N[a] - N[b], N[a + 1] - N[b + 1], N[a + 2] - N[b + 2]) * ol;
  if (uSay) for (let n = 0; n < DIREK_N * 4 && L.length < DIREK_N; n++) {
    let p = _direkU[(R() * uSay) | 0], pSay = 1; _direkP[0] = p; const adim = 2 + (R() * 3 | 0);
    for (let j = 0; j < adim; j++) {
      let q = -1, enD = 1e9; // rastgele denenen noktalardan 1,5-6,5 m ötede en yakını
      for (let d = 0; d < 14; d++) { const w = _direkU[(R() * uSay) | 0], u = uz(p, w); if (u > 1.5 && u < 6.5 && u < enD) { q = w; enD = u; } }
      if (q < 0) break; _direkP[pSay++] = p = q;
    }
    if (pSay > 1) L.push(yolYazSay(N, _direkP, pSay));
  }
  return L;
}

function kalipAl(mesh, direkHemen = true) {
  const im = meshImza(mesh), ol = Math.round(mesh.scale.x * 16), on = meshKalip.get(mesh);
  if (on && on.im === im && on.ol === ol) {
    if (direkHemen && !on.K.direk) on.K.direk = direkCikar(on.K);
    return on.K;
  }
  const k = anahtar(mesh); let K = kaliplar.get(k);
  if (!K) kaliplar.set(k, K = { ...ornekle(mesh), dilim: new Array(YON_N).fill(null), kalan: YON_N, direk: null });
  if (direkHemen && !K.direk) K.direk = direkCikar(K);
  meshKalip.set(mesh, { im, ol, k, K });
  return K;
}
const dilimNo = mesh => { const m = mesh.matrixWorld.elements; return ((Math.round(Math.atan2(-m[2], m[0]) / TAU * YON_N) % YON_N) + YON_N) % YON_N; };
function dilimAl(K, d) {
  let D = K.dilim[d];
  if (!D) {
    if (!K.direk) K.direk = direkCikar(K);
    D = K.dilim[d] = dilimCikar(K, d);
    if (!--K.kalan) K.N = null; // bütün dilimler çıkınca örnekler bırakılır
  }
  return D;
}

export const elektrikKalibi = {
  // Gülle havadayken çağrılır: türün kalıbı yoksa sıraya girer, isabetten önce kare kare çıkarılır
  hazirla(mesh) {
    const im = meshImza(mesh), ol = Math.round(mesh.scale.x * 16), on = meshKalip.get(mesh);
    if (on && on.im === im && on.ol === ol) return;
    const k = anahtar(mesh);
    if (kaliplar.has(k)) { meshKalip.set(mesh, { im, ol, k, K: kaliplar.get(k) }); return; }
    for (let i = 0; i < sira.length; i++) if (sira[i].k === k || sira[i].mesh === mesh) return;
    sira.push({ k, mesh, d: -2, im: undefined });
  },
  // Yükleme ekranında kendi gemimin kalıbı bütünüyle çıkarılır (kod da böylece ısınır)
  hemen(mesh) { const K = kalipAl(mesh, true); for (let d = 0; d < YON_N; d++) dilimAl(K, d); },
  // Karede en çok bir adım işler (örnekleme → direk → yön dilimleri). GLB bu sırada yüklendiyse yeni gövdeye geçer
  adim() {
    const q = sira[0]; if (!q) return;
    if (q.im !== undefined && q.im !== meshImza(q.mesh)) { q.k = anahtar(q.mesh); q.d = -2; q.im = undefined; return; }
    if (q.d === -2) { q.im = meshImza(q.mesh); q.K = kalipAl(q.mesh, false); q.d = -1; return; }
    if (q.d === -1) { if (!q.K.direk) q.K.direk = direkCikar(q.K); q.d = 0; q.mesh.updateWorldMatrix(true, false); q.bas = dilimNo(q.mesh); return; }
    dilimAl(q.K, (q.bas + (q.d & 1 ? (q.d + 1) >> 1 : YON_N - (q.d >> 1))) % YON_N); // önce geminin o anki yönü ve komşuları
    if (++q.d >= YON_N) sira.shift();
  },
  // Geminin o anki yönüne uyan yollar ve vuruş noktaları (gemi yerel)
  al(mesh) { const K = kalipAl(mesh, false); return dilimAl(K, dilimNo(mesh)); },
  direk: mesh => kalipAl(mesh, true).direk,
  get sayi() { return kaliplar.size; }
};
