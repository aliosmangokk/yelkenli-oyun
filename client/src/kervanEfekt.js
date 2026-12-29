// Kervan panelinin canlı tarafı: riskle gelen yağmur ve şimşek, pusu masasındaki gemiler,
// basılı tutarak imza. Yalnız panel açıkken döner.
import { kervanSprite, kervanDenizi } from './render/kervanSahne.js';

const MUHUR_SESI = '/ses/kervan_muhur.ogg';
const TUTMA_MS = 1400;

export function kervanEfekt({ pencere, ses, imzaBaslayabilir, imzalandi }) {
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0, basili = 0, sonVurus = 0, sonKalp = 0, simsek = 0, sonrakiSimsek = 0, havaKirli = false;
  let cv = null, c2 = null, masaBas = 0, masaAnahtar = '', muhurSesZaman = 0;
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
    masaTazele();
  }
  // Gemi resimleri hazır oldukça harita taşlarının yerini fırtınalı deniz sahnesi alır
  function masaTazele() {
    const masa = taslar[0]?.el.parentNode;
    if (!masa) return;
    const zemin = kervanDenizi();
    if (zemin) { masa.classList.add('kv-deniz'); masa.querySelector(':scope > img').src = zemin; }
    for (const x of taslar) {
      const sp = kervanSprite(x.gemi, x.rol === 'korsan');
      if (!sp) continue;
      const img = x.el.querySelector('img');
      x.sp = sp; x.el.classList.add('kv-sprite');
      img.removeAttribute('data-saydam');
      img.src = sp.url;
    }
    masaOynat(performance.now());
  }
  // [yatay, su çizgisi (oran), genişlik px, aynalı mı] — gemiler sola bakar; soldaki korsanlar aynalanıp sana döner
  const KORSAN_YERI = [[.09, .70, 112, true], [.91, .73, 122, false], [.365, .52, 68, true]];
  function masaOynat(zaman) {
    const masa = taslar[0]?.el.parentNode;
    if (!masa) return;
    const W = masa.clientWidth, H = masa.clientHeight, s = azHareket ? 0 : zaman / 1000;
    const gec = azHareket ? 1 : Math.max(0, Math.min(1, (zaman - masaBas) / 3200)), yum = 1 - Math.pow(1 - gec, 3);
    const dostSay = taslar.filter(x => x.rol === 'dost').length;
    let dost = 0;
    for (const x of taslar) {
      let fx = .5, fy = .85, gen = 170, ayna = false, olcek = 1;
      if (x.rol === 'dost') { fx = .5 + (dostSay === 2 && dost === 0 ? -.235 : .235); fy = .78; gen = 134; dost++; }
      if (x.rol === 'korsan') {
        [fx, fy, gen, ayna] = KORSAN_YERI[x.i];
        const uzak = 1 - yum;   // ufuktan yaklaşır
        fx += (fx < .5 ? -1 : 1) * uzak * .1; fy -= uzak * .08; olcek = 1 - uzak * .4;
        x.el.style.opacity = .2 + .8 * yum;
      }
      const sal = Math.sin(s * 1.5 + fx * 9);
      const py = H * fy + sal * 2;
      x.el.style.zIndex = 2 + Math.round(fy * 20);
      const img = x.el.querySelector('img');
      if (x.sp) {
        const boy = gen * x.sp.boy / x.sp.en;
        x.el.style.width = gen + 'px';
        x.el.style.transform = `translate(${W * fx - gen / 2}px,${py - boy * x.sp.su}px)`;
        img.style.transformOrigin = `50% ${x.sp.su * 100}%`;
        img.style.transform = `scale(${ayna ? -olcek : olcek},${olcek}) rotate(${Math.sin(s * 1.1 + fx * 7) * .9}deg)`;
        x.el.querySelector('em').style.top = `${boy * x.sp.su + 6}px`;
      } else {
        x.el.style.transform = `translate(${W * fx - x.el.offsetWidth / 2}px,${Math.max(40, Math.min(H - x.el.offsetHeight - 6, py - x.el.offsetHeight * .7))}px)`;
      }
    }
  }

  /* ---- döngü ---- */
  function dongu(zaman) {
    raf = requestAnimationFrame(dongu);
    const { risk, adim, imzali } = pencere.dataset;
    if (c2) {
      const adet = azHareket ? 0 : risk === 'yuksek' ? 260 : risk === 'orta' ? 80 : 0;
      if (risk === 'yuksek' && !azHareket && zaman > sonrakiSimsek) { simsek = 1; sonrakiSimsek = zaman + 4500 + Math.random() * 4000; setTimeout(() => gok(.22), 260); }
      const cizilecek = adet > 0 || simsek > .02;
      if (havaKirli || cizilecek) {
        c2.clearRect(0, 0, 1440, 810);
        if (adet > 0) {
          c2.strokeStyle = risk === 'yuksek' ? 'rgba(190,210,230,.2)' : 'rgba(190,210,230,.12)'; c2.lineWidth = 1.1; c2.beginPath();
          for (let i = 0; i < adet; i++) { const d = damlalar[i]; d.y += d.v; d.x -= d.v * .28; if (d.y > 830) { d.y = -30; d.x = Math.random() * 1700; } c2.moveTo(d.x, d.y); c2.lineTo(d.x - d.u * .28, d.y + d.u); }
          c2.stroke();
        }
        if (simsek > .02) { c2.fillStyle = `rgba(200,220,255,${simsek * .2 * (Math.random() > .35 ? 1 : .3)})`; c2.fillRect(0, 0, 1440, 810); simsek *= .9; }
        havaKirli = cizilecek;
      }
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
      if (o >= 1) { birak(); gok(.45); imzalandi(); }
    }
  }

  // Oyunun arayüz ölçeği gibi: büyük ekranda büyümez, yalnız sığmadığında küçülür
  const olcekle = () => pencere.style.setProperty('--kv-olcek', Math.min(1, (innerWidth - 20) / 1440, (innerHeight - 20) / 810));
  addEventListener('resize', olcekle);

  // Görev tamamlanınca vuran mühür efekti (hızlanarak iniş → 220 ms'de ZANK darbe + altın halka + parlama + kontrat sarsıntısı)
  function muhurVur() {
    clearTimeout(muhurSesZaman);
    const sozlesme = pencere.querySelector('.kv-sozlesme');
    const muhur = pencere.querySelector('.kv-muhur-resim');
    const halka = pencere.querySelector('.kv-muhur-halka');
    const parla = pencere.querySelector('.kv-muhur-parla');
    const sesCal = () => { if (ses?.muhurVur) ses.muhurVur(); else muhurSesi(); };
    if (azHareket || !muhur) { sesCal(); return; }
    const VURUS = 220;
    muhur.animate([
      { opacity: 0, transform: 'translateY(-38px) scale(2.8) rotate(-26deg)', easing: 'cubic-bezier(.6,0,1,.7)' },
      { opacity: 1, transform: 'translateY(-14px) scale(1.75) rotate(-17deg)', offset: .22, easing: 'cubic-bezier(.7,0,1,.8)' },
      { opacity: 1, transform: 'scale(.86) rotate(-9deg)', offset: .4, easing: 'ease-out' },
      { opacity: 1, transform: 'scale(1.07) rotate(-9deg)', offset: .62, easing: 'ease-in-out' },
      { opacity: 1, transform: 'scale(1) rotate(-9deg)' }
    ], { duration: 550, fill: 'both' });
    muhurSesZaman = setTimeout(sesCal, VURUS);
    halka?.animate(
      [{ opacity: .95, transform: 'scale(.55)' }, { opacity: 0, transform: 'scale(2.8)' }],
      { delay: VURUS, duration: 700, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }
    );
    parla?.animate(
      [{ opacity: .88 }, { opacity: 0 }],
      { delay: VURUS, duration: 650, easing: 'ease-out', fill: 'forwards' }
    );
    sozlesme?.animate([
      { transform: 'none' },
      { transform: 'translate(-4px,5px) rotate(-.65deg)', offset: .14 },
      { transform: 'translate(2.5px,-2.5px) rotate(.35deg)', offset: .4 },
      { transform: 'translate(-1px,1px)', offset: .68 },
      { transform: 'none' }
    ], { delay: VURUS, duration: 340, fill: 'none' });
  }

  return {
    masaKur,
    masaTazele,
    muhurVur,
    // Yüksek riskli rota yeni seçildiğinde gök gürler
    tehlike() { gok(.3); simsek = 1; kalp(.45); },
    ac() {
      olcekle();
      cv = pencere.querySelector('.kv-hava'); c2 = cv.getContext('2d');
      sonrakiSimsek = performance.now() + 2500; masaAnahtar = '';
      if (!raf) raf = requestAnimationFrame(dongu);
    },
    kapat() { birak(); clearTimeout(muhurSesZaman); cancelAnimationFrame(raf); raf = 0; simsek = 0; }
  };
}
