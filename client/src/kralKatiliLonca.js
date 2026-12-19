// Gizli Koy Loncası (Kral Katili Sikkesi Karaborsası) + [Tab] Canlı PvP & Kral Katili Sıralama Tablosu
// Liman/ada seçildiğinde yalnızca LONCA_KONUMLAR içine { x, z, ad, konusmaR } eklenmesi yeterlidir; dünya-içi iskele madalyonu otomatik aktif olur.
import * as THREE from 'three';
import { haritaBul } from '../../shared/haritalar.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { aileItibarTemizle, dostAileIdBul, aileCephaneciBonusu, AILE_ITIBAR_ATESKES_ESIK, AILE_ITIBAR_DOST_ESIK } from '../../shared/aileler.js';
import { filoAdalariTemizle, FILO_ADALARI } from '../../shared/haritaCanlilik.js';
import { filoArma } from './filoArma.js';
import { paraMetinHTML } from './paraIkon.js';
import cellatSancagiImg from './assets/yelkenler/cellat_sancagi.webp';
import suikastciImg from './assets/yelkenler/suikastci.webp';
import karaLotusYelkenImg from './assets/yelkenler/kara_lotus.webp';
import kizilKorsanYelkenImg from './assets/yelkenler/kizil_korsan.webp';
import kuzeyFlamaYelkenImg from './assets/yelkenler/kuzey_flama.webp';

export const LONCA_KONUMLAR = {
  map1: { x: 196, z: -146, ad: 'Kaplan Koyu · Kral Katili Pazarı', konusmaR: 165 },
  map2: null
};

export const SIKKE_IKON_SVG = `<svg viewBox="0 0 28 28" width="18" height="18" aria-hidden="true" style="flex-shrink:0;display:block">
  <circle cx="14" cy="14" r="12" fill="#b87b28" stroke="#291406" stroke-width="1.6"/>
  <circle cx="14" cy="14" r="9.6" fill="#3d100c" stroke="#ffd275" stroke-width="1.2"/>
  <polygon points="8,17 10.5,10.5 14,13.5 17.5,10.5 20,17" fill="#ffd670"/>
  <path d="M14 5.5 L14 22.5" stroke="#ff4538" stroke-width="2" stroke-linecap="round"/>
</svg>`;

const MADALYON_ONIZLEME_SVG = `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
  <circle cx="24" cy="24" r="21" fill="#3b0e0a" stroke="#e5b45b" stroke-width="2.4"/>
  <polygon points="10,33 15,19 21,25.5 27,20 33,25.5 38,19 38,33" fill="#ffd46e" stroke="#220c06" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M24 7 L26.5 26 L24 41 L21.5 26 Z" fill="#ff3e30"/>
  <path d="M17.5 16 L30.5 16" stroke="#ffe7a8" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;

const PERCIN_ONIZLEME_SVG = `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
  <rect x="4" y="4" width="40" height="40" rx="6" fill="#23170e" stroke="#cfa058" stroke-width="1.8"/>
  <rect x="10" y="14" width="28" height="20" rx="3" fill="#4f331c" stroke="#eab968" stroke-width="1.6"/>
  <circle cx="15" cy="19" r="2" fill="#ffd98a"/><circle cx="33" cy="19" r="2" fill="#ffd98a"/>
  <circle cx="15" cy="29" r="2" fill="#ffd98a"/><circle cx="33" cy="29" r="2" fill="#ffd98a"/>
  <path d="M24 18 V30 M18 24 H30" stroke="#7cffb8" stroke-width="2.8" stroke-linecap="round"/>
</svg>`;

const CELLAT_YELKEN_SVG = `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
  <rect x="4" y="4" width="40" height="40" rx="6" fill="#180707" stroke="#e06652" stroke-width="1.8"/>
  <path d="M13 10 H35 L33 36 L24 40 L15 36 Z" fill="#260909" stroke="#ffd275" stroke-width="1.5"/>
  <circle cx="24" cy="22" r="5.5" fill="#f7ebd2"/>
  <circle cx="22" cy="22" r="1.3" fill="#ff2e24"/><circle cx="26" cy="22" r="1.3" fill="#ff2e24"/>
  <path d="M17 31 L31 15 M31 31 L17 15" stroke="#ff4d3d" stroke-width="1.8" stroke-linecap="round"/>
</svg>`;

const sayi = n => Number(n || 0).toLocaleString('tr-TR');

function escHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => (
    c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;'
  ));
}

export function kralKatiliLoncaKur({
  profil,
  env,
  agAl,
  aktifHaritaAl,
  pvpLiderIdAl,
  benimPvpSeriAl,
  oyuncuAl,
  kamera,
  digerPanelleriKapat,
  rozetDegisti,
  gemiDegisti,
  gemiPortreleri = {},
  filoListesiAl = () => [],
  ekonomiGuncelle,
  bildir,
  ses
}) {
  let loncaAcik = false;
  let tabloAcik = false;
  let tabloSekme = 'xp'; // 'xp' | 'sikke' | 'filo' | 'itibar'

  // Modüler dünya-içi iskele işareti (LONCA_KONUMLAR[haritaId] tanımlandığında otomatik görünür)
  const katman = document.getElementById('isim-katman') || document.body;
  const isaret = document.createElement('div');
  isaret.className = 'gv-isaret kkl-isaret';
  isaret.style.display = 'none';
  isaret.innerHTML = `
    <div class="gv-halka"></div><div class="gv-halka gv-h2"></div>
    <button type="button" class="gv-madalyon" aria-label="Kral Katili Pazarı">${MADALYON_ONIZLEME_SVG}</button>
    <div class="gv-ipucu">
      <div class="gv-mini">${MADALYON_ONIZLEME_SVG}</div>
      <div>
        <b>Kral Katili Pazarı</b>
        <i>Kaplan Koyu · Gizli Koy Loncası</i>
        <span class="gv-rozet">KRAL KATİLİ SİKKESİ</span>
        <span class="gv-tik">🖱 Pazarı açmak için tıkla</span>
      </div>
    </div>`;
  katman.appendChild(isaret);

  // 1) Gizli Koy Loncası Modalı
  const loncaArka = document.createElement('div');
  loncaArka.id = 'kkl-lonca-modal';
  loncaArka.className = 'kkl-arka';
  loncaArka.innerHTML = `<div class="kkl-pencere" role="dialog" aria-modal="true"></div>`;
  document.body.appendChild(loncaArka);
  const loncaPencere = loncaArka.firstElementChild;

  // 2) [Tab] Canlı PvP & Kral Katili Sıralaması Modalı
  const tabloArka = document.createElement('div');
  tabloArka.id = 'kkl-tablo-modal';
  tabloArka.className = 'kkl-arka';
  tabloArka.innerHTML = `<div class="kkl-pencere kkl-tablo-pencere" role="dialog" aria-modal="true"></div>`;
  document.body.appendChild(tabloArka);
  const tabloPencere = tabloArka.firstElementChild;

  loncaArka.addEventListener('click', e => { if (e.target === loncaArka) loncaAcKapa(false); });
  tabloArka.addEventListener('click', e => { if (e.target === tabloArka) tabloAcKapa(false); });

  function loncaCiz() {
    if (!loncaAcik) return;
    const v = profil.veri;
    const sikke = v.kralKatiliSikke || 0;
    const rozetSahip = Array.isArray(v.sahipRozetler) && v.sahipRozetler.includes('kral_katili');
    const rozetTakili = v.seciliRozet === 'kral_katili';
    const yelkenSahip = !!v.sahipCellatYelken;
    const aktifYel = env?.takili?.yelken;
    const yelkenTakili = aktifYel?.seriId === 'cellat_sancagi' || aktifYel?.gorselId === 'cellat_sancagi';
    const suikastciModel = GEMI_MODELLERI.find(m => m.id === 'suikastci');
    const suikastciFiyat = suikastciModel?.fiyat || 100;
    const suikastciSahip = Array.isArray(v.sahipGemiler) && v.sahipGemiler.includes('suikastci');
    const suikastciAktif = v.gemiModeli === 'suikastci';
    const suikastciOnizleme = gemiPortreleri?.suikastci || suikastciImg;

    loncaPencere.innerHTML = `
      <div class="kkl-ust">
        <div class="kkl-ust-sol">
          <div class="kkl-baslik">Gizli Koy Loncası · Karaborsa</div>
          <p class="kkl-hikaye">"Bu sularda kral yok kaptan; yalnızca henüz batırılmamış olanlar var. Gizli koyların loncası kimin haklı olduğuna bakmaz: Arka arkaya gemi gömene de, o kabadayıyı indirip sancağını sökene de aynı sikkeyi sayar."</p>
        </div>
        <div class="kkl-ust-sag">
          <div class="kkl-bakiye">${SIKKE_IKON_SVG}<span>${sayi(sikke)} Kral Katili Sikkesi</span></div>
          <button type="button" class="kkl-kapat" data-kkl-kapat="lonca" aria-label="Kapat">✕</button>
        </div>
      </div>

      <div class="kkl-izgara">
        <div class="kkl-kart">
          <div class="kkl-ikon">${PERCIN_ONIZLEME_SVG}</div>
          <div class="kkl-govde">
            <div class="kkl-kart-ad">Güverte Perçin Kiti (+5 Batma)</div>
            <div class="kkl-kart-aciklama">Kurulu ve yıpranmış tüm güvertelerine anında +5 batma dayanıklılığı ekler.</div>
          </div>
          <button type="button" class="kkl-btn" data-kkl-aksiyon="percin" ${sikke < 12 ? 'disabled' : ''}>
            ${SIKKE_IKON_SVG}<span>12 Sikke</span>
          </button>
        </div>

        <div class="kkl-kart">
          <div class="kkl-ikon">${MADALYON_ONIZLEME_SVG}</div>
          <div class="kkl-govde">
            <div class="kkl-kart-ad">Kral Katili Madalyonu</div>
            <div class="kkl-kart-aciklama">Can barının solundaki yuvarlak madalyona takılan kalıcı Kırık Taç &amp; Hançer arması.</div>
          </div>
          <button type="button" class="kkl-btn${rozetTakili ? ' secili' : ''}" data-kkl-aksiyon="rozet" ${!rozetSahip && sikke < 25 ? 'disabled' : ''}>
            ${rozetSahip ? `<span>${rozetTakili ? '✓ Kuşanıldı' : 'Kuşan'}</span>` : `${SIKKE_IKON_SVG}<span>25 Sikke</span>`}
          </button>
        </div>

        <div class="kkl-kart">
          <div class="kkl-ikon"><img src="${cellatSancagiImg}" alt="Cellat Sancağı" width="46" height="46" style="width:46px;height:46px;object-fit:contain;filter:drop-shadow(0 2px 5px #000)"></div>
          <div class="kkl-govde">
            <div class="kkl-kart-ad">Cellat Sancağı &amp; Zırhı</div>
            <div class="kkl-kart-aciklama">Özel Kral Katili yelkeni + siyah, çelik grisi ve koyu kırmızı zırhlı gövde kaplaması (+%25 Hız &amp; Dönüş).</div>
          </div>
          <button type="button" class="kkl-btn${yelkenTakili ? ' secili' : ''}" data-kkl-aksiyon="yelken" ${!yelkenSahip && sikke < 60 ? 'disabled' : ''}>
            ${yelkenSahip ? `<span>${yelkenTakili ? '✓ Kuşanıldı' : 'Kuşan'}</span>` : `${SIKKE_IKON_SVG}<span>60 Sikke</span>`}
          </button>
        </div>

        <div class="kkl-kart kkl-vitrin">
          <div class="kkl-ikon kkl-vitrin-ikon">
            <img src="${suikastciOnizleme}" alt="Suikastçi" width="66" height="66" class="kkl-vitrin-gemi">
            <img src="${suikastciImg}" alt="Suikastçi Sancağı" width="32" height="32" class="kkl-vitrin-sancak">
          </div>
          <div class="kkl-govde">
            <div class="kkl-kart-ad">Suikastçi · Özel Gemi Tasarımı <span class="kkl-etiket">BARBAROS AVCI CLİPPER</span></div>
            <div class="kkl-kart-aciklama">Zırhlı siyah kanatlı melek 3D gövde, 3 eğik direk Akdeniz Latin yelken (×1.49), pruva flaması ve Suikastçi Sancağı · <b>1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil</b>.</div>
          </div>
          <button type="button" class="kkl-btn${suikastciAktif ? ' secili' : ''}" data-kkl-aksiyon="suikastci" ${suikastciAktif ? 'disabled' : (!suikastciSahip && sikke < suikastciFiyat ? 'disabled' : '')}>
            ${suikastciAktif ? '<span>✓ Aktif Gemi</span>' : suikastciSahip ? '<span>⚓ Gemiye Geç</span>' : `${SIKKE_IKON_SVG}<span>${suikastciFiyat} Sikke</span>`}
          </button>
        </div>
      </div>

      <div class="kkl-alt-bilgi">
        <span><b>Nasıl Kazanılır?</b> Batmadan her PvP batırmada o anki serin kadar (<b>×1 → +1, ×2 → +2, ×3 → +3...</b>), serili bir kaptanı batırdığında ise onun serisi kadar ek sikke kazanırsın.</span>
      </div>
    `;

    loncaPencere.querySelector('[data-kkl-kapat="lonca"]')?.addEventListener('click', () => loncaAcKapa(false));
    loncaPencere.querySelectorAll('[data-kkl-aksiyon]').forEach(btn => {
      btn.addEventListener('click', () => aksiyonIsle(btn.dataset.kklAksiyon));
    });
  }

  function aksiyonIsle(tur) {
    if (tur === 'percin') {
      const r = profil.percinKitiAl(12, 5);
      if (!r.ok) { ses?.esyaSec?.('hata'); bildir?.(r.hata, '#ff8470'); return; }
      ses?.satinAl?.();
      ekonomiGuncelle?.();
      bildir?.(`🛡️ Güverte Perçin Kiti uygulandı: ${r.onarilan} kurulu güverteye +5 batma dayanıklılığı eklendi!`, '#72ffb8');
      loncaCiz();
    } else if (tur === 'rozet') {
      const r = profil.rozetSatinAl('kral_katili', 25);
      if (!r.ok) { ses?.esyaSec?.('hata'); bildir?.(r.hata, '#ff8470'); return; }
      if (r.zaten) ses?.esyaSec?.('sec');
      else ses?.satinAl?.();
      rozetDegisti?.(profil.veri.seciliRozet);
      bildir?.(
        r.zaten
          ? (r.takili ? '🗡️ Kral Katili Madalyonu can barına kuşanıldı!' : '⚙ Kral Katili Madalyonu çıkarıldı.')
          : '🗡️ Kral Katili Madalyonu açıldı ve can barına kuşanıldı!',
        '#ffd56b'
      );
      loncaCiz();
    } else if (tur === 'yelken') {
      const zaten = !!profil.veri.sahipCellatYelken;
      if (!zaten) {
        const r = profil.cellatYelkenAl(60);
        if (!r.ok) { ses?.esyaSec?.('hata'); bildir?.(r.hata, '#ff8470'); return; }
        env?.cellatYelkenTak?.(true);
        ses?.satinAl?.();
        ekonomiGuncelle?.();
        bildir?.('🏴‍☠️ Cellat Sancağı açıldı ve gemine çekildi!', '#ff9468');
      } else {
        const aktifYel = env?.takili?.yelken;
        const takiliydi = aktifYel?.seriId === 'cellat_sancagi' || aktifYel?.gorselId === 'cellat_sancagi';
        env?.cellatYelkenTak?.(!takiliydi);
        ses?.yelkenTak?.();
        bildir?.(!takiliydi ? '🏴‍☠️ Cellat Sancağı gemine çekildi!' : '⛵ Sade Keten Yelken\'e dönüldü.', '#ffd56b');
      }
      loncaCiz();
    } else if (tur === 'suikastci') {
      const m = GEMI_MODELLERI.find(x => x.id === 'suikastci');
      if (!m) return;
      const sahip = Array.isArray(profil.veri.sahipGemiler) && profil.veri.sahipGemiler.includes('suikastci');
      if (!sahip) {
        const r = profil.gemiAl('suikastci');
        if (!r.ok) { ses?.esyaSec?.('hata'); bildir?.(r.hata, '#ff8470'); return; }
        ses?.satinAl?.();
        gemiDegisti?.(r.model || m, false);
        ekonomiGuncelle?.();
        bildir?.('🗡️ Suikastçi tasarımı açıldı ve amiral gemin olarak suya indirildi!', '#ff7868');
      } else {
        if (profil.veri.gemiModeli === 'suikastci') return;
        profil.gemiSec('suikastci');
        ses?.esyaSec?.('sec');
        gemiDegisti?.(m, false);
        ekonomiGuncelle?.();
        bildir?.('🗡️ Suikastçi gemisine geçildi!', '#ffd56b');
      }
      loncaCiz();
    }
  }

  function tabloCiz() {
    if (!tabloAcik) return;
    const v = profil.veri;
    const ag = agAl?.();
    const hCfg = haritaBul(aktifHaritaAl?.() || 'map1');
    const liderId = pvpLiderIdAl?.() || '';
    const benimId = ag?.id || 'yerel';

    let liste = [];
    if (ag?.bagli && Array.isArray(ag.profiller) && ag.profiller.length) {
      liste = ag.profiller.map(p => ({
        id: p.id,
        ad: p.ad || 'Kaptan',
        seviye: p.seviye || 1,
        xp: p.xp || ((p.seviye || 1) * 450),
        batirilan: p.batirilan || 0,
        filoKisaltma: p.filoKisaltma || '',
        pvpSeri: p.pvpSeri || 0,
        pvpSkor: p.pvpSkor || 0,
        sikke: p.id === benimId ? (v.kralKatiliSikke || 0) : (p.kralKatiliSikke || p.kralKatiliPuan || 0),
        kralKatiliPuan: p.kralKatiliPuan || 0,
        benim: p.id === benimId,
        lider: !!(liderId && p.id === liderId && (p.pvpSeri || 0) >= 1)
      }));
    } else {
      const s = benimPvpSeriAl?.() || 0;
      const benimXp = (v.seviye || 1) * 500 + (v.xp || 0);
      liste = [
        {
          id: 'yerel',
          ad: v.ad || 'Kaptan',
          seviye: v.seviye || 1,
          xp: benimXp,
          batirilan: v.batirilan || 0,
          filoKisaltma: v.filoKopya?.kisaltma || '',
          pvpSeri: s,
          pvpSkor: v.pvpBatirilan || 0,
          sikke: v.kralKatiliSikke || 0,
          kralKatiliPuan: v.kralKatiliPuan || 0,
          benim: true,
          lider: s >= 1
        }
      ];
    }

    const sekmelerHtml = `<div class="fp-sekmeler" style="margin-bottom:10px">${[
      ['xp', '⭐ XP Sıralaması'],
      ['sikke', '🪙 Kral Katili Sikkesi'],
      ['filo', '🛡 Filo Sıralaması'],
      ['itibar', '🏴‍☠️ Aile İtibarları']
    ].map(([id, etiket]) => `<button type="button" class="fp-tab${tabloSekme === id ? ' aktif' : ''}" data-tablo-sekme="${id}">${etiket}</button>`).join('')}</div>`;

    let icerikHtml = '';
    if (tabloSekme === 'xp') {
      const xpSirali = [...liste].sort((a, b) => (b.seviye - a.seviye) || (b.xp - a.xp));
      icerikHtml = `
        <div class="kkl-sicil-serit">
          <div class="kkl-sicil-kutu"><span>Seviyen</span><b>Sv.${sayi(v.seviye || 1)}</b></div>
          <div class="kkl-sicil-kutu"><span>Mevcut XP</span><b>${sayi(v.xp || 0)}</b></div>
          <div class="kkl-sicil-kutu"><span>Batırılan Gemi</span><b>${sayi(v.batirilan || 0)}</b></div>
          <div class="kkl-sicil-kutu"><span>Korsan Namı</span><b>${sayi(v.korsanNami || 0)}</b></div>
        </div>
        <div class="kkl-tablo-sarma">
          <table class="kkl-tablo">
            <thead><tr><th>#</th><th>Kaptan</th><th>Seviye</th><th>Batırılan</th><th class="sag">Toplam XP</th></tr></thead>
            <tbody>
              ${xpSirali.map((o, idx) => `<tr class="${o.benim ? 'benim' : ''}">
                <td>${idx + 1}</td>
                <td><span class="kkl-isim-hucre"><b>${escHtml(o.ad)}</b>${o.filoKisaltma ? `<i class="kkl-sv">[${escHtml(o.filoKisaltma)}]</i>` : ''}${o.benim ? '<span class="kkl-etiket katil">Sen</span>' : ''}</span></td>
                <td>Sv.${o.seviye}</td>
                <td>${sayi(o.batirilan)}</td>
                <td class="sag vurgu">${sayi(o.xp)} XP</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    } else if (tabloSekme === 'sikke') {
      let enYuksekKatil = 0;
      for (const o of liste) if (o.kralKatiliPuan > enYuksekKatil) enYuksekKatil = o.kralKatiliPuan;
      const sikkeSirali = [...liste].sort((a, b) => (b.sikke - a.sikke) || (b.kralKatiliPuan - a.kralKatiliPuan) || (b.pvpSkor - a.pvpSkor));
      icerikHtml = `
        <div class="kkl-sicil-serit">
          <div class="kkl-sicil-kutu"><span>Kral Katili Sikkesi</span><b>${sayi(v.kralKatiliSikke || 0)}</b></div>
          <div class="kkl-sicil-kutu"><span>PvP Batırma</span><b>${sayi(v.pvpBatirilan || 0)}</b></div>
          <div class="kkl-sicil-kutu"><span>En İyi Seri</span><b>×${sayi(v.enIyiPvpSeri || 0)}</b></div>
          <div class="kkl-sicil-kutu"><span>Kral Katili Puanı</span><b>+${sayi(v.kralKatiliPuan || 0)}</b></div>
        </div>
        <div class="kkl-tablo-sarma">
          <table class="kkl-tablo">
            <thead><tr><th>#</th><th>Kaptan</th><th>Aktif Seri</th><th>PvP Batırma</th><th class="sag">Kral Katili Sikkesi</th></tr></thead>
            <tbody>
              ${sikkeSirali.map((o, idx) => {
                const basKatil = enYuksekKatil >= 3 && o.kralKatiliPuan === enYuksekKatil;
                return `<tr class="${o.benim ? 'benim' : ''}">
                  <td>${idx + 1}</td>
                  <td><span class="kkl-isim-hucre"><b>${escHtml(o.ad)}</b><i class="kkl-sv">Sv.${o.seviye}</i>${o.lider ? `<span class="kkl-etiket lider">☠ ×${o.pvpSeri} Lider</span>` : ''}${basKatil ? `<span class="kkl-etiket katil">🗡️ Baş Katil</span>` : ''}</span></td>
                  <td>${o.pvpSeri >= 1 ? `×${sayi(o.pvpSeri)}` : '—'}</td>
                  <td>${sayi(o.pvpSkor)}</td>
                  <td class="sag vurgu">${sayi(o.sikke)} Sikke</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>`;
    } else if (tabloSekme === 'filo') {
      const adalar = filoAdalariTemizle(v.filoAdalari);
      const adaSay = fid => FILO_ADALARI.filter(a => adalar[a.id]?.sahipFiloId === fid).length;
      const hamFilolar = filoListesiAl?.() || [];
      const filoMap = new Map();
      for (const f of hamFilolar) filoMap.set(f.id, { ...f });
      if (v.filoKopya?.id && !filoMap.has(v.filoKopya.id)) {
        filoMap.set(v.filoKopya.id, {
          id: v.filoKopya.id,
          ad: v.filoKopya.ad || 'Filom',
          kisaltma: v.filoKopya.kisaltma || 'FLO',
          renk: v.filoKopya.renk || '#e2b035',
          uyeSayi: v.filoKopya.uyeler?.length || 1,
          aktif: v.filoKopya.aktif || 1,
          vergiOran: v.filoKopya.vergiOran || 0,
          hazineAltin: v.filoKopya.hazineAltin || 0
        });
      }
      if (!filoMap.size) {
        filoMap.set('f_demirtac0001', { id: 'f_demirtac0001', ad: 'Demir Taç Öncüleri', kisaltma: 'DTC', renk: '#d4a756', uyeSayi: 1, aktif: 1, vergiOran: 0, hazineAltin: 0 });
      }
      const siraliFilolar = [...filoMap.values()]
        .map(f => ({ ...f, adaSayi: adaSay(f.id), benim: !!(v.filoKopya?.id && f.id === v.filoKopya.id) }))
        .sort((a, b) => (b.adaSayi - a.adaSayi) || ((b.hazineAltin || 0) - (a.hazineAltin || 0)) || (b.uyeSayi - a.uyeSayi));
      icerikHtml = `
        <div class="kkl-tablo-sarma">
          <table class="kkl-tablo">
            <thead><tr><th>#</th><th>Filo</th><th>Üye</th><th>Filo Adası</th><th>Vergi</th><th class="sag">Hazine</th></tr></thead>
            <tbody>
              ${siraliFilolar.map((f, idx) => `<tr class="${f.benim ? 'benim' : ''}">
                <td>${idx + 1}</td>
                <td><span class="kkl-isim-hucre"><span style="display:inline-flex;transform:scale(.75)">${filoArma(f.kisaltma, f.renk)}</span><b>${escHtml(f.ad)}</b> <i class="kkl-sv">[${escHtml(f.kisaltma)}]</i></span></td>
                <td>${f.uyeSayi || 1} / 10</td>
                <td><b>${f.adaSayi}</b> Ada</td>
                <td>%${Number(f.vergiOran) || 0}</td>
                <td class="sag vurgu">${paraMetinHTML(f.hazineAltin || 0, 'altin', { boyut: 14 })}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    } else {
      // Aile İtibarları — Her ailenin adının yanında ona ait gemi yelkeni kare kutucuk şeklinde!
      const itibar = aileItibarTemizle(v.aileItibar);
      const kesilen = v.aileKesilen || {};
      const dostId = dostAileIdBul(itibar);
      const cephane = aileCephaneciBonusu(itibar);
      const aileler = [
        {
          id: 'lotus',
          ad: 'Kara Lotus Hanedanı',
          bolge: 'Map 3 · Batı Aztek Piramidi',
          yelken: karaLotusYelkenImg,
          renk: '#3ee8c4',
          puan: itibar.lotus,
          batirilan: kesilen.lotus || 0,
          cephaneci: 'Lotus Sis & Hız Tılsımı (+%6 Hız & Dönüş)'
        },
        {
          id: 'kizilbas',
          ad: 'Kara Kanlı Kızılbaşlar',
          bolge: 'Map 3 · Doğu Rasathane Kalesi',
          yelken: kizilKorsanYelkenImg,
          renk: '#ff6e5a',
          puan: itibar.kizilbas,
          batirilan: kesilen.kizilbas || 0,
          cephaneci: 'Kızılbaş Barut & Zırh Perçini (+2 Zırh & +%4 Hasar)'
        },
        {
          id: 'kuzey_filo',
          ad: 'Kuzey Buzul Filosu',
          bolge: 'Map 2 · Donmuş Kuzey Fiyordu',
          yelken: kuzeyFlamaYelkenImg,
          renk: '#7ce4ff',
          puan: null,
          batirilan: kesilen.kuzey_filo || 0,
          cephaneci: 'Buzul Fiyort Lordu (25/25)'
        }
      ];
      const durumBadge = a => {
        if (a.puan === null) return `<span style="color:#7ce4ff;font-weight:700">Düşman Filo</span>`;
        if (a.puan >= AILE_ITIBAR_DOST_ESIK) return `<span style="color:#7ef0a6;font-weight:700">🏰 Dost Kale (+${a.puan})</span>`;
        if (a.puan <= -AILE_ITIBAR_ATESKES_ESIK) return `<span style="color:#ff8a7a;font-weight:700">⚔️ Düşman (${a.puan})</span>`;
        return `<span style="color:#e6d4ae;font-weight:700">🕊️ Ateşkes (${a.puan >= 0 ? '+' : ''}${a.puan})</span>`;
      };
      icerikHtml = `
        <div class="kkl-tablo-sarma">
          <table class="kkl-tablo">
            <thead><tr><th>Korsan Ailesi</th><th>Bölge</th><th>Batırılan</th><th>İtibar &amp; Durum</th><th class="sag">Dost Kale Bonusu</th></tr></thead>
            <tbody>
              ${aileler.map(a => `<tr class="${dostId === a.id ? 'benim' : ''}">
                <td>
                  <span class="kkl-isim-hucre" style="gap:10px">
                    <span style="width:38px;height:38px;border-radius:5px;overflow:hidden;border:1.5px solid ${a.renk};background:#0d1014;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,.65)">
                      <img src="${a.yelken}" alt="${escHtml(a.ad)}" style="width:100%;height:100%;object-fit:cover;display:block">
                    </span>
                    <b style="color:${a.renk}">${escHtml(a.ad)}</b>
                  </span>
                </td>
                <td style="color:#c9b898;font-size:11.5px">${escHtml(a.bolge)}</td>
                <td><b>${sayi(a.batirilan)}</b> Gemi</td>
                <td>${durumBadge(a)}</td>
                <td class="sag" style="font-size:11.5px;color:${dostId === a.id ? '#88ffb8' : '#b8a88a'}">${escHtml(a.cephaneci)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
        ${cephane ? `<div style="margin-top:8px;padding:7px 10px;border-radius:4px;background:rgba(28,62,42,.55);border:1px solid rgba(114,255,184,.4);color:#b6ffd8;font-size:12px">⚓ Aktif Aile Cephanecisi: <b>${escHtml(cephane.ad)}</b></div>` : ''}`;
    }

    tabloPencere.innerHTML = `
      <div class="kkl-ust">
        <div class="kkl-ust-sol">
          <div class="kkl-baslik">${escHtml(hCfg.ad)} · Sıralama &amp; Aile İtibarları</div>
          <div class="kkl-alt-baslik">XP · Kral Katili Sikkesi · Filo Sıralaması · Batırılan NPC Aileleri</div>
        </div>
        <div class="kkl-ust-sag">
          <div class="kkl-bakiye">${SIKKE_IKON_SVG}<span>${sayi(v.kralKatiliSikke || 0)} Sikke</span></div>
          <button type="button" class="kkl-kapat" data-kkl-kapat="tablo" aria-label="Kapat">✕</button>
        </div>
      </div>
      ${sekmelerHtml}
      ${icerikHtml}
      <div class="kkl-alt-bilgi">
        <span><b>[Tab]</b> ile aç/kapat · Kara Lotus batırdıkça Kızılbaş sempatisi, Kızılbaş batırdıkça Kara Lotus sempatisi artar (+1.000'de Dost Kale açılır).</span>
      </div>
    `;

    tabloPencere.querySelectorAll('[data-tablo-sekme]').forEach(btn => {
      btn.addEventListener('click', () => {
        tabloSekme = btn.dataset.tabloSekme;
        ses?.esyaSec?.('sec');
        tabloCiz();
      });
    });

    tabloPencere.querySelector('[data-kkl-kapat="tablo"]')?.addEventListener('click', () => tabloAcKapa(false));
  }

  function loncaAcKapa(zorla) {
    const hedef = typeof zorla === 'boolean' ? zorla : !loncaAcik;
    if (hedef) {
      tabloAcik = false;
      tabloArka.classList.remove('acik');
      digerPanelleriKapat?.();
    }
    loncaAcik = hedef;
    loncaArka.classList.toggle('acik', loncaAcik);
    if (loncaAcik) loncaCiz();
  }

  function tabloAcKapa(zorla) {
    const hedef = typeof zorla === 'boolean' ? zorla : !tabloAcik;
    if (hedef) {
      loncaAcik = false;
      loncaArka.classList.remove('acik');
      digerPanelleriKapat?.();
    }
    tabloAcik = hedef;
    tabloArka.classList.toggle('acik', tabloAcik);
    if (tabloAcik) tabloCiz();
  }

  function kapatHepsi() {
    loncaAcik = false;
    tabloAcik = false;
    loncaArka.classList.remove('acik');
    tabloArka.classList.remove('acik');
  }

  // Dünya-içi modüler iskele işareti izdüşümü (LONCA_KONUMLAR tanımlandığında çalışır)
  const DunyaPos = new THREE.Vector3();
  let kare = 0;
  let sonGorunur = false;
  isaret.addEventListener('click', e => {
    e.stopPropagation();
    const knm = LONCA_KONUMLAR[aktifHaritaAl?.()];
    const oy = oyuncuAl?.();
    if (!knm || !oy) return;
    const d = Math.hypot(oy.x - knm.x, oy.z - knm.z);
    if (d > (knm.konusmaR || 140)) {
      bildir?.(`🗡️ ${knm.ad || 'Gizli Koy Loncası'} iskelesine biraz daha yaklaş (${Math.round(d)}m).`, '#ffd56b');
      return;
    }
    ses?.esyaSec?.('panel');
    loncaAcKapa(true);
  });

  function adim() {
    if ((++kare & 1) !== 0) return;
    const knm = LONCA_KONUMLAR[aktifHaritaAl?.()];
    if (!knm || loncaAcik || tabloAcik || !kamera) {
      if (sonGorunur) { isaret.style.display = 'none'; sonGorunur = false; }
      return;
    }
    DunyaPos.set(knm.x, 9.5, knm.z).project(kamera);
    if (DunyaPos.z > 1 || Math.abs(DunyaPos.x) > 1.08 || Math.abs(DunyaPos.y) > 1.08) {
      if (sonGorunur) { isaret.style.display = 'none'; sonGorunur = false; }
      return;
    }
    if (!sonGorunur) { isaret.style.display = 'block'; sonGorunur = true; }
    const x = (DunyaPos.x * 0.5 + 0.5) * innerWidth;
    const y = (-DunyaPos.y * 0.5 + 0.5) * innerHeight;
    isaret.classList.toggle('gv-alt', y < 140);
    isaret.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
  }

  return {
    get acik() { return loncaAcik || tabloAcik; },
    get loncaAcik() { return loncaAcik; },
    get tabloAcik() { return tabloAcik; },
    loncaAcKapa,
    tabloAcKapa,
    kapat: kapatHepsi,
    yenile: () => { if (loncaAcik) loncaCiz(); if (tabloAcik) tabloCiz(); },
    adim
  };
}
