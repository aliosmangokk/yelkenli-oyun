// V4.1 Kritik Son Vuruş katmanları (yalnız V4.1 grafik profilinde, mevcut fx.kritikBatma'nın ÜSTÜNE eklenir):
//  1) Sinematik an: infilakta efektler ve kamera kısa ağır çekim + hafif yakınlaşma (oyun simülasyonu yavaşlamaz)
//  2) Ateş ışığı: titreyen sıcak patlama ışığı (tek PointLight, yalnız V4.1 açıkken sahnede)
//  3) Doğal deniz sıçraması: asimetrik, yarı saydam su perdesi + serpinti + sis + dağınık köpük (altın halkalar yerine)
//  4) Süzülen kor yağmuru
//  5) Yanan barut lekesi (batış noktasında)
//  6) Gemi parçalanması: gövde ikiye kırılır, direkler devrilir (gemiParcalanma.js)
// Tüm parçacıklar mevcut fx havuzlarını kullanır (yeni draw call yok).
import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';
import { KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import { gemiParcala } from './gemiParcalanma.js';

const R = Math.random;
const T_YUMUSAK = 0, T_ATES0 = 1, T_DUMAN = 4;
const G = 14; // fx parçacık yerçekimi (P.vy -= P.g * 14 * dt)
const ISIK_K = Math.PI * 24;
const ekranAci = (vx, vy, vz) => Math.atan2(
  vx * KAMERA_YUKARI.x + vy * KAMERA_YUKARI.y + vz * KAMERA_YUKARI.z,
  vx * KAMERA_SAG.x + vy * KAMERA_SAG.y + vz * KAMERA_SAG.z);

// Batış çeşitleri: oyuncu alışmasın diye her kritik son vuruşta rastgele (üst üste aynısı gelmez).
// Her çeşidin kendi ağır çekim ritmi var: k = yavaşlama, tut = ağır çekim süresi, don = normale dönüş, zoom = kamera yakınlaşması.
export const BATIS_TURLERI = {
  dagil:  { ad: 'Ambar İnfilakı', k: .26, tut: .32, don: .40, zoom: .09 },
  omurga: { ad: 'Omurga Kırılması', k: .34, tut: .55, don: .55, zoom: .07 },
  yan:    { ad: 'Yandan Savrulma', k: .20, tut: .24, don: .35, zoom: .11 }
};
const TUR_ADLARI = Object.keys(BATIS_TURLERI);

export function kritikV41Kur({ S, C, fx, ses }) {
  let sonTur = null, sin = BATIS_TURLERI.dagil;
  let T = 0, gercekT = 0, finalGercek = -1, zoomT = -1, zoom = 1;
  const isler = [];
  const sonra = (k, f) => isler.push({ k, f });
  const parcalar = [];

  // ---- 2) Ateş ışığı ----
  let atesIsik = null;
  const isik = { guc: 0, t: 0, L: 1, titrek: false, kor: 0 };
  function isikHazirla(acik) {
    if (acik && !atesIsik) {
      atesIsik = new THREE.PointLight(0xff8a30, 0, 110, 1.55);
      atesIsik.position.set(0, -100, 0);
      S.add(atesIsik);
    } else if (!acik && atesIsik) {
      S.remove(atesIsik); atesIsik.dispose?.(); atesIsik = null;
    }
  }
  function isikYak(x, y, z, guc, L, titrek = false) {
    if (!atesIsik || guc < isik.guc * (isik.t / isik.L) * .8) return;
    atesIsik.position.set(x, y, z);
    isik.guc = guc; isik.t = L; isik.L = L; isik.titrek = titrek;
  }

  // ---- 3) Doğal deniz sıçraması ----
  function denizSicramasi(x, y0, z, m, g) {
    const sm = Math.sqrt(m);
    const a0 = R() * 6.283; // basıncın kaçtığı baskın yön
    const KUME = 10;
    for (let c = 0; c < KUME; c++) {
      const a = (c / KUME) * 6.283 + (R() - .5) * .55;
      const yakin = .5 + .5 * Math.cos(a - a0);
      const w = .6 + yakin * .75 + (R() - .5) * .25;
      const r = (9.5 + R() * 4) * m;
      const cx = x + Math.cos(a) * r, cz = z + Math.sin(a) * r;
      sonra(R() * .12, () => {
        const wy = dalga(cx, cz, T) + .3;
        for (let i = 0; i < 6; i++) {
          const aa = a + (R() - .5) * .9, out = (1.6 + R() * 3.6) * w;
          fx.puf2({
            x: cx + (R() - .5) * 2.4 * m, y: wy + R() * .8, z: cz + (R() - .5) * 2.4 * m,
            vx: Math.cos(aa) * out, vy: (5.5 + R() * 8) * w * sm, vz: Math.sin(aa) * out,
            tile: T_DUMAN, c: 0xeef8fb, c2: 0x86aebd, s: (1.3 + R() * 1) * m, s2: (4.2 + R() * 3) * m * (.7 + w * .3),
            L: 1.2 + R() * .7, g: .95, o: .55 + R() * .25, rot: R() * 6.28, vr: (R() - .5) * .7, egri: 1
          });
        }
        const dil = 1 + ((R() * 3 * w) | 0);
        for (let i = 0; i < dil; i++) {
          const aa = a + (R() - .5) * .7, out = (3 + R() * 4) * w;
          const vx = Math.cos(aa) * out, vy = (8 + R() * 8) * w * sm, vz = Math.sin(aa) * out;
          fx.puf2({
            x: cx, y: wy + .5, z: cz, vx, vy, vz, tile: T_YUMUSAK, c: 0xf6fcfd, c2: 0xa9cbd7,
            s: (.5 + R() * .3) * m, s2: (.9 + R() * .4) * m, oran: 2.2 + R() * 2.4, rot: ekranAci(vx, vy, vz),
            L: .55 + R() * .35, g: 1.1, o: .6 + R() * .2, egri: 1
          });
        }
        for (let i = 0; i < 9; i++) {
          const aa = a + (R() - .5) * 1.3, out = (2.5 + R() * 7) * w;
          const vx = Math.cos(aa) * out, vy = (7 + R() * 12) * w * sm, vz = Math.sin(aa) * out;
          const tIn = (vy + Math.sqrt(vy * vy + 2 * G * .6)) / G;
          fx.puf2({ x: cx, y: wy + .6, z: cz, vx, vy, vz, tile: T_YUMUSAK, c: 0xffffff, s: (.14 + R() * .2) * m, L: tIn, g: 1, o: .85, egri: 1 });
          if (i % 2 === 0) sonra(tIn, () => fx.iz(cx + vx * tIn, cz + vz * tIn, 0, 0, (.45 + R() * .5) * m, .8 + R() * .5, .42, 1.5));
        }
      });
    }
    sonra(.35, () => {
      for (let i = 0; i < 12; i++) {
        const a = R() * 6.283, r = (8 + R() * 7) * m, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
        fx.puf2({
          x: px, y: dalga(px, pz, T) + 1 + R(), z: pz, vx: Math.cos(a) * (.8 + R()), vy: .3 + R() * .5, vz: Math.sin(a) * (.8 + R()),
          tile: T_DUMAN, c: 0xf2f9fb, c2: 0xc6dce4, s: 3 * m, s2: (9 + R() * 4) * m, L: 2.6 + R() * .9, o: .22 + R() * .14,
          rot: R() * 6.28, vr: (R() - .5) * .25, egri: 1
        });
      }
    });
    sonra(.12, () => {
      for (let i = 0; i < 46; i++) {
        const a = R() * 6.283, r = (5 + Math.sqrt(R()) * 12) * m, sp = .6 + R() * 2.2;
        fx.iz(x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a) * sp, Math.sin(a) * sp, (1.4 + R() * 2.8) * m, 2.6 + R() * 2, .5 + R() * .3, 1.1 + R() * .7);
      }
    });
    ses.sicrama(.9 * g, true);
    sonra(.95, () => ses.sicrama(.4 * g, true));
  }

  // ---- 4) Süzülen kor yağmuru ----
  function korYagmuru(x, y0, z, m) {
    for (let i = 0; i < 60; i++) {
      sonra(i * .024, () => {
        const a = R() * 6.283, r = Math.sqrt(R()) * 8 * m;
        fx.puf2({
          x: x + Math.cos(a) * r, y: y0 + (7 + R() * 7) * m, z: z + Math.sin(a) * r,
          vx: (R() - .5) * 1.6, vy: -(1.1 + R() * 1.6), vz: (R() - .5) * 1.6,
          c: R() < .55 ? 0xffd27a : 0xff7a2a, c2: 0x7a1c06, s: (.6 + R() * .4) * m,
          L: 2.2 + R() * 1.3, add: true, ust: true, egri: 0
        });
      });
    }
  }

  // ---- 5) Yanan barut lekesi ----
  function barutLekesi(x, z, m, gC) {
    const SURE = 4.6, ADIM = .035;
    fx.suHalkasi(x, z, 9 * m, .4, SURE, .55, 0xff9a40, true, .05);
    ses.barutCizirti(1.9, .55 * gC, .62);
    sonra(2.1, () => ses.barutCizirti(1.6, .38 * gC, .45));
    for (let k = 0; k * ADIM < SURE; k++) {
      sonra(k * ADIM, () => {
        const kalan = 1 - (k * ADIM) / SURE;
        const a = R() * 6.283, r = Math.sqrt(R()) * 6.2 * m;
        const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, py = dalga(px, pz, T) + .9;
        fx.puf2({
          x: px, y: py, z: pz, vx: (R() - .5) * .6, vy: 1.6 + R() * 2.2, vz: (R() - .5) * .6,
          tile: T_ATES0 + ((R() * 3) | 0), c: 0xffe6a0, c2: 0x8c2a08,
          s: (1.1 + R() * .7) * m * (.45 + kalan * .55), s2: (2.6 + R() * 1.2) * m * (.45 + kalan * .55),
          L: .55 + R() * .3, add: true, ust: true, rot: R() * 6.28, vr: (R() - .5) * 1.2
        });
        if (k % 8 === 0) fx.puf2({
          x: px, y: py + 1.2, z: pz, vx: (R() - .5) * .8, vy: 2.4 + R() * 1.5, vz: (R() - .5) * .8,
          tile: T_DUMAN, c: 0x4a3c30, c2: 0x1a1612, s: 1.6 * m, s2: 4.8 * m, L: 2.2, o: .45 * kalan + .15, rot: R() * 6.28, vr: (R() - .5) * .4
        });
        if (k % 5 === 0) fx.puf2({
          x: px, y: py + .4, z: pz, vx: (R() - .5) * 2, vy: 4 + R() * 4, vz: (R() - .5) * 2,
          c: R() < .5 ? 0xfff0a0 : 0xff7a24, s: .2 * m, L: .7 + R() * .4, g: .55, add: true, egri: 0
        });
      });
    }
  }

  // ---- 6) Parçalanma yardımcıları ----
  function kucukSicrama(x, z, m, g) {
    const wy = dalga(x, z, T) + .3;
    for (let i = 0; i < 9; i++) {
      const a = R() * 6.283, out = 1.5 + R() * 3.5;
      fx.puf2({
        x: x + (R() - .5) * 2, y: wy, z: z + (R() - .5) * 2, vx: Math.cos(a) * out, vy: 4 + R() * 7, vz: Math.sin(a) * out,
        tile: T_DUMAN, c: 0xeef8fb, c2: 0x86aebd, s: (.9 + R() * .7) * m, s2: (2.6 + R() * 1.8) * m,
        L: .9 + R() * .5, g: .95, o: .5 + R() * .25, rot: R() * 6.28, vr: (R() - .5) * .7, egri: 1
      });
    }
    for (let i = 0; i < 10; i++) {
      const a = R() * 6.283, sp = 2 + R() * 5;
      fx.puf2({ x, y: wy + .4, z, vx: Math.cos(a) * sp, vy: 6 + R() * 8, vz: Math.sin(a) * sp, c: 0xffffff, s: (.14 + R() * .16) * m, L: .9 + R() * .4, g: 1, o: .85, egri: 1 });
    }
    for (let i = 0; i < 12; i++) {
      const a = R() * 6.283, r = Math.sqrt(R()) * 4.5 * m;
      fx.iz(x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a) * .8, Math.sin(a) * .8, (.9 + R() * 1.4) * m, 1.8 + R() * 1.2, .45 + R() * .25, 1.2);
    }
    ses.sicrama(.6 * g, true);
  }
  function kesikAlev(p, k, m) {
    fx.puf2({
      x: p.x, y: p.y, z: p.z, vx: (R() - .5) * .8, vy: 2 + R() * 2.5, vz: (R() - .5) * .8,
      tile: T_ATES0 + ((R() * 3) | 0), c: 0xffe6a0, c2: 0x8c2a08, s: (.8 + R() * .6) * m * (.4 + k * .6), s2: (2.2 + R()) * m * (.4 + k * .6),
      L: .5 + R() * .3, add: true, rot: R() * 6.28, vr: (R() - .5) * 1.2
    });
    if (R() < .35) fx.puf2({
      x: p.x, y: p.y + 1, z: p.z, vx: (R() - .5), vy: 2.5 + R() * 1.5, vz: (R() - .5),
      tile: T_DUMAN, c: 0x4a3c30, c2: 0x1a1612, s: 1.4 * m, s2: 4.2 * m, L: 1.8, o: .4 * k + .15, rot: R() * 6.28, vr: (R() - .5) * .4
    });
  }

  const HEPSI = { sinematik: true, isik: true, deniz: true, kor: true, leke: true, parcala: true };

  return {
    isikHazirla,
    // "tak" flaşlarında kısa ışık vuruşu
    tak(mesh, idx, sec = HEPSI) {
      if (!sec.isik) return;
      const p = mesh.position; isikYak(p.x, p.y + 4, p.z, 1.3 + idx * .22, .2);
    },
    artci(mesh, sec = HEPSI) {
      if (!sec.isik) return;
      const p = mesh.position; isikYak(p.x + (R() - .5) * 4, p.y + 3, p.z, 2.4, .32);
    },
    // İnfilak anı. g: konumsal ses kazancı. benimVurus: sinematik an yalnız vuran oyuncunun ekranında.
    // Parçalanma yapılırsa kontrolcüyü döndürür (mesh gizlenir; çağıran gemiPoz'un onu yeniden göstermesini engellemeli).
    final(mesh, m = 1, { g = 1, gC = g, benimVurus = true, sec = HEPSI, tur = null, vurucu = null, parcaHazir = null, su = null } = {}) { // su: kayıtlı patlama suyu { ac(mesh), parca(x, z, guc) }; yoksa parçacıklı su
      if (!BATIS_TURLERI[tur]) { const l = TUR_ADLARI.filter(t => t !== sonTur); tur = l[(R() * l.length) | 0]; }
      sonTur = tur;
      const p = mesh.position, y0 = dalga(p.x, p.z, T) + 2.5;
      if (sec.sinematik && benimVurus) { sin = BATIS_TURLERI[tur]; finalGercek = gercekT; zoomT = 0; }
      if (sec.isik) { isikYak(p.x, y0 + 5, p.z, 5.2 * Math.min(1.25, m), 1.7, true); isik.kor = sec.leke ? 3.6 : 0; }
      const x = p.x, z = p.z;
      if (sec.deniz && su) { su.ac(mesh); sonra(.06, () => ses.sicrama(.9 * g, true)); sonra(1.01, () => ses.sicrama(.4 * g, true)); }
      else if (sec.deniz) sonra(.06, () => denizSicramasi(x, y0, z, m, g));
      if (sec.kor) sonra(.4, () => korYagmuru(x, y0, z, m));
      if (sec.leke) sonra(.9, () => barutLekesi(x, z, m, gC));
      if (sec.parcala && mesh.visible) {
        const pc = gemiParcala(S, mesh, m, {
          // Her parça ıska güllenin su sıçramasıyla düşer (aynı fx.sicrama); ağır gövde parçası ayrıca su perdesi açar
          suyaDustu: (wp, mm, govde) => {
            if (su) { su.parca(wp.x, wp.z, mm); ses.sicrama((govde ? .6 : .45) * g, true); return; }
            fx.sicrama({ x: wp.x, y: dalga(wp.x, wp.z, T), z: wp.z });
            if (govde) kucukSicrama(wp.x, wp.z, mm, g); else ses.sicrama(.45 * g, true);
          },
          kesikYanar: (wp, k) => kesikAlev(wp, k, m),
          parcaHazir
        }, tur, vurucu ? { x: x - vurucu.x, z: z - vurucu.z } : null); // enkaz, atışın geldiği yönün tersine itilir
        parcalar.push(pc);
        return pc;
      }
      return null;
    },
    // Her kare: gerçek dt ile çağrılır; efektlerin (fx) kullanacağı zaman çarpanını döndürür.
    guncelle(gercekDt, simT) {
      T = simT; gercekT += gercekDt;
      let k = 1;
      if (finalGercek >= 0) {
        const g = gercekT - finalGercek;
        if (g < .05) k = 1;
        else if (g < sin.tut) k = sin.k;
        else if (g < sin.tut + sin.don) { const u = (g - sin.tut) / sin.don; k = sin.k + (1 - sin.k) * (u * u * (3 - 2 * u)); }
        else finalGercek = -1;
      }
      const dt = gercekDt * k;
      for (let i = isler.length - 1; i >= 0; i--) { const j = isler[i]; j.k -= dt; if (j.k <= 0) { isler.splice(i, 1); j.f(); } }
      for (let i = parcalar.length - 1; i >= 0; i--) { parcalar[i].guncelle(dt); if (parcalar[i].bitti) parcalar.splice(i, 1); }
      // Kamera nefesi (+%9 → yumuşak dönüş)
      if (zoomT >= 0) {
        zoomT += gercekDt;
        zoom = zoomT < .12 ? 1 + sin.zoom * (zoomT / .12) : 1 + sin.zoom * Math.max(0, 1 - (zoomT - .12) / 1.1) ** 2;
        if (zoomT > 1.25) { zoom = 1; zoomT = -1; }
      }
      if (C && C.zoom !== zoom) { C.zoom = zoom; C.updateProjectionMatrix(); }
      if (atesIsik) {
        if (isik.t > 0) {
          isik.t = Math.max(0, isik.t - dt);
          const q = isik.t / isik.L;
          const tit = isik.titrek ? (.84 + .1 * Math.sin(gercekT * 41) + .06 * Math.sin(gercekT * 17.3)) : 1;
          atesIsik.intensity = isik.guc * ISIK_K * q * q * tit;
          if (isik.t <= 0) { isik.guc = 0; atesIsik.intensity = 0; }
        } else if (isik.kor > 0) {
          isik.kor = Math.max(0, isik.kor - dt);
          atesIsik.intensity = ISIK_K * .55 * (isik.kor / 3.6) * (.8 + .2 * Math.sin(gercekT * 23));
        } else if (atesIsik.intensity) atesIsik.intensity = 0;
      }
      return k;
    },
    temizle() {
      isler.length = 0;
      for (const pc of parcalar) pc.temizle();
      parcalar.length = 0;
      finalGercek = -1; zoomT = -1; zoom = 1;
      if (C && C.zoom !== 1) { C.zoom = 1; C.updateProjectionMatrix(); }
    }
  };
}
