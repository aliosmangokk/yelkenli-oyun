// Elit Yelkenler — Yeni Kilitli 1→10 Sıra + Seviyesiz Başlangıç (Büyük Fırkateyn · Yıpranmış Beyaz) + 4 Yeni Sv.5 Buz Seçeneği
// Ana oyuna dokunmadan gerçek 3D Büyük Fırkateyn + deniz üstünde tüm dizilimi ve 4 Sv.5 buz tasarımını kıyaslar.
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import {
  yelkenGorselleriHazir, YELKEN_GORSEL_URL, ozelYelkenGorseliKaydet
} from './render/gemi.js';
import {
  firkateynGovde, firkateynArma, firkateynKumasAyir, firkateynGiydir
} from './render/buyukFirkateyn.js';
import { flamaDalga } from './render/buyukFirkateynArma.js';
import { OZEL_YELKEN_PAKETLERI } from './envanter.js';

const el = id => document.getElementById(id);
const kap = el('sahne'), katmanEl = el('katman'), tekBilgiEl = el('tek-bilgi');
const seritEl = el('serit'), ozetEl = el('palet-ozet'), svSecEl = el('sv-secici');

const PAKET_HARITA = Object.fromEntries(OZEL_YELKEN_PAKETLERI.map(p => [p.id, p]));

// ---- 4 Yeni Sv.5 Buz / Açık Mavi Seçeneği ----
const BUZ_SECENEKLER = {
  buz1: {
    id: 'sv5_buz_1', gorselId: 'sv5_buz_1',
    url: '/yelken-onizleme/sv5_buz_1.webp',
    ad: 'Buzul Pusula', kisa: 'Buz 1 · Pusula',
    temelRenk: '#6eb8db', rozet: '#84e4ff',
    not: 'Açık buzul mavisi · gümüş kristal pusula'
  },
  buz2: {
    id: 'sv5_buz_2', gorselId: 'sv5_buz_2',
    url: '/yelken-onizleme/sv5_buz_2.webp',
    ad: 'Ayaz Üçlü Mızrak', kisa: 'Buz 2 · Mızrak',
    temelRenk: '#7acae2', rozet: '#8ef0ff',
    not: 'Şeritli buz-turkuaz · dalgalı üçlü mızrak'
  },
  buz3: {
    id: 'sv5_buz_3', gorselId: 'sv5_buz_3',
    url: '/yelken-onizleme/sv5_buz_3.webp',
    ad: 'Ayaz Korsanı', kisa: 'Buz 3 · Korsan',
    temelRenk: '#68b6dc', rozet: '#78dcff',
    not: 'Buzul mavisi · buz kurukafa & kristal kılıçlar'
  },
  buz4: {
    id: 'sv5_buz_4', gorselId: 'sv5_buz_4',
    url: '/yelken-onizleme/sv5_buz_4.webp',
    ad: 'Kuzey Kanadı', kisa: 'Buz 4 · Kanat',
    temelRenk: '#9ad6ee', rozet: '#b6f0ff',
    not: 'Parlak inci-buz mavisi · kanatlı kristal çapa'
  }
};

// Başlangıç (Seviyesiz Büyük Fırkateyn · sabit Yıpranmış 0.44 Beyaz Pamuk)
const BASLANGIC_YELKEN = {
  sv: 0,
  id: 'ana_elit_1',
  ad: 'Büyük Fırkateyn',
  kisaAd: 'Büyük Fırkateyn',
  gorselId: 'ana_elit_1',
  temelRenk: '#dde4ea',
  rozet: '#d4dce6',
  his: 'Başlangıç · Yıpranmış (0.44)',
  sabitFloat: 0.44
};

const YELKEN_NOT = {
  ana_elit_1:    { kisa: 'Beyaz Pamuk',      not: 'Beyaz · halatlı çapa',    rozet: '#dce6f2' },
  elit_sv2:      { kisa: 'Altın Çapa',       not: 'Kahve · düz sade çapa',   rozet: '#d4a362' },
  zumrut_kraken: { kisa: 'Zümrüt Kraken',    not: 'Zümrüt · altın pusula',   rozet: '#52e8a4' },
  elit_gemi:     { kisa: 'Elit Sancak',      not: 'Lacivert · gümüş çapa',   rozet: '#7eb6ff' },
  kara_lotus:    { kisa: 'Kara Lotus',       not: 'Lüks siyah · gümüş ışık', rozet: '#dce6f5' },
  elit_sv6:      { kisa: 'Kafatası Kraken',  not: 'Siyah · dev altın kafa',  rozet: '#ffd864' },
  elit_sv10:     { kisa: 'Kızıl Korsan',     not: 'Bordo · altın kılıç',     rozet: '#ff6666' },
  elit_sv8:      { kisa: 'Zehirli Calico',   not: 'Alevli neon kraken',      rozet: '#9cff58' },
  elit_sv7:      { kisa: 'Taçlı Ejderha',    not: 'Bordo · barok altın taç', rozet: '#ff4e6a' }
};

// Kullanıcının kilitlediği son 1→10 sıra:
// 0 (Seviyesiz): Büyük Fırkateyn (Yıpranmış Beyaz Pamuk · 0.44)
// 1: Beyaz Pamuk | 2: Altın Çapa | 3: Ayaz Korsanı (Buz 3) | 4: Zümrüt Kraken | 5: Elit Sancak
// 6: Kara Lotus | 7: Kafatası Kraken | 8: Kızıl Korsan | 9: Zehirli Calico | 10: Taçlı Ejderha
const VARSAYILAN_SIRA = [
  'ana_elit_1', 'elit_sv2', 'SV5_BUZ', 'zumrut_kraken', 'elit_gemi',
  'kara_lotus', 'elit_sv6', 'elit_sv10', 'elit_sv8', 'elit_sv7'
];
let aktifSira = [...VARSAYILAN_SIRA];

function buzGorselleriYukle() {
  return Promise.all(Object.values(BUZ_SECENEKLER).map(b => new Promise(res => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { ozelYelkenGorseliKaydet(b.gorselId, img, b.url); res(); };
    img.onerror = () => res();
    img.src = b.url;
  })));
}

// ---- Durum ----
const qs = new URLSearchParams(location.search);
const durum = {
  buz: qs.get('buz') || 'buz3',        // 'buz1' | 'buz2' | 'buz3' | 'buz4'
  mod: qs.get('mod') || 'filo',        // 'filo' (5x2 1→10) | 'kiyas' (2x2 4 Buz) | 'tek' (360°)
  aci: qs.get('aci') || 'oyun',        // 'oyun' | 'yan' | 'capraz' | 'don'
  flt: Number(qs.get('flt') ?? 0.04),
  seciliSv: Number(qs.get('sv') ?? 3), // 0 = Başlangıç, 1..10 = Elit Seviye
  tur: false
};

function seviyeleriAl() {
  const b = BUZ_SECENEKLER[durum.buz];
  return aktifSira.map((id, i) => {
    if (id === 'SV5_BUZ') {
      return {
        sv: i + 1,
        id: b.id,
        ad: b.ad,
        kisaAd: b.ad,
        gorselId: b.gorselId,
        temelRenk: b.temelRenk,
        rozet: b.rozet,
        his: `YENİ · ${b.not}`,
        yeniMi: true
      };
    }
    const p = PAKET_HARITA[id];
    const m = YELKEN_NOT[id] || { kisa: p.kisaAd, not: '', rozet: p.renkKod };
    return {
      sv: i + 1,
      id: p.id,
      ad: p.ad,
      kisaAd: m.kisa,
      gorselId: p.gorselId,
      temelRenk: p.temelRenk,
      rozet: m.rozet,
      his: m.not
    };
  });
}

// ---- 3D Sahne, Deniz ve 10 Gemi ----
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = denizKur(o.S);

function gemiOlustur() {
  const kapGrup = new THREE.Group();
  const govde = firkateynGovde('obsidyen:dolgun');
  const arma = firkateynArma('obsidyen:dolgun');
  kapGrup.add(govde, arma.grup);
  const mat = firkateynKumasAyir(kapGrup);
  kapGrup.scale.setScalar(1.22);
  return { kap: kapGrup, mat, bayrakG: arma.bayrakG };
}

const slotGemiler = Array.from({ length: 10 }, () => {
  const g = gemiOlustur();
  o.S.add(g.kap);
  return g;
});

function gorselUrlAl(s) {
  return YELKEN_GORSEL_URL[s.gorselId] || '';
}

function gemiyeSeviyeGiydir(gemi, s) {
  if (!gemi || !s) return;
  firkateynGiydir(gemi.mat, {
    gorselId: s.gorselId,
    temelRenk: s.temelRenk,
    float: s.sabitFloat != null ? s.sabitFloat : durum.flt
  });
}

function sahneYelkenleriniGuncelle() {
  const liste = seviyeleriAl();
  if (durum.mod === 'filo') {
    liste.forEach((s, i) => gemiyeSeviyeGiydir(slotGemiler[i], s));
  } else if (durum.mod === 'kiyas') {
    ['buz1', 'buz2', 'buz3', 'buz4'].forEach((bk, i) => {
      const b = BUZ_SECENEKLER[bk];
      gemiyeSeviyeGiydir(slotGemiler[i], { gorselId: b.gorselId, temelRenk: b.temelRenk });
    });
  } else {
    const s = durum.seciliSv === 0 ? BASLANGIC_YELKEN : liste[durum.seciliSv - 1];
    gemiyeSeviyeGiydir(slotGemiler[0], s);
  }
}

// ---- Kamera ----
const KAMERALAR = {
  oyun:   { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(2.0, 14.0, 0), gorus: 68 },
  yan:    { dir: new THREE.Vector3(.06, .16, .98).normalize(), hedef: new THREE.Vector3(2.0, 18.0, 0), gorus: 56 },
  capraz: { dir: new THREE.Vector3(.58, .32, .75).normalize(), hedef: new THREE.Vector3(2.4, 16.5, 0), gorus: 58 },
  don:    { dir: new THREE.Vector3(.52, .34, .78).normalize(), hedef: new THREE.Vector3(2.0, 16.0, 0), gorus: 60 }
};

let azimut = 0, egim = .3, gorus = 68, hedef = new THREE.Vector3(2.0, 14.0, 0);
let surukle = false, sonX = 0, sonY = 0, manuel = false;

function kameraSec(ad) {
  manuel = false;
  const k = KAMERALAR[ad] || KAMERALAR.oyun;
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
  egim = Math.max(.04, Math.min(1.42, egim + (e.clientY - sonY) * .006));
  sonX = e.clientX; sonY = e.clientY;
});
kap.addEventListener('wheel', e => {
  e.preventDefault();
  gorus = Math.max(24, Math.min(165, gorus * (e.deltaY > 0 ? 1.09 : .92)));
}, { passive: false });

// ---- 0→10 Otomatik Tur ----
let turZamanlayici = null;
function turDurdur() {
  durum.tur = false;
  if (turZamanlayici) { clearInterval(turZamanlayici); turZamanlayici = null; }
}
function turAcKapa() {
  if (durum.tur) {
    turDurdur();
  } else {
    durum.tur = true;
    durum.mod = 'tek';
    durum.seciliSv = 0;
    turZamanlayici = setInterval(() => {
      durum.seciliSv = (durum.seciliSv + 1) % 11;
      uiGuncelle();
    }, 1200);
  }
  uiGuncelle();
}

function yerDegistir(idx, yon) {
  const hedefIdx = idx + yon;
  if (hedefIdx < 0 || hedefIdx >= 10) return;
  [aktifSira[idx], aktifSira[hedefIdx]] = [aktifSira[hedefIdx], aktifSira[idx]];
  durum.seciliSv = hedefIdx + 1;
  uiGuncelle();
}

// ---- UI ----
function dugmeGrubu(id, baslik, liste, aktifVal, tikla, sinifFn) {
  const box = el(id);
  box.replaceChildren();
  const lb = document.createElement('span'); lb.className = 'etiket'; lb.textContent = baslik; box.appendChild(lb);
  for (const [val, ad] of liste) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = ad;
    const ek = sinifFn ? sinifFn(val) : '';
    b.className = `${ek} ${aktifVal === val ? 'aktif' : ''}`.trim();
    b.onclick = () => { tikla(val); uiGuncelle(); };
    box.appendChild(b);
  }
}

function katmanGuncelle() {
  katmanEl.replaceChildren();
  katmanEl.className = durum.mod;

  if (durum.mod === 'filo') {
    seviyeleriAl().forEach(s => {
      const h = document.createElement('div');
      h.className = `hucre${durum.seciliSv === s.sv ? ' secili' : ''}`;
      h.style.setProperty('--renk', s.rozet);
      const url = gorselUrlAl(s);
      const etiket = s.yeniMi ? `Sv.${s.sv} · YENİ ❄` : `Sv.${s.sv}`;
      h.innerHTML = `
        <div class="hucre-ust">
          <div class="rozet" title="Tek gemide incele">
            <span class="nokta"></span>
            <span>${etiket}</span>
          </div>
          ${url ? `<img class="kart-kucuk-img" src="${url}" alt="${s.ad}" title="${s.ad}">` : ''}
        </div>
        <div class="hucre-alt">
          <b>${s.kisaAd}</b>
          <span class="hiss">${s.his}</span>
        </div>`;
      const ac = () => { turDurdur(); durum.seciliSv = s.sv; durum.mod = 'tek'; uiGuncelle(); };
      h.querySelector('.rozet').onclick = ac;
      const img = h.querySelector('.kart-kucuk-img');
      if (img) img.onclick = ac;
      katmanEl.appendChild(h);
    });
  } else if (durum.mod === 'kiyas') {
    for (const bk of ['buz1', 'buz2', 'buz3', 'buz4']) {
      const b = BUZ_SECENEKLER[bk];
      const h = document.createElement('div');
      h.className = `hucre${durum.buz === bk ? ' secili' : ''}`;
      h.style.setProperty('--renk', b.rozet);
      h.innerHTML = `
        <div class="hucre-ust">
          <div class="rozet" title="Bu tasarımı Sv.5 olarak seç ve 1→10 sıraya dön">
            <span class="nokta"></span>
            <span>${b.kisa} · Sv.5 Seç →</span>
          </div>
          <img class="kart-kucuk-img" src="${b.url}" alt="${b.ad}" style="width:62px;height:62px">
        </div>
        <div class="hucre-alt">
          <b>${b.ad}</b>
          <span class="hiss">${b.not}</span>
        </div>`;
      const sec = () => { durum.buz = bk; durum.seciliSv = 5; durum.mod = 'filo'; uiGuncelle(); };
      h.querySelector('.rozet').onclick = sec;
      h.querySelector('.kart-kucuk-img').onclick = sec;
      katmanEl.appendChild(h);
    }
  }
}

function tekBilgiGuncelle() {
  if (durum.mod !== 'tek') {
    tekBilgiEl.classList.remove('acik');
    return;
  }
  const liste = seviyeleriAl();
  const s = durum.seciliSv === 0 ? BASLANGIC_YELKEN : liste[durum.seciliSv - 1];
  tekBilgiEl.style.setProperty('--renk', s.rozet);
  tekBilgiEl.classList.add('acik');
  const url = gorselUrlAl(s);
  const baslik = s.sv === 0 ? 'Başlangıç (Seviyesiz) · Büyük Fırkateyn' : `Sv.${s.sv} · ${s.kisaAd}`;
  tekBilgiEl.innerHTML = `
    ${url ? `<img src="${url}" alt="${s.ad}">` : ''}
    <div>
      <h2>${baslik}</h2>
      <p><b>${s.his}</b></p>
      <div class="meta">Sürükle: 360° döndür · Tekerlek: yakınlaştır · Alttan seviye seç</div>
    </div>`;
}

function seritGuncelle() {
  seritEl.replaceChildren();

  // 0 · Başlangıç (Seviyesiz Büyük Fırkateyn · Yıpranmış Beyaz)
  const b0 = document.createElement('div');
  b0.className = `sv-kart baslangic${durum.seciliSv === 0 ? ' secili' : ''}`;
  b0.style.setProperty('--renk', BASLANGIC_YELKEN.rozet);
  const url0 = gorselUrlAl(BASLANGIC_YELKEN);
  b0.innerHTML = `
    <div class="sv-no"><span>BAŞLANGIÇ</span><span>0</span></div>
    <div class="sv-bar"></div>
    ${url0 ? `<img src="${url0}" alt="Büyük Fırkateyn" style="filter:sepia(.25) brightness(.86)" draggable="false">` : ''}
    <div class="sv-ad">Büyük Fırkateyn</div>
    <div class="sv-alt">Yıpranmış Beyaz</div>`;
  b0.onclick = () => {
    turDurdur();
    durum.seciliSv = 0;
    durum.mod = 'tek';
    uiGuncelle();
  };
  seritEl.appendChild(b0);

  // 1..10 Elit Yelkenler
  const liste = seviyeleriAl();
  liste.forEach((s, idx) => {
    const k = document.createElement('div');
    k.className = `sv-kart${durum.seciliSv === s.sv ? ' secili' : ''}`;
    k.style.setProperty('--renk', s.rozet);
    const url = gorselUrlAl(s);
    k.innerHTML = `
      <div class="sv-no"><span>SV.${s.sv}</span><span>${s.yeniMi ? '❄' : ''}</span></div>
      <div class="sv-bar"></div>
      ${url ? `<img src="${url}" alt="${s.ad}" draggable="false">` : ''}
      <div class="sv-ad">${s.kisaAd}</div>
      <div class="sv-oklar">
        <button type="button" class="sv-ok" data-yon="-1" ${idx === 0 ? 'disabled' : ''} title="Sola kaydır">◀</button>
        <button type="button" class="sv-ok" data-yon="1" ${idx === 9 ? 'disabled' : ''} title="Sağa kaydır">▶</button>
      </div>`;
    k.onclick = e => {
      const btn = e.target.closest('.sv-ok');
      if (btn) {
        e.stopPropagation();
        yerDegistir(idx, Number(btn.dataset.yon));
        return;
      }
      turDurdur();
      durum.seciliSv = s.sv;
      if (durum.mod === 'filo') durum.mod = 'tek';
      uiGuncelle();
    };
    seritEl.appendChild(k);
  });
}

function uiGuncelle() {
  dugmeGrubu('palet', 'Sv.5 Buz:', [
    ['buz1', '❄ 1 · Pusula'],
    ['buz2', '❄ 2 · Mızrak'],
    ['buz3', '❄ 3 · Korsan'],
    ['buz4', '❄ 4 · Kanat']
  ], durum.buz, v => { durum.buz = v; });

  dugmeGrubu('mod', 'Görünüm:', [
    ['filo', '5×2 Yeni 1→10'],
    ['kiyas', '2×2 Sv.5 Buz Kıyas'],
    ['tek', 'Tek Gemi 360°']
  ], durum.mod, v => { if (v !== 'tek') turDurdur(); durum.mod = v; });

  dugmeGrubu('aci', 'Kamera:', [
    ['oyun', 'Oyun 55°'],
    ['yan', 'Yan Profil'],
    ['capraz', 'Ön Çapraz'],
    ['don', '360° Dönüş']
  ], durum.aci, v => { durum.aci = v; kameraSec(v); });

  dugmeGrubu('flt', 'Float:', [
    [0.04, 'Yeni Çıkmış'],
    [0.22, 'Tuz Görmüş'],
    [0.44, 'Yıpranmış']
  ], durum.flt, v => { durum.flt = v; });

  const parBox = el('parilti');
  parBox.replaceChildren();
  const sfBtn = document.createElement('button');
  sfBtn.type = 'button';
  sfBtn.textContent = '↺ Sırayı Sıfırla';
  sfBtn.onclick = () => { aktifSira = [...VARSAYILAN_SIRA]; uiGuncelle(); };
  parBox.appendChild(sfBtn);

  const turBox = el('tur-kutu');
  turBox.replaceChildren();
  const tb = document.createElement('button');
  tb.type = 'button';
  tb.className = `tur${durum.tur ? ' aktif' : ''}`;
  tb.textContent = durum.tur ? '⏹ Turu Durdur' : '▶ 0→10 Tur Oynat';
  tb.onclick = turAcKapa;
  turBox.appendChild(tb);

  const b = BUZ_SECENEKLER[durum.buz];
  ozetEl.innerHTML = durum.mod === 'kiyas'
    ? `<b>Sv.5 Buz Seçenekleri (2×2 Kıyas):</b> Beğendiğin buz yelkenine tıkla → 1→10 dizilime yerleşsin.`
    : `<b>Yeni Sıra (0: Büyük Fırkateyn Yıpranmış Beyaz → 1–10):</b> Aktif Sv.5 = <b>${b.ad}</b> (${b.not}). 2×2 Kıyas butonuyla 4 buz seçeneğini büyükçe yan yana görebilirsin.`;

  svSecEl.classList.remove('acik');
  sahneYelkenleriniGuncelle();
  katmanGuncelle();
  tekBilgiGuncelle();
  seritGuncelle();
}

kameraSec(durum.aci);
Promise.all([
  buzGorselleriYukle(),
  new Promise(res => yelkenGorselleriHazir(res))
]).then(() => uiGuncelle());

// ---- Render Döngüsü ----
let son = performance.now(), T = 0, sonBoyut = '';

function slotCiz(slotIdx, vx, vy, vw, vh, gorusCarpan = 1.0) {
  for (let i = 0; i < slotGemiler.length; i++) slotGemiler[i].kap.visible = (i === slotIdx);
  const a = Math.max(1, vw) / Math.max(1, vh);
  const gEf = gorus * gorusCarpan;
  o.C.top = gEf / 2; o.C.bottom = -gEf / 2;
  o.C.left = -gEf * a / 2; o.C.right = gEf * a / 2;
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

  const dalga = durum.aci === 'yan' ? .14 : .28;
  for (let i = 0; i < slotGemiler.length; i++) {
    const g = slotGemiler[i];
    const faz = i * .55;
    g.kap.position.y = Math.sin(T * 1.4 + faz) * .10 * dalga;
    g.kap.rotation.x = Math.sin(T * 1.1 + faz) * .012 * dalga;
    g.kap.rotation.z = Math.cos(T * 1.5 + faz) * .007 * dalga;
    if (g.bayrakG) flamaDalga(g.bayrakG, T + faz);
  }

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

  if (durum.mod === 'filo') {
    o.R.setScissorTest(true);
    const cols = W <= 820 ? 2 : 5;
    const rows = W <= 820 ? 5 : 2;
    const cw = Math.floor(W / cols), ch = Math.floor(H / rows);
    for (let i = 0; i < 10; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const vx = col * cw;
      const vw = col === cols - 1 ? W - vx : cw;
      const vy = row === rows - 1 ? 0 : H - (row + 1) * ch;
      const vh = row === rows - 1 ? H - row * ch : ch;
      slotCiz(i, vx, vy, vw, vh, 0.86);
    }
    o.R.setScissorTest(false);
    o.R.setViewport(0, 0, W, H);
  } else if (durum.mod === 'kiyas') {
    o.R.setScissorTest(true);
    const hw = Math.floor(W / 2), hh = Math.floor(H / 2);
    slotCiz(0, 0, H - hh, hw, hh, 0.96);
    slotCiz(1, hw, H - hh, W - hw, hh, 0.96);
    slotCiz(2, 0, 0, hw, H - hh, 0.96);
    slotCiz(3, hw, 0, W - hw, H - hh, 0.96);
    o.R.setScissorTest(false);
    o.R.setViewport(0, 0, W, H);
  } else {
    o.R.setScissorTest(false);
    o.R.setViewport(0, 0, W, H);
    for (let i = 0; i < slotGemiler.length; i++) slotGemiler[i].kap.visible = (i === 0);
    const a = Math.max(1, W) / Math.max(1, H);
    o.C.top = gorus / 2; o.C.bottom = -gorus / 2;
    o.C.left = -gorus * a / 2; o.C.right = gorus * a / 2;
    o.C.updateProjectionMatrix();
    o.ciz();
  }

  requestAnimationFrame(ciz);
});
