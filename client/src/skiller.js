import {
  KADEME_SART, BORDA_SKILL,
  SKILL_DALLARI, SKILL_BY_ID,
  dalPuanHesapla, aktifMuhurBul, skillStatHesapla, skillKristalBedel
} from '../../shared/skiller.js';
import { skillIkonHTML } from './render/skillIkon.js';
import { ruhKristalIkonHTML } from './paraIkon.js';

const PUSULA_YILDIZ_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" class="sk-yildiz-svg"><path d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4L12 1z" fill="currentColor"/><path d="M5 4l5 5M19 4l-5 5M5 18l5-5M19 18l-5-5" stroke="#fff3c8" stroke-width="1.2"/></svg>`;

// [K] Batık İmparatorluk — Ruh Kristali Yetenek Ağacı (4 Doktrin · 60 Kademe · Tam 35.000 Ruh Kristali)
export function skillerKur({ profil, limandaMi, bildir, sesTik, skillerDegisti, onKaptanAc = null, onSeyirAc = null }) {
  const modal = document.getElementById('skill-panel');
  const kapatBtn = document.getElementById('sk-kapat');
  const kaptanTabBtn = document.getElementById('sk-tab-kaptan');
  const seyirTabBtn = document.getElementById('sk-tab-seyir');
  const kpSayacEl = document.getElementById('sk-kp-sayac');
  const muhurEl = document.getElementById('sk-muhur-bilgi');
  const respecBtn = document.getElementById('sk-respec');
  const govdeEl = document.getElementById('skill-agac-govde');
  const detayEl = document.getElementById('sk-detay');
  const rozetEl = document.getElementById('alt-skill-rozet');

  let acik = false;
  let aktifDalId = 'volkan';
  let seciliId = 'I-1';

  if (respecBtn) respecBtn.style.display = 'none';

  function skillerAl() {
    const v = profil.veri;
    if (!v.skiller || typeof v.skiller !== 'object') v.skiller = { '0': 1 };
    v.skiller['0'] = 1;
    return v.skiller;
  }

  function ruhKristalAl() {
    return Math.max(0, Math.floor(Number(profil.veri.ruhKristal) || 0));
  }

  function kilitSebebi(id) {
    if (id === '0') return 'Otomatik açık';
    const s = SKILL_BY_ID[id];
    if (!s) return 'Geçersiz yetenek';
    const sk = skillerAl();
    const cur = sk[id] || 0;
    if (cur >= s.max) return 'Maksimum seviyede';
    if (id !== '0-B') {
      const onceki = dalPuanHesapla(sk, s.dal, s.kademe - 1);
      const gerek = KADEME_SART[s.kademe];
      if (onceki < gerek) return `Bu dalda ${gerek} kademe aç (${onceki}/${gerek})`;
    }
    const bedel = skillKristalBedel(id, cur);
    const mevcut = ruhKristalAl();
    if (mevcut < bedel) return `Yetersiz Ruh Kristali (${mevcut.toLocaleString('tr-TR')} / ${bedel.toLocaleString('tr-TR')})`;
    return null;
  }

  function acilabilirSayiAl() {
    let sayi = !kilitSebebi(BORDA_SKILL.id) ? 1 : 0;
    for (const dal of SKILL_DALLARI) {
      for (const s of dal.skiller) {
        if (!kilitSebebi(s.id)) sayi++;
      }
    }
    return sayi;
  }

  function puanVer(id) {
    const sebep = kilitSebebi(id);
    if (sebep) {
      bildir?.(`🔒 ${sebep}`, '#ffd27a');
      return false;
    }
    const s = SKILL_BY_ID[id];
    const sk = skillerAl();
    const cur = sk[id] || 0;
    const bedel = skillKristalBedel(id, cur);
    if (bedel > 0) profil.ruhKristalEkle?.(-bedel);
    sk[id] = cur + 1;
    if (s?.muhur) sk.aktifMuhur = id;
    profil.kaydet();
    sesTik?.();
    skillerDegisti?.(sk, skillStatHesapla(sk));
    bildir?.(`✦ ${s.ad} (Sv.${sk[id]}) açıldı (-${bedel.toLocaleString('tr-TR')} Ruh Kristali)`, '#dfb6ff');
    ciz();
    rozetGuncelle();
    return true;
  }

  function muhurSec(id) {
    const s = SKILL_BY_ID[id];
    const sk = skillerAl();
    if (!s?.muhur || (sk[id] || 0) <= 0) return false;
    if (aktifMuhurBul(sk) === id) return false;
    sk.aktifMuhur = id;
    profil.kaydet();
    sesTik?.();
    skillerDegisti?.(sk, skillStatHesapla(sk));
    bildir?.(`★ Aktif Zirve Mühür: ${s.ad}`, '#ffe494');
    ciz();
    return true;
  }

  function rozetGuncelle() {
    const k = acilabilirSayiAl();
    if (rozetEl) {
      rozetEl.textContent = String(k);
      rozetEl.style.display = k > 0 ? 'flex' : 'none';
    }
  }

  function madalyonIc(s, dal, boyut, parlak) {
    const imgSrc = dal ? dal.img : '/skill-ikon/kafa.webp';
    const renk = dal ? dal.renk : '#ffe28a';
    const svgBoy = Math.round(boyut * 0.44);
    return `
      <img src="${imgSrc}" alt="" class="sk-mad-img${parlak ? ' parlak' : ''}" loading="lazy">
      <span class="sk-mad-golge${parlak ? ' parlak' : ''}"></span>
      <span class="sk-mad-svg">${skillIkonHTML(s.id, parlak ? '#fff7dc' : renk, svgBoy)}</span>`;
  }

  function detayCiz() {
    if (!detayEl) return;
    const s = (seciliId !== '0' && SKILL_BY_ID[seciliId]) || SKILL_BY_ID['I-1'];
    const dal = SKILL_DALLARI.find(d => d.id === s.dal);
    const renk = dal ? dal.renk : '#ffe28a';
    const sk = skillerAl();
    const r = sk[s.id] || 0;
    const sebep = kilitSebebi(s.id);
    const bedel = skillKristalBedel(s.id, r);
    const aktifMuhurId = aktifMuhurBul(sk);
    const muhurAcikMi = !!(s.muhur && r >= s.max);
    const muhurAktifMi = muhurAcikMi && aktifMuhurId === s.id;
    const btnMetin = r === 0 ? 'Kilidi Aç' : r < s.max ? 'Yükselt' : 'Tamamlandı';

    const kademeTaslar = (s.degerler || []).map((txt, i) => {
      const no = i + 1;
      const acildi = r >= no;
      const siradaki = r + 1 === no;
      const cls = acildi ? 'acik' : siradaki ? 'siradaki' : '';
      const kBedel = skillKristalBedel(s.id, i);
      const bedelYazi = (!acildi && kBedel > 0) ? ` · ${kBedel.toLocaleString('tr-TR')} Kr.` : '';
      return `<div class="sk-tas ${cls}">${acildi ? '✓ ' : ''}${txt}${bedelYazi}</div>`;
    }).join('');

    let sagHtml = '';
    if (s.id === '0') {
      sagHtml = `<div class="sk-kok-not">✓ Otomatik Aktif</div>`;
    } else if (muhurAktifMi) {
      sagHtml = `
        <div class="sk-kok-not">★ Aktif Zirve Mühür</div>
        <button type="button" class="sk-unlock-btn" disabled>Aktif</button>`;
    } else if (muhurAcikMi) {
      sagHtml = `
        <div class="sk-det-sart"><span>Açık Zirve Mühür · Ücretsiz Geçiş</span></div>
        <button type="button" class="sk-unlock-btn" id="sk-det-muhur">★ Aktif Et</button>`;
    } else if (r >= s.max) {
      sagHtml = `
        <div class="sk-kok-not">✓ Tamamlandı</div>
        <button type="button" class="sk-unlock-btn" disabled>Tamamlandı</button>`;
    } else {
      const sartiGoster = !sebep
        ? `<span>Gerekli:</span> ${ruhKristalIkonHTML(15)} <b style="color:#dfb6ff">${bedel.toLocaleString('tr-TR')} Ruh Kristali</b>`
        : `<span>🔒 ${sebep}</span>`;
      const btnBedelHtml = bedel > 0
        ? `<span class="sk-unlock-bedel">${ruhKristalIkonHTML(15)}<span>${bedel.toLocaleString('tr-TR')}</span></span>`
        : '';
      sagHtml = `
        <div class="sk-det-sart${sebep ? ' kilit' : ''}">${sartiGoster}</div>
        <button type="button" class="sk-unlock-btn" id="sk-det-ver" ${sebep ? 'disabled' : ''}><span>${btnMetin}</span>${btnBedelHtml}</button>`;
    }

    detayEl.innerHTML = `
      <div class="sk-det-arma">${PUSULA_YILDIZ_SVG}</div>
      <div class="sk-det-ic">
        <div class="sk-madalyon buyuk aktif" style="--dal-renk:${renk}">
          ${madalyonIc(s, dal, 76, true)}
        </div>
        <div class="sk-det-orta">
          <div class="sk-det-bas">
            <b style="color:${renk}">${s.ad}</b>
            <span class="sk-det-sv">Seviye ${r} / ${s.max}</span>
            <span class="sk-det-dal">${dal ? `${dal.roma}. ${dal.ad}` : (s.id === '0-B' ? 'Ortak Merkez Donanımı' : 'Başlangıç Yemini')}</span>
          </div>
          <div class="sk-det-ozet">${s.ozet}</div>
          <div class="sk-tas-satir">${kademeTaslar}</div>
        </div>
        <div class="sk-det-sag">${sagHtml}</div>
      </div>`;

    detayEl.querySelector('#sk-det-ver')?.addEventListener('click', () => puanVer(s.id));
    detayEl.querySelector('#sk-det-muhur')?.addEventListener('click', () => muhurSec(s.id));
  }

  function ciz() {
    rozetGuncelle();
    if (!acik || !govdeEl) return;
    const sk = skillerAl();
    const kristal = ruhKristalAl();
    const muhurId = aktifMuhurBul(sk);
    const muhurSkill = muhurId ? SKILL_BY_ID[muhurId] : null;
    const dal = SKILL_DALLARI.find(d => d.id === aktifDalId) || SKILL_DALLARI[0];

    if (kpSayacEl) {
      kpSayacEl.innerHTML = `${ruhKristalIkonHTML(16)}<small>Ruh Kristali</small><b style="color:#dfb6ff">${kristal.toLocaleString('tr-TR')}</b>`;
    }
    if (muhurEl) {
      muhurEl.innerHTML = muhurSkill
        ? `Aktif Zirve: <b>★ ${muhurSkill.ad}</b>`
        : `Aktif Zirve: <span>Seçilmedi</span>`;
    }

    const sekmeler = SKILL_DALLARI.map(d => {
      const aktif = d.id === dal.id;
      const dM = dalPuanHesapla(sk, d.id, 4);
      return `
        <button type="button" class="sk-tab${aktif ? ' aktif' : ''}" data-dal="${d.id}" style="--dal-renk:${d.renk}">
          <span class="sk-tab-img"><img src="${d.img}" alt="" loading="lazy"></span>
          <span class="sk-tab-yazi">
            <small style="color:${d.renk}">${d.roma}. ${d.rol || ''}</small>
            <b>${d.ad}</b>
          </span>
          <span class="sk-tab-sayac">${dM} / 15</span>
        </button>`;
    }).join('');

    const adimlar = [
      { kad: 1, baslik: 'ADIM 1', alt: 'Başlangıç', sart: 0 },
      { kad: 2, baslik: 'ADIM 2', alt: `Dalda ${KADEME_SART[2]} Kademe`, sart: KADEME_SART[2] },
      { kad: 3, baslik: 'ADIM 3', alt: `Dalda ${KADEME_SART[3]} Kademe`, sart: KADEME_SART[3] },
      { kad: 4, baslik: 'ZİRVE', alt: `Dalda ${KADEME_SART[4]} Kademe`, sart: KADEME_SART[4] }
    ];

    const adimHtml = adimlar.map((adim, idx) => {
      const list = dal.skiller.filter(s => s.kademe === adim.kad);
      const onceki = dalPuanHesapla(sk, dal.id, adim.kad - 1);
      const adimAcik = onceki >= adim.sart;

      const dugumler = list.map(s => {
        const r = sk[s.id] || 0;
        const sebep = kilitSebebi(s.id);
        const isAktif = r > 0;
        const isAktifMuhur = !!(s.muhur && muhurId === s.id);
        const isSel = seciliId === s.id;
        const size = s.muhur ? 74 : 60;
        const pips = Array.from({ length: s.max }, (_, i) =>
          `<span class="sk-pip${i < r ? ' dolu' : ''}"></span>`
        ).join('');
        const kisaAlt = (s.muhur && r >= s.max)
          ? (isAktifMuhur ? '★ Aktif Mühür' : 'Açık · Tıkla Aktif Et')
          : (r < s.max && adimAcik ? `${skillKristalBedel(s.id, r).toLocaleString('tr-TR')} Ruh Kr.` : (s.kisa || ''));
        return `
          <button type="button" class="sk-node${isAktif ? ' aktif' : ''}${isSel ? ' secili' : ''}${!adimAcik && !isAktif ? ' kilitli' : ''}${s.muhur ? ' muhur' : ''}" data-sk-id="${s.id}" style="--dal-renk:${dal.renk}">
            <div class="sk-madalyon${isAktif ? ' aktif' : ''}${isSel ? ' secili' : ''}${s.muhur ? ' muhur' : ''}" style="width:${size}px;height:${size}px;--dal-renk:${dal.renk}">
              ${madalyonIc(s, dal, size, isAktif || !sebep)}
              ${!adimAcik && !isAktif ? '<span class="sk-kilit-rozet">🔒</span>' : ''}
              ${isAktifMuhur ? '<span class="sk-kilit-rozet" style="color:#ffe494">★</span>' : ''}
            </div>
            <div class="sk-pips">${pips}</div>
            <div class="sk-node-ad">${s.ad}</div>
            <div class="sk-node-kisa">${kisaAlt}</div>
          </button>`;
      }).join('');

      const bag = idx < 3 ? (() => {
        const snr = adimlar[idx + 1];
        const snrOnc = dalPuanHesapla(sk, dal.id, snr.kad - 1);
        const snrAcik = snrOnc >= snr.sart;
        return `
          <div class="sk-bag${snrAcik ? ' acik' : ''}" style="--dal-renk:${dal.renk}">
            <span class="sk-bag-hat"></span>
            <small>${snrAcik ? '✓' : `${snrOnc}/${snr.sart}`}</small>
          </div>`;
      })() : '';

      return `
        <div class="sk-adim-kutu${adimAcik ? ' acik' : ''}" style="--dal-renk:${dal.renk}">
          <div class="sk-adim-ust">
            <b style="color:${adimAcik ? dal.renk : '#8c7a5f'}">${adim.baslik}</b>
            <span class="${adimAcik ? 'acik' : ''}">${adimAcik ? 'Açık' : adim.alt}</span>
          </div>
          <div class="sk-adim-dugumler">${dugumler}</div>
        </div>${bag}`;
    }).join('');

    const r0B = sk[BORDA_SKILL.id] || 0;
    const sebep0B = kilitSebebi(BORDA_SKILL.id);
    const bedel0B = skillKristalBedel(BORDA_SKILL.id, r0B);
    const pips0B = Array.from({ length: BORDA_SKILL.max }, (_, i) =>
      `<span class="sk-pip${i < r0B ? ' dolu' : ''}"></span>`
    ).join('');
    const merkezBarHtml = `
      <button type="button" class="sk-merkez-bar${seciliId === BORDA_SKILL.id ? ' secili' : ''}" data-sk-id="${BORDA_SKILL.id}" style="--dal-renk:#ffd874">
        <span class="sk-merkez-sol">
          <span class="sk-madalyon${r0B > 0 ? ' aktif' : ''}${seciliId === BORDA_SKILL.id ? ' secili' : ''}" style="width:44px;height:44px;--dal-renk:#ffd874">
            ${madalyonIc(BORDA_SKILL, null, 44, r0B > 0 || !sebep0B)}
          </span>
          <span class="sk-merkez-yazi">
            <small>ORTAK MERKEZ DONANIMI · RUH KRİSTALİ</small>
            <b>${BORDA_SKILL.ad} (+${r0B * 4} / +16 Top)</b>
            <span>${r0B < BORDA_SKILL.max ? `Sonraki: +${(r0B + 1) * 4} Top · ${bedel0B.toLocaleString('tr-TR')} Ruh Kr.` : 'Maksimum 80 Top kapasitesine ulaşıldı'}</span>
          </span>
        </span>
        <span class="sk-merkez-sag">
          <span class="sk-pips">${pips0B}</span>
          <span class="sk-tab-sayac">${r0B} / ${BORDA_SKILL.max}</span>
        </span>
      </button>`;

    const dalHarcanan = dalPuanHesapla(sk, dal.id, 4);
    govdeEl.innerHTML = `
      ${merkezBarHtml}
      <div class="sk-tabs-bar">${sekmeler}</div>
      <div class="sk-sahne-kart" style="--dal-renk:${dal.renk}">
        <div class="sk-dal-ozet-bar">
          <div>
            <span class="sk-dal-etiket" style="border-color:${dal.renk};color:${dal.renk}">${dal.roma}. AĞAÇ</span>
            <b>${dal.ad}</b>
            <small>${dal.altAd || ''}</small>
          </div>
          <span class="sk-dal-harc">Açılan: <b style="color:${dal.renk}">${dalHarcanan} / 15 Kademe</b></span>
        </div>
        <div class="sk-adim-satir">${adimHtml}</div>
      </div>`;

    govdeEl.querySelectorAll('[data-dal]').forEach(btn => {
      btn.addEventListener('click', () => {
        aktifDalId = btn.dataset.dal;
        const yeniDal = SKILL_DALLARI.find(x => x.id === aktifDalId);
        if (yeniDal && (!SKILL_BY_ID[seciliId] || SKILL_BY_ID[seciliId].dal !== aktifDalId)) {
          seciliId = yeniDal.skiller[0].id;
        }
        ciz();
      });
    });

    govdeEl.querySelectorAll('[data-sk-id]').forEach(btn => {
      const id = btn.dataset.skId;
      btn.addEventListener('click', () => { seciliId = id; ciz(); });
      btn.addEventListener('dblclick', () => {
        seciliId = id;
        const s = SKILL_BY_ID[id];
        if (s?.muhur && (sk[id] || 0) >= s.max) muhurSec(id);
        else puanVer(id);
      });
    });

    detayCiz();
  }

  kapatBtn?.addEventListener('click', () => acKapa(false));
  kaptanTabBtn?.addEventListener('click', () => {
    acKapa(false);
    onKaptanAc?.();
  });
  seyirTabBtn?.addEventListener('click', () => {
    acKapa(false);
    onSeyirAc?.();
  });

  function acKapa(zorla) {
    acik = typeof zorla === 'boolean' ? zorla : !acik;
    modal?.classList.toggle('acik', acik);
    document.getElementById('um-kaptan')?.classList.toggle('aktif', acik);
    if (acik) ciz();
  }

  rozetGuncelle();

  return {
    get acik() { return acik; },
    acKapa,
    ciz,
    rozetGuncelle,
    statAl: () => skillStatHesapla(skillerAl()),
    skillerAl
  };
}
