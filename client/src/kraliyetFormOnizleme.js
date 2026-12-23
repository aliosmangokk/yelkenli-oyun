// Kraliyet Savaş Kalyonu V2 — Gövde %8 Küçültme, Orta Tombulluk/Top Düzeltme & Kıç Top Gömme Önizlemesi
// Canlıdaki Koyu Gri & Krom paleti üstünde 4 form seçeneğini 0·Mevcut (Canlı) ile kıyaslar; üretim koduna dokunmaz.
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { yelkenGorselleriHazir } from './render/gemi.js';
import { KALYON_ARMA, kalyonYelkenGiydir, kalyonFlamaDalga } from './render/kraliyetKalyonu.js';
import { kraliyetKalyonuArma } from './render/kraliyetKalyonuArma.js';
import { kraliyetFormGovde, KALYON_BITISLER, kalyonFenerGuncelle } from './kraliyetFormVaryant.js';

const el = id => document.getElementById(id);
const kap = el('sahne'), bilgi = el('bilgi'), gridEl = el('grid-etiketler');
const qs = new URLSearchParams(location.search);

const SECENEKLER = {
  mevcut: {
    ad: '0 · Mevcut (Canlıdaki Koyu Gri-Krom)',
    kisa: '0 · Mevcut',
    ozet: 'Gövde %100 · YARI_EN 3.46 · Kavisli top hattı & çıkık kıç topları',
    aciklama: 'Şu an main dalındaki gövde formu. Ortaya doğru hafif tombul ve kıç son topları dışarı taşkın.',
    form: { sx: 1.00, sy: 1.00, sz: 1.00, enC: 1.00, belDuz: 0.00, topDuz: 0.00, topAciC: 1.00, kicGom: 0.00 }
  },
  A: {
    ad: 'A · %8 Küçük Gövde + Hafif Düz Top & Kıç Gömülü',
    kisa: 'A · %8 Doğal',
    ozet: 'Yalnız gövde -%8 · bel hafif düz · toplar daha hizalı · kıç son topları gömülü',
    aciklama: 'Orijinal kalyon heybetine en yakın revize: gövde orantılı %8 küçülür (yelkenler korunur), bel tombulluğu azalır ve kıç topları içeri oturur.',
    form: { sx: 0.92, sy: 0.92, sz: 0.92, enC: 0.95, belDuz: 0.55, topDuz: 0.45, topAciC: 0.45, kicGom: 0.85 }
  },
  B: {
    ad: 'B · %8 Küçük + Düz Savaş Bordası & Kıç Makyajı (Önerilen)',
    kisa: 'B · Düz Borda',
    ozet: 'Yalnız gövde -%8 · düz paralel orta bel · düz top hattı · kıç son topları gömülü',
    aciklama: 'Hantallık ve orta tombulluk tamamen gider; top sıraları kavis yapmadan dimdik dizilir, kıçtaki son toplar kıvrıma pürüzsüz gömülür.',
    form: { sx: 0.92, sy: 0.92, sz: 0.92, enC: 0.89, belDuz: 0.85, topDuz: 0.65, topAciC: 0.30, kicGom: 1.00 }
  },
  C: {
    ad: 'C · %10 Çevik & Keskin İnce Kalyon',
    kisa: 'C · %10 Çevik',
    ozet: 'Yalnız gövde -%10 · en ince bel · tamamen düz top sırası · tam gömülü kıç topları',
    aciklama: 'En atletik ve keskin versiyon: gövde %10 küçülüp incelir, 3×3 yelkenler üstünde çok daha heybetli durur.',
    form: { sx: 0.90, sy: 0.90, sz: 0.90, enC: 0.86, belDuz: 0.95, topDuz: 0.72, topAciC: 0.25, kicGom: 1.00 }
  },
  D: {
    ad: 'D · Boy Korunan Uzun & İnce Zırhlı',
    kisa: 'D · Uzun & İnce',
    ozet: 'Boy -%4 · yükseklik -%8 · bel ince (-%14) · düz top hattı & kıç gömülü',
    aciklama: 'Geminin uzunluğu neredeyse korunur, yalnızca yükseklik ve orta bel tombulluğu inceltilerek daha uzun, alçak ve yırtıcı bir savaş kalyonu çıkar.',
    form: { sx: 0.96, sy: 0.92, sz: 0.92, enC: 0.86, belDuz: 0.90, topDuz: 0.68, topAciC: 0.28, kicGom: 1.00 }
  }
};

const DORT_ID = ['A', 'B', 'C', 'D'];
const durum = {
  mod: qs.get('mod') || 'kiyas',           // varsayılan: Mevcut ↔ B yan yana farkı hemen göster!
  secenek: qs.get('secenek') || 'B',
  aci: qs.get('aci') || 'ustCapraz',       // üst-çaprazda orta bel tombulluğu + top hizası + kıç topları aynı anda okunur!
  govdeMod: qs.get('govdeMod') || 'govde'  // gövde formunu çıplak gör, tek tıkla Tam Gemi aç!
};

function armaOlcekle(sx, sy) {
  // Direk tabanları ve cıvadra yeni gövde bileziklerine sıfır oturur; yelken boyları korunur!
  return {
    ...KALYON_ARMA,
    direkler: KALYON_ARMA.direkler.map(d => ({ ...d, x: +(d.x * sx).toFixed(3) })),
    civadra: { ...KALYON_ARMA.civadra, x: +(KALYON_ARMA.civadra.x * sx).toFixed(3), y: +(KALYON_ARMA.civadra.y * sy).toFixed(3) }
  };
}

function gemiKur(secId) {
  const opt = SECENEKLER[secId];
  const b = KALYON_BITISLER.kraliyet;
  const g = kraliyetFormGovde(secId, opt.form);
  const arma = kraliyetKalyonuArma(g.olcu, {
    ...armaOlcekle(g.sx, g.sy),
    flamaDizisi: true,
    renk: { direk: b.direk, altin: b.altin, gumus: b.gumus, gercekAltin: b.gercekAltin }
  });
  kalyonYelkenGiydir(arma.mat, 'orijinal');

  const kapGrup = new THREE.Group();
  kapGrup.add(g.grup, arma.grup);
  kapGrup.scale.setScalar(1.22);
  return {
    id: secId,
    kap: kapGrup,
    armaGrup: arma.grup,
    mat: arma.mat,
    bayrakG: arma.flama?.geometry || null
  };
}

// ---- Sahne, deniz ve 5 gemi ----
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = denizKur(o.S);

const gemiler = {};
for (const id of ['mevcut', ...DORT_ID]) {
  gemiler[id] = gemiKur(id);
  o.S.add(gemiler[id].kap);
}

function govdeModUygula() {
  const gosterArma = durum.govdeMod !== 'govde';
  Object.values(gemiler).forEach(g => { g.armaGrup.visible = gosterArma; });
}

function kartYap(id, tiklaAc) {
  const s = SECENEKLER[id];
  const kart = document.createElement('div');
  kart.className = 'kart-katman';
  const b = document.createElement('div');
  b.className = `kart-baslik ${!tiklaAc ? 'mevcut' : ''}`.trim();
  b.textContent = tiklaAc ? `${s.ad} · Mevcutla Kıyasla →` : s.ad;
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
  ustCapraz:  { dir: new THREE.Vector3(.26, .66, .70).normalize(), hedef: new THREE.Vector3(0.4, 5.2, 0), gorus: 34 },
  ustten:     { dir: new THREE.Vector3(.02, .98, .18).normalize(), hedef: new THREE.Vector3(0.5, 4.0, 0), gorus: 36 },
  kicToplar:  { dir: new THREE.Vector3(-.52, .26, .81).normalize(), hedef: new THREE.Vector3(-7.6, 5.2, 0), gorus: 22 },
  yanBorda:   { dir: new THREE.Vector3(.02, .16, .98).normalize(), hedef: new THREE.Vector3(0.2, 5.5, 0), gorus: 30 },
  oyunYakin:  { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(2.0, 12.5, 0), gorus: 64 },
  oyunNormal: { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(2.0, 11.5, 0), gorus: 112 },
  don:        { dir: new THREE.Vector3(.42, .34, .84).normalize(), hedef: new THREE.Vector3(0.8, 7.0, 0), gorus: 38 }
};

let azimut = 0, egim = .66, gorus = 34, hedef = new THREE.Vector3(0.4, 5.2, 0);
let surukle = false, sonX = 0, sonY = 0, manuel = false;

function kameraSec(ad) {
  manuel = false;
  const k = KAMERALAR[ad] || KAMERALAR.ustCapraz;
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
  gorus = Math.max(14, Math.min(180, gorus * (e.deltaY > 0 ? 1.09 : .92)));
}, { passive: false });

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
    ['kiyas', 'Yan Yana (Mevcut ↔ Seçili)'],
    ['grid', '2×2 (A–D)'],
    ['tek', 'Tekli 360°']
  ], () => {});

  dugmeler('secenek', 'Form:', [
    ['mevcut', '0 · Mevcut'],
    ['A', 'A · %8 Doğal'],
    ['B', 'B · Düz Borda'],
    ['C', 'C · %10 Çevik'],
    ['D', 'D · Uzun & İnce']
  ], v => {
    if (v === 'mevcut') durum.mod = 'tek';
    else if (durum.mod === 'grid') durum.mod = 'kiyas';
  }, v => v === 'mevcut' ? 'eski' : '');

  dugmeler('aci', 'Kamera:', [
    ['ustCapraz', 'Üst Çapraz (Bel & Toplar)'],
    ['ustten', 'Üstten (Tombulluk)'],
    ['kicToplar', 'Kıç & Son Toplar'],
    ['yanBorda', 'Yan Borda'],
    ['oyunYakin', 'Oyun 55° · Yakın'],
    ['oyunNormal', 'Oyun 55° · Normal'],
    ['don', '360° Dönüş']
  ], v => {
    if (v === 'oyunYakin' || v === 'oyunNormal') { durum.govdeMod = 'tam'; govdeModUygula(); }
    kameraSec(v);
  });

  dugmeler('govdeMod', 'Gemi:', [
    ['govde', 'Yalnız Gövde'],
    ['tam', 'Tam Gemi (Yelkenli)']
  ], () => govdeModUygula());

  gridKatmaniGuncelle();
  if (durum.mod === 'tek') {
    bilgi.style.display = 'block';
    const s = SECENEKLER[durum.secenek] || SECENEKLER.B;
    bilgi.innerHTML = `<b>${s.ad}</b> — ${s.ozet}<br>${s.aciklama} <span style="color:#9eb0c4">· Sürükle: 360° döndür · Tekerlek: yakınlaş/uzaklaş</span>`;
  } else {
    bilgi.style.display = 'none';
  }
}

kameraSec(durum.aci);
uiGuncelle();
govdeModUygula();
yelkenGorselleriHazir(() => Object.values(gemiler).forEach(g => kalyonYelkenGiydir(g.mat, 'orijinal')));

// ---- Render döngüsü ----
let son = performance.now(), T = 0, sonBoyut = '';
function sahneCiz(aktifId, vx, vy, vw, vh, gorusCarpan = 1.12) {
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
  kalyonFenerGuncelle(T);

  const dalga = (durum.aci === 'oyunYakin' || durum.aci === 'oyunNormal') ? .26 : .06;
  Object.values(gemiler).forEach(g => {
    g.kap.position.y = Math.sin(T * 1.4) * .10 * dalga;
    g.kap.rotation.x = Math.sin(T * 1.1) * .010 * dalga;
    g.kap.rotation.z = Math.cos(T * 1.5) * .006 * dalga;
    if (g.bayrakG) kalyonFlamaDalga(g.bayrakG, T);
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
    sahneCiz('A', 0, H - hh, hw, hh, 1.12);
    sahneCiz('B', hw, H - hh, W - hw, hh, 1.12);
    sahneCiz('C', 0, 0, hw, H - hh, 1.12);
    sahneCiz('D', hw, 0, W - hw, H - hh, 1.12);
    o.R.setScissorTest(false);
    o.R.setViewport(0, 0, W, H);
  } else if (durum.mod === 'kiyas') {
    o.R.setScissorTest(true);
    const hw = Math.floor(W / 2);
    const secId = durum.secenek === 'mevcut' ? 'B' : durum.secenek;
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
