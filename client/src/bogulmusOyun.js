// Boğulmuş Filo baskınının oyun içi ev sahibi: müzik, ışık, izole Abis Denizi geçişi, sarmal merkez ve zaman.
// Arka planda boşta (requestIdleCallback) parça parça ön-ısıtılır -> baskın başladığı karede 0 ms takılma ve 0 shader derlemesi!
import * as THREE from 'three';
import { BOGULMUS_BASKIN, bogulmusKalanSureEtkin } from '../../shared/bogulmus.js';

const MUZIK_URL = '/ses/bogulmus_filo_soundtrack.mp3';
const MUZIK_SEVIYE = 0.85;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const st = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function bogulmusOyunKur({ S, C, fx, gunes, hemi, oyuncuKok, oyuncu, ses, sarsit, namluIsigiYak, harita, bat }) {
  let o = null; // aktif baskın
  let hazirModul = null;

  // Oyun açıldıktan kısa süre sonra boşta (idle) doku, yelken ve gövde/arma önbelleğini kareye bölerek hazırla (0 takılma!)
  const idleCalistir = fn => (typeof requestIdleCallback === 'function'
    ? requestIdleCallback(() => fn(), { timeout: 2500 })
    : setTimeout(fn, 180));

  setTimeout(() => {
    Promise.all([import('./render/bogulmusBaskin.js'), import('./render/bogulmusFilo.js')])
      .then(([bMod, fMod]) => {
        hazirModul = { bMod, fMod };
        let adim = 0;
        const dilim = () => {
          if (adim > 3) return;
          try { fMod.bogulmusOnIsitAdim(adim++); } catch {}
          if (adim <= 3) idleCalistir(dilim);
        };
        idleCalistir(dilim);
      })
      .catch(() => {});
  }, 3500);

  function muzikKur() {
    const audio = new Audio(MUZIK_URL);
    audio.preload = 'auto';
    audio.volume = 0.01;
    audio.muted = !ses.acik;
    const ofset = BOGULMUS_BASKIN.muzikOfset;
    const ofsetUygula = () => {
      if (isFinite(audio.duration) && audio.duration > ofset + 1) {
        try { if (audio.currentTime < ofset - 0.2) audio.currentTime = ofset; } catch {}
      }
    };
    audio.addEventListener('loadedmetadata', ofsetUygula, { once: true });
    let ctx = null, ozelCtx = false, analyser = null, fft = null, srcNode = null;
    try {
      const disCtx = ses.baglamAl?.();
      if (disCtx) { ctx = disCtx; ozelCtx = false; }
      else { ctx = new AudioContext(); ozelCtx = true; }
      analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      fft = new Uint8Array(analyser.frequencyBinCount);
      srcNode = ctx.createMediaElementSource(audio);
      srcNode.connect(analyser);
      analyser.connect(ctx.destination);
      ctx.resume().catch(() => {});
    } catch { analyser = null; }
    ofsetUygula();
    audio.play().then(ofsetUygula).catch(() => {});
    return { audio, ctx, ozelCtx, analyser, fft, srcNode };
  }

  function sahneBagla(b, bMod) {
    const { bogulmusBaskinKur, TOPLAM_SURE } = bMod;
    const cocuklar = [...oyuncuKok.children];
    const poz = oyuncuKok.position.clone(), don = oyuncuKok.rotation.clone();
    oyuncuKok.position.set(0, 0, 0); oyuncuKok.rotation.set(0, 0, 0); // pranga gövde kutusunu eksen hizalı ölçer

    const isik = {
      gunes: gunes.intensity, gunesR: gunes.color.clone(), hemi: hemi.intensity, hemiR: hemi.color.clone(),
      zemin: hemi.groundColor.clone(), arka: S.background, arkaR: new THREE.Color()
    };
    const abis = [new THREE.Color(0x64b4cc), new THREE.Color(0x327894), new THREE.Color(0x041522), new THREE.Color(0x020b12)];
    b.sure = TOPLAM_SURE;
    b.sahne = bogulmusBaskinKur({
      S, C, fx, oyuncuKok, oyState: oyuncu, oyFenerler: [], kesme: null, oyunSes: ses,
      namluIsigiYak,
      sesBaglamAl: () => ses.baglamAl?.(),
      sesAcikMi: () => !!ses.acik,
      muzik: () => b.muzik,
      oyuncuBul: () => {
        const v = oyuncu.hp > 0 ? (oyuncu.v || 0) : 0;
        return { x: oyuncu.x, z: oyuncu.z, h: oyuncu.h, v, turn: oyuncu.turn || 0, vx: Math.cos(oyuncu.h) * v, vz: -Math.sin(oyuncu.h) * v };
      },
      merkezBul: () => ({ x: b.mx, z: b.mz, vx: 0, vz: 0 }),
      isikUygula(k, simsek) {
        // Sahneye ek ışık eklemeden (0 shader derlemesi!) mevcut güneş + gök ışığıyla eşdeğer soğuk abis aydınlatması
        gunes.intensity = isik.gunes * lerp(1, 0.56, k) + simsek * 2.3;
        gunes.color.copy(isik.gunesR).lerp(abis[0], k);
        hemi.intensity = isik.hemi * lerp(1, 0.82, k) + simsek * 1.4;
        hemi.color.copy(isik.hemiR).lerp(abis[1], k);
        hemi.groundColor.copy(isik.zemin).lerp(abis[2], k);
        if (isik.arka?.isColor) S.background = isik.arkaR.copy(isik.arka).lerp(abis[3], k);
      }
    });
    oyuncuKok.position.copy(poz); oyuncuKok.rotation.copy(don);
    b.geriAl = () => {
      for (const c of [...oyuncuKok.children]) if (!cocuklar.includes(c)) oyuncuKok.remove(c);
      oyuncuKok.visible = true;
      oyuncuKok.rotation.x = 0; oyuncuKok.rotation.z = 0;
      gunes.intensity = isik.gunes; gunes.color.copy(isik.gunesR);
      hemi.intensity = isik.hemi; hemi.color.copy(isik.hemiR); hemi.groundColor.copy(isik.zemin);
      S.background = isik.arka;
    };
  }

  async function sahneKur(b) {
    if (hazirModul) {
      await hazirModul.fMod.bogulmusDokuHazir();
      if (o !== b) return;
      sahneBagla(b, hazirModul.bMod);
      return;
    }
    const [bMod, fMod] = await Promise.all([
      import('./render/bogulmusBaskin.js'), import('./render/bogulmusFilo.js')
    ]);
    hazirModul = { bMod, fMod };
    await fMod.bogulmusDokuHazir();
    if (o !== b) return;
    sahneBagla(b, bMod);
  }

  function bitir() {
    if (!o) return;
    const b = o; o = null;
    oyuncu.baskinda = false;
    oyuncu.baskinT = 0;
    b.muzik.audio.pause();
    try { b.muzik.srcNode?.disconnect?.(); b.muzik.analyser?.disconnect?.(); } catch {}
    if (b.muzik.ozelCtx) b.muzik.ctx?.close().catch(() => {});
    b.sahne?.yokEt();
    b.geriAl?.();
  }

  return {
    get aktif() { return !!o; },
    get kilitli() { return !!o && !o.batti && o.T >= BOGULMUS_BASKIN.kilitSn; },
    get T() { return o?.T ?? 0; },
    // 0.0 -> 4.4 sn arasında oyuncuyu adım adım izole Abis Denizi'ne çeker (1.0 olduğunda tüm adalar/gemiler tamamen gizlidir!)
    get abisOran() { return o ? st(0.15, 4.4, o.T) * (1 - st(o.sure - 1.2, o.sure, o.T)) : 0; },
    basla() {
      if (o || oyuncu.hp <= 0) return;
      oyuncu.baskinda = true;
      oyuncu.baskinT = 0;
      oyuncu.yalnizSn = 0;
      const v0 = Math.max(0, oyuncu.v || 0);
      const tau0 = bogulmusKalanSureEtkin(0);
      const mx0 = oyuncu.x + Math.cos(oyuncu.h) * v0 * tau0;
      const mz0 = oyuncu.z - Math.sin(oyuncu.h) * v0 * tau0;
      o = { T: 0, muzik: muzikKur(), sahne: null, harita: harita(), batti: false, sarsinti: 0, kare: 0, sure: 39.91, mx: mx0, mz: mz0 };
      const b = o;
      sahneKur(b).catch(e => { console.error('Boğulmuş Filo yüklenemedi', e); if (o === b) bitir(); });
    },
    iptal: bitir,
    batti() { if (o) o.batti = true; oyuncu.baskinda = false; oyuncu.baskinT = 0; bat(); },
    kameraGorus(normal) { return o ? lerp(normal, 310 * lerp(1, 1.28, st(25.4, 35.4, o.T)), st(0.6, 5.8, o.T)) : normal; },
    kare(dt, tGercek, cevrimici) {
      if (!o) return;
      const b = o, a = b.muzik.audio, ofset = BOGULMUS_BASKIN.muzikOfset;
      a.muted = !ses.acik;
      if (!a.paused && a.readyState >= 2 && !a.ended && a.currentTime >= ofset - 0.05) {
        b.T = Math.max(b.T, a.currentTime - ofset);
      } else {
        b.T += dt;
      }
      // 1.25 sn yumuşak fırtına fade-in (11.40 sn kaydırma noktasında sıfır ses tıkırtısı!)
      a.volume = MUZIK_SEVIYE * st(0.0, 1.25, b.T);
      oyuncu.baskinT = b.T;

      // Analitik durma merkezi takibi: gemiler çıktığında (T >= 3.6) sarmal merkezi hızla kaymaz -> paralel kopya hatası SIFIR!
      const v = oyuncu.hp > 0 ? Math.max(0, oyuncu.v || 0) : 0;
      const tau = bogulmusKalanSureEtkin(b.T);
      const hx = oyuncu.x + Math.cos(oyuncu.h) * v * tau;
      const hz = oyuncu.z - Math.sin(oyuncu.h) * v * tau;
      if (b.T < 3.6) {
        const k = 1 - Math.exp(-3.6 * dt);
        b.mx += (hx - b.mx) * k;
        b.mz += (hz - b.mz) * k;
      } else {
        const dx = hx - b.mx, dz = hz - b.mz;
        const d = Math.hypot(dx, dz);
        if (d > 0.01) {
          const adim = Math.min(d * (1 - Math.exp(-1.6 * dt)), 2.4 * dt);
          b.mx += (dx / d) * adim;
          b.mz += (dz / d) * adim;
        }
      }

      // Limana kaçış şansı yok: yalnız harita değiştiyse, dışarıdan öldüyse ya da sahne bittiyse kapanır
      const disOlum = !b.batti && b.T < BOGULMUS_BASKIN.kilitSn && oyuncu.hp <= 0;
      if (harita() !== b.harita || disOlum || (b.batti && oyuncu.hp > 0) || b.T >= b.sure - 0.05) { bitir(); return; }
      if (!cevrimici && !b.batti && b.T >= BOGULMUS_BASKIN.bitisSn) { b.batti = true; oyuncu.baskinda = false; oyuncu.baskinT = 0; bat(); }
      if (!b.sahne) return;
      b.sahne.guncelle(b.T, dt, tGercek, false, { kare: b.kare++ });
      const s = b.sahne.durum.sarsinti;
      if (s > b.sarsinti + 0.2) sarsit(s, 0.35);
      b.sarsinti = s;
    }
  };
}
