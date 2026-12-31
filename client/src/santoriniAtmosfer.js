// Batık İmparatorluk — Map 3 (Santorini & Ege) Temiz Zero-GC Canlı Atmosfer
// Yalnızca doğal Ege canlılığı:
// 1) Beyaz Ege Martı Sürüleri (Kanat Çırpan 3D) + Güneş Yönüne Uyumlu Su Üstü Gölgeleri
// 2) Koy Ağızlarında Sıçrayan Ege Yunus Sürüleri + Çıkış/Dalış Köpük Halkaları

import * as THREE from 'three';

function martiGolgeDokuYap() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 3, 32, 32, 26);
  gr.addColorStop(0, 'rgba(4, 24, 36, 0.45)');
  gr.addColorStop(0.65, 'rgba(4, 24, 36, 0.16)');
  gr.addColorStop(1, 'rgba(4, 24, 36, 0)');
  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(32, 32, 26, 12, 0, 0, Math.PI * 2);
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const YUNUS_GOVDE_GEO = new THREE.SphereGeometry(1, 10, 8);
const YUNUS_KARIN_GEO = new THREE.SphereGeometry(1, 8, 6);
const YUNUS_BURUN_GEO = new THREE.ConeGeometry(0.28, 1.05, 7);
const YUNUS_SIRT_GEO = new THREE.ConeGeometry(0.26, 0.95, 4);
const YUNUS_KUYRUK_GEO = new THREE.BoxGeometry(1.45, 0.10, 0.62);

function yunusMeshYap(matGovde, matKarin) {
  const grp = new THREE.Group();
  const govde = new THREE.Mesh(YUNUS_GOVDE_GEO, matGovde);
  govde.scale.set(0.55, 0.62, 2.35);
  grp.add(govde);
  const karin = new THREE.Mesh(YUNUS_KARIN_GEO, matKarin);
  karin.scale.set(0.42, 0.35, 1.95);
  karin.position.set(0, -0.22, 0.08);
  grp.add(karin);
  const burun = new THREE.Mesh(YUNUS_BURUN_GEO, matGovde);
  burun.rotation.x = Math.PI * 0.5;
  burun.position.set(0, -0.05, 2.45);
  grp.add(burun);
  const sirt = new THREE.Mesh(YUNUS_SIRT_GEO, matGovde);
  sirt.scale.set(0.32, 1.0, 1.15);
  sirt.rotation.x = -0.35;
  sirt.position.set(0, 0.72, -0.15);
  grp.add(sirt);
  const kuyruk = new THREE.Mesh(YUNUS_KUYRUK_GEO, matGovde);
  kuyruk.position.set(0, 0.02, -2.35);
  grp.add(kuyruk);
  grp.scale.setScalar(1.25);
  return grp;
}

export function santoriniAtmosferKur(sahne, { karaVarMi }) {
  const kok = new THREE.Group();
  kok.name = 'santorini_atmosfer';
  sahne.add(kok);

  const ayar = {
    etkin: true,
    martiAcik: true,
    yunusAcik: true
  };

  // --- 1) BEYAZ EGE MARTI SÜRÜLERİ (KANAT ÇIRPAN 3D) + SU ÜSTÜ GÖLGELERİ ---
  const MARTI_SAYI = 14;
  const martiGrup = new THREE.Group();
  const martiMatGovde = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const martiMatKanatUc = new THREE.MeshBasicMaterial({ color: 0x3b4858 });
  const martiGolgeTex = martiGolgeDokuYap();
  const martiGolgeGeo = new THREE.PlaneGeometry(7.2, 3.6);
  const martiGolgeMat = new THREE.MeshBasicMaterial({
    map: martiGolgeTex,
    transparent: true,
    opacity: 0.34,
    depthWrite: false
  });
  const martiGovGeo = new THREE.ConeGeometry(0.28, 1.9, 5);
  const martiKanatUcGeo = new THREE.PlaneGeometry(0.65, 0.72);
  const kanatGeo = new THREE.PlaneGeometry(2.6, 0.85);
  kanatGeo.translate(1.3, 0, 0);
  const kanatSolGeo = new THREE.PlaneGeometry(2.6, 0.85);
  kanatSolGeo.translate(-1.3, 0, 0);

  const martilar = [];
  const suruMerkezleri = [
    { x: -228, z: -468, r: 95 },
    { x:  263, z: -550, r: 85 },
    { x:  373, z:   80, r: 105 },
    { x: -393, z:   53, r: 95 }
  ];

  for (let i = 0; i < MARTI_SAYI; i++) {
    const suru = suruMerkezleri[i % suruMerkezleri.length];
    const kus = new THREE.Group();
    const gov = new THREE.Mesh(martiGovGeo, martiMatGovde);
    gov.rotation.x = Math.PI * 0.5;
    kus.add(gov);

    const kSag = new THREE.Mesh(kanatGeo, martiMatGovde);
    kSag.rotation.x = -Math.PI * 0.5;
    const kSol = new THREE.Mesh(kanatSolGeo, martiMatGovde);
    kSol.rotation.x = -Math.PI * 0.5;
    const ucSag = new THREE.Mesh(martiKanatUcGeo, martiMatKanatUc);
    ucSag.position.set(2.35, 0.01, 0);
    kSag.add(ucSag);
    const ucSol = new THREE.Mesh(martiKanatUcGeo, martiMatKanatUc);
    ucSol.position.set(-2.35, 0.01, 0);
    kSol.add(ucSol);

    kus.add(kSag, kSol);
    kus.scale.setScalar(1.35 + (i % 3) * 0.16);
    kus.renderOrder = 18;
    martiGrup.add(kus);

    const golge = new THREE.Mesh(martiGolgeGeo, martiGolgeMat);
    golge.rotation.x = -Math.PI * 0.5;
    golge.position.y = 0.62;
    golge.renderOrder = 6;
    martiGrup.add(golge);

    martilar.push({
      kus, kSag, kSol, golge,
      suru,
      aci: (i / MARTI_SAYI) * Math.PI * 2 + Math.random() * 0.8,
      rOfs: (Math.random() - 0.5) * 34,
      y: 30 + (i % 5) * 5.5,
      hiz: (0.22 + (i % 4) * 0.045) * (i % 2 === 0 ? 1 : -1),
      kanatFaz: Math.random() * Math.PI * 2,
      kanatHiz: 6.2 + Math.random() * 2.4
    });
  }
  kok.add(martiGrup);

  // --- 2) KOY AĞIZLARINDA SIÇRAYAN EGE YUNUSLARI + KÖPÜK HALKALARI ---
  const yunusGrup = new THREE.Group();
  const yunusMatGov = new THREE.MeshStandardMaterial({ color: 0x3b6078, roughness: 0.25, metalness: 0.12 });
  const yunusMatKarin = new THREE.MeshStandardMaterial({ color: 0xcbe4f0, roughness: 0.32, metalness: 0.05 });

  const HALKA_SAYI = 18;
  const halkaGeo = new THREE.RingGeometry(1.2, 2.35, 24);
  const halkalar = [];
  for (let i = 0; i < HALKA_SAYI; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xe6fbff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(halkaGeo, mat);
    m.rotation.x = -Math.PI * 0.5;
    m.position.y = 0.45;
    m.visible = false;
    m.renderOrder = 5;
    yunusGrup.add(m);
    halkalar.push({ mesh: m, mat, aktif: false, t: 0, sure: 1.5 });
  }
  let halkaSirasi = 0;
  function halkaTetikle(x, z) {
    const h = halkalar[halkaSirasi];
    halkaSirasi = (halkaSirasi + 1) % HALKA_SAYI;
    h.aktif = true;
    h.t = 0;
    h.sure = 1.45;
    h.mesh.position.set(x, 0.46, z);
    h.mesh.scale.setScalar(0.65);
    h.mat.opacity = 0.78;
    h.mesh.visible = true;
  }

  const YUNUS_NOKTALARI = [
    { x: -208, z: -383, yon:  0.42 },
    { x:   53, z:  -83, yon: -0.75 },
    { x:   90, z:  235, yon:  1.15 }
  ];
  const yunuslar = [];
  for (let sIdx = 0; sIdx < 3; sIdx++) {
    const adet = sIdx === 0 ? 3 : 2;
    const nokta = YUNUS_NOKTALARI[sIdx];
    for (let j = 0; j < adet; j++) {
      const m = yunusMeshYap(yunusMatGov, yunusMatKarin);
      m.visible = false;
      m.renderOrder = 10;
      yunusGrup.add(m);
      yunuslar.push({
        mesh: m,
        x0: nokta.x + (j - 1) * 9,
        z0: nokta.z + (j % 2) * 7,
        yon: nokta.yon,
        faz: sIdx * 3.8 + j * 0.42,
        periyot: 8.5 + sIdx * 1.4,
        sicramaSure: 1.65,
        cikisHalkaAtildi: false,
        dalisHalkaAtildi: false
      });
    }
  }
  kok.add(yunusGrup);

  function guncelle(dt, t, ox, oz, aktif = true) {
    const calis = !!ayar.etkin && !!aktif;
    kok.visible = calis;
    if (!calis) return;
    const konumVar = Number.isFinite(ox) && Number.isFinite(oz);

    // 1) Martılar
    martiGrup.visible = ayar.martiAcik;
    if (ayar.martiAcik) {
      for (let i = 0; i < MARTI_SAYI; i++) {
        const m = martilar[i];
        m.aci += m.hiz * dt;
        if (konumVar) {
          const sdx = m.suru.x - ox, sdz = m.suru.z - oz;
          if (sdx * sdx + sdz * sdz > 620 * 620) {
            m.kus.visible = m.golge.visible = false;
            continue;
          }
        }
        m.kus.visible = m.golge.visible = true;
        const r = m.suru.r + m.rOfs + Math.sin(t * 0.45 + m.kanatFaz) * 14;
        const x = m.suru.x + Math.cos(m.aci) * r;
        const z = m.suru.z + Math.sin(m.aci) * r;
        const y = m.y + Math.sin(t * 1.1 + m.kanatFaz) * 2.2;
        m.kus.position.set(x, y, z);

        const dx = -Math.sin(m.aci) * Math.sign(m.hiz);
        const dz =  Math.cos(m.aci) * Math.sign(m.hiz);
        m.kus.rotation.y = Math.atan2(dx, dz);
        m.kus.rotation.z = -Math.sign(m.hiz) * 0.22;

        const suzulme = Math.sin(t * 0.6 + m.kanatFaz) > 0.35 ? 0.18 : 1.0;
        const kanatAci = Math.sin(t * m.kanatHiz + m.kanatFaz) * 0.58 * suzulme;
        m.kSag.rotation.z = kanatAci;
        m.kSol.rotation.z = -kanatAci;

        m.golge.position.set(x + y * 0.58, 0.62, z - y * 0.46);
        m.golge.rotation.z = -m.kus.rotation.y;
        m.golge.scale.set(0.85 + Math.abs(Math.cos(kanatAci)) * 0.35, 1, 1);
      }
    }

    // 2) Yunuslar + köpük halkaları
    yunusGrup.visible = ayar.yunusAcik;
    if (ayar.yunusAcik) {
      for (let i = 0; i < yunuslar.length; i++) {
        const y = yunuslar[i];
        if (konumVar) {
          const ydx = y.x0 - ox, ydz = y.z0 - oz;
          if (ydx * ydx + ydz * ydz > 520 * 520) {
            y.mesh.visible = false;
            y.cikisHalkaAtildi = false;
            y.dalisHalkaAtildi = false;
            continue;
          }
        }
        const yerelT = (t + y.faz) % y.periyot;
        if (yerelT < y.sicramaSure) {
          const p = yerelT / y.sicramaSure;
          const mesafe = (p - 0.5) * 26;
          const x = y.x0 + Math.sin(y.yon) * mesafe;
          const z = y.z0 + Math.cos(y.yon) * mesafe;
          if (karaVarMi && karaVarMi(x, z)) {
            y.mesh.visible = false;
            continue;
          }
          const h = Math.sin(p * Math.PI) * 7.2 - 1.1;
          y.mesh.visible = true;
          y.mesh.position.set(x, h, z);
          y.mesh.rotation.y = y.yon;
          y.mesh.rotation.x = -(Math.cos(p * Math.PI) * 0.78);

          if (p > 0.06 && !y.cikisHalkaAtildi) {
            y.cikisHalkaAtildi = true;
            halkaTetikle(x, z);
          }
          if (p > 0.88 && !y.dalisHalkaAtildi) {
            y.dalisHalkaAtildi = true;
            halkaTetikle(x, z);
          }
        } else {
          y.mesh.visible = false;
          y.cikisHalkaAtildi = false;
          y.dalisHalkaAtildi = false;
        }
      }

      for (let i = 0; i < HALKA_SAYI; i++) {
        const h = halkalar[i];
        if (!h.aktif) continue;
        h.t += dt;
        const p = h.t / h.sure;
        if (p >= 1) {
          h.aktif = false;
          h.mesh.visible = false;
        } else {
          h.mesh.scale.setScalar(0.65 + p * 3.4);
          h.mat.opacity = (1 - p) * (1 - p) * 0.72;
        }
      }
    }
  }

  return { ayar, guncelle };
}
