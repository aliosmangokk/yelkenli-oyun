// Pirate Storm · "Buzgard'ın Yumruğu" (Fist of Icegard) AAA Koleksiyon Sınıfı Sıfırdan 3B Yelken & Arma Sistemi.
// 55° üstten oyun kamerası (KAMERA_YON = [.12, .82, .56]) ve doğrusal renk uzayı (NoColorSpace) için özel mühendislik:
//  - İskeleden sancağa (-Z .. +Z) gövdenin 2.5 katı genişliğe (17+ metre!) açılan, uçları şahin kanadı gibi geriye kıvrık,
//    rüzgârla ÖNE (+X, 4+ metre!) dev paraşüt kubbesi gibi şişen 3 direk × çift kademeli kavisli Icegard savaş yelkenleri
//  - Orta direkte iki yana açılan aerodinamik kavisli yan rüzgâr pençeleri + arkada kavisli ejder-yüzgeci randa yelkeni
//  - Köpekbalığı başını %100 açık bırakan (üstünden cıvadra geçmeyen!) V-kanatlı ikiz ön fırtına flokları
//  - 2048×2048 vektörel işlemeli Buzul Kraliyet Arması, rün bordürleri, 3B çarmıh merdivenleri ve dalgalanan savaş sancakları
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const R = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// V3 gövde yüksekliği eğrisi (kopekKic.js → yYeni ile birebir aynı)
const yGuv = (x, y) => {
  const y0 = -2.2 + (y + 2.2) * .885;
  const pruva = .42 * st(2.8, 13.8, x) ** 1.35 + .12 * st(2.5, 7.5, x) * st(10.8, 7.8, x) * Math.max(0, 1.2 - y) ** 2;
  const kicYuk = .05 * st(-4.5, -12.0, x) ** 1.4 - .10 * Math.max(0, y0 - 2.6) * st(-3.8, -7.5, x);
  return y0 + pruva + kicYuk;
};

let dokuCache = null;

// 2048×2048 AAA Kumaş + Işık (Emissive) + Sancak Dokusu Üretici (sahne.js LinearSRGB için NoColorSpace — kararma sıfır!)
function icegardDokulari() {
  if (dokuCache) return dokuCache;
  if (typeof document === 'undefined') return { ana: null, anaIsik: null, yan: null, yanIsik: null, sancak: null };

  // 1) Ana Armalı Buzul Kraliyet Yelken Kumaşı (2048×2048) + Rün Işık Haritası
  const S = 2048, c = document.createElement('canvas'), ce = document.createElement('canvas');
  c.width = c.height = ce.width = ce.height = S;
  const g = c.getContext('2d'), ge = ce.getContext('2d');
  ge.fillStyle = '#000'; ge.fillRect(0, 0, S, S);

  // Kumaş tabanı: üst kubbede parlak buzul gümüş-mavisi, ortaya doğru arktik çelik-safir, alt pençe uçlarında derin gece laciverti
  const bg = g.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0.00, '#e6f6ff');
  bg.addColorStop(0.18, '#b8ddf2');
  bg.addColorStop(0.48, '#6e9ec2');
  bg.addColorStop(0.78, '#284b6e');
  bg.addColorStop(1.00, '#102236');
  g.fillStyle = bg; g.fillRect(0, 0, S, S);

  // Yanlardan merkeze rüzgâr kubbesi parlaklık vurgusu
  const rg = g.createRadialGradient(S * .5, S * .34, S * .06, S * .5, S * .46, S * .62);
  rg.addColorStop(0.0, 'rgba(235, 250, 255, 0.52)');
  rg.addColorStop(0.55, 'rgba(130, 198, 240, 0.16)');
  rg.addColorStop(1.0, 'rgba(8, 20, 36, 0.52)');
  g.fillStyle = rg; g.fillRect(0, 0, S, S);

  // 14 dikey yelken bez dilimi (gore seams) ve rüzgâr oluk gölgeleri
  const dilimSay = 14, dw = S / dilimSay;
  for (let i = 0; i < dilimSay; i++) {
    const x0 = i * dw;
    const pg = g.createLinearGradient(x0, 0, x0 + dw, 0);
    pg.addColorStop(0, 'rgba(8,18,32,0.22)');
    pg.addColorStop(0.22, 'rgba(255,255,255,0.06)');
    pg.addColorStop(0.5, 'rgba(255,255,255,0.12)');
    pg.addColorStop(0.78, 'rgba(255,255,255,0.05)');
    pg.addColorStop(1, 'rgba(8,18,32,0.22)');
    g.fillStyle = pg; g.fillRect(x0, 0, dw, S);
    if (i > 0) {
      g.fillStyle = 'rgba(6, 15, 28, 0.48)'; g.fillRect(x0 - 2, 0, 4, S);
      g.fillStyle = 'rgba(215, 244, 255, 0.28)'; g.fillRect(x0 + 2, 0, 2, S);
    }
  }

  // Üst seren kırağı kuşağı ve dört kenar güçlendirilmiş gümüş-buz bordürü + Kuzey rün işlemeleri
  const krUst = g.createLinearGradient(0, 0, 0, S * .14);
  krUst.addColorStop(0, 'rgba(230,250,255,0.85)');
  krUst.addColorStop(0.45, 'rgba(150,222,255,0.35)');
  krUst.addColorStop(1, 'rgba(150,222,255,0)');
  g.fillStyle = krUst; g.fillRect(0, 0, S, S * .14);

  // Alt etek ve yanlarda çift sıra buz-gümüş şerit + parlayan Kuzey rün dizisi
  g.strokeStyle = 'rgba(195, 238, 255, 0.82)'; g.lineWidth = 14;
  g.strokeRect(34, 34, S - 68, S - 68);
  g.strokeStyle = 'rgba(82, 188, 245, 0.65)'; g.lineWidth = 6;
  g.strokeRect(64, 64, S - 128, S - 128);
  ge.strokeStyle = 'rgba(56, 190, 255, 0.55)'; ge.lineWidth = 6;
  ge.strokeRect(64, 64, S - 128, S - 128);

  // Alt etekte keskin buzul mızrak dişleri motifi
  const disAdet = 16, disEn = (S - 160) / disAdet;
  for (let i = 0; i < disAdet; i++) {
    const bx = 80 + i * disEn, mx = bx + disEn * .5;
    g.fillStyle = 'rgba(195, 240, 255, 0.78)';
    g.beginPath(); g.moveTo(bx + 8, S - 68); g.lineTo(mx, S - 190); g.lineTo(bx + disEn - 8, S - 68); g.closePath(); g.fill();
    g.fillStyle = 'rgba(65, 168, 232, 0.85)';
    g.beginPath(); g.moveTo(bx + 24, S - 68); g.lineTo(mx, S - 156); g.lineTo(mx, S - 68); g.closePath(); g.fill();
    ge.strokeStyle = 'rgba(80, 210, 255, 0.75)'; ge.lineWidth = 4;
    ge.beginPath(); ge.moveTo(bx + 22, S - 74); ge.lineTo(mx, S - 158); ge.lineTo(bx + disEn - 22, S - 74); ge.stroke();
  }

  // ——— MERKEZ BUZGARD KRALİYET ARMASI (Buzul Pusula Halkası + Kanatlı Buzul Zıpkın/Pençe Kalkanı + Parlayan Çekirdek)
  const cx = S * .5, cy = S * .47, R0 = S * .30;
  const cizSimetrik = (ctx, fn) => { for (const s of [-1, 1]) { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, 1); fn(ctx); ctx.restore(); } };

  // Arma arkası koyu safir kontrast halesi (uzak 55° kameradan armanın jilet gibi okunmasını sağlar!)
  const hale = g.createRadialGradient(cx, cy, R0 * .18, cx, cy, R0 * 1.18);
  hale.addColorStop(0, 'rgba(10, 28, 48, 0.78)');
  hale.addColorStop(0.68, 'rgba(12, 34, 58, 0.58)');
  hale.addColorStop(1, 'rgba(12, 34, 58, 0)');
  g.fillStyle = hale; g.beginPath(); g.arc(cx, cy, R0 * 1.18, 0, Math.PI * 2); g.fill();

  // Dış 12'li Buzul Mızrak Pusula Tacı
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 - Math.PI / 2, anaMi = k % 3 === 0;
    const uDis = R0 * (anaMi ? 1.18 : .98), uIc = R0 * .74, gen = anaMi ? 46 : 28;
    for (const [ctx, dolgu, cizgi] of [[g, '#dff6ff', '#48a8e0'], [ge, '#2aaeff', '#7ce0ff']]) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      ctx.fillStyle = dolgu;
      ctx.beginPath(); ctx.moveTo(uIc, -gen); ctx.lineTo(uDis, 0); ctx.lineTo(uIc, gen); ctx.lineTo(uIc * .88, 0); ctx.closePath();
      if (ctx === g) { ctx.fill(); ctx.strokeStyle = '#0b2238'; ctx.lineWidth = 6; ctx.stroke(); }
      ctx.fillStyle = cizgi;
      ctx.beginPath(); ctx.moveTo(uIc * .96, -gen * .42); ctx.lineTo(uDis * .92, 0); ctx.lineTo(uIc * .96, gen * .42); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  // Çift Çelik-Buz Kalkan Çemberi + İç Rün Halkası
  g.strokeStyle = '#0a1e32'; g.lineWidth = 54; g.beginPath(); g.arc(cx, cy, R0 * .76, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#cdeeff'; g.lineWidth = 38; g.beginPath(); g.arc(cx, cy, R0 * .76, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#143858'; g.lineWidth = 18; g.beginPath(); g.arc(cx, cy, R0 * .76, 0, Math.PI * 2); g.stroke();
  ge.strokeStyle = '#42beff'; ge.lineWidth = 10; ge.beginPath(); ge.arc(cx, cy, R0 * .76, 0, Math.PI * 2); ge.stroke();

  // İki Yana Açılan Heybetli Buzul Şahin / Köpekbalığı Yüzgeci Kanatları + Merkez Buzgard Zırhlı Mızrak-Taç Mührü
  for (const [ctx, isikMi] of [[g, false], [ge, true]]) {
    cizSimetrik(ctx, q => {
      // 4 katmanlı keskin buzul kanat telekleri
      [[0, -R0 * .14, R0 * .98, -R0 * .52, R0 * .72, -R0 * .06],
       [0, -R0 * .02, R0 * .92, -R0 * .24, R0 * .66, R0 * .14],
       [0, R0 * .10, R0 * .78, R0 * .04, R0 * .54, R0 * .32],
       [0, R0 * .22, R0 * .58, R0 * .28, R0 * .36, R0 * .46]].forEach(([x0, y0, x1, y1, x2, y2], idx) => {
        q.beginPath(); q.moveTo(x0, y0); q.quadraticCurveTo(x1 * .55, y1 - 34, x1, y1);
        q.quadraticCurveTo(x2 * 1.05, y2 - 12, x2, y2); q.quadraticCurveTo(x0 + 40, y0 + 52, x0, y0 + 44); q.closePath();
        if (!isikMi) {
          const wg = q.createLinearGradient(x0, y0, x1, y1);
          wg.addColorStop(0, '#7cc8f0'); wg.addColorStop(0.55, '#e8f8ff'); wg.addColorStop(1, '#ffffff');
          q.fillStyle = wg; q.fill();
          q.strokeStyle = '#0b2238'; q.lineWidth = 8; q.stroke();
        } else if (idx < 2) {
          q.strokeStyle = 'rgba(72, 200, 255, 0.65)'; q.lineWidth = 6; q.stroke();
        }
      });

      // Merkez Zırhlı Buzul Kalkanı & Üçlü Buzgard Tacı / Zıpkını
      q.beginPath();
      q.moveTo(0, -R0 * .92); q.lineTo(R0 * .16, -R0 * .56); q.lineTo(R0 * .09, -R0 * .50);
      q.lineTo(R0 * .34, -R0 * .26); q.lineTo(R0 * .28, R0 * .32); q.lineTo(0, R0 * .78); q.closePath();
      if (!isikMi) {
        const sg = q.createLinearGradient(0, -R0 * .9, R0 * .34, R0 * .7);
        sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.45, '#b6e4fb'); sg.addColorStop(1, '#3988bf');
        q.fillStyle = sg; q.fill();
        q.strokeStyle = '#091c2e'; q.lineWidth = 10; q.stroke();
      } else {
        q.fillStyle = 'rgba(35, 145, 230, 0.32)'; q.fill();
      }
      // İç parlayan kristal çekirdek yarığı
      q.beginPath();
      q.moveTo(0, -R0 * .62); q.lineTo(R0 * .13, -R0 * .14); q.lineTo(0, R0 * .48); q.closePath();
      q.fillStyle = isikMi ? '#7ae4ff' : '#66dcff'; q.fill();
    });
  }

  // 2) Yan Hız Kanatları, Ön V-Floklar & Arka Ejder-Randa Kumaşı (1024×1024 — armasız, kırağılı safir-gümüş lüks kumaş)
  const S2 = 1024, cy2 = document.createElement('canvas'), cy2e = document.createElement('canvas');
  cy2.width = cy2.height = cy2e.width = cy2e.height = S2;
  const g2 = cy2.getContext('2d'), g2e = cy2e.getContext('2d');
  g2e.fillStyle = '#000'; g2e.fillRect(0, 0, S2, S2);
  const bg2 = g2.createLinearGradient(0, 0, 0, S2);
  bg2.addColorStop(0, '#d8f0ff'); bg2.addColorStop(0.28, '#88badc'); bg2.addColorStop(0.68, '#2d557a'); bg2.addColorStop(1, '#102338');
  g2.fillStyle = bg2; g2.fillRect(0, 0, S2, S2);
  for (let i = 0; i < 8; i++) {
    const x0 = i * (S2 / 8);
    g2.fillStyle = 'rgba(8,20,36,0.34)'; g2.fillRect(x0 - 1, 0, 3, S2);
    g2.fillStyle = 'rgba(220,246,255,0.22)'; g2.fillRect(x0 + 2, 0, 1.5, S2);
  }
  g2.strokeStyle = 'rgba(205, 242, 255, 0.85)'; g2.lineWidth = 14; g2.strokeRect(18, 18, S2 - 36, S2 - 36);
  g2.strokeStyle = 'rgba(78, 192, 250, 0.70)'; g2.lineWidth = 5; g2.strokeRect(38, 38, S2 - 76, S2 - 76);
  g2e.strokeStyle = 'rgba(58, 192, 255, 0.55)'; g2e.lineWidth = 5; g2e.strokeRect(38, 38, S2 - 76, S2 - 76);

  // 3) Kırlangıç Kraliyet Savaş Sancağı Dokusu (512×256)
  const cs = document.createElement('canvas'); cs.width = 512; cs.height = 256;
  const gs = cs.getContext('2d');
  const bgs = gs.createLinearGradient(0, 0, 512, 0);
  bgs.addColorStop(0, '#163a5c'); bgs.addColorStop(0.5, '#2b6da0'); bgs.addColorStop(1, '#9be4ff');
  gs.fillStyle = bgs; gs.fillRect(0, 0, 512, 256);
  gs.strokeStyle = '#dff6ff'; gs.lineWidth = 18; gs.strokeRect(8, 8, 496, 240);
  gs.fillStyle = '#e8f9ff';
  gs.beginPath(); gs.moveTo(95, 128); gs.lineTo(175, 68); gs.lineTo(255, 128); gs.lineTo(175, 188); gs.closePath(); gs.fill();

  const yap = cv => { const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; return t; }; // NoColorSpace -> sahne.js ile %100 parlak uyum!
  dokuCache = { ana: yap(c), anaIsik: yap(ce), yan: yap(cy2), yanIsik: yap(cy2e), sancak: yap(cs) };
  return dokuCache;
}

// ——— İskeleden Sancağa (-Z .. +Z) Tam Genişlikte Açılan, Uçları Şahin Kanadı Gibi Geriye Kıvrık,
//     Öne (+X) Dev Rüzgâr Kubbesi Gibi Şişen ve Alt Eteği İkiz Buzul Pençesi Kesimli 3B Icegard Savaş Yelkeni!
function genisIcegardYelkenYap({
  xMerkez, yUst, yAlt, genUst, genAlt,
  ustKemer = 1.45,       // seren ortasının uçlara göre yukarı şahlanışı (+y)
  geriyeKivrim = 1.85,   // kanat uçlarının (-Z, +Z) geriye (-x) şahin kanadı gibi süpürülmesi!
  ileriKubbe = 3.45,     // rüzgârla öne (+x) devasa paraşüt/spinnaker şişkinliği!
  altPenceOyuk = 1.35,   // alt etekte ikiz buzul pençesi / yarasa-köpekbalığı yüzgeci kemeri
  egimX = 1.05,          // üst serenin alt eteğe göre geriye/öne yatıklığı
  caprazAci = .16,       // Pirate Storm Icegard hafif çapraz rüzgâr açısı (üstten bakışta dinamik derinlik verir!)
  serenCap = .15
}) {
  const NU = 32, NV = 24;
  const pos = [], uvs = [], cols = [], idx = [];
  const cosA = Math.cos(caprazAci), sinA = Math.sin(caprazAci);

  const serenNokta = s => { // s: -1 (iskele) .. +1 (sancak)
    const s2 = s * s;
    const zL = s * genUst * .5;
    const xL = -geriyeKivrim * Math.pow(Math.abs(s), 1.55);
    const yL = yUst + ustKemer * (1 - s2);
    return V(xMerkez + xL * cosA - zL * sinA, yL, xL * sinA + zL * cosA);
  };

  for (let iv = 0; iv <= NV; iv++) {
    const v = iv / NV; // 0: üst kavisli seren -> 1: alt pençe etek
    const gen = R(genUst, genAlt, Math.pow(v, .85));
    for (let iu = 0; iu <= NU; iu++) {
      const u = iu / NU, s = (u - .5) * 2; // s: -1 .. +1
      const s2 = s * s;
      // Üstte kavisli seren kemeri, altta ikiz buzul-pençesi oyuğu (ortada ve iki yanda 3 sivri pençe ucu!)
      const penceKemer = altPenceOyuk * Math.pow(Math.sin(Math.abs(s) * Math.PI), 1.15);
      const yL = R(yUst + ustKemer * (1 - s2), yAlt + penceKemer - .35 * s2, v);

      // Kanat uçları geriye (-x) kıvrılırken rüzgâr karnı ÖNE (+x) dev bir kubbe gibi şişer!
      // v=0'da (seren hattında) şişkinlik = 0 -> yelken serene 0.000 mm boşluksuz yapışır!
      const vSisme = Math.pow(Math.sin(Math.PI * Math.pow(v, .78)), .72) + .26 * v * (1 - s2 * .65);
      const uSisme = Math.pow(Math.max(0, 1 - .72 * s2), .68);
      const sisme = ileriKubbe * vSisme * uSisme;

      const xL = -geriyeKivrim * Math.pow(Math.abs(s), 1.55) * R(1, .82, v) + egimX * v + sisme;
      const zL = s * gen * .5 * (1 + .05 * Math.sin(v * Math.PI));

      const wx = xMerkez + xL * cosA - zL * sinA;
      const wz = xL * sinA + zL * cosA;
      pos.push(wx, yL + .24 * sisme, wz);
      uvs.push(u, 1 - v);

      // Köşe ışığı: üst kubbe sırtı parlak sedef, kanat uçları ve alt pençeler kontrastlı
      const isik = .78 + .26 * (1 - v * .55) * (1 - .32 * s2);
      cols.push(isik, isik * 1.02, Math.min(1.12, isik * 1.05));
    }
  }
  for (let iv = 0; iv < NV; iv++) for (let iu = 0; iu < NU; iu++) {
    const a = iv * (NU + 1) + iu, b = a + 1, c = a + NU + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const yelkenGeo = new THREE.BufferGeometry();
  yelkenGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  yelkenGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  yelkenGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  yelkenGeo.setIndex(idx);
  yelkenGeo.computeVertexNormals();

  // Kavisli Şahin-Kanadı Üst Seren Borusu (merkezde kalın, uçlara doğru konik incelen dövme çelik/abanoz seren)
  const NS = 28, NR = 7, sPos = [], sIdx = [];
  const serenPts = []; for (let i = 0; i <= 16; i++) serenPts.push(serenNokta((i / 16 - .5) * 2));
  const serenEgri = new THREE.CatmullRomCurve3(serenPts);
  for (let i = 0; i <= NS; i++) {
    const t = i / NS, ucUzak = Math.abs(t - .5) * 2;
    const pt = serenEgri.getPointAt(t), tg = serenEgri.getTangentAt(t);
    const r = serenCap * (1.12 - .58 * Math.pow(ucUzak, 1.25));
    const up = V(0, 1, 0);
    const n1 = new THREE.Vector3().crossVectors(tg, up).normalize();
    const n2 = new THREE.Vector3().crossVectors(tg, n1).normalize();
    for (let k = 0; k <= NR; k++) {
      const a = (k / NR) * Math.PI * 2;
      const q = pt.clone().addScaledVector(n1, Math.cos(a) * r).addScaledVector(n2, Math.sin(a) * r);
      sPos.push(q.x, q.y, q.z);
    }
  }
  for (let i = 0; i < NS; i++) for (let k = 0; k < NR; k++) {
    const a = i * (NR + 1) + k, b = a + 1, c = a + NR + 1, d = c + 1;
    sIdx.push(a, b, c, b, d, c);
  }
  const serenGeo = new THREE.BufferGeometry();
  serenGeo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
  serenGeo.setIndex(sIdx);
  serenGeo.computeVertexNormals();

  // Alt ıskota köşeleri (sol ve sağ kanat uçları)
  const solAltIdx = (NV * (NU + 1) + 0) * 3, sagAltIdx = (NV * (NU + 1) + NU) * 3;
  const solClew = V(pos[solAltIdx], pos[solAltIdx + 1], pos[solAltIdx + 2]);
  const sagClew = V(pos[sagAltIdx], pos[sagAltIdx + 1], pos[sagAltIdx + 2]);
  return { yelkenGeo, serenGeo, solUcu: serenNokta(-1), sagUcu: serenNokta(1), ortaUst: serenNokta(0), solClew, sagClew };
}

// Orta direğin iki yanına açılan kavisli aerodinamik yan rüzgâr pençeleri (kartondan dikdörtgen değil, şahin teleği formunda!)
function yanRuzgarPencesiYap(kokUst, disUc, altIc, ileriSisme = 1.9, yon = 1) {
  const NU = 14, NV = 18, pos = [], uvs = [], cols = [], idx = [];
  const A = kokUst, B = disUc, C = altIc;
  const disAlt = B.clone().lerp(C, .42).add(V(-.55, -3.6, yon * .85));
  for (let iv = 0; iv <= NV; iv++) {
    const v = iv / NV;
    const pIc = A.clone().lerp(C, v);
    const pDis = B.clone().lerp(disAlt, v);
    for (let iu = 0; iu <= NU; iu++) {
      const u = iu / NU;
      const p = pIc.clone().lerp(pDis, u);
      const kemer = Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
      p.x += ileriSisme * kemer;
      p.y += .55 * Math.sin(u * Math.PI) * (1 - v * .5);
      p.z += yon * .45 * kemer;
      pos.push(p.x, p.y, p.z);
      uvs.push(u, 1 - v);
      const isik = .80 + .22 * (1 - v * .5);
      cols.push(isik, isik * 1.02, isik * 1.06);
    }
  }
  for (let iv = 0; iv < NV; iv++) for (let iu = 0; iu < NU; iu++) {
    const a = iv * (NU + 1) + iu, b = a + 1, c = a + NU + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return { g, disAlt };
}

// Köpekbalığı başını HİÇ örtmeyen, ön kasara yakasından iki yana V-kanat gibi açılan dolgun fırtına flokları (55° kameradan geniş okunur!)
function vFlokYap(pTack, pPeak, pClew, yanSisme, ileriSisme = 1.15) {
  const A = V(...pTack), B = V(...pPeak), C = V(...pClew);
  const N = 16, pos = [], uvs = [], cols = [], idx = [], satir = [];
  let say = 0;
  for (let i = 0; i <= N; i++) {
    satir.push(say);
    for (let j = 0; j <= N - i; j++) {
      const u = i / N, v = j / N, w = 1 - u - v;
      const p = V(A.x * w + B.x * u + C.x * v, A.y * w + B.y * u + C.y * v, A.z * w + B.z * u + C.z * v);
      const sisme = Math.pow(Math.max(0, v), .68) * Math.sin(Math.PI * Math.min(1, u + w * .85)) * (1 - v * .42);
      p.x += ileriSisme * sisme;
      p.z += yanSisme * sisme;
      pos.push(p.x, p.y, p.z);
      uvs.push(v, u);
      const isik = .82 + .22 * u;
      cols.push(isik, isik * 1.02, isik * 1.06);
      say++;
    }
  }
  for (let i = 0; i < N; i++) {
    const r0 = satir[i], r1 = satir[i + 1], len = N - i;
    for (let j = 0; j < len; j++) {
      idx.push(r0 + j, r1 + j, r0 + j + 1);
      if (j < len - 1) idx.push(r0 + j + 1, r1 + j, r1 + j + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Kıç kalesi üstünden geriye uzanan kavisli Icegard Ejder-Yüzgeci Randa Yelkeni
function kicRandaYap(xDirek, yAlt, yUst, uz = 5.4) {
  const NU = 16, NV = 16, pos = [], uvs = [], cols = [], idx = [];
  for (let iv = 0; iv <= NV; iv++) {
    const v = iv / NV;
    for (let iu = 0; iu <= NU; iu++) {
      const u = iu / NU; // 0 direk -> 1 kıç ucu
      const x = xDirek - u * uz * (.82 + .24 * v);
      const altH = R(yAlt, yAlt + 1.15, u) + .45 * Math.sin(u * Math.PI);
      const ustH = R(yUst, yUst + 2.05, Math.pow(u, .82));
      const y = R(altH, ustH, v);
      const z = 1.05 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI) + .35 * u;
      pos.push(x, y, z);
      uvs.push(u, v);
      cols.push(.94, .98, 1.04);
    }
  }
  for (let iv = 0; iv < NV; iv++) for (let iu = 0; iu < NU; iu++) {
    const a = iv * (NU + 1) + iu, b = a + 1, c = a + NU + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Çatal kuyruklu (Swallowtail) dalgalanan Kraliyet Savaş Sancağı
function sancakYap(x, y, z, boy = 5.6, yuk = 1.65) {
  const g = new THREE.PlaneGeometry(boy, yuk, 16, 5);
  g.translate(-boy * .5, 0, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const bx = -p.getX(i), by = p.getY(i), t = bx / boy;
    const dar = 1 - t * .24;
    const catal = t > .68 ? (1 - Math.abs(by) / (yuk * .5)) * (t - .68) * boy * .88 : 0;
    p.setXYZ(i, x - bx + catal, y + by * dar, z + Math.sin(t * 4.2) * .28 * t);
  }
  g.computeVertexNormals();
  return g;
}

function silindirBag(p0, p1, r0, r1 = r0, seg = 6) {
  const a = Array.isArray(p0) ? V(...p0) : p0, b = Array.isArray(p1) ? V(...p1) : p1;
  const d = b.clone().sub(a), len = Math.max(.001, d.length());
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1);
  const mid = a.clone().add(b).multiplyScalar(.5);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  g.translate(mid.x, mid.y, mid.z);
  return g;
}

const duz = g => {
  g = g.index ? g.toNonIndexed() : g.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.computeVertexNormals();
  return g;
};

const ruzgarSaat = { get value() { return typeof performance !== 'undefined' ? performance.now() * .001 : 0; } };
function ruzgarYama(mat, genlik = .18, bayrakMi = false) {
  mat.customProgramCacheKey = () => 'icegard-aaa-' + genlik + (bayrakMi ? '-b' : '');
  mat.onBeforeCompile = s => {
    s.uniforms.uIceT = ruzgarSaat;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uIceT;')
      .replace('#include <begin_vertex>', bayrakMi ? `#include <begin_vertex>
        float bT = clamp(1. - uv.x, 0., 1.);
        transformed.z += (sin(uIceT * 5.4 - bT * 6.2) * .42 + sin(uIceT * 9.1 - bT * 11.) * .16) * bT;
        transformed.y += cos(uIceT * 4.2 - bT * 5.) * .12 * bT;` : `#include <begin_vertex>
        float iMask = smoothstep(.04, .45, 1. - uv.y) + .35 * sin(uv.x * 3.14159);
        float iDalga = sin(uIceT * 2.2 + position.z * .38 + position.y * .28) * .65 + sin(uIceT * 3.9 + position.x * .55) * .35;
        transformed.x += iDalga * ${(genlik).toFixed(3)} * iMask;
        transformed.z += iDalga * ${(genlik * .42).toFixed(3)} * iMask;`);
  };
  return mat;
}

export function icegardYelkenKur(gemi, olcek = 1.09) {
  gemi.arma.clear();
  const kok = new THREE.Group();
  kok.name = 'icegardArma';
  kok.scale.setScalar(olcek);

  const koyuAhsap = [], buzulCelik = [], halatlar = [], parlayanBuz = [];

  // ——— 1) 3 Geriye Eğik (-7.5°) Anıtsal Amiral Direği + Zırhlı Sekizgen Gözcü Sepetleri + 3B Çarmıh Merdivenleri
  const DIREKLER = [
    { x: 4.35,  y0: yGuv(4.35, 3.05) - .4,  boy: 21.8, rAlt: .33, rUst: .15, egim: .125, bordaZ: 2.66, bordaY: yGuv(4.35, 3.90), sepetT: .56 },
    { x: -.65,  y0: yGuv(-.65, 2.95) - .4,  boy: 25.6, rAlt: .38, rUst: .17, egim: .130, bordaZ: 2.68, bordaY: yGuv(-.65, 3.88), sepetT: .55 },
    { x: -5.85, y0: yGuv(-5.85, 4.55) - .4, boy: 18.8, rAlt: .28, rUst: .13, egim: .135, bordaZ: 2.42, bordaY: yGuv(-5.85, 5.45), sepetT: .56 }
  ];
  const dNokta = (d, t) => V(d.x - Math.sin(d.egim) * d.boy * t, d.y0 + Math.cos(d.egim) * d.boy * t, 0);

  DIREKLER.forEach((d, di) => {
    // Çift kademeli ağır direk gövdesi + dövme buzul-çelik bilezikler
    koyuAhsap.push(duz(silindirBag(dNokta(d, 0), dNokta(d, .64), d.rAlt, d.rAlt * .72, 10)));
    koyuAhsap.push(duz(silindirBag(dNokta(d, .60).add(V(.12, 0, 0)), dNokta(d, 1), d.rAlt * .66, d.rUst, 9)));
    buzulCelik.push(duz(silindirBag(dNokta(d, .01), dNokta(d, .05), d.rAlt * 1.45, d.rAlt * 1.30, 10)));
    for (const kt of [.18, .36, .52, .62, .78, .92]) {
      const rK = R(d.rAlt, d.rUst, kt) * 1.18, ekX = kt > .60 ? .12 : 0;
      buzulCelik.push(duz(silindirBag(dNokta(d, kt - .008).add(V(ekX, 0, 0)), dNokta(d, kt + .008).add(V(ekX, 0, 0)), rK, rK, 9)));
    }
    // Sekizgen Zırhlı Gözcü Sepeti (Fighting Top)
    const sp = dNokta(d, d.sepetT), sR = di === 1 ? 1.12 : .94;
    buzulCelik.push(duz(new THREE.CylinderGeometry(sR, sR * .76, .24, 8).translate(sp.x, sp.y, 0)));
    koyuAhsap.push(duz(new THREE.CylinderGeometry(sR * 1.04, sR * .95, .38, 8, 1, true).translate(sp.x, sp.y + .28, 0)));
    buzulCelik.push(duz(new THREE.TorusGeometry(sR * 1.04, .06, 6, 8).rotateX(Math.PI / 2).translate(sp.x, sp.y + .47, 0)));

    // Direk Tepesi Buzul Feneri & Kanatlı Zıpkın Tacı
    const tp = dNokta(d, 1).add(V(.12, 0, 0));
    parlayanBuz.push(duz(new THREE.CylinderGeometry(.20, .16, .48, 6).translate(tp.x, tp.y + .24, 0)));
    buzulCelik.push(duz(new THREE.ConeGeometry(.28, .34, 6).translate(tp.x, tp.y + .62, 0)));
    if (di === 1) {
      buzulCelik.push(duz(new THREE.TorusGeometry(.46, .07, 6, 12, Math.PI * 1.35).rotateZ(-Math.PI * .18).translate(tp.x, tp.y + .96, 0)));
    }

    // Küpeşteye Kilitli 3B Çarmıh Merdivenleri (Shrouds & Ratlines)
    for (const s of [-1, 1]) {
      const xSpan = di === 2 ? 1.05 : 1.38;
      const kollar = [-1, -.33, .33, 1].map(k => V(d.x - .20 + k * xSpan, d.bordaY, s * d.bordaZ));
      kollar.forEach(altP => halatlar.push(duz(silindirBag(sp, altP, .028, .022, 4))));
      for (let stp = 1; stp <= 11; stp++) {
        const u = stp / 12.5;
        halatlar.push(duz(silindirBag(kollar[3].clone().lerp(sp, u), kollar[0].clone().lerp(sp, u), .015, .015, 3)));
      }
      // Üst gabya çarmıhı
      const ustTp = dNokta(d, .90).add(V(.12, 0, 0));
      halatlar.push(duz(silindirBag(ustTp, sp.clone().add(V(.2, .2, s * sR)), .020, .018, 4)));
      halatlar.push(duz(silindirBag(ustTp, sp.clone().add(V(-.3, .2, s * sR)), .020, .018, 4)));
      buzulCelik.push(duz(new THREE.BoxGeometry(xSpan * 2.2, .16, .13).translate(d.x - .20, d.bordaY - .04, s * (d.bordaZ + .03))));
    }
  });

  // ——— 2) 6 Dev Kavisli Icegard Savaş Yelkeni (3 Direk × Alt Ana Kubbe + Üst Gabya Kubbesi!)
  // Her biri iskeleden sancağa gövdenin 2–2.6 katı genişliğe açılır, uçları şahin kanadı gibi geriye kıvrılır, öne dev rüzgâr kubbesi yapar!
  const YELKEN_TANIM = [
    // Ön Direk — Alt Ana & Üst Gabya
    { d: 0, tUst: .54, yAlt: 5.5,  genUst: 11.4, genAlt: 12.6, ustKemer: 1.15, geriyeKivrim: 1.55, ileriKubbe: 3.15, altPenceOyuk: 1.25, serenCap: .145, armali: true },
    { d: 0, tUst: .91, yAlt: 14.8, genUst: 8.6,  genAlt: 10.4, ustKemer: .95,  geriyeKivrim: 1.20, ileriKubbe: 2.45, altPenceOyuk: .95,  serenCap: .115, armali: false },
    // Orta Ana Direk — Anıtsal Alt Savaş Kubbesi (15.4m × 1.09 = 16.8 METRE GENİŞLİK!) & Yüksek Gabya Kubbesi
    { d: 1, tUst: .53, yAlt: 5.2,  genUst: 14.0, genAlt: 15.4, ustKemer: 1.55, geriyeKivrim: 2.05, ileriKubbe: 3.85, altPenceOyuk: 1.55, serenCap: .175, armali: true, yanPence: true },
    { d: 1, tUst: .91, yAlt: 16.2, genUst: 10.6, genAlt: 12.8, ustKemer: 1.25, geriyeKivrim: 1.55, ileriKubbe: 3.05, altPenceOyuk: 1.15, serenCap: .135, armali: true },
    // Kıç Mizana Direği — Alt & Üst
    { d: 2, tUst: .54, yAlt: 7.4,  genUst: 9.4,  genAlt: 10.4, ustKemer: .95,  geriyeKivrim: 1.25, ileriKubbe: 2.45, altPenceOyuk: 1.00, serenCap: .125, armali: true },
    { d: 2, tUst: .90, yAlt: 14.8, genUst: 7.0,  genAlt: 8.6,  ustKemer: .75,  geriyeKivrim: .95,  ileriKubbe: 1.95, altPenceOyuk: .78,  serenCap: .100, armali: false }
  ];

  const armaliGeolar = [], yanKumasGeolar = [];
  YELKEN_TANIM.forEach(yt => {
    const dm = DIREKLER[yt.d], bag = dNokta(dm, yt.tUst).add(V(yt.tUst > .6 ? .36 : .28, 0, 0));
    const sonuc = genisIcegardYelkenYap({
      xMerkez: bag.x, yUst: bag.y, yAlt: yt.yAlt,
      genUst: yt.genUst, genAlt: yt.genAlt,
      ustKemer: yt.ustKemer, geriyeKivrim: yt.geriyeKivrim,
      ileriKubbe: yt.ileriKubbe, altPenceOyuk: yt.altPenceOyuk,
      egimX: (bag.y - yt.yAlt) * .11, caprazAci: .15, serenCap: yt.serenCap
    });
    (yt.armali ? armaliGeolar : yanKumasGeolar).push(sonuc.yelkenGeo);
    koyuAhsap.push(duz(sonuc.serenGeo));
    // Seren ortası çelik direk kelepçesi + iki uçta buzul-çelik mızrak başlıkları
    buzulCelik.push(duz(silindirBag(dNokta(dm, yt.tUst), sonuc.ortaUst, .11, .11, 7)));
    for (const uc of [sonuc.solUcu, sonuc.sagUcu]) {
      buzulCelik.push(duz(new THREE.SphereGeometry(yt.serenCap * 1.35, 7, 5).translate(uc.x, uc.y, uc.z)));
    }
    // Seren uçlarından geriye ve yukarı gergin prasya / mantilya halatları
    const tepeRef = dNokta(dm, Math.min(.99, yt.tUst + .16)).add(V(.12, 0, 0));
    halatlar.push(duz(silindirBag(tepeRef, sonuc.solUcu, .022, .018, 4)));
    halatlar.push(duz(silindirBag(tepeRef, sonuc.sagUcu, .022, .018, 4)));
    // Alt pençe uçlarından küpeşteye ıskota halatları
    const arkX = Math.max(-11.4, bag.x - 2.6);
    halatlar.push(duz(silindirBag(sonuc.solClew, V(arkX, dm.bordaY, -dm.bordaZ), .024, .020, 4)));
    halatlar.push(duz(silindirBag(sonuc.sagClew, V(arkX, dm.bordaY, dm.bordaZ), .024, .020, 4)));

    // Orta ana yelkenin iki yanına açılan kavisli Icegard yan rüzgâr pençeleri (toplam kanat açıklığını ~19.5 metreye taşır!)
    if (yt.yanPence) {
      for (const [uc, clew, s] of [[sonuc.solUcu, sonuc.solClew, -1], [sonuc.sagUcu, sonuc.sagClew, 1]]) {
        const disUc = uc.clone().add(V(-.85, -.65, s * 2.35));
        koyuAhsap.push(duz(silindirBag(uc, disUc, .09, .055, 6)));
        parlayanBuz.push(duz(new THREE.OctahedronGeometry(.14, 0).translate(disUc.x, disUc.y, disUc.z)));
        const { g: pGeo, disAlt } = yanRuzgarPencesiYap(uc, disUc, clew, 1.75, s);
        yanKumasGeolar.push(pGeo);
        halatlar.push(duz(silindirBag(disAlt, V(bag.x - 2.2, dm.bordaY, s * dm.bordaZ), .020, .018, 4)));
      }
    }
  });

  // ——— 3) Köpekbalığı Başını %100 Açık Bırakan İkiz V-Kanat Ön Fırtına Flokları (başın üstünden cıvadra GEÇMEZ!)
  // Ön kasaranın iki yan omuz yakasından (x = +7.05, z = ±1.45 — tam ense zırhının arkası!) ön direk tepesine V şeklinde açılır!
  const onUst = dNokta(DIREKLER[0], .92).add(V(.12, 0, 0)), onOrta = dNokta(DIREKLER[0], .62);
  for (const s of [-1, 1]) {
    const tackDis = [7.05, yGuv(7.05, 4.72), s * .42];
    const clewDis = [4.95, 6.25, s * 2.15];
    yanKumasGeolar.push(vFlokYap(tackDis, onUst.toArray(), clewDis, s * .85, 1.25));
    halatlar.push(duz(silindirBag(tackDis, onUst, .026, .022, 4)));
    halatlar.push(duz(silindirBag(clewDis, [4.2, DIREKLER[0].bordaY, s * DIREKLER[0].bordaZ], .020, .018, 4)));
  }
  // Direkler arası yüksek gergin ara fırtına yelkenleri (staysails — yan ve üst bakışta direk aralarını heybetle doldurur)
  yanKumasGeolar.push(vFlokYap(dNokta(DIREKLER[0], .46).toArray(), dNokta(DIREKLER[1], .88).toArray(), [.45, 9.2, .65], .75, .95));
  yanKumasGeolar.push(vFlokYap(dNokta(DIREKLER[1], .48).toArray(), dNokta(DIREKLER[2], .88).toArray(), [-4.6, 10.2, .55], .65, .85));

  // ——— 4) Kıç Ejder-Yüzgeci Kavisli Randa Yelkeni + Gaff/Buma Serenleri
  const mz = DIREKLER[2], mzTaban = dNokta(mz, .18), mzGaffKok = dNokta(mz, .50);
  yanKumasGeolar.push(kicRandaYap(mzTaban.x - .2, mzTaban.y + .4, mzGaffKok.y, 5.5));
  koyuAhsap.push(duz(silindirBag(mzTaban, V(mzTaban.x - 5.2, mzTaban.y + 1.55, .32), .09, .065, 6)));
  koyuAhsap.push(duz(silindirBag(mzGaffKok, V(mzGaffKok.x - 5.6, mzGaffKok.y + 2.05, .32), .08, .055, 6)));

  // Direk tepeleri arası ana ıstralya halatları
  halatlar.push(duz(silindirBag([7.15, yGuv(7.15, 4.75), 0], dNokta(DIREKLER[0], .98), .028, .024, 4)));
  halatlar.push(duz(silindirBag(dNokta(DIREKLER[0], .98), dNokta(DIREKLER[1], .98), .026, .026, 4)));
  halatlar.push(duz(silindirBag(dNokta(DIREKLER[1], .98), dNokta(DIREKLER[2], .98), .025, .025, 4)));
  halatlar.push(duz(silindirBag(dNokta(DIREKLER[2], .97), [-11.55, yGuv(-11.55, 6.95), 0], .025, .022, 4)));

  // ——— 5) 3 Direk Tepesinde Dalgalanan Uzun Çatal Kuyruklu Kraliyet Savaş Sancakları
  const sancakGeolar = DIREKLER.map((d, di) => {
    const tp = dNokta(d, 1).add(V(.12, di === 1 ? 1.05 : .72, 0));
    koyuAhsap.push(duz(silindirBag(dNokta(d, 1).add(V(.12, .4, 0)), tp.clone().add(V(0, .9, 0)), .045, .03, 5)));
    return sancakYap(tp.x, tp.y + .35, 0, di === 1 ? 6.2 : 4.4, di === 1 ? 1.75 : 1.25);
  });

  // ——— 6) Birleştirilmiş Yüksek Performanslı AAA Malzemeler
  const dk = icegardDokulari();
  const armaliMat = ruzgarYama(new THREE.MeshStandardMaterial({
    map: dk.ana, emissiveMap: dk.anaIsik, emissive: new THREE.Color('#4cc6ff'), emissiveIntensity: .85,
    vertexColors: true, side: THREE.DoubleSide, roughness: .54, metalness: .08,
    color: new THREE.Color(1.06, 1.10, 1.14)
  }), .18, false);

  const yanMat = ruzgarYama(new THREE.MeshStandardMaterial({
    map: dk.yan, emissiveMap: dk.yanIsik, emissive: new THREE.Color('#3db8ff'), emissiveIntensity: .65,
    vertexColors: true, side: THREE.DoubleSide, roughness: .56, metalness: .08,
    color: new THREE.Color(1.04, 1.08, 1.12)
  }), .15, false);

  const sancakMat = ruzgarYama(new THREE.MeshStandardMaterial({
    map: dk.sancak, emissive: new THREE.Color('#2aaeff'), emissiveIntensity: .35,
    side: THREE.DoubleSide, roughness: .52, metalness: .06
  }), .2, true);

  const ahsapMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#15202c'), roughness: .55, metalness: .28 });
  const celikMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#74b4dc'), roughness: .28, metalness: .68, emissive: new THREE.Color('#16466c'), emissiveIntensity: .26 });
  const halatMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#233242'), roughness: .82, metalness: .08 });
  const buzMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d8f7ff'), emissive: new THREE.Color('#58ccff'), emissiveIntensity: 1.15, roughness: .16, metalness: .25 });

  const mArmali = new THREE.Mesh(mergeGeometries(armaliGeolar), armaliMat);
  const mYan = new THREE.Mesh(mergeGeometries(yanKumasGeolar), yanMat);
  const mSancak = new THREE.Mesh(mergeGeometries(sancakGeolar), sancakMat);
  mArmali.castShadow = mYan.castShadow = mSancak.castShadow = true;
  mArmali.userData.rol = 'yelken'; mYan.userData.rol = 'yelkenDuz';

  const mAhsap = new THREE.Mesh(mergeGeometries(koyuAhsap), ahsapMat);
  const mCelik = new THREE.Mesh(mergeGeometries(buzulCelik), celikMat);
  const mHalat = new THREE.Mesh(mergeGeometries(halatlar), halatMat);
  const mBuz = new THREE.Mesh(mergeGeometries(parlayanBuz), buzMat);
  mAhsap.castShadow = mCelik.castShadow = true;
  void onOrta;

  kok.add(mArmali, mYan, mSancak, mAhsap, mCelik, mHalat, mBuz);
  gemi.arma.add(kok);
  return kok;
}
