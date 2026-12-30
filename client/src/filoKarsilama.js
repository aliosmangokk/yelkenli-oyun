// Açılıştaki karşılama: filonun üyeye ayırdığı pay (gülle, kale altını) ve o yokken kasaya girenler. Pay yoksa hiç açılmaz.
import { filoArma, celenk } from './filoArma.js';
import { altinIkonHTML, inciIkonHTML, keresteIkonHTML } from './paraIkon.js';
import demirGulleImg from './assets/hud/demir.webp';

const sayi = n => Number(n || 0).toLocaleString('tr-TR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Defterde `beri`den sonra kasaya girenler (çıkanlar sayılmaz)
export const kasayaGiren = (defter, beri) => (defter || []).filter(x => x.z > beri).reduce((t, x) => ({
  altin: t.altin + Math.max(0, x.a || 0), inci: t.inci + Math.max(0, x.i || 0), kereste: t.kereste + Math.max(0, x.w || 0)
}), { altin: 0, inci: 0, kereste: 0 });

/** pay: { gulle, altin } · giren: kasayaGiren sonucu · al(): altın payını verir. Gülle açılırken zaten verilmiştir */
export function filoKarsilamaAc({ filo, ad, resim, kademe, pay, giren, al, ses }) {
  document.getElementById('filo-karsilama')?.remove();
  const kalem = (ikon, n, isim, not) => `<li><span class="fk-ikon">${ikon}</span><b>${sayi(n)}</b><span>${isim}</span><small>${not}</small></li>`;
  const kasa = [[giren.altin, altinIkonHTML(16), 'Altın'], [giren.inci, inciIkonHTML(16), 'İnci'], [giren.kereste, keresteIkonHTML(16), 'Kereste']].filter(x => x[0]);
  const e = document.createElement('div');
  e.id = 'filo-karsilama';
  e.innerHTML = `<section role="dialog" aria-modal="true" aria-labelledby="fk-baslik">
      <div class="fk-manzara" style="background-image:url(${resim})"></div>
      <button type="button" class="fk-kapat" aria-label="Kapat">✕</button>
      <div class="fk-arma">${celenk(kademe)}${filoArma(filo.kisaltma, filo.renk)}</div>
      <h2 id="fk-baslik">Hoş geldin, ${esc(ad)}</h2>
      <p>${esc(filo.ad)} payını ayırdı.</p>
      <ul>${pay.gulle ? kalem(`<img src="${demirGulleImg}" alt="">`, pay.gulle, 'Demir Gülle', 'Dökümhaneden · cephanene eklendi') : ''}${pay.altin ? kalem(altinIkonHTML(40), pay.altin, 'Altın', 'Kale Adalarının haracı') : ''}</ul>
      ${kasa.length ? `<div class="fk-kasa"><span>Sen yokken kasaya girenler</span>${kasa.map(([n, i, a]) => `<b>${i}${sayi(n)} ${a}</b>`).join('')}</div>` : ''}
      <button type="button" class="fd ana fk-al">${pay.altin ? 'Payını Al' : 'Denize Dön'}</button>
    </section>`;
  const kapat = () => { removeEventListener('keydown', tus, true); e.remove(); };
  const tus = k => { if (k.key === 'Escape') { k.stopPropagation(); kapat(); } };
  e.addEventListener('click', k => {
    if (k.target.closest('.fk-al')) { al(); kapat(); }
    else if (k.target === e || k.target.closest('.fk-kapat')) { ses?.esyaSec?.('kapat'); kapat(); }
  });
  addEventListener('keydown', tus, true);
  document.body.appendChild(e);
  e.querySelector('.fk-al').focus({ preventScroll: true });
}
