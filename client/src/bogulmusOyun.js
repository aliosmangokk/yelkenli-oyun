// Boğulmuş Filo baskınının oyun içi ev sahibi: müzik + soprano katedral yankı kuyruğu, kararma perdesiyle doğrudan liman geçişi ve sarmal merkez.
// Arka planda boşta (requestIdleCallback) parça parça ön-ısıtılır -> baskın başladığı karede 0 ms takılma ve 0 shader derlemesi!
import * as THREE from 'three';
import { BOGULMUS_BASKIN, bogulmusKalanSureEtkin } from '../../shared/bogulmus.js';

const MUZIK_URL = '/ses/bogulmus_filo_soundtrack.mp3';
const MUZIK_SEVIYE = 0.85;
const ACILIS_SURE = 1.85; // limanda göz açarken kararma perdesinin yumuşak kalkış süresi
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const st = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const qst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };

let _agitIrBuffer = null;
function agitIrHazirla(ctx) {
  const sr = ctx.sampleRate;
  if (_agitIrBuffer && _agitIrBuffer.sampleRate === sr) return _agitIrBuffer;
  const len = Math.floor(sr * 2.35);
  const ir = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const u = i / len;
      const zarf = Math.min(1, i / (sr * 0.035)) * Math.pow(1 - u, 2.35);
      const w = (Math.random() * 2 - 1) * zarf;
      lp = lp * 0.84 + w * 0.16;
      d[i] = lp * 0.92;
    }
  }
  _agitIrBuffer = ir;
  return ir;
}

export function bogulmusOyunKur({ S, C, fx, gunes, hemi, oyuncuKok, oyuncu, ses, sarsit, namluIsigiYak, harita, bat }) {
  let o = null; // aktif baskın
  let hazirModul = null;
  let kuyrukMuzik = null; // limana geçtikten sonra kadının sesini ani kesmeden katedral yankısıyla bitiren kuyruk
  let perdeAcilisT = 0;   // > 0 iken limanda kararma perdesi 1 -> 0 açılır
  let perdeEl = null;
  let sonPerdeOpak = -1;

  function perdeUygula(opak) {
    const op = clamp(opak, 0, 1);
    if (!perdeEl) {
      if (op <= 0.002) return;
      perdeEl = document.createElement('div');
      perdeEl.id = 'bogulmus-kararma-perde';
      perdeEl.style.cssText = 'position:fixed;inset:0;background:radial-gradient(circle at 50% 50%,#020a12 0%,#010408 72%,#000205 100%);pointer-events:none;z-index:450;opacity:0;display:none;will-change:opacity;';
      document.body.appendChild(perdeEl);
    }
    if (op <= 0.002) {
      if (sonPerdeOpak !== 0) {
        sonPerdeOpak = 0;
        perdeEl.style.opacity = '0';
        perdeEl.style.display = 'none';
      }
      return;
    }
    if (perdeEl.style.display === 'none') perdeEl.style.display = 'block';
    const yuvar = Math.round(op * 250) / 250;
    if (yuvar !== sonPerdeOpak) {
      sonPerdeOpak = yuvar;
      perdeEl.style.opacity = String(yuvar);
    }
  }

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

  function muzikKapat(m) {
    if (!m) return;
    try { m.audio.pause(); } catch {}
    try {
      m.srcNode?.disconnect?.();
      m.analyser?.disconnect?.();
      m.anaGain?.disconnect?.();
      m.agitSendGain?.disconnect?.();
      m.agitReverb?.disconnect?.();
      m.agitOutGain?.disconnect?.();
    } catch {}
    if (m.ozelCtx) m.ctx?.close().catch(() => {});
  }

  function muzikSeviyeUygula(m, tM) {
    const a = m.audio;
    const acik = !!ses.acik;
    a.muted = !acik;
    // 1.25 sn yumuşak giriş + kadının yüksek notası bittikten sonra MP3'ün son 1.3 sn'sinde (49.98..51.28s) pürüzsüz sönüm
    const kuru = st(0.0, 1.25, tM) * (1.0 - st(42.48, 43.78, tM));
    if (m.anaGain) {
      a.volume = MUZIK_SEVIYE;
      m.anaGain.gain.value = acik ? kuru : 0;
      // 38.6 sn+ (MP3 46.1 sn+) kadın soprano solosunda sıcak okyanus/katedral yankısını aç -> ses asla bıçak gibi kesilmez!
      if (m.agitSendGain) m.agitSendGain.gain.value = acik ? st(38.55, 40.25, tM) * 0.44 : 0;
      if (m.agitOutGain) m.agitOutGain.gain.value = acik ? (1.0 - st(45.2, 46.5, tM)) : 0;
    } else {
      a.volume = acik ? MUZIK_SEVIYE * kuru : 0;
    }
  }

  function muzikKur() {
    if (kuyrukMuzik) { muzikKapat(kuyrukMuzik); kuyrukMuzik = null; }
    const audio = new Audio(MUZIK_URL);
    audio.loop = false;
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
    let anaGain = null, agitSendGain = null, agitReverb = null, agitOutGain = null;
    try {
      const disCtx = ses.baglamAl?.();
      if (disCtx) { ctx = disCtx; ozelCtx = false; }
      else { ctx = new AudioContext(); ozelCtx = true; }
      analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      fft = new Uint8Array(analyser.frequencyBinCount);
      srcNode = ctx.createMediaElementSource(audio);
      anaGain = ctx.createGain();
      anaGain.gain.value = 0.01;
      agitSendGain = ctx.createGain();
      agitSendGain.gain.value = 0;
      agitReverb = ctx.createConvolver();
      agitReverb.buffer = agitIrHazirla(ctx);
      agitOutGain = ctx.createGain();
      agitOutGain.gain.value = 1;

      srcNode.connect(analyser);
      analyser.connect(anaGain);
      anaGain.connect(ctx.destination);
      analyser.connect(agitSendGain);
      agitSendGain.connect(agitReverb);
      agitReverb.connect(agitOutGain);
      agitOutGain.connect(ctx.destination);
      ctx.resume().catch(() => {});
    } catch {
      analyser = null;
      anaGain = agitSendGain = agitReverb = agitOutGain = null;
    }
    ofsetUygula();
    audio.play().then(ofsetUygula).catch(() => {});
    return { audio, ctx, ozelCtx, analyser, fft, srcNode, anaGain, agitSendGain, agitReverb, agitOutGain, tSon: 0 };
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

  function bitir(zorlaKes = true) {
    if (zorlaKes) {
      if (kuyrukMuzik) { muzikKapat(kuyrukMuzik); kuyrukMuzik = null; }
      perdeAcilisT = 0;
      perdeUygula(0);
    }
    if (!o) return;
    const b = o; o = null;
    oyuncu.baskinda = false;
    oyuncu.baskinT = 0;
    if (zorlaKes) {
      muzikKapat(b.muzik);
    } else {
      b.muzik.tSon = b.T;
      kuyrukMuzik = b.muzik;
    }
    b.sahne?.yokEt();
    b.geriAl?.();
  }

  // Tam kararma perdesi arkasında ölüm ekranı açmadan doğrudan limana geçiş (soprano ağıdı arka planda doğal yankıyla tamamlanır!)
  function limanaGec() {
    if (!o || o.gecildi) return;
    o.gecildi = true;
    perdeUygula(1);
    perdeAcilisT = 0.001;
    bitir(false);
    bat();
  }

  return {
    get aktif() { return !!o; },
    get kilitli() { return !!o && !o.gecildi && o.T >= BOGULMUS_BASKIN.kilitSn; },
    get T() { return o?.T ?? 0; },
    // 0.0 -> 4.5 sn arasında oyuncuyu adım adım izole Abis Denizi'ne çeker; kararma altında limana geçene dek 1.0 kalır (0 ada pop-in!)
    get abisOran() { return o ? st(0.15, 4.5, o.T) : 0; },
    basla() {
      if (o || oyuncu.hp <= 0) return;
      perdeAcilisT = 0;
      perdeUygula(0);
      oyuncu.baskinda = true;
      oyuncu.baskinT = 0;
      oyuncu.yalnizSn = 0;
      const v0 = Math.max(0, oyuncu.v || 0);
      const tau0 = bogulmusKalanSureEtkin(0);
      const mx0 = oyuncu.x + Math.cos(oyuncu.h) * v0 * tau0;
      const mz0 = oyuncu.z - Math.sin(oyuncu.h) * v0 * tau0;
      o = { T: 0, muzik: muzikKur(), sahne: null, harita: harita(), gecildi: false, sarsinti: 0, kare: 0, sure: 43.81, mx: mx0, mz: mz0 };
      const b = o;
      sahneKur(b).catch(e => { console.error('Boğulmuş Filo yüklenemedi', e); if (o === b) bitir(true); });
    },
    iptal: () => bitir(true),
    batti: limanaGec,
    kameraGorus(normal) { return o ? lerp(normal, 310 * lerp(1, 1.28, st(29.3, 39.3, o.T)), st(0.6, 5.8, o.T)) : normal; },
    kare(dt, tGercek, cevrimici) {
      // Limana geçildikten sonra kararma perdesinin yumuşak kalkışı + soprano yankı kuyruğu
      if (perdeAcilisT > 0) {
        perdeAcilisT += dt;
        if (perdeAcilisT >= ACILIS_SURE) {
          perdeAcilisT = 0;
          perdeUygula(0);
        } else {
          perdeUygula(1.0 - qst(0, ACILIS_SURE, perdeAcilisT));
        }
      }
      if (kuyrukMuzik) {
        const km = kuyrukMuzik, ka = km.audio, ofset = BOGULMUS_BASKIN.muzikOfset;
        if (!ka.paused && ka.readyState >= 2 && !ka.ended && ka.currentTime >= ofset) {
          km.tSon = Math.max(km.tSon, ka.currentTime - ofset);
        } else {
          km.tSon += dt;
        }
        muzikSeviyeUygula(km, km.tSon);
        if (km.tSon >= 46.5) {
          muzikKapat(km);
          kuyrukMuzik = null;
        }
      }

      if (!o) return;
      const b = o, a = b.muzik.audio, ofset = BOGULMUS_BASKIN.muzikOfset;
      if (!a.paused && a.readyState >= 2 && !a.ended && a.currentTime >= ofset - 0.05) {
        b.T = Math.max(b.T, a.currentTime - ofset);
      } else {
        b.T += dt;
      }
      muzikSeviyeUygula(b.muzik, b.T);
      oyuncu.baskinT = b.T;

      // 39.20 -> 42.20 sn arasında soprano ağıdı eşliğinde ekran ipeksi biçimde tam karanlığa gömülür
      perdeUygula(qst(39.20, 42.20, b.T));

      // Analitik durma merkezi takibi: gemiler çıktığında (T >= 3.8) sarmal merkezi hızla kaymaz -> paralel kopya hatası SIFIR!
      const v = oyuncu.hp > 0 ? Math.max(0, oyuncu.v || 0) : 0;
      const tau = bogulmusKalanSureEtkin(b.T);
      const hx = oyuncu.x + Math.cos(oyuncu.h) * v * tau;
      const hz = oyuncu.z - Math.sin(oyuncu.h) * v * tau;
      if (b.T < 3.8) {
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

      const disOlum = !b.gecildi && b.T < BOGULMUS_BASKIN.kilitSn && oyuncu.hp <= 0;
      if (harita() !== b.harita || disOlum) { bitir(true); return; }

      // Çevrimdışında tam bitisSn'de (42.80s), çevrimiçinde sunucu paketi bogulmus_bitti ile (veya 43.65s emniyet sınırında) doğrudan limana geç!
      if (!b.gecildi && ((!cevrimici && b.T >= BOGULMUS_BASKIN.bitisSn) || b.T >= BOGULMUS_BASKIN.bitisSn + 0.85)) {
        limanaGec();
        return;
      }
      if (!b.sahne) return;
      b.sahne.guncelle(b.T, dt, tGercek, false, { kare: b.kare++ });
      const s = b.sahne.durum.sarsinti;
      if (s > b.sarsinti + 0.2) sarsit(s, 0.35);
      b.sarsinti = s;
    }
  };
}
