// Boğulmuş Filo baskınının oyun içi ev sahibi: müzik + soprano katedral yankı kuyruğu, kararma perdesiyle doğrudan liman geçişi ve sarmal merkez.
// Arka planda boşta (requestIdleCallback) parça parça ön-ısıtılır -> baskın başladığı karede 0 ms takılma ve 0 shader derlemesi!
import * as THREE from 'three';
import { BOGULMUS_BASKIN } from '../../shared/bogulmus.js';

const MUZIK_URL = '/ses/bogulmus_filo_soundtrack.mp3';
const MUZIK_SEVIYE = 0.85;
const ACILIS_SURE = 2.25; // limanda göz açarken kararma perdesinin ipeksi kalkış süresi
const BEKLE_SURE = 2.15;  // limana geçişte tam siyah ekranda sinematik nefes (+1.5 sn uzatıldı)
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
  let perdeAcilisT = 0;   // > 0 iken limanda kararma perdesi tam siyah bekler ve 1 -> 0 açılır
  let perdeEl = null;
  let sonPerdeOpak = -1;
  let altBarGizli = false;

  // Sinematik anlarda (T >= 5.0 sn) alt bar ve oyuncu can barını aşağı kaydırıp gizler; baskın bitince eksiksiz geri getirir.
  function altBarUygula(gizle) {
    if (altBarGizli === gizle) return;
    altBarGizli = gizle;
    const els = [
      document.getElementById('alt-bar'),
      document.getElementById('oyuncu-can-hud'),
      document.getElementById('buff-serit'),
    ];
    for (const el of els) {
      if (!el) continue;
      if (gizle) {
        el.style.transition = 'opacity 0.95s ease, transform 0.95s cubic-bezier(.22,.8,.24,1)';
        el.style.opacity = '0';
        el.style.transform = 'translateX(-50%) translateY(34px)';
        el.style.pointerEvents = 'none';
      } else {
        el.style.transition = '';
        el.style.opacity = '';
        el.style.transform = '';
        el.style.pointerEvents = '';
      }
    }
  }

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

  // Boğulmuş Filo yalnız açık denizde yalnızlık sayacı ilerlediğinde (180+ sn; baskın eşiği 600 sn) boşta ön-ısıtılır
  const idleCalistir = fn => (typeof requestIdleCallback === 'function'
    ? requestIdleCallback(() => fn(), { timeout: 2500 })
    : setTimeout(fn, 180));

  let isitBasladi = false;
  function onIsitBaslat() {
    if (isitBasladi || hazirModul) return;
    isitBasladi = true;
    Promise.all([import('./render/bogulmusBaskin.js'), import('./render/bogulmusFilo.js')])
      .then(([bMod, fMod]) => {
        hazirModul = { bMod, fMod };
        let adim = 0;
        const dilim = () => {
          if (adim > 3 || o) return;
          try { fMod.bogulmusOnIsitAdim(adim++); } catch {}
          if (adim <= 3) idleCalistir(dilim);
        };
        idleCalistir(dilim);
      })
      .catch(() => {});
  }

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
    // 1.25 sn yumuşak giriş + MP3'ün sonuna kadar temiz soprano akışı ve ardından uzun katedral yankı sönümü
    const kuru = st(0.0, 1.25, tM) * (1.0 - st(42.20, 43.78, tM));
    if (m.anaGain) {
      a.volume = MUZIK_SEVIYE;
      m.anaGain.gain.value = acik ? kuru : 0;
      // 38.55 sn+ kadın soprano solosunda ve dalış sonrası boş denizde katedral yankısını aç -> ses asla kesilmez!
      if (m.agitSendGain) m.agitSendGain.gain.value = acik ? st(38.55, 41.20, tM) * 0.54 : 0;
      if (m.agitOutGain) m.agitOutGain.gain.value = acik ? (1.0 - st(47.60, 49.50, tM)) : 0;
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
      const disCtx = ses.baglamAl?.()?.ctx;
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
      sesBaglamAl: () => ses.baglamAl?.()?.ctx,
      sesAcikMi: () => !!ses.acik,
      muzik: () => b.muzik,
      oyuncuBul: () => {
        const v = oyuncu.hp > 0 ? (oyuncu.v || 0) : 0;
        return { x: oyuncu.x, z: oyuncu.z, h: oyuncu.h, v, turn: oyuncu.turn || 0, vx: Math.cos(oyuncu.h) * v, vz: -Math.sin(oyuncu.h) * v };
      },
      merkezBul: () => ({ x: oyuncu.x, z: oyuncu.z, vx: 0, vz: 0 }),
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
    if (!o) { altBarUygula(false); return; }
    const b = o; o = null;
    altBarUygula(false);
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
    get kilitli() { return !!o && !o.gecildi && o.T >= BOGULMUS_BASKIN.durusSn; },
    get T() { return o?.T ?? 0; },
    get kameraAzimut() { return o?.azimut ?? 0; },
    // 0.0 -> 4.5 sn arasında oyuncuyu adım adım izole Abis Denizi'ne çeker; kararma altında limana geçene dek 1.0 kalır (0 ada pop-in!)
    get abisOran() { return o ? st(0.15, 4.5, o.T) : 0; },
    basla() {
      if (o || oyuncu.hp <= 0) return;
      perdeAcilisT = 0;
      perdeUygula(0);
      oyuncu.baskinda = true;
      oyuncu.baskinT = 0;
      oyuncu.yalnizSn = 0;
      o = { T: 0, muzik: muzikKur(), sahne: null, harita: harita(), gecildi: false, sarsinti: 0, kare: 0, sure: 43.81, mx: oyuncu.x, mz: oyuncu.z, azimut: 0 };
      const b = o;
      sahneKur(b).catch(e => { console.error('Boğulmuş Filo yüklenemedi', e); if (o === b) bitir(true); });
    },
    iptal: () => bitir(true),
    perde: perdeUygula, // harita geçişi de aynı kararma perdesini kullanır
    batti: limanaGec,
    kameraGorus(normal) {
      if (!o) return normal;
      const t = o.T;
      // 0.6..5.8: geniş açılış (310) -> 6.8..25.5: 360° dönüşle hafif sinematik zoom-in (273, %12 — 4 gemi hep kadrajda!) -> 27.5..39.3: epik zoom-out (397)
      const acilis = st(0.6, 5.8, t);
      const yakin = qst(6.8, 25.5, t) * (1 - qst(27.5, 34.5, t));
      const finalAc = st(29.3, 39.3, t);
      const hedefGorus = 310 * lerp(1, 0.88, yakin) * lerp(1, 1.28, finalAc);
      return lerp(normal, hedefGorus, acilis);
    },
    kare(dt, tGercek, cevrimici) {
      // Limana geçildikten sonra kısa tam-karanlık nefesi + kararma perdesinin ipeksi kalkışı
      if (perdeAcilisT > 0) {
        perdeAcilisT += dt;
        const toplam = BEKLE_SURE + ACILIS_SURE;
        if (perdeAcilisT >= toplam) {
          perdeAcilisT = 0;
          perdeUygula(0);
        } else if (perdeAcilisT <= BEKLE_SURE) {
          perdeUygula(1);
        } else {
          perdeUygula(1.0 - qst(BEKLE_SURE, toplam, perdeAcilisT));
        }
      }
      if (kuyrukMuzik) {
        const km = kuyrukMuzik, ka = km.audio, ofset = BOGULMUS_BASKIN.muzikOfset;
        km.tSon += dt;
        if (!ka.paused && ka.readyState >= 2 && !ka.ended && ka.currentTime >= ofset) {
          const hedefT = ka.currentTime - ofset;
          if (Math.abs(hedefT - km.tSon) > 0.25) km.tSon = hedefT;
          else km.tSon += (hedefT - km.tSon) * Math.min(1, dt * 6);
        }
        muzikSeviyeUygula(km, km.tSon);
        if (km.tSon >= 49.60) {
          muzikKapat(km);
          kuyrukMuzik = null;
        }
      }

      if (!isitBasladi && !o && (oyuncu.yalnizSn || 0) >= 180) onIsitBaslat();
      if (!o) return;
      const b = o, a = b.muzik.audio, ofset = BOGULMUS_BASKIN.muzikOfset;
      b.T += dt;
      if (!a.paused && a.readyState >= 2 && !a.ended && a.currentTime >= ofset - 0.05) {
        const hedefT = a.currentTime - ofset;
        if (Math.abs(hedefT - b.T) > 0.25) b.T = hedefT;
        else b.T += (hedefT - b.T) * Math.min(1, dt * 6);
      }
      muzikSeviyeUygula(b.muzik, b.T);
      oyuncu.baskinT = b.T;

      // Son gemi ~40.92 sn'de tamamen suyun altına iner; +1.5 sn boş deniz sonrası (42.40 -> 44.40) ekran ipeksi kararır
      perdeUygula(qst(42.40, 44.40, b.T));
      // Fırtına çökmeye başlar başlamaz (T >= 2.2 sn) alt bar ve can barı yumuşakça aşağı kayıp kaybolur
      if (b.T >= 2.2) altBarUygula(true);

      // Önizlemedeki sinematik yavaş 360° kamera dönüşü: gemiler çıkarken başlar, soprano finalinde yumuşakça durur
      const otoHiz = 0.105 * qst(4.4, 7.8, b.T) * (1.0 - qst(38.0, 43.0, b.T));
      b.azimut += dt * otoHiz;

      // 4 girdap halkası ve 4 gemi her zaman oyuncunun tam ortasında kalır (tahmin/gecikme yok!).
      // durusSn (5.20 sn)'de oyuncu zaten sabitlenir; çıkış sonrası merkez o noktada çakılı kalır.
      if (b.T < BOGULMUS_BASKIN.cikisSn) {
        b.mx = oyuncu.x;
        b.mz = oyuncu.z;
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
