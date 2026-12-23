// Kraliyet Savaş Kalyonu V2 — Koyu Gri, Parlayan Gümüş & Çelik Gövde Paleti Önizleme Sahnesi
// Üretim dosyalarına dokunmadan 4 farklı koyu gri + parlayan çelik/gümüş paletini + 0·Mevcut kıyasını gerçek oyun ışığında gösterir.
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { yelkenGorselleriHazir } from './render/gemi.js';
import { KALYON_ARMA, kalyonYelkenGiydir, kalyonFlamaDalga } from './render/kraliyetKalyonu.js';
import {
  kraliyetKalyonuGovde, KALYON_BITISLER, metalYansimaEkle, kalyonFenerGuncelle
} from './render/kraliyetKalyonuGovde.js';
import { kraliyetKalyonuArma } from './render/kraliyetKalyonuArma.js';

const el = id => document.getElementById(id);
const kap = el('sahne'), bilgi = el('bilgi'), gridEl = el('grid-etiketler');
const qs = new URLSearchParams(location.search);

// ---- 4 Koyu Gri + Parlayan Gümüş/Çelik Seçeneği + 0·Mevcut ----
const SECENEKLER = {
  mevcut: {
    ad: '0 · Mevcut (Kahverengi Ahşap + Kızıl)',
    kisa: '0 · Mevcut',
    ozet: 'Mevcut üretim gövdesi: kahverengi ahşap, kızıl üst kuşak, mat çelik',
    aciklama: 'Bugün oyuna eklenen hâli. Kıyas için sol panelde veya tekli modda anında açılabilir.',
    bitisId: 'kraliyet'
  },
  A: {
    ad: 'A · Koyu Titanyum Gri & Parlayan Gümüş',
    kisa: 'A · Titanyum Gri',
    ozet: 'Net koyu gri zırh gövde · parlak gümüş kuşak & kurukafa · dengeli saten çelik',
    aciklama: 'Siyaha gömülmeyen tok koyu gri gövde üstünde temiz parlayan gümüş kuşaklar, belirgin çelik top kasaları ve dumanlı gri güverte.',
    bitisId: 'oniz_titanyum_gri',
    palet: {
      ad: 'Koyu Titanyum Gri & Parlayan Gümüş',
      ahsapGovde: '#404750', suAlti: '#20252b', celikBand: '#586370', altinBand: '#becbd8',
      kizil: '#363d46', kiris: '#2b3138', ahsap: '#3d444d', guverte: '#505760',
      gumus: '#d2dfec', gumusP: '#ffffff', koyuCelik: '#36414e', koyuCelikP: '#b0c2d4',
      altin: '#dce6f0', altinP: '#ffffff', bronz: '#5a6674',
      gercekAltin: '#e4edf6', gercekAltinP: '#ffffff',
      top: '#242b33', topP: '#9eb0c4', bilezik: '#bccbd9', bilezikP: '#ffffff',
      kalkanSari: '#363f4a', kalkanBeyaz: '#f2f7fc',
      isik: '#ffc866', direk: '#313740'
    },
    govdeMat: { roughness: .42, metalness: .50, yansima: { guc: 1.05, fresnel: .42, gunesParlak: 1.25, denizYansima: .28 } },
    metalMat: { roughness: .28, metalness: .84, yansima: { guc: 1.32, fresnel: .52, gunesParlak: 1.52, denizYansima: .34 } }
  },
  B: {
    ad: 'B · Ağır Koyu Gri & Ayna Krom-Gümüş (Önerilen)',
    kisa: 'B · Koyu Gri & Krom',
    ozet: 'Ağır koyu grafit-gri zırh · en yüksek kontrastlı parlayan gümüş & çelik',
    aciklama: 'Güçlü koyu gri zırh tabanı ile ayna parlaklığında cilalı gümüş kuşaklar, kurukafa ve toplar arasında maksimum netlik ve heybet.',
    bitisId: 'oniz_koyu_krom',
    palet: {
      ad: 'Ağır Koyu Gri & Ayna Krom-Gümüş',
      ahsapGovde: '#30363f', suAlti: '#181c22', celikBand: '#4b5766', altinBand: '#cad7e4',
      kizil: '#2b323b', kiris: '#222830', ahsap: '#323942', guverte: '#464d57',
      gumus: '#dde8f4', gumusP: '#ffffff', koyuCelik: '#2d3744', koyuCelikP: '#b8cae0',
      altin: '#e6eff8', altinP: '#ffffff', bronz: '#505e6e',
      gercekAltin: '#edf4fc', gercekAltinP: '#ffffff',
      top: '#1e252d', topP: '#a6b9ce', bilezik: '#cbd9e8', bilezikP: '#ffffff',
      kalkanSari: '#2a323d', kalkanBeyaz: '#f6faff',
      isik: '#ffc964', direk: '#292f37'
    },
    govdeMat: { roughness: .36, metalness: .56, yansima: { guc: 1.18, fresnel: .46, gunesParlak: 1.42, denizYansima: .30 } },
    metalMat: { roughness: .22, metalness: .88, yansima: { guc: 1.48, fresnel: .56, gunesParlak: 1.72, denizYansima: .36 } }
  },
  C: {
    ad: 'C · Parlak Gümüş & Dövme Çelik Zırh',
    kisa: 'C · Parlak Gümüş',
    ozet: 'Ağırlıklı parlak dövme çelik & gümüş zırh · uzaktan en aydınlık ve heybetli',
    aciklama: 'Gövdenin büyük bölümü cilalı çelik ve parlak gümüş tonlarında; 55° oyun kamerasında karanlığa hiç gömülmeden zırh gibi parlar.',
    bitisId: 'oniz_parlak_gumus',
    palet: {
      ad: 'Parlak Gümüş & Dövme Çelik',
      ahsapGovde: '#4f5966', suAlti: '#28303a', celikBand: '#728294', altinBand: '#d8e5f2',
      kizil: '#465260', kiris: '#38424e', ahsap: '#4c5663', guverte: '#5e6874',
      gumus: '#e6f0fa', gumusP: '#ffffff', koyuCelik: '#404e5e', koyuCelikP: '#c8d8e8',
      altin: '#eef6ff', altinP: '#ffffff', bronz: '#6a798a',
      gercekAltin: '#f2f8ff', gercekAltinP: '#ffffff',
      top: '#2a333e', topP: '#b4c6da', bilezik: '#d6e3f0', bilezikP: '#ffffff',
      kalkanSari: '#404c5a', kalkanBeyaz: '#ffffff',
      isik: '#ffd278', direk: '#3d4652'
    },
    govdeMat: { roughness: .34, metalness: .60, yansima: { guc: 1.22, fresnel: .46, gunesParlak: 1.45, denizYansima: .32 } },
    metalMat: { roughness: .22, metalness: .88, yansima: { guc: 1.45, fresnel: .54, gunesParlak: 1.68, denizYansima: .36 } }
  },
  D: {
    ad: 'D · Soğuk Çelik-Gri & Buz Gümüşü Zırh',
    kisa: 'D · Buz Çeliği',
    ozet: 'Soğuk koyu çelik-gri · parlayan mavi-gümüş şövalye zırhı parıltısı',
    aciklama: 'Hafif soğuk çelik mavisi alt tonlu koyu gri gövde ve buz gibi parlayan gümüş kuşaklar. Denizde keskin ve asil savaş gemisi tonu.',
    bitisId: 'oniz_soguk_celik',
    palet: {
      ad: 'Soğuk Çelik-Gri & Buz Gümüşü',
      ahsapGovde: '#313d4b', suAlti: '#171f29', celikBand: '#4b6178', altinBand: '#bed4ea',
      kizil: '#2a394b', kiris: '#212e3c', ahsap: '#334254', guverte: '#465363',
      gumus: '#d4e6f8', gumusP: '#ffffff', koyuCelik: '#2a3c50', koyuCelikP: '#b0cce8',
      altin: '#e0effe', altinP: '#ffffff', bronz: '#4e657d',
      gercekAltin: '#e8f4ff', gercekAltinP: '#ffffff',
      top: '#1e2a38', topP: '#9ebce0', bilezik: '#c2daf2', bilezikP: '#ffffff',
      kalkanSari: '#283c52', kalkanBeyaz: '#f2f9ff',
      isik: '#ffd478', direk: '#2a3644'
    },
    govdeMat: { roughness: .38, metalness: .54, yansima: { guc: 1.15, fresnel: .46, gunesParlak: 1.38, denizYansima: .34 } },
    metalMat: { roughness: .24, metalness: .86, yansima: { guc: 1.42, fresnel: .54, gunesParlak: 1.65, denizYansima: .38 } }
  }
};

const DORT_ID = ['A', 'B', 'C', 'D'];
const durum = {
  mod: qs.get('mod') || 'grid',            // 'grid' (2x2 A-D) | 'kiyas' (Mevcut ↔ Seçili) | 'tek'
  secenek: qs.get('secenek') || 'B',       // 'mevcut' | 'A' | 'B' | 'C' | 'D'
  aci: qs.get('aci') || 'onCapraz',        // ön çapraz: gövde + kurukafa + toplar + kuşaklar çok net!
  govdeMod: qs.get('govdeMod') || 'tam',   // 'tam' | 'govde'
  yelken: qs.get('yelken') || 'orijinal'
};

const YELKEN_SEC = {
  orijinal: 'orijinal',
  sv1: { temelRenk: '#f4efe2', float: 0.04, gorselId: 'elit_sv1' },
  sv5: { temelRenk: '#2a1818', float: 0.04, gorselId: 'elit_sv5' },
  sv10: { temelRenk: '#16141a', float: 0.04, gorselId: 'elit_sv10' }
};

function materyalYansimaAyarla(mesh, ayar) {
  if (!ayar) return;
  const m = mesh.material.clone();
  m.roughness = ayar.roughness;
  m.metalness = ayar.metalness;
  metalYansimaEkle(m, ayar.yansima);
  mesh.material = m;
}

function gemiKur(secId) {
  const opt = SECENEKLER[secId];
  if (opt.palet && !KALYON_BITISLER[opt.bitisId]) {
    KALYON_BITISLER[opt.bitisId] = opt.palet;
  }
  const b = KALYON_BITISLER[opt.bitisId];
  const g = kraliyetKalyonuGovde(opt.bitisId);
  const arma = kraliyetKalyonuArma(g.olcu, {
    ...KALYON_ARMA,
    flamaDizisi: true,
    renk: { direk: b.direk, altin: b.altin, gumus: b.gumus, gercekAltin: b.gercekAltin }
  });

  if (opt.govdeMat || opt.metalMat) {
    g.grup.traverse(o => {
      if (!o.isMesh) return;
      if (o.name === 'govde') materyalYansimaAyarla(o, opt.govdeMat);
      else if (o.name === 'metal') materyalYansimaAyarla(o, opt.metalMat);
    });
    // Direk üstü gümüş/çelik halkalar da aynı parlaklıkta olsun
    if (opt.metalMat && arma.mat?.gumus) {
      arma.mat.gumus.roughness = opt.metalMat.roughness;
      arma.mat.gumus.metalness = opt.metalMat.metalness;
      metalYansimaEkle(arma.mat.gumus, opt.metalMat.yansima);
    }
    if (opt.metalMat && arma.mat?.altin) {
      arma.mat.altin.roughness = opt.metalMat.roughness;
      arma.mat.altin.metalness = opt.metalMat.metalness;
      metalYansimaEkle(arma.mat.altin, opt.metalMat.yansima);
    }
  }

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

function yelkenUygula() {
  const esya = YELKEN_SEC[durum.yelken] || 'orijinal';
  Object.values(gemiler).forEach(g => kalyonYelkenGiydir(g.mat, esya));
}

function govdeModUygula() {
  const gosterArma = durum.govdeMod !== 'govde';
  Object.values(gemiler).forEach(g => { g.armaGrup.visible = gosterArma; });
}

// ---- Grid / Kıyas katmanı ----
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

// ---- Kameralar (gövde odaklı + tam gemi açıları) ----
const KAMERALAR = {
  onCapraz:   { dir: new THREE.Vector3(.56, .30, .77).normalize(), hedef: new THREE.Vector3(2.4, 19.5, 0), gorus: 62 },
  govdeYakin: { dir: new THREE.Vector3(.38, .24, .89).normalize(), hedef: new THREE.Vector3(0.8, 6.2, 0), gorus: 30 },
  pruva:      { dir: new THREE.Vector3(.76, .24, .60).normalize(), hedef: new THREE.Vector3(11.5, 6.2, 0), gorus: 22 },
  kic:        { dir: new THREE.Vector3(-.68, .30, .67).normalize(), hedef: new THREE.Vector3(-9.5, 8.2, 0), gorus: 26 },
  oyunYakin:  { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(2.2, 13.5, 0), gorus: 64 },
  oyunNormal: { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(2.0, 12.0, 0), gorus: 112 },
  yan:        { dir: new THREE.Vector3(.03, .14, .99).normalize(), hedef: new THREE.Vector3(2.0, 19.5, 0), gorus: 62 },
  don:        { dir: new THREE.Vector3(.48, .28, .83).normalize(), hedef: new THREE.Vector3(2.0, 13.5, 0), gorus: 52 }
};

let azimut = 0, egim = .32, gorus = 44, hedef = new THREE.Vector3(2.8, 12.5, 0);
let surukle = false, sonX = 0, sonY = 0, manuel = false;

function kameraSec(ad) {
  manuel = false;
  const k = KAMERALAR[ad] || KAMERALAR.onCapraz;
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

  dugmeler('secenek', 'Palet:', [
    ['mevcut', '0 · Mevcut'],
    ['A', 'A · Titanyum Gri'],
    ['B', 'B · Koyu Gri & Krom'],
    ['C', 'C · Parlak Gümüş'],
    ['D', 'D · Buz Çeliği']
  ], v => {
    if (v === 'mevcut') durum.mod = 'tek';
    else if (durum.mod === 'grid') durum.mod = 'kiyas';
  }, v => v === 'mevcut' ? 'eski' : '');

  dugmeler('aci', 'Kamera:', [
    ['onCapraz', 'Ön Çapraz'],
    ['govdeYakin', 'Gövde Yakın'],
    ['pruva', 'Pruva & Kurukafa'],
    ['kic', 'Kıç Köşk'],
    ['oyunYakin', 'Oyun 55° · Yakın'],
    ['oyunNormal', 'Oyun 55° · Normal'],
    ['yan', 'Yan Profil'],
    ['don', '360° Dönüş']
  ], v => kameraSec(v));

  dugmeler('govdeMod', 'Gemi:', [
    ['tam', 'Tam Gemi'],
    ['govde', 'Yalnız Gövde (Detay)']
  ], () => govdeModUygula());

  dugmeler('yelken', 'Yelken:', [
    ['orijinal', 'Kraliyet'],
    ['sv1', 'Elit SV.1'],
    ['sv5', 'Elit SV.5'],
    ['sv10', 'Elit SV.10']
  ], () => yelkenUygula());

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
yelkenGorselleriHazir(() => yelkenUygula());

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

  const dalga = (durum.aci === 'govdeYakin' || durum.aci === 'pruva' || durum.aci === 'kic') ? .10 : .28;
  Object.values(gemiler).forEach(g => {
    g.kap.position.y = Math.sin(T * 1.4) * .10 * dalga;
    g.kap.rotation.x = Math.sin(T * 1.1) * .012 * dalga;
    g.kap.rotation.z = Math.cos(T * 1.5) * .007 * dalga;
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
