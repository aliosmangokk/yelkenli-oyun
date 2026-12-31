// Akan pirinç şevron (kullanıcı seçimi: C3, uca doğru büyüyen) + envantere yeni eşya girince Gemim'de YENİ etiketi
// ve yeni oyuncuya oyunu adım adım öğreten ok rehberi (yüz → görev al → ateş et → yelken → top → 2. görev).
// Gülle bitince marketten aldıran ok da buradadır. Aynı şevron eğitimde de kullanılır (egitim.js).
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

export function yeniEsyaRehberiKur({ profil, env, savas }) {
  const kutu = document.createElement('div');
  kutu.id = 'yeni-ok';
  kutu.hidden = true;
  const kart = document.createElement('div');
  kart.id = 'rehber-kart';
  kart.hidden = true;
  document.body.append(kutu, kart);
  let hedef = null, imza = '';

  const etiket = (el, acik) => {
    if (!el) return;
    const var_ = el.querySelector(':scope > .yeni-etiket');
    if (acik && !var_) el.insertAdjacentHTML('beforeend', '<span class="yeni-etiket">YENİ</span>');
    else if (!acik) var_?.remove();
  };

  const birak = () => { hedef?.classList.remove('yeni-hedef'); hedef = null; };
  function okCiz(rot, yazi, okUstte) {
    const yeniImza = `${rot}|${okUstte}|${yazi}`;
    if (yeniImza !== imza) {
      imza = yeniImza;
      const ok = sevronSVG(rot), plaket = `<span class="yeni-plaket">${yazi}</span>`;
      kutu.innerHTML = okUstte ? ok + plaket : plaket + ok;
    }
    kutu.hidden = false;
  }

  function isaretle(el, yazi) {
    if (hedef !== el) { birak(); hedef = el; el?.classList.add('yeni-hedef'); }
    const r = el?.getBoundingClientRect();
    // Üstünü başka bir pencere kapatıyorsa ok gösterilmez
    const ustte = r?.width && el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    if (!ustte) { kutu.hidden = true; birak(); return false; }
    const altta = r.top < innerHeight / 2; // ok düğmenin altında durup yukarı bakar
    okCiz(altta ? 0 : 180, yazi, altta);
    kutu.style.left = `${Math.max(80, Math.min(innerWidth - 80, r.left + r.width / 2))}px`;
    kutu.style.top = `${altta ? r.bottom + 6 : r.top - 6 - kutu.offsetHeight}px`;
    return true;
  }

  // Denizdeki bir noktayı (düşman gemisi) gösterir; ekran dışındaysa kenardan o yöne bakar
  function noktaIsaretle(n) {
    birak();
    if (!n) { kutu.hidden = true; return; }
    let { x, y } = n;
    if (n.disarida) {
      const dx = x - innerWidth / 2, dy = y - innerHeight / 2;
      const o = Math.min((innerWidth / 2 - 130) / (Math.abs(dx) || 1), (innerHeight / 2 - 200) / (Math.abs(dy) || 1), 1);
      x = innerWidth / 2 + dx * o; y = innerHeight / 2 + dy * o;
      okCiz(Math.round(Math.atan2(dx, -dy) * 18 / Math.PI) * 10, 'Düşman bu yönde · sağ tıkla yaklaş', true);
    } else okCiz(180, 'Sol tıkla → hedef seç', false);
    // Gemi üstündeki isim ve can barını kapatmasın diye ok onların üstünde durur; üstte yer yoksa geminin altından bakar
    let ust = y - kutu.offsetHeight - (n.disarida ? 0 : 75);
    if (!n.disarida && ust < 8) { okCiz(0, 'Sol tıkla → hedef seç', true); ust = y + 55; }
    kutu.style.left = `${Math.max(130, Math.min(innerWidth - 130, x))}px`;
    kutu.style.top = `${Math.max(8, ust)}px`;
  }

  const takiliTop = () => {
    const t = env.takili;
    return [...t.solToplar, ...t.sagToplar, ...t.onToplar].filter(Boolean).length;
  };
  const topKapasitesi = () => { const k = env.aktifKap; return k.sol + k.sag + k.on; };
  const bul = s => document.querySelector(s);
  // İlk görünen hedefi okla gösterir; hepsi kapalıysa ok gizlenir
  const sirayla = (...adimlar) => adimlar.some(([s, yazi]) => isaretle(bul(s), yazi)) || isaretle(null);
  // Market / Gemim açık değilse önce onları kapattıran ortak son adımlar
  const CIKIS = [['#env-kapat', 'Pencereyi kapat'], ['#lp-denize-btn', 'Limandan çık']];

  function yelkenRehberi(v) {
    const paket = v.yelkenRehberi;
    // Yeni oyuncunun gemisinde aynı resim bonussuz başlangıç yelkeni olarak durur; hız veren asıl yelken takılınca biter
    const takiliYelken = env.takili.yelken;
    if (takiliYelken?.gorselId === paket && takiliYelken.hizYuzde > 0) {
      profil.yelkenRehberiBitti();
      // Yelken takıldı: sırada marketten bir Demir Top alıp gemiye takmak var
      if (takiliTop() < topKapasitesi()) profil.topRehberiAyarla({ adim: 'al', taban: takiliTop() });
      return isaretle(null);
    }
    if (!env.acik) return sirayla(['#ter-kapat', 'Marketi kapat'], ['#um-depo', 'Gemim\'i aç'], ['#lp-denize-btn', 'Limandan çık']);
    const sekme = bul('#env-sekmeler [data-filtre="yelken"]');
    if (!sekme?.classList.contains('aktif')) return isaretle(sekme, 'Yelken sekmesi');
    const kartEl = bul(`[data-ylk-paket="${paket}"]`);
    if (kartEl && !kartEl.classList.contains('secili')) return isaretle(kartEl, 'Yeni yelkenin');
    isaretle(document.getElementById('ylk-aks-btn'), 'Yeni yelkenini tak');
  }

  function topRehberi(v) {
    const r = v.topRehberi;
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
        ...CIKIS
      );
    }
    if (env.acik) {
      if (bul('.top-istif-kutu.surukleniyor')) return sirayla(['#gemi-portre-kutu', 'Buraya bırak']);
      return sirayla(['#env-alt-tepsi .top-istif-kutu', 'Topu gemiye sürükle'], ['#env-sekmeler [data-filtre="top"]', 'Toplar sekmesi']);
    }
    return sirayla(['#ter-kapat', 'Marketi kapat'], ['#um-depo', 'Gemim\'i aç'], ['#lp-denize-btn', 'Limandan çık']);
  }

  const gulleRehberi = () => sirayla(
    ['#tersane-panel.acik [data-item-al="demir"]:not([disabled])', 'Demir Gülle al'],
    ['#tersane-panel.acik [data-item-al="demir"]', 'Altının yetmiyor'],
    ['#tersane-panel.acik [data-item-sec="demir"]:not(.secili)', 'Demir Gülle'],
    ['#tersane-panel.acik [data-sekme="ikmal"]:not(.aktif)', 'İtemler sekmesi'],
    ['#market-ust-btn', 'Market\'i aç'],
    ...CIKIS
  );

  // Görevler paneli Gemim / Market penceresinin arkasında açılır: önce onlar kapattırılır
  const gorevKabulRehberi = () => sirayla(
    ['#env-kapat', 'Pencereyi kapat'],
    ['#ter-kapat', 'Marketi kapat'],
    ['#gorev-sirasi:not([hidden]) [data-gs-kabul]', 'Görevi kabul et'],
    ['#gorev-sirasi:not([hidden]) [data-gs-sekme="harita"][aria-selected="false"]', 'Harita Görevleri'],
    ['#um-gorev', 'Görevler\'i aç'],
    ...CIKIS
  );

  function adimBul(v) {
    const c = v.cephane || {};
    if ((c.demir || 0) <= 0 && (c.kar || 0) <= 0 && (c.kor || 0) <= 0 && (c.firtina || 0) <= 0 && (c.havai || 0) <= 0) return 'gulle';
    if (v.yelkenRehberi) return 'yelken';
    if (v.topRehberi) return 'top';
    const [g1, g2] = v.santoriniGorevler || [];
    if (!v.rehber || !g2 || savas.harita() !== 'map3') return '';
    if (!g1.tamam) return g1.kabul ? 'av' : v.rehber.yuzdu ? 'kabul' : 'seyir';
    return g2.kabul || g2.tamam ? 'bitir' : 'kabul2';
  }

  // Her adımın açıklaması: [üst satır, metin]
  function metin(adim, v) {
    const g1 = v.santoriniGorevler?.[0];
    if (adim === 'seyir') return ['1 / 6 · Yelken aç', 'Denizde gitmek istediğin yere <b>sağ tıkla</b>. Gemin oraya yelken açar.'];
    if (adim === 'kabul') return ['2 / 6 · İlk görevin', 'Güzel, dümen artık sende. Şimdi üstteki <b>Görevler</b>\'i aç ve ilk görevi <b>kabul et</b>.'];
    if (adim === 'av') {
      const ust = `3 / 6 · Savaş · ${g1.ilerleme || 0} / ${g1.hedef} gemi`;
      if (!savas.kilitli()) return [ust, 'Bir düşman gemisinin üstüne <b>sol tıklayıp</b> onu hedef seç.'];
      if (!savas.saldiriyor()) return [ust, 'Hedef seçildi. <b>SPACE</b> tuşuna basıp ateş aç.'];
      return [ust, 'Toplar ateşte. Uzak kalırsan <b>sağ tıkla</b> yaklaş; ateşi <b>C</b> ile kesersin.'];
    }
    if (adim === 'yelken') return ['4 / 6 · Yeni yelken', 'Görev ödülün hazır. <b>Gemim</b>\'i açıp yeni yelkenini tak; daha hızlı gidersin.'];
    if (adim === 'top') return ['5 / 6 · Bir top daha', 'Marketten bir <b>Demir Top</b> alıp gemine tak. <b>10 topla</b> her atışta <b>2 gülle</b> atarsın.'];
    if (adim === 'kabul2') return ['6 / 6 · Sıradaki görev', 'Gemin güçlendi. <b>Görevler</b>\'den ikinci görevi <b>kabul et</b>.'];
    if (adim === 'bitir') return ['Hazırsın kaptan', 'Temelleri öğrendin. Görevlerini <b>Görevler</b>\'den takip et. Denizler senin.'];
    return ['Gülle bitti', '<b>Market → İtemler</b>\'den Demir Gülle al.'];
  }

  let sonAdim = '', sonAlt = '', beklemeSonu = 0, sonYer = null, yol = 0, kartImza = '';
  let gemimEl = null, yelkenSekmeEl = null, girisEkranEl = null;
  const gizle = () => { kutu.hidden = true; kart.hidden = true; birak(); };

  function guncelle() {
    if (document.hidden) return;
    const v = profil.veri;
    const gemim = gemimEl || (gemimEl = document.getElementById('um-depo'));
    const sekme = yelkenSekmeEl || (yelkenSekmeEl = document.querySelector('#env-sekmeler [data-filtre="yelken"]'));
    if (env.acik && v.gemimYeni) profil.yeniGorulduGemim();
    if (env.acik && sekme?.classList.contains('aktif') && v.yelkenSekmeYeni) profil.yeniGorulduSekme();
    etiket(gemim, v.gemimYeni);
    etiket(sekme, v.yelkenSekmeYeni);

    // Giriş ekranındayken ve batıkken rehber susar
    const girisEl = girisEkranEl || (girisEkranEl = document.getElementById('giris-ekran'));
    if (!girisEl?.classList.contains('gizli') || !savas.canli()) return gizle();
    const adim = adimBul(v), simdi = performance.now();
    if (!adim) { sonAdim = ''; return gizle(); }
    // Acele ettirme: yeni adım kısa bir nefesten sonra görünür; görev kutlaması bitmeden yelken adımı başlamaz
    const alt = adim === 'av' ? `${savas.kilitli()}${savas.saldiriyor()}` : '';
    if (adim !== sonAdim) beklemeSonu = simdi + (adim === 'yelken' && sonAdim === 'av' ? 5500 : 1600);
    else if (alt !== sonAlt) beklemeSonu = Math.max(beklemeSonu, simdi + 700);
    if (adim === 'bitir' && sonAdim === 'bitir' && simdi > beklemeSonu + 8000) return profil.rehberAyarla(null);
    sonAdim = adim; sonAlt = alt;
    if (simdi < beklemeSonu) return gizle();

    // Büyük pencere açıkken yalnız ok ve etiketi kalır, açıklama kartı pencereyi örtmez
    const [ust, yazi] = metin(adim, v);
    if (ust + yazi !== kartImza) { kartImza = ust + yazi; kart.innerHTML = `<small>${ust}</small>${yazi}`; }
    kart.hidden = ['panel-acik', 'gorev-acik'].some(c => document.body.classList.contains(c));

    const limanda = document.body.classList.contains('liman-acik');
    if (adim === 'gulle') return gulleRehberi();
    if (adim === 'yelken') return yelkenRehberi(v);
    if (adim === 'top') return topRehberi(v);
    if (adim === 'kabul' || adim === 'kabul2') return gorevKabulRehberi();
    if (adim === 'bitir') return isaretle(null);
    if (limanda) return sirayla(['#lp-denize-btn', 'Limandan çık']);

    if (adim === 'seyir') {
      const p = savas.konum();
      if (sonYer) yol += Math.min(20, Math.hypot(p.x - sonYer.x, p.z - sonYer.z));
      sonYer = { x: p.x, z: p.z };
      if (yol >= 70) { yol = 0; sonYer = null; profil.rehberAyarla({ yuzdu: true }); }
      return isaretle(null);
    }
    // av: hedef yoksa düşmanı, hedef varsa Saldırı düğmesini göster
    if (!savas.kilitli()) return noktaIsaretle(savas.dusmanEkran());
    if (!savas.saldiriyor()) return sirayla(['#sk-space', 'SPACE → ateş et']);
    isaretle(null);
  }
  setInterval(guncelle, 200);
}
