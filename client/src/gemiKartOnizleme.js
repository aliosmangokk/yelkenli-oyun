import './render/renkYonetimi.js';
import * as THREE from 'three';
import { ESKI_ISIK } from './render/sahne.js';
import { yelkenGorselleriHazir, YELKEN_GORSEL_URL, ozelYelkenGorseliKaydet } from './render/gemi.js';
import { firkateynGovde, firkateynArma, firkateynKumasAyir, firkateynGiydir } from './render/buyukFirkateyn.js';
import { OZEL_YELKEN_PAKETLERI } from './envanter.js';

const el = id => document.getElementById(id);
const alanEl = el('alan');
const durumEl = el('durum');

const PAKET_HARITA = Object.fromEntries(OZEL_YELKEN_PAKETLERI.map(p => [p.id, p]));

const AYAZ_KORSANI = {
  sv: 3, id: 'sv5_buz_3', gorselId: 'sv5_buz_3',
  url: '/yelken-onizleme/sv5_buz_3.webp',
  ad: 'Ayaz Korsanı', kisa: 'Ayaz Korsanı',
  temelRenk: '#68b6dc', rozet: '#78dcff',
  not: 'Buzul mavisi · buz kurukafa & kristal kılıçlar'
};

const YELKEN_LISTESI = [
  { sv: 1, id: 'ana_elit_1',    kisa: 'Beyaz Pamuk',     not: 'Beyaz · halatlı çapa',      rozet: '#dce6f2' },
  { sv: 2, id: 'elit_sv2',      kisa: 'Altın Çapa',      not: 'Kahve · düz sade çapa',     rozet: '#d8a660' },
  AYAZ_KORSANI,
  { sv: 4, id: 'zumrut_kraken', kisa: 'Zümrüt Kraken',   not: 'Zümrüt · altın pusula',     rozet: '#52e8a4' },
  { sv: 5, id: 'elit_gemi',     kisa: 'Elit Sancak',     not: 'Lacivert · gümüş çapa',     rozet: '#7eb6ff' },
  { sv: 6, id: 'kara_lotus',    kisa: 'Kara Lotus',      not: 'Lüks siyah · gümüş ışık',   rozet: '#d8e2f0' },
  { sv: 7, id: 'elit_sv6',      kisa: 'Kafatası Kraken', not: 'Siyah · dev altın kafa',    rozet: '#ffd864' },
  { sv: 8, id: 'elit_sv10',     kisa: 'Kızıl Korsan',    not: 'Bordo · altın kılıç',       rozet: '#ff6666' },
  { sv: 9, id: 'elit_sv8',      kisa: 'Zehirli Calico',  not: 'Alevli neon kraken',        rozet: '#9cff58' },
  { sv: 10, id: 'elit_sv7',     kisa: 'Taçlı Ejderha',   not: 'Bordo · barok altın taç',   rozet: '#ff4e6a' }
].map(y => {
  if (y.gorselId) return y;
  const p = PAKET_HARITA[y.id];
  return {
    ...y,
    gorselId: p.gorselId,
    temelRenk: p.temelRenk,
    url: YELKEN_GORSEL_URL[p.gorselId] || ''
  };
});

const STIL_LISTESI = [
  {
    id: 'gece-okyanus',
    sinif: 'bg-gece-okyanus',
    ad: '1 · Derin Gece Okyanusu',
    etiket: 'Önerilen · Dengeli',
    not: 'Sakin koyu petrol derinlik · sıfır dalga gürültüsü'
  },
  {
    id: 'obsidyen',
    sinif: 'bg-obsidyen',
    ad: '2 · Obsidyen Vitrin & Hale',
    etiket: 'İnci Top İkon Dili',
    not: 'Saf koyu obsidyen + yelken renginde kısık atmosfer halesi'
  },
  {
    id: 'liman-altin',
    sinif: 'bg-liman-altin',
    ad: '3 · Alacakaranlık Pirinç',
    etiket: 'V1 Arayüz Uyumu',
    not: 'Gece petrol su üstünde sıcak antik altın buğusu'
  },
  {
    id: 'pusula',
    sinif: 'bg-pusula',
    ad: '4 · Koyu Deniz & Pusula',
    etiket: 'Amiral Haritası',
    not: 'Derin lacivert üstünde çok silik antik pirinç pusula gülü'
  }
];

const VARS_KAMERA = {
  azimut: 125.0,  // kilitli yatay derece
  egim: 5.0,      // kilitli yükseklik derece
  gorus: 50.0,    // kilitli yakınlık
  hedefY: 22.0    // kilitli dikey hiza
};

const durum = {
  mod: '5x2',
  stil: 'obsidyen',
  yelkenSv: 3,
  cam: { ...VARS_KAMERA }
};

// Her yelken için şeffaf PNG önbelleği (açı değişince yenilenir)
const gemiImg = new Map();
let cekimKirli = new Set();

// Kalıcı küçük offscreen çekim motoru (yalnızca açı değiştiğinde anlık çalışır, boşta %0 GPU)
const W = 720, H = 560;
let R, S, C, gemiMat, gunes;

function sahneHazirla() {
  R = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1);
  R.setSize(W, H, false);
  R.setClearColor(0x000000, 0);
  R.outputColorSpace = THREE.LinearSRGBColorSpace;
  R.toneMapping = THREE.NoToneMapping;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;

  S = new THREE.Scene();

  const hemi = new THREE.HemisphereLight(0xeef6ff, 0x1a3b4c, 0.76 * ESKI_ISIK);
  S.add(hemi);

  const gunesYon = new THREE.Vector3(0.24, 0.88, -0.41).normalize();
  gunes = new THREE.DirectionalLight(0xfff2d8, 0.90 * ESKI_ISIK);
  gunes.position.copy(gunesYon).multiplyScalar(95);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(1024, 1024);
  Object.assign(gunes.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 10, far: 220 });
  gunes.shadow.bias = -0.0004;
  gunes.shadow.normalBias = 0.03;
  S.add(gunes);

  const rim = new THREE.DirectionalLight(0xffd796, 0.34 * ESKI_ISIK);
  rim.position.set(-54, 24, 56);
  S.add(rim);

  const golgeZemin = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.44 })
  );
  golgeZemin.rotation.x = -Math.PI / 2;
  golgeZemin.position.y = 0.35;
  golgeZemin.receiveShadow = true;
  S.add(golgeZemin);

  const kapGrup = new THREE.Group();
  const govde = firkateynGovde('obsidyen:dolgun');
  const arma = firkateynArma('obsidyen:dolgun');
  kapGrup.add(govde, arma.grup);
  gemiMat = firkateynKumasAyir(kapGrup);
  kapGrup.scale.setScalar(1.22);
  S.add(kapGrup);

  C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1200);
  kameraUygula();
}

function kameraYonuHesapla() {
  const az = THREE.MathUtils.degToRad(durum.cam.azimut);
  const eg = THREE.MathUtils.degToRad(durum.cam.egim);
  return new THREE.Vector3(
    Math.sin(az) * Math.cos(eg),
    Math.sin(eg),
    Math.cos(az) * Math.cos(eg)
  ).normalize();
}

function kameraUygula() {
  const dir = kameraYonuHesapla();
  const a = W / H;
  const g = durum.cam.gorus;
  C.left = -g * a / 2;
  C.right = g * a / 2;
  C.top = g / 2;
  C.bottom = -g / 2;
  C.updateProjectionMatrix();

  const hedef = new THREE.Vector3(1.2, durum.cam.hedefY, 0);
  C.position.copy(hedef).addScaledVector(dir, 420);
  C.lookAt(hedef);
}

function tekYelkenCek(y) {
  kameraUygula();
  firkateynGiydir(gemiMat, { gorselId: y.gorselId, temelRenk: y.temelRenk, float: 0.04 });
  R.shadowMap.needsUpdate = true;
  R.render(S, C);
  const url = R.domElement.toDataURL('image/png');
  gemiImg.set(y.sv, url);
  cekimKirli.delete(y.sv);
  return url;
}

function hepsiniKirlet() {
  cekimKirli = new Set(YELKEN_LISTESI.map(y => y.sv));
}

function gorunenleriTazele() {
  if (durum.mod === '2x2') {
    const y = YELKEN_LISTESI.find(k => k.sv === durum.yelkenSv) || YELKEN_LISTESI[2];
    const url = tekYelkenCek(y);
    alanEl.querySelectorAll('.gemi-kap img').forEach(img => { img.src = url; });
  } else {
    for (const y of YELKEN_LISTESI) {
      const url = tekYelkenCek(y);
      const img = alanEl.querySelector(`.gemi-kap img[data-sv="${y.sv}"]`);
      if (img) img.src = url;
    }
  }
}

let rafBekliyor = false;
function canliAciGuncelle() {
  aciUiGuncelle();
  hepsiniKirlet();
  if (rafBekliyor) return;
  rafBekliyor = true;
  requestAnimationFrame(() => {
    rafBekliyor = false;
    gorunenleriTazele();
  });
}

function aciKoduMetni() {
  const { azimut, egim, gorus, hedefY } = durum.cam;
  const d = kameraYonuHesapla();
  return `GEMI_ACI = { azimut: ${azimut.toFixed(1)}, egim: ${egim.toFixed(1)}, gorus: ${gorus.toFixed(1)}, hedefY: ${hedefY.toFixed(1)}, dir: [${d.x.toFixed(3)}, ${d.y.toFixed(3)}, ${d.z.toFixed(3)}] }`;
}

function aciUiGuncelle() {
  const { azimut, egim, gorus, hedefY } = durum.cam;
  el('sl-azimut').value = azimut;
  el('sl-egim').value = egim;
  el('sl-gorus').value = gorus;
  el('sl-hedefY').value = hedefY;
  el('val-azimut').textContent = `${azimut.toFixed(1)}°`;
  el('val-egim').textContent = `${egim.toFixed(1)}°`;
  el('val-gorus').textContent = gorus.toFixed(1);
  el('val-hedefY').textContent = hedefY.toFixed(1);
  el('aci-kod').textContent = aciKoduMetni();
}

function ayazYukle() {
  return new Promise(res => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { ozelYelkenGorseliKaydet(AYAZ_KORSANI.gorselId, img, AYAZ_KORSANI.url); res(); };
    img.onerror = () => res();
    img.src = AYAZ_KORSANI.url;
  });
}

// Fareyle herhangi bir gemi alanından sürükleyip döndürme + tekerlek yakınlaştırma
let surukle = false, surukledi = false, sonX = 0, sonY = 0;

alanEl.addEventListener('pointerdown', e => {
  if (!e.target.closest('.gemi-kap')) return;
  surukle = true;
  surukledi = false;
  sonX = e.clientX;
  sonY = e.clientY;
});

window.addEventListener('pointermove', e => {
  if (!surukle) return;
  const dx = e.clientX - sonX;
  const dy = e.clientY - sonY;
  if (Math.abs(dx) + Math.abs(dy) > 2) surukledi = true;
  sonX = e.clientX;
  sonY = e.clientY;
  let yeniAz = durum.cam.azimut - dx * 0.55;
  while (yeniAz > 180) yeniAz -= 360;
  while (yeniAz < -180) yeniAz += 360;
  durum.cam.azimut = Math.round(yeniAz * 2) / 2;
  durum.cam.egim = Math.round(Math.max(5, Math.min(80, durum.cam.egim + dy * 0.4)) * 2) / 2;
  canliAciGuncelle();
});

window.addEventListener('pointerup', () => {
  surukle = false;
  setTimeout(() => { surukledi = false; }, 0);
});

alanEl.addEventListener('wheel', e => {
  if (!e.target.closest('.gemi-kap')) return;
  e.preventDefault();
  const delta = e.deltaY > 0 ? 2 : -2;
  durum.cam.gorus = Math.round(Math.max(36, Math.min(84, durum.cam.gorus + delta)) * 2) / 2;
  canliAciGuncelle();
}, { passive: false });

// Kaydırıcılar, kopyala ve sıfırla butonları
function aciKontrolleriniBagla() {
  const bagla = (id, key) => {
    el(id).addEventListener('input', e => {
      durum.cam[key] = Number(e.target.value);
      canliAciGuncelle();
    });
  };
  bagla('sl-azimut', 'azimut');
  bagla('sl-egim', 'egim');
  bagla('sl-gorus', 'gorus');
  bagla('sl-hedefY', 'hedefY');

  const kBtn = el('kopyala-btn');
  kBtn.onclick = async () => {
    const metin = aciKoduMetni();
    try {
      await navigator.clipboard.writeText(metin);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = metin;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    kBtn.textContent = '✓ Kopyalandı — Sohbete Yapıştır';
    kBtn.classList.add('ok');
    setTimeout(() => {
      kBtn.textContent = '📋 Açı Kodunu Kopyala';
      kBtn.classList.remove('ok');
    }, 1800);
  };

  el('sifirla-btn').onclick = () => {
    durum.cam = { ...VARS_KAMERA };
    canliAciGuncelle();
  };
}

function dugmeGrubu(id, baslik, liste, aktif, sec) {
  const box = el(id);
  box.replaceChildren();
  const lb = document.createElement('span');
  lb.className = 'etiket';
  lb.textContent = baslik;
  box.appendChild(lb);
  for (const [val, ad] of liste) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = ad;
    if (val === aktif) b.className = 'aktif';
    b.onclick = () => { sec(val); ciz(); };
    box.appendChild(b);
  }
}

function gorselGetir(y) {
  if (!gemiImg.has(y.sv) || cekimKirli.has(y.sv)) {
    return tekYelkenCek(y);
  }
  return gemiImg.get(y.sv);
}

function ciz() {
  dugmeGrubu('mod-grup', 'Görünüm:', [
    ['2x2', '2×2 Stil Kıyasla'],
    ['5x2', '5×2 Tüm 10 Yelken']
  ], durum.mod, v => { durum.mod = v; });

  if (durum.mod === '5x2') {
    dugmeGrubu('stil-grup', 'Arka Plan:', STIL_LISTESI.map(s => [s.id, s.ad]), durum.stil, v => { durum.stil = v; });
    el('yelken-grup').replaceChildren();
  } else {
    el('stil-grup').replaceChildren();
    dugmeGrubu('yelken-grup', 'Test Yelkeni:', [
      [1, 'Sv.1 Beyaz'],
      [2, 'Sv.2 Altın'],
      [3, 'Sv.3 Ayaz'],
      [6, 'Sv.6 Kara Lotus'],
      [8, 'Sv.8 Kızıl'],
      [10, 'Sv.10 Ejderha']
    ], durum.yelkenSv, v => { durum.yelkenSv = v; });
  }

  alanEl.replaceChildren();
  const ySecili = YELKEN_LISTESI.find(y => y.sv === durum.yelkenSv) || YELKEN_LISTESI[2];

  if (durum.mod === '2x2') {
    const imgUrl = gorselGetir(ySecili);
    const grid = document.createElement('div');
    grid.className = 'izgara-2x2';

    for (const s of STIL_LISTESI) {
      const kart = document.createElement('div');
      kart.className = `kart ${s.sinif}${durum.stil === s.id ? ' secili' : ''}`;
      kart.style.setProperty('--renk', ySecili.rozet);
      kart.innerHTML = `
        <div class="kart-ust">
          <div class="rozet"><span class="nokta"></span><span>${s.ad}</span></div>
          <div class="kart-aks">
            <button type="button" class="filo-btn">5×2 Tüm Seride Gör →</button>
            ${ySecili.url ? `<img class="mini-ikon" src="${ySecili.url}" alt="${ySecili.kisa}">` : ''}
          </div>
        </div>
        <div class="gemi-kap" title="Fareyle sürükle: açıyı ayarla · Tekerlek: yakınlaştır">
          <img data-sv="${ySecili.sv}" src="${imgUrl}" alt="${ySecili.kisa}">
        </div>
        <div class="kart-alt">
          <b>${s.etiket}</b>
          <span>${s.not}</span>
        </div>
      `;
      kart.onclick = () => {
        if (surukledi) return;
        durum.stil = s.id;
        ciz();
      };
      kart.querySelector('.filo-btn').onclick = e => {
        e.stopPropagation();
        durum.stil = s.id;
        durum.mod = '5x2';
        ciz();
      };
      grid.appendChild(kart);
    }
    alanEl.appendChild(grid);
    durumEl.textContent = `Aktif test: Sv.${ySecili.sv} ${ySecili.kisa} · Sürükleyip açıyı kilitle`;
  } else {
    const stilObj = STIL_LISTESI.find(s => s.id === durum.stil) || STIL_LISTESI[0];
    const grid = document.createElement('div');
    grid.className = 'izgara-5x2';

    for (const y of YELKEN_LISTESI) {
      const imgUrl = gorselGetir(y);
      const kart = document.createElement('div');
      kart.className = `kart ${stilObj.sinif}${durum.yelkenSv === y.sv ? ' secili' : ''}`;
      kart.style.setProperty('--renk', y.rozet);
      kart.innerHTML = `
        <div class="kart-ust">
          <div class="rozet"><span class="nokta"></span><span>${y.sv}. Seviye</span></div>
          ${y.url ? `<img class="mini-ikon" src="${y.url}" alt="${y.kisa}">` : ''}
        </div>
        <div class="gemi-kap" title="Fareyle sürükle: açıyı ayarla · Tekerlek: yakınlaştır">
          <img data-sv="${y.sv}" src="${imgUrl}" alt="${y.kisa}">
        </div>
        <div class="kart-alt">
          <b>${y.kisa}</b>
          <span>${y.not}</span>
        </div>
      `;
      kart.onclick = () => {
        if (surukledi) return;
        durum.yelkenSv = y.sv;
        ciz();
      };
      grid.appendChild(kart);
    }
    alanEl.appendChild(grid);
    durumEl.textContent = `5×2 Seri Testi · ${stilObj.ad}`;
  }
}

aciKontrolleriniBagla();
Promise.all([
  ayazYukle(),
  new Promise(res => yelkenGorselleriHazir(res))
]).then(() => {
  sahneHazirla();
  hepsiniKirlet();
  aciUiGuncelle();
  ciz();
});
