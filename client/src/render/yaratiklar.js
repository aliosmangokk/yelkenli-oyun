import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';
import { GEMI_MODELLERI } from '../../../shared/ekipman.js';
import { dusmanGemisi, gemiYap, M, HD_MESE_GOVDE, HD_MESE_GUVERTE, SABIT, floatYelkenDokusu, floatRenk } from './gemi.js';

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

// Sv.5 Devasa Amiral Boss Kalyonu (4 direk · 2 kat beyaz varsayılan keten yelkenler!)
export function bossGemisi(ana, stil = {}) {
  const m = dusmanGemisi(ana, { yelken: 0xefe9dc, bayrak: 0xf5c443, ...stil });
  m.scale.setScalar(stil.olcek || 1.42);
  return m;
}

// Çevrimiçi gerçek oyuncu gemisi: ANA GEMİYLE %100 AYNI HD GÖVDE, HD AHŞAP GÜVERTE, ANİZOTROPİK FLOAT YELKEN & CANLI RÜZGÂR ANİMASYONU!
const UZAK_PAKET_RENK = {
  kizil_korsan: { temelRenk: '#85161e', amblem: '#e8c45e', amblem2: '#fff2b0', desen: 'kurukafa' },
  zumrut_kraken: { temelRenk: '#0e6036', amblem: '#e6c35a', amblem2: '#fff0b2', desen: 'pusula' },
  obsidyen_anka: { temelRenk: '#171b22', amblem: '#ffbe2e', amblem2: '#ffe98a', desen: 'gunes' }
};
const UZAK_BAYRAK = new THREE.MeshStandardMaterial({ color: 0x5ef0ff, side: THREE.DoubleSide, roughness: .65, emissive: 0x164a5c, emissiveIntensity: .35 });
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
  const pkt = UZAK_PAKET_RENK[pktId];
  if (pkt) {
    const d = uzakFloatDokuAl(pktId, pkt, f);
    ym.map = ym.emissiveMap = d;
    ym.color.set(0xffffff);
    const parlak = f < .10 ? .36 : f < .28 ? .14 : f < .45 ? .04 : 0;
    ym.roughness = f < .10 ? .30 : Math.min(1, .84 + f * .16);
    ym.metalness = f < .10 ? .24 : 0;
    ym.emissive.set(0xffffff);
    ym.emissiveIntensity = parlak;
    ym.alphaTest = .42;
    ym.needsUpdate = true;
    const renk = floatRenk(pkt.temelRenk, f);
    yd.color.set(renk);
    yd.emissive.set(f < .20 ? renk : '#000000');
    yd.emissiveIntensity = f < .10 ? .22 : f < .20 ? .08 : 0;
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
    yd.color.set('#dfd4bc');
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
    const armaOpt = { ...(model.armaDna || {}), govdeUzunluk: model.govdeUzunluk || 1 };
    proto = gemiYap(armaOpt);
    GEMI_PROTOTIP_HAVUZU.set(model.id, proto);
  }
  return proto;
}

export function uzakKaptanGemisi(_ana, opt = {}) {
  const model = GEMI_MODELLERI.find(x => x.id === opt.gemiModeli) || GEMI_MODELLERI[0];
  const proto = gemiPrototipAl(model);
  const m = proto.grup.clone();
  // İzole HD meşe gövde & güverte + paylaşımlı GPU geometrileri + oyuncuya özel Float yelken materyalleri!
  const ym = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9, side: THREE.DoubleSide, alphaTest: .42 });
  const yd = new THREE.MeshStandardMaterial({ color: 0xdfd4bc, roughness: .9, side: THREE.DoubleSide });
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
    } else if (o.material === M.siyah) {
      o.material = SABIT.siyah;
    } else if (o.material === M.kahve) {
      o.material = SABIT.kahve;
    } else if (Array.isArray(o.material)) {
      o.material = [HD_MESE_GOVDE, HD_MESE_GOVDE, HD_MESE_GUVERTE, M.koyu, HD_MESE_GOVDE, HD_MESE_GOVDE];
    }
  });
  m.scale.setScalar(model.olcek || 1);
  m.userData.yelkenMat = ym;
  m.userData.yelkenDuzMat = yd;
  m.userData.gemiObj = bayrakMesh && bayrakGeo ? { bayrak: bayrakMesh, bayrakG: bayrakGeo } : null;
  uzakKaptanYelkenGuncelle(m, opt);
  return m;
}

// Suda yüzen altın parlayan ganimet sandığı (+ yukarı uzanan ince ışık sütunu)
const SANDIK_AHSAP = new THREE.MeshStandardMaterial({ color: 0x6b3e1a, roughness: .7 });
const SANDIK_ALTIN = new THREE.MeshStandardMaterial({ color: 0xffd25a, emissive: 0xd9921a, emissiveIntensity: .65, roughness: .3, metalness: .65 });
export function sandikYap(nadir = false) {
  const g = new THREE.Group();
  const kutu = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.7, 1.9), SANDIK_AHSAP);
  kutu.position.y = .85; kutu.castShadow = true; g.add(kutu);
  const bant = new THREE.Mesh(new THREE.BoxGeometry(2.72, .32, 2.02), SANDIK_ALTIN);
  bant.position.y = 1.25; g.add(bant);
  const kilit = new THREE.Mesh(new THREE.BoxGeometry(.48, .52, 2.08), SANDIK_ALTIN);
  kilit.position.y = 1.05; g.add(kilit);

  // Uzaktan görülen altın/zümrüt ışık sütunu
  const isikRenk = nadir ? 0x5effb8 : 0xffd566;
  const sutun = new THREE.Mesh(
    new THREE.CylinderGeometry(.25, 1.25, nadir ? 16 : 11, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: isikRenk, transparent: true, opacity: nadir ? .38 : .26, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  sutun.position.y = nadir ? 8.5 : 6;
  g.add(sutun);

  const halka = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.6, 20),
    new THREE.MeshBasicMaterial({ color: isikRenk, transparent: true, opacity: .65, side: THREE.DoubleSide, depthWrite: false })
  );
  halka.rotation.x = -Math.PI / 2; halka.position.y = .3; g.add(halka);
  g.userData.sutun = sutun; g.userData.halka = halka;
  return g;
}

// 6: Suda yüzen Barut Fıçısı (Deniz Mayını)
const FICI_GOVDE = new THREE.MeshStandardMaterial({ color: 0x3b1e12, roughness: .75 });
const FICI_KIZIL = new THREE.MeshStandardMaterial({ color: 0xd93224, emissive: 0x6b1008, emissiveIntensity: .55, roughness: .4 });
export function ficiYap() {
  const g = new THREE.Group();
  const gov = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 10), FICI_GOVDE);
  gov.position.y = .7; gov.castShadow = true; g.add(gov);
  const serit = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, .48, 10), FICI_KIZIL);
  serit.position.y = .95; g.add(serit);
  const tehlike = new THREE.Mesh(
    new THREE.RingGeometry(8.6, 9.2, 28),
    new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false })
  );
  tehlike.rotation.x = -Math.PI / 2; tehlike.position.y = .25; g.add(tehlike);
  g.userData.halka = tehlike;
  return g;
}

// 4: 3D Zıpkın & Halat efekti havuzu
export function zipkinEfektKur(S) {
  const aktif = [];
  const mizrakG = new THREE.CylinderGeometry(.08, .18, 4.4, 6);
  mizrakG.rotateX(Math.PI / 2);
  const mizrakM = new THREE.MeshStandardMaterial({ color: 0xe6f0ff, emissive: 0x45a8ff, emissiveIntensity: .6, metalness: .7, roughness: .25 });
  const ipM = new THREE.LineBasicMaterial({ color: 0xf2d9a0, transparent: true, opacity: .88 });

  function firlat(ox, oy, oz, tx, ty, tz) {
    const m = new THREE.Mesh(mizrakG, mizrakM);
    m.position.set(ox, oy, oz);
    m.lookAt(tx, ty, tz);
    S.add(m);
    const ipG = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(ox, oy, oz), new THREE.Vector3(ox, oy, oz)]);
    const ip = new THREE.Line(ipG, ipM.clone());
    S.add(ip);
    aktif.push({ m, ip, ox, oy, oz, tx, ty, tz, t: 0, L: .48 });
  }

  function guncelle(dt) {
    for (let i = aktif.length - 1; i >= 0; i--) {
      const z = aktif[i]; z.t += dt;
      const k = Math.min(1, z.t / .22);
      const x = z.ox + (z.tx - z.ox) * k, y = z.oy + (z.ty - z.oy) * k + Math.sin(k * Math.PI) * 2.2, zz = z.oz + (z.tz - z.oz) * k;
      z.m.position.set(x, y, zz);
      const pos = z.ip.geometry.attributes.position;
      pos.setXYZ(1, x, y, zz); pos.needsUpdate = true;
      if (z.t > .25) {
        const sol = Math.max(0, 1 - (z.t - .25) / (z.L - .25));
        z.ip.material.opacity = sol * .88;
      }
      if (z.t >= z.L) {
        S.remove(z.m); S.remove(z.ip); z.ip.geometry.dispose(); z.ip.material.dispose();
        aktif.splice(i, 1);
      }
    }
  }
  return { firlat, guncelle };
}
