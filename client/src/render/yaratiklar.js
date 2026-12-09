import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';
import { GEMI_MODELLERI, elitSinifGemiMi, govdeBoyanabilirMi } from '../../../shared/ekipman.js';
import { aileBul, aileKademeBul } from '../../../shared/aileler.js';
import {
  dusmanGemisi, gemiYap, gemiGovdeYap, yelkenArmasiYap, modernNpcPrototipAl, govdeDokusu, guverteDokusu,
  GOVDE_TIPLERI, yelkenSisir, M, HD_MESE_GOVDE, HD_MESE_GUVERTE, SABIT, floatYelkenDokusu, floatRenk,
  gorselKumasRengi, flokDokusuAl, YELKEN_GORSEL_URL, glbGovdeYerlestir
} from './gemi.js';
import { AILE_GORUNUM } from '../../../shared/npc/index.js';
import { NPC_GLB_HARITA } from '../../../shared/npc/gemiTipleri.js';
import { OZEL_YELKEN_PAKETLERI } from '../envanter.js';

// Faz 1–3 yeni 3D varlıklar: Derin Deniz Krakeni, Yüzen Altın Ganimet Sandığı, Barut Fıçısı (Mayın), Zıpkın+Halat, Amiral Boss & Çevrimiçi Kaptan Gemisi.

export function krakenYap() {
  const grup = new THREE.Group();
  const govdeMat = new THREE.MeshStandardMaterial({ color: 0x2a183b, roughness: .55, metalness: .15 });
  const emiciMat = new THREE.MeshStandardMaterial({ color: 0x6b2f6e, roughness: .6 });
  const gozMat = new THREE.MeshStandardMaterial({ color: 0xffd24a, emissive: 0xff941a, emissiveIntensity: 1.5, roughness: .2 });

  // Ana baş kubbesi
  const bas = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 12), govdeMat);
  bas.scale.set(1.15, 1.35, 1.05); bas.position.y = 2.2; bas.castShadow = true; grup.add(bas);

  // Parlayan iki göz
  [-1.25, 1.25].forEach(z => {
    const goz = new THREE.Mesh(new THREE.SphereGeometry(.58, 10, 8), gozMat);
    goz.position.set(2.8, 2.7, z); grup.add(goz);
  });

  // 8 kıvrımlı dokunaç (suyun üstünde canlı dalgalanır!)
  const dokunaclar = [];
  for (let i = 0; i < 8; i++) {
    const aci = (i / 8) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(aci) * 3.8, .3, Math.sin(aci) * 3.8);
    pivot.rotation.y = -aci;
    const parcalar = [];
    for (let j = 0; j < 4; j++) {
      const r1 = .62 - j * .12, r2 = .5 - j * .11, h = 2.1;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, h, 8), j % 2 ? emiciMat : govdeMat);
      seg.position.set(j * .75, j * 1.45 + .8, 0);
      seg.rotation.z = -.28 - j * .16;
      seg.castShadow = true;
      pivot.add(seg);
      parcalar.push(seg);
    }
    grup.add(pivot);
    dokunaclar.push({ pivot, faz: i * .9 });
  }
  grup.userData.dokunaclar = dokunaclar;
  return grup;
}

export function krakenPoz(mesh, s, t) {
  const h0 = dalga(s.x, s.z, t);
  const sk = s.hp > 0 ? 0 : s.dead;
  mesh.position.set(s.x, h0 * .75 - .4 - sk * 1.8, s.z);
  mesh.rotation.y = s.h;
  mesh.visible = sk < 4.5;
  const dok = mesh.userData.dokunaclar;
  if (dok && mesh.visible) {
    for (const d of dok) {
      d.pivot.rotation.z = Math.sin(t * 2.8 + d.faz) * .28;
      d.pivot.position.y = .3 + Math.sin(t * 2.2 + d.faz) * .45;
    }
  }
  return h0;
}

// Sv.8 Devasa Amiral Boss Kalyonu (3D GLB Kraliyet Amiral Gövde + Float SV.3 Tersane Çıkışı Sancak Amiral Yelkeni!)
export function bossGemisi(ana, stil = {}) {
  const m = dusmanGemisi(ana, {
    tip: 'boss',
    sv: 8,
    yelken: 0xf4ecd8,
    bayrak: 0xf5c443,
    gorselId: stil.aileId === 'kuzey_filo' ? 'kuzey_flama' : 'sancak_amiral',
    float: 0.02,
    glbTema: stil.id === 'donmus_amiral_boss' ? 'donmus_amiral' : (stil.aileId === 'kuzey_filo' ? 'kuzey_filo' : 'kraliyet'),
    ...stil
  });
  m.scale.setScalar(stil.olcek || 1.48);
  return m;
}

// 1 Seferlik Özgün Korsan Ailesi Sancak/Bayrak Dokusu (rütbe 0 = normal, 1–3 = altın şeritli parlayan zafer sancağı!)
const AILE_BAYRAK_CACHE = new Map();
const RUTBE_ALTIN_MAT = [
  null,
  new THREE.MeshStandardMaterial({ color: 0xf0c868, emissive: 0xd88820, emissiveIntensity: 0.35, roughness: 0.32, metalness: 0.65 }),
  new THREE.MeshStandardMaterial({ color: 0xffdc7c, emissive: 0xff8c28, emissiveIntensity: 0.62, roughness: 0.26, metalness: 0.72 }),
  new THREE.MeshStandardMaterial({ color: 0xfff0a8, emissive: 0xff5a22, emissiveIntensity: 0.88, roughness: 0.22, metalness: 0.80 })
];

function aileBayrakMatAl(aile, rutbe = 0) {
  const r = Math.max(0, Math.min(3, Math.floor(Number(rutbe) || 0)));
  const anahtar = r > 0 ? `${aile.id}:r${r}` : aile.id;
  let mat = AILE_BAYRAK_CACHE.get(anahtar);
  if (mat) return mat;
  if (typeof document !== 'undefined') {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 64;
    const g = cv.getContext('2d');
    (AILE_GORUNUM[aile.id] || AILE_GORUNUM.kizilbas).bayrakCiz(g);
    if (r > 0) {
      const cerceve = r >= 3 ? '#fff0a0' : r === 2 ? '#ffd264' : '#e6b85c';
      g.strokeStyle = cerceve;
      g.lineWidth = r >= 2 ? 6 : 4;
      g.strokeRect(3, 3, 122, 58);
      g.fillStyle = r >= 3 ? '#fff5be' : '#ffe07a';
      g.font = 'bold 16px Georgia, serif';
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillText('★'.repeat(r), 120, 6);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: r > 0 ? tex : null,
      emissive: r > 0 ? (r >= 3 ? 0xffaa44 : r === 2 ? 0xffc85a : 0xe8b85a) : 0x000000,
      emissiveIntensity: r === 1 ? 0.36 : r === 2 ? 0.60 : r >= 3 ? 0.85 : 0,
      side: THREE.DoubleSide,
      roughness: r > 0 ? .52 : .75
    });
  } else {
    mat = new THREE.MeshStandardMaterial({ color: aile.bayrakRenk ?? 0xc82820, side: THREE.DoubleSide, roughness: .78 });
  }
  AILE_BAYRAK_CACHE.set(anahtar, mat);
  return mat;
}

// Zafer rütbesine göre 3D gemideki bayrak ve altın süslemeleri önbellekli parlayan materyale geçirir (Zero-GC!).
export function aileNpcRutbeGuncelle(mesh, aileId, rutbe = 0) {
  if (!mesh || !aileId) return;
  const aile = aileBul(aileId);
  if (!aile) return;
  const r = Math.max(0, Math.min(3, Math.floor(Number(rutbe) || 0)));
  if (mesh.userData._sonRutbe === r && mesh.userData._sonRutbeAile === aileId) return;
  mesh.userData._sonRutbe = r;
  mesh.userData._sonRutbeAile = aileId;
  const bayrakMat = aileBayrakMatAl(aile, r);
  const altinMat = r > 0 ? RUTBE_ALTIN_MAT[r] : null;
  mesh.traverse(o => {
    if (!o.isMesh || o.userData?.sabitGolge) return;
    const rol = o.userData?.rol;
    if (rol === 'bayrak') {
      o.material = bayrakMat;
    } else if (rol === 'altin') {
      if (!o.userData._bazAltinMat) o.userData._bazAltinMat = o.material;
      o.material = altinMat || o.userData._bazAltinMat;
    }
  });
}
// Her aile ve kademe için 3D geometri ve doku YALNIZCA 1 KEZ üretilir; dinamik doğuşlarda <0.1ms clone() yapılır
// ve yerel oyuncunun M.yan / M.yelken materyallerine ASLA dokunulmaz!
const AILE_MAT_HAVUZU = new Map();
const AILE_PROTO_HAVUZU = new Map();

function aileMateryalAl(aile, gt, kt) {
  const boya = AILE_GORUNUM[aile.id]?.koyuBoya || kt?.boya || aile.boya || gt?.boya || null;
  const yelkenOpt = kt?.yelken || null;
  const yuksekMi = (kt?.sv || 1) >= 5 || kt?.tip === 'buyuk' || (kt?.kademe || 1) >= 3;
  const f = typeof yelkenOpt?.float === 'number' ? yelkenOpt.float : (yuksekMi ? 0.04 : 0.22);
  const anahtar = `${aile.id}:${gt?.id || 'v'}:${boya?.id || 'b'}:${yelkenOpt?.paketId || 'sv2'}:${Math.round(f * 100)}`;
  let set = AILE_MAT_HAVUZU.get(anahtar);
  if (set) return set;

  let kaplamaMat = HD_MESE_GOVDE;
  let guverteMat = HD_MESE_GUVERTE;
  let altinMat = SABIT.altin;
  if (boya) {
    const gd = govdeDokusu(boya);
    gd.anisotropy = 8;
    kaplamaMat = new THREE.MeshStandardMaterial({
      map: gd,
      roughness: boya.bitis === 'zirhli' ? .46 : .62,
      metalness: boya.bitis === 'zirhli' ? .28 : .10
    });
    kaplamaMat.polygonOffset = true;
    kaplamaMat.polygonOffsetFactor = 1;
    kaplamaMat.polygonOffsetUnits = 1;
    const guvD = guverteDokusu(boya.guverte || boya.govde || '#261b14');
    guvD.anisotropy = 8;
    guverteMat = new THREE.MeshStandardMaterial({ map: guvD, roughness: .90 });
    guverteMat.polygonOffset = true;
    guverteMat.polygonOffsetFactor = 1;
    guverteMat.polygonOffsetUnits = 1;
    altinMat = new THREE.MeshStandardMaterial({
      color: boya.susleme || '#c89432',
      roughness: .40,
      metalness: boya.bitis === 'zirhli' ? .55 : .45
    });
  }

  // Yüksek seviye ve büyük aile gemileri Float SV.3 Tersane Çıkışı (0.04), alt kademeler Tuz Görmemiş (0.16–0.28) kumaş!
  const ydMeta = AILE_GORUNUM[aile.id]?.yelkenDesen || { temelRenk: '#b8a88e', amblem: '#3a2414', amblem2: '#e2c484', desen: 'kurukafa', tohum: 704 };
  const yd = floatYelkenDokusu({
    gorselId: yelkenOpt?.paketId || null,
    temelRenk: ydMeta.temelRenk,
    amblem: ydMeta.amblem,
    amblem2: ydMeta.amblem2,
    desen: ydMeta.desen,
    float: f,
    tohum: ydMeta.tohum
  });
  const tersaneMi = f < 0.10;
  const yelkenMat = new THREE.MeshStandardMaterial({
    map: yd,
    emissiveMap: tersaneMi ? yd : null,
    color: 0xffffff,
    emissive: tersaneMi ? 0xffffff : 0x000000,
    emissiveIntensity: tersaneMi ? 0.14 : 0,
    roughness: tersaneMi ? 0.56 : 0.88,
    metalness: tersaneMi ? 0.08 : 0,
    side: THREE.DoubleSide,
    alphaTest: .42
  });
  const bayrakMat = aileBayrakMatAl(aile);

  set = { kaplamaMat, guverteMat, altinMat, yelkenMat, bayrakMat, yelkenOpt, boya, ydMeta, float: f };
  AILE_MAT_HAVUZU.set(anahtar, set);
  return set;
}

export function aileYelkenleriniTazele() {
  for (const set of AILE_MAT_HAVUZU.values()) {
    if (!set.yelkenOpt?.paketId) continue;
    const f = typeof set.float === 'number' ? set.float : 0.22;
    if (set.yelkenMat.map) set.yelkenMat.map.dispose();
    const yd = floatYelkenDokusu({
      gorselId: set.yelkenOpt.paketId,
      temelRenk: set.ydMeta?.temelRenk || '#241d1c',
      amblem: set.ydMeta?.amblem || '#d65a28',
      amblem2: set.ydMeta?.amblem2 || '#ffe29a',
      desen: set.ydMeta?.desen || 'gunes',
      float: f,
      tohum: set.ydMeta?.tohum || 701
    });
    set.yelkenMat.map = yd;
    if (f < 0.10) set.yelkenMat.emissiveMap = yd;
    set.yelkenMat.needsUpdate = true;
  }
}

// Aile & kademeyi 5'li modern gemi prototip havuzuna (korvet/kalyon/avci/amiral/elit) eşler — 0 ekstra geometri!
function ailePrototipSec(aileId, kt) {
  const k = kt?.kademe || 1;
  const tipler = AILE_GORUNUM[aileId]?.gemiTipleri || ['korvet', 'kalyon', 'avci', 'amiral', 'elit'];
  return tipler[Math.min(tipler.length, k) - 1];
}

export function aileNpcGemisi(ana, aileId, kademe = 1, olcek = 1) {
  const aile = aileBul(aileId);
  const kt = aileKademeBul(aileId, kademe);
  if (!aile || !kt) {
    const yedek = dusmanGemisi(ana, { yelken: 0xefe9dc, bayrak: 0xb3261e });
    yedek.scale.setScalar(olcek || 1);
    return yedek;
  }

  const protoTip = ailePrototipSec(aile.id, kt);
  const protoAnahtar = `${aile.id}:${kt.kademe}:${protoTip}`;
  let proto = AILE_PROTO_HAVUZU.get(protoAnahtar);
  if (!proto) {
    const armaDna = kt.armaDna || {};
    const gt = GOVDE_TIPLERI.find(g => g.id === (armaDna.govdeTip || aile.govdeTip)) || GOVDE_TIPLERI[0];
    // Paylaşımlı 6 modern prototipten klonla (GPU BufferGeometry %100 paylaşılır, sadece aile yelken & gövde materyali giydirilir!)
    const grup = modernNpcPrototipAl(protoTip).clone();
    grup.rotation.order = 'YXZ';

    const mat = aileMateryalAl(aile, gt, kt);
    grup.traverse(o => {
      if (!o.isMesh || o.userData?.sabitGolge) return;
      const rol = o.userData?.rol;
      if (rol === 'bayrak') {
        o.material = mat.bayrakMat;
      } else if (rol === 'yelken' || rol === 'yelkenDuz') {
        o.material = mat.yelkenMat;
      } else if (rol === 'altin') {
        o.material = mat.altinMat;
      } else if (rol === 'siyah') {
        o.material = SABIT.siyah;
      } else if (rol === 'kahve') {
        o.material = SABIT.kahve;
      } else if (rol === 'govde') {
        o.material = [mat.kaplamaMat, mat.kaplamaMat, mat.guverteMat, M.koyu, mat.kaplamaMat, mat.kaplamaMat];
      }
    });
    proto = grup;
    AILE_PROTO_HAVUZU.set(protoAnahtar, proto);
  }

  const klon = proto.clone();
  klon.rotation.order = 'YXZ';
  const govde = klon.children.find(c => c.userData?.npcGovde);
  const glbCfg = NPC_GLB_HARITA[protoTip] || NPC_GLB_HARITA.korvet;
  const kademeBoya = AILE_GORUNUM[aile.id]?.kademeGlbBoya?.[kt.kademe] || null;
  if (govde && glbCfg) {
    glbGovdeYerlestir(govde, {
      ...glbCfg,
      tema: kademeBoya ? `${aile.id}_k${kt.kademe}` : aile.id,
      boya: kademeBoya ? { ...kademeBoya, id: 'elit_ozel' } : null
    });
  }
  klon.scale.setScalar(olcek || kt.olcek || 1);
  return klon;
}

// Çevrimiçi gerçek oyuncu gemisi: ANA GEMİYLE %100 AYNI HD GÖVDE, HD AHŞAP GÜVERTE, ANİZOTROPİK FLOAT YELKEN & CANLI RÜZGÂR ANİMASYONU!
const UZAK_PAKET_RENK = {
  kizil_korsan: { temelRenk: '#85161e', amblem: '#e8c45e', amblem2: '#fff2b0', desen: 'kurukafa' },
  zumrut_kraken: { temelRenk: '#0e6036', amblem: '#e6c35a', amblem2: '#fff0b2', desen: 'pusula' },
  obsidyen_anka: { temelRenk: '#171b22', amblem: '#ffbe2e', amblem2: '#ffe98a', desen: 'gunes' },
  cellat_sancagi: { temelRenk: '#540c10', amblem: '#ffd478', amblem2: '#ff3b2f', desen: 'kurukafa' }
};
const UZAK_BAYRAK = new THREE.MeshStandardMaterial({ color: 0x1e1814, side: THREE.DoubleSide, roughness: .78 });
// Paylaşımlı Float Doku Önbelleği: Aynı yelkeni takan 10 kaptan tek GPU dokusunu paylaşır (0 takılma, 0 ekstra VRAM!)
const UZAK_YELKEN_DOKU_CACHE = new Map();

function uzakFloatDokuAl(pktId, pkt, f) {
  const anahtar = `${pktId}:${Math.round(f * 25)}`;
  let d = UZAK_YELKEN_DOKU_CACHE.get(anahtar);
  if (!d) {
    const esya = { gorselId: pktId, ...pkt, float: f, tohum: 701 + Math.round(f * 10) };
    d = floatYelkenDokusu(esya);
    d.anisotropy = 8;
    UZAK_YELKEN_DOKU_CACHE.set(anahtar, d);
  }
  return d;
}
export function uzakYelkenOnbellegiTemizle() {
  for (const d of UZAK_YELKEN_DOKU_CACHE.values()) d.dispose();
  UZAK_YELKEN_DOKU_CACHE.clear();
}

export function uzakKaptanYelkenGuncelle(mesh, opt = {}) {
  const ym = mesh?.userData?.yelkenMat;
  const yd = mesh?.userData?.yelkenDuzMat;
  if (!ym || !yd) return;
  const pktId = opt.yelkenPaket || '';
  const f = Math.max(0, Math.min(1, opt.yelkenFloat ?? .22));
  const elitPkt = pktId ? OZEL_YELKEN_PAKETLERI.find(p => p.id === pktId || p.gorselId === pktId) : null;
  const pkt = elitPkt
    ? { temelRenk: elitPkt.temelRenk || '#241e18', amblem: elitPkt.amblem || '#ffe278', amblem2: elitPkt.amblem2 || '#ffffff', desen: elitPkt.desen || 'tac' }
    : UZAK_PAKET_RENK[pktId] || (pktId && YELKEN_GORSEL_URL[pktId] ? { temelRenk: opt.yelken || '#241e18', amblem: '#ffe278', amblem2: '#ffffff', desen: 'tac' } : null);
  const gorselId = elitPkt?.gorselId || pktId;
  if (pkt && gorselId) {
    // Ana gemideki yelkenFloatUygula ile %100 birebir aynı kumaş rengi, ön flok/arka randa dokusu ve parlaklık!
    const temelHex = gorselKumasRengi(gorselId, pkt.temelRenk || '#dfd5be');
    const d = uzakFloatDokuAl(gorselId, { ...pkt, temelRenk: temelHex }, f);
    ym.map = ym.emissiveMap = d;
    ym.color.set(0xffffff);
    const parlak = f < .10 ? .16 : f < .28 ? .07 : f < .45 ? .02 : 0;
    ym.roughness = f < .10 ? .56 : Math.min(1, .84 + f * .16);
    ym.metalness = f < .10 ? .08 : 0;
    ym.emissive.set(0xffffff);
    ym.emissiveIntensity = parlak;
    ym.alphaTest = .42;
    ym.needsUpdate = true;
    const renk = floatRenk(temelHex, f);
    yd.map = flokDokusuAl(renk, f);
    yd.color.set(0xffffff);
    yd.emissive.set(f < .20 ? renk : '#000000');
    yd.emissiveIntensity = f < .10 ? .14 : f < .20 ? .06 : 0;
    yd.roughness = ym.roughness;
    yd.needsUpdate = true;
  } else {
    // Sade keten yelken (ana gemideki sade keten dokusuyla birebir aynı netlik!)
    const sadeD = uzakFloatDokuAl('__sade__', { temelRenk: '#dfd4bc', amblem: '#dfd4bc', amblem2: '#dfd4bc', desen: 'sade' }, .22);
    ym.map = ym.emissiveMap = sadeD;
    ym.color.set(0xffffff);
    ym.roughness = .92; ym.metalness = 0;
    ym.emissive.set(0x000000); ym.emissiveIntensity = 0;
    ym.alphaTest = .42;
    ym.needsUpdate = true;
    yd.map = flokDokusuAl('#dfd4bc', .22);
    yd.color.set(0xffffff);
    yd.emissive.set(0x000000); yd.emissiveIntensity = 0;
    yd.roughness = .92;
    yd.needsUpdate = true;
  }
}

// 1 Seferlik HD Gemi Prototip Havuzu: Her gemi modeli (Şalopa → Doğu Fırkateyn) yalnızca 1 kez üretilir,
// diğer tüm çevrimiçi kaptanlar aynı GPU geometrilerini <0.1 ms içinde klonlayarak sıfır kasmayla doğar!
const GEMI_PROTOTIP_HAVUZU = new Map();
function gemiPrototipAl(model) {
  let proto = GEMI_PROTOTIP_HAVUZU.get(model.id);
  if (!proto) {
    const armaOpt = { ...(model.armaDna || {}), govdeUzunluk: model.govdeUzunluk || 1, prototip: true };
    proto = gemiYap(armaOpt);
    GEMI_PROTOTIP_HAVUZU.set(model.id, proto);
  }
  return proto;
}

// Paylaşımlı Prosedürel Gövde Boya Önbelleği: Hem model varsayılan boyası (Kuzey İmparatoru vb.) hem de
// oyuncunun özel 3 renkli gövde boyası tüm uzak kaptan gemilerinde yerel gemiyle %100 birebir çizilir (Zero-GC!).
const UZAK_PROSEDUR_BOYA_CACHE = new Map();
function uzakProsedurBoyaSetAl(boya) {
  if (!boya) {
    return {
      yan: HD_MESE_GOVDE,
      guverte: HD_MESE_GUVERTE,
      altin: SABIT.altin,
      siyah: SABIT.siyah,
      kahve: SABIT.kahve
    };
  }
  const bitis = boya.bitis || 'eskitme';
  const gov = (boya.govde || '#6a3c1d').toLowerCase();
  const guv = (boya.guverte || gov).toLowerCase();
  const ser = (boya.susleme || boya.serit || '#e5ba4c').toLowerCase();
  const dir = (boya.direk || '#141214').toLowerCase();
  const anahtar = `${bitis}|${gov}|${guv}|${ser}|${dir}`;
  let set = UZAK_PROSEDUR_BOYA_CACHE.get(anahtar);
  if (set) return set;

  const gd = govdeDokusu({ ...boya, bitis, govde: gov, guverte: guv, serit: ser, susleme: ser, direk: dir });
  gd.anisotropy = 8;
  const yan = new THREE.MeshStandardMaterial({
    map: gd,
    roughness: bitis === 'lake' ? .38 : bitis === 'zirhli' ? .42 : .62,
    metalness: bitis === 'zirhli' ? .34 : bitis === 'lake' ? .14 : .06
  });
  yan.polygonOffset = true;
  yan.polygonOffsetFactor = 1;
  yan.polygonOffsetUnits = 1;

  const guvD = guverteDokusu(guv);
  guvD.anisotropy = 8;
  const guverte = new THREE.MeshStandardMaterial({ map: guvD, roughness: .90 });
  guverte.polygonOffset = true;
  guverte.polygonOffsetFactor = 1;
  guverte.polygonOffsetUnits = 1;

  const kahve = new THREE.MeshStandardMaterial({ color: new THREE.Color(guv).multiplyScalar(.72), roughness: .82 });
  const altin = new THREE.MeshStandardMaterial({
    color: ser,
    metalness: bitis === 'zirhli' ? .72 : .58,
    roughness: bitis === 'lake' ? .28 : .35
  });
  const siyah = new THREE.MeshStandardMaterial({ color: dir, roughness: .65 });

  set = { yan, guverte, altin, siyah, kahve };
  UZAK_PROSEDUR_BOYA_CACHE.set(anahtar, set);
  return set;
}

export function uzakKaptanGemisi(_ana, opt = {}) {
  const model = GEMI_MODELLERI.find(x => x.id === opt.gemiModeli) || GEMI_MODELLERI[0];
  const proto = gemiPrototipAl(model);
  const m = proto.grup.clone();
  // İzole gövde/direk/süsleme slotları + paylaşımlı GPU geometrileri + oyuncuya özel Float yelken materyalleri!
  const ym = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9, side: THREE.DoubleSide, alphaTest: .42 });
  const yd = new THREE.MeshStandardMaterial({ color: 0xdfd4bc, roughness: .9, side: THREE.DoubleSide });
  const boyaSlotlari = { govdeler: [], yanlar: [], guverteler: [], altinlar: [], siyahlar: [], kahveler: [] };
  let bayrakMesh = null, bayrakGeo = null;
  m.traverse(o => {
    if (!o.isMesh) return;
    if (o.userData?.bayrak) {
      o.geometry = o.geometry.clone(); // Her kaptanın bayrağı bağımsız dalgalanır
      o.material = UZAK_BAYRAK;
      bayrakMesh = o;
      bayrakGeo = o.geometry;
    } else if (o.material === M.yelken) {
      o.material = ym;
      o.receiveShadow = false;
    } else if (o.material === M.yelkenDuz) {
      o.material = yd;
      o.receiveShadow = false;
    } else if (o.material === M.altin) {
      o.material = SABIT.altin;
      boyaSlotlari.altinlar.push(o);
    } else if (o.material === M.siyah) {
      o.material = SABIT.siyah;
      boyaSlotlari.siyahlar.push(o);
    } else if (o.material === M.kahve) {
      o.material = SABIT.kahve;
      boyaSlotlari.kahveler.push(o);
    } else if (o.material === M.yan) {
      o.material = HD_MESE_GOVDE;
      boyaSlotlari.yanlar.push(o);
    } else if (o.material === M.guverte) {
      o.material = HD_MESE_GUVERTE;
      boyaSlotlari.guverteler.push(o);
    } else if (Array.isArray(o.material)) {
      o.material = [HD_MESE_GOVDE, HD_MESE_GOVDE, HD_MESE_GUVERTE, M.koyu, HD_MESE_GOVDE, HD_MESE_GOVDE];
      boyaSlotlari.govdeler.push(o);
    }
  });
  m.scale.setScalar(model.olcek || 1);
  m.userData.yelkenMat = ym;
  m.userData.yelkenDuzMat = yd;
  m.userData.boyaSlotlari = boyaSlotlari;
  m.userData.gemiObj = bayrakMesh && bayrakGeo ? { bayrak: bayrakMesh, bayrakG: bayrakGeo } : null;
  m.userData.modelId = model.id;
  uzakKaptanYelkenGuncelle(m, opt);
  uzakKaptanBoyaGuncelle(m, opt);
  return m;
}

// "bitis|#govde|#guverte|#serit" → Elit 3 renkli gövde boya nesnesi (geçersizse null = varsayılan boya)
export function govdeBoyaCoz(kod) {
  if (typeof kod !== 'string' || !kod) return null;
  const [bitis, govde, guverte, serit] = kod.split('|');
  if (!/^#[0-9a-fA-F]{6}$/.test(govde || '') || !/^#[0-9a-fA-F]{6}$/.test(guverte || '') || !/^#[0-9a-fA-F]{6}$/.test(serit || '')) return null;
  return { id: 'elit_ozel', ad: 'Özel Elit Boya', bitis: bitis || 'zirhli', govde, guverte, serit, susleme: serit, direk: '#0e0c0d' };
}

// Uzak kaptanın hem 3D GLB hem prosedürel gövdesini (Kuzey İmparatoru, Kuzey Kalyonu, Elit Gemi vb.)
// kendi gemisinde gördüğü özel boya veya modelin varsayılan boyasıyla birebir boyar.
export function uzakKaptanBoyaGuncelle(mesh, opt = {}) {
  const model = GEMI_MODELLERI.find(x => x.id === (mesh?.userData?.modelId || opt.gemiModeli));
  const ozelBoya = govdeBoyanabilirMi(model) ? govdeBoyaCoz(opt.govdeBoya) : null;
  const varsayilanBoya = model?.boya || model?.armaDna?.boya || null;
  const etkinBoya = ozelBoya || varsayilanBoya;

  // 1) Prosedürel gövde, güverte, şerit, direk ve süsleme materyalleri
  const slot = mesh?.userData?.boyaSlotlari;
  if (slot) {
    const set = uzakProsedurBoyaSetAl(etkinBoya);
    for (const g of slot.govdeler) g.material = [set.yan, set.yan, set.guverte, M.koyu, set.yan, set.yan];
    for (const y of slot.yanlar) y.material = set.yan;
    for (const d of slot.guverteler) d.material = set.guverte;
    for (const a of slot.altinlar) a.material = set.altin;
    for (const s of slot.siyahlar) s.material = set.siyah;
    for (const k of slot.kahveler) k.material = set.kahve;
  }

  // 2) 3D GLB gövde varsa aynı boyayı GLB'ye de uygula
  const glbOpt = model?.armaDna?.glbGovde;
  if (glbOpt) {
    let govde = null;
    mesh.traverse(o => { if (!govde && o.userData?.glbKaynakUrl) govde = o; });
    if (govde) glbGovdeYerlestir(govde, { ...glbOpt, boya: ozelBoya });
  }
}

// Suda yüzen altın parlayan ganimet sandığı (+ paylaşımlı geometriler → 0 geometri tekrarı!)
const SANDIK_AHSAP = new THREE.MeshStandardMaterial({ color: 0x6b3e1a, roughness: .7 });
const SANDIK_ALTIN = new THREE.MeshStandardMaterial({ color: 0xffd25a, emissive: 0xd9921a, emissiveIntensity: .65, roughness: .3, metalness: .65 });
const SANDIK_KUTU_G = new THREE.BoxGeometry(2.6, 1.7, 1.9);
const SANDIK_BANT_G = new THREE.BoxGeometry(2.72, .32, 2.02);
const SANDIK_KILIT_G = new THREE.BoxGeometry(.48, .52, 2.08);
const SANDIK_SUTUN_NORMAL_G = new THREE.CylinderGeometry(.25, 1.25, 11, 10, 1, true);
const SANDIK_SUTUN_NADIR_G = new THREE.CylinderGeometry(.25, 1.25, 16, 10, 1, true);
const SANDIK_HALKA_G = new THREE.RingGeometry(2.1, 2.6, 20);
const SANDIK_SUTUN_NORMAL_M = new THREE.MeshBasicMaterial({ color: 0xffd566, transparent: true, opacity: .26, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const SANDIK_SUTUN_NADIR_M = new THREE.MeshBasicMaterial({ color: 0x5effb8, transparent: true, opacity: .38, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const SANDIK_HALKA_NORMAL_M = new THREE.MeshBasicMaterial({ color: 0xffd566, transparent: true, opacity: .65, side: THREE.DoubleSide, depthWrite: false });
const SANDIK_HALKA_NADIR_M = new THREE.MeshBasicMaterial({ color: 0x5effb8, transparent: true, opacity: .65, side: THREE.DoubleSide, depthWrite: false });

export function sandikYap(nadir = false) {
  const g = new THREE.Group();
  const kutu = new THREE.Mesh(SANDIK_KUTU_G, SANDIK_AHSAP);
  kutu.position.y = .85; kutu.castShadow = true; g.add(kutu);
  const bant = new THREE.Mesh(SANDIK_BANT_G, SANDIK_ALTIN);
  bant.position.y = 1.25; g.add(bant);
  const kilit = new THREE.Mesh(SANDIK_KILIT_G, SANDIK_ALTIN);
  kilit.position.y = 1.05; g.add(kilit);

  const sutun = new THREE.Mesh(nadir ? SANDIK_SUTUN_NADIR_G : SANDIK_SUTUN_NORMAL_G, nadir ? SANDIK_SUTUN_NADIR_M : SANDIK_SUTUN_NORMAL_M);
  sutun.position.y = nadir ? 8.5 : 6;
  g.add(sutun);

  const halka = new THREE.Mesh(SANDIK_HALKA_G, nadir ? SANDIK_HALKA_NADIR_M : SANDIK_HALKA_NORMAL_M);
  halka.rotation.x = -Math.PI / 2; halka.position.y = .3; g.add(halka);
  g.userData.sutun = sutun; g.userData.halka = halka;
  return g;
}

// 6: Suda yüzen Barut Fıçısı (Deniz Mayını — paylaşımlı geometriler)
const FICI_GOVDE = new THREE.MeshStandardMaterial({ color: 0x3b1e12, roughness: .75 });
const FICI_KIZIL = new THREE.MeshStandardMaterial({ color: 0xd93224, emissive: 0x6b1008, emissiveIntensity: .55, roughness: .4 });
const FICI_GOV_G = new THREE.CylinderGeometry(1.1, 1.1, 2.2, 10);
const FICI_SERIT_G = new THREE.CylinderGeometry(1.16, 1.16, .48, 10);
const FICI_HALKA_G = new THREE.RingGeometry(8.6, 9.2, 28);
export function ficiYap() {
  const g = new THREE.Group();
  const gov = new THREE.Mesh(FICI_GOV_G, FICI_GOVDE);
  gov.position.y = .7; gov.castShadow = true; g.add(gov);
  const serit = new THREE.Mesh(FICI_SERIT_G, FICI_KIZIL);
  serit.position.y = .95; g.add(serit);
  const tehlike = new THREE.Mesh(
    FICI_HALKA_G,
    new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false })
  );
  tehlike.rotation.x = -Math.PI / 2; tehlike.position.y = .25; g.add(tehlike);
  g.userData.halka = tehlike;
  return g;
}

// 4: 3D Zıpkın & Halat efekti — sabit 12-slot Zero-GC havuz!
export function zipkinEfektKur(S) {
  const HAVUZ = 12;
  const mizrakG = new THREE.CylinderGeometry(.08, .18, 4.4, 6);
  mizrakG.rotateX(Math.PI / 2);
  const mizrakM = new THREE.MeshStandardMaterial({ color: 0xe6f0ff, emissive: 0x45a8ff, emissiveIntensity: .6, metalness: .7, roughness: .25 });
  const slotlar = [];
  let idx = 0;

  for (let i = 0; i < HAVUZ; i++) {
    const m = new THREE.Mesh(mizrakG, mizrakM);
    m.visible = false;
    S.add(m);
    const posArr = new Float32Array(6);
    const ipG = new THREE.BufferGeometry();
    ipG.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const ipM = new THREE.LineBasicMaterial({ color: 0xf2d9a0, transparent: true, opacity: .88 });
    const ip = new THREE.Line(ipG, ipM);
    ip.visible = false;
    ip.frustumCulled = false;
    S.add(ip);
    slotlar.push({ m, ip, posArr, aktif: false, ox: 0, oy: 0, oz: 0, tx: 0, ty: 0, tz: 0, t: 0, L: .48 });
  }

  function firlat(ox, oy, oz, tx, ty, tz) {
    const z = slotlar[idx++ % HAVUZ];
    z.aktif = true;
    z.ox = ox; z.oy = oy; z.oz = oz;
    z.tx = tx; z.ty = ty; z.tz = tz;
    z.t = 0; z.L = .48;
    z.m.position.set(ox, oy, oz);
    z.m.lookAt(tx, ty, tz);
    z.m.visible = true;
    z.posArr[0] = ox; z.posArr[1] = oy; z.posArr[2] = oz;
    z.posArr[3] = ox; z.posArr[4] = oy; z.posArr[5] = oz;
    z.ip.geometry.attributes.position.needsUpdate = true;
    z.ip.material.opacity = .88;
    z.ip.visible = true;
  }

  function guncelle(dt) {
    for (let i = 0; i < HAVUZ; i++) {
      const z = slotlar[i];
      if (!z.aktif) continue;
      z.t += dt;
      if (z.t >= z.L) {
        z.aktif = false;
        z.m.visible = false;
        z.ip.visible = false;
        continue;
      }
      const k = Math.min(1, z.t / .22);
      const x = z.ox + (z.tx - z.ox) * k, y = z.oy + (z.ty - z.oy) * k + Math.sin(k * Math.PI) * 2.2, zz = z.oz + (z.tz - z.oz) * k;
      z.m.position.set(x, y, zz);
      z.posArr[3] = x; z.posArr[4] = y; z.posArr[5] = zz;
      z.ip.geometry.attributes.position.needsUpdate = true;
      if (z.t > .25) {
        const sol = Math.max(0, 1 - (z.t - .25) / (z.L - .25));
        z.ip.material.opacity = sol * .88;
      }
    }
  }
  return { firlat, guncelle };
}
