// KRALİYET SAVAŞ KALYONU — AAA SÜRÜMÜ ARMA:
// • Kumaş dokuma + dikiş kabartmalı (normalMap) + camadan sıralı + antik altın çift bordürlü 3×3 kare yelken
// • Boğata makaralı halat merdivenler, dişli gümüş ejder omurgalı cıvadra, zarif süzülen çift pruva yelkeni ve şenlik flama dizisi.
import { inceIpEkle } from './inceIp.js';
import * as THREE from 'three';
import { birlestir, yelkenleriBirlestir } from './birlestir.js';
import { M, yelkenMatBoya, yelkenKumasKaydi, ozelYelkenGorseliKaydet } from './gemi.js';
import { metalYansimaEkle, kalyonFenerGuncelle } from './kraliyetKalyonuGovde.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const YUKARI = V(0, 1, 0);

// Hafif, ince, gün ışığını geçiren keten yelken dokusu + 5. Madde: Lider Filo İmparator Filigran Arması!
let varsayilanYelkenCache = null;

function temelKetenCiz(g, W, H) {
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#dfe3e6');
  bg.addColorStop(.14, '#f2f0ea');
  bg.addColorStop(.52, '#f9f8f4');
  bg.addColorStop(.86, '#eaecef');
  bg.addColorStop(1, '#d9dfe6');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);

  let tohum = 313;
  const rn = () => { tohum = (tohum * 16807) % 2147483647; return (tohum - 1) / 2147483646; };
  for (let y = 0; y < H; y += 5) {
    g.fillStyle = rn() < .5 ? 'rgba(130,142,158,.025)' : 'rgba(255,255,255,.03)';
    g.fillRect(0, y, W, 1);
  }
  const paneller = 8;
  for (let i = 1; i < paneller; i++) {
    const x = (W / paneller) * i;
    g.fillStyle = 'rgba(120,132,148,.10)'; g.fillRect(x, 0, 2, H);
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x + 2, 0, 1.5, H);
  }
  for (const ry of [H * .34, H * .67]) {
    g.fillStyle = 'rgba(115,128,144,.09)'; g.fillRect(36, ry, W - 72, 1.5);
  }

  // İnce şampanya-altın ipek kenar şeridi
  const kenarW = 30, altH = 24, ustH = 14;
  const altinD = (x0, x1) => {
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, '#9c7222'); gr.addColorStop(.5, '#d8b056'); gr.addColorStop(1, '#8c641c');
    return gr;
  };
  const altinY = (y0, y1) => {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, '#9c7222'); gr.addColorStop(.5, '#d8b056'); gr.addColorStop(1, '#8c641c');
    return gr;
  };
  g.fillStyle = altinD(0, kenarW); g.fillRect(0, 0, kenarW, H);
  g.fillStyle = altinD(W - kenarW, W); g.fillRect(W - kenarW, 0, kenarW, H);
  g.fillStyle = altinY(H - altH, H); g.fillRect(0, H - altH, W, altH);
  g.fillStyle = altinY(0, ustH); g.fillRect(0, 0, W, ustH);
  g.strokeStyle = 'rgba(85,62,22,.28)'; g.lineWidth = 2;
  g.strokeRect(kenarW + 1, ustH + 1, W - kenarW * 2 - 2, H - ustH - altH - 2);
}

// 5. Madde: Asil, hafif eskitilmiş Lider Filo İmparator Arması (çapraz deniz kılıçları + taçlı 4 çeyrek kalkan + defne kanatları!)
function liderFiloArmasiCiz(g, W, H) {
  g.save();
  g.translate(W * .5, H * .50);
  g.globalAlpha = .86; // kumaşa işlemiş asil dokuma hissi

  // 1. Arka çapraz deniz kılıçları (koyu dövme çelik + ince altın kabza)
  for (const s of [-1, 1]) {
    g.save();
    g.rotate(s * .68);
    // Kılıç namlusu
    const kg = g.createLinearGradient(-16, 0, 16, 0);
    kg.addColorStop(0, '#445261'); kg.addColorStop(.5, '#9fb0c2'); kg.addColorStop(1, '#2b3540');
    g.fillStyle = kg;
    g.beginPath(); g.moveTo(0, -295); g.lineTo(15, -245); g.lineTo(11, 145); g.lineTo(-11, 145); g.lineTo(-15, -245); g.closePath(); g.fill();
    // Siperlik & kabza
    g.fillStyle = '#c49028';
    g.fillRect(-46, 140, 92, 16);
    g.fillStyle = '#2d1c14';
    g.fillRect(-9, 156, 18, 66);
    g.fillStyle = '#d4a43c';
    g.beginPath(); g.arc(0, 228, 16, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  // 2. İki yanda eskitilmiş gümüş-altın defne/kartal kanat çelengi
  for (const s of [-1, 1]) {
    g.save();
    g.scale(s, 1);
    g.strokeStyle = 'rgba(130,145,162,.62)';
    g.lineWidth = 10;
    g.beginPath(); g.arc(0, 10, 232, -.62, .72); g.stroke();
    for (let i = 0; i < 7; i++) {
      const a = -.56 + i * .205;
      const lx = Math.cos(a) * 232, ly = 10 + Math.sin(a) * 232;
      g.save(); g.translate(lx, ly); g.rotate(a + .45);
      g.fillStyle = i % 2 ? 'rgba(196,148,46,.72)' : 'rgba(92,108,124,.68)';
      g.beginPath(); g.ellipse(0, 0, 28, 10, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    g.restore();
  }

  // 3. Merkezde 4 çeyrek kızıl & gümüş-fildişi imparator kalkanı (geminin yan kalkanının birebir kardeşi!)
  const kalkanYol = r => {
    g.beginPath();
    g.moveTo(0, 178 * r);
    g.quadraticCurveTo(148 * r, 118 * r, 148 * r, -96 * r);
    g.lineTo(122 * r, -148 * r);
    g.quadraticCurveTo(0, -172 * r, -122 * r, -148 * r);
    g.lineTo(-148 * r, -96 * r);
    g.quadraticCurveTo(-148 * r, 118 * r, 0, 178 * r);
    g.closePath();
  };
  // Dış koyu çelik & gümüş çerçeve
  kalkanYol(1.06); g.fillStyle = '#2a3542'; g.fill();
  kalkanYol(1.0); g.fillStyle = '#9aaaba'; g.fill();

  // İç 4 çeyrek maskesi
  g.save();
  kalkanYol(.88); g.clip();
  g.fillStyle = '#e7e1d4'; g.fillRect(-160, -180, 320, 380);
  g.fillStyle = '#7c161e';
  g.fillRect(-160, -180, 160, 180); // sol üst kızıl
  g.fillRect(0, 0, 160, 200);       // sağ alt kızıl
  // Merkez gümüş haç çıtaları
  g.fillStyle = '#92a4b6';
  g.fillRect(-10, -180, 20, 380);
  g.fillRect(-160, -10, 320, 20);
  g.strokeStyle = 'rgba(28,36,46,.55)'; g.lineWidth = 4;
  g.strokeRect(-10, -180, 20, 380);
  g.strokeRect(-160, -10, 320, 20);
  g.restore();

  // Merkez küçük altın kabara
  g.fillStyle = '#d4a032';
  g.beginPath(); g.arc(0, 0, 22, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#382408'; g.lineWidth = 3; g.stroke();

  // 4. Kalkan tepesinde İmparator Tacı (altın)
  g.save();
  g.translate(0, -188);
  g.fillStyle = '#cf9a2c';
  g.beginPath();
  g.moveTo(-72, 22); g.lineTo(-86, -40); g.lineTo(-42, -8); g.lineTo(0, -60);
  g.lineTo(42, -8); g.lineTo(86, -40); g.lineTo(72, 22); g.closePath();
  g.fill();
  g.strokeStyle = '#4a300a'; g.lineWidth = 4; g.stroke();
  // Taç mücevherleri (kızıl)
  g.fillStyle = '#8e1822';
  for (const tx of [-38, 0, 38]) { g.beginPath(); g.arc(tx, 4, 8, 0, Math.PI * 2); g.fill(); }
  g.restore();

  // Kumaş dokusuyla harmanlama (hafif yatay dokuma filtresi — yapıştırma değil dokuma görünümü!)
  g.globalAlpha = .16;
  g.fillStyle = '#f5f3ec';
  for (let y = -320; y < 320; y += 8) g.fillRect(-300, y, 600, 1.5);
  g.restore();
}

export function kraliyetYelkenDokusu() {
  if (varsayilanYelkenCache) return varsayilanYelkenCache;
  const W = 1024, H = 1024;
  const cvDuz = document.createElement('canvas'); cvDuz.width = W; cvDuz.height = H;
  temelKetenCiz(cvDuz.getContext('2d'), W, H);

  const cvArma = document.createElement('canvas'); cvArma.width = W; cvArma.height = H;
  const ga = cvArma.getContext('2d');
  temelKetenCiz(ga, W, H);
  liderFiloArmasiCiz(ga, W, H);

  const map = new THREE.CanvasTexture(cvDuz);
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 16; map.colorSpace = THREE.NoColorSpace;

  const mapArma = new THREE.CanvasTexture(cvArma);
  mapArma.wrapS = mapArma.wrapT = THREE.ClampToEdgeWrapping;
  mapArma.anisotropy = 16; mapArma.colorSpace = THREE.NoColorSpace;

  varsayilanYelkenCache = { map, mapArma };
  try {
    cvArma.complete = true; cvArma.naturalWidth = W;
    ozelYelkenGorseliKaydet('kraliyet_kalyonu', cvArma, '');
  } catch {}
  return varsayilanYelkenCache;
}

// Rüzgârla güçlüce şişmiş 4 köşe kare yelken ağı (Ana Elit Gemi V2'nin derin kenar & seren gölgelendirmesiyle birebir!)
function yelkenAg(ust, alt, boy, derin, parlakC = 1.0) {
  const NU = 26, NV = 16, pos = [], uv = [], renk = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const v = j / NV, u = (i / NU) * 2 - 1, k = Math.abs(u);
    const en = (ust + (alt - ust) * Math.pow(v, .86)) * (1 - .065 * Math.sin(Math.PI * v));
    const karin = v < .55 ? Math.sin((v / .55) * Math.PI / 2) : 1 - .55 * Math.pow((v - .55) / .45, 1.65);
    const enine = Math.pow(Math.max(0, 1 - Math.pow(k, 2.4)), .80);
    const buzgu = Math.cos(u * Math.PI * 7) * .085 * Math.pow(1 - v, 3.0) * (1 - k * .5);
    const gergi = Math.sin((k * 1.15 - (1 - v)) * Math.PI * 2.5) * .07 * Math.pow(v, 2) * Math.pow(k, 1.4);
    const x = derin * karin * (.26 + .74 * enine) * (v < .02 ? .18 : 1) + (buzgu + gergi) * (derin / 2.6);
    const y = -v * boy + Math.pow(v, 2.8) * (1 - k * k) * boy * .14 - (1 - v) * (1 - Math.abs(Math.cos(u * Math.PI * 3.5))) * .06;
    pos.push(x, y, u * en / 2);
    uv.push(1 - i / NU, 1 - v);
    // İnce ipek/keten gölgelendirme: ağır koyuluk yerine hafif seren altı gölgesi ve aydınlık, hafif gergin rüzgâr kumaşı!
    const g = (.76 + .24 * Math.min(1, v * 4.5)) * (1 - .11 * Math.pow(k, 5)) * (1 - .07 * Math.pow(v, 6)) * parlakC;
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

export function kraliyetKalyonuArma(olcu, sec = {}) {
  const { direkler, civadra, pruvaAlt, pruvaUst, flamaDizisi = true, renk = {} } = sec;
  const grup = new THREE.Group();
  const yd = kraliyetYelkenDokusu();

  // Ana Elit Gemi ile birebir ince keten yelken malzemesi (düz + 5. madde lider filo armalı!)
  const yelkenMatYap = dokuMap => {
    const ym = M.yelken.clone();
    ym.map = dokuMap;
    ym.emissiveMap = dokuMap;
    ym.normalMap = null;
    ym.color.setRGB(.96, .95, .93);
    ym.emissive.setHex(0xfff7e6);
    ym.emissiveIntensity = .12;
    ym.roughness = .80;
    ym.metalness = 0;
    ym.vertexColors = true;
    ym.side = THREE.DoubleSide;
    ym.alphaTest = 0;
    yelkenKumasKaydi(ym, .12);
    return ym;
  };
  const yelkenMat = yelkenMatYap(yd.map);
  const yelkenArmaliMat = yelkenMatYap(yd.mapArma);

  const mat = {
    yelken: yelkenMat,
    yelkenArmali: yelkenArmaliMat,
    flok: M.yelkenDuz.clone(),
    ahsap: new THREE.MeshStandardMaterial({ color: renk.direk || 0x2f1f14, roughness: .64 }),
    koyu: new THREE.MeshStandardMaterial({ color: 0x1a1716, roughness: .54, metalness: .30 }),
    gumus: metalYansimaEkle(new THREE.MeshStandardMaterial({ color: renk.gumus || 0xdde8f4, roughness: .22, metalness: .88 }), { guc: 1.48, fresnel: .56, gunesParlak: 1.72, denizYansima: .36 }),
    altin: metalYansimaEkle(new THREE.MeshStandardMaterial({ color: renk.gercekAltin || 0xedf4fc, roughness: .22, metalness: .88 }), { guc: 1.48, fresnel: .56, gunesParlak: 1.72, denizYansima: .36 }),
    halat: new THREE.MeshStandardMaterial({ color: 0x1e1a18, roughness: .94 }),
    // 3B & 4. Madde: Turuncu karnaval renkleri yerine derin İmparator Kızılı & Gümüş-Şampanya savaş flamaları!
    flama: new THREE.MeshStandardMaterial({ color: 0x7c141c, roughness: .70, side: THREE.DoubleSide }),
    flamaKrem: new THREE.MeshStandardMaterial({ color: 0xc2b69e, roughness: .70, side: THREE.DoubleSide }),
    flamaKizil: new THREE.MeshStandardMaterial({ color: 0x6e1017, roughness: .70, side: THREE.DoubleSide })
  };

  inceIpEkle(mat.halat); // uzak kamerada tırtıksız ip
  const mk = (geo, m, ana = grup) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; ana.add(o); return o; };
  const cubuk = (a, b, r0, r1, m, kenar = 10, acik = false) => {
    const y = b.clone().sub(a), len = y.length();
    if (len < .001) return null;
    const g = new THREE.CylinderGeometry(r1, r0, len, kenar, 1, acik);
    if (m === mat.halat) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, r0); } // ince ip çizimi yarıçapı buradan okur
    const o = mk(g, m);
    o.position.copy(a).addScaledVector(y, .5);
    o.quaternion.setFromUnitVectors(YUKARI, y.clone().normalize());
    return o;
  };
  const ip = (a, b, r = .042) => cubuk(a, b, r, r, mat.halat, r < .03 ? 3 : 4, true);
  const yelkenler = [];

  const seren = (x, y, en, r) => {
    for (const s of [-1, 1]) {
      cubuk(V(x, y, 0), V(x, y - .06, s * en / 2), r, r * .46, mat.ahsap, 10);
      cubuk(V(x, y - .05, s * en * .45), V(x, y - .055, s * en * .47), r * .88, r * .88, mat.altin, 8);
      const uc = mk(new THREE.SphereGeometry(r * .84, 6, 4), mat.altin); uc.position.set(x, y - .06, s * en / 2);
    }
    cubuk(V(x, y, -.48), V(x, y, .48), r * 1.34, r * 1.34, mat.koyu, 10);
    const bag = Math.round(en / 1.25);
    for (let i = 1; i < bag; i++) {
      const z = (i / bag - .5) * en * .88;
      if (Math.abs(z) > .55) cubuk(V(x, y, z - .045), V(x, y, z + .045), r * 1.15, r * 1.15, mat.halat, 6, true);
    }
  };

  const canak = (x, y, r) => {
    const a = mk(new THREE.CylinderGeometry(r, r * .58, .46, 14), mat.ahsap); a.position.set(x, y, 0);
    const b = mk(new THREE.TorusGeometry(r, .068, 5, 16), mat.altin); b.rotation.x = Math.PI / 2; b.position.set(x, y + .22, 0);
    const c = mk(new THREE.TorusGeometry(r * 1.03, .052, 4, 16), mat.gumus); c.rotation.x = Math.PI / 2; c.position.set(x, y + .78, 0);
    for (let i = 0; i < 10; i++) {
      const t = i / 10 * Math.PI * 2;
      cubuk(V(x + Math.cos(t) * r, y + .22, Math.sin(t) * r), V(x + Math.cos(t) * r * 1.03, y + .78, Math.sin(t) * r * 1.03), .038, .038, mat.koyu, 4, true);
    }
  };

  // Gerçekçi boğata makaralı (deadeye) çarmıh halat merdivenleri (kıç direkte kasara duvarına çarpmadan düz küpeşteye oturur!)
  const carmih = (x, yUst, dUst) => {
    const kicMi = x < -5;
    const xBas = kicMi ? x - .95 : x - 1.85;
    const adim = kicMi ? .52 : .68;
    const b = olcu.borda(xBas + adim * 2);
    const bz = px => Math.min(b.z, olcu.borda(px).z) - .05;
    for (const s of [-1, 1]) {
      const N = 5, alt = [], ust = [];
      for (let i = 0; i < N; i++) {
        const px = xBas + i * adim, py = olcu.borda(px).y, pz = s * bz(px);
        alt.push(V(px, py + .26, pz));
        ust.push(V(x - .24 + i * .10, yUst, s * dUst));
        ip(alt[i], ust[i], .048);
        // Boğata makarası (ahşap/demir disk + zincir bağlantısı)
        const bog = mk(new THREE.CylinderGeometry(.14, .14, .09, 8), mat.koyu);
        bog.rotation.x = Math.PI / 2; bog.position.set(px, py + .18, pz);
        cubuk(V(px, py - .35, pz), V(px, py + .14, pz), .04, .04, mat.koyu, 5, true);
      }
      const B = Math.round((yUst - b.y) / .68);
      for (let k = 1; k < B; k++) {
        const t = k / B;
        ip(alt[0].clone().lerp(ust[0], t), alt[N - 1].clone().lerp(ust[N - 1], t), .026);
      }
      const xIlk = xBas - .22, xSon = xBas + (N - 1) * adim + .22;
      cubuk(V(xIlk, olcu.borda(xIlk).y, s * bz(xIlk)), V(xSon, olcu.borda(xSon).y, s * bz(xSon)), .13, .13, mat.koyu, 6);
    }
  };

  // ---- 1. ÜÇ ANA DİREK VE 3'ER KATLI AAA YELKENLER ----
  const tepe = direkler.map(d => {
    const y0 = olcu.guverte(d.x), kr = d.kalin || 1;
    const p = (t, dx = 0) => V(d.x + dx, y0 + d.boy * t, 0);
    cubuk(V(d.x, y0 - .6, 0), p(.56), .46 * kr, .34 * kr, mat.ahsap, 14);
    cubuk(p(.49, .16), p(.82, .16), .28 * kr, .18 * kr, mat.ahsap, 12);
    cubuk(p(.77, .16), p(1.0, .16), .14 * kr, .08 * kr, mat.ahsap, 10);
    for (const t of [.07, .18, .30, .42, .52]) {
      const rr = (.48 - t * .18) * kr;
      cubuk(p(t), p(t).add(V(0, .20, 0)), rr, rr, t === .07 || t === .52 ? mat.altin : mat.koyu, 14);
    }
    for (const t of [.54, .80]) {
      const rr = .36 * kr * (t > .65 ? .72 : 1);
      cubuk(p(t, .08), p(t, .08).add(V(0, .18, 0)), rr, rr, mat.koyu, 10);
    }
    const top = mk(new THREE.SphereGeometry(.22 * kr, 10, 8), mat.altin); top.position.copy(p(1, .16));
    const alem = mk(new THREE.ConeGeometry(.10 * kr, .85 * kr, 6), mat.altin); alem.position.copy(p(1, .16)).add(V(0, .52 * kr, 0));

    canak(d.x + .06, y0 + d.boy * .55, .96 * kr);
    canak(d.x + .16, y0 + d.boy * .80, .64 * kr);
    carmih(d.x, y0 + d.boy * .54, .82 * kr);
    for (const s of [-1, 1]) {
      for (const q of [-.38, 0, .32]) {
        ip(V(d.x + q, y0 + d.boy * .58, s * .92 * kr), p(.80, .16 + q * .12), .034);
        ip(V(d.x + .16 + q * .6, y0 + d.boy * .83, s * .60 * kr), p(.97, .16), .026);
      }
    }

    for (let ki = 0; ki < d.katlar.length; ki++) {
      const k = d.katlar[ki];
      const yS = y0 + d.boy * k.t, ust = k.ust, alt = k.alt, boy = k.boy * d.boy;
      seren(d.x + .52, yS, ust + 1.25, k.r || .18);
      // 5. Madde: 3 ana alt yelkende + ana direğin orta yelkeninde Lider Filo İmparator Arması; üst katlar sade ferah!
      const armaliMi = ki === 0 || (ki === 1 && d.x === -1.2);
      const o = mk(yelkenAg(ust, alt, boy, k.derin), armaliMi ? mat.yelkenArmali : mat.yelken);
      o.position.set(d.x + .58, yS - .08, 0);
      o.castShadow = o.receiveShadow = true;
      Object.assign(o.userData, { rol: 'yelken', kumas: armaliMi ? 'yelkenArmali' : 'yelken' });
      yelkenler.push(o);
      for (const s of [-1, 1]) {
        ip(V(d.x + .52, yS - .06, s * (ust * .50)), p(Math.min(.99, k.t + .18), .16), .024);
        if (k.iskota) {
          const bb = olcu.borda(d.x - 1.6);
          ip(V(d.x + .58 + k.derin * .16, yS - .08 - boy, s * alt * .48), V(d.x - 2.3, bb.y, s * (bb.z - .08)), .036);
        }
      }
    }
    return { x: d.x + .16, y: y0 + d.boy, y0, d };
  });

  // ---- 2. CIVADRA, DİŞLİ GÜMÜŞ OMURGA & ÇİFT PRUVA YELKENİ ----
  const c0 = V(civadra.x, civadra.y, 0);
  const yon = V(Math.cos(civadra.aci), Math.sin(civadra.aci), 0);
  const dikY = V(-Math.sin(civadra.aci), Math.cos(civadra.aci), 0);
  const uc = c0.clone().addScaledVector(yon, civadra.boy);
  const cPos = t => c0.clone().addScaledVector(yon, civadra.boy * t);

  cubuk(c0.clone().addScaledVector(yon, -2.1), cPos(.68), .45, .30, mat.ahsap, 12);
  cubuk(cPos(.60).addScaledVector(dikY, .14), uc.clone().addScaledVector(dikY, .14), .24, .09, mat.ahsap, 10);
  for (const t of [.14, .32, .50, .66, .84]) {
    const a = cPos(t);
    cubuk(a, a.clone().addScaledVector(yon, .24), .47 - t * .26, .47 - t * .26, t === .32 || t === .66 ? mat.koyu : mat.altin, 12);
  }
  cubuk(uc.clone().addScaledVector(dikY, .14), uc.clone().addScaledVector(yon, 1.4).addScaledVector(dikY, .14), .10, .01, mat.gumus, 8);

  // Oyma gümüş-çelik ejderha dişli cıvadra omurgası (cıvadra altına tam oturan keskin dövme dişler!)
  {
    const disSay = 9;
    for (let i = 0; i < disSay; i++) {
      const t = .05 + (i / (disSay - 1)) * .46;
      const p = cPos(t).addScaledVector(dikY, -.35 + i * .014);
      const buy = 1.0 - (i / disSay) * .42;
      const o = mk(new THREE.ConeGeometry(.29 * buy, .98 * buy, 4), mat.gumus);
      o.position.copy(p).addScaledVector(dikY, -.28 * buy);
      o.rotation.z = civadra.aci + Math.PI - .42;
    }
    cubuk(cPos(.02).addScaledVector(dikY, -.36), cPos(.54).addScaledVector(dikY, -.22), .25, .12, mat.gumus, 8);
  }

  // Baş bodoslamaya sıfır oturan cıvadra alt gergileri (agizEgri tam yüzeyi!)
  ip(cPos(.72), V(14.18, 4.65, 0), .055);
  ip(uc.clone().addScaledVector(dikY, .10), V(14.44, 5.36, 0), .045);

  if (pruvaAlt) {
    const a = cPos(pruvaAlt.t), y = a.y - .10, bb = olcu.borda(11.6);
    seren(a.x, y, pruvaAlt.ust + 1.0, .16);
    // 3B: İmza güçlü alt pruva yelkeni — geniş yamuk kesim, dengeli ışık!
    const o = mk(yelkenAg(pruvaAlt.ust, pruvaAlt.alt, pruvaAlt.boy, pruvaAlt.derin, .83), mat.yelken);
    o.position.set(a.x + .16, y - .08, 0);
    o.rotation.z = .18;
    o.castShadow = o.receiveShadow = true;
    Object.assign(o.userData, { rol: 'yelken', kumas: 'yelken' });
    yelkenler.push(o);
    for (const s of [-1, 1]) {
      ip(V(a.x, y, s * pruvaAlt.ust * .48), uc.clone().addScaledVector(dikY, .15), .032);
      ip(V(a.x + 1.1, y - pruvaAlt.boy * .90, s * pruvaAlt.alt * .46), V(11.6, bb.y, s * (bb.z - .10)), .036);
    }
  }

  if (pruvaUst) {
    const tab = cPos(pruvaUst.t);
    const tepeP = tab.clone().add(V(.60, pruvaUst.direkBoy, 0));
    // Cıvadra-üst pruva direği birleşim çelik bileziği & mini çanak (sıfır çiğ birleşim!)
    const kelepce = mk(new THREE.CylinderGeometry(.36, .40, .28, 10), mat.koyu); kelepce.position.copy(tab).add(V(.04, .06, 0));
    const halka = mk(new THREE.TorusGeometry(.38, .055, 6, 12), mat.altin); halka.rotation.x = Math.PI / 2; halka.position.copy(tab).add(V(.04, .20, 0));
    cubuk(tab.clone().add(V(0, -.15, 0)), tepeP, .15, .085, mat.ahsap, 8);
    const top = mk(new THREE.SphereGeometry(.13, 8, 6), mat.altin); top.position.copy(tepeP);
    const y = tab.y + pruvaUst.direkBoy * .88;
    seren(tab.x + .50, y, pruvaUst.ust + .9, .13);
    // 3B: İmza güçlü üst pruva yelkeni — agresif yamuk kesimle öne güçlü siluet!
    const o = mk(yelkenAg(pruvaUst.ust, pruvaUst.alt, pruvaUst.boy, pruvaUst.derin, .81), mat.yelken);
    o.position.set(tab.x + .60, y - .08, 0);
    o.rotation.z = .16;
    o.castShadow = o.receiveShadow = true;
    Object.assign(o.userData, { rol: 'yelken', kumas: 'yelken' });
    yelkenler.push(o);
    for (const s of [-1, 1]) ip(V(tab.x + .50, y, s * pruvaUst.ust * .46), tepeP, .026);
  }

  // ---- 3. İMPARATOR KIZILI & GÜMÜŞ-ALTIN SAVAŞ FLAMA DİZİSİ (ön direk çanağından cıvadraya tam bağlı!) ----
  const on = tepe[0];
  const flamaBas = V(on.x + .48, on.y0 + on.d.boy * .565, 0);
  const flamaBit = cPos(.78).addScaledVector(dikY, .45);
  ip(V(on.x, on.y - .2, 0), uc.clone().addScaledVector(dikY, .14), .045);
  ip(V(on.x, on.y0 + on.d.boy * .78, 0), cPos(.78).addScaledVector(dikY, .16), .038);
  ip(flamaBas, flamaBit, .034);

  if (flamaDizisi) {
    const adet = 9, fDir = flamaBit.clone().sub(flamaBas);
    for (let i = 0; i < adet; i++) {
      // Ön yelkenin önünden net görünmesi için t=0.22..0.92 aralığına dizilir
      const t0 = .22 + (i / adet) * .68, t1 = t0 + .056;
      const a = flamaBas.clone().addScaledVector(fDir, t0);
      const b = flamaBas.clone().addScaledVector(fDir, t1);
      const u = a.clone().lerp(b, .5).add(V(-.34, -1.16, (i % 2 ? .14 : -.14)));
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([a.x, a.y, a.z, b.x, b.y, b.z, u.x, u.y, u.z], 3));
      g.computeVertexNormals();
      // Koyu İmparator Kızılı + Gümüş-Şampanya savaş flama ritmi
      const fm = mk(g, i % 3 === 1 ? mat.flamaKrem : mat.flama);
      fm.castShadow = false;
    }
  }

  // ---- 4. ARKA GAFF SERENİ & Z-FIGHTING'SİZ ÇİFT KUYRUKLU İMPARATOR KIÇ SANCAĞI ----
  const arka = tepe[tepe.length - 1];
  {
    const g0 = V(arka.x - .35, arka.y0 + arka.d.boy * .42, 0);
    const g1 = V(arka.x - 6.3, arka.y0 + arka.d.boy * .62, 0);
    cubuk(g0, g1, .18, .10, mat.ahsap, 10);
    ip(g1, V(arka.x, arka.y0 + arka.d.boy * .82, 0), .028);
    const s0 = V(-13.35, 8.65, 0), s1 = V(-16.25, 11.95, 0);
    cubuk(s0, s1, .11, .06, mat.ahsap, 8);
    // Kıç direği taban çelik soketi
    const sok = mk(new THREE.CylinderGeometry(.17, .22, .34, 8), mat.koyu); sok.position.set(-13.45, 8.76, 0); sok.rotation.z = .72;
    const top = mk(new THREE.SphereGeometry(.12, 8, 6), mat.altin); top.position.copy(s1);
    // Tek katmanlı, hafif rüzgâr kavisli İmparator Kızılı kıç sancağı (çift üçgen çakışması/Z-fighting sıfır!)
    const sPos = [], sIdx = [], SN = 10;
    const kokUst = s1.clone().add(V(.12, -.16, 0)), kokAlt = s0.clone().lerp(s1, .34);
    for (let i = 0; i <= SN; i++) {
      const t = i / SN, w = Math.sin(t * Math.PI * 1.4) * .28 * t;
      const pU = kokUst.clone().add(V(-2.45 * t, -.42 * t - .15 * t * t, w));
      const pA = kokAlt.clone().add(V(-2.15 * t, -.32 * t + .28 * t * t, w * .85));
      const pM = pU.clone().lerp(pA, .5).add(V(.45 * Math.pow(t, 2.2), 0, w * .15));
      sPos.push(pU.x, pU.y, pU.z, pM.x, pM.y, pM.z, pA.x, pA.y, pA.z);
    }
    for (let i = 0; i < SN; i++) {
      const a = i * 3, b = a + 3;
      sIdx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
    }
    const kg = new THREE.BufferGeometry();
    kg.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
    kg.setIndex(sIdx); kg.computeVertexNormals();
    mk(kg, mat.flama);
  }

  // ---- 5. DİREKLER ARASI İSTRALYALAR & KIÇ GERGİLERİ ----
  for (let i = 0; i < tepe.length - 1; i++) {
    ip(V(tepe[i].x, tepe[i].y, 0), V(tepe[i + 1].x, tepe[i + 1].y, 0), .040);
    ip(V(tepe[i].x - .2, tepe[i].y0 + tepe[i].d.boy * .54, 0), V(tepe[i + 1].x + .2, tepe[i + 1].y0 + tepe[i + 1].d.boy * .80, 0), .032);
  }
  const kx = -11.5;
  for (const s of [-1, 1]) {
    const b = olcu.borda(kx);
    ip(V(arka.x, arka.y - .25, 0), V(kx, b.y, s * (b.z - .10)), .036);
  }

  birlestir(grup, o => o.userData.kumas);
  if (sec.yelkenBirlestir) {
    const bYel = yelkenleriBirlestir(grup);
    yelkenler.length = 0;
    yelkenler.push(...bYel);
  }

  const ana = tepe.reduce((a, b) => b.y > a.y ? b : a);
  const fg = new THREE.PlaneGeometry(1, 1, FN, 2);
  fg.userData.flama = true;
  kalyonFlamaDalga(fg, 0);
  fg.computeBoundingSphere(); fg.boundingSphere.radius += 1;
  const flama = new THREE.Mesh(fg, mat.flamaKizil);
  flama.castShadow = true;
  flama.position.set(ana.x - .1, ana.y - .55, 0);
  flama.rotation.y = Math.PI;
  Object.assign(flama.userData, { rol: 'bayrak', bayrak: true, kumas: 'flama' });
  grup.add(flama);

  return { grup, mat, yelkenler, flama };
}

const FN = 26, FB = 7.4;
export function kalyonFlamaDalga(g, T) {
  kalyonFenerGuncelle(T);
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const k = i % (FN + 1), j = (i / (FN + 1)) | 0, t = k / FN;
    const boy = t * FB - (j === 1 && k === FN ? 1.5 : 0), a = t * 8.5 - T * 6.2;
    p.setXYZ(i, boy, (1 - j) * .5 * (1.15 - .8 * t) - t * .7 + Math.sin(t * 7 - T * 5) * .16 * t, -Math.sin(a) * .62 * t);
    const e = (Math.cos(a) * 8.5 * t + Math.sin(a)) * .62 / FB, u = 1 / Math.hypot(e, 1);
    n.setXYZ(i, e * u, 0, u);
  }
  p.needsUpdate = n.needsUpdate = true;
}

export function kalyonYelkenGiydir(mat, esya) {
  const hedefler = [mat.yelken, mat.yelkenArmali].filter(Boolean);
  if (!esya || esya === 'orijinal' || !esya.gorselId || esya.gorselId === 'kraliyet_kalyonu' || esya.paketId === 'kraliyet_kalyonu') {
    const yd = kraliyetYelkenDokusu();
    for (const ym of hedefler) {
      const dm = ym === mat.yelkenArmali ? yd.mapArma : yd.map;
      ym.map = dm;
      ym.emissiveMap = dm;
      ym.normalMap = null;
      ym.color.setRGB(.96, .95, .93);
      ym.emissive.setHex(0xfff7e6);
      ym.emissiveIntensity = .12;
      ym.roughness = .80;
      ym.metalness = 0;
      yelkenKumasKaydi(ym, .12);
      ym.needsUpdate = true;
    }
    if (mat.flama) mat.flama.color.setHex(0x7c141c);
    return;
  }
  for (const ym of hedefler) {
    yelkenMatBoya(ym, mat.flok, esya);
    yelkenKumasKaydi(ym, ym.emissiveIntensity * .45);
    ym.roughness = .80;
    ym.metalness = 0;
    ym.needsUpdate = true;
  }
}
