import { seviyeGerek, rutbeAdi } from '../../shared/sim.js';
import { esyaDegeri, esyaIkonSVG, floatKademe, yelkenOlustur, topOlustur, zipkinOlustur } from './envanter.js';

// Faz 1 & Faz 3: Liman Tersanesi (Satış & Mühimmat İkmali), 5'li Float Trade-Up, Kontrat Görevleri, Oyuncu Pazarı ve Liderlik Tablosu.
const PROFIL_ANAHTAR = 'yelkenli_profil_v1';

const GOREV_HAVUZU = [
  { id: 'korsan3', tip: 'korsan', ad: 'Korsan Temizliği', aciklama: '3 Korsan gemisi batır', hedef: 3, altin: 180, inci: 1, xp: 120 },
  { id: 'kraken1', tip: 'kraken', ad: 'Kraken Avcısı', aciklama: 'Zıpkın ile 1 Derin Deniz Krakeni avla', hedef: 1, altin: 260, inci: 3, xp: 180 },
  { id: 'boss1',   tip: 'boss',   ad: 'Amiral Kellesi', aciklama: 'Dev Amiral Kalyonunu (Boss) batır', hedef: 1, altin: 450, inci: 6, xp: 300 },
  { id: 'tuccar2', tip: 'tuccar', ad: 'Tüccar Baskını', aciklama: '2 Tüccar Şalopasını yağmala', hedef: 2, altin: 170, inci: 1, xp: 110 },
  { id: 'sandik4', tip: 'sandik', ad: 'Hazine Toplayıcı', aciklama: 'Denizden 4 ganimet sandığı topla', hedef: 4, altin: 150, inci: 2, xp: 100 }
];

const VARSAYILAN_PAZAR = [
  { id: 'yerel_1', saticiId: 'npc', saticiAd: 'Kaptan Barbaros', fiyat: 290, esya: yelkenOlustur('zumrut', .03, 511) },
  { id: 'yerel_2', saticiId: 'npc', saticiAd: 'Kızıl Tersane', fiyat: 210, esya: yelkenOlustur('kizil', .08, 742) },
  { id: 'yerel_3', saticiId: 'npc', saticiAd: 'Kraliyet Demirhanesi', fiyat: 420, esya: topOlustur('altin32') },
  { id: 'yerel_4', saticiId: 'npc', saticiAd: 'Kraken Avcıları', fiyat: 310, esya: zipkinOlustur('kraken_z') }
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
    altin: 250,
    inci: 2,
    seviye: 1,
    xp: 0,
    batirilan: 0,
    cephane: { zincir: 24, alev: 18, fici: 5 },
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
      p.inci += 1;
      atladi = true;
    }
    kaydet();
    if (atladi) {
      sesSeviye?.();
      bildir?.(`SEVİYE ATLADIN! Sv.${p.seviye} · ${rutbeAdi(p.seviye)} (+${100 * p.seviye} Altın, +1 İnci)`, '#72ffb8');
    }
  }

  function gorevIlerlet(tip, adet = 1) {
    let degisti = false;
    for (const g of p.gorevler) {
      if (g.tip === tip && g.ilerleme < g.hedef) {
        g.ilerleme = Math.min(g.hedef, g.ilerleme + adet);
        degisti = true;
        if (g.ilerleme === g.hedef) bildir?.(`Görev Tamamlandı: ${g.ad} — Liman Tersanesinden [F] ödülünü al!`, '#ffd56b');
      }
    }
    if (degisti) kaydet();
  }

  function gorevOdulAl(idx) {
    const g = p.gorevler[idx];
    if (!g || g.ilerleme < g.hedef) return false;
    p.altin += g.altin;
    p.inci += g.inci;
    xpEkle(g.xp);
    // Aynı görev yerine havuzdan farklı bir yeni görev koy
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
    xpEkle,
    gorevIlerlet,
    gorevOdulAl
  };
}

export function tersaneKur({ profil, env, ag, bildir, sesSat, limandaMi }) {
  const modal = document.getElementById('tersane-panel');
  const icerik = document.getElementById('ter-icerik');
  const kapatBtn = document.getElementById('ter-kapat');
  const bakiyeEl = document.getElementById('ter-bakiye');
  const sekmeler = [...document.querySelectorAll('#ter-sekmeler button')];
  let acik = false, sekme = 'tersane';
  let tradeSecim = [];
  let pazarIlanlar = [...VARSAYILAN_PAZAR];
  let sunucuLiderlik = [];

  function bakiyeCiz() {
    const v = profil.veri;
    if (bakiyeEl) bakiyeEl.innerHTML = `<span>Altın <b>${v.altin}</b></span><span>İnci <b>${v.inci}</b></span><span>Sv.${v.seviye} <b>${rutbeAdi(v.seviye)}</b></span>`;
  }

  function ciz() {
    bakiyeCiz();
    if (!icerik) return;
    const v = profil.veri;
    const kutular = env.kutular();

    if (sekme === 'tersane') {
      const esyaKartlar = kutular.map((e, i) => {
        if (!e) return '';
        const deger = esyaDegeri(e);
        const ek = e.tip === 'yelken' ? ` · %${Math.round(e.float * 100)}` : '';
        return `<div class="ter-satir">
          <div class="ter-ikon">${esyaIkonSVG(e)}</div>
          <div class="ter-bilgi"><b>${e.ad}${ek}</b><small>${e.tip.toUpperCase()}</small></div>
          <button class="ter-btn altin" data-sat="${i}">Sat (+${deger} Altın)</button>
        </div>`;
      }).filter(Boolean).join('') || '<div class="ter-bos">Çantada satılacak eşya yok.</div>';

      icerik.innerHTML = `
        <div class="ter-iki">
          <div class="ter-kol">
            <div class="env-bolum-ad">Mühimmat &amp; İkmal</div>
            <div class="ter-satir">
              <div class="ter-bilgi"><b>Zincirli Gülle (×20)</b><small>Hedefi 5 sn %42 yavaşlatır · Stok: ${v.cephane.zincir}</small></div>
              <button class="ter-btn" data-al="zincir" data-adet="20" data-fiyat="45">45 Altın</button>
            </div>
            <div class="ter-satir">
              <div class="ter-bilgi"><b>Alevli Gülle (×20)</b><small>+%30 hasar + 4 sn yakma · Stok: ${v.cephane.alev}</small></div>
              <button class="ter-btn" data-al="alev" data-adet="20" data-fiyat="75">75 Altın</button>
            </div>
            <div class="ter-satir">
              <div class="ter-bilgi"><b>Barut Fıçısı / Mayın (×5)</b><small>Suya bırakılır, 54 alan hasarı · Stok: ${v.cephane.fici}</small></div>
              <button class="ter-btn" data-al="fici" data-adet="5" data-fiyat="60">60 Altın</button>
            </div>
          </div>
          <div class="ter-kol">
            <div class="env-bolum-ad">Çantadan Eşya Sat</div>
            <div class="ter-liste">${esyaKartlar}</div>
          </div>
        </div>`;

      icerik.querySelectorAll('[data-al]').forEach(b => b.addEventListener('click', () => {
        const tur = b.dataset.al, adet = Number(b.dataset.adet), fiyat = Number(b.dataset.fiyat);
        if (v.altin < fiyat) { bildir('Yeterli altının yok!', '#ff7866'); return; }
        profil.altinEkle(-fiyat);
        v.cephane[tur] = (v.cephane[tur] || 0) + adet;
        profil.kaydet(); sesSat?.();
        bildir(`+${adet} cephane alındı!`, '#72ffb8');
        ciz();
      }));
      icerik.querySelectorAll('[data-sat]').forEach(b => b.addEventListener('click', () => {
        const idx = Number(b.dataset.sat), e = env.esyaCikar(idx);
        if (!e) return;
        const kazan = esyaDegeri(e);
        profil.altinEkle(kazan); sesSat?.();
        bildir(`${e.ad} satıldı (+${kazan} Altın)`, '#ffd56b');
        ciz();
      }));
    } else if (sekme === 'tradeup') {
      tradeSecim = tradeSecim.filter(i => kutular[i] && kutular[i].tip === 'yelken');
      const yelkenler = kutular.map((e, i) => (e && e.tip === 'yelken' ? { e, i } : null)).filter(Boolean);
      const kartlar = yelkenler.map(({ e, i }) => {
        const sec = tradeSecim.includes(i), k = floatKademe(e.float);
        return `<div class="tu-kart${sec ? ' secili' : ''}" data-idx="${i}">
          <div class="ter-ikon">${esyaIkonSVG(e)}</div>
          <div class="ter-bilgi"><b style="color:${k.renk}">${e.ad}</b><small>Float %${k.yuzde} · ${k.ad}</small></div>
        </div>`;
      }).join('') || '<div class="ter-bos">Birleştirme için çantada en az 5 yelken gerekir.</div>';

      const ort = tradeSecim.length ? Math.round((tradeSecim.reduce((s, i) => s + (kutular[i]?.float ?? .5), 0) / tradeSecim.length) * 100) : 0;
      icerik.innerHTML = `
        <div class="ter-ust-bilgi">
          <span>5 yıpranmış yelkeni seç → <b>çok daha düşük Float'lu yepyeni 1 yelken</b> üret! (Seçili: <b>${tradeSecim.length} / 5</b>${tradeSecim.length ? ` · Ort: %${ort} → Tahmini: ~%${Math.max(1, Math.round(ort * .42))}` : ''})</span>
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
      icerik.innerHTML = `<div class="env-bolum-ad">Aktif Deniz Kontratları</div><div class="ter-liste">${kartlar}</div>`;
      icerik.querySelectorAll('[data-odul]').forEach(b => b.addEventListener('click', () => {
        if (profil.gorevOdulAl(Number(b.dataset.odul))) { sesSat?.(); ciz(); }
      }));
    } else if (sekme === 'pazar') {
      const ilanHtml = pazarIlanlar.map(il => {
        const ek = il.esya?.tip === 'yelken' ? ` · %${Math.round(il.esya.float * 100)}` : '';
        return `<div class="ter-satir">
          <div class="ter-ikon">${esyaIkonSVG(il.esya)}</div>
          <div class="ter-bilgi"><b>${il.esya.ad}${ek}</b><small>Satıcı: ${il.saticiAd}</small></div>
          <button class="ter-btn altin" data-pal="${il.id}" data-pf="${il.fiyat}">${il.fiyat} Altın · Al</button>
        </div>`;
      }).join('') || '<div class="ter-bos">Pazarda ilan yok.</div>';

      const benimEsya = kutular.map((e, i) => {
        if (!e) return '';
        const oneri = Math.round(esyaDegeri(e) * 1.45);
        return `<div class="ter-satir">
          <div class="ter-ikon">${esyaIkonSVG(e)}</div>
          <div class="ter-bilgi"><b>${e.ad}</b><small>Önerilen: ${oneri} Altın</small></div>
          <button class="ter-btn" data-pkoy="${i}" data-pf="${oneri}">Pazara Koy (${oneri})</button>
        </div>`;
      }).filter(Boolean).join('') || '<div class="ter-bos">Çantada pazara konacak eşya yok.</div>';

      icerik.innerHTML = `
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

      icerik.querySelectorAll('[data-pal]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.pal, fiyat = Number(b.dataset.pf);
        if (v.altin < fiyat) { bildir('Yeterli altının yok!', '#ff7866'); return; }
        if (ag.bagli) {
          profil.altinEkle(-fiyat);
          ag.pazarAl(id);
        } else {
          const idx = pazarIlanlar.findIndex(x => x.id === id);
          if (idx < 0) return;
          const il = pazarIlanlar[idx];
          if (env.esyaEkle(il.esya, false)) {
            profil.altinEkle(-fiyat);
            pazarIlanlar.splice(idx, 1);
            sesSat?.(); ciz();
          }
        }
      }));
      icerik.querySelectorAll('[data-pkoy]').forEach(b => b.addEventListener('click', () => {
        const idx = Number(b.dataset.pkoy), fiyat = Number(b.dataset.pf);
        const e = env.esyaCikar(idx);
        if (!e) return;
        if (ag.bagli) {
          ag.pazarEkle(e, fiyat);
          bildir(`${e.ad} canlı pazara kondu (${fiyat} Altın)!`, '#ffd56b');
        } else {
          pazarIlanlar.unshift({ id: 'ben_' + Date.now(), saticiId: 'ben', saticiAd: v.ad, fiyat, esya: e });
          bildir(`${e.ad} pazara kondu (${fiyat} Altın)!`, '#ffd56b');
        }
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
    if (hedefAcik && (sekme === 'tersane' || sekme === 'tradeup') && limandaMi && !limandaMi()) {
      // Liman dışındayken görev/pazar/liderlik her yerden açılır; tersane/tradeup için uyarı verip görevlere geçir
      sekme = 'gorevler';
      sekmeler.forEach(x => x.classList.toggle('aktif', x.dataset.sekme === sekme));
      bildir('Tersane & Yükseltme için limana yanaşmalısın — Görevler açıldı.');
    }
    acik = hedefAcik;
    modal?.classList.toggle('acik', acik);
    if (acik) ciz();
  }

  return {
    get acik() { return acik; },
    acKapa,
    ciz: () => { if (acik) ciz(); },
    pazarGuncelle(liste) { pazarIlanlar = liste && liste.length ? liste : [...VARSAYILAN_PAZAR]; if (acik && sekme === 'pazar') ciz(); },
    liderlikGuncelle(liste) { sunucuLiderlik = liste || []; if (acik && sekme === 'liderlik') ciz(); }
  };
}
