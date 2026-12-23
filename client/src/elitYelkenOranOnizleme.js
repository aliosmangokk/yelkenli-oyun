// Elit Gemi V2 — 1. Ön ve 3. Arka Yelken Boyu Kademesi Önizleme Sahnesi
// Üretim koduna dokunmadan, orta direği sabit tutup ön ve arka yelken kademesini 4 seçenek + Mevcut kıyasla gösterir.
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { yelkenGorselleriHazir } from './render/gemi.js';
import { ARMA, ARMALAR, firkateynGiydir } from './render/buyukFirkateyn.js';
import { buyukFirkateynGovde, BITISLER } from './render/buyukFirkateynGovde.js';
import { buyukFirkateynArma, flamaDalga } from './render/buyukFirkateynArma.js';

const el = id => document.getElementById(id);
const kap = el('sahne'), bilgi = el('bilgi'), gridEl = el('grid-etiketler');
const qs = new URLSearchParams(location.search);

// ---- Seçenek tanımları ----
// Orta direk (2. sıra) tüm seçeneklerde 1.00 × (birebir mevcut) korunur.
// Mevcut dünya tepe yükseklikleri (güverte dahil): Ön 33.3m · Orta 36.7m · Arka 32.1m (ön ve arka neredeyse eşit, kalıp hissi buradan geliyor)
const SECENEKLER = {
  mevcut: {
    ad: '0 · Mevcut (Oyundaki Hâli)',
    kisa: '0 · Mevcut',
    ozet: 'Tepe: Ön 33.3m · Orta 36.7m · Arka 32.1m',
    aciklama: 'Oyundaki mevcut oran. Arka direk kıç kasara üstünde olduğundan neredeyse ön direkle aynı hizada kalır; 3 sıra düz kalıp gibi durur.',
    oran: [
      { boy: 1.00, en: 1.00, derin: 1.00 },
      { boy: 1.00, en: 1.00, derin: 1.00 },
      { boy: 1.00, en: 1.00, derin: 1.00 }
    ]
  },
  A: {
    ad: 'A · Hafif Kademeli (Doğal)',
    kisa: 'A · Hafif',
    ozet: 'Ön -%10 (30.4m) · Orta sabit (36.7m) · Arka -%17 (27.6m)',
    aciklama: 'Ön sıra nazikçe aşağı iner, arka sıra ön sıradan 2.7m daha alçak biter. Mevcut heybeti en çok koruyan yumuşak kademe.',
    oran: [
      { boy: 0.90, en: 0.96, derin: 0.96 },
      { boy: 1.00, en: 1.00, derin: 1.00 },
      { boy: 0.83, en: 0.93, derin: 0.93 }
    ]
  },
  B: {
    ad: 'B · Klasik Piramit (Önerilen)',
    kisa: 'B · Klasik Piramit',
    ozet: 'Ön -%15 (28.9m) · Orta sabit (36.7m) · Arka -%24 (25.8m)',
    aciklama: 'Orta direk net zirve yapar; ön sıra belirgin aşağı iner, arka sıra ön sıradan 3.1m daha kısa. Eni hafif orantılanır, kalıp hissi tamamen kalkar.',
    oran: [
      { boy: 0.85, en: 0.94, derin: 0.94 },
      { boy: 1.00, en: 1.00, derin: 1.00 },
      { boy: 0.76, en: 0.89, derin: 0.89 }
    ]
  },
  C: {
    ad: 'C · Geniş En Korunan Kademe',
    kisa: 'C · Eni Koruyan',
    ozet: 'Ön -%14 (29.2m · en sabit) · Orta sabit (36.7m) · Arka -%23 (26.1m)',
    aciklama: 'B ile yakın boy kademesi ama yelken genişliği korunur (dolgun hacim kaybolmaz, yalnızca boy aşağı doğru kısalır).',
    oran: [
      { boy: 0.86, en: 1.00, derin: 0.98 },
      { boy: 1.00, en: 1.00, derin: 1.00 },
      { boy: 0.77, en: 0.98, derin: 0.95 }
    ]
  },
  D: {
    ad: 'D · Keskin Avcı Fırkateyn',
    kisa: 'D · Keskin Avcı',
    ozet: 'Ön -%20 (27.4m) · Orta sabit (36.7m) · Arka -%31 (24.0m)',
    aciklama: 'En belirgin üçgen siluet: ön sıra iyice alçalır, arka sıra önden 3.4m daha kısa. Orta yelken dev sancak gibi öne çıkar.',
    oran: [
      { boy: 0.80, en: 0.90, derin: 0.90 },
      { boy: 1.00, en: 1.00, derin: 1.00 },
      { boy: 0.69, en: 0.84, derin: 0.84 }
    ]
  }
};

const DORT_ID = ['A', 'B', 'C', 'D'];
const durum = {
  mod: qs.get('mod') || 'grid',       // 'grid' (2x2 A-D) | 'kiyas' (Mevcut vs Seçili) | 'tek' (360°)
  secenek: qs.get('secenek') || 'B',  // 'mevcut' | 'A' | 'B' | 'C' | 'D'
  aci: qs.get('aci') || 'yan',        // varsayılan yan profil: kademe anında okunur
  yelken: qs.get('yelken') || 'sv1'
};

const YELKEN_SEC = {
  sv1: { temelRenk: '#f4efe2', float: 0.04, gorselId: 'elit_sv1' },
  sv5: { temelRenk: '#2a1818', float: 0.04, gorselId: 'elit_sv5' },
  sv10: { temelRenk: '#16141a', float: 0.04, gorselId: 'elit_sv10' }
};

function direkleriOlcekle(bazDirekler, oranlar) {
  return bazDirekler.map((d, i) => {
    const o = oranlar[i];
    const kalinC = Math.sqrt(o.boy);
    const rC = Math.sqrt(o.en);
    return {
      ...d,
      boy: +(d.boy * o.boy).toFixed(3),
      kalin: +(d.kalin * kalinC).toFixed(3),
      katlar: d.katlar.map(k => ({
        ...k,
        ust: +(k.ust * o.en).toFixed(3),
        alt: +(k.alt * o.en).toFixed(3),
        derin: +(k.derin * o.derin).toFixed(3),
        r: +(k.r * rC).toFixed(3)
      }))
    };
  });
}

// Eski (kademe öncesi) dolgun baz direklerini ARMA üzerinden üretir; böylece buyukFirkateyn güncellense de kıyas doğru kalır
const ESKI_DOLGUN_DIREKLER = ARMA.direkler.map(d => ({
  ...d,
  boy: d.boy * 1.08 * 1.05,
  kalin: d.kalin * 1.06,
  katlar: d.katlar.map((k, i) => ({
    ...k,
    t: k.t + (i ? .010 : .030),
    boy: k.boy - (i ? .020 : .015),
    ust: k.ust * 1.17,
    alt: k.alt * 1.17,
    derin: k.derin * 1.28,
    r: k.r * 1.08
  }))
}));
const ESKI_RANDA = { boy: 6.6, alt: 4.2, tepeT: .80, derin: .75 };

function gemiKur(secId) {
  const opt = SECENEKLER[secId];
  const kapGrup = new THREE.Group();
  const g = buyukFirkateynGovde('obsidyen');
  const b = BITISLER.obsidyen;
  const dolgun = ARMALAR.dolgun;
  const arkaBoyC = opt.oran[2].boy;
  const randa = {
    ...ESKI_RANDA,
    boy: +(ESKI_RANDA.boy * Math.max(0.86, Math.sqrt(arkaBoyC))).toFixed(2),
    alt: +(ESKI_RANDA.alt * Math.max(0.80, arkaBoyC)).toFixed(2)
  };

  const arma = buyukFirkateynArma(g.olcu, {
    ...ARMA,
    ...dolgun,
    direkler: direkleriOlcekle(ESKI_DOLGUN_DIREKLER, opt.oran),
    randa,
    renk: { direk: b.direk, altin: b.altin }
  });

  kapGrup.add(g.grup, arma.grup);
  kapGrup.scale.setScalar(1.22);
  return { id: secId, kap: kapGrup, mat: arma.mat, bayrakG: arma.flama.geometry };
}

// ---- Sahne, deniz ve 5 gemi ----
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

// ---- Grid / Kıyas katmanı ----
function kartYap(id, tiklaAc) {
  const s = SECENEKLER[id];
  const kart = document.createElement('div');
  kart.className = 'kart-katman';
  const b = document.createElement('div');
  b.className = `kart-baslik ${!tiklaAc ? 'mevcut' : ''}`.trim();
  b.textContent = tiklaAc ? `${s.ad} · Tam Ekran / Kıyas →` : s.ad;
  if (tiklaAc) {
    b.onclick = () => {
      durum.mod = 'kiyas';
      durum.secenek = id;
      uiGuncelle();
    };
  }
  const alt = document.createElement('div');
  alt.className = 'kart-alt';
  alt.innerHTML = `<b>${s.ozet}</b><br>${s.aciklama}`;
  kart.append(b, alt);
  return kart;
}

function gridKatmaniGuncelle() {
  gridEl.replaceChildren();
  gridEl.classList.remove('acik', 'kiyas');
  if (durum.mod === 'grid') {
    gridEl.classList.add('acik');
    for (const id of DORT_ID) gridEl.appendChild(kartYap(id, true));
  } else if (durum.mod === 'kiyas') {
    gridEl.classList.add('kiyas');
    const secId = durum.secenek === 'mevcut' ? 'B' : durum.secenek;
    gridEl.appendChild(kartYap('mevcut', false));
    gridEl.appendChild(kartYap(secId, false));
  }
}

// ---- Kameralar ----
const KAMERALAR = {
  yan:        { dir: new THREE.Vector3(.03, .13, .99).normalize(), hedef: new THREE.Vector3(2.2, 20.0, 0), gorus: 58 },
  oyunYakin:  { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(2.0, 14.5, 0), gorus: 66 },
  oyunNormal: { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(2.0, 12.0, 0), gorus: 112 },
  onCapraz:   { dir: new THREE.Vector3(.62, .26, .74).normalize(), hedef: new THREE.Vector3(3.0, 17.5, 0), gorus: 54 },
  kicCapraz:  { dir: new THREE.Vector3(-.62, .26, .74).normalize(), hedef: new THREE.Vector3(1.0, 17.5, 0), gorus: 54 },
  ust:        { dir: new THREE.Vector3(.06, .97, .23).normalize(), hedef: new THREE.Vector3(2.0, 12.0, 0), gorus: 58 },
  don:        { dir: new THREE.Vector3(.48, .25, .84).normalize(), hedef: new THREE.Vector3(2.0, 17.5, 0), gorus: 58 }
};

let azimut = 0, egim = .13, gorus = 54, hedef = new THREE.Vector3(2.2, 18.0, 0);
let surukle = false, sonX = 0, sonY = 0, manuel = false;

function kameraSec(ad) {
  manuel = false;
  const k = KAMERALAR[ad] || KAMERALAR.yan;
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
  gorus = Math.max(18, Math.min(180, gorus * (e.deltaY > 0 ? 1.09 : .92)));
}, { passive: false });

// ---- Üst bar ----
function dugmeler(id, baslik, liste, degis, sinifFn) {
  const box = el(id);
  box.replaceChildren();
  const lb = document.createElement('span'); lb.className = 'etiket'; lb.textContent = baslik; box.appendChild(lb);
  for (const [val, ad] of liste) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = ad;
    const ek = sinifFn ? sinifFn(val) : '';
    b.className = `${ek} ${durum[id] === val ? 'aktif' : ''}`.trim();
    b.onclick = () => { durum[id] = val; degis(val); uiGuncelle(); };
    box.appendChild(b);
  }
}

function uiGuncelle() {
  dugmeler('mod', 'Görünüm:', [
    ['grid', '2×2 (A–D)'],
    ['kiyas', 'Yan Yana (Mevcut ↔ Seçili)'],
    ['tek', 'Tekli 360°']
  ], () => {});

  dugmeler('secenek', 'Seçenek:', [
    ['mevcut', '0 · Mevcut'],
    ['A', 'A · Hafif'],
    ['B', 'B · Klasik Piramit'],
    ['C', 'C · Eni Koruyan'],
    ['D', 'D · Keskin Avcı']
  ], v => {
    if (v === 'mevcut') durum.mod = 'tek';
    else if (durum.mod === 'grid') durum.mod = 'kiyas';
  }, v => v === 'mevcut' ? 'eski' : '');

  dugmeler('aci', 'Kamera:', [
    ['yan', 'Yan Profil'],
    ['oyunYakin', 'Oyun 55° · Yakın'],
    ['oyunNormal', 'Oyun 55° · Normal'],
    ['onCapraz', 'Ön Çapraz'],
    ['kicCapraz', 'Kıç Çapraz'],
    ['ust', 'Üstten'],
    ['don', '360° Dönüş']
  ], v => kameraSec(v));

  dugmeler('yelken', 'Yelken:', [
    ['sv1', 'Elit SV.1'],
    ['sv5', 'Elit SV.5'],
    ['sv10', 'Elit SV.10']
  ], () => yelkenUygula());

  gridKatmaniGuncelle();
  if (durum.mod === 'tek') {
    bilgi.style.display = 'block';
    const s = SECENEKLER[durum.secenek] || SECENEKLER.B;
    bilgi.innerHTML = `<b>${s.ad}</b> — ${s.ozet}<br>${s.aciklama} <span style="color:#a9b4c4">· Sürükle: 360° döndür · Tekerlek: yakınlaş/uzaklaş</span>`;
  } else {
    bilgi.style.display = 'none';
  }
}

kameraSec(durum.aci);
uiGuncelle();
yelkenGorselleriHazir(() => yelkenUygula());

// ---- Render döngüsü ----
let son = performance.now(), T = 0, sonBoyut = '';
function sahneCiz(aktifId, vx, vy, vw, vh, gorusCarpan = 1.06) {
  Object.values(gemiler).forEach(g => { g.kap.visible = g.id === aktifId; });
  const a = Math.max(1, vw) / Math.max(1, vh);
  const gorusEf = gorus * gorusCarpan;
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

  const dalga = (durum.aci === 'yan' || durum.aci === 'onCapraz' || durum.aci === 'kicCapraz') ? .12 : .32;
  Object.values(gemiler).forEach(g => {
    g.kap.position.y = Math.sin(T * 1.4) * .10 * dalga;
    g.kap.rotation.x = Math.sin(T * 1.1) * .012 * dalga;
    g.kap.rotation.z = Math.cos(T * 1.5) * .007 * dalga;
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
    sahneCiz('A', 0, H - hh, hw, hh, 1.14);
    sahneCiz('B', hw, H - hh, W - hw, hh, 1.14);
    sahneCiz('C', 0, 0, hw, H - hh, 1.14);
    sahneCiz('D', hw, 0, W - hw, H - hh, 1.14);
    o.R.setScissorTest(false);
    o.R.setViewport(0, 0, W, H);
  } else if (durum.mod === 'kiyas') {
    o.R.setScissorTest(true);
    const hw = Math.floor(W / 2);
    const secId = durum.secenek === 'mevcut' ? 'B' : durum.secenek;
    // Yan yana dar ekranda geminin tamamı sığsın diye görüş hafif açılır
    sahneCiz('mevcut', 0, 0, hw, H, 1.24);
    sahneCiz(secId, hw, 0, W - hw, H, 1.24);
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
