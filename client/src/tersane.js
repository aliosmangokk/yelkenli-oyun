import { seviyeGerek, rutbeAdi, aktifHaritaAl } from '../../shared/sim.js';
import { HARITA_PARCALARI } from '../../shared/haritalar.js';
import { KUZEY_GOREV_SABLON } from '../../shared/kuzeyIcerik.js';
import {
  kilitZincirImg, GUVERTE_SAYISI, GUVERTE_KADEMELER, guverteBonusHesapla, TOP_SEVIYELER, ZIPKIN_SEVIYELER, GEMI_MODELLERI, OZEL_YELKEN_PAKETLERI, FLOAT_KADEMELER, FLOAT_SIRA,
  esyaDegeri, esyaIkonSVG, esyaOzetMetin, topOlustur, zipkinUret, elitGemiyeSahipMi, elitYelkenTamMi, elitYelkenSiraAcikMi
} from './envanter.js';
import { YELKEN_GORSEL_URL, GOVDE_PALETLERI } from './render/gemi.js';

// Sade & Heybetli Tersane / Mağaza [B]:
// 4 net sekme: GEMİLER (Heybetli 3D Vitrin) · YELKENLER (500 İnci Float Paketleri) · TOPLAR · İKMAL & SATIŞ
// Açık Artırma, Kendi Eşyanı Satışa Koy, Görevler ve Liderlik tamamen kaldırıldı.
const PROFIL_ANAHTAR = 'yelkenli_profil_v2';

export function profilKur({ bildir, sesSeviye }) {
  let p = {
    ad: 'Kaptan',
    altin: 450,
    inci: 0,
    seviye: 1,
    xp: 0,
    batirilan: 0,
    korsanNami: 0,
    aileKesilen: { lotus: 0, uzak_dogu: 0, kizilbas: 0 },
    skiller: { '0': 1 },
    guverteler: Array(GUVERTE_SAYISI).fill(0),
    sahipZipkinSv: 1,
    gemiModeli: 'salopa',
    govdeBoya: null,
    sahipGemiler: ['salopa'],
    sahipYelkenPaketleri: [],
    sahipYelkenKademeler: [],
    cephane: { demir: 150, kar: 0, fici: 2 },
    gorevler: [],
    aktifHarita: 'map1',
    haritaParcalari: { lotus: false, uzak_dogu: false, kizilbas: false },
    kuzeyGirisGoruldu: false,
    buzTaci: false,
    kuzeyGorevler: KUZEY_GOREV_SABLON.map(g => ({ ...g, ilerleme: 0, tamam: false, alindi: false, kabul: false })),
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
        cephane: { demir: 120, kar: 0, fici: 2, ...(ham.cephane || {}) },
        aileKesilen: { lotus: 0, uzak_dogu: 0, kizilbas: 0, ...(ham.aileKesilen || {}) },
        haritaParcalari: { lotus: false, uzak_dogu: false, kizilbas: false, ...(ham.haritaParcalari || {}) },
        skiller: { '0': 1, ...(ham.skiller || {}) }
      };
      if (!Array.isArray(p.kuzeyGorevler) || p.kuzeyGorevler.length !== KUZEY_GOREV_SABLON.length) {
        const eskiMap = new Map((Array.isArray(ham.kuzeyGorevler) ? ham.kuzeyGorevler : []).map(g => [g.id, g]));
        p.kuzeyGorevler = KUZEY_GOREV_SABLON.map(s => ({ ...s, ilerleme: 0, tamam: false, alindi: false, ...(eskiMap.get(s.id) || {}) }));
      }
      // Eski kayıtlar: ilerlemesi olan görev zaten kabul edilmiş sayılır (Magnus Eisenbart'tan önce görevler kendiliğinden ilerliyordu)
      for (const g of p.kuzeyGorevler) if (typeof g.kabul !== 'boolean') g.kabul = !!(g.tamam || g.alindi || (g.ilerleme || 0) > 0);
      if (p.aktifHarita !== 'map2') p.aktifHarita = 'map1';
      if (typeof p.korsanNami !== 'number') p.korsanNami = 0;
      if (typeof p.cephane.demir !== 'number') p.cephane.demir = 120;
      if (!Array.isArray(p.sahipGemiler) || !p.sahipGemiler.length) p.sahipGemiler = ['salopa'];
      if (!Array.isArray(p.sahipYelkenPaketleri)) p.sahipYelkenPaketleri = [];
      if (!Array.isArray(p.sahipYelkenKademeler)) p.sahipYelkenKademeler = [];
      p.guverteler = guverteBonusHesapla(p.guverteler).duzeltilmis;
      if (typeof p.sahipZipkinSv !== 'number') p.sahipZipkinSv = 1;
      if (!p.gemiModeli) p.gemiModeli = 'salopa';
    }
  } catch {}

  const kaydet = () => { try { localStorage.setItem(PROFIL_ANAHTAR, JSON.stringify(p)); } catch {} };

  if (!kayitVardi) {
    p.altin = 450;
    p.inci = 0;
    p.guverteler = Array(GUVERTE_SAYISI).fill(0);
    p.sahipZipkinSv = 1;
    p.cephane = { demir: 150, fici: 2 };
    p.skiller = { '0': 1 };
    davetHosgeldin = true;
    kaydet();
  }

  function xpEkle(miktar) {
    p.xp += miktar;
    let atladi = false;
    let kazanilanSv = 0;
    while (p.xp >= seviyeGerek(p.seviye)) {
      p.xp -= seviyeGerek(p.seviye);
      p.seviye++;
      kazanilanSv++;
      p.altin += 120 * p.seviye;
      p.inci += 3;
      atladi = true;
    }
    kaydet();
    if (atladi) {
      sesSeviye?.();
      const kpNot = p.seviye <= 20 ? ` · +${kazanilanSv} Mühür [K]!` : '';
      bildir?.(`SEVİYE ATLADIN! Sv.${p.seviye} · ${rutbeAdi(p.seviye)} (+${120 * p.seviye} Altın, +3 İnci${kpNot})`, '#72ffb8');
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
    if (m.kuzeyOzel && aktifHaritaAl() !== 'map2') {
      return { ok: false, hata: 'Bu gemi yalnızca 2. Durak · Buzul Kraliyet Tersanesi\'nde üretilir!' };
    }
    if ((m.gerekSv || 1) > (p.seviye || 1)) {
      return { ok: false, hata: `Bu gemi için en az Kaptan Sv.${m.gerekSv} olmalısın!` };
    }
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
    if (!elitGemiyeSahipMi(p.sahipGemiler)) {
      return { ok: false, hata: 'Elit veya Özel Koleksiyon Gemi olmadan bu değerli Hazinelere sahip olamazsın!' };
    }
    const kademeSet = new Set(p.sahipYelkenKademeler || []);
    if (!elitYelkenSiraAcikMi(pkt, kademeSet, elitGemiyeSahipMi(p.sahipGemiler))) {
      const idxPkt = OZEL_YELKEN_PAKETLERI.findIndex(x => x.id === pkt.id);
      const oncekiPkt = idxPkt > 0 ? OZEL_YELKEN_PAKETLERI[idxPkt - 1] : null;
      return { ok: false, hata: `Önce ${oncekiPkt ? `${oncekiPkt.elitSira}. Seviye (${oncekiPkt.ad})` : 'önceki'} yelkenini 3/3 (Tersaneden Yeni Çıkmış) tamamlamalısın!` };
    }
    // Kademeli float kilidi: Tuz Görmüş / Tersaneden Yeni Çıkmış açmak için önceki kademe açık olmalıdır!
    if (k.sv > 1) {
      const oncekiIdx = FLOAT_SIRA[k.sv - 2];
      if (!p.sahipYelkenKademeler.includes(`${paketId}:${oncekiIdx}`)) {
        return { ok: false, hata: `Önce ${FLOAT_KADEMELER[oncekiIdx]?.ad || 'önceki'} kademesini açmalısın!` };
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
    haritaAyarla(hid) { p.aktifHarita = hid === 'map2' ? 'map2' : 'map1'; kaydet(); },
    kuzeyGirisIsaretle() { p.kuzeyGirisGoruldu = true; kaydet(); },
    kuzeyAcikMi(testKuzey = false) {
      if (testKuzey) return true;
      const hp = p.haritaParcalari || {};
      return HARITA_PARCALARI.every(x => !!hp[x.id]);
    },
    haritaParcaEkle(parcaId) {
      if (!p.haritaParcalari) p.haritaParcalari = { lotus: false, uzak_dogu: false, kizilbas: false };
      if (!Object.prototype.hasOwnProperty.call(p.haritaParcalari, parcaId)) return { yeni: false, toplam: 0, tamAcildi: false };
      const onceki = !!p.haritaParcalari[parcaId];
      p.haritaParcalari[parcaId] = true;
      const toplam = HARITA_PARCALARI.filter(x => !!p.haritaParcalari[x.id]).length;
      const tamAcildi = !onceki && toplam >= HARITA_PARCALARI.length;
      kaydet();
      return { yeni: !onceki, toplam, tamAcildi };
    },
    buzTaciKazan() {
      const yeni = !p.buzTaci;
      p.buzTaci = true;
      for (const g of (p.kuzeyGorevler || [])) {
        if (g.tip === 'buz_taci' && !g.tamam) { g.ilerleme = g.hedef; g.tamam = true; g.kabul = true; }
      }
      kaydet();
      return yeni;
    },
    gorevIlerlet(tip, miktar = 1) {
      let degisti = false;
      for (const g of (p.kuzeyGorevler || [])) {
        if (g.tip !== tip || g.tamam || !g.kabul) continue;
        g.ilerleme = Math.min(g.hedef, (g.ilerleme || 0) + miktar);
        if (g.ilerleme >= g.hedef) {
          g.tamam = true;
          bildir?.(`📜 KUZEY GÖREVİ TAMAMLANDI: ${g.ad} · Ödülünü almak için iskeledeki Magnus Eisenbart'a dön!`, '#8ef5d4');
        }
        degisti = true;
      }
      if (degisti) kaydet();
    },
    // Görev vericinin sıradaki emri: ödülü alınmamış ilk görev (görevler sırayla verilir)
    kuzeyAktifGorev() {
      return (p.kuzeyGorevler || []).find(g => !g.alindi) || null;
    },
    gorevKabul(id) {
      const g = this.kuzeyAktifGorev();
      if (!g || g.id !== id || g.kabul) return false;
      g.kabul = true;
      kaydet();
      bildir?.(`📜 Emir alındı: ${g.ad}`, '#8ee4ff');
      return true;
    },
    gorevOdulAl(id) {
      const g = (p.kuzeyGorevler || []).find(x => x.id === id);
      if (!g || !g.tamam || g.alindi) return false;
      g.alindi = true;
      p.altin += g.altin || 0;
      p.inci += g.inci || 0;
      xpEkle(g.xp || 0);
      kaydet();
      bildir?.(`✓ ${g.ad} ödülü alındı (+${g.altin} Altın, +${g.inci} İnci, +${g.xp} XP)`, '#ffd874');
      return true;
    },
    gemiAl, gemiSec,
    guverteAl(slotIdx, hedefSv) {
      const idx = Math.floor(Number(slotIdx));
      if (!Number.isFinite(idx) || idx < 0 || idx >= GUVERTE_SAYISI) return { ok: false, hata: 'Geçersiz güverte yuvası' };
      const mevcut = guverteBonusHesapla(p.guverteler).duzeltilmis;
      if (idx > 0 && mevcut[idx - 1] < 1) {
        return { ok: false, hata: `Önce ${idx}. Seviye Güverteyi kurmalısın!` };
      }
      const k = GUVERTE_KADEMELER.find(x => x.sv === hedefSv);
      if (!k) return { ok: false, hata: 'Güverte bulunamadı' };
      if (mevcut[idx] >= hedefSv) return { ok: false, hata: 'Bu güverte zaten eşit veya üst kademede!' };
      if (k.para === 'inci' ? p.inci < k.fiyat : p.altin < k.fiyat) {
        return { ok: false, hata: k.para === 'inci' ? `Yetersiz İnci! (${k.fiyat.toLocaleString('tr-TR')} İnci gerekli)` : `Yetersiz Altın! (${k.fiyat.toLocaleString('tr-TR')} Altın gerekli)` };
      }
      if (k.para === 'inci') p.inci -= k.fiyat;
      else p.altin -= k.fiyat;
      mevcut[idx] = hedefSv;
      p.guverteler = mevcut;
      kaydet();
      return { ok: true, slotIdx: idx, kademe: k, guverteler: mevcut };
    },
    zipkinAl(sv) {
      const z = ZIPKIN_SEVIYELER.find(x => x.sv === sv);
      if (!z) return { ok: false, hata: 'Zıpkın bulunamadı' };
      if ((p.sahipZipkinSv || 1) >= sv) return { ok: true, zipkin: z, zaten: true };
      if (z.para === 'inci' ? p.inci < z.fiyat : p.altin < z.fiyat) {
        return { ok: false, hata: z.para === 'inci' ? `Yetersiz İnci! (${z.fiyat} İnci gerekli)` : `Yetersiz Altın! (${z.fiyat} Altın gerekli)` };
      }
      if (z.para === 'inci') p.inci -= z.fiyat;
      else p.altin -= z.fiyat;
      p.sahipZipkinSv = sv;
      kaydet();
      return { ok: true, zipkin: z };
    },
    govdeBoyaAyarla(boya) { p.govdeBoya = boya ? { ...boya } : null; kaydet(); },
    yelkenPaketiAl, yelkenKademeAl
  };
}

export function tersaneKur({ profil, env, bildir, sesSat, gemiDegisti, guverteDegisti, zipkinDegisti, govdeDegisti, vitrinAc, sansCekilisAc, ekonomiGuncelle, gemiPortreleri = {}, onAcildi = null }) {
  const modal = document.getElementById('tersane-panel');
  const icerik = document.getElementById('ter-icerik');
  const kapatBtn = document.getElementById('ter-kapat');
  const bakiyeEl = document.getElementById('ter-bakiye');
  const sekmeler = [...document.querySelectorAll('#ter-sekmeler button')];
  let acik = false, sekme = 'gemiler', gemiGrup = 'ana', seciliGemiId = null, seciliGuverteIdx = null;

  function bakiyeCiz() {
    const v = profil.veri;
    if (bakiyeEl) bakiyeEl.innerHTML = `<span class="ter-bak-item">Altın <b>${v.altin.toLocaleString('tr-TR')}</b></span><span class="ter-bak-item">İnci <b class="inci">${v.inci.toLocaleString('tr-TR')}</b></span><span class="ter-bak-item">${v.seviye}. Seviye <b>${rutbeAdi(v.seviye)}</b></span>`;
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
      const anaGemiler = GEMI_MODELLERI.filter(m => !m.koleksiyon && !m.kuzeyOzel);
      const kolGemiler = GEMI_MODELLERI.filter(m => m.koleksiyon);
      const kuzeyGemiler = GEMI_MODELLERI.filter(m => m.kuzeyOzel);
      const map2de = aktifHaritaAl() === 'map2';
      const aktifGemiId = v.gemiModeli || 'salopa';
      const sahipSet = new Set(v.sahipGemiler || ['salopa']);
      const liste = (gemiGrup === 'kol' && kolGemiler.length) ? kolGemiler : (gemiGrup === 'kuzey' && kuzeyGemiler.length) ? kuzeyGemiler : anaGemiler;
      if (!seciliGemiId || !liste.some(m => m.id === seciliGemiId)) {
        seciliGemiId = liste.some(m => m.id === aktifGemiId) ? aktifGemiId : liste[0]?.id;
      }

      const kartlar = liste.map((m, gi) => {
        const sahip = sahipSet.has(m.id);
        const aktif = aktifGemiId === m.id;
        const secili = seciliGemiId === m.id;
        const inciMi = m.para === 'inci';
        const svYeter = (v.seviye || 1) >= (m.gerekSv || 1);
        const kilitli = !sahip && !svYeter;
        const fiyatKisa = m.fiyat === 0 ? 'Başlangıç' : inciMi ? `${m.fiyat}İ` : `${m.fiyat.toLocaleString('tr-TR')}A`;
        const durumTxt = aktif ? 'Aktif' : sahip ? 'Sahipsin' : kilitli ? `Sv.${m.gerekSv}` : fiyatKisa;
        const durumCls = aktif ? 'takili' : sahip ? 'acik' : 'al';
        const imgUrl = gemiPortreleri[m.id] || '';
        const yildiz = Math.max(1, Math.min(5, m.kaliteSinif || 1));
        const pips = [1, 2, 3, 4, 5].map(no => `<span class="ylk-pip${yildiz >= no ? ' dolu' : ''}"></span>`).join('');
        const bag = gemiGrup === 'ana' && gi < liste.length - 1 ? (() => {
          const snr = liste[gi + 1];
          const acikHat = sahipSet.has(snr.id) || sahip;
          return `<div class="ylk-bag${acikHat ? ' acik' : ''}" style="--renk:${m.renkKod}"><span class="ylk-bag-hat"></span><small>${sahipSet.has(snr.id) ? '✓' : '→'}</small></div>`;
        })() : '';

        return `<button type="button" class="ylk-kart${secili ? ' secili' : ''}${aktif ? ' takili' : ''}${kilitli ? ' kilitli' : ''}" data-gemi-sec="${m.id}" style="--renk:${m.renkKod}">
          <div class="ylk-kart-ust">
            <b style="color:${m.renkKod}">${gemiGrup === 'ana' ? `ADIM ${gi + 1}` : `KOLEKSİYON ${gi + 1}`}</b>
            <span class="ylk-durum ${durumCls}">${durumTxt}</span>
          </div>
          <div class="ylk-kare" style="background:radial-gradient(circle at 50% 38%,#163340,#081218)">
            ${imgUrl ? `<img src="${imgUrl}" alt="${m.ad}" draggable="false" style="object-fit:cover">` : `<span style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;font:700 13px/1 var(--v1-serif);color:${m.renkKod}">⚓</span>`}
            ${m.anaElit ? `<span style="position:absolute;left:5px;top:5px;padding:2px 6px;border-radius:3px;background:rgba(0,0,0,.84);border:1px solid #ffe278;font:800 9px/1.1 -apple-system,sans-serif;color:#ffe278">★ ELİT</span>` : ''}
            ${kilitli ? `<span class="ylk-kare-kilit">🔒</span>` : ''}
          </div>
          <div class="ylk-pips">${pips}</div>
          <div class="ylk-ad">${m.ad}</div>
          <div class="ylk-alt">${m.maxHp} Can · ${m.toplamKap} Top · ${m.zirh || 0} Zırh</div>
        </button>${bag}`;
      }).join('');

      const g = liste.find(x => x.id === seciliGemiId) || liste[0];
      const sahip = sahipSet.has(g.id);
      const aktif = aktifGemiId === g.id;
      const inciMi = g.para === 'inci';
      const svYeter = (v.seviye || 1) >= (g.gerekSv || 1);
      const yetiyor = svYeter && (inciMi ? v.inci >= g.fiyat : v.altin >= g.fiyat);
      const fiyatYazi = g.fiyat === 0 ? 'Başlangıç' : inciMi ? `${g.fiyat.toLocaleString('tr-TR')} İnci` : `${g.fiyat.toLocaleString('tr-TR')} Altın`;
      const gImg = gemiPortreleri[g.id] || '';
      const hasarYuzde = Math.round(((g.hasarC || 1) - 1) * 100);
      const statBar = (ad, val, max, renk, etiket) => `
        <div>
          <div class="gemi-stat-satir"><span>${ad}</span><b>${etiket}</b></div>
          <div class="gemi-stat-bar"><div style="width:${Math.min(100, Math.round((val / max) * 100))}%;background:${renk}"></div></div>
        </div>`;

      const sartHTML = aktif
        ? `<div class="ylk-detay-sart" style="color:#8ef0ba">✓ Şu an denizde aktif</div>`
        : sahip
        ? `<div class="ylk-detay-sart" style="color:#8ef0ba">✓ Tersanede hazır</div>`
        : !svYeter
        ? `<div class="ylk-detay-sart kilit">🔒 Sv.${g.gerekSv} Kaptan Gerekli</div>`
        : `<div class="ylk-detay-sart">Gereken: <b style="color:${inciMi ? '#8ceeff' : '#ffe28a'}">${fiyatYazi}</b></div>`;

      const aksBtnHTML = aktif
        ? `<button type="button" class="ylk-aks-btn" disabled>✓ Aktif Gemi</button>`
        : sahip
        ? `<button type="button" class="ylk-aks-btn" data-gemisec="${g.id}">⚓ Gemiye Geç</button>`
        : !svYeter
        ? `<button type="button" class="ylk-aks-btn" disabled>🔒 Sv.${g.gerekSv} Gerekli</button>`
        : `<button type="button" class="ylk-aks-btn${inciMi ? ' inci' : ''}" data-gemial="${g.id}" ${yetiyor ? '' : 'disabled'}>Satın Al (${fiyatYazi})</button>`;

      icerik.innerHTML = `
        <div class="ylk-ust">
          <div class="ylk-ust-sol">
            <span class="ylk-etiket">TERSANE FİLOSU · SOLDAN SAĞA</span>
            <span>Şalopa → Korvet → Kalyon → <b style="color:#ffe278">★ ELİT GEMİ</b></span>
          </div>
          <div class="ylk-filtreler">
            <button type="button" class="ylk-filtre-btn${gemiGrup === 'ana' ? ' aktif' : ''}" data-gemi-grup="ana">⚓ Ana Filo (${anaGemiler.length})</button>
            ${kolGemiler.length ? `<button type="button" class="ylk-filtre-btn${gemiGrup === 'kol' ? ' aktif' : ''}" data-gemi-grup="kol">★ Özel Koleksiyon (${kolGemiler.length})</button>` : ''}
            ${kuzeyGemiler.length ? `<button type="button" class="ylk-filtre-btn${gemiGrup === 'kuzey' ? ' aktif' : ''}" data-gemi-grup="kuzey">❄️ Kuzey Tersanesi (${kuzeyGemiler.length})${map2de ? '' : ' 🔒'}</button>` : ''}
          </div>
        </div>
        <div class="ylk-track gemi-track">${kartlar}</div>
        <div class="ylk-detay gemi-detay" style="--renk:${g.renkKod};margin-top:10px">
          <span class="ylk-det-arma">✦</span>
          <div class="ylk-detay-kare" style="background:radial-gradient(circle at 50% 38%,#163340,#081218)">
            ${gImg ? `<img src="${gImg}" alt="${g.ad}" draggable="false" style="object-fit:cover">` : ''}
          </div>
          <div class="ylk-detay-orta">
            <div class="ylk-detay-bas">
              <b style="color:${g.renkKod}">${g.kaliteSinif >= 5 ? '★ ' : ''}${g.ad}</b>
              <span class="ylk-etiket" style="border-color:${g.renkKod};color:${g.renkKod}">${g.sinif}</span>
              ${g.dnaOzet ? `<span style="font:600 10.5px/1.2 -apple-system,sans-serif;color:#ffd89a">⚓ ${g.dnaOzet}</span>` : ''}
            </div>
            <div class="gemi-stat-grid">
              ${statBar('Gövde Canı', g.maxHp, 600, 'linear-gradient(90deg,#2fa86a,#72ffb8)', g.maxHp)}
              ${statBar('Top Yuvası', g.toplamKap, 25, 'linear-gradient(90deg,#d89028,#ffe278)', `${g.toplamKap} (${g.solKap}+${g.sagKap}+${g.onKap})`)}
              ${statBar('Zırh', g.zirh || 0, 10, 'linear-gradient(90deg,#4d94c8,#9ae6ff)', g.zirh || 0)}
              ${statBar('Hasar / Menzil', g.kaliteSinif || 1, 5, 'linear-gradient(90deg,#d85a2a,#ffab68)', `+%${hasarYuzde} · +${g.menzilEk || 0}m`)}
            </div>
            <div class="ylk-detay-ozet" style="margin-bottom:0">${g.aciklama}</div>
          </div>
          <div class="ylk-detay-sag">
            ${sartHTML}
            ${aksBtnHTML}
          </div>
        </div>`;

      icerik.querySelectorAll('[data-gemi-grup]').forEach(btn => btn.addEventListener('click', () => {
        gemiGrup = btn.dataset.gemiGrup;
        seciliGemiId = null;
        ciz();
      }));
      icerik.querySelectorAll('[data-gemi-sec]').forEach(btn => btn.addEventListener('click', () => {
        seciliGemiId = btn.dataset.gemiSec;
        ciz();
      }));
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
    } else if (sekme === 'guverte') {
      const guv = guverteBonusHesapla(v.guverteler);
      const ahsapK = GUVERTE_KADEMELER[0], inciK = GUVERTE_KADEMELER[1];
      const siradakiBos = guv.duzeltilmis.findIndex(x => x === 0);
      if (seciliGuverteIdx === null || seciliGuverteIdx < 0 || seciliGuverteIdx >= GUVERTE_SAYISI) {
        seciliGuverteIdx = siradakiBos >= 0 ? siradakiBos : GUVERTE_SAYISI - 1;
      }
      const guverteSVG = (sv, kilitli) => {
        const c = sv === 2 ? '#8ceeff' : sv === 1 ? '#f0c878' : kilitli ? '#6e5e46' : '#c8a464';
        const bg = sv === 2
          ? 'radial-gradient(circle at 50% 35%,rgba(44,122,160,.45),rgba(10,18,26,.95))'
          : sv === 1
          ? 'radial-gradient(circle at 50% 35%,rgba(148,96,36,.42),rgba(18,12,8,.95))'
          : 'radial-gradient(circle at 50% 35%,rgba(54,40,26,.35),rgba(12,9,7,.96))';
        return `<div class="guv-svg-wrap" style="background:${bg}">
          <svg viewBox="0 0 64 64" fill="none" stroke="${c}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 38 L54 38 L47 50 L17 50 Z" fill="${sv === 2 ? 'rgba(120,224,255,.16)' : sv === 1 ? 'rgba(240,198,116,.14)' : 'rgba(200,164,100,.06)'}"/>
            <path d="M14 28 L50 28 L54 38 L10 38 Z"/>
            <line x1="22" y1="28" x2="20" y2="50"/><line x1="32" y1="28" x2="32" y2="50"/><line x1="42" y1="28" x2="44" y2="50"/>
            <circle cx="20" cy="33" r="2.2" fill="${c}"/><circle cx="32" cy="33" r="2.2" fill="${c}"/><circle cx="44" cy="33" r="2.2" fill="${c}"/>
            ${sv === 2 ? `<path d="M32 10 L35 17 L42 18 L37 22 L38 26 L32 23 L26 26 L27 22 L22 18 L29 17 Z" fill="rgba(140,238,255,.35)"/>` : `<path d="M22 22 L42 22 M27 16 L37 16 M32 12 L32 28"/>`}
          </svg>
        </div>`;
      };
      const kartlar = guv.duzeltilmis.map((sv, idx) => {
        const siraAcik = idx === 0 || guv.duzeltilmis[idx - 1] >= 1;
        const kilitli = !siraAcik && sv === 0;
        const secili = seciliGuverteIdx === idx;
        const renk = sv === 2 ? inciK.renkKod : sv === 1 ? ahsapK.renkKod : siraAcik ? '#e2c488' : '#7b6b52';
        const durumTxt = sv === 2 ? 'İnci' : sv === 1 ? 'Ahşap' : siraAcik ? 'Açılabilir' : 'Kilitli';
        const durumCls = sv === 2 ? 'takili' : sv === 1 ? 'acik' : siraAcik ? 'al' : '';
        const pips = `<span class="ylk-pip${sv >= 1 ? ' dolu' : ''}"></span><span class="ylk-pip${sv >= 2 ? ' dolu inci' : ''}"></span>`;
        const altStat = sv === 2
          ? '+2/+2 Top · +%2 Hız · +%4 Can · %1.25'
          : sv === 1
          ? '+1/+1 Top · +%1 Hız · +%2 Can · %0.5'
          : kilitli
          ? `Önce ${idx}. Seviye`
          : 'Ahşap veya İnci Seç';
        return `<button type="button" class="ylk-kart${secili ? ' secili' : ''}${sv === 2 ? ' takili' : ''}${kilitli ? ' kilitli' : ''}" data-guv-sec="${idx}" style="--renk:${renk}">
          <div class="ylk-kart-ust">
            <b style="color:${renk}">${idx + 1}. Seviye</b>
            <span class="ylk-durum ${durumCls}">${durumTxt}</span>
          </div>
          <div class="ylk-kare">
            ${guverteSVG(sv, kilitli)}
            ${kilitli ? `<img src="${kilitZincirImg}" alt="" class="ylk-zincir" draggable="false"><span class="ylk-kare-kilit">🔒</span>` : ''}
          </div>
          <div class="ylk-pips">${pips}</div>
          <div class="ylk-ad">${idx + 1}. Güverte</div>
          <div class="ylk-alt">${altStat}</div>
        </button>`;
      }).join('');

      const sIdx = seciliGuverteIdx;
      const sSv = guv.duzeltilmis[sIdx];
      const sAcik = sIdx === 0 || guv.duzeltilmis[sIdx - 1] >= 1;
      const sRenk = sSv === 2 ? inciK.renkKod : sSv === 1 ? ahsapK.renkKod : '#e2c488';
      const sDurumAd = sSv === 2 ? 'İnci Güverte (Zirve)' : sSv === 1 ? 'Ahşap Güverte Kurulu' : sAcik ? 'Kuruluma Hazır' : `Kilitli · Önce ${sIdx}. Seviye Güverteyi Kur`;
      const ahsapPasif = !sAcik || sSv >= 1 || v.altin < ahsapK.fiyat;
      const inciPasif = !sAcik || sSv >= 2 || v.inci < inciK.fiyat;

      icerik.innerHTML = `
        <div class="ter-ust-not">
          <b>🛡 10 Seviye Ek Güverte Sistemi (${guv.kuruluSayi}/10 Kurulu)</b> — 1. Seviyeden 10. Seviyeye kadar sırayla kurulur.
          Aktif Toplam: <b style="color:#ffe28a">+${guv.solEk} Sol / +${guv.sagEk} Sağ Top</b>
          · <b style="color:#8ef0ba">+%${guv.hizYuzde} Hız</b>
          · <b style="color:#ffd89a">+%${guv.hpYuzde} Gövde Canı</b>
          · <b style="color:#8ceeff">%${guv.hasarEngel} Hasar Engelleme</b>
        </div>
        <div class="ylk-track" style="padding:10px 4px">${kartlar}</div>
        <div class="ylk-detay guv-detay" style="--renk:${sRenk};margin-top:8px">
          <span class="ylk-det-arma">✦</span>
          <div class="ylk-detay-kare">${guverteSVG(sSv, !sAcik && sSv === 0)}</div>
          <div class="ylk-detay-orta">
            <div class="ylk-detay-bas">
              <b style="color:${sRenk}">${sIdx + 1}. Güverte</b>
              <span class="ylk-etiket" style="border-color:${sRenk};color:${sRenk}">${sIdx + 1}. Seviye</span>
              <span class="ylk-kumas-rozet" style="border-color:${sRenk};color:${sRenk}">${sDurumAd}</span>
            </div>
            <div class="guv-secenekler">
              <div class="guv-sec-kart${sSv === 1 ? ' aktif' : ''}">
                <div class="guv-sec-ust">
                  <b style="color:${ahsapK.renkKod}">${ahsapK.ad}</b>
                  <span class="guv-fiyat altin">${ahsapK.fiyat.toLocaleString('tr-TR')} Altın</span>
                </div>
                <div class="guv-sec-stat">Borda <b>+1 Top</b> · Hız <b>+%1</b> · Gövde Canı <b>+%2</b> · Hasar Engel <b>%0.5</b></div>
                <button type="button" class="ylk-aks-btn ylk-kart-btn" data-guv-slot="${sIdx}" data-guv-sv="1" ${ahsapPasif ? 'disabled' : ''}>
                  ${sSv >= 2 ? '✓ Üst Kademe Kurulu' : sSv === 1 ? '✓ Ahşap Kurulu' : !sAcik ? `🔒 Önce ${sIdx}. Seviye` : `Ahşap Güverte Al (${ahsapK.fiyat.toLocaleString('tr-TR')} Altın)`}
                </button>
              </div>
              <div class="guv-sec-kart inci${sSv === 2 ? ' aktif' : ''}">
                <div class="guv-sec-ust">
                  <b style="color:${inciK.renkKod}">★ ${inciK.ad}</b>
                  <span class="guv-fiyat inci">${inciK.fiyat.toLocaleString('tr-TR')} İnci</span>
                </div>
                <div class="guv-sec-stat">Borda <b>+2 Top</b> · Hız <b>+%2</b> · Gövde Canı <b>+%4</b> · Hasar Engel <b>%1.25</b></div>
                <button type="button" class="ylk-aks-btn inci ylk-kart-btn" data-guv-slot="${sIdx}" data-guv-sv="2" ${inciPasif ? 'disabled' : ''}>
                  ${sSv === 2 ? '★ İnci Güverte Kurulu' : !sAcik ? `🔒 Önce ${sIdx}. Seviye` : sSv === 1 ? `İnci Güverteye Yükselt (${inciK.fiyat.toLocaleString('tr-TR')} İnci)` : `İnci Güverte Al (${inciK.fiyat.toLocaleString('tr-TR')} İnci)`}
                </button>
              </div>
            </div>
          </div>
        </div>`;
      icerik.querySelectorAll('[data-guv-sec]').forEach(b => b.addEventListener('click', () => {
        seciliGuverteIdx = Number(b.dataset.guvSec);
        ciz();
      }));
      icerik.querySelectorAll('[data-guv-slot]').forEach(b => b.addEventListener('click', () => {
        const slotIdx = Number(b.dataset.guvSlot);
        const hedefSv = Number(b.dataset.guvSv);
        const sonuc = profil.guverteAl(slotIdx, hedefSv);
        if (!sonuc.ok) { bildir(sonuc.hata, '#ff7866'); return; }
        sesSat?.();
        guverteDegisti?.(sonuc.guverteler);
        ekonomiGuncelle?.();
        const sonraki = sonuc.guverteler.findIndex(x => x === 0);
        if (sonraki >= 0 && hedefSv === 2) seciliGuverteIdx = sonraki;
        else if (sonraki >= 0 && slotIdx + 1 < GUVERTE_SAYISI && sonuc.guverteler[slotIdx + 1] === 0) seciliGuverteIdx = slotIdx + 1;
        bildir(`🛡 ${slotIdx + 1}. Seviye ${sonuc.kademe.ad} kuruldu! (+${sonuc.kademe.solEk}/+${sonuc.kademe.sagEk} Top · +%${sonuc.kademe.hizYuzde} Hız · +%${sonuc.kademe.hpYuzde} Can · %${sonuc.kademe.hasarEngel} Engel)`, sonuc.kademe.renkKod);
        ciz();
      }));
    } else if (sekme === 'yelken') {
      const kademeSet = new Set(v.sahipYelkenKademeler || []);
      const elitGemiVar = elitGemiyeSahipMi(v.sahipGemiler);
      const sv1Idx = FLOAT_SIRA[0];
      const sv1Fiyat = FLOAT_KADEMELER[sv1Idx].fiyat;
      const paketKartlar = OZEL_YELKEN_PAKETLERI.map((pkt, gi) => {
        const acikSayi = FLOAT_KADEMELER.filter((_, i) => kademeSet.has(`${pkt.id}:${i}`)).length;
        const acik = acikSayi > 0;
        const siraAcik = elitYelkenSiraAcikMi(pkt, kademeSet, elitGemiVar);
        const zincirli = !elitGemiVar || (!siraAcik && !acik);
        const imgUrl = YELKEN_GORSEL_URL[pkt.gorselId] || '';
        const durumTxt = acik ? `${acikSayi}/3` : siraAcik ? `${sv1Fiyat} İnci` : 'Kilitli';
        const durumCls = acik ? 'acik' : siraAcik ? 'al' : '';
        const pips = [1, 2, 3].map(no => `<span class="ylk-pip${acikSayi >= no ? ' dolu' : ''}"></span>`).join('');
        const enYuksekIdx = [...FLOAT_SIRA].reverse().find(i => kademeSet.has(`${pkt.id}:${i}`));
        const altBilgi = !elitGemiVar
          ? 'Elit Gemi Gerekli'
          : acik
          ? (FLOAT_KADEMELER[enYuksekIdx]?.ad || 'Yıpranmış')
          : siraAcik
          ? 'Yıpranmış → Yeni Çıkmış'
          : `Önce ${pkt.elitSira - 1}. Seviye (3/3)`;
        const anaBtn = !elitGemiVar
          ? `<button type="button" class="ylk-aks-btn ylk-kart-btn" data-elit-kilit="1" disabled>⛓️ Elit Gemi</button>`
          : acik
          ? `<button type="button" class="ylk-aks-btn ylk-kart-btn" data-paketbak="${pkt.id}">Yükselt / Kuşan</button>`
          : !siraAcik
          ? `<button type="button" class="ylk-aks-btn ylk-kart-btn" data-sira-kilit="${pkt.elitSira - 1}" disabled>🔒 Önce ${pkt.elitSira - 1}. Seviye</button>`
          : `<button type="button" class="ylk-aks-btn ylk-kart-btn" data-sv1al="${pkt.id}" ${v.inci >= sv1Fiyat ? '' : 'disabled'}>Kilidi Aç (${sv1Fiyat} İnci)</button>`;
        const bag = gi < OZEL_YELKEN_PAKETLERI.length - 1 ? (() => {
          const snr = OZEL_YELKEN_PAKETLERI[gi + 1];
          const snrAcik = elitYelkenSiraAcikMi(snr, kademeSet, elitGemiVar);
          return `<div class="ylk-bag${snrAcik ? ' acik' : ''}" style="--renk:${pkt.renkKod}"><span class="ylk-bag-hat"></span><small>${elitYelkenTamMi(pkt, kademeSet) ? '✓' : '→'}</small></div>`;
        })() : '';
        return `<div class="ylk-kart${zincirli ? ' kilitli' : ''}" data-yp-hover="${pkt.id}" style="--renk:${pkt.renkKod}">
          <div class="ylk-kart-ust">
            <b style="color:${acik || siraAcik ? pkt.renkKod : '#8c7a5f'}">${pkt.elitSira}. Seviye</b>
            <span class="ylk-durum ${durumCls}">${durumTxt}</span>
          </div>
          <div class="ylk-kare">
            ${imgUrl ? `<img src="${imgUrl}" alt="${pkt.ad}" draggable="false" style="${acik ? '' : 'filter:grayscale(45%) brightness(.65)'}">` : ''}
            ${zincirli ? `<img src="${kilitZincirImg}" alt="" class="ylk-zincir" draggable="false"><span class="ylk-kare-kilit">🔒</span>` : ''}
          </div>
          <div class="ylk-pips">${pips}</div>
          <div class="ylk-ad">${pkt.ad}</div>
          <div class="ylk-alt">${altBilgi}</div>
          ${anaBtn}
        </div>${bag}`;
      }).join('');
      const ustUyari = !elitGemiVar
        ? `<div class="ter-ust-not" style="border-color:#ff7864;background:linear-gradient(90deg,rgba(98,22,18,.88),rgba(42,12,10,.92));color:#ffe4c8"><b>⛓️ Elit Gemi Sahibi olmadan bu değerli Hazinelere sahip olamazsın!</b> Önce <b>⚓ Gemiler</b> sekmesinden <b>ELİT GEMİ</b> satın alarak ${OZEL_YELKEN_PAKETLERI.length} Seviye Elit Yelkenlerin zincirlerini kır.</div>`
        : `<div class="ter-ust-not"><b>★ ${OZEL_YELKEN_PAKETLERI.length} Seviye Elit Yelkenler</b> — Her yelkeni <b>Yıpranmış → Tuz Görmüş → Tersaneden Yeni Çıkmış (3/3)</b> tamamladıkça sıradaki seviye açılır.</div>`;
      icerik.innerHTML = `
        ${ustUyari}
        <div class="ylk-track" style="padding:12px 4px">${paketKartlar}</div>`;

      icerik.querySelectorAll('[data-elit-kilit]').forEach(b => b.addEventListener('click', () => {
        bildir('⛓️ Elit Gemi Sahibi olmadan bu değerli Hazinelere sahip olamazsın!', '#ff8470');
      }));
      icerik.querySelectorAll('[data-sira-kilit]').forEach(b => b.addEventListener('click', () => {
        bildir(`⛓️ Önce ${b.dataset.siraKilit}. Seviye Elit Yelkeni açmalısın!`, '#ffd27a');
      }));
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
        bildir(`⚓ ${sonuc.paket.ad} satın alındı (${FLOAT_KADEMELER[sv1Idx].ad} açık)! Kademeleri sırayla yükseltebilirsin.`, sonuc.paket.renkKod);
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
        const fiyatYazi = inciMi ? `${s.fiyat} İnci` : `${s.fiyat.toLocaleString('tr-TR')} Altın`;
        const yetiyor = inciMi ? v.inci >= s.fiyat : v.altin >= s.fiyat;
        const gulleKural = inciMi ? '2 top = 1 gülle' : '3 top = 1 gülle';
        const zirhEk = s.zirhDelmeBaz ? ` · <b>+%${s.zirhDelmeBaz} Zırh Delme</b>` : '';
        return `<div class="ter-satir${inciMi ? ' inci-kart' : ''}" data-esya-hover="${hoverKaydet('top_' + s.sv, ornek)}">
          <div class="ter-ikon kare-esya kalite-${s.kaliteSinif || 1}">${esyaIkonSVG(ornek)}</div>
          <div class="ter-bilgi">
            <b style="color:${s.renkKod};font-size:14px">${inciMi ? '★ ' : ''}${ornek.ad} <span style="font-size:11px;opacity:.8">(SV.${s.sv})</span></b>
            <small>Hasar <b>${ornek.hasar}</b> · Dolum ${ornek.dolum}s · Menzil <b>${ornek.menzil}m</b> · İsabet <b>%${ornek.isabet}</b> · Kritik %${ornek.kritik}${zirhEk} · ${gulleKural}</small>
          </div>
          <button class="ter-btn ${inciMi ? 'inci' : 'altin'}" data-topal="${s.sv}" ${yetiyor ? '' : 'disabled'}>Satın Al (${fiyatYazi})</button>
        </div>`;
      }).join('');
      icerik.innerHTML = `
        <div class="ter-ust-not"><b>⚔ 3 Kademeli Savaş Topları</b> — Başlangıçta <b>Demir Top</b> (350 Altın · 74m) ile tüm yuvalarını doldur, ardından <b>Altın Top</b> (1.400 Altın · 82m) ve elit <b>İnci Top</b> (45 İnci · 108m · +%8 Zırh Delme) ile zirveye çık!</div>
        <div class="ter-liste">${satirlar}</div>`;
      hoverBagla();
      icerik.querySelectorAll('[data-topal]').forEach(b => b.addEventListener('click', () => {
        const sv = Number(b.dataset.topal), s = TOP_SEVIYELER.find(x => x.sv === sv) || TOP_SEVIYELER[0];
        if (s.para === 'inci' ? v.inci < s.fiyat : v.altin < s.fiyat) return;
        const yeni = topOlustur(s.sv);
        if (!env.esyaEkle(yeni, false)) return;
        s.para === 'inci' ? profil.inciEkle(-s.fiyat) : profil.altinEkle(-s.fiyat);
        sesSat?.(); ekonomiGuncelle?.(); ciz();
      }));
    } else {
      const esyaKartlar = kutular.map((e, i) => {
        if (!e || e.tip !== 'top') return '';
        const deger = esyaDegeri(e);
        const kalite = (e.para === 'inci' || (e.sv || 1) >= 3) ? 3 : (e.sv || 1) === 2 ? 2 : 1;
        return `<div class="ter-satir" data-esya-hover="${hoverKaydet('sat_' + i, e)}">
          <div class="ter-ikon kare-esya kalite-${kalite}">${esyaIkonSVG(e)}</div>
          <div class="ter-bilgi"><b style="color:${e.renkKod || '#f0dec0'}">${e.ad}</b><small>${esyaOzetMetin(e)}</small></div>
          <button class="ter-btn altin" data-sat="${i}">Sat (+${deger} Altın)</button>
        </div>`;
      }).filter(Boolean).join('') || '<div class="ter-bos">Çantada satılacak fazla top yok.</div>';

      const zipkinKartlar = ZIPKIN_SEVIYELER.filter(z => z.sv >= 2).map(z => {
        const sahip = (v.sahipZipkinSv || 1) >= z.sv;
        const inciMi = z.para === 'inci';
        const yetiyor = inciMi ? v.inci >= z.fiyat : v.altin >= z.fiyat;
        return `<div class="ter-satir${inciMi ? ' inci-kart' : ''}">
          <div class="ter-bilgi"><b style="color:${z.renkKod}">${z.ad}</b><small>Güç <b>${z.zipkinGuc}</b> · Menzil ${z.menzil}m · Kritik %${z.kritik}${z.zirhDelme ? ` · Zırh Delme %${z.zirhDelme}` : ''}</small></div>
          ${sahip ? `<button class="ter-btn" disabled style="border-color:#5ed698;color:#8ef0ba">✓ Kuşanıldı</button>` : `<button class="ter-btn ${inciMi ? 'inci' : 'altin'}" data-zipal="${z.sv}" ${yetiyor ? '' : 'disabled'}>${z.fiyat} ${inciMi ? 'İnci' : 'Altın'}</button>`}
        </div>`;
      }).join('');

      icerik.innerHTML = `<div class="ter-iki">
        <div class="ter-kol">
          <div class="env-bolum-ad">Cephane &amp; İkmal (Standart Gülle)</div>
          <div class="ter-satir"><div class="ter-bilgi"><b>Standart Demir Gülle (×100)</b><small>Gülle başı 2 Altın · NPC sandıklarından da gülle düşer · Stok: <b>${v.cephane.demir || 0}</b></small></div><button class="ter-btn altin" data-al="demir" data-adet="100" data-fiyat="200">200 Altın</button></div>
          <div class="ter-satir"><div class="ter-bilgi"><b>Standart Demir Gülle Sandığı (×500)</b><small>Uzun kale baskınları için toplu ikmal · Stok: <b>${v.cephane.demir || 0}</b></small></div><button class="ter-btn altin" data-al="demir" data-adet="500" data-fiyat="1000">1.000 Altın</button></div>
          <div class="ter-satir" style="border-color:rgba(130,226,255,.35)"><div class="ter-bilgi"><b style="color:#8eeaff">❄️ Kar Güllesi / Don Güllesi (×100) [2]</b><small>+%15 Buz Hasarı + 3.6 sn yavaşlatma · ${aktifHaritaAl() === 'map2' ? 'Buzul Kraliyet Tersanesi Özel' : '2. Durak · Donmuş Kuzey\'de açılır'} · Stok: <b>${v.cephane.kar || 0}</b></small></div><button class="ter-btn inci" data-al="kar" data-adet="100" data-fiyat="350" ${aktifHaritaAl() === 'map2' ? '' : 'disabled'}>${aktifHaritaAl() === 'map2' ? '350 Altın' : '🔒 2. Durak'}</button></div>
          <div class="ter-satir"><div class="ter-bilgi"><b>Barut Fıçısı / Mayın (×5)</b><small>Suya bırakılır, 38 + %10 Hedef Canı alan hasarı · Stok: <b>${v.cephane.fici || 0}</b></small></div><button class="ter-btn altin" data-al="fici" data-adet="5" data-fiyat="120">120 Altın</button></div>
          <div class="env-bolum-ad" style="margin-top:8px">Zıpkın Yükseltmeleri [4]</div>
          <div class="ter-liste">${zipkinKartlar}</div>
        </div>
        <div class="ter-kol">
          <div class="env-bolum-ad">Çantadan Fazla Top Sat</div>
          <div class="ter-liste">${esyaKartlar}</div>
        </div>
      </div>`;
      hoverBagla();
      icerik.querySelectorAll('[data-al]').forEach(b => b.addEventListener('click', () => {
        const tur = b.dataset.al, adet = Number(b.dataset.adet), fiyat = Number(b.dataset.fiyat);
        if (tur === 'kar' && aktifHaritaAl() !== 'map2') { bildir('❄️ Kar Güllesi yalnızca 2. Durak · Donmuş Kuzey Fiyordu\'nda alınabilir!', '#8eeaff'); return; }
        if (v.altin < fiyat) { bildir('Yeterli altının yok!', '#ff7866'); return; }
        profil.altinEkle(-fiyat);
        v.cephane[tur] = (v.cephane[tur] || 0) + adet;
        profil.kaydet(); sesSat?.(); ekonomiGuncelle?.();
        bildir(tur === 'kar' ? `❄️ +${adet} Kar Güllesi alındı! [2] tuşuyla kuşanabilirsin.` : `+${adet} cephane alındı!`, tur === 'kar' ? '#8eeaff' : '#72ffb8'); ciz();
      }));
      icerik.querySelectorAll('[data-zipal]').forEach(b => b.addEventListener('click', () => {
        const sonuc = profil.zipkinAl(Number(b.dataset.zipal));
        if (!sonuc.ok) { bildir(sonuc.hata, '#ff7866'); return; }
        sesSat?.();
        zipkinDegisti?.(zipkinUret(sonuc.zipkin.sv));
        ekonomiGuncelle?.();
        bildir(`🔱 ${sonuc.zipkin.ad} alındı ve kuşanıldı!`, sonuc.zipkin.renkKod);
        ciz();
      }));
      icerik.querySelectorAll('[data-sat]').forEach(b => b.addEventListener('click', () => {
        const idx = Number(b.dataset.sat), e = env.esyaCikar(idx);
        if (!e) return;
        const kazan = esyaDegeri(e);
        profil.altinEkle(kazan); sesSat?.(); ekonomiGuncelle?.();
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
      sekme = ['gemiler', 'guverte', 'yelken', 'toplar', 'ikmal'].includes(acilacakSekme) ? acilacakSekme : 'gemiler';
      sekmeler.forEach(x => x.classList.toggle('aktif', x.dataset.sekme === sekme));
    }
    const hedefAcik = typeof zorla === 'boolean' ? zorla : !acik;
    acik = hedefAcik;
    modal?.classList.toggle('acik', acik);
    if (acik) { ciz(); onAcildi?.(); }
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
