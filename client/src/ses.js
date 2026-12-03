// Sinematik savaş sesi motoru: ses dosyası yok, Web Audio ile fiziksel patlama dalgası + koyu kahverengi gürültü + açık deniz gök gürültüsü yankısı sentezlenir.
// Çizgi film / sentetik "sine sweep" tonları yok; göğüste hissedilen gerçek top basıncı ve tok barut şoku üretir. M tuşu açar/kapatır.
export function sesKur() {
  let ctx = null, ana = null, yanki = null, acik = true, gurultu = null, koyuGurultu = null, sokDalga = null, doygun = null, sertDoygun = null;
  const son = new Map();

  function baslat() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    // Sadece zirveyi tutan yumuşak limiter (patlama yumruğunu ezmeden korur).
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -6; comp.knee.value = 10; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .18;
    ana = ctx.createGain(); ana.gain.value = acik ? .92 : 0; ana.connect(comp); comp.connect(ctx.destination);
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
    const yg = ctx.createGain(); yg.gain.value = .72; yanki.connect(yg); yg.connect(ana);

    // 5. Doygunluk eğrileri (yumuşak sıcak + sert barut şoku)
    doygun = new Float32Array(1024);
    sertDoygun = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = i / 511.5 - 1;
      doygun[i] = Math.tanh(x * 2.8) / Math.tanh(2.8);
      sertDoygun[i] = Math.tanh((x + .12 * x * x) * 5.2);
    }
    denizUgultusu();
  }
  ['pointerdown', 'keydown'].forEach(o => addEventListener(o, baslat, { passive: true }));

  // Ses zinciri: kaynak → [doygunluk] → uzaklık filtresi → kazanç → ana + yankı
  function zincir(s, { yankiPay = .45, bozuk = false, sert = false } = {}) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380 + 10500 * s * s; // uzak ses boğuklaşır
    const g = ctx.createGain(); g.gain.value = .22 + .78 * s;
    let giris = f;
    if (bozuk || sert) { const w = ctx.createWaveShaper(); w.curve = sert ? sertDoygun : doygun; w.oversample = '2x'; w.connect(f); giris = w; }
    f.connect(g); g.connect(ana);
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

  // Arka plan: derin açık deniz uğultusu.
  function denizUgultusu() {
    const k = ctx.createBufferSource(); k.buffer = koyuGurultu; k.loop = true; k.playbackRate.value = .65;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
    const g = ctx.createGain(); g.gain.value = .075;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .08; lg.gain.value = .04; lfo.connect(lg); lg.connect(g.gain);
    k.connect(f); f.connect(g); g.connect(ana); k.start(); lfo.start();
  }

  return {
    get acik() { return acik; },
    ac(v) { acik = v; if (ana) ana.gain.value = v ? .92 : 0; },
    // Sinematik donanma topu: fiziksel şok cephesi + demir namlu yumruğu + ağır kahverengi gök gürültüsü + ahşap geri tepme + deniz yankısı.
    top(s = 1, agir = false) {
      if (s < .04 || !hazir('top', agir ? .04 : .055)) return;
      const t = ctx.currentTime + r(0, .01);
      const z = zincir(s, { yankiPay: agir ? .85 : .65, sert: true });
      const k = agir ? 1.25 : 1;
      // 1) Şok dalgası darbesi (namludan çıkan ilk patlama kütlesi)
      darbe(z, t, { hiz: agir ? r(.62, .74) : r(.82, 1.02), tepe: 1.25 * k, fr: agir ? 1600 : 2100 });
      // 2) Kısa göğüs vuruşu (110 ms, sentetik kuyruk yok)
      yumruk(z, t, { fr: agir ? r(72, 84) : r(88, 104), frBitis: agir ? 26 : 32, tepe: 1.05 * k, sure: agir ? .14 : .10 });
      // 3) Kuru barut çatlaması (çok kısa, hışırtı bırakmadan)
      gurultu_(z, t, { tip: 'bandpass', fr: r(950, 1450), q: .9, tepe: .85 * k, a: .0008, sure: .048 });
      // 4) Ana top gürlemesi (koyu kahverengi gürültü — film patlaması gövdesi)
      gurultu_(z, t + .004, { buf: koyuGurultu, fr: agir ? r(420, 560) : r(520, 680), frBitis: 58, q: .5, tepe: 1.35 * k, a: .006, sure: agir ? r(1.35, 1.75) : r(.95, 1.3), hiz: agir ? r(.38, .48) : r(.5, .64) });
      // 5) Alt bas hava basıncı dalgası (kaotik sub-bas, denizde yuvarlanan gürleme)
      gurultu_(z, t + .018, { buf: koyuGurultu, fr: agir ? 130 : 165, frBitis: 38, q: .7, tepe: 1.2 * k, a: .015, sure: agir ? 2.1 : 1.55, hiz: agir ? .28 : .35 });
      // 6) Yakındaki geminin ahşap güverte geri tepmesi
      if (s > .75) gurultu_(z, t + .03, { buf: koyuGurultu, tip: 'bandpass', fr: r(180, 260), q: 2.4, tepe: .42 * k, a: .005, sure: .18 });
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
    // Kritik: cephanelik patlaması gibi devasa basınç dalgası + uzun gök gürültüsü + yağan enkaz.
    kritik() {
      if (!hazir('kritik', .2)) return; const t = ctx.currentTime, z = zincir(1, { yankiPay: .95, sert: true });
      darbe(z, t, { hiz: .55, tepe: 1.4, fr: 1700 });
      yumruk(z, t, { fr: 68, frBitis: 24, tepe: 1.25, sure: .16 });
      gurultu_(z, t, { buf: koyuGurultu, fr: 950, frBitis: 52, q: .45, tepe: 1.45, a: .004, sure: 2.3, hiz: .42 });
      gurultu_(z, t + .06, { buf: koyuGurultu, fr: 180, frBitis: 32, q: .7, tepe: 1.35, a: .03, sure: 2.8, hiz: .26 });
      citirti(z, t + .12, 28, 1.2, { fr: 1350, q: 2, tepe: .26, sure: .04 });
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
    // Yeni ganimet düşme / altın toplama sesi: yumuşak pirinç/sandık açılma tınısı.
    ganimet() {
      if (!hazir('ganimet', .12)) return; const t = ctx.currentTime;
      gurultu_(ana, t, { tip: 'bandpass', fr: 1900, q: 4, tepe: .2, a: .002, sure: .09 });
      gurultu_(ana, t + .07, { tip: 'bandpass', fr: 2600, q: 5, tepe: .22, a: .002, sure: .14 });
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
    // Gemi seyir & dönüş ahşap gıcırtısı: sıcak meşe gövde & halat esneme sesi (0 ses dosyası, hafif, organik aralıklarla).
    gemiGicirti(hizOran = .5, donusOran = 0) {
      const aralik = donusOran > .15 ? r(2.6, 4.4) : r(4.0, 7.2);
      if (hizOran < .18 || !hazir('gicirti', aralik)) return;
      const t = ctx.currentTime;
      const siddet = Math.min(1, .28 + hizOran * .42 + donusOran * .45);
      const sure = r(.42, .88);
      const tabanFr = r(105, 165);
      // 1) Düşük-orta meşe gövde esneme rezonansı (ağır ahşap iniltisi)
      const k1 = ctx.createBufferSource(); k1.buffer = koyuGurultu; k1.playbackRate.value = r(.55, .85);
      const bp1 = ctx.createBiquadFilter(); bp1.type = 'bandpass'; bp1.Q.value = r(9, 15);
      bp1.frequency.setValueAtTime(tabanFr, t);
      bp1.frequency.exponentialRampToValueAtTime(tabanFr * r(.68, 1.38), t + sure * .55);
      bp1.frequency.exponentialRampToValueAtTime(tabanFr * r(.75, 1.1), t + sure);
      const g1 = ctx.createGain();
      zarf(g1, t, sure * .28, .13 * siddet, sure);
      k1.connect(bp1); bp1.connect(g1); g1.connect(ana);
      k1.start(t, Math.random() * 1.5); k1.stop(t + sure + .08);

      // 2) Üst ahşap kalas & halat sürtünme tınısı (gerçekçi ince gıcırtı)
      const k2 = ctx.createBufferSource(); k2.buffer = gurultu; k2.playbackRate.value = r(.4, .7);
      const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.Q.value = r(14, 22);
      const ustFr = tabanFr * r(2.7, 3.6);
      bp2.frequency.setValueAtTime(ustFr, t + .04);
      bp2.frequency.exponentialRampToValueAtTime(ustFr * r(.72, 1.24), t + sure * .85);
      const g2 = ctx.createGain();
      zarf(g2, t + .04, sure * .22, .048 * siddet, sure * .85);
      k2.connect(bp2); bp2.connect(g2); g2.connect(ana);
      k2.start(t + .04, Math.random() * 1.5); k2.stop(t + sure + .08);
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
    }
  };
}
