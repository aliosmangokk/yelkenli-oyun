import * as THREE from 'three';
import { hasarKur } from './hasarGorunum.js';
import { grafikAyarAl } from './grafikProfil.js';

// V4.2 / V4.3 (Hasarlı Gemiler): oyundaki tüm gemilerin hasar görünümü.
// Can düştükçe yelken delikleri/yırtıkları, is, gövdede gülle yanıkları, ağır hasarda kor, direk eğilmesi, yelken sarkması.
// Tam canlı gemide hiçbir şey kurulmaz (sıfır maliyet). Yalnız profil açıkken çalışır; kapanınca her gemi eski materyaline döner.
export function hasarYoneticiKur({ stil = 'agirArti' } = {}) {
  const kayit = new Map(); // mesh → { h, tohum, izler: [gemi yerel Vector3], kontrol }
  let acik = false, T = 0, sonErken = !!grafikAyarAl().hasarErkenCikis;
  const _v = new THREE.Vector3();

  function kur(mesh, e) {
    e.h?.kaldir();
    e.h = hasarKur(mesh, e.tohum, !!grafikAyarAl().hasarErkenCikis);
    e.h.stil(stil);
    for (const iz of e.izler) e.h.izYerel(iz, 1.4);
    e.kontrol = 0;
  }
  function birak(e) { e.h?.kaldir(); e.h = null; }
  const girdi = mesh => {
    let e = kayit.get(mesh);
    if (!e) { e = { h: null, tohum: Math.random() * 97, izler: [], kontrol: 0 }; kayit.set(mesh, e); }
    return e;
  };

  return {
    acikMi: () => acik,
    ac(v) {
      acik = !!v;
      if (!acik) for (const e of kayit.values()) birak(e);
    },
    // V4.2 ↔ V4.3 canlı geçişinde hasarErkenCikis değiştiyse aktif hasar materyallerini yeni shader anahtarına geçir
    profilYenile(cfg) {
      const yeniErken = !!cfg?.hasarErkenCikis;
      if (yeniErken === sonErken) return;
      sonErken = yeniErken;
      for (const e of kayit.values()) if (e.h) birak(e);
    },
    // Her karede ekrandaki gemi için çağrılır. can01: 0…1 · kararmaEsik: kararmanın başladığı can oranı (oyuncu .4, NPC .6)
    gemi(mesh, can01, dt, kararmaEsik = .6) {
      if (!acik || !mesh) return;
      const e = girdi(mesh);
      if (can01 >= .999) { // tam can (yeniden doğdu / tamir): izler temizlenir, katman kalkar
        if (e.h) { birak(e); e.izler.length = 0; } // hasarlıyken tam cana döndü; ilk isabetin izi korunur (can sonra iner)
        return;
      }
      e.kontrol -= dt;
      if (!e.h || (e.kontrol <= 0 && !e.h.saglam())) kur(mesh, e);
      if (e.kontrol <= 0) e.kontrol = 1; // saniyede bir bütünlük kontrolü (GLB geç yüklenir, yelken değişir)
      e.h.ayarla(1 - Math.max(0, can01), kararmaEsik);
    },
    // Dünya konumundaki isabet: hedef mesh biliniyorsa O(1), değilse en yakın gemiye yanık izi (aynı karede tek matris taraması)
    isabet(p, hedefMesh = null) {
      if (!acik || !p) return;
      let en = hedefMesh && hedefMesh.parent ? hedefMesh : null;
      if (!en) {
        let enD = Infinity;
        for (const mesh of kayit.keys()) {
          if (!mesh.parent || !mesh.visible) continue;
          const d = Math.hypot(mesh.position.x - p.x, mesh.position.z - p.z);
          const lim = 9 * (mesh.userData?.boyC || mesh.scale.x || 1);
          if (d < lim && d < enD) { en = mesh; enD = d; }
        }
      }
      if (!en) return;
      const e = girdi(en);
      if (e.matT !== T) { en.updateMatrixWorld(true); e.matT = T; }
      const yerel = en.worldToLocal(_v.set(p.x, p.y ?? 0, p.z).clone());
      e.izler.push(yerel); if (e.izler.length > 10) e.izler.shift();
      e.h?.izYerel(yerel, 1.4);
    },
    // V4.1 parçalanmasında hasarlı görünüm parçalara geçer
    parcaBagla(mesh, g, pv) { kayit.get(mesh)?.h?.parcaBagla(g, pv); },
    guncelle(t) {
      T = t;
      if (!acik) return;
      const uyku = !!grafikAyarAl().akilliUyku;
      for (const [mesh, e] of kayit) {
        if (!mesh.parent) { birak(e); kayit.delete(mesh); continue; } // sahneden kalkan gemi
        if (uyku && !mesh.visible && !e.h?.parcaVarMi?.()) continue; // ekran dışı görünmez gemide matris tersi alma
        e.h?.guncelle(T);
      }
    }
  };
}
