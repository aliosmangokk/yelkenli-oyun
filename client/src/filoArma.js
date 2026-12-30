// Filo kısaltması arması (Kılıçlı Kalkan): tek renkten üretilen SVG. İsim plakası, filo paneli ve filo-onizleme.html kullanır.
// `metin` kisaltmaTemizle'den, `renk` filoRenkDogrula'dan geçmiş olmalıdır; ikisi de SVG'ye olduğu gibi yazılır.
export { FILO_RENKLERI, kisaltmaTemizle } from '../../shared/filo.js';

const karistir = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
let olcer = null, sira = 0;
function puntoBul(metin, enCok, genislik) {
  olcer ??= document.createElement('canvas').getContext('2d');
  olcer.font = `700 ${enCok}px Georgia`;
  // Üstten ya da alttan işaretli harfler (İ, Ğ, Ş) çerçeveye değmesin diye biraz küçülür
  return Math.min(enCok * (/[ÂÇĞİÎÖŞÜ]/.test(metin) ? .86 : 1), enCok * genislik / Math.max(1, olcer.measureText(metin).width));
}
const gr = (id, duraklar, yon = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${yon}>${duraklar.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const PIRINC = [[0, '#fff3c6'], [.28, '#d9a94f'], [.55, '#7a4c18'], [.78, '#c48e3d'], [1, '#4b2c0c']];
const FILDISI = [[0, '#fffdf2'], [.5, '#ffe9b4'], [1, '#d9a85a']];

// Her armanın renk geçişi kendi kimliğini taşır: ortak kimlikte, tanımın ilk kopyası gizli bir plakadaysa diğer armalar boyasız kalır
export function filoArma(metin, renk) {
  const k = `fa${++sira}`, acik = karistir(renk, '#ffffff', .45), koyu = karistir(renk, '#05060a', .62), derin = karistir(renk, '#040508', .84);
  const yazi = (x, y, en, gen, ek) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${puntoBul(metin, en, gen).toFixed(1)}" ${ek}>${metin}</text>`;
  const kabartma = (x, y, en, gen) => yazi(x, y + 1.3, en, gen, 'fill="#000" fill-opacity=".75"') + yazi(x, y, en, gen, `fill="url(#${k}y)" stroke="#1a0d04" stroke-width=".9" paint-order="stroke"`);
  const kilic = `<path d="M3.500 2.500L9 4.500 51 35.500l-2.500 3.200L6 7.500z" fill="url(#${k}c)" stroke="#0a0c0f" stroke-width="1.100" stroke-linejoin="round"/><path d="M46.500 40.500l7-9" stroke="#1c0f04" stroke-width="4.400" stroke-linecap="round"/><path d="M46.500 40.500l7-9" stroke="#e0b059" stroke-width="2.500" stroke-linecap="round"/><path d="M51.500 37l5.500 4" stroke="#1c0f04" stroke-width="4.600" stroke-linecap="round"/><path d="M51.500 37l5.500 4" stroke="#8d5a22" stroke-width="2.800" stroke-linecap="round"/>`;
  const kalkan = 'M10 6.500C18 7 26 5.500 32 2.500c6 3 14 4.500 22 4v15C54 32 44 38.500 32 42.500 20 38.500 10 32 10 21.500z';
  return `<svg class="fa" viewBox="0 0 64 44" role="img" aria-label="${metin}"><defs>${gr(k + 'c', [[0, '#ffffff'], [.5, '#aab6c0'], [1, '#56626c']])}${gr(k + 'p', PIRINC)}${gr(k + 'm', [[0, acik], [.25, renk], [.8, koyu], [1, derin]])}${gr(k + 'y', FILDISI)}</defs>
      ${kilic}<g transform="translate(64 0) scale(-1 1)">${kilic}</g>
      <path d="${kalkan}" fill="url(#${k}p)" stroke="#100903" stroke-width="1.400"/>
      <path d="${kalkan}" fill="url(#${k}m)" stroke="#1b0f05" stroke-width="1.300" transform="translate(32 22) scale(.87) translate(-32 -22)"/>
      <path d="M32 6.200v32.600C22 35 13.500 29.500 13.500 21.500V9.500C20 9.600 27 8.500 32 6.200z" fill="#fff" fill-opacity=".13"/>
      ${kabartma(32, 26.500, 18, 37)}</svg>`;
}

// Filo Seviyesi çelengi (shared/filoEmek.js · armaCelenk): 1 bronz, 2 gümüş, 3 altın, 4 taçlı altın. Armanın arkasında durur
const CELENK = [null, ['#e0a676', '#7d4a26'], ['#f2f5f7', '#7f8d98'], ['#ffe9a6', '#a8741d'], ['#fff3c4', '#b9801f']];
export function celenk(kademe) {
  if (!CELENK[kademe]) return '';
  const [acik, koyu] = CELENK[kademe], id = `fc${++sira}`;
  let y = '';
  for (let i = 0; i < 11; i++) for (const ic of [0, 1]) {
    const a = (100 - i * 13.5) * Math.PI / 180, R = 47 - i * .25, x0 = Math.cos(a) * R, y0 = Math.sin(a) * R, boy = 13.5 - i * .5;
    y += `<path transform="translate(${x0.toFixed(1)} ${y0.toFixed(1)}) rotate(${((a * 180 / Math.PI) - 90 + (ic ? -34 : 30)).toFixed(1)})" d="M0 0C${(boy * .3).toFixed(1)} -3.6 ${(boy * .75).toFixed(1)} -3 ${boy} 0C${(boy * .75).toFixed(1)} 2.6 ${(boy * .3).toFixed(1)} 2.6 0 0Z"/>`;
  }
  const tac = kademe === 4 ? '<path d="M-11 -45L-14 -58L-6 -51L0 -62L6 -51L14 -58L11 -45Z"/>' : '';
  return `<svg class="fc" viewBox="-66 -66 132 132" aria-hidden="true"><defs>${gr(id, [[0, acik], [1, koyu]])}</defs><g fill="url(#${id})" stroke="#150b04" stroke-width=".7">${y}<g transform="scale(-1 1)">${y}</g>${tac}</g></svg>`;
}
