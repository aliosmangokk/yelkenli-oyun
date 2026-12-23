// Elit Gemi V2 — Gövde ucundan uzatılan demir pruva + ön pruva yelkeni + ön flok 3D önizleme sahnesi
// Mevcut üretim dosyalarına dokunmadan 4 seçenek + "Mevcut" kıyasını gerçek oyun ışığı ve deniziyle gösterir.
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { yelkenGorselleriHazir } from './render/gemi.js';
import { ARMA, ARMALAR, firkateynGiydir } from './render/buyukFirkateyn.js';
import { buyukFirkateynGovde, BITISLER } from './render/buyukFirkateynGovde.js';
import { buyukFirkateynArma, flamaDalga } from './render/buyukFirkateynArma.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const YUKARI = V(0, 1, 0);
const el = id => document.getElementById(id), kap = el('sahne'), bilgi = el('bilgi'), gridEl = el('grid-etiketler');
const qs = new URLSearchParams(location.search);

// ---- Seçenek tanımları ----
// Gövdenin keskin çelik burnu tam (17.3, 5.6, 0) noktasında biter.
// Tüm A-D seçeneklerinde eski ahşap cıvadra ve güverte yastığı kalkar; demir tam gövde ucundan uzar.
const SECENEKLER = {
  mevcut: {
    ad: '0 · Mevcut (Eski Cıvadra)',
    kisa: 'Mevcut',
    aciklama: 'Şu an oyundaki hâli: güverteden çıkan ayrı ahşap cıvadra direği + altında gövdenin kısa demir ucu.',
    eski: true
  },
  A: {
    ad: 'A · Klasik Uzatılmış Demir',
    kisa: 'A · Klasik Demir',
    aciklama: 'Gövde ucundaki demir 36° açıyla 6.3m uzar (bilezikli, uçta mızrak başı). Pruva yelkeni demirin %66 noktasında, ön flok demirin ucuna bağlı.',
    aci: 36 * Math.PI / 180, boy: 6.3, kavis: 0,
    r0: .23, r1: .105, mizrak: 1.05, destek: 'cubuk', destekT: .48, destekAlt: [15.85, 3.55],
    pruvaYelken: { t: .66, ust: 8.6, alt: 10.0, boy: 5.5, derin: 2.4 },
    flok: { demirT: .94, tepeT: .76, arkaX: 11.7, arkaY: 8.2, derin: 1.65 }
  },
  B: {
    ad: 'B · Uzun Yırtıcı Mızrak',
    kisa: 'B · Uzun Mızrak',
    aciklama: 'Daha alçak ve yırtıcı 28° açıyla 7.5m uzanan dövme çelik mızrak + alttan mahmuz destek laması. Pruva yelkeni ortada (%62), flok uzun ve keskin.',
    aci: 28 * Math.PI / 180, boy: 7.5, kavis: 0,
    r0: .25, r1: .10, mizrak: 1.25, destek: 'lama', destekT: .42, destekAlt: [15.55, 3.20],
    pruvaYelken: { t: .62, ust: 8.8, alt: 10.2, boy: 5.3, derin: 2.4 },
    flok: { demirT: .93, tepeT: .75, arkaX: 12.1, arkaY: 7.9, derin: 1.70 }
  },
  C: {
    ad: 'C · Kavisli Yükselen Demir',
    kisa: 'C · Kavisli Yüksek',
    aciklama: 'Gövde burnunun kıvrımını zarifçe yukarı sürdüren kavisli demir pruva (6.2m). Pruva yelkeni sudan yüksekte (%68), ön flok dik ve heybetli.',
    aci: 43 * Math.PI / 180, boy: 6.2, kavis: .78,
    r0: .23, r1: .105, mizrak: 1.05, destek: 'cubuk', destekT: .45, destekAlt: [15.95, 3.70],
    pruvaYelken: { t: .68, ust: 8.8, alt: 10.2, boy: 5.7, derin: 2.5 },
    flok: { demirT: .94, tepeT: .77, arkaX: 11.6, arkaY: 8.3, derin: 1.65 }
  },
  D: {
    ad: 'D · Ağır Zırhlı + Demire Oturan Flok',
    kisa: 'D · Zırhlı & Bütünleşik',
    aciklama: 'Kalın zırhlı kelepçeli 34° · 5.8m demir uzatma; ön flok yelkenin alt kenarı doğrudan gövde ucundaki demir köküne kadar uzanıp tam bütünleşir.',
    aci: 34 * Math.PI / 180, boy: 5.8, kavis: .22,
    r0: .27, r1: .125, mizrak: 1.15, destek: 'zirh', destekT: .50, destekAlt: [15.70, 3.35],
    pruvaYelken: { t: .72, ust: 8.2, alt: 9.5, boy: 5.2, derin: 2.3 },
    flok: { demirT: .95, tepeT: .74, arkaX: 13.8, arkaY: 6.45, derin: 1.45, altDemir: true }
  }
};

const DORT_ID = ['A', 'B', 'C', 'D'];
const durum = {
  mod: qs.get('mod') || 'grid',       // 'grid' (2x2) veya 'tek'
  secenek: qs.get('secenek') || 'A',  // 'mevcut' | 'A' | 'B' | 'C' | 'D'
  aci: qs.get('aci') || 'pruva',      // kamera açısı
  yelken: qs.get('yelken') || 'sv1',
  pruvaY: qs.get('pruvaY') || 'acik'  // 'acik' | 'kapali'
};

const YELKEN_SEC = {
  sv1: { temelRenk: '#f4efe2', float: 0.04, gorselId: 'elit_sv1' },
  sv5: { temelRenk: '#2a1818', float: 0.04, gorselId: 'elit_sv5' },
  sv10: { temelRenk: '#16141a', float: 0.04, gorselId: 'elit_sv10' }
};

// ---- Kumaş geometri yardımcıları (buyukFirkateynArma ile birebir aynı yüzey) ----
function yelkenAg(ust, alt, boy, derin) {
  const NU = 26, NV = 16, pos = [], uv = [], renk = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const v = j / NV, u = (i / NU) * 2 - 1, k = Math.abs(u);
    const en = (ust + (alt - ust) * Math.pow(v, .85)) * (1 - .055 * Math.sin(Math.PI * v));
    const karin = v < .58 ? Math.sin((v / .58) * Math.PI / 2) : 1 - .52 * Math.pow((v - .58) / .42, 1.7);
    const enine = Math.pow(Math.max(0, 1 - Math.pow(k, 2.5)), .82);
    const buzgu = Math.cos(u * Math.PI * 7) * .085 * Math.pow(1 - v, 3.2) * (1 - k * .5);
    const gergi = Math.sin((k * 1.15 - (1 - v)) * Math.PI * 2.6) * .07 * Math.pow(v, 2) * Math.pow(k, 1.4);
    const x = derin * karin * (.24 + .76 * enine) * (v < .02 ? .2 : 1) + (buzgu + gergi) * (derin / 2.6);
    const y = -v * boy + Math.pow(v, 3) * (1 - k * k) * boy * .13 - (1 - v) * (1 - Math.abs(Math.cos(u * Math.PI * 3.5))) * .07;
    pos.push(x, y, u * en / 2);
    uv.push(1 - i / NU, 1 - v);
    const g = (.70 + .30 * Math.min(1, v * 4.5)) * (1 - .16 * Math.pow(k, 5)) * (1 - .10 * Math.pow(v, 6));
    renk.push(g, g, g);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function ucgenAg(p0, p1, p2, derin) {
  const N = 14, pos = [], uv = [], idx = [], bas = [];
  const n = p1.clone().sub(p0).cross(p2.clone().sub(p0)).normalize(); if (n.z < 0) n.negate();
  let say = 0;
  for (let i = 0; i <= N; i++) {
    bas.push(say);
    for (let j = 0; j <= N - i; j++) {
      const b = i / N, c = j / N, a = Math.max(0, 1 - b - c);
      const kab = Math.sin(Math.PI * Math.pow(a, .8)) * Math.sin(Math.PI * c / Math.max(.001, b + c)) * Math.min(1, (b + c) * 1.6) * derin;
      const p = V(0, 0, 0).addScaledVector(p0, a).addScaledVector(p1, b).addScaledVector(p2, c).addScaledVector(n, kab);
      p.addScaledVector(p0.clone().sub(p1.clone().add(p2).multiplyScalar(.5)), 0.10 * 4 * b * c * (1 - a));
      pos.push(p.x, p.y, p.z); uv.push(Math.min(a, b, c) * 3, b); say++;
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) {
    idx.push(bas[i] + j, bas[i + 1] + j, bas[i] + j + 1);
    if (j < N - i - 1) idx.push(bas[i] + j + 1, bas[i + 1] + j, bas[i + 1] + j + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// Klonlanmış üçgen geometrisinden belirli bölgedeki üçgenleri temizler (üretim koduna dokunmamak için)
function ucgenFiltrele(geo, silMi) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const pos = g.attributes.position, kal = [];
  for (let i = 0; i < pos.count; i += 3) {
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
    if (!silMi(cx, cy, cz)) kal.push(i);
  }
  const yeni = new THREE.BufferGeometry();
  for (const ad of Object.keys(g.attributes)) {
    const a = g.attributes[ad], k = a.itemSize, out = new Float32Array(kal.length * 3 * k);
    kal.forEach((i, j) => out.set(a.array.subarray(i * k, (i + 3) * k), j * 3 * k));
    yeni.setAttribute(ad, new THREE.BufferAttribute(out, k, a.normalized));
  }
  return yeni;
}

// Gövde ucundan (17.3, 5.6, 0) uzayan demir + pruva yelkeni + ön flok kurucusu
function yeniPruvaKur(opt, olcu, armaMat, onDirekTepe) {
  const grup = new THREE.Group();
  const b = BITISLER.obsidyen;
  const matDemir = new THREE.MeshStandardMaterial({ color: b.altin, roughness: .32, metalness: .56 });
  const matParlak = new THREE.MeshStandardMaterial({ color: b.altinP, roughness: .26, metalness: .66 });
  const matZirh = new THREE.MeshStandardMaterial({ color: b.zirh, roughness: .42, metalness: .42 });
  const matAhsap = new THREE.MeshStandardMaterial({ color: b.direk, roughness: .62 });
  const matHalat = new THREE.MeshStandardMaterial({ color: 0x1f1b19, roughness: .95 });

  const mk = (geo, m, hedef = grup) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; hedef.add(o); return o; };
  const cubuk = (a, b2, r0, r1, m, kenar = 10, hedef = grup) => {
    const y = b2.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, y.length(), kenar, 1);
    const o = mk(g, m, hedef); o.position.copy(a).addScaledVector(y, .5); o.quaternion.setFromUnitVectors(YUKARI, y.clone().normalize()); return o;
  };
  const ip = (a, b2, r = .04, hedef = grup) => cubuk(a, b2, r, r, matHalat, 5, hedef);

  // Uzatılan demirin eksen eğrisi (tam gövde ucu (17.3, 5.6, 0) noktasından başlar)
  const kok = V(17.3, 5.6, 0);
  const yon = V(Math.cos(opt.aci), Math.sin(opt.aci), 0);
  const dikYon = V(-yon.y, yon.x, 0);
  const ucNokta = kok.clone().addScaledVector(yon, opt.boy);
  const orta = kok.clone().lerp(ucNokta, .46).addScaledVector(dikYon, opt.kavis);
  const egri = new THREE.QuadraticBezierCurve3(kok, orta, ucNokta);

  const noktaAl = t => egri.getPoint(t);
  const tegetAl = t => egri.getTangent(t).normalize();

  // Gövde ucuna gömülü dövme demir soket / bilezik (hiç boşluk kalmaz)
  const t0 = tegetAl(0);
  cubuk(kok.clone().addScaledVector(t0, -.55), kok.clone().addScaledVector(t0, .25), opt.r0 * 1.15, opt.r0 * 1.06, matZirh, 10);
  cubuk(kok.clone().addScaledVector(t0, .05), kok.clone().addScaledVector(t0, .34), opt.r0 * 1.24, opt.r0 * 1.20, matParlak, 10);

  // Uzatılan demir gövde (konik daralan, 8 yüzlü dövme çelik çubuk)
  const seg = opt.kavis > .05 ? 16 : 6;
  for (let i = 0; i < seg; i++) {
    const tA = i / seg, tB = (i + 1) / seg;
    const pA = noktaAl(tA), pB = noktaAl(tB);
    const rA = THREE.MathUtils.lerp(opt.r0, opt.r1, Math.pow(tA, .85));
    const rB = THREE.MathUtils.lerp(opt.r0, opt.r1, Math.pow(tB, .85));
    cubuk(pA, pB, rA, rB, matDemir, 8);
  }

  // Sırt ve karın boyunca ince parlak çelik kaburga çizgisi
  const kaburgaN = opt.kavis > .05 ? 14 : 6;
  for (let i = 0; i < kaburgaN; i++) {
    const tA = i / kaburgaN, tB = (i + 1) / kaburgaN;
    const pA = noktaAl(tA), pB = noktaAl(tB);
    const nA = V(-tegetAl(tA).y, tegetAl(tA).x, 0), nB = V(-tegetAl(tB).y, tegetAl(tB).x, 0);
    const rA = THREE.MathUtils.lerp(opt.r0, opt.r1, tA), rB = THREE.MathUtils.lerp(opt.r0, opt.r1, tB);
    cubuk(pA.clone().addScaledVector(nA, rA * .88), pB.clone().addScaledVector(nB, rB * .88), .042, .035, matParlak, 5);
    cubuk(pA.clone().addScaledVector(nA, -rA * .88), pB.clone().addScaledVector(nB, -rB * .88), .045, .038, matZirh, 5);
  }

  // Dövme demir bilezikler (flok ve pruva yelkeni kelepçeleri)
  for (const t of [.26, opt.pruvaYelken.t, opt.flok.demirT]) {
    const p = noktaAl(t), tg = tegetAl(t), r = THREE.MathUtils.lerp(opt.r0, opt.r1, t);
    cubuk(p.clone().addScaledVector(tg, -.13), p.clone().addScaledVector(tg, .13), r * 1.32, r * 1.32, matParlak, 10);
  }

  // Uçtaki keskin dövme demir mızrak başı (orijinal mızrağın güçlendirilmiş devamı)
  const ucTg = tegetAl(1);
  const qUc = new THREE.Quaternion().setFromUnitVectors(YUKARI, ucTg);
  const uKoy = (geo, d, m) => {
    geo.applyQuaternion(qUc).translate(ucNokta.x + ucTg.x * d, ucNokta.y + ucTg.y * d, 0);
    return mk(geo, m);
  };
  uKoy(new THREE.CylinderGeometry(opt.r1 * 1.45, opt.r1 * 1.05, .28, 4).scale(1, 1, .58), .14, matDemir);
  uKoy(new THREE.ConeGeometry(opt.r1 * 1.55, opt.mizrak, 4).scale(1, 1, .58), .28 + opt.mizrak * .5, matParlak);

  // Alt destek: uzatılan demiri gövdenin çelik ağzına kilitleyen dövme demir destek / mahmuz laması
  const dUst = noktaAl(opt.destekT), dAlt = V(...opt.destekAlt, 0);
  if (opt.destek === 'lama') {
    const dOrta = dUst.clone().lerp(dAlt, .52).add(V(.22, -.28, 0));
    const dEgri = new THREE.QuadraticBezierCurve3(dAlt, dOrta, dUst);
    for (let i = 0; i < 8; i++) cubuk(dEgri.getPoint(i / 8), dEgri.getPoint((i + 1) / 8), .095, .075, matZirh, 6);
    cubuk(noktaAl(.22), V(16.35, 4.25, 0), .085, .075, matDemir, 6);
  } else if (opt.destek === 'zirh') {
    // Ağır zırhlı çift kenetli demir destek + yan pençeler
    cubuk(dAlt, dUst, .11, .085, matZirh, 6);
    cubuk(V(16.45, 4.40, 0), noktaAl(.28), .12, .095, matDemir, 6);
    for (const s of [-1, 1]) cubuk(V(16.3, 5.15, s * .34), noktaAl(.18).add(V(0, 0, s * .14)), .085, .065, matParlak, 6);
  } else {
    // Zarif dövme demir gergi çubuğu
    cubuk(dAlt, dUst, .075, .06, matDemir, 6);
  }

  // ---- Ön üçgen yelken (flok) — birleşim noktası doğrudan uzatılan demir! ----
  const flokBag = noktaAl(opt.flok.demirT);
  const flokKok = flokBag.clone().add(V(0, .06, 0));
  const ist = t => flokKok.clone().lerp(onDirekTepe, t);
  const fA = ist(.004), fB = ist(opt.flok.tepeT), fC = V(opt.flok.arkaX, opt.flok.arkaY, 0);
  const flokMesh = mk(ucgenAg(fA, fB, fC, opt.flok.derin), armaMat.flok);
  flokMesh.receiveShadow = false;
  ip(flokKok, onDirekTepe, .042); // ana ön istralya (demir ucundan ön direk tepesine)
  // Demir ucundan gövde burnuna ince alt gergi halatı
  ip(flokBag.clone().add(V(0, -.12, 0)), dAlt, .034);
  if (opt.flok.altDemir) {
    // D seçeneği: alt yakayı demirin köküne bağlayan gerdirme halatı
    ip(fC, kok.clone().add(V(0, .2, 0)), .035);
  }

  // ---- Ön pruva yelkeni — doğrudan uzatılan demirin altına kelepçeyle asılı! ----
  const pruvaYelkenGrup = new THREE.Group();
  grup.add(pruvaYelkenGrup);
  const k = opt.pruvaYelken;
  const pBag = noktaAl(k.t);
  const yS = pBag.y - .30;
  // Demir askı kelepçesi (demiri serene bağlar)
  cubuk(pBag, V(pBag.x, yS, 0), .09, .08, matParlak, 8, pruvaYelkenGrup);
  // Seren (yatay direk, uçları demir bilezikli)
  const serenEn = k.ust + .8;
  for (const s of [-1, 1]) {
    cubuk(V(pBag.x, yS, 0), V(pBag.x, yS - .06, s * serenEn / 2), .14, .07, matAhsap, 10, pruvaYelkenGrup);
    cubuk(V(pBag.x, yS - .05, s * serenEn * .455), V(pBag.x, yS - .055, s * serenEn * .47), .11, .11, matParlak, 8, pruvaYelkenGrup);
    const top = mk(new THREE.SphereGeometry(.11, 6, 4), matParlak, pruvaYelkenGrup);
    top.position.set(pBag.x, yS - .06, s * serenEn / 2);
  }
  cubuk(V(pBag.x, yS, -.42), V(pBag.x, yS, .42), .18, .18, matZirh, 8, pruvaYelkenGrup);
  // Kare pruva yelkeni
  const pyMesh = mk(yelkenAg(k.ust, k.alt, k.boy, k.derin), armaMat.yelken, pruvaYelkenGrup);
  pyMesh.position.set(pBag.x + .08, yS - .10, 0);
  // Seren uçlarından uzatılan demirin ucuna gergi + alt köşelerden gövde bordasına iskota
  const bb = olcu.borda(13.2);
  for (const s of [-1, 1]) {
    ip(V(pBag.x, yS, s * k.ust * .46), flokBag.clone().add(V(0, .1, 0)), .032, pruvaYelkenGrup);
    ip(V(pBag.x + k.derin * .12, yS - .10 - k.boy, s * k.alt / 2), V(13.2, bb.y, s * (bb.z - .1)), .034, pruvaYelkenGrup);
  }

  return { grup, pruvaYelkenGrup };
}

// Bir seçenek için tam gemi üretir
function gemiKur(secId) {
  const opt = SECENEKLER[secId];
  const kapGrup = new THREE.Group();
  const g = buyukFirkateynGovde('obsidyen');
  const b = BITISLER.obsidyen;
  const baseArma = { ...ARMA, ...ARMALAR.dolgun, renk: { direk: b.direk, altin: b.altin } };
  const arma = buyukFirkateynArma(g.olcu, opt.eski ? baseArma : { ...baseArma, pruvaYelken: null });

  let pruvaYelkenGrup = null;

  if (!opt.eski) {
    // Gövde klonundan yalnız eski kısa mızrak ucu (x > 17.31) ve güvertedeki eski cıvadra yastığı (x ∈ [9.0, 9.7]) temizlenir
    g.grup.children.forEach(m => {
      if (!m.isMesh) return;
      if (m.name === 'metal' || m.name === 'parca') {
        m.geometry = ucgenFiltrele(m.geometry, (cx, cy, cz) =>
          (cx > 17.31) || (cx > 9.00 && cx < 9.70 && Math.abs(cz) < 0.66 && cy > 4.05)
        );
      }
    });

    // Armadan eski ahşap cıvadra, ön istralya ve eski ön flok temizlenir (ön direk x ≤ 7.8 dokunulmaz!)
    const silinecek = [];
    arma.grup.children.forEach(m => {
      if (!m.isMesh) return;
      if (m.userData.kumas === 'flok') {
        m.geometry.computeBoundingBox();
        if (m.geometry.boundingBox.max.x > 0) silinecek.push(m);
      } else if (!m.userData.kumas) {
        m.geometry = ucgenFiltrele(m.geometry, (cx) => cx > 8.1);
      }
    });
    silinecek.forEach(m => arma.grup.remove(m));

    // Ön direk tepe noktası (dolgun takımındaki birebir koordinat)
    const onD = baseArma.direkler[0];
    const onTepe = V(onD.x + .16, g.olcu.guverte(onD.x) + onD.boy, 0);

    // Yeni uzatılan demir + pruva yelkeni + ön flok ekle
    const yeni = yeniPruvaKur(opt, g.olcu, arma.mat, onTepe);
    arma.grup.add(yeni.grup);
    pruvaYelkenGrup = yeni.pruvaYelkenGrup;
  } else {
    // Mevcut gemide pruva yelkenini gizleme testi için öndeki kare yelkeni işaretle
    const onYelkenler = [];
    arma.grup.children.forEach(m => {
      if (m.isMesh && m.userData.kumas === 'yelken' && m.position.x > 15) onYelkenler.push(m);
    });
    pruvaYelkenGrup = { set visible(v) { onYelkenler.forEach(m => { m.visible = v; }); } };
  }

  kapGrup.add(g.grup, arma.grup);
  kapGrup.scale.setScalar(1.22);
  return { id: secId, kap: kapGrup, mat: arma.mat, bayrakG: arma.flama.geometry, pruvaYelkenGrup };
}

// ---- Sahne, deniz ve 5 gemi (her biri kendi grubunda) ----
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = denizKur(o.S);

const gemiler = {};
for (const id of ['mevcut', ...DORT_ID]) {
  gemiler[id] = gemiKur(id);
  o.S.add(gemiler[id].kap);
}

function yelkenUygula() {
  const esya = YELKEN_SEC[durum.yelken] || YELKEN_SEC.sv1;
  Object.values(gemiler).forEach(g => firkateynGiydir(g.mat, esya));
}

function pruvaYelkenUygula() {
  const acik = durum.pruvaY === 'acik';
  Object.values(gemiler).forEach(g => { if (g.pruvaYelkenGrup) g.pruvaYelkenGrup.visible = acik; });
}

// ---- 2×2 grid başlık katmanı ----
function gridKatmaniKur() {
  gridEl.replaceChildren();
  for (const id of DORT_ID) {
    const s = SECENEKLER[id];
    const kart = document.createElement('div');
    kart.className = 'kart-katman';
    const b = document.createElement('div');
    b.className = 'kart-baslik';
    b.textContent = `${s.ad} · Tam Ekran İncele →`;
    b.onclick = () => {
      durum.mod = 'tek';
      durum.secenek = id;
      uiGuncelle();
    };
    const alt = document.createElement('div');
    alt.className = 'kart-alt';
    alt.textContent = s.aciklama;
    kart.append(b, alt);
    gridEl.appendChild(kart);
  }
}
gridKatmaniKur();

// ---- Kameralar ----
const KAMERALAR = {
  pruva:      { dir: new THREE.Vector3(.52, .22, .83).normalize(), hedef: new THREE.Vector3(21.5, 9.8, 0), gorus: 25 },
  yan:        { dir: new THREE.Vector3(.02, .12, .99).normalize(), hedef: new THREE.Vector3(16.0, 12.0, 0), gorus: 38 },
  onCapraz:   { dir: new THREE.Vector3(.78, .28, .56).normalize(), hedef: new THREE.Vector3(20.0, 9.5, 0), gorus: 26 },
  oyunYakin:  { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(8.5, 9.5, 0), gorus: 62 },
  oyunNormal: { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(4.0, 8.5, 0), gorus: 118 },
  ust:        { dir: new THREE.Vector3(.08, .97, .22).normalize(), hedef: new THREE.Vector3(16.0, 8.0, 0), gorus: 44 },
  don:        { dir: new THREE.Vector3(.45, .26, .85).normalize(), hedef: new THREE.Vector3(18.0, 10.0, 0), gorus: 32 }
};

let azimut = 0, egim = .22, gorus = 26, hedef = new THREE.Vector3(21.5, 9.8, 0);
let surukle = false, sonX = 0, sonY = 0, manuel = false;

function kameraSec(ad) {
  manuel = false;
  const k = KAMERALAR[ad] || KAMERALAR.pruva;
  azimut = Math.atan2(k.dir.x, k.dir.z);
  egim = Math.asin(Math.max(-.98, Math.min(.98, k.dir.y)));
  gorus = k.gorus;
  hedef.copy(k.hedef);
}

kap.addEventListener('pointerdown', e => { surukle = true; manuel = true; sonX = e.clientX; sonY = e.clientY; });
window.addEventListener('pointerup', () => { surukle = false; });
window.addEventListener('pointermove', e => {
  if (!surukle) return;
  azimut -= (e.clientX - sonX) * .0075;
  egim = Math.max(.02, Math.min(1.48, egim + (e.clientY - sonY) * .006));
  sonX = e.clientX; sonY = e.clientY;
});
kap.addEventListener('wheel', e => {
  e.preventDefault();
  gorus = Math.max(12, Math.min(180, gorus * (e.deltaY > 0 ? 1.09 : .92)));
}, { passive: false });

// ---- Üst bar butonları ----
function dugmeler(id, baslik, liste, degis, sinifFn) {
  const box = el(id);
  box.replaceChildren();
  const lb = document.createElement('span'); lb.className = 'etiket'; lb.textContent = baslik; box.appendChild(lb);
  for (const [val, ad] of liste) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = ad;
    const ek = sinifFn ? sinifFn(val) : '';
    b.className = `${ek} ${durum[id] === val ? 'aktif' : ''}`.trim();
    b.onclick = () => { durum[id] = val; uiGuncelle(); degis(val); };
    box.appendChild(b);
  }
}

function uiGuncelle() {
  dugmeler('mod', 'Görünüm:', [
    ['grid', '2×2 Karşılaştır (A–D)'],
    ['tek', 'Tekli 360° Detay']
  ], () => {});

  dugmeler('secenek', 'Seçenek:', [
    ['mevcut', '0 · Mevcut'],
    ['A', 'A · Klasik'],
    ['B', 'B · Uzun'],
    ['C', 'C · Kavisli'],
    ['D', 'D · Zırhlı']
  ], () => { durum.mod = 'tek'; uiGuncelle(); }, v => v === 'mevcut' ? 'eski' : '');

  dugmeler('aci', 'Kamera:', [
    ['pruva', 'Pruva Yakın'],
    ['yan', 'Yan Profil'],
    ['onCapraz', 'Ön Çapraz'],
    ['oyunYakin', 'Oyun 55° · Yakın'],
    ['oyunNormal', 'Oyun 55° · Normal'],
    ['ust', 'Üstten'],
    ['don', '360° Dönüş']
  ], v => kameraSec(v));

  dugmeler('yelken', 'Yelken:', [
    ['sv1', 'Elit SV.1'],
    ['sv5', 'Elit SV.5'],
    ['sv10', 'Elit SV.10']
  ], () => yelkenUygula());

  dugmeler('pruvaY', 'Pruva Yelkeni:', [
    ['acik', 'Açık'],
    ['kapali', 'Gizle (Demiri Gör)']
  ], () => pruvaYelkenUygula());

  gridEl.classList.toggle('acik', durum.mod === 'grid');
  if (durum.mod === 'grid') {
    bilgi.style.display = 'none';
  } else {
    bilgi.style.display = 'block';
    const s = SECENEKLER[durum.secenek] || SECENEKLER.A;
    bilgi.innerHTML = `<b>${s.ad}</b> — ${s.aciklama}<br><span style="color:#a9b4c4">Sürükle: 360° döndür · Tekerlek: yakınlaş/uzaklaş · "0 · Mevcut" ile eski hâlini anında kıyasla</span>`;
  }
}

kameraSec(durum.aci);
uiGuncelle();
yelkenGorselleriHazir(() => yelkenUygula());
pruvaYelkenUygula();

// ---- Render döngüsü (tekli: tam oyun kompozitörü, 2×2: senkronize scissor) ----
let son = performance.now(), T = 0, sonBoyut = '';
function sahneCiz(aktifId, vx, vy, vw, vh) {
  Object.values(gemiler).forEach(g => { g.kap.visible = g.id === aktifId; });
  const a = Math.max(1, vw) / Math.max(1, vh);
  const gorusEf = gorus * 1.06;
  o.C.top = gorusEf / 2; o.C.bottom = -gorusEf / 2;
  o.C.left = -gorusEf * a / 2; o.C.right = gorusEf * a / 2;
  o.C.updateProjectionMatrix();
  o.R.shadowMap.needsUpdate = true;
  o.R.setRenderTarget(null);
  o.R.setViewport(vx, vy, vw, vh);
  o.R.setScissor(vx, vy, vw, vh);
  o.R.render(o.S, o.C);
}

requestAnimationFrame(function ciz(t) {
  const dt = Math.min(.05, Math.max(0, (t - son) / 1000));
  son = t; T += dt;
  if (durum.aci === 'don' && !manuel) azimut += dt * .32;

  const dalga = (durum.aci === 'pruva' || durum.aci === 'yan' || durum.aci === 'onCapraz') ? .12 : .35;
  Object.values(gemiler).forEach(g => {
    g.kap.position.y = Math.sin(T * 1.4) * .10 * dalga;
    g.kap.rotation.x = Math.sin(T * 1.1) * .014 * dalga;
    g.kap.rotation.z = Math.cos(T * 1.5) * .008 * dalga;
    if (g.bayrakG) flamaDalga(g.bayrakG, T);
  });

  const dir = new THREE.Vector3(Math.sin(azimut) * Math.cos(egim), Math.sin(egim), Math.cos(azimut) * Math.cos(egim));
  o.kameraTakip(hedef.x, hedef.z, gorus, 10);
  o.C.position.copy(hedef).addScaledVector(dir, 520);
  o.C.lookAt(hedef);
  deniz.guncelle(T, o.C, hedef.x, hedef.z, 400, 600);

  const W = kap.clientWidth, H = kap.clientHeight;
  if (!W || !H) { requestAnimationFrame(ciz); return; }
  const bKey = `${W}x${H}`;
  if (bKey !== sonBoyut) {
    sonBoyut = bKey;
    o.R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    o.R.setSize(W, H);
  }

  if (durum.mod === 'grid') {
    o.R.setScissorTest(true);
    const hw = Math.floor(W / 2), hh = Math.floor(H / 2);
    // WebGL y=0 alttan başlar: üst sol A, üst sağ B, alt sol C, alt sağ D
    sahneCiz('A', 0, H - hh, hw, hh);
    sahneCiz('B', hw, H - hh, W - hw, hh);
    sahneCiz('C', 0, 0, hw, H - hh);
    sahneCiz('D', hw, 0, W - hw, H - hh);
    o.R.setScissorTest(false);
    o.R.setViewport(0, 0, W, H);
  } else {
    o.R.setScissorTest(false);
    o.R.setViewport(0, 0, W, H);
    Object.values(gemiler).forEach(g => { g.kap.visible = g.id === durum.secenek; });
    const a = Math.max(1, W) / Math.max(1, H);
    o.C.top = gorus / 2; o.C.bottom = -gorus / 2;
    o.C.left = -gorus * a / 2; o.C.right = gorus * a / 2;
    o.C.updateProjectionMatrix();
    o.ciz();
  }

  requestAnimationFrame(ciz);
});
