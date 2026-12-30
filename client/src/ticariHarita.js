// [M] · Ticari Harita: denizlerin sahibi filolar, market fiyatı (± %) ve en ucuz limana giden rota.
// Veri canlıdır (filoAda); kural shared/filoAda.js'te. Market penceresindeki haraç şeridi de buradadır.
import './ticariHarita.css';
import { HARITA_DUZENI, haritaKomsulari } from '../../shared/haritaDuzeni.js';
import { DENIZ_ADI } from '../../shared/ticaret.js';
import { filoAdasiVar } from '../../shared/filoAdaYer.js';
import { kesintiOrani, kesintiPayOrani, kesintiliFiyat } from '../../shared/filoAda.js';
import { filoArma } from './filoArma.js';

const Y = .5625, ORNEK = 10000; // harita resmi 16:9
// ticaret15.webp üzerindeki adalar (%)
const YER = {
  kanada: [16, 28], cam: [32.5, 22], map2: [50, 26], sibirya: [67.5, 21], japonya: [84, 27],
  karayip: [17.5, 54], endulus: [33, 49], map3: [49, 52], baharat: [67, 49.5], cin: [83.5, 53],
  map1: [16.5, 79], afrika: [32, 75], misir: [50, 79.5], muson: [67.5, 72], avustralya: [83, 76]
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const para = n => n.toLocaleString('tr-TR');
export const oranYaz = o => o > 0 ? `+%${o}` : o < 0 ? `−%${-o}` : '%0';
const sinif = o => o < 0 ? 'iyi' : o ? 'kotu' : 'orta';

// Açık denizlerden kenar kenar gidilen en kısa yol (iki uç dahil); yol yoksa null
export function denizYolu(bas, son, acikMi) {
  const kuyruk = [[bas]], gorulen = new Set([bas]);
  while (kuyruk.length) {
    const yol = kuyruk.shift(), u = yol[yol.length - 1];
    if (u === son) return yol;
    for (const { id } of haritaKomsulari(u)) if (!gorulen.has(id) && acikMi(id)) { gorulen.add(id); kuyruk.push([...yol, id]); }
  }
  return null;
}

// Aynı filonun yakın denizleri birbirine akan tek mürekkep lekesi olur
function sular(durum) {
  const filolar = new Map();
  for (const [id, d] of durum) if (d.sahip) filolar.set(d.sahip.id, [...(filolar.get(d.sahip.id) || []), id]);
  return [...filolar.values()].map(idler => {
    const p = idler.map(id => YER[id]), renk = esc(durum.get(idler[0]).sahip.renk);
    const bag = p.flatMap((a, i) => p.slice(i + 1).filter(b => Math.hypot(a[0] - b[0], (a[1] - b[1]) * Y) < 19)
      .map(b => `<line x1="${a[0]}" y1="${a[1] * Y}" x2="${b[0]}" y2="${b[1] * Y}" stroke-width="11"/>`)).join('');
    return `<g filter="url(#tck)"><g fill="${renk}" stroke="${renk}" stroke-linecap="round">${bag}${p.map(a => `<ellipse cx="${a[0]}" cy="${a[1] * Y}" rx="7.8" ry="6.24"/>`).join('')}</g></g>`;
  }).join('');
}
const SU_FILTRE = `<defs><clipPath id="tcp"><polygon points="15.2,5.51 88.5,5.51 88.5,43.88 86.3,44.72 85.3,47.25 86.2,49.78 87,51.13 11.3,51.13 11.3,10.24 13.8,8.44"/></clipPath>
  <filter id="tck" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".13" numOctaves="4" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4.2" xChannelSelector="R" yChannelSelector="G" result="a"/>
  <feMorphology in="a" operator="erode" radius=".28" result="k"/><feGaussianBlur in="k" stdDeviation=".28" result="kb"/><feComposite in="a" in2="kb" operator="out" result="cizgi"/><feGaussianBlur in="a" stdDeviation="1.5" result="y"/><feComposite in="a" in2="y" operator="arithmetic" k1="-.8" k2="1" k3="0" k4="0" result="kenar"/>
  <feComponentTransfer in="a" result="ic"><feFuncA type="linear" slope=".2"/></feComponentTransfer><feComponentTransfer in="kenar" result="kn"><feFuncA type="linear" slope=".55"/></feComponentTransfer>
  <feComponentTransfer in="cizgi" result="cz"><feFuncR type="linear" slope=".55"/><feFuncG type="linear" slope=".55"/><feFuncB type="linear" slope=".55"/><feFuncA type="linear" slope=".7"/></feComponentTransfer>
  <feMerge><feMergeNode in="ic"/><feMergeNode in="kn"/><feMergeNode in="cz"/></feMerge></filter></defs>`;

// Gemi işareti adanın yolun başladığı yanında durur (batıya çıkılıyorsa solda)
const gemiYeri = (burada, yol) => [YER[burada][0] + (yol?.length > 1 && YER[yol[1]][0] < YER[burada][0] - 8 ? -6.6 : 6.6), YER[burada][1] + 3];
// Kırmızı kesik rota: gemiden çıkan yumuşak eğri, ucunda çarpı
function rotaCiz(yol) {
  if (!yol || yol.length < 2) return '';
  const n = yol.map(id => [YER[id][0], (YER[id][1] + 4) * Y]);
  const [gx, gy] = gemiYeri(yol[0], yol);
  n[0] = [gx, gy * Y];
  let d = `M${n[0]}`;
  for (let i = 1; i < n.length; i++) {
    const [ax, ay] = n[i - 1], [bx, by] = n[i], kay = i % 2 ? .1 : -.1;
    d += ` Q${(ax + bx) / 2 - (by - ay) * kay} ${(ay + by) / 2 + (bx - ax) * kay} ${bx} ${by}`;
  }
  const [x, y] = n[n.length - 1];
  return `<path d="${d}" fill="none" stroke="#8e1f14" stroke-width=".4" stroke-dasharray="1.1 .8" stroke-linecap="round"/><path d="M${x - .8} ${y - .7}l1.6 1.4m0-1.4l-1.6 1.4" stroke="#8e1f14" stroke-width=".5" stroke-linecap="round"/>`;
}

const filoAd = d => `<b style="color:color-mix(in srgb,${esc(d.sahip.renk)} 62%,#fff)">${esc(d.sahip.ad)}</b>`;
const fiyatSoz = o => o < 0 ? `Yüz altınlık malı ${100 + o} altına veriyorlar.` : o ? `Yüz altınlık mala ${100 + o} altın istiyorlar.` : 'Fiyata dokunmamışlar, mal değerinde.';
// Kervanbaşı yalnız gerçek durumu söyler: seçili denizin sahibi ve fiyatı, sonra en ucuz yer
function soz(sec, durum, enUcuz, burada) {
  const d = durum.get(sec), o = kesintiOrani(d), u = kesintiOrani(durum.get(enUcuz));
  if (![...durum.values()].some(x => x.sahip)) return 'Hiçbir denizin sahibi yok kaptan. Kimse haraç kesmiyor, mal her limanda aynı fiyata.';
  const ilk = d.sahip ? `${DENIZ_ADI[sec]} ${filoAd(d)} filosunun elinde. ${fiyatSoz(o)}` : `${DENIZ_ADI[sec]} sahipsiz. Orada kimse haraç kesmez, mal değerinde.`;
  const son = o > u ? `Ucuz mal arıyorsan rotan ${DENIZ_ADI[enUcuz]} olsun.` : sec === burada ? 'Bundan ucuz liman yok, ambarını burada doldur.' : 'Gidebileceğin en ucuz liman orası.';
  return `${ilk} ${son}`;
}

// secili boşsa en ucuz deniz seçilir. haritaGiris(id) → { acik, sebep }
export function ticariHTML({ ada, burada, secili, haritaGiris, gemiIkon }) {
  const idler = HARITA_DUZENI.flat(), durum = new Map(idler.map(id => [id, ada.al(id)]));
  const acikMi = id => haritaGiris(id).acik, icinde = !!YER[burada];
  const yol = id => icinde ? denizYolu(burada, id, acikMi) : null, oran = id => kesintiOrani(durum.get(id));
  let enUcuz = icinde ? burada : 'map3', enYol = 1;
  for (const id of idler) {
    const y = yol(id);
    if (y && (oran(id) < oran(enUcuz) || (oran(id) === oran(enUcuz) && y.length < enYol))) { enUcuz = id; enYol = y.length; }
  }
  const sec = YER[secili] ? secili : enUcuz, secYol = yol(sec), giris = haritaGiris(sec);
  const adalar = idler.map((id, i) => {
    const d = durum.get(id), [x, y] = YER[id], o = oran(id);
    return `${d.sahip ? `<span class="tc-arma" style="left:${x - (x < 20 ? 3.2 : 4.6)}%;top:${y - 8}%">${filoArma(d.sahip.kisaltma, d.sahip.renk)}</span>` : ''}
      <span class="tc-muhur tc-${sinif(o)}" style="left:${x + (x > 80 ? 3.2 : 5)}%;top:${y - 7.2}%;--d:${(i * 37) % 25 - 12}deg"><i>${oranYaz(o)}</i></span>
      <button type="button" class="tc-ada${id === sec ? ' secili' : ''}" data-ticari-sec="${id}" style="left:${x}%;top:${y}%" aria-label="${DENIZ_ADI[id]}, market fiyatı ${oranYaz(o)}"></button>
      <span class="tc-yazi" style="left:${id === 'avustralya' ? 81 : x}%;top:${y + (y > 70 ? 7.9 : 9.4)}%"><b class="tc-ad">${DENIZ_ADI[id]}</b><b class="tc-filo" style="color:${d.sahip ? `color-mix(in srgb,${esc(d.sahip.renk)} 48%,#1d0c04)` : '#3f5f34'}">${d.sahip ? esc(d.sahip.ad) : filoAdasiVar(id) ? 'Sahipsiz' : 'Serbest Liman'}</b></span>`;
  }).join('');
  const tarti = id => `<div><span>${DENIZ_ADI[id]}</span><b class="tc-f-${sinif(oran(id))}">${para(kesintiliFiyat(ORNEK, oran(id)))}</b></div>`;
  const dugme = sec === burada ? '' : !giris.acik ? `<button type="button" class="atlas-yelken-btn" disabled>${esc(giris.sebep || 'Bu deniz kapalı')}</button>`
    : secYol ? `<button type="button" class="atlas-yelken-btn" data-ticari-git="${sec}">Yelken Aç · ${DENIZ_ADI[sec]}</button>` : '<button type="button" class="atlas-yelken-btn" disabled>Yol üstündeki denizler kapalı</button>';
  return `<div class="atlas-p-govde">
    <div class="tc-harita"><img src="/atlas/ticaret15.webp" alt="Ticari harita" draggable="false">
      <svg class="tc-su" viewBox="0 0 100 56.25" aria-hidden="true">${SU_FILTRE}<g clip-path="url(#tcp)">${sular(durum)}</g></svg>
      <svg class="tc-yol" viewBox="0 0 100 56.25" aria-hidden="true">${rotaCiz(secYol)}</svg>
      ${adalar}${icinde ? `<span class="tc-gemi" style="left:${gemiYeri(burada, secYol)[0]}%;top:${gemiYeri(burada, secYol)[1]}%">${gemiIkon}</span>` : ''}</div>
    <aside class="tc-anlati"><img src="/liman-portre/tuccar.webp" alt="">
      <div class="tc-ic"><p class="tc-soz">“${soz(sec, durum, enUcuz, burada)}”</p><span class="tc-kim">Kervanbaşı</span>
        <div class="tc-tarti${icinde && sec !== burada ? '' : ' tek'}"><em>${para(ORNEK)} altınlık malın fiyatı</em>${icinde && sec !== burada ? tarti(burada) : ''}${tarti(sec)}</div>${dugme}</div></aside>
  </div>`;
}

// Market ve Tersane penceresinin üstündeki şerit; deniz sahipsizse boştur
export function haracSeridiHTML(d) {
  if (!d?.sahip) return '';
  const o = kesintiOrani(d);
  return `<span class="hs-arma">${filoArma(d.sahip.kisaltma, d.sahip.renk)}</span><span>Bu denizin hâkimi <b>${esc(d.sahip.ad)}</b></span>
    <span class="hs-sag">Fiyatlar <b class="tc-f-${sinif(o)}">${o ? `%${Math.abs(o)} ${o > 0 ? 'pahalı' : 'ucuz'}` : 'normal'}</b></span><span>Filonun Haracı <b>%${kesintiPayOrani(d)}</b></span>`;
}
