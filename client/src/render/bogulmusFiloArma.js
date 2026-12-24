// BOĞULMUŞ FİLO ARMASI — Fırtına-eğimli lanetli direkler, yırtık kefen yelkenler (Bölünmüş İmparatorluk Tacı & Çapa amblemi),
// inceIp ile tırtıksız halatlar ve seren uçlarından sarkan ıslak yosun şeritleri.
import * as THREE from 'three';
import { inceIpEkle } from './inceIp.js';
import { birlestir } from './birlestir.js';
import { metalYansimaEkle } from './kraliyetKalyonuGovde.js';
import { yosunDokusuUret } from './bogulmusFiloGovde.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const YUKARI = V(0, 1, 0);
const R = (a, b, t) => a + (b - a) * t;

// Fırtına eğimli lanetli direk dizilimi:
// 'hukumdar': 3 direk (piramit dünya tepe yüksekliği: ana direk zirve, ön orta, arka en kısa)
// 'muhafiz': 2 yırtıcı fırtına-eğimli direk
const ARMA_TIP = {
  hukumdar: {
    direkler: [
      { x: 4.95, boy: 23.6, kalin: .86, egim: -.075, katlar: [
        { t: .545, boy: .34, ust: 9.8, alt: 11.4, derin: 2.65, r: .17, iskota: true, nisan: true },
        { t: .790, boy: .25, ust: 7.4, alt: 9.4, derin: 2.1, r: .14 },
        { t: .965, boy: .175, ust: 4.8, alt: 6.9, derin: 1.5, r: .11 },
      ] },
      { x: -.95, boy: 28.2, kalin: .98, egim: -.085, katlar: [
        { t: .540, boy: .35, ust: 11.4, alt: 13.2, derin: 3.1, r: .19, iskota: true, nisan: true },
        { t: .788, boy: .255, ust: 8.8, alt: 11.0, derin: 2.45, r: .15 },
        { t: .968, boy: .18, ust: 5.8, alt: 8.2, derin: 1.8, r: .12 },
      ] },
      { x: -6.35, boy: 18.8, kalin: .76, egim: -.095, katlar: [
        { t: .74, boy: .27, ust: 5.9, alt: 7.6, derin: 1.7, r: .12, nisan: false },
        { t: .955, boy: .18, ust: 3.9, alt: 5.5, derin: 1.25, r: .10 },
      ] },
    ],
    // Kısa agresif cıvadra: Bölünmüş Taçlı Kurukafa baş figürünü ASLA örtmez!
    civ: { x: 8.95, y: 6.25, aci: .44, boy: 4.4 },
    floklar: [[.32, .56, .20, .78, .35], [.72, .80, .22, .82, .25], [.98, .96, .24, .84, .19]],
    randaVar: true,
    bayrakBoy: 6.6,
  },
  muhafiz: {
    direkler: [
      { x: 3.15, boy: 18.4, kalin: .74, egim: -.085, katlar: [
        { t: .545, boy: .35, ust: 7.8, alt: 9.2, derin: 2.15, r: .14, iskota: true, nisan: true },
        { t: .815, boy: .24, ust: 5.4, alt: 7.0, derin: 1.60, r: .11 },
      ] },
      { x: -2.45, boy: 21.8, kalin: .82, egim: -.095, katlar: [
        { t: .540, boy: .355, ust: 8.8, alt: 10.4, derin: 2.45, r: .16, iskota: true, nisan: true },
        { t: .810, boy: .25, ust: 6.2, alt: 8.1, derin: 1.85, r: .12 },
      ] },
    ],
    civ: { x: 7.05, y: 5.15, aci: .46, boy: 3.55 },
    floklar: [[.40, .58, .21, .80, .34], [.96, .88, .23, .84, .24]],
    randaVar: false,
    bayrakBoy: 5.1,
  },
};

// ---- Yırtık Kefen Yelken Dokusu (1024x1024, alphaTest: 0.42) ----
// Dikey akan yosun/tuz izleri (yuvarlak puantiye YOK!), top güllesi yırtıkları, saçaklı alt etek ve parlayan Bölünmüş İmparatorluk Tacı + Çapa amblemi!
let _yelkenDokulari = null;
function yelkenDokulariAl() {
  if (_yelkenDokulari) return _yelkenDokulari;

  const uret = (nisan, flokMu = false) => {
    const W = 1024, c = document.createElement('canvas'); c.width = c.height = W;
    const g = c.getContext('2d');
    const cEm = document.createElement('canvas'); cEm.width = cEm.height = W;
    const gE = cEm.getContext('2d');
    g.clearRect(0, 0, W, W);
    gE.fillStyle = '#000000'; gE.fillRect(0, 0, W, W);

    let seed = nisan ? 4219 : flokMu ? 7717 : 2903;
    const rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    // 1. Koyu ıslak abis kefen bezi tabanı + yırtık saçaklı alt kenar silueti
    g.save();
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(W, 0);
    // Sağ yan kenar: hafif tırtıklı rüzgâr yıpranması
    for (let y = 0; y <= W * .78; y += 32) {
      const oy = y > 90 ? (rn() < .22 ? 12 + rn() * 26 : rn() * 7) : 0;
      g.lineTo(W - oy, y);
    }
    // Alt etek: dramatik yırtık şeritler & sarkan kefen dilimleri!
    const dilim = flokMu ? 24 : 36;
    for (let i = dilim; i >= 0; i--) {
      const x = (i / dilim) * W;
      const orta = 1 - Math.abs(i / dilim * 2 - 1);
      // Bazı şeritler uzun sarkar, aralarında derin V yırtıklar açılır
      const uzunMu = (i % 3 === 0) || rn() < .42;
      const yBase = uzunMu ? W * (.88 + rn() * .11) : W * (.67 + rn() * .16);
      const yAlt = Math.min(W - 4, yBase - orta * (flokMu ? 30 : 48));
      g.lineTo(x, yAlt);
    }
    // Sol yan kenar
    for (let y = W * .78; y >= 0; y -= 32) {
      const oy = y > 90 ? (rn() < .22 ? 12 + rn() * 26 : rn() * 7) : 0;
      g.lineTo(oy, y);
    }
    g.closePath();
    g.clip();

    // Ana bez geçişi: koyu ıslak lacivert-petrol kefen (LinearSRGB'de okunur kontrast)
    const gr = g.createLinearGradient(0, 0, 0, W);
    gr.addColorStop(0, '#1c313f');
    gr.addColorStop(.28, '#284152');
    gr.addColorStop(.68, '#1b2f3c');
    gr.addColorStop(1, '#0e1d26');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, W);

    // İnce dokuma iplikleri ve dikey bez dikiş panelleri
    for (let i = 1; i < 8; i++) {
      const x = (W / 8) * i;
      g.fillStyle = 'rgba(6, 14, 20, 0.34)'; g.fillRect(x, 0, 3, W);
      g.fillStyle = 'rgba(130, 180, 198, 0.12)'; g.fillRect(x + 3, 0, 2, W);
    }
    for (const y of [W * .32, W * .62]) {
      g.fillStyle = 'rgba(8, 16, 22, 0.25)'; g.fillRect(0, y, W, 2.5);
    }

    // Dikey akan ıslak yosun ve tuz akıntı izleri (ASLA yuvarlak nokta değil — dikey damla şeritleri!)
    for (let s = 0; s < 160; s++) {
      const sx = rn() * W;
      const sy = rn() * W * .72;
      const sh = 90 + rn() * 360;
      const sw = 2 + rn() * 9;
      const tuzMu = rn() < .42;
      const sg = g.createLinearGradient(sx, sy, sx, sy + sh);
      if (tuzMu) {
        sg.addColorStop(0, 'rgba(135, 184, 200, 0)');
        sg.addColorStop(.25, 'rgba(135, 184, 200, 0.14)');
        sg.addColorStop(1, 'rgba(95, 142, 158, 0)');
      } else {
        sg.addColorStop(0, 'rgba(14, 48, 42, 0)');
        sg.addColorStop(.30, 'rgba(18, 58, 48, 0.30)');
        sg.addColorStop(1, 'rgba(10, 32, 28, 0)');
      }
      g.fillStyle = sg;
      g.fillRect(sx, sy, sw, sh);
    }

    // Kenar halat şeridi
    g.fillStyle = '#0f202a';
    g.fillRect(0, 0, W, 14);
    g.fillRect(0, 0, 14, W);
    g.fillRect(W - 14, 0, 14, W);

    // 2. BÖLÜNMÜŞ İMPARATORLUK TACI & LANETLİ ÇAPA AMBLEMİ (ana yelkenlerde soluk turkuaz ışıltılı!)
    if (nisan) {
      const cizAmblem = (ctx, renk, golgeRenk, parilti) => {
        ctx.save();
        ctx.translate(W / 2, W * .44);
        ctx.scale(1.06, 1.12);
        ctx.fillStyle = renk;
        ctx.strokeStyle = renk;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (parilti) {
          ctx.shadowColor = golgeRenk;
          ctx.shadowBlur = 24;
        }

        // Alt: Lanetli Keskin Çapa
        ctx.lineWidth = 22;
        ctx.beginPath(); ctx.moveTo(0, -140); ctx.lineTo(0, 215); ctx.stroke(); // ana gövde
        ctx.lineWidth = 18;
        ctx.beginPath(); ctx.moveTo(-98, -74); ctx.lineTo(98, -74); ctx.stroke(); // üst çipo
        // Çapa kavisli tırnakları
        ctx.lineWidth = 24;
        ctx.beginPath();
        ctx.moveTo(-162, 118);
        ctx.quadraticCurveTo(-110, 224, 0, 218);
        ctx.quadraticCurveTo(110, 224, 162, 118);
        ctx.stroke();
        // Keskin çapa ok uçları
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(s * 178, 92);
          ctx.lineTo(s * 130, 134);
          ctx.lineTo(s * 184, 152);
          ctx.closePath();
          ctx.fill();
        }
        // Çapa üst halkası
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.arc(0, -162, 26, 0, Math.PI * 2); ctx.stroke();

        // Üst: ORTADAN TEMİZCE İKİYE BÖLÜNMÜŞ İMPARATORLUK TACI!
        for (const s of [-1, 1]) {
          ctx.save();
          // Yarığın iki yarısı hafif dışa eğik — kırılma uzaktan hemen okunur!
          ctx.translate(s * 16, -210);
          ctx.rotate(s * .09);
          ctx.beginPath();
          ctx.moveTo(0, 38);
          ctx.lineTo(s * 165, 38);
          ctx.lineTo(s * 188, -68);
          ctx.lineTo(s * 124, -18);
          ctx.lineTo(s * 102, -104);
          ctx.lineTo(s * 54, -22);
          ctx.lineTo(s * 14, -124);
          ctx.lineTo(0, -14);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        // Taç yarığının ortasında ince şimşek-çatlak çizgisi
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, -342); ctx.lineTo(-8, -268); ctx.lineTo(7, -214); ctx.lineTo(-4, -162);
        ctx.stroke();
        ctx.restore();
      };
      cizAmblem(g, 'rgba(182, 245, 255, 0.88)', '#2ef4ff', true);
      cizAmblem(gE, 'rgba(215, 252, 255, 0.92)', '#18e8ff', true);
    }

    // 3. Düzensiz top güllesi yırtıkları ve çatlak delikler (destination-out ile şeffaf kesim)
    g.globalCompositeOperation = 'destination-out';
    const delikSay = flokMu ? 5 : 8;
    for (let d = 0; d < delikSay; d++) {
      // Amblemin tam göbeğini delme
      let dx = 110 + rn() * (W - 220);
      let dy = 130 + rn() * (W * .56);
      if (nisan && Math.hypot(dx - W / 2, dy - W * .44) < 235) {
        dx = dx < W / 2 ? 120 + rn() * 140 : W - 260 + rn() * 140;
      }
      const rx = 20 + rn() * 34, ry = 28 + rn() * 52;
      g.beginPath();
      const kN = 10;
      for (let k = 0; k < kN; k++) {
        const ang = (k / kN) * Math.PI * 2;
        const rad = .55 + rn() * .68;
        const px = dx + Math.cos(ang) * rx * rad;
        const py = dy + Math.sin(ang) * ry * rad;
        k === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
      }
      g.closePath();
      g.fillStyle = '#000';
      g.fill();
      // Emissive'den de aynı deliği sil
      gE.fillStyle = '#000';
      gE.beginPath();
      gE.ellipse(dx, dy, rx * 1.1, ry * 1.1, 0, 0, Math.PI * 2);
      gE.fill();
    }
    g.restore();

    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 16;
    const emMap = new THREE.CanvasTexture(cEm);
    emMap.anisotropy = 8;
    return { map, emMap };
  };

  _yelkenDokulari = {
    duz: uret(false, false),
    armali: uret(true, false),
    flok: uret(false, true),
  };
  return _yelkenDokulari;
}

// ---- Yelken geometrileri (rüzgârla şişkin, kemerli/tırtıklı alt etek) ----
const geoYap = (pos, uv, renk, idx) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

function kefenYelkenAg(ust, alt, boy, derin) {
  const NU = 30, NV = 14, pos = [], uv = [], renk = [], idx = [];
  for (let j = 0; j <= NV; j++) {
    for (let i = 0; i <= NU; i++) {
      const v = j / NV, u = (i / NU) * 2 - 1, k = Math.abs(u);
      const en = (ust + (alt - ust) * Math.pow(v, .86)) * (1 - .06 * Math.sin(Math.PI * v));
      const karin = v < .54 ? Math.sin((v / .54) * Math.PI / 2) : 1 - .52 * Math.pow((v - .54) / .46, 1.6);
      const enine = Math.pow(Math.max(0, 1 - Math.pow(k, 2.3)), .82);
      const etekKemer = (1 - k * k) * .16 + .035 * Math.sin(u * Math.PI * 5);
      const buzgu = Math.cos(u * Math.PI * 7) * .04 * Math.pow(1 - v, 2.8) * (1 - k * .45);
      pos.push(
        derin * karin * (.24 + .76 * enine) * (v < .02 ? .18 : 1) + buzgu * derin / 2.4,
        -v * boy + Math.pow(v, 2.6) * etekKemer * boy,
        (u * en) / 2
      );
      uv.push(1 - i / NU, 1 - v);
      const g = (.78 + .22 * Math.min(1, v * 4)) * (1 - .10 * Math.pow(k, 4));
      renk.push(g, g, g);
    }
  }
  for (let j = 0; j < NV; j++) {
    for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i, c = a + NU + 1;
      idx.push(a, c, a + 1, a + 1, c, c + 1);
    }
  }
  return geoYap(pos, uv, renk, idx);
}

function boyunaKefenAg(p00, p10, p01, p11, sis, kavis = .06) {
  const N = 12, pos = [], uv = [], renk = [], idx = [];
  for (let j = 0; j <= N; j++) {
    for (let i = 0; i <= N; i++) {
      const u = i / N, v = j / N;
      const p = p00.clone().lerp(p10, u).lerp(p01.clone().lerp(p11, u), v);
      const s = Math.sin(Math.PI * Math.pow(u, .8)) * Math.sin(Math.PI * Math.min(1, v * .86 + .07));
      p.y += Math.sin(Math.PI * u) * v * v * kavis * p00.distanceTo(p01);
      p.z += sis * s;
      pos.push(p.x, p.y, p.z);
      uv.push(.02 + u * .96, .98 - v * .96);
      const g = .86 + .14 * Math.min(1, u * 4) * Math.min(1, v * 4 + .3);
      renk.push(g, g, g);
    }
  }
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const a = j * (N + 1) + i, c = a + N + 1;
      idx.push(a, c, a + 1, a + 1, c, c + 1);
    }
  }
  return geoYap(pos, uv, renk, idx);
}

// Seren ucundan sarkan ince ıslak yosun şeridi
function serenYosunGeo(en, boy) {
  const pos = [], uv = [], idx = [];
  const NU = 3, NV = 5;
  for (let j = 0; j <= NV; j++) {
    for (let i = 0; i <= NU; i++) {
      const u = i / NU, v = j / NV;
      pos.push(-v * .32 + Math.sin(v * 4) * .08, -v * boy, (u - .5) * en * (1 - v * .25));
      uv.push(u, 1 - v);
    }
  }
  for (let j = 0; j < NV; j++) {
    for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i, c = a + NU + 1;
      idx.push(a, c, a + 1, a + 1, c, c + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const FN = 22;
export function bogulmusBayrakDalga(g, T, boy = 6.2) {
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const k = i % (FN + 1), j = (i / (FN + 1)) | 0, t = k / FN;
    const a = t * 8.2 - T * 5.8;
    // Çatallı yırtık kuyruk
    const catal = j === 1 && k === FN ? boy * .26 : 0;
    p.setXYZ(
      i,
      t * boy - catal,
      (1 - j) * .48 * (1.18 - .76 * t) - t * .55 + Math.sin(t * 6.5 - T * 4.6) * .16 * t,
      -Math.sin(a) * .52 * t
    );
    const e = (Math.cos(a) * 8.2 * t + Math.sin(a)) * .52 / boy, u = 1 / Math.hypot(e, 1);
    n.setXYZ(i, e * u, 0, u);
  }
  p.needsUpdate = n.needsUpdate = true;
}

const _armaGeoCache = new Map();
const _armaMatCache = new Map();

function armaMalzemelerAl(tip, kesmeDuzlemi) {
  const anahtar = tip + '|' + (kesmeDuzlemi ? (kesmeDuzlemi.constant ?? '1') : '0');
  if (_armaMatCache.has(anahtar)) {
    const k = _armaMatCache.get(anahtar);
    if (kesmeDuzlemi) {
      for (const m of Object.values(k)) m.clippingPlanes = [kesmeDuzlemi];
    }
    return k;
  }
  const yd = yelkenDokulariAl();
  const clip = kesmeDuzlemi ? [kesmeDuzlemi] : [];
  const uyg = m => {
    m.clippingPlanes = clip;
    m.clipShadows = !!kesmeDuzlemi;
    m.userData.paylasimli = true;
    return m;
  };
  const kumasYap = (doku, parlak = false) => uyg(new THREE.MeshStandardMaterial({
    map: doku.map,
    emissiveMap: doku.emMap,
    emissive: new THREE.Color(parlak ? '#1eeeff' : '#0b3848'),
    emissiveIntensity: parlak ? .72 : .16,
    color: new THREE.Color(parlak ? '#dceef4' : '#c6dce6'),
    alphaTest: .42,
    roughness: .82,
    metalness: .04,
    vertexColors: true,
    side: THREE.DoubleSide,
  }));
  const mat = {
    yelken: kumasYap(yd.duz, false),
    yelkenArmali: kumasYap(yd.armali, true),
    flok: kumasYap(yd.flok, false),
    direk: uyg(new THREE.MeshStandardMaterial({ color: '#273a47', roughness: .64, metalness: .14 })),
    koyu: uyg(new THREE.MeshStandardMaterial({ color: '#1b2934', roughness: .52, metalness: .45 })),
    sus: uyg(metalYansimaEkle(new THREE.MeshStandardMaterial({ color: '#53a9bf', roughness: .26, metalness: .88 }), { guc: 1.05, fresnel: .55, gunesParlak: 1.3, denizYansima: .35 })),
    halat: uyg(new THREE.MeshStandardMaterial({ color: '#141e24', roughness: .94 })),
    yosun: uyg(new THREE.MeshStandardMaterial({ map: yosunDokusuUret(), color: new THREE.Color('#a4d4c6'), alphaTest: .34, roughness: .74, metalness: .04, side: THREE.DoubleSide })),
    bayrak: uyg(new THREE.MeshStandardMaterial({ color: '#143b4a', emissive: new THREE.Color('#14d8ec'), emissiveIntensity: .34, roughness: .72, side: THREE.DoubleSide })),
  };
  inceIpEkle(mat.halat);
  _armaMatCache.set(anahtar, mat);
  return mat;
}

export function bogulmusYelkenOnIsit() {
  yelkenDokulariAl();
}

export function bogulmusFiloArma(olcu, tip = 'hukumdar', { kesmeDuzlemi = null } = {}) {
  const A = ARMA_TIP[tip] || ARMA_TIP.hukumdar;
  const mat = armaMalzemelerAl(tip, kesmeDuzlemi);

  // Sabit arma + yelken ağlarını tip başına yalnız 1 kez kur ve tüm Muhafız/Hükümdar kopyalarında 0 ms paylaş!
  let kalip = _armaGeoCache.get(tip);
  if (!kalip) {
    const sablonGrup = new THREE.Group();
    const sMat = armaMalzemelerAl(tip, null);
    const matAnahtar = new Map(Object.entries(sMat).map(([k, v]) => [v, k]));

    const mk = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; sablonGrup.add(o); return o; };
    const cubuk = (a, b, r0, r1, m, k = 10, acik = false) => {
      const y = b.clone().sub(a), l = y.length();
      const g = new THREE.CylinderGeometry(r1, r0, l, k, 1, acik);
      if (m === sMat.halat) {
        const u = g.attributes.uv;
        for (let i = 0; i < u.count; i++) u.setX(i, r0);
      }
      const o = mk(g, m);
      o.position.copy(a).addScaledVector(y, .5);
      o.quaternion.setFromUnitVectors(YUKARI, y.normalize());
      return o;
    };
    const ip = (a, b, r = .036) => cubuk(a, b, r, r, sMat.halat, r < .03 ? 3 : 4, true);
    const yelken = (g, ad = 'yelken') => {
      const o = mk(g, sMat[ad]);
      o.receiveShadow = ad !== 'flok';
      Object.assign(o.userData, { rol: 'yelken', kumas: ad });
      return o;
    };
    const boyuna = g => {
      const p = g.attributes.position, x = p.getX(0), y = p.getY(0);
      g.translate(-x, -y, 0);
      yelken(g, 'flok').position.set(x, y, 0);
    };
    const seren = (x, y, en, r) => {
      for (const s of [-1, 1]) {
        cubuk(V(x, y, 0), V(x, y - .08, (s * en) / 2), r, r * .44, sMat.direk);
        cubuk(V(x, y - .07, s * en * .455), V(x, y - .08, s * en * .48), r * .88, r * .88, sMat.sus, 8);
        const ys = mk(serenYosunGeo(.78, 1.85), sMat.yosun);
        ys.position.set(x - .05, y - .12, s * en * .44);
        ys.castShadow = false;
      }
      cubuk(V(x, y, -.42), V(x, y, .42), r * 1.32, r * 1.32, sMat.koyu);
    };

    const tepeler = A.direkler.map(d => {
      const y0 = olcu.guverte(d.x), kr = d.kalin;
      const p = (t, dx = 0) => V(d.x + d.boy * t * d.egim + dx, y0 + d.boy * t, 0);
      cubuk(p(-.02), p(.58), .44 * kr, .31 * kr, sMat.direk, 12);
      cubuk(p(.50, .14), p(.83, .14), .25 * kr, .16 * kr, sMat.direk, 10);
      cubuk(p(.78, .14), p(1.0, .14), .13 * kr, .06 * kr, sMat.direk, 8);
      cubuk(p(0), p(0).add(V(0, .36, 0)), .66 * kr, .52 * kr, sMat.sus, 14);
      for (const t of [.12, .24, .36, .46]) {
        cubuk(p(t), p(t).add(V(0, .16, 0)), (.46 - t * .16) * kr, (.46 - t * .16) * kr, sMat.koyu, 12);
      }
      for (const [t, dx, r] of [[.55, .04, 1.05], [.80, .14, .64]]) {
        const cP = p(t, dx);
        cubuk(cP.clone().add(V(0, -.32, 0)), cP, r * .46 * kr, r * kr, sMat.koyu, 12);
        const h = mk(new THREE.TorusGeometry(r * kr, .062, 5, 16), sMat.sus);
        h.rotation.x = Math.PI / 2; h.position.copy(cP).add(V(0, .03, 0));
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const dx_ = Math.cos(ang) * r * kr, dz_ = Math.sin(ang) * r * kr;
          cubuk(cP.clone().add(V(dx_, .02, dz_)), cP.clone().add(V(dx_ * 1.18, .38 * kr, dz_ * 1.18)), .034, .006, sMat.koyu, 4);
        }
      }
      cubuk(p(1.0, .14), p(1.0, .14).add(V(0, .95 * kr, 0)), .085 * kr, .01, sMat.sus, 6);

      {
        const xb = d.x - 1.55, ad = .54, N = 5, pU = p(.54);
        const bz = x => olcu.borda(x);
        for (const s of [-1, 1]) {
          const a = [], u = [];
          for (let i = 0; i < N; i++) {
            const x = xb + i * ad, b = bz(x);
            a.push(V(x, b.y + .20, s * (b.z + .02)));
            u.push(V(pU.x - .22 + i * .10, pU.y, s * .74 * kr));
            ip(a[i], u[i], .042);
            const m = mk(new THREE.CylinderGeometry(.11, .11, .09, 8), sMat.koyu);
            m.rotation.x = Math.PI / 2;
            m.position.set(x, b.y + .15, s * (b.z + .02));
          }
          const B = Math.max(4, Math.round((pU.y - a[0].y) / .72));
          for (let k = 1; k < B; k++) {
            ip(a[0].clone().lerp(u[0], k / B), a[N - 1].clone().lerp(u[N - 1], k / B), .022);
          }
        }
        for (const s of [-1, 1]) {
          for (const q of [-.28, 0, .28]) {
            ip(p(.55, .04 + q).add(V(0, 0, s * .95 * kr)), p(.80, .14 + q * .1), .028);
            ip(p(.80, .14 + q * .6).add(V(0, 0, s * .60 * kr)), p(.98, .14), .022);
          }
        }
      }

      for (const k of d.katlar) {
        const sP = p(k.t, .46), boy = k.boy * d.boy;
        seren(sP.x, sP.y, k.ust + 1.0, k.r);
        const yMesh = yelken(kefenYelkenAg(k.ust, k.alt, boy, k.derin), k.nisan ? 'yelkenArmali' : 'yelken');
        yMesh.position.set(sP.x + .06, sP.y - .08, 0);
        for (const s of [-1, 1]) {
          ip(V(sP.x, sP.y - .06, (s * k.ust) / 2), p(Math.min(.99, k.t + .17), .14), .022);
          if (k.iskota) {
            const b = olcu.borda(d.x - 2.2);
            ip(V(sP.x + k.derin * .12, sP.y - .08 - boy * .90, s * k.alt * .46), V(d.x - 2.2, b.y, s * (b.z - .05)), .030);
          }
        }
      }
      const tepeP = p(1.0, .14);
      return { x: tepeP.x, y: tepeP.y, y0, d, p };
    });

    const C = A.civ;
    const yon = V(Math.cos(C.aci), Math.sin(C.aci), 0);
    const dk = V(-yon.y, yon.x, 0);
    const civP = (t, h = 0) => V(C.x, C.y, 0).addScaledVector(yon, C.boy * t).addScaledVector(dk, h);
    cubuk(civP(-.16), civP(.66), .30, .20, sMat.direk, 10);
    cubuk(civP(.55, .20), civP(1.0, .20), .15, .055, sMat.direk, 8);
    for (const t of [.16, .34, .52]) cubuk(civP(t), civP(t + .025), .32 - t * .14, .32 - t * .14, sMat.sus, 10);
    {
      const ys = mk(serenYosunGeo(.75, 1.75), sMat.yosun);
      ys.position.copy(civP(.92, .16));
      ys.castShadow = false;
    }
    for (const s of [-1, 1]) {
      const b = olcu.borda(C.x - .2);
      ip(civP(.55), V(C.x - .2, b.y - .85, s * (b.z + .02)), .028);
    }

    const on = tepeler[0];
    const ana = tepeler[1];
    const arka = tepeler[2];
    for (const [t0, tb, h, s, w] of A.floklar) {
      const a = civP(t0, .18), b = on.p(tb, .14), d = b.clone().sub(a);
      ip(a, b, .032);
      const tack = a.clone().addScaledVector(d, .04);
      const bas = a.clone().addScaledVector(d, s);
      const l = d.length();
      const clew = tack.clone().add(V(-l * w, l * h * .55, 0));
      boyuna(boyunaKefenAg(bas, bas.clone().add(V(-.12, -.10, 0)), tack, clew, .50, .03));
      for (const z of [-1, 1]) {
        const q = olcu.borda(on.d.x + 1.4);
        ip(clew, V(on.d.x + 1.4, q.y, z * (q.z - .05)), .022);
      }
    }

    if (A.randaVar && arka) {
      const d = arka.d, y0 = arka.y0, x = d.x - .36;
      const b0 = V(x, y0 + 3.8, 0), b1 = V(x - 4.8, y0 + 5.1, 0);
      const g0 = V(x - .4, y0 + d.boy * .45, 0), g1 = V(x - 4.0, y0 + d.boy * .62, 0);
      cubuk(b0, b1, .14, .08, sMat.direk);
      cubuk(g0, g1, .13, .07, sMat.direk);
      boyuna(boyunaKefenAg(g0.clone().add(V(-.12, -.12, 0)), g1.clone().add(V(.22, -.16, 0)), b0.clone().add(V(-.12, .18, 0)), b1.clone().add(V(.32, .18, 0)), .50, .02));
      ip(g1, arka.p(.80, .14), .024);
      ip(b1, arka.p(.80, .14), .024);
    }

    for (let i = 0; i < tepeler.length - 1; i++) {
      const a = tepeler[i], b = tepeler[i + 1];
      ip(a.p(.98, .14), b.p(.98, .14), .030);
      ip(b.p(.55, .04), a.p(.04), .036);
    }
    ip(on.p(.98, .14), civP(.98, .22), .032);

    // Sabit tüm parçaları (aynı malzemeli yelkenler dahil!) malzemeye göre tek draw-call ağlarda birleştir (0 görsel fark!)
    birlestir(sablonGrup);

    const parcalar = sablonGrup.children.map(o => {
      const mAd = matAnahtar.get(o.material) || 'direk';
      o.geometry.userData.paylasimli = true;
      return {
        geo: o.geometry,
        mAd,
        kumas: (mAd === 'yelken' || mAd === 'yelkenArmali' || mAd === 'flok') ? mAd : null,
        castShadow: mAd !== 'yosun',
        receiveShadow: mAd !== 'flok' && mAd !== 'yosun',
      };
    });
    kalip = { parcalar, anaX: ana.x, anaY: ana.y };
    _armaGeoCache.set(tip, kalip);
  }

  const grup = new THREE.Group();
  grup.name = 'bogulmus_arma_' + tip;
  const yelkenler = [];
  for (const p of kalip.parcalar) {
    const o = new THREE.Mesh(p.geo, mat[p.mAd]);
    o.name = p.mAd;
    o.castShadow = p.castShadow;
    o.receiveShadow = p.receiveShadow;
    if (p.kumas) {
      Object.assign(o.userData, { rol: 'yelken', kumas: p.kumas });
      yelkenler.push(o);
    }
    grup.add(o);
  }

  // Yırtık çatallı lanetli flama/bayrak
  const bayrakG = new THREE.PlaneGeometry(1, 1, FN, 2);
  bayrakG.userData.flama = true;
  bayrakG.userData.bayrakBoy = A.bayrakBoy;
  bogulmusBayrakDalga(bayrakG, 0, A.bayrakBoy);
  bayrakG.computeBoundingSphere();
  bayrakG.boundingSphere.radius += 1.5;
  const bayrak = new THREE.Mesh(bayrakG, mat.bayrak);
  bayrak.castShadow = true;
  bayrak.position.set(kalip.anaX - .12, kalip.anaY - .42, 0);
  bayrak.rotation.y = Math.PI;
  Object.assign(bayrak.userData, { rol: 'bayrak', bayrak: true, kumas: 'bayrak' });
  grup.add(bayrak);

  return { grup, yelkenler, bayrakG, bayrak, mat };
}
