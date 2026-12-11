import { aktifHaritaAl } from '../../shared/sim.js';
import {
  AKTIF_MAX_INCI_TOP_SV, INCI_TOP_GELISIM_TABLO, inciTopSeviyeVeri
} from '../../shared/ekipman.js';
import { inciTopGorselAl, INCI_TOP_RENK } from './envanter.js';

// Kilitli 6 Top Özelliği (Tam Sıralama: İsabet · Kritik Şansı · Menzil · Kritik Hasar · Doldurma Süresi · Zırh Delme)
const DEMIRCI_STAT_DEF = [
  { ad: 'İsabet',          f: t => `%${t.isabet.toFixed(1)}` },
  { ad: 'Kritik Şansı',    f: t => `%${t.kritik.toFixed(1)}` },
  { ad: 'Menzil',          f: t => `${t.menzil} m` },
  { ad: 'Kritik Hasar',    f: t => `+%${Number(t.kritikHasar.toFixed(1))}` },
  { ad: 'Doldurma Süresi', f: t => `${t.dolum.toFixed(2)} sn` },
  { ad: 'Zırh Delme',      f: t => `%${t.zirhDelme.toFixed(1)}` }
];

// Otomatik Liman Ekranı & 🔨 Demirci (Seçenek 1: Soldan Sağa 1 → 5 Gelişim Yolu)
export function limanPanelKur({
  profil,
  env,
  tersaneAc,
  gorevAc,
  envanterAc,
  sesYukselt,
  sesPanel,
  bildir,
  ekonomiGuncelle,
  kapatildi
}) {
  const overlay = document.getElementById('liman-panel-overlay');
  const bgImg = document.getElementById('lp-hero-bg');
  const armaEl = document.getElementById('lp-arma');
  const adEl = document.getElementById('lp-ad');
  const altEl = document.getElementById('lp-alt');
  const altinEl = document.getElementById('lp-altin');
  const inciEl = document.getElementById('lp-inci');
  const denizeBtn = document.getElementById('lp-denize-btn');
  const yolEl = document.getElementById('lp-yol');
  const statBasEl = document.getElementById('lp-stat-bas');
  const statIzgaraEl = document.getElementById('lp-stat-izgara');
  const aksBandEl = document.getElementById('lp-aksiyon');
  const tooltipEl = document.getElementById('lp-tooltip');

  let acik = false;
  let seciliSv = 1;
  let adetMod = '1'; // '1' | '5' | '10' | 'hepsi'
  let sonAkis = null; // { kaynakSv, hedefSv, adet, ts }
  let akisTemizleT = null;

  function sayilarAl() {
    return env?.inciTopSayilari?.() || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, toplam: 0 };
  }

  function hesapAdet(sv, sayilar) {
    const sahip = sayilar[sv] || 0;
    if (sv >= AKTIF_MAX_INCI_TOP_SV || sahip <= 0) return 0;
    const birim = inciTopSeviyeVeri(sv + 1).maliyet;
    const inci = profil?.veri?.inci || 0;
    const maxPara = birim > 0 ? Math.floor(inci / birim) : sahip;
    if (adetMod === 'hepsi') return Math.max(1, Math.min(sahip, maxPara || sahip));
    return Math.min(sahip, Number(adetMod) || 1);
  }

  function tooltipGizle() {
    if (tooltipEl) tooltipEl.style.display = 'none';
  }

  function tooltipKonumla(ev) {
    if (!tooltipEl || tooltipEl.style.display === 'none') return;
    const w = tooltipEl.offsetWidth || 260;
    const h = tooltipEl.offsetHeight || 240;
    const x = Math.min(window.innerWidth - w - 14, ev.clientX + 16);
    const y = Math.min(window.innerHeight - h - 14, Math.max(12, ev.clientY - 24));
    tooltipEl.style.left = `${Math.max(12, x)}px`;
    tooltipEl.style.top = `${y}px`;
  }

  function tooltipGoster(sv, adet, ev) {
    if (!tooltipEl) return;
    const t = inciTopSeviyeVeri(sv);
    const renk = INCI_TOP_RENK[sv] || t.renk;
    const img = inciTopGorselAl(sv);
    const sonrakiMaliyet = sv < AKTIF_MAX_INCI_TOP_SV ? inciTopSeviyeVeri(sv + 1).maliyet : 0;
    tooltipEl.innerHTML = `
      <div class="lp-tt-ust">
        <div class="lp-tt-kare lp-sv-c${sv}"><img src="${img}" alt="İnci Top ${sv}. Seviye"></div>
        <div>
          <b style="color:${renk}">İnci Top</b>
          <span style="color:${renk}">${sv}. Seviye</span>
          <small>Sahip Olunan: <b>${adet}</b> Adet</small>
        </div>
      </div>
      <div class="lp-tt-liste">
        ${DEMIRCI_STAT_DEF.map(s => `<div class="lp-tt-satir"><span>${s.ad}</span><b>${s.f(t)}</b></div>`).join('')}
      </div>
      <div class="lp-tt-alt">
        ${sv < AKTIF_MAX_INCI_TOP_SV
          ? `Sonraki Seviye (${sv + 1}. Sv): <b>💎 ${sonrakiMaliyet.toLocaleString('tr-TR')} İnci</b>`
          : `<b style="color:#ffe28a">★ Aktif En Yüksek Seviye</b>`}
      </div>
    `;
    tooltipEl.style.display = 'block';
    tooltipKonumla(ev);
  }

  function akisRozetHtml(sv) {
    if (!sonAkis || (Date.now() - sonAkis.ts > 1450)) return '';
    if (sv === sonAkis.hedefSv) return `<span class="lp-artis">+${sonAkis.adet}</span>`;
    if (sv === sonAkis.kaynakSv) return `<span class="lp-artis eksi">-${sonAkis.adet}</span>`;
    return '';
  }

  function hedefParlaSinif(sv) {
    return (sonAkis && sv === sonAkis.hedefSv && (Date.now() - sonAkis.ts <= 1450)) ? ' hedef-parla' : '';
  }

  function haritaBaslikGuncelle() {
    const map2 = aktifHaritaAl() === 'map2';
    if (bgImg) bgImg.src = map2 ? '/map2/liman1_buzul_tersanesi.webp' : '/unutulmuslar/flow4k/flow_l_kita.webp';
    if (armaEl) armaEl.textContent = map2 ? '❄️' : '⚓';
    if (adEl) adEl.textContent = map2 ? 'Buzul Kraliyet Limanı' : 'Başkent Tersanesi Limanı';
    if (altEl) altEl.textContent = map2 ? 'Kuzey Fiyordu Ana İskelesi · Gemi Demirledi' : 'Güvenli Başkent İskelesi · Gemi Demirledi';
  }

  function ciz() {
    if (!overlay) return;
    haritaBaslikGuncelle();
    const altin = Math.floor(profil?.veri?.altin || 0);
    const inci = Math.floor(profil?.veri?.inci || 0);
    if (altinEl) altinEl.textContent = altin.toLocaleString('tr-TR');
    if (inciEl) inciEl.textContent = inci.toLocaleString('tr-TR');

    const sayilar = sayilarAl();
    // Eğer seçili seviyede top yoksa ve başka bir seviyede top varsa ilk sahip olunan seviyeyi seç
    if ((sayilar[seciliSv] || 0) <= 0 && sayilar.toplam > 0) {
      for (let i = 1; i <= AKTIF_MAX_INCI_TOP_SV; i++) {
        if ((sayilar[i] || 0) > 0) { seciliSv = i; break; }
      }
    }

    // 1) Soldan Sağa Gelişim Yolu (1 → 2 → 3 → 4 → 5)
    if (yolEl) {
      let html = '';
      for (let i = 1; i <= AKTIF_MAX_INCI_TOP_SV; i++) {
        const t = inciTopSeviyeVeri(i);
        const renk = INCI_TOP_RENK[i] || t.renk;
        const n = sayilar[i] || 0;
        const yukVar = i < AKTIF_MAX_INCI_TOP_SV && n > 0;
        html += `
          <div class="lp-kart${seciliSv === i ? ' secili' : ''}${hedefParlaSinif(i)}" style="--renk:${renk}" data-lp-sv="${i}">
            ${akisRozetHtml(i)}
            ${yukVar ? '<span class="lp-ok-rozet" title="Yükseltilebilir">▲</span>' : ''}
            <div class="lp-kare lp-sv-c${i}">
              <img src="${inciTopGorselAl(i)}" alt="İnci Top ${i}. Seviye" draggable="false">
              <span class="lp-adet">×${n}</span>
            </div>
            <b>İnci Top</b>
            <small>${i}. Seviye</small>
          </div>`;
        if (i < AKTIF_MAX_INCI_TOP_SV) {
          html += `<span class="lp-ara-ok${seciliSv === i ? ' aktif' : ''}">➜</span>`;
        }
      }
      yolEl.innerHTML = html;
      yolEl.querySelectorAll('[data-lp-sv]').forEach(kart => {
        const sv = Number(kart.dataset.lpSv);
        kart.addEventListener('click', () => {
          seciliSv = sv;
          ciz();
        });
        kart.addEventListener('mouseenter', e => tooltipGoster(sv, sayilar[sv] || 0, e));
        kart.addEventListener('mousemove', e => tooltipKonumla(e));
        kart.addEventListener('mouseleave', tooltipGizle);
      });
    }

    // 2) 6 Bilgi — 2 Sütunlu Net Karşılaştırma
    const sv = seciliSv;
    const cur = inciTopSeviyeVeri(sv);
    const maxMi = sv >= AKTIF_MAX_INCI_TOP_SV;
    const nxt = maxMi ? cur : inciTopSeviyeVeri(sv + 1);
    const sahip = sayilar[sv] || 0;

    if (statBasEl) {
      statBasEl.innerHTML = `
        <b>İnci Top · ${sv}. Seviye ${maxMi ? '(En Yüksek Seviye)' : `→ ${sv + 1}. Seviye`}</b>
        <span>${maxMi ? '★ En Yüksek Seviye' : (sahip > 0 ? `${sahip} adet yükseltilebilir` : 'Bu seviyede topun yok')}</span>
      `;
    }
    if (statIzgaraEl) {
      statIzgaraEl.innerHTML = DEMIRCI_STAT_DEF.map(s => `
        <div class="lp-st-satir">
          <span class="ad">${s.ad}</span>
          <span class="deg">
            <span class="eski">${s.f(cur)}</span>
            ${maxMi ? '' : `<span class="ok">→</span><span class="yeni">${s.f(nxt)}</span>`}
          </span>
        </div>
      `).join('');
    }

    // 3) Alt Adet Seçici + Yükselt Butonu
    if (aksBandEl) {
      const adet = hesapAdet(sv, sayilar);
      const tutar = maxMi ? 0 : adet * nxt.maliyet;
      const yeter = !maxMi && adet > 0 && inci >= tutar;

      const adetHtml = ['1', '5', '10', 'hepsi'].map(k => {
        const dis = maxMi || sahip <= 0 || (k !== 'hepsi' && k !== '1' && sahip < Number(k));
        const lbl = k === 'hepsi' ? 'Tümü' : k;
        return `<button type="button" class="lp-adet-b${adetMod === k ? ' aktif' : ''}" data-lp-adet="${k}" ${dis ? 'disabled' : ''}>${lbl}</button>`;
      }).join('');

      aksBandEl.innerHTML = `
        <div class="lp-adet-grup">
          <span>Adet:</span>
          ${adetHtml}
        </div>
        <div class="lp-maliyet-sag">
          <div class="lp-maliyet-yazi">
            <small>${maxMi ? 'Durum' : (sahip > 0 ? `${adet} top için toplam` : 'Geliştirme maliyeti')}</small>
            <b class="${!maxMi && sahip > 0 && !yeter ? 'eksik' : ''}">${maxMi ? 'En Yüksek' : `💎 ${(tutar || nxt.maliyet).toLocaleString('tr-TR')} İnci`}</b>
          </div>
          <button type="button" class="lp-yuk-btn" id="lp-yuk-btn" ${!yeter ? 'disabled' : ''}>
            ${maxMi ? '★ En Yüksek Seviye' : `▲ ${sv + 1}. Seviyeye Yükselt`}
          </button>
        </div>
      `;

      aksBandEl.querySelectorAll('[data-lp-adet]').forEach(btn => {
        btn.addEventListener('click', () => {
          adetMod = btn.dataset.lpAdet;
          ciz();
        });
      });

      aksBandEl.querySelector('#lp-yuk-btn')?.addEventListener('click', () => {
        if (sv >= AKTIF_MAX_INCI_TOP_SV) return;
        const gSay = sayilarAl();
        const gAdet = hesapAdet(sv, gSay);
        const birim = inciTopSeviyeVeri(sv + 1).maliyet;
        const gTutar = gAdet * birim;
        if (gAdet <= 0 || (profil?.veri?.inci || 0) < gTutar) {
          bildir?.('Yeterli İnci yok!', '#ff8478');
          return;
        }
        const gercekAdet = env?.inciTopYukselt?.(sv, gAdet) || 0;
        if (gercekAdet <= 0) return;
        const gercekTutar = gercekAdet * birim;
        profil?.inciEkle?.(-gercekTutar);
        ekonomiGuncelle?.();

        const ayni = sonAkis && sonAkis.kaynakSv === sv && sonAkis.hedefSv === sv + 1 && (Date.now() - sonAkis.ts < 1400);
        sonAkis = {
          kaynakSv: sv,
          hedefSv: sv + 1,
          adet: (ayni ? sonAkis.adet : 0) + gercekAdet,
          ts: Date.now()
        };
        clearTimeout(akisTemizleT);
        akisTemizleT = setTimeout(() => { sonAkis = null; }, 1550);

        const yeniSay = sayilarAl();
        if ((yeniSay[sv] || 0) === 0) seciliSv = sv + 1;
        sesYukselt?.(gercekAdet > 1 || (sv + 1) === AKTIF_MAX_INCI_TOP_SV);
        bildir?.(`▲ ${gercekAdet} adet İnci Top → ${sv + 1}. Seviye oldu! (-${gercekTutar.toLocaleString('tr-TR')} İnci)`, '#72ffb8');
        ciz();
      });
    }
  }

  function acKapa(zorla = null) {
    const hedefAcik = typeof zorla === 'boolean' ? zorla : !acik;
    if (hedefAcik === acik) {
      if (acik) ciz();
      return;
    }
    acik = hedefAcik;
    overlay?.classList.toggle('acik', acik);
    tooltipGizle();
    if (acik) {
      ciz();
      sesPanel?.('panel');
    } else {
      sesPanel?.('kapat');
      kapatildi?.();
    }
  }

  denizeBtn?.addEventListener('click', () => acKapa(false));
  overlay?.addEventListener('click', e => {
    if (e.target === overlay) acKapa(false);
  });

  // Liman Ekranı üst sekmeleri (Demirci burada, Tersane / Görevler / Envanter mevcut panellere geçer)
  document.getElementById('lp-tab-tersane')?.addEventListener('click', () => {
    acKapa(false);
    tersaneAc?.();
  });
  document.getElementById('lp-tab-gorev')?.addEventListener('click', () => {
    acKapa(false);
    gorevAc?.();
  });
  document.getElementById('lp-tab-envanter')?.addEventListener('click', () => {
    acKapa(false);
    envanterAc?.();
  });

  return {
    get acik() { return acik; },
    acKapa,
    ciz
  };
}
