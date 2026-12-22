// Kervan Loncası Canlı Dünya Motoru (120 FPS · 0-GC)
// 1) Fiziksel Refakatçi Muhafız Gemileri (Altın Kalyonu / İnci Fırkateyni): oyuncunun kanatlarında yüzer, düşmana top açar
// 2) Canlı NPC Lonca Kervanları (harita başına 2 gemi): liman ↔ dış iskele / geçit arası sefer yapar, pazarı canlı tutar, yağmalanabilir (ARANIYOR! + maks 3 kutu)
// 3) Uzak oyuncuların güverte kargo küpü göstergesi
import * as THREE from 'three';
import { dalga, yeniGemi, oyuncuSur } from '../../shared/sim.js';
import { HARITALAR } from '../../shared/haritalar.js';
import { TICARET_ISKELELERI, TICARET_TEKLIFLERI, batisPaketleriHesapla, npcKervanSeviyeVeri } from '../../shared/ticaret.js';
import { dusmanGemisi, gemiPoz, gemiKaynakTemizle } from './render/gemi.js';

function stilEkle() {
  if (document.getElementById('ticaret-dunya-css')) return;
  const s = document.createElement('style');
  s.id = 'ticaret-dunya-css';
  s.textContent = `
.tc-dunya-et{position:absolute;left:0;top:0;transform:translate3d(-9999px,-9999px,0);pointer-events:none;z-index:2}
.tc-dunya-ic{transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:3px;white-space:nowrap}
.tc-muh-rozet{padding:3px 8px;border-radius:4px;background:rgba(7,19,26,.92);border:1px solid #e8c67c;color:#f5db98;
  font:700 10.5px/1.1 var(--v1-serif,Georgia,serif);box-shadow:0 3px 10px rgba(0,0,0,.55)}
.tc-muh-rozet.inci{border-color:#7ee4ff;color:#9ef2ff}
.tc-krv-yildiz{pointer-events:auto;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;padding:2px 6px}
.tc-krv-star{font:700 15px/1 Georgia,serif;letter-spacing:2px;color:#ffd873;
  text-shadow:0 0 8px rgba(255,204,76,.75),0 1px 3px rgba(0,0,0,.95);user-select:none}
.tc-krv-yildiz.menzilde .tc-krv-star{color:#ffe9a8;transform:scale(1.12);transition:transform .14s}
.tc-krv-bar{display:none;width:46px;height:4px;border-radius:99px;background:rgba(5,13,19,.82);border:1px solid rgba(232,198,124,.5);overflow:hidden}
.tc-krv-bar.hasarli{display:block}
.tc-krv-bar i{display:block;height:100%;background:linear-gradient(90deg,#e86f5e,#f2cf7e);transition:width .18s}
body.panel-acik .tc-dunya-et{display:none!important}
`;
  document.head.appendChild(s);
}

// Kullanıcı kendi özel canlı muhafız sistemini bağlayacağı için varsayılan kapalı (açmak için true yap)
export const CANLI_MUHAFIZ_AKTIF = false;
export const NPC_KERVAN_AKTIF = true;

const kervanYildizStr = sv => (sv >= 5 ? '★★★' : sv >= 3 ? '★★' : '★');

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
  fx,
  hasarEkrana,
  ses,
  bildir,
  kanunsuzYap,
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
    if (!gor || !C) {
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

  // ==================== SIFIR-YÜK TOP MERMİSİ + LİMAN TESLİM ALTIN EFEKTİ ====================
  const mermiGeo = new THREE.SphereGeometry(0.48, 6, 5);
  const mermiMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  const mermiler = [];

  const teslimHalkaGeo = new THREE.RingGeometry(2.2, 3.8, 24);
  teslimHalkaGeo.rotateX(-Math.PI / 2);
  const teslimParcaGeo = new THREE.OctahedronGeometry(0.55, 0);
  const teslimEfektleri = [];

  function limanTeslimEfekti(x, z, T) {
    const oy = oyuncuAl?.();
    if (!oy || Math.hypot(oy.x - x, oy.z - z) < 380) {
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

  function mermiAt(x0, z0, tx, tz, sure, onVur) {
    if (mermiler.length >= 10) return;
    const mesh = new THREE.Mesh(mermiGeo, mermiMat);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.position.set(x0, 3.2, z0);
    S.add(mesh);
    mermiler.push({ mesh, x0, z0, tx, tz, t: 0, sure: Math.max(0.35, sure), onVur });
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
  let sonOyuncuKervanAtisMs = 0;

  function kervanTemizle() {
    while (npcKervanlar.length) {
      const k = npcKervanlar.pop();
      S.remove(k.mesh);
      gemiKaynakTemizle(k.mesh);
      k.el.remove();
    }
    kervanHarita = '';
  }

  function kervanRotaSec(hid, slotIdx) {
    const h = HARITALAR[hid];
    const bolge = TICARET_TEKLIFLERI[hid];
    const iskeleler = TICARET_ISKELELERI[hid] || [];
    if (!h || !bolge || !bolge.teklifler.length) return null;
    // Gerçek açık deniz liman çıkış koordinatı (ada içi değil, liman.baslangic)
    const limX = h.liman?.baslangic?.x ?? h.liman?.guvenli?.x ?? 0;
    const limZ = h.liman?.baslangic?.z ?? h.liman?.guvenli?.z ?? 0;
    const teklif = bolge.teklifler[Math.floor(Math.random() * bolge.teklifler.length)];
    // Harita genelinde gerçek açık deniz durakları: harita geçidi + dış ada açık kıyıları
    const noktalar = [];
    if (h.buzGecidi) noktalar.push({ x: h.buzGecidi.x, z: h.buzGecidi.z, ad: teklif.hedefAd || 'Harita Geçidi' });
    for (const isk of iskeleler) noktalar.push({ x: isk.x, z: isk.z, ad: isk.ad });
    const hedef = noktalar[(slotIdx + Math.floor(Math.random() * noktalar.length)) % Math.max(1, noktalar.length)]
      || { x: limX + 220, z: limZ + 220, ad: teklif.hedefAd };
    return { teklif, limX, limZ, hx: hedef.x, hz: hedef.z, hedefAd: hedef.ad };
  }

  function guverteKupuEkle(hedefMesh, adet = 2) {
    const { geo, mat } = kupKaynaklariAl();
    const g = new THREE.Group();
    g.name = 'tc_npc_kup';
    const noktalar = [[1.4, 2.75, 0], [-2.8, 2.75, 0], [0.2, 2.75, 1.15]];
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
    const mesh = dusmanGemisi(ana, {
      protoTip: svVeri.protoTip,
      yelken: svVeri.yelken,
      bayrak: svVeri.bayrak
    });
    mesh.scale.setScalar(svVeri.olcek);
    guverteKupuEkle(mesh, svVeri.kupAdet);
    S.add(mesh);
    k.mesh = mesh;
    k.s.gemiOlcek = svVeri.olcek;
    k.s.maxHp = svVeri.maxHp;
    k.s.hp = svVeri.maxHp;
    // Ağırlaşan kervan biraz daha vakur/yavaş seyreder (Sv.1 %76 → Sv.5 %58 hız)
    k.s.kargoHizC = Math.max(0.56, 0.80 - svVeri.sv * 0.045);
    if (k.starEl) k.starEl.textContent = kervanYildizStr(svVeri.sv);
    if (k.barKutuEl) k.barKutuEl.classList.remove('hasarli');
    if (k.barEl) k.barEl.style.width = '100%';
  }

  function npcKervanSaldir(k, T) {
    const oy = oyuncuAl?.();
    if (!oy || oy.hp <= 0 || k.hp <= 0 || k.yenidenT > 0) return;
    const dist = Math.hypot(oy.x - k.s.x, oy.z - k.s.z);
    if (dist > 155) {
      bildir?.('Lonca Kervanı menzil dışında! (155 m içine yaklaş)', '#e8b85c');
      return;
    }
    const simdi = performance.now();
    if (simdi - sonOyuncuKervanAtisMs < 1800) return;
    sonOyuncuKervanAtisMs = simdi;

    // İlk korsan saldırısında ARANIYOR! (Kanunsuz) damgası
    if (!k.oyuncuVurdu) {
      k.oyuncuVurdu = true;
      kanunsuzYap?.('Lonca Kervanına saldırdın! Güvenli liman 10 dk kilitli!');
    }

    const bazHasar = Math.round(135 + Math.min(180, (oy.bordaStat?.gruplar?.toplamAdet || 10) * 6));
    const hasar = Math.round(bazHasar * (0.9 + Math.random() * 0.2));
    ses?.topAtis?.(1);
    const tx = k.s.x, tz = k.s.z;
    mermiAt(oy.x, oy.z, tx, tz, Math.min(0.85, Math.max(0.38, dist / 190)), () => {
      if (k.hp <= 0) return;
      k.hp = Math.max(0, k.hp - hasar);
      fx?.patlama?.({ x: k.s.x, y: dalga(k.s.x, k.s.z, T) + 2.4, z: k.s.z }, T, 1.55);
      hasarEkrana?.(`-${hasar}`, k.s.x, dalga(k.s.x, k.s.z, T) + 15, k.s.z, { renk: '#ffd078' });
      if (k.barKutuEl) k.barKutuEl.classList.toggle('hasarli', k.hp < k.maxHp);
      if (k.barEl) k.barEl.style.width = `${Math.max(0, Math.round((k.hp / k.maxHp) * 100))}%`;

      if (k.hp <= 0) {
        fx?.patlama?.({ x: k.s.x, y: dalga(k.s.x, k.s.z, T) + 3.2, z: k.s.z }, T, 2.5);
        const bt = batisPaketleriHesapla(k.slotSayisi);
        onKutuSac?.(k.s.x, k.s.z, k.teklif.mal, bt.paketler, k.haritaId, k.slotSayisi, k.ganimetCarpan);
        bildir?.(`Sv.${k.sv} ${k.svAd} battı! ${bt.kutuSayi} büyük kargo kutusu (${bt.sacilan} Sandık ${k.teklif.mal}) denize saçıldı!`, '#f5db98');
        k.mesh.visible = false;
        k.el.style.transform = 'translate3d(-9999px,-9999px,0)';
        k._gizli = true;
        k.yenidenT = 120;
      }
    });
  }

  function kervanlariKur(hid) {
    if (!NPC_KERVAN_AKTIF) { kervanTemizle(); return; }
    if (kervanHarita === hid) return;
    kervanTemizle();
    kervanHarita = hid;
    if (!TICARET_TEKLIFLERI[hid]) return;

    for (let i = 0; i < 2; i++) {
      const r = kervanRotaSec(hid, i);
      if (!r) continue;
      const basSv = i === 0 ? 1 : 3;
      const svVeri = npcKervanSeviyeVeri(basSv);
      // Liman açık suyundan (hafif yan ofsetle) doğal başlangıç — karaya/adaya doğma ihtimali 0
      const aci = (HARITALAR[hid]?.liman?.baslangic?.h ?? 0) + (i === 0 ? 0.35 : -0.35);
      const sx = r.limX + Math.cos(aci) * (34 + i * 28);
      const sz = r.limZ - Math.sin(aci) * (34 + i * 28);
      const h0 = Math.atan2(-(r.hz - sz), r.hx - sx);
      const s = yeniGemi({
        x: sx, z: sz, h: h0,
        maxHp: svVeri.maxHp, hp: svVeri.maxHp,
        gemiOlcek: svVeri.olcek,
        kargoHizC: Math.max(0.56, 0.80 - svVeri.sv * 0.045)
      });

      const el = document.createElement('div');
      el.className = 'tc-dunya-et';
      el.innerHTML = `
        <div class="tc-dunya-ic">
          <div class="tc-krv-yildiz">
            <span class="tc-krv-star">${kervanYildizStr(svVeri.sv)}</span>
            <div class="tc-krv-bar"><i style="width:100%"></i></div>
          </div>
        </div>`;
      katman.appendChild(el);

      const k = {
        haritaId: hid,
        slotIdx: i,
        mesh: null, s, el,
        kutuEl: el.querySelector('.tc-krv-yildiz'),
        starEl: el.querySelector('.tc-krv-star'),
        barKutuEl: el.querySelector('.tc-krv-bar'),
        barEl: el.querySelector('.tc-krv-bar i'),
        teklif: r.teklif,
        limX: r.limX, limZ: r.limZ,
        tx: r.hx, tz: r.hz,
        hedefAd: r.hedefAd,
        donus: false,
        demirT: i * 2.5,
        sv: basSv,
        svAd: svVeri.ad,
        maxHp: svVeri.maxHp,
        hp: svVeri.maxHp,
        hasar: svVeri.hasar,
        dolumSure: svVeri.dolum,
        savunmaDolum: 1.5,
        slotSayisi: svVeri.slotSayisi,
        ganimetCarpan: svVeri.ganimetCarpan,
        oyuncuVurdu: false,
        yenidenT: 0,
        _menzilde: false,
        _gizli: true, _px: 0, _py: 0
      };
      kervanModelGuncelle(k, basSv);
      k.kutuEl.addEventListener('click', e => {
        e.stopPropagation();
        npcKervanSaldir(k, performance.now() * 0.001);
      });
      npcKervanlar.push(k);
    }
  }

  // ==================== 3. UZAK OYUNCU KARGO KÜPÜ GÖSTERGESİ ====================
  function uzakKargoGuncelle(mesh, kargoDolu = 0) {
    if (!mesh) return;
    const adet = Math.min(3, kargoDolu <= 0 ? 0 : kargoDolu >= 10 ? 3 : kargoDolu >= 4 ? 2 : 1);
    if (mesh.userData._tcKargoAdet === adet) return;
    mesh.userData._tcKargoAdet = adet;
    const eski = mesh.getObjectByName('tc_uzak_kup');
    if (eski) mesh.remove(eski);
    if (adet <= 0) return;
    const g = guverteKupuEkle(mesh, adet);
    g.name = 'tc_uzak_kup';
  }

  // ==================== ANA ADIM (0-GC · 120 FPS) ====================
  let kare = 0;
  function adim(T, dt, modalAcik = false) {
    kare++;
    const oy = oyuncuAl?.();
    const hid = aktifHaritaAl?.() || 'map3';
    if (kervanHarita !== hid) kervanlariKur(hid);
    muhafizSenkronla();

    // 1) Mermi yaylarını ilerlet
    for (let i = mermiler.length - 1; i >= 0; i--) {
      const b = mermiler[i];
      b.t += dt;
      const p = Math.min(1, b.t / b.sure);
      const x = b.x0 + (b.tx - b.x0) * p;
      const z = b.z0 + (b.tz - b.z0) * p;
      const y = 3.2 + Math.sin(p * Math.PI) * 9.5;
      b.mesh.position.set(x, y, z);
      if (p >= 1) {
        S.remove(b.mesh);
        mermiler.splice(i, 1);
        b.onVur?.();
      }
    }

    // 1b) Liman teslimat altın halka + kıvılcım efektleri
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
            if (!d?.s || d.s.hp <= 0 || d.s.tip === 'boss') continue;
            const dOy = Math.hypot(d.s.x - oy.x, d.s.z - oy.z);
            if (dOy > 125) continue;
            const dM = Math.hypot(d.s.x - m.s.x, d.s.z - m.s.z);
            if (dM < enD) { enD = dM; enYakin = d; }
          }
          if (enYakin) {
            m.dolum = m.dolumSure;
            const hedefD = enYakin;
            const hasar = Math.round(m.hasar * (0.9 + Math.random() * 0.2));
            ses?.topAtis?.(0.45);
            mermiAt(m.s.x, m.s.z, hedefD.s.x, hedefD.s.z, Math.min(0.75, Math.max(0.35, enD / 195)), () => {
              if (!hedefD?.s || hedefD.s.hp <= 0) return;
              fx?.patlama?.({ x: hedefD.s.x, y: dalga(hedefD.s.x, hedefD.s.z, T) + 2.2, z: hedefD.s.z }, T, 1.35);
              if (!agBagliMi?.()) {
                hedefD.s.hp = Math.max(1, hedefD.s.hp - hasar); // Son vuruşu oyuncuya bırakıp korur
              }
              hasarEkrana?.(`-${hasar}`, hedefD.s.x, dalga(hedefD.s.x, hedefD.s.z, T) + 15, hedefD.s.z, { renk: m.inciMi ? '#7ee4ff' : '#f5db98' });
            });
          } else {
            m.dolum = 0.4;
          }
        }
        if ((kare & 1) === 0 && !modalAcik) proj(m, m.s.x, m.mesh.position.y + 13.5, m.s.z, true);
      }
    }

    // 3) Canlı NPC Lonca Kervanları
    for (let i = 0; i < npcKervanlar.length; i++) {
      const k = npcKervanlar[i];
      if (k.yenidenT > 0) {
        k.yenidenT -= dt;
        if (k.yenidenT <= 0) {
          const r = kervanRotaSec(k.haritaId, k.slotIdx);
          if (r) {
            k.teklif = r.teklif; k.limX = r.limX; k.limZ = r.limZ;
            k.tx = r.hx; k.tz = r.hz; k.hedefAd = r.hedefAd; k.donus = false;
            k.s.x = r.limX; k.s.z = r.limZ; k.oyuncuVurdu = false;
            kervanModelGuncelle(k, 1); // Batan kervan Sv.1 olarak sıfırdan başlar
            k.mesh.visible = true;
          }
        }
        continue;
      }
      // Saldırıya uğrayan Sv.2–Sv.5 kervanlar kendini savunma ateşiyle korur!
      if (k.oyuncuVurdu && k.hasar > 0 && oy && oy.hp > 0) {
        k.savunmaDolum -= dt;
        const dOy = Math.hypot(oy.x - k.s.x, oy.z - k.s.z);
        if (k.savunmaDolum <= 0 && dOy <= 145) {
          k.savunmaDolum = k.dolumSure;
          const h = Math.round(k.hasar * (0.9 + Math.random() * 0.2));
          ses?.topAtis?.(0.5);
          mermiAt(k.s.x, k.s.z, oy.x, oy.z, Math.min(0.8, Math.max(0.35, dOy / 185)), () => {
            const o2 = oyuncuAl?.();
            if (!o2 || o2.hp <= 0) return;
            fx?.patlama?.({ x: o2.x, y: dalga(o2.x, o2.z, T) + 2.2, z: o2.z }, T, 1.35);
            if (!agBagliMi?.()) o2.hp = Math.max(0, o2.hp - h);
            hasarEkrana?.(`-${h}`, o2.x, dalga(o2.x, o2.z, T) + 16, o2.z, { tip: 'alinan' });
          });
        }
      }
      // Limanda/iskeleye yanaşınca 6 sn doğal yükleme-boşaltma demirlemesi
      if (k.demirT > 0) {
        k.demirT -= dt;
        oyuncuSur(k.s, null, dt);
        gemiPoz(k.mesh, k.s, T, false, dt);
      } else {
        const dist = Math.hypot(k.tx - k.s.x, k.tz - k.s.z);
        if (dist < 42) {
          k.demirT = 6.0;
          k.s.yolH = null;
          if (!k.donus) {
            onNpcTeslim?.(k.haritaId, k.teklif.id, k.teklif.mal, k.hedefAd);
            if (k.sv < 5) kervanModelGuncelle(k, k.sv + 1);
            k.donus = true;
            k.tx = k.limX; k.tz = k.limZ;
          } else {
            // Ana limana mal bırakınca altın "cıkırt" sesi + küçük altın teslimat efekti!
            limanTeslimEfekti(k.s.x, k.s.z, T);
            const r = kervanRotaSec(k.haritaId, k.slotIdx);
            if (r) {
              if (k.sv < 5) kervanModelGuncelle(k, k.sv + 1);
              k.teklif = r.teklif; k.tx = r.hx; k.tz = r.hz; k.hedefAd = r.hedefAd; k.donus = false;
              k.hp = k.maxHp; k.s.hp = k.maxHp; k.oyuncuVurdu = false;
              if (k.barKutuEl) k.barKutuEl.classList.remove('hasarli');
              if (k.barEl) k.barEl.style.width = '100%';
            }
          }
          oyuncuSur(k.s, null, dt);
        } else {
          oyuncuSur(k.s, { x: k.tx, z: k.tz }, dt);
        }
        gemiPoz(k.mesh, k.s, T, false, dt);
      }

      if ((kare & 1) === 0 && !modalAcik) {
        const oyDist = oy ? Math.hypot(oy.x - k.s.x, oy.z - k.s.z) : 9999;
        const gorunur = oyDist < 420;
        const menzilde = oyDist <= 155 && (oy?.hp || 0) > 0;
        if (k._menzilde !== menzilde) {
          k._menzilde = menzilde;
          k.kutuEl?.classList.toggle('menzilde', menzilde);
        }
        proj(k, k.s.x, k.mesh.position.y + 14.5, k.s.z, gorunur);
      }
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
    uzakKargoGuncelle
  };
}
