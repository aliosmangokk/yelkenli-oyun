import {
  MAX_KP, KADEME_SART, RESPEC_UCRETSIZ_SV, RESPEC_UCRET_ALTIN,
  MERKEZ_SKILL, BORDA_SKILL, SKILL_DALLARI, SKILL_BY_ID,
  kaptanlikPuaniHesapla, harcananKp, dalPuanHesapla, aktifMuhurBul, skillStatHesapla
} from '../../shared/skiller.js';
import { skillIkonHTML } from './render/skillIkon.js';

const PUSULA_YILDIZ_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" class="sk-yildiz-svg"><path d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4L12 1z" fill="currentColor"/><path d="M5 4l5 5M19 4l-5 5M5 18l5-5M19 18l-5-5" stroke="#fff3c8" stroke-width="1.2"/></svg>`;

// [K] Batık İmparatorluk — Sinematik Stil A Yetenek Ağacı (4 Doktrin · Adım Adım · Mühür Sistemi)
export function skillerKur({ profil, limandaMi, bildir, sesTik, skillerDegisti }) {
  const modal = document.getElementById('skill-panel');
  const kapatBtn = document.getElementById('sk-kapat');
  const kpSayacEl = document.getElementById('sk-kp-sayac');
  const muhurEl = document.getElementById('sk-muhur-bilgi');
  const respecBtn = document.getElementById('sk-respec');
  const kokBtn = document.getElementById('sk-kok-btn');
  const govdeEl = document.getElementById('skill-agac-govde');
  const detayEl = document.getElementById('sk-detay');
  const rozetEl = document.getElementById('alt-skill-rozet');

  let acik = false;
  let aktifDalId = 'volkan';
  let seciliId = 'I-1';

  function skillerAl() {
    const v = profil.veri;
    if (!v.skiller || typeof v.skiller !== 'object') v.skiller = { '0': 1 };
    v.skiller['0'] = 1;
    return v.skiller;
  }

  function toplamMuhurAl() {
    const v = profil.veri;
    return kaptanlikPuaniHesapla(v.seviye || 1, v.aileKesilen);
  }

  function kalanMuhurAl() {
    return Math.max(0, toplamMuhurAl() - harcananKp(skillerAl()));
  }

  function kilitSebebi(id) {
    if (id === '0') return 'Sv.1 otomatik açık';
    const s = SKILL_BY_ID[id];
    if (!s) return 'Geçersiz yetenek';
    const sk = skillerAl();
    const cur = sk[id] || 0;
    if (cur >= s.max) return 'Maksimum seviyede';
    if (id !== '0-B') {
      const onceki = dalPuanHesapla(sk, s.dal, s.kademe - 1);
      const gerek = KADEME_SART[s.kademe];
      if (onceki < gerek) return `Bu dalda ${gerek} Mühür harca (${onceki}/${gerek})`;
    }
    if (s.muhur) {
      const sv = profil.veri.seviye || 1;
      if (sv < 15) return `Kaptan Sv.15 gerekli (şu an Sv.${sv})`;
      const mevcut = aktifMuhurBul(sk);
      if (mevcut && mevcut !== id) return 'Başka bir Efsanevi Mühür açık';
    }
    if (kalanMuhurAl() <= 0) return 'Harcanacak Mühür yok (Seviye atla veya ★★★ Ferman kazan)';
    return null;
  }

  function puanVer(id) {
    const sebep = kilitSebebi(id);
    if (sebep) {
      bildir?.(`🔒 ${sebep}`, '#ffd27a');
      return false;
    }
    const sk = skillerAl();
    sk[id] = (sk[id] || 0) + 1;
    profil.kaydet();
    sesTik?.();
    skillerDegisti?.(sk, skillStatHesapla(sk));
    ciz();
    rozetGuncelle();
    return true;
  }

  function sifirla() {
    if (!limandaMi?.()) {
      bildir?.('⚓ Yetenek ağacı yalnızca Demir Taç Tersanesi (Güvenli Liman) içinde sıfırlanabilir!', '#ff8470');
      return;
    }
    const sk = skillerAl();
    if (harcananKp(sk) <= 0) {
      bildir?.('Sıfırlanacak harcanmış Mühür yok.', '#ffd27a');
      return;
    }
    const ucretsiz = (profil.veri.seviye || 1) <= RESPEC_UCRETSIZ_SV;
    if (!ucretsiz) {
      if (profil.veri.altin < RESPEC_UCRET_ALTIN) {
        bildir?.(`Yetersiz Altın! Sıfırlama için ${RESPEC_UCRET_ALTIN} Altın gerekir.`, '#ff8470');
        return;
      }
      profil.altinEkle(-RESPEC_UCRET_ALTIN);
    }
    profil.veri.skiller = { '0': 1 };
    profil.kaydet();
    sesTik?.();
    skillerDegisti?.(profil.veri.skiller, skillStatHesapla(profil.veri.skiller));
    bildir?.(ucretsiz ? '↺ Yetenek ağacı ücretsiz sıfırlandı (Sv.8 altı)!' : `↺ Yetenek ağacı sıfırlandı (-${RESPEC_UCRET_ALTIN} Altın)`, '#72ffb8');
    ciz();
    rozetGuncelle();
  }

  function rozetGuncelle() {
    const k = kalanMuhurAl();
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
    const s = SKILL_BY_ID[seciliId] || MERKEZ_SKILL;
    const dal = SKILL_DALLARI.find(d => d.id === s.dal);
    const renk = dal ? dal.renk : '#ffe28a';
    const sk = skillerAl();
    const r = sk[s.id] || 0;
    const sebep = kilitSebebi(s.id);
    const btnMetin = r === 0 ? 'Kilidi Aç' : r < s.max ? 'Yükselt' : 'Tamamlandı';

    const kademeTaslar = (s.degerler || []).map((txt, i) => {
      const no = i + 1;
      const acildi = r >= no;
      const siradaki = r + 1 === no;
      const cls = acildi ? 'acik' : siradaki ? 'siradaki' : '';
      return `<div class="sk-tas ${cls}"><b>${acildi ? '✓' : siradaki ? '▶' : ''} Sv.${no}:</b> ${txt}</div>`;
    }).join('');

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
            <span class="sk-det-dal">${dal ? `${dal.roma}. ${dal.ad}` : 'Başlangıç Yemini'}</span>
          </div>
          <div class="sk-det-ozet">${s.ozet}</div>
          <div class="sk-tas-satir">${kademeTaslar}</div>
        </div>
        <div class="sk-det-sag">
          ${s.id === '0'
            ? `<div class="sk-kok-not">✓ Sv.1 Otomatik Aktif</div>`
            : `
              <div class="sk-det-sart${sebep ? ' kilit' : ''}">
                ${!sebep ? `<span>Gerekli:</span> ${PUSULA_YILDIZ_SVG} <b>1 Mühür</b>` : `<span>🔒 ${sebep}</span>`}
              </div>
              <button type="button" class="sk-unlock-btn" id="sk-det-ver" ${sebep ? 'disabled' : ''}>${btnMetin}</button>`}
        </div>
      </div>`;

    detayEl.querySelector('#sk-det-ver')?.addEventListener('click', () => puanVer(s.id));
  }

  function ciz() {
    rozetGuncelle();
    if (!acik || !govdeEl) return;
    const v = profil.veri;
    const sk = skillerAl();
    const topM = toplamMuhurAl();
    const kalan = kalanMuhurAl();
    const muhurId = aktifMuhurBul(sk);
    const muhurSkill = muhurId ? SKILL_BY_ID[muhurId] : null;
    const dal = SKILL_DALLARI.find(d => d.id === aktifDalId) || SKILL_DALLARI[0];

    if (kpSayacEl) {
      kpSayacEl.innerHTML = `${PUSULA_YILDIZ_SVG}<div><small>Kalan Mühür</small><b>${kalan} <span>/ ${topM}</span></b></div>`;
    }
    if (muhurEl) {
      muhurEl.innerHTML = muhurSkill
        ? `Efsanevi Mühür: <b>★ ${muhurSkill.ad}</b>`
        : `Efsanevi Mühür: <span>Seçilmedi</span>`;
    }
    if (respecBtn) {
      const ucretsiz = (v.seviye || 1) <= RESPEC_UCRETSIZ_SV;
      respecBtn.textContent = ucretsiz ? '↺ Sıfırla (Ücretsiz)' : `↺ Sıfırla (${RESPEC_UCRET_ALTIN} Altın)`;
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
          <span class="sk-tab-sayac">${dM} Mühür</span>
        </button>`;
    }).join('');

    const adimlar = [
      { kad: 1, baslik: 'ADIM 1', alt: 'Başlangıç', sart: 0 },
      { kad: 2, baslik: 'ADIM 2', alt: `${KADEME_SART[2]} Mühür`, sart: KADEME_SART[2] },
      { kad: 3, baslik: 'ADIM 3', alt: `${KADEME_SART[3]} Mühür`, sart: KADEME_SART[3] },
      { kad: 4, baslik: 'MÜHÜR', alt: `${KADEME_SART[4]} Mühür · Sv.15`, sart: KADEME_SART[4] }
    ];

    const adimHtml = adimlar.map((adim, idx) => {
      const list = dal.skiller.filter(s => s.kademe === adim.kad);
      const onceki = dalPuanHesapla(sk, dal.id, adim.kad - 1);
      const adimAcik = onceki >= adim.sart && (adim.kad < 4 || (v.seviye || 1) >= 15);

      const dugumler = list.map(s => {
        const r = sk[s.id] || 0;
        const sebep = kilitSebebi(s.id);
        const isAktif = r > 0;
        const isSel = seciliId === s.id;
        const size = s.muhur ? 74 : 60;
        const pips = Array.from({ length: s.max }, (_, i) =>
          `<span class="sk-pip${i < r ? ' dolu' : ''}"></span>`
        ).join('');
        return `
          <button type="button" class="sk-node${isAktif ? ' aktif' : ''}${isSel ? ' secili' : ''}${!adimAcik && !isAktif ? ' kilitli' : ''}${s.muhur ? ' muhur' : ''}" data-sk-id="${s.id}" style="--dal-renk:${dal.renk}">
            <div class="sk-madalyon${isAktif ? ' aktif' : ''}${isSel ? ' secili' : ''}${s.muhur ? ' muhur' : ''}" style="width:${size}px;height:${size}px;--dal-renk:${dal.renk}">
              ${madalyonIc(s, dal, size, isAktif || !sebep)}
              ${!adimAcik && !isAktif ? '<span class="sk-kilit-rozet">🔒</span>' : ''}
            </div>
            <div class="sk-pips">${pips}</div>
            <div class="sk-node-ad">${s.ad}</div>
            <div class="sk-node-kisa">${s.kisa || ''}</div>
          </button>`;
      }).join('');

      const bag = idx < 3 ? (() => {
        const snr = adimlar[idx + 1];
        const snrOnc = dalPuanHesapla(sk, dal.id, snr.kad - 1);
        const snrAcik = snrOnc >= snr.sart && (snr.kad < 4 || (v.seviye || 1) >= 15);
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

    const dalHarcanan = dalPuanHesapla(sk, dal.id, 4);
    const bordaSv = sk['0-B'] || 0;
    const bordaSecili = seciliId === '0-B';
    govdeEl.innerHTML = `
      <div class="sk-tabs-bar">${sekmeler}</div>
      <div class="sk-sahne-kart" style="--dal-renk:${dal.renk}">
        <div class="sk-dal-ozet-bar">
          <div>
            <span class="sk-dal-etiket" style="border-color:${dal.renk};color:${dal.renk}">${dal.roma}. AĞAÇ</span>
            <b>${dal.ad}</b>
            <small>${dal.altAd || ''}</small>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <button type="button" class="sk-kok-btn${bordaSecili ? ' aktif' : ''}" data-sk-id="0-B" style="border-color:${bordaSecili ? '#ffe28a' : '#7ee4ff'};color:#d8f6ff;padding:5px 10px;border-radius:4px;background:linear-gradient(180deg,#1a3b4e,#0e212e);cursor:pointer;font:700 12px/1 -apple-system,sans-serif">
              💣 Ağır Borda (${bordaSv}/${BORDA_SKILL.max} · +${bordaSv * 4} Top)
            </button>
            <span class="sk-dal-harc">Harcanan: <b style="color:${dal.renk}">${dalHarcanan} / 11 Mühür</b></span>
          </div>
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
      btn.addEventListener('dblclick', () => { seciliId = id; puanVer(id); });
    });

    detayCiz();
  }

  kapatBtn?.addEventListener('click', () => acKapa(false));
  respecBtn?.addEventListener('click', sifirla);
  kokBtn?.addEventListener('click', () => { seciliId = '0'; detayCiz(); });

  function acKapa(zorla) {
    acik = typeof zorla === 'boolean' ? zorla : !acik;
    modal?.classList.toggle('acik', acik);
    document.getElementById('um-yetenek')?.classList.toggle('aktif', acik);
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
