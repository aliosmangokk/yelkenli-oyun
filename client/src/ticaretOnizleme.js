// Kervan Loncası & Sıfır-Yük Tek Tip Sarı-Açık Ahşap Kargo Küpü — Fırtına Güvertesi Önizlemesi
// · Kutu: 12 üçgenli tek BoxGeometry + tek 128×128 CanvasTexture (MeshLambertMaterial, gölgesiz, normal/ORM yok = sıfır FPS maliyeti!)
// · Boyut: eski sandığın %50 büyütülmüş küp formu (2.05m küp)
// · Düşüş: batışta %40 ziyan, kalan %60 yük denizde EN FAZLA 2–3 adet büyük sarı-açık ahşap küp paketine bölünür!
import './render/renkYonetimi.js';
import * as THREE from 'three';
import { sahneKur, KAMERA_YON, KAMERA_DONUS } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { firkateynGovde, firkateynArma, firkateynDokuHazir } from './render/buyukFirkateyn.js';
import { ruzgarGovde, ruzgarArma, ruzgarDokuHazir } from './render/celikRuzgar.js';
import { ALTIN_SVG, INCI_SVG } from './paraIkon.js';
import { dalga } from '../../shared/sim.js';

const el = id => document.getElementById(id);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const GEMILER = [
  { id: 'korvet', ad: 'Hızlı Korvet', kisa: 'Korvet', slot: 4, can: 600, tip: 'ilkuc', kalip: 'korvet', olcek: 1.0, suY: -0.15, kargoNokta: [[-1.1, 0], [3.1, 0]] },
  { id: 'kalyon', ad: 'Savaş Kalyonu', kisa: 'Kalyon', slot: 7, can: 950, tip: 'ilkuc', kalip: 'kalyon', olcek: 1.12, suY: -0.20, kargoNokta: [[0.9, 0], [-4.4, 0], [3.1, 0]] },
  { id: 'firkateyn', ad: 'Fırkateyn', kisa: 'Fırkateyn', slot: 11, can: 1500, tip: 'ilkuc', kalip: 'firkateyn', olcek: 1.18, suY: -0.24, kargoNokta: [[2.4, 0], [-3.4, 0], [4.1, 0]] },
  { id: 'buyuk_firkateyn', ad: 'Büyük Fırkateyn', kisa: 'Büyük Fırk.', slot: 16, can: 2250, tip: 'bf', kalip: 'obsidyen:dolgun', olcek: 1.24, suY: -0.26, kargoNokta: [[2.6, 0], [-4.8, 0], [0.8, 1.35]] },
  { id: 'ozel_koleksiyon', ad: 'Özel Koleksiyon · Yacumama', kisa: 'Özel Gemi', slot: 16, can: 2250, tip: 'ruzgar', kalip: 'kizil:yesim', olcek: 1.16, suY: -0.22, kargoNokta: [[2.4, 0], [-4.2, 0], [0.9, 1.2]] }
];

const ITIBAR_KADEMELER = [
  { sv: 1, ad: 'Çırak Tüccar', bonus: 0 },
  { sv: 2, ad: 'Kıyı Kaptanı', bonus: 5 },
  { sv: 3, ad: 'Kervan Ustası', bonus: 10 },
  { sv: 4, ad: 'Deniz Tekeli', bonus: 17 },
  { sv: 5, ad: 'İmparatorluk Armatörü', bonus: 25 }
];

const DURAKLAR = [
  {
    id: 'map3', kademe: 1, ad: 'Santorini', tamAd: 'Santorini Kervan Loncası',
    adaUrl: '/atolye_haritalar/map3/santorini_03_zeytin_koyu.webp',
    teklifler: [
      { id: 's_dusuk', risk: 'dusuk', riskAd: 'Düşük Risk', mal: 'Ege Zeytinyağı', hedef: 'Zeytinlik Köyü İskelesi', sure: '~1 dk · Yakın İskele', bazKar: 0.20, itibar: 6 },
      { id: 's_orta', risk: 'orta', riskAd: 'Orta Risk', mal: 'Santorini Şarabı', hedef: 'Venedik Deniz Hisarı İskelesi', sure: '~1.5 dk · Ateş Hattı', bazKar: 0.42, itibar: 16 },
      { id: 's_yuksek', risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'İşlenmiş Mermer', hedef: 'Buz Geçidi → Donmuş Kuzey', sure: '~3 dk · Haritalar Arası', bazKar: 0.75, itibar: 38 }
    ]
  },
  {
    id: 'map2', kademe: 2, ad: 'Donmuş Kuzey', tamAd: 'Buzul Kraliyet Kervan Loncası',
    adaUrl: '/map2/ada5_kis_pazari.webp',
    teklifler: [
      { id: 'k_dusuk', risk: 'dusuk', riskAd: 'Düşük Risk', mal: 'Buzul Kerestesi', hedef: 'Gözcü Balıkçı Koyu İskelesi', sure: '~1 dk · Yakın İskele', bazKar: 0.20, itibar: 6 },
      { id: 'k_orta', risk: 'orta', riskAd: 'Orta Risk', mal: 'Balina Yağı', hedef: 'Karlı Kış Pazarı İskelesi', sure: '~1.5 dk · Korumasız Kuşak', bazKar: 0.42, itibar: 16 },
      { id: 'k_yuksek', risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Kuzey Kürkü', hedef: 'Güney Geçidi → Unutulmuşlar', sure: '~3 dk · Haritalar Arası', bazKar: 0.75, itibar: 38 }
    ]
  },
  {
    id: 'map1', kademe: 3, ad: 'Unutulmuşlar', tamAd: 'Başkent Kervan Loncası',
    adaUrl: '/unutulmuslar/flow4k/flow_08.webp',
    teklifler: [
      { id: 'u_dusuk', risk: 'dusuk', riskAd: 'Düşük Risk', mal: 'El Dorado Kakaosu', hedef: 'Obsidyen Boğaz İskelesi', sure: '~1 dk · Yakın İskele', bazKar: 0.20, itibar: 6 },
      { id: 'u_orta', risk: 'orta', riskAd: 'Orta Risk', mal: 'Ham Obsidyen', hedef: 'Lotus & Şelale İskelesi', sure: '~2 dk · Korsan Hattı', bazKar: 0.42, itibar: 16 },
      { id: 'u_yuksek', risk: 'yuksek', riskAd: 'Yüksek Risk', mal: 'Aztek Baharatı', hedef: 'Adalar Geçidi → Santorini', sure: '~3.5 dk · 2 Durak Mesafe', bazKar: 0.95, itibar: 38 }
    ]
  }
];

const PAZAR_MOD = {
  kitlik: { ad: 'Kıtlık', carpan: 1.35, sinif: 'kitlik' },
  dengeli: { ad: 'Dengeli', carpan: 1.00, sinif: '' },
  doygun: { ad: 'Doygun', carpan: 0.70, sinif: 'doygun' }
};

const durum = {
  gorunum: 'liman', // 'liman' | 'deniz'
  durakIdx: 0,
  gemiIdx: 3,       // Büyük Fırkateyn
  itibarIdx: 2,     // Kervan Ustası (+%10)
  teklifIdx: 2,     // Yüksek Risk
  pazar: 'dengeli',
  yuk: 16,
  koruma: 'altin',
  kameraMod: 'kargo',
  senaryo: 'hiz',
  guverteKupAcik: true
};

// ==================== EKONOMİ & MAX 2–3 KUTU DÜŞÜŞ FORMÜLÜ ====================
const slotSermaye = k => 350 + (k - 1) * 150;
const hizHesapla = (dolu, max) => {
  const r = max > 0 ? Math.max(0, Math.min(1, dolu / max)) : 0;
  const yavaslama = dolu <= 0 ? 0 : Math.min(50, Math.round(50 * Math.pow(r, 1.12)));
  return { yavaslama, hiz: +(28.50 * (1 - yavaslama / 100)).toFixed(2), oran: r };
};

// Batışta %40 ziyan, kalan %60 yük denizde EN FAZLA 2–3 adet büyük sarı-açık ahşap küpe bölünür!
function batisPaketleriHesapla(dolu) {
  const ziyan = dolu <= 0 ? 0 : Math.max(1, Math.round(dolu * 0.40));
  const sacilan = Math.max(0, dolu - ziyan);
  if (sacilan <= 0) return { ziyan, sacilan: 0, kutuSayi: 0, paketler: [] };
  const kutuSayi = sacilan === 1 ? 1 : sacilan <= 5 ? 2 : 3; // Max 2–3 kutu!
  const paketler = [];
  let kalan = sacilan;
  for (let i = 0; i < kutuSayi; i++) {
    const pay = Math.ceil(kalan / (kutuSayi - i));
    paketler.push(pay);
    kalan -= pay;
  }
  return { ziyan, sacilan, kutuSayi, paketler };
}

const korumaHesapla = (sermaye, dolu, risk) => ({
  gemiAdet: dolu >= 8 ? 2 : 1,
  altin: Math.round(sermaye * (risk === 'dusuk' ? 0.12 : risk === 'orta' ? 0.18 : 0.25)),
  inci: Math.max(5, Math.round((3 + dolu * 1.1) * (risk === 'dusuk' ? 0.80 : risk === 'orta' ? 1.25 : 1.75)))
});

function hesapla() {
  const durak = DURAKLAR[durum.durakIdx];
  const gemi = GEMILER[durum.gemiIdx];
  const itibar = ITIBAR_KADEMELER[durum.itibarIdx];
  const teklif = durak.teklifler[durum.teklifIdx];
  const pazar = PAZAR_MOD[durum.pazar];
  const dolu = Math.max(1, Math.min(gemi.slot, durum.yuk));
  const birim = slotSermaye(durak.kademe);
  const sermaye = dolu * birim;
  const brutKar = Math.round(sermaye * teklif.bazKar * pazar.carpan * (1 + itibar.bonus / 100));
  const koruma = korumaHesapla(sermaye, dolu, teklif.risk);
  const korumaAltin = durum.koruma === 'altin' ? koruma.altin : 0;
  const korumaInci = durum.koruma === 'inci' ? koruma.inci : 0;
  return {
    durak, gemi, itibar, teklif, pazar, dolu, birim, sermaye, brutKar,
    koruma, korumaAltin, korumaInci, netKar: brutKar - korumaAltin,
    hiz: hizHesapla(dolu, gemi.slot), batis: batisPaketleriHesapla(dolu)
  };
}

const paraHTML = (tutar, para = 'altin', isaret = '') => {
  const s = Math.round(Number(tutar) || 0).toLocaleString('tr-TR');
  const tur = para === 'inci' ? 'inci' : 'altin';
  return `<span class="para-deger ${tur}"><span class="para-ik ${tur}">${tur === 'inci' ? INCI_SVG : ALTIN_SVG}</span><span>${isaret}${s}${tur === 'inci' ? ' İnci' : ' Altın'}</span></span>`;
};

// Tek tip sarı-açık ahşap küp ikonu (Liman kartları için, 0 ağır işlem)
function sariKupIkonCiz(cv, risk) {
  const W = 112, H = 112; cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const rim = risk === 'yuksek' ? '#ff9452' : risk === 'orta' ? '#f2c864' : '#72dba8';
  g.fillStyle = '#050c12'; g.fillRect(0, 0, W, H);
  const bg = g.createRadialGradient(64, 40, 6, 56, 52, 58);
  bg.addColorStop(0, 'rgba(232,188,92,.28)'); bg.addColorStop(1, 'rgba(5,12,18,0)');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#14110d'; g.fillRect(0, 84, W, 28);
  // İzometrik koyu sıcak ahşap küp
  g.fillStyle = '#b4823c'; g.beginPath(); g.moveTo(56, 22); g.lineTo(90, 38); g.lineTo(56, 54); g.lineTo(22, 38); g.closePath(); g.fill();
  g.fillStyle = '#8b5e24'; g.beginPath(); g.moveTo(22, 38); g.lineTo(56, 54); g.lineTo(56, 90); g.lineTo(22, 74); g.closePath(); g.fill();
  g.fillStyle = '#634016'; g.beginPath(); g.moveTo(56, 54); g.lineTo(90, 38); g.lineTo(90, 74); g.lineTo(56, 90); g.closePath(); g.fill();
  // Çerçeve ve çapraz ahşap çıta
  g.strokeStyle = '#382109'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(22, 38); g.lineTo(56, 54); g.lineTo(90, 38); g.moveTo(56, 54); g.lineTo(56, 90); g.stroke();
  g.beginPath(); g.moveTo(27, 45); g.lineTo(51, 83); g.moveTo(61, 83); g.lineTo(85, 45); g.stroke();
  // Risk renkli köşe parıltısı
  g.fillStyle = rim; g.beginPath(); g.arc(56, 38, 4.5, 0, Math.PI * 2); g.fill();
}

// ==================== SIFIR-YÜK TEK TİP KOYU SICAK AHŞAP KÜP (12 ÜÇGEN · 1 DRAW CALL!) ====================
function acikAhsapKupDokusuYap() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  // Koyu sıcak bal-meşe ahşap tabanı (güneş altında parlamayan zengin ahşap tonu)
  g.fillStyle = '#825725';
  g.fillRect(0, 0, 128, 128);
  const tonlar = ['#8d612b', '#7a5020', '#875c28', '#734a1c', '#8a5e2a'];
  for (let i = 0; i < 5; i++) {
    g.fillStyle = tonlar[i];
    g.fillRect(10, 10 + i * 21.6, 108, 20);
    g.fillStyle = 'rgba(34,18,6,.55)';
    g.fillRect(10, 10 + i * 21.6 + 20, 108, 1.8);
  }
  // Çapraz ahşap takviye çıtası
  g.save();
  g.beginPath(); g.rect(12, 12, 104, 104); g.clip();
  g.strokeStyle = '#a37336'; g.lineWidth = 14;
  g.beginPath(); g.moveTo(12, 116); g.lineTo(116, 12); g.stroke();
  g.strokeStyle = 'rgba(36,20,7,.65)'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(6, 110); g.lineTo(110, 6); g.moveTo(18, 122); g.lineTo(122, 18); g.stroke();
  g.restore();
  // Dış koyu meşe kasnak çerçevesi + köşe perçinleri
  g.strokeStyle = '#633f18'; g.lineWidth = 12;
  g.strokeRect(6, 6, 116, 116);
  g.strokeStyle = '#2d1a08'; g.lineWidth = 2.6;
  g.strokeRect(12, 12, 104, 104);
  g.strokeRect(1.5, 1.5, 125, 125);
  g.fillStyle = '#241406';
  for (const x of [7, 121]) for (const y of [7, 121]) {
    g.beginPath(); g.arc(x, y, 2.8, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// +%50 daha büyük küp (eski ~1.24×0.82×0.94 -> şimdi 1.85 × 1.65 × 1.85 güvertede, 2.25 × 2.05 × 2.25 denizde!)
const KUP_GEO = new THREE.BoxGeometry(1.85, 1.65, 1.85);
KUP_GEO.translate(0, 0.825, 0); // Alt yüzeyi y=0'da sıfır oturur
const KUP_MAT = new THREE.MeshLambertMaterial({ map: acikAhsapKupDokusuYap() }); // Render yükü sıfıra yakın!

const SU_HALKA_GEO = new THREE.RingGeometry(1.55, 2.05, 18);
SU_HALKA_GEO.rotateX(-Math.PI / 2);
const SU_HALKA_MAT = new THREE.MeshBasicMaterial({ color: 0xf5d47a, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });

function sariKupYap(denizOlcek = 1.0) {
  const m = new THREE.Mesh(KUP_GEO, KUP_MAT);
  m.castShadow = false;
  m.receiveShadow = false;
  if (denizOlcek !== 1.0) m.scale.setScalar(denizOlcek);
  return m;
}

// ==================== YÜKSEK FPS THREE.JS SAHNESİ ====================
const kap = el('sahne-3d');
const o = sahneKur(kap, {
  genislik: () => kap.clientWidth,
  yukseklik: () => kap.clientHeight,
  pikselOrani: 1.25,
  golgeBoyu: 1024
});
const deniz = denizKur(o.S);
const dunyaGrup = new THREE.Group();
o.S.add(dunyaGrup);

// ==================== GEMİ KURUCU & ÖNBELLEKLİ GÜVERTE NOKTALARI ====================
const _ray = new THREE.Raycaster();
const _down = V(0, -1, 0);
const guverteCache = new Map();

function gemi3DYap(gemiDef) {
  const kok = new THREE.Group();
  const govde = gemiDef.tip === 'ruzgar' ? ruzgarGovde(gemiDef.kalip) : firkateynGovde(gemiDef.kalip);
  const arma = gemiDef.tip === 'ruzgar' ? ruzgarArma(gemiDef.kalip) : firkateynArma(gemiDef.kalip);
  kok.add(govde, arma.grup);
  kok.scale.setScalar(gemiDef.olcek);
  const kargoGrup = new THREE.Group();
  kok.add(kargoGrup);
  const sar = new THREE.Group();
  sar.add(kok);
  return { sar, kok, govde, arma, kargoGrup, def: gemiDef, x: 0, z: 0, rotY: 0, draft: 0, yatis: 0, batisY: 0 };
}

function guverteNoktalariAl(aktor) {
  const id = aktor.def.id;
  if (guverteCache.has(id)) return guverteCache.get(id);
  aktor.govde.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(aktor.govde.matrixWorld).invert();
  const liste = aktor.def.kargoNokta.map(([x, z]) => {
    const wOrig = V(x, 14, z).applyMatrix4(aktor.govde.matrixWorld);
    const wDir = _down.clone().transformDirection(aktor.govde.matrixWorld).normalize();
    _ray.set(wOrig, wDir);
    const hits = _ray.intersectObject(aktor.govde, true);
    const y = hits.length ? hits[0].point.clone().applyMatrix4(inv).y : 2.1;
    return { x, y, z };
  });
  guverteCache.set(id, liste);
  return liste;
}

// Güvertede maks 1–3 adet büyük sarı-açık ahşap küp (12-36 üçgen toplam = sıfır FPS maliyeti!)
function kargoIstifiGuncelle(aktor, doluSlot) {
  if (!aktor) return;
  const cg = aktor.kargoGrup;
  while (cg.children.length) cg.remove(cg.children[0]);
  if (doluSlot <= 0) { aktor.draft = 0; return; }

  const oran = Math.min(1, doluSlot / aktor.def.slot);
  aktor.draft = -0.38 * oran;
  if (!durum.guverteKupAcik) return;
  const noktalar = guverteNoktalariAl(aktor);
  const kupAdet = Math.min(noktalar.length, oran > 0.66 ? 3 : oran > 0.30 ? 2 : 1);
  const olcek = aktor.def.slot <= 4 ? 0.85 : 1.0;

  for (let i = 0; i < kupAdet; i++) {
    const p = noktalar[i];
    const kup = sariKupYap(olcek);
    kup.position.set(p.x, p.y - 0.04, p.z);
    kup.rotation.y = i === 1 ? 0.08 : -0.05;
    cg.add(kup);
  }
}

// ==================== AKTÖRLER & MAX 2–3 DENİZ KUTUSU ====================
let anaKervan = null, bosDevriye = null, korsanGemi = null, eskort1 = null, eskort2 = null, disAdaMesh = null;
let yuzenKutular = []; // En fazla 2–3 adet! { mesh, etEl, x, z, paketSlot, alindi, faz }
let aktifMermiler = [];
let golgeKirli = true;

const isimKatman = el('isim-katman');

function anaKervanHazirla() {
  const h = hesapla();
  if (anaKervan && anaKervan.def.id === h.gemi.id) {
    kargoIstifiGuncelle(anaKervan, h.dolu);
  } else {
    if (anaKervan) dunyaGrup.remove(anaKervan.sar);
    anaKervan = gemi3DYap(h.gemi);
    dunyaGrup.add(anaKervan.sar);
    kargoIstifiGuncelle(anaKervan, h.dolu);
  }
  const kupAdet = anaKervan.kargoGrup.children.length;
  el('vitrin-gemi-ad').textContent = `${h.gemi.ad} · ${h.dolu}/${h.gemi.slot} Yüklü (${kupAdet} Büyük Küp)`;
  golgeKirli = true;
}

function yardimciGemilerHazirla() {
  if (bosDevriye) return;
  bosDevriye = gemi3DYap(GEMILER[0]);
  korsanGemi = gemi3DYap(GEMILER[2]);
  eskort1 = gemi3DYap(GEMILER[1]);
  eskort2 = gemi3DYap(GEMILER[1]);
  [bosDevriye, korsanGemi, eskort1, eskort2].forEach(g => { g.sar.visible = false; dunyaGrup.add(g.sar); });
}

const adaLoader = new THREE.TextureLoader();
let yukluAdaUrl = '';
function disAdaKur(url) {
  if (url === yukluAdaUrl && disAdaMesh) return;
  yukluAdaUrl = url;
  if (disAdaMesh) { dunyaGrup.remove(disAdaMesh); disAdaMesh.geometry.dispose(); disAdaMesh.material.dispose(); disAdaMesh = null; }
  adaLoader.load(url, tex => {
    tex.colorSpace = THREE.NoColorSpace;
    const en = 92, boy = en * (tex.image.height / tex.image.width);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(en, boy),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, alphaTest: 0.04 })
    );
    m.quaternion.copy(KAMERA_DONUS);
    m.position.set(54, 1.5, -28);
    m.visible = durum.gorunum === 'deniz' && durum.senaryo === 'teslim';
    disAdaMesh = m;
    dunyaGrup.add(m);
  });
}

function batisKutulariTemizle() {
  yuzenKutular.forEach(s => { dunyaGrup.remove(s.mesh); s.etEl.remove(); });
  yuzenKutular = [];
}

function batisKutulariYenile() {
  batisKutulariTemizle();
  const h = hesapla();
  const paketler = h.batis.paketler; // Maks 2–3 kutu!
  const acilar = [-0.6, 1.5, 3.6];
  paketler.forEach((slotMiktar, i) => {
    const a = acilar[i % acilar.length];
    const r = 10.5 + i * 2.2;
    const x = -6 + Math.cos(a) * r;
    const z = 4 + Math.sin(a) * r;
    const sar = new THREE.Group();
    const kup = sariKupYap(1.22); // Denizde +%50 iri, 12 üçgenli sarı-açık ahşap küp
    sar.add(kup);
    const halka = new THREE.Mesh(SU_HALKA_GEO, SU_HALKA_MAT);
    halka.position.y = 0.12;
    sar.add(halka);
    sar.position.set(x, 0, z);
    sar.rotation.y = i * 0.85;
    dunyaGrup.add(sar);

    const etEl = document.createElement('div');
    etEl.className = 'kutu-paket-et';
    etEl.innerHTML = `<div class="kutu-paket-ic">${slotMiktar} Sandık</div>`;
    isimKatman.appendChild(etEl);
    yuzenKutular.push({ mesh: sar, etEl, x, z, paketSlot: slotMiktar, alindi: false, faz: i * 1.4 });
  });
}

// ==================== GERÇEK .gemi-etiket DOM PLAKALARI ====================
const KARGO_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>`;
const KURUKAFA_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="6"/><path d="M9 16v3h6v-3M9.5 10h.01M14.5 10h.01"/></svg>`;
const TERAZI_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="#f5db98" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v16M6 20h12M4 8h16"/><path d="M4 8l-2 5h4L4 8zm16 0l-2 5h4l-2-5z" fill="rgba(245,219,152,.22)"/></svg>`;

function plakaOlustur(sinif = '') {
  const d = document.createElement('div');
  d.className = 'gemi-etiket';
  d.innerHTML = `<div class="ge-kutu ${sinif}">
    <div class="ge-ust">
      <span class="ge-ust-sol">
        <span class="ge-aran-arma">${KURUKAFA_SVG}<span class="ge-aran-txt">ARANIYOR</span></span>
        <span class="ge-ad"></span>
        <span class="ge-yuk-arma">${KARGO_SVG}<span class="ge-yuk-txt"></span></span>
        <span class="ge-hiz-k"></span>
      </span>
      <span class="ge-hp-yazi"></span>
    </div>
    <div class="ge-bar-cerceve"><div class="ge-bar-dolgu"></div></div>
  </div>`;
  isimKatman.appendChild(d);
  return {
    el: d, kutu: d.firstElementChild, ad: d.querySelector('.ge-ad'), hp: d.querySelector('.ge-hp-yazi'),
    dolgu: d.querySelector('.ge-bar-dolgu'), yukArma: d.querySelector('.ge-yuk-arma'),
    yukTxt: d.querySelector('.ge-yuk-txt'), hizTxt: d.querySelector('.ge-hiz-k'),
    aranArma: d.querySelector('.ge-aran-arma'), aranTxt: d.querySelector('.ge-aran-txt')
  };
}

const pKervan = plakaOlustur('');
const pBos = plakaOlustur('eskort');
const pKorsan = plakaOlustur('dusman');
const pEskort1 = plakaOlustur('eskort');
const pEskort2 = plakaOlustur('eskort');

const iskeleEl = document.createElement('div');
iskeleEl.className = 'iskele-isaret';
iskeleEl.innerHTML = `<div class="iskele-isaret-ic"><div class="iskele-madalyon">${TERAZI_SVG}</div><div class="iskele-etiket"><b id="iskele-ad-txt">Zeytinlik Ticaret İskelesi</b><small>Teslim Et · Canlı Pazar</small></div></div>`;
isimKatman.appendChild(iskeleEl);

const _proj = V(0, 0, 0);
function plakaKonumla(domEl, wx, wy, wz, gorunur) {
  if (!gorunur) { domEl.style.transform = 'translate3d(-9999px,-9999px,0)'; return; }
  _proj.set(wx, wy, wz).project(o.C);
  if (_proj.z > 1) { domEl.style.transform = 'translate3d(-9999px,-9999px,0)'; return; }
  const sx = (_proj.x * 0.5 + 0.5) * sonW;
  const sy = (-_proj.y * 0.5 + 0.5) * sonH;
  domEl.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0)`;
}

// ==================== SENARYOLAR ====================
let senaryoT = 0, korsanYuk = 0, korsanAraniyor = false, teslimYapildi = false, pusuAtisYapildi = false;

function bildirimGoster(baslik, metin, tehlike = false) {
  el('db-baslik').textContent = baslik;
  el('db-metin').textContent = metin;
  el('deniz-bildirim').className = tehlike ? 'acik tehlike' : 'acik';
}
function bildirimGizle() { el('deniz-bildirim').className = ''; }

function mermiAtesle(kaynak, hedef) {
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffcc66 }));
    dunyaGrup.add(m);
    aktifMermiler.push({ mesh: m, ox: kaynak.x + (i - 1) * 1.4, oy: 2.8, oz: kaynak.z, tx: hedef.x + (i - 1) * 1.1, ty: 2.2, tz: hedef.z, t: -i * 0.08, sure: 0.52 });
  }
}

function senaryoSec(sn) {
  durum.senaryo = sn;
  senaryoT = 0; korsanYuk = 0; korsanAraniyor = false; teslimYapildi = false; pusuAtisYapildi = false;
  batisKutulariTemizle();
  el('liman-kilit-hud').classList.remove('acik');
  ['hiz', 'pusu', 'batis', 'teslim'].forEach(k => el(`sn-${k}`)?.classList.toggle('aktif', k === sn));

  anaKervanHazirla();
  yardimciGemilerHazirla();
  const h = hesapla();
  kargoIstifiGuncelle(korsanGemi, 0);

  anaKervan.yatis = 0; anaKervan.batisY = 0; anaKervan.rotY = 0; anaKervan.x = 0; anaKervan.z = 0;
  [bosDevriye, korsanGemi, eskort1, eskort2].forEach(g => { g.sar.visible = false; });
  if (disAdaMesh) disAdaMesh.visible = false;

  if (durum.gorunum !== 'deniz') { bildirimGizle(); return; }

  if (sn === 'hiz') {
    bosDevriye.sar.visible = true;
    bosDevriye.x = -34; bosDevriye.z = -12; bosDevriye.rotY = 0;
    anaKervan.x = -34; anaKervan.z = 11; anaKervan.rotY = 0;
    kameraAyarla('oyun');
    bildirimGoster('Hız & Tonaj Farkı', `Yüksüz gemi 28.50 m/sn · ${h.dolu}/${h.gemi.slot} yüklü kervan ${h.hiz.hiz.toFixed(2)} m/sn (-%${h.hiz.yavaslama}).`);
  } else if (sn === 'pusu') {
    anaKervan.x = -12; anaKervan.z = 8; anaKervan.rotY = 0.1;
    korsanGemi.sar.visible = true; korsanGemi.x = 18; korsanGemi.z = -10; korsanGemi.rotY = Math.PI * 0.82;
    kameraAyarla('oyun');
    bildirimGoster('Korsan Pususu', 'Tüccara ilk ateş açıldığı an saldırgan ARANIYOR damgası yer ve 10 dk Ana Liman kilitlenir.', true);
  } else if (sn === 'batis') {
    anaKervan.x = -6; anaKervan.z = 4; anaKervan.rotY = 0.22;
    korsanGemi.sar.visible = true; korsanGemi.x = 24; korsanGemi.z = -16; korsanGemi.rotY = Math.PI * 0.78;
    korsanAraniyor = true;
    el('liman-kilit-hud').classList.add('acik');
    batisKutulariYenile();
    kameraAyarla('oyun');
    bildirimGoster(`Batış · ${h.batis.ziyan} Sandık Ziyan (%40)`, `Kalan ${h.batis.sacilan} sandık denizde ${h.batis.kutuSayi} büyük açık ahşap küp hâlinde yüzüyor (sıfır FPS yükü)!`, true);
  } else if (sn === 'teslim') {
    anaKervan.x = -26; anaKervan.z = 16; anaKervan.rotY = 0.42;
    const adet = durum.koruma === 'yok' ? 0 : h.koruma.gemiAdet;
    if (adet >= 1) { eskort1.sar.visible = true; eskort1.x = -16; eskort1.z = 1; eskort1.rotY = 0.42; }
    if (adet >= 2) { eskort2.sar.visible = true; eskort2.x = -36; eskort2.z = 28; eskort2.rotY = 0.42; }
    disAdaKur(h.durak.adaUrl);
    if (disAdaMesh) disAdaMesh.visible = true;
    kameraAyarla('oyun');
    bildirimGoster('Dış Ada Ticaret İskelesi', `${adet > 0 ? `${adet}× Kiralık Muhafız eskortuyla` : 'Korumasız'} teslimat yaklaşımı.`);
  }
  golgeKirli = true;
}

// ==================== KAMERA & BOYUTLANDIRMA ====================
const KAM_ONAY = {
  oyun:  { dir: KAMERA_YON.clone(), gorus: 64, hY: 5.5 },
  kargo: { dir: V(0.32, 0.56, 0.76).normalize(), gorus: 42, hY: 4.5 },
  ust:   { dir: V(0.05, 0.98, 0.18).normalize(), gorus: 40, hY: 2.0 }
};

let azimut = 0, egim = 0.6, gorus = 42;
const hedef = V(0, 4.5, 0);
let sonW = 0, sonH = 0;

function boyutYenile() {
  const W = kap.clientWidth || window.innerWidth;
  const H = kap.clientHeight || window.innerHeight;
  if (W === sonW && H === sonH) return;
  sonW = W; sonH = H;
  o.R.setSize(W, H, false);
  golgeKirli = true;
}
window.addEventListener('resize', boyutYenile);
boyutYenile();

function kameraAyarla(mod) {
  durum.kameraMod = mod;
  const k = KAM_ONAY[mod] || KAM_ONAY.oyun;
  azimut = Math.atan2(k.dir.x, k.dir.z);
  egim = Math.asin(k.dir.y);
  gorus = k.gorus;
  hedef.set(0, k.hY, 0);
  document.querySelectorAll('[data-kam]').forEach(b => b.classList.toggle('aktif', b.dataset.kam === mod));
  golgeKirli = true;
}

let tut = null;
kap.addEventListener('pointerdown', e => { tut = [e.clientX, e.clientY]; });
addEventListener('pointerup', () => { tut = null; });
addEventListener('pointermove', e => {
  if (!tut) return;
  azimut -= (e.clientX - tut[0]) * 0.007;
  egim = Math.max(0.14, Math.min(1.50, egim + (e.clientY - tut[1]) * 0.006));
  tut = [e.clientX, e.clientY];
});
kap.addEventListener('wheel', e => {
  e.preventDefault();
  gorus = Math.max(18, Math.min(105, gorus * (e.deltaY > 0 ? 1.08 : 0.92)));
}, { passive: false });

// ==================== UI ====================
function ustGemiBarCiz() {
  const bar = el('gemi-bar');
  bar.innerHTML = `<span class="hizli-etiket">Gemi</span>` + GEMILER.map((g, i) => `
    <button type="button" class="mini-btn ${i === durum.gemiIdx ? 'aktif' : ''}" data-gi="${i}">${g.kisa} (${g.slot})</button>
  `).join('');
  bar.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    durum.gemiIdx = Number(b.dataset.gi);
    durum.yuk = GEMILER[durum.gemiIdx].slot;
    uiCiz();
    anaKervanHazirla();
    if (durum.gorunum === 'deniz') senaryoSec(durum.senaryo);
  }));
}

function uiCiz() {
  const h = hesapla();
  ustGemiBarCiz();
  el('liman-baslik').textContent = h.durak.tamAd;
  el('liman-alt').textContent = `${h.gemi.ad} · ${h.gemi.slot} Ambar Slotu · Taban ${h.birim.toLocaleString('tr-TR')} Altın / Slot`;
  el('itibar-unvan').textContent = h.itibar.ad;
  el('itibar-bonus').textContent = `+%${h.itibar.bonus} Kâr · Kademe ${h.itibar.sv}/5`;

  const db = el('durak-bar');
  db.innerHTML = DURAKLAR.map((d, i) => `
    <button type="button" class="durak-tab ${i === durum.durakIdx ? 'aktif' : ''}" data-di="${i}">
      <b>${d.kademe}. Durak · ${d.ad}</b>
      <small>${slotSermaye(d.kademe).toLocaleString('tr-TR')} Altın / Slot</small>
    </button>`).join('');
  db.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    durum.durakIdx = Number(b.dataset.di);
    uiCiz();
    el('iskele-ad-txt').textContent = hesapla().teklif.hedef.split('→').pop().trim();
  }));

  const tl = el('teklif-liste');
  tl.innerHTML = h.durak.teklifler.map((t, i) => {
    const kartKar = Math.round(h.sermaye * t.bazKar * h.pazar.carpan * (1 + h.itibar.bonus / 100));
    const yuzde = Math.round(t.bazKar * h.pazar.carpan * (1 + h.itibar.bonus / 100) * 100);
    return `
      <div class="teklif-kart ${i === durum.teklifIdx ? 'secili' : ''}" data-risk="${t.risk}" data-ti="${i}">
        <div class="mal-ikon-kutu"><canvas data-risk="${t.risk}"></canvas></div>
        <div class="teklif-orta">
          <div class="teklif-ad-satir"><b>${t.mal}</b><span class="risk-etiket ${t.risk}">${t.riskAd}</span></div>
          <div class="teklif-rota">${t.hedef}</div>
          <div class="teklif-pazar-satir"><span class="talep-pill ${h.pazar.sinif}">${h.pazar.ad} ${h.pazar.carpan.toFixed(2)}×</span><span class="sure-pill">${t.sure}</span></div>
        </div>
        <div class="teklif-sag"><span class="kar-yuzde">+%${yuzde}</span>${paraHTML(kartKar, 'altin', '+')}<span class="itibar-ek">+${t.itibar} İtibar</span></div>
      </div>`;
  }).join('');
  tl.querySelectorAll('canvas').forEach(cv => sariKupIkonCiz(cv, cv.dataset.risk));
  tl.querySelectorAll('.teklif-kart').forEach(k => k.addEventListener('click', () => {
    durum.teklifIdx = Number(k.dataset.ti);
    uiCiz();
    el('iskele-ad-txt').textContent = hesapla().teklif.hedef.split('→').pop().trim();
  }));

  const sg = el('yuk-surgu');
  sg.max = h.gemi.slot; sg.value = h.dolu;
  el('yuk-baslik').textContent = `${h.dolu} / ${h.gemi.slot} Sandık (%${Math.round(h.dolu / h.gemi.slot * 100)} Dolu)`;
  const sh = el('stat-hiz');
  sh.textContent = `${h.hiz.hiz.toFixed(2)} m/sn (-%${h.hiz.yavaslama})`;
  sh.className = h.hiz.yavaslama >= 35 ? 'danger' : h.hiz.yavaslama >= 18 ? 'warn' : 'ok';
  el('stat-sermaye').textContent = `${h.sermaye.toLocaleString('tr-TR')} Altın`;
  el('stat-batis').textContent = `${h.batis.ziyan} Ziyan · ${h.batis.kutuSayi} Kutu (${h.batis.sacilan} Sandık)`;

  const kg = el('koruma-grid');
  const kOps = [
    { id: 'yok', sinif: '', ad: 'Refakatçi Yok', alt: 'Kârın tamamı senin', fiyat: `<span style="font-size:12px;color:#9ab0ba;font-weight:700">Ücretsiz</span>` },
    { id: 'altin', sinif: '', ad: `Altın Muhafızı (${h.koruma.gemiAdet}×)`, alt: 'Refakatçi Kalyon', fiyat: paraHTML(h.koruma.altin, 'altin') },
    { id: 'inci', sinif: 'inci-k', ad: `İnci Muhafızı (${h.koruma.gemiAdet}×)`, alt: 'Zırhlı Fırkateyn', fiyat: paraHTML(h.koruma.inci, 'inci') }
  ];
  kg.innerHTML = kOps.map(k => `
    <button type="button" class="koruma-kart ${k.sinif} ${durum.koruma === k.id ? 'aktif' : ''}" data-kor="${k.id}">
      <b>${k.ad}</b><small>${k.alt}</small><div style="margin-top:2px">${k.fiyat}</div>
    </button>`).join('');
  kg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    durum.koruma = b.dataset.kor; uiCiz();
    if (durum.gorunum === 'deniz' && durum.senaryo === 'teslim') senaryoSec('teslim');
  }));

  el('oz-net').innerHTML = paraHTML(h.netKar, 'altin', h.netKar >= 0 ? '+' : '');
  el('oz-itibar').textContent = `+${h.teklif.itibar} Ticari İtibar`;
  el('oz-koruma-ozet').innerHTML = durum.koruma === 'inci' ? `· ${paraHTML(h.korumaInci, 'inci', '-')}` : '';
}

function gorunumSec(mod) {
  durum.gorunum = mod;
  document.body.className = `mod-${mod}`;
  el('tab-liman').classList.toggle('aktif', mod === 'liman');
  el('tab-deniz').classList.toggle('aktif', mod === 'deniz');
  if (mod === 'liman') {
    anaKervanHazirla();
    if (bosDevriye) [bosDevriye, korsanGemi, eskort1, eskort2].forEach(g => { g.sar.visible = false; });
    if (disAdaMesh) disAdaMesh.visible = false;
    batisKutulariTemizle();
    bildirimGizle();
    el('liman-kilit-hud').classList.remove('acik');
    kameraAyarla('kargo');
  } else {
    senaryoSec(durum.senaryo);
  }
  golgeKirli = true;
}

el('tab-liman').addEventListener('click', () => gorunumSec('liman'));
el('tab-deniz').addEventListener('click', () => gorunumSec('deniz'));
el('btn-sefere-cik').addEventListener('click', () => { durum.senaryo = 'batis'; gorunumSec('deniz'); });
el('btn-itibar').addEventListener('click', () => { durum.itibarIdx = (durum.itibarIdx + 1) % ITIBAR_KADEMELER.length; uiCiz(); });
el('yuk-surgu').addEventListener('input', e => {
  durum.yuk = Number(e.target.value);
  uiCiz();
  anaKervanHazirla();
});
el('pazar-bar').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
  durum.pazar = b.dataset.pazar;
  el('pazar-bar').querySelectorAll('button').forEach(x => x.classList.toggle('aktif', x === b));
  uiCiz();
}));
document.querySelectorAll('[data-kam]').forEach(b => b.addEventListener('click', () => kameraAyarla(b.dataset.kam)));
el('btn-guverte-kup').addEventListener('click', e => {
  durum.guverteKupAcik = !durum.guverteKupAcik;
  e.currentTarget.textContent = durum.guverteKupAcik ? 'Açık' : 'Kapalı (Yalnız Plaka + Deniz)';
  e.currentTarget.classList.toggle('aktif', durum.guverteKupAcik);
  anaKervanHazirla();
  if (korsanGemi && korsanYuk > 0) kargoIstifiGuncelle(korsanGemi, korsanYuk);
});
el('sn-hiz').addEventListener('click', () => senaryoSec('hiz'));
el('sn-pusu').addEventListener('click', () => senaryoSec('pusu'));
el('sn-batis').addEventListener('click', () => senaryoSec('batis'));
el('sn-teslim').addEventListener('click', () => senaryoSec('teslim'));

// ==================== YÜKSEK FPS DÖNGÜSÜ ====================
function gemiKonumUygula(ak, T, faz = 0) {
  if (!ak || !ak.sar.visible) return;
  ak.sar.position.set(ak.x, dalga(ak.x, ak.z, T) + ak.def.suY + ak.draft + ak.batisY, ak.z);
  ak.sar.rotation.y = ak.rotY;
  const yh = ak.draft < -0.2 ? 0.95 : 1.45;
  ak.sar.rotation.x = Math.sin(T * yh + faz) * 0.03 + ak.yatis;
  ak.sar.rotation.z = Math.cos(T * yh * 0.85 + faz) * 0.022;
  if (ak.arma?.bayrakG && ak.arma.dalga) ak.arma.dalga(ak.arma.bayrakG, T);
}

let sonT = 0, kareSay = 0, fpsZaman = 0, golgeSay = 0;
const fpsEl = el('fps-rozet');
const _camDir = V(0, 0, 0), _camSag = V(0, 0, 0), _odak = V(0, 0, 0);

function dongu(ms) {
  const T = ms / 1000;
  const dt = Math.min(0.05, sonT ? T - sonT : 0.016);
  sonT = T;
  senaryoT += dt;

  kareSay++;
  if (ms - fpsZaman >= 500) {
    const fps = Math.round(kareSay * 1000 / Math.max(1, ms - fpsZaman));
    fpsEl.textContent = `${fps} FPS`;
    fpsEl.style.color = fps >= 50 ? '#72dba8' : fps >= 30 ? '#e8b85c' : '#e86f5e';
    kareSay = 0; fpsZaman = ms;
  }

  const h = hesapla();

  if (durum.gorunum === 'liman' && anaKervan) {
    anaKervan.x = 0; anaKervan.z = 0; anaKervan.rotY = Math.sin(T * 0.25) * 0.14 + 0.32;
    anaKervan.yatis = 0; anaKervan.batisY = 0;
    gemiKonumUygula(anaKervan, T, 0);
  } else if (durum.gorunum === 'deniz' && anaKervan) {
    if (durum.senaryo === 'hiz') {
      bosDevriye.x = -36 + ((senaryoT * 11.4) % 78);
      anaKervan.x = -36 + ((senaryoT * 11.4 * (1 - h.hiz.yavaslama / 100)) % 78);
    } else if (durum.senaryo === 'pusu') {
      anaKervan.x = Math.min(10, -14 + senaryoT * 2.2);
      korsanGemi.x = Math.max(4, 20 - senaryoT * 2.5);
      if (!pusuAtisYapildi && senaryoT > 0.7) {
        pusuAtisYapildi = true;
        mermiAtesle(korsanGemi, anaKervan);
        setTimeout(() => {
          if (durum.senaryo !== 'pusu') return;
          korsanAraniyor = true;
          el('liman-kilit-hud').classList.add('acik');
          const odul = Math.min(4500, Math.max(1200, Math.round(h.sermaye * 0.28)));
          bildirimGoster(`ARANIYOR · ${odul.toLocaleString('tr-TR')} Altın`, 'Korsan ilk ateşi açtı: 10 dk Ana Güvenli Liman kilitli!', true);
        }, 560);
      }
    } else if (durum.senaryo === 'batis') {
      anaKervan.yatis = Math.min(0.46, senaryoT * 0.24);
      anaKervan.batisY = Math.max(-2.6, -senaryoT * 0.85);
      if (senaryoT > 0.6 && anaKervan.kargoGrup.children.length) kargoIstifiGuncelle(anaKervan, 0);
      const hedefKutu = yuzenKutular.find(s => !s.alindi);
      if (hedefKutu && korsanYuk < GEMILER[2].slot) {
        const dx = hedefKutu.x - korsanGemi.x, dz = hedefKutu.z - korsanGemi.z, d = Math.hypot(dx, dz);
        const kHiz = hizHesapla(korsanYuk, GEMILER[2].slot);
        const hb = 7.5 * (1 - kHiz.yavaslama / 100);
        if (d > 2.4) {
          korsanGemi.x += (dx / d) * hb * dt; korsanGemi.z += (dz / d) * hb * dt;
          korsanGemi.rotY = Math.atan2(-dz, dx);
        } else {
          hedefKutu.alindi = true; dunyaGrup.remove(hedefKutu.mesh);
          plakaKonumla(hedefKutu.etEl, 0, 0, 0, false);
          korsanYuk = Math.min(GEMILER[2].slot, korsanYuk + hedefKutu.paketSlot);
          kargoIstifiGuncelle(korsanGemi, korsanYuk);
          const yh = hizHesapla(korsanYuk, GEMILER[2].slot);
          bildirimGoster(`Korsan Yağmalıyor · ${korsanYuk}/${GEMILER[2].slot} Ambar`, `Büyük küp alındı (+${hedefKutu.paketSlot} Sandık) · Hız ${yh.hiz.toFixed(1)} m/sn (-%${yh.yavaslama})!`, true);
        }
      }
    } else if (durum.senaryo === 'teslim') {
      const k = Math.min(1, senaryoT / 3.2);
      anaKervan.x = -26 + 50 * k; anaKervan.z = 16 - 22 * k;
      eskort1.x = anaKervan.x + 9; eskort1.z = anaKervan.z - 14;
      eskort2.x = anaKervan.x - 10; eskort2.z = anaKervan.z + 12;
      if (k >= 1 && !teslimYapildi) {
        teslimYapildi = true; kargoIstifiGuncelle(anaKervan, 0);
        bildirimGoster(`Teslimat Tamamlandı · +${h.netKar.toLocaleString('tr-TR')} Altın`, `+${h.teklif.itibar} Ticari İtibar kazanıldı.`);
      }
    }

    for (let i = aktifMermiler.length - 1; i >= 0; i--) {
      const m = aktifMermiler[i]; m.t += dt;
      if (m.t < 0) continue;
      const u = Math.min(1, m.t / m.sure);
      m.mesh.position.set(m.ox + (m.tx - m.ox) * u, m.oy + (m.ty - m.oy) * u + Math.sin(u * Math.PI) * 5.2, m.oz + (m.tz - m.oz) * u);
      if (u >= 1) { dunyaGrup.remove(m.mesh); aktifMermiler.splice(i, 1); }
    }
    yuzenKutular.forEach(s => {
      if (s.alindi) return;
      s.mesh.position.y = dalga(s.x, s.z, T) - 0.15;
      s.mesh.rotation.x = Math.sin(T * 1.7 + s.faz) * 0.08;
      s.mesh.rotation.z = Math.cos(T * 1.5 + s.faz) * 0.07;
    });
    gemiKonumUygula(anaKervan, T, 0);
    gemiKonumUygula(bosDevriye, T, 1.4);
    gemiKonumUygula(korsanGemi, T, 2.7);
    gemiKonumUygula(eskort1, T, 0.8);
    gemiKonumUygula(eskort2, T, 2.1);
  }

  if (sonW > 0 && sonH > 0) {
    const oran = sonW / sonH;
    o.C.top = gorus / 2; o.C.bottom = -gorus / 2;
    o.C.left = -gorus * oran / 2; o.C.right = gorus * oran / 2;
    o.C.updateProjectionMatrix();

    _camDir.set(Math.sin(azimut) * Math.cos(egim), Math.sin(egim), Math.cos(azimut) * Math.cos(egim));
    _camSag.set(Math.cos(azimut), 0, -Math.sin(azimut));
    _odak.copy(hedef);
    if (durum.gorunum === 'liman' && sonW > 980) {
      _odak.addScaledVector(_camSag, -gorus * oran * 0.24);
    } else if (durum.gorunum === 'deniz' && durum.senaryo === 'hiz' && bosDevriye) {
      _odak.x = (anaKervan.x + bosDevriye.x) * 0.5;
    }

    o.C.position.copy(_odak).addScaledVector(_camDir, 520);
    o.C.lookAt(_odak);
    deniz.guncelle(T, o.C, _odak.x, _odak.z, 420, 620);

    if (golgeKirli || (++golgeSay & 3) === 0) {
      o.R.shadowMap.needsUpdate = true;
      golgeKirli = false;
    }
    o.R.render(o.S, o.C);

    if (anaKervan) {
      const kerYuk = durum.senaryo === 'batis' && senaryoT > 0.6 ? 0 : (durum.senaryo === 'teslim' && teslimYapildi ? 0 : h.dolu);
      pKervan.ad.textContent = durum.gorunum === 'liman' ? h.gemi.ad : 'Kaptan Alios';
      pKervan.hp.textContent = durum.senaryo === 'batis' ? '0' : `${h.gemi.can}`;
      pKervan.dolgu.style.width = durum.senaryo === 'batis' ? '0%' : (pusuAtisYapildi ? '62%' : '100%');
      pKervan.yukArma.classList.toggle('aktif', kerYuk > 0);
      pKervan.yukTxt.textContent = `${kerYuk}/${h.gemi.slot}`;
      pKervan.hizTxt.textContent = kerYuk > 0 ? `-%${h.hiz.yavaslama}` : '';
      pKervan.hizTxt.className = h.hiz.yavaslama >= 35 ? 'ge-hiz-k agir' : 'ge-hiz-k';
      plakaKonumla(pKervan.el, anaKervan.x, 15.5 + anaKervan.batisY, anaKervan.z, true);
    }

    const bosG = !!bosDevriye?.sar.visible;
    if (bosG) { pBos.ad.textContent = 'Yüksüz Devriye'; pBos.hp.textContent = '28.5 m/sn'; pBos.yukArma.classList.remove('aktif'); }
    plakaKonumla(pBos.el, bosDevriye?.x || 0, 12.5, bosDevriye?.z || 0, bosG);

    const korG = !!korsanGemi?.sar.visible;
    if (korG) {
      const kH = hizHesapla(korsanYuk, GEMILER[2].slot);
      pKorsan.ad.textContent = 'Kara Sakal'; pKorsan.hp.textContent = '1.500';
      pKorsan.kutu.classList.toggle('araniyor', korsanAraniyor);
      pKorsan.aranArma.classList.toggle('aktif', korsanAraniyor);
      pKorsan.aranTxt.textContent = `ARANIYOR · ${Math.min(4500, Math.max(1200, Math.round(h.sermaye * 0.28))).toLocaleString('tr-TR')} Altın`;
      pKorsan.yukArma.classList.toggle('aktif', korsanYuk > 0);
      pKorsan.yukTxt.textContent = `${korsanYuk}/${GEMILER[2].slot}`;
      pKorsan.hizTxt.textContent = korsanYuk > 0 ? `-%${kH.yavaslama}` : '';
    }
    plakaKonumla(pKorsan.el, korsanGemi?.x || 0, 14.5, korsanGemi?.z || 0, korG);

    const e1G = !!eskort1?.sar.visible, e2G = !!eskort2?.sar.visible;
    if (e1G) { const ea = durum.koruma === 'inci' ? 'Zırhlı Fırkateyn' : 'Refakatçi Kalyon'; pEskort1.ad.textContent = `${ea} I`; pEskort1.hp.textContent = 'Eskort'; }
    if (e2G) { const ea = durum.koruma === 'inci' ? 'Zırhlı Fırkateyn' : 'Refakatçi Kalyon'; pEskort2.ad.textContent = `${ea} II`; pEskort2.hp.textContent = 'Eskort'; }
    plakaKonumla(pEskort1.el, eskort1?.x || 0, 13, eskort1?.z || 0, e1G);
    plakaKonumla(pEskort2.el, eskort2?.x || 0, 13, eskort2?.z || 0, e2G);

    yuzenKutular.forEach(s => plakaKonumla(s.etEl, s.x, s.mesh.position.y + 3.2, s.z, !s.alindi));
    plakaKonumla(iskeleEl, 36, 5.5, -14, durum.gorunum === 'deniz' && durum.senaryo === 'teslim');
  }

  requestAnimationFrame(dongu);
}

Promise.all([firkateynDokuHazir('korvet'), firkateynDokuHazir('kalyon'), firkateynDokuHazir('firkateyn'), ruzgarDokuHazir('kizil:yesim')]).catch(() => {});

uiCiz();
gorunumSec('liman');
requestAnimationFrame(dongu);
