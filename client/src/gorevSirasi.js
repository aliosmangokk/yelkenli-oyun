// Üst menüdeki Görevler düğmesi: bulunulan haritanın görev zincirini sırayla gösteren açılır liste (stil: v2Arayuz.css).
// Hafif: kapalıyken DOM boştur ve yalnız rozet sayısı karşılaştırılır; liste açıkken de ancak görev değişince yeniden yazılır.
import { yelkenKaresi } from './sevronOk.js';
import { MUHUR_MAP1, MUHUR_MAP2 } from './gorevVerici.js';
import { paraMetinHTML } from './paraIkon.js';
import { haritaBul, HARITA_SIRASI, HARITA_PARCALARI } from '../../shared/haritalar.js';
import { KAN_DENIZI, KAN_AYNI_KAPTAN, kanAd } from '../../shared/gunlukGorev.js';
import { tsiSaatBilgi } from '../../shared/kuzeyIcerik.js';
import { haritaGirisKontrol } from '../../shared/ilerleme.js';
import { gorevIpucu } from '../../shared/haritaGorevleri.js';

const TIK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5 L10 17.5 L19 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const KILIT = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 11 V8 a4 4 0 0 1 8 0 V11" stroke="currentColor" stroke-width="2.2"/><rect x="5.5" y="11" width="13" height="9" rx="1.5" fill="currentColor"/></svg>';

// Ruh Koyu'nun mührü: aynı mum, mor renk ve ruh ağacı
const MUHUR_RUH = '<svg class="gv-muhur" viewBox="0 0 78 78"><path d="M39 4 C52 2 66 10 72 22 C78 34 76 50 68 60 C60 72 44 78 30 74 C16 70 4 58 3 42 C2 26 12 10 26 6 C30 5 34 4 39 4Z" fill="#5b3391"/><circle cx="39" cy="40" r="22" fill="none" stroke="#2f1752" stroke-width="2.5"/><g stroke="#e6ccff" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M39 55 V32 M39 44 L30 35 M39 41 L48 32 M39 34 L34 27 M39 32 L43 25 M33 55 H45"/></g><path d="M20 18 C26 14 30 13 34 13" stroke="#b58be6" stroke-width="2.5" fill="none" opacity=".65"/></svg>';
const MUHUR = { map1: MUHUR_MAP1, map2: MUHUR_MAP2, ruh: MUHUR_RUH }; // sıradaki haritanın mührü

export function gorevSirasiKur({ profil, aktifHaritaAl, testKuzeyAcik = false, bagliMi, onAc, ses }) {
  const dugme = document.getElementById('um-gorev');
  const panel = document.getElementById('gorev-sirasi');
  const rozet = dugme.querySelector('.gs-kalan');
  let acik = false, sonKalan = -1, sonHid = '', sonG = null, sonIl = -1, sonKabul = false, sonHarita = '', sekme = 'harita';

  const sayi = n => n.toLocaleString('tr-TR');
  function odulHTML(g) {
    return `<div class="gs-odul">${g.altin ? paraMetinHTML(g.altin, 'altin', { boyut: 13 }) : ''}${g.inci ? paraMetinHTML(g.inci, 'inci', { boyut: 13 }) : ''}${g.ruhKristal ? paraMetinHTML(g.ruhKristal, 'ruh', { boyut: 13 }) : ''}${g.xp ? `<span>${sayi(g.xp)} XP</span>` : ''}${g.yelken ? yelkenKaresi(g.yelken) : ''}</div>`;
  }

  // Listenin altındaki mühür: sıradaki haritayı ve gerçek kilit koşulunu gösterir
  const parcaSayisi = () => HARITA_PARCALARI.filter(x => profil.veri.haritaParcalari?.[x.id]).length;
  function muhurHTML(hid) {
    const sira = HARITA_SIRASI.indexOf(hid), yeni = HARITA_SIRASI[sira + 1];
    if (sira < 0 || !yeni) return '';
    const kuzeyAcik = profil.kuzeyAcikMi(testKuzeyAcik);
    const giris = haritaGirisKontrol(yeni, { seviye: profil.veri.seviye || 1, kuzeyAcik, zorlaAcik: !!testKuzeyAcik });
    const not = yeni === 'ruh' ? 'Herkese açık · [M] haritasından gidilir'
      : giris.acik ? 'Yeni harita açıldı'
      : yeni === 'map2' ? `Son görev bitince mühür basılır · ${parcaSayisi()} / ${HARITA_PARCALARI.length} harita parçası`
        : !kuzeyAcik ? `Önce Donmuş Kuzey açılmalı · Seviye ${giris.gerekSv}`
          : `Seviye ${giris.gerekSv} olunca mühür basılır`;
    return `<div class="gs-muhur${giris.acik ? ' acik' : ''}"><span class="gs-mum">${MUHUR[yeni]}</span><div><b>${haritaBul(yeni).ad}</b><span>${not}</span></div></div>`;
  }

  const kalanlar = { harita: 0, gunluk: 0 }; // sekmelerdeki kalan görev sayısı
  const sekmeHTML = () => `<div class="gs-sekme" role="tablist">${[['harita', 'Harita Görevleri'], ['gunluk', 'Günlük Görevler']].map(([id, ad]) =>
    `<button type="button" role="tab" aria-selected="${sekme === id}" data-gs-sekme="${id}">${ad}<i>${kalanlar[id] || TIK}</i></button>`).join('')}</div>`;

  // Günlük görevler · Kan Denizi: sırayla biter, kabul gerekmez; ilerlemeyi sunucu gönderir
  const yenilenme = () => { const dk = Math.ceil((tsiSaatBilgi().kalanGeceYarisiSn || 86400) / 60); return `${Math.floor(dk / 60)} sa ${dk % 60} dk`; };
  const olcu = (ad, il, hedef) => `<div class="gs-olcu${il >= hedef ? ' tamam' : ''}"><span>${ad}</span><b>${sayi(Math.min(il, hedef))} / ${sayi(hedef)}</b></div>
        <div class="gs-bar"><i style="width:${Math.min(1, il / hedef) * 100}%"></i></div>`;
  function gunlukCiz() {
    const d = profil.kanDenizi(), kalan = kalanlar.gunluk;
    const satirlar = KAN_DENIZI.map((k, i) => {
      const hal = i < d.alinan ? 'bitti' : i === d.alinan ? 'aktif' : 'kilitli';
      const alt = (hal === 'aktif' ? olcu('Batırılan oyuncu', d.batirma, k.batirma) + olcu('Verilen hasar', d.hasar, k.hasar) : '') + (hal === 'bitti' ? '' : odulHTML(k));
      return `<li class="gs-${hal}"><span class="gs-no">${hal === 'bitti' ? TIK : hal === 'kilitli' ? KILIT : i + 1}</span>
        <div class="gs-govde"><div class="gs-satir"><span class="gs-ad">${kanAd(k)}</span></div>${alt}</div></li>`;
    }).join('');
    panel.innerHTML = `${sekmeHTML()}<div class="gs-bas"><b>Kan Denizi</b><span>${kalan ? `${kalan} görev kaldı` : 'Bugünlük bitti'} · ${yenilenme()} sonra yenilenir</span></div>
      ${bagliMi?.() ? '' : '<p class="gs-aciklama">Çok oyunculuya bağlı değilsin; bağlanınca ilerler.</p>'}<ol>${satirlar}</ol>
      <p class="gs-aciklama gs-dip">Aynı kaptandan günde en çok ${KAN_AYNI_KAPTAN.batirma} batırma ve ${sayi(KAN_AYNI_KAPTAN.hasar)} hasar sayılır. Senden çok zayıf kaptanlar sayılmaz.</p>`;
  }

  function ciz(hid, liste, siradaki, kalan) {
    const satirlar = liste.map((g, i) => {
      const hal = g.alindi ? 'bitti' : g === siradaki ? 'aktif' : 'kilitli';
      const il = Math.min(g.hedef, g.ilerleme || 0);
      let alt = '';
      if (hal === 'aktif' && gorevIpucu(g)) alt = `<p class="gs-ipucu">${gorevIpucu(g)}</p>`;
      if (hal === 'aktif') alt += g.kabul
        ? `<div class="gs-bar"><i style="width:${il / Math.max(1, g.hedef) * 100}%"></i></div>`
        : '';
      if (hal !== 'bitti') alt += odulHTML(g);
      if (hal === 'aktif' && !g.kabul) alt += `<button type="button" class="gv-btn gs-kabul" data-gs-kabul="${g.id}">⚓ Görevi Kabul Et</button>`;
      return `<li class="gs-${hal}"><span class="gs-no">${hal === 'bitti' ? TIK : hal === 'kilitli' ? KILIT : i + 1}</span>
        <div class="gs-govde"><div class="gs-satir"><span class="gs-ad">${g.ad}</span>${hal === 'aktif' && g.kabul ? `<b class="gs-sayac">${sayi(il)} / ${sayi(g.hedef)}</b>` : ''}</div>${alt}</div></li>`;
    }).join('');
    panel.innerHTML = `${sekmeHTML()}<div class="gs-bas"><b>${haritaBul(hid).ad}</b><span>${kalan ? `${kalan} görev kaldı` : liste.length ? 'Bütün görevler bitti' : 'Bu haritada henüz görev yok'}</span></div><ol>${satirlar}</ol>${muhurHTML(hid)}`;
  }

  function guncelle() {
    const hid = aktifHaritaAl(), liste = profil.haritaGorevleri(hid);
    let kalan = 0, il = 0, siradaki = null;
    for (const g of liste) {
      if (g.alindi) continue;
      kalan++; il += g.ilerleme || 0;
      if (!siradaki) siradaki = g;
    }
    if (kalan !== sonKalan) {
      rozet.textContent = kalan || '';
      dugme.setAttribute('aria-label', kalan ? `Görevler, ${kalan} görev kaldı` : 'Görevler');
    }
    const kabul = !!siradaki?.kabul;
    if (acik) { kalanlar.harita = kalan; kalanlar.gunluk = KAN_DENIZI.length - profil.kanDenizi().alinan; }
    let harita = '';
    if (acik && sekme === 'gunluk') {
      const d = profil.kanDenizi();
      harita = `${d.gun}|${d.batirma}|${d.hasar}|${bagliMi?.()}|${yenilenme()}|${kalan}`;
      if (harita !== sonHarita) gunlukCiz();
    } else if (acik) harita = `${parcaSayisi()}|${profil.veri.seviye}|${kalanlar.gunluk}`;
    if (acik && sekme === 'harita' && (harita !== sonHarita || kalan !== sonKalan || hid !== sonHid || siradaki !== sonG || il !== sonIl || kabul !== sonKabul)) ciz(hid, liste, siradaki, kalan);
    sonKalan = kalan; sonHid = hid; sonG = siradaki; sonIl = il; sonKabul = kabul; sonHarita = harita;
  }

  const disari = e => { if (!panel.contains(e.target) && !dugme.contains(e.target)) acKapa(false); };
  const tus = e => { if (e.key === 'Escape') acKapa(false); };
  function acKapa(ac = !acik) {
    if (ac === acik) return;
    if (ac) onAc?.();
    acik = ac;
    dugme.classList.toggle('aktif', ac);
    dugme.setAttribute('aria-expanded', String(ac));
    panel.hidden = !ac;
    document.body.classList.toggle('gorev-acik', ac); // bildirimler panelin soluna kayar
    const dinle = ac ? addEventListener : removeEventListener;
    dinle('pointerdown', disari, true);
    dinle('keydown', tus);
    dinle('resize', yerlestir);
    if (ac) { sonHid = ''; guncelle(); yerlestir(); } else panel.textContent = '';
  }

  // Panel mini haritanın ve alttaki butonların üzerine binmesin: gerekirse sola kayar, kısalıp kaydırılır
  function yerlestir() {
    panel.style.left = panel.style.maxHeight = '';
    const r = panel.getBoundingClientRect();
    if (!r.width) return;
    const k = r.width / panel.offsetWidth; // arayüz ölçeği
    const kutu = id => { const x = document.getElementById(id)?.getBoundingClientRect(); return x?.width && x.height ? x : null; };
    const tasma = r.right - ((kutu('miniharita-kutu')?.left ?? innerWidth) - 10);
    if (tasma > 0) panel.style.left = `${panel.offsetLeft - tasma / k}px`;
    // Liman butonu yalnız limana yakınken çıkar; kapalıyken de ona yer bırakılır
    const alt = kutu('liman-btn')?.top ?? (kutu('oyuncu-can-hud')?.top ?? innerHeight) - 44;
    panel.style.maxHeight = `${Math.max(240, (alt - r.top - 10) / k)}px`;
  }

  panel.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.gsSekme && b.dataset.gsSekme !== sekme) { sekme = b.dataset.gsSekme; sonHarita = ''; sonHid = ''; ses?.puk?.(); guncelle(); }
    else if (b.dataset.gsKabul && profil.gorevKabul(b.dataset.gsKabul, aktifHaritaAl())) { ses?.puk?.(); guncelle(); }
  });
  dugme.addEventListener('click', () => { acKapa(); if (acik) ses?.puk?.(); else ses?.esyaSec?.('kapat'); });
  guncelle();
  return { guncelle, kapat: () => acKapa(false), get acik() { return acik; } };
}
