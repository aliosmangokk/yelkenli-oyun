import { seviyeGerek, rutbeAdi } from '../../shared/sim.js';
import {
  TOP_SEVIYELER, GEMI_MODELLERI, OZEL_YELKEN_PAKETLERI,
  esyaDegeri, esyaIkonSVG, esyaOzetMetin, topOlustur
} from './envanter.js';
import { YELKEN_GORSEL_URL } from './render/gemi.js';

// Sade & Heybetli Tersane / Mağaza [B]:
// 4 net sekme: GEMİLER (Heybetli 3D Vitrin) · YELKENLER (500 İnci Float Paketleri) · TOPLAR · İKMAL & SATIŞ
// Açık Artırma, Kendi Eşyanı Satışa Koy, Görevler ve Liderlik tamamen kaldırıldı.
const PROFIL_ANAHTAR = 'yelkenli_profil_v2';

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
    gorevler: []
  };
  try {
    const ham = JSON.parse(localStorage.getItem(PROFIL_ANAHTAR) || 'null');
    if (ham && typeof ham.altin === 'number') {
      p = { ...p, ...ham, cephane: { ...p.cephane, ...(ham.cephane || {}) } };
      if (!Array.isArray(p.sahipGemiler) || !p.sahipGemiler.length) p.sahipGemiler = ['salopa'];
      if (!Array.isArray(p.sahipYelkenPaketleri)) p.sahipYelkenPaketleri = [];
      if (!p.gemiModeli) p.gemiModeli = 'salopa';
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

  return {
    get veri() { return p; },
    kaydet,
    adAyarla(ad) { p.ad = (ad || 'Kaptan').trim().slice(0, 18) || 'Kaptan'; kaydet(); },
    altinEkle(n) { p.altin = Math.max(0, Math.round(p.altin + n)); kaydet(); },
    inciEkle(n) { p.inci = Math.max(0, Math.round(p.inci + n)); kaydet(); },
    xpEkle,
    gorevIlerlet() {},
    gorevOdulAl() { return false; },
    gemiAl, gemiSec, yelkenPaketiAl
  };
}

export function tersaneKur({ profil, env, bildir, sesSat, gemiDegisti, vitrinAc, ekonomiGuncelle, gemiPortreleri = {} }) {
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
      const kartlar = GEMI_MODELLERI.map(m => {
        const sahip = (v.sahipGemiler || ['salopa']).includes(m.id);
        const aktif = (v.gemiModeli || 'salopa') === m.id;
        const inciMi = m.para === 'inci';
        const yetiyor = inciMi ? v.inci >= m.fiyat : v.altin >= m.fiyat;
        const fiyatYazi = m.fiyat === 0 ? 'Başlangıç' : inciMi ? `${m.fiyat} İnci` : `${m.fiyat} Altın`;
        const durumRozet = aktif
          ? `<span class="gh-rozet aktif">✓ AKTİF GEMİ</span>`
          : sahip
          ? `<span class="gh-rozet sahip">✓ SAHİPSİN</span>`
          : `<span class="gh-rozet ${inciMi ? 'inci' : 'altin'}">${fiyatYazi}</span>`;
        const btnHtml = aktif
          ? `<button class="gh-btn aktif" disabled>✓ Şu An Denizde Kuşanılı</button>`
          : sahip
          ? `<button class="gh-btn kusan" data-gemisec="${m.id}">⚓ Bu Gemiyi Kuşan</button>`
          : `<button class="gh-btn ${inciMi ? 'inci' : 'altin'}" data-gemial="${m.id}" ${yetiyor ? '' : 'disabled'}>★ Satın Al (${fiyatYazi})</button>`;

        const canPct = Math.min(100, Math.round((m.maxHp / 275) * 100));
        const topPct = Math.min(100, Math.round((m.toplamKap / 25) * 100));
        const gucPct = Math.min(100, Math.round((((m.hasarC || 1) - 1) / .20) * 65 + ((m.menzilEk || 0) / 14) * 35 + 22));
        const hizPct = Math.min(100, Math.round(((m.hizEk || 0) / 10) * 55 + ((m.donusEk || 0) / 14) * 45 + 28));
        const imgUrl = gemiPortreleri[m.id] || '';
        const efsane = m.kaliteSinif >= 5;

        return `<div class="gemi-hero-kart${aktif ? ' aktif' : ''}${efsane ? ' efsane' : ''}" style="--renk:${m.renkKod}">
          <div class="gh-vitrin">
            ${imgUrl ? `<img src="${imgUrl}" alt="${m.ad}" draggable="false">` : ''}
            <div class="gh-vitrin-golge"></div>
            <span class="gh-sinif">${efsane ? '★ ' : ''}${m.sinif}</span>
            ${durumRozet}
            <div class="gh-baslik-alt">
              <b style="color:${m.renkKod}">${m.ad}</b>
              <small>Doğal Kahverengi Meşe Gövde · Boyut ×${m.olcek.toFixed(2)} · Sade Keten Yelkenle Teslim</small>
            </div>
          </div>
          <div class="gh-govde">
            <div class="gh-statlar">
              <div class="gh-stat">
                <div><span>Gövde Canı</span><b>${m.maxHp} HP</b></div>
                <div class="gh-bar"><div style="width:${canPct}%;background:linear-gradient(90deg,#28b574,#72ffb8)"></div></div>
              </div>
              <div class="gh-stat">
                <div><span>Top Kapasitesi</span><b>${m.toplamKap} Top (${m.solKap}+${m.sagKap}+${m.onKap})</b></div>
                <div class="gh-bar"><div style="width:${topPct}%;background:linear-gradient(90deg,#d89e2c,#ffe28a)"></div></div>
              </div>
              <div class="gh-stat">
                <div><span>Ateş Gücü &amp; Menzil</span><b>${m.hasarC > 1 ? `+%${Math.round((m.hasarC - 1) * 100)}` : 'Standart'}${m.menzilEk ? ` · +${m.menzilEk}m` : ''}</b></div>
                <div class="gh-bar"><div style="width:${gucPct}%;background:linear-gradient(90deg,#d95238,#ff9a68)"></div></div>
              </div>
              <div class="gh-stat">
                <div><span>Hız &amp; Manevra</span><b>+${m.hizEk || 0}% Hız · +${m.donusEk || 0}% Dönüş</b></div>
                <div class="gh-bar"><div style="width:${hizPct}%;background:linear-gradient(90deg,#3aa6dc,#8ceeff)"></div></div>
              </div>
            </div>
            ${m.dnaOzet ? `<div class="gh-arma">⚓ 3D Arma Mimarisi: <b>${m.dnaOzet}</b></div>` : ''}
            <div class="gh-aciklama">${m.aciklama}</div>
            ${btnHtml}
          </div>
        </div>`;
      }).join('');

      icerik.innerHTML = `
        <div class="ter-ust-not">
          <b>⚓ Tersane Gemi Vitrini</b> — Her gemi doğal <b>kahverengi meşe gövde</b> ve <b>sade yelkensiz donanımla</b> teslim edilir. Satın aldığın özel Float yelkenlerini Envanterden <b>[Z]</b> dilediğin gemiye takıp çıkarabilirsin.
        </div>
        <div class="gemi-vitrin-izgara">${kartlar}</div>`;

      icerik.querySelectorAll('[data-gemial]').forEach(b => b.addEventListener('click', () => {
        const sonuc = profil.gemiAl(b.dataset.gemial);
        if (!sonuc.ok) { bildir(sonuc.hata, '#ff7866'); return; }
        gemiDegisti?.(sonuc.model, false);
        sesSat?.();
        bildir(`Yeni Gemi Alındı & Kuşanıldı: ${sonuc.model.ad} (${sonuc.model.maxHp} Can · ${sonuc.model.toplamKap} Top)!`, sonuc.model.renkKod);
        ciz();
      }));
      icerik.querySelectorAll('[data-gemisec]').forEach(b => b.addEventListener('click', () => {
        if (!profil.gemiSec(b.dataset.gemisec)) return;
        const m = GEMI_MODELLERI.find(x => x.id === b.dataset.gemisec);
        if (m) gemiDegisti?.(m, false);
        sesSat?.();
        bildir(`Gemi değiştirildi: ${m?.ad} (${m?.toplamKap} Top Kapasitesi)`, m?.renkKod || '#ffd56b');
        ciz();
      }));
    } else if (sekme === 'yelken') {
      const sahipSet = new Set(v.sahipYelkenPaketleri || []);
      const paketSatirlar = OZEL_YELKEN_PAKETLERI.map(pkt => {
        const sahip = sahipSet.has(pkt.id);
        const yetiyor = v.inci >= pkt.fiyat;
        const imgUrl = YELKEN_GORSEL_URL[pkt.gorselId];
        return `<div class="ter-satir inci-kart" style="border-color:${sahip ? '#58d898' : pkt.renkKod}">
          <div class="ter-ikon kare-esya kalite-3" style="border-color:${pkt.renkKod}">
            <img src="${imgUrl}" alt="${pkt.ad}">
          </div>
          <div class="ter-bilgi">
            <b style="color:${pkt.renkKod};font-size:14px">★ ${pkt.ad} ${sahip ? '<span style="color:#6effb8;font-size:11px">· SAHİPSİN</span>' : ''}</b>
            <small>${pkt.aciklama}</small>
            <small style="color:#a8f0c0"><b>5 Float Kademesi Dahil (%4 · %22 · %44 · %68 · %92)</b> · Tüm Gemi Gövdelerine Takılır · Hız +%25 · Dönüş +%25</small>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0">
            <button class="ter-btn" data-paketbak="${pkt.id}">👁 5 Float Gör</button>
            ${sahip
              ? `<button class="ter-btn altin" data-paketbak="${pkt.id}">✓ Seç / Tak</button>`
              : `<button class="ter-btn inci" data-paketal="${pkt.id}" ${yetiyor ? '' : 'disabled'}>Al (${pkt.fiyat} İnci)</button>`}
          </div>
        </div>`;
      }).join('');
      icerik.innerHTML = `
        <div class="ter-ust-not"><b>★ Özel Float Yelken Paketleri</b> — Satın aldığın yelken paketinin <b>5 Float kademesi</b> Envanterindeki <b>[Z] Yelken</b> sekmesinde açılır ve mevcut gemine tek tıkla takılır.</div>
        <div class="ter-liste">${paketSatirlar}</div>`;

      icerik.querySelectorAll('[data-paketal]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.paketal;
        const sonuc = profil.yelkenPaketiAl(id);
        if (!sonuc.ok) { bildir(sonuc.hata, '#ff7866'); return; }
        sesSat?.();
        ekonomiGuncelle?.();
        env.paketTak?.(id, 0, false);
        bildir(`★ ${sonuc.paket.ad} alındı ve gemine takıldı!`, sonuc.paket.renkKod);
        ciz();
      }));
      icerik.querySelectorAll('[data-paketbak]').forEach(b => b.addEventListener('click', () => {
        vitrinAc?.(b.dataset.paketbak);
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
            <small>Hasar <b>${ornek.hasar}</b> · Dolum ${ornek.dolum}s · Menzil <b>${ornek.menzil}m</b> · İsabet %${ornek.isabet} · Kritik %${ornek.kritik} · ${gulleKural}</small>
          </div>
          <button class="ter-btn ${inciMi ? 'inci' : 'altin'}" data-topal="${s.sv}" ${yetiyor ? '' : 'disabled'}>Al (${fiyatYazi})</button>
        </div>`;
      }).join('');
      icerik.innerHTML = `
        <div class="ter-ust-not"><b>⚔ Savaş Topları</b> — Altın Top (50m menzil) ile başla, <b>İnci Top</b> (1.7× hasar, 95m tam menzil, %22.5 kritik) ile bordalarını güçlendir.</div>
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
