// Güneş Tutulması boss müziği — tamamen oyunun Web Audio motoruyla üretilen orijinal parça (dosya yok, telif yok).
// Re minör, 96 BPM: derin bas uğultusu, savaş davulları, gergin yaylı ostinato, pirinç vuruşları, zil kabarmaları.
// Akış: giris() kalp atışı + kabaran uğultu → vurus() büyük darbe + tam döngü → zafer() Re majör pirinç akoru → sessizlik.

const BPM = 96;
const ON_ALTI = 60 / BPM / 4;
const NOTA = n => 440 * Math.pow(2, (n - 69) / 12);
// Akor dizisi (4 ölçü): Dm | Bb | Gm | A  (kök MIDI)
const AKOR = [
  { kok: 38, ucl: [62, 65, 69] },
  { kok: 34, ucl: [62, 65, 70] },
  { kok: 31, ucl: [62, 67, 70] },
  { kok: 33, ucl: [61, 64, 69] }
];
// Yaylı ostinato (16'lık), her ölçüde akor köküne göre kayar
const OSTINATO = [0, 0, 3, 0, 5, 0, 3, 7, 0, 0, 3, 0, 8, 7, 5, 3];
// Davul düzeni: 1 = büyük davul, 2 = orta tom, 3 = küçük tom
const DAVUL = [1, 0, 0, 2, 0, 0, 1, 0, 1, 0, 2, 0, 0, 3, 2, 3];

export function tutulmaMuzikKur(ses) {
  let B = null, cikis = null, ugultu = null, zamanlayici = 0;
  let adim = 0, sonrakiT = 0, mod = 'kapali', girisAdim = 0;

  function baglan() {
    const b = ses.muzikBaglam?.();
    if (!b) return null;
    if (!B || B.ctx !== b.ctx) {
      B = b;
      cikis = B.ctx.createGain(); cikis.gain.value = 0;
      const lim = B.ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 4; lim.attack.value = .005; lim.release.value = .2;
      cikis.connect(lim); lim.connect(B.hedef);
    }
    return B;
  }

  function zarfG(t, a, tepe, bitis) {
    const g = B.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002, tepe), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + bitis);
    return g;
  }

  function baglantiKopar(dugumler, sureSn) {
    const gecikme = Math.max(250, Math.round((sureSn + .35) * 1000));
    setTimeout(() => { for (const d of dugumler) { try { d?.disconnect(); } catch {} } }, gecikme);
  }

  function davul(t, tur, guc = 1) {
    const c = B.ctx;
    const f0 = tur === 1 ? 96 : tur === 2 ? 150 : 210, f1 = tur === 1 ? 38 : tur === 2 ? 74 : 110;
    const sure = tur === 1 ? .7 : tur === 2 ? .38 : .26;
    const o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sure * .6);
    const g = zarfG(t, .004, (tur === 1 ? .9 : .55) * guc, sure);
    o.connect(g); g.connect(cikis); o.start(t); o.stop(t + sure + .05);
    // deri vuruşu
    const n = c.createBufferSource(); n.buffer = B.koyuGurultu || B.gurultu;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = tur === 1 ? 900 : 1600;
    const ng = zarfG(t, .002, (tur === 1 ? .32 : .2) * guc, .12);
    n.connect(f); f.connect(ng); ng.connect(cikis); n.start(t, Math.random()); n.stop(t + .15);
    let y = null;
    if (tur === 1 && B.yanki) { y = c.createGain(); y.gain.value = .25 * guc; g.connect(y); y.connect(B.yanki); }
    baglantiKopar([o, g, n, f, ng, y], Math.max(0, t - c.currentTime) + sure);
  }

  function yayli(t, midi, guc = 1) {
    const c = B.ctx;
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = NOTA(midi);
    const o2 = c.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = NOTA(midi) * 1.006;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(700, t + .14); f.Q.value = 2;
    const g = zarfG(t, .006, .05 * guc, ON_ALTI * .95);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(cikis);
    o.start(t); o2.start(t); o.stop(t + ON_ALTI + .05); o2.stop(t + ON_ALTI + .05);
    baglantiKopar([o, o2, f, g], Math.max(0, t - c.currentTime) + ON_ALTI);
  }

  function pirinc(t, notalar, sure = .9, guc = 1) {
    const c = B.ctx;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(2200, t + .09); f.frequency.exponentialRampToValueAtTime(520, t + sure);
    const g = zarfG(t, .03, .12 * guc, sure);
    f.connect(g); g.connect(cikis);
    let y = null;
    if (B.yanki) { y = c.createGain(); y.gain.value = .35; g.connect(y); y.connect(B.yanki); }
    const oscler = [f, g, y];
    for (const m of notalar) for (const d of [-7, 7]) {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = NOTA(m); o.detune.value = d;
      o.connect(f); o.start(t); o.stop(t + sure + .05);
      oscler.push(o);
    }
    baglantiKopar(oscler, Math.max(0, t - c.currentTime) + sure);
  }

  function zil(t, sure = 1.6, guc = 1, ters = true) {
    const c = B.ctx;
    const n = c.createBufferSource(); n.buffer = B.gurultu; n.loop = true;
    const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 5200;
    const g = c.createGain();
    if (ters) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.16 * guc, t + sure); g.gain.exponentialRampToValueAtTime(0.0001, t + sure + .06); }
    else { g.gain.setValueAtTime(.2 * guc, t); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); }
    n.connect(f); f.connect(g); g.connect(cikis); n.start(t); n.stop(t + sure + .1);
    baglantiKopar([n, f, g], Math.max(0, t - c.currentTime) + sure);
  }

  function ugultuBaslat(t) {
    if (ugultu) return;
    const c = B.ctx;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 170; f.Q.value = 3;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .11; lg.gain.value = 60; lfo.connect(lg); lg.connect(f.frequency);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + 2.4);
    const osc = [NOTA(26), NOTA(26) * 1.004, NOTA(33)].map(fr => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(t); return o; });
    f.connect(g); g.connect(cikis); lfo.start(t);
    ugultu = { g, osc: [...osc, lfo] };
  }
  function ugultuDurdur(t, sure = 1.5) {
    if (!ugultu) return;
    const u = ugultu; ugultu = null;
    u.g.gain.cancelScheduledValues(t); u.g.gain.setValueAtTime(Math.max(.0002, u.g.gain.value), t);
    u.g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    u.osc.forEach(o => o.stop(t + sure + .1));
  }

  // Bir 16'lık adımı planla
  function adimCal(t) {
    const olcu = Math.floor(adim / 16) % 4, i = adim % 16;
    const a = AKOR[olcu];
    if (mod === 'giris') {
      // Kalp atışı: 1 ve 1& + kabaran zil
      if (i === 0) davul(t, 1, .55 + Math.min(.4, girisAdim / 60));
      if (i === 3) davul(t, 1, .32);
      girisAdim++;
    } else if (mod === 'dongu') {
      if (DAVUL[i]) davul(t, DAVUL[i], DAVUL[i] === 1 ? 1 : .7);
      if (olcu === 3 && i >= 12) davul(t, 3, .55);
      yayli(t, 50 + (a.kok - 38) + OSTINATO[i] + (olcu === 3 && i > 11 ? 1 : 0), i % 4 === 0 ? 1.15 : .85);
      if (i === 0 && (olcu === 0 || olcu === 2)) pirinc(t, [a.kok + 12, a.kok + 19, a.kok + 24], 1.1, olcu === 0 ? 1.1 : .8);
      if (i === 0 && olcu === 0) zil(t, 1.4, .9, false);
      if (olcu === 3 && i === 8) zil(t, ON_ALTI * 8, .8, true);
    }
    adim++;
  }

  function zamanla() {
    if (!B || mod === 'kapali' || (typeof document !== 'undefined' && document.hidden) || B.ctx.state !== 'running') return;
    const c = B.ctx;
    if (sonrakiT < c.currentTime - 0.5) sonrakiT = c.currentTime + 0.04; // arka plandan dönüşte nota patlaması olmasın
    while (sonrakiT < c.currentTime + .14) { adimCal(sonrakiT); sonrakiT += ON_ALTI; }
  }
  function zamanlayiciBaslat() {
    if (zamanlayici) return;
    zamanlayici = setInterval(zamanla, 40);
  }
  function zamanlayiciDur() { clearInterval(zamanlayici); zamanlayici = 0; }

  return {
    giris() {
      if (!baglan()) return;
      const t = B.ctx.currentTime + .03;
      cikis.gain.cancelScheduledValues(t); cikis.gain.setValueAtTime(Math.max(.0001, cikis.gain.value), t); cikis.gain.linearRampToValueAtTime(.85, t + 1.2);
      mod = 'giris'; adim = 0; girisAdim = 0; sonrakiT = t;
      ugultuBaslat(t);
      zil(t + .2, 2.3, 1, true);
      zamanlayiciBaslat();
    },
    // Boss şimşekle belirir: büyük darbe ve tam döngü
    vurus() {
      if (!baglan()) return;
      const t = B.ctx.currentTime + .01;
      davul(t, 1, 1.25); davul(t + .02, 2, .9);
      pirinc(t, [38, 50, 57, 62], 1.8, 1.4);
      zil(t, 2.2, 1.2, false);
      mod = 'dongu'; adim = 0; sonrakiT = t + ON_ALTI * 8; // yarım ölçü nefes, sonra müzik girer
    },
    // Boss batırıldı: döngü durur, Re majör zafer akoru
    zafer() {
      if (!baglan()) return;
      const t = B.ctx.currentTime + .02;
      mod = 'kapali'; zamanlayiciDur();
      ugultuDurdur(t, 1.2);
      davul(t, 1, 1.2);
      pirinc(t + .05, [50, 54, 57, 62], 1.0, 1.1);
      pirinc(t + .75, [50, 57, 62, 66, 69], 3.6, 1.3);
      davul(t + .75, 1, 1.1);
      zil(t + .75, 3.2, 1, false);
      cikis.gain.cancelScheduledValues(t); cikis.gain.setValueAtTime(Math.max(.0001, cikis.gain.value), t);
      cikis.gain.setValueAtTime(.85, t + 2.6); cikis.gain.exponentialRampToValueAtTime(0.0001, t + 5.2);
    },
    dur() {
      if (!B) return;
      const t = B.ctx.currentTime;
      mod = 'kapali'; zamanlayiciDur();
      ugultuDurdur(t, 1.2);
      cikis.gain.cancelScheduledValues(t); cikis.gain.setValueAtTime(Math.max(.0001, cikis.gain.value), t);
      cikis.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    }
  };
}
