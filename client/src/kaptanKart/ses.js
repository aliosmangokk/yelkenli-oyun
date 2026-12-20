import { hazirlikIzle } from '../hazirlik.js';
// Kaptan Kart Sistemi — Gerçek Korsan Foley Ses Motoru (Web Audio AudioBuffer, sıfır elektronik osilatör).
// Standart: docs/agent-v2/61-ses.md. Kayıtlar client/public/kaptan-kart/ses/ altındadır.

const K = '/kaptan-kart/ses/';
const DOSYALAR = {
  tik:     K + 'tik.ogg',      // seri çelik vuruşu (seçim / çıkarma)
  muhur:   K + 'muhur.ogg',    // çelik kılıç mühür ("ZINK!" taş takma / mühürleme)
  yukselt: K + 'yukselt.ogg',  // örs çift vuruş ("ZINK ZINK!" kaptan yükseltme)
  tamamla: K + 'tamamla.ogg',  // tunç çan + örs (6/6 tam seviye veya S kart mühür)
  sikke:   K + 'sikke.mp3',    // altın sikke (yeniden çekiliş / S kart parıltısı)
  hazine:  K + 'hazine.mp3'    // demir sandık & hazine (başlangıç mühürleme / kazan ödülü)
};

let ctx = null, ana = null, _ses = null;
const ham = new Map();
const buf = new Map();

export function kkSesBagla(ses) { _ses = ses || null; }

// Önbelleğe sessizce indir
for (const [ad, yol] of Object.entries(DOSYALAR)) {
  hazirlikIzle('ses', fetch(yol)).then(r => (r.ok ? r.arrayBuffer() : null)).then(ab => {
    if (!ab) return;
    ham.set(ad, ab);
    if (ctx && !buf.has(ad)) ctx.decodeAudioData(ab.slice(0)).then(d => buf.set(ad, d)).catch(() => {});
  }).catch(() => {});
}

function hazirla() {
  if ((typeof document !== 'undefined' && document.hidden) || (_ses && !_ses.acik)) return false;
  if (_ses?.baglamAl) {
    const b = _ses.baglamAl();
    if (!b || !b.ctx) return false;
    if (ctx !== b.ctx) {
      ctx = b.ctx;
      ana = ctx.createGain();
      ana.gain.value = 0.86;
      ana.connect(b.hedef || ctx.destination);
      for (const [ad, ab] of ham.entries()) {
        if (!buf.has(ad)) ctx.decodeAudioData(ab.slice(0)).then(d => buf.set(ad, d)).catch(() => {});
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    ana = ctx.createGain();
    ana.gain.value = 0.86;
    ana.connect(ctx.destination);
    for (const [ad, ab] of ham.entries()) {
      if (!buf.has(ad)) ctx.decodeAudioData(ab.slice(0)).then(d => buf.set(ad, d)).catch(() => {});
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return true;
}

function cal(ad, { g = 0.72, hiz = 1.0, gecikme = 0, sure = 0 } = {}) {
  if (!hazirla()) return;
  const b = buf.get(ad);
  if (b) {
    const src = ctx.createBufferSource();
    src.buffer = b;
    src.playbackRate.value = hiz;
    const gain = ctx.createGain();
    const t0 = ctx.currentTime + gecikme;
    gain.gain.setValueAtTime(g, t0);
    if (sure > 0) {
      gain.gain.setValueAtTime(g, t0 + Math.max(0.02, sure - 0.04));
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + sure);
    }
    src.connect(gain).connect(ana);
    src.start(t0);
    if (sure > 0) src.stop(t0 + sure + 0.01);
    return;
  }
  // İlk tıklamada buffer henüz decode olmadıysa anında HTMLAudio yedeği (ana ses seviyesine uyumlu)
  const y = DOSYALAR[ad];
  if (!y) return;
  const calYedek = () => {
    if (_ses && !_ses.acik) return;
    const a = new Audio(y);
    const anaK = _ses?.ayarlar?.ana ?? 1;
    a.volume = Math.max(0, Math.min(1, g * 0.85 * anaK));
    a.playbackRate = hiz;
    a.play().catch(() => {});
  };
  if (gecikme > 0) setTimeout(calYedek, gecikme * 1000); else calYedek();
}

export const kkSes = {
  // Kart / yetenek / sekme seçimi — kısa, tok metalik tık
  sec() {
    cal('tik', { g: 0.42, hiz: 1.24 + Math.random() * 0.08, sure: 0.16 });
  },
  // Gemi taş yuvasına takma — keskin "ZINK!" çelik mühür (+ S kartta altın sikke tınısı)
  tak(kademe = 'C') {
    const sMi = kademe === 'S';
    cal('muhur', { g: sMi ? 0.86 : 0.76, hiz: sMi ? 0.94 : 1.04 + Math.random() * 0.05 });
    if (sMi) cal('sikke', { g: 0.46, hiz: 1.02, gecikme: 0.07 });
  },
  // Yuvadan çıkarma / sıfırlama — kuru metal çözülme
  cikar() {
    cal('tik', { g: 0.44, hiz: 0.84 + Math.random() * 0.05, sure: 0.2 });
  },
  // Kaptan geliştirme — "ZINK ZINK!" seviye arttıkça yükselen örs vuruşu; 6/6 tam seviyede tunç çan!
  yukselt(seviye = 1, tamMi = false) {
    if (tamMi) {
      cal('tamamla', { g: 0.88, hiz: 0.98 });
      cal('sikke', { g: 0.42, hiz: 1.06, gecikme: 0.1 });
      return;
    }
    const h = 0.95 + Math.min(6, seviye) * 0.04;
    cal('yukselt', { g: 0.82, hiz: h });
  },
  // Başlangıç çekilişi: Yeniden Çek — sikke şıngırtısı + kart açılış tıkı
  yeniden() {
    cal('sikke', { g: 0.72, hiz: 1.08 });
    cal('tik', { g: 0.36, hiz: 1.18, gecikme: 0.44, sure: 0.18 });
  },
  // Başlangıç çekilişi: Mühürle — oyunun ilk büyük mührü (ağır çelik mühür + hazine sandığı)
  muhurle(kademe = 'C') {
    cal('muhur', { g: 0.9, hiz: 0.9 });
    cal(kademe === 'S' ? 'tamamla' : 'hazine', { g: 0.72, hiz: 1.0, gecikme: 0.12 });
  },
  // Kazan karıştırma & ödül
  kazan(kademe) {
    if (kademe === 'S' || kademe === 'A') {
      cal('tamamla', { g: 0.85, hiz: 1.0 });
      cal('hazine', { g: 0.65, hiz: 1.0, gecikme: 0.1 });
    } else if (kademe === 'B' || kademe === 'C') {
      cal('muhur', { g: 0.72, hiz: 1.06 });
    } else {
      cal('sikke', { g: 0.62, hiz: 1.02 });
    }
  }
};
