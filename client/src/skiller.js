import {
  MAX_KP, KADEME_SART, RESPEC_UCRETSIZ_SV, RESPEC_UCRET_ALTIN,
  MERKEZ_SKILL, SKILL_DALLARI, SKILL_BY_ID,
  kaptanlikPuaniHesapla, harcananKp, dalPuanHesapla, aktifMuhurBul, skillStatHesapla
} from '../../shared/skiller.js';
import { skillIkonHTML } from './render/skillIkon.js';

// [K] Batık İmparatorluk — 25 Yeteneklik Kaptanlık & Sancak Kodeksi Arayüzü
export function skillerKur({ profil, limandaMi, bildir, sesTik, skillerDegisti }) {
  const modal = document.getElementById('skill-panel');
  const kapatBtn = document.getElementById('sk-kapat');
  const kpSayacEl = document.getElementById('sk-kp-sayac');
  const muhurEl = document.getElementById('sk-muhur-bilgi');
  const respecBtn = document.getElementById('sk-respec');
  const govdeEl = document.getElementById('skill-agac-govde');
  const detayEl = document.getElementById('sk-detay');
  const rozetEl = document.getElementById('alt-skill-rozet');

  let acik = false;
  let seciliId = 'I-3';

  function skillerAl() {
    const v = profil.veri;
    if (!v.skiller || typeof v.skiller !== 'object') v.skiller = { '0': 1 };
    v.skiller['0'] = 1;
    return v.skiller;
  }

  function toplamKpAl() {
    const v = profil.veri;
    return kaptanlikPuaniHesapla(v.seviye || 1, v.aileKesilen);
  }

  function kalanKpAl() {
    return Math.max(0, toplamKpAl() - harcananKp(skillerAl()));
  }

  function puanEklenebilir(id) {
    if (id === '0') return false;
    const s = SKILL_BY_ID[id];
    if (!s) return false;
    const sk = skillerAl();
    const cur = sk[id] || 0;
    if (cur >= s.max) return false;
    if (kalanKpAl() <= 0) return false;
    if (dalPuanHesapla(sk, s.dal, s.kademe - 1) < KADEME_SART[s.kademe]) return false;
    if (s.muhur) {
      if ((profil.veri.seviye || 1) < 15) return false;
      const mevcut = aktifMuhurBul(sk);
      if (mevcut && mevcut !== id) return false;
    }
    return true;
  }

  function puanVer(id) {
    if (!puanEklenebilir(id)) {
      const s = SKILL_BY_ID[id];
      if (s?.muhur && (profil.veri.seviye || 1) < 15) {
        bildir?.('★ Efsanevi Mühür açmak için en az Kaptan Sv.15 olmalısın!', '#ffd27a');
      } else if (s?.muhur && aktifMuhurBul(skillerAl())) {
        bildir?.('★ Tüm ağaçta yalnızca 1 adet Efsanevi Mühür kuşanılabilir!', '#ffd27a');
      } else if (kalanKpAl() <= 0) {
        bildir?.('Harcanacak Kaptanlık Puanı (KP) yok — seviye atla veya Aile Ölüm Fermanı (★★★) kazan!', '#ffd27a');
      }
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
      bildir?.('Sıfırlanacak harcanmış puan yok.', '#ffd27a');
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
    const k = kalanKpAl();
    if (rozetEl) {
      rozetEl.textContent = String(k);
      rozetEl.style.display = k > 0 ? 'flex' : 'none';
    }
  }

  function detayCiz() {
    if (!detayEl) return;
    const s = SKILL_BY_ID[seciliId] || MERKEZ_SKILL;
    const dal = SKILL_DALLARI.find(d => d.id === s.dal);
    const renk = dal ? dal.renk : '#ffe278';
    const sk = skillerAl();
    const r = sk[s.id] || 0;
    const idx = Math.max(0, r - 1);
    const aciklama = s.ozet.replace('{v}', `${s.degerler[idx]} (${s.degerler.join(' → ')})`);
    const ekleOk = puanEklenebilir(s.id);
    detayEl.innerHTML = `
      <div class="sk-det-sol">
        <div class="sk-det-ikon" style="border-color:${renk}">${skillIkonHTML(s.id, renk, 28)}</div>
        <div>
          <div class="sk-det-bas"><b style="color:${renk}">${s.ad}</b> <span>[${r}/${s.max}] · ${dal ? dal.ad : 'Merkez Kök'}</span></div>
          <div class="sk-det-ozet">${aciklama}</div>
          <div class="sk-det-hikaye">"${s.hikaye}"</div>
        </div>
      </div>
      ${s.id !== '0' ? `<button class="ter-btn altin" id="sk-det-ver" ${ekleOk ? '' : 'disabled'}>+ Puan Ver (1 KP)</button>` : '<span class="sk-kok-not">Sv.1 Otomatik Açık</span>'}
    `;
    detayEl.querySelector('#sk-det-ver')?.addEventListener('click', () => puanVer(s.id));
  }

  function ciz() {
    rozetGuncelle();
    if (!acik || !govdeEl) return;
    const v = profil.veri;
    const sk = skillerAl();
    const topKp = toplamKpAl();
    const kalan = kalanKpAl();
    const muhurId = aktifMuhurBul(sk);
    const muhurSkill = muhurId ? SKILL_BY_ID[muhurId] : null;
    const stat = skillStatHesapla(sk);

    if (kpSayacEl) {
      kpSayacEl.innerHTML = `Kalan KP: <b style="color:#ffe48a">${kalan}</b> / ${topKp} <small style="color:#a9997c">(Maks ${MAX_KP} · Sv.2–20 + 3 Aile ★★★)</small> · Zırh <b>+%${stat.zirh}</b> · Delme <b>%${stat.zirhDelme}</b> · Can Çalma <b>%${stat.canCalma}</b>`;
    }
    if (muhurEl) {
      muhurEl.innerHTML = muhurSkill
        ? `Aktif Mühür: <b style="color:#ffe278">${muhurSkill.ad}</b>`
        : `Efsanevi Mühür: <span style="color:#a89a80">Seçilmedi (Sv.15 &amp; 11 KP)</span>`;
    }
    if (respecBtn) {
      const ucretsiz = (v.seviye || 1) <= RESPEC_UCRETSIZ_SV;
      respecBtn.textContent = ucretsiz ? '↺ Sıfırla (Ücretsiz)' : `↺ Sıfırla (${RESPEC_UCRET_ALTIN} Altın)`;
    }

    const dalKartlar = SKILL_DALLARI.map(dal => {
      const dalKp = dalPuanHesapla(sk, dal.id, 4);
      const k1Acik = true;
      const k2Acik = dalPuanHesapla(sk, dal.id, 1) >= KADEME_SART[2];
      const k3Acik = dalPuanHesapla(sk, dal.id, 2) >= KADEME_SART[3];
      const k4Acik = dalPuanHesapla(sk, dal.id, 3) >= KADEME_SART[4] && (v.seviye || 1) >= 15;
      const k1Dolu = dalPuanHesapla(sk, dal.id, 1) > 0;
      const k2Dolu = dalPuanHesapla(sk, dal.id, 2) - dalPuanHesapla(sk, dal.id, 1) > 0;
      const k3Dolu = dalPuanHesapla(sk, dal.id, 3) - dalPuanHesapla(sk, dal.id, 2) > 0;
      const k4Dolu = dalPuanHesapla(sk, dal.id, 4) - dalPuanHesapla(sk, dal.id, 3) > 0;

      const hat = (aktif, acik) => aktif
        ? `stroke="${dal.renk}" stroke-width="2.6" opacity="0.95"`
        : acik
        ? `stroke="#c9a662" stroke-width="1.8" opacity="0.55"`
        : `stroke="#5a4c38" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.35"`;

      const dugumYap = (s, acikMi) => {
        const r = sk[s.id] || 0;
        const kilitliMuhur = s.muhur && muhurId && muhurId !== s.id;
        const acilabilir = acikMi && !kilitliMuhur && r < s.max && kalan > 0;
        const sinif = `sk-node${r > 0 ? ' aktif' : ''}${acilabilir ? ' acik-yol' : ''}${(!acikMi || kilitliMuhur) && r === 0 ? ' kilitli' : ''}${seciliId === s.id ? ' secili' : ''}${s.muhur ? ' muhur' : ''}`;
        return `
          <button type="button" class="${sinif}" data-sk-id="${s.id}" style="--dal-renk:${dal.renk}">
            <div class="sk-madalyon">
              ${skillIkonHTML(s.id, r > 0 ? dal.renk : acikMi ? '#d8be88' : '#7a6c56', s.muhur ? 28 : 24)}
              <span class="sk-rutbe-hap">${kilitliMuhur ? '🔒' : `${r}/${s.max}`}</span>
            </div>
            <div class="sk-node-ad">${s.ad}</div>
          </button>
        `;
      };

      const k1 = dal.skiller.filter(s => s.kademe === 1);
      const k2 = dal.skiller.filter(s => s.kademe === 2);
      const k3 = dal.skiller.filter(s => s.kademe === 3);
      const k4 = dal.skiller.filter(s => s.kademe === 4);

      return `
        <div class="sk-dal-kol" style="--dal-renk:${dal.renk}">
          <svg class="sk-dal-svg" viewBox="0 0 240 440" preserveAspectRatio="none">
            <!-- K1 (sol/sağ) -> K2 (sol/sağ) -->
            <path d="M 65 102 L 65 204 M 175 102 L 175 204 M 65 148 Q 120 158 175 148" fill="none" ${hat(k2Dolu, k2Acik)}/>
            <!-- K2 (sol/sağ) -> K3 (orta) -->
            <path d="M 65 212 Q 65 268 120 296 M 175 212 Q 175 268 120 296" fill="none" ${hat(k3Dolu, k3Acik)}/>
            <!-- K3 (orta) -> K4 Efsanevi Mühür -->
            <path d="M 120 318 L 120 392" fill="none" ${hat(k4Dolu, k4Acik)}/>
          </svg>
          <div class="sk-dal-bas">
            <div>
              <small style="color:${dal.renk}">${dal.roma}. DOKTRİN</small>
              <b>${dal.ad}</b>
            </div>
            <div class="sk-dal-kp">${dalKp} KP</div>
          </div>
          <div class="sk-kat-satir">
            <span class="sk-kat-etiket">K1 · Başlangıç</span>
            ${k1.map(s => dugumYap(s, k1Acik)).join('')}
          </div>
          <div class="sk-kat-satir">
            <span class="sk-kat-etiket">K2 · ${KADEME_SART[2]} KP</span>
            ${k2.map(s => dugumYap(s, k2Acik)).join('')}
          </div>
          <div class="sk-kat-satir">
            <span class="sk-kat-etiket">K3 · ${KADEME_SART[3]} KP</span>
            ${k3.map(s => dugumYap(s, k3Acik)).join('')}
          </div>
          <div class="sk-kat-satir">
            <span class="sk-kat-etiket">K4 · 11 KP + Sv.15</span>
            ${k4.map(s => dugumYap(s, k4Acik)).join('')}
          </div>
        </div>
      `;
    }).join('');

    govdeEl.innerHTML = `
      <div class="sk-agac-sahne">
        <div class="sk-kok-satir">
          <button type="button" class="sk-kok-btn" data-sk-id="0">
            ${skillIkonHTML('0', '#ffe278', 24)}
            <div>
              <b>★ ${MERKEZ_SKILL.ad} (1/1)</b>
              <small>${MERKEZ_SKILL.degerler[0]} · 4 Korsan Doktrinine Dallanır</small>
            </div>
          </button>
        </div>
        <div class="sk-dallar-satir">${dalKartlar}</div>
      </div>`;

    govdeEl.querySelectorAll('[data-sk-id]').forEach(btn => {
      const id = btn.dataset.skId;
      btn.addEventListener('mouseenter', () => { seciliId = id; detayCiz(); });
      btn.addEventListener('click', () => {
        seciliId = id;
        if (id !== '0') puanVer(id);
        detayCiz();
      });
    });

    detayCiz();
  }

  kapatBtn?.addEventListener('click', () => acKapa(false));
  respecBtn?.addEventListener('click', sifirla);

  function acKapa(zorla) {
    acik = typeof zorla === 'boolean' ? zorla : !acik;
    modal?.classList.toggle('acik', acik);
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
