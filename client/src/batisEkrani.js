// Batış (yenilgi) ekranı: hafif kararma, yağmur, şimşek, yanan fitil ve "yeniden yelken aç" butonu.
// Gemi ancak butona basılınca yeniden doğar; buton fitil (AYAR.oyuncuDirilme) bitince açılır.
import './batisEkrani.css';

const OFKE = [
  { buton:'YENİDEN YELKEN AÇ', sozler:[
    'Deniz bu kez kazandı.<br>Burada yalnız en güçlüler ayakta kalır.',
    'Yedi deniz, zayıfın adını hatırlamaz.',
    'Goktuga’nın tacı, ilk yarada diz çökenlere göre değil.'] },
  { buton:'İNTİKAM İÇİN YELKEN AÇ', sozler:[
    'Dipteki ataların seni izliyor.<br>Yanlarına bu kadar erken mi geleceksin?',
    'Düşmanın adını çoktan unuttu.<br>Ona kanla hatırlat.',
    'Derinlik iki kez tattı seni. Alışmasına izin verme.'] },
  { buton:'TACINI GERİ AL', sozler:[
    'İmparatorluk tam da böyle battı:<br>kaptanları boyun eğdiğinde.',
    'Kayıp taç bir kurbanı beklemiyor.<br>Bir hükümdar bekliyor.',
    'Deniz tanrıları gülüyor, kaptan.<br>Sustur onları.'] },
];

// (x,y) merkezli, r0 yarıçapından içe sarılan kıvrım; a0 başlangıç açısı (derece), yon ±1
function kivrim(x, y, r0, a0, yon, tur = 1.6) {
  let d = '';
  for (let i = 0; i <= 48; i++) {
    const k = i / 48, a = a0 * Math.PI / 180 + yon * k * tur * 2 * Math.PI, r = r0 * (1 - k * .82);
    d += (i ? 'L' : 'M') + (x + Math.cos(a) * r).toFixed(2) + ' ' + (y + Math.sin(a) * r).toFixed(2);
  }
  return `<path d="${d}"/>`;
}
const baklava = (x, y, w, h) => `<path class="dolu" d="M${x} ${y-h}L${x+w} ${y}L${x} ${y+h}L${x-w} ${y}Z"/>`;
const KOSE = `<path d="M2 92V16Q2 14 4 14H8Q14 14 14 8V4Q14 2 16 2H92"/><path class="ince" d="M7 72V22Q7 19 12 18Q18 17 18 12Q19 7 22 7H72"/>`
  + kivrim(26, 26, 11, 225, 1) + kivrim(47, 15, 6, 90, -1) + kivrim(15, 47, 6, 0, 1)
  + `<path class="ince" d="M19 19Q34 6 47 9M19 19Q6 34 9 47M34 34Q44 40 42 52M34 34Q40 44 52 42"/>`
  + baklava(36, 36, 3, 3) + `<circle class="dolu" cx="96" cy="2" r="1.4"/><circle class="dolu" cx="2" cy="96" r="1.4"/>`;
const KANAT = `<path d="M70 92C62 76 44 78 46 62S70 46 62 30S42 16 34 24"/><path class="ince" d="M70 12C58 8 50 16 54 26M70 66C58 62 56 52 62 44M46 62C34 62 28 72 34 80"/>`
  + kivrim(34, 36, 12, 270, -1, 1.9) + kivrim(36, 80, 8, 180, -1) + kivrim(62, 14, 7, 90, 1) + kivrim(55, 90, 5, 270, 1)
  + `<path class="dolu" d="M46 62Q38 52 24 55Q35 60 46 62ZM62 30Q72 34 72 46Q64 39 62 30Z"/>` + baklava(8, 36, 6, 2.5) + `<circle class="dolu" cx="18" cy="36" r="1.5"/>`;
const ALT = `<path d="M30 11H104M136 11H210"/>` + kivrim(100, 7, 5, 90, -1, 1.3) + kivrim(140, 7, 5, 90, 1, 1.3)
  + `<path class="dolu" d="M120 0L123 8L132 11L123 14L120 22L117 14L108 11L117 8Z"/>` + baklava(22, 11, 7, 2.5) + baklava(218, 11, 7, 2.5);

const kose = k => `<svg class="isleme kose ${k}" viewBox="0 0 96 96" aria-hidden="true">${KOSE}</svg>`;
const kanat = k => `<svg class="isleme kanat ${k}" viewBox="0 0 74 104" aria-hidden="true">${KANAT}</svg>`;

export function batisEkraniKur({ sure, yenidenDogus }) {
  const kok = document.createElement('div');
  kok.id = 'batis-ekran';
  kok.setAttribute('role', 'dialog');
  kok.setAttribute('aria-label', 'Gemin battı');
  kok.innerHTML = `<canvas class="yagmur"></canvas><div class="simsek"></div>
  <div class="kart">
    ${['tl', 'tr', 'bl', 'br'].map(kose).join('')}
    <svg class="pusula" viewBox="0 0 200 200" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="100" cy="100" r="88"/><circle cx="100" cy="100" r="74" stroke-width=".6" stroke-dasharray="3 5"/>
      <path d="M100 6L112 88L194 100L112 112L100 194L88 112L6 100L88 88Z" stroke-width="1.2"/>
    </svg>
    <div class="etiket"></div>
    <h2>GEMİN BATTI</h2>
    <div class="ayrac"><i></i></div>
    <p class="soz"></p>
    <p class="batiran"></p>
    <svg class="yol" viewBox="0 0 340 52" aria-hidden="true"></svg>
    <div class="btn-kap">${kanat('sol')}<button type="button"></button>${kanat('sag')}</div>
    <svg class="isleme alt-susu" viewBox="0 0 240 22" aria-hidden="true">${ALT}</svg>
  </div>`;
  document.body.appendChild(kok);

  const yol = kok.querySelector('.yol'), q = s => yol.querySelector(s);
  const FITIL = {
    ciz: (() => {
      const Y = 'M8 30C46 18 82 18 122 27S204 40 244 29Q270 21 293 22';
      const hat = (renk, w, ek = '') => `<path d="${Y}" fill="none" stroke="${renk}" stroke-width="${w}" stroke-linecap="round" ${ek}/>`;
      return `<defs>
        <radialGradient id="gulle" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#aab8c0"/><stop offset=".22" stop-color="#55646e"/><stop offset=".7" stop-color="#1b242a"/><stop offset="1" stop-color="#080b0d"/></radialGradient>
        <linearGradient id="pirincG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c4"/><stop offset=".45" stop-color="#c9a259"/><stop offset="1" stop-color="#5c4018"/></linearGradient>
        <radialGradient id="korG"><stop offset="0" stop-color="#fff8dc"/><stop offset=".25" stop-color="#ffc14d" stop-opacity=".95"/><stop offset=".6" stop-color="#ff6a1a" stop-opacity=".4"/><stop offset="1" stop-color="#ff3a00" stop-opacity="0"/></radialGradient>
        <clipPath id="sag"><rect id="kSag" y="-20" width="360" height="100"/></clipPath>
        <clipPath id="solK"><rect id="kSol" x="0" y="-20" height="100"/></clipPath>
      </defs>
      <g clip-path="url(#solK)">${hat('#171412', 5)}${hat('#4a423c', 2.2, 'stroke-dasharray="1.2 3.6" id="kul"')}</g>
      <g clip-path="url(#sag)">
        ${hat('rgba(0,0,0,.55)', 7.5, 'transform="translate(0 3)"')}
        ${hat('#4b3418', 7.5)}${hat('#a67c43', 5.6)}
        ${hat('#e8cb8d', 4.6, 'stroke-dasharray="1.6 4.4" stroke-linecap="butt"')}
        ${hat('#5d411d', 5.2, 'stroke-dasharray=".8 5.2" stroke-dashoffset="-2.6" stroke-linecap="butt"')}
        ${hat('rgba(255,240,205,.45)', 1, 'transform="translate(0 -1.8)"')}
      </g>
      <ellipse cx="315" cy="50" rx="19" ry="4" fill="#000" opacity=".5"/>
      <circle cx="315" cy="29" r="20" fill="url(#gulle)" stroke="rgba(227,204,152,.55)" stroke-width=".8"/>
      <path d="M298 34q17 8 34 0" fill="none" stroke="url(#pirincG)" stroke-width="2.4" opacity=".8"/>
      <ellipse cx="308" cy="19" rx="5" ry="3" fill="#fff" opacity=".35" transform="rotate(-35 308 19)"/>
      <rect x="291" y="16" width="13" height="12" rx="2.5" fill="url(#pirincG)" transform="rotate(-28 297 22)"/>
      <circle id="patla" cx="297" cy="22" r="30" fill="url(#korG)" opacity="0"/>
      <g id="duman" fill="#8d9aa2">${'<circle r="3" opacity="0"/>'.repeat(7)}</g>
      <circle id="hale" r="20" fill="url(#korG)"/>
      <g id="kv" stroke-linecap="round">${'<line/>'.repeat(26)}</g>
      <circle id="cekirdek" r="3.2" fill="#fffbe8"/>`;
    })(),
    ilerle(p, t) {
      if (!this.yolEl || !this.yolEl.isConnected) {
        this.yolEl = q('#kul'); this.L = this.yolEl.getTotalLength();
        this.kv = [...yol.querySelectorAll('#kv line')].map(el => ({el, om:0}));
        this.dm = [...yol.querySelectorAll('#duman circle')].map((el, i) => ({el, f:i/7, x:0, y:0}));
      }
      const k = this.yolEl.getPointAtLength(this.L * p), bitti = p >= 1;
      q('#kSag').setAttribute('x', k.x); q('#kSol').setAttribute('width', k.x);
      for (const id of ['#hale', '#cekirdek']) { q(id).setAttribute('cx', k.x); q(id).setAttribute('cy', k.y); q(id).style.display = bitti ? 'none' : ''; }
      q('#hale').setAttribute('r', 15 + Math.random() * 7);
      q('#patla').setAttribute('opacity', bitti ? .55 + Math.sin(t / 180) * .25 : 0);
      for (const c of this.kv) {
        c.om -= .045;
        if (c.om <= 0 && !bitti) { const a = -Math.PI * (.05 + Math.random() * .9), h = .6 + Math.random() * 2; Object.assign(c, {om:.4 + Math.random() * .6, x:k.x, y:k.y, vx:Math.cos(a) * h, vy:Math.sin(a) * h}); }
        if (c.om <= 0) { c.el.setAttribute('opacity', 0); continue; }
        c.x += c.vx; c.y += c.vy; c.vy += .09;
        const e = c.el; e.setAttribute('x1', c.x); e.setAttribute('y1', c.y); e.setAttribute('x2', c.x - c.vx * 2.4); e.setAttribute('y2', c.y - c.vy * 2.4);
        e.setAttribute('stroke', c.om > .6 ? '#fff1b8' : c.om > .3 ? '#ffae3a' : '#e8561c'); e.setAttribute('stroke-width', .5 + c.om); e.setAttribute('opacity', Math.min(1, c.om * 1.6));
      }
      for (const d of this.dm) {
        d.f += .008; if (d.f >= 1) { d.f = 0; d.x = k.x; d.y = k.y; }
        d.el.setAttribute('cx', d.x - d.f * 16); d.el.setAttribute('cy', d.y - d.f * 34);
        d.el.setAttribute('r', 2 + d.f * 8); d.el.setAttribute('opacity', bitti || !d.x ? 0 : .22 * (1 - d.f));
      }
    },
  };
  const btn = kok.querySelector('button'), simsek = kok.querySelector('.simsek');
  const cv = kok.querySelector('.yagmur'), c = cv.getContext('2d');
  const damla = Array.from({ length: 220 }, () => ({ x: Math.random(), y: Math.random(), h: .7 + Math.random() * .8 }));
  const sira = [0, 0, 0];
  let acik = false, kare = 0, bas = 0, sonrakiSimsek = 0, seri = 0, sonBatirilan = 0;
  const batiranEl = kok.querySelector('.batiran');

  function ciz(t) {
    if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
    c.clearRect(0, 0, cv.width, cv.height);
    c.strokeStyle = 'rgba(170,215,230,.22)'; c.lineWidth = 1; c.beginPath();
    for (const d of damla) {
      d.y += .014 * d.h; d.x -= .0022 * d.h; if (d.y > 1) { d.y = -.05; d.x = Math.random() * 1.2; }
      const x = d.x * cv.width, y = d.y * cv.height; c.moveTo(x, y); c.lineTo(x - 4 * d.h, y + 24 * d.h);
    }
    c.stroke();
    if (t > sonrakiSimsek) { sonrakiSimsek = t + 3500 + Math.random() * 3000; simsek.classList.remove('cak'); void simsek.offsetWidth; simsek.classList.add('cak'); }
    const p = Math.min(1, Math.max(0, (t - bas) / 1000 / sure));
    FITIL.ilerle(p, t);
    if (p >= 1 && btn.disabled && !btn.dataset.basildi) { btn.disabled = false; btn.classList.add('hazir'); }
    kare = requestAnimationFrame(ciz);
  }

  btn.addEventListener('click', () => {
    btn.disabled = true; btn.dataset.basildi = '1'; btn.classList.remove('hazir');
    yenidenDogus();
    // Sunucu yanıtı gelmezse buton yeniden açılsın
    setTimeout(() => { delete btn.dataset.basildi; }, 2000);
  });

  return {
    // Her HUD karesinde çağrılır. batirilan: toplam batırılan gemi (arttıysa üst üste batış serisi sıfırlanır)
    // batiran: { ad, ipucu } — kimin batırdığı ve bir dahaki sefere ne yapılabileceği
    guncelle(batik, haritaAd, batirilan, batiran) {
      const yazi = batik && batiran ? [batiran.ad ? `Batıran: ${batiran.ad}` : '', batiran.ipucu].filter(Boolean).join(' · ') : '';
      if (batik && batiranEl.textContent !== yazi) batiranEl.textContent = yazi;
      if (batik === acik) return;
      acik = batik;
      kok.classList.toggle('acik', acik);
      cancelAnimationFrame(kare);
      if (!acik) return;
      seri = batirilan > sonBatirilan ? 1 : seri + 1;
      sonBatirilan = batirilan;
      const kademe = Math.min(3, seri) - 1, o = OFKE[kademe];
      kok.querySelector('.etiket').textContent = haritaAd.toLocaleUpperCase('tr-TR');
      kok.querySelector('.soz').innerHTML = `“${o.sozler[sira[kademe]++ % o.sozler.length]}”`;
      btn.textContent = o.buton;
      btn.disabled = true; btn.classList.remove('hazir'); delete btn.dataset.basildi;
      yol.innerHTML = FITIL.ciz;
      bas = performance.now(); sonrakiSimsek = bas + 900;
      kare = requestAnimationFrame(ciz);
    },
  };
}
