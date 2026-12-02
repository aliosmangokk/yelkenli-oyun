// Savaş sesi motoru: ses dosyası yok, hepsi Web Audio ile sentezlenir (indirme boyutu 0).
// Gerçekçilik için: çok katmanlı patlama (keskin çatlama + gövde + alt bas), yumuşak doygunluk (distorsiyon),
// açık deniz yankısı (üretilmiş dürtü yanıtı) ve uzaklıkla hem kısılan hem boğuklaşan ses. Tonlu "oyuncak" sesler yok.
// Her çalışta ton/süre biraz oynar. M tuşu sesi açar/kapatır.
export function sesKur() {
  let ctx = null, ana = null, yanki = null, acik = true, gurultu = null, doygun = null;
  const son = new Map();

  function baslat() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 5; comp.attack.value = .002; comp.release.value = .25;
    ana = ctx.createGain(); ana.gain.value = acik ? .8 : 0; ana.connect(comp); comp.connect(ctx.destination);
    const sr = ctx.sampleRate;
    gurultu = ctx.createBuffer(1, sr * 3, sr); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // Açık deniz yankısı: 2.6 sn, yavaş sönen, tizleri erken kaybolan stereo dürtü yanıtı.
    const L = sr * 2.6, ir = ctx.createBuffer(2, L, sr);
    for (let c = 0; c < 2; c++) { const k = ir.getChannelData(c); let lp = 0; for (let i = 0; i < L; i++) { const t = i / sr, a = .25 + .75 * Math.min(1, t / .4); lp += (Math.random() * 2 - 1 - lp) * (a * .9 + .02); k[i] = lp * Math.exp(-t * 2.1) * (t < .015 ? t / .015 : 1); } }
    yanki = ctx.createConvolver(); yanki.buffer = ir; const yg = ctx.createGain(); yg.gain.value = .55; yanki.connect(yg); yg.connect(ana);
    // Yumuşak doygunluk eğrisi (patlamalara "tok" ağırlık verir).
    doygun = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; doygun[i] = Math.tanh(x * 2.4) / Math.tanh(2.4); }
    denizUgultusu();
  }
  ['pointerdown', 'keydown'].forEach(o => addEventListener(o, baslat, { passive: true }));

  // Ses zinciri: kaynak → [doygunluk] → uzaklık filtresi → kazanç → ana + yankı
  function zincir(s, { yankiPay = .35, bozuk = false } = {}) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500 + 9000 * s * s; // uzak ses boğuk
    const g = ctx.createGain(); g.gain.value = .25 + .75 * s;
    let giris = f;
    if (bozuk) { const w = ctx.createWaveShaper(); w.curve = doygun; w.oversample = '2x'; w.connect(f); giris = w; }
    f.connect(g); g.connect(ana);
    const ys = ctx.createGain(); ys.gain.value = yankiPay * (1.2 - .5 * s); g.connect(ys); ys.connect(yanki); // uzakta yankı oranı artar
    return giris;
  }
  const r = (a, b) => a + Math.random() * (b - a);
  function hazir(ad, aralik) { if (!ctx || !acik) return false; const t = ctx.currentTime; if (t - (son.get(ad) || -1) < aralik) return false; son.set(ad, t); return true; }
  function zarf(g, t, a, tepe, bitis) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, tepe), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + bitis); }
  function gurultu_(hedef, t, { tip = 'lowpass', fr = 800, frBitis = null, q = .7, tepe = .5, a = .003, sure = .4, hiz = 1 }) {
    const k = ctx.createBufferSource(); k.buffer = gurultu; k.playbackRate.value = hiz;
    const f = ctx.createBiquadFilter(); f.type = tip; f.frequency.setValueAtTime(fr, t); f.Q.value = q;
    if (frBitis) f.frequency.exponentialRampToValueAtTime(frBitis, t + sure * .8);
    const g = ctx.createGain(); zarf(g, t, a, tepe, sure);
    k.connect(f); f.connect(g); g.connect(hedef); k.start(t, Math.random() * 2); k.stop(t + sure + .05);
  }
  function bas(hedef, t, { fr = 55, frBitis = 30, tepe = .8, a = .004, sure = .8 }) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(frBitis, t + sure * .7);
    const g = ctx.createGain(); zarf(g, t, a, tepe, sure); o.connect(g); g.connect(hedef); o.start(t); o.stop(t + sure + .05);
  }
  // Dağınık çıtırtılar (kıymık, enkaz, fitil).
  function citirti(hedef, t, n, yayilma, { fr = 2500, q = 3, tepe = .3, sure = .025 } = {}) {
    for (let i = 0; i < n; i++) gurultu_(hedef, t + Math.random() * yayilma, { tip: 'bandpass', fr: fr * r(.6, 1.6), q, tepe: tepe * r(.4, 1), a: .001, sure: sure * r(.6, 1.5) });
  }

  // Arka plan: kıyıya vuran dalga uğultusu + çok hafif rüzgâr.
  function denizUgultusu() {
    const k = ctx.createBufferSource(); k.buffer = gurultu; k.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
    const g = ctx.createGain(); g.gain.value = .07;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .09; lg.gain.value = .045; lfo.connect(lg); lg.connect(g.gain);
    k.connect(f); f.connect(g); g.connect(ana); k.start(); lfo.start();
    const k2 = ctx.createBufferSource(); k2.buffer = gurultu; k2.loop = true; k2.playbackRate.value = .7;
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 900; f2.Q.value = .5;
    const g2 = ctx.createGain(); g2.gain.value = .012; k2.connect(f2); f2.connect(g2); g2.connect(ana); k2.start(1.3);
  }

  return {
    get acik() { return acik; },
    ac(v) { acik = v; if (ana) ana.gain.value = v ? .8 : 0; },
    // Top atışı: keskin barut çatlaması + kalın patlama gövdesi + göğüste hissedilen alt bas + uzun yankı.
    top(s = 1) {
      if (s < .04 || !hazir('top', .05)) return; const t = ctx.currentTime + r(0, .012), z = zincir(s, { yankiPay: .5, bozuk: true });
      gurultu_(z, t, { tip: 'highpass', fr: 1800, tepe: .9, a: .0008, sure: .05 });
      gurultu_(z, t, { fr: r(1500, 2200), frBitis: 110, q: .3, tepe: 1, a: .002, sure: r(.9, 1.3) });
      bas(z, t, { fr: r(58, 70), frBitis: 28, tepe: 1, sure: r(.7, .95) });
      gurultu_(z, t + .03, { fr: 300, frBitis: 60, tepe: .45, a: .02, sure: 1.4, hiz: .5 }); // sönen gürleme
    },
    islik() { }, // gülle ıslığı kaldırıldı (oyuncaksı duruyordu)
    // Suya düşen gülle: ağır "plof" + havaya saçılan su.
    sicrama(s = 1) {
      if (s < .04 || !hazir('sicrama', .04)) return; const t = ctx.currentTime, z = zincir(s, { yankiPay: .2 });
      gurultu_(z, t, { fr: r(700, 900), frBitis: 180, q: .8, tepe: .55, a: .004, sure: .35 });
      bas(z, t, { fr: 70, frBitis: 35, tepe: .35, sure: .25 });
      gurultu_(z, t + .05, { tip: 'bandpass', fr: 2200, frBitis: 1200, q: .6, tepe: .22, a: .03, sure: .9 }); // dökülen su
    },
    // Gövdeye isabet: ağır darbe, kırılan kalaslar, uçuşan kıymıklar.
    isabet(s = 1) {
      if (!hazir('isabet', .04)) return; const t = ctx.currentTime, z = zincir(s, { yankiPay: .45, bozuk: true });
      bas(z, t, { fr: r(75, 90), frBitis: 32, tepe: 1, sure: .6 });
      gurultu_(z, t, { fr: 1400, frBitis: 150, q: .5, tepe: .9, a: .002, sure: .7 });
      gurultu_(z, t + .01, { tip: 'bandpass', fr: r(500, 700), frBitis: 250, q: 2, tepe: .6, a: .002, sure: .3 }); // kalas çatırtısı
      citirti(z, t + .02, 14, .45, { fr: 1800, q: 2.5, tepe: .35 });
    },
    // Kritik: büyük barut patlaması, uzun gürleme ve yağan enkaz.
    kritik() {
      if (!hazir('kritik', .2)) return; const t = ctx.currentTime, z = zincir(1, { yankiPay: .7, bozuk: true });
      gurultu_(z, t, { tip: 'highpass', fr: 1500, tepe: 1, a: .0008, sure: .08 });
      gurultu_(z, t, { fr: 2400, frBitis: 70, q: .3, tepe: 1, a: .003, sure: 2.2 });
      bas(z, t, { fr: 52, frBitis: 22, tepe: 1, sure: 1.8 });
      gurultu_(z, t + .12, { fr: 600, frBitis: 50, tepe: .7, a: .05, sure: 2.4, hiz: .45 });
      citirti(z, t + .15, 30, 1.3, { fr: 1500, q: 2, tepe: .28, sure: .04 }); // düşen enkaz
    },
    // Kalkana çarpan gülle: boğuk, sert darbe.
    kalkan() {
      if (!hazir('kalkan', .06)) return; const t = ctx.currentTime, z = zincir(1, { yankiPay: .3 });
      bas(z, t, { fr: 110, frBitis: 60, tepe: .5, sure: .25 });
      gurultu_(z, t, { tip: 'bandpass', fr: 900, frBitis: 400, q: 1.5, tepe: .35, sure: .2 });
    },
    // Düşman fitili: barut çıtırtısı + hafif cızırtı (0.45 sn).
    fitil(s = 1) {
      if (s < .08 || !hazir('fitil', .1)) return; const t = ctx.currentTime, z = zincir(s, { yankiPay: .15 });
      citirti(z, t, 22, .45, { fr: 3500, q: 1.5, tepe: .22, sure: .012 });
      gurultu_(z, t, { tip: 'highpass', fr: 4000, tepe: .06, a: .3, sure: .46 });
    },
    // W işareti: kısa, tok bir tık (arayüz sesi, savaşı bölmez).
    isaret() {
      if (!hazir('isaret', .05)) return; const t = ctx.currentTime;
      gurultu_(ana, t, { tip: 'bandpass', fr: 1100, q: 5, tepe: .12, a: .001, sure: .05 });
    },
    // CoD tarzı isabet tıkı: çok kısa, kuru ve keskin dokunsal tık (oyuncaksı ton yok).
    vurusTik(kritik = false) {
      if (!hazir('vurusTik', .045)) return; const t = ctx.currentTime;
      gurultu_(ana, t, { tip: 'bandpass', fr: kritik ? 2400 : 1950, frBitis: 1200, q: 2.2, tepe: kritik ? .42 : .3, a: .0006, sure: kritik ? .045 : .028 });
      bas(ana, t, { fr: kritik ? 260 : 210, frBitis: 95, tepe: kritik ? .28 : .18, a: .0008, sure: .028 });
      if (kritik) gurultu_(ana, t + .035, { tip: 'bandpass', fr: 2900, frBitis: 1600, q: 2.5, tepe: .35, a: .0006, sure: .055 });
    },
    // Batan gemi: derin gürleme, gıcırdayan gövde, köpüren su.
    batma(s = 1) {
      if (!hazir('batma', .3)) return; const t = ctx.currentTime, z = zincir(s, { yankiPay: .6, bozuk: true });
      bas(z, t, { fr: 48, frBitis: 20, tepe: 1, a: .03, sure: 2.8 });
      gurultu_(z, t, { fr: 900, frBitis: 60, q: .4, tepe: .8, a: .02, sure: 3 });
      for (let i = 0; i < 3; i++) gurultu_(z, t + .6 + i * .5, { tip: 'bandpass', fr: r(250, 400), frBitis: r(150, 200), q: 9, tepe: .2, a: .15, sure: .7 }); // gıcırtı
      gurultu_(z, t + .8, { tip: 'bandpass', fr: 500, q: 1.2, tepe: .3, a: .4, sure: 2.5, hiz: .6 }); // köpüren su
    }
  };
}
