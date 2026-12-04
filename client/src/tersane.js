import { seviyeGerek, rutbeAdi } from '../../shared/sim.js';
import {
  kilitZincirImg, TOP_SEVIYELER, GEMI_MODELLERI, OZEL_YELKEN_PAKETLERI, FLOAT_KADEMELER, FLOAT_SIRA,
  esyaDegeri, esyaIkonSVG, esyaOzetMetin, topOlustur
} from './envanter.js';
import { YELKEN_GORSEL_URL, GOVDE_PALETLERI } from './render/gemi.js';

// Sade & Heybetli Tersane / Mağaza [B]:
// 4 net sekme: GEMİLER (Heybetli 3D Vitrin) · YELKENLER (500 İnci Float Paketleri) · TOPLAR · İKMAL & SATIŞ
// Açık Artırma, Kendi Eşyanı Satışa Koy, Görevler ve Liderlik tamamen kaldırıldı.
const PROFIL_ANAHTAR = 'yelkenli_profil_v2';

export function profilKur({ bildir, sesSeviye }) {
  let p = {
    ad: 'Kaptan',
    altin: 10000,
    inci: 10000,
    seviye: 1,
    xp: 0,
    batirilan: 0,
    korsanNami: 0,
    aileKesilen: { lotus: 0, uzak_dogu: 0, kizilbas: 0 },
    gemiModeli: 'salopa',
    govdeBoya: null,
    sahipGemiler: ['salopa'],
    sahipYelkenPaketleri: [],
    sahipYelkenKademeler: [],
    cephane: { zincir: 0, alev: 0, fici: 0 },
    gorevler: [],
    davetOduluAlindi: false
  };
  let davetHosgeldin = false;
  let kayitVardi = false;
  try {
    const ham = JSON.parse(localStorage.getItem(PROFIL_ANAHTAR) || 'null');
    if (ham && typeof ham.altin === 'number') {
      kayitVardi = true;
      p = {
        ...p,
        ...ham,
        cephane: { ...p.cephane, ...(ham.cephane || {}) },
        aileKesilen: { lotus: 0, uzak_dogu: 0, kizilbas: 0, ...(ham.aileKesilen || {}) }
      };
      if (typeof p.korsanNami !== 'number') p.korsanNami = 0;
      if (!Array.isArray(p.sahipGemiler) || !p.sahipGemiler.length) p.sahipGemiler = ['salopa'];
      if (!Array.isArray(p.sahipYelkenPaketleri)) p.sahipYelkenPaketleri = [];
      if (!Array.isArray(p.sahipYelkenKademeler)) p.sahipYelkenKademeler = [];
      if (!p.gemiModeli) p.gemiModeli = 'salopa';
    }
  } catch {}

  const kaydet = () => { try { localStorage.setItem(PROFIL_ANAHTAR, JSON.stringify(p)); } catch {} };

  // Yeni katılan veya davet linkiyle (?davet=1) gelen arkadaşlar 10.000 Altın & 10.000 İnci ile başlar!
  const davetParam = typeof location !== 'undefined' && new URLSearchParams(location.search).has('davet');
  if (!kayitVardi || (davetParam && !p.davetOduluAlindi)) {
    p.altin = Math.max(p.altin, 10000);
    p.inci = Math.max(p.inci, 10000);
    p.davetOduluAlindi = true;
    davetHosgeldin = true;
    kaydet();
  }

  function xpEkle(miktar) {
    p.xp += miktar;
    let atladi = false;
    while (p.xp >= seviyeGerek(p.seviye)) {
      p.xp -= seviyeGerek(p.seviye);
      p.seviye++;
      p.altin += 100 * p.seviye;
      p.inci += 2;
      atladi = true;
    }
    kaydet();
    if (atladi) {
      sesSeviye?.();
      bildir?.(`SEVİYE ATLADIN! Sv.${p.seviye} · ${rutbeAdi(p.seviye)} (+${100 * p.seviye} Altın, +2 İnci)`, '#72ffb8');
    }
  }

  function gemiSec(id) {
    if (!p.sahipGemiler.includes(id)) return false;
    p.gemiModeli = id;
    kaydet();
    return true;
  }

  function gemiAl(id) {
    const m = GEMI_MODELLERI.find(x => x.id === id);
    if (!m) return { ok: false, hata: 'Gemi bulunamadı' };
    if (p.sahipGemiler.includes(id)) { gemiSec(id); return { ok: true, model: m, zaten: true }; }
    if (m.para === 'inci' ? p.inci < m.fiyat : p.altin < m.fiyat) {
      return { ok: false, hata: m.para === 'inci' ? `Yetersiz İnci! (${m.fiyat} İnci gerekli)` : `Yetersiz Altın! (${m.fiyat} Altın gerekli)` };
    }
    if (m.para === 'inci') p.inci -= m.fiyat;
    else p.altin -= m.fiyat;
    p.sahipGemiler.push(id);
    p.gemiModeli = id;
    p.govdeBoya = null; // Yeni alınan her gemi varsayılan Katran & Bakır gövde ile başlar
    kaydet();
    return { ok: true, model: m };
  }

  function yelkenPaketiAl(id) {
    const pkt = OZEL_YELKEN_PAKETLERI.find(x => x.id === id);
    if (!pkt) return { ok: false, hata: 'Yelken paketi bulunamadı' };
    if (p.sahipYelkenPaketleri.includes(id)) return { ok: true, paket: pkt, zaten: true };
    if (p.inci < pkt.fiyat) return { ok: false, hata: `Yetersiz İnci! (${pkt.fiyat} İnci gerekli)` };
    p.inci -= pkt.fiyat;
    p.sahipYelkenPaketleri.push(id);
    kaydet();
    return { ok: true, paket: pkt };
  }

  function yelkenKademeAl(paketId, idx, fiyat) {
    const pkt = OZEL_YELKEN_PAKETLERI.find(x => x.id === paketId);
    const k = FLOAT_KADEMELER[idx];
    if (!pkt || !k) return { ok: false, hata: 'Yelken seviyesi bulunamadı' };
    const anahtar = `${paketId}:${idx}`;
    if (p.sahipYelkenKademeler.includes(anahtar)) return { ok: true, paket: pkt, kademe: k, zaten: true };
    if (!(p.sahipGemiler || []).includes('elit_gemi')) {
      return { ok: false, hata: 'Elit Gemi Sahibi olmadan bu değerli Hazinelere sahip olamazsın!' };
    }
    if (pkt.elitSira && pkt.elitSira > 1) {
      const oncekiPkt = OZEL_YELKEN_PAKETLERI.find(x => x.elitSira === pkt.elitSira - 1);
      const oncekiAcik = !oncekiPkt || FLOAT_KADEMELER.some((_, i) => p.sahipYelkenKademeler.includes(`${oncekiPkt.id}:${i}`));
      if (!oncekiAcik) {
        return { ok: false, hata: `Önce ${pkt.elitSira - 1}. Seviye (${oncekiPkt.ad}) yelkenini açmalısın!` };
      }
    }
    // Kademeli seviye kilidi: SV.2..SV.3 açmak için bir önceki seviye açık olmalıdır!
    if (k.sv > 1) {
      const oncekiIdx = FLOAT_SIRA[k.sv - 2];
      if (!p.sahipYelkenKademeler.includes(`${paketId}:${oncekiIdx}`)) {
        return { ok: false, hata: `Önce SV.${k.sv - 1} seviyesini açmalısın!` };
      }
    }
    const ucret = fiyat ?? k.fiyat;
    if (p.inci < ucret) return { ok: false, hata: `Yetersiz İnci! (${ucret} İnci gerekli)` };
    p.inci -= ucret;
    p.sahipYelkenKademeler.push(anahtar);
    kaydet();
    return { ok: true, paket: pkt, kademe: k };
  }

  return {
    get veri() { return p; },
    get davetHosgeldin() { return davetHosgeldin; },
    kaydet,
    adAyarla(ad) { p.ad = (ad || 'Kaptan').trim().slice(0, 18) || 'Kaptan'; kaydet(); },
    altinEkle(n) { p.altin = Math.max(0, Math.round(p.altin + n)); kaydet(); },
    inciEkle(n) { p.inci = Math.max(0, Math.round(p.inci + n)); kaydet(); },
    xpEkle,
    gorevIlerlet() {},
    gorevOdulAl() { return false; },
    gemiAl, gemiSec,
    govdeBoyaAyarla(boya) { p.govdeBoya = boya ? { ...boya } : null; kaydet(); },
    yelkenPaketiAl, yelkenKademeAl
  };
}

export function tersaneKur({ profil, env, bildir, sesSat, gemiDegisti, govdeDegisti, vitrinAc, sansCekilisAc, ekonomiGuncelle, gemiPortreleri = {} }) {
  const modal = document.getElementById('tersane-panel');
  const icerik = document.getElementById('ter-icerik');
  const kapatBtn = document.getElementById('ter-kapat');
  const bakiyeEl = document.getElementById('ter-bakiye');
  const sekmeler = [...document.querySelectorAll('#ter-sekmeler button')];
  let acik = false, sekme = 'gemiler';

  function bakiyeCiz() {
    const v = profil.veri;
    if (bakiyeEl) bakiyeEl.innerHTML = `<span>Altın <b>${v.altin}</b></span><span>İnci <b style="color:#8ce8ff">${v.inci}</b></span><span>Sv.${v.seviye} <b>${rutbeAdi(v.seviye)}</b></span>`;
  }

  function ciz() {
    bakiyeCiz();
    if (!icerik) return;
    const v = profil.veri;
    const kutular = env.kutular();

    const hoverEsyalar = new Map();
    const hoverKaydet = (anahtar, esya) => { hoverEsyalar.set(anahtar, esya); return anahtar; };
    const hoverBagla = () => {
      icerik.querySelectorAll('[data-esya-hover]').forEach(el => {
        const es = hoverEsyalar.get(el.dataset.esyaHover);
        if (!es) return;
        el.addEventListener('mouseenter', e => env.tooltipGoster?.(es, e));
        el.addEventListener('mousemove', e => env.tooltipGoster?.(es, e));
        el.addEventListener('mouseleave', () => env.tooltipGizle?.());
      });
    };

    if (sekme === 'gemiler') {
      const satirCiz = m => {
        const sahip = (v.sahipGemiler || ['salopa']).includes(m.id);
        const aktif = (v.gemiModeli || 'salopa') === m.id;
        const inciMi = m.para === 'inci';
        const yetiyor = inciMi ? v.inci >= m.fiyat : v.altin >= m.fiyat;
        const fiyatYazi = m.fiyat === 0 ? 'Başlangıç' : inciMi ? `${m.fiyat} İnci` : `${m.fiyat} Altın`;
        const btnHtml = aktif
          ? `<button class="ter-btn" disabled style="border-color:#58d898;color:#8cffc4">✓ Aktif Gemi</button>`
          : sahip
          ? `<button class="ter-btn altin" data-gemisec="${m.id}">⚓ Kuşan</button>`
          : `<button class="ter-btn ${inciMi ? 'inci' : 'altin'}" data-gemial="${m.id}" ${yetiyor ? '' : 'disabled'}>Satın Al (${fiyatYazi})</button>`;

        const imgUrl = gemiPortreleri[m.id] || '';
        const efsane = m.kaliteSinif >= 5;

        return `<div class="ter-satir${inciMi ? ' inci-kart' : ''}${aktif ? ' ben' : ''}" data-gemi-hover="${m.id}" style="border-color:${aktif ? '#58d898' : efsane ? m.renkKod : ''}">
          <div class="ter-ikon kare-esya gemi-25d kalite-${m.kaliteSinif}" style="border-color:${m.renkKod}">
            ${imgUrl ? `<img src="${imgUrl}" alt="${m.ad}" draggable="false">` : ''}
          </div>
          <div class="ter-bilgi">
            <b style="color:${m.renkKod};font-size:14.5px">${efsane ? '★ ' : ''}${m.ad} · ${m.sinif} ${aktif ? '<span style="color:#6effb8;font-size:11px">· AKTİF</span>' : sahip ? '<span style="color:#ffd885;font-size:11px">· SAHİPSİN</span>' : ''}</b>
            <small>Can <b>${m.maxHp}</b> · Top Kapasitesi <b style="color:#ffe082">${m.toplamKap} Top (${m.solKap}+${m.sagKap}+${m.onKap})</b> · Boyut ×${m.olcek.toFixed(2)}${m.hasarC > 1 ? ` · Hasar +%${Math.round((m.hasarC - 1) * 100)}` : ''}${m.menzilEk ? ` · +${m.menzilEk}m Menzil` : ''}</small>
            ${m.dnaOzet ? `<small style="color:#ffd89a">⚓ 3D Arma: ${m.dnaOzet}</small>` : `<small>${m.aciklama}</small>`}
          </div>
          ${btnHtml}
        </div>`;
      };

      const anaGemiler = GEMI_MODELLERI.filter(m => !m.koleksiyon);
      const kolGemiler = GEMI_MODELLERI.filter(m => m.koleksiyon);
      const satirlar = anaGemiler.map(satirCiz).join('');
      const kolHtml = kolGemiler.length
        ? `<details style="margin-top:12px"><summary style="cursor:pointer;padding:8px 10px;border-radius:3px;background:rgba(16,12,9,.82);border:1px solid #6e5a3e;color:#e5c57e;font:700 11.5px/1 var(--serif);letter-spacing:.6px">★ Özel Koleksiyon Gemileri (${kolGemiler.length})</summary><div class="ter-liste" style="margin-top:8px">${kolGemiler.map(satirCiz).join('')}</div></details>`
        : '';

      icerik.innerHTML = `
        <div class="ter-ust-not">
          <b>⚓ Tersane Gemi Ağacı</b> — Şalopa → Korvet → Kalyon → <b>★ ELİT GEMİ</b>. Tüm gemiler <b>Katran &amp; Bakır</b> gövde ve <b>Beyaz Pamuk Yelken (SV.1)</b> ile teslim edilir.
        </div>
        <div class="ter-liste">${satirlar}</div>${kolHtml}`;

      icerik.querySelectorAll('[data-gemi-hover]').forEach(el => {
        const m = GEMI_MODELLERI.find(x => x.id === el.dataset.gemiHover);
        if (!m) return;
        el.addEventListener('mouseenter', e => env.gemiTooltipGoster?.(m, gemiPortreleri[m.id], e));
        el.addEventListener('mousemove', e => env.gemiTooltipGoster?.(m, gemiPortreleri[m.id], e));
        el.addEventListener('mouseleave', () => env.tooltipGizle?.());
      });
      icerik.querySelectorAll('[data-gemial]').forEach(b => b.addEventListener('click', () => {
        const sonuc = profil.gemiAl(b.dataset.gemial);
        if (!sonuc.ok) { bildir(sonuc.hata, '#ff7866'); return; }
        env.tooltipGizle?.();
        gemiDegisti?.(sonuc.model, false);
        sesSat?.();
        bildir(`Yeni Gemi Alındı & Kuşanıldı: ${sonuc.model.ad} (${sonuc.model.maxHp} Can · ${sonuc.model.toplamKap} Top)!`, sonuc.model.renkKod);
        ciz();
      }));
      icerik.querySelectorAll('[data-gemisec]').forEach(b => b.addEventListener('click', () => {
        if (!profil.gemiSec(b.dataset.gemisec)) return;
        env.tooltipGizle?.();
        const m = GEMI_MODELLERI.find(x => x.id === b.dataset.gemisec);
        if (m) gemiDegisti?.(m, false);
        sesSat?.();
        bildir(`Gemi değiştirildi: ${m?.ad} (${m?.toplamKap} Top Kapasitesi)`, m?.renkKod || '#ffd56b');
        ciz();
      }));
    } else if (sekme === 'govde') {
      const elitAktif = (v.gemiModeli || 'salopa') === 'elit_gemi';
      const varsPaletId = elitAktif ? 'obsidyen_kor' : 'katran_bakir';
      const katranVars = GOVDE_PALETLERI.find(x => x.id === varsPaletId) || GOVDE_PALETLERI[0];
      const aktifBoya = v.govdeBoya || katranVars;
      const aktifBitis = aktifBoya.bitis || (elitAktif ? 'zirhli' : 'eskitme');
      const paletKartlar = GOVDE_PALETLERI.map(p => {
        const secili = (v.govdeBoya?.id || varsPaletId) === p.id;
        return `<div class="ter-satir${secili ? ' ben' : ''}" style="border-color:${secili ? '#58d898' : ''}">
          <div class="ter-ikon kare-esya" style="width:52px;height:52px;background:linear-gradient(135deg,${p.govde} 52%,${p.serit} 52%,${p.serit} 76%,${p.susleme} 76%);border-color:${p.serit}"></div>
          <div class="ter-bilgi">
            <b style="color:${p.susleme};font-size:14.5px">${p.ad} ${secili ? '<span style="color:#6effb8;font-size:11px">· AKTİF</span>' : ''}</b>
            <small>Bitiş: <b>${p.bitis === 'zirhli' ? 'Zırhlı Metalik' : p.bitis === 'lake' ? 'Parlak Lake' : 'Eskitme Ahşap'}</b> · Gövde ${p.govde} · Şerit ${p.serit}</small>
          </div>
          <button class="ter-btn ${secili ? '' : 'altin'}" data-palet-sec="${p.id}" ${secili ? 'disabled style="border-color:#58d898;color:#8cffc4"' : ''}>${secili ? '✓ Uygulandı' : '🎨 Uygula'}</button>
        </div>`;
      }).join('');

      icerik.innerHTML = `
        <div class="ter-ust-not"><b>🎨 Gövde Boyası &amp; Yüzey Bitişi</b> — Geminin gövde rengini, yüzey parlaklığını ve detay renklerini anında değiştir. Seçtiğin boya geminde kalıcı olarak kaydedilir.</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:10px 12px;margin-bottom:10px;border-radius:4px;background:rgba(16,12,9,.78);border:1px solid rgba(180,148,92,.4)">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <span style="font-size:11px;color:#cbb68f;font-weight:700">YÜZEY:</span>
            ${[['eskitme','Eskitme Ahşap'],['lake','Parlak Lake'],['zirhli','Zırhlı Metalik']].map(([id,ad]) =>
              `<button class="ter-btn${aktifBitis === id ? ' altin' : ''}" data-bitis-sec="${id}" style="padding:5px 9px;font-size:11px">${ad}</button>`
            ).join('')}
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            ${[['govde','Gövde'],['guverte','Güverte'],['serit','Şerit'],['susleme','Altın'],['direk','Direk']].map(([k,ad]) =>
              `<label style="display:flex;align-items:center;gap:4px;font-size:11px;color:#e4d4b8;cursor:pointer">${ad}<input type="color" data-boya-renk="${k}" value="${aktifBoya[k] || '#222222'}" style="width:26px;height:22px;border:1px solid #8c734e;border-radius:2px;background:none;cursor:pointer;padding:0"></label>`
            ).join('')}
            <button class="ter-btn" data-boya-sifirla style="padding:5px 9px;font-size:11px;color:#ffb4a4">↺ Sıfırla</button>
          </div>
        </div>
        <div class="ter-liste">${paletKartlar}</div>`;

      icerik.querySelectorAll('[data-palet-sec]').forEach(b => b.addEventListener('click', () => {
        const p = GOVDE_PALETLERI.find(x => x.id === b.dataset.paletSec);
        if (!p) return;
        profil.govdeBoyaAyarla(p);
        govdeDegisti?.(p);
        sesSat?.();
        bildir(`🎨 Gövde boyası uygulandı: ${p.ad}`, p.susleme || '#ffd56b');
        ciz();
      }));
      icerik.querySelectorAll('[data-bitis-sec]').forEach(b => b.addEventListener('click', () => {
        const yeni = { ...(v.govdeBoya || GOVDE_PALETLERI[0]), id: null, bitis: b.dataset.bitisSec };
        profil.govdeBoyaAyarla(yeni);
        govdeDegisti?.(yeni);
        ciz();
      }));
      icerik.querySelectorAll('[data-boya-renk]').forEach(inp => inp.addEventListener('input', () => {
        const yeni = { ...(v.govdeBoya || GOVDE_PALETLERI[0]), id: null, [inp.dataset.boyaRenk]: inp.value };
        profil.govdeBoyaAyarla(yeni);
        govdeDegisti?.(yeni);
      }));
      icerik.querySelector('[data-boya-sifirla]')?.addEventListener('click', () => {
        profil.govdeBoyaAyarla(null);
        const m = GEMI_MODELLERI.find(x => x.id === (v.gemiModeli || 'salopa'));
        govdeDegisti?.(m?.boya || m?.armaDna?.boya || GOVDE_PALETLERI[0]);
        bildir('Gövde boyası varsayılana sıfırlandı.', '#d8c8aa');
        ciz();
      });
    } else if (sekme === 'yelken') {
      const kademeSet = new Set(v.sahipYelkenKademeler || []);
      const elitGemiVar = (v.sahipGemiler || []).includes('elit_gemi');
      const sv1Idx = FLOAT_SIRA[0];
      const sv1Fiyat = FLOAT_KADEMELER[sv1Idx].fiyat;
      const paketAcikMi = p => FLOAT_KADEMELER.some((_, i) => kademeSet.has(`${p.id}:${i}`));
      const paketKartlar = OZEL_YELKEN_PAKETLERI.map(pkt => {
        const acikSayi = FLOAT_KADEMELER.filter((_, i) => kademeSet.has(`${pkt.id}:${i}`)).length;
        const oncekiPkt = pkt.elitSira > 1 ? OZEL_YELKEN_PAKETLERI.find(x => x.elitSira === pkt.elitSira - 1) : null;
        const siraAcik = elitGemiVar && (!oncekiPkt || paketAcikMi(oncekiPkt));
        const zincirli = !elitGemiVar || (!siraAcik && acikSayi === 0);
        const imgUrl = YELKEN_GORSEL_URL[pkt.gorselId];
        const anaBtn = !elitGemiVar
          ? `<button class="ter-btn yk-btn" data-elit-kilit="1" style="border-color:#a84838;color:#ffb4a4">⛓️ Kilitli</button>`
          : acikSayi > 0
          ? `<button class="ter-btn inci yk-btn" data-paketbak="${pkt.id}">Yükselt (${acikSayi}/3)</button>`
          : !siraAcik
          ? `<button class="ter-btn yk-btn" data-sira-kilit="${pkt.elitSira - 1}" style="border-color:#7d6644;color:#cbb68f">⛓️ Önce ${pkt.elitSira - 1}. Sv</button>`
          : `<button class="ter-btn inci yk-btn" data-sv1al="${pkt.id}" ${v.inci >= sv1Fiyat ? '' : 'disabled'}>Satın Al (${sv1Fiyat}İ)</button>`;
        const zincirKatman = zincirli
          ? `<img src="${kilitZincirImg}" alt="Kilitli" draggable="false" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;opacity:.92">`
          : '';
        return `<div class="yelken-kart" data-yp-hover="${pkt.id}" style="border-color:${acikSayi > 0 ? '#58d898' : zincirli ? '#5a3a30' : pkt.renkKod};opacity:${zincirli ? '.84' : '1'}">
          <div class="yk-sol" style="position:relative;border-color:${pkt.renkKod}">
            <img src="${imgUrl}" alt="${pkt.ad}" draggable="false">
            ${zincirKatman}
            <span class="yk-sv" style="color:${acikSayi > 0 ? '#6effb8' : zincirli ? '#ff9c88' : '#8ceeff'}">${acikSayi > 0 ? `SV.${acikSayi}/3` : `${pkt.elitSira}. SV`}</span>
          </div>
          <div class="yk-sag">
            <b style="color:${pkt.renkKod}" title="${pkt.ad}">${pkt.kisaAd || pkt.ad}</b>
            <small>${!elitGemiVar ? '⛓️ Elit Gemi Gerekli' : `SV.1→3 · 80–250İ`}</small>
            <div class="yk-btnler">
              ${anaBtn}
            </div>
          </div>
        </div>`;
      }).join('');
      const ustUyari = !elitGemiVar
        ? `<div class="ter-ust-not" style="border-color:#ff7864;background:linear-gradient(90deg,rgba(98,22,18,.88),rgba(42,12,10,.92));color:#ffe4c8"><b>⛓️ Elit Gemi Sahibi olmadan bu değerli Hazinelere sahip olamazsın!</b> Önce <b>⚓ Gemiler</b> sekmesinden <b>ELİT GEMİ</b> satın alarak 10 Seviye Elit Yelkenlerin zincirlerini kır.</div>`
        : `<div class="ter-ust-not"><b>★ 10 Seviye Elit Yelkenler (SV.1 → SV.3)</b> — 1. Seviye Beyaz Pamuk’tan 10. Seviye İmparator Efsanesi’ne kadar adım adım açılır. Her yelken <b>SV.1 Açık Deniz → SV.2 Tuz Görmemiş → SV.3 Tersane Çıkışı</b> olarak gelişir.</div>`;
      icerik.innerHTML = `
        ${ustUyari}
        <div class="yelken-izgara">${paketKartlar}</div>`;

      icerik.querySelectorAll('[data-elit-kilit]').forEach(b => b.addEventListener('click', () => {
        bildir('⛓️ Elit Gemi Sahibi olmadan bu değerli Hazinelere sahip olamazsın!', '#ff8470');
      }));
      icerik.querySelectorAll('[data-sira-kilit]').forEach(b => b.addEventListener('click', () => {
        bildir(`⛓️ Önce ${b.dataset.siraKilit}. Seviye Elit Yelkeni açmalısın!`, '#ffd27a');
      }));

      icerik.querySelectorAll('[data-yp-hover]').forEach(el => {
        const pkt = OZEL_YELKEN_PAKETLERI.find(x => x.id === el.dataset.ypHover);
        if (!pkt) return;
        el.addEventListener('mouseenter', e => env.yelkenPaketTooltipGoster?.(pkt, e));
        el.addEventListener('mousemove', e => env.yelkenPaketTooltipGoster?.(pkt, e));
        el.addEventListener('mouseleave', () => env.tooltipGizle?.());
      });
      icerik.querySelectorAll('[data-paketbak]').forEach(b => b.addEventListener('click', () => {
        env.tooltipGizle?.();
        vitrinAc?.(b.dataset.paketbak);
      }));
      icerik.querySelectorAll('[data-sv1al]').forEach(b => b.addEventListener('click', () => {
        const pid = b.dataset.sv1al;
        const sonuc = profil.yelkenKademeAl(pid, sv1Idx, sv1Fiyat);
        if (!sonuc.ok) { bildir(sonuc.hata, '#ff8a7a'); return; }
        sesSat?.();
        ekonomiGuncelle?.();
        env.paketTak?.(pid, sv1Idx, false);
        bildir(`⚓ ${sonuc.paket.ad} satın alındı (SV.1 açık)! Seviyeleri sırayla yükseltebilirsin.`, sonuc.paket.renkKod);
        ciz();
        vitrinAc?.(pid);
      }));
      icerik.querySelectorAll('[data-sanscek]').forEach(b => b.addEventListener('click', () => {
        const pkt = OZEL_YELKEN_PAKETLERI.find(x => x.id === b.dataset.sanscek);
        if (!pkt) return;
        if (v.inci < 45) { bildir('Yetersiz İnci! Şans Çekilişi için 45 İnci gerekir.', '#ff8a7a'); return; }
        env.tooltipGizle?.();
        profil.inciEkle(-45);
        // Kademeli ondalıklı Float zar atışı (%0.01 – %95.00; %5 Efsanevi <10% şansı!)
        const r = Math.random();
        let yuzde;
        if (r < 0.05)      yuzde = 0.01 + Math.random() * 9.98;   // %0.01 – %9.99 (Efsanevi Tersane Çıkışı!)
        else if (r < 0.20) yuzde = 10.0 + Math.random() * 14.99;  // %10.00 – %24.99 (Tuz Görmemiş)
        else if (r < 0.48) yuzde = 25.0 + Math.random() * 24.99;  // %25.00 – %49.99 (Açık Deniz)
        else if (r < 0.80) yuzde = 50.0 + Math.random() * 24.99;  // %50.00 – %74.99 (Sıradan)
        else               yuzde = 75.0 + Math.random() * 20.0;   // %75.00 – %95.00 (Ağır Savaş)
        const floatDeger = Math.round(yuzde * 100) / 10000; // 0.0001..0.9500
        const kademeIdx = yuzde < 10 ? 0 : yuzde < 25 ? 1 : yuzde < 50 ? 2 : yuzde < 75 ? 3 : 4;
        const anahtar = `${pkt.id}:${kademeIdx}`;
        if (!v.sahipYelkenKademeler.includes(anahtar)) v.sahipYelkenKademeler.push(anahtar);
        profil.kaydet();
        ekonomiGuncelle?.();
        ciz();
        sansCekilisAc?.({ pkt, floatDeger, yuzde, kademeIdx, efsanevi: yuzde < 10 });
      }));
    } else if (sekme === 'toplar') {
      const satirlar = TOP_SEVIYELER.map(s => {
        const ornek = topOlustur(s.sv, null, () => .99, false);
        const inciMi = s.para === 'inci';
        const fiyatYazi = inciMi ? `${s.fiyat} İnci` : `${s.fiyat} Altın`;
        const yetiyor = inciMi ? v.inci >= s.fiyat : v.altin >= s.fiyat;
        const gulleKural = inciMi ? '2 top = 1 gülle' : '3 top = 1 gülle';
        return `<div class="ter-satir${inciMi ? ' inci-kart' : ''}" data-esya-hover="${hoverKaydet('top_' + s.sv, ornek)}">
          <div class="ter-ikon kare-esya kalite-${s.kaliteSinif || (inciMi ? 3 : 2)}">${esyaIkonSVG(ornek)}</div>
          <div class="ter-bilgi">
            <b style="color:${s.renkKod};font-size:14px">${inciMi ? '★ ' : ''}${ornek.ad}</b>
            <small>Hasar <b>${ornek.hasar}</b> · Dolum ${ornek.dolum}s · Menzil <b>${ornek.menzil}m</b> · İsabet <b>%${ornek.isabet}</b> · Kritik %${ornek.kritik} · ${gulleKural}</small>
          </div>
          <button class="ter-btn ${inciMi ? 'inci' : 'altin'}" data-topal="${s.sv}" ${yetiyor ? '' : 'disabled'}>Satın Al (${fiyatYazi})</button>
        </div>`;
      }).join('');
      icerik.innerHTML = `
        <div class="ter-ust-not"><b>⚔ Savaş Topları</b> — Altın Top (<b>%60 isabet</b>, 50m menzil) ile başla, <b>İnci Top</b> (<b>%75 isabet</b>, 1.7× hasar, 95m tam menzil, %22.5 kritik) ile bordalarını güçlendir.</div>
        <div class="ter-liste">${satirlar}</div>`;
      hoverBagla();
      icerik.querySelectorAll('[data-topal]').forEach(b => b.addEventListener('click', () => {
        const sv = Number(b.dataset.topal), s = TOP_SEVIYELER[sv >= 2 ? 1 : 0];
        if (s.para === 'inci' ? v.inci < s.fiyat : v.altin < s.fiyat) return;
        const yeni = topOlustur(sv);
        if (!env.esyaEkle(yeni, false)) return;
        s.para === 'inci' ? profil.inciEkle(-s.fiyat) : profil.altinEkle(-s.fiyat);
        sesSat?.(); ciz();
      }));
    } else {
      const esyaKartlar = kutular.map((e, i) => {
        if (!e || e.tip !== 'top') return '';
        const deger = esyaDegeri(e);
        const kalite = (e.para === 'inci' || (e.sv || 1) >= 2) ? 3 : 2;
        return `<div class="ter-satir" data-esya-hover="${hoverKaydet('sat_' + i, e)}">
          <div class="ter-ikon kare-esya kalite-${kalite}">${esyaIkonSVG(e)}</div>
          <div class="ter-bilgi"><b style="color:${e.renkKod || '#f0dec0'}">${e.ad}</b><small>${esyaOzetMetin(e)}</small></div>
          <button class="ter-btn altin" data-sat="${i}">Sat (+${deger} Altın)</button>
        </div>`;
      }).filter(Boolean).join('') || '<div class="ter-bos">Çantada satılacak fazla top yok.</div>';

      icerik.innerHTML = `<div class="ter-iki">
        <div class="ter-kol">
          <div class="env-bolum-ad">Cephane &amp; İkmal</div>
          <div class="ter-satir"><div class="ter-bilgi"><b>Zincirli Gülle (×20)</b><small>Hedefi 5 sn %42 yavaşlatır · Stok: ${v.cephane.zincir}</small></div><button class="ter-btn altin" data-al="zincir" data-adet="20" data-fiyat="45">45 Altın</button></div>
          <div class="ter-satir"><div class="ter-bilgi"><b>Alevli Gülle (×20)</b><small>+%30 hasar + 4 sn yakma · Stok: ${v.cephane.alev}</small></div><button class="ter-btn altin" data-al="alev" data-adet="20" data-fiyat="75">75 Altın</button></div>
          <div class="ter-satir"><div class="ter-bilgi"><b>Barut Fıçısı / Mayın (×5)</b><small>Suya bırakılır, 54 alan hasarı · Stok: ${v.cephane.fici}</small></div><button class="ter-btn altin" data-al="fici" data-adet="5" data-fiyat="60">60 Altın</button></div>
        </div>
        <div class="ter-kol">
          <div class="env-bolum-ad">Çantadan Fazla Top Sat</div>
          <div class="ter-liste">${esyaKartlar}</div>
        </div>
      </div>`;
      hoverBagla();
      icerik.querySelectorAll('[data-al]').forEach(b => b.addEventListener('click', () => {
        const tur = b.dataset.al, adet = Number(b.dataset.adet), fiyat = Number(b.dataset.fiyat);
        if (v.altin < fiyat) { bildir('Yeterli altının yok!', '#ff7866'); return; }
        profil.altinEkle(-fiyat);
        v.cephane[tur] = (v.cephane[tur] || 0) + adet;
        profil.kaydet(); sesSat?.();
        bildir(`+${adet} cephane alındı!`, '#72ffb8'); ciz();
      }));
      icerik.querySelectorAll('[data-sat]').forEach(b => b.addEventListener('click', () => {
        const idx = Number(b.dataset.sat), e = env.esyaCikar(idx);
        if (!e) return;
        const kazan = esyaDegeri(e);
        profil.altinEkle(kazan); sesSat?.();
        bildir(`${e.ad} satıldı (+${kazan} Altın)`, '#ffd56b'); ciz();
      }));
    }
  }

  sekmeler.forEach(b => b.addEventListener('click', () => {
    sekme = b.dataset.sekme;
    sekmeler.forEach(x => x.classList.toggle('aktif', x === b));
    ciz();
  }));
  kapatBtn?.addEventListener('click', () => acKapa(false));

  function acKapa(zorla, acilacakSekme = null) {
    if (acilacakSekme) {
      sekme = ['gemiler', 'yelken', 'toplar', 'ikmal'].includes(acilacakSekme) ? acilacakSekme : 'gemiler';
      sekmeler.forEach(x => x.classList.toggle('aktif', x.dataset.sekme === sekme));
    }
    const hedefAcik = typeof zorla === 'boolean' ? zorla : !acik;
    acik = hedefAcik;
    modal?.classList.toggle('acik', acik);
    if (acik) ciz();
    else env.tooltipGizle?.();
  }

  return {
    get acik() { return acik; },
    acKapa,
    ciz: () => { if (acik) ciz(); },
    pazarGuncelle() {},
    liderlikGuncelle() {}
  };
}
