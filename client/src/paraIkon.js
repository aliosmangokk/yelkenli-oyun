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

export const RUH_KRISTAL_URL = '/hud/ruh_kristali.webp';
export const RUH_KRISTAL_HTML = `<img src="${RUH_KRISTAL_URL}" alt="" aria-hidden="true" draggable="false"/>`;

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
export function aoeMiniBakiyeHTML(altin, inci, { altinId = '', inciId = '' } = {}) {
  const aStr = Math.floor(Number(altin) || 0).toLocaleString('tr-TR');
  const iStr = Math.floor(Number(inci) || 0).toLocaleString('tr-TR');
  return `<div class="aoe-mini-bar">
    <div class="aoe-bolme">
      <div class="aoe-ikon">${ALTIN_SVG}</div>
      <div><span class="aoe-etiket">Altın</span><span class="aoe-deger"${altinId ? ` id="${altinId}"` : ''}>${aStr}</span></div>
    </div>
    <div class="aoe-bolme">
      <div class="aoe-ikon inci">${INCI_SVG}</div>
      <div><span class="aoe-etiket" style="color:#86c8de">İnci</span><span class="aoe-deger inci"${inciId ? ` id="${inciId}"` : ''}>${iStr}</span></div>
    </div>
  </div>`;
}
