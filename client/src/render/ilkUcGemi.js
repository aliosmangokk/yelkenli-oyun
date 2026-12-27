// İLK ÜÇ GEMİ: Hızlı Korvet, Savaş Kalyonu, Fırkateyn. Gövde tek matematiksel yüzeyden kurulur; top, pencere, kapı, fener,
// kuşak ve tahta ayrıntısı Blender'da işlenmiş ortak dokudan gelir (tools/blender-kalip/ilk_uc.py). Üç gemi aynı dokuları paylaşır.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buyukFirkateynArma, yelkenGiydir } from './buyukFirkateynArma.js';
import { kalipDoku, kalipMalzeme, kalipParca } from './gemiKalip.js';
import { inceIpEkle } from './inceIp.js';
import { yansimaUniform } from './kraliyetKalyonuGovde.js';
import { PARCA, SERIT } from './ilkUcKalip.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), R = (a, b, t) => a + (b - a) * t;
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const dz = (a, b, x) => kis((x - a) / (b - a)); // düz geçiş: köşe yumuşamaz
const st = (a, b, x) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const TABAN = -.55, UB = 20, KAT = 1.6, TAHTA_BOY = 10, TAHTA_EN = 2.72; // tahta dokusu: 10 birim boy, 8 sıra
const rastgele = t => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
const cift = f => { f(1); f(-1); };

// ---- Ortak malzemeler (üç gemi paylaşır) ----
const ORT = { ahsap: 0xaaa79f, kusak: 0xaca9a1, maden: 0xa9adb0, demir: 0xacb0b3, tahta: 0xafa9a0 }; // işlenmiş dokuların ortalama rengi
// Köşe rengi: doku nötrdür, istenen renk ortalamaya bölünerek verilir
const boya = (renk, tur) => { const c = new THREE.Color(renk), o = new THREE.Color(ORT[tur]); return [c.r / o.r, c.g / o.g, c.b / o.b].map(v => Math.min(1.7, v)); };
// Geniş tahta yüzeyler (borda, güverte, çatı) onaylanan önizleme tonunda: renk ham değeriyle kullanılır
const TON = .84, hamBoya = (renk, k = 1) => { const n = new THREE.Color(renk).getHex(), o = new THREE.Color(ORT.tahta); return [[16, 'r'], [8, 'g'], [0, 'b']].map(([b, e]) => Math.min(1.9, ((n >> b) & 255) / 255 * TON * k / o[e])); };
let ortak = null;
function ortakAl() {
  if (ortak) return ortak;
  const yol = ad => `${import.meta.env.BASE_URL}gemi-kalip/${ad}.webp`, doku = (ad, renk) => { const t = kalipDoku(yol(ad), renk); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; };
  const renk = doku('ilkuc-tahta_renk', '#afa9a0'), normal = doku('ilkuc-tahta_normal', '#8080ff'), orm = doku('ilkuc-tahta_orm', '#ffa000'); renk.colorSpace = THREE.SRGBColorSpace; normal.channel = orm.channel = 1;
  const takim = kalipMalzeme(kalipDoku(yol('ilkuc_renk'), '#aaa79f'), kalipDoku(yol('ilkuc_normal'), '#8080ff'), kalipDoku(yol('ilkuc_orm'), '#ffa040'), yansimaUniform.uGuc, { ayna: .32, gunes: .65, capraz: 1.2 });
  takim.vertexColors = true; takim.side = THREE.DoubleSide;
  return ortak = { normal, orm, takim, resim: new THREE.ImageLoader().loadAsync(yol('ilkuc-tahta_renk')).catch(() => null),
    tahta: new THREE.MeshStandardMaterial({ map: renk, normalMap: normal, roughnessMap: orm, roughness: 1.15, metalness: 0, vertexColors: true, side: THREE.DoubleSide }) };
}

// ---- Borda dokusu: işlenmiş tahta + geminin boya kuşakları + ıslak su hattı ----
export const ilkUcDokuHazir = () => ortakAl().resim;
function bordaDoku(r, tohum, sira, k = 1, kes) { // renk uzayı bilerek ham: ahşap onaylanan açık tonda kalır
  const W = 2048 * k, H = 1024 * k, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), h = H / sira, Y = f => H - f / KAT * H;
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 16;
  const ciz = resim => {
    const rn = rastgele(tohum), ort = [175, 169, 160];
    for (let i = 0; i < sira; i++) {
      const f = (H - (i + .5) * h) / H * KAT, k = r.bantlar.find(b => f > b.a && f < b.b), hx = k ? k.renk : f < (kes ? .12 : .2) ? r.karina : r.govde;
      g.fillStyle = `rgb(${[1, 3, 5].map((q, e) => kis(Math.round(parseInt(hx.slice(q, q + 2), 16) * TON * (resim ? 255 / ort[e] : 1)), 0, 255)).join(',')})`; g.fillRect(0, Math.floor(i * h), W, h + 1);
    }
    if (resim) { g.globalCompositeOperation = 'multiply'; for (let y = 0; y < H; y += h * 8) for (const x of [0, W / 2]) g.drawImage(resim, x, y, W / 2, h * 8); g.globalCompositeOperation = 'source-over'; }
    for (const b of r.bantlar) { g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(0, Y(b.a) - 3, W, 7); }
    const su = kes ? .24 : .34, a = g.createLinearGradient(0, H, 0, Y(su)); a.addColorStop(0, `rgba(4,8,10,${kes ? .5 : .72})`); a.addColorStop(.6, `rgba(6,10,12,${kes ? .22 : .35})`); a.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = a; g.fillRect(0, Y(su), W, H);
    for (let i = 0; i < 110; i++) { const x = rn() * W, y = Y(.35 + rn() * .8), b = 40 + rn() * 170, q = g.createLinearGradient(0, y, 0, y + b); q.addColorStop(0, `rgba(0,0,0,${.04 + rn() * .12})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x, y, 3 + rn() * 12, b); }
    if (kes) for (let i = 0; i < 260; i++) { const x = rn() * W, b = (18 + rn() * 70) * k, y = (3 + rn() * rn() * 17) * k; g.fillStyle = `rgba(196,222,224,${.16 + rn() * .3})`; g.beginPath(); g.ellipse(x, H, b, y, 0, 0, 7); g.fill(); } // bordaya vuran köpük
    t.needsUpdate = true;
  };
  ciz(null); ortakAl().resim.then(i => i && ciz(i)); return t;
}

// Eğriyi izleyen en az noktayı seçer (Douglas-Peucker): düz yerde seyrek, basamakta sık. dizi[i] = [kolon][x,y,z...]
function noktaSec(dizi, tol) {
  const n = dizi.length - 1, tut = new Set([0, n]), yigin = [[0, n]];
  while (yigin.length) {
    const [a, b] = yigin.pop(); if (b - a < 2) continue; let en = tol, kim = -1;
    for (let i = a + 1; i < b; i++) for (let k = 0; k < dizi[i].length; k++) {
      const A = dizi[a][k], B = dizi[b][k], P = dizi[i][k]; let dd = 0, dp = 0; for (let e = 0; e < P.length; e++) { dd += (B[e] - A[e]) ** 2; dp += (P[e] - A[e]) * (B[e] - A[e]); }
      const t = dd ? kis(dp / dd) : 0; let u = 0; for (let e = 0; e < P.length; e++) u += (P[e] - R(A[e], B[e], t)) ** 2; u = Math.sqrt(u); if (u > en) { en = u; kim = i; }
    }
    if (kim > 0) { tut.add(kim); yigin.push([a, kim], [kim, b]); }
  }
  return [...tut].sort((a, b) => a - b);
}

export function ilkUcGemi(p) {
  const r = p.renk, grup = new THREE.Group(), L = p.xb - p.xk, K = p.kasara, B = p.basKasara, Z = p.zengin, ort = ortakAl();
  // ---- Gövde yüzeyi ----
  const sal = s => p.yuk + p.basKalkis * Math.pow(Math.max(0, (s - .42) / .58), 2) + p.kicKalkis * Math.pow(Math.max(0, (.46 - s) / .46), 1.8);
  const kup = s => sal(s) + K.h * st(K.s + (K.gecis ?? .02), K.s - .02, s) + (K.ust ? K.ust.h * st(K.ust.s + .018, K.ust.s - .018, s) : 0) + (B ? B.h * st(B.s - .02, B.s + .02, s) : 0);
  const kat = (k, s) => k.h * st(k.s - .006, k.s - .014, s);
  const guv = s => sal(s) + kat(K, s) + (K.ust ? kat(K.ust, s) : 0) + (B ? (B.h + (B.korkuluk ? .6 : 0)) * st(B.s + .006, B.s + .014, s) : 0) - p.kupeste;
  // keskin (NPC aileleri, Paladin yöntemi): düz ve paralel orta gövde, köşeli karina, düz kıç aynası ve altında içeri çekilen dümen bodoslaması
  // Deniz gövdeyi örtmez: keskin hat su hattının hemen altında (TB) biter, orada da dolgundur; yoksa gemi havada kama gibi durur
  const KES = p.keskin, KOSE = .30, TAS = [.44, .68], TB = KES ? -.12 : TABAN;
  const xk = y => KES ? p.xk - p.kicYatik * (y - p.yuk) + p.tasma * p.yuk * Math.pow(1 - dz(TB / p.yuk, TAS[1], y / p.yuk), 1.15) : p.xk - p.kicYatik * (y - p.yuk) + p.kicAlt * Math.pow(1 - kis(y / p.yuk), 2), xb = y => p.xb - p.pruvaYatik * Math.pow(1 - kis((y - TB) / (p.yuk + p.basKalkis - TB)), KES ? 1.3 : 1.55);
  const X = (s, y) => R(xk(y), xb(y), s), alt = p.altDar ?? .70;
  const yariEn = (s, y) => {
    if (KES) {
      const t = kis(y / p.yuk), q = Math.max(0, (s - p.dolgun) / (1 - p.dolgun)), k = Math.max(0, 1 - s / .36), ka = Math.max(0, 1 - s / .40), kose = sal(s) * KOSE;
      const bas = Math.pow(Math.max(0, 1 - Math.pow(q, 1.5 + .85 * t)), 1 - .20 * t), kic = (1 - p.kicDar * Math.pow(k, 1.9)) * (1 - .93 * Math.pow(ka, 1.65) * Math.pow(1 - dz(TB / p.yuk, TAS[1], y / p.yuk), .66)) * (1 - (p.kicUstDar ?? .03) * Math.pow(k, 1.6) * dz(p.yuk * TAS[1], kup(0), y));
      return p.en * bas * kic * (y < kose ? R(p.altDar ?? .90, 1, dz(TB, kose, y)) : Math.max(.7, 1 - p.devrik * dz(kose, sal(s), y) - .03 * Math.max(0, y - sal(s)) / p.yuk));
    }
    const t = Math.min(1, kis(y / p.yuk, 0, 1.6)), q = Math.max(0, (s - p.dolgun) / (1 - p.dolgun)), k = Math.max(0, 1 - s / .42);
    const bas = Math.pow(Math.max(0, 1 - Math.pow(q, 1.55 + (p.basDolgun ?? .75) * t)), 1.02 - .2 * t), kic = Math.max(.05, 1 - (p.kicDar + .42 * (1 - t) * (1 - t)) * Math.pow(k, p.kicUs ?? 1.8)), tk = kis(y / sal(s), 0, 2);
    return p.en * bas * kic * (tk < .38 ? alt + (1 - alt) * Math.sin(Math.max(0, tk + .16) / .54 * Math.PI / 2) : Math.max(.66, 1 - p.devrik * Math.pow((tk - .38) / .62, 1.15)));
  };
  const nokta = (s, y) => V(X(s, y), y, yariEn(s, y));
  const dik = (s, y) => { const a = nokta(Math.max(0, s - .005), y), b = nokta(Math.min(.995, s + .005), y); return V(-(b.z - a.z), 0, b.x - a.x).normalize(); };
  const sBul = (x, y) => kis((x - xk(y)) / (xb(y) - xk(y))), gy = x => guv(sBul(x, p.yuk));

  // ---- Malzeme tarifleri: [kova, doku şeridi, renk] ----
  const ah = c => ({ kova: 'takim', tur: 'ahsap', renk: boya(c, 'ahsap') }), dm = c => ({ kova: 'takim', tur: 'maden', renk: boya(c, 'maden') }), th = (c, kova = 'tahta') => ({ kova, tur: 'tahta', renk: boya(c, 'tahta') });
  const ser = (c, tur) => ({ kova: 'takim', tur, renk: boya(c, tur) }), GOVDE = { kova: 'govde' }, HAZIR = { kova: 'takim', renk: [1, 1, 1] };
  const M = { kusak: ser(r.kusak, 'kusak'), demirK: ser(r.demir, 'demir'), pirincK: ser(0x755f3d, 'demir'), basamakK: ser(r.basamak || r.kapak, 'kusak'), ahsapK: ser(r.kapak, 'kusak'),
    koyu: ah(r.kusak), demir: dm(r.demir), pirinc: dm(0x8f7347), top: dm(0x6f767e), ahsap: ah(r.kapak), basamak: ah(r.basamak || r.kapak), bos: ah(0x0b0a0a),
    duvar: th(r.kapak), ic: th(r.ic), bolme: th(0x4a382b), cati: { ...th(r.cati), renk: hamBoya(r.cati, .8) }, kosk: { ...th(r.govde), renk: hamBoya(r.govde) }, kicAlt: { ...th(r.kusak), renk: hamBoya(r.kusak, 1.7) }, zemin: { ...th(r.guverte, 'zemin'), renk: hamBoya(r.guverte, .68) } };

  const mk = (g, m, ana = grup) => { const o = new THREE.Mesh(g, m); ana.add(o); return o; };
  const parca = (ad, ana = grup, renk) => mk(kalipParca(PARCA[ad]), renk ? { ...HAZIR, renk } : HAZIR, ana);
  const kutu = (x, y, z, ex, ey, ez, m, ana) => { const o = mk(new THREE.BoxGeometry(ex, ey, ez), m, ana); o.position.set(x, y, z); return o; };
  // Yüzey ağı: sık örneklenir, yalnız eğrinin gerektirdiği noktalar tutulur
  const ag = (NU, NV, f, uvf, m, ters, tol = .014) => {
    const G = Array.from({ length: NU + 1 }, (_, i) => Array.from({ length: NV + 1 }, (_, j) => f(i / NU, j / NV)));
    const I = noktaSec(G.map(k => k.map(q => q.toArray())), tol), J = noktaSec(Array.from({ length: NV + 1 }, (_, j) => I.map(i => G[i][j].toArray())), tol), P = [], U = [], S = [], n = I.length;
    for (const j of J) for (const i of I) { const q = G[i][j]; P.push(q.x, q.y, q.z); U.push(...(uvf ? uvf(q, i / NU, j / NV) : [q.x / TAHTA_BOY, q.y / TAHTA_EN])); }
    for (let j = 0; j < J.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; ters ? S.push(a, c, b, b, c, d) : S.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(S); g.computeVertexNormals(); g.userData.uvHazir = true; return mk(g, m);
  };
  // Yüzey boyunca çıkıntılı, pahlı kuşak (görünmeyen arka yüzü yok). yol(t) → { p, n }, u yönü yukarı
  const kusak = (yol, N, h, d, m, ic = .12, z = 1) => {
    const Q = Array.from({ length: N + 1 }, (_, i) => yol(i / N)), I = noktaSec(Q.map(q => [[q.p.x, q.p.y, q.p.z], [q.n.x * .25, q.n.y * .25, q.n.z * .25]]), .012), S = SERIT[m.tur];
    const kes = [[-ic, -h / 2], [d * .72, -h / 2], [d, -h * .22], [d, h * .22], [d * .72, h / 2], [-ic, h / 2]], P = [], U = [], D = []; let boy = 0; const u = I.map((i, k) => k ? boy += Q[i].p.distanceTo(Q[I[k - 1]].p) : 0);
    for (let e = 0; e < 5; e++) { const o = P.length / 3; for (let k = 0; k < 2; k++) I.forEach((i, w) => { const q = Q[i], [a, b] = kes[e + k]; P.push(q.p.x + q.n.x * a + (q.u?.x || 0) * b, q.p.y + (q.u ? q.u.y : 1) * b, z * (q.p.z + q.n.z * a)); U.push(u[w] / 8, S[e + k]); });
      for (let i = 0; i < I.length - 1; i++) { const a = o + i, c = a + I.length; z > 0 ? D.push(a, a + 1, c, a + 1, c + 1, c) : D.push(a, c, a + 1, a + 1, c, c + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(D); g.computeVertexNormals(); g.userData.uvHazir = true; return mk(g, m);
  };
  const boy = (f, a = .004, b = .992) => t => { const s = R(a, b, t), y = f(s); return { p: nokta(s, y), n: dik(s, y) }; };
  // Hazır pencere ve kapı: eni/boyu verilen yere, yüzü rotY yönüne
  const pencere = (x, y, z, en, h, don, ana) => { const o = parca('pencere', ana, [1.45, 1.35, 1.25]); o.position.set(x, y, z); o.rotation.y = don; o.scale.set(en / .92, h / .98, 1); return o; };
  const kapi = (x, yAlt, en, h, don) => { const o = parca('kapi'); o.position.set(x, yAlt + h / 2, 0); o.rotation.y = don; o.scale.set(en / .9, h / 1.32, 1); };
  const merdiven = (x, y0, h, z, yon, n, adim, en) => { for (let i = 1; i <= n; i++) kutu(x + yon * (.16 + (n - i) * adim), y0 + h * i / n / 2, z, adim + .02, h * i / n, en, M.basamak); };

  // ---- Borda, iç yüz, güverte ----
  cift(z => {
    const sU = (a, b) => u => a + (b - a) * (1 - Math.pow(1 - u, 1.2));
    const sira = (sf, y0, y1, NU) => ag(NU, 1, (u, v) => { const s = sf(u), y = v ? y1(s) : y0(s) - .03, q = nokta(s, y).addScaledVector(dik(s, y), v ? 0 : p.lata); q.z *= z; return q; }, (q, u) => [q.x / UB, q.y / (sal(sf(u)) * KAT) + .012], GOVDE, z < 0, .01);
    for (let i = -1; i < 10; i++) sira(sU(0, 1), s => i < 0 ? TB : sal(s) * i / 10, s => sal(s) * (i + 1) / 10, 100);
    const ust = (a, b, n) => { for (let i = 0; i < n; i++) sira(sU(a, b), s => R(sal(s), kup(s), i / n), s => R(sal(s), kup(s), (i + 1) / n), 60); };
    ust(0, K.s + .01 + (K.gecis ?? .02), K.ust ? 7 : 4); if (B) ust(B.s - .03, 1, 3);
    ag(110, 1, (u, v) => { const s = u * .985, y = R(guv(s) - .05, kup(s), v); return V(X(s, y), y, z * Math.max(0, yariEn(s, y) - .16)); }, null, M.ic, z > 0);
  });
  ag(260, 2, (u, v) => { const s = R(.004, .975, u), y = guv(s); return V(X(s, y), y, (v * 2 - 1) * Math.max(0, yariEn(s, y) - .1)); }, q => [q.x / TAHTA_BOY, q.z / TAHTA_EN], M.zemin, true);
  // Kıç aynası, içeriden görünen yüzü ve güverteyle arası
  const KV = p.kicKavis ?? .38, PAH = .74, ayna = (y, w, d = 0) => V(xk(y) - d - KV * (KES ? Math.min(1, (1 - Math.abs(w)) / (1 - PAH)) : 1 - w * w), y, w * yariEn(0, y));
  if (KES) { // düz orta pano + iki pahlı köşe; her kat ayrı ağ olduğu için kenarlar keskin durur
    const yk = p.yuk * TAS[1], kat = [...Array.from({ length: 8 }, (_, i) => R(TB, yk, i / 7)), sal(0), kup(0)], pano = [-1, -PAH, PAH, 1];
    for (let j = 0; j < kat.length - 1; j++) for (let i = 0; i < 3; i++) ag(1, 1, (u, v) => ayna(R(kat[j], kat[j + 1], v), R(pano[i], pano[i + 1], u)), q => j < 7 ? [q.z / TAHTA_BOY, q.y / TAHTA_EN] : [q.z / UB + .3, q.y / (sal(0) * KAT)], j < 7 ? M.kicAlt : GOVDE, false);
    // Kıç altının pervazı: aynanın kenarını kuşaktan dümene kadar izler, kadeh kavisini okutur
    cift(z => kusak(t => { const y = R(TB, yk + .05, t); return { p: nokta(.003, y), n: dik(.003, y), u: V(1, 0, 0) }; }, 12, .24, .12, M.kusak, .1, z));
  } else ag(12, 10, (u, v) => ayna(R(TB, kup(0), v), u * 2 - 1), q => [q.z / UB + .3, q.y / (sal(0) * KAT)], GOVDE, false);
  ag(12, 1, (u, v) => { const w = u * 2 - 1, y = guv(.004), a = ayna(y, w, -.02), b = V(X(.02, y), y, w * Math.max(0, yariEn(.02, y) - .1)); return a.lerp(b, v).add(V(0, .015, 0)); }, q => [q.x / TAHTA_BOY, q.z / TAHTA_EN], M.zemin, true);
  ag(12, 1, (u, v) => ayna(R(guv(.004) - .05, kup(0), v), (u * 2 - 1) * .985, -.06), q => [q.z / TAHTA_BOY, q.y / TAHTA_EN], M.ic);

  // ---- Küpeşte başlığı, kuşaklar, demir dikmeler, bodoslama ----
  cift(z => {
    kusak(boy(kup), 220, .2, .15, M.kusak, .34, z);
    for (const k of p.kusaklar) kusak(boy(s => sal(s) * k.f), 110, k.h, k.d, k.m ? M.demirK : M.kusak, .1, z);
    for (const s of p.nervur || []) kusak(t => { const y = R(.25, kup(s), t); return { p: nokta(s, y), n: dik(s, y), u: V(1, 0, 0) }; }, 12, .34, .2, M.demirK, .1, z);
  });
  const omurga = t => { const y = R(TB, kup(.995) + .25, t); return V(xb(y) + .1, y, 0); }, OM = noktaSec(Array.from({ length: 25 }, (_, i) => [omurga(i / 24).toArray()]), .03);
  OM.slice(1).forEach((k, i) => { const a = omurga(OM[i] / 24), y = omurga(k / 24).sub(a), o = kutu(0, 0, 0, .62, y.length() + .09, .34, M.koyu); o.position.copy(a).addScaledVector(y, .5); o.rotation.z = Math.atan2(y.y, y.x) - Math.PI / 2; });

  // Kıç bodoslaması (NPC aileleri): aynanın ortasından küpeştenin üstüne yükselir, tepesi içe kıvrılır
  if (p.kicBodoslama) { const N = 14, yol = i => { const y = R(TB, kup(0) + p.kicBodoslama, i / N), u = Math.max(0, (y - kup(0)) / p.kicBodoslama); return V(xk(Math.min(y, kup(0))) - KV - .1 + u * u * .7, y, 0); };
    for (let i = 0; i < N; i++) { const a = yol(i), y = yol(i + 1).sub(a), o = kutu(0, 0, 0, R(.6, .34, i / N), y.length() + .08, .32, M.koyu); o.position.copy(a).addScaledVector(y, .5); o.rotation.z = Math.atan2(y.y, y.x) - Math.PI / 2; } }

  // ---- Kıç: pencereler, silmeler, fener ----
  for (const w of p.pencere.map(w => { if (!KES) return w; const yer = 2 * PAH * yariEn(0, kup(0) - w.y) - .1, n = Math.max(1, Math.min(w.n, Math.floor(yer / (w.w + .26)))); return { ...w, n, ara: Math.min(w.ara, yer / n), kes: yariEn(0, kup(0) - w.y) }; })) for (let i = 0; i < w.n; i++) { const y = kup(0) - w.y, q = ayna(y, (i - (w.n - 1) / 2) * w.ara / (w.kes || 1), -.03); pencere(q.x, y, q.z, w.w + .22, w.h + .22, -Math.PI / 2 - (p.kicKavis && !KES ? Math.atan(2 * KV * q.z / yariEn(0, y) ** 2) : 0)); }
  for (const [yy, h] of [[kup(0), .22], ...(KES ? [[p.yuk * TAS[1], .2]] : []), ...p.pencere.map(w => [kup(0) - w.y - w.h / 2 - .3, .16])]) for (const [w0, w1] of KES ? [[-1, -PAH], [-PAH, PAH], [PAH, 1]] : Array.from({ length: 8 }, (_, i) => [i / 4 - 1, (i + 1) / 4 - 1])) { const a = ayna(yy, w0, .06), d = ayna(yy, w1, .06).sub(a), o = kutu(0, 0, 0, .34, h, d.length() + .05, M.koyu); o.position.copy(a).addScaledVector(d, .5); o.rotation.y = Math.atan2(d.x, d.z); }
  const TW = [-1, -PAH, -.5, -.25, 0, .25, .5, PAH, 1], tacY = w => (p.kicIc.sade ? .62 : 1) * (.10 + 1.12 * Math.pow(Math.max(0, 1 - w * w), 1.15));
  for (const z of p.fener) { const q = ayna(kup(0), z, .12); if (KES) q.y += tacY(z) - .1; kutu(q.x, q.y + .3, q.z, .1, .6, .1, M.demir); const f = parca('fener'); f.position.set(q.x, q.y + .52, q.z); f.rotation.x = -Math.PI / 2; f.scale.setScalar(.95); }

  // ---- Keskin hattın kıç takımı: dümen yelpazesi ve iki yanda camlı köşk ----
  if (KES) {
    const ys = p.yuk * TAS[1] + .1, pr = (P, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.setIndex([0, 4, 1, 1, 4, 5, 1, 5, 2, 2, 5, 6, 2, 6, 3, 3, 6, 7, 3, 7, 0, 0, 7, 4, 4, 7, 5, 5, 7, 6]); const d = g.toNonIndexed(); d.computeVertexNormals(); return mk(d, m); };
    const px = y => ayna(y, 0).x, DN = 5, dilim = (o0, o1, e0, e1, m) => { for (let i = 0; i < DN; i++) { const f = i / DN, g = (i + 1) / DN, ya = R(TB, ys, f), yb = R(TB, ys, g), kat = (y, t) => { const e = R(e0, e1, t); return [[px(y) - o0, y, e], [px(y) - R(o1[0], o1[1], t), y, e], [px(y) - R(o1[0], o1[1], t), y, -e], [px(y) - o0, y, -e]]; }; pr([...kat(ya, f), ...kat(yb, g)], m); } };
    dilim(-.3, [.22, .16], .17, .2, M.koyu); // kıç bodoslaması: aynanın kavisini izler
    dilim(.18, [.92, .56], .10, .12, M.ahsap); // dümen
    for (const f of [.24, .74]) { const y = R(TB, ys, f), x = px(y); kutu(x - .36, y, 0, .86, .16, .36, M.demir); }
    if (p.kosk) { // yan köşk: kıça dayalı, öne doğru bordaya kapanan camlı çıkma; rengi bordanın boya kuşağından
      const { boy: kb = .15, alt = 2.95, ust = .62, cik = .30, n = 2 } = p.kosk, ya = kup(0) - alt, yb = kup(0) - ust, kesit = [[-.03, ya - .7], [cik, ya], [cik, yb], [-.03, yb + .42]], sD = [0, kb * .74, kb], N0 = dik(.03, ya), a = Math.atan2(N0.x, N0.z), boyaM = { ...M.kosk, renk: hamBoya(r.bantlar[0].renk) };
      const yer = (i, k, z) => { const [c, y] = kesit[k], q = nokta(Math.max(.001, sD[i]), y).addScaledVector(N0, i < 2 ? c : -.03); q.z *= z; return q; };
      const pano = (A, B, C, D, m, z) => ag(1, 1, (u, v) => A.clone().lerp(B, u).lerp(C.clone().lerp(D, u), v), null, m, z < 0);
      cift(z => { for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) pano(yer(i, j, z), yer(i + 1, j, z), yer(i, j + 1, z), yer(i + 1, j + 1, z), j === 1 ? boyaM : j ? M.cati : M.koyu, z);
        const g = [0, 1, 2, 3].map(k => yer(0, k, z)); pano(g[1], g[0], g[2], g[3], boyaM, z);
        for (const [k, h] of [[1, .16], [2, .18]]) for (let i = 0; i < 2; i++) { const p0 = yer(i, k, z), l = yer(i + 1, k, z).sub(p0), o = kutu(0, 0, 0, l.length() + .08, h, .17, M.koyu); o.position.copy(p0).addScaledVector(l, .5); o.rotation.y = Math.atan2(-l.z, l.x); }
        for (let i = 0; i < n; i++) { const t = (i + .5) / n, q = yer(0, 1, z).lerp(yer(1, 1, z), t).lerp(yer(0, 2, z).lerp(yer(1, 2, z), t), .5); pencere(q.x + N0.x * .03, q.y, q.z + z * .03, Math.min(1, (X(sD[1], ya) - X(0, ya)) / n - .1), Math.min(1.35, yb - ya - .3), z > 0 ? a : Math.PI - a); } }); }
  }

  // ---- Kıç iç güvertesi: ön duvar, merdiven, korkuluk ----
  for (const [k, ana] of [[K, true], [K.ust, false]].filter(q => q[0])) {
    const s = k.s - .01, y0 = guv(k.s + .015), y1 = guv(k.s - .03), h = y1 - y0, x = X(s, y1) + .06, w = yariEn(s, y1) - .14;
    kutu(x, (y0 + y1) / 2, 0, .16, h, w * 2, M.duvar); kutu(x + .04, y1 + .02, 0, .34, .2, w * 2, M.koyu);
    if (p.kicIc.sade) { merdiven(x, y0, h, -(w - .5), 1, 3, .28, .8); continue; }
    const mz = w - .62, b = mz - .535, m = Math.max(3, Math.round(b * 2 / .5));
    if (ana) { kapi(x + .07, y0, .92, h * .86, Math.PI / 2); cift(q => pencere(x + .06, y0 + h * .54, q * 1.12, .78, .74, Math.PI / 2)); }
    cift(q => merdiven(x, y0, h, q * mz, 1, Math.max(3, Math.round(h / .3)), .3, .95));
    kutu(x - .04, y1 + .74, 0, .16, .13, b * 2 + .16, M.koyu); for (let i = 0; i <= m; i++) kutu(x - .04, y1 + .38, R(-b, b, i / m), .11, .72, .11, M.koyu);
  }
  if (!p.kicIc.sade || KES) {
    if (!p.kicIc.sade) cift(z => { if (!p.kicBodoslama) kusak(t => { const y = R(KES ? p.yuk * TAS[1] : .5, kup(0) + .1, t); return { p: nokta(.008, y), n: dik(.008, y), u: V(1, 0, 0) }; }, 16, .5, .2, M.kusak, .12, z);
      for (const sp of p.kicIc.yanPencere) { const y = sal(sp) + (kup(sp) - sal(sp)) * .42, q = nokta(sp, y), n = dik(sp, y), a = Math.atan2(n.x, n.z); pencere(q.x, y, z * q.z, .92, .98, z > 0 ? a : Math.PI - a); } });
    const N = KES ? 8 : 10, tac = i => { const w = KES ? TW[i] : i / N * 2 - 1, q = ayna(kup(0), w, .06); q.y += KES ? tacY(w) : .15 + .6 * (1 - w * w); return q; };
    for (let i = 0; i < N; i++) { const a = tac(i), b = tac(i + 1), d = b.clone().sub(a), ya = kup(0) - .1, yo = (a.y + b.y) / 2, o = kutu((a.x + b.x) / 2 + .06, (yo + ya) / 2, (a.z + b.z) / 2, .2, yo - ya, Math.hypot(d.x, d.z) + .04, M.ahsap); o.rotation.y = Math.atan2(d.x, d.z); const u = kutu(0, 0, 0, .42, .2, d.length() + .07, M.koyu); u.position.copy(a).addScaledVector(d, .5); u.lookAt(b); }
  }

  // ---- Fırkateyn'in zengin gövdesi: taşan kıç köşkü, yüksek baş, halat platformları, top bölmesi, pirinç şerit ----
  if (Z) {
    const prizma = (A, ya, C, yc, m) => { // iki yatay çokgen arası dolu gövde
      const P = [], ek = (...q) => q.forEach(o => P.push(o.x, o.y, o.z)), n = A.length, a = A.map(([x, z]) => V(x, ya, z)), c = C.map(([x, z]) => V(x, yc, z));
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; ek(a[i], a[j], c[i], a[j], c[j], c[i]); if (i > 0 && i < n - 1) ek(a[0], a[i + 1], a[i], c[0], c[i], c[i + 1]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return mk(g, m);
    };
    { const { alt, ust, cik, yan, on } = Z.kosk, ya = kup(0) - alt, yu = kup(0) - ust, x0 = xk(yu), w = yariEn(.03, (ya + yu) / 2) + yan;
      const plan = (k, d = 0, o = on) => [[x0 + o, w * k + d], [x0 - .25, w * k + d], [x0 - cik * k - d, w * .74 * k], [x0 - cik * k - d, -w * .74 * k], [x0 - .25, -w * k - d], [x0 + o, -w * k - d]];
      const yanlik = (z, k, d) => [[x0 + on + d, z * (w * k + d)], [x0 - .25, z * (w * k + d)], [x0 - .25, z * (w - .36)], [x0 + on + d, z * (w - .36)]];
      const dilim = (ka, y0, kb, y1, d, m) => { prizma(plan(ka, d, .05), y0, plan(kb, d, .05), y1, m); cift(z => prizma(yanlik(z, ka, d), y0, yanlik(z, kb, d), y1, m)); };
      dilim(.62, ya - 1.15, 1, ya, 0, M.kosk); dilim(1, ya, 1, yu, 0, M.kosk);
      for (const [y, h, m] of [[ya - .04, .16, M.pirinc], [(ya + yu) / 2 - .05, .1, M.pirinc], [yu - .06, .2, M.koyu]]) dilim(1, y, 1, y + h, .13, m);
      prizma(plan(1, .2, .05), yu + .1, plan(.7, 0, .05), yu + .9, M.cati); cift(z => prizma(yanlik(z, 1, .2), yu + .1, yanlik(z, .94, 0), yu + .34, M.cati));
      const pl = plan(1), hh = (yu - ya) / 2 - .34;
      for (const [i, n] of [[0, 3], [1, 1], [2, 4], [3, 1], [4, 3]]) { const a = V(pl[i][0], 0, pl[i][1]), d = V(pl[i + 1][0], 0, pl[i + 1][1]).sub(a), L2 = d.length(), don = Math.atan2(-d.z, d.x) + Math.PI, en = Math.min(.62, L2 / n - .22);
        for (const kt of [.27, .755]) for (let k = 0; k < n; k++) { const o = a.clone().addScaledVector(d, (k + .5) / n); pencere(o.x, ya + (yu - ya) * kt, o.z, en + .18, hh + .18, don); } }
    }
    { const sb = B.s + .01, y0 = guv(B.s - .01), y1 = guv(B.s + .03), h = y1 - y0, x = X(sb, y1) - .04, w = yariEn(sb, y1) - .14;
      kutu(x, (y0 + y1) / 2, 0, .16, h, w * 2, M.duvar); kutu(x - .04, y1 + .02, 0, .34, .2, w * 2, M.koyu); kapi(x - .07, y0, .95, h * .8, -Math.PI / 2);
      cift(q => merdiven(x, y0, h, q * (w - .6), -1, Math.max(3, Math.round(h / .3)), .28, .9));
      const s0 = B.s + .035, s1 = .975, ust = .72, n = 11;
      cift(z => { for (let i = 0; i <= n; i++) { const s = R(s0, s1, i / n), y = kup(s), q = nokta(s, y); kutu(q.x, y + ust / 2, z * Math.max(.1, q.z - .1), .13, ust, .13, M.ahsap); } kusak(boy(s => kup(s) + ust, s0, s1), 40, .17, .1, M.kusak, .26, z); });
      const yk = kup(s0) + ust, wk = yariEn(s0, yk) - .1; kutu(X(s0, yk), yk, 0, .22, .17, wk * 2, M.koyu); for (let i = 2; i < 7; i++) kutu(X(s0, yk), yk - ust / 2, R(-wk, wk, i / 8), .12, ust + .1, .12, M.ahsap);
    }
    cift(z => {
      for (const [x, u] of Z.platform) { const yy = sal(sBul(x, p.yuk)) * .93, a = sBul(x - u / 2, yy), b = sBul(x + u / 2, yy); kusak(boy(q => sal(q) * .93, a, b), 14, .2, .62, M.ahsapK, .1, z); for (const t of [.12, .5, .88]) { const q = nokta(R(a, b, t), yy - .5); kutu(q.x, yy - .36, z * (q.z + .24), .14, .7, .16, M.koyu).rotation.x = z * .62; } }
      const [fa, fb] = Z.bolme, sa = sBul(p.top.x0 - Z.pay, p.yuk * .6), sb = sBul(p.top.x1 + Z.pay, p.yuk * .6);
      ag(90, 3, (u, v) => { const q = R(sa, sb, u), yy = sal(q) * R(fa, fb, v), o = nokta(q, yy).addScaledVector(dik(q, yy), p.lata + .035); o.z *= z; return o; }, null, M.bolme, z < 0);
      kusak(boy(q => sal(q) * fa, sa - .004, sb + .004), 90, .2, .24, M.basamakK, .1, z); kusak(boy(q => sal(q) * fb, sa - .012, sb + .012), 90, .15, .4, M.basamakK, .1, z); kusak(boy(q => sal(q) * fb - .13, sa - .004, sb + .004), 90, .14, .3, M.kusak, .1, z);
      const n = p.top.n; for (let i = 0; i <= n; i++) { const x = p.top.x0 + (i - .5) * (p.top.x1 - p.top.x0) / (n - 1), q = sBul(x, p.yuk * .6), y0 = sal(q) * fa, y1 = sal(q) * fb, a = nokta(q, y0), b = nokta(q, y1), dz = b.z - a.z; kutu(x, (y0 + y1) / 2, z * ((a.z + b.z) / 2 + .16), .3, Math.hypot(y1 - y0, dz), .3, M.basamak).rotation.x = z * Math.atan2(dz, y1 - y0); }
      kusak(boy(q => kup(q) - .24), 220, .2, .2, M.pirincK, .1, z); kusak(boy(q => sal(q) * Z.serit), 130, .17, .2, M.pirincK, .1, z);
    });
  }

  // ---- Kemerli kamara: kıç güvertesinde tonoz çatı ----
  { const { x0, x1, en, duvar, kaburga = 4 } = p.kamara || Z.kamara, y = gy((x0 + x1) / 2), u = x1 - x0;
    kutu((x0 + x1) / 2, y + duvar / 2, 0, u, duvar, en * 2, M.duvar);
    const tonoz = (yc, bas, son, m) => { const g = new THREE.CylinderGeometry(yc, yc, son - bas, 18, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); const o = mk(g, m); o.position.set((bas + son) / 2, y + duvar, 0); o.scale.y = .72; };
    tonoz(en * 1.02, x0 + .04, x1 - .04, M.cati); for (let i = 0; i <= kaburga; i++) { const c = R(x0, x1, i / kaburga); tonoz(en * 1.09, c - .11, c + .11, i % kaburga || !Z ? M.koyu : M.pirinc); }
    if (duvar >= .6) cift(q => { for (const f of [.27, .73]) pencere(x0 + u * f, y + duvar * .55, q * (en - .04), .66, .6, q > 0 ? 0 : Math.PI); });
  }

  // ---- Toplar: işlenmiş döküm namlu + cıvatalı flanş ----
  const uclar = [], T = p.top, o = T.olcek;
  // Keskin hatta top sırası güverte kavisini az izler (düz batarya) ve her top kare lombar kasasından çıkar
  const topY = (x, f) => { const y = sal(sBul(x, p.yuk * f)); return (KES ? R(y, sal(.5), .65) : y) * f; };
  const lombar = (x, y, e) => { if (!KES) return; const s = sBul(x, y), q = nokta(s, y), n = dik(s, y), a = Math.atan2(n.x, n.z); cift(z => { const g = new THREE.Group(); g.position.set(q.x, q.y, z * q.z); g.rotation.y = z > 0 ? a : Math.PI - a; grup.add(g);
    for (const k of [-1, 1]) { kutu(k * e, 0, .04, .17, e * 2 + .17, .22, M.demir, g); kutu(0, k * e, .05, e * 2 + .17, .17, .24, M.demir, g); } kutu(0, 0, .0, e * 2, e * 2, .1, M.bos, g); const w = kutu(0, e + .2, .3, e * 2 + .1, .09, .5, M.koyu, g); w.rotation.x = .55; }); };
  for (let i = 0; i < T.n; i++) {
    const x = R(T.x0, T.x1, i / (T.n - 1)), y = topY(x, T.f), s = sBul(x, y), q = nokta(s, y);
    lombar(x, y, .74 * o);
    cift(z => { const don = z > 0 ? 0 : Math.PI; if (!KES) { const f = parca('flans', grup, boya(r.halka, 'maden').map(v => Math.min(1.15, v + .3))); f.position.set(q.x, q.y, z * q.z); f.rotation.y = don; f.scale.setScalar(o); } const n = parca('namlu'); n.position.set(q.x, q.y, z * (q.z + T.cik)); n.rotation.y = don; n.scale.setScalar(o); });
    uclar.push([q.x, q.y, q.z + 1.48 * o + T.cik]);
    if (T.kundak) cift(z => { const yg = guv(s), zz = z * (yariEn(s, yg) - .95); kutu(x, yg + .2, zz, .5 * o, .26, .95 * o, M.ahsap); for (const e of [-1, 1]) for (const f of [-1, 1]) { const w = mk(new THREE.CylinderGeometry(.13, .13, .1, 8), M.demir); w.rotation.z = Math.PI / 2; w.position.set(x + e * .3 * o, yg + .13, zz + f * .32 * o); } });
  }
  // Baş topları
  for (let i = 0; i < p.basTop; i++) { const z = p.basTop % 2 && i === p.basTop - 1 ? 0 : i % 2 ? -1 : 1, s = (z ? .9 : .925) - (i >> 1) * .055, yg = guv(s), y = kup(s) + .02, w = Math.max(.42, yariEn(s, y) - .32) * z, n = parca('namlu'), b = .33 * o; n.position.set(X(s, y), y + .16, w); n.rotation.y = Math.PI / 2 - z * .1; n.scale.set(b, b, .66 * o); kutu(X(s, y) - .1, (yg + y) / 2, w, .7, y - yg + .1, .34, M.ahsap); }

  // ---- Güverte işleri ----
  const yatir = (q, x, y, z) => { q.rotation.x = -Math.PI / 2; q.position.set(x, y, z); return q; };
  for (const [x, ex, ez] of p.izgara) yatir(parca('izgara'), x, gy(x), 0).scale.set(ex, ez, 1.15);
  if (p.irgat != null) { const y = gy(p.irgat), a = mk(new THREE.CylinderGeometry(.3, .42, .8, 10), M.koyu), b = mk(new THREE.CylinderGeometry(.5, .46, .2, 12), M.demir); a.position.set(p.irgat, y + .4, 0); b.position.set(p.irgat, y + .86, 0); }
  { const s = p.dumen, y = guv(s), x = X(s, y), t = mk(new THREE.TorusGeometry(.52, .07, 6, 16), M.basamak); t.position.set(x, y + .85, 0); t.rotation.y = Math.PI / 2; for (let i = 0; i < 4; i++) kutu(x, y + .85, 0, .06, 1.35, .06, M.basamak).rotation.x = i * Math.PI / 4; kutu(x + .22, y + .4, 0, .3, .8, .3, M.koyu); }
  for (const [tur, x, z, c = 1] of p.yukler || []) yatir(parca(tur === 'f' ? 'fici' : 'sandik'), x, gy(x), z).scale.setScalar(c);
  for (const [x, z] of p.gulle || []) for (const [a, b, c] of [[-.16, 0, -.16], [.16, 0, -.16], [-.16, 0, .16], [.16, 0, .16], [0, .24, 0]]) mk(new THREE.SphereGeometry(.17, 8, 6), M.top).position.set(x + a, gy(x) + .2 + b, z + c);
  cift(z => { const y = sal(.93) * .72, q = nokta(.93, y), g = new THREE.Group(); g.position.set(q.x - .3, y, z * (q.z + .28)); g.rotation.y = z * .3; g.scale.setScalar(p.capa); grup.add(g); kutu(0, 0, 0, .16, 1.7, .14, M.demir, g); kutu(0, .72, 0, 1.0, .15, .15, M.ahsap, g); for (const e of [-1, 1]) kutu(e * .34, -.72, 0, .8, .15, .14, M.demir, g).rotation.z = e * .5; });

  p.ekGovde?.({ grup, mk, kutu, kusak, boy, parca, nokta, dik, ayna, kup, sal, guv, X, xk, xb, sBul, gy, yariEn, cift, M, ah, dm, th, V, R, KV, topY, lombar }); // NPC ailelerinin mahmuzu, balyası, zinciri

  const govde = kovala(grup, { ...ort, zemin: ort.tahta, govde: new THREE.MeshStandardMaterial({ map: bordaDoku(r, p.tohum, p.sira, p.dokuOlcek, KES), normalMap: ort.normal, roughnessMap: ort.orm, roughness: 1.1, metalness: 0 }) }, p.sira);

  // ---- Arma: oyunun ortak motoru ----
  const yB = kup(.99), sk = x => sBul(x, p.yuk), a = p.arma, c = a.civadra;
  const olcu = { kutu: { min: V(xk(kup(0)), TB, -p.en), max: V(p.xb, yB, p.en) }, guverte: x => guv(sk(x)), borda: x => { const s = kis(sk(x), .004, .99), y = kup(s); return { y: y + .1, z: yariEn(s, y) }; } };
  const arma = buyukFirkateynArma(olcu, { direkler: a.direkler, randa: a.randa, renk: { direk: r.direk, altin: r.altin }, civadra: { ...c, x: p.xb - 1 + c.ileri, y: yB - .1 + c.ileri * Math.tan(c.aci), alt: [xb(.9) + .2, .9] } });
  arma.flama.scale.setScalar(a.flama); arma.mat.halat.color.set(0x5b4a38); arma.mat.koyu.color.set(0x3a2e25);
  for (const g of a.gaff || []) gaffEkle(arma, olcu, g);
  p.ekArma?.(arma, olcu);
  armaSade(arma, ort.takim);
  const kok = new THREE.Group(); kok.add(govde, arma.grup); kok.scale.setScalar(p.boyut || 1);
  return { kok, govde, arma, giydir: esya => yelkenGiydir(arma.mat, esya), boy: L, uclar };
}

// Düz parçaya doku yeri: her üçgen baktığı eksene göre ahşap/maden şeridine ya da tahta dokusuna yatırılır
function dokuYeri(g, tur) {
  const p = g.attributes.position, U = new Float32Array(p.count * 2), k = new THREE.Box3().setFromBufferAttribute(p), en = k.getSize(V(0, 0, 0)).toArray(), min = k.min.toArray(), A = V(0, 0, 0), B2 = V(0, 0, 0), C = V(0, 0, 0), S = SERIT[tur], yuk = tur === 'maden' ? .25 : .5;
  for (let i = 0; i < p.count; i += 3) {
    A.fromBufferAttribute(p, i); B2.fromBufferAttribute(p, i + 1).sub(A); C.fromBufferAttribute(p, i + 2).sub(A); const n = B2.cross(C).toArray().map(Math.abs), e = n.indexOf(Math.max(...n)), [a, b] = [0, 1, 2].filter(q => q !== e), [u, v] = tur === 'tahta' ? (e === 1 ? [0, 2] : e === 0 ? [2, 1] : [0, 1]) : en[a] >= en[b] ? [a, b] : [b, a];
    for (let j = i; j < i + 3; j++) { const q = [p.getX(j), p.getY(j), p.getZ(j)]; U[j * 2] = tur === 'tahta' ? q[u] / TAHTA_BOY : (q[u] - min[u]) / 8 + min[v] * .37; U[j * 2 + 1] = tur === 'tahta' ? q[v] / TAHTA_EN : R(S[0], S[1], .04 + .92 * (q[v] - min[v]) / Math.max(yuk, en[v])); }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
}
const renkVer = (g, c) => { const n = g.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.set(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); };
// Bütün parçaları dört ağda toplar: borda, takım, tahta, güverte zemini
function kovala(kaynak, mat, sira) {
  kaynak.updateMatrixWorld(true); const kova = {}, sonuc = new THREE.Group();
  kaynak.traverse(o => {
    if (!o.isMesh) return; const m = o.material; let g = o.geometry; if (g.index) g = g.toNonIndexed(); if (m.tur && !o.geometry.userData.uvHazir) dokuYeri(g, m.tur);
    g.applyMatrix4(o.matrixWorld); if (m.kova !== 'govde') renkVer(g, m.renk);
    if (m.kova !== 'takim') { const u = g.attributes.uv, U = new Float32Array(u.count * 2); for (let i = 0; i < u.count; i++) { U[i * 2] = m.kova === 'govde' ? u.getX(i) * UB / TAHTA_BOY : u.getX(i); U[i * 2 + 1] = m.kova === 'govde' ? (u.getY(i) - 1) * sira / 8 : u.getY(i); } g.setAttribute('uv1', new THREE.BufferAttribute(U, 2)); }
    (kova[m.kova] ||= []).push(g);
  });
  for (const [k, l] of Object.entries(kova)) { const o = new THREE.Mesh(mergeVertices(mergeGeometries(l)), mat[k]); o.name = k; o.receiveShadow = true; o.castShadow = k !== 'zemin'; sonuc.add(o); }
  return sonuc;
}
// Arma: direk, koyu ve maden parçalar tek ağda işlenmiş ahşabı giyer; ipler tırtıksız çizilir; yan yelken kareyle aynı kumaş gibi durur
function armaSade(arma, takim) {
  const { ahsap, koyu, altin, halat, flok } = arma.mat, sert = [], T = [[ahsap, 'ahsap'], [koyu, 'ahsap'], [altin, 'maden']], a = V(0, 0, 0), b = V(0, 0, 0), n0 = V(0, 0, 0), n1 = V(0, 0, 0);
  for (const o of [...arma.grup.children]) {
    const t = T.find(q => q[0] === o.material);
    if (t) {
      o.updateMatrix(); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrix); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, S = SERIT[t[1]];
      for (let i = 0; i < p.count; i += 3) { // lif, parçanın uzun yönünde; en, normalin yönünden (dikişsiz)
        let uz = -1, e = 0; for (const [x, y] of [[0, 1], [1, 2], [2, 0]]) { const d = a.fromBufferAttribute(p, i + x).sub(b.fromBufferAttribute(p, i + y)); if (d.lengthSq() > uz) { uz = d.lengthSq(); const m = d.toArray().map(Math.abs); e = m.indexOf(Math.max(...m)); } }
        for (let j = i; j < i + 3; j++) u.setXY(j, p.getComponent(j, e) / 8, R(S[0], S[1], .5 + .46 * n.getComponent(j, e === 2 ? 0 : 2)));
      }
      const c = t[0].color, k = new THREE.Color(ORT[t[1]]); renkVer(g, [c.r / k.r, c.g / k.g, c.b / k.b]); sert.push(g); arma.grup.remove(o);
    } else if (o.material === halat) { // uv.x = ip yarıçapı: aynı halkadaki iki köşenin arası / normallerinin arası
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
      for (let i = 0; i < p.count; i += 3) { let yc = 1; for (const [x, y] of [[0, 1], [1, 2], [2, 0]]) { const dn = n0.fromBufferAttribute(n, i + x).distanceTo(n1.fromBufferAttribute(n, i + y)); if (dn > .1) yc = Math.min(yc, a.fromBufferAttribute(p, i + x).distanceTo(b.fromBufferAttribute(p, i + y)) / dn); } for (let j = i; j < i + 3; j++) u.setXY(j, yc, 0); }
      o.geometry = mergeVertices(g); o.castShadow = false;
    } else if (o.material === flok) {
      const n = o.geometry.attributes.normal, m = V(0, 0, 0); for (let i = 0; i < n.count; i++) m.add(a.fromBufferAttribute(n, i)); m.normalize(); for (let i = 0; i < n.count; i++) { a.fromBufferAttribute(n, i).lerp(m, .65).normalize(); n.setXYZ(i, a.x, a.y, a.z); } renkVer(o.geometry, [1.42, 1.42, 1.42]);
    }
  }
  flok.vertexColors = true; inceIpEkle(halat);
  const o = new THREE.Mesh(mergeVertices(mergeGeometries(sert)), takim); o.name = 'direk'; o.castShadow = o.receiveShadow = true; arma.grup.add(o);
}

// Yan yelken (gaff): direkten kıça uzanan dört köşe yelken; gemi eksenine paralel
function gaffEkle(arma, olcu, { x, alt, ust, en, enUst, kalkis, derin = 1.1 }) {
  const y0 = olcu.guverte(x), A = V(x - .45, y0 + alt, 0), Bk = V(x - en, y0 + alt + .5, 0), C = V(x - .45, y0 + ust, 0), D = V(x - enUst, y0 + ust + kalkis, 0), N = 18, P = [], U = [], I = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N, v = j / N, q = A.clone().lerp(Bk, u).lerp(C.clone().lerp(D, u), v); P.push(q.x, q.y, Math.sin(Math.PI * Math.pow(u, .7)) * Math.sin(Math.PI * (.12 + .88 * v) * .92) * derin); U.push(Math.min(u, 1 - u, v, 1 - v) * 2.2, v); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, c = a + N + 1; I.push(a, a + 1, c, a + 1, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  arma.mat.flok.side = THREE.DoubleSide; const f = new THREE.Mesh(g, arma.mat.flok); f.castShadow = true; f.userData.kumas = 'flok'; arma.grup.add(f);
  const cb = (a, b, r0, r1) => { const y = b.clone().sub(a), o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y.length(), 10), arma.mat.ahsap); o.position.copy(a).addScaledVector(y, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), y.normalize()); o.updateMatrix(); o.geometry.applyMatrix4(o.matrix); o.position.set(0, 0, 0); o.quaternion.identity(); o.castShadow = true; arma.grup.add(o); };
  const e = V(-.5, .02, 0); cb(A, Bk.clone().add(e), .17, .1); cb(C, D.clone().add(e), .14, .08);
}

// ---- Ölçüler (önizlemede onaylandı) ----
export const ILK_UC = {
  korvet: {
    tohum: 11,
    xk: -7.6,
    xb: 9.6,
    en: 2.35,
    yuk: 2.65,
    basKalkis: 1.5,
    kicKalkis: 1.55,
    pruvaYatik: 3.6,
    dolgun: 0.5,
    kicDar: 0.2,
    kupeste: 0.62,
    kasara: { s: 0.2, h: 0.85 },
    kusaklar: [{ f: 0.86, h: 0.17, d: 0.13 }, { f: 0.22, h: 0.14, d: 0.09 }],
    nervur: [],
    renk: { govde: '#8a6f55', karina: '#3a3532', bantlar: [{ a: 0.86, b: 1.7, renk: '#54402f', duz: true }], guverte: '#75634f', kusak: 5193006, demir: 8226190, ic: 5983554, kapak: 6114109, direk: 6967351, altin: 5659747, halka: 10261898, cati: '#5d4736' },
    pencere: [],
    fener: [0],
    top: { n: 2, x0: -2.1, x1: 1.7, f: 0.6, olcek: 0.66, a: 0.8, agir: true, buyuk: true, cik: -0.08, kundak: true },
    basTop: 2,
    izgara: [[-0.75, 1.3, 1.3], [3.3, 1.2, 1.1]],
    irgat: 5.2,
    dumen: 0.13,
    gulle: [[2.1, 1.25]],
    capa: 0.68,
    arma: { direkler: [{ x: 1.2, boy: 18.7, kalin: 0.66, katlar: [{ t: 0.91, boy: 0.555, ust: 9.6, alt: 11.8, derin: 2.7, r: 0.15, iskota: true }] }], randa: { boy: 6.4, alt: 2.9, tepeT: 0.8, derin: 0.55 }, flama: 0.6, civadra: { aci: 0.3, boy: 4.5, ileri: 1.25, flokArka: 2.4, flokDerin: 1.1 } },
    yukler: [['f', -3.3, 1.45], ['f', -2.6, 1.5, 0.9], ['s', 4.6, -0.75]],
    kicIc: { sade: true },
    kamara: { x0: -3.95, x1: -2.35, en: 0.82, duvar: 0.42, kaburga: 2 },
    lata: 0.035,
    sira: 20,
    devrik: 0.12,
    kicYatik: 0.26,
    kicAlt: 1.3
  },
  kalyon: {
    tohum: 23,
    xk: -10.4,
    xb: 11.6,
    en: 3.25,
    yuk: 3.85,
    basKalkis: 1.35,
    kicKalkis: 2.1,
    pruvaYatik: 3.7,
    dolgun: 0.56,
    kicDar: 0.16,
    kupeste: 0.78,
    kasara: { s: 0.28, h: 1.95 },
    basKasara: { s: 0.8, h: 0.45 },
    kusaklar: [{ f: 0.9, h: 0.2, d: 0.17 }, { f: 0.22, h: 0.24, d: 0.17, m: 'demir' }],
    nervur: [0.36, 0.52, 0.68, 0.83],
    renk: { govde: '#74553a', karina: '#2a2421', bantlar: [{ a: 0.9, b: 1.7, renk: '#45352a', duz: true }], guverte: '#685643', kusak: 4470056, demir: 9345187, ic: 4864558, kapak: 4929577, direk: 5915438, altin: 8094604, lombarDemir: true, halka: 10853775, cati: '#54402f' },
    pencere: [{ n: 4, ara: 0.42, y: 1.35, h: 0.8, w: 0.62 }],
    fener: [-0.72, 0.72],
    top: { n: 3, x0: -4.2, x1: 2.8, f: 0.555, olcek: 0.86, a: 1.02, agir: true, buyuk: true, cik: -0.1 },
    basTop: 3,
    izgara: [[-1, 1.5, 1.6], [2.4, 1.7, 1.6]],
    irgat: 0.65,
    dumen: 0.215,
    gulle: [[3.8, 1.3], [3.8, -1.3]],
    capa: 0.85,
    arma: { flama: 0.85, direkler: [{ x: 5.6, boy: 19.6, kalin: 0.76, katlar: [{ t: 0.925, boy: 0.535, ust: 10.4, alt: 12, derin: 2.6, r: 0.16, iskota: true }] }, { x: -2.4, boy: 23.4, kalin: 0.88, katlar: [{ t: 0.93, boy: 0.585, ust: 12.2, alt: 14, derin: 3.1, r: 0.18, iskota: true }] }], randa: { boy: 6.8, alt: 5.6, tepeT: 0.76, derin: 0.55 }, civadra: { aci: 0.36, boy: 5.6, ileri: 0.9, flokArka: 2.6, flokDerin: 1.2 } },
    kicIc: { kaporta: [], yanPencere: [0.11, 0.19] },
    kamara: { x0: -9.3, x1: -7.1, en: 1.2, duvar: 0.62, kaburga: 3 },
    sira: 18,
    lata: 0.04,
    devrik: 0.19,
    kicYatik: 0.28,
    kicAlt: 1.6
  },
  firkateyn: {
    tohum: 37,
    boyut: 1.1,
    xk: -10.8,
    xb: 12,
    en: 3.05,
    yuk: 4.6,
    basKalkis: 1.5,
    kicKalkis: 1.9,
    pruvaYatik: 4,
    dolgun: 0.56,
    kicDar: 0.06,
    kupeste: 0.84,
    kasara: { s: 0.37, h: 1.9, ust: { s: 0.17, h: 1.6 } },
    basKasara: { s: 0.775, h: 1.45, korkuluk: true },
    kusaklar: [{ f: 0.17, h: 0.24, d: 0.16 }],
    renk: { govde: '#6b4d38', karina: '#1f2124', bantlar: [{ a: 0.16, b: 1, renk: '#7d5b41' }], guverte: '#65543f', kusak: 3683376, demir: 8818584, ic: 4602675, kapak: 5061422, direk: 5324075, altin: 8357775, lombarDemir: false, basCelik: false, puruz: 0.66, halka: 11905944, basamak: 8020813, cati: '#574232' },
    pencere: [],
    fener: [-0.7, 0.7],
    top: { n: 3, x0: -3.9, x1: 3.3, f: 0.575, olcek: 1.06, a: 1.9, agir: true, buyuk: true, cik: -0.12 },
    basTop: 2,
    izgara: [[1.6, 1.7, 1.7], [4, 1.4, 1.5]],
    irgat: 8.7,
    dumen: 0.13,
    gulle: [[-0.4, 1.6], [-0.4, -1.6]],
    capa: 0.92,
    arma: { flama: 0.9, direkler: [{ x: 6, boy: 22.6, kalin: 0.82, katlar: [{ t: 0.93, boy: 0.57, ust: 12.2, alt: 13.9, derin: 3, r: 0.17, iskota: true }] }, { x: -0.6, boy: 26.8, kalin: 0.95, katlar: [{ t: 0.935, boy: 0.615, ust: 14.2, alt: 16.2, derin: 3.6, r: 0.19, iskota: true }] }, { x: -6.8, boy: 16.4, kalin: 0.7, katlar: [] }], gaff: [{ x: -6.8, alt: 2.3, ust: 10.3, en: 6.6, enUst: 5, kalkis: 2.8, derin: 1.1 }], civadra: { aci: 0.38, boy: 6, ileri: 0.9, flokArka: 2.6, flokDerin: 1.2 } },
    lata: 0.055,
    sira: 18,
    altDar: 0.52,
    devrik: 0.13,
    kicYatik: 0.28,
    kicAlt: 1.4,
    zengin: { kosk: { alt: 3.5, ust: 0.95, cik: 1.25, yan: 0.24, on: 2.5 }, kamara: { x0: -5.5, x1: -3.1, en: 1.35, duvar: 0.8 }, platform: [[5.2, 3], [-1.2, 3.2]], bolme: [0.3, 0.85], pay: 1.8, serit: 0.22 },
    kicIc: { kaporta: [], yanPencere: [0.24, 0.305] }
  }
};
