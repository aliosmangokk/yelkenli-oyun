// Hafif ses motoru: hiçbir ses dosyası yok, hepsi Web Audio ile anında sentezlenir (indirme boyutu 0).
// Her çalışta ton %8 oynar → aynı top sesi bin kez çalsa da kulağı yormaz. Uzaklık sesi kısar. M tuşu sesi açar/kapatır.
export function sesKur() {
  let ctx = null, ana = null, acik = true, gurultu = null, dalgaSes = null;
  const son = new Map(); // aynı sesin aynı anda üst üste binmesini sınırla

  function baslat() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); ana = ctx.createGain(); ana.gain.value = acik ? .55 : 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    ana.connect(comp); comp.connect(ctx.destination);
    // 2 sn beyaz gürültü (bütün "hışırtılı" sesler bundan süzülür)
    gurultu = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    denizUgultusu();
  }
  // Tarayıcılar sesi ancak kullanıcı bir tuşa/fareye bastıktan sonra başlatır.
  ['pointerdown', 'keydown'].forEach(o => addEventListener(o, baslat, { passive: true }));

  // Arka planda çok kısık, yavaşça kabarıp sönen dalga uğultusu.
  function denizUgultusu() {
    const k = ctx.createBufferSource(); k.buffer = gurultu; k.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    const g = ctx.createGain(); g.gain.value = .045;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .11; lg.gain.value = .025; lfo.connect(lg); lg.connect(g.gain);
    k.connect(f); f.connect(g); g.connect(ana); k.start(); lfo.start(); dalgaSes = g;
  }

  const ton = () => .92 + Math.random() * .16;
  function hazir(ad, aralik) { if (!ctx || !acik) return false; const t = ctx.currentTime; if (t - (son.get(ad) || -1) < aralik) return false; son.set(ad, t); return true; }
  function zarf(g, t, a, tepe, bitis) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(tepe, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + bitis); }
  function gurultuCal(t, { tip = 'lowpass', fr = 800, q = .7, tepe = .5, a = .005, sure = .4, frBitis = null, hiz = 1 }) {
    const k = ctx.createBufferSource(); k.buffer = gurultu; k.playbackRate.value = hiz;
    const f = ctx.createBiquadFilter(); f.type = tip; f.frequency.setValueAtTime(fr, t); f.Q.value = q;
    if (frBitis) f.frequency.exponentialRampToValueAtTime(frBitis, t + sure);
    const g = ctx.createGain(); zarf(g, t, a, tepe, sure);
    k.connect(f); f.connect(g); g.connect(ana); k.start(t, Math.random() * 1.5); k.stop(t + sure + .05);
  }
  function osc(t, { tip = 'sine', fr = 60, frBitis = null, tepe = .5, a = .005, sure = .4 }) {
    const o = ctx.createOscillator(); o.type = tip; o.frequency.setValueAtTime(fr, t);
    if (frBitis) o.frequency.exponentialRampToValueAtTime(frBitis, t + sure);
    const g = ctx.createGain(); zarf(g, t, a, tepe, sure); o.connect(g); g.connect(ana); o.start(t); o.stop(t + sure + .05);
  }

  return {
    get acik() { return acik; },
    ac(v) { acik = v; if (ana) ana.gain.value = v ? .55 : 0; },
    // Top atışı: tok gümbürtü + barut patlaması. s = 0..1 ses şiddeti (uzaklıktan).
    top(s = 1) {
      if (!hazir('top', .045) || s < .05) return; const t = ctx.currentTime, p = ton();
      osc(t, { fr: 95 * p, frBitis: 38, tepe: .55 * s, sure: .5 });
      gurultuCal(t, { fr: 1400 * p, frBitis: 180, tepe: .5 * s, sure: .55, q: .5 });
      gurultuCal(t, { tip: 'highpass', fr: 2500, tepe: .12 * s, sure: .08 });
    },
    // Gülle ıslığı: uçarken kısa, alçalan hışırtı.
    islik(s = 1) {
      if (!hazir('islik', .12) || s < .1) return; const t = ctx.currentTime;
      gurultuCal(t, { tip: 'bandpass', fr: 2600 * ton(), frBitis: 900, q: 6, tepe: .05 * s, a: .15, sure: .8 });
    },
    // Suya düşen gülle.
    sicrama(s = 1) {
      if (!hazir('sicrama', .05) || s < .05) return; const t = ctx.currentTime, p = ton();
      gurultuCal(t, { tip: 'bandpass', fr: 900 * p, frBitis: 300, q: 1.2, tepe: .28 * s, a: .01, sure: .45 });
      osc(t, { fr: 260 * p, frBitis: 90, tepe: .08 * s, sure: .18 });
    },
    // Gövdeye isabet: tahta çatırtısı + tok darbe.
    isabet(s = 1) {
      if (!hazir('isabet', .04)) return; const t = ctx.currentTime, p = ton();
      osc(t, { fr: 120 * p, frBitis: 45, tepe: .5 * s, sure: .35 });
      gurultuCal(t, { tip: 'bandpass', fr: 1800 * p, frBitis: 500, q: 2.5, tepe: .45 * s, sure: .22 });
      for (let i = 0; i < 3; i++) gurultuCal(t + .03 + Math.random() * .09, { tip: 'bandpass', fr: 2500 + Math.random() * 1500, q: 8, tepe: .18 * s, sure: .05 });
    },
    // Kritik: büyük gümbürtü + metalik çınlama.
    kritik() {
      if (!hazir('kritik', .2)) return; const t = ctx.currentTime;
      osc(t, { fr: 70, frBitis: 28, tepe: .8, sure: 1.1 });
      gurultuCal(t, { fr: 2200, frBitis: 120, tepe: .6, sure: 1.2, q: .4 });
      [[880, .16], [1318, .12], [1975, .08], [2637, .05]].forEach(([fr, v]) => osc(t + .02, { tip: 'triangle', fr, frBitis: fr * .985, tepe: v, a: .003, sure: 1.3 }));
    },
    kalkan() {
      if (!hazir('kalkan', .08)) return; const t = ctx.currentTime;
      osc(t, { tip: 'triangle', fr: 1400 * ton(), frBitis: 500, tepe: .12, sure: .25 });
    },
    // Düşman fitili: 0.45 sn boyunca kabaran cızırtı.
    fitil(s = 1) {
      if (!hazir('fitil', .1) || s < .1) return; const t = ctx.currentTime;
      gurultuCal(t, { tip: 'highpass', fr: 3500, frBitis: 6000, tepe: .1 * s, a: .35, sure: .48 });
    },
    // Batan gemi: uzun, derin gürleme.
    batma(s = 1) {
      if (!hazir('batma', .3)) return; const t = ctx.currentTime;
      osc(t, { fr: 55, frBitis: 22, tepe: .7 * s, a: .02, sure: 2.2 });
      gurultuCal(t, { fr: 600, frBitis: 60, tepe: .5 * s, a: .02, sure: 2.4, q: .3 });
    }
  };
}
