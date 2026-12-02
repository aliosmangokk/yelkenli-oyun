import * as THREE from 'three';
import { AYAR, LIMAN, limanda, dalga, yeniGemi, canHizCarpani, oyuncuSur, kalkanAdim, kalkanAc, tamirAc, limanTamirAdim, salvo, bordaAtis, bordaYonu, gulleAdim, isabet, dusmanYerlestir, dusmanAdim, oyuncuOlumAdim, yayYuksekligi, hasarVer } from '../../shared/sim.js';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiYap, dusmanGemisi, gemiPoz, yelkenGuncelle, KAPLAMALAR, kaplamaUygula, yelkenFloatUygula, govdeBoyaUygula } from './render/gemi.js';
import { dunyaKur } from './render/dunya.js';
import { efektlerKur, canCubugu, kalkanBalonu } from './render/efektler.js';
import { isaretlerKur, gemiHalkasi } from './render/isaretler.js';
import { modelYukle } from './render/model.js';
import { girdiKur } from './girdi.js';
import { sesKur } from './ses.js';
import { envanterKur } from './envanter.js';

// ---- kurulum ----
const hud = document.getElementById('hud');
const ses = sesKur();
// Ses şiddeti oyuncuya uzaklıkla azalır.
const sesG = (x, z) => Math.max(0, Math.min(1, 1.15 - Math.hypot(x - oyuncu.x, z - oyuncu.z) / 160));
const { R, S, C, cv, kameraTakip, ciz, sarsit } = sahneKur(document.getElementById('wrap'), { genislik: () => innerWidth, yukseklik: () => innerHeight });
const deniz = denizKur(S);
const ana = gemiYap(); S.add(ana.grup);
const dunya = dunyaKur(S, deniz);
const fx = efektlerKur(S);
const isaret = isaretlerKur(S);

const oyuncu = yeniGemi({ ...LIMAN.baslangic }); // oyun başlangıç limanının içinden başlar
let kaplamaNo = 0, bildirim = '', bildirimSure = 0;
kaplamaUygula(KAPLAMALAR[0]);
const oyuncuG = { halka: gemiHalkasi(S, 0x6be38a, 0x3bbf5a), can: canCubugu(S, { tip: 'oyuncu', ad: 'SANCAK GEMİSİ' }), kalkan: kalkanBalonu(S, 0x55f0b0) };
const STILLER = [
  { ad: 'KARA KORSAN', yelken: 0x35312d, bayrak: 0xb3261e },
  { ad: 'KIZIL FİLO', yelken: 0x8a2a20, bayrak: 0x151515 },
  { ad: 'KRALİYET FIRKATEYNİ', yelken: 0x2f4060, bayrak: 0xd9a521 }
];
const dusmanlar = STILLER.map((stil, i) => {
  const s = yeniGemi({ ph: i * 1.7 }); dusmanYerlestir(s, oyuncu, true);
  const mesh = dusmanGemisi(ana, stil); S.add(mesh);
  return { ad: stil.ad, s, mesh, halka: gemiHalkasi(S, 0xe2483d), can: canCubugu(S, { tip: 'dusman', ad: stil.ad }), kalkan: kalkanBalonu(S, 0xff4a3a) };
});
modelYukle(ana.grup, dusmanlar.map(d => d.mesh));

// ---- gülleler ----
const gulleler = [], gulleMesh = new Map();
const gulleG = new THREE.SphereGeometry(.43, 10, 8), gulleM = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: .4, metalness: .3 });
const yayNoktasi = (o, p, h, k, out) => out.set(o.x + (p.x - o.x) * k, o.y + (p.y - o.y) * k + 4 * h * k * (1 - k), o.z + (p.z - o.z) * k);
let T = 0, fr = 0;
function gulleEkle(liste, y0, kaynak = null) {
  for (const B of liste) {
    B.oy = y0; B.py = dalga(B.px, B.pz, T) + .2; B.kaynak = kaynak;
    const m = new THREE.Mesh(gulleG, gulleM); m.castShadow = true; m.visible = false; m.position.set(B.ox, y0, B.oz);
    if (B.agir) m.scale.setScalar(1.32);
    S.add(m);
    gulleMesh.set(B, m); gulleler.push(B);
  }
}

// ---- sol üst sinematik yetenek ikonları (Q, W, E, R) ----
const yetUI = ['q', 'w', 'e', 'r'].reduce((acc, k) => {
  const el = document.getElementById('sk-' + k);
  acc[k] = { el, yay: el.querySelector('.yet-yay'), sure: el.querySelector('.yet-sure'), oncekiDoluyor: false };
  return acc;
}, {});
function yetVur(k) {
  const u = yetUI[k]; if (!u) return;
  u.el.classList.remove('vurdu'); void u.el.offsetWidth; u.el.classList.add('vurdu');
}
const altTamirEl = document.getElementById('alt-tamir');
const altTamirYay = altTamirEl.querySelector('.yet-yay');
const altTamirSure = altTamirEl.querySelector('.yet-sure');
const ganimetToast = document.getElementById('ganimet-toast');
let toastZaman = null;
function ganimetBildir(metin, renk) {
  ganimetToast.textContent = metin;
  ganimetToast.style.borderColor = renk || 'rgba(242,196,102,.8)';
  ganimetToast.classList.add('goster');
  clearTimeout(toastZaman);
  toastZaman = setTimeout(() => ganimetToast.classList.remove('goster'), 3600);
}
const env = envanterKur({
  yelkenTakildi(esya, ilk) {
    yelkenFloatUygula(esya);
    if (!ilk) {
      ses.yelkenTak();
      bildirim = 'Yelken takıldı: ' + esya.ad + ' (%' + Math.round(esya.float * 100) + ')';
      bildirimSure = 2.2;
    }
  },
  govdeTakildi(boya, ilk) {
    govdeBoyaUygula(boya);
    if (!ilk) {
      ses.yelkenTak();
      bildirim = 'Gövde boyandı: ' + boya.ad;
      bildirimSure = 2.2;
    }
  },
  topTakildi(topEsya, ilk) {
    oyuncu.hasarCarpan = topEsya.hasarCarpan;
    oyuncu.dolumCarpan = topEsya.dolumCarpan;
    if (!ilk) {
      ses.yelkenTak();
      bildirim = 'Top takıldı: ' + topEsya.ad;
      bildirimSure = 2.2;
    }
  },
  zipkinTakildi(zipEsya, ilk) {
    oyuncu.zipkinGuc = zipEsya.zipkinGuc;
    if (!ilk) {
      ses.yelkenTak();
      bildirim = 'Zıpkın takıldı: ' + zipEsya.ad + ' (Güç ' + zipEsya.zipkinGuc + ')';
      bildirimSure = 2.2;
    }
  },
  sesDusen: () => ses.ganimet(),
  ganimetBildir,
  canvasEl: cv
});
document.getElementById('alt-env').addEventListener('click', () => env.acKapa());
function tamirBaslat() {
  if (oyuncu.hp <= 0) return;
  if (oyuncu.hp >= 100) { bildirim = 'Gemi canı zaten dolu'; bildirimSure = 1.3; return; }
  if (tamirAc(oyuncu)) { ses.tamir(); bildirim = 'Tamir başladı (+' + AYAR.tamirMiktar + ' can)'; bildirimSure = 1.6; }
  else if (oyuncu.tamirCd > 0) { bildirim = 'Tamir doluyor: ' + Math.ceil(oyuncu.tamirCd) + ' sn'; bildirimSure = 1.2; }
}
altTamirEl.addEventListener('click', tamirBaslat);

function yetGuncelle() {
  const dc = oyuncu.dolumCarpan || 1;
  const liste = [
    ['q', oyuncu.solCd, AYAR.solBekleme * dc, 0],
    ['w', oyuncu.ortaCd, AYAR.ortaBekleme * dc, 0],
    ['e', oyuncu.sagCd, AYAR.sagBekleme * dc, 0],
    ['r', oyuncu.shCd, AYAR.kalkanBekleme, oyuncu.sh]
  ];
  for (const [k, cd, max, aktif] of liste) {
    const u = yetUI[k], doluyor = cd > 0 && aktif <= 0, suAnAktif = aktif > 0;
    u.el.classList.toggle('aktif', suAnAktif);
    u.el.classList.toggle('doluyor', doluyor);
    if (suAnAktif) {
      u.yay.style.setProperty('--p', '0deg');
      u.sure.textContent = aktif.toFixed(1);
    } else if (doluyor) {
      const deg = Math.min(360, Math.max(0, (cd / max) * 360));
      u.yay.style.setProperty('--p', deg.toFixed(1) + 'deg');
      u.sure.textContent = cd >= 10 ? Math.ceil(cd) : cd.toFixed(1);
    } else {
      u.yay.style.setProperty('--p', '0deg');
      u.sure.textContent = '';
      if (u.oncekiDoluyor) {
        u.el.classList.remove('hazir-parla'); void u.el.offsetWidth; u.el.classList.add('hazir-parla');
      }
    }
    u.oncekiDoluyor = doluyor;
  }
  // Alt bar 8. kutu (Tamir) durumu
  const tAktif = oyuncu.tamir > 0, tDoluyor = oyuncu.tamirCd > 0 && !tAktif;
  altTamirEl.classList.toggle('aktif', tAktif);
  altTamirEl.classList.toggle('doluyor', tDoluyor);
  if (tAktif) {
    altTamirYay.style.setProperty('--p', '0deg');
    altTamirSure.textContent = oyuncu.tamir.toFixed(1);
  } else if (tDoluyor) {
    const deg = Math.min(360, Math.max(0, (oyuncu.tamirCd / AYAR.tamirBekleme) * 360));
    altTamirYay.style.setProperty('--p', deg.toFixed(1) + 'deg');
    altTamirSure.textContent = oyuncu.tamirCd >= 10 ? Math.ceil(oyuncu.tamirCd) : oyuncu.tamirCd.toFixed(1);
  } else {
    altTamirYay.style.setProperty('--p', '0deg');
    altTamirSure.textContent = '';
  }
}

// ---- AAA Oyuncu Ana Can Baremi (Alt Orta) & Sol Taraf Hedef / Saldıranlar Listesi ----
const oyCanHud = document.getElementById('oyuncu-can-hud');
const oyHpEl = document.getElementById('oy-hp'), oyDolgu = document.getElementById('oy-dolgu'), oyIz = document.getElementById('oy-iz');
const oyAltDolgu = document.getElementById('oy-alt-dolgu');
const oyRozetHiz = document.getElementById('oy-rozet-hiz');
const oyRozetKalkan = document.getElementById('oy-rozet-kalkan'), oyRozetTamir = document.getElementById('oy-rozet-tamir');
const hedefListesiEl = document.getElementById('hedef-listesi');
let oyHayalet = 100, oyBekle = 0, oySonHp = 100;

// Her düşman için sol tarafta alt alta dizilebilen kalıcı AAA hedef kartı (sıfır DOM titremesi)
const dusmanKartlar = new Map();
function hedefKartiAl(d) {
  let k = dusmanKartlar.get(d);
  if (k) return k;
  const el = document.createElement('div');
  el.className = 'hedef-kart';
  el.innerHTML = `
    <div class="aaa-bar-ust">
      <span><span class="hedef-etiket"></span><span class="hk-ad">${d.ad}</span></span>
      <span class="aaa-durum"><span class="hk-mesafe">0 m</span><b class="hk-hp">100 / 100</b></span>
    </div>
    <div class="aaa-oluk">
      <div class="aaa-iz"></div>
      <div class="aaa-dolgu dusman"></div>
      <div class="aaa-parilti"></div>
      <div class="aaa-segmentler"></div>
    </div>`;
  el.addEventListener('click', () => {
    if (d.s.hp > 0 && Math.hypot(d.s.x - oyuncu.x, d.s.z - oyuncu.z) <= AYAR.kilitMenzil) {
      isaretDusman = d; isaretP = null; ses.isaret();
    }
  });
  k = {
    el,
    etiket: el.querySelector('.hedef-etiket'),
    mesafe: el.querySelector('.hk-mesafe'),
    hpEl: el.querySelector('.hk-hp'),
    dolgu: el.querySelector('.aaa-dolgu'),
    iz: el.querySelector('.aaa-iz'),
    hayalet: d.s.hp, bekle: 0, sonHp: d.s.hp
  };
  dusmanKartlar.set(d, k);
  return k;
}

function aaaCanHudGuncelle(dt) {
  // 1) Oyuncu HUD barı + cana bağlı hız kaybı rozeti
  const hp = Math.max(0, Math.min(100, oyuncu.hp));
  if (hp < oySonHp - .1) oyBekle = .28;
  oySonHp = hp;
  if (oyHayalet < hp) oyHayalet = hp;
  if (oyBekle > 0) oyBekle = Math.max(0, oyBekle - dt);
  else if (oyHayalet > hp) oyHayalet = Math.max(hp, oyHayalet - dt * 48);
  oyHpEl.textContent = `${Math.ceil(hp)} / 100`;
  oyDolgu.style.width = hp.toFixed(2) + '%';
  oyIz.style.width = oyHayalet.toFixed(2) + '%';
  oyDolgu.classList.toggle('orta', hp <= 50 && hp > 26);
  oyDolgu.classList.toggle('dusuk', hp <= 26);
  oyCanHud.classList.toggle('kritik', hp > 0 && hp <= 26);
  const hizKayip = Math.round((1 - canHizCarpani(hp)) * 100);
  oyRozetHiz.classList.toggle('acik', hp > 0 && hizKayip > 0);
  if (hizKayip > 0) oyRozetHiz.textContent = `Hız -%${hizKayip}`;
  const kalkanAktif = oyuncu.sh > 0, tamirAktif = oyuncu.tamir > 0, limanTamir = !!oyuncu.limanTamir;
  oyRozetKalkan.classList.toggle('acik', kalkanAktif);
  oyRozetTamir.classList.toggle('acik', tamirAktif || limanTamir);
  if (kalkanAktif) {
    oyRozetKalkan.textContent = `Kalkan ${oyuncu.sh.toFixed(1)}s`;
    oyAltDolgu.classList.remove('tamir');
    oyAltDolgu.style.width = Math.min(100, (oyuncu.sh / AYAR.kalkanSure) * 100).toFixed(1) + '%';
  } else if (tamirAktif) {
    oyRozetTamir.textContent = `Tamir ${oyuncu.tamir.toFixed(1)}s`;
    oyAltDolgu.classList.add('tamir');
    oyAltDolgu.style.width = Math.min(100, (oyuncu.tamir / AYAR.tamirSure) * 100).toFixed(1) + '%';
  } else if (limanTamir) {
    oyRozetTamir.textContent = 'Liman Tamiri';
    oyAltDolgu.classList.add('tamir');
    oyAltDolgu.style.width = hp.toFixed(1) + '%';
  } else {
    oyAltDolgu.style.width = '0%';
  }

  // 2) Sol taraf alt alta hedef listesi: en üstte kilitli hedef, hemen altında bize ateş edenler
  const sirali = [];
  if (isaretDusman && isaretDusman.s.hp > 0) sirali.push(isaretDusman);
  for (const d of dusmanlar) {
    if (d.s.hp > 0 && d.s.saldiriSure > 0 && !sirali.includes(d)) sirali.push(d);
  }
  const aktifSet = new Set(sirali);
  // Artık listede olmayan kartları kaldır
  for (const [d, k] of dusmanKartlar) {
    if (!aktifSet.has(d) && k.el.parentNode) k.el.remove();
  }
  // Aktif kartları doğru sırada güncelle ve sol sütuna yerleştir
  sirali.forEach((d, idx) => {
    const k = hedefKartiAl(d);
    const khp = Math.max(0, Math.min(100, d.s.hp));
    if (khp < k.sonHp - .1) k.bekle = .28;
    k.sonHp = khp;
    if (k.hayalet < khp) k.hayalet = khp;
    if (k.bekle > 0) k.bekle = Math.max(0, k.bekle - dt);
    else if (k.hayalet > khp) k.hayalet = Math.max(khp, k.hayalet - dt * 48);

    const kilit = d === isaretDusman, saldiran = d.s.saldiriSure > 0;
    k.el.classList.toggle('kilitli', kilit);
    k.el.classList.toggle('saldiran', !kilit && saldiran);
    k.etiket.className = 'hedef-etiket ' + (kilit ? 'kilit' : 'saldiri');
    k.etiket.textContent = kilit ? (saldiran ? 'KİLİTLİ · ATEŞ' : 'KİLİTLİ') : 'ATEŞ EDİYOR';
    k.mesafe.textContent = Math.round(Math.hypot(d.s.x - oyuncu.x, d.s.z - oyuncu.z)) + ' m';
    k.hpEl.textContent = `${Math.ceil(khp)} / 100`;
    k.dolgu.style.width = khp.toFixed(2) + '%';
    k.iz.style.width = k.hayalet.toFixed(2) + '%';
    if (hedefListesiEl.children[idx] !== k.el) hedefListesiEl.insertBefore(k.el, hedefListesiEl.children[idx] || null);
  });
}

// ---- girdi ----
const UZAK = 118, YAKIN = 36; // daha yakından, gemi ve yelken detaylarını net gösteren varsayılan kamera + Scroll ile 36..155 arası zoom
let hedef = null, yakinlik = UZAK, batirilan = 0;
let isaretP = null, isaretDusman = null; // sol tık veya fare üstü atışla düşmana kilitlenir
const nisanP = new THREE.Vector3();
function yakinDusman(p) {
  let enYakin = null, enD = AYAR.kilitYaricap;
  for (const d of dusmanlar) {
    if (d.s.hp <= 0) continue;
    const dist = Math.hypot(d.s.x - p.x, d.s.z - p.z);
    if (dist < enD) { enD = dist; enYakin = d; }
  }
  return enYakin;
}
function hedefKilitle(p, sessiz = false) {
  if (oyuncu.hp <= 0) return false;
  const d = yakinDusman(p);
  if (d) {
    if (Math.hypot(d.s.x - oyuncu.x, d.s.z - oyuncu.z) > AYAR.kilitMenzil) {
      if (!sessiz) { bildirim = 'Düşman kilit menzilinin dışında'; bildirimSure = 1.4; }
      return false;
    }
    isaretDusman = d; isaretP = null;
    if (!sessiz) { bildirim = 'Düşmana kilitlendi'; bildirimSure = 1.2; ses.isaret(); }
    return true;
  }
  if (!sessiz) { isaretDusman = null; isaretP = p; ses.isaret(); }
  return false;
}
const girdi = girdiKur(cv, C, {
  hedef: p => { if (oyuncu.hp > 0) hedef = p; },
  kilitle: p => hedefKilitle(p, false),
  yakinlik: () => { yakinlik = yakinlik > 60 ? YAKIN : UZAK; },
  zoom: dy => { yakinlik = Math.max(36, Math.min(155, yakinlik + (dy > 0 ? 10 : -10))); },
  kalkan: () => { if (kalkanAc(oyuncu)) yetVur('r'); },
  envanter: () => env.acKapa(),
  envanterKapat: () => env.acKapa(false),
  tamir: () => tamirBaslat(),
  ses: () => { ses.ac(!ses.acik); bildirim = 'Ses: ' + (ses.acik ? 'açık' : 'kapalı'); bildirimSure = 2; },
  kaplama: () => { kaplamaNo = (kaplamaNo + 1) % KAPLAMALAR.length; kaplamaUygula(KAPLAMALAR[kaplamaNo]); yelkenFloatUygula(env.takili.yelken); bildirim = 'Gövde: ' + KAPLAMALAR[kaplamaNo].ad; bildirimSure = 2.5; },
  ates: (yan, fareP) => bordaAtesi(yan, fareP?.x, fareP?.z, fareP)
});
// Silah ateşi (Q sol / W ağır merkez / E sağ): kilitli düşman varsa ona, yoksa fare altındaki düşmana kilitlenip anında ateşler.
function bordaAtesi(yan, hx, hz, fareP) {
  if (fareP && (!isaretDusman || isaretDusman.s.hp <= 0)) hedefKilitle(fareP, true);
  const kilit = isaretDusman && isaretDusman.s.hp > 0 ? isaretDusman.s : null;
  const p = kilit || isaretP || fareP || girdi.durum.fare;
  const tx = kilit ? kilit.x : (hx ?? p.x), tz = kilit ? kilit.z : (hz ?? p.z);
  const sid = salvoNo + 1, r = bordaAtis(oyuncu, yan, tx, tz, Math.random, sid);
  if (r.hata) {
    if (r.hata === 'yanlisBorda') { bildirim = 'Hedef ' + (yan < 0 ? 'sol' : 'sağ') + ' bordada değil → ' + (yan < 0 ? 'E (sağ) veya W' : 'Q (sol) veya W'); bildirimSure = 1.6; }
    else if (r.hata === 'dolmadi') { bildirim = (yan < 0 ? 'Sol' : yan > 0 ? 'Sağ' : 'Ağır') + ' toplar doluyor: ' + r.kalan.toFixed(1) + ' sn'; bildirimSure = 1; }
    return false;
  }
  yetVur(yan < 0 ? 'q' : yan > 0 ? 'e' : 'w');
  sarsit(yan === 0 ? .32 : .15, yan === 0 ? .16 : .1);
  salvoNo = sid; salvolar.set(sid, { n: r.gulleler.length, inen: 0, vurus: new Map(), hasar: Math.round((yan === 0 ? AYAR.ortaHasar : AYAR.hasar) * (oyuncu.hasarCarpan || 1)) }); gulleEkle(r.gulleler, ana.grup.position.y + 2.2, { s: oyuncu, mesh: ana.grup });
  return true;
}
// Salvo takibi: aynı salvonun güllelerinin en az yarısı aynı düşmana isabet ederse KRİTİK ATIŞ (%40 ek hasar).
let salvoNo = 0; const salvolar = new Map();
// CoD2 tarzı isabet çaprazı (hitmarker): isabet noktasında (ekran dışındaysa ekran ortasında) net 4 köşe X parlaması.
const hmVec = new THREE.Vector3();
function vurusCross(x, y, z, tip = 'normal') {
  hmVec.set(x, y, z).project(C);
  const ekranda = Math.abs(hmVec.x) < .96 && Math.abs(hmVec.y) < .96 && hmVec.z < 1;
  const sx = ekranda ? (hmVec.x + 1) / 2 * innerWidth : innerWidth / 2;
  const sy = ekranda ? (1 - hmVec.y) / 2 * innerHeight : innerHeight / 2;
  const boy = tip === 'kritik' ? 56 : tip === 'kalkan' ? 32 : 36;
  const renk = tip === 'kritik' ? '#ff3b2f' : tip === 'kalkan' ? '#7fe8ff' : '#ffffff';
  const kalin = tip === 'kritik' ? 3.8 : 2.8;
  const el = document.createElement('div');
  el.className = 'vurus-cross' + (tip !== 'normal' ? ' ' + tip : '');
  el.style.left = sx + 'px'; el.style.top = sy + 'px';
  el.innerHTML = `<svg width="${boy}" height="${boy}" viewBox="0 0 36 36" fill="none"><g stroke="${renk}" stroke-width="${kalin}" stroke-linecap="square"><line x1="5" y1="5" x2="13" y2="13"/><line x1="31" y1="5" x2="23" y2="13"/><line x1="5" y1="31" x2="13" y2="23"/><line x1="31" y1="31" x2="23" y2="23"/></g></svg>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), tip === 'kritik' ? 400 : 280);
}
function batti(d) { batirilan++; fx.gemiPatlamasi(d.mesh, T); ses.batma(sesG(d.s.x, d.s.z)); env.dusmanGanimeti(); }
function salvoBitti(S0) {
  let enIyi = null, en = 0; S0.vurus.forEach((k, d) => { if (k > en) { en = k; enIyi = d; } });
  if (!enIyi || en / S0.n < AYAR.kritikOran) return;
  const birim = S0.hasar || AYAR.hasar;
  const ek = Math.round(en * birim * AYAR.kritikBonus), s = enIyi.s, p = enIyi.mesh.position;
  const zatenBatti = s.hp <= 0, bitti = hasarVer(s, ek); enIyi.can.ciz(s.hp / 100);
  fx.kritik(p, T); fx.kritikYazi(en * birim + ek, p.x, p.y + 36, p.z); fx.parla(enIyi.mesh, .2); sarsit(1.1, .35); ses.kritik();
  vurusCross(p.x, p.y + 5, p.z, 'kritik'); ses.vurusTik(true);
  if (bitti && !zatenBatti) batti(enIyi);
}

// ---- ekran dışındaki düşmanlara yön okları ----
const oklar = dusmanlar.map(() => { const el = document.createElement('div'); el.className = 'yon-ok'; el.innerHTML = '<span></span>'; document.body.appendChild(el); return el; });
const ndc3 = new THREE.Vector3();
function yonOklari() {
  dusmanlar.forEach((d, i) => {
    const el = oklar[i], s = d.s, uz = Math.hypot(s.x - oyuncu.x, s.z - oyuncu.z);
    ndc3.set(s.x, 2, s.z).project(C);
    const ekranda = Math.abs(ndc3.x) < .95 && Math.abs(ndc3.y) < .9 && ndc3.z < 1;
    if (s.hp <= 0 || ekranda || uz > 170) { el.style.display = 'none'; return; }
    let x = ndc3.x, y = ndc3.y; if (ndc3.z > 1) { x = -x; y = -y; }
    const k = Math.max(Math.abs(x) / .9, Math.abs(y) / .82, 1e-6); x /= k; y /= k;
    const W = innerWidth, H = innerHeight, aci = Math.atan2(-y, x);
    el.style.display = 'block'; el.style.left = ((x + 1) / 2 * W) + 'px'; el.style.top = ((1 - y) / 2 * H) + 'px';
    el.style.transform = 'translate(-50%,-50%) rotate(' + aci + 'rad)';
    el.firstChild.textContent = Math.round(uz); el.firstChild.style.transform = 'rotate(' + (-aci) + 'rad)';
    el.classList.toggle('tehlike', uz < AYAR.menzilMax);
  });
}

// ---- oyun döngüsü ----
const saat = new THREE.Clock(), o3 = new THREE.Vector3(), p3 = new THREE.Vector3();
function adim(dt) {
  T += dt; fr++;
  girdi.guncelle(); const fare = girdi.durum.fare;

  // oyuncu
  if (oyuncuOlumAdim(oyuncu, dt)) { Object.assign(oyuncu, LIMAN.baslangic); hedef = null; oyuncuG.can.ciz(1); dusmanlar.forEach(d => { dusmanYerlestir(d.s, oyuncu, false); d.can.ciz(1); }); }
  if (girdi.durum.sagBasili && oyuncu.hp > 0) hedef = fare.clone();
  if (hedef && !girdi.durum.sagBasili && Math.hypot(hedef.x - oyuncu.x, hedef.z - oyuncu.z) < 7) hedef = null;
  oyuncuSur(oyuncu, hedef, dt); kalkanAdim(oyuncu, dt); limanTamirAdim(oyuncu, dt);
  if ((oyuncu.tamir > 0 || oyuncu.limanTamir) && oyuncu.hp > 0) {
    oyuncuG.can.ciz(oyuncu.hp / 100);
    if (fr % 3 === 0) fx.puf(oyuncu.x + (Math.random() - .5) * 9, ana.grup.position.y + 2 + Math.random() * 2, oyuncu.z + (Math.random() - .5) * 4, (Math.random() - .5) * 1.5, 3 + Math.random() * 2, (Math.random() - .5) * 1.5, oyuncu.limanTamir ? 0x9cffd0 : 0x78ffb8, .45, .75, 0, -.3, true);
  }
  const h0 = gemiPoz(ana.grup, oyuncu, T, true); yelkenGuncelle(ana, oyuncu, T, fr);
  oyuncuG.halka.visible = oyuncu.hp > 0;
  oyuncuG.can.s.visible = oyuncu.hp > 0 && !env.acik;
  oyuncuG.halka.position.set(oyuncu.x, h0 + .75, oyuncu.z); oyuncuG.can.s.position.set(oyuncu.x, h0 + 23.5, oyuncu.z);
  oyuncuG.can.guncelle(oyuncu.hp / 100, dt, { kalkanOran: oyuncu.sh / AYAR.kalkanSure, tamirAktif: oyuncu.tamir > 0 || oyuncu.limanTamir, t: T });
  if (oyuncu.hp > 0 || oyuncu.dead < 4) fx.yangin(ana.grup, oyuncu.hp, dt); oyuncuG.kalkan.guncelle(oyuncu, h0, T, dt);
  isaret.hedefGoster(hedef, T);

  // atış işareti / hedef kilidi (W): düşmana kilitliyse onu takip eder; kilitMenzil dışına çıkınca bozulur.
  if (isaretDusman) {
    if (isaretDusman.s.hp <= 0) isaretDusman = null;
    else if (Math.hypot(isaretDusman.s.x - oyuncu.x, isaretDusman.s.z - oyuncu.z) > AYAR.kilitMenzil) {
      isaretDusman = null; bildirim = 'Hedef menzilden çıktı · kilit bozuldu'; bildirimSure = 1.4;
    }
  } else if (isaretP && Math.hypot(isaretP.x - oyuncu.x, isaretP.z - oyuncu.z) > AYAR.kilitMenzil) {
    isaretP = null;
  }
  const aktifIsaret = isaretDusman ? isaretDusman.s : isaretP;
  if (aktifIsaret && oyuncu.hp > 0) {
    const dx = aktifIsaret.x - oyuncu.x, dz = aktifIsaret.z - oyuncu.z, d = Math.hypot(dx, dz) || 1, k = Math.min(d, AYAR.menzilMax);
    nisanP.set(oyuncu.x + dx / d * k, 0, oyuncu.z + dz / d * k); nisanP.y = dalga(nisanP.x, nisanP.z, T) + .2;
    const yan = bordaYonu(oyuncu, nisanP.x, nisanP.z), hazir = (yan < 0 ? oyuncu.solCd : oyuncu.sagCd) <= 0;
    o3.set(oyuncu.x + Math.sin(oyuncu.h) * yan * 2.4, ana.grup.position.y + 3, oyuncu.z + Math.cos(oyuncu.h) * yan * 2.4);
    isaret.nisanGoster(true, o3, nisanP, yayYuksekligi(k), oyuncu, h0, T, yayNoktasi, d > AYAR.menzilMax ? 0xff5a4a : hazir ? 0xffd27a : 0x9aa4ad);
  } else isaret.nisanGoster(false);

  // gülleler
  const { cikan, inen } = gulleAdim(gulleler, dt);
  cikan.forEach(B => {
    let ndx = B.dx, ndz = B.dz;
    // Gülle ateşlendiği anda geminin o anki güncel konumunun tam dış borda kenarından çıkar (asla güverte ortasından değil!)
    if (B.kaynak && B.kaynak.s.hp > 0) {
      const ks = B.kaynak.s, hx = Math.cos(ks.h), hz = -Math.sin(ks.h), sx = Math.sin(ks.h), sz = Math.cos(ks.h);
      const sg = B.sg || 1, off = B.off || 0;
      if (B.agir) {
        B.ox = ks.x + hx * 5.2 + sx * off;
        B.oz = ks.z + hz * 5.2 + sz * off;
      } else {
        B.ox = ks.x + hx * off + sx * sg * 3.15;
        B.oz = ks.z + hz * off + sz * sg * 3.15;
        ndx = sx * sg; ndz = sz * sg; // namlu alevi/dumanı doğrudan dış bordadan dışarı fışkırır
      }
      B.oy = B.kaynak.mesh.position.y + 2.2;
    }
    const gm = gulleMesh.get(B); gm.position.set(B.ox, B.oy, B.oz); gm.visible = true;
    fx.namlu(o3.set(B.ox, B.oy, B.oz), ndx, ndz, !!B.agir);
    const v = sesG(B.ox, B.oz); ses.top(v, !!B.agir);
  });
  gulleler.forEach(B => {
    if (B.t < 0) return; const m = gulleMesh.get(B);
    const ax = m.position.x, ay = m.position.y, az = m.position.z, ilk = !B.izVar; B.izVar = true;
    yayNoktasi({ x: B.ox, y: B.oy, z: B.oz }, { x: B.px, y: B.py, z: B.pz }, B.h, Math.min(1, B.t / B.ft), m.position);
    if (!ilk) fx.gulleIzi(ax, ay, az, m.position.x, m.position.y, m.position.z, B.sahip === 'e', !!B.agir);
  });
  inen.forEach(B => {
    S.remove(gulleMesh.get(B)); gulleMesh.delete(B);
    const p = p3.set(B.px, B.py, B.pz); let r = 0;
    if (B.sahip === 'p') {
      for (const d of dusmanlar) {
        r = isabet(d.s, p.x, p.z, B.hasar || AYAR.hasar);
        if (r) {
          if (r === 2) { d.kalkan.vur(); vurusCross(p.x, p.y + 4, p.z, 'kalkan'); }
          else {
            d.can.ciz(d.s.hp / 100); fx.parla(d.mesh);
            vurusCross(p.x, p.y + 4, p.z, 'normal'); ses.vurusTik(false);
            if (d.s.hp === 0) batti(d);
            const S0 = salvolar.get(B.sid); if (S0) S0.vurus.set(d, (S0.vurus.get(d) || 0) + 1);
          }
          break;
        }
      }
      const S0 = salvolar.get(B.sid); if (S0 && ++S0.inen >= S0.n) { salvolar.delete(B.sid); salvoBitti(S0); }
    } else {
      r = isabet(oyuncu, p.x, p.z);
      if (r === 2) oyuncuG.kalkan.vur(); else if (r === 1) { oyuncuG.can.ciz(oyuncu.hp / 100); fx.parla(ana.grup); if (oyuncu.hp === 0) { hedef = null; isaretP = null; isaretDusman = null; fx.gemiPatlamasi(ana.grup, T); ses.batma(1); } }
    }
    r === 1 ? fx.patlama(p, T) : r === 2 ? fx.kalkanKivilcim(p, T) : fx.sicrama(p);
    const sv = sesG(p.x, p.z); r === 1 ? ses.isabet(sv) : r === 2 ? ses.kalkan() : ses.sicrama(sv * .8);
  });

  // düşmanlar
  for (const d of dusmanlar) {
    const s = d.s, istek = dusmanAdim(s, oyuncu, dt);
    if (istek) gulleEkle(istek, d.mesh.position.y + 2.2, d);
    if (s.dirildi) { s.dirildi = false; d.can.ciz(1); }
    if (s.fitilBasladi) { s.fitilBasladi = false; ses.fitil(sesG(s.x, s.z)); }
    if (s.fitil > 0 && s.hp > 0) { // oyuncuya bakan dış bordadaki top ağızlarında fitil kıvılcımı
      const hx = Math.cos(s.h), hz = -Math.sin(s.h), sx = Math.sin(s.h), sz = Math.cos(s.h), sg = Math.sign((oyuncu.x - s.x) * sx + (oyuncu.z - s.z) * sz) || 1, k = 1 - s.fitil / AYAR.fitilSure;
      for (let j = 0; j < 5; j++) { const off = (j / 4 - .5) * 8.2; fx.fitil(s.x + hx * off + sx * sg * 3.2, d.mesh.position.y + 2.4, s.z + hz * off + sz * sg * 3.2, k); }
    }
    if (s.hp > 0 && s.v > .8 && fr % 3 === 0) fx.iz(s.x - Math.cos(s.h) * 7.5 + (Math.random() - .5) * 1.6, s.z + Math.sin(s.h) * 7.5 + (Math.random() - .5) * 1.6, 0, 0, 2, 1, .24, 2.4);
    if (s.hp > 0 || s.dead < 4) fx.yangin(d.mesh, s.hp, dt);
    const eh = gemiPoz(d.mesh, s, T, false);
    d.halka.visible = d.can.s.visible = s.hp > 0; d.halka.position.set(s.x, eh + .75, s.z); d.can.s.position.set(s.x, eh + 23.5, s.z);
    d.can.guncelle(s.hp / 100, dt, { kalkanOran: s.sh / AYAR.kalkanSure, kilitli: d === isaretDusman, t: T });
    d.halka.scale.setScalar(d === isaretDusman ? 1.15 + .1 * Math.sin(T * 8) : 1);
    d.kalkan.guncelle(s, eh, T, dt);
  }

  // dünya, efektler, kamera
  // kıç izi: kısa (eskisinin ~%40'ı), geniş ve hafif
  if (oyuncu.v > .8 && fr % 2 === 0) fx.iz(oyuncu.x - Math.cos(oyuncu.h) * 7.5 + (Math.random() - .5) * 1.8, oyuncu.z + Math.sin(oyuncu.h) * 7.5 + (Math.random() - .5) * 1.8, 0, 0, 2.2, 1, .26, 2.4);
  fx.guncelle(dt, T); dunya.guncelle(T, dt, oyuncu.x, oyuncu.z, C); deniz.guncelle(T, C, oyuncu.x, oyuncu.z);
  // Büyük ekran Envanter (Z) açıkken kamera gemiyi sağ-üst geniş canlı 3D vitrinin tam merkezine oturtur!
  kameraTakip(oyuncu.x, oyuncu.z, env.acik ? 42 : yakinlik, dt, env.acik ? -5.6 : 0, env.acik ? -4.2 : 0);
  yetGuncelle();
  aaaCanHudGuncelle(dt);
  if (fr % 2 === 0) yonOklari();
  if (bildirimSure > 0) bildirimSure -= dt;
  if (fr % 8 === 0) {
    const limanDurum = oyuncu.limanTamir ? 'Limanda · Otomatik tamir... · ' : limanda(oyuncu.x, oyuncu.z) ? 'Limanda (güvenli) · ' : '';
    hud.textContent = bildirimSure > 0 ? bildirim : oyuncu.hp > 0
      ? limanDurum + 'Can ' + Math.round(oyuncu.hp) + ' · Hız ' + (oyuncu.v * 1.2).toFixed(1) + ' knot · Batırılan ' + batirilan
      : 'Gemin battı · ' + Math.max(0, Math.ceil(AYAR.oyuncuDirilme - oyuncu.dead)) + ' sn sonra yeniden';
  }
  ciz();
}
let durakli = false; // test: oyun dursun, yalnız ileri() ile kare kare ilerlesin
function dongu() { const dt = Math.min(saat.getDelta(), .05); if (!durakli) adim(dt); requestAnimationFrame(dongu); }
dongu();

// Geliştirme ve test için oyun durumuna konsoldan erişim.
import('../../shared/sim.js').then(m => { window.oyun.karada = m.karada; });
window.oyun = { set yakinlik(v) { yakinlik = v; }, set hedef(p) { hedef = p ? new THREE.Vector3(p.x, 0, p.z) : null; }, ates(x, z, yan) { return bordaAtesi(yan ?? bordaYonu(oyuncu, x, z), x, z); }, set isaret(p) { isaretP = p ? new THREE.Vector3(p.x, 0, p.z) : null; }, env, fx, sarsit, set durakli(v) { durakli = v; }, oyuncu, dusmanlar, gulleler, kamera: C, renderer: R, girdi, adim: () => adim(1 / 60), ileri(sn, dt = 1 / 30) { for (let t = 0; t < sn; t += dt) adim(dt); }, get T() { return T; }, get batirilan() { return batirilan; } };
