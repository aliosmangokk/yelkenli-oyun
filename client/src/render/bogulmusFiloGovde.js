// BOĞULMUŞ FİLO GÖVDESİ — Dipsiz Hükümdar ('hukumdar') & Lanetli Boğulmuşlar ('muhafiz').
// Özgün mitolojik lanetli su altı savaş gemisi:
// • Tırtıklı Tırpan-Çene Pruvası + Bölünmüş İmparatorluk Taçlı Kurukafa + 3B Dövme Çapa Zincirleri
// • Dış Leviathan Kemik-Demir Kaburgaları & Gövde İçinden Parlayan Abis Kaburga Yarığı
// • Batık Borulu-Org Gotik Katedral Kıçı (kubbe yok! 9 / 5 kademeli org borusu + sivri vitray + demir kafes fenerler)
// • Kıç Güverte Zincirli Abis Kasası ('hukumdar') + Organik Islak Yosun Perdeleri
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { kalipParca, kalipSerit, kalipDoku, kalipMalzeme } from './gemiKalip.js';
import { yansimaUniform } from './kraliyetKalyonuGovde.js';
import { PARCA, SERIT, DUZ } from './bogulmusFiloKalip.js';
import { GIZLI_HUKUMDAR, GIZLI_MUHAFIZ, gizliSil } from './bogulmusFiloGizli.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const R = (a, b, t) => a + (b - a) * t;
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const st = (a, b, x) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---- Ortak geometri kurucuları ----
const geoYap = (pos, uv, idx) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

function ag(nu, nv, f, ters = false) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const [p, u, v] = f(i / nu, j / nv);
      pos.push(p.x, p.y, p.z);
      uv.push(u, v);
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      ters ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
    }
  }
  return geoYap(pos, uv, idx);
}

const duzle = g => {
  g = g.index ? g.toNonIndexed() : g;
  for (const ad of Object.keys(g.attributes)) {
    if (!['position', 'normal', 'uv', 'color'].includes(ad)) g.deleteAttribute(ad);
  }
  return g;
};

const ayna = k => {
  const h = duzle(k).clone();
  for (const ad of ['position', 'normal']) {
    const a = h.attributes[ad];
    for (let i = 0; i < a.count; i++) a.setZ(i, -a.getZ(i));
  }
  for (const ad of Object.keys(h.attributes)) {
    const q = h.attributes[ad], n = q.itemSize, a = q.array;
    for (let i = 0; i < q.count; i += 3) {
      for (let m = 0; m < n; m++) {
        const t = a[i * n + m];
        a[i * n + m] = a[(i + 1) * n + m];
        a[(i + 1) * n + m] = t;
      }
    }
  }
  return h;
};

const boya = (g, f) => {
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const val = typeof f === 'number' ? f : f(p.getX(i), p.getY(i), p.getZ(i));
    c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = val;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
};

const pahli = (bx, by, bz, pah = .03) => {
  const q = Math.min(pah, bx * .3, by * .3, bz * .3), a = bx / 2 - q, b = by / 2 - q;
  const s = new THREE.Shape();
  s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: bz - q * 2, bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelSegments: 1 }).translate(0, 0, -bz / 2 + q);
};

const boru = (l, r0, r1, n, k = 6) => {
  const c = new THREE.CatmullRomCurve3(l), g = new THREE.TubeGeometry(c, n, 1, k), p = g.attributes.position, o = V(0, 0, 0);
  for (let i = 0; i <= n; i++) {
    c.getPointAt(i / n, o);
    const r = R(r0, r1, i / n);
    for (let j = 0; j <= k; j++) {
      const a = i * (k + 1) + j;
      p.setXYZ(a, o.x + (p.getX(a) - o.x) * r, o.y + (p.getY(a) - o.y) * r, o.z + (p.getZ(a) - o.z) * r);
    }
  }
  g.computeVertexNormals();
  return g;
};

const cubuk = (a, b, r0, r1, k = 8) => {
  const y = b.clone().sub(a);
  return new THREE.CylinderGeometry(r1, r0, y.length(), k)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), y.normalize()))
    .translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
};

// 3B dövme çapa zinciri (eğri boyunca birbirine geçen halkalar)
function zincirEgrisi(noktalar, halkaR = .14, telR = .042, adim = .27) {
  const c = new THREE.CatmullRomCurve3(noktalar);
  const boy = c.getLength(), n = Math.max(4, Math.round(boy / adim)), parcalar = [];
  const t = V(0, 0, 0), p = V(0, 0, 0), ref = V(1, 0, 0), m4 = new THREE.Matrix4();
  const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    c.getPointAt(u, p); c.getTangentAt(u, t).normalize();
    q1.setFromUnitVectors(ref, t);
    q2.setFromAxisAngle(t, (i % 2) * (Math.PI / 2) + .25);
    m4.compose(p, q2.multiply(q1), V(1.42, .84, .84));
    const g = new THREE.TorusGeometry(halkaR, telR, 4, 7);
    g.applyMatrix4(m4);
    parcalar.push(g);
  }
  return parcalar;
}

// Sivri Gotik lancet cam şekli (PARCA.pencere ile tam uyumlu)
function gotikCamGeo() {
  const w = .27, a = .50, b = .20, tepe = .70, k = 8;
  const s = new THREE.Shape();
  s.moveTo(w, -a); s.lineTo(w, b);
  for (let i = 1; i <= k; i++) {
    const t = i / k;
    s.lineTo(w * Math.pow(Math.cos(t * Math.PI / 2), .82), b + (tepe - b) * Math.pow(Math.sin(t * Math.PI / 2), .88));
  }
  for (let i = 1; i < k; i++) {
    const t = 1 - i / k;
    s.lineTo(-w * Math.pow(Math.cos(t * Math.PI / 2), .82), b + (tepe - b) * Math.pow(Math.sin(t * Math.PI / 2), .88));
  }
  s.lineTo(-w, b); s.lineTo(-w, -a); s.closePath();
  const g = new THREE.ShapeGeometry(s, 6), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (w * 2) + .5, (p.getY(i) + a) / (tepe + a));
  return g;
}

// ---- Ortak prosedürel dokular (tüm gemiler paylaşır) ----
let _dokuSet = null;
function ortakDokular() {
  if (_dokuSet) return _dokuSet;
  const yol = a => kalipDoku(
    `/gemi-kalip/bogulmus_filo${a}.webp`,
    a.endsWith('normal') ? '#8080ff' : a.endsWith('orm') ? '#ff7090' : '#2a4658'
  );
  const uc = o => [yol(o + '_renk'), yol(o + '_normal'), yol(o + '_orm')];
  const [br, bn, bo] = uc('_borda');
  const [gr, gn, go] = uc('_guverte');
  gr.colorSpace = THREE.SRGBColorSpace;
  for (const t of [gr, gn, go]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; }
  const [kr, kn, ko] = uc('');

  // 1. Sivri Gotik vitray cam dokusu (parlak abis turkuazı + koyu kurşun kafes)
  const cCam = document.createElement('canvas'); cCam.width = 128; cCam.height = 256;
  const gC = cCam.getContext('2d');
  const radC = gC.createRadialGradient(64, 138, 10, 64, 128, 146);
  radC.addColorStop(0, '#f2feff');
  radC.addColorStop(.38, '#42f4ff');
  radC.addColorStop(.78, '#0c7f99');
  radC.addColorStop(1, '#07222d');
  gC.fillStyle = radC; gC.fillRect(0, 0, 128, 256);
  // Kurşun Gotik tracery
  gC.strokeStyle = 'rgba(8,16,22,.92)'; gC.fillStyle = 'rgba(8,16,22,.92)';
  gC.fillRect(60, 0, 8, 256);
  for (const y of [64, 128, 192]) gC.fillRect(0, y, 128, 6);
  gC.lineWidth = 5;
  for (let y = 32; y < 256; y += 64) {
    gC.beginPath(); gC.moveTo(0, y); gC.lineTo(64, y - 28); gC.lineTo(128, y); gC.stroke();
  }
  const camTex = new THREE.CanvasTexture(cCam); camTex.anisotropy = 8;

  // 2. Gövde içi parlayan Abis Kaburga Yarığı çekirdek dokusu
  const cCek = document.createElement('canvas'); cCek.width = 256; cCek.height = 128;
  const gK = cCek.getContext('2d');
  const grK = gK.createLinearGradient(0, 0, 0, 128);
  grK.addColorStop(0, '#072430');
  grK.addColorStop(.22, '#14d8f2');
  grK.addColorStop(.50, '#e8fcff');
  grK.addColorStop(.78, '#14e8ff');
  grK.addColorStop(1, '#06202a');
  gK.fillStyle = grK; gK.fillRect(0, 0, 256, 128);
  // Organik kostik enerji damarları & karanlık kenar gölgesi
  for (let i = 0; i < 14; i++) {
    const x = i * 19 + 8;
    const rg = gK.createRadialGradient(x, 64 + Math.sin(i * 1.7) * 14, 3, x, 64, 28);
    rg.addColorStop(0, 'rgba(244,255,255,.85)');
    rg.addColorStop(1, 'rgba(10,160,190,0)');
    gK.fillStyle = rg; gK.fillRect(x - 30, 0, 60, 128);
  }
  const edgeK = gK.createLinearGradient(0, 0, 256, 0);
  edgeK.addColorStop(0, 'rgba(5,14,20,.88)');
  edgeK.addColorStop(.12, 'rgba(5,14,20,0)');
  edgeK.addColorStop(.88, 'rgba(5,14,20,0)');
  edgeK.addColorStop(1, 'rgba(5,14,20,.88)');
  gK.fillStyle = edgeK; gK.fillRect(0, 0, 256, 128);
  const cekTex = new THREE.CanvasTexture(cCek); cekTex.anisotropy = 8;

  // 3. Organik sarkan ıslak yosun / kelp perdesi dokusu (512x512 alphaTest: 0.34)
  const yosunTex = yosunDokusuUret();

  _dokuSet = { br, bn, bo, gr, gn, go, kr, kn, ko, camTex, cekTex, yosunTex };
  return _dokuSet;
}

export function yosunDokusuUret() {
  if (_dokuSet?.yosunTex) return _dokuSet.yosunTex;
  const W = 512, c = document.createElement('canvas'); c.width = c.height = W;
  const g = c.getContext('2d');
  g.clearRect(0, 0, W, W);
  let seed = 9187;
  const rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Üstte gövdeye yapışan koyu yosun saçak bandı
  const topGrad = g.createLinearGradient(0, 0, 0, 68);
  topGrad.addColorStop(0, 'rgba(19, 49, 44, 0.96)');
  topGrad.addColorStop(.7, 'rgba(26, 66, 58, 0.85)');
  topGrad.addColorStop(1, 'rgba(20, 52, 46, 0)');
  g.fillStyle = topGrad;
  g.fillRect(0, 0, W, 68);

  // 28 adet organik kıvrılan ıslak kelp şeridi & sarkan lifler (asla kutu değil!)
  for (let s = 0; s < 28; s++) {
    const x0 = (s + .2 + rn() * .6) * (W / 28);
    const len = 175 + rn() * 320;
    const baseW = 5 + rn() * 11;
    const faz = rn() * Math.PI * 2;
    const amp = 7 + rn() * 14;
    const ton = rn();
    const col = ton < .35 ? '#163d38' : ton < .72 ? '#21534a' : '#2f6c5e';
    const hi = ton < .5 ? '#468a7c' : '#58a391';

    g.beginPath();
    const steps = 18;
    const pts = [];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const y = t * len;
      const x = x0 + Math.sin(t * 5.2 + faz) * amp * t;
      const w = baseW * (1 - t * .86) * (.72 + .28 * Math.sin(t * 14 + s));
      pts.push([x, y, w]);
    }
    g.moveTo(pts[0][0] - pts[0][2], 0);
    for (let k = 0; k <= steps; k++) g.lineTo(pts[k][0] - pts[k][2], pts[k][1]);
    for (let k = steps; k >= 0; k--) g.lineTo(pts[k][0] + pts[k][2], pts[k][1]);
    g.closePath();
    g.fillStyle = col;
    g.fill();

    // Islak parlak orta damar + yan yaprakçıklar
    g.strokeStyle = hi; g.lineWidth = Math.max(1.2, baseW * .22);
    g.beginPath();
    for (let k = 0; k <= steps; k++) {
      k === 0 ? g.moveTo(pts[k][0], pts[k][1]) : g.lineTo(pts[k][0], pts[k][1]);
    }
    g.stroke();

    // Küçük organik yan yaprak çıkıntıları
    for (let k = 2; k < steps - 2; k += 2) {
      if (rn() < .42) continue;
      const [px, py, pw] = pts[k], dir = (k + s) % 2 ? 1 : -1;
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(px, py - 4);
      g.quadraticCurveTo(px + dir * (pw + 11), py + 8, px + dir * (pw + 5), py + 24);
      g.quadraticCurveTo(px + dir * 2, py + 14, px, py + 8);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function bogulmusDokulariOnIsit() {
  ortakDokular();
}

// Tip başına paylaşımlı malzemeler (3 Muhafız aynı malzemeyi ve GPU shader programını paylaşır!)
const _govdeMatCache = new Map();
function malzemelerKur(tip, kesmeDuzlemi) {
  const anahtar = tip + '|' + (kesmeDuzlemi ? (kesmeDuzlemi.constant ?? '1') : '0');
  if (_govdeMatCache.has(anahtar)) {
    const k = _govdeMatCache.get(anahtar);
    if (kesmeDuzlemi) {
      for (const m of Object.values(k)) m.clippingPlanes = [kesmeDuzlemi];
    }
    return k;
  }
  const d = ortakDokular();
  const clip = kesmeDuzlemi ? [kesmeDuzlemi] : [];
  const uyg = m => {
    m.clippingPlanes = clip;
    m.clipShadows = !!kesmeDuzlemi;
    m.userData.paylasimli = true;
    return m;
  };
  const m = {
    govde: uyg(kalipMalzeme(d.br, d.bn, d.bo, yansimaUniform.uGuc, { ayna: .54, gunes: 1.35, capraz: 1.65 })),
    guverte: uyg(new THREE.MeshStandardMaterial({ map: d.gr, normalMap: d.gn, roughnessMap: d.go, roughness: 1, metalness: .08, vertexColors: true })),
    kalip: uyg(kalipMalzeme(d.kr, d.kn, d.ko, yansimaUniform.uGuc, { ayna: .52, gunes: 1.45, capraz: 2.1 })),
    cam: uyg(new THREE.MeshStandardMaterial({ map: d.camTex, emissiveMap: d.camTex, emissive: new THREE.Color('#28f4ff'), emissiveIntensity: .92, roughness: .28, metalness: .1 })),
    cekirdek: uyg(new THREE.MeshStandardMaterial({ map: d.cekTex, emissiveMap: d.cekTex, emissive: new THREE.Color('#14f0ff'), emissiveIntensity: 1.35, roughness: .22, metalness: .05, side: THREE.DoubleSide })),
    yosun: uyg(new THREE.MeshStandardMaterial({ map: d.yosunTex, color: new THREE.Color('#b6e0d4'), alphaTest: .34, roughness: .72, metalness: .04, side: THREE.DoubleSide })),
  };
  // LinearSRGBColorSpace + NoToneMapping altında ıslak koyu tonları zengin ve okunur tut
  m.govde.color.setRGB(1.88, 2.08, 2.24);
  m.govde.metalness = .48;
  m.govde.vertexColors = true;
  m.govde.side = THREE.DoubleSide;
  m.guverte.color.setRGB(1.42, 1.54, 1.64);
  m.kalip.color.setRGB(1.32, 1.38, 1.46);
  m.kalip.vertexColors = true;
  _govdeMatCache.set(anahtar, m);
  return m;
}

// ---- Gövde parametreleri ('hukumdar' vs 'muhafiz') ----
const TIPLER = {
  hukumdar: {
    YARI_EN: 2.66, SU: -.15, TABAN: -2.2, HAT: 5.10,
    xKic0: -10.65, xBas0: 8.65, xBasUzat: 3.15,
    KIC_S: .285, BAS_S: .805,
    kicYuk: 1.95, basYuk: .62,
    katlar: [
      { dy: -3.22, n: 8, x0: -6.2, dx: 1.68, olc: 1.04, boy: 2.05 },
      { dy: -1.68, n: 8, x0: -5.9, dx: 1.66, olc: .92, boy: 1.88 },
    ],
    ciftCene: true, kurukafaOlcek: 1.88,
    orgSayi: 9, orgYuk: 4.35, orgEn: 2.30,
    kasaVar: true,
    pruvaTopu: true,
    kaburgaS: [.13, .23, .34, .45, .56, .67, .78, .88],
  },
  muhafiz: {
    YARI_EN: 2.08, SU: -.15, TABAN: -1.9, HAT: 4.25,
    xKic0: -8.35, xBas0: 6.80, xBasUzat: 2.45,
    KIC_S: .275, BAS_S: .815,
    kicYuk: 1.48, basYuk: .48,
    katlar: [
      { dy: -2.18, n: 5, x0: -4.15, dx: 1.95, olc: .92, boy: 1.85 },
    ],
    ciftCene: false, kurukafaOlcek: 1.36,
    orgSayi: 5, orgYuk: 3.05, orgEn: 1.68,
    kasaVar: false,
    pruvaTopu: false,
    kaburgaS: [.18, .33, .48, .63, .77, .88],
  },
};

const geoCache = new Map();

function govdeKur(hamTip) {
  if (geoCache.has(hamTip)) return geoCache.get(hamTip);
  const eskiMi = String(hamTip).endsWith(':eski');
  const tip = eskiMi ? String(hamTip).slice(0, -5) : hamTip;
  const T = TIPLER[tip] || TIPLER.hukumdar;
  const { YARI_EN, SU, TABAN, HAT, KIC_S, BAS_S } = T;

  // Tek matematiksel gövde yüzeyi: boy/en ≈ 4.6, V-kesit su altı, paralel orta top bordası, geriye süpürülmüş keskin Gotik kıç
  const xKic = y => T.xKic0 - .22 * (y - SU) - .042 * Math.max(0, y - SU) ** 2;
  const xBas = y => T.xBas0 + T.xBasUzat * Math.pow(Math.max(0, (y - SU) / 6.2), 1.18);
  const xs = (s, y) => R(xKic(y), xBas(y), s);
  const sBul = (x, y) => kis((x - xKic(y)) / (xBas(y) - xKic(y)));
  const sal = s => HAT + .58 * Math.pow(Math.max(0, (s - .52) / .48), 2.0) + 1.35 * Math.pow(Math.max(0, (.38 - s) / .38), 2.1);
  const kupeste = s => sal(s)
    + T.kicYuk * st(KIC_S + .045, KIC_S - .04, s)
    + T.basYuk * st(BAS_S - .03, BAS_S + .035, s);
  const guverteY = s => s > BAS_S
    ? sal(s) - .06
    : s > KIC_S
      ? sal(s) - 1.10
      : sal(KIC_S) + T.kicYuk * .68 + (sal(s) - sal(KIC_S)) * .78;

  function yariEn(s, y) {
    const t = kis((y - SU) / 6.2), k = st(0, .34, t);
    const a = R(.38, .63, k), b = R(.46, .32, k);
    const bas = 1 - Math.pow(Math.max(0, (s - a) / (1 - a)), 1.48 + 1.05 * k);
    // Kıç: düz kutu veya yuvarlak kubbe yerine yukarı doğru daralan keskin Gotik katedral kıçı
    const kic = 1 - (.46 + .32 * (1 - k)) * Math.pow(Math.max(0, 1 - s / b), 1.55 + .45 * k);
    const kesit = y < 2.2
      ? .54 + .46 * Math.sin(Math.PI / 2 * kis((y - SU) / (2.2 - SU)))
      : 1 - .105 * Math.pow(kis((y - 2.2) / 5.2), 1.25);
    return Math.max(.12, YARI_EN * bas * kic * kesit);
  }

  const nokta = (s, y, d = 0) => {
    const p = V(xs(s, y), y, yariEn(s, y));
    return d ? p.addScaledVector(dik(s, y), d) : p;
  };
  function dik(s, y) {
    const e = .004;
    const a = nokta(Math.max(0, s - e), y), b = nokta(Math.min(1, s + e), y);
    const c = nokta(s, y - .03), d = nokta(s, y + .03);
    const n = b.sub(a).cross(d.sub(c));
    if (n.z < 0) n.negate();
    n.y *= .28;
    return n.normalize();
  }

  const kova = { govde: [], guverte: [], kalip: [], cam: [], cekirdek: [], yosun: [] };
  const uclar = [];
  const ekle = (k, g, c = 1) => kova[k].push(boya(duzle(g), c));
  const iki = (k, g, c = 1) => { ekle(k, g, c); ekle(k, ayna(g), c); };
  const maden = (g, ad = 'celik') => {
    g = duzle(g);
    const u = g.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, ...DUZ[ad]);
    return g;
  };
  const ahsap = (g, k = .45) => {
    g = duzle(g);
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      Math.abs(n.getY(i)) > .7
        ? u.setXY(i, p.getX(i) * k, p.getZ(i) * k)
        : Math.abs(n.getX(i)) > .7
          ? u.setXY(i, p.getZ(i) * k, p.getY(i) * k)
          : u.setXY(i, p.getX(i) * k, p.getY(i) * k);
    }
    return g;
  };
  const koy = (g, p, ya) => g.rotateY(ya).translate(p.x, p.y, p.z);

  // ==== 1. DIŞ VE İÇ GÖVDE KAPLAMASI ====
  const ds = [...new Set([...Array(49)].map((_, i) => +(i / 48).toFixed(4)).concat([
    .006, .015, .035, KIC_S - .04, KIC_S - .02, KIC_S, KIC_S + .02, KIC_S + .04,
    BAS_S - .03, BAS_S, BAS_S + .03, .96, .985
  ]))].sort((a, c) => a - c);
  const N = ds.length - 1, sAl = u => ds[Math.round(u * N)];
  const golge = (x, y) => {
    const s = sBul(x, y), d = y - HAT;
    return (.46 + .54 * st(SU, SU + 1.15, y))
      * (1 - .28 * Math.exp(-Math.pow((d + 3.6) / .18, 2)))
      * (1 - .25 * Math.exp(-Math.pow((d + 2.2) / .16, 2)))
      * (1 - .22 * st(.35, .08, kupeste(s) - y));
  };

  iki('govde', ag(N, 12, (u, v) => {
    const s = sAl(u), y = R(SU, kupeste(s), v), p = nokta(s, y);
    return [p, p.x / 8, (y - HAT + 6) / 8];
  }), golge);

  // İç duvar (güverteden küpeşteye)
  const ic = (s, y, d = .20) => {
    const p = nokta(s, y);
    p.z = Math.max(0, p.z - d);
    if (s > .9) p.x -= d * (s - .9) * 8;
    return p;
  };
  iki('govde', ag(N, 1, (u, v) => {
    const s = sAl(u), p = ic(s, R(guverteY(s) - .1, kupeste(s), v));
    return [p, p.x / 8, (p.y - HAT + 6.2) / 8];
  }, true), .76);

  // Kıç aynası (keskin geriye eğimli Gotik duvar — düz kutu değil!)
  ekle('govde', ag(10, 12, (u, v) => {
    const y = R(SU, kupeste(0), v), e = yariEn(0, y), z = R(-e, e, u);
    const kavis = -.28 * (1 - (z / Math.max(.1, e)) ** 2); // ortada geriye süzülen V-çıkıntı
    return [V(xKic(y) + kavis, y, z), z / 6, (y - HAT + 6) / 8];
  }, true), (x, y) => .52 + .48 * st(SU, SU + 1.5, y));

  // ==== 2. KUŞAKLAR, ZİNDAN ZİNCİRİ VE GOTİK FRİZ ŞERİTLERİ ====
  const kose = (y, d) => V(xKic(y) - d * .6, y, yariEn(0, y) + d);
  const serit = (ad, s0, s1, dy, n, incel = 0, k = 1) => iki('kalip', kalipSerit(SERIT[ad], n, (i, d, y) => {
    const s = R(s0, s1, i / n);
    const o = (incel ? R(1, incel, st(.80, 1, s)) : 1) * k;
    const yy = (typeof dy === 'function' ? dy(s) : HAT + dy) + y * o;
    return s === 0 ? kose(yy, d * o) : nokta(s, yy, d * o - .01 * Math.min(1, s * 20));
  }, p => p.x / 8));

  // Zırhlı perçinli kuşaklar
  serit('kusak', 0, 1, tip === 'hukumdar' ? -3.95 : -2.95, 42, .75, 1.0);
  serit('kusak', 0, 1, tip === 'hukumdar' ? -2.42 : -1.35, 42, .75, .95);
  if (tip === 'hukumdar') serit('kusak', 0, 1, -.95, 42, .75, .88);

  // 3B Dövme Zindan Zinciri şeridi (gövdeyi boydan boya saran lanetli zincirler)
  serit('zincir', .02, .99, s => kupeste(s) - .24, 52, .78, 1.08);
  serit('zincir', .02, .96, tip === 'hukumdar' ? -3.55 : -2.55, 46, .82, .92);

  // Sivri Gotik katedral kemer frizi
  serit('friz', KIC_S + .04, .97, -.56, 40, .75, .95);
  serit('friz', 0, KIC_S - .04, s => kupeste(s) - .64, 18, .80, .98);

  // Pahlı küpeşte başlığı
  const basNokta = (i, o, y) => {
    const s = ds[i], yk = kupeste(s);
    const p = i ? nokta(s, yk).addScaledVector(dik(s, yk), o) : kose(yk, o);
    p.z = s > .992 ? Math.max(0, p.z) * (o < 0 ? 0 : 1) : Math.max(0, p.z);
    p.y += y;
    return p;
  };
  iki('kalip', kalipSerit(SERIT.baslik, N, basNokta, p => p.x / 8, true), .96);

  // ==== 3. DIŞ LEVİATHAN KEMİK-DEMİR KABURGALARI + PARLAYAN ABİS KABURGA YARIĞI ====
  // Gövde yanlarına tutunan eğri dış kemik-demir kaburgalar (PARCA.dis_kaburga) — alt/üst ucu gövdeye gömülü, 0 kopuk sopa!
  for (const s of T.kaburgaS) {
    const yMid = R(SU + .85, kupeste(s) - .85, .50);
    const ySpan = (kupeste(s) - SU) * .33;
    const p = nokta(s, yMid, -.06), n = dik(s, yMid), ya = Math.atan2(n.x, n.z);
    iki('kalip', koy(kalipParca(PARCA.dis_kaburga).scale(.98, ySpan / 1.35, 1.02), p, ya));
  }

  // Gövde alt-orta yanlarında PARLAYAN ABİS KABURGA YARIĞI (batık geminin içinden sızan ruh ışığı!)
  {
    const s0 = .34, s1 = .68;
    const yBot = SU + .42, yTop = tip === 'hukumdar' ? HAT - 2.60 : HAT - 2.38;
    // Işıklı çekirdek paneli (bordanın hemen dışına hafif gömülü kırık levha + keskin tırtıklı çerçeve)
    iki('cekirdek', ag(22, 6, (u, v) => {
      const s = R(s0, s1, u);
      const kemer = Math.sin(u * Math.PI);
      const yA = R(yBot + .30 * (1 - kemer), yTop - .22 * (1 - kemer), v);
      const p = nokta(s, yA, .035 + .018 * Math.sin(v * Math.PI));
      return [p, u, v];
    }));
    // Yarığın üstünden geçen eğri karanlık iskelet kaburga çubuğu (ışık aralarından parlar!)
    const kabN = tip === 'hukumdar' ? 7 : 5;
    for (let i = 0; i < kabN; i++) {
      const s = R(s0 + .02, s1 - .02, i / (kabN - 1));
      const egri = [];
      for (let k = 0; k <= 5; k++) {
        const t = k / 5;
        const y = R(yBot - .12, yTop + .14, t);
        const cik = .08 + .15 * Math.sin(t * Math.PI);
        egri.push(nokta(s + (t - .5) * .010, y, cik));
      }
      iki('kalip', maden(boru(egri, .078, .060, 8, 5), i % 2 === 0 ? 'kemik' : 'celik'));
    }
    // Yarığın üst ve alt kırık tahta kıymıkları (sivri piramit yerine ince eğimli ahşap parçalar)
    for (const [yy, yon] of [[yTop + .06, -1], [yBot - .02, 1]]) {
      for (let i = 0; i < 8; i++) {
        const s = R(s0 + .02, s1 - .02, i / 7);
        const p = nokta(s, yy, .045), n = dik(s, yy), ya = Math.atan2(n.x, n.z);
        const hDis = .16 + ((i * 7) % 4) * .045;
        iki('kalip', maden(koy(new THREE.BoxGeometry(.09, hDis, .05).rotateZ((i % 2 ? .18 : -.18) * yon), p, ya), 'koyu'));
      }
    }
  }

  // ==== 4. PRUVA — FLYING DUTCHMAN TIRTIKLI TIRPAN-ÇENE + BÖLÜNMÜŞ TAÇLI KURUKAFA + ÇAPA ZİNCİRLERİ ====
  {
    const sc = tip === 'hukumdar' ? 1.0 : .78;
    const x0 = xBas(SU);
    // 4a. Merkezi jilet-kavisli Tırpan Koçbaşı (su hattından bıçak gibi öne ve yukarı süzülür)
    const tirpanP = [
      V(x0 - .15, SU, 0),
      V(x0 + 1.45 * sc, 1.05 * sc, 0),
      V(x0 + 3.15 * sc, 2.35 * sc, 0),
      V(x0 + 4.75 * sc, 3.85 * sc, 0),
      V(x0 + 5.75 * sc, 5.15 * sc, 0),
      V(x0 + 6.10 * sc, 5.85 * sc, 0),
    ];
    const tEgri = new THREE.CatmullRomCurve3(tirpanP);
    const tPts = tEgri.getPoints(26);
    const icY = t => R(SU, kupeste(1) - .35, t);
    // Tırpan yan çelik levhası
    iki('kalip', maden(ag(26, 2, (u, v) => {
      const i = Math.round(u * 26), e = tPts[i];
      const yA = icY(u), a = V(xBas(yA) - .18, yA, .14 * sc);
      const p = a.lerp(V(e.x, e.y, R(.16, .035, u) * sc), v);
      return [p, 0, 0];
    }), 'celik'));
    // Jilet gibi parlayan ay-çeliği kesici sırt (susP)
    ekle('kalip', maden(boru(tPts, .11 * sc, .032 * sc, 24, 6), 'susP'));
    // Tırpan ucunda geriye kıvrılan çengel mahmuz
    const uc = tirpanP[5];
    ekle('kalip', maden(boru([uc, uc.clone().add(V(-.45 * sc, .52 * sc, 0)), uc.clone().add(V(-1.10 * sc, .42 * sc, 0))], .075 * sc, .022 * sc, 10, 6), 'susP'));

    // 4b. İki yanda öne doğru açılan yırtıcı Alt Çene Kemik-Demir Kolları + Tırtıklı Dişler!
    const ceneKol = (yBas, yUc, zGenis, xIleri, kalin, disSayi, yukariDis = true) => {
      const basP = nokta(.84, yBas, .08);
      const pts = [
        V(basP.x, yBas, basP.z),
        V(x0 + 1.1 * sc, R(yBas, yUc, .28), zGenis * 1.08),
        V(x0 + xIleri * .58 * sc, R(yBas, yUc, .62), zGenis * .88),
        V(x0 + xIleri * .88 * sc, R(yBas, yUc, .88), zGenis * .46),
        V(x0 + xIleri * sc, yUc, .18 * sc),
      ];
      const crv = new THREE.CatmullRomCurve3(pts);
      // Kemik ana çene kolu + dövme demir kelepçe halkaları
      iki('kalip', maden(boru(pts, kalin * sc, kalin * .32 * sc, 18, 7), 'kemik'));
      for (const u of [.22, .48, .72]) {
        const pt = crv.getPointAt(u), tg = crv.getTangentAt(u);
        const halka = new THREE.TorusGeometry(kalin * sc * (1 - u * .52), .045 * sc, 5, 10);
        halka.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), tg));
        halka.translate(pt.x, pt.y, pt.z);
        iki('kalip', maden(halka, 'celik'));
      }
      // Keskin tırtıklı köpek dişleri / fang'lar (çene kolunun üst/iç kenarı boyunca!)
      for (let i = 1; i <= disSayi; i++) {
        const u = .16 + (i / (disSayi + .4)) * .78;
        const pt = crv.getPointAt(u);
        const boy = (.56 + .28 * Math.sin(u * Math.PI)) * sc;
        const rDis = (.115 - u * .035) * sc;
        const dis = new THREE.ConeGeometry(rDis, boy, 5);
        dis.rotateZ(yukariDis ? -.26 : Math.PI + .22);
        dis.rotateX(yukariDis ? -.22 : .22);
        dis.translate(pt.x + .06 * sc, pt.y + (yukariDis ? boy * .45 : -boy * .45), pt.z - .06 * sc);
        iki('kalip', maden(dis, 'kemik'));
      }
      return pts[4];
    };

    // Alt çene kolları (hem hükümdar hem muhafız)
    const altUc = ceneKol(HAT - 2.35, HAT - .35, 1.58 * sc, 5.45, .24, tip === 'hukumdar' ? 7 : 5, true);
    // Hükümdar'da çift-çene yırtıcı üst çene kolları!
    if (T.ciftCene) {
      ceneKol(HAT - .45, HAT + 1.45, 1.38 * sc, 4.45, .19, 6, false);
    }

    // 4c. Blender'da pişirilmiş yüksek kaliteli BÖLÜNMÜŞ İMPARATORLUK TAÇLI KURUKAFA (2.300 üçgen temiz simetrik ağ!)
    const kS = T.kurukafaOlcek;
    const kfX = xBas(HAT + .3) + (tip === 'hukumdar' ? 1.48 : .95) * sc;
    const kfY = HAT + (tip === 'hukumdar' ? .88 : .72) * sc;
    ekle('kalip', kalipParca(PARCA.kurukafa).scale(kS, kS, kS).rotateZ(-.08).translate(kfX, kfY, 0));
    // Kurukafanın derin göz çukurlarında parlayan abis ruh korları!
    iki('cekirdek', new THREE.SphereGeometry(.10 * kS, 8, 6).translate(kfX + .45 * kS, kfY + .03 * kS, .205 * kS));
    // Kurukafanın alın yarığının İÇİNDEN sızan ince abis ışığı (dışarı taşmaz!)
    ekle('cekirdek', new THREE.BoxGeometry(.13 * kS, .28 * kS, .026 * kS).rotateZ(.18).translate(kfX + .20 * kS, kfY + .42 * kS, 0));

    // 4d. Kurukafa çenesinden yan borda loçalarına sarkan ağır 3B dövme çapa zincirleri (çene kollarının ALTINDAN, 0 clipping!)
    const loca1 = nokta(.84, HAT - 1.25, .18);
    const loca2 = nokta(.75, HAT - 1.85, .18);
    const zn1 = zincirEgrisi([
      V(kfX + .05 * sc, kfY - .82 * sc, .52 * sc),
      V(kfX - .88 * sc, kfY - 2.05 * sc, 1.52 * sc),
      V(loca1.x + .3, loca1.y - .48, loca1.z + .24),
      loca1,
    ], .15 * sc, .046 * sc, .38 * sc);
    for (const g of zn1) iki('kalip', maden(g, 'celik'));

    const zn2 = zincirEgrisi([
      V(altUc.x - 1.0 * sc, altUc.y - .58 * sc, .82 * sc),
      V(x0 + 1.2 * sc, HAT - 2.88 * sc, 2.02 * sc),
      loca2,
    ], .13 * sc, .040 * sc, .38 * sc);
    for (const g of zn2) iki('kalip', maden(g, 'sus'));

    // Hükümdar pruva çene topu — kurukafa çenesinin hemen ALTINDA temiz konum (çeneyi delmez!)
    if (T.pruvaTopu) {
      const px = kfX - .08, py = kfY - 1.62;
      ekle('kalip', kalipParca(PARCA.top).scale(.96, .96, 1.02).rotateY(Math.PI / 2).translate(px, py, 0));
    }
  }

  // ==== 5. TOPLAR (DÜMDÜZ NAMLU_Z HİZASINDA, DERİN DİKENLİ LOMBAR + CELLAT NAMLUSU) ====
  const NAMLU_Z = YARI_EN + .58;
  for (const kat of T.katlar) {
    for (let i = 0; i < kat.n; i++) {
      const x = kat.x0 + i * kat.dx;
      const y = HAT + kat.dy;
      const s = sBul(x, y);
      const p = nokta(s, y), n = dik(s, y), ya = Math.atan2(n.x, n.z);
      // Derin koyu dikenli lombar kasası
      iki('kalip', koy(kalipParca(PARCA.lombar).scale(kat.olc * .98, kat.olc * .98, 1.0), p, ya));
      // Ağır halkalı cellat top namlusu — bütün uçlar aynı NAMLU_Z çizgisinde!
      const geri = kat.boy - (NAMLU_Z - p.z);
      iki('kalip', koy(kalipParca(PARCA.top).scale(kat.olc, kat.olc, kat.boy / 2).translate(0, 0, -geri), p, 0));
      uclar.push([p.x, p.y, NAMLU_Z]);
    }
  }

  // ==== 6. GÜVERTELER, KIRIK DUVARLARI & GÜVERTE DONANIMI ====
  const bomba = (w) => .09 * (1 - w * w);
  const gv = (s0, s1, tas = 0) => ekle('guverte', ag(Math.max(4, Math.round((s1 - s0) * 38)), 6, (u, v) => {
    const s = R(s0 - (tas & 1 ? .02 : 0), s1 + (tas & 2 ? .02 : 0), u);
    const y = guverteY(kis(s, s0 + .001, s1 - .001));
    const e = Math.max(.02, yariEn(s, y) - .14), w = v * 2 - 1, x = xs(s, y);
    return [V(x, y + bomba(w), -w * e), x / 4, -w * e / 4];
  }), (x, y, z) => {
    const e = yariEn(sBul(x, y), y);
    return .58 + .42 * st(0, .55, e - .14 - Math.abs(z));
  });
  gv(.005, KIC_S);
  gv(KIC_S, BAS_S, 3);
  gv(BAS_S, .98);

  const gY = (x, z = 0) => {
    let y = HAT + 1.0;
    for (let i = 0; i < 4; i++) y = guverteY(sBul(x, y));
    const e = yariEn(sBul(x, y), y) - .14;
    return y + bomba(kis(z / Math.max(.1, e), -1, 1));
  };

  // Kırık duvarları + Gotik korkuluk + merdivenler
  const kirik = (s, yon) => {
    const ust = guverteY(yon > 0 ? s - .001 : s + .001);
    const alt = guverteY(yon > 0 ? s + .001 : s - .001);
    const x = xs(s, ust), e = yariEn(s, ust) - .16, h = Math.max(.35, ust - alt);
    ekle('guverte', ahsap(pahli(.14, h, e * 2).translate(x, alt + h / 2, 0)), .55);
    ekle('kalip', maden(pahli(.22, .10, e * 2).translate(x + yon * .02, ust + .05, 0), 'sus'));
    const mz2 = e * .66, nBaba = 11;
    for (let i = 0; i < nBaba; i++) {
      const z = R(-e + .14, e - .14, i / (nBaba - 1));
      if (Math.abs(Math.abs(z) - mz2) < .38) continue;
      ekle('kalip', kalipParca(PARCA.baba).rotateX(-Math.PI / 2).translate(x, ust + .08, z));
    }
    ekle('kalip', maden(pahli(.16, .08, (mz2 - .38) * 2).translate(x, ust + .62, 0), 'celik'));
    iki('kalip', maden(pahli(.16, .08, Math.max(.12, e - mz2 - .38)).translate(x, ust + .62, (e + mz2 + .38) / 2), 'celik'));
    const B = Math.max(3, Math.round(h / .26));
    for (let i = 0; i < B; i++) {
      iki('guverte', ahsap(pahli(.24, .06, .62, .012).translate(x + yon * (.16 + i * .20), ust - (i + .7) * h / B, mz2)), .88);
    }
    for (const q of [-.34, .34]) {
      iki('kalip', maden(cubuk(V(x + yon * .04, ust + .02, mz2 + q), V(x + yon * (.18 + B * .20), alt, mz2 + q), .045, .045, 5), 'celik'));
    }
  };
  kirik(BAS_S, -1);
  kirik(KIC_S, 1);

  // Güverte ızgaraları (altından hafif abis turkuazı sızar!)
  const izgara = (x, w, d) => {
    const y = gY(x);
    ekle('cekirdek', new THREE.PlaneGeometry(w * .88, d * .88).rotateX(-Math.PI / 2).translate(x, y + .04, 0));
    for (const q of [-1, 1]) {
      ekle('kalip', maden(pahli(w + .30, .20, .16).translate(x, y + .07, q * (d / 2 + .07)), 'celik'));
      ekle('kalip', maden(pahli(.16, .20, d).translate(x + q * (w / 2 + .07), y + .07, 0), 'celik'));
    }
    for (let i = 1; i < 6; i++) {
      ekle('kalip', maden(new THREE.BoxGeometry(.075, .075, d).translate(x - w / 2 + i * w / 6, y + .11, 0), 'koyu'));
    }
    const m = Math.round(d / .24);
    for (let i = 1; i < m; i++) {
      ekle('kalip', maden(new THREE.BoxGeometry(w, .065, .075).translate(x, y + .125, -d / 2 + i * d / m), 'celik'));
    }
  };
  if (tip === 'hukumdar') {
    izgara(1.3, 1.5, 1.55);
    izgara(3.4, 1.35, 1.45);
  } else {
    izgara(.6, 1.25, 1.25);
  }

  // Dikenli demir ırgat
  {
    const x = tip === 'hukumdar' ? -2.8 : -2.2, y = gY(x);
    const p = [[.60, 0], [.60, .10], [.38, .16], [.32, .54], [.38, .78], [.56, .84], [.56, 1.04], [.42, 1.12], [0, 1.16]].map(q => new THREE.Vector2(...q));
    ekle('kalip', maden(new THREE.LatheGeometry(p, 12).translate(x, y, 0), 'celik'));
    for (let i = 0; i < 6; i++) {
      ekle('kalip', maden(new THREE.CylinderGeometry(.035, .052, .82, 6).rotateZ(Math.PI / 2).translate(.88, .94, 0).rotateY(i * Math.PI / 3).translate(x, y, 0), 'sus'));
    }
  }

  // Kemik-demir dümen dolabı
  {
    const x = tip === 'hukumdar' ? -5.65 : -4.65, y = gY(x), r = .56;
    for (const q of [-.14, .14]) {
      ekle('kalip', maden(new THREE.TorusGeometry(r, .052, 6, 18).rotateY(Math.PI / 2).translate(x + q, y + .94, 0), 'celik'));
    }
    for (let i = 0; i < 8; i++) {
      for (const q of [-.14, .14]) {
        ekle('kalip', maden(new THREE.CylinderGeometry(.022, .042, .84, 6).translate(0, .42, 0).rotateX(i * Math.PI / 4).translate(x + q, y + .94, 0), 'kemik'));
      }
    }
    ekle('kalip', maden(new THREE.CylinderGeometry(.12, .12, .56, 10).rotateZ(Math.PI / 2).translate(x, y + .94, 0), 'sus'));
    iki('kalip', maden(pahli(.42, .94, .10).translate(x, y + .47, .28), 'celik'));
  }

  // Gülle piramitleri
  for (const x of tip === 'hukumdar' ? [.15, 4.95] : [-.9, 2.5]) {
    const z = YARI_EN * .52, y = gY(x, z), r = .115;
    iki('guverte', ahsap(pahli(.84, .08, .58).translate(x, y + .04, z)), .55);
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 3 - k; i++) {
        for (let j = 0; j < 2 - k; j++) {
          iki('kalip', maden(new THREE.IcosahedronGeometry(r, 0).translate(
            x + (i - (2 - k) / 2) * r * 2,
            y + .08 + r + k * r * 1.45,
            z + (j - (1 - k) / 2) * r * 2
          ), 'top'));
        }
      }
    }
  }

  // ==== 7. KIÇ GÜVERTE ZİNCİRLİ ABİS KASASI ('hukumdar' amiral gemisi imzası!) ====
  if (T.kasaVar) {
    const vx = -8.15, vy = gY(vx, 0);
    const vw = 1.62, vh = 1.02, vd = 2.15;
    // Ağır demir-bronz kasa tabanı + demir köşebentler + yan kulplar
    ekle('kalip', maden(pahli(vw, vh * .72, vd, .05).translate(vx, vy + vh * .36, 0), 'koyu'));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      ekle('kalip', maden(pahli(.20, vh * 1.06, .20, .02).translate(vx + sx * (vw * .48), vy + vh * .53, sz * (vd * .48)), 'sus'));
    }
    for (const sz of [-1, 1]) {
      ekle('kalip', maden(new THREE.TorusGeometry(.16, .035, 5, 10).rotateY(Math.PI / 2).translate(vx, vy + vh * .50, sz * (vd * .56)), 'susP'));
    }
    // Hafif aralık kapağın altından dışarı taşan PARLAYAN ABİS TURKUAZI IŞIK YARIĞI!
    ekle('cekirdek', new THREE.BoxGeometry(vw * 1.03, .14, vd * 1.03).translate(vx, vy + vh * .74, 0));
    // Kemerli ağır kasa kapağı (hafif aralık + zırh şeritleri)
    ekle('kalip', maden(pahli(vw * 1.04, .34, vd * 1.04, .06).translate(vx, vy + vh * .94, 0), 'celik'));
    for (const q of [-.78, 0, .78]) {
      ekle('kalip', maden(pahli(vw * 1.08, vh * 1.06, .16, .02).translate(vx, vy + vh * .58, q), 'sus'));
    }
    // Kasanın etrafını çapraz saran 3B dövme kilit zincirleri + ön büyük kilit
    for (const s of [-1, 1]) {
      const kZn = zincirEgrisi([
        V(vx + vw * .56, vy + .08, s * (vd * .56)),
        V(vx + vw * .58, vy + vh * 1.08, s * (vd * .28)),
        V(vx - vw * .58, vy + vh * 1.08, -s * (vd * .28)),
        V(vx - vw * .56, vy + .08, -s * (vd * .56)),
      ], .11, .035, .36);
      for (const g of kZn) ekle('kalip', maden(g, 'celik'));
    }
    ekle('kalip', maden(pahli(.16, .34, .34, .03).translate(vx + vw * .55, vy + vh * .70, 0), 'susP'));
  }

  // ==== 8. KIÇ — BATIK BORULU-ORG GOTİK KATEDRALİ (KUBBE YOK! DAVY JONES İMZASI!) ====
  {
    const yKicTepe = kupeste(0);
    const xKicUst = xKic(yKicTepe);
    const eKic = yariEn(0, yKicTepe);
    const gCam = gotikCamGeo();

    // 8a. Geriye süpürülmüş Gotik payandalar (kıç köşelerinde sivri katedral payandaları)
    for (const s of [-1, 1]) {
      const pPts = [
        V(xKic(SU + .8) - .1, SU + .8, s * (yariEn(0, SU + .8) + .05)),
        V(xKic(HAT - 1.0) - .35, HAT - 1.0, s * (yariEn(0, HAT - 1.0) + .12)),
        V(xKicUst - .55, yKicTepe + .45, s * (eKic + .10)),
        V(xKicUst - .40, yKicTepe + 1.55, s * (eKic * .82)),
      ];
      ekle('kalip', maden(boru(pPts, .24, .05, 14, 6), 'celik'));
    }

    // 8b. KATEDRAL ORG BORULARI (hukumdar: 9 yüksek kademeli boru, muhafiz: 5 sivri gotik org borusu!)
    const nOrg = T.orgSayi;
    const zSpan = Math.min(T.orgEn, eKic * .92);
    // Yatay dövme demir kuşak tutucuları (boruları birleştiren katedral atkıları)
    for (const hBar of [.75, 1.85]) {
      ekle('kalip', maden(pahli(.20, .14, zSpan * 2.08, .02).translate(xKicUst - .38, yKicTepe + hBar, 0), 'celik'));
    }
    for (let i = 0; i < nOrg; i++) {
      const u = nOrg === 1 ? 0 : (i / (nOrg - 1)) * 2 - 1; // -1 .. +1
      const z = u * zSpan;
      const merkezYakin = 1 - Math.abs(u);
      // Kademeli katedral org profili: ortadaki boru en yüksek, kanatlara doğru Gotik basamaklarla iner; uçlarda hafif sivri yükseliş
      const hBoru = T.orgYuk * (.44 + .56 * Math.pow(merkezYakin, 1.15)) + (Math.abs(u) > .85 ? .45 : 0);
      const rBoru = (.135 + .075 * merkezYakin) * (tip === 'hukumdar' ? 1.0 : .84);
      const xB = xKicUst - .36 - .24 * (1 - u * u);
      const yB = yKicTepe - .15;
      // Ana okside bronz-demir org borusu
      ekle('kalip', maden(new THREE.CylinderGeometry(rBoru * .96, rBoru, hBoru, 10).translate(xB, yB + hBoru / 2, z), i % 2 === 0 ? 'sus' : 'celik'));
      // Boru tepesinde taç bileziği & sivri gotik uç
      ekle('kalip', maden(new THREE.CylinderGeometry(rBoru * 1.24, rBoru * 1.05, .20, 10).translate(xB, yB + hBoru, z), 'susP'));
      ekle('kalip', maden(new THREE.ConeGeometry(rBoru * 1.08, .55 + merkezYakin * .45, 8).translate(xB, yB + hBoru + .35 + merkezYakin * .22, z), 'celik'));
      // Borunun arka yüzünde org ağzı (labium — koyu V oyuk + parlak dudak)
      ekle('kalip', maden(pahli(.08, .30, rBoru * 1.2, .01).translate(xB - rBoru * .95, yB + hBoru * .38, z), 'koyu'));
      ekle('kalip', maden(pahli(.06, .08, rBoru * 1.35, .01).translate(xB - rBoru * .98, yB + hBoru * .38 + .15, z), 'susP'));
    }

    // 8c. Kıç Katedral Sivri Gotik Vitray Pencereleri (PARCA.pencere + parlayan cam)
    const pY = yKicTepe - 1.35;
    const pSay = tip === 'hukumdar' ? 5 : 3;
    const pEn = yariEn(0, pY) * .76;
    for (let i = 0; i < pSay; i++) {
      const u = pSay === 1 ? 0 : (i / (pSay - 1)) * 2 - 1;
      const z = u * pEn;
      const kavis = -.28 * (1 - u * u);
      const pOlc = (.96 + .20 * (1 - Math.abs(u))) * (tip === 'hukumdar' ? 1.0 : .86);
      const pos = V(xKic(pY) + kavis - .06, pY + .15 * (1 - Math.abs(u)), z);
      ekle('kalip', kalipParca(PARCA.pencere).scale(pOlc, pOlc, 1.0).rotateY(-Math.PI / 2).translate(pos.x, pos.y, pos.z));
      ekle('cam', gCam.clone().scale(pOlc, pOlc, 1.0).rotateY(-Math.PI / 2).translate(pos.x - .05, pos.y, pos.z));
    }

    // Yan kıç galeri sivri Gotik pencereleri (iki yanda eş)
    const yanS = tip === 'hukumdar' ? [.07, .155] : [.10];
    for (const s of yanS) {
      const yy = kupeste(s) - 1.28;
      const p = nokta(s, yy, .04), n = dik(s, yy), ya = Math.atan2(n.x, n.z);
      const olc = tip === 'hukumdar' ? .96 : .82;
      iki('kalip', koy(kalipParca(PARCA.pencere).scale(olc, olc, 1.0), p, ya));
      iki('cam', koy(gCam.clone().scale(olc, olc, 1.0), nokta(s, yy, .08), ya));
    }

    // 8d. 3 Yüksek Sivri Gotik Demir-Kafes Katedral Feneri (fener_alt + parlayan cam + 8 demir çubuk + fener_ust)
    const fenerKoy = (fx, fy, fz, o) => {
      ekle('kalip', kalipParca(PARCA.fener_alt).rotateX(-Math.PI / 2).scale(o, o, o).translate(fx, fy, fz));
      ekle('kalip', kalipParca(PARCA.fener_ust).rotateX(-Math.PI / 2).scale(o, o, o).translate(fx, fy, fz));
      ekle('cam', new THREE.CylinderGeometry(.28 * o, .22 * o, .62 * o, 8, 1, true).translate(fx, fy + .34 * o, fz));
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        ekle('kalip', maden(cubuk(
          V(fx + Math.cos(a) * .24 * o, fy + .03 * o, fz + Math.sin(a) * .24 * o),
          V(fx + Math.cos(a) * .30 * o, fy + .66 * o, fz + Math.sin(a) * .30 * o),
          .022 * o, .022 * o, 4
        ), 'celik'));
      }
    };
    const fS = tip === 'hukumdar' ? 1.04 : .84;
    // Ortadaki büyük katedral feneri (org borularının hemen arkasında, sağlam konsol ayaklı!)
    const fOrtX = xKicUst - 1.22, fOrtY = yKicTepe + .92;
    fenerKoy(fOrtX, fOrtY, 0, fS * 1.15);
    ekle('kalip', maden(cubuk(V(xKicUst - .52, yKicTepe + .05, 0), V(fOrtX, fOrtY - .42 * fS, 0), .09, .06, 6), 'celik'));
    // İki kanat feneri (org borularından temiz ayrık + küpeşteye sağlam konsol çubuğu!)
    for (const s of [-1, 1]) {
      const fx = xKicUst - .78, fy = yKicTepe + .58, fz = s * (eKic * 1.02);
      fenerKoy(fx, fy, fz, fS * .90);
      ekle('kalip', maden(cubuk(V(xKicUst - .25, yKicTepe - .05, s * (eKic * .86)), V(fx, fy - .38 * fS, fz), .075, .05, 6), 'celik'));
    }

    // 8e. Dışa asılı ağır demir menteşeli lanetli dümen
    const ustD = HAT - 1.55, onD = y => xKic(y) - .14;
    const genD = y => .46 + .76 * Math.pow(Math.cos(Math.PI / 2 * kis((y - .5) / (ustD - .5))), 1.25);
    const Yd = [...Array(9)].map((_, i) => R(SU, ustD, i / 8));
    const shD = new THREE.Shape();
    Yd.forEach((y, k) => shD[k ? 'lineTo' : 'moveTo'](onD(y), y));
    [...Yd].reverse().forEach(y => shD.lineTo(onD(y) - genD(y), y));
    ekle('guverte', ahsap(new THREE.ExtrudeGeometry(shD, { depth: .28, bevelEnabled: true, bevelThickness: .025, bevelSize: .02, bevelSegments: 1 }).translate(0, 0, -.14)), .42);
    for (const y of [.45, 1.45, 2.45]) {
      if (y > ustD - .2) continue;
      const g = genD(y) * .90;
      ekle('kalip', maden(pahli(g + .55, .16, .38, .02).translate(onD(y) + .35 - (g + .55) / 2, y, 0), 'celik'));
    }
  }

  // ==== 9. ORGANİK SARKAN ISLAK YOSUN / KELP PERDELERİ (EĞRİ ŞERİT AĞLARI — ASLA KUTU DEĞİL!) ====
  {
    const perde = (pA, pB, sarkma, dalga = .18, yonZ = 1) => {
      return ag(6, 5, (u, v) => {
        const ust = pA.clone().lerp(pB, u);
        const p = ust.clone();
        p.y -= v * sarkma * (.82 + .18 * Math.sin(u * Math.PI));
        p.z += yonZ * (Math.sin(v * Math.PI * 1.15) * dalga + v * .12);
        p.x -= v * .16; // rüzgârla hafif geriye süzülme
        return [p, u, 1 - v];
      });
    };

    // Pruva çene kollarından sarkan ıslak yosun perdeleri
    const sc = tip === 'hukumdar' ? 1.0 : .78;
    const x0 = xBas(SU);
    iki('yosun', perde(V(x0 + 1.4 * sc, HAT - 1.55, 1.35 * sc), V(x0 + 4.3 * sc, HAT - .45, .52 * sc), 2.15 * sc, .16, 1));
    // Küpeşte ve çarmıh altlarından sarkan yosun şeritleri
    for (const [sa, sb, h] of tip === 'hukumdar'
      ? [[.18, .31, 2.05], [.42, .56, 1.85], [.66, .79, 1.95]]
      : [[.20, .36, 1.65], [.54, .72, 1.60]]
    ) {
      const a = nokta(sa, kupeste(sa) - .35, .14);
      const b = nokta(sb, kupeste(sb) - .35, .14);
      iki('yosun', perde(a, b, h, .15, 1));
    }
    // Kıç katedral galerisinin altından sarkan uzun ıslak yosun perdeleri
    const yG = kupeste(0) - 1.85, eG = yariEn(0, yG) * .88;
    ekle('yosun', perde(V(xKic(yG) - .22, yG, -eG), V(xKic(yG) - .22, yG, eG), tip === 'hukumdar' ? 2.45 : 1.85, -.22, 0));
  }

  // Tüm kovaları tek draw-call'lık birleştirilmiş geometrilere dönüştür
  const geo = {};
  for (const k of Object.keys(kova)) {
    const list = kova[k].filter(g => g.attributes.position.count);
    if (!list.length) continue;
    geo[k] = mergeGeometries(list.map(g => {
      if (k === 'cam' || k === 'cekirdek' || k === 'yosun') g.deleteAttribute('color');
      return g;
    }), false);
    geo[k].userData.paylasimli = true;
  }

  // Adım 7: Hiçbir kamera açısından görünmeyen gömülü iç üçgenleri sil (0 piksel görsel fark!)
  if (!eskiMi && geo.govde && geo.guverte && geo.kalip) {
    const liste = tip === 'muhafiz' ? GIZLI_MUHAFIZ : GIZLI_HUKUMDAR;
    gizliSil([{ geometry: geo.govde }, { geometry: geo.guverte }, { geometry: geo.kalip }], liste);
  }

  const sG = x => sBul(x, HAT + .6);
  const kutu = new THREE.Box3(
    V(xKic(kupeste(0)) - 2.2, TABAN, -YARI_EN - .6),
    V(xBas(HAT) + (tip === 'hukumdar' ? 6.4 : 4.8), kupeste(0) + T.orgYuk + 1.0, YARI_EN + .6)
  );
  const olcu = {
    kutu,
    tip,
    HAT,
    YARI_EN,
    xBas0: T.xBas0,
    xKic0: T.xKic0,
    guverte: x => guverteY(kis(sG(x), .01, .97)),
    borda: x => {
      const s = kis(sG(x), .006, .985), y = kupeste(s);
      return { z: yariEn(s, y), y: y + .12 };
    },
  };
  const sonuc = { geo, uclar, olcu };
  geoCache.set(hamTip, sonuc);
  return sonuc;
}

export function bogulmusFiloGovde(tip = 'hukumdar', { kesmeDuzlemi = null } = {}) {
  const temelTip = String(tip).endsWith(':eski') ? String(tip).slice(0, -5) : tip;
  const { geo, uclar, olcu } = govdeKur(tip);
  const mat = malzemelerKur(temelTip, kesmeDuzlemi);
  const grup = new THREE.Group();
  grup.name = 'bogulmus_govde_' + temelTip;

  for (const k of Object.keys(geo)) {
    const o = new THREE.Mesh(geo[k], mat[k]);
    o.name = k;
    o.castShadow = k !== 'cam' && k !== 'cekirdek';
    o.receiveShadow = k === 'govde' || k === 'guverte';
    o.userData.rol = 'govde';
    grup.add(o);
  }
  return { grup, uclar: uclar.map(p => [...p]), olcu, mat };
}
