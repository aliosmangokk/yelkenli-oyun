import { seviyeGerek, rutbeAdi } from '../../shared/sim.js';
import {
  TOP_KATEGORILER, TOP_SEVIYELER, YELKEN_SEVIYELER, ZIPKIN_SEVIYELER, GEMI_MODELLERI, OZEL_YELKEN_PAKETLERI,
  esyaDegeri, esyaIkonSVG, esyaOzetMetin, floatKademe, yelkenOlustur, topOlustur, zipkinOlustur, YELKEN_SERILERI
} from './envanter.js';
import { YELKEN_GORSEL_URL } from './render/gemi.js';

// Faz 1 & Faz 3 + 5-Seviye Altın→İnci Denge Mağazası:
// Tersane (Altın→İnci sıralı Toplar/Yelken/Zıpkın/Cephane & Satış), 5'li Float Trade-Up, Kontrat Görevleri, Oyuncu Pazarı & Liderlik.
const PROFIL_ANAHTAR = 'yelkenli_profil_v2';

const GOREV_HAVUZU = [
  { id: 'korsan3', tip: 'korsan', ad: 'Korsan Temizliği', aciklama: '3 Korsan gemisi batır', hedef: 3, altin: 220, inci: 2, xp: 120 },
  { id: 'kraken1', tip: 'kraken', ad: 'Kraken Avcısı', aciklama: 'Zıpkın ile 1 Derin Deniz Krakeni avla', hedef: 1, altin: 280, inci: 4, xp: 180 },
  { id: 'boss1',   tip: 'boss',   ad: 'Amiral Kellesi', aciklama: 'Dev Amiral Kalyonunu (Boss) batır', hedef: 1, altin: 480, inci: 7, xp: 300 },
  { id: 'tuccar2', tip: 'tuccar', ad: 'Tüccar Baskını', aciklama: '2 Tüccar Şalopasını yağmala', hedef: 2, altin: 210, inci: 2, xp: 110 },
  { id: 'sandik4', tip: 'sandik', ad: 'Hazine Toplayıcı', aciklama: 'Denizden 4 ganimet sandığı topla', hedef: 4, altin: 180, inci: 3, xp: 100 }
];

const VARSAYILAN_PAZAR = [
  { id: 'yerel_1', saticiId: 'npc', saticiAd: 'Kaptan Barbaros', fiyat: 320, esya: yelkenOlustur('zumrut', .03, 511, 2) },
  { id: 'yerel_2', saticiId: 'npc', saticiAd: 'Kızıl Tersane', fiyat: 180, esya: topOlustur(1, null, Math.random, true) },
  { id: 'yerel_3', saticiId: 'npc', saticiAd: 'Amiral Demirhanesi', fiyat: 360, esya: topOlustur(2, null, Math.random, true) },
  { id: 'yerel_4', saticiId: 'npc', saticiAd: 'Kraken Avcıları', fiyat: 310, esya: zipkinOlustur(3) }
];

const EFSANE_LIDERLER = [
  { ad: 'Kızıl Sakal', seviye: 12, batirilan: 48, altin: 6400, cevrimici: false },
  { ad: 'Amiral Kara', seviye: 9,  batirilan: 31, altin: 4120, cevrimici: false },
  { ad: 'Fırtına Elif', seviye: 7, batirilan: 19, altin: 2550, cevrimici: false },
  { ad: 'Demir Reis', seviye: 4,   batirilan: 9,  altin: 1180, cevrimici: false }
];

export function profilKur({ bildir, sesSeviye }) {
  let p = {
    ad: 'Kaptan',
    altin: 80,
    inci: 0,
    seviye: 1,
    xp: 0,
    batirilan: 0,
    gemiModeli: 'salopa',
    sahipGemiler: ['salopa'],
    sahipYelkenPaketleri: [],
    cephane: { zincir: 0, alev: 0, fici: 0 },
    gorevler: [
      { ...GOREV_HAVUZU[0], ilerleme: 0 },
      { ...GOREV_HAVUZU[1], ilerleme: 0 },
      { ...GOREV_HAVUZU[2], ilerleme: 0 }
    ]
  };
  try {
    const ham = JSON.parse(localStorage.getItem(PROFIL_ANAHTAR) || 'null');
    if (ham && typeof ham.altin === 'number') {
      p = { ...p, ...ham, cephane: { ...p.cephane, ...(ham.cephane || {}) } };
      if (!Array.isArray(p.sahipGemiler) || !p.sahipGemiler.length) p.sahipGemiler = ['salopa'];
      if (!Array.isArray(p.sahipYelkenPaketleri)) p.sahipYelkenPaketleri = [];
      if (!p.gemiModeli) p.gemiModeli = 'salopa';
      if (!Array.isArray(p.gorevler) || p.gorevler.length < 3) {
        p.gorevler = GOREV_HAVUZU.slice(0, 3).map(g => ({ ...g, ilerleme: 0 }));
      }
    }
  } catch {}

  const kaydet = () => { try { localStorage.setItem(PROFIL_ANAHTAR, JSON.stringify(p)); } catch {} };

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

  function gorevIlerlet(tip, adet = 1) {
    let degisti = false;
    for (const g of p.gorevler) {
      if (g.tip === tip && g.ilerleme < g.hedef) {
        g.ilerleme = Math.min(g.hedef, g.ilerleme + adet);
        degisti = true;
        if (g.ilerleme === g.hedef) bildir?.(`Görev Tamamlandı: ${g.ad} — Tersaneden [F] ödülünü al!`, '#ffd56b');
      }
    }
    if (degisti) kaydet();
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

  function gorevOdulAl(idx) {
    const g = p.gorevler[idx];
    if (!g || g.ilerleme < g.hedef) return false;
    p.altin += g.altin;
    p.inci += g.inci;
    xpEkle(g.xp);
    const mevcutTipler = new Set(p.gorevler.map(x => x.id));
    const adaylar = GOREV_HAVUZU.filter(x => !mevcutTipler.has(x.id));
    const yeni = adaylar.length ? adaylar[Math.floor(Math.random() * adaylar.length)] : GOREV_HAVUZU[Math.floor(Math.random() * GOREV_HAVUZU.length)];
    p.gorevler[idx] = { ...yeni, ilerleme: 0 };
    kaydet();
    bildir?.(`Ödül Alındı: +${g.altin} Altın, +${g.inci} İnci, +${g.xp} XP`, '#72ffb8');
    return true;
  }

  return {
    get veri() { return p; },
    kaydet,
    adAyarla(ad) { p.ad = (ad || 'Kaptan').trim().slice(0, 18) || 'Kaptan'; kaydet(); },
    altinEkle(n) { p.altin = Math.max(0, Math.round(p.altin + n)); kaydet(); },
    inciEkle(n) { p.inci = Math.max(0, Math.round(p.inci + n)); kaydet(); },
    xpEkle, gorevIlerlet, gorevOdulAl, gemiAl, gemiSec, yelkenPaketiAl
  };
}

function gemiModelSVG(m) {
  const buyuk = m.id === 'buyuk_firkateyn';
  const kalyon = m.id === 'kalyon' || buyuk;
  const renk = m.renkKod || '#e0b868';
  const yelken = buyuk ? '#fff5dc' : kalyon ? '#cbeeff' : '#efe3c8';
  return `<svg viewBox="0 0 64 56" fill="none">
    <path d="M8 38 L54 37 L59 32 L52 46 Q32 50 13 46 Z" fill="#5c3318" stroke="${renk}" stroke-width="1.8"/>
    <path d="M14 41.5 H50" stroke="${renk}" stroke-width="2" stroke-dasharray="4 3"/>
    <line x1="21" y1="36" x2="21" y2="14" stroke="#2c1c10" stroke-width="2.2"/>
    <line x1="33" y1="36" x2="33" y2="${buyuk ? 6 : 10}" stroke="#2c1c10" stroke-width="2.6"/>
    ${kalyon ? `<line x1="45" y1="36" x2="45" y2="${buyuk ? 12 : 16}" stroke="#2c1c10" stroke-width="2.1"/>` : ''}
    <path d="M15 17 Q21 15 27 17 L26 31 Q21 33 16 31 Z" fill="${yelken}" stroke="${renk}" stroke-width="1.1"/>
    <path d="M26 ${buyuk ? 10 : 13} Q33 ${buyuk ? 8 : 11} 41 ${buyuk ? 10 : 13} L39 32 Q33 34 27 32 Z" fill="${yelken}" stroke="${renk}" stroke-width="1.3"/>
    ${kalyon ? `<path d="M40 ${buyuk ? 15 : 18} Q45 ${buyuk ? 13 : 16} 50 ${buyuk ? 15 : 18} L49 31 Q45 33 41 31 Z" fill="${yelken}" stroke="${renk}" stroke-width="1.1"/>` : ''}
    ${buyuk ? `<polygon points="33,3 35,7 39,7 36,9.5 37,13 33,10.8 29,13 30,9.5 27,7 31,7" fill="#ffe066"/>` : ''}
  </svg>`;
}

export function tersaneKur({ profil, env, ag, bildir, sesSat, gemiDegisti, vitrinAc, ekonomiGuncelle, gemiPortreleri = {} }) {
  const modal = document.getElementById('tersane-panel');
  const icerik = document.getElementById('ter-icerik');
  const kapatBtn = document.getElementById('ter-kapat');
  const bakiyeEl = document.getElementById('ter-bakiye');
  const sekmeler = [...document.querySelectorAll('#ter-sekmeler button')];
  let acik = false, sekme = 'tersane', magazaAlt = 'toplar', topKat = 'denge';
  let tradeSecim = [];
  let pazarIlanlar = [...VARSAYILAN_PAZAR];
  let sunucuLiderlik = [];

  function bakiyeCiz() {
    const v = profil.veri;
    if (bakiyeEl) bakiyeEl.innerHTML = `<span>Altın <b>${v.altin}</b></span><span>İnci <b style="color:#8ce8ff">${v.inci}</b></span><span>Sv.${v.seviye} <b>${rutbeAdi(v.seviye)}</b></span>`;
  }

  function ciz() {
    bakiyeCiz();
    if (!icerik) return;
    const v = profil.veri;
    const kutular = env.kutular();

    const gemiKartlariHtml = () => GEMI_MODELLERI.map(m => {
      const sahip = (v.sahipGemiler || ['salopa']).includes(m.id);
      const aktif = (v.gemiModeli || 'salopa') === m.id;
      const inciMi = m.para === 'inci';
      const yetiyor = inciMi ? v.inci >= m.fiyat : v.altin >= m.fiyat;
      const fiyatYazi = m.fiyat === 0 ? 'Başlangıç' : inciMi ? `${m.fiyat} İnci${m.id === 'buyuk_firkateyn' ? ' (75 İnci Top)' : ''}` : `${m.fiyat} Altın`;
      const btnHtml = aktif
        ? `<button class="ter-btn" disabled>Aktif Gemi</button>`
        : sahip
        ? `<button class="ter-btn altin" data-gemisec="${m.id}">Kuşan</button>`
        : `<button class="ter-btn ${inciMi ? 'inci' : 'altin'}" data-gemial="${m.id}" ${yetiyor ? '' : 'disabled'}>Al (${fiyatYazi})</button>`;
      const imgUrl = gemiPortreleri[m.id];
      const ikonIcerik = imgUrl ? `<img src="${imgUrl}" alt="${m.ad}" draggable="false">` : gemiModelSVG(m);
      return `<div class="ter-satir${inciMi ? ' inci-kart' : ''}" data-gemi-hover="${m.id}">
        <div class="ter-ikon gemi-vitrin kalite-${m.kaliteSinif}">${ikonIcerik}</div>
        <div class="ter-bilgi">
          <b style="color:${m.renkKod}">${m.kaliteSinif >= 5 ? '★ ' : ''}${m.ad} · ${m.sinif}</b>
          <small>Can <b>${m.maxHp}</b> · Top Kapasitesi <b style="color:#ffe082">${m.toplamKap} Top (${m.solKap}+${m.sagKap}+${m.onKap})</b> · Boyut ×${m.olcek.toFixed(2)}${m.hasarC > 1 ? ` · Hasar +%${Math.round((m.hasarC - 1) * 100)}` : ''}${m.menzilEk ? ` · +${m.menzilEk}m Menzil` : ''}</small>${m.dnaOzet ? `<small style="color:#ffd89a">⚓ 3D Arma: ${m.dnaOzet}</small>` : ''}
        </div>
        ${btnHtml}
      </div>`;
    }).join('');

    const hoverEsyalar = new Map();
    const hoverKaydet = (anahtar, esya) => { hoverEsyalar.set(anahtar, esya); return anahtar; };
    const hoverBagla = () => {
      icerik.querySelectorAll('[data-gemi-hover]').forEach(el => {
        const m = GEMI_MODELLERI.find(x => x.id === el.dataset.gemiHover);
        if (!m) return;
        el.addEventListener('mouseenter', e => env.gemiTooltipGoster?.(m, gemiPortreleri[m.id], e));
        el.addEventListener('mousemove', e => env.gemiTooltipGoster?.(m, gemiPortreleri[m.id], e));
        el.addEventListener('mouseleave', () => env.tooltipGizle?.());
      });
      icerik.querySelectorAll('[data-esya-hover]').forEach(el => {
        const es = hoverEsyalar.get(el.dataset.esyaHover);
        if (!es) return;
        el.addEventListener('mouseenter', e => env.tooltipGoster?.(es, e));
        el.addEventListener('mousemove', e => env.tooltipGoster?.(es, e));
        el.addEventListener('mouseleave', () => env.tooltipGizle?.());
      });
    };

    const gemiButonlariniBagla = () => {
      hoverBagla();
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
    };

    if (sekme === 'tersane') {
      const altMenu = `
        <div class="ter-alt-sekmeler">
          <button class="${magazaAlt === 'toplar' ? 'aktif' : ''}" data-malt="toplar">Toplar (Altın / İnci)</button>
          <button class="${magazaAlt === 'yelken' ? 'aktif' : ''}" data-malt="yelken">★ Yelken Paketleri (500 İnci)</button>
          <button class="${magazaAlt === 'gemiler' ? 'aktif' : ''}" data-malt="gemiler">Gemi Modelleri</button>
          <button class="${magazaAlt === 'zipkin' ? 'aktif' : ''}" data-malt="zipkin">Zıpkın</button>
          <button class="${magazaAlt === 'ikmal' ? 'aktif' : ''}" data-malt="ikmal">Cephane &amp; Eşya Sat</button>
        </div>`;

      let govde = '';
      if (magazaAlt === 'toplar') {
        const satirlar = TOP_SEVIYELER.map(s => {
          const ornek = topOlustur(s.sv, null, () => .99, false);
          const inciMi = s.para === 'inci';
          const fiyatYazi = inciMi ? `${s.fiyat} İnci` : `${s.fiyat} Altın`;
          const yetiyor = inciMi ? v.inci >= s.fiyat : v.altin >= s.fiyat;
          const gulleKural = inciMi ? '2 top = 1 gülle' : '3 top = 1 gülle';
          return `<div class="ter-satir${inciMi ? ' inci-kart' : ''}" data-esya-hover="${hoverKaydet('top_' + s.sv, ornek)}">
            <div class="ter-ikon kalite-${s.kaliteSinif || (inciMi ? 3 : 2)}">${esyaIkonSVG(ornek)}</div>
            <div class="ter-bilgi">
              <b style="color:${s.renkKod}">${inciMi ? '★ ' : ''}${ornek.ad}</b>
              <small>Hasar ${ornek.hasar} · Dolum ${ornek.dolum}s · Menzil ${ornek.menzil}m · İsabet %${ornek.isabet} · Kritik %${ornek.kritik} (+%30–60 ek) · ${gulleKural}</small>
            </div>
            <button class="ter-btn ${inciMi ? 'inci' : 'altin'}" data-topal="${s.sv}" ${yetiyor ? '' : 'disabled'}>Al (${fiyatYazi})</button>
          </div>`;
        }).join('');
        govde = `<div class="ter-bos" style="padding:4px 0 8px;text-align:left"><i>Altın Top (50m menzil) ile başla · İnci Top (1.7× hasar, 95m tam menzil, %22.5 kritik) ile gemini güçlendir!</i></div>
          <div class="ter-liste">${satirlar}</div>`;
      } else if (magazaAlt === 'yelken') {
        const sahipSet = new Set(v.sahipYelkenPaketleri || []);
        const paketSatirlar = OZEL_YELKEN_PAKETLERI.map(pkt => {
          const sahip = sahipSet.has(pkt.id);
          const yetiyor = v.inci >= pkt.fiyat;
          const imgUrl = YELKEN_GORSEL_URL[pkt.gorselId];
          return `<div class="ter-satir inci-kart" style="border-color:${sahip ? '#58d898' : pkt.renkKod}">
            <div class="ter-ikon kalite-3" style="width:70px;height:70px;padding:3px;border-color:${pkt.renkKod}">
              <img src="${imgUrl}" alt="${pkt.ad}" style="width:100%;height:100%;object-fit:cover;border-radius:3px">
            </div>
            <div class="ter-bilgi">
              <b style="color:${pkt.renkKod};font-size:14px">★ ${pkt.ad} ${sahip ? '<span style="color:#6effb8;font-size:11px">· SAHİPSİN</span>' : ''}</b>
              <small>${pkt.aciklama}</small>
              <small style="color:#a8f0c0"><b>5 Float Kademesi Dahil (%4 · %22 · %44 · %68 · %92)</b> · Siyah Gövde Uyumlu · Hız +%25 · Dönüş +%25</small>
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0">
              <button class="ter-btn" data-paketbak="${pkt.id}" title="Siyah Gövdeli 3D gemide 5 Float kademesini incele">👁 5 Float Gör</button>
              ${sahip
                ? `<button class="ter-btn altin" data-paketbak="${pkt.id}">✓ Seç / Tak</button>`
                : `<button class="ter-btn inci" data-paketal="${pkt.id}" ${yetiyor ? '' : 'disabled'}>Al (${pkt.fiyat} İnci)</button>`}
            </div>
          </div>`;
        }).join('');
        govde = `<div class="ter-bos" style="padding:4px 0 8px;text-align:left"><i>500 İnci Özel Yelken Paketleri: Tek paketle <b>5 Float aşınma kademesinin tamamı</b> açılır — Envanterden siyah gövdeli gemin için istediğin kademeyi seçip takabilirsin!</i></div>
          <div class="ter-liste">${paketSatirlar}</div>`;
      } else if (magazaAlt === 'gemiler') {
        govde = `<div class="ter-bos" style="padding:4px 0 8px;text-align:left"><i>Yeni gemi modelleri canını, gövde boyutunu, dönüş çevikliğini ve ateş gücünü artırır. Büyük Fırkateyn tam 75 İnci Topa (375 İnci) denktir!</i></div>
          <div class="ter-liste">${gemiKartlariHtml()}</div>`;
      } else if (magazaAlt === 'zipkin') {
        const satirlar = ZIPKIN_SEVIYELER.map(s => {
          const ornek = zipkinOlustur(s.sv);
          const inciMi = s.para === 'inci';
          const fiyatYazi = inciMi ? `${s.fiyat} İnci` : `${s.fiyat} Altın`;
          const yetiyor = inciMi ? v.inci >= s.fiyat : v.altin >= s.fiyat;
          return `<div class="ter-satir${inciMi ? ' inci-kart' : ''}" data-esya-hover="${hoverKaydet('zip_' + s.sv, ornek)}">
            <div class="ter-ikon" style="border-color:${s.renkKod}">${esyaIkonSVG(ornek)}</div>
            <div class="ter-bilgi">
              <b style="color:${s.renkKod}">${s.ad} · ${s.etiket}</b>
              <small>Güç ${s.zipkinGuc} (Kraken ×3) · Menzil ${s.menzil}m · Kritik %${s.kritik}${s.zirhDelme ? ` · Zırh Delme +%${s.zirhDelme}` : ''}</small>
            </div>
            <button class="ter-btn ${inciMi ? 'inci' : 'altin'}" data-zipal="${s.sv}" ${yetiyor ? '' : 'disabled'}>Al (${fiyatYazi})</button>
          </div>`;
        }).join('');
        govde = `<div class="ter-liste">${satirlar}</div>`;
      } else {
        const esyaKartlar = kutular.map((e, i) => {
          if (!e) return '';
          const deger = esyaDegeri(e);
          const kalite = (e.tip === 'top' || e.tip === 'yelken') ? (e.para === 'inci' || (e.sv || 1) >= 2 ? 3 : 2) : (e.sv || 2);
          return `<div class="ter-satir" data-esya-hover="${hoverKaydet('sat_' + i, e)}">
            <div class="ter-ikon kalite-${kalite}">${esyaIkonSVG(e)}</div>
            <div class="ter-bilgi"><b style="color:${e.renkKod || '#f0dec0'}">${e.ad}</b><small>${esyaOzetMetin(e)}</small></div>
            <button class="ter-btn altin" data-sat="${i}">Sat (+${deger} Altın)</button>
          </div>`;
        }).filter(Boolean).join('') || '<div class="ter-bos">Çantada satılacak eşya yok.</div>';

        govde = `<div class="ter-iki">
          <div class="ter-kol">
            <div class="env-bolum-ad">Cephane &amp; İkmal</div>
            <div class="ter-satir"><div class="ter-bilgi"><b>Zincirli Gülle (×20)</b><small>Hedefi 5 sn %42 yavaşlatır · Stok: ${v.cephane.zincir}</small></div><button class="ter-btn" data-al="zincir" data-adet="20" data-fiyat="45">45 Altın</button></div>
            <div class="ter-satir"><div class="ter-bilgi"><b>Alevli Gülle (×20)</b><small>+%30 hasar + 4 sn yakma · Stok: ${v.cephane.alev}</small></div><button class="ter-btn" data-al="alev" data-adet="20" data-fiyat="75">75 Altın</button></div>
            <div class="ter-satir"><div class="ter-bilgi"><b>Barut Fıçısı / Mayın (×5)</b><small>Suya bırakılır, 54 alan hasarı · Stok: ${v.cephane.fici}</small></div><button class="ter-btn" data-al="fici" data-adet="5" data-fiyat="60">60 Altın</button></div>
          </div>
          <div class="ter-kol">
            <div class="env-bolum-ad">Çantadan Eşya Sat (Tam Stat Detaylı)</div>
            <div class="ter-liste">${esyaKartlar}</div>
          </div>
        </div>`;
      }

      icerik.innerHTML = altMenu + govde;
      icerik.querySelectorAll('[data-malt]').forEach(b => b.addEventListener('click', () => { magazaAlt = b.dataset.malt; ciz(); }));
      gemiButonlariniBagla();

      icerik.querySelectorAll('[data-topal]').forEach(b => b.addEventListener('click', () => {
        const sv = Number(b.dataset.topal), s = TOP_SEVIYELER[sv >= 2 ? 1 : 0];
        if (s.para === 'inci' ? v.inci < s.fiyat : v.altin < s.fiyat) return;
        const yeni = topOlustur(sv);
        if (!env.esyaEkle(yeni, false)) return;
        s.para === 'inci' ? profil.inciEkle(-s.fiyat) : profil.altinEkle(-s.fiyat);
        sesSat?.(); ciz();
      }));
      icerik.querySelectorAll('[data-paketal]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.paketal;
        const sonuc = profil.yelkenPaketiAl(id);
        if (!sonuc.ok) { bildir(sonuc.hata, '#ff7866'); return; }
        sesSat?.();
        ekonomiGuncelle?.();
        env.paketTak?.(id, 0, false);
        bildir(`★ ${sonuc.paket.ad} alındı! 5 Float kademesinin tamamı Siyah Gövde üzerinde açıldı!`, sonuc.paket.renkKod);
        ciz();
      }));
      icerik.querySelectorAll('[data-paketbak]').forEach(b => b.addEventListener('click', () => {
        vitrinAc?.(b.dataset.paketbak);
      }));
      icerik.querySelectorAll('[data-yelal]').forEach(b => b.addEventListener('click', () => {
        const sv = Number(b.dataset.yelal), s = YELKEN_SEVIYELER[sv >= 2 ? 1 : 0];
        if (s.para === 'inci' ? v.inci < s.fiyat : v.altin < s.fiyat) return;
        const seri = YELKEN_SERILERI[Math.floor(Math.random() * YELKEN_SERILERI.length)];
        const fl = Math.random() * (sv >= 2 ? .38 : .65);
        const yeni = yelkenOlustur(seri.id, fl, Math.floor(Math.random() * 999) + 1, sv);
        if (!env.esyaEkle(yeni, false)) return;
        s.para === 'inci' ? profil.inciEkle(-s.fiyat) : profil.altinEkle(-s.fiyat);
        sesSat?.(); ciz();
      }));
      icerik.querySelectorAll('[data-zipal]').forEach(b => b.addEventListener('click', () => {
        const sv = Number(b.dataset.zipal), s = ZIPKIN_SEVIYELER[sv - 1];
        if (s.para === 'inci' ? v.inci < s.fiyat : v.altin < s.fiyat) return;
        if (!env.esyaEkle(zipkinOlustur(sv), false)) return;
        s.para === 'inci' ? profil.inciEkle(-s.fiyat) : profil.altinEkle(-s.fiyat);
        sesSat?.(); ciz();
      }));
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
    } else if (sekme === 'tradeup') {
      tradeSecim = tradeSecim.filter(i => kutular[i] && kutular[i].tip === 'yelken');
      const yelkenler = kutular.map((e, i) => (e && e.tip === 'yelken' ? { e, i } : null)).filter(Boolean);
      const kartlar = yelkenler.map(({ e, i }) => {
        const sec = tradeSecim.includes(i), k = floatKademe(e.float);
        return `<div class="tu-kart${sec ? ' secili' : ''}" data-idx="${i}">
          <div class="ter-ikon">${esyaIkonSVG(e)}</div>
          <div class="ter-bilgi"><b style="color:${e.renkKod || k.renk}">${e.ad} (Sv.${e.sv || 1})</b><small>Float %${k.yuzde} · Hız +%${e.hizYuzde || 1.5}</small></div>
        </div>`;
      }).join('') || '<div class="ter-bos">Birleştirme için çantada en az 5 yelken gerekir.</div>';

      const ort = tradeSecim.length ? Math.round((tradeSecim.reduce((s, i) => s + (kutular[i]?.float ?? .5), 0) / tradeSecim.length) * 100) : 0;
      icerik.innerHTML = `
        <div class="ter-ust-bilgi">
          <span>5 yelkeni birleştir → <b>daha düşük Float'lu &amp; seviye atlama şanslı 1 yeni yelken</b> üret! (Seçili: <b>${tradeSecim.length}/5</b>${tradeSecim.length ? ` · Tahmini: ~%${Math.max(1, Math.round(ort * .42))}` : ''})</span>
          <button class="ter-btn altin" id="tu-baslat" ${tradeSecim.length === 5 && v.altin >= 50 ? '' : 'disabled'}>Birleştir (50 Altın)</button>
        </div>
        <div class="tu-izgara">${kartlar}</div>`;

      icerik.querySelectorAll('.tu-kart').forEach(k => k.addEventListener('click', () => {
        const i = Number(k.dataset.idx);
        if (tradeSecim.includes(i)) tradeSecim = tradeSecim.filter(x => x !== i);
        else if (tradeSecim.length < 5) tradeSecim.push(i);
        ciz();
      }));
      icerik.querySelector('#tu-baslat')?.addEventListener('click', () => {
        if (tradeSecim.length !== 5 || v.altin < 50) return;
        profil.altinEkle(-50);
        const yeni = env.yelkenBirlestir([...tradeSecim]);
        if (yeni) { tradeSecim = []; ciz(); }
      });
    } else if (sekme === 'gorevler') {
      const kartlar = v.gorevler.map((g, i) => {
        const bitti = g.ilerleme >= g.hedef;
        const pct = Math.min(100, Math.round((g.ilerleme / g.hedef) * 100));
        return `<div class="ter-satir gorev${bitti ? ' hazir' : ''}">
          <div class="ter-bilgi">
            <b>${g.ad} (${g.ilerleme} / ${g.hedef})</b>
            <small>${g.aciklama} · Ödül: +${g.altin} Altın, +${g.inci} İnci, +${g.xp} XP</small>
            <div class="gov-cubuk"><div style="width:${pct}%"></div></div>
          </div>
          <button class="ter-btn${bitti ? ' altin' : ''}" data-odul="${i}" ${bitti ? '' : 'disabled'}>${bitti ? 'Ödülü Al' : '%' + pct}</button>
        </div>`;
      }).join('');
      icerik.innerHTML = `<div class="env-bolum-ad">Aktif Deniz Kontratları (İnci &amp; Altın Kaynağı)</div><div class="ter-liste">${kartlar}</div>`;
      icerik.querySelectorAll('[data-odul]').forEach(b => b.addEventListener('click', () => {
        if (profil.gorevOdulAl(Number(b.dataset.odul))) { sesSat?.(); ciz(); }
      }));
    } else if (sekme === 'pazar') {
      const ilanHtml = pazarIlanlar.map(il => {
        const sv = il.esya?.sv || 2;
        const kalite = (il.esya?.tip === 'top' || il.esya?.tip === 'yelken') ? (il.esya?.para === 'inci' || sv >= 2 ? 3 : 2) : sv;
        return `<div class="ter-satir${kalite >= 3 ? ' inci-kart' : ''}" data-esya-hover="${hoverKaydet('pal_' + il.id, il.esya)}">
          <div class="ter-ikon kalite-${kalite}">${esyaIkonSVG(il.esya)}</div>
          <div class="ter-bilgi">
            <b style="color:${il.esya?.renkKod || '#f0dec0'}">${il.esya.ad}</b>
            <small>${esyaOzetMetin(il.esya)} · Satıcı: ${il.saticiAd}</small>
          </div>
          <button class="ter-btn altin" data-pal="${il.id}" data-pf="${il.fiyat}">${il.fiyat} Altın · Al</button>
        </div>`;
      }).join('') || '<div class="ter-bos">Pazarda ilan yok.</div>';

      const benimEsya = kutular.map((e, i) => {
        if (!e) return '';
        const oneri = Math.round(esyaDegeri(e) * 1.45);
        const sv = e.sv || 2;
        const kalite = (e.tip === 'top' || e.tip === 'yelken') ? (e.para === 'inci' || sv >= 2 ? 3 : 2) : sv;
        return `<div class="ter-satir" data-esya-hover="${hoverKaydet('pkoy_' + i, e)}">
          <div class="ter-ikon kalite-${kalite}">${esyaIkonSVG(e)}</div>
          <div class="ter-bilgi">
            <b style="color:${e.renkKod || '#f0dec0'}">${e.ad}</b>
            <small>${esyaOzetMetin(e)}</small>
          </div>
          <button class="ter-btn" data-pkoy="${i}" data-pf="${oneri}">Satışa Koy (${oneri})</button>
        </div>`;
      }).filter(Boolean).join('') || '<div class="ter-bos">Çantada pazara konacak eşya yok.</div>';

      icerik.innerHTML = `
        <div class="env-bolum-ad" style="margin-bottom:6px">Gemi Modelleri &amp; Büyük Fırkateyn (Tersane Vitrini)</div>
        <div class="ter-liste" style="margin-bottom:12px">${gemiKartlariHtml()}</div>
        <div class="ter-iki">
          <div class="ter-kol">
            <div class="env-bolum-ad">Açık Artırma &amp; Pazar (${ag.bagli ? 'Canlı Online' : 'Liman Pazarı'})</div>
            <div class="ter-liste">${ilanHtml}</div>
          </div>
          <div class="ter-kol">
            <div class="env-bolum-ad">Kendi Eşyanı Satışa Koy</div>
            <div class="ter-liste">${benimEsya}</div>
          </div>
        </div>`;

      gemiButonlariniBagla();

      icerik.querySelectorAll('[data-pal]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.pal, fiyat = Number(b.dataset.pf);
        if (v.altin < fiyat) { bildir('Yeterli altının yok!', '#ff7866'); return; }
        if (ag.bagli) { profil.altinEkle(-fiyat); ag.pazarAl(id); }
        else {
          const idx = pazarIlanlar.findIndex(x => x.id === id); if (idx < 0) return;
          const il = pazarIlanlar[idx];
          if (env.esyaEkle(il.esya, false)) { profil.altinEkle(-fiyat); pazarIlanlar.splice(idx, 1); sesSat?.(); ciz(); }
        }
      }));
      icerik.querySelectorAll('[data-pkoy]').forEach(b => b.addEventListener('click', () => {
        const idx = Number(b.dataset.pkoy), fiyat = Number(b.dataset.pf);
        const e = env.esyaCikar(idx); if (!e) return;
        if (ag.bagli) { ag.pazarEkle(e, fiyat); bildir(`${e.ad} canlı pazara kondu (${fiyat} Altın)!`, '#ffd56b'); }
        else { pazarIlanlar.unshift({ id: 'ben_' + Date.now(), saticiId: 'ben', saticiAd: v.ad, fiyat, esya: e }); bildir(`${e.ad} pazara kondu (${fiyat} Altın)!`, '#ffd56b'); }
        sesSat?.(); ciz();
      }));
    } else if (sekme === 'liderlik') {
      const birlesik = [
        ...sunucuLiderlik,
        ...(sunucuLiderlik.some(x => x.id === ag.id) ? [] : [{ ad: v.ad + ' (Sen)', seviye: v.seviye, batirilan: v.batirilan, altin: v.altin, cevrimici: true, ben: true }]),
        ...EFSANE_LIDERLER
      ].sort((a, b) => b.batirilan - a.batirilan || b.seviye - a.seviye).slice(0, 10);

      const satirlar = birlesik.map((k, idx) => `
        <div class="ter-satir${k.ben || k.id === ag.id ? ' ben' : ''}">
          <div class="lid-sira">#${idx + 1}</div>
          <div class="ter-bilgi"><b>${k.ad}${k.cevrimici ? ' <span class="on-nokta">●</span>' : ''}</b><small>Sv.${k.seviye} · ${rutbeAdi(k.seviye)}</small></div>
          <div class="lid-skor"><b>${k.batirilan} Batırılan</b><small>${k.altin} Altın</small></div>
        </div>`).join('');

      icerik.innerHTML = `<div class="env-bolum-ad">Kaptanlar Liderlik Tablosu (${ag.bagli ? 'Canlı Sunucu' : 'Yerel + Efsaneler'})</div><div class="ter-liste">${satirlar}</div>`;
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
      sekme = acilacakSekme;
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
    pazarGuncelle(liste) { pazarIlanlar = liste && liste.length ? liste : [...VARSAYILAN_PAZAR]; if (acik && sekme === 'pazar') ciz(); },
    liderlikGuncelle(liste) { sunucuLiderlik = liste || []; if (acik && sekme === 'liderlik') ciz(); }
  };
}
