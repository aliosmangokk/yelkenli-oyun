// Kaptan Kartları — ARAYÜZ (yalnız HTML yapısı ve olaylar).
// Kurallar: shared/kaptanKartlari.js · Görünüm: tema.css · Görseller: varliklar.js
// Her bölüm bir kutuya (kap) çizilir ve durumu dışarıdan alır; değişince durumDegisti(durum) çağrılır.
// Oyuna bağlarken: durumDegisti içinde sunucuya mesaj gönder, sunucunun cevabıyla yeniden çiz.

import {
  kartBul, BASLANGIC_ORAN, YENIDEN_CEKIM_INCI, baslangicCekilisi, statYazi, gucHesapla,
  GEMI_YUVA, GEMI_S_SINIR, gemiYuvaDogrula, gemiKartStat,
  KAPTAN_ASAMALARI, ASAMA_MAX, KAPTAN_MAX_SEVIYE, KAPTAN_TAM_GUC, kaptanStat, kaptanBosPuan,
  KAZAN_TABLO, KAZAN_GARANTI, KAZAN_INCI, kazanKaristir
} from '../../../shared/kaptanKartlari.js';
import { KART_IKON, KAPTAN_ASAMA_IKON, INCI_IKON, GEMI_GORSEL, GEMI_AD } from './varliklar.js';

const sira = 'SABC';
const KAD_RENK = { S: 'var(--S1)', A: 'var(--A1)', B: 'var(--B1)', C: 'var(--C1)' };
const sayi = n => n.toLocaleString('tr-TR');

export function kartHTML(c, { mini = false, sinif = '' } = {}) {
  return `<div class="kk-kart ${c.k} ${mini ? 'mini' : ''} ${sinif}" data-id="${c.id}">
    <div class="kk-k-ust"><img class="kk-k-ikon" src="${KART_IKON[c.ik]}" alt="">
      <div><span class="kk-k-kad">${c.k} KADEME</span><div class="kk-k-ad">${c.ad}</div></div></div>
    <div class="kk-k-soz">${c.soz}</div>
    <div class="kk-k-stat">▲ ${statYazi(c.stat)}</div></div>`;
}
const pencere = (baslik, aciklama, govde) => `<div class="kk-pencere"><div class="kk-pencere-ic">
  <h2 class="kk-baslik">${baslik}</h2><p class="kk-aciklama">${aciklama}</p>${govde}</div></div>`;

// ───────────────────────────────────────── 1) Başlangıç çekilişi
// durum: { ucretsizHak: bool, inci, kartlar: [id] }   onMuhurle(id)
export function baslangicCiz(kap, durum, { durumDegisti = () => {}, onMuhurle = () => {} } = {}) {
  let secili = null;
  if (!durum.kartlar?.length) durum.kartlar = baslangicCekilisi().map(c => c.id);
  kap.innerHTML = pencere('Başlangıç Çekilişi',
    'Rastgele 6 özellik kartı açılır, kaptan <b>yalnız birini</b> seçer. Seçilen kart geminin ilk taş yuvasına mühürlenir.',
    `<div class="kk-bas">
      <div class="kk-bas-portre"><div class="kk-serit" style="font-size:16px">Amiral Rodrigo</div></div>
      <div>
        <div class="kk-kutu kk-rodrigo"><b>AMİRAL RODRİGO</b>Denizin sana altı yol gösterdi kaptan. Yalnız birini seçebilirsin; kalanlar dalgaya karışır.</div>
        <div class="kk-kart-grid" data-r="grid"></div>
        <div class="kk-oran">${sira.split('').map(k => `<span style="background:${KAD_RENK[k]}">${k} %${BASLANGIC_ORAN[k]}</span>`).join('')}</div>
        <div class="kk-btnlar">
          <button class="kk-btn-celik" data-r="yeniden" style="width:auto;flex:1"></button>
          <button class="kk-btn-altin" data-r="muhurle" disabled>Mühürle</button>
        </div>
      </div></div>`);
  const $ = r => kap.querySelector(`[data-r="${r}"]`);
  const grid = $('grid');
  const ciz = efekt => {
    const liste = durum.kartlar.map(kartBul).sort((a, b) => sira.indexOf(a.k) - sira.indexOf(b.k));
    grid.innerHTML = liste.map(c => kartHTML(c)).join('');
    grid.querySelectorAll('.kk-kart').forEach((k, i) => {
      if (efekt) k.style.animationDelay = (i * 0.08) + 's';
      k.onclick = () => { secili = k.dataset.id; grid.querySelectorAll('.kk-kart').forEach(x => x.classList.toggle('secili', x === k)); $('muhurle').disabled = false; };
    });
    if (efekt) {
      grid.classList.add('giriyor'); grid.insertAdjacentHTML('beforeend', '<div class="kk-parilti"></div>');
      setTimeout(() => { grid.classList.remove('giriyor'); grid.querySelector('.kk-parilti')?.remove(); }, 1600);
    }
    $('yeniden').textContent = durum.ucretsizHak ? '↻ Yeniden Çek (Ücretsiz)' : `↻ Yeniden Çek (${sayi(YENIDEN_CEKIM_INCI)} İnci)`;
    $('muhurle').disabled = !secili;
  };
  $('yeniden').onclick = () => {
    if (!durum.ucretsizHak) { if (durum.inci < YENIDEN_CEKIM_INCI) return alert('İnci yetmiyor.'); durum.inci -= YENIDEN_CEKIM_INCI; }
    durum.ucretsizHak = false; secili = null; $('yeniden').disabled = true;
    grid.classList.add('cikiyor');
    setTimeout(() => {
      grid.classList.remove('cikiyor'); durum.kartlar = baslangicCekilisi().map(c => c.id);
      ciz(true); $('yeniden').disabled = false; durumDegisti(durum);
    }, 450);
  };
  $('muhurle').onclick = () => secili && onMuhurle(secili);
  ciz(false);
}

// ───────────────────────────────────────── 2) Gemi profili (taş yuvaları)
// durum: { sinif: 'korvet'|'kalyon'|'elit', yuvalar: [id|null ×4], deste: [id] }
export function gemiProfiliCiz(kap, durum, { durumDegisti = () => {} } = {}) {
  let secili = null;
  kap.innerHTML = pencere('Gemi Profili · Özellik Taşları',
    `Kartlar gemiye takılır; yuva sayısı gemi sınıfına bağlıdır. Desteden bir karta, sonra boş bir yuvaya tıkla. Yuvada sağ tık: çıkar.
     <b>Kural:</b> aynı kart bir gemide 1 kez · bir gemide en fazla ${GEMI_S_SINIR} S kartı.`,
    `<div class="kk-gp">
      <div>
        <div class="kk-gp-gemi"><img data-r="gorsel" alt=""><div class="kk-gp-ad" data-r="ad"></div><div class="kk-gp-alt" data-r="alt"></div></div>
        <div class="kk-gemi-sec" data-r="sec">${['korvet', 'kalyon', 'elit'].map(s => `<button class="kk-btn-celik" data-s="${s}" style="border-width:0 22px;border-image-width:0 22px">${GEMI_AD[s].split(' ').pop()} · ${GEMI_YUVA[s]}</button>`).join('')}</div>
        <div class="kk-soketler" data-r="soket"></div>
        <div class="kk-kutu" data-r="toplam"></div>
      </div>
      <div><h3 class="kk-deste-bas">Kart Destesi <small>· ${'karta tıkla, sonra yuvaya'}</small></h3><div class="kk-deste" data-r="deste"></div></div>
    </div>`);
  const $ = r => kap.querySelector(`[data-r="${r}"]`);
  const ciz = () => {
    const n = GEMI_YUVA[durum.sinif];
    for (let i = n; i < 4; i++) durum.yuvalar[i] = null;
    $('gorsel').src = GEMI_GORSEL[durum.sinif];
    $('ad').textContent = GEMI_AD[durum.sinif];
    $('alt').textContent = `${n} özellik taşı yuvası`;
    $('sec').querySelectorAll('button').forEach(b => b.classList.toggle('aktif', b.dataset.s === durum.sinif));
    $('soket').innerHTML = [0, 1, 2, 3].map(i => {
      if (i >= n) return `<div class="kk-soket kk-cerceve kilit"><span class="no">${i + 1}</span>🔒<br>${i === 1 ? 'Kalyon ve üstü' : 'Elit gemi'}</div>`;
      const c = kartBul(durum.yuvalar[i]);
      if (!c) return `<div class="kk-soket kk-cerceve bos" data-i="${i}"><span class="no">${i + 1}</span><span class="arti">+</span>Boş yuva</div>`;
      return `<div class="kk-soket kk-cerceve dolu ${c.k}" data-i="${i}"><span class="no">${i + 1}</span><img src="${KART_IKON[c.ik]}" alt="">
        <span class="kad">${c.k}</span><span class="ad">${c.ad}</span><span class="st">▲ ${statYazi(c.stat)}</span></div>`;
    }).join('');
    $('soket').querySelectorAll('[data-i]').forEach(el => {
      const i = +el.dataset.i;
      el.onclick = () => {
        if (!secili) return;
        const dene = [...durum.yuvalar]; dene[i] = secili;
        const d = gemiYuvaDogrula(durum.sinif, dene);
        if (!d.tamam) return alert(d.hata);
        durum.yuvalar = dene; secili = null; ciz(); durumDegisti(durum);
      };
      el.oncontextmenu = e => { e.preventDefault(); durum.yuvalar[i] = null; ciz(); durumDegisti(durum); };
    });
    const takili = durum.yuvalar.slice(0, n);
    $('deste').innerHTML = durum.deste.map(id => kartHTML(kartBul(id), { mini: true,
      sinif: (takili.includes(id) ? 'kullanildi ' : '') + (id === secili ? 'secili' : '') })).join('');
    $('deste').querySelectorAll('.kk-kart').forEach(k => k.onclick = () => { secili = k.dataset.id; ciz(); });
    const st = gemiKartStat(durum.sinif, durum.yuvalar);
    $('toplam').innerHTML = Object.keys(st).length
      ? `<b>Toplam:</b> ${statYazi(st)}<br><b>Güç:</b> +%${gucHesapla(st)}` : '<span class="kk-uyari">Henüz takılı kart yok.</span>';
  };
  $('sec').querySelectorAll('button').forEach(b => b.onclick = () => { durum.sinif = b.dataset.s; ciz(); durumDegisti(durum); });
  ciz();
}

// ───────────────────────────────────────── 3) Kaptan geliştirme
// Görünüm: Flow 8K sahnesi (tema.css 6. bölüm). Karta tıkla → seçilir (altın kart); GELİŞTİR → seçili aşamaya 1 puan.
// durum: { seviye: 1..50, dagilim: [9 sayı], secili?: 0..8, ad?: 'Kaptan adı' }
const KG_KOL = [782, 1350, 1918], KG_SAT = [363, 700, 1037];          // sahne görselindeki kart yerleri (px, 2576×1449)
export function kaptanGelistirmeCiz(kap, durum, { durumDegisti = () => {}, onizleme = false } = {}) {
  if (durum.secili == null) durum.secili = 0;
  kap.innerHTML = `<div class="kk-kg">
      <div class="kk-kg-isim" data-r="isim"></div>
      <div class="kk-kg-durum" data-r="durum"></div>
      <div class="kk-kg-bilgi"><img src="${INCI_IKON}" alt=""><span data-r="bilgi"></span></div>
      <button class="kk-kg-btn gelistir" data-r="gelistir">GELİŞTİR · 1 PUAN</button>
      <button class="kk-kg-btn sifirla" data-r="sifirla">SIFIRLA</button>
      ${KAPTAN_ASAMALARI.map((a, i) => `<div class="kk-kgk" data-a="${i}"
        style="--x:${(KG_KOL[i % 3] / 25.76).toFixed(3)}%;--y:${(KG_SAT[(i / 3) | 0] / 14.49).toFixed(3)}%">
        <div class="altin"></div><img class="ik" src="${KAPTAN_ASAMA_IKON[i]}" alt="">
        <div class="yazi"><span class="no"></span><span class="ad">${a.ad}</span><span class="st"></span></div>
        <div class="alt"></div></div>`).join('')}
    </div>
    ${onizleme ? `<div class="kk-kg-alt">Önizleme:<button data-r="seviye">Seviye Atla · +1</button><button data-r="sv50">Sv.${KAPTAN_MAX_SEVIYE} yap</button><button data-r="sv1">Sv.1'e dön</button>
      <span>Her seviye 1 puan · aşama başı en fazla ${ASAMA_MAX} · ${KAPTAN_MAX_SEVIYE} puan = +%${KAPTAN_TAM_GUC} güç · değerler taslak</span></div>` : ''}`;
  const $ = r => kap.querySelector(`[data-r="${r}"]`);
  const kartlar = [...kap.querySelectorAll('.kk-kgk')];
  const ciz = sonBasilan => {
    const bos = kaptanBosPuan(durum.seviye, durum.dagilim);
    kartlar.forEach((el, i) => {
      const a = KAPTAN_ASAMALARI[i], sv = durum.dagilim[i];
      el.classList.toggle('secili', i === durum.secili);
      el.classList.toggle('dolu', sv >= ASAMA_MAX);
      el.classList.toggle('bas', i === sonBasilan);
      el.querySelector('.no').textContent = `${sv}. SEVİYE`;
      el.querySelector('.st').textContent = '▲ ' + statYazi({ [a.alan]: a.puanBasi * Math.max(sv, 1) }) + (sv ? '' : ' / puan');
      el.querySelector('.alt').innerHTML = Array.from({ length: ASAMA_MAX }, (_, j) => `<img src="${INCI_IKON}" class="${j < sv ? 'd' : ''}" alt="">`).join('')
        + `<b>${sv} / ${ASAMA_MAX}</b>`;
    });
    if (sonBasilan != null) setTimeout(() => kartlar[sonBasilan].classList.remove('bas'), 460);
    const en = durum.dagilim.reduce((m, v, i) => (v ? i : m), -1);
    $('isim').textContent = durum.ad || (en >= 0 ? KAPTAN_ASAMALARI[en].ad : 'Acemi Kaptan');
    const st = kaptanStat(durum.dagilim), guc = gucHesapla(st);
    $('durum').innerHTML = Object.keys(st).length
      ? `<span class="guc">Güç +%${guc} / %${KAPTAN_TAM_GUC}</span><span class="st" title="${statYazi(st)}">${statYazi(st)}</span>`
      : '<span class="bos">Henüz aşama yok.</span>';
    $('bilgi').innerHTML = `Sv.<b>${durum.seviye}</b> · Puan: <b>${bos}</b>`;
    $('gelistir').disabled = !bos || durum.dagilim[durum.secili] >= ASAMA_MAX;
    $('sifirla').disabled = !durum.dagilim.some(Boolean);
  };
  const bas = () => {
    const i = durum.secili;
    if (!kaptanBosPuan(durum.seviye, durum.dagilim) || durum.dagilim[i] >= ASAMA_MAX) return;
    durum.dagilim[i]++; ciz(i); durumDegisti(durum);
  };
  kartlar.forEach((el, i) => {
    el.onclick = () => { durum.secili = i; ciz(); durumDegisti(durum); };
    el.ondblclick = bas;
  });
  $('gelistir').onclick = bas;
  $('sifirla').onclick = () => { durum.dagilim.fill(0); ciz(); durumDegisti(durum); };
  if (onizleme) {
    const sv = n => { durum.seviye = n; if (n === 1) durum.dagilim.fill(0); ciz(); durumDegisti(durum); };
    $('seviye').onclick = () => durum.seviye < KAPTAN_MAX_SEVIYE && sv(durum.seviye + 1);
    $('sv50').onclick = () => sv(KAPTAN_MAX_SEVIYE);
    $('sv1').onclick = () => sv(1);
  }
  ciz();
}

// ───────────────────────────────────────── 4) Kazan
// durum: { anahtar, inci, sayac, gecmis: [t] }   onOdul({t, kart})
export function kazanCiz(kap, durum, { durumDegisti = () => {}, onOdul = () => {} } = {}) {
  const ODUL_AD = { S: 'S Kart', A: 'A Kart', B: 'B Kart', C: 'C Kart', toz: 'Mühür Tozu', altin: 'Altın' };
  const ODUL_RENK = { ...KAD_RENK, toz: '#9be0c9', altin: '#e6c95a' };
  kap.innerHTML = pencere('Kara Bakır Kazanı <small style="font-size:14px">(ad geçici)</small>',
    `Düşük ihtimalle özellik kartı, çoğunlukla Mühür Tozu ve altın verir. Her karıştırma 1 Kazan Anahtarı ister ya da ${KAZAN_INCI} İnci.`,
    `<div class="kk-kazan">
      <div>
        <div class="kk-kazan-sahne kk-cerceve" data-r="sahne">
          <svg class="kk-kazan-svg" width="250" height="190" viewBox="0 0 250 190"><defs>
            <radialGradient id="kkIc" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#b8ff7a"/><stop offset=".55" stop-color="#3f8f2c"/><stop offset="1" stop-color="#143510"/></radialGradient>
            <linearGradient id="kkDis" x1="0" x2="1"><stop offset="0" stop-color="#1a1410"/><stop offset=".35" stop-color="#5a4128"/><stop offset=".6" stop-color="#2c2016"/><stop offset="1" stop-color="#0d0a07"/></linearGradient></defs>
            <ellipse cx="125" cy="182" rx="95" ry="8" fill="#000" opacity=".6"/>
            <path d="M58 172 L46 186 M192 172 L204 186 M125 176 L125 188" stroke="#2a1e14" stroke-width="7" stroke-linecap="round"/>
            <path d="M28 62 Q22 150 125 176 Q228 150 222 62 Z" fill="url(#kkDis)" stroke="#0a0705" stroke-width="3"/>
            <ellipse cx="125" cy="62" rx="100" ry="22" fill="#20170f" stroke="#8a6c3c" stroke-width="4"/>
            <ellipse cx="125" cy="64" rx="88" ry="16" fill="url(#kkIc)"/></svg>
          <div data-r="kabarcik"></div><div class="kk-sonuc" data-r="sonuc"></div>
        </div>
        <div class="kk-btnlar"><button class="kk-btn-altin" data-r="bir">Kazanı Karıştır</button><button class="kk-btn-celik" data-r="on" style="width:112px">×10</button></div>
        <div class="kk-kutu kk-puan"><span>Anahtar: <b data-r="anahtar"></b></span><span>İnci: <b data-r="inci"></b></span></div>
      </div>
      <div>
        <table class="kk-tablo">${KAZAN_TABLO.map(o => `<tr><td><span class="kk-etiket" style="background:${ODUL_RENK[o.t]}"></span>${ODUL_AD[o.t]}${o.miktar ? ' ×' + sayi(o.miktar) : ''}</td><td>%${o.p}</td></tr>`).join('')}</table>
        <div class="kk-kutu kk-sayac">Garanti sayacı: <b data-r="sayac"></b> — ${KAZAN_GARANTI} karıştırmada A veya S gelmezse ${KAZAN_GARANTI}. karıştırma A+ olur.<div class="bar"><i data-r="sayacbar"></i></div></div>
        <div class="kk-gecmis" data-r="gecmis"></div>
      </div>
    </div>`);
  const $ = r => kap.querySelector(`[data-r="${r}"]`);
  for (let i = 0; i < 14; i++) {
    const b = document.createElement('div'), s = 6 + Math.random() * 12; b.className = 'kk-kabarcik';
    Object.assign(b.style, { width: s + 'px', height: s + 'px', left: (36 + Math.random() * 28) + '%', bottom: '110px', animationDuration: (1.8 + Math.random() * 2) + 's', animationDelay: (-Math.random() * 3) + 's' });
    $('kabarcik').appendChild(b);
  }
  const guncelle = () => {
    $('anahtar').textContent = durum.anahtar; $('inci').textContent = sayi(durum.inci);
    $('sayac').textContent = `${durum.sayac} / ${KAZAN_GARANTI}`; $('sayacbar').style.width = (durum.sayac / KAZAN_GARANTI * 100) + '%';
    $('gecmis').innerHTML = durum.gecmis.slice(0, 24).map(t => `<span style="background:${ODUL_RENK[t]}">${ODUL_AD[t]}</span>`).join('');
  };
  const odulHTML = o => o.kart ? kartHTML(o.kart)
    : `<div class="kk-kart C" style="--k1:${ODUL_RENK[o.t]}"><div class="kk-k-ad" style="text-align:center;padding:14px 0">${o.t === 'toz' ? 'Mühür Tozu ×10' : '1.500 Altın'}</div></div>`;
  const karistir = adet => {
    let en = null;
    for (let i = 0; i < adet; i++) {
      if (durum.anahtar > 0) durum.anahtar--; else if (durum.inci >= KAZAN_INCI) durum.inci -= KAZAN_INCI; else { alert('Anahtar veya İnci yetmiyor.'); break; }
      const o = kazanKaristir(durum.sayac); durum.sayac = o.sayac; durum.gecmis.unshift(o.t); onOdul(o);
      const deger = t => 'SABCtozaltin'.indexOf(t);
      if (!en || deger(o.t) < deger(en.t)) en = o;
    }
    if (!en) return;
    $('sonuc').classList.remove('goster'); $('sahne').classList.add('kayniyor');
    setTimeout(() => { $('sahne').classList.remove('kayniyor'); $('sonuc').innerHTML = odulHTML(en); $('sonuc').classList.add('goster'); guncelle(); durumDegisti(durum); }, 900);
  };
  $('bir').onclick = () => karistir(1);
  $('on').onclick = () => karistir(10);
  guncelle();
}
