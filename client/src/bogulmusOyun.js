// Boğulmuş Filo baskınının oyun içi ev sahibi: müzik, ışık, oyuncu gemisi ve zaman. Sahne render/bogulmusBaskin.js'te.
// Ağır modül ve müzik yalnız baskın başlayınca yüklenir.
import * as THREE from 'three';
import { BOGULMUS_BASKIN } from '../../shared/bogulmus.js';
import { limanda } from '../../shared/sim.js';

const MUZIK_URL = '/ses/bogulmus_filo_soundtrack.mp3';
const MUZIK_SEVIYE = 0.85;
const lerp = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function bogulmusOyunKur({ S, C, fx, gunes, hemi, oyuncuKok, oyuncu, ses, sarsit, harita, bat }) {
  let o = null; // aktif baskın

  function muzikKur() {
    const audio = new Audio(MUZIK_URL);
    audio.volume = MUZIK_SEVIYE;
    audio.muted = !ses.acik;
    let ctx = null, analyser = null, fft = null;
    try {
      ctx = new AudioContext();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      fft = new Uint8Array(analyser.frequencyBinCount);
      ctx.createMediaElementSource(audio).connect(analyser);
      analyser.connect(ctx.destination);
      ctx.resume().catch(() => {});
    } catch { analyser = null; }
    audio.play().catch(() => {});
    return { audio, ctx, analyser, fft };
  }

  async function sahneKur(b) {
    const [{ bogulmusBaskinKur, TOPLAM_SURE }, { bogulmusDokuHazir }] = await Promise.all([
      import('./render/bogulmusBaskin.js'), import('./render/bogulmusFilo.js')
    ]);
    await bogulmusDokuHazir();
    if (o !== b) return;
    // Final ve pranga oyuncu gemisine parça ekleyip malzeme değiştirebilir: bitince geri alınır
    const cocuklar = [...oyuncuKok.children];
    const malzemeler = [];
    oyuncuKok.traverse(n => { if (n.isMesh) malzemeler.push([n, n.material]); });
    const poz = oyuncuKok.position.clone(), don = oyuncuKok.rotation.clone();
    oyuncuKok.position.set(0, 0, 0); oyuncuKok.rotation.set(0, 0, 0); // pranga gövde kutusunu eksen hizalı ölçer
    const fenerler = [[0xffd384, 34, -8.2, 9.4], [0xffcf7a, 18, 8, 6.8]].map(([renk, guc, x, y]) => {
      const l = new THREE.PointLight(renk, guc, 40, 1.5);
      l.position.set(x, y, 0); l.userData.baz = guc;
      oyuncuKok.add(l);
      return l;
    });
    const isik = {
      gunes: gunes.intensity, gunesR: gunes.color.clone(), hemi: hemi.intensity, hemiR: hemi.color.clone(),
      zemin: hemi.groundColor.clone(), arka: S.background, arkaR: new THREE.Color()
    };
    const abis = [new THREE.Color(0x64b4cc), new THREE.Color(0x327894), new THREE.Color(0x041522), new THREE.Color(0x020b12)];
    b.sure = TOPLAM_SURE;
    b.sahne = bogulmusBaskinKur({
      S, C, fx, oyuncuKok, oyState: oyuncu, oyFenerler: fenerler, oyunSes: ses,
      sesAcikMi: () => !!ses.acik,
      muzik: () => b.muzik,
      oyuncuBul: () => {
        const v = oyuncu.hp > 0 ? (oyuncu.v || 0) : 0;
        return { x: oyuncu.x, z: oyuncu.z, h: oyuncu.h, v, turn: 0, vx: Math.cos(oyuncu.h) * v, vz: -Math.sin(oyuncu.h) * v };
      },
      isikUygula(k, simsek) {
        gunes.intensity = isik.gunes * lerp(1, 0.26, k) + simsek * 2.3;
        gunes.color.copy(isik.gunesR).lerp(abis[0], k);
        hemi.intensity = isik.hemi * lerp(1, 0.59, k) + simsek * 1.4;
        hemi.color.copy(isik.hemiR).lerp(abis[1], k);
        hemi.groundColor.copy(isik.zemin).lerp(abis[2], k);
        if (isik.arka?.isColor) S.background = isik.arkaR.copy(isik.arka).lerp(abis[3], k);
      }
    });
    oyuncuKok.position.copy(poz); oyuncuKok.rotation.copy(don);
    b.geriAl = () => {
      for (const c of [...oyuncuKok.children]) if (!cocuklar.includes(c)) oyuncuKok.remove(c);
      for (const [n, m] of malzemeler) n.material = m;
      oyuncuKok.visible = true;
      oyuncuKok.rotation.x = 0; oyuncuKok.rotation.z = 0;
      gunes.intensity = isik.gunes; gunes.color.copy(isik.gunesR);
      hemi.intensity = isik.hemi; hemi.color.copy(isik.hemiR); hemi.groundColor.copy(isik.zemin);
      S.background = isik.arka;
    };
  }

  function bitir() {
    if (!o) return;
    const b = o; o = null;
    oyuncu.baskinda = false;
    b.muzik.audio.pause();
    b.muzik.ctx?.close().catch(() => {});
    b.sahne?.yokEt();
    b.geriAl?.();
  }

  return {
    get aktif() { return !!o; },
    get kilitli() { return !!o && !o.batti && o.T >= BOGULMUS_BASKIN.kilitSn; },
    get T() { return o?.T ?? 0; },
    basla() {
      if (o || oyuncu.hp <= 0) return;
      oyuncu.baskinda = true;
      oyuncu.yalnizSn = 0;
      o = { T: 0, muzik: muzikKur(), sahne: null, harita: harita(), batti: false, sarsinti: 0, kare: 0, sure: 52 };
      const b = o;
      sahneKur(b).catch(e => { console.error('Boğulmuş Filo yüklenemedi', e); if (o === b) bitir(); });
    },
    iptal: bitir,
    // Sunucu (ya da çevrimdışı zamanlayıcı) "battın" dedi
    batti() { if (o) o.batti = true; oyuncu.baskinda = false; bat(); },
    kameraGorus(normal) { return o ? lerp(normal, 310 * lerp(1, 1.28, st(36.8, 46.8, o.T)), st(2, 13, o.T)) : normal; },
    kare(dt, tGercek, cevrimici) {
      if (!o) return;
      const b = o, a = b.muzik.audio;
      a.muted = !ses.acik;
      b.T = (!a.paused && a.readyState >= 2 && !a.ended) ? Math.max(b.T, a.currentTime) : b.T + dt;
      const kacti = b.T < BOGULMUS_BASKIN.kilitSn && (oyuncu.hp <= 0 || limanda(oyuncu.x, oyuncu.z));
      // Gemi battıktan sonra yeniden doğduysa sahne hemen kapanır
      if (harita() !== b.harita || kacti || (b.batti && oyuncu.hp > 0) || b.T >= b.sure - 0.05) { bitir(); return; }
      if (!cevrimici && !b.batti && b.T >= BOGULMUS_BASKIN.bitisSn) { b.batti = true; oyuncu.baskinda = false; bat(); }
      if (!b.sahne) return;
      b.sahne.guncelle(b.T, dt, tGercek, false, { kare: b.kare++ });
      const s = b.sahne.durum.sarsinti;
      if (s > b.sarsinti + 0.2) sarsit(s, 0.35);
      b.sarsinti = s;
    }
  };
}
