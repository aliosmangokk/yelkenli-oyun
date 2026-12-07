// Sinematik savaş sesi motoru: ses dosyası yok, Web Audio ile fiziksel patlama dalgası + koyu kahverengi gürültü + açık deniz gök gürültüsü yankısı sentezlenir.
// Çizgi film / sentetik "sine sweep" tonları yok; göğüste hissedilen gerçek top basıncı ve tok barut şoku üretir. M tuşu açar/kapatır.
export function sesKur() {
  let ctx = null, ana = null, efektGain = null, ortamGain = null, yanki = null, acik = true, gurultu = null, koyuGurultu = null, sokDalga = null, doygun = null, sertDoygun = null;
  let anaSeviye = 0.92, efektSeviye = 1.0, ortamSeviye = 0;
  try {
    const kayit = JSON.parse(localStorage.getItem('yelkenli_ses_v1') || 'null');
    if (kayit && typeof kayit === 'object') {
      if (typeof kayit.acik === 'boolean') acik = kayit.acik;
      if (typeof kayit.ana === 'number') anaSeviye = Math.max(0, Math.min(1, kayit.ana));
      if (typeof kayit.efekt === 'number') efektSeviye = Math.max(0, Math.min(1, kayit.efekt));
      if (typeof kayit.ortam === 'number') ortamSeviye = Math.max(0, Math.min(1, kayit.ortam));
    }
  } catch {}
  const sesKaydet = () => {
    try { localStorage.setItem('yelkenli_ses_v1', JSON.stringify({ acik, ana: anaSeviye, efekt: efektSeviye, ortam: ortamSeviye })); } catch {}
  };
  const kazancUygula = () => {
    if (ana) ana.gain.value = acik ? anaSeviye : 0;
    if (efektGain) efektGain.gain.value = efektSeviye;
    if (ortamGain) ortamGain.gain.value = 0; // Arka plan deniz uğultusu kapalı (yalnızca savaş/arayüz efektleri)
  };
  const son = new Map();

  function baslat() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    // Sadece zirveyi tutan yumuşak limiter (patlama yumruğunu ezmeden korur).
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -6; comp.knee.value = 10; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .18;
    ana = ctx.createGain(); ana.gain.value = acik ? anaSeviye : 0; ana.connect(comp); comp.connect(ctx.destination);
    efektGain = ctx.createGain(); efektGain.gain.value = efektSeviye; efektGain.connect(ana);
    ortamGain = ctx.createGain(); ortamGain.gain.value = ortamSeviye; ortamGain.connect(ana);
    const sr = ctx.sampleRate;

    // 1. Beyaz gürültü (çatırtı / su / fitil için)
    gurultu = ctx.createBuffer(1, sr * 3, sr);
    const d = gurultu.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // 2. Koyu kahverengi-pembe patlama gürültüsü (sinema top gürlemesi ve alt basınç için; hışırtısız, derin ve ağır)
    koyuGurultu = ctx.createBuffer(2, sr * 4, sr);
    for (let c = 0; c < 2; c++) {
      const k = koyuGurultu.getChannelData(c);
      let b0 = 0, b1 = 0, b2 = 0, max = 0;
      for (let i = 0; i < k.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = .988 * b0 + w * .085;
        b1 = .94 * b1 + w * .14;
        b2 = .72 * b2 + w * .22;
        k[i] = b0 * 1.45 + b1 * .75 + b2 * .35;
        const a = Math.abs(k[i]); if (a > max) max = a;
      }
      if (max > 0) for (let i = 0; i < k.length; i++) k[i] /= max;
    }

    // 3. Fiziksel top namlusu şok dalgası (asimetrik N-dalgası basınç darbesi, 120 ms)
    const sL = Math.floor(sr * .14);
    sokDalga = ctx.createBuffer(1, sL, sr);
    const sd = sokDalga.getChannelData(0);
    for (let i = 0; i < sL; i++) {
      const t = i / sr;
      const onCephe = Math.exp(-t * 145) * (1 - Math.exp(-t * 2800));
      const negatif = -0.45 * Math.exp(-Math.max(0, t - .006) * 42) * (t > .006 ? 1 : 0);
      const tur = (Math.random() * 2 - 1) * Math.exp(-t * 38) * .55;
      sd[i] = Math.tanh((onCephe * 2.2 + negatif + tur) * 1.8);
    }

    // 4. Açık deniz top yankısı: 3.0 sn, koyu, geniş stereo gök gürültüsü kuyruğu
    const L = Math.floor(sr * 3.0), ir = ctx.createBuffer(2, L, sr);
    for (let c = 0; c < 2; c++) {
      const k = ir.getChannelData(c); let lp1 = 0, lp2 = 0;
      for (let i = 0; i < L; i++) {
        const t = i / sr, w = Math.random() * 2 - 1;
        const kesim = .04 + .28 * Math.exp(-t * 2.2); // tizler hızla denizde sönümlenir, koyu gürleme kalır
        lp1 += (w - lp1) * kesim;
        lp2 += (lp1 - lp2) * (kesim * .75 + .015);
        const env = Math.exp(-t * 1.55) * (t < .02 ? t / .02 : 1);
        k[i] = lp2 * env * 2.6;
      }
    }
    yanki = ctx.createConvolver(); yanki.buffer = ir;
    const yg = ctx.createGain(); yg.gain.value = .72; yanki.connect(yg); yg.connect(efektGain);

    // 5. Doygunluk eğrileri (yumuşak sıcak + sert barut şoku)
    doygun = new Float32Array(1024);
    sertDoygun = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = i / 511.5 - 1;
      doygun[i] = Math.tanh(x * 2.8) / Math.tanh(2.8);
      sertDoygun[i] = Math.tanh((x + .12 * x * x) * 5.2);
    }
    // Arka plan deniz uğultusu kullanıcı talebiyle devre dışı bırakıldı.
  }
  ['pointerdown', 'keydown'].forEach(o => addEventListener(o, baslat, { passive: true }));

  // Ses zinciri: kaynak → [doygunluk] → uzaklık filtresi → kazanç → ana + yankı
  function zincir(s, { yankiPay = .45, bozuk = false, sert = false } = {}) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380 + 10500 * s * s; // uzak ses boğuklaşır
    const g = ctx.createGain(); g.gain.value = .22 + .78 * s;
    let giris = f;
    if (bozuk || sert) { const w = ctx.createWaveShaper(); w.curve = sert ? sertDoygun : doygun; w.oversample = '2x'; w.connect(f); giris = w; }
    f.connect(g); g.connect(efektGain);
    const ys = ctx.createGain(); ys.gain.value = yankiPay * (1.25 - .45 * s); g.connect(ys); ys.connect(yanki);
    return giris;
  }
  const r = (a, b) => a + Math.random() * (b - a);
  function hazir(ad, aralik) { if (!ctx || !acik) return false; const t = ctx.currentTime; if (t - (son.get(ad) || -1) < aralik) return false; son.set(ad, t); return true; }
  function zarf(g, t, a, tepe, bitis) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, tepe), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + bitis); }
  function gurultu_(hedef, t, { buf = null, tip = 'lowpass', fr = 800, frBitis = null, q = .7, tepe = .5, a = .003, sure = .4, hiz = 1 }) {
    const k = ctx.createBufferSource(); k.buffer = buf || gurultu; k.playbackRate.value = hiz;
    const f = ctx.createBiquadFilter(); f.type = tip; f.frequency.setValueAtTime(fr, t); f.Q.value = q;
    if (frBitis) f.frequency.exponentialRampToValueAtTime(Math.max(20, frBitis), t + sure * .85);
    const g = ctx.createGain(); zarf(g, t, a, tepe, sure);
    k.connect(f); f.connect(g); g.connect(hedef); k.start(t, Math.random() * 1.8); k.stop(t + sure + .08);
  }
  function darbe(hedef, t, { hiz = 1, tepe = 1, fr = 1200 } = {}) {
    const k = ctx.createBufferSource(); k.buffer = sokDalga; k.playbackRate.value = hiz;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(fr, t);
    const g = ctx.createGain(); g.gain.setValueAtTime(tepe, t);
    k.connect(f); f.connect(g); g.connect(hedef); k.start(t);
  }
  // Çok kısa göğüs vuruşu (asla uzun "booom" sinüs kayması yapmaz, maks 120 ms).
  function yumruk(hedef, t, { fr = 92, frBitis = 34, tepe = .8, sure = .11 } = {}) {
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(frBitis, t + sure);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180;
    const g = ctx.createGain(); zarf(g, t, .002, tepe, sure);
    o.connect(f); f.connect(g); g.connect(hedef); o.start(t); o.stop(t + sure + .03);
  }
  // Dağınık çıtırtılar (kıymık, enkaz, fitil).
  function citirti(hedef, t, n, yayilma, { fr = 2500, q = 3, tepe = .3, sure = .025 } = {}) {
    for (let i = 0; i < n; i++) gurultu_(hedef, t + Math.random() * yayilma, { tip: 'bandpass', fr: fr * r(.6, 1.6), q, tepe: tepe * r(.4, 1), a: .001, sure: sure * r(.6, 1.5) });
  }

  // Arka plan: derin açık deniz rüzgârı + gemi hareketine bağlı pruva su yarma sesi (ortamGain'e bağlı, Zero-GC!)
  let ruzgarF = null, ruzgarG = null, suYarmaF = null, suYarmaG = null;
  function denizUgultusu() {
    const k = ctx.createBufferSource(); k.buffer = koyuGurultu; k.loop = true; k.playbackRate.value = .65;
    ruzgarF = ctx.createBiquadFilter(); ruzgarF.type = 'lowpass'; ruzgarF.frequency.value = 250;
    ruzgarG = ctx.createGain(); ruzgarG.gain.value = .065;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .09; lg.gain.value = .028; lfo.connect(lg); lg.connect(ruzgarG.gain);
    k.connect(ruzgarF); ruzgarF.connect(ruzgarG); ruzgarG.connect(ortamGain); k.start(); lfo.start();

    // Hareketle açılan hafif pruva su yarma & yelken rüzgârı katmanı
    const k2 = ctx.createBufferSource(); k2.buffer = gurultu; k2.loop = true; k2.playbackRate.value = .82;
    suYarmaF = ctx.createBiquadFilter(); suYarmaF.type = 'bandpass'; suYarmaF.frequency.value = 520; suYarmaF.Q.value = .85;
    suYarmaG = ctx.createGain(); suYarmaG.gain.value = .006;
    k2.connect(suYarmaF); suYarmaF.connect(suYarmaG); suYarmaG.connect(ortamGain); k2.start();
  }

  return {
    get acik() { return acik; },
    get ayarlar() { return { acik, ana: anaSeviye, efekt: efektSeviye, ortam: ortamSeviye }; },
    ac(v) { acik = !!v; kazancUygula(); sesKaydet(); },
    seviyeAyarla({ ana: a, efekt: e, ortam: o } = {}) {
      if (typeof a === 'number') anaSeviye = Math.max(0, Math.min(1, a));
      if (typeof e === 'number') efektSeviye = Math.max(0, Math.min(1, e));
      if (typeof o === 'number') ortamSeviye = Math.max(0, Math.min(1, o));
      kazancUygula();
      sesKaydet();
    },
    // Sinematik donanma topu: göğüs vuran alt-bas namlu şoku + dökme demir namlu çınlaması + keskin barut çatlaması + denizde yuvarlanan gürleme + ahşap geri tepme.
    top(s = 1, agir = false) {
      if (s < .04 || !hazir('top', agir ? .04 : .055)) return;
      const t = ctx.currentTime + r(0, .01);
      const z = zincir(s, { yankiPay: agir ? .92 : .72, sert: true });
      const k = agir ? 1.32 : 1.08;
      // 1) Şok dalgası darbesi (namludan çıkan ilk yüksek basınç kütlesi)
      darbe(z, t, { hiz: agir ? r(.58, .70) : r(.78, .98), tepe: 1.42 * k, fr: agir ? 1800 : 2400 });
      // 2) Derin göğüs vuruşu (sub-bas namlu itişi + ana vuruş)
      yumruk(z, t, { fr: agir ? r(64, 76) : r(82, 98), frBitis: agir ? 22 : 28, tepe: 1.25 * k, sure: agir ? .16 : .115 });
      yumruk(z, t + .004, { fr: agir ? 48 : 58, frBitis: 21, tepe: .85 * k, sure: agir ? .22 : .15 });
      // 3) Keskin süpersonik barut çatlaması + dökme demir namlu tınısı (atışı gerçekten hissettirir!)
      gurultu_(z, t, { tip: 'bandpass', fr: r(1350, 2100), q: 1.05, tepe: 1.05 * k, a: .0006, sure: .052 });
      if (s > .35) gurultu_(z, t + .002, { tip: 'bandpass', fr: agir ? r(480, 620) : r(620, 820), frBitis: agir ? 310 : 420, q: 5.5, tepe: .36 * k, a: .001, sure: .095 });
      // 4) Ana top gürlemesi (koyu kahverengi gürültü — ağır donanma patlaması gövdesi)
      gurultu_(z, t + .004, { buf: koyuGurultu, fr: agir ? r(440, 580) : r(560, 720), frBitis: 54, q: .5, tepe: 1.48 * k, a: .005, sure: agir ? r(1.45, 1.85) : r(1.05, 1.4), hiz: agir ? r(.36, .46) : r(.48, .62) });
      // 5) Alt bas hava basıncı dalgası (denizde yuvarlanan ağır gök gürültüsü)
      gurultu_(z, t + .018, { buf: koyuGurultu, fr: agir ? 128 : 162, frBitis: 34, q: .7, tepe: 1.32 * k, a: .014, sure: agir ? 2.25 : 1.65, hiz: agir ? .26 : .34 });
      // 6) Yakındaki geminin ahşap güverte & kundak geri tepmesi
      if (s > .72) {
        gurultu_(z, t + .026, { buf: koyuGurultu, tip: 'bandpass', fr: r(175, 255), q: 2.6, tepe: .52 * k, a: .004, sure: .2 });
        citirti(z, t + .035, 3, .08, { fr: 980, q: 3.2, tepe: .16, sure: .03 });
      }
    },
    islik() { },
    // Suya düşen gülle: derin su darbesi + serpilen köpük.
    sicrama(s = 1) {
      if (s < .04 || !hazir('sicrama', .045)) return; const t = ctx.currentTime, z = zincir(s, { yankiPay: .25 });
      gurultu_(z, t, { buf: koyuGurultu, fr: r(520, 720), frBitis: 130, q: .7, tepe: .7, a: .005, sure: .38, hiz: .75 });
      yumruk(z, t, { fr: 82, frBitis: 38, tepe: .45, sure: .09 });
      gurultu_(z, t + .05, { tip: 'bandpass', fr: 1700, frBitis: 900, q: .7, tepe: .2, a: .03, sure: .75 });
    },
    // Gövdeye isabet: ağır ahşap parçalanması, derin darbe, kıymık patlaması.
    isabet(s = 1) {
      if (!hazir('isabet', .045)) return; const t = ctx.currentTime, z = zincir(s, { yankiPay: .55, sert: true });
      darbe(z, t, { hiz: r(.78, .95), tepe: 1.0, fr: 1500 });
      yumruk(z, t, { fr: r(84, 98), frBitis: 30, tepe: .9, sure: .11 });
      gurultu_(z, t, { buf: koyuGurultu, fr: 780, frBitis: 95, q: .6, tepe: 1.15, a: .003, sure: .78, hiz: .58 });
      gurultu_(z, t + .01, { tip: 'bandpass', fr: r(420, 620), frBitis: 210, q: 2.2, tepe: .65, a: .002, sure: .28 }); // kırılan kalın kalas
      citirti(z, t + .02, 14, .42, { fr: 1550, q: 2.2, tepe: .32 });
    },
    // Kritik: keskin zırh-yaran çelik/altın vuruş çınlaması + dev basınç şoku + cephanelik gök gürültüsü + yağan enkaz!
    kritik() {
      if (!hazir('kritik', .18)) return; const t = ctx.currentTime, z = zincir(1, { yankiPay: .95, sert: true });
      // 1) İlk 0 ms zırh-yaran keskin altın-çelik darbe parlaması (gök gürültüsünün içinden jilet gibi sıyrılır!)
      const parlakZ = zincir(1, { yankiPay: .55 });
      [587.3, 880, 1174.6].forEach((fr, idx) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = idx === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(fr * 1.03, t);
        o.frequency.exponentialRampToValueAtTime(fr * .99, t + .38);
        zarf(g, t, .003, (.28 / (idx + 1)), .46 - idx * .07);
        o.connect(g); g.connect(parlakZ); o.start(t); o.stop(t + .52);
      });
      gurultu_(parlakZ, t, { tip: 'bandpass', fr: 3100, frBitis: 1400, q: 2.2, tepe: .68, a: .0008, sure: .075 });
      // 2) Göğüs titreten devasa şok dalgası & sub-bas cephanelik infilakı
      darbe(z, t, { hiz: .52, tepe: 1.55, fr: 2000 });
      yumruk(z, t, { fr: 66, frBitis: 21, tepe: 1.4, sure: .19 });
      yumruk(z, t + .018, { fr: 46, frBitis: 19, tepe: 1.05, sure: .26 });
      gurultu_(z, t, { buf: koyuGurultu, fr: 1050, frBitis: 48, q: .45, tepe: 1.55, a: .004, sure: 2.4, hiz: .4 });
      gurultu_(z, t + .05, { buf: koyuGurultu, fr: 185, frBitis: 30, q: .7, tepe: 1.45, a: .025, sure: 2.9, hiz: .25 });
      // 3) Kırılan kalaslar ve yağan kıymık/enkaz
      citirti(z, t + .09, 30, 1.15, { fr: 1450, q: 2.1, tepe: .30, sure: .04 });
    },
    // Kalkana çarpan gülle: boğuk, sert darbe.
    kalkan() {
      if (!hazir('kalkan', .06)) return; const t = ctx.currentTime, z = zincir(1, { yankiPay: .35, bozuk: true });
      yumruk(z, t, { fr: 120, frBitis: 58, tepe: .55, sure: .1 });
      gurultu_(z, t, { buf: koyuGurultu, tip: 'bandpass', fr: 720, frBitis: 320, q: 1.6, tepe: .5, sure: .22 });
    },
    // Düşman fitili: barut çıtırtısı + hafif cızırtı (0.45 sn).
    fitil(s = 1) {
      if (s < .08 || !hazir('fitil', .1)) return; const t = ctx.currentTime, z = zincir(s, { yankiPay: .15 });
      citirti(z, t, 22, .45, { fr: 3500, q: 1.5, tepe: .2, sure: .012 });
      gurultu_(z, t, { tip: 'highpass', fr: 4000, tepe: .05, a: .3, sure: .46 });
    },
    // Antik pirinç / ahşap arayüz tıklama sesi (hafif, tok, asla yormaz).
    tik() {
      if (!hazir('tik', .04)) return; const t = ctx.currentTime;
      gurultu_(ana, t, { tip: 'bandpass', fr: r(1450, 1850), frBitis: 820, q: 3.2, tepe: .16, a: .001, sure: .032 });
      yumruk(ana, t, { fr: 210, frBitis: 115, tepe: .12, sure: .022 });
    },
    // Eşya / Mühimmat / Panel etkileşim sesleri (demir, zincir, alev, top, panel, kapat, hata).
    esyaSec(tur = 'tik') {
      if (!hazir('esya_' + tur, .045)) return; const t = ctx.currentTime;
      if (tur === 'demir') {
        // Ağır dökme demir gülle tıkırtısı
        yumruk(ana, t, { fr: 155, frBitis: 68, tepe: .32, sure: .06 });
        gurultu_(ana, t, { tip: 'bandpass', fr: 980, frBitis: 520, q: 4.5, tepe: .24, a: .001, sure: .075 });
      } else if (tur === 'zincir') {
        // Metalik zincir şıkırtısı
        [0, .035, .075].forEach((g, i) => gurultu_(ana, t + g, { tip: 'bandpass', fr: 2600 + i * 420, frBitis: 1800, q: 5.5, tepe: .22 - i * .03, a: .001, sure: .065 }));
      } else if (tur === 'alev') {
        // Alevli gülle fitil parlaması + hafif alev vınlaması
        gurultu_(ana, t, { buf: koyuGurultu, tip: 'bandpass', fr: 680, frBitis: 1450, q: 1.3, tepe: .30, a: .012, sure: .18, hiz: .95 });
        citirti(ana, t, 5, .14, { fr: 3200, q: 2.2, tepe: .16, sure: .02 });
      } else if (tur === 'panel') {
        // Ahşap sandık / tersane kapağı açılma sesi
        gurultu_(ana, t, { buf: koyuGurultu, tip: 'bandpass', fr: 420, frBitis: 840, q: 1.4, tepe: .22, a: .01, sure: .12, hiz: .85 });
        yumruk(ana, t + .02, { fr: 170, frBitis: 95, tepe: .18, sure: .045 });
      } else if (tur === 'kapat') {
        // Yumuşak ahşap mandal kapanışı
        gurultu_(ana, t, { buf: koyuGurultu, tip: 'bandpass', fr: 620, frBitis: 260, q: 1.8, tepe: .18, a: .004, sure: .08 });
      } else if (tur === 'hata') {
        // Yetersiz altın / kilitli yuva / bekleme süresi boğuk ahşap tıkı
        yumruk(ana, t, { fr: 115, frBitis: 58, tepe: .26, sure: .075 });
        yumruk(ana, t + .07, { fr: 95, frBitis: 48, tepe: .22, sure: .085 });
      } else {
        this.tik();
      }
    },
    // Hedef kilidi: kısa, tok mekanik tık.
    isaret() {
      if (!hazir('isaret', .05)) return; const t = ctx.currentTime;
      gurultu_(ana, t, { tip: 'bandpass', fr: 1100, q: 5, tepe: .12, a: .001, sure: .05 });
    },
    // CoD tarzı isabet tıkı: çok kısa, kuru ve keskin dokunsal tık.
    vurusTik(kritik = false) {
      if (!hazir('vurusTik', .045)) return; const t = ctx.currentTime;
      gurultu_(ana, t, { tip: 'bandpass', fr: kritik ? 2400 : 1950, frBitis: 1200, q: 2.2, tepe: kritik ? .42 : .3, a: .0006, sure: kritik ? .045 : .028 });
      yumruk(ana, t, { fr: kritik ? 240 : 195, frBitis: 90, tepe: kritik ? .25 : .16, sure: .028 });
      if (kritik) gurultu_(ana, t + .035, { tip: 'bandpass', fr: 2900, frBitis: 1600, q: 2.5, tepe: .35, a: .0006, sure: .055 });
    },
    // Yelken takma: tok bez hışırtısı + ahşap mandal tıkı.
    yelkenTak() {
      if (!hazir('yelkenTak', .08)) return; const t = ctx.currentTime;
      gurultu_(ana, t, { buf: koyuGurultu, tip: 'bandpass', fr: 700, frBitis: 320, q: 1.2, tepe: .38, a: .006, sure: .18 });
      yumruk(ana, t + .05, { fr: 160, frBitis: 75, tepe: .26, sure: .055 });
    },
    // Tamir başlama: ahşap çekiç darbesi.
    tamir() {
      if (!hazir('tamir', .15)) return; const t = ctx.currentTime;
      [0, .16, .32].forEach(g => {
        yumruk(ana, t + g, { fr: 185, frBitis: 80, tepe: .3, sure: .05 });
        gurultu_(ana, t + g, { tip: 'bandpass', fr: 1500, q: 3, tepe: .22, a: .001, sure: .035 });
      });
    },
    // Batırılan gemi / ganimet hazine sesi: tok meşe-pirinç sandık kilidi + dökülen gerçekçi altın sikkeler + sıcak zafer çan akoru!
    hazine({ buyuk = false, gecikme = 0 } = {}) {
      if (!hazir('hazine', .12)) return;
      const t = ctx.currentTime + Math.max(0, Number(gecikme) || 0);
      const z = zincir(.96, { yankiPay: buyuk ? .54 : .38 });
      // 1) Ağır meşe hazine sandığı kapağı + pirinç kilit şaklaması
      yumruk(z, t, { fr: 172, frBitis: 64, tepe: buyuk ? .64 : .52, sure: .11 });
      gurultu_(z, t, { buf: koyuGurultu, tip: 'bandpass', fr: 440, frBitis: 880, q: 1.8, tepe: .26, a: .004, sure: .11, hiz: .9 });
      gurultu_(ana, t + .012, { tip: 'bandpass', fr: 2250, frBitis: 1320, q: 4.8, tepe: .28, a: .001, sure: .055 });
      // 2) Kademeli dökülen ağır altın dublon / sikke şıngırtısı (çift metalik rezonans halkası — patlama gürültüsünün içinden net parlar!)
      const sikkeN = buyuk ? 9 : 6;
      const sikkeTaban = [2340, 2790, 3180, 2620, 3560, 4080, 3340, 4420, 4860];
      for (let i = 0; i < sikkeN; i++) {
        const dtS = .028 + i * (buyuk ? .038 : .042) + r(-.006, .009);
        const f1 = sikkeTaban[i % sikkeTaban.length] * r(.97, 1.035);
        const vol = (buyuk ? .165 : .14) * (1 - i * .055);
        [f1, f1 * 2.13].forEach((fr, kIdx) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(fr * 1.018, t + dtS);
          o.frequency.exponentialRampToValueAtTime(fr, t + dtS + .15);
          zarf(g, t + dtS, .002, kIdx === 0 ? vol : vol * .42, kIdx === 0 ? .19 : .11);
          o.connect(g); g.connect(z);
          o.start(t + dtS); o.stop(t + dtS + .22);
        });
        gurultu_(ana, t + dtS, { tip: 'bandpass', fr: f1 * 1.15, q: 6.5, tepe: vol * .65, a: .0008, sure: .028 });
      }
      // 3) Sıcak antik pirinç hazine akoru (İnci / Boss / PvP ödülünde sedef-kristal üst oktav parıltısıyla!)
      const akor = buyuk
        ? [[587.33, .22, .68, 'triangle'], [739.99, .15, .74, 'sine'], [880.0, .18, .82, 'sine'], [1174.66, .15, .92, 'sine'], [1760.0, .10, .86, 'sine'], [2349.32, .075, .78, 'sine']]
        : [[587.33, .19, .54, 'triangle'], [880.0, .15, .62, 'sine'], [1174.66, .12, .68, 'sine'], [1479.98, .07, .58, 'sine']];
      akor.forEach(([fr, vol, sure, tip], idx) => {
        const tg = t + .075 + idx * .026;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = tip;
        o.frequency.setValueAtTime(fr, tg);
        zarf(g, tg, .009, vol, sure);
        o.connect(g); g.connect(z);
        o.start(tg); o.stop(tg + sure + .04);
      });
    },
    // Yeni ganimet düşme / altın toplama sesi: zengin hazine şıngırtısına yönlendirir.
    ganimet(buyuk = false) {
      this.hazine({ buyuk: !!buyuk, gecikme: 0 });
    },
    // A1 — Yüksek hazlı satın alma sesi: tok hazine sandığı kilidi + 4 katmanlı altın sikke şıngırtısı + sıcak pirinç çan akoru!
    satinAl() {
      if (!hazir('satinAl', .10)) return; const t = ctx.currentTime;
      const z = zincir(.92, { yankiPay: .42 });
      yumruk(z, t, { fr: 155, frBitis: 58, tepe: .58, sure: .12 });
      const ton = (f0, f1, sure, tip, vol, gec) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = tip;
        o.frequency.setValueAtTime(f0, t + gec);
        if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + gec + sure);
        zarf(g, t + gec, .008, vol, sure);
        o.connect(g); g.connect(z);
        o.start(t + gec); o.stop(t + gec + sure + .03);
      };
      [2280, 2940, 3420, 4120].forEach((f, i) => ton(f, f * 1.03, .16, 'sine', .16, .035 + i * .04));
      ton(587.3, 587.3, .55, 'triangle', .24, .14);
      ton(880, 880, .64, 'sine', .18, .16);
      ton(1174.6, 1174.6, .72, 'sine', .12, .18);
    },
    // Gemi hızına göre canlı rüzgâr + pruva su yarma atmosferini yumuşakça modüle eder
    ortamGuncelle(hizOran = 0) {
      if (!ctx || !ruzgarG || !suYarmaG) return;
      const r0 = Math.max(0, Math.min(1, hizOran));
      const now = ctx.currentTime;
      ruzgarF.frequency.setTargetAtTime(220 + r0 * 380, now, 0.25);
      ruzgarG.gain.setTargetAtTime(0.048 + r0 * 0.068, now, 0.25);
      suYarmaF.frequency.setTargetAtTime(420 + r0 * 780, now, 0.25);
      suYarmaG.gain.setTargetAtTime(0.004 + r0 * 0.046, now, 0.25);
    },
    // Zıpkın fırlatma: keskin çelik vınlama + halat gerilmesi.
    zipkin() {
      if (!hazir('zipkin', .12)) return; const t = ctx.currentTime;
      gurultu_(ana, t, { tip: 'bandpass', fr: 2600, frBitis: 850, q: 2.2, tepe: .42, a: .002, sure: .22 });
      yumruk(ana, t, { fr: 210, frBitis: 70, tepe: .32, sure: .07 });
    },
    // Rüzgâr patlaması: güçlü yelken dolma uğultusu.
    ruzgar() {
      if (!hazir('ruzgar', .25)) return; const t = ctx.currentTime;
      gurultu_(ana, t, { buf: koyuGurultu, tip: 'bandpass', fr: 380, frBitis: 920, q: .9, tepe: .45, a: .08, sure: .65, hiz: .85 });
    },
    // Seviye atlama: tok pirinç çan akoru.
    seviye() {
      if (!hazir('seviye', .4)) return; const t = ctx.currentTime;
      [440, 554, 659].forEach((fr, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(fr, t + i * .09);
        zarf(g, t + i * .09, .01, .22, .65);
        o.connect(g); g.connect(ana); o.start(t + i * .09); o.stop(t + i * .09 + .7);
      });
    },
    // Gemi seyir & dönüş ahşap güverte/gövde gıcırtısı (ortamGain'e bağlı, hareket ettikçe hafif hafif gelir!)
    gemiGicirti(hizOran = .5, donusOran = 0) {
      const aralik = donusOran > .15 ? r(2.0, 3.6) : r(3.0, 5.4);
      if (hizOran < .12 || !hazir('gicirti', aralik)) return;
      const t = ctx.currentTime;
      const siddet = Math.min(1, .30 + hizOran * .46 + donusOran * .45);
      const sure = r(.42, .85);
      const tabanFr = r(92, 155);
      const hedef = ortamGain || ana;
      // 1) Düşük-orta meşe güverte/gövde esneme rezonansı
      const k1 = ctx.createBufferSource(); k1.buffer = koyuGurultu; k1.playbackRate.value = r(.52, .82);
      const bp1 = ctx.createBiquadFilter(); bp1.type = 'bandpass'; bp1.Q.value = r(9, 15);
      bp1.frequency.setValueAtTime(tabanFr, t);
      bp1.frequency.exponentialRampToValueAtTime(tabanFr * r(.68, 1.38), t + sure * .55);
      bp1.frequency.exponentialRampToValueAtTime(tabanFr * r(.75, 1.1), t + sure);
      const g1 = ctx.createGain();
      zarf(g1, t, sure * .28, .16 * siddet, sure);
      k1.connect(bp1); bp1.connect(g1); g1.connect(hedef);
      k1.start(t, Math.random() * 1.5); k1.stop(t + sure + .08);

      // 2) Üst ahşap kalas & halat gerilme gıcırtısı
      const k2 = ctx.createBufferSource(); k2.buffer = gurultu; k2.playbackRate.value = r(.4, .7);
      const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.Q.value = r(14, 22);
      const ustFr = tabanFr * r(2.6, 3.5);
      bp2.frequency.setValueAtTime(ustFr, t + .04);
      bp2.frequency.exponentialRampToValueAtTime(ustFr * r(.72, 1.24), t + sure * .85);
      const g2 = ctx.createGain();
      zarf(g2, t + .04, sure * .22, .058 * siddet, sure * .85);
      k2.connect(bp2); bp2.connect(g2); g2.connect(hedef);
      k2.start(t + .04, Math.random() * 1.5); k2.stop(t + sure + .08);
    },
    // Kale gemisi doğuşu / takviye sesi: derin deniz kabarması + savaş borusu / kale çanı rezonansı.
    npcDogus(s = 1, buyuk = false) {
      if (s < .06 || !hazir('npcDogus', .24)) return;
      const t = ctx.currentTime, z = zincir(Math.max(.35, s), { yankiPay: .85 });
      // 1) Dalga yarılması & su kabarması
      gurultu_(z, t, { buf: koyuGurultu, fr: 480, frBitis: 160, q: .8, tepe: .65, a: .04, sure: .9, hiz: .72 });
      yumruk(z, t + .04, { fr: buyuk ? 68 : 88, frBitis: 32, tepe: buyuk ? .85 : .55, sure: .18 });
      // 2) Derin pirinç savaş borusu / kale alarm akoru
      const notalar = buyuk ? [146.8, 220, 293.6] : [196, 293.6];
      notalar.forEach((fr, i) => {
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = i === 0 ? 'sawtooth' : 'triangle';
        o.frequency.setValueAtTime(fr * .97, t + .06);
        o.frequency.exponentialRampToValueAtTime(fr, t + .32);
        f.type = 'lowpass'; f.frequency.setValueAtTime(buyuk ? 620 : 880, t + .06);
        zarf(g, t + .06, .09, (buyuk ? .24 : .16) / (i + 1), buyuk ? 1.55 : 1.05);
        o.connect(f); f.connect(g); g.connect(z);
        o.start(t + .06); o.stop(t + (buyuk ? 1.68 : 1.18));
      });
    },
    // 2-B Batan gemi: dev cephanelik infilakı + enkaz parçalanması + derinden yankılanan ağır pirinç batış çanı!
    batma(s = 1) {
      if (!hazir('batma', .3)) return; const t = ctx.currentTime, z = zincir(s, { yankiPay: .95, sert: true });
      // 1) Dev cephanelik çift şok dalgası & göğüs vuruşu
      darbe(z, t, { hiz: .44, tepe: 1.55, fr: 1600 });
      darbe(z, t + .14, { hiz: .58, tepe: 1.15, fr: 1200 });
      yumruk(z, t, { fr: 58, frBitis: 20, tepe: 1.45, sure: .22 });
      // 2) Uzun, ağır gök gürültülü patlama gövdesi
      gurultu_(z, t, { buf: koyuGurultu, fr: 720, frBitis: 36, q: .45, tepe: 1.65, a: .008, sure: 3.6, hiz: .28 });
      gurultu_(z, t + .08, { buf: koyuGurultu, fr: 190, frBitis: 28, q: .65, tepe: 1.45, a: .025, sure: 3.9, hiz: .22 });
      // 3) Kırılan direk & savrulan tahta kıymıkları
      citirti(z, t + .06, 28, 1.35, { fr: 1400, q: 2.0, tepe: .38, sure: .04 });
      for (let i = 0; i < 3; i++) gurultu_(z, t + .55 + i * .48, { tip: 'bandpass', fr: r(210, 340), frBitis: r(120, 180), q: 8, tepe: .24, a: .12, sure: .75 });
      // 4) Ağır pirinç gemi batış çanı (3 armonikli derin tını + deniz yankısı)
      const canZ = zincir(Math.max(.45, s), { yankiPay: .85 });
      [196, 392, 588].forEach((fr, idx) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = idx === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(fr, t + .24);
        o.frequency.exponentialRampToValueAtTime(fr * .985, t + 2.6);
        zarf(g, t + .24, .012, .22 / (idx + 1), 2.5 - idx * .35);
        o.connect(g); g.connect(canZ); o.start(t + .24); o.stop(t + 2.65);
      });
    },
    // Donmuş Kuzey Fiyordu & Boss Çıkışı — Gerilim Yükselten Çift Tunç Kale Çanı + Demir Tokmak + Derin Kuzey Savaş Borusu!
    saatKulesiCani(adet = 5) {
      if (!hazir('saat_can', 1.2)) return;
      const vurus = Math.max(1, Math.min(8, Math.round(Number(adet) || 5)));
      const t = ctx.currentTime;
      const canZ = zincir(0.98, { yankiPay: 1.05, bozuk: true });
      const parlakZ = zincir(0.95, { yankiPay: 0.82 });

      // Çift kule çanı dramatik alarm dizisi (D3 → A2 → D3 → F3 → Dev Çift Çan Finali D2+D3!)
      const ezgi5 = [146.83, 110.0, 146.83, 174.61, 146.83];
      const ezgi3 = [146.83, 110.0, 146.83];
      const tabanDizi = vurus <= 3 ? ezgi3 : ezgi5;

      // Gerçek dökme tunç katedral/kale çanı minör-üçlü inharmonik kısmi oranları (organik vuruşlu titreşim!)
      const kismiler = [
        { oran: 0.5,   vol: 0.24, sure: 3.1, tip: 'triangle' }, // Derin alt uğultu (Hum)
        { oran: 1.0,   vol: 0.32, sure: 2.7, tip: 'triangle' }, // Ana vuruş tonu (Prime)
        { oran: 1.189, vol: 0.21, sure: 2.25, tip: 'sine' },    // Tunç minör 3'lü (Tierce — gerçek çan karakteri!)
        { oran: 1.498, vol: 0.15, sure: 1.85, tip: 'sine' },    // Beşli (Quint)
        { oran: 2.0,   vol: 0.17, sure: 1.65, tip: 'sine' },    // Üst oktav (Nominal A)
        { oran: 2.007, vol: 0.13, sure: 1.58, tip: 'sine' },    // İkiz oktav (doğal tunç dalgalanması / beating!)
        { oran: 2.99,  vol: 0.085, sure: 0.95, tip: 'sine' },   // Keskin buzlu üst tını
        { oran: 4.14,  vol: 0.055, sure: 0.52, tip: 'sine' }    // İlk metalik parlama
      ];

      let gecikme = 0;
      for (let v = 0; v < vurus; v++) {
        const sonMu = v === vurus - 1;
        const t0 = t + gecikme;
        // Her vuruşta hafif hızlanan ve şiddeti büyüyen gerilim ritmi!
        gecikme += Math.max(0.66, 0.90 - v * 0.055);
        const temelFr = tabanDizi[v % tabanDizi.length];
        const siddet = (0.86 + (v / Math.max(1, vurus - 1)) * 0.28) * (sonMu ? 1.16 : 1.0);

        // 1) Ağır dövme demir tokmak darbesi (tok göğüs basıncı + metalik çınlama!)
        darbe(canZ, t0, { hiz: sonMu ? 0.62 : 0.76, tepe: 0.72 * siddet, fr: 2600 });
        yumruk(canZ, t0, { fr: sonMu ? 62 : 76, frBitis: 26, tepe: 0.78 * siddet, sure: 0.15 });
        gurultu_(parlakZ, t0, { tip: 'bandpass', fr: sonMu ? 1820 : 1620, frBitis: 920, q: 6.5, tepe: 0.42 * siddet, a: 0.0008, sure: 0.085 });
        gurultu_(parlakZ, t0 + 0.004, { tip: 'bandpass', fr: 3180, frBitis: 1950, q: 8.0, tepe: 0.26 * siddet, a: 0.0006, sure: 0.055 });

        // 2) Dökme tunç çan rezonansı
        const uzatma = sonMu ? 1.42 : 1.0;
        kismiler.forEach((p, idx) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = p.tip;
          const fr = temelFr * p.oran;
          o.frequency.setValueAtTime(fr * 1.006, t0);
          o.frequency.exponentialRampToValueAtTime(fr * 0.994, t0 + p.sure * uzatma);
          zarf(g, t0, idx < 2 ? 0.008 : 0.003, p.vol * siddet, p.sure * uzatma);
          o.connect(g); g.connect(idx >= 5 ? parlakZ : canZ);
          o.start(t0); o.stop(t0 + p.sure * uzatma + 0.06);
        });

        // Final vuruşta ikinci dev bas çan (D2 = 73.42 Hz + A3 = 220 Hz) aynı anda yankılanır!
        if (sonMu && vurus >= 3) {
          [73.42, 220.0, 261.63].forEach((ekFr, eIdx) => {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = eIdx === 0 ? 'triangle' : 'sine';
            o.frequency.setValueAtTime(ekFr, t0 + 0.01);
            o.frequency.exponentialRampToValueAtTime(ekFr * 0.992, t0 + 3.6);
            zarf(g, t0 + 0.01, 0.018, (0.24 / (eIdx + 1)) * siddet, 3.5 - eIdx * 0.45);
            o.connect(g); g.connect(canZ);
            o.start(t0 + 0.01); o.stop(t0 + 3.68);
          });
        }
      }

      // 3) Alttan kabaran ürpertici Kuzey Savaş Borusu (War-Horn) & buz fiyordu uğultusu!
      const toplamSure = Math.max(2.2, gecikme + 1.85);
      [73.42, 110.0, 146.83].forEach((hFr, hIdx) => {
        if (vurus < 3 && hIdx === 1) return;
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = hIdx === 0 ? 'sawtooth' : 'triangle';
        o.frequency.setValueAtTime(hFr * 0.975, t + 0.05);
        o.frequency.exponentialRampToValueAtTime(hFr, t + 0.55);
        o.frequency.exponentialRampToValueAtTime(hFr * 0.988, t + toplamSure);
        f.type = 'lowpass';
        f.Q.value = 1.6;
        f.frequency.setValueAtTime(140, t + 0.05);
        f.frequency.exponentialRampToValueAtTime(560, t + toplamSure * 0.58);
        f.frequency.exponentialRampToValueAtTime(175, t + toplamSure);
        zarf(g, t + 0.05, Math.min(1.1, toplamSure * 0.42), (vurus >= 4 ? 0.19 : 0.13) / (hIdx + 1), toplamSure);
        o.connect(f); f.connect(g); g.connect(canZ);
        o.start(t + 0.05); o.stop(t + toplamSure + 0.08);
      });
      gurultu_(canZ, t + 0.08, { buf: koyuGurultu, tip: 'bandpass', fr: 310, frBitis: 640, q: 1.9, tepe: 0.24, a: 0.45, sure: toplamSure * 0.85, hiz: 0.52 });
    },
    // Donmuş Kuzey Fiyordu — Tipi Rüzgâr Uğultusu
    tipiRuzgar() {
      if (!hazir('tipi_ruzgar', 2.0)) return;
      const t = ctx.currentTime, z = zincir(0.75, { yankiPay: 0.7 });
      gurultu_(z, t, { buf: koyuGurultu, tip: 'bandpass', fr: 520, frBitis: 240, q: 2.2, tepe: 0.55, a: 0.35, sure: 2.4, hiz: 0.45 });
    }
  };
}
