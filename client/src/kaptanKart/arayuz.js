// Kaptan Kartları — ARAYÜZ (Ana Oyun Teması: Oyma Demir & Antik Pirinç).
// Kurallar: shared/kaptanKartlari.js · Görünüm: tema.css · Görseller: varliklar.js
// Her bölüm bir kutuya (kap) çizilir ve durumu dışarıdan alır; değişince durumDegisti(durum) çağrılır.

import {
  kartBul, BASLANGIC_ORAN, YENIDEN_CEKIM_INCI, baslangicCekilisi, STAT_ETIKET, statYazi, statTopla, gucHesapla,
  GEMI_YUVA, GEMI_S_SINIR, gemiYuvaDogrula, gemiKartStat,
  KAPTAN_KATEGORILER, KAPTAN_ASAMALARI, ASAMA_MAX, ASAMA_PUAN_BEDEL, KAPTAN_MAX_SEVIYE,
  asamaDeger, asamaSonrakiArtis, asamaSonrakiBedel, kaptanPuan, kaptanHarcananPuan, kaptanStat, kaptanBosPuan,
  KAPTAN_MUHUR_TANIM, kaptanMuhurStat,
  KAZAN_TABLO, KAZAN_ODUL_BY_ID, KAZAN_INCI, kazanKaristir
} from '../../../shared/kaptanKartlari.js';
import { ozellikBul } from '../../../shared/ozellikler.js';
import {
  aileItibarTemizle, dostAileIdBul, aileCephaneciBonusu, korsanNamiUnvan,
  AILE_ITIBAR_ATESKES_ESIK, AILE_ITIBAR_DOST_ESIK
} from '../../../shared/aileler.js';
import { kartIkon, kartTur, KAPTAN_ASAMA_IKON, GEMI_GORSEL, GEMI_AD, KAPTAN_PORTRE } from './varliklar.js';
import { ALTIN_SVG, INCI_SVG, altinIkonHTML, inciIkonHTML, paraMetinHTML } from '../paraIkon.js';
import { kkSes } from './ses.js';
import topInciImg from '../assets/toplar/top_inci_sv3.webp';
import topAltinImg from '../assets/toplar/top_altin.webp';
import topDemirImg from '../assets/toplar/top_demir.webp';
import karGulleImg from '../assets/hud/kar.webp';
import demirGulleImg from '../assets/hud/demir.webp';
import barutImg from '../assets/barut.webp';
import mayinImg from '../assets/hud/mayin.webp';

const sira = 'SABC';
const KAD_RENK = { S: 'var(--S1)', A: 'var(--A1)', B: 'var(--B1)', C: 'var(--C1)' };
const sayi = n => n.toLocaleString('tr-TR');

function kartGorselHTML(c, sinif = 'ik') {
  const alan = c?.alan || (c?.stat && Object.keys(c.stat)[0]);
  if (alan === 'altinYuzde') return `<span class="${sinif} kk-para-ik altin" aria-hidden="true">${ALTIN_SVG}</span>`;
  if (alan === 'inciYuzde') return `<span class="${sinif} kk-para-ik inci" aria-hidden="true">${INCI_SVG}</span>`;
  return `<img class="${sinif}" src="${kartIkon(c)}" alt="">`;
}

export function kartHTML(c, { sinif = '' } = {}) {
  return `<div class="kk-kart ${c.k} ${sinif}" data-id="${c.id}" data-tur="${kartTur(c)}">
    <div class="kk-k-ust">
      ${kartGorselHTML(c, 'kk-k-ikon')}
      <div class="kk-k-bas">
        <div class="kk-k-ad">${c.ad}</div>
      </div>
      <span class="kk-madalya ${c.k}">${c.k}</span>
    </div>
    <div class="kk-k-soz">${c.soz}</div>
    <div class="kk-k-stat">▲ ${statYazi(c.stat)}</div>
  </div>`;
}

// ───────────────────────────────────────── 1) Başlangıç Çekilişi
// durum: { ucretsizHak: bool, inci, kartlar: [id] }   onMuhurle(id)
export function baslangicCiz(kap, durum, { durumDegisti = () => {}, onMuhurle = () => {}, onKapat = null } = {}) {
  let secili = null;
  if (!durum.kartlar?.length) durum.kartlar = baslangicCekilisi().map(c => c.id);
  const oranHTML = `<div class="kk-oran">${sira.split('').map(k => `<span style="background:${KAD_RENK[k]}">${k} %${BASLANGIC_ORAN[k]}</span>`).join('')}</div>`;
  kap.innerHTML = `<div class="kk-panel auto-h">
    <div class="kk-ust">
      <div class="kk-ust-sol"><b>Başlangıç Çekilişi</b><small>İlk Kaptan Mührü</small></div>
      <div class="kk-ust-sag">${oranHTML}${onKapat ? '<button type="button" class="kk-kapat-btn" data-r="kapat" aria-label="Kapat">✕</button>' : ''}</div>
    </div>
    <div class="kk-govde">
      <aside class="kk-sol">
        <div class="kk-vitrin portre">
          <span class="kk-v-etiket">Liman Reisi</span>
          <img class="kk-vitrin-img portre-kapla" src="/liman-portre/aurelia.webp" alt="Aurelia Marina">
          <div class="kk-v-ad">Aurelia Marina</div>
        </div>
        <div class="kk-kutu kk-rodrigo-soz">
          <b>AURELIA MARINA</b>
          Denizin sana altı yol gösterdi kaptan. Yalnız birini seçebilirsin; kalanlar dalgaya karışır. Seçtiğin, kaptanının ilk mührüne kazınır.
        </div>
        <div class="kk-kutu">
          <div class="kk-kutu-bas"><span>Mühür Kuralı</span><b>I / III</b></div>
          Seçtiğin yetenek <b>Kaptan Geliştirme</b> penceresindeki 1. Kaptan Mührüne kalıcı olarak işlenir.
        </div>
      </aside>
      <section class="kk-ana">
        <div class="kk-bolum"><b>Altı Kader Kartı</b><span>Birini seç ve mühürle</span></div>
        <div class="kk-kart-grid" data-r="grid"></div>
        <div class="kk-alt-bar">
          <div class="kk-alt-not" data-r="ipucu">Mühürlemek için yukarıdan bir özellik kartı seç.</div>
          <div class="kk-alt-btnlar">
            <button type="button" class="kk-btn demir" data-r="yeniden"></button>
            <button type="button" class="kk-btn altin" data-r="muhurle" disabled>MÜHÜRLE</button>
          </div>
        </div>
      </section>
    </div>
  </div>`;
  const $ = r => kap.querySelector(`[data-r="${r}"]`);
  const grid = $('grid');
  if (onKapat) $('kapat')?.addEventListener('click', onKapat);
  const ciz = efekt => {
    const liste = durum.kartlar.map(kartBul).sort((a, b) => sira.indexOf(a.k) - sira.indexOf(b.k));
    grid.innerHTML = liste.map(c => kartHTML(c)).join('');
    grid.querySelectorAll('.kk-kart').forEach((k, i) => {
      if (efekt) k.style.animationDelay = (i * 0.06) + 's';
      k.onclick = () => {
        secili = k.dataset.id;
        kkSes.sec();
        grid.querySelectorAll('.kk-kart').forEach(x => x.classList.toggle('secili', x === k));
        $('muhurle').disabled = false;
        const c = kartBul(secili);
        if (c) $('ipucu').innerHTML = `Seçili: <b>${c.ad}</b> (${statYazi(c.stat)})`;
      };
    });
    if (efekt) {
      grid.classList.add('giriyor');
      setTimeout(() => grid.classList.remove('giriyor'), 900);
    }
    $('yeniden').innerHTML = durum.ucretsizHak
      ? '↻ YENİDEN ÇEK (ÜCRETSİZ)'
      : `↻ YENİDEN ÇEK · ${paraMetinHTML(YENIDEN_CEKIM_INCI, 'inci', { boyut: 15 })}`;
    $('muhurle').disabled = !secili;
  };
  $('yeniden').onclick = () => {
    if (!durum.ucretsizHak) {
      if (durum.inci < YENIDEN_CEKIM_INCI) return alert('İnci yetmiyor.');
      durum.inci -= YENIDEN_CEKIM_INCI;
    }
    kkSes.yeniden();
    durum.ucretsizHak = false; secili = null; $('yeniden').disabled = true;
    $('ipucu').textContent = 'Yeni kader kartları çekiliyor…';
    grid.classList.add('cikiyor');
    setTimeout(() => {
      grid.classList.remove('cikiyor');
      durum.kartlar = baslangicCekilisi().map(c => c.id);
      ciz(true);
      $('yeniden').disabled = false;
      $('ipucu').textContent = 'Mühürlemek için yukarıdan bir özellik kartı seç.';
      durumDegisti(durum);
    }, 420);
  };
  $('muhurle').onclick = () => { if (!secili) return; kkSes.muhurle(kartBul(secili)?.k); onMuhurle(secili); };
  ciz(false);
}

// ───────────────────────────────────────── 2) Gemi Profili (Gemim [Z] içinde gömülü veya tekil pencere)
// durum: { sinif: 'korvet'|'kalyon'|'elit'|'koleksiyon', yuvalar: [id|null ×4], deste: [id] }
export function gemiProfiliCiz(kap, durum, { durumDegisti = () => {}, gomulu = false, onKapat = null, onKazanAc = null } = {}) {
  let secili = null;
  const sinifSecHTML = !gomulu
    ? `<div class="kk-gp-siniflar" data-r="sec">${[['korvet', 'Korvet'], ['kalyon', 'Kalyon'], ['elit', 'Elit']].map(([s, ad]) => `<button type="button" class="kk-gp-sinif" data-s="${s}">${ad} · ${GEMI_YUVA[s]}</button>`).join('')}</div>`
    : '';
  const govdeHTML = `<div class="kk-govde ${gomulu ? 'gomulu' : ''}">
    <aside class="kk-sol">
      <div class="kk-vitrin">
        <span class="kk-v-etiket" data-r="sinifEtiket"></span>
        <img class="kk-vitrin-img gemi-sig" data-r="gorsel" alt="">
        <div class="kk-v-ad" data-r="ad"></div>
      </div>
      <div class="kk-gp-stat-ikili" data-r="bilgi"></div>
      ${sinifSecHTML}
      <div class="kk-kutu" data-r="toplam"></div>
    </aside>
    <section class="kk-ana">
      <div class="kk-bolum"><b>Taş Yuvaları</b><span>Karta tıkla → yuvaya tıkla · Sağ tık: çıkar (en fazla ${GEMI_S_SINIR} S kartı)</span></div>
      <div class="kk-gp-soketler" data-r="soket"></div>
      <div class="kk-bolum"><b>Kart Destesi</b><span data-r="desteSayi">Çift tıkla: hızlı tak</span></div>
      <div class="kk-gp-deste" data-r="deste"></div>
      <div class="kk-alt-bar">
        <div class="kk-alt-not" data-r="ipucu"></div>
        <div class="kk-alt-btnlar">
          ${onKazanAc ? '<button type="button" class="kk-btn altin" data-r="kazan">🔥 KAZANDAN KART ÇEK</button>' : ''}
          <button type="button" class="kk-btn demir" data-r="temizle">YUVALARI TEMİZLE</button>
        </div>
      </div>
    </section>
  </div>`;
  kap.innerHTML = gomulu
    ? govdeHTML
    : `<div class="kk-panel">
        <div class="kk-ust">
          <div class="kk-ust-sol"><b>Gemi Profili</b><small>Taş Yuvaları &amp; Kart Destesi</small></div>
          <div class="kk-ust-sag">${onKapat ? '<button type="button" class="kk-kapat-btn" data-r="kapat" aria-label="Kapat">✕</button>' : ''}</div>
        </div>
        ${govdeHTML}
      </div>`;
  const $ = r => kap.querySelector(`[data-r="${r}"]`);
  if (onKapat) $('kapat')?.addEventListener('click', onKapat);
  if (onKazanAc) $('kazan')?.addEventListener('click', () => { kkSes.sec(); onKazanAc(); });
  const tak = (i, kartId) => {
    const dene = [...durum.yuvalar]; dene[i] = kartId;
    const d = gemiYuvaDogrula(durum.sinif, dene);
    if (!d.tamam) return alert(d.hata);
    kkSes.tak(kartBul(kartId)?.k);
    durum.yuvalar = dene; secili = null; ciz(); durumDegisti(durum);
  };
  const ciz = () => {
    const n = GEMI_YUVA[durum.sinif] || 1;
    for (let i = n; i < 4; i++) durum.yuvalar[i] = null;
    const takili = durum.yuvalar.slice(0, n);
    const sAdet = takili.filter(id => kartBul(id)?.k === 'S').length;
    const doluAdet = takili.filter(Boolean).length;
    $('gorsel').src = GEMI_GORSEL[durum.sinif] || GEMI_GORSEL.korvet;
    $('ad').textContent = GEMI_AD[durum.sinif] || GEMI_AD.korvet;
    $('sinifEtiket').textContent = `${n} Taş Yuvalı Gemi`;
    $('bilgi').innerHTML = `<div class="kk-gp-stat-kutu"><span>Yuva</span><b>${doluAdet}/${n}</b></div><div class="kk-gp-stat-kutu"><span>S Kartı</span><b>${sAdet}/${GEMI_S_SINIR}</b></div>`;
    $('sec')?.querySelectorAll('button').forEach(b => b.classList.toggle('aktif', b.dataset.s === durum.sinif));
    $('soket').innerHTML = [0, 1, 2, 3].map(i => {
      if (i >= n) return `<div class="kk-gps kilit"><span class="k-ik">🔒</span><span class="lbl">${i === 1 ? 'Kalyon ve üstü' : 'Elit Gemi'}</span></div>`;
      const c = kartBul(durum.yuvalar[i]);
      if (!c) return `<div class="kk-gps bos ${secili ? 'hedef' : ''}" data-i="${i}"><span class="arti">+</span><span class="lbl">${secili ? 'Tıkla & Tak' : 'Boş Yuva'}</span></div>`;
      return `<div class="kk-gps dolu ${c.k}" data-i="${i}" data-tur="${kartTur(c)}">
        <span class="kk-madalya ${c.k}">${c.k}</span>
        ${kartGorselHTML(c, 'ik')}
        <span class="ad">${c.ad}</span>
        <span class="st">▲ ${statYazi(c.stat)}</span>
        <button type="button" class="cikar" data-c="${i}" title="Çıkar">×</button>
      </div>`;
    }).join('');
    $('soket').querySelectorAll('[data-i]').forEach(el => {
      const i = +el.dataset.i;
      el.onclick = e => { if (e.target.closest('.cikar')) return; if (secili) tak(i, secili); };
      el.oncontextmenu = e => { e.preventDefault(); if (!durum.yuvalar[i]) return; kkSes.cikar(); durum.yuvalar[i] = null; ciz(); durumDegisti(durum); };
    });
    $('soket').querySelectorAll('.cikar').forEach(b => b.onclick = e => {
      e.stopPropagation(); kkSes.cikar(); durum.yuvalar[+b.dataset.c] = null; ciz(); durumDegisti(durum);
    });
    const siraliDeste = [...durum.deste].map(kartBul).filter(Boolean).sort((a, b) => sira.indexOf(a.k) - sira.indexOf(b.k));
    $('desteSayi').textContent = `${siraliDeste.length} kart · Çift tıkla: hızlı tak`;
    $('deste').innerHTML = siraliDeste.map(c => {
      const varMi = takili.includes(c.id);
      return `<div class="kk-gpd ${c.k} ${varMi ? 'kullanildi' : ''} ${c.id === secili ? 'secili' : ''}" data-id="${c.id}" data-tur="${kartTur(c)}">
        ${kartGorselHTML(c, 'ik')}
        <div class="bilgi">
          <div class="satir"><span class="kk-madalya sm ${c.k}">${c.k}</span>${varMi ? '<span class="tak">TAKILI</span>' : ''}</div>
          <div class="ad">${c.ad}</div>
          <div class="st">▲ ${statYazi(c.stat)}</div>
        </div>
      </div>`;
    }).join('');
    $('deste').querySelectorAll('.kk-gpd').forEach(k => {
      const id = k.dataset.id;
      k.onclick = () => { if (takili.includes(id)) return; kkSes.sec(); secili = secili === id ? null : id; ciz(); };
      k.ondblclick = () => {
        if (takili.includes(id)) return;
        const bosIdx = takili.findIndex(v => !v);
        if (bosIdx < 0) return alert('Boş yuva yok; bir yuvayı çıkarıp tekrar dene.');
        tak(bosIdx, id);
      };
    });
    const st = gemiKartStat(durum.sinif, durum.yuvalar);
    $('toplam').innerHTML = Object.keys(st).length
      ? `<div class="kk-kutu-bas"><span>Toplam Gemi Bonusu</span><b>Güç +%${gucHesapla(st)}</b></div><div class="kk-gp-toplam-st">${statYazi(st)}</div>`
      : `<div class="kk-kutu-bas"><span>Toplam Gemi Bonusu</span><b>Güç +%0</b></div><div class="kk-gp-toplam-bos">Henüz takılı özellik kartı yok. Aşağıdaki desteden bir karta çift tıkla.</div>`;
    $('temizle').disabled = !doluAdet;
    $('ipucu').innerHTML = secili
      ? `Seçili: <b>${kartBul(secili)?.ad}</b> — yukarıda parlayan boş yuvaya tıkla.`
      : 'Aynı kart 1 kez · Bir gemide en fazla 2 S kartı takılabilir.';
  };
  $('sec')?.querySelectorAll('button').forEach(b => b.onclick = () => { kkSes.sec(); durum.sinif = b.dataset.s; secili = null; ciz(); durumDegisti(durum); });
  $('temizle').onclick = () => { kkSes.cikar(); durum.yuvalar.fill(null); secili = null; ciz(); durumDegisti(durum); };
  ciz();
}

// ───────────────────────────────────────── 3) Kaptan Geliştirme & Profili
export function kaptanGelistirmeCiz(kap, durum, { durumDegisti = () => {}, onizleme = false, onKapat = null, onYeminSec = null, onYetenekAc = null, onSeyirAc = null } = {}) {
  const nAsama = KAPTAN_ASAMALARI.length;
  if (durum.secili == null || durum.secili < 0 || durum.secili >= nAsama) durum.secili = 0;
  durum.dagilim = Array.isArray(durum.dagilim) && durum.dagilim.length === nAsama
    ? durum.dagilim.map(v => Math.max(0, Math.min(ASAMA_MAX, v | 0)))
    : Array(nAsama).fill(0);
  if (kaptanHarcananPuan(durum.dagilim) > kaptanPuan(durum.seviye)) {
    durum.dagilim.fill(0);
  }

  const seciliYemin = ozellikBul((durum.ozellikSlotlari || [])[0]);
  const sicil = durum.sicil || { nam: 0, batirilan: 0, pvp: 0, sikke: 0 };
  const unvan = korsanNamiUnvan(sicil.nam || 0);
  const itibar = aileItibarTemizle(durum.aileItibar);
  const dostAile = dostAileIdBul(itibar);
  const cephane = aileCephaneciBonusu(itibar);

  const katHTML = KAPTAN_KATEGORILER.map(kat => {
    const ogeler = KAPTAN_ASAMALARI
      .map((a, i) => ({ a, i }))
      .filter(x => x.a.kat === kat.id);
    return `<div class="kk-kg-kat" data-tur="${kat.tur}">
      <div class="kk-kg-kat-bas"><b>${kat.ad}</b></div>
      <div class="kk-kg-grid-4">
        ${ogeler.map(({ a, i }) => `<div class="kk-kgk" data-a="${i}" data-tur="${kartTur(a)}">
          ${kartGorselHTML(a, 'ik')}
          <div class="sag">
            <div class="kg-ust"><div class="ad" title="${a.ad}">${a.ad}</div><span class="bedel"></span></div>
            <div class="st"></div>
            <div class="pips"></div>
          </div>
        </div>`).join('')}
      </div>
    </div>`;
  }).join('');

  const yeminKutuHTML = (() => {
    const satirlarHTML = seciliYemin?.satirlar?.length
      ? seciliYemin.satirlar.map(s => `<span style="color:${s.tip === 'eksi' ? '#ff9384' : '#89eba8'}">${s.ad} ${s.deger}</span>`).join(' · ')
      : (seciliYemin?.soz || '');
    const ic = seciliYemin
      ? `<div class="kk-yemin-satir">
          ${seciliYemin.logo ? `<img src="${seciliYemin.logo}" alt="">` : ''}
          <div class="kk-yemin-metin">
            <b>${seciliYemin.ad}${seciliYemin.rol ? ` <span style="color:#bcae94;font-weight:500">· ${seciliYemin.rol}</span>` : ''}</b>
            <small>${satirlarHTML}</small>
          </div>
        </div>`
      : `<div class="kk-yemin-satir" style="justify-content:space-between">
          <div class="kk-yemin-metin"><b>Yemin Seçilmedi</b><small>Denizci yolunu seç.</small></div>
          ${onYeminSec ? '<button type="button" class="kk-btn altin" data-r="yeminSecBtn" style="padding:5px 10px;font-size:10px">SEÇ</button>' : ''}
        </div>`;
    return `<div class="kk-kutu-bas"><span>Başlangıç Yemini</span><b>${seciliYemin ? '1/3' : '0/3'}</b></div>
      ${ic}
      <div class="kk-yemin-kilitler">
        <div class="kk-yemin-kilit">🔒 Yuva II · Harita 2</div>
        <div class="kk-yemin-kilit">🔒 Yuva III · Harita 3</div>
      </div>`;
  })();

  const itibarDurum = (val) => {
    const n = Number(val) || 0;
    if (n >= AILE_ITIBAR_DOST_ESIK) return { yazi: `Dost (+${n})`, renk: '#7ef0a6' };
    if (n <= -AILE_ITIBAR_ATESKES_ESIK) return { yazi: `Düşman (${n})`, renk: '#ff8a7a' };
    return { yazi: `Ateşkes (${n >= 0 ? '+' : ''}${n})`, renk: '#d6c8ad' };
  };
  const lD = itibarDurum(itibar.lotus);
  const kD = itibarDurum(itibar.kizilbas);
  const cephaneNot = dostAile
    ? `<div class="kk-itibar-durum">⚓ ${dostAile === 'lotus' ? 'Kara Lotus' : 'Kızıl Jaguar'} Kalesi Sığınak &amp; Cephaneci: ${statYazi(cephane)}</div>`
    : `<div class="kk-itibar-durum uyari">±${AILE_ITIBAR_ATESKES_ESIK} itibara kadar ateşkes · +${sayi(AILE_ITIBAR_DOST_ESIK)}'de Dost Kale açılır.</div>`;

  const sicilKutuHTML = `<div class="kk-kutu-bas"><span>Kaptan Sicili</span><b>${unvan}</b></div>
    <div class="kk-sicil-grid">
      <div class="kk-sicil-hucre"><span>Nam</span><b>${sayi(sicil.nam || 0)}</b></div>
      <div class="kk-sicil-hucre"><span>Batırılan</span><b>${sayi(sicil.batirilan || 0)}</b></div>
      <div class="kk-sicil-hucre"><span>PvP Zafer</span><b>${sayi(sicil.pvp || 0)}</b></div>
      <div class="kk-sicil-hucre"><span>Sikke</span><b>${sayi(sicil.sikke || 0)}</b></div>
    </div>
    <div class="kk-itibar-kutu">
      <div class="kk-itibar-satir"><span>🪷 Kara Lotus</span><b style="color:${lD.renk}">${lD.yazi}</b></div>
      <div class="kk-itibar-satir"><span>⚔️ Kızıl Jaguar</span><b style="color:${kD.renk}">${kD.yazi}</b></div>
      ${cephaneNot}
    </div>`;

  kap.innerHTML = `<div class="kk-panel kk-panel-genis">
    <div class="kk-ust">
      <div class="kk-ust-sol">
        <b>Kaptan</b>
        ${(onYetenekAc || onSeyirAc) ? `<div class="kaptan-birlesik-sekmeler" role="tablist" aria-label="Kaptan Sekmeleri">
          <button type="button" class="kbs-btn aktif" role="tab" aria-selected="true">🧭 Kaptan Ustalığı</button>
          ${onYetenekAc ? '<button type="button" class="kbs-btn" data-r="yetenekGec" role="tab" aria-selected="false">⚡ Yetenek Ağacı</button>' : ''}
          ${onSeyirAc ? '<button type="button" class="kbs-btn" data-r="seyirGec" role="tab" aria-selected="false">📖 Seyir Defteri</button>' : ''}
        </div>` : '<small>Kaptan becerilerini geliştir</small>'}
      </div>
      <div class="kk-ust-sag">
        <div class="kk-ust-chip" data-r="chipSv"></div>
        <div class="kk-ust-chip" data-r="chipPuan"></div>
        <div class="kk-ust-chip" data-r="chipGuc"></div>
        ${onKapat ? '<button type="button" class="kk-kapat-btn" data-r="kapat" aria-label="Kapat">✕</button>' : ''}
      </div>
    </div>
    <div class="kk-govde">
      <aside class="kk-sol">
        <div class="kk-vitrin portre">
          <span class="kk-v-etiket" data-r="rutbe"></span>
          <img class="kk-vitrin-img portre-kapla" src="${KAPTAN_PORTRE}" alt="Kaptan Portresi">
          <div class="kk-v-ad"><span data-r="kaptanAd"></span><span class="kk-v-gemi-alt">${durum.gemiAd || GEMI_AD[durum.gemiSinif] || 'Hızlı Korvet'}</span></div>
        </div>
        <div class="kk-kutu" data-r="ozet"></div>
        <div class="kk-kutu" data-r="sicilKutu">${sicilKutuHTML}</div>
      </aside>
      <section class="kk-ana kk-ana-kg">
        <div class="kk-bolum"><b>Kaptan Becerileri</b><span>Çift tıkla: geliştir</span></div>
        <div class="kk-kg-liste">${katHTML}</div>
        <div class="kk-alt-bar">
          <div class="kk-alt-not" data-r="seciliBilgi"></div>
          <div class="kk-alt-btnlar">
            <button type="button" class="kk-btn demir" data-r="sifirla">SIFIRLA</button>
            <button type="button" class="kk-btn altin" data-r="gelistir">GELİŞTİR</button>
          </div>
        </div>
      </section>
    </div>
  </div>
  ${onizleme ? `<div class="kk-kg-alt">Önizleme:<button type="button" data-r="seviye">Seviye Atla · +1</button><button type="button" data-r="sv50">Sv.${KAPTAN_MAX_SEVIYE} yap</button><button type="button" data-r="sv1">Sv.1'e dön</button></div>` : ''}`;

  const $ = r => kap.querySelector(`[data-r="${r}"]`);
  if (onKapat) $('kapat')?.addEventListener('click', onKapat);
  if (onYeminSec) $('yeminSecBtn')?.addEventListener('click', onYeminSec);
  if (onYetenekAc) $('yetenekGec')?.addEventListener('click', () => { kkSes.sec(); onYetenekAc(); });
  if (onSeyirAc) $('seyirGec')?.addEventListener('click', () => { kkSes.sec(); onSeyirAc(); });
  const kartlar = [...kap.querySelectorAll('.kk-kgk')];
  const ciz = sonBasilan => {
    const bos = kaptanBosPuan(durum.seviye, durum.dagilim);

    kartlar.forEach(el => {
      const i = Number(el.dataset.a);
      const a = KAPTAN_ASAMALARI[i], sv = durum.dagilim[i], bedel = asamaSonrakiBedel(sv);
      el.classList.toggle('secili', i === durum.secili);
      el.classList.toggle('dolu', sv >= ASAMA_MAX);
      el.classList.toggle('bas', i === sonBasilan);
      const bEl = el.querySelector('.bedel');
      bEl.textContent = bedel == null ? 'TAM' : `${bedel} P`;
      bEl.classList.toggle('az', bedel != null && bos < bedel);
      const gosterVal = sv > 0 ? asamaDeger(a, sv) : asamaDeger(a, 1);
      const [, birim] = STAT_ETIKET[a.alan] || ['', ''];
      const vStr = +(+gosterVal).toFixed(2);
      const degerYazi = birim === '-%' ? `-%${vStr}` : birim === '-ms' ? `-${vStr} ms` : birim === '%' ? `+%${vStr}` : `+${vStr}${birim}`;
      el.querySelector('.st').textContent = '▲ ' + degerYazi;
      el.querySelector('.pips').innerHTML = Array.from({ length: ASAMA_MAX }, (_, j) => `<i class="${j < sv ? 'd' : ''}"></i>`).join('');
    });
    if (sonBasilan != null) {
      const hedefEl = kartlar.find(x => Number(x.dataset.a) === sonBasilan);
      setTimeout(() => hedefEl?.classList.remove('bas'), 420);
    }

    $('rutbe').textContent = `Seviye ${durum.seviye}`;
    $('kaptanAd').textContent = durum.ad || 'Kaptan';
    const topSt = kaptanStat(durum.dagilim);
    const topGuc = gucHesapla(topSt);
    const ozetYazi = statYazi(topSt);
    $('chipSv').innerHTML = `Kaptan <b>Sv.${durum.seviye}</b>`;
    $('chipPuan').innerHTML = `Boş Puan <b>${bos}</b>`;
    $('chipGuc').innerHTML = `Toplam Güç <b>+%${topGuc}</b>`;
    $('ozet').innerHTML = ozetYazi
      ? `<div class="kk-kutu-bas"><span>Aktif Kaptan Bonusu</span><b>+%${topGuc}</b></div><div class="kk-gp-toplam-st">${ozetYazi}</div>`
      : `<div class="kk-kutu-bas"><span>Aktif Kaptan Bonusu</span><b>+%0</b></div><div class="kk-gp-toplam-bos">Sağdan bir beceri seçip puan harcayarak kaptanını güçlendir.</div>`;

    const secA = KAPTAN_ASAMALARI[durum.secili];
    const secSv = durum.dagilim[durum.secili], secBedel = asamaSonrakiBedel(secSv);
    const artis = secBedel == null ? 0 : asamaSonrakiArtis(secA, secSv);
    const maxVal = asamaDeger(secA, ASAMA_MAX);
    $('seciliBilgi').innerHTML = secBedel == null
      ? `<b>${secA.ad}</b> en üst seviyede (${statYazi({ [secA.alan]: maxVal })}).`
      : `<b>${secA.ad}</b> (${secSv}/${ASAMA_MAX}) · Sonraki: <b>${statYazi({ [secA.alan]: artis })}</b> · En Fazla: ${statYazi({ [secA.alan]: maxVal })}`;
    $('gelistir').textContent = secBedel == null ? 'TAMAMLANDI' : `GELİŞTİR · ${secBedel} PUAN`;
    $('gelistir').disabled = secBedel == null || bos < secBedel;
    $('sifirla').disabled = !durum.dagilim.some(Boolean);
  };
  const bas = () => {
    const i = durum.secili, bedel = asamaSonrakiBedel(durum.dagilim[i]);
    if (bedel == null || kaptanBosPuan(durum.seviye, durum.dagilim) < bedel) return;
    durum.dagilim[i]++;
    kkSes.yukselt(durum.dagilim[i], durum.dagilim[i] >= ASAMA_MAX);
    ciz(i); durumDegisti(durum);
  };
  kartlar.forEach(el => {
    const i = Number(el.dataset.a);
    el.onclick = () => { kkSes.sec(); durum.secili = i; ciz(); durumDegisti(durum); };
    el.ondblclick = bas;
  });
  $('gelistir').onclick = bas;
  $('sifirla').onclick = () => { kkSes.cikar(); durum.dagilim.fill(0); ciz(); durumDegisti(durum); };
  if (onizleme) {
    const sv = n => { durum.seviye = n; if (n === 1) durum.dagilim.fill(0); ciz(); durumDegisti(durum); };
    $('seviye').onclick = () => durum.seviye < KAPTAN_MAX_SEVIYE && sv(durum.seviye + 1);
    $('sv50').onclick = () => sv(KAPTAN_MAX_SEVIYE);
    $('sv1').onclick = () => sv(1);
  }
  ciz();
}

// ───────────────────────────────────────── 4) Kara Bakır Kazanı
// durum: { anahtar, inci, sayac, gecmis: [t] }   onOdul(odul, cokluMu)
const KAZAN_GORSEL = {
  inci_top: topInciImg,
  altin_top: topAltinImg,
  demir_top: topDemirImg,
  kar_gulle: karGulleImg,
  demir_gulle: demirGulleImg,
  barut: barutImg,
  mayin: mayinImg
};
const KAZAN_SIRA = KAZAN_TABLO.map(o => o.t);
const oranYazi = p => (Number.isInteger(p) ? String(p) : p.toFixed(2).replace(/0$/, '').replace('.', ','));

function kazanIkonHTML(t, boyut = 56) {
  const src = KAZAN_GORSEL[t];
  if (src) return `<img class="kk-kz-ik" src="${src}" alt="" draggable="false" style="width:${boyut}px;height:${boyut}px">`;
  return `<span class="kk-kz-ik-altin">${altinIkonHTML(Math.round(boyut * 0.78))}</span>`;
}

export function kazanCiz(kap, durum, {
  durumDegisti = () => {},
  onOdul = () => {},
  onTurTamam = () => {},
  onKapat = null,
  bildir = null,
  siseSayi = 0,
  onSiseAc = null
} = {}) {
  kap.innerHTML = `<div class="kk-panel">
    <div class="kk-ust">
      <div class="kk-ust-sol"><b>Kara Bakır Kazanı</b><small>Toplar, Gülleler, Kara Barut, Deniz Mayını ve Altın</small></div>
      <div class="kk-ust-sag">
        ${onSiseAc ? `<button type="button" class="kk-ust-chip kk-ust-btn${siseSayi > 0 ? ' vurgulu' : ''}" data-r="siseler">🍾 Şişeler <b>${siseSayi}</b></button>` : ''}
        <div class="kk-ust-chip">🔑 Anahtar <b data-r="anahtar"></b></div>
        <div class="kk-ust-chip">${inciIkonHTML(15)} İnci <b data-r="inci" style="color:#9ceeff"></b></div>
        ${onKapat ? '<button type="button" class="kk-kapat-btn" data-r="kapat" aria-label="Kapat">✕</button>' : ''}
      </div>
    </div>
    <div class="kk-govde">
      <aside class="kk-sol">
        <div class="kk-vitrin">
          <span class="kk-v-etiket">Liman Simyacısı</span>
          <div class="kk-kz-vitrin" data-r="sahne">
            <div class="kk-kz-kab" data-r="kabarcik"></div>
            <svg class="kk-kz-svg" viewBox="0 0 250 190"><defs>
              <radialGradient id="kkIc" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#caff8c"/><stop offset=".55" stop-color="#3f9a2c"/><stop offset="1" stop-color="#112f0d"/></radialGradient>
              <linearGradient id="kkDis" x1="0" x2="1"><stop offset="0" stop-color="#17110d"/><stop offset=".35" stop-color="#65492c"/><stop offset=".62" stop-color="#2c2016"/><stop offset="1" stop-color="#0b0805"/></linearGradient></defs>
              <ellipse cx="125" cy="182" rx="95" ry="8" fill="#000" opacity=".65"/>
              <path d="M58 172 L46 186 M192 172 L204 186 M125 176 L125 188" stroke="#2c1f14" stroke-width="7" stroke-linecap="round"/>
              <path d="M28 62 Q22 150 125 176 Q228 150 222 62 Z" fill="url(#kkDis)" stroke="#0a0705" stroke-width="3"/>
              <ellipse cx="125" cy="62" rx="100" ry="22" fill="#20170f" stroke="#a6834c" stroke-width="4"/>
              <ellipse cx="125" cy="64" rx="88" ry="16" fill="url(#kkIc)"/></svg>
          </div>
          <div class="kk-v-ad">Kara Bakır Kazanı</div>
        </div>
        <div class="kk-kutu">
          <div class="kk-kutu-bas"><span>Ödül Oranları</span><b>%100</b></div>
          <table class="kk-tablo">${KAZAN_TABLO.map(o => {
            const aralik = o.min !== o.max ? ` ${sayi(o.min)}–${sayi(o.max)}` : (o.miktar > 1 ? ' ×' + sayi(o.miktar) : '');
            return `<tr><td><span class="kk-etiket" style="background:${o.renk}"></span>${o.ad}${o.t === 'inci_top' ? ' <small style="color:#7bd8ee">(1. Sv)</small>' : ''}<small style="color:#b8aa8f">${aralik}</small></td><td>%${oranYazi(o.p)}</td></tr>`;
          }).join('')}</table>
          <div class="kk-kz-not">Yalnızca seviyesiz (1. Sv) İnci Top çıkar · Gülle/barut/mayın/altın miktarları -%20 ile +%35 arası şansa bağlı değişir.</div>
        </div>
      </aside>
      <section class="kk-ana">
        <div class="kk-bolum"><b>Kazan Tezgâhı</b><span>1 Anahtar veya ${paraMetinHTML(KAZAN_INCI, 'inci', { boyut: 14 })}</span></div>
        <div class="kk-kz-odul-sahne">
          <div class="kk-kz-bekle" data-r="bekle"><b>Kazan Hazır</b>Alttan karıştır; toplar, gülleler, kara barut, deniz mayını ve altın burada açılır.</div>
          <div class="kk-kz-sonuc" data-r="sonuc"></div>
        </div>
        <div class="kk-kz-alt-kutu">
          <div>
            <div class="kk-kz-sayac-ust"><span>Son Karıştırmalar</span><small>Toplam çekiliş geçmişi</small></div>
            <div class="kk-gecmis" data-r="gecmis"></div>
          </div>
        </div>
        <div class="kk-alt-bar">
          <div class="kk-alt-not">Karıştırma bedeli: <b>1 Anahtar</b> veya <b style="color:#9ceeff">${paraMetinHTML(KAZAN_INCI, 'inci', { boyut: 14 })}</b></div>
          <div class="kk-alt-btnlar">
            <button type="button" class="kk-btn demir" data-r="on">×10 KARIŞTIR</button>
            <button type="button" class="kk-btn altin" data-r="bir">KAZANI KARIŞTIR</button>
          </div>
        </div>
      </section>
    </div>
  </div>`;

  const $ = r => kap.querySelector(`[data-r="${r}"]`);
  if (onKapat) $('kapat')?.addEventListener('click', onKapat);
  if (onSiseAc) $('siseler')?.addEventListener('click', () => { kkSes.sec(); onSiseAc(); });
  for (let i = 0; i < 14; i++) {
    const b = document.createElement('div'), s = 6 + Math.random() * 12; b.className = 'kk-kabarcik';
    Object.assign(b.style, { width: s + 'px', height: s + 'px', left: (22 + Math.random() * 56) + '%', bottom: '28%', animationDuration: (1.8 + Math.random() * 2) + 's', animationDelay: (-Math.random() * 3) + 's' });
    $('kabarcik').appendChild(b);
  }
  const yeterMi = () => (durum.anahtar || 0) > 0 || (durum.inci || 0) >= KAZAN_INCI;
  const guncelle = () => {
    $('anahtar').textContent = sayi(durum.anahtar || 0);
    $('inci').textContent = sayi(durum.inci || 0);
    const yetiyor = yeterMi();
    if ($('bir')) $('bir').disabled = !yetiyor;
    if ($('on')) $('on').disabled = !yetiyor;
    const gecerliGecmis = (durum.gecmis || []).filter(t => KAZAN_ODUL_BY_ID[t]);
    $('gecmis').innerHTML = gecerliGecmis.length
      ? gecerliGecmis.slice(0, 18).map(t => {
          const o = KAZAN_ODUL_BY_ID[t];
          return `<span style="background:${o.renk}">${o.ad}</span>`;
        }).join('')
      : '<span class="bos">Henüz karıştırılmadı.</span>';
  };
  const tekOdulHTML = o => {
    const inciTopMu = o.t === 'inci_top';
    const topMu = o.t === 'inci_top' || o.t === 'altin_top' || o.t === 'demir_top';
    const yerNot = topMu ? 'Gemim → Toplar çantasına eklendi' : o.t === 'altin' ? 'Korsan hazinesine eklendi' : 'Gemi cephaneliğine eklendi';
    const miktarStr = o.t === 'altin' ? `+${sayi(o.miktar)} Altın` : `×${sayi(o.miktar)}`;
    const farkRozet = typeof o.farkYuzde === 'number' && o.farkYuzde !== 0
      ? `<span class="kk-kz-fark ${o.farkYuzde > 0 ? 'kar' : 'zarar'}">${o.farkYuzde > 0 ? '+' : ''}%${o.farkYuzde}</span>`
      : '';
    return `<div class="kk-kz-ham${inciTopMu ? ' inci-parla' : ''}" style="--kz-renk:${o.renk}">
      <div class="kk-kz-kare">${kazanIkonHTML(o.t, 74)}</div>
      <span class="h-ad" style="color:${o.renk}">${o.ad} <small style="color:#fff2cc">${miktarStr}</small> ${farkRozet}</span>
      <span class="h-alt">${o.alt} · ${yerNot}</span>
    </div>`;
  };
  const cokluOdulHTML = liste => {
    const grup = new Map();
    for (const o of liste) {
      const mevc = grup.get(o.t);
      if (mevc) { mevc.adet++; mevc.toplam += o.miktar; }
      else grup.set(o.t, { ...o, adet: 1, toplam: o.miktar });
    }
    const sirali = [...grup.values()].sort((a, b) => KAZAN_SIRA.indexOf(a.t) - KAZAN_SIRA.indexOf(b.t));
    return `<div class="kk-kz-coklu">${sirali.map(g => {
      const inciTopMu = g.t === 'inci_top';
      const miktarTxt = g.t === 'altin' ? `+${sayi(g.toplam)}` : `×${sayi(g.toplam)}`;
      return `<div class="kk-kz-mini${inciTopMu ? ' inci-parla' : ''}" style="--kz-renk:${g.renk}">
        <div class="kk-kz-mini-ik">${kazanIkonHTML(g.t, 44)}</div>
        <div class="kk-kz-mini-bilgi">
          <b style="color:${g.renk}">${g.ad}</b>
          <span>${miktarTxt}${g.adet > 1 ? ` <small>(${g.adet} kez)</small>` : ''}</span>
        </div>
      </div>`;
    }).join('')}</div>`;
  };

  let kayniyor = false;
  const karistir = adet => {
    if (kayniyor) return;
    if (!yeterMi()) {
      bildir?.(`Yeterli Anahtar veya İnci yok! (1 Anahtar veya ${KAZAN_INCI} İnci gerekli)`, '#ff8478');
      return;
    }
    const sonuclar = [];
    let en = null;
    for (let i = 0; i < adet; i++) {
      if ((durum.anahtar || 0) > 0) durum.anahtar--;
      else if ((durum.inci || 0) >= KAZAN_INCI) durum.inci -= KAZAN_INCI;
      else break;
      const o = kazanKaristir(durum.sayac);
      durum.sayac = o.sayac;
      durum.gecmis.unshift(o.t);
      if (durum.gecmis.length > 30) durum.gecmis.length = 30;
      sonuclar.push(o);
      onOdul(o, adet > 1);
      if (!en || KAZAN_SIRA.indexOf(o.t) < KAZAN_SIRA.indexOf(en.t)) en = o;
    }
    if (!sonuclar.length || !en) return;
    kayniyor = true;
    $('bekle').style.display = 'none';
    $('sonuc').classList.remove('goster');
    $('sonuc').classList.toggle('coklu', sonuclar.length > 1);
    $('sahne').classList.add('kayniyor');
    kkSes.sec();
    guncelle();
    durumDegisti(durum);
    setTimeout(() => {
      kayniyor = false;
      $('sahne')?.classList.remove('kayniyor');
      if ($('sonuc')) {
        $('sonuc').innerHTML = sonuclar.length === 1 ? tekOdulHTML(sonuclar[0]) : cokluOdulHTML(sonuclar);
        $('sonuc').classList.add('goster');
      }
      kkSes.kazan(en.kademe || 'C');
      onTurTamam(sonuclar, en);
    }, 560);
  };
  $('bir').onclick = () => karistir(1);
  $('on').onclick = () => karistir(10);
  guncelle();
}
