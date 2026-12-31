// Gizli Koy Loncası (Kral Katili Sikkesi Karaborsası) + [Tab] Canlı PvP & Kral Katili Sıralama Tablosu
// Liman/ada seçildiğinde yalnızca LONCA_KONUMLAR içine { x, z, ad, konusmaR } eklenmesi yeterlidir; dünya-içi iskele madalyonu otomatik aktif olur.
import * as THREE from 'three';
import { haritaBul } from '../../shared/haritalar.js';
import { RUH_ACIK } from '../../shared/ilerleme.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { aileBul, aileItibarTemizle, dostAileIdBul, aileCephaneciBonusu, AILE_ITIBAR_ATESKES_ESIK, AILE_ITIBAR_DOST_ESIK } from '../../shared/aileler.js';
import { RUH_FILO_AILE, RUH_BOSS_REF } from '../../shared/npc/index.js';
import { filoAdalariTemizle, FILO_ADALARI } from '../../shared/haritaCanlilik.js';
import { kanunsuzOdulAltin } from '../../shared/faz2Ekonomi.js';
import { ticariItibarBilgi, DENIZ_ADI } from '../../shared/ticaret.js';
import { kanDavasiOzetHesapla, kanDavasiSebepEtiket } from '../../shared/kanDavasi.js';
import { rutbeBul, rutbeMadalyonSvg } from '../../shared/rutbe.js';
import { filoArma } from './filoArma.js';
import { paraMetinHTML } from './paraIkon.js';
import cellatSancagiImg from './assets/yelkenler/cellat_sancagi.webp';
import suikastciImg from './assets/yelkenler/suikastci.webp';
import karaLotusYelkenImg from './assets/yelkenler/kara_lotus.webp';
import kizilKorsanYelkenImg from './assets/yelkenler/kizil_korsan.webp';
import kuzeyFlamaYelkenImg from './assets/yelkenler/kuzey_flama.webp';
import ruhYelkenImg from './assets/yelkenler/mor_kraken.webp';

// Ailelerin kendi yelkenlerinden (render/npcAileYelken.js) alınmış küçük armalar: assets/aile-arma/<aile id>.webp
const AILE_ARMA = Object.fromEntries(Object.entries(import.meta.glob('./assets/aile-arma/*.webp', { eager: true, import: 'default' }))
  .map(([yol, url]) => [yol.split('/').pop().replace('.webp', ''), url]));
// Dost kalesi olmayan aileler: [aile, harita]. Abisin Laneti oyuna girince ['batik_tac', 'abis'] eklenir.
const DIGER_AILELER = [
  ['santorini_filo', 'map3'], ['herkul_sutunlari', 'endulus'], ['apofis_filosu', 'misir'], ['anansi_kardesligi', 'afrika'],
  ['sis_kurtlari', 'cam'], ['mamut_disi', 'sibirya'], ['altin_kervan', 'baharat'], ['lanetli_kurkculer', 'kanada'],
  ['kara_fener', 'karayip'], ['muson_kaplanlari', 'muson'], ['yesim_nobet', 'cin'], ['dokuz_kuyruk', 'japonya'],
  ['guneyin_disleri', 'avustralya'], ...(RUH_ACIK ? [['ruh_filo', 'ruh']] : [])
];
const AILE_LIDER = { santorini_filo: 'Talos Zırhlısı', ruh_filo: RUH_BOSS_REF.ad };
const AILE_RENK = { dokuz_kuyruk: '#e2718c' }; // ailenin kendi koyu kızılı lacivert zeminde okunmuyor

export const LONCA_KONUMLAR = {
  map1: { x: 297, z: -95, ad: 'Kaplan Koyu · Kral Katili Pazarı', konusmaR: 165 },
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
  uzakOyuncularAl = () => null,
  onArananRota = null,
  ekonomiGuncelle,
  bildir,
  ses
}) {
  let loncaAcik = false;
  let loncaSekme = 'pazar'; // 'pazar' | 'kan_davasi' | 'araniyor' | 'sikke'
  let tabloAcik = false;
  let tabloSekme = 'xp'; // 'xp' | 'sikke' | 'ticaret' | 'filo' | 'itibar'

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

  // 1) Kral Katili Loncası Modalı (Geniş Fırtına Güvertesi Düzeni · Karaborsa + Aranıyor!)
  const loncaArka = document.createElement('div');
  loncaArka.id = 'kkl-lonca-modal';
  loncaArka.className = 'kkl-arka';
  loncaArka.innerHTML = `<div class="kkl-pencere kkl-genis-pencere" role="dialog" aria-modal="true" aria-label="Kral Katili Loncası"></div>`;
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

  function arananlarListesiAl() {
    const v = profil.veri;
    const ag = agAl?.();
    const liderId = pvpLiderIdAl?.() || '';
    const benimId = ag?.id || 'yerel';
    const uzaklar = uzakOyuncularAl?.();
    const oyuncu = oyuncuAl?.();
    const sonuc = [];

    if (ag?.bagli && Array.isArray(ag.profiller) && ag.profiller.length) {
      for (const p of ag.profiller) {
        const seri = Number(p.pvpSeri) || 0;
        const skor = Number(p.pvpSkor) || 0;
        const puan = Number(p.kralKatiliPuan) || 0;
        const lider = !!(liderId && p.id === liderId && seri >= 1);
        const benim = p.id === benimId;
        const pKanunsuz = !!p.kanunsuz || (benim && Number(v.kanunsuzBitisMs || 0) > Date.now());
        if (seri < 1 && !lider && !pKanunsuz && skor < 1) continue;
        const u = uzaklar?.get?.(p.id);
        const ux = u ? (u.s ? u.s.x : u.x) : null;
        const uz = u ? (u.s ? u.s.z : u.z) : null;
        const konumVar = Number.isFinite(ux) && Number.isFinite(uz) && !benim && (u?.aoiAktif !== false);
        const mesafe = (konumVar && oyuncu) ? Math.round(Math.hypot(ux - oyuncu.x, uz - oyuncu.z)) : null;
        sonuc.push({
          id: p.id,
          uyeNo: p.uyeNo || '',
          ad: p.ad || 'Kaptan',
          seviye: p.seviye || 1,
          rutbeSv: p.rutbeSv || p.seviye || 1,
          filoKisaltma: p.filoKisaltma || '',
          seri,
          skor,
          puan,
          lider,
          benim,
          kanunsuz: pKanunsuz,
          odulSikke: Math.max(1, seri + (lider ? 2 : 0)),
          odulAltin: kanunsuzOdulAltin(600 + (p.seviye || 1) * 45 + seri * 120),
          konum: konumVar ? { x: Math.round(ux), z: Math.round(uz) } : null,
          mesafe
        });
      }
    } else {
      const s = benimPvpSeriAl?.() || 0;
      const kanunsuz = Number(v.kanunsuzBitisMs || 0) > Date.now();
      if (s >= 1 || kanunsuz || (v.pvpBatirilan || 0) > 0) {
        sonuc.push({
          id: 'yerel',
          ad: v.ad || 'Kaptan',
          seviye: v.seviye || 1,
          filoKisaltma: v.filoKopya?.kisaltma || '',
          seri: s,
          skor: v.pvpBatirilan || 0,
          puan: v.kralKatiliPuan || 0,
          lider: s >= 1,
          benim: true,
          kanunsuz,
          odulSikke: Math.max(1, s + (s >= 3 ? 2 : 0)),
          odulAltin: kanunsuzOdulAltin(600 + (v.seviye || 1) * 45 + s * 120),
          konum: null,
          mesafe: null
        });
      }
    }
    return sonuc.sort((a, b) => Number(b.lider) - Number(a.lider) || Number(b.kanunsuz) - Number(a.kanunsuz) || b.seri - a.seri || b.skor - a.skor);
  }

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

    const arananlar = arananlarListesiAl();
    const benimSeri = benimPvpSeriAl?.() || 0;
    const kanunsuzKalanDk = Math.max(0, Math.ceil((Number(v.kanunsuzBitisMs || 0) - Date.now()) / 60000));

    const pazarHtml = `
      <section class="kkl-hero-gemi">
        <div class="kkl-hero-sahne">
          <img src="${suikastciOnizleme}" alt="Suikastçi" draggable="false">
          <img src="${suikastciImg}" alt="" class="kkl-hero-flama" draggable="false">
          <span class="kkl-hero-rozet">BARBAROS AVCI CLİPPER</span>
        </div>
        <div class="kkl-hero-bilgi">
          <div class="kkl-hero-bas">
            <div>
              <h3>Suikastçi · Özel Savaş Gemisi</h3>
              <p>Zırhlı siyah kanatlı melek 3D gövde, 3 eğik direk Akdeniz Latin yelkeni ve Suikastçi Sancağı.</p>
            </div>
          </div>
          <div class="kkl-hero-statlar">
            <div class="tgh-stat"><span>Gövde Canı</span><b>${sayi(suikastciModel?.maxHp || 2250)}</b></div>
            <div class="tgh-stat"><span>Top Yuvası</span><b>${suikastciModel?.toplamKap || 32} Top</b></div>
            <div class="tgh-stat"><span>Zırh</span><b>${suikastciModel?.zirh || 10}</b></div>
            <div class="tgh-stat"><span>Hız · Menzil</span><b>+%${suikastciModel?.hizEk || 10} · +${suikastciModel?.menzilEk || 6}m</b></div>
          </div>
          <div class="kkl-hero-alt">
            <span class="kkl-hero-bedel">${suikastciAktif ? '✓ Denizde aktif sancak gemin' : suikastciSahip ? '✓ Tersanende hazır' : `${SIKKE_IKON_SVG}<b>${suikastciFiyat} Kral Katili Sikkesi</b>`}</span>
            <button type="button" class="kkl-btn kkl-hero-btn${suikastciAktif ? ' secili' : ''}" data-kkl-aksiyon="suikastci" ${suikastciAktif ? 'disabled' : (!suikastciSahip && sikke < suikastciFiyat ? 'disabled' : '')}>
              ${suikastciAktif ? '<span>✓ Aktif Gemi</span>' : suikastciSahip ? '<span>⚓ Gemiye Geç</span>' : `${SIKKE_IKON_SVG}<span>${suikastciFiyat} Sikke · Al</span>`}
            </button>
          </div>
        </div>
      </section>

      <div class="kkl-pazar-grid kkl-pazar-ikili">
        <div class="kkl-pazar-kart">
          <div class="kkl-pazar-ust">
            <div class="kkl-ikon">${MADALYON_ONIZLEME_SVG}</div>
            <div>
              <div class="kkl-kart-ad">Kral Katili Madalyonu</div>
              <span class="kkl-kart-etiket">Kalıcı İsim Plakası Arması</span>
            </div>
          </div>
          <p class="kkl-kart-aciklama">Can barının solundaki yuvarlak madalyona takılan kalıcı Kırık Taç &amp; Hançer arması.</p>
          <button type="button" class="kkl-btn kkl-tam-btn${rozetTakili ? ' secili' : ''}" data-kkl-aksiyon="rozet" ${!rozetSahip && sikke < 25 ? 'disabled' : ''}>
            ${rozetSahip ? `<span>${rozetTakili ? '✓ Kuşanıldı (Çıkar)' : '🗡️ Kuşan'}</span>` : `${SIKKE_IKON_SVG}<span>25 Sikke · Al</span>`}
          </button>
        </div>

        <div class="kkl-pazar-kart">
          <div class="kkl-pazar-ust">
            <div class="kkl-ikon"><img src="${cellatSancagiImg}" alt="Cellat Sancağı" draggable="false"></div>
            <div>
              <div class="kkl-kart-ad">Cellat Sancağı &amp; Zırhı</div>
              <span class="kkl-kart-etiket">+%25 Hız &amp; Dönüş · Özel Gövde</span>
            </div>
          </div>
          <p class="kkl-kart-aciklama">Özel Kral Katili yelkeni + siyah, çelik grisi ve koyu kırmızı zırhlı gövde kaplaması.</p>
          <button type="button" class="kkl-btn kkl-tam-btn${yelkenTakili ? ' secili' : ''}" data-kkl-aksiyon="yelken" ${!yelkenSahip && sikke < 60 ? 'disabled' : ''}>
            ${yelkenSahip ? `<span>${yelkenTakili ? '✓ Kuşanıldı' : '🏴‍☠️ Kuşan'}</span>` : `${SIKKE_IKON_SVG}<span>60 Sikke · Al</span>`}
          </button>
        </div>
      </div>

      <div class="kkl-alt-bilgi">
        <span><b>Nasıl Kazanılır?</b> Batmadan her PvP batırmada serin kadar (<b>×1 → +1, ×2 → +2, ×3 → +3…</b>), aranan bir kaptanı indirdiğinde onun serisi kadar ek Sikke kazanırsın.</span>
      </div>`;

    const araniyorHtml = `
      <div class="kkl-sicil-serit kkl-ar-serit">
        <div class="kkl-sicil-kutu"><span>Aktif Serin</span><b>${benimSeri >= 1 ? `×${sayi(benimSeri)}` : '—'}</b></div>
        <div class="kkl-sicil-kutu"><span>PvP Batırma</span><b>${sayi(v.pvpBatirilan || 0)}</b></div>
        <div class="kkl-sicil-kutu"><span>Kırılan Lider</span><b>${sayi(v.kirilanLiderSayisi || 0)}</b></div>
        <div class="kkl-sicil-kutu"><span>Sicil Durumun</span><b style="color:${kanunsuzKalanDk > 0 ? '#ff7a6b' : '#72dba8'}">${kanunsuzKalanDk > 0 ? `☠ Kanunsuz (${kanunsuzKalanDk} dk)` : '✓ Temiz'}</b></div>
      </div>

      <div class="kkl-ar-bilgi">
        <b>☠ Aranıyor! Ödül Avı Panosu</b>
        <span>Denizde kaptan batırıp seri kuranlar veya zayıf gemilere saldıran Kanunsuzlar bu panoya düşer. Onları batıran kaptan kelle ödülünü ve serisi kadar ek Kral Katili Sikkesini alır!</span>
      </div>

      <div class="kkl-aranan-grid">
        ${arananlar.length ? arananlar.map(a => {
          const tehlike = a.kanunsuz
            ? '<span class="kkl-ar-etiket kanunsuz">☠ KANUNSUZ</span>'
            : a.lider
              ? `<span class="kkl-ar-etiket lider">👑 LİDER · ×${a.seri}</span>`
              : a.seri >= 1
                ? `<span class="kkl-ar-etiket seri">⚔ SERİ ×${a.seri}</span>`
                : `<span class="kkl-ar-etiket avci">🗡️ ${a.skor} Batırma</span>`;
          return `<div class="kkl-aranan-kart${a.lider || a.kanunsuz ? ' yuksek' : ''}${a.benim ? ' benim' : ''}">
            <div class="kkl-ar-ust">
              <span class="kkl-ar-damga">☠ ARANIYOR</span>
              ${tehlike}
            </div>
            <div class="kkl-ar-kimlik">
              <span class="kkl-mini-rutbe" title="${escHtml(rutbeBul(a.rutbeSv || a.seviye).ad)}">${rutbeMadalyonSvg(a.rutbeSv || a.seviye)}</span>
              <b>${escHtml(a.ad)}</b>
              ${a.filoKisaltma ? `<span class="kkl-ar-filo">[${escHtml(a.filoKisaltma)}]</span>` : ''}
              <small>Sv.${a.seviye}${a.benim ? ' · Sen' : ''}</small>
            </div>
            <div class="kkl-ar-odul">
              <div><span>Kelle Ödülü</span><b>+${sayi(a.odulSikke)} Sikke</b></div>
              <div><span>Av Ganimeti</span><b>~${paraMetinHTML(a.odulAltin, 'altin', { boyut: 13 })}</b></div>
            </div>
            <div class="kkl-ar-alt">
              ${a.benim
                ? '<span class="fp-rozet-ben">Senin Kellen Aranıyor</span>'
                : a.konum && onArananRota
                  ? `<button type="button" class="kkl-btn kkl-ar-rota" data-kkl-rota-x="${a.konum.x}" data-kkl-rota-z="${a.konum.z}" data-kkl-rota-ad="${escHtml(a.ad)}">🧭 Avla (${a.mesafe}m)</button>`
                  : '<span class="fp-rozet-pasif">Açık Denizde / Diğer Harita</span>'}
            </div>
          </div>`;
        }).join('') : `<div class="kkl-ar-bos">
          <b>Şu an denizlerde aktif aranan korsan yok.</b>
          <span>Bir kaptanı batıran veya seri kuran herkes bu panoda <b>☠ Aranıyor!</b> ilanıyla belirir; yakalayıp batıran kelle ödülünü toplar.</span>
        </div>`}
      </div>`;

    // 1. Sekme: Kan Davası (seni daha önce batıran oyuncular, skor istatistiği ve öç takibi)
    const kdVeri = v.kanDavasi || { toplamAlinanOc: 0, toplamBatirilma: 0, kayitlar: [] };
    const kdOzet = kanDavasiOzetHesapla(kdVeri);
    const kdKayitlar = Array.isArray(kdVeri.kayitlar) ? kdVeri.kayitlar : [];
    const ag = agAl?.();
    const uzaklar = uzakOyuncularAl?.();
    const oyuncu = oyuncuAl?.();
    const benimId = ag?.id || 'yerel';

    const kanDavasiHtml = `
      <div class="kkl-sicil-serit kkl-ar-serit">
        <div class="kkl-sicil-kutu"><span>Açık Kan Borcu</span><b style="color:${kdOzet.acikKanDavasi > 0 ? '#ff7666' : '#72dba8'}">${sayi(kdOzet.acikKanDavasi)}</b></div>
        <div class="kkl-sicil-kutu"><span>Alınan Toplam Öç</span><b style="color:#ffd878">${sayi(kdOzet.alinanOc)}</b></div>
        <div class="kkl-sicil-kutu"><span>Batırılma</span><b>${sayi(kdOzet.toplamBatirilma)}</b></div>
        <div class="kkl-sicil-kutu"><span>Ezeli Rakip</span><b>${escHtml(kdOzet.ezeliRakip)}</b></div>
      </div>

      <div class="kkl-ar-bilgi kkl-kd-bilgi">
        <b>🩸 Kan Davası Defteri · Kişisel Öç İstatistikleri</b>
        <span>Seni açık denizde, kervan yolunda veya ada kuşatmasında batıran her kaptan buraya kazınır. Açık kan borcu olan rakip görüş alanına girdiğinde gemisinin üstünde <b>🩸 ÖÇ</b> nişanı yanar; batırdığında onur ödülü ve öç çentiği kazanırsın!</span>
      </div>

      <div class="kkl-aranan-grid">
        ${kdKayitlar.length ? kdKayitlar.map(k => {
          let canliProfil = null;
          if (ag?.bagli && Array.isArray(ag.profiller)) {
            canliProfil = ag.profiller.find(p => p.id !== benimId && ((k.uyeNo && p.uyeNo && p.uyeNo === k.uyeNo) || p.ad.toLocaleLowerCase('tr-TR') === k.ad.toLocaleLowerCase('tr-TR'))) || null;
          }
          const u = canliProfil ? uzaklar?.get?.(canliProfil.id) : null;
          const ux = u ? (u.s ? u.s.x : u.x) : null;
          const uz = u ? (u.s ? u.s.z : u.z) : null;
          const konumVar = Number.isFinite(ux) && Number.isFinite(uz) && (u?.aoiAktif !== false);
          const mesafe = (konumVar && oyuncu) ? Math.round(Math.hypot(ux - oyuncu.x, uz - oyuncu.z)) : null;
          const gosterSv = canliProfil?.seviye || k.seviye || 1;
          const gosterRutbe = canliProfil?.rutbeSv || k.rutbeSv || gosterSv;
          const gosterFilo = canliProfil?.filoKisaltma ?? k.filoKisaltma ?? '';
          const haritaAd = DENIZ_ADI[k.sonHarita] || (k.sonHarita === 'ruh' ? 'Ruh Koyu' : 'Açık Deniz');

          return `<div class="kkl-aranan-kart kkl-kd-kart${k.ocBekliyor ? ' yuksek oc-acik' : ' oc-kapali'}">
            <div class="kkl-ar-ust">
              <span class="kkl-ar-damga">${k.ocBekliyor ? '🩸 ÖÇ BEKLİYOR' : '✓ ÖÇ ALINDI'}</span>
              <span class="kkl-ar-etiket ${k.ocBekliyor ? 'kanunsuz' : 'avci'}">Sen ${sayi(k.benBatirdim)} – ${sayi(k.beniBatirdi)} O</span>
            </div>
            <div class="kkl-ar-kimlik">
              <span class="kkl-mini-rutbe" title="${escHtml(rutbeBul(gosterRutbe).ad)}">${rutbeMadalyonSvg(gosterRutbe)}</span>
              <b>${escHtml(canliProfil?.ad || k.ad)}</b>
              ${gosterFilo ? `<span class="kkl-ar-filo">[${escHtml(gosterFilo)}]</span>` : ''}
              <small>Sv.${gosterSv}</small>
            </div>
            <div class="kkl-ar-odul">
              <div><span>Son Çatışma</span><b>${escHtml(kanDavasiSebepEtiket(k.sonSebep))}</b></div>
              <div><span>Son Görülen Deniz</span><b>${escHtml(haritaAd)}</b></div>
            </div>
            <div class="kkl-ar-alt">
              ${konumVar && onArananRota
                ? `<button type="button" class="kkl-btn kkl-ar-rota" data-kkl-rota-x="${Math.round(ux)}" data-kkl-rota-z="${Math.round(uz)}" data-kkl-rota-ad="${escHtml(canliProfil?.ad || k.ad)}">🩸 Öç Avla (${mesafe}m)</button>`
                : canliProfil
                  ? '<span class="fp-rozet-ben">⚓ Bu Denizde Seyrediyor</span>'
                  : '<span class="fp-rozet-pasif">Açık Denizde / Diğer Harita</span>'}
            </div>
          </div>`;
        }).join('') : `<div class="kkl-ar-bos">
          <b>Kan Davası defterin şu an tertemiz kaptan.</b>
          <span>Seni batıran veya kervanına saldıran her oyuncu istatistikleriyle birlikte burada tutulur; denizde karşılaştığında üstünde <b>🩸 ÖÇ</b> nişanı parlar.</span>
        </div>`}
      </div>`;

    // 3. Sekme: Kral Katili Sikkesi Sıralaması
    let sikkeListe = [];
    if (ag?.bagli && Array.isArray(ag.profiller) && ag.profiller.length) {
      const liderId = pvpLiderIdAl?.() || '';
      sikkeListe = ag.profiller.map(p => ({
        id: p.id,
        ad: p.ad || 'Kaptan',
        seviye: p.seviye || 1,
        rutbeSv: p.rutbeSv || p.seviye || 1,
        filoKisaltma: p.filoKisaltma || '',
        pvpSeri: p.pvpSeri || 0,
        pvpSkor: p.pvpSkor || 0,
        sikke: p.id === benimId ? (v.kralKatiliSikke || 0) : (p.kralKatiliSikke || p.kralKatiliPuan || 0),
        kralKatiliPuan: p.kralKatiliPuan || 0,
        benim: p.id === benimId,
        lider: !!(liderId && p.id === liderId && (p.pvpSeri || 0) >= 1)
      }));
    } else {
      sikkeListe = [{
        id: 'yerel',
        ad: v.ad || 'Kaptan',
        seviye: v.seviye || 1,
        rutbeSv: profil.rutbeBilgiAl?.()?.sv || v.seviye || 1,
        filoKisaltma: v.filoKopya?.kisaltma || '',
        pvpSeri: benimSeri,
        pvpSkor: v.pvpBatirilan || 0,
        sikke: v.kralKatiliSikke || 0,
        kralKatiliPuan: v.kralKatiliPuan || 0,
        benim: true,
        lider: benimSeri >= 1
      }];
    }
    let tepeKatilPuan = 0;
    for (const o of sikkeListe) if (o.kralKatiliPuan > tepeKatilPuan) tepeKatilPuan = o.kralKatiliPuan;
    const sikkeSirali = [...sikkeListe].sort((a, b) => (b.sikke - a.sikke) || (b.kralKatiliPuan - a.kralKatiliPuan) || (b.pvpSkor - a.pvpSkor));
    const sikkeSiralamaHtml = `
      <div class="kkl-sicil-serit kkl-ar-serit">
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
              const basKatil = tepeKatilPuan >= 3 && o.kralKatiliPuan === tepeKatilPuan;
              return `<tr class="${o.benim ? 'benim' : ''}">
                <td>${idx + 1}</td>
                <td><span class="kkl-isim-hucre"><span class="kkl-mini-rutbe">${rutbeMadalyonSvg(o.rutbeSv)}</span><b>${escHtml(o.ad)}</b>${o.filoKisaltma ? `<i class="kkl-sv">[${escHtml(o.filoKisaltma)}]</i>` : ''}<i class="kkl-sv">Sv.${o.seviye}</i>${o.lider ? `<span class="kkl-etiket lider">☠ ×${o.pvpSeri} Lider</span>` : ''}${basKatil ? `<span class="kkl-etiket katil">🗡️ Baş Katil</span>` : ''}${o.benim ? '<span class="kkl-etiket katil">Sen</span>' : ''}</span></td>
                <td>${o.pvpSeri >= 1 ? `×${sayi(o.pvpSeri)}` : '—'}</td>
                <td>${sayi(o.pvpSkor)}</td>
                <td class="sag vurgu">${sayi(o.sikke)} Sikke</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;

    const gosterilenSekme = yalnizArananlar && loncaSekme === 'pazar' ? 'kan_davasi' : loncaSekme;
    const aktifIcerikHtml = gosterilenSekme === 'kan_davasi'
      ? kanDavasiHtml
      : gosterilenSekme === 'araniyor'
        ? araniyorHtml
        : gosterilenSekme === 'sikke'
          ? sikkeSiralamaHtml
          : pazarHtml;

    loncaPencere.innerHTML = `
      <div class="kkl-ust kkl-lonca-ust">
        <div class="kkl-lonca-kimlik">
          <span class="kkl-portre-halka"><img src="/liman-portre/kral_katili.webp" alt="Kral Katili" draggable="false"></span>
          <div>
            <div class="kkl-baslik">${yalnizArananlar ? 'Kan Davası &amp; Aranıyor Panosu' : 'Kral Katili Loncası'}</div>
            <p class="kkl-hikaye">${yalnizArananlar ? '"Kan borcu unutulmaz kaptan; deniz her hesabı günü gelince tahsil eder."' : '"Bu sularda kral yok kaptan; yalnızca henüz batırılmamış olanlar var."'}</p>
          </div>
        </div>
        <div class="kkl-ust-sag">
          <div class="kkl-bakiye">${SIKKE_IKON_SVG}<span>${sayi(sikke)} Sikke</span></div>
          <button type="button" class="kkl-kapat" data-kkl-kapat="lonca" aria-label="Kapat">✕</button>
        </div>
      </div>
      <div class="fp-sekmeler kkl-sekmeler">
        ${yalnizArananlar ? '' : `<button type="button" class="fp-tab${gosterilenSekme === 'pazar' ? ' aktif' : ''}" data-kkl-sekme="pazar"><span class="kkl-tab-ikon">🗡️</span><span>Karaborsa Pazarı</span></button>`}
        <button type="button" class="fp-tab${gosterilenSekme === 'kan_davasi' ? ' aktif' : ''}" data-kkl-sekme="kan_davasi"><span class="kkl-tab-ikon">🩸</span><span>Kan Davası</span>${kdOzet.acikKanDavasi > 0 ? `<span class="kkl-tab-sayi">${kdOzet.acikKanDavasi}</span>` : ''}</button>
        <button type="button" class="fp-tab${gosterilenSekme === 'araniyor' ? ' aktif' : ''}" data-kkl-sekme="araniyor"><span class="kkl-tab-ikon">☠</span><span>Aranıyor!</span><span class="kkl-tab-sayi">${arananlar.length}</span></button>
        <button type="button" class="fp-tab${gosterilenSekme === 'sikke' ? ' aktif' : ''}" data-kkl-sekme="sikke"><span class="kkl-tab-ikon">🪙</span><span>Kral Katili Sıralaması</span></button>
      </div>
      ${aktifIcerikHtml}
    `;

    loncaPencere.querySelector('[data-kkl-kapat="lonca"]')?.addEventListener('click', () => loncaAcKapa(false));
    loncaPencere.querySelectorAll('[data-kkl-sekme]').forEach(btn => {
      btn.addEventListener('click', () => {
        loncaSekme = btn.dataset.kklSekme;
        ses?.esyaSec?.('sec');
        loncaCiz();
      });
    });
    loncaPencere.querySelectorAll('[data-kkl-aksiyon]').forEach(btn => {
      btn.addEventListener('click', () => aksiyonIsle(btn.dataset.kklAksiyon));
    });
    loncaPencere.querySelectorAll('[data-kkl-rota-x]').forEach(btn => {
      btn.addEventListener('click', () => {
        const x = Number(btn.dataset.kklRotaX), z = Number(btn.dataset.kklRotaZ);
        const ad = btn.dataset.kklRotaAd || 'Aranan Kaptan';
        loncaAcKapa(false);
        onArananRota?.(x, z, ad);
      });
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
        ticariItibar: p.id === benimId ? (v.ticaret?.itibar || 0) : (p.ticariItibar || 0),
        ticaretSefer: p.id === benimId ? (v.ticaret?.tamamlanan || 0) : (p.ticaretSefer || 0),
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
          ticariItibar: v.ticaret?.itibar || 0,
          ticaretSefer: v.ticaret?.tamamlanan || 0,
          benim: true,
          lider: s >= 1
        }
      ];
    }

    const sekmelerHtml = `<div class="fp-sekmeler" style="margin-bottom:10px">${[
      ['xp', '⭐ XP Sıralaması'],
      ['sikke', '🪙 Kral Katili Sikkesi'],
      ['ticaret', '⚖️ Ticari İtibar'],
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
    } else if (tabloSekme === 'ticaret') {
      const benimItb = ticariItibarBilgi(v.ticaret?.itibar || 0);
      const ticaretSirali = [...liste].sort((a, b) => (b.ticariItibar - a.ticariItibar) || (b.ticaretSefer - a.ticaretSefer) || (b.seviye - a.seviye));
      icerikHtml = `
        <div class="kkl-sicil-serit">
          <div class="kkl-sicil-kutu"><span>Ticari İtibarın</span><b>${sayi(benimItb.puan)} Puan</b></div>
          <div class="kkl-sicil-kutu"><span>Tüccar Unvanın</span><b>${escHtml(benimItb.ad)}</b></div>
          <div class="kkl-sicil-kutu"><span>Ticaret Kâr Bonusu</span><b style="color:#72dba8">+%${benimItb.bonus}</b></div>
          <div class="kkl-sicil-kutu"><span>Tamamlanan Sefer</span><b>${sayi(v.ticaret?.tamamlanan || 0)}</b></div>
        </div>
        <div class="kkl-tablo-sarma">
          <table class="kkl-tablo">
            <thead><tr><th>#</th><th>Kaptan</th><th>Unvan</th><th>Kâr Bonusu</th><th>Sefer</th><th class="sag">Ticari İtibar</th></tr></thead>
            <tbody>
              ${ticaretSirali.map((o, idx) => {
                const itb = ticariItibarBilgi(o.ticariItibar || 0);
                return `<tr class="${o.benim ? 'benim' : ''}">
                  <td>${idx + 1}</td>
                  <td><span class="kkl-isim-hucre"><b>${escHtml(o.ad)}</b>${o.filoKisaltma ? `<i class="kkl-sv">[${escHtml(o.filoKisaltma)}]</i>` : ''}${o.benim ? '<span class="kkl-etiket katil">Sen</span>' : ''}</span></td>
                  <td>${escHtml(itb.ad)}</td>
                  <td style="color:#72dba8;font-weight:700">+%${itb.bonus}</td>
                  <td>${sayi(o.ticaretSefer || 0)}</td>
                  <td class="sag vurgu">${sayi(itb.puan)} Puan</td>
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
        filoMap.set('f_demirtac0001', { id: 'f_demirtac0001', ad: 'Adalar Öncüleri', kisaltma: 'ADA', renk: '#d4a756', uyeSayi: 1, aktif: 1, vergiOran: 0, hazineAltin: 0 });
      }
      const siraliFilolar = [...filoMap.values()]
        .map(f => ({ ...f, adaSayi: adaSay(f.id), benim: !!(v.filoKopya?.id && f.id === v.filoKopya.id) }))
        .sort((a, b) => (b.adaSayi - a.adaSayi) || ((b.hazineAltin || 0) - (a.hazineAltin || 0)) || (b.uyeSayi - a.uyeSayi));
      icerikHtml = `
        <div class="kkl-tablo-sarma">
          <table class="kkl-tablo kkl-sade-tablo">
            <thead><tr><th>#</th><th>Filo</th><th>Üye</th><th>Ada</th><th>Vergi</th><th class="sag">Hazine</th></tr></thead>
            <tbody>
              ${siraliFilolar.map((f, idx) => `<tr class="${f.benim ? 'benim' : ''}">
                <td>${idx + 1}</td>
                <td><span class="kkl-isim-hucre kkl-tek-satir"><span class="kkl-filo-arma">${filoArma(f.kisaltma, f.renk)}</span><b>${escHtml(f.ad)}</b><i class="kkl-sv">[${escHtml(f.kisaltma)}]</i></span></td>
                <td>${f.uyeSayi || 1} / 10</td>
                <td><b>${f.adaSayi}</b></td>
                <td>%${Number(f.vergiOran) || 0}</td>
                <td class="sag vurgu">${paraMetinHTML(f.hazineAltin || 0, 'altin', { boyut: 14 })}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    } else {
      // Aile İtibarları — Sade tek satır, Filo Sıralaması ile aynı dengeli arma boyutu
      const itibar = aileItibarTemizle(v.aileItibar);
      const kesilen = v.aileKesilen || {};
      const dostId = dostAileIdBul(itibar);
      const cephane = aileCephaneciBonusu(itibar);
      const aileler = [
        {
          id: 'lotus',
          ad: 'Kara Lotus Hanedanı',
          yelken: karaLotusYelkenImg,
          renk: '#3ee8c4',
          harita: 'Amazon',
          puan: itibar.lotus,
          batirilan: kesilen.lotus || 0,
          bonus: '+%6 Hız & Dönüş'
        },
        {
          id: 'kizilbas',
          ad: 'Kızıl Jaguarlar',
          yelken: kizilKorsanYelkenImg,
          renk: '#ff6e5a',
          harita: 'Amazon',
          puan: itibar.kizilbas,
          batirilan: kesilen.kizilbas || 0,
          bonus: '+2 Zırh · +%4 Hasar'
        },
        {
          id: 'kuzey_filo',
          ad: 'Kuzey Buzul Filosu',
          yelken: kuzeyFlamaYelkenImg,
          renk: '#7ce4ff',
          harita: 'Donmuş Kuzey',
          puan: null,
          batirilan: kesilen.kuzey_filo || 0,
          bonus: 'Buzul Fiyort Lordu'
        },
        ...DIGER_AILELER.map(([id, harita]) => {
          const aile = id === 'ruh_filo' ? RUH_FILO_AILE : aileBul(id);
          return {
            id,
            ad: aile.ad,
            harita: harita === 'map3' ? 'Santorini' : haritaBul(harita).ad.split(' · ')[0],
            yelken: AILE_ARMA[id] || ruhYelkenImg,
            renk: AILE_RENK[id] || aile.renkHex,
            puan: null,
            batirilan: kesilen[id] || 0,
            bonus: AILE_LIDER[id] || aile.kademeler.find(k => k.rol === 'sancak')?.ad || '—'
          };
        })
      ];
      const durumBadge = a => {
        if (a.puan === null) return `<span class="kkl-it-rozet dusman-buz">Düşman</span>`;
        if (a.puan >= AILE_ITIBAR_DOST_ESIK) return `<span class="kkl-it-rozet dost">🏰 Dost (+${a.puan})</span>`;
        if (a.puan <= -AILE_ITIBAR_ATESKES_ESIK) return `<span class="kkl-it-rozet dusman">⚔ Düşman (${a.puan})</span>`;
        return `<span class="kkl-it-rozet ateskes">🕊 Ateşkes (${a.puan >= 0 ? '+' : ''}${a.puan})</span>`;
      };
      icerikHtml = `
        <div class="kkl-tablo-sarma kkl-uzun-liste">
          <table class="kkl-tablo kkl-sade-tablo">
            <thead><tr><th>Korsan Ailesi</th><th>Harita</th><th>Batırılan</th><th>Durum</th><th class="sag">Dost Kale Bonusu · Lider</th></tr></thead>
            <tbody>
              ${aileler.map(a => `<tr class="${dostId === a.id ? 'benim' : ''}">
                <td>
                  <span class="kkl-isim-hucre kkl-tek-satir">
                    <span class="kkl-aile-logo" style="border-color:${a.renk}"><img src="${a.yelken}" alt="${escHtml(a.ad)}"></span>
                    <b style="color:${a.renk}">${escHtml(a.ad)}</b>
                  </span>
                </td>
                <td class="kkl-aile-harita">${escHtml(a.harita)}</td>
                <td><b>${sayi(a.batirilan)}</b></td>
                <td>${durumBadge(a)}</td>
                <td class="sag" style="color:${dostId === a.id ? '#72dba8' : '#b8c6ce'}">${escHtml(a.bonus)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
        ${cephane ? `<div class="kkl-aktif-cephane">⚓ Aktif Aile Bonusu: <b>${escHtml(cephane.ad)}</b></div>` : ''}`;
    }

    tabloPencere.innerHTML = `
      <div class="kkl-ust">
        <div class="kkl-ust-sol">
          <div class="kkl-baslik">${escHtml(hCfg.ad)} · Sıralama &amp; Aile İtibarları</div>
          <div class="kkl-alt-baslik">XP · Kral Katili Sikkesi · Ticari İtibar · Filo Sıralaması · Aile İtibarları</div>
        </div>
        <div class="kkl-ust-sag">
          <div class="kkl-bakiye">${SIKKE_IKON_SVG}<span>${sayi(v.kralKatiliSikke || 0)} Sikke</span></div>
          <button type="button" class="kkl-kapat" data-kkl-kapat="tablo" aria-label="Kapat">✕</button>
        </div>
      </div>
      ${sekmelerHtml}
      ${icerikHtml}
      <div class="kkl-alt-bilgi">
        <span><b>[Tab]</b> ile aç/kapat · +1.000 itibarda Dost Kale bonusu açılır.</span>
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

  let yalnizArananlar = false; // üst menüden açılınca 3 sekmeli pano (1. Kan Davası · 2. Aranıyor · 3. Kral Katili); karaborsa iskelede kalır
  function loncaAcKapa(zorla, yalniz = false, baslangicSekme = '') {
    const hedef = typeof zorla === 'boolean' ? zorla : !loncaAcik;
    if (hedef) {
      tabloAcik = false;
      tabloArka.classList.remove('acik');
      yalnizArananlar = yalniz;
      if (baslangicSekme) loncaSekme = baslangicSekme;
      else if (yalniz) loncaSekme = 'kan_davasi';
      else loncaSekme = 'pazar';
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
    arananlarAc: (sekme = 'kan_davasi') => loncaAcKapa(true, true, sekme),
    tabloAcKapa,
    kapat: kapatHepsi,
    yenile: () => { if (loncaAcik) loncaCiz(); if (tabloAcik) tabloCiz(); },
    adim
  };
}
