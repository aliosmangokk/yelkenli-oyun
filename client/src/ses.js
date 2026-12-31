import { hazirlikIzle } from './hazirlik.js';
import { grafikAyarAl } from './render/grafikProfil.js';
// Sinematik savaş & gerçek korsan foley sesi motoru: top/patlama fiziği + gerçek kayıt demir sandık mandalı, deri kese & dökme altın sikke ve tunç çan kayıtları.
// Çizgi film / sentetik melodi tonları yok. M tuşu veya Ayarlar paneli açar/kapatır.
const hazineSandikUrl = new URL('./assets/ses/hazine_sandik.mp3', import.meta.url).href;
const kaleCaniUrl = new URL('./assets/ses/kale_cani.mp3', import.meta.url).href;
const satinalSikkeUrl = new URL('./assets/ses/satinal_sikke.mp3', import.meta.url).href;
const gorevTamamUrl = new URL('./assets/ses/gorev_tamam.ogg', import.meta.url).href;
const demirciYukseltUrl = new URL('./assets/ses/demirci_yukselt.ogg', import.meta.url).href;
const sarapnelUcusUrl = new URL('./assets/ses/sarapnel_ucus.wav', import.meta.url).href;
const sarapnelSaplanmaUrl = new URL('./assets/ses/sarapnel_saplanma.wav', import.meta.url).href;
// Havai Fişek Güllesi: üç küçük vuruş, renkli büyük patlama, gemiyi batıran patlama
const havaiUrl = [new URL('./assets/ses/havai_vurus_1.ogg', import.meta.url), new URL('./assets/ses/havai_vurus_2.ogg', import.meta.url), new URL('./assets/ses/havai_vurus_3.ogg', import.meta.url),
  new URL('./assets/ses/havai_patlama.ogg', import.meta.url), new URL('./assets/ses/havai_batis.ogg', import.meta.url)].map(u => u.href);

export function sesKur() {
  let ctx = null, ana = null, efektGain = null, ortamGain = null, yanki = null, acik = true, gurultu = null, koyuGurultu = null, sokDalga = null, doygun = null, sertDoygun = null;
  let hazineHam = null, kaleCaniHam = null, satinalHam = null, demirciHam = null, hazineBuf = null, kaleCaniBuf = null, satinalBuf = null, demirciBuf = null;
  hazirlikIzle('ses', fetch(hazineSandikUrl)).then(r => r.ok ? r.arrayBuffer() : null).then(b => { hazineHam = b; if (ctx && b && !hazineBuf) ctx.decodeAudioData(b.slice(0)).then(d => { hazineBuf = d; hazineHam = null; }).catch(() => {}); }).catch(() => {});
  hazirlikIzle('ses', fetch(kaleCaniUrl)).then(r => r.ok ? r.arrayBuffer() : null).then(b => { kaleCaniHam = b; if (ctx && b && !kaleCaniBuf) ctx.decodeAudioData(b.slice(0)).then(d => { kaleCaniBuf = d; kaleCaniHam = null; }).catch(() => {}); }).catch(() => {});
  hazirlikIzle('ses', fetch(satinalSikkeUrl)).then(r => r.ok ? r.arrayBuffer() : null).then(b => { satinalHam = b; if (ctx && b && !satinalBuf) ctx.decodeAudioData(b.slice(0)).then(d => { satinalBuf = d; satinalHam = null; }).catch(() => {}); }).catch(() => {});
  let gorevHam = null, gorevBuf = null;
  hazirlikIzle('ses', fetch(gorevTamamUrl)).then(r => r.ok ? r.arrayBuffer() : null).then(b => { gorevHam = b; if (ctx && b && !gorevBuf) ctx.decodeAudioData(b.slice(0)).then(d => { gorevBuf = d; gorevHam = null; }).catch(() => {}); }).catch(() => {});
  hazirlikIzle('ses', fetch(demirciYukseltUrl)).then(r => r.ok ? r.arrayBuffer() : null).then(b => { demirciHam = b; if (ctx && b && !demirciBuf) ctx.decodeAudioData(b.slice(0)).then(d => { demirciBuf = d; demirciHam = null; }).catch(() => {}); }).catch(() => {});
  let sarapnelHam = null, sarapnelBuf = null; // [uçuş, saplanma]
  const sarapnelCoz = () => Promise.all(sarapnelHam.map(b => ctx.decodeAudioData(b.slice(0)))).then(d => { sarapnelBuf = d; sarapnelHam = null; }).catch(() => {});
  Promise.all([sarapnelUcusUrl, sarapnelSaplanmaUrl].map(u => hazirlikIzle('ses', fetch(u)).then(r => r.ok ? r.arrayBuffer() : Promise.reject()))).then(b => { sarapnelHam = b; if (ctx && !sarapnelBuf) sarapnelCoz(); }).catch(() => {});
  let havaiHam = null, havaiBuf = null;
  const havaiCoz = () => Promise.all(havaiHam.map(b => ctx.decodeAudioData(b.slice(0)))).then(d => { havaiBuf = d; havaiHam = null; }).catch(() => {});
  Promise.all(havaiUrl.map(u => hazirlikIzle('ses', fetch(u)).then(r => r.ok ? r.arrayBuffer() : Promise.reject()))).then(b => { havaiHam = b; if (ctx && !havaiBuf) havaiCoz(); }).catch(() => {});
  const HAVA_AD = ['', 'havai1', 'havai2', 'havai3'], HAVA_SURE = [0, .4, 1.3, 1.9], HAVA_KAZANC = [0, .62, 1.05, 1.3];
  let anaSeviye = 0.92, efektSeviye = 1.0, ortamSeviye = 0;
  try {
    const kayit = JSON.parse(localStorage.getItem('yelkenli_ses_v1') || 'null');
    if (kayit && typeof kayit === 'object') {
      if (typeof kayit.acik === 'boolean') acik = kayit.acik;
      if (typeof kayit.ana === 'number') anaSeviye = Math.max(0, Math.min(1, kayit.ana));
      if (typeof kayit.efekt === 'number') efektSeviye = Math.max(0, Math.min(1, kayit.efekt));
      ortamSeviye = 0; // Arka plan ambiyans sesi kapalı
    }
  } catch {}
  const sesKaydet = () => {
    try { localStorage.setItem('yelkenli_ses_v1', JSON.stringify({ acik, ana: anaSeviye, efekt: efektSeviye, ortam: ortamSeviye })); } catch {}
  };
  const durumSenkron = () => {
    if (!ctx) return;
    const durmali = (typeof document !== 'undefined' && document.hidden) || !acik;
    if (durmali && ctx.state === 'running') ctx.suspend().catch(() => {});
    else if (!durmali && ctx.state === 'suspended') ctx.resume().catch(() => {});
  };
  const kazancUygula = () => {
    if (ana) ana.gain.value = acik ? anaSeviye : 0;
    if (efektGain) efektGain.gain.value = efektSeviye;
    if (ortamGain) ortamGain.gain.value = 0; // Arka plan deniz uğultusu kapalı (yalnızca savaş/arayüz efektleri)
    durumSenkron();
  };
  const son = new Map();
  let calinan = 0; // çalan ses sayısı: düğmenin kendi sesi var mı buradan anlaşılır

  function baslat() {
    if (ctx) { durumSenkron(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    // Sadece zirveyi tutan yumuşak limiter (patlama yumruğunu ezmeden korur).
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -6; comp.knee.value = 10; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .18;
    ana = ctx.createGain(); ana.gain.value = acik ? anaSeviye : 0; ana.connect(comp); comp.connect(ctx.destination);
    efektGain = ctx.createGain(); efektGain.gain.value = efektSeviye; efektGain.connect(ana);
    ortamGain = ctx.createGain(); ortamGain.gain.value = 0; ortamGain.connect(ana);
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

    // 5. Doygunluk eğrileri (yumuşak sıcak + sert barut şoku — 1025 tekil uzunluk ile x=0 tam 0.0, TailTime=0)
    doygun = new Float32Array(1025);
    sertDoygun = new Float32Array(1025);
    for (let i = 0; i < 1025; i++) {
      const x = i / 512 - 1;
      doygun[i] = Math.tanh(x * 2.8) / Math.tanh(2.8);
      sertDoygun[i] = Math.tanh((x + .12 * x * x) * 5.2);
    }
    doygun[512] = 0;
    sertDoygun[512] = 0;
    if (hazineHam && !hazineBuf) ctx.decodeAudioData(hazineHam.slice(0)).then(d => { hazineBuf = d; hazineHam = null; }).catch(() => {});
    if (kaleCaniHam && !kaleCaniBuf) ctx.decodeAudioData(kaleCaniHam.slice(0)).then(d => { kaleCaniBuf = d; kaleCaniHam = null; }).catch(() => {});
    if (satinalHam && !satinalBuf) ctx.decodeAudioData(satinalHam.slice(0)).then(d => { satinalBuf = d; satinalHam = null; }).catch(() => {});
    if (demirciHam && !demirciBuf) ctx.decodeAudioData(demirciHam.slice(0)).then(d => { demirciBuf = d; demirciHam = null; }).catch(() => {});
    if (sarapnelHam && !sarapnelBuf) sarapnelCoz();
    if (havaiHam && !havaiBuf) havaiCoz();
    if (gorevHam && !gorevBuf) ctx.decodeAudioData(gorevHam.slice(0)).then(d => { gorevBuf = d; gorevHam = null; }).catch(() => {});
    durumSenkron();
    if (ctx.state === 'running') girdiDinleyiciTemizle();
    else ctx.addEventListener?.('statechange', () => { if (ctx?.state === 'running') girdiDinleyiciTemizle(); });
    // Arka plan deniz uğultusu kullanıcı talebiyle devre dışı bırakıldı.
  }
  const GIRDI_OLAYLARI = ['pointerdown', 'keydown', 'click'];
  let girdiBagli = true;
  function girdiDinleyiciTemizle() {
    if (!girdiBagli) return;
    girdiBagli = false;
    GIRDI_OLAYLARI.forEach(o => removeEventListener(o, baslat));
  }
  GIRDI_OLAYLARI.forEach(o => addEventListener(o, baslat, { passive: true }));
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', durumSenkron);

  // Ses zinciri: kaynak → [doygunluk] → uzaklık filtresi → kazanç → ana + yankı
  function zincir(s, { yankiPay = .45, bozuk = false, sert = false, omur = 5.5 } = {}) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380 + 10500 * s * s; // uzak ses boğuklaşır
    const g = ctx.createGain(); g.gain.value = .22 + .78 * s;
    let w = null;
    let giris = f;
    if (bozuk || sert) { w = ctx.createWaveShaper(); w.curve = sert ? sertDoygun : doygun; w.oversample = 'none'; w.connect(f); giris = w; }
    f.connect(g); g.connect(efektGain);
    const ys = ctx.createGain(); ys.gain.value = yankiPay * (1.25 - .45 * s); g.connect(ys); ys.connect(yanki);
    setTimeout(() => {
      try { w?.disconnect(); f.disconnect(); g.disconnect(); ys.disconnect(); } catch {}
    }, Math.max(2500, Math.round(omur * 1000)));
    return giris;
  }
  const r = (a, b) => a + Math.random() * (b - a);
  function hazir(ad, aralik) { if ((typeof document !== 'undefined' && document.hidden) || !ctx || !acik) return false; if (ctx.state === 'suspended') ctx.resume().catch(() => {}); const t = ctx.currentTime; if (t - (son.get(ad) || -1) < aralik) return false; son.set(ad, t); calinan++; return true; }
  // V4.4: Oyuncu öncelikli polifoni yöneticisi (50 gemili savaşta ses çatlamasını ve DSP düğüm taşmasını önler!)
  const MAX_SAVAS_SES = 18;
  const OYUNCU_REZERV = 4;
  const sesYuvalar = new Float64Array(MAX_SAVAS_SES);
  function sesYuvaAl(sure, s = 1, oncelik = false) {
    if (!ctx) return false;
    const t = ctx.currentTime;
    let aktif = 0, bosIdx = -1, enEskiIdx = 0, enEskiT = Infinity;
    for (let i = 0; i < MAX_SAVAS_SES; i++) {
      const bitis = sesYuvalar[i];
      if (bitis > t) {
        aktif++;
        if (bitis < enEskiT) { enEskiT = bitis; enEskiIdx = i; }
      } else if (bosIdx < 0) {
        bosIdx = i;
      }
    }
    if (!grafikAyarAl().sesPolifoni) {
      sesYuvalar[bosIdx >= 0 ? bosIdx : enEskiIdx] = t + sure;
      return true;
    }
    const tamOncelik = oncelik || s >= 0.96;
    if (!tamOncelik) {
      if (aktif >= MAX_SAVAS_SES - OYUNCU_REZERV) return false;
      if (aktif >= 8 && s < 0.28) return false;
    }
    if (bosIdx >= 0) { sesYuvalar[bosIdx] = t + sure; return true; }
    if (tamOncelik) { sesYuvalar[enEskiIdx] = t + sure; return true; }
    return false;
  }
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

  const api = {
    get acik() { return acik; },
    get ayarlar() { return { acik, ana: anaSeviye, efekt: efektSeviye, ortam: ortamSeviye }; },
    get aktifSesSayisi() {
      if (!ctx) return 0;
      const t = ctx.currentTime;
      let n = 0;
      for (let i = 0; i < MAX_SAVAS_SES; i++) if (sesYuvalar[i] > t) n++;
      return n;
    },
    // Ortak tek AudioContext paylaşımı (Amazon atmosferi & Kaptan Kart foley ayrı AudioContext açmaz!)
    get calinan() { return calinan; },
    // Üst menü düğmelerinin "puk" sesi: kendi sesi olmayan bütün düğmeler bunu çalar
    puk() { this.tik(); this.esyaSec('panel'); },
    baglamAl() { calinan++; if (!ctx) baslat(); return ctx ? { ctx, hedef: ana } : null; },
    // Boss müziği gibi uzun parçalar için ortak ses bağlamı (efekt kazancına bağlanır, ses ayarlarına uyar)
    muzikBaglam() { if (!ctx) baslat(); return ctx ? { ctx, hedef: efektGain, yanki, gurultu, koyuGurultu } : null; },
    ac(v) { acik = !!v; if (acik) baslat(); kazancUygula(); sesKaydet(); },
    seviyeAyarla({ ana: a, efekt: e, ortam: o } = {}) {
      if (typeof a === 'number') anaSeviye = Math.max(0, Math.min(1, a));
      if (typeof e === 'number') efektSeviye = Math.max(0, Math.min(1, e));
      if (typeof o === 'number') ortamSeviye = Math.max(0, Math.min(1, o));
      kazancUygula();
      sesKaydet();
    },
    // 💥 Şarapnel Topu: keskin metalik "tak-tak-tak" çelik sekme tınısı
    // Komşu gemiye sıçrayan parça: kalkis sn sonra havalanır, ucus sn süzülür ("fiuvvv"), tam çarptığı an gövdeye saplanır ("zınk")
    sarapnelUcus(s, kalkis, ucus, benim = false) {
      if (s < .04 || !sarapnelBuf || !hazir('sarapnelUcus', 0) || !sesYuvaAl(kalkis + ucus + .4, s, benim)) return;
      const t = ctx.currentTime + kalkis;
      const cal = (buf, tt, hiz, guc, bas, yankiPay) => {
        const k = ctx.createBufferSource(), g = ctx.createGain(); k.buffer = buf; k.playbackRate.value = hiz; g.gain.value = guc;
        k.connect(g); g.connect(zincir(s, { yankiPay })); k.start(tt, bas);
      };
      const [u, z] = sarapnelBuf, hiz = Math.min(1.4, Math.max(.9, u.duration / ucus)), fazla = u.duration / hiz - ucus; // ıslık çarpma anında biter
      cal(u, fazla < 0 ? t - fazla : t, hiz, .55, Math.max(0, fazla) * hiz, .2);
      cal(z, t + ucus, r(.87, 1.12), .75, 0, .37);
    },
    sarapnelTik(s = 1) {
      if (s < .04 || !hazir('sarapnel', .08) || !sesYuvaAl(0.28, s, true)) return;
      const t = ctx.currentTime;
      const z = zincir(s * .78, { yankiPay: .25, sert: false });
      for (let i = 0; i < 3; i++) {
        const dt0 = i * 0.055;
        gurultu_(z, t + dt0, { tip: 'bandpass', fr: 2600 + i * 480, q: 7.5, tepe: .48 - i * .08, a: .0008, sure: .042 });
        yumruk(z, t + dt0, { fr: 1450 + i * 240, frBitis: 780, tepe: .26, sure: .038 });
      }
    },
    // Sinematik donanma topu: göğüs vuran alt-bas namlu şoku + dökme demir namlu çınlaması + keskin barut çatlaması + denizde yuvarlanan gürleme + ahşap geri tepme.
    top(s = 1, agir = false, oncelik = false) {
      if (s < .04 || !hazir('top', agir ? .04 : .055) || !sesYuvaAl(0.55, s, oncelik)) return;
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
    sicrama(s = 1, oncelik = false) {
      if (s < .04 || !hazir('sicrama', .045) || !sesYuvaAl(0.30, s, oncelik)) return; const t = ctx.currentTime, z = zincir(s, { yankiPay: .25 });
      gurultu_(z, t, { buf: koyuGurultu, fr: r(520, 720), frBitis: 130, q: .7, tepe: .7, a: .005, sure: .38, hiz: .75 });
      yumruk(z, t, { fr: 82, frBitis: 38, tepe: .45, sure: .09 });
      gurultu_(z, t + .05, { tip: 'bandpass', fr: 1700, frBitis: 900, q: .7, tepe: .2, a: .03, sure: .75 });
    },
    // Gövdeye isabet: ağır ahşap parçalanması, derin darbe, kıymık patlaması.
    isabet(s = 1, oncelik = false) {
      if (!hazir('isabet', .045) || !sesYuvaAl(0.42, s, oncelik)) return; const t = ctx.currentTime, z = zincir(s, { yankiPay: .55, sert: true });
      darbe(z, t, { hiz: r(.78, .95), tepe: 1.0, fr: 1500 });
      yumruk(z, t, { fr: r(84, 98), frBitis: 30, tepe: .9, sure: .11 });
      gurultu_(z, t, { buf: koyuGurultu, fr: 780, frBitis: 95, q: .6, tepe: 1.15, a: .003, sure: .78, hiz: .58 });
      gurultu_(z, t + .01, { tip: 'bandpass', fr: r(420, 620), frBitis: 210, q: 2.2, tepe: .65, a: .002, sure: .28 }); // kırılan kalın kalas
      citirti(z, t + .02, 6, .40, { fr: 1550, q: 2.0, tepe: .42 });
    },
    // Havai Fişek Güllesi. tur 1: küçük vuruş · 2: renkli büyük patlama · 3: gemiyi batıran patlama
    // Kayıtların içindeki dört patlama, görüntüdeki sarı, yeşil, mavi ve kızıl patlamayla aynı andadır (render/yeniGulleEfekt.js havaiFinal); hız bu yüzden az oynar
    havai(tur, s = 1, oncelik = false) {
      if (!havaiBuf) { this.isabet(s, oncelik); return; }
      if (s < .04 || !hazir(HAVA_AD[tur] || 'havai', tur > 1 ? .25 : .045) || !sesYuvaAl(HAVA_SURE[tur], s, oncelik)) return;
      const k = ctx.createBufferSource(), g = ctx.createGain();
      k.buffer = havaiBuf[tur > 1 ? tur + 1 : Math.random() * 3 | 0]; k.playbackRate.value = tur > 1 ? r(.98, 1.03) : r(.92, 1.08);
      g.gain.value = HAVA_KAZANC[tur]; k.connect(g); g.connect(zincir(s, { yankiPay: tur > 1 ? .22 : .14 })); k.start();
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
      citirti(z, t + .09, 10, 1.05, { fr: 1450, q: 1.9, tepe: .42, sure: .045 });
    },
    // Asimetrik "TAK-TAK-TAK" Barut Flaş Patlağı: 25 ms kısa cooldown, keskin barut şaklaması + fiziksel N-dalgası darbesi + kıvılcım
    barutTak(b = 1, perde = 1, s = 1) {
      if (s < .04 || !hazir('barutTak', .025)) return;
      const t = ctx.currentTime, z = zincir(s, { yankiPay: .52, sert: true });
      const bK = Math.min(2.0, Math.max(.55, b));
      const pK = Math.min(1.5, Math.max(.7, perde));
      // 1) Keskin "TAK!" barut tutuşma şaklaması (flaş karesiyle 0 ms senkron)
      darbe(z, t, { hiz: r(.88, 1.15) * pK, tepe: .72 + bK * .34, fr: 2100 * pK });
      gurultu_(z, t, { tip: 'bandpass', fr: r(2300, 3100) * pK, frBitis: 540, q: 1.8, tepe: .58 + bK * .22, a: .001, sure: .058 + bK * .02 });
      // 2) Tok gövde + barut basıncı darbesi
      yumruk(z, t + .004, { fr: (96 * pK) / Math.sqrt(bK), frBitis: 24, tepe: .62 + bK * .34, sure: .13 + bK * .09 });
      gurultu_(z, t + .003, { buf: koyuGurultu, fr: 1350 * pK, frBitis: 75, q: .55, tepe: .52 + bK * .32, a: .003, sure: .28 + bK * .28, hiz: .58 });
      // 3) Kısa kıvılcım / sıcak barut çatırtısı (az düğüm, güçlü tını)
      citirti(z, t + .018, 4, .18 + bK * .06, { fr: 2200 * pK, q: 2.4, tepe: .30, sure: .032 });
    },
    // Belirgin, sıcak ve dokunsal barut / kor yanma cızırtısı (gerilim anı, direkt kritik sonrası kor ve batan enkaz için)
    barutCizirti(sure = .65, s = 1, siddet = 1) {
      if (s < .04 || !hazir('barutCizirti', .12)) return;
      const t = ctx.currentTime, z = zincir(s, { yankiPay: .22 });
      const S0 = Math.max(.26, Math.min(2.0, sure));
      const K = Math.max(.30, Math.min(1.45, siddet));
      // 1) Sıcak kara barut alev hışırtısı + kor gövdesi (patlama arasından net hissedilir!)
      gurultu_(z, t, { tip: 'bandpass', fr: r(2400, 3200), frBitis: 1450, q: 1.05, tepe: .28 * K, a: .022, sure: S0 });
      gurultu_(z, t + .012, { tip: 'highpass', fr: 3800, tepe: .15 * K, a: .028, sure: S0 * .94 });
      gurultu_(z, t + .008, { buf: koyuGurultu, tip: 'bandpass', fr: r(820, 1180), frBitis: 520, q: 1.4, tepe: .15 * K, a: .025, sure: S0 * .88 });
      // 2) Organik, canlı düzensiz barut / kor çıtırtıları (en fazla 18 düğümle yüksek dolgunluk — 0 ses/CPU tıkanması!)
      const adet = Math.min(18, Math.max(8, Math.round(S0 * 14)));
      let imlec = .008;
      for (let i = 0; i < adet; i++) {
        imlec += (S0 / adet) * r(.35, 1.55);
        if (imlec >= S0) break;
        const n = ctx.createBufferSource(); n.buffer = gurultu;
        const f = ctx.createBiquadFilter(); f.type = 'bandpass';
        f.frequency.value = r(2600, 6200); f.Q.value = r(2.0, 4.2);
        const g = ctx.createGain();
        const tepe = r(.22, .44) * K * (1 - (imlec / S0) * .45);
        const u = r(.012, .034);
        zarf(g, t + imlec, .0007, tepe, u);
        n.connect(f); f.connect(g); g.connect(z);
        n.start(t + imlec, r(0, 2.2)); n.stop(t + imlec + u + .02);
      }
    },
    // Dev Barut Deposu İnfilakı: 0 ms flaş şaklaması + çift sub-bas şok dalgası + açık deniz gök gürültüsü + kırılan direkler
    ambarPatlama(s = 1, buyuk = false) {
      if (s < .04 || !hazir('ambarPatlama', .08)) return;
      const t = ctx.currentTime, z = zincir(s, { yankiPay: .88, sert: true });
      const m = buyuk ? 1.18 : 1;
      // 1) İlk 0 ms kör edici flaş şaklaması + yırtılan ahşap güverte
      darbe(z, t, { hiz: .58, tepe: 1.55 * m, fr: 2200 });
      gurultu_(z, t, { tip: 'bandpass', fr: 2600, frBitis: 380, q: 1.2, tepe: .95 * m, a: .001, sure: .18 });
      // 2) Göğüs titreten çift sub-bas basınç dalgası (suda genişleyen şok halkasıyla senkron)
      yumruk(z, t + .006, { fr: 62, frBitis: 18, tepe: 1.42 * m, sure: .42 });
      yumruk(z, t + .028, { fr: 40, frBitis: 14, tepe: 1.18 * m, sure: .75 });
      // 3) Uzun yankılı kara barut gök gürültüsü
      gurultu_(z, t + .008, { buf: koyuGurultu, fr: 1650, frBitis: 44, q: .46, tepe: 1.48 * m, a: .004, sure: 2.5, hiz: .44 });
      gurultu_(z, t + .06, { buf: koyuGurultu, fr: 230, frBitis: 26, q: .72, tepe: 1.28 * m, a: .03, sure: 3.0, hiz: .26 });
      // 4) Parçalanan kalaslar + yağan yanan enkaz
      citirti(z, t + .04, 10, 1.05, { fr: 1550, q: 1.9, tepe: .46, sure: .05 });
      // 5) Suya düşen sıcak enkaz / kalas şapırtıları
      for (let i = 0; i < 5; i++) {
        gurultu_(z, t + .48 + i * r(.08, .16), { tip: 'bandpass', fr: r(480, 920), frBitis: 210, q: 1.8, tepe: .16, a: .006, sure: .18 });
      }
    },
    zincirGum(b = 1, perde = 1, s = 1) {
      this.barutTak(b, perde, s);
    },
    // Kalkana çarpan gülle: boğuk, sert darbe.
    kalkan() {
      if (!hazir('kalkan', .06)) return; const t = ctx.currentTime, z = zincir(1, { yankiPay: .35, bozuk: true });
      yumruk(z, t, { fr: 120, frBitis: 58, tepe: .55, sure: .1 });
      gurultu_(z, t, { buf: koyuGurultu, tip: 'bandpass', fr: 720, frBitis: 320, q: 1.6, tepe: .5, sure: .22 });
    },
    // Düşman fitili: barut çıtırtısı + hafif cızırtı (0.45 sn).
    fitil(s = 1) {
      if (s < .08 || !hazir('fitil', .1) || !sesYuvaAl(0.22, s, false)) return; const t = ctx.currentTime, z = zincir(s, { yankiPay: .15 });
      citirti(z, t, 22, .45, { fr: 3500, q: 1.5, tepe: .2, sure: .012 });
      gurultu_(z, t, { tip: 'highpass', fr: 4000, tepe: .05, a: .3, sure: .46 });
    },
    // Yeşim Nöbet: ortak salvodan 1,5 sn önce tek davul vuruşu (gergin deri + göğüs altı)
    npcDavul(s = 1) {
      if (s < .06 || !hazir('npcDavul', 1.2) || !sesYuvaAl(.7, s, false)) return; const t = ctx.currentTime, z = zincir(Math.max(.4, s), { yankiPay: .8 });
      yumruk(z, t, { fr: 96, frBitis: 40, tepe: 1.35, sure: .42 });
      gurultu_(z, t, { buf: koyuGurultu, tip: 'bandpass', fr: 260, frBitis: 110, q: 1.1, tepe: .55, sure: .3 });
    },
    // Uzak savaş borusu: Sis Kurtları saldırıya geçince, Kara Fener tuzağı kurulunca
    npcBoru(s = 1) {
      if (s < .06 || !hazir('npcBoru', 4) || !sesYuvaAl(1.9, s, false)) return; const t = ctx.currentTime, z = zincir(Math.max(.35, s), { yankiPay: .95 });
      [98, 147].forEach((fr, i) => {
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(fr * .94, t); o.frequency.exponentialRampToValueAtTime(fr, t + .35);
        f.type = 'lowpass'; f.frequency.setValueAtTime(220, t); f.frequency.exponentialRampToValueAtTime(720, t + .6);
        zarf(g, t, .22, .3 / (i + 1), 1.75);
        o.connect(f); f.connect(g); g.connect(z); o.start(t); o.stop(t + 1.9);
      });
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
    // Batırılan gemi / ganimet hazine sesi (Ses 3: Gerçek kayıt Demir Sandık Mandalı + Deri Kese + Bol Altın — kısık/dengeli seviye!)
    hazine({ buyuk = false, gecikme = 0 } = {}) {
      if (!acik) return;
      const bekle = Math.max(0, Number(gecikme) || 0);
      const seviye = buyuk ? 0.42 : 0.30; // Önizlemeye göre kulak yormayacak şekilde kısık ve dengeli
      if (ctx && hazineBuf) {
        if (!hazir('hazine', .10)) return;
        const t = ctx.currentTime + bekle;
        const k = ctx.createBufferSource();
        k.buffer = hazineBuf;
        k.playbackRate.value = buyuk ? r(0.96, 1.01) : r(0.98, 1.04);
        const g = ctx.createGain();
        g.gain.setValueAtTime(seviye, t);
        k.connect(g);
        g.connect(efektGain);
        if (yanki) {
          const ys = ctx.createGain();
          ys.gain.value = buyuk ? 0.14 : 0.08;
          g.connect(ys);
          ys.connect(yanki);
        }
        k.start(t);
        return;
      }
      setTimeout(() => {
        if (!acik) return;
        const a = new Audio(hazineSandikUrl);
        a.volume = Math.max(0, Math.min(1, anaSeviye * efektSeviye * seviye));
        a.play().catch(() => {});
      }, Math.round(bekle * 1000));
    },
    // Yeni ganimet düşme / altın toplama sesi
    ganimet(buyuk = false) {
      this.hazine({ buyuk: !!buyuk, gecikme: 0 });
    },
    // Satın alma sesi (Cash 4 — Kısa & Kuru Gerçek Altın Sikke "Çık-Şıng!" 0.40 sn, seri alımda hiç yormaz!)
    satinAl() {
      if (!acik) return;
      const seviye = 0.56;
      if (ctx && satinalBuf) {
        if (!hazir('satinAl', .045)) return;
        const t = ctx.currentTime;
        const k = ctx.createBufferSource();
        k.buffer = satinalBuf;
        k.playbackRate.value = r(0.985, 1.025);
        const g = ctx.createGain();
        g.gain.setValueAtTime(seviye, t);
        k.connect(g);
        g.connect(efektGain);
        k.start(t);
        return;
      }
      const a = new Audio(satinalSikkeUrl);
      a.volume = Math.max(0, Math.min(1, anaSeviye * efektSeviye * seviye));
      a.play().catch(() => {});
    },
    // Arka plan ambiyans & güverte gıcırtısı kullanıcı talebiyle kapalı
    ortamGuncelle() {},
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
    // Ticari itibar kaybı: iki kalp atışı gibi davul, üstüne yarım ses çatışan pes boru (gergin ama kısa)
    itibarKaybi() {
      if (!hazir('itibarKaybi', 1)) return; const t = ctx.currentTime;
      [0, .24].forEach((g, i) => yumruk(efektGain, t + g, { fr: 110, frBitis: 36, tepe: i ? .75 : .95, sure: .16 }));
      [146.8, 155.6].forEach(fr => {
        const o = ctx.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(fr, t + .42); o.frequency.exponentialRampToValueAtTime(fr * .84, t + 1.7);
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(1100, t + .42); f.frequency.exponentialRampToValueAtTime(260, t + 1.7);
        const g = ctx.createGain(); zarf(g, t + .42, .09, .13, 1.35);
        o.connect(f); f.connect(g); g.connect(efektGain); o.start(t + .42); o.stop(t + 1.85);
      });
      gurultu_(efektGain, t + .42, { buf: koyuGurultu, tip: 'bandpass', fr: 420, frBitis: 140, q: 1.4, tepe: .3, a: .25, sure: 1.3, hiz: .6 });
    },
    // Görev tamamlandı: kalem çizgisi → 1.10 sn'de "ZANK" mühür darbesi (örs + çelik mühür + tunç kayıtları; görev kartıyla eşzamanlı)
    gorevTamam() {
      if (!gorevBuf || !hazir('gorevTamam', .4)) return;
      const k = ctx.createBufferSource(), g = ctx.createGain();
      k.buffer = gorevBuf; g.gain.value = .7;
      k.connect(g); g.connect(efektGain); k.start();
    },
    // Kontrat imzalama: görev tamamlanma kaydındaki "ZANK" mühür darbesini (1.08 sn) net arayüz kanalından vurur
    muhurVur() {
      if (!acik) return;
      baslat();
      if (ctx && gorevBuf) {
        if (!hazir('muhurVur', .25)) return;
        const k = ctx.createBufferSource(), g = ctx.createGain();
        k.buffer = gorevBuf; g.gain.value = .78;
        k.connect(g); g.connect(efektGain); k.start(0, 1.08);
        return;
      }
      const a = new Audio(gorevTamamUrl);
      a.volume = Math.max(0, Math.min(1, anaSeviye * efektSeviye * .78));
      a.addEventListener('loadedmetadata', () => {
        try { a.currentTime = 1.08; } catch {}
        a.play().catch(() => {});
      }, { once: true });
      a.load();
    },
    // Ticaret kontratı tamamlandı: dökme altın sikke sağanağı + sıcak liman pirinç çan/akoru (görev mühründen ayrı, kutlama tınısı)
    kontratTamam() {
      if (!acik) return;
      baslat();
      if (ctx && hazir('kontratTamam', .4)) {
        const t = ctx.currentTime;
        const z = zincir(.92, { yankiPay: .58 });
        // 1) Gerçek kayıt altın sikke dökülmesi (çift katmanlı zengin kâr hissi)
        if (satinalBuf) {
          [0, .15].forEach((gec, i) => {
            const k = ctx.createBufferSource(), g = ctx.createGain();
            k.buffer = satinalBuf;
            k.playbackRate.value = i ? 1.08 : 0.99;
            g.gain.setValueAtTime(i ? .48 : .76, t + gec);
            k.connect(g); g.connect(efektGain); k.start(t + gec);
          });
        }
        // 2) Sıcak antik pirinç lonca zafer akoru (D4 → F#4 → A4 → D5, deniz yankılı)
        const notalar = [293.66, 369.99, 440.0, 587.33];
        notalar.forEach((fr, idx) => {
          const t0 = t + .05 + idx * .075;
          const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
          o.type = idx === 0 ? 'triangle' : 'sine';
          o.frequency.setValueAtTime(fr, t0);
          f.type = 'lowpass'; f.frequency.setValueAtTime(2200, t0);
          f.frequency.exponentialRampToValueAtTime(780, t0 + 1.15);
          zarf(g, t0, .016, idx === 3 ? .22 : .17, idx === 3 ? 1.35 : .95);
          o.connect(f); f.connect(g); g.connect(z);
          o.start(t0); o.stop(t0 + 1.45);
        });
        return;
      }
      const a = new Audio(satinalSikkeUrl);
      a.volume = Math.max(0, Math.min(1, anaSeviye * efektSeviye * .8));
      a.play().catch(() => {});
    },
    // Yalnız "ZANK" darbesi (görev kaydının 1.08. sn'si); s = yakınlık 0..1
    zank(s = 1) {
      if (s < .06 || !gorevBuf || !hazir('zank', .3)) return;
      const k = ctx.createBufferSource(), g = ctx.createGain();
      k.buffer = gorevBuf; g.gain.value = .6;
      k.connect(g); g.connect(zincir(s, { yankiPay: .3 })); k.start(0, 1.08);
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
    // Gemi seyir & dönüş ahşap gıcırtısı (arka plan ambiyans kapalıyken susar)
    gemiGicirti() {},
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
    // Donmuş Kuzey Fiyordu & Boss Çıkışı — Gerçek Kayıt Ağır Dökme Tunç Kale Çanı (elektronik osilatörsüz!)
    saatKulesiCani(adet = 5) {
      if (!acik) return;
      const vurus = Math.max(1, Math.min(6, Math.round(Number(adet) || 5)));
      const hizDizi = vurus <= 3 ? [0.96, 0.86, 1.02] : [0.96, 0.86, 0.98, 1.05, 0.91, 0.96];
      if (ctx && kaleCaniBuf) {
        if (!hazir('saat_can', 1.2)) return;
        const t = ctx.currentTime;
        const z = zincir(0.95, { yankiPay: 0.72 });
        let gecikme = 0;
        for (let v = 0; v < vurus; v++) {
          const sonMu = v === vurus - 1;
          const t0 = t + gecikme;
          gecikme += Math.max(0.68, 0.90 - v * 0.045);
          const siddet = (0.52 + (v / Math.max(1, vurus - 1)) * 0.16) * (sonMu ? 1.12 : 1.0);
          const k = ctx.createBufferSource();
          k.buffer = kaleCaniBuf;
          k.playbackRate.value = hizDizi[v % hizDizi.length];
          const g = ctx.createGain();
          g.gain.setValueAtTime(siddet, t0);
          k.connect(g);
          g.connect(z);
          k.start(t0);
          yumruk(z, t0, { fr: sonMu ? 58 : 70, frBitis: 26, tepe: 0.45 * siddet, sure: 0.14 });
        }
        // Alttan hafif gerçekçi fiyort ayaz rüzgârı kabarması
        gurultu_(z, t + 0.05, { buf: koyuGurultu, tip: 'bandpass', fr: 280, frBitis: 520, q: 1.8, tepe: 0.22, a: 0.4, sure: Math.max(2.0, gecikme + 1.2), hiz: 0.48 });
        return;
      }
      let ms = 0;
      for (let v = 0; v < vurus; v++) {
        const gecMs = ms;
        const oran = hizDizi[v % hizDizi.length];
        ms += Math.max(680, 900 - v * 45);
        setTimeout(() => {
          if (!acik) return;
          const a = new Audio(kaleCaniUrl);
          a.playbackRate = oran;
          a.volume = Math.max(0, Math.min(1, anaSeviye * efektSeviye * 0.58));
          a.play().catch(() => {});
        }, gecMs);
      }
    },
    // Demirci İnci Top Yükseltme Sesi (Seçilen 4. ses: gerçek top kundağı, demir zincir & kilit!)
    topYukselt(agirMi = false) {
      if (!acik) return;
      baslat();
      if (ctx && demirciHam && !demirciBuf) {
        ctx.decodeAudioData(demirciHam.slice(0)).then(d => { demirciBuf = d; }).catch(() => {});
      }
      if (ctx && demirciBuf) {
        const src = ctx.createBufferSource();
        src.buffer = demirciBuf;
        src.playbackRate.value = agirMi ? 0.92 : (0.98 + Math.random() * 0.04);
        const g = ctx.createGain();
        g.gain.value = agirMi ? 0.96 : 0.88;
        src.connect(g).connect(efektGain || ana);
        src.start();
        return;
      }
      const a = new Audio(demirciYukseltUrl);
      a.playbackRate = agirMi ? 0.92 : 1.0;
      a.volume = Math.max(0, Math.min(1, anaSeviye * efektSeviye * 0.88));
      a.play().catch(() => {});
    },
    // Donmuş Kuzey Fiyordu — Tipi Rüzgâr Uğultusu
    tipiRuzgar() {
      if (!hazir('tipi_ruzgar', 2.0)) return;
      const t = ctx.currentTime, z = zincir(0.75, { yankiPay: 0.7 });
      gurultu_(z, t, { buf: koyuGurultu, tip: 'bandpass', fr: 520, frBitis: 240, q: 2.2, tepe: 0.55, a: 0.35, sure: 2.4, hiz: 0.45 });
    },
    // Ruh Ağacı Koyu — Geminin yüzeye çıkış / dalış sesi kullanıcı isteğiyle kapalı
    ruhGemiCikis() {},
    ruhGemiDalis() {},
    // Ruh Ağacı Koyu — 30/30 Abis Hükümdarı Uyanış Dalgası ("Abis Nefesi")
    ruhAbisNefesi() {
      if (!hazir('ruh_abis_nefesi', 2.2)) return;
      const t = ctx.currentTime, z = zincir(1.05, { yankiPay: 1.0 });
      // Dev su altı şok + derin abis borusu
      yumruk(z, t, { fr: 48, frBitis: 18, tepe: 1.35, sure: .55 });
      gurultu_(z, t, { buf: koyuGurultu, tip: 'lowpass', fr: 140, frBitis: 480, q: .8, tepe: .92, a: .35, sure: 3.1, hiz: .38 });
      [55, 82.4, 110].forEach((fr, idx) => {
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = idx === 0 ? 'sawtooth' : 'triangle';
        o.frequency.setValueAtTime(fr * 0.92, t + .08);
        o.frequency.exponentialRampToValueAtTime(fr, t + .95);
        o.frequency.exponentialRampToValueAtTime(fr * 0.96, t + 3.2);
        f.type = 'lowpass'; f.frequency.setValueAtTime(280, t + .08);
        f.frequency.exponentialRampToValueAtTime(520, t + 1.1);
        f.frequency.exponentialRampToValueAtTime(140, t + 3.2);
        zarf(g, t + .08, .42, .26 / (idx + 1), 3.1);
        o.connect(f); f.connect(g); g.connect(z);
        o.start(t + .08); o.stop(t + 3.35);
      });
    },
    // Ruh Ağacı Koyu — Özel Gece Boyutu Ses Peyzajı (alçak abis uğultusu + uzak balina/manta çağrısı + seyrek kristal tını + 25/30 nabız)
    ruhAmbiyansGuncelle(aktif, dt = 1 / 60, gerilim = 0) {
      if (!ctx || !acik) {
        if (!aktif && ruhDroneGain) ruhDroneDurdur();
        return;
      }
      const hedef = aktif ? 1 : 0;
      ruhAmbSeviye += (hedef - ruhAmbSeviye) * Math.min(1, dt * (aktif ? 1.2 : 2.0));
      if (ruhAmbSeviye < 0.004 && !aktif) {
        if (ruhDroneGain) ruhDroneDurdur();
        return;
      }
      if (ruhDroneKapatTimer && aktif) { clearTimeout(ruhDroneKapatTimer); ruhDroneKapatTimer = 0; }
      if (!ruhDroneGain && aktif) {
        ruhDroneGain = ctx.createGain();
        ruhDroneGain.gain.value = 0.0001;
        ruhDroneGain.connect(ana);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 155; lp.Q.value = 0.8;
        lp.connect(ruhDroneGain);
        ruhDroneKaynaklar = [];
        // Yumuşak çift-harmonik derin abis su altı nefesi (49 Hz + 73.5 Hz, hafif detune)
        [49, 73.5].forEach((fr, i) => {
          const o = ctx.createOscillator(), og = ctx.createGain();
          o.type = i === 0 ? 'sine' : 'triangle';
          o.frequency.value = fr + (i === 1 ? 0.25 : 0);
          og.gain.value = i === 0 ? 0.11 : 0.032;
          o.connect(og); og.connect(lp);
          o.start();
          ruhDroneKaynaklar.push(o);
        });
        // Koyu su altı akıntı filtresi
        const ns = ctx.createBufferSource();
        ns.buffer = koyuGurultu; ns.loop = true; ns.playbackRate.value = 0.34;
        const ng = ctx.createGain(); ng.gain.value = 0.095;
        ns.connect(ng); ng.connect(lp); ns.start();
        ruhDroneKaynaklar.push(ns);
      }
      if (ruhDroneGain) {
        const gY = Math.max(0, Math.min(1, gerilim));
        const nabiz = gY > 0.05 ? (1 + Math.sin(ctx.currentTime * (2.6 + gY * 2.0)) * 0.28 * gY) : 1;
        const hedefG = ruhAmbSeviye * (0.28 + gY * 0.14) * nabiz;
        ruhDroneGain.gain.setTargetAtTime(hedefG, ctx.currentTime, 0.18);
      }
      if (!aktif || ruhAmbSeviye < 0.35) return;

      // 1) Uzak derinlik balina / manta çağrısı (18–30 sn arayla)
      ruhBalinaT -= dt;
      if (ruhBalinaT <= 0) {
        ruhBalinaT = 18 + Math.random() * 13;
        const t = ctx.currentTime;
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = 'sine';
        const baz = 128 + Math.random() * 44;
        o.frequency.setValueAtTime(baz, t);
        o.frequency.exponentialRampToValueAtTime(baz * 1.14, t + 0.9);
        o.frequency.exponentialRampToValueAtTime(baz * 0.68, t + 3.4);
        f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = 1.4;
        zarf(g, t, 0.65, 0.055 * ruhAmbSeviye, 3.4);
        o.connect(f); f.connect(g); g.connect(yanki || ana);
        o.start(t); o.stop(t + 3.6);
      }
      // 2) Seyrek Kutsal Ağaç kristal rüzgâr tınısı (13–22 sn arayla)
      ruhKristalT -= dt;
      if (ruhKristalT <= 0) {
        ruhKristalT = 13 + Math.random() * 10;
        const t = ctx.currentTime;
        const notalar = [659.25, 783.99, 987.77, 1174.66, 1318.51];
        const fr = notalar[(Math.random() * notalar.length) | 0];
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(fr, t);
        zarf(g, t, 0.18, 0.024 * ruhAmbSeviye, 2.4);
        o.connect(g); g.connect(yanki || ana);
        o.start(t); o.stop(t + 2.6);
      }
    },
    // Ctrl+1 Rütbe Gösterisi — Gerçek kayıt demirci/tunç çan katmanı (rütbe yükseldikçe ağırlaşan yankılı mühür)
    rutbeGoster(sv = 1, uzakMi = false) {
      if (!acik) return;
      if (!hazir(uzakMi ? 'rtb_uzak' : 'rtb_ben', uzakMi ? 0.35 : 0.9)) return;
      baslat();
      const siddet = (uzakMi ? 0.38 : 0.72) * (0.82 + Math.min(15, Math.max(1, sv)) * 0.018);
      if (ctx && (demirciBuf || kaleCaniBuf)) {
        const t = ctx.currentTime;
        const z = zincir(siddet, { yankiPay: sv >= 10 ? 0.62 : 0.36 });
        if (demirciBuf) {
          const k = ctx.createBufferSource();
          k.buffer = demirciBuf;
          k.playbackRate.value = 0.92 + Math.min(15, sv) * 0.012;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.68, t);
          k.connect(g); g.connect(z); k.start(t);
        }
        if (sv >= 7 && kaleCaniBuf) {
          const c = ctx.createBufferSource();
          c.buffer = kaleCaniBuf;
          c.playbackRate.value = sv >= 13 ? 0.88 : 1.04;
          const cg = ctx.createGain();
          cg.gain.setValueAtTime(sv >= 13 ? 0.56 : 0.36, t + 0.05);
          c.connect(cg); cg.connect(z); c.start(t + 0.05);
        }
        return;
      }
      const a = new Audio(sv >= 10 ? kaleCaniUrl : demirciYukseltUrl);
      a.volume = Math.max(0, Math.min(1, anaSeviye * efektSeviye * 0.5));
      a.play().catch(() => {});
    },
    // Kan Davası Öç Alma Anı — Ağır dökme tunç çan + çelik mühür vuruşu
    ocAlindi() {
      if (!acik || !hazir('oc_alindi', 0.8)) return;
      baslat();
      if (ctx && (kaleCaniBuf || demirciBuf)) {
        const t = ctx.currentTime;
        const z = zincir(0.92, { yankiPay: 0.68 });
        if (demirciBuf) {
          const d = ctx.createBufferSource();
          d.buffer = demirciBuf;
          d.playbackRate.value = 0.86;
          d.connect(z); d.start(t);
        }
        if (kaleCaniBuf) {
          const c = ctx.createBufferSource();
          c.buffer = kaleCaniBuf;
          c.playbackRate.value = 0.82;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.74, t + 0.08);
          c.connect(g); g.connect(z); c.start(t + 0.08);
        }
        return;
      }
      const a = new Audio(kaleCaniUrl);
      a.playbackRate = 0.85;
      a.volume = Math.max(0, Math.min(1, anaSeviye * efektSeviye * 0.65));
      a.play().catch(() => {});
    }
  };
  let ruhAmbSeviye = 0, ruhDroneGain = null, ruhDroneKaynaklar = [], ruhDroneKapatTimer = 0, ruhBalinaT = 5.5, ruhKristalT = 3.0;
  function ruhDroneDurdur() {
    if (!ruhDroneGain || ruhDroneKapatTimer) return;
    const g = ruhDroneGain;
    const kaynaklar = ruhDroneKaynaklar;
    if (ctx) g.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    ruhDroneKapatTimer = setTimeout(() => {
      ruhDroneKapatTimer = 0;
      for (const k of kaynaklar) { try { k.stop(); k.disconnect(); } catch {} }
      try { g.disconnect(); } catch {}
      if (ruhDroneGain === g) { ruhDroneGain = null; ruhDroneKaynaklar = []; }
    }, 260);
  }
  // Limandayken dışarıdaki savaş sesleri susar (top, isabet, batma…); arayüz sesleri (tık, satın alma, demirci) çalar.
  let savasSessiz = false;
  for (const ad of ['top', 'sicrama', 'isabet', 'kritik', 'kalkan', 'fitil', 'npcDavul', 'npcBoru', 'vurusTik', 'zipkin', 'npcDogus', 'batma', 'saatKulesiCani', 'ruhGemiCikis', 'ruhGemiDalis']) {
    const asil = api[ad];
    api[ad] = (...a) => (savasSessiz ? undefined : asil.apply(api, a));
  }
  api.savasSustur = v => { savasSessiz = !!v; };
  return api;
}
