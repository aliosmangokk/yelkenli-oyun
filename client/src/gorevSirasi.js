// Üst menüdeki Görevler düğmesi: bulunulan haritanın görev zincirini sırayla gösteren açılır liste (stil: v2Arayuz.css).
// Hafif: kapalıyken DOM boştur ve yalnız rozet sayısı karşılaştırılır; liste açıkken de ancak görev değişince yeniden yazılır.
import { MUHUR_MAP1, MUHUR_MAP2 } from './gorevVerici.js';
import { paraMetinHTML } from './paraIkon.js';
import { haritaBul, HARITA_SIRASI, HARITA_PARCALARI } from '../../shared/haritalar.js';
import { haritaGirisKontrol } from '../../shared/ilerleme.js';

const TIK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5 L10 17.5 L19 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const KILIT = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 11 V8 a4 4 0 0 1 8 0 V11" stroke="currentColor" stroke-width="2.2"/><rect x="5.5" y="11" width="13" height="9" rx="1.5" fill="currentColor"/></svg>';

// Ruh Koyu'nun mührü: aynı mum, mor renk ve ruh ağacı
const MUHUR_RUH = '<svg class="gv-muhur" viewBox="0 0 78 78"><path d="M39 4 C52 2 66 10 72 22 C78 34 76 50 68 60 C60 72 44 78 30 74 C16 70 4 58 3 42 C2 26 12 10 26 6 C30 5 34 4 39 4Z" fill="#5b3391"/><circle cx="39" cy="40" r="22" fill="none" stroke="#2f1752" stroke-width="2.5"/><g stroke="#e6ccff" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M39 55 V32 M39 44 L30 35 M39 41 L48 32 M39 34 L34 27 M39 32 L43 25 M33 55 H45"/></g><path d="M20 18 C26 14 30 13 34 13" stroke="#b58be6" stroke-width="2.5" fill="none" opacity=".65"/></svg>';
const MUHUR = { map1: MUHUR_MAP1, map2: MUHUR_MAP2, ruh: MUHUR_RUH }; // sıradaki haritanın mührü

export function gorevSirasiKur({ profil, aktifHaritaAl, testKuzeyAcik = false, onAc, ses }) {
  const dugme = document.getElementById('um-gorev');
  const panel = document.getElementById('gorev-sirasi');
  const rozet = dugme.querySelector('.gs-kalan');
  let acik = false, sonKalan = -1, sonHid = '', sonG = null, sonIl = -1, sonKabul = false, sonHarita = '';

  function odulHTML(g) {
    return `<div class="gs-odul">${g.altin ? paraMetinHTML(g.altin, 'altin', { boyut: 13 }) : ''}${g.inci ? paraMetinHTML(g.inci, 'inci', { boyut: 13 }) : ''}${g.ruhKristal ? paraMetinHTML(g.ruhKristal, 'ruh', { boyut: 13 }) : ''}<span>${g.xp.toLocaleString('tr-TR')} XP</span></div>`;
  }

  // Listenin altındaki mühür: sıradaki haritayı ve gerçek kilit koşulunu gösterir
  const parcaSayisi = () => HARITA_PARCALARI.filter(x => profil.veri.haritaParcalari?.[x.id]).length;
  function muhurHTML(hid) {
    const yeni = HARITA_SIRASI[HARITA_SIRASI.indexOf(hid) + 1];
    if (!yeni) return '';
    const kuzeyAcik = profil.kuzeyAcikMi(testKuzeyAcik);
    const giris = haritaGirisKontrol(yeni, { seviye: profil.veri.seviye || 1, kuzeyAcik, zorlaAcik: !!testKuzeyAcik });
    const not = yeni === 'ruh' ? 'Herkese açık · [M] haritasından gidilir'
      : giris.acik ? 'Yeni harita açıldı'
      : yeni === 'map2' ? `Son görev bitince mühür basılır · ${parcaSayisi()} / ${HARITA_PARCALARI.length} harita parçası`
        : !kuzeyAcik ? `Önce Donmuş Kuzey açılmalı · Seviye ${giris.gerekSv}`
          : `Seviye ${giris.gerekSv} olunca mühür basılır`;
    return `<div class="gs-muhur${giris.acik ? ' acik' : ''}"><span class="gs-mum">${MUHUR[yeni]}</span><div><b>${haritaBul(yeni).ad}</b><span>${not}</span></div></div>`;
  }

  function ciz(hid, liste, siradaki, kalan) {
    const satirlar = liste.map((g, i) => {
      const hal = g.alindi ? 'bitti' : g.kabul || g === siradaki ? 'aktif' : 'kilitli';
      const il = Math.min(g.hedef, g.ilerleme || 0);
      let alt = '';
      if (hal === 'aktif') alt = g.kabul
        ? `<div class="gs-bar"><i style="width:${il / Math.max(1, g.hedef) * 100}%"></i></div>`
        : '';
      if (hal !== 'bitti') alt += odulHTML(g);
      if (hal === 'aktif' && !g.kabul) alt += `<button type="button" class="gv-btn gs-kabul" data-gs-kabul="${g.id}">⚓ Görevi Kabul Et</button>`;
      return `<li class="gs-${hal}"><span class="gs-no">${hal === 'bitti' ? TIK : hal === 'kilitli' ? KILIT : i + 1}</span>
        <div class="gs-govde"><div class="gs-satir"><span class="gs-ad">${g.ad}</span>${hal === 'aktif' && g.kabul ? `<b class="gs-sayac">${il} / ${g.hedef}</b>` : ''}</div>${alt}</div></li>`;
    }).join('');
    panel.innerHTML = `<div class="gs-bas"><b>${haritaBul(hid).ad}</b><span>${kalan ? `${kalan} görev kaldı` : 'Bütün görevler bitti'}</span></div><ol>${satirlar}</ol>${muhurHTML(hid)}`;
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
    const harita = acik ? `${parcaSayisi()}|${profil.veri.seviye}` : '';
    if (acik && (harita !== sonHarita || kalan !== sonKalan || hid !== sonHid || siradaki !== sonG || il !== sonIl || kabul !== sonKabul)) ciz(hid, liste, siradaki, kalan);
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
    if (ac) { sonHid = ''; guncelle(); } else panel.textContent = '';
  }

  panel.addEventListener('click', e => {
    const b = e.target.closest('[data-gs-kabul]');
    if (b && profil.gorevKabul(b.dataset.gsKabul, aktifHaritaAl())) { ses?.isaret?.(); guncelle(); }
  });
  dugme.addEventListener('click', () => { acKapa(); ses?.esyaSec?.(acik ? 'panel' : 'kapat'); });
  guncelle();
  return { guncelle, kapat: () => acKapa(false), get acik() { return acik; } };
}
