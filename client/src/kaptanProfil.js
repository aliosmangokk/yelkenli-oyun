// Pirates of Goktuga — 3 Özellik Yuvalı Kaptan Profili & Başlangıç Yemini Seçici
import {
  BASLANGIC_YEMINLERI,
  OZELLIK_SLOT_SAYISI,
  ozellikBul,
  ozellikStatHesapla
} from '../../shared/ozellikler.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { korsanNamiUnvan } from '../../shared/aileler.js';
import { ALTIN_SVG, INCI_SVG } from './paraIkon.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const sayi = n => Number(n || 0).toLocaleString('tr-TR');
const okSimge = t => (t === 'arti' ? '▲' : t === 'eksi' ? '▼' : '●');

const STAT_ETIKET = [
  ['hasarYuzde', 'Top Hasarı', v => `${v > 0 ? '+' : ''}%${v}`, false],
  ['menzilEk', 'Top Menzili', v => `${v > 0 ? '+' : ''}${v}m`, false],
  ['dolumYuzde', 'Top Dolum Süresi', v => `${v > 0 ? '+' : ''}%${v}`, true],
  ['kritikSans', 'Kritik İsabet Şansı', v => `${v > 0 ? '+' : ''}%${v}`, false],
  ['kritikHasarYuzde', 'Kritik Hasar', v => `${v > 0 ? '+' : ''}%${v}`, false],
  ['hpYuzde', 'Gövde Canı', v => `${v > 0 ? '+' : ''}%${v}`, false],
  ['hasarEngel', 'Hasar Engelleme', v => `${v > 0 ? '+' : ''}%${v}`, false],
  ['tamirYuzde', 'Kalafat Tamir Hızı', v => `${v > 0 ? '+' : ''}%${v}`, false],
  ['hizYuzde', 'Seyir Hızı', v => `${v > 0 ? '+' : ''}%${v}`, false],
  ['donusYuzde', 'Dümen Dönüşü', v => `${v > 0 ? '+' : ''}%${v}`, false],
  ['altinYuzde', 'Altın Ganimeti', v => `${v > 0 ? '+' : ''}%${v}`, false],
  ['inciXpYuzde', 'İnci & XP Kazancı', v => `${v > 0 ? '+' : ''}%${v}`, false],
  ['gulleTasarruf', 'Gülle Tasarrufu Şansı', v => `%${v}`, false]
];

export function yeminSecimModalKur({ profil, onMuhurlendi, ses }) {
  let acik = false;
  let seciliId = profil.veri.ozellikSlotlari?.[0] || BASLANGIC_YEMINLERI[0].id;

  const arka = document.createElement('div');
  arka.id = 'yemin-secim-modal';
  arka.className = 'kkl-arka';
  arka.innerHTML = '<div class="kkl-pencere ym-pencere" role="dialog" aria-modal="true" aria-label="Kaptan Yemini Seçimi"></div>';
  document.body.appendChild(arka);
  const pencere = arka.firstElementChild;

  function ciz() {
    if (!acik) return;
    const s = ozellikBul(seciliId) || BASLANGIC_YEMINLERI[0];
    pencere.innerHTML = `
      <div class="ym-govde">
        <aside class="giris-figur-kol ym-figur" aria-label="Amiral Rodrigo de Solis">
          <div class="giris-figur-cerceve">
            <img src="/yemin-ikon/amiral_rodrigo.webp" alt="Amiral Rodrigo de Solis">
          </div>
          <div class="giris-figur-plaka">
            <b>Amiral Rodrigo de Solis</b>
            <small>Başkent Tersanesi Liman Reisi</small>
          </div>
        </aside>
        <div class="ym-sag">
          <div class="giris-balon ym-balon">
            <div class="giris-balon-konusan">⚓ Amiral Rodrigo soruyor:</div>
            <p class="giris-hikaye">“Güzel atıştı <b>${esc(profil.veri.ad || 'Kaptan')}</b>! Denizde her kaptanın bir mizacı vardır. <b>3 özellik yuvandan ilkine</b> hangisini kalıcı olarak mühürlemek istersin?”</p>
            <div class="giris-soru">Bu seçim kalıcıdır — sonradan değiştirilemez.</div>
          </div>
          <div class="ym-grid">
            ${BASLANGIC_YEMINLERI.map(y => `
              <button type="button" class="y-kart${y.id === seciliId ? ' secili' : ''}" style="--renk:${y.renk}" data-ym="${y.id}">
                <div class="y-ust">
                  <img class="y-logo" src="${y.logo}" alt="${esc(y.ad)}">
                  <div class="y-ad-kutu">
                    <div class="y-rol">${esc(y.rol)}</div>
                    <div class="y-ad">${esc(y.ad)}</div>
                    <div class="y-soz">${esc(y.soz)}</div>
                  </div>
                </div>
                <div class="y-statlar">
                  ${y.satirlar.map(o => `<div class="y-satir ${o.tip}"><span class="y-ok">${okSimge(o.tip)}</span><span><b>${esc(o.deger)}</b> ${esc(o.ad)}</span></div>`).join('')}
                </div>
              </button>
            `).join('')}
          </div>
          <div class="ym-alt">
            <div class="ym-secili">
              <img src="${s.logo}" alt="${esc(s.ad)}">
              <div>
                <b>${esc(s.ad)} Yemini · 1. Özellik Yuvası</b>
                <small>${esc(s.rol)} · Kaptan Profiline kalıcı mühürlenecek</small>
              </div>
            </div>
            <button type="button" class="ym-onay-btn" id="ym-muhurle-btn">⚓ Yemini Mühürle &amp; Devam Et</button>
          </div>
        </div>
      </div>
    `;
    pencere.querySelectorAll('[data-ym]').forEach(b => {
      b.addEventListener('click', () => {
        seciliId = b.dataset.ym;
        ses?.tik?.();
        ciz();
      });
    });
    pencere.querySelector('#ym-muhurle-btn')?.addEventListener('click', () => {
      profil.ozellikSlotAyarla(0, seciliId);
      acik = false;
      arka.classList.remove('acik');
      ses?.esyaSec?.('tak');
      onMuhurlendi?.(seciliId);
    });
  }

  return {
    get acik() { return acik; },
    ac() {
      if (profil.veri.ozellikSlotlari?.[0]) {
        onMuhurlendi?.(profil.veri.ozellikSlotlari[0]);
        return;
      }
      acik = true;
      arka.classList.add('acik');
      ciz();
    },
    kapat() {
      acik = false;
      arka.classList.remove('acik');
    }
  };
}

export function kaptanProfilKur({ profil, digerPanelleriKapat, filoBilgiAl, ses }) {
  let acik = false;

  const arka = document.createElement('div');
  arka.id = 'kaptan-profil-modal';
  arka.className = 'kkl-arka';
  arka.innerHTML = '<div class="kkl-pencere kp-pencere" role="dialog" aria-modal="true" aria-label="Kaptan Profili"></div>';
  document.body.appendChild(arka);
  const pencere = arka.firstElementChild;

  const hudBtn = document.getElementById('kp-hud-btn');
  const hudImg = document.getElementById('kp-hud-img');

  function hudYenile() {
    const ilk = ozellikBul(profil.veri.ozellikSlotlari?.[0]);
    if (hudImg) {
      hudImg.src = ilk ? ilk.logo : '/yemin-ikon/deniz_kurdu.webp';
      hudImg.alt = ilk ? ilk.ad : 'Kaptan Profili';
    }
    if (hudBtn) {
      hudBtn.title = ilk
        ? `Kaptan Geliştirme · ${ilk.ad} (${ilk.rol})`
        : 'Kaptan Geliştirme';
    }
  }

  function ciz() {
    hudYenile();
    if (!acik) return;

    const v = profil.veri;
    const slotlar = Array.isArray(v.ozellikSlotlari) ? v.ozellikSlotlari : Array(OZELLIK_SLOT_SAYISI).fill(null);
    const ilkOz = ozellikBul(slotlar[0]);
    const toplamStat = ozellikStatHesapla(slotlar);
    const model = GEMI_MODELLERI.find(m => m.id === v.gemiModeli) || GEMI_MODELLERI[0];
    const unvan = korsanNamiUnvan(v.korsanNami || 0);
    const filo = filoBilgiAl?.() || null;
    const doluSayi = slotlar.filter(Boolean).length;

    const slotKartlari = Array.from({ length: OZELLIK_SLOT_SAYISI }, (_, i) => {
      const oz = ozellikBul(slotlar[i]);
      if (oz) {
        return `
          <div class="kp-slot dolu" style="--renk:${oz.renk}">
            <div class="kp-slot-ust">
              <span class="kp-slot-no">${i + 1}. Özellik Yuvası</span>
              <span class="kp-slot-kilit">🔒 Kalıcı</span>
            </div>
            <div class="kp-slot-orta">
              <img class="kp-slot-logo" src="${oz.logo}" alt="${esc(oz.ad)}">
              <div>
                <div class="kp-slot-rol">${esc(oz.rol)}</div>
                <div class="kp-slot-ad">${esc(oz.ad)}</div>
              </div>
            </div>
            <div class="kp-slot-soz">${esc(oz.soz)}</div>
            <div class="kp-slot-statlar">
              ${oz.satirlar.map(o => `<div class="y-satir ${o.tip}"><span class="y-ok">${okSimge(o.tip)}</span><span><b>${esc(o.deger)}</b> ${esc(o.ad)}</span></div>`).join('')}
            </div>
          </div>
        `;
      }
      return `
        <div class="kp-slot kilitli">
          <div class="kp-slot-ust">
            <span class="kp-slot-no">${i + 1}. Özellik Yuvası</span>
            <span class="kp-slot-yakinda">Boş / Kilitli</span>
          </div>
          <div class="kp-slot-bos-ic">
            <div class="kp-slot-kilit-ikon">🔒</div>
            <b>${i + 1}. Kaptan Özelliği</b>
            <small>İleride açılacak kalıcı özellik yuvası</small>
          </div>
        </div>
      `;
    }).join('');

    const aktifEtkiler = [];
    for (const [alan, etiket, bicim, tersMi] of STAT_ETIKET) {
      const val = toplamStat[alan] || 0;
      if (!val) continue;
      const iyiMi = tersMi ? val < 0 : val > 0;
      aktifEtkiler.push(`
        <div class="kp-etki ${iyiMi ? 'arti' : 'eksi'}">
          <span>${iyiMi ? '▲' : '▼'} ${etiket}</span>
          <b>${bicim(val)}</b>
        </div>
      `);
    }

    pencere.innerHTML = `
      <div class="kp-ust">
        <div class="kp-ust-sol">
          <div class="kp-madalyon-sar">
            <img src="${ilkOz ? ilkOz.logo : '/yemin-ikon/deniz_kurdu.webp'}" alt="${esc(ilkOz?.ad || 'Kaptan')}">
          </div>
          <div class="kp-kimlik">
            <h2>${esc(v.ad || 'Kaptan')}</h2>
            <div class="kp-alt-yazi">${esc(unvan)} · ${esc(model.ad)}</div>
            <div class="kp-rozetler">
              ${ilkOz ? `<span class="kp-rozet yemin" style="--renk:${ilkOz.renk}">${esc(ilkOz.ad)} · ${esc(ilkOz.rol)}</span>` : ''}
              <span class="kp-rozet">Seviye ${sayi(v.seviye || 1)}</span>
              ${filo ? `<span class="kp-rozet filo" style="border-color:${esc(filo.renk || '#72d8ff')}">[${esc(filo.kisaltma)}] ${esc(filo.ad)}</span>` : ''}
            </div>
          </div>
        </div>
        <button type="button" class="kkl-kapat" data-kp="kapat" aria-label="Kapat">✕</button>
      </div>

      <div class="kp-bolum-bas">
        <span>Kaptan Özellik Yuvaları (${doluSayi} / ${OZELLIK_SLOT_SAYISI})</span>
        <small>Her korsan toplam 3 kalıcı özellik kuşanabilir</small>
      </div>
      <div class="kp-slot-grid">${slotKartlari}</div>

      <div class="kp-alt-grid">
        <div class="kp-kutu">
          <div class="kp-kutu-bas">Toplam Kalıcı Özellik Etkisi</div>
          <div class="kp-etki-liste">
            ${aktifEtkiler.length ? aktifEtkiler.join('') : '<div class="kp-etki notr"><span>● Henüz özellik mühürlenmedi</span><b>—</b></div>'}
          </div>
        </div>
        <div class="kp-kutu">
          <div class="kp-kutu-bas">Kaptan Sicili</div>
          <div class="kp-sicil-grid">
            <div class="kp-stat"><span>Aktif Gemi</span><b>${esc(model.ad)}</b></div>
            <div class="kp-stat"><span>Korsan Namı</span><b>${sayi(v.korsanNami || 0)}</b></div>
            <div class="kp-stat"><span>Batırılan Gemi</span><b>${sayi(v.batirilan || 0)}</b></div>
            <div class="kp-stat"><span>PvP Zaferi</span><b>${sayi(v.pvpBatirilan || 0)}</b></div>
            <div class="kp-stat kp-stat-para">
              <div class="aoe-ikon">${ALTIN_SVG}</div>
              <div><span>Altın</span><b class="aoe-deger">${sayi(v.altin || 0)}</b></div>
            </div>
            <div class="kp-stat kp-stat-para">
              <div class="aoe-ikon inci">${INCI_SVG}</div>
              <div><span style="color:#86c8de">İnci</span><b class="aoe-deger inci">${sayi(v.inci || 0)}</b></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function acKapa(zorla) {
    const yeni = typeof zorla === 'boolean' ? zorla : !acik;
    if (yeni === acik) return;
    if (yeni) digerPanelleriKapat?.();
    acik = yeni;
    arka.classList.toggle('acik', acik);
    if (acik) ciz();
    ses?.esyaSec?.(acik ? 'panel' : 'kapat');
  }

  arka.addEventListener('click', e => {
    if (e.target === arka || e.target.closest('[data-kp="kapat"]')) acKapa(false);
  });
  // Sol üst kaptan düğmesi artık Kaptan Geliştirme'yi açar (main.js → kp-hud-btn).

  hudYenile();

  return {
    get acik() { return acik; },
    acKapa,
    kapat: () => acKapa(false),
    yenile: ciz,
    hudYenile
  };
}
