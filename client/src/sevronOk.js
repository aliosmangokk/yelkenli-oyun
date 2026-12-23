// Akan pirinç şevron (kullanıcı seçimi: C3, uca doğru büyüyen) + envantere yeni eşya girince Gemim'de YENİ etiketi
// ve ödül yelkenini taktıran ok rehberi. Aynı şevron eğitimde de kullanılır (egitim.js).
import { floatYelkenOnizlemeURL } from './render/gemi.js';
import { HEDIYE_YELKEN } from './envanter.js';

// Görev ödülündeki yelken: yelkenin kendi resmiyle kare ikon
export const yelkenKaresi = y => `<span class="odul-yelken" title="${y.ad}"><img src="${floatYelkenOnizlemeURL({ ...HEDIYE_YELKEN, tohum: 101 })}" alt=""><span class="oy-yazi"><small>Hediye Yelken</small><b>1x ${y.ad}</b></span></span>`;

let sira = 0;
const UC = 'M30 0 C37 9 45 15 54 18 C58 20 57 27 51 26 C55 23 52 21 48 23 C42 20 35 16 30 11 C25 16 18 20 12 23 C8 21 5 23 9 26 C3 27 2 20 6 18 C15 15 23 9 30 0 Z';

// rot: 0 yukarı, 90 sağ, 180 aşağı, -90 sol
export function sevronSVG(rot = 0, cls = '') {
  const id = `sv${++sira}`;
  const parcalar = [[2, 1], [26, .8], [46, .62]].map(([y, o], i) =>
    `<path class="sv-uc" style="animation-delay:${(2 - i) * .16}s" transform="translate(30 ${y}) scale(${o}) translate(-30 0)" d="${UC}" fill="url(#${id})" stroke="#07131a" stroke-width="1.6" stroke-linejoin="round"/>`).join('');
  return `<svg class="sv-ok ${cls}" viewBox="0 0 60 66" style="transform:rotate(${rot}deg)" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d6"/><stop offset=".45" stop-color="#e8c67c"/><stop offset="1" stop-color="#8a6428"/></linearGradient></defs>${parcalar}</svg>`;
}

export function yeniEsyaRehberiKur({ profil, env }) {
  const kutu = document.createElement('div');
  kutu.id = 'yeni-ok';
  kutu.hidden = true;
  document.body.appendChild(kutu);
  let hedef = null, imza = '';

  const etiket = (el, acik) => {
    if (!el) return;
    const var_ = el.querySelector(':scope > .yeni-etiket');
    if (acik && !var_) el.insertAdjacentHTML('beforeend', '<span class="yeni-etiket">YENİ</span>');
    else if (!acik) var_?.remove();
  };

  function isaretle(el, yazi) {
    if (hedef !== el) { hedef?.classList.remove('yeni-hedef'); hedef = el; el?.classList.add('yeni-hedef'); }
    const r = el?.getBoundingClientRect();
    // Üstünü başka bir pencere kapatıyorsa ok gösterilmez
    const ustte = r?.width && el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    if (!ustte) { kutu.hidden = true; hedef?.classList.remove('yeni-hedef'); hedef = null; return false; }
    const altta = r.top < innerHeight / 2; // ok düğmenin altında durup yukarı bakar
    const yeniImza = `${altta}|${yazi}`;
    if (yeniImza !== imza) {
      imza = yeniImza;
      const ok = sevronSVG(altta ? 0 : 180), plaket = `<span class="yeni-plaket">${yazi}</span>`;
      kutu.innerHTML = altta ? ok + plaket : plaket + ok;
    }
    kutu.hidden = false;
    kutu.style.left = `${Math.max(80, Math.min(innerWidth - 80, r.left + r.width / 2))}px`;
    kutu.style.top = `${altta ? r.bottom + 6 : r.top - 6 - kutu.offsetHeight}px`;
    return true;
  }

  function guncelle() {
    const v = profil.veri;
    const gemim = document.getElementById('um-depo');
    const sekme = document.querySelector('#env-sekmeler [data-filtre="yelken"]');
    const yelkenAcik = env.acik && sekme?.classList.contains('aktif');
    if (env.acik && v.gemimYeni) profil.yeniGorulduGemim();
    if (yelkenAcik && v.yelkenSekmeYeni) profil.yeniGorulduSekme();
    etiket(gemim, v.gemimYeni);
    etiket(sekme, v.yelkenSekmeYeni);

    const paket = v.yelkenRehberi;
    if (!paket) return topRehberi(v);
    // Yeni oyuncunun gemisinde aynı resim bonussuz başlangıç yelkeni olarak durur; hız veren asıl yelken takılınca biter
    const takiliYelken = env.takili.yelken;
    if (takiliYelken?.gorselId === paket && takiliYelken.hizYuzde > 0) {
      profil.yelkenRehberiBitti();
      // Yelken takıldı: sırada marketten bir Demir Top alıp gemiye takmak var
      if (takiliTop() < topKapasitesi()) profil.topRehberiAyarla({ adim: 'al', taban: takiliTop() });
      return isaretle(null);
    }
    if (!env.acik) return isaretle(gemim, 'Gemim\'i aç');
    if (!yelkenAcik) return isaretle(sekme, 'Yelken sekmesi');
    const tak = document.getElementById('ylk-aks-btn');
    const kart = document.querySelector(`[data-ylk-paket="${paket}"]`);
    if (kart && !kart.classList.contains('secili')) return isaretle(kart, 'Yeni yelkenin');
    isaretle(tak, 'Yeni yelkenini tak');
  }
  const takiliTop = () => {
    const t = env.takili;
    return [...t.solToplar, ...t.sagToplar, ...t.onToplar].filter(Boolean).length;
  };
  const topKapasitesi = () => { const k = env.aktifKap; return k.sol + k.sag + k.on; };
  const bul = s => document.querySelector(s);
  // İlk görünen hedefi okla gösterir; hepsi kapalıysa ok gizlenir
  const sirayla = (...adimlar) => adimlar.some(([s, yazi]) => isaretle(bul(s), yazi)) || isaretle(null);

  function topRehberi(v) {
    const r = v.topRehberi;
    if (!r) return isaretle(null);
    if (takiliTop() > r.taban) { profil.topRehberiAyarla(null); return isaretle(null); }
    const cantada = env.kutular().some(e => e?.tip === 'top');
    if (r.adim === 'al' && cantada) profil.topRehberiAyarla({ ...r, adim: 'tak' });
    else if (r.adim === 'tak' && !cantada) profil.topRehberiAyarla({ ...r, adim: 'al' });

    if (v.topRehberi.adim === 'al') {
      return sirayla(
        ['#tersane-panel.acik [data-topal="1"]:not([disabled])', 'Bir Demir Top al'],
        ['#tersane-panel.acik [data-top-sec="1"]:not(.secili)', 'Demir Top'],
        ['#tersane-panel.acik [data-sekme="toplar"]:not(.aktif)', 'Toplar sekmesi'],
        ['#market-ust-btn', 'Market\'i aç'],
        ['#env-kapat', 'Pencereyi kapat'],
        ['#lp-denize-btn', 'Limandan çık']
      );
    }
    if (env.acik) {
      if (bul('.top-istif-kutu.surukleniyor')) return sirayla(['#gemi-portre-kutu', 'Buraya bırak']);
      return sirayla(['#env-alt-tepsi .top-istif-kutu', 'Topu gemiye sürükle'], ['#env-sekmeler [data-filtre="top"]', 'Toplar sekmesi']);
    }
    return sirayla(['#ter-kapat', 'Marketi kapat'], ['#um-depo', 'Gemim\'i aç'], ['#lp-denize-btn', 'Limandan çık']);
  }
  setInterval(guncelle, 200);
}
