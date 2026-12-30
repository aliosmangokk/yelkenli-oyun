// Sol üst HUD (#ekonomi-kutu) ile birebir aynı Altın ve İnci ikon/rozet standardı.
// Oyundaki tüm paneller, bakiye çubukları, fiyatlar, ödüller ve kartlar bu tek kaynağı kullanır.

export const ALTIN_SVG = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <circle cx="12" cy="12" r="8.5" stroke="#f2cf7e" stroke-width="2"/>
  <circle cx="12" cy="12" r="4.5" stroke="#ffe7a6" stroke-width="1.4"/>
  <path d="M12 9.5v5" stroke="#ffe7a6" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

export const INCI_SVG = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <circle cx="12" cy="12" r="7.5" fill="#7be2ff" stroke="#e4fbff" stroke-width="1.5"/>
  <ellipse cx="9.6" cy="9.2" rx="2.3" ry="1.4" transform="rotate(-30 9.6 9.2)" fill="#fff"/>
</svg>`;

export const RUH_KRISTAL_SVG = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <polygon points="12,2.5 18.2,7.5 18.2,16.5 12,21.5 5.8,16.5 5.8,7.5" fill="#b76eff"/>
  <polygon points="12,2.5 18.2,7.5 18.2,16.5 12,21.5" fill="#893ce6" opacity=".62"/>
  <polygon points="12,13.5 18.2,16.5 12,21.5 5.8,16.5" fill="#6320b8" opacity=".42"/>
  <polygon points="12,2.5 18.2,7.5 18.2,16.5 12,21.5 5.8,16.5 5.8,7.5" stroke="#f2e0ff" stroke-width="1.5" stroke-linejoin="round"/>
  <polygon points="11.1,5.3 7.8,8.1 7.8,11.6 11.1,9.5" fill="#fff" opacity=".92"/>
</svg>`;
export const RUH_KRISTAL_HTML = RUH_KRISTAL_SVG;

export const KERESTE_SVG = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <g fill="#c58a4e" stroke="#4a2a12" stroke-width="1"><circle cx="12" cy="7.200" r="5"/><circle cx="6.200" cy="16.800" r="5"/><circle cx="17.800" cy="16.800" r="5"/></g>
  <g stroke="#ffdfae" stroke-width="1.300"><circle cx="12" cy="7.200" r="2.400"/><circle cx="6.200" cy="16.800" r="2.400"/><circle cx="17.800" cy="16.800" r="2.400"/></g>
</svg>`;

/**
 * Sol üst HUD tarzı kare kutulu Altın, İnci veya Ruh Kristali ikonu.
 * @param {'altin'|'inci'|'ruh'} para
 * @param {number} [boyut=16] px kare genişliği
 */
export function paraIkonHTML(para, boyut = 16) {
  const tur = para === 'inci' ? 'inci' : para === 'ruh' ? 'ruh' : 'altin';
  const ic = tur === 'inci' ? INCI_SVG : tur === 'ruh' ? RUH_KRISTAL_HTML : ALTIN_SVG;
  const stil = boyut === 16 ? '' : ` style="--pi:${boyut}px"`;
  return `<span class="para-ik ${tur}"${stil}>${ic}</span>`;
}

export const keresteIkonHTML = (boyut = 16) => `<span class="para-ik kereste"${boyut === 16 ? '' : ` style="--pi:${boyut}px"`}>${KERESTE_SVG}</span>`;
export const altinIkonHTML = (boyut = 16) => paraIkonHTML('altin', boyut);
export const inciIkonHTML = (boyut = 16) => paraIkonHTML('inci', boyut);
export const ruhKristalIkonHTML = (boyut = 16) => paraIkonHTML('ruh', boyut);

/**
 * İkon + biçimlendirilmiş tutar + birim (örn. [ikon] 1.200 Altın, [ikon] 250 İnci veya [ikon] 45 Ruh Kristali).
 */
export function paraMetinHTML(tutar, para = 'altin', { boyut = 15, birim = true, isaret = '' } = {}) {
  const tur = para === 'inci' ? 'inci' : para === 'ruh' ? 'ruh' : 'altin';
  const sayi = typeof tutar === 'number' ? tutar.toLocaleString('tr-TR') : String(tutar ?? 0);
  const ek = birim ? (tur === 'inci' ? ' İnci' : tur === 'ruh' ? ' Ruh Kristali' : ' Altın') : '';
  return `<span class="para-deger ${tur}">${paraIkonHTML(tur, boyut)}<span>${isaret}${sayi}${ek}</span></span>`;
}

/**
 * Sol üst HUD ile birebir aynı mini bakiye çubuğu (.aoe-mini-bar).
 */
export function aoeMiniBakiyeHTML(altin, inci, { altinId = '', inciId = '', ruhKristal = null, ruhId = '' } = {}) {
  const aStr = Math.floor(Number(altin) || 0).toLocaleString('tr-TR');
  const iStr = Math.floor(Number(inci) || 0).toLocaleString('tr-TR');
  const ruhBolme = ruhKristal !== null
    ? `<div class="aoe-bolme">
      <div class="aoe-ikon ruh">${RUH_KRISTAL_SVG}</div>
      <div><span class="aoe-etiket" style="color:#c294f2">Ruh Kristali</span><span class="aoe-deger ruh"${ruhId ? ` id="${ruhId}"` : ''}>${Math.floor(Number(ruhKristal) || 0).toLocaleString('tr-TR')}</span></div>
    </div>`
    : '';
  return `<div class="aoe-mini-bar">
    <div class="aoe-bolme">
      <div class="aoe-ikon">${ALTIN_SVG}</div>
      <div><span class="aoe-etiket">Altın</span><span class="aoe-deger"${altinId ? ` id="${altinId}"` : ''}>${aStr}</span></div>
    </div>
    <div class="aoe-bolme">
      <div class="aoe-ikon inci">${INCI_SVG}</div>
      <div><span class="aoe-etiket" style="color:#86c8de">İnci</span><span class="aoe-deger inci"${inciId ? ` id="${inciId}"` : ''}>${iStr}</span></div>
    </div>
    ${ruhBolme}
  </div>`;
}
