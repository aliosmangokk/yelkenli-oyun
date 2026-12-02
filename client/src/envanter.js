import { AYAR } from '../../shared/sim.js';
import { floatRenk } from './render/gemi.js';

// Yelken renk serileri: her düşen yelken bir seri + %0–100 (0.00–1.00) arası float + desen tohumu alır.
export const YELKEN_SERILERI = [
  { id: 'zumrut', ad: 'Zümrüt Yeşili', temelRenk: '#1fb05c', amblem: '#f5d46b', amblem2: '#ffffff' },
  { id: 'kizil', ad: 'Kızıl Korsan', temelRenk: '#c82b22', amblem: '#f3c65f', amblem2: '#1a1512' },
  { id: 'kraliyet', ad: 'Kraliyet Mavisi', temelRenk: '#2864c8', amblem: '#f5d46b', amblem2: '#ffffff' },
  { id: 'altin', ad: 'Altın Güneş', temelRenk: '#e0a524', amblem: '#2b1b0c', amblem2: '#fff2c2' },
  { id: 'gece', ad: 'Gece Kartalı', temelRenk: '#222d3a', amblem: '#ebb849', amblem2: '#d94534' },
  { id: 'mor', ad: 'Fırtına Moru', temelRenk: '#7c34bd', amblem: '#f2d98c', amblem2: '#ffffff' },
  { id: 'turkuaz', ad: 'Lagün Turkuazı', temelRenk: '#1ca6a6', amblem: '#fff3d1', amblem2: '#143038' },
  { id: 'fildisi', ad: 'Fildişi İpek', temelRenk: '#f2ede2', amblem: '#232830', amblem2: '#c99b32' }
];

// Gövde boyaları: sürükle-bırak ile geminin gövde rengi, şeridi, süslemesi ve direk tonunu değiştirir.
export const GOVDE_BOYALARI = [
  { id: 'maun', ad: 'Koyu Maun & Altın', govde: '#5a3118', serit: '#d8a638', susleme: '#e5b842', direk: '#2b1a0e' },
  { id: 'lacivert', ad: 'Kraliyet Laciverti', govde: '#1c2c4a', serit: '#e0b341', susleme: '#f0c85c', direk: '#241c16' },
  { id: 'komur', ad: 'Kömür Siyahı & Altın', govde: '#1e2228', serit: '#cfa132', susleme: '#e8b948', direk: '#141518' },
  { id: 'fildisi_g', ad: 'Fildişi & Gümüş', govde: '#e8e2d5', serit: '#7c8b99', susleme: '#d4dce4', direk: '#4a3829' },
  { id: 'kizil_g', ad: 'Kızıl Meşe', govde: '#4a1b16', serit: '#d8a43a', susleme: '#e8b74c', direk: '#1c1514' },
  { id: 'zumrut_g', ad: 'Zümrüt Zırh', govde: '#16382b', serit: '#2cc26e', susleme: '#ebd06b', direk: '#19221d' }
];

// Yüzde (%) dilimli yamalı Float kademeleri (sıfır ekstra 3D maliyet).
export function floatKademe(f) {
  const y = Math.round(f * 100);
  if (f < .10) return { ad: 'Tersane Çıkışı', renk: '#4ff0a0', yama: '0 yama · Parlak İpek', yuzde: y };
  if (f < .30) return { ad: 'Tuz Görmemiş', renk: '#7dd8ff', yama: '1 küçük yama', yuzde: y };
  if (f < .55) return { ad: 'Açık Deniz', renk: '#e2e6ec', yama: '2 kumaş yama · Hafif soluk', yuzde: y };
  if (f < .80) return { ad: 'Sıradan / Yıpranmış', renk: '#dca86a', yama: '4 kahve yama · Soluk bez', yuzde: y };
  return { ad: 'Ağır Savaş Eskisi', renk: '#b87d4b', yama: '6 çuval yama · Kahverengi & isli', yuzde: y };
}

let siraId = 1;
export function yelkenOlustur(seriId, f, tohum) {
  const s = YELKEN_SERILERI.find(x => x.id === seriId) || YELKEN_SERILERI[0];
  const fl = Math.max(0, Math.min(.9999, f));
  return {
    id: 'y_' + (siraId++) + '_' + Math.floor(Math.random() * 9999),
    tip: 'yelken', seriId: s.id, ad: s.ad + ' Yelkeni',
    temelRenk: s.temelRenk, amblem: s.amblem, amblem2: s.amblem2,
    float: fl, tohum: tohum ?? Math.floor(Math.random() * 999) + 1
  };
}

export function govdeOlustur(boyaId) {
  const b = GOVDE_BOYALARI.find(x => x.id === boyaId) || GOVDE_BOYALARI[0];
  return { id: 'g_' + (siraId++) + '_' + Math.floor(Math.random() * 9999), tip: 'govde', ...b, ad: b.ad + ' Gövde' };
}

export function rastgeleYelken(rnd = Math.random) {
  const seri = YELKEN_SERILERI[Math.floor(rnd() * YELKEN_SERILERI.length)];
  const zar = rnd();
  let f;
  if (zar < .15) f = rnd() * .099;            // %0–10 Parlak
  else if (zar < .35) f = .10 + rnd() * .20;  // %10–30 Temiz
  else if (zar < .62) f = .30 + rnd() * .25;  // %30–55 Açık Deniz
  else if (zar < .85) f = .55 + rnd() * .25;  // %55–80 Sıradan Yamalı
  else f = .80 + rnd() * .199;                // %80–100 Ağır Kahverengi
  return yelkenOlustur(seri.id, f, Math.floor(rnd() * 999) + 1);
}

// Metin2 kutusu için gerçek float renkli ve yamalı mini yelken SVG'si
function yelkenIkonSVG(esya) {
  const c = floatRenk(esya.temelRenk, esya.float);
  const f = esya.float;
  const parilti = f < .10 ? '<path d="M11 10 L29 10" stroke="#fff7cc" stroke-width="1.6" opacity=".9"/>' : '';
  const yama1 = f >= .30 ? '<rect x="12" y="21" width="7" height="6" rx=".8" fill="#8b6a44" stroke="#24160a" stroke-width=".9"/>' : '';
  const yama2 = f >= .55 ? '<rect x="21" y="13" width="6.5" height="5.5" rx=".8" fill="#6f5030" stroke="#24160a" stroke-width=".9"/>' : '';
  const delik = f >= .80 ? '<circle cx="25" cy="25" r="2.1" fill="#181008"/>' : '';
  return `<svg viewBox="0 0 40 40" fill="none">
    <line x1="20" y1="4" x2="20" y2="36" stroke="#6a4b2c" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="8" y1="8" x2="32" y2="8" stroke="#85603a" stroke-width="2" stroke-linecap="round"/>
    <path d="M9 9 Q20 12 31 9 L29 29 Q20 33 11 29 Z" fill="${c}" stroke="${f < .10 ? '#f0c869' : '#2a1c10'}" stroke-width="1.3"/>
    <circle cx="20" cy="19.5" r="4.5" fill="none" stroke="${esya.amblem}" stroke-width="1.3" opacity="${Math.max(.22, .92 - f * .68)}"/>
    ${parilti}${yama1}${yama2}${delik}
  </svg>`;
}

// Gövde boyası kutu ikonu
function govdeIkonSVG(esya) {
  return `<svg viewBox="0 0 40 40" fill="none">
    <path d="M5 20 L34 19 L37 15 L31 29 Q20 33 9 29 Z" fill="${esya.govde}" stroke="${esya.susleme}" stroke-width="1.6"/>
    <path d="M9 23.5 H31" stroke="${esya.serit}" stroke-width="2.4" stroke-dasharray="4 3"/>
    <circle cx="14" cy="23.5" r="1.3" fill="#111"/><circle cx="20" cy="23.5" r="1.3" fill="#111"/><circle cx="26" cy="23.5" r="1.3" fill="#111"/>
  </svg>`;
}

const KAYIT_ANAHTAR = 'yelkenli_envanter_v2';
const KUTU_SAYISI = 30; // 5x6 Metin2 ızgarası

export function envanterKur({ yelkenTakildi, govdeTakildi, sesDusen, ganimetBildir, canvasEl }) {
  const panel = document.getElementById('env-panel');
  const izgara = document.getElementById('env-izgara');
  const kapatBtn = document.getElementById('env-kapat');
  const gemiAlan = document.getElementById('env-gemi-drop');
  const gemiYelkenEl = document.getElementById('env-gemi-yelkenler');
  const takiliBilgi = document.getElementById('env-takili-bilgi');
  const govdeSlot = document.getElementById('env-govde-slot');
  const tooltip = document.getElementById('env-tooltip');
  const yeniRozet = document.getElementById('alt-env-rozet');

  let acik = false, okunmamis = 0, suruklenenIdx = -1;
  let kutular = Array(KUTU_SAYISI).fill(null);
  let takili = yelkenOlustur('fildisi', .04, 101);
  let takiliGovde = govdeOlustur('lacivert');

  function yukle() {
    try {
      const ham = JSON.parse(localStorage.getItem(KAYIT_ANAHTAR) || 'null');
      if (ham && Array.isArray(ham.kutular) && ham.takili && ham.takiliGovde) {
        kutular = Array.from({ length: KUTU_SAYISI }, (_, i) => ham.kutular[i] || null);
        takili = ham.takili; takiliGovde = ham.takiliGovde;
        return;
      }
    } catch {}
    // Farkı 1 saniyede görmek için aynı yeşilin 3 yüzde dilimi + kızıl + 3 gövde boyası hazır gelir
    kutular[0] = yelkenOlustur('zumrut', .02, 777);  // %2 Parlak İpek (0 yama)
    kutular[1] = yelkenOlustur('zumrut', .42, 319);  // %42 Açık Deniz (2 yama)
    kutular[2] = yelkenOlustur('zumrut', .88, 512);  // %88 Ağır Savaş Eskisi (Kahverengi, 6 yama!)
    kutular[3] = yelkenOlustur('kizil', .05, 256);   // %5 Parlak Kızıl
    kutular[4] = govdeOlustur('komur');              // Kömür Siyahı & Altın Gövde
    kutular[5] = govdeOlustur('maun');               // Koyu Maun & Altın Gövde
    kutular[6] = govdeOlustur('zumrut_g');           // Zümrüt Zırh Gövde
  }
  function kaydet() {
    try { localStorage.setItem(KAYIT_ANAHTAR, JSON.stringify({ kutular, takili, takiliGovde })); } catch {}
  }

  function gemiOnizlemeCiz() {
    const c = floatRenk(takili.temelRenk, takili.float);
    const k = floatKademe(takili.float);
    const f = takili.float;
    gemiYelkenEl.querySelectorAll('.oniz-yelken').forEach(p => {
      p.setAttribute('fill', c);
      p.setAttribute('stroke', f < .10 ? '#f5d278' : '#2c1e12');
    });
    gemiYelkenEl.querySelectorAll('.oniz-arma').forEach(p => {
      p.setAttribute('stroke', takili.amblem);
      p.setAttribute('opacity', Math.max(.22, .92 - f * .68).toFixed(2));
    });
    gemiYelkenEl.querySelectorAll('.oniz-yama').forEach((p, idx) => {
      p.setAttribute('opacity', (idx === 0 && f >= .30) || (idx === 1 && f >= .55) ? '1' : '0');
    });
    const govdePath = gemiYelkenEl.querySelector('.oniz-govde');
    const seritPath = gemiYelkenEl.querySelector('.oniz-serit');
    if (govdePath) { govdePath.setAttribute('fill', takiliGovde.govde); govdePath.setAttribute('stroke', takiliGovde.susleme); }
    if (seritPath) seritPath.setAttribute('stroke', takiliGovde.serit);
    if (govdeSlot) {
      govdeSlot.innerHTML = `<span class="govde-nokta" style="background:${takiliGovde.govde};border-color:${takiliGovde.serit}"></span>${takiliGovde.ad.replace(' Gövde', '')}`;
    }
    const yuzde = (f * 100).toFixed(0);
    takiliBilgi.innerHTML = `
      <div class="env-tb-ad" style="color:${k.renk}">${takili.ad}</div>
      <div class="env-tb-alt"><span>${k.ad}</span><span><b>%${yuzde}</b> (${f.toFixed(2)})</span></div>
      <div class="env-float-bar"><div class="env-float-pin" style="left:${yuzde}%"></div></div>
    `;
  }

  function tooltipGoster(esya, e) {
    if (!esya) { tooltip.style.display = 'none'; return; }
    if (esya.tip === 'govde') {
      tooltip.innerHTML = `
        <div class="tt-baslik"><span class="tt-renk" style="background:${esya.govde};border-color:${esya.serit}"></span><b style="color:#ffd885">${esya.ad}</b></div>
        <div class="tt-kademe" style="color:#a9c4de">Gövde Boyası &amp; Süsleme</div>
        <div class="tt-ipucu">Geminin üzerine sürükleyip bırak</div>
      `;
    } else {
      const k = floatKademe(esya.float);
      const c = floatRenk(esya.temelRenk, esya.float);
      const yuzde = Math.round(esya.float * 100);
      tooltip.innerHTML = `
        <div class="tt-baslik"><span class="tt-renk" style="background:${c}"></span><b style="color:${k.renk}">${esya.ad}</b></div>
        <div class="tt-kademe" style="color:${k.renk}">${k.ad} · #${esya.tohum}</div>
        <div class="tt-satir"><span>Yıpranma (Float)</span><b>%${yuzde} (${esya.float.toFixed(3)})</b></div>
        <div class="tt-satir"><span>Durum</span><span>${k.yama}</span></div>
        <div class="env-float-bar"><div class="env-float-pin" style="left:${yuzde}%"></div></div>
        <div class="tt-ipucu">Sürükleyip geminin üzerine bırak</div>
      `;
    }
    tooltip.style.display = 'block';
    const x = Math.min(innerWidth - 240, e.clientX + 16), y = Math.min(innerHeight - 165, e.clientY + 14);
    tooltip.style.left = x + 'px'; tooltip.style.top = y + 'px';
  }
  function tooltipGizle() { tooltip.style.display = 'none'; }

  function tak(slotIdx) {
    const esya = kutular[slotIdx];
    if (!esya) return false;
    if (esya.tip === 'yelken') {
      const eski = takili; takili = esya; kutular[slotIdx] = eski;
      yelkenTakildi(takili, false);
    } else if (esya.tip === 'govde') {
      const eski = takiliGovde; takiliGovde = esya; kutular[slotIdx] = eski;
      govdeTakildi(takiliGovde, false);
    } else return false;
    tooltipGizle(); kaydet(); ciz();
    gemiAlan.classList.remove('takildi-parla'); void gemiAlan.offsetWidth; gemiAlan.classList.add('takildi-parla');
    return true;
  }

  function ciz() {
    gemiOnizlemeCiz();
    izgara.innerHTML = '';
    kutular.forEach((esya, i) => {
      const hucre = document.createElement('div');
      hucre.className = 'env-kutu' + (esya ? ' dolu' : '');
      hucre.dataset.idx = i;
      if (esya) {
        hucre.draggable = true;
        if (esya.tip === 'govde') {
          hucre.style.borderColor = 'rgba(235,195,110,.65)';
          hucre.innerHTML = `${govdeIkonSVG(esya)}<span class="env-fl" style="color:#ffd885">GÖVDE</span>`;
        } else {
          const k = floatKademe(esya.float);
          hucre.style.borderColor = esya.float < .10 ? 'rgba(79,240,160,.85)' : esya.float >= .80 ? 'rgba(166,118,74,.65)' : 'rgba(218,176,98,.42)';
          hucre.innerHTML = `${yelkenIkonSVG(esya)}<span class="env-fl" style="color:${k.renk}">%${k.yuzde}</span>`;
        }
        hucre.addEventListener('dragstart', e => {
          suruklenenIdx = i; hucre.classList.add('surukleniyor');
          e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i));
          gemiAlan.classList.add('hedef-hazir'); tooltipGizle();
        });
        hucre.addEventListener('dragend', () => {
          suruklenenIdx = -1; hucre.classList.remove('surukleniyor');
          gemiAlan.classList.remove('hedef-hazir', 'hedef-ustu');
        });
        hucre.addEventListener('mouseenter', e => tooltipGoster(esya, e));
        hucre.addEventListener('mousemove', e => tooltipGoster(esya, e));
        hucre.addEventListener('mouseleave', tooltipGizle);
        hucre.addEventListener('dblclick', () => tak(i));
      }
      hucre.addEventListener('dragover', e => { if (suruklenenIdx >= 0) { e.preventDefault(); hucre.classList.add('kutu-ustu'); } });
      hucre.addEventListener('dragleave', () => hucre.classList.remove('kutu-ustu'));
      hucre.addEventListener('drop', e => {
        e.preventDefault(); hucre.classList.remove('kutu-ustu');
        if (suruklenenIdx < 0 || suruklenenIdx === i) return;
        const tmp = kutular[i]; kutular[i] = kutular[suruklenenIdx]; kutular[suruklenenIdx] = tmp;
        suruklenenIdx = -1; kaydet(); ciz();
      });
      izgara.appendChild(hucre);
    });
    if (yeniRozet) {
      yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis);
      yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none';
    }
  }

  gemiAlan.addEventListener('dragover', e => { if (suruklenenIdx >= 0) { e.preventDefault(); gemiAlan.classList.add('hedef-ustu'); } });
  gemiAlan.addEventListener('dragleave', () => gemiAlan.classList.remove('hedef-ustu'));
  gemiAlan.addEventListener('drop', e => {
    e.preventDefault(); gemiAlan.classList.remove('hedef-ustu', 'hedef-hazir');
    if (suruklenenIdx >= 0) { tak(suruklenenIdx); suruklenenIdx = -1; }
  });
  if (canvasEl) {
    canvasEl.addEventListener('dragover', e => { if (suruklenenIdx >= 0) e.preventDefault(); });
    canvasEl.addEventListener('drop', e => {
      if (suruklenenIdx >= 0) { e.preventDefault(); tak(suruklenenIdx); suruklenenIdx = -1; }
    });
  }

  function acKapa(zorla) {
    acik = typeof zorla === 'boolean' ? zorla : !acik;
    panel.classList.toggle('acik', acik);
    if (acik) { okunmamis = 0; ciz(); }
    else tooltipGizle();
  }
  kapatBtn.addEventListener('click', () => acKapa(false));

  function dusmanGanimeti() {
    if (Math.random() > AYAR.yelkenDusmeSansi) return null;
    const bos = kutular.findIndex(x => !x);
    if (bos === -1) { ganimetBildir('Envanter dolu! (Z ile açıp yer açabilirsin)'); return null; }
    const govdeMi = Math.random() < .25;
    const yeni = govdeMi ? govdeOlustur(GOVDE_BOYALARI[Math.floor(Math.random() * GOVDE_BOYALARI.length)].id) : rastgeleYelken();
    kutular[bos] = yeni;
    if (!acik) okunmamis++;
    kaydet(); ciz(); sesDusen();
    if (govdeMi) ganimetBildir(`Gövde boyası düştü: ${yeni.ad}`, '#ffd885');
    else {
      const k = floatKademe(yeni.float);
      ganimetBildir(`Yelken düştü: ${yeni.ad} · %${k.yuzde} (${k.ad})`, k.renk);
    }
    return yeni;
  }

  yukle();
  govdeTakildi(takiliGovde, true);
  yelkenTakildi(takili, true);
  ciz();

  return { get acik() { return acik; }, get takili() { return takili; }, get takiliGovde() { return takiliGovde; }, acKapa, dusmanGanimeti, kutular: () => kutular };
}
