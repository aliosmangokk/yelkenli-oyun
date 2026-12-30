// Kervan Loncası Canlı Dünya Motoru (120 FPS · 0-GC)
// 1) Fiziksel Refakatçi Muhafız Gemileri (Altın Kalyonu / İnci Fırkateyni): oyuncunun kanatlarında yüzer, düşmana top açar
// 2) Canlı NPC Lonca Kervanları (harita başına 2 gemi): liman ↔ dış iskele / geçit arası sefer yapar, pazarı canlı tutar, yağmalanabilir (ARANIYOR! + maks 3 kutu)
// 3) Uzak oyuncuların güverte kargo küpü göstergesi
import * as THREE from 'three';
import { dalga, yeniGemi, oyuncuSur, gemiAyirAdim, salvo } from '../../shared/sim.js';
import { HARITALAR } from '../../shared/haritalar.js';
import { NPC_KAPALI_HARITALAR } from '../../shared/npcHarita.js';
import { TICARET_ISKELELERI, TICARET_TEKLIFLERI, batisPaketleriHesapla, npcKervanSeviyeVeri } from '../../shared/ticaret.js';
import { dusmanGemisi, gemiPoz, gemiKaynakTemizle } from './render/gemi.js';
import { aileNpcGemisi, aileNpcRutbeGuncelle } from './render/yaratiklar.js';
import { aileKademeBul } from '../../shared/aileler.js';
import { yaziSiste } from './gorus.js';

function stilEkle() {
  if (document.getElementById('ticaret-dunya-css')) return;
  const s = document.createElement('style');
  s.id = 'ticaret-dunya-css';
  s.textContent = `
/* Kervan terfisi: gemiden yükselen üç ince pirinç rütbe oku, ardından can çubuğunun üstünde tek satır levha */
.tc-terfi-ok{position:absolute;left:50%;bottom:-62px;width:64px;height:78px;margin-left:-32px;pointer-events:none;z-index:6}
.tc-terfi-ok svg{position:absolute;left:0;top:52px;width:64px;height:26px;opacity:0;
  filter:drop-shadow(0 1px 1px rgba(5,13,19,.9)) drop-shadow(0 0 9px rgba(240,190,96,.85));animation:tcTerfiOk 1.45s cubic-bezier(.22,.7,.3,1) both}
.tc-terfi-ok svg:nth-child(2){animation-delay:.16s}
.tc-terfi-ok svg:nth-child(3){animation-delay:.32s}
.tc-terfi-ad{position:absolute;left:50%;bottom:calc(100% + 24px);display:flex;align-items:center;gap:8px;padding:5px 14px 5px 9px;border-radius:5px;white-space:nowrap;
  pointer-events:none;z-index:5;background:linear-gradient(180deg,rgba(13,32,44,.95),rgba(5,13,19,.95));
  border:1px solid var(--v2-brass-mid,rgba(212,174,104,.64));box-shadow:0 6px 18px rgba(0,0,0,.5);
  font:700 14px/1.2 var(--v1-serif,Georgia,serif);letter-spacing:.4px;color:var(--v2-gold,#f5db98);
  animation:tcTerfiAd .4s cubic-bezier(.2,.8,.3,1) .85s both,tcTerfiCik .45s ease-in 3.1s forwards}
.tc-terfi-ad svg{width:20px;height:9px}
@keyframes tcTerfiOk{0%{transform:translateY(34px) scale(.7);opacity:0}22%{opacity:1}62%{opacity:1}100%{transform:translateY(-104px) scale(1);opacity:0}}
@keyframes tcTerfiAd{0%{transform:translateX(-50%) scaleX(.55);opacity:0}100%{transform:translateX(-50%);opacity:1}}
@keyframes tcTerfiCik{0%{transform:translateX(-50%);opacity:1}100%{transform:translate(-50%,-14px);opacity:0}}
.tc-dunya-et{position:absolute;left:0;top:0;transform:translate3d(-9999px,-9999px,0);pointer-events:none;z-index:2}
.tc-dunya-ic{transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:3px;white-space:nowrap}
.tc-muh-rozet{padding:3px 8px;border-radius:4px;background:rgba(7,19,26,.92);border:1px solid #e8c67c;color:#f5db98;
  font:700 10.5px/1.1 var(--v1-serif,Georgia,serif);box-shadow:0 3px 10px rgba(0,0,0,.55)}
.tc-muh-rozet.inci{border-color:#7ee4ff;color:#9ef2ff}
body.panel-acik .tc-dunya-et{display:none!important}
`;
  document.head.appendChild(s);
}

// Kullanıcı kendi özel canlı muhafız sistemini bağlayacağı için varsayılan kapalı (açmak için true yap)
export const CANLI_MUHAFIZ_AKTIF = false;
export const NPC_KERVAN_AKTIF = true;

// Her haritanın gerçek iç liman koyu (ahşap rıhtım önü) yanaşma merkezi
const IC_LIMAN_RIHTIM = {
  map3: { x: -248, z: -574 },
  map2: { x: 8, z: -540 },
  map1: { x: -285, z: -545 },
  ruh: { x: -8, z: -148 }
};

// Haritanın kendi yerleşik NPC ailesini ve adını döndürür (Santorini → Beyaz Filo, Kuzey → Buzul Filo, Unutulmuşlar → Lotus/Kızılbaş)
function haritaYerlesikKervan(hid, slotIdx) {
  if (hid === 'map2') return { aileId: 'kuzey_filo', ad: 'BUZUL FİLO KERVANI', maxKad: 2 };
  if (hid === 'map1') return slotIdx % 2 === 0
    ? { aileId: 'lotus', ad: 'KARA LOTUS KERVANI', maxKad: 3 }
    : { aileId: 'kizilbas', ad: 'KIZIL JAGUAR KERVANI', maxKad: 3 };
  return { aileId: 'santorini_filo', ad: 'BEYAZ FİLO KERVANI', maxKad: 3 };
}

export function ticaretDunyaKur({
  S,
  C,
  ana,
  kupKaynaklariAl,
  oyuncuAl,
  aktifHaritaAl,
  aktifSeferAl,
  dusmanlarAl,
  agBagliMi,
  canCubugu,
  canBariOturt,
  gulleEkle,
  halkaYap,
  halkaSil,
  kalkanYap,
  fx,
  hasarEkrana,
  ses,
  bildir,
  onNpcTeslim,
  onKutuSac
}) {
  stilEkle();
  const katman = document.getElementById('isim-katman') || document.body;

  let _vw = window.innerWidth;
  let _vh = window.innerHeight;
  window.addEventListener('resize', () => { _vw = window.innerWidth; _vh = window.innerHeight; }, { passive: true });
  const _v3 = new THREE.Vector3();

  function proj(item, wx, wy, wz, gor) {
    if (!gor || !C || yaziSiste(wx, wz, oyuncuAl?.())) {
      if (!item._gizli) { item.el.style.transform = 'translate3d(-9999px,-9999px,0)'; item._gizli = true; }
      return;
    }
    _v3.set(wx, wy, wz).project(C);
    if (_v3.z > 1 || _v3.x < -1.15 || _v3.x > 1.15 || _v3.y < -1.15 || _v3.y > 1.15) {
      if (!item._gizli) { item.el.style.transform = 'translate3d(-9999px,-9999px,0)'; item._gizli = true; }
      return;
    }
    const x = Math.round((_v3.x * 0.5 + 0.5) * _vw);
    const y = Math.round((-_v3.y * 0.5 + 0.5) * _vh);
    if (!item._gizli && item._px === x && item._py === y) return;
    item._gizli = false;
    item._px = x;
    item._py = y;
    item.el.style.transform = `translate3d(${x}px,${y}px,0)`;
  }

  // ==================== LİMAN TESLİM ALTIN EFEKTİ ====================
  const teslimHalkaGeo = new THREE.RingGeometry(2.2, 3.8, 24);
  teslimHalkaGeo.rotateX(-Math.PI / 2);
  const teslimParcaGeo = new THREE.OctahedronGeometry(0.55, 0);
  const teslimEfektleri = [];

  let sonT = 0;
  function limanTeslimEfekti(x, z, T = sonT, sessiz = false) {
    const oy = oyuncuAl?.();
    if (!sessiz && (!oy || Math.hypot(oy.x - x, oy.z - z) < 380)) {
      ses?.satinAl?.(); // Altın sikke "cıkırt" sesi
    }
    const y0 = dalga(x, z, T) + 0.6;
    const hMat = new THREE.MeshBasicMaterial({ color: 0xffdf78, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
    const halka = new THREE.Mesh(teslimHalkaGeo, hMat);
    halka.position.set(x, y0, z);
    S.add(halka);
    const parcalar = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pMat = new THREE.MeshBasicMaterial({ color: 0xffe896, transparent: true, opacity: 0.95, depthWrite: false });
      const pm = new THREE.Mesh(teslimParcaGeo, pMat);
      pm.position.set(x + Math.cos(a) * 2.2, y0 + 2.0, z + Math.sin(a) * 2.2);
      S.add(pm);
      parcalar.push({ mesh: pm, mat: pMat, vx: Math.cos(a) * 5.5, vz: Math.sin(a) * 5.5, vy: 5.5 + (i % 2) * 2.5 });
    }
    teslimEfektleri.push({ halka, hMat, parcalar, t: 0, sure: 1.15 });
  }

  // ==================== 1. FİZİKSEL REFAKATÇİ MUHAFIZ GEMİLERİ ====================
  const muhafizlar = [];
  let muhafizImza = '';

  function muhafizTemizle() {
    while (muhafizlar.length) {
      const m = muhafizlar.pop();
      S.remove(m.mesh);
      gemiKaynakTemizle(m.mesh);
      m.el.remove();
    }
    muhafizImza = '';
  }

  function muhafizSenkronla() {
    if (!CANLI_MUHAFIZ_AKTIF) { muhafizTemizle(); return; }
    const sf = aktifSeferAl?.();
    const kor = sf && sf.koruma !== 'yok' && (sf.korumaAdet || 0) > 0 ? `${sf.koruma}:${sf.korumaAdet}` : '';
    if (kor === muhafizImza) return;
    muhafizTemizle();
    if (!kor) return;
    muhafizImza = kor;
    const oy = oyuncuAl?.();
    const ox = oy?.x || 0, oz = oy?.z || 0, oh = oy?.h || 0;
    const inciMi = sf.koruma === 'inci';
    const adet = Math.min(2, sf.korumaAdet || 1);
    const yanlar = adet === 1 ? [1] : [-1, 1];

    for (let i = 0; i < adet; i++) {
      const yan = yanlar[i];
      const mesh = dusmanGemisi(ana, {
        protoTip: inciMi ? 'elit' : 'kalyon',
        yelken: inciMi ? '#8ceeff' : '#f2cf7e',
        bayrak: inciMi ? '#38bdf8' : '#e8b85c'
      });
      const olcek = inciMi ? 0.96 : 0.88;
      mesh.scale.setScalar(olcek);
      S.add(mesh);
      const sx = ox - Math.sin(oh) * (36 * yan) - Math.cos(oh) * 16;
      const sz = oz - Math.cos(oh) * (36 * yan) + Math.sin(oh) * 16;
      const s = yeniGemi({ x: sx, z: sz, h: oh, maxHp: inciMi ? 2400 : 1200, hp: inciMi ? 2400 : 1200, gemiOlcek: olcek, kargoHizC: 0.95 });

      const el = document.createElement('div');
      el.className = 'tc-dunya-et';
      el.innerHTML = `<div class="tc-dunya-ic"><div class="tc-muh-rozet${inciMi ? ' inci' : ''}">${inciMi ? 'İnci Muhafızı' : 'Altın Muhafızı'}</div></div>`;
      katman.appendChild(el);

      muhafizlar.push({
        mesh, s, el, yan, inciMi,
        dolum: 0.6 + i * 0.5,
        dolumSure: inciMi ? 1.65 : 2.25,
        hasar: inciMi ? 112 : 58,
        menzil: inciMi ? 155 : 135,
        _gizli: true, _px: 0, _py: 0
      });
    }
  }

  // ==================== 2. CANLI NPC LONCA KERVANLARI (HARİTA BAŞINA 2 GEMİ) ====================
  const npcKervanlar = [];
  let kervanHarita = '';

  function kervanTemizle() {
    terfiTemizle();
    const dusmanlar = dusmanlarAl?.();
    while (npcKervanlar.length) {
      const k = npcKervanlar.pop();
      if (dusmanlar && k.dusman) {
        const idx = dusmanlar.indexOf(k.dusman);
        if (idx >= 0) dusmanlar.splice(idx, 1);
      }
      if (k.dusman?.halka) halkaSil?.(k.dusman.halka);
      k.dusman?.kalkan?.sil?.();
      fx?.kurdeleSil?.(k.s);
      if (k.mesh) { S.remove(k.mesh); gemiKaynakTemizle(k.mesh); }
      if (k.can) { S.remove(k.can.s); k.can.sil?.(); }
    }
    kervanHarita = '';
  }

  function kervanRotaSec(hid, slotIdx, haricAd = '') {
    const h = HARITALAR[hid];
    const bolge = TICARET_TEKLIFLERI[hid];
    const iskeleler = TICARET_ISKELELERI[hid] || [];
    if (!h || !bolge || !bolge.teklifler.length) return null;
    // Doğrudan haritanın gerçek iç liman koyuna (ahşap rıhtım önüne) yan yana ayrı 2 yanaşma noktası
    const ic = IC_LIMAN_RIHTIM[hid];
    const bazX = ic ? ic.x : (h.liman?.guvenli?.x ?? h.liman?.baslangic?.x ?? 0);
    const bazZ = ic ? ic.z : (h.liman?.guvenli?.z ?? h.liman?.baslangic?.z ?? 0);
    const bazH = h.liman?.baslangic?.h ?? 0;
    const yan = slotIdx % 2 === 0 ? 1 : -1;
    const limX = bazX + Math.sin(bazH) * (12 * yan);
    const limZ = bazZ + Math.cos(bazH) * (12 * yan);
    const teklif = bolge.teklifler[Math.floor(Math.random() * bolge.teklifler.length)];
    // Harita genelinde gerçek açık deniz durakları: harita geçidi + dış ada açık kıyıları
    const noktalar = [];
    if (h.buzGecidi) noktalar.push({ x: h.buzGecidi.x, z: h.buzGecidi.z, ad: teklif.hedefAd || 'Harita Geçidi', gecit: true });
    for (const isk of iskeleler) noktalar.push({ x: isk.x, z: isk.z, ad: isk.ad });
    const farkli = haricAd ? noktalar.filter(n => n.ad !== haricAd) : noktalar;
    const havuz = farkli.length ? farkli : noktalar;
    const hedef = havuz[(slotIdx + Math.floor(Math.random() * havuz.length)) % Math.max(1, havuz.length)]
      || { x: limX + 220, z: limZ + 220, ad: teklif.hedefAd };
    return { teklif, limX, limZ, hx: hedef.x, hz: hedef.z, hedefAd: hedef.ad, gecitMi: !!hedef.gecit };
  }

  function kervanYukDurumAyarla(k, yuklu) {
    k.yuklu = !!yuklu;
    if (k.kupGrup) k.kupGrup.visible = k.yuklu;
    k.can?.kargoAyarla?.(k.yuklu);
    if (k.s) {
      k.s.kargoHizC = k.yuklu ? Math.max(0.56, 0.80 - (k.sv || 1) * 0.045) : 0.96;
    }
  }

  function guverteKupuEkle(hedefMesh, adet = 2) {
    const { geo, mat } = kupKaynaklariAl();
    const g = new THREE.Group();
    g.name = 'tc_npc_kup';
    const gy = hedefMesh.userData.guverteY || 2.75; // aile gemilerinde ölçülmüş güverte yüksekliği
    const noktalar = [[1.4, gy, 0], [-2.8, gy, 0], [0.2, gy, 1.15]];
    for (let i = 0; i < Math.min(3, adet); i++) {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = false; m.receiveShadow = false;
      m.scale.setScalar(0.84);
      m.position.set(noktalar[i][0], noktalar[i][1], noktalar[i][2]);
      m.rotation.y = i * 0.14 - 0.06;
      g.add(m);
    }
    hedefMesh.add(g);
    return g;
  }

  function kervanModelGuncelle(k, yeniSv) {
    const svVeri = npcKervanSeviyeVeri(yeniSv);
    k.sv = svVeri.sv;
    k.svAd = svVeri.ad;
    k.maxHp = svVeri.maxHp;
    k.hp = svVeri.maxHp;
    k.hasar = svVeri.hasar;
    k.dolumSure = svVeri.dolum;
    k.slotSayisi = svVeri.slotSayisi;
    k.ganimetCarpan = svVeri.ganimetCarpan;
    if (k.mesh) {
      S.remove(k.mesh);
      gemiKaynakTemizle(k.mesh);
    }
    // Haritanın gerçek yerleşik NPC gemisi (Santorini → Beyaz Filo, Kuzey → Buzul Filo, Unutulmuşlar → Lotus/Kızılbaş)
    const kademe = Math.min(k.maxKad || 3, svVeri.sv >= 4 ? 3 : svVeri.sv >= 2 ? 2 : 1);
    const rutbe = svVeri.sv >= 5 ? 3 : svVeri.sv >= 3 ? 2 : 1;
    // Kervan, ailenin o kademedeki gemisiyle aynı boydadır (gemi kalıbı kendi ölçeğine göre kurulur)
    const olcek = aileKademeBul(k.aileId, kademe)?.olcek || svVeri.olcek;
    const mesh = aileNpcGemisi(ana, k.aileId, kademe, olcek);
    aileNpcRutbeGuncelle(mesh, k.aileId, rutbe); // Eski Kara Lotus/Kızılbaş rütbe altın süsleme & sancak parlaması
    k.kupGrup = guverteKupuEkle(mesh, svVeri.kupAdet);
    k.kupGrup.visible = k.yuklu !== false;
    S.add(mesh);
    k.mesh = mesh;
    k.s.gemiOlcek = olcek;
    k.s.maxHp = svVeri.maxHp;
    k.s.hp = svVeri.maxHp;
    k.s.dead = 0;
    k.s.kargoHizC = k.yuklu !== false ? Math.max(0.56, 0.80 - svVeri.sv * 0.045) : 0.96;
    if (k.dusman) {
      k.dusman.mesh = mesh;
      k.dusman.kademe = kademe;
      k.dusman.parcalandi = false;
    }
    if (k.can) {
      k.can.maxCanAyarla?.(svVeri.maxHp);
      k.can.ciz?.(1);
      k.can.kargoAyarla?.(k.yuklu !== false);
      const zafer = rutbe === 3 ? 6 : rutbe === 2 ? 4 : 2;
      const yildiz = rutbe === 3 ? '★★★' : rutbe === 2 ? '★★' : '★';
      k.can.npcRutbeAyarla?.(zafer, rutbe, k.aileId, yildiz);
    }
  }

  // ==================== KERVAN TERFİSİ (mal teslim edilince: ışık yükselir → ZANK ile gemi büyür → pirinç ok) ====================
  const TERFI_BEKLE = 0.55, TERFI_VURUS = 0.38, TERFI_SURE = 1.5;
  const terfiGeo = new THREE.CylinderGeometry(6.5, 8.5, 30, 28, 1, true);
  terfiGeo.translate(0, 15, 0);
  const terfiOlay = [];
  // Yumuşak kenarlı altın ışık sütunu; ilk karede görünmeden derlenir ki terfi anında takılma olmasın
  const isikHavuz = [0, 1].map(() => {
    const m = new THREE.Mesh(terfiGeo, new THREE.ShaderMaterial({
      uniforms: { uG: { value: 0 }, uBoy: { value: 0 }, uRenk: { value: new THREE.Color(0xe0a03c) } },
      vertexShader: 'varying float vY;varying float vK;void main(){vY=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vK=abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform float uG;uniform float uBoy;uniform vec3 uRenk;varying float vY;varying float vK;void main(){float a=pow(vK,1.5)*pow(1.-vY,1.3)*smoothstep(0.,.3,vY)*(1.-smoothstep(uBoy-.35,uBoy,vY))*uG;gl_FragColor=vec4(uRenk*a,a);}',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    }));
    m.frustumCulled = false;
    S.add(m);
    return m;
  });
  const TERFI_OK_SVG = `<svg viewBox="0 0 64 26" aria-hidden="true"><defs><linearGradient id="tcTerfiG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d6"/><stop offset=".5" stop-color="#f0cd80"/><stop offset="1" stop-color="#b8863a"/></linearGradient></defs><path d="M32 1 63 19V25L32 9 1 25V19Z" fill="url(#tcTerfiG)"/></svg>`;

  function terfiTemizle() {
    for (const o of terfiOlay) { o.el?.remove(); if (o.isik) o.isik.visible = false; }
    terfiOlay.length = 0;
  }

  function terfiAdim(T, dt) {
    for (let i = terfiOlay.length - 1; i >= 0; i--) {
      const o = terfiOlay[i], k = o.k;
      o.t += dt;
      if (k.s.hp <= 0) { o.el?.remove(); if (o.isik) o.isik.visible = false; terfiOlay.splice(i, 1); continue; }
      const oy = oyuncuAl?.();
      const u = oy ? Math.hypot(oy.x - k.s.x, oy.z - k.s.z) : 0;
      const t = o.t - TERFI_BEKLE;
      if (t < 0) continue;
      if (!o.basladi) {
        o.basladi = true;
        if (u < 340) o.isik = isikHavuz.find(m => !m.visible) || null;
        if (o.isik) o.isik.visible = true;
      }
      if (!o.vurdu && t >= TERFI_VURUS) {
        o.vurdu = true;
        kervanModelGuncelle(k, k.sv + 1);
        o.olcek = k.mesh.scale.x;
        if (u < 340) {
          fx?.gemiDogus?.(k.s.x, k.s.z, 0xe0a03c, (k.s.gemiOlcek || 1) * 1.15, T);
          ses?.zank?.(Math.max(0, Math.min(1, 1.15 - u / 160)));
          const kutu = k.can?.el?.firstElementChild;
          if (kutu) {
            o.el = document.createElement('div');
            o.el.style.display = 'contents';
            o.el.innerHTML = `<div class="tc-terfi-ok">${TERFI_OK_SVG.repeat(3)}</div><div class="tc-terfi-ad">${TERFI_OK_SVG}<span>${k.svAd}</span></div>`;
            kutu.appendChild(o.el);
          }
        }
      }
      if (o.isik) {
        const un = o.isik.material.uniforms;
        o.isik.position.set(k.s.x, dalga(k.s.x, k.s.z, T), k.s.z);
        un.uBoy.value = Math.min(1.35, t / TERFI_VURUS * 1.35);
        un.uG.value = t < TERFI_VURUS ? 0.9 * t / TERFI_VURUS : 1.25 * Math.max(0, 1 - (t - TERFI_VURUS) / (TERFI_SURE - TERFI_VURUS)) ** 1.6;
        if (t >= TERFI_SURE) { o.isik.visible = false; o.isik = null; }
      }
      // Yeni gemi vuruşta hafifçe taşıp yerine oturur
      if (o.vurdu && o.olcek && !o.oturdu) {
        const q = Math.min(1, (t - TERFI_VURUS) / 0.55);
        k.mesh.scale.setScalar(o.olcek * (1 + 0.16 * Math.sin(q * Math.PI) * (1 - q) - 0.1 * (1 - q) ** 6));
        if (q >= 1) { k.mesh.scale.setScalar(o.olcek); o.oturdu = true; }
      }
      if (t >= 4.1) { o.el?.remove(); terfiOlay.splice(i, 1); }
    }
  }

  function kervanlariKur(hid) {
    if (!NPC_KERVAN_AKTIF) { kervanTemizle(); return; }
    if (kervanHarita === hid) return;
    kervanTemizle();
    kervanHarita = hid;
    // NPC lonca kervanları yalnız iskele listesi olan haritalarda dolaşır (yeni limanlarda yok)
    if (!TICARET_ISKELELERI[hid] || NPC_KAPALI_HARITALAR.includes(hid)) return;

    const dusmanlar = dusmanlarAl?.();
    let oncekiHedefAd = '';
    for (let i = 0; i < 2; i++) {
      const r = kervanRotaSec(hid, i, oncekiHedefAd);
      if (!r) continue;
      oncekiHedefAd = r.hedefAd;
      const basSv = i === 0 ? 1 : 3;
      const svVeri = npcKervanSeviyeVeri(basSv);
      const yerlesik = haritaYerlesikKervan(hid, i);
      // 0. kervan ana limandan dış iskeleye çıkar; 1. kervan açık denizdeki dış iskeleden ana limana gelir (asla üst üste veya ada içinde doğmazlar)
      const donusBas = i === 1;
      const sx = donusBas ? r.hx : r.limX;
      const sz = donusBas ? r.hz : r.limZ;
      const tx = donusBas ? r.limX : r.hx;
      const tz = donusBas ? r.limZ : r.hz;
      const h0 = Math.atan2(-(tz - sz), tx - sx);
      const s = yeniGemi({
        x: sx, z: sz, h: h0,
        tip: 'normal',
        maxHp: svVeri.maxHp, hp: svVeri.maxHp,
        gemiOlcek: svVeri.olcek,
        kargoHizC: Math.max(0.56, 0.80 - svVeri.sv * 0.045)
      });

      // Oyunun resmi can barı + isim plakası + rütbe/yıldız sistemi
      const can = canCubugu ? canCubugu(S, { tip: 'dusman', ad: yerlesik.ad, maxCan: svVeri.maxHp }) : null;
      const halka = halkaYap?.() || { visible: false, position: { set() {} }, scale: { setScalar() {} } };
      const kalkan = kalkanYap?.() || { m: { visible: false }, vur() {}, guncelle() {}, sil() {} };

      const k = {
        haritaId: hid,
        slotIdx: i,
        aileId: yerlesik.aileId,
        yerlesikAd: yerlesik.ad,
        maxKad: yerlesik.maxKad,
        mesh: null, kupGrup: null, s, can, dusman: null,
        teklif: r.teklif,
        limX: r.limX, limZ: r.limZ,
        tx, tz,
        hedefAd: r.hedefAd,
        gecitMi: r.gecitMi,
        donus: donusBas,
        yuklu: true,
        bekleyenYukle: false,
        demirT: i === 0 ? 1.5 : 0,
        sv: basSv,
        svAd: svVeri.ad,
        maxHp: svVeri.maxHp,
        hp: svVeri.maxHp,
        hasar: svVeri.hasar,
        dolumSure: svVeri.dolum,
        savunmaDolum: 1.2,
        slotSayisi: svVeri.slotSayisi,
        ganimetCarpan: svVeri.ganimetCarpan,
        oyuncuVurdu: false,
        yenidenT: 0
      };

      // Resmi NPC nesnesi olarak main.js savaş / ateş / batma motoruna bağlanır
      const dusman = {
        id: `kervan_${hid}_${i}`,
        ad: yerlesik.ad,
        aileId: yerlesik.aileId,
        kademe: 1,
        kervanMi: true,
        offlineOnly: false,
        aoiAktif: true,
        s,
        mesh: null,
        halka,
        can,
        kalkan,
        onKervanHasar: () => {
          k.oyuncuVurdu = true; // Kervan karşılık verir; Kanunsuz damgası yalnız oyuncu batırınca çıkar
        },
        onKervanBatti: () => {
          // Yalnızca kutu taşıyorsa kutu bırakır — başka ödül / altın / XP / görev yok
          if (k.yuklu) {
            const bt = batisPaketleriHesapla(k.slotSayisi);
            onKutuSac?.(k.s.x, k.s.z, k.teklif.mal, bt.paketler, k.haritaId, k.slotSayisi, k.ganimetCarpan);
            bildir?.(`${k.yerlesikAd} battı! ${bt.kutuSayi} büyük kargo kutusu denize saçıldı!`, '#f5db98');
          }
          k.yuklu = false;
          if (k.kupGrup) k.kupGrup.visible = false;
          k.can?.kargoAyarla?.(false);
          k.yenidenT = 120;
        }
      };
      k.dusman = dusman;
      kervanModelGuncelle(k, basSv);
      if (dusmanlar) dusmanlar.push(dusman);
      npcKervanlar.push(k);
    }
  }

  // ==================== 3. UZAK OYUNCU KARGO KÜPÜ GÖSTERGESİ ====================
  function uzakKargoGuncelle(mesh, kargoDolu = 0) {
    if (!mesh) return;
    const adet = Math.max(0, Math.min(3, kargoDolu));
    if (mesh.userData._tcKargoAdet === adet) return;
    mesh.userData._tcKargoAdet = adet;
    const eski = mesh.getObjectByName('tc_uzak_kup');
    if (eski) mesh.remove(eski);
    if (adet <= 0) return;
    const g = guverteKupuEkle(mesh, adet);
    g.name = 'tc_uzak_kup';
  }

  // ==================== ANA ADIM (0-GC · 120 FPS) ====================
  const _ayirNpcBuf = [];
  const _ayirOyBuf = [];
  let kare = 0;
  function adim(T, dt, modalAcik = false) {
    sonT = T;
    kare++;
    const oy = oyuncuAl?.();
    const hid = aktifHaritaAl?.() || 'map3';
    if (kervanHarita !== hid) kervanlariKur(hid);
    if (kare === 2) for (const m of isikHavuz) m.visible = false;
    terfiAdim(T, dt);
    muhafizSenkronla();

    // 1) Liman teslimat altın halka + kıvılcım efektleri
    for (let i = teslimEfektleri.length - 1; i >= 0; i--) {
      const e = teslimEfektleri[i];
      e.t += dt;
      const p = Math.min(1, e.t / e.sure);
      const sc = 1 + p * 3.8;
      e.halka.scale.set(sc, 1, sc);
      e.hMat.opacity = (1 - p) * 0.8;
      for (let j = 0; j < e.parcalar.length; j++) {
        const pr = e.parcalar[j];
        pr.mesh.position.x += pr.vx * dt;
        pr.mesh.position.z += pr.vz * dt;
        pr.mesh.position.y += pr.vy * dt;
        pr.vy -= 9.5 * dt;
        pr.mesh.rotation.y += dt * 4;
        pr.mat.opacity = 1 - p;
      }
      if (p >= 1) {
        S.remove(e.halka);
        e.hMat.dispose();
        for (let j = 0; j < e.parcalar.length; j++) {
          S.remove(e.parcalar[j].mesh);
          e.parcalar[j].mat.dispose();
        }
        teslimEfektleri.splice(i, 1);
      }
    }

    // 2) Fiziksel Refakatçi Muhafızlar
    if (oy && muhafizlar.length > 0) {
      const dusmanlar = dusmanlarAl?.() || [];
      for (let i = 0; i < muhafizlar.length; i++) {
        const m = muhafizlar[i];
        const hedefX = oy.x - Math.sin(oy.h) * (36 * m.yan) - Math.cos(oy.h) * 16;
        const hedefZ = oy.z - Math.cos(oy.h) * (36 * m.yan) + Math.sin(oy.h) * 16;
        const dist = Math.hypot(hedefX - m.s.x, hedefZ - m.s.z);
        if (dist > 150) {
          m.s.x = hedefX; m.s.z = hedefZ; m.s.h = oy.h; m.s.v = 0; m.s.yolH = null;
        } else {
          oyuncuSur(m.s, dist > 9 ? { x: hedefX, z: hedefZ } : null, dt);
        }
        gemiPoz(m.mesh, m.s, T, false, dt);

        // Yakın düşman NPC'ye otomatik koruma ateşi!
        m.dolum -= dt;
        if (m.dolum <= 0 && oy.hp > 0) {
          let enYakin = null, enD = m.menzil;
          for (let j = 0; j < dusmanlar.length; j++) {
            const d = dusmanlar[j];
            if (!d?.s || d.s.hp <= 0 || d.s.tip === 'boss' || d.kule) continue;
            const dOy = Math.hypot(d.s.x - oy.x, d.s.z - oy.z);
            if (dOy > 125) continue;
            const dM = Math.hypot(d.s.x - m.s.x, d.s.z - m.s.z);
            if (dM < enD) { enD = dM; enYakin = d; }
          }
          if (enYakin) {
            m.dolum = m.dolumSure;
            const istek = salvo(m.s.x, m.s.z, m.s.h, enYakin.s.x, enYakin.s.z, 'v', Math.random, 0, m.inciMi, 1, 'demir', 2);
            if (istek && istek.length) {
              gulleEkle?.(istek, (m.mesh?.position.y || 0) + 2.2, m);
            }
          } else {
            m.dolum = 0.4;
          }
        }
        if ((kare & 1) === 0 && !modalAcik) proj(m, m.s.x, m.mesh.position.y + 13.5, m.s.z, true);
      }
    }

    // 3) Canlı NPC Lonca Kervanları (limanın içerisine girer, gerçek NPC top atışı + batış animasyonu, yalnız yüklüyse kutu bırakır)
    _ayirNpcBuf.length = 0;
    _ayirOyBuf.length = 0;
    if (oy) _ayirOyBuf.push(oy);
    const _dusmanlar = dusmanlarAl?.() || [];
    for (let i = 0; i < npcKervanlar.length; i++) {
      const k = npcKervanlar[i];
      if (k.s.hp <= 0) {
        if (k.yenidenT > 0) {
          k.yenidenT -= dt;
          if (k.yenidenT <= 0) {
            const diger = npcKervanlar.find(x => x !== k);
            const r = kervanRotaSec(k.haritaId, k.slotIdx, diger?.hedefAd || '');
            if (r) {
              k.teklif = r.teklif; k.limX = r.limX; k.limZ = r.limZ;
              k.tx = r.hx; k.tz = r.hz; k.hedefAd = r.hedefAd; k.gecitMi = r.gecitMi; k.donus = false;
              k.s.x = r.limX; k.s.z = r.limZ; k.oyuncuVurdu = false;
              k.yuklu = true; k.bekleyenYukle = false; k.demirT = 1.0;
              kervanModelGuncelle(k, 1); // Batan kervan Sv.1 olarak sıfırdan başlar
              k.mesh.visible = true;
            }
          }
        }
        continue;
      }
      // Saldırıya uğrayan Sv.2–Sv.5 kervanlar diğer NPC'lerle birebir aynı salvo + gulleEkle ile ateş açar!
      if (k.oyuncuVurdu && k.hasar > 0 && oy && oy.hp > 0) {
        k.savunmaDolum -= dt;
        const dOy = Math.hypot(oy.x - k.s.x, oy.z - k.s.z);
        if (k.savunmaDolum <= 0 && dOy <= 145) {
          k.savunmaDolum = k.dolumSure;
          const istek = salvo(k.s.x, k.s.z, k.s.h, oy.x, oy.z, 'e', Math.random, 0, k.sv >= 4, 1, 'demir', k.sv >= 4 ? 3 : 2);
          if (istek && istek.length) {
            for (const B of istek) {
              B.hedefTip = 'oyuncu';
              B.hedefId = 'yerel_oyuncu';
              B.hasar = k.hasar;
            }
            gulleEkle?.(istek, (k.mesh?.position.y || 0) + 2.2, k.dusman);
          }
        }
      }

      // Liman içerisine (dist < 14) / iskeleye (dist < 28) varınca malı bırakır → kutucuk & sandık kaybolur; yeni mal alınca geri eklenir!
      if (k.demirT > 0) {
        k.demirT -= dt;
        if (k.demirT <= 0 && k.bekleyenYukle) {
          k.bekleyenYukle = false;
          kervanYukDurumAyarla(k, true);
          k.s.hp = k.maxHp; k.oyuncuVurdu = false;
          k.can?.ciz?.(1);
        }
        oyuncuSur(k.s, null, dt);
      } else {
        const dist = Math.hypot(k.tx - k.s.x, k.tz - k.s.z);
        const varisEsik = k.donus ? 14 : 28;
        if (dist < varisEsik) {
          k.demirT = 6.0;
          k.s.yolH = null;
          k.bekleyenYukle = true;
          if (k.yuklu) {
            limanTeslimEfekti(k.s.x, k.s.z, T);
            kervanYukDurumAyarla(k, false);
            // Malını limanda veya iskelede teslim eden kervan terfi eder (açık denizdeki harita geçidinde değil)
            if (k.sv < 5 && (k.donus || !k.gecitMi)) terfiOlay.push({ k, t: 0 });
          }
          if (!k.donus) {
            onNpcTeslim?.(k.haritaId, k.teklif.id, k.teklif.mal, k.hedefAd);
            k.donus = true;
            k.tx = k.limX; k.tz = k.limZ;
          } else {
            const diger = npcKervanlar.find(x => x !== k);
            const r = kervanRotaSec(k.haritaId, k.slotIdx, diger?.hedefAd || '');
            if (r) {
              k.teklif = r.teklif; k.tx = r.hx; k.tz = r.hz; k.hedefAd = r.hedefAd; k.gecitMi = r.gecitMi; k.donus = false;
            }
          }
          oyuncuSur(k.s, null, dt);
        } else {
          // Diğer kervan, harita NPC'si veya oyuncu çok yakınsa doğal sancak kaçınmasıyla pruvayı bük
          let kacX = 0, kacZ = 0;
          for (let j = 0; j < npcKervanlar.length; j++) {
            if (j === i) continue;
            const o = npcKervanlar[j];
            if (!o || o.s.hp <= 0) continue;
            const dx = k.s.x - o.s.x, dz = k.s.z - o.s.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.1 && d < 78) {
              const g = (1 - d / 78) * 58;
              kacX += (dx / d - dz / d * 0.45) * g;
              kacZ += (dz / d + dx / d * 0.45) * g;
            }
          }
          for (let j = 0; j < _dusmanlar.length; j++) {
            const dd = _dusmanlar[j];
            if (!dd || dd.kervanMi || dd.kule || !dd.s || dd.s.hp <= 0) continue;
            const dx = k.s.x - dd.s.x, dz = k.s.z - dd.s.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.1 && d < 66) {
              const g = (1 - d / 66) * 44;
              kacX += (dx / d - dz / d * 0.4) * g;
              kacZ += (dz / d + dx / d * 0.4) * g;
            }
          }
          if (oy && oy.hp > 0 && !(k.donus && dist < 95)) {
            const dx = k.s.x - oy.x, dz = k.s.z - oy.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.1 && d < 56) {
              const g = (1 - d / 56) * 36;
              kacX += (dx / d - dz / d * 0.4) * g;
              kacZ += (dz / d + dx / d * 0.4) * g;
            }
          }
          oyuncuSur(k.s, { x: k.tx + kacX, z: k.tz + kacZ }, dt);
        }
      }
      _ayirNpcBuf.push(k.s);
    }

    // Çevrimiçinde main.js yerel gemiAyirAdim çalıştırmadığı için kervanlar arası ayrışmayı burada uygula
    if (agBagliMi?.() && _ayirNpcBuf.length > 0) {
      gemiAyirAdim(_ayirNpcBuf, _ayirOyBuf, dt);
    }
  }

  function haritaDegisti(yeniHid) {
    kervanlariKur(yeniHid);
    muhafizTemizle();
    muhafizSenkronla();
  }

  kervanlariKur(aktifHaritaAl?.() || 'map3');
  muhafizSenkronla();

  return {
    adim,
    haritaDegisti,
    senkronla: muhafizSenkronla,
    uzakKargoGuncelle,
    teslimEfekti: (x, z) => limanTeslimEfekti(x, z, sonT, true)
  };
}
