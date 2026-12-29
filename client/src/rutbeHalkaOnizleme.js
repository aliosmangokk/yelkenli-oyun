import { rutbeBul, rutbeMadalyonSvg } from '../../shared/rutbe.js';

// Rütbe 10 → 15 arası 23.5m'den kesin 30.0m çapa kadar büyüyen işlemeli gemi altı çemberi (ana oyunla birebir)
const RUTBE_HALKA_AYAR = {
  10: { capM: 23.5, kemer: 8,  uc: 4,  ana: '#ff3444', ikincil: '#ff9676', karaTaban: 0.0,  hiz: 0.15, ad: 'Kan Kırmızısı · 8 Kemer' },
  11: { capM: 24.8, kemer: 12, uc: 8,  ana: '#ff2438', ikincil: '#ff806a', karaTaban: 0.0,  hiz: 0.18, ad: 'Kan Kırmızısı · 12 Kemer' },
  12: { capM: 26.1, kemer: 16, uc: 8,  ana: '#f51428', ikincil: '#ff6668', karaTaban: 0.0,  hiz: 0.20, ad: 'Danger Kırmızı · 16 Kemer' },
  13: { capM: 27.4, kemer: 16, uc: 8,  ana: '#e0182e', ikincil: '#ff5264', karaTaban: 0.54, hiz: 0.22, ad: 'Kırmızı → Siyah · 16 Kemer' },
  14: { capM: 28.7, kemer: 16, uc: 12, ana: '#ff2036', ikincil: '#e8dae2', karaTaban: 0.76, hiz: 0.25, ad: 'Obsidyen & Kan Koru · 12 Uç' },
  15: { capM: 30.0, kemer: 16, uc: 16, ana: '#ff1c34', ikincil: '#fff0ea', karaTaban: 0.92, hiz: 0.28, ad: '30m Zifiri Obsidyen Tutulma' }
};

const SETLER = {
  '4lu': [10, 12, 14, 15],
  kizil: [10, 11, 12, 13],
  kara:  [12, 13, 14, 15]
};

let aktifStil = 'abis'; // 'abis' | 'cift' | 'sade'
let aktifSet = '4lu';
let refGoster = true;

const izgaraEl = document.getElementById('izgara');
const kartVeriler = [];

// Abis'in Laneti (oyuncuMuhurHalka) oyma filigran diliyle 1024x1024 doku üreten fabrika
const dokuOnbellek = new Map();
function halkaDokuAl(sv, stil, katman = 'dis') {
  const anahtar = `${sv}_${stil}_${katman}`;
  if (dokuOnbellek.has(anahtar)) return dokuOnbellek.get(anahtar);
  const cfg = RUTBE_HALKA_AYAR[sv] || RUTBE_HALKA_AYAR[10];
  const SZ = 1024, c = document.createElement('canvas');
  c.width = c.height = SZ;
  const g = c.getContext('2d'), cx = SZ / 2, cy = SZ / 2;
  g.clearRect(0, 0, SZ, SZ);
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const daire = (r, w, renk, a = 1, kesik = null) => {
    g.save();
    g.strokeStyle = renk;
    g.globalAlpha = a;
    g.lineWidth = w;
    if (kesik) g.setLineDash(kesik);
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  };

  if (katman === 'ic') {
    // Stil B için ters yöne dönen iç pusula + Romen işaretleri
    daire(362, 3.2, cfg.ikincil, 0.72);
    daire(334, 1.8, cfg.ana, 0.55, [6, 14]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.save();
      g.translate(cx, cy);
      g.rotate(a);
      g.fillStyle = i % 3 === 0 ? cfg.ikincil : cfg.ana;
      g.globalAlpha = i % 3 === 0 ? 0.92 : 0.65;
      g.beginPath();
      g.moveTo(0, -372); g.lineTo(8, -352); g.lineTo(0, -342); g.lineTo(-8, -352);
      g.closePath();
      g.fill();
      g.restore();
    }
    dokuOnbellek.set(anahtar, c);
    return c;
  }

  // Rütbe 13-15: Kırmızıdan siyaha geçişte su üstüne çöken zifiri obsidyen tutulma halkası
  if (cfg.karaTaban > 0) {
    const gr = g.createRadialGradient(cx, cy, 290, cx, cy, 500);
    gr.addColorStop(0.0, 'rgba(2, 1, 5, 0)');
    gr.addColorStop(0.35, `rgba(4, 2, 7, ${(cfg.karaTaban * 0.72).toFixed(2)})`);
    gr.addColorStop(0.76, `rgba(3, 1, 6, ${(cfg.karaTaban * 0.88).toFixed(2)})`);
    gr.addColorStop(0.92, `rgba(45, 5, 12, ${(cfg.karaTaban * 0.42).toFixed(2)})`);
    gr.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, 500, 0, Math.PI * 2);
    g.fill();
  }

  const anaRenk = cfg.ana;
  const parlakRenk = cfg.ikincil;

  if (stil === 'sade') {
    // Stil C: Minimal keskin kaptan mührü
    daire(464, 5.5, anaRenk, 0.94);
    daire(444, 2.0, parlakRenk, 0.62, [10, 16]);
    daire(416, 2.6, anaRenk, 0.75);
    for (let i = 0; i < 8; i++) {
      const ana = i % 2 === 0;
      const a = (i / 8) * Math.PI * 2;
      g.save(); g.translate(cx, cy); g.rotate(a);
      g.strokeStyle = ana ? parlakRenk : anaRenk;
      g.fillStyle = ana ? parlakRenk : anaRenk;
      g.lineWidth = ana ? 3.4 : 2.2;
      g.globalAlpha = ana ? 0.95 : 0.72;
      g.beginPath();
      g.moveTo(0, ana ? -504 : -486);
      g.lineTo(ana ? 13 : 8, -462);
      g.lineTo(0, -448);
      g.lineTo(ana ? -13 : -8, -462);
      g.closePath();
      g.stroke();
      if (ana) { g.beginPath(); g.arc(0, -468, 4.5, 0, Math.PI * 2); g.fill(); }
      g.restore();
    }
    dokuOnbellek.set(anahtar, c);
    return c;
  }

  // Stil A & B: Abis'in Laneti (oyuncuMuhurHalka) oyma filigran kemerleri + mızrak uçları
  daire(468, sv >= 13 ? 7 : 5, sv >= 14 ? '#08050b' : anaRenk, 0.95);
  daire(468, 3.2, anaRenk, 0.96);
  daire(448, 2.4, parlakRenk, 0.72);
  daire(404, 3.4, anaRenk, 0.88);
  daire(376, 1.8, parlakRenk, 0.56);
  daire(426, 2.2, parlakRenk, 0.6, [4, 14]);

  // Filigran / taç yaprak kemerleri (R10: 8 → R11: 12 → R12-15: 16)
  for (let i = 0; i < cfg.kemer; i++) {
    const a = (i / cfg.kemer) * Math.PI * 2;
    g.save();
    g.translate(cx, cy);
    g.rotate(a);
    g.strokeStyle = i % 2 === 0 ? anaRenk : parlakRenk;
    g.fillStyle = parlakRenk;
    g.lineWidth = sv >= 14 ? 3.2 : 2.6;
    g.globalAlpha = 0.9;
    g.beginPath();
    g.moveTo(0, -404);
    g.quadraticCurveTo(32, -430, 46, -448);
    g.quadraticCurveTo(22, -462, 0, -446);
    g.quadraticCurveTo(-22, -462, -46, -448);
    g.quadraticCurveTo(-32, -430, 0, -404);
    g.stroke();

    // İç küçük elmas mühür noktaları
    g.beginPath();
    g.moveTo(0, -396); g.lineTo(6.5, -389); g.lineTo(0, -382); g.lineTo(-6.5, -389); g.closePath();
    g.fill();
    g.restore();
  }

  // Keskin pusula / mızrak ucu süslemeleri (R10: 4 → R11-13: 8 → R14: 12 → R15: 16)
  for (let i = 0; i < cfg.uc; i++) {
    const ana = i % 2 === 0;
    const a = (i / cfg.uc) * Math.PI * 2;
    g.save();
    g.translate(cx, cy);
    g.rotate(a);
    g.strokeStyle = ana ? parlakRenk : anaRenk;
    g.fillStyle = ana ? anaRenk : parlakRenk;
    g.globalAlpha = ana ? 0.98 : 0.78;
    g.lineWidth = ana ? 3.4 : 2.1;
    const ucY = ana ? -504 : -486;
    g.beginPath();
    g.moveTo(0, ucY);
    g.lineTo(ana ? 15 : 9, -464);
    g.lineTo(0, -450);
    g.lineTo(ana ? -15 : -9, -464);
    g.closePath();
    if (sv >= 13 && ana) {
      g.save();
      g.fillStyle = '#07040a';
      g.fill();
      g.restore();
    }
    g.stroke();
    if (ana) {
      g.beginPath(); g.arc(0, -470, 4.8, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  dokuOnbellek.set(anahtar, c);
  return c;
}

// Üstten izometrik ahşap kalyon silueti (gerçek 40m ölçeğe sadık: gemi ~15m boyunda!)
function gemiCiz(ctx, cx, cy, pxMetre) {
  ctx.save();
  ctx.translate(cx, cy);
  const L = 14.5 * pxMetre; // ~14.5m gemi uzunluğu
  const W = 5.2 * pxMetre;  // ~5.2m gemi eni

  // Su gölgesi & hafif pruva köpüğü
  ctx.fillStyle = 'rgba(0, 12, 20, 0.55)';
  ctx.beginPath();
  ctx.ellipse(2, 6, L * 0.54, W * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ahşap gövde
  ctx.fillStyle = '#3b2213';
  ctx.strokeStyle = '#cfa052';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(L * 0.54, 0);
  ctx.quadraticCurveTo(L * 0.25, -W * 0.55, -L * 0.48, -W * 0.42);
  ctx.lineTo(-L * 0.52, W * 0.42);
  ctx.quadraticCurveTo(L * 0.25, W * 0.55, L * 0.54, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Güverte tahtaları
  ctx.fillStyle = '#5c381f';
  ctx.beginPath();
  ctx.ellipse(-L * 0.04, 0, L * 0.36, W * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2 Şişkin Yelken
  for (const [ox, sy] of [[L * 0.14, W * 0.85], [-L * 0.16, W * 0.72]]) {
    ctx.fillStyle = 'rgba(246, 232, 204, 0.94)';
    ctx.strokeStyle = '#b98f4a';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(ox, -sy);
    ctx.quadraticCurveTo(ox + L * 0.14, 0, ox, sy);
    ctx.quadraticCurveTo(ox + L * 0.04, 0, ox, -sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function sahneleriKur() {
  kartVeriler.length = 0;
  const liste = SETLER[aktifSet] || SETLER['4lu'];
  izgaraEl.innerHTML = liste.map((sv, idx) => {
    const r = rutbeBul(sv);
    const cfg = RUTBE_HALKA_AYAR[sv];
    return `<div class="kart" data-idx="${idx}" data-sv="${sv}" data-kademe="${r.kademe}">
      <canvas></canvas>
      <div class="kart-ust">
        <b>${r.romen} · ${r.ad} (Rütbe ${sv})</b>
        <span>Çap: ${cfg.capM}m · ${cfg.ad}</span>
      </div>
      <div class="plaka-mini">
        <div class="ad">KAPTAN GÖKTUĞA</div>
        <div class="satir">
          <div class="mad${r.kademe === 'kara' ? ' kara' : ''}">${rutbeMadalyonSvg(sv)}</div>
          <div class="bar">2.250 / 2.250</div>
        </div>
      </div>
      <div class="kart-alt">
        <em>Gemi boyu: ~15m · Eski halka: 22m</em>
        <em>Yeni İşlemeli Halka: <b>${cfg.capM}m</b></em>
      </div>
    </div>`;
  }).join('');

  izgaraEl.querySelectorAll('.kart').forEach((kartEl, i) => {
    const cv = kartEl.querySelector('canvas');
    const sv = Number(kartEl.dataset.sv);
    kartVeriler.push({ kartEl, cv, ctx: cv.getContext('2d'), sv, faz: i * 1.1 });
  });
}

function cizDongu(ts) {
  const t = ts * 0.001;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  for (const k of kartVeriler) {
    const w = k.kartEl.clientWidth;
    const h = k.kartEl.clientHeight;
    if (!w || !h) continue;
    if (k.cv.width !== Math.round(w * dpr) || k.cv.height !== Math.round(h * dpr)) {
      k.cv.width = Math.round(w * dpr);
      k.cv.height = Math.round(h * dpr);
    }
    const ctx = k.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // 30m çemberin kartın içine tam ve ferah oturması için sabit ölçek
    const cx = w * 0.5;
    const cy = h * 0.58;
    const pxMetre = Math.min(w, h) / 42;
    const cfg = RUTBE_HALKA_AYAR[k.sv];
    const nabiz = 1 + Math.sin(t * 2.2 + k.faz) * 0.015;

    // İzometrik deniz perspektifi (y ekseni 0.68 basık — tıpkı oyundaki kamera açısı!)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.68);

    // Hafif deniz dalga parıltısı
    for (let i = 0; i < 3; i++) {
      const rr = ((t * 18 + i * 52) % 155) + 45;
      ctx.strokeStyle = `rgba(140, 232, 248, ${(0.09 * (1 - rr / 200)).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.stroke();
    }

    // İşlemeli Rütbe Halkası (26m → 40m)
    const dokuDis = halkaDokuAl(k.sv, aktifStil, 'dis');
    const boyut = cfg.capM * pxMetre * nabiz;
    ctx.save();
    ctx.rotate(t * cfg.hiz);
    ctx.globalAlpha = 0.94;
    ctx.drawImage(dokuDis, -boyut / 2, -boyut / 2, boyut, boyut);
    ctx.restore();

    // Stil B: ters yöne dönen iç pusula
    if (aktifStil === 'cift') {
      const dokuIc = halkaDokuAl(k.sv, aktifStil, 'ic');
      ctx.save();
      ctx.rotate(-t * cfg.hiz * 1.35);
      ctx.globalAlpha = 0.88;
      ctx.drawImage(dokuIc, -boyut / 2, -boyut / 2, boyut, boyut);
      ctx.restore();
    }

    // Eski 22m standart halka referansı (kıyaslama için)
    if (refGoster) {
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(130, 245, 175, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 11 * pxMetre, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Gemi gövdesi (halkanın tam ortasında, üstte)
    gemiCiz(ctx, cx, cy, pxMetre);
    ctx.restore();
  }
  requestAnimationFrame(cizDongu);
}

document.querySelectorAll('[data-stil]').forEach(btn => {
  btn.addEventListener('click', () => {
    aktifStil = btn.dataset.stil;
    document.querySelectorAll('[data-stil]').forEach(b => b.classList.toggle('aktif', b === btn));
  });
});

document.querySelectorAll('[data-set]').forEach(btn => {
  btn.addEventListener('click', () => {
    aktifSet = btn.dataset.set;
    document.querySelectorAll('[data-set]').forEach(b => b.classList.toggle('aktif', b === btn));
    sahneleriKur();
  });
});

document.getElementById('chk-ref')?.addEventListener('change', e => {
  refGoster = !!e.target.checked;
});

sahneleriKur();
requestAnimationFrame(cizDongu);
