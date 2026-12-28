// Kervan panelinin canlı tarafı: riskle gelen yağmur ve şimşek, pusu masasındaki gemiler,
// basılı tutarak imza. Yalnız panel açıkken döner.
const MUHUR_SESI = '/ses/kervan_muhur.ogg';
const TUTMA_MS = 1400;

export function kervanEfekt({ pencere, ses, imzaBaslayabilir, imzalandi }) {
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0, basili = 0, sonVurus = 0, sonKalp = 0, simsek = 0, sonrakiSimsek = 0;
  let cv = null, c2 = null, masaBas = 0, masaAnahtar = '';
  const taslar = [];
  const damlalar = Array.from({ length: 260 }, () => ({ x: Math.random() * 1600, y: Math.random() * 810, u: 14 + Math.random() * 20, v: 12 + Math.random() * 10 }));

  // Sesler oyunun efekt kanalından çıkar: ses kapalıysa ya da kısıksa panel de uyar
  function vurus(f = 62, g = .5, ne = 0) {
    const b = ses?.muzikBaglam?.();
    if (!b) return;
    const t = b.ctx.currentTime + ne, o = b.ctx.createOscillator(), k = b.ctx.createGain();
    o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f * .6, t + .16);
    k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(.001, t + .22);
    o.connect(k).connect(b.hedef); o.start(t); o.stop(t + .25);
  }
  const kalp = (g = .4) => { vurus(58, g); vurus(50, g * .7, .2); };
  function gok(g = .35) {
    const b = ses?.muzikBaglam?.();
    if (!b || !raf) return;
    const n = b.ctx.sampleRate * 2.2, buf = b.ctx.createBuffer(1, n, b.ctx.sampleRate), d = buf.getChannelData(0);
    let s = 0;
    for (let i = 0; i < n; i++) { s = (s + (Math.random() * 2 - 1) * .06) * .985; d[i] = s * Math.pow(1 - i / n, 2) * 3; }
    const k = b.ctx.createBufferSource(), f = b.ctx.createBiquadFilter(), v = b.ctx.createGain();
    k.buffer = buf; f.type = 'lowpass'; f.frequency.value = 340; v.gain.value = g * 2;
    k.connect(f).connect(v).connect(b.hedef); k.start();
  }
  function muhurSesi() {
    const a = ses?.ayarlar;
    if (!a?.acik) return;
    const m = new Audio(MUHUR_SESI);
    m.volume = Math.max(0, Math.min(1, a.ana * a.efekt * .9));
    m.play().catch(() => {});
  }

  /* ---- imza: basılı tut ---- */
  const imzaCiz = o => { const y = pencere.querySelector('.kv-kaptan-imza:not(.kv-dolu)'); if (y) y.style.clipPath = `inset(-20% ${(1 - o) * 100}% -30% 0)`; };
  function birak() {
    if (!basili) return;
    basili = 0; pencere.classList.remove('kv-titre');
    const i = pencere.querySelector('.kv-muhurle i'); if (i) i.style.width = '0';
    imzaCiz(0);
  }
  function bas(e) {
    if (basili || !e.target.closest?.('#kv-muhurle:not(:disabled)') || !imzaBaslayabilir()) return;
    basili = performance.now(); sonVurus = 0;
  }
  pencere.addEventListener('pointerdown', e => { if (e.button === 0) bas(e); });
  pencere.addEventListener('pointerout', e => { const b = e.target.closest?.('#kv-muhurle'); if (b && !b.contains(e.relatedTarget)) birak(); });
  pencere.addEventListener('keydown', e => {
    if ((e.key !== ' ' && e.key !== 'Enter') || !e.target.closest?.('#kv-muhurle')) return;
    e.preventDefault(); e.stopPropagation();
    if (!e.repeat) bas(e);
  });
  for (const olay of ['pointerup', 'pointercancel', 'keyup', 'blur']) addEventListener(olay, birak);

  /* ---- pusu masası ---- */
  function masaKur(masa, liste, anahtar) {
    taslar.forEach(x => x.el.remove()); taslar.length = 0;
    for (const t of liste) {
      const el = document.createElement('div');
      el.className = `kv-tas kv-${t.rol}`;
      el.style.setProperty('--e', t.renk);
      el.innerHTML = `<img style="--w:${t.w}px" src="${t.res}" data-saydam="${t.gemi}" alt="" draggable="false"><em>${t.etiket}</em>`;
      masa.appendChild(el);
      taslar.push({ ...t, el });
    }
    if (masaAnahtar !== anahtar) { masaBas = performance.now(); masaAnahtar = anahtar; }
    masaOynat(performance.now());
  }
  function masaOynat(zaman) {
    const masa = taslar[0]?.el.parentNode;
    if (!masa) return;
    const W = masa.clientWidth, H = masa.clientHeight, s = azHareket ? 0 : zaman / 1000;
    const gec = azHareket ? 1 : Math.max(0, Math.min(1, (zaman - masaBas) / 3200)), yum = 1 - Math.pow(1 - gec, 3);
    for (const x of taslar) {
      let px = W / 2, py = H * .5;
      if (x.rol === 'dost') { px += Math.cos(x.aci) * 150; py += Math.sin(x.aci) * 66; }
      if (x.rol === 'korsan') { const uzak = 1.95 - .9 * yum, a = x.aci + Math.sin(s * .35 + x.i) * .09; px += Math.cos(a) * 300 * uzak; py += Math.sin(a) * 112 * uzak; x.el.style.opacity = .25 + .75 * yum; }
      py += Math.sin(s * 1.6 + px * .02) * 3;
      py = Math.max(x.el.offsetHeight / 2 + 40, Math.min(H - x.el.offsetHeight / 2 - 6, py));
      x.el.style.transform = `translate(${px - x.el.offsetWidth / 2}px,${py - x.el.offsetHeight / 2}px)`;
      x.el.style.zIndex = 2 + Math.round(py / 50);
    }
  }

  /* ---- döngü ---- */
  function dongu(zaman) {
    raf = requestAnimationFrame(dongu);
    const { risk, adim, imzali } = pencere.dataset;
    if (c2) {
      c2.clearRect(0, 0, 1440, 810);
      const adet = azHareket ? 0 : risk === 'yuksek' ? 260 : risk === 'orta' ? 80 : 0;
      c2.strokeStyle = risk === 'yuksek' ? 'rgba(190,210,230,.2)' : 'rgba(190,210,230,.12)'; c2.lineWidth = 1.1; c2.beginPath();
      for (let i = 0; i < adet; i++) { const d = damlalar[i]; d.y += d.v; d.x -= d.v * .28; if (d.y > 830) { d.y = -30; d.x = Math.random() * 1700; } c2.moveTo(d.x, d.y); c2.lineTo(d.x - d.u * .28, d.y + d.u); }
      c2.stroke();
      if (risk === 'yuksek' && !azHareket && zaman > sonrakiSimsek) { simsek = 1; sonrakiSimsek = zaman + 4500 + Math.random() * 4000; setTimeout(() => gok(.22), 260); }
      if (simsek > .02) { c2.fillStyle = `rgba(200,220,255,${simsek * .2 * (Math.random() > .35 ? 1 : .3)})`; c2.fillRect(0, 0, 1440, 810); simsek *= .9; }
    }
    if (risk === 'yuksek' && !basili && adim === '3' && !imzali && zaman - sonKalp > 1500) { kalp(.28); sonKalp = zaman; }
    if (adim === '2') masaOynat(zaman);
    if (basili) {
      const o = Math.min(1, (zaman - basili) / TUTMA_MS), i = pencere.querySelector('.kv-muhurle i');
      if (!i) return birak();
      i.style.width = o * 100 + '%';
      imzaCiz(o);
      pencere.classList.toggle('kv-titre', o > .45 && !azHareket);
      if (zaman - sonVurus > 520 - 340 * o) { kalp(.3 + o * .35); sonVurus = zaman; }
      if (o >= 1) { birak(); muhurSesi(); gok(.45); imzalandi(); }
    }
  }

  // Oyunun arayüz ölçeği gibi: büyük ekranda büyümez, yalnız sığmadığında küçülür
  const olcekle = () => pencere.style.setProperty('--kv-olcek', Math.min(1, (innerWidth - 20) / 1440, (innerHeight - 20) / 810));
  addEventListener('resize', olcekle);

  return {
    masaKur,
    // Yüksek riskli rota yeni seçildiğinde gök gürler
    tehlike() { gok(.3); simsek = 1; kalp(.45); },
    ac() {
      olcekle();
      cv = pencere.querySelector('.kv-hava'); c2 = cv.getContext('2d');
      sonrakiSimsek = performance.now() + 2500; masaAnahtar = '';
      if (!raf) raf = requestAnimationFrame(dongu);
    },
    kapat() { birak(); cancelAnimationFrame(raf); raf = 0; simsek = 0; }
  };
}
