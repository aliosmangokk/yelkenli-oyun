import { AYAR } from '../../shared/sim.js';
import { floatRenk } from './render/gemi.js';

// Yelken renk serileri: her düşen yelken bir seri + 0.000–1.000 arası float + desen tohumu alır.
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

export function floatKademe(f) {
  if (f < .07) return { ad: 'Tersane Çıkışı', renk: '#4ff0a0', kisa: 'PARLAK' };
  if (f < .15) return { ad: 'Tuz Görmemiş', renk: '#7dd8ff', kisa: 'TEMİZ' };
  if (f < .38) return { ad: 'Açık Deniz', renk: '#d9e3ec', kisa: 'ORTA' };
  if (f < .45) return { ad: 'Fırtına Yorgunu', renk: '#e5b869', kisa: 'SOLUK' };
  if (f < .95) return { ad: 'Savaş Eskisi', renk: '#c78a58', kisa: 'YIPRANMIŞ' };
  return { ad: 'Lanetli Hayalet', renk: '#a8ffcf', kisa: 'LANETLİ' };
}

let siraId = 1;
export function yelkenOlustur(seriId, f, tohum) {
  const s = YELKEN_SERILERI.find(x => x.id === seriId) || YELKEN_SERILERI[0];
  const fl = Math.max(0, Math.min(.9999, f));
  return {
    id: 'y_' + (siraId++) + '_' + Math.floor(Math.random() * 9999),
    tip: 'yelken',
    seriId: s.id,
    ad: s.ad + ' Yelkeni',
    temelRenk: s.temelRenk,
    amblem: s.amblem,
    amblem2: s.amblem2,
    float: fl,
    tohum: tohum ?? Math.floor(Math.random() * 999) + 1
  };
}

export function rastgeleYelken(rnd = Math.random) {
  const seri = YELKEN_SERILERI[Math.floor(rnd() * YELKEN_SERILERI.length)];
  // Ağırlıklı float: çoğunluk orta/yıpranmış, %14 çok parlak Tersane Çıkışı (<0.07), %6 Lanetli Hayalet (0.95+)
  const zar = rnd();
  let f;
  if (zar < .14) f = rnd() * .069;
  else if (zar < .32) f = .07 + rnd() * .08;
  else if (zar < .62) f = .15 + rnd() * .25;
  else if (zar < .94) f = .40 + rnd() * .54;
  else f = .95 + rnd() * .049;
  return yelkenOlustur(seri.id, f, Math.floor(rnd() * 999) + 1);
}

// Metin2 kutusu için gerçek float renkli mini yelken SVG'si
function yelkenIkonSVG(esya) {
  const c = floatRenk(esya.temelRenk, esya.float);
  const f = esya.float;
  const parilti = f < .07 ? '<path d="M11 10 L29 10" stroke="#fff7cc" stroke-width="1.4" opacity=".85"/>' : '';
  const yama = f > .42 ? '<rect x="13" y="21" width="7" height="6" rx="1" fill="rgba(70,48,24,.55)" stroke="rgba(25,15,5,.6)" stroke-width=".7"/>' : '';
  const yirtik = f > .72 ? '<circle cx="26" cy="17" r="2.2" fill="rgba(20,12,6,.75)"/>' : '';
  return `<svg viewBox="0 0 40 40" fill="none">
    <line x1="20" y1="4" x2="20" y2="36" stroke="#6a4b2c" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="8" y1="8" x2="32" y2="8" stroke="#85603a" stroke-width="2" stroke-linecap="round"/>
    <path d="M9 9 Q20 12 31 9 L29 29 Q20 33 11 29 Z" fill="${c}" stroke="${f < .07 ? '#f0c869' : '#2a1c10'}" stroke-width="1.3"/>
    <circle cx="20" cy="19.5" r="4.5" fill="none" stroke="${esya.amblem}" stroke-width="1.3" opacity="${Math.max(.35, .9 - f * .45)}"/>
    ${parilti}${yama}${yirtik}
  </svg>`;
}

const KAYIT_ANAHTAR = 'yelkenli_envanter_v1';
const KUTU_SAYISI = 30; // 5x6 Metin2 ızgarası

export function envanterKur({ yelkenTakildi, sesDusen, ganimetBildir, canvasEl }) {
  const panel = document.getElementById('env-panel');
  const izgara = document.getElementById('env-izgara');
  const kapatBtn = document.getElementById('env-kapat');
  const gemiAlan = document.getElementById('env-gemi-drop');
  const gemiYelkenEl = document.getElementById('env-gemi-yelkenler');
  const takiliBilgi = document.getElementById('env-takili-bilgi');
  const tooltip = document.getElementById('env-tooltip');
  const yeniRozet = document.getElementById('alt-env-rozet');

  let acik = false, okunmamis = 0, suruklenenIdx = -1;
  let kutular = Array(KUTU_SAYISI).fill(null);
  let takili = yelkenOlustur('fildisi', .05, 101);

  // Önceki kayıt varsa yükle, yoksa düşük/yüksek floatı hemen kıyaslayabilsin diye 3 başlangıç yelkeni koy
  function yukle() {
    try {
      const ham = JSON.parse(localStorage.getItem(KAYIT_ANAHTAR) || 'null');
      if (ham && Array.isArray(ham.kutular) && ham.takili) {
        kutular = Array.from({ length: KUTU_SAYISI }, (_, i) => ham.kutular[i] || null);
        takili = ham.takili;
        return;
      }
    } catch {}
    kutular[0] = yelkenOlustur('zumrut', .024, 777); // Çok parlak yeşil (Tersane Çıkışı)
    kutular[1] = yelkenOlustur('zumrut', .842, 412); // Soluk/kahverengimsi yeşil (Savaş Eskisi)
    kutular[2] = yelkenOlustur('kizil', .118, 256);  // Tuz Görmemiş Kızıl Korsan
  }
  function kaydet() {
    try { localStorage.setItem(KAYIT_ANAHTAR, JSON.stringify({ kutular, takili })); } catch {}
  }

  function gemiOnizlemeCiz() {
    const c = floatRenk(takili.temelRenk, takili.float);
    const k = floatKademe(takili.float);
    const f = takili.float;
    // Sol sütundaki gemi siluetinin yelken renklerini canlı boya
    gemiYelkenEl.querySelectorAll('.oniz-yelken').forEach(p => {
      p.setAttribute('fill', c);
      p.setAttribute('stroke', f < .07 ? '#f5d278' : f >= .95 ? '#96ffd0' : '#2c1e12');
    });
    gemiYelkenEl.querySelectorAll('.oniz-arma').forEach(p => {
      p.setAttribute('stroke', takili.amblem);
      p.setAttribute('opacity', Math.max(.32, .9 - f * .5).toFixed(2));
    });
    const yamaGoster = f > .42 ? '1' : '0';
    gemiYelkenEl.querySelectorAll('.oniz-yama').forEach(p => p.setAttribute('opacity', yamaGoster));
    const yuzde = (f * 100).toFixed(1);
    takiliBilgi.innerHTML = `
      <div class="env-tb-ad" style="color:${k.renk}">${takili.ad}</div>
      <div class="env-tb-alt"><span>${k.ad}</span><span>Float: <b>${f.toFixed(4)}</b></span></div>
      <div class="env-float-bar"><div class="env-float-pin" style="left:${yuzde}%"></div></div>
    `;
  }

  function tooltipGoster(esya, e) {
    if (!esya) { tooltip.style.display = 'none'; return; }
    const k = floatKademe(esya.float);
    const c = floatRenk(esya.temelRenk, esya.float);
    const yuzde = (esya.float * 100).toFixed(1);
    tooltip.innerHTML = `
      <div class="tt-baslik"><span class="tt-renk" style="background:${c}"></span><b style="color:${k.renk}">${esya.ad}</b></div>
      <div class="tt-kademe" style="color:${k.renk}">${k.ad} · #${esya.tohum}</div>
      <div class="tt-satir"><span>Yıpranma (Float)</span><b>${esya.float.toFixed(4)}</b></div>
      <div class="env-float-bar"><div class="env-float-pin" style="left:${yuzde}%"></div></div>
      <div class="tt-ipucu">Sürükleyip gemi yelkeninin üzerine bırak</div>
    `;
    tooltip.style.display = 'block';
    const x = Math.min(innerWidth - 235, e.clientX + 16), y = Math.min(innerHeight - 145, e.clientY + 14);
    tooltip.style.left = x + 'px'; tooltip.style.top = y + 'px';
  }
  function tooltipGizle() { tooltip.style.display = 'none'; }

  function tak(slotIdx) {
    const esya = kutular[slotIdx];
    if (!esya || esya.tip !== 'yelken') return false;
    const eski = takili;
    takili = esya;
    kutular[slotIdx] = eski;
    tooltipGizle();
    kaydet();
    yelkenTakildi(takili);
    ciz();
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
        const k = floatKademe(esya.float);
        hucre.style.borderColor = esya.float < .07 ? 'rgba(79,240,160,.75)' : esya.float >= .95 ? 'rgba(168,255,207,.8)' : 'rgba(218,176,98,.42)';
        hucre.draggable = true;
        hucre.innerHTML = `${yelkenIkonSVG(esya)}<span class="env-fl" style="color:${k.renk}">${esya.float.toFixed(2)}</span>`;
        hucre.addEventListener('dragstart', e => {
          suruklenenIdx = i;
          hucre.classList.add('surukleniyor');
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(i));
          gemiAlan.classList.add('hedef-hazir');
          tooltipGizle();
        });
        hucre.addEventListener('dragend', () => {
          suruklenenIdx = -1;
          hucre.classList.remove('surukleniyor');
          gemiAlan.classList.remove('hedef-hazir', 'hedef-ustu');
        });
        hucre.addEventListener('mouseenter', e => tooltipGoster(esya, e));
        hucre.addEventListener('mousemove', e => tooltipGoster(esya, e));
        hucre.addEventListener('mouseleave', tooltipGizle);
        hucre.addEventListener('dblclick', () => tak(i));
      }
      // Kutular arası sürükle-bırak (yer değiştirme)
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

  // Paneldeki gemi yelkeni üzerine bırakma
  gemiAlan.addEventListener('dragover', e => { if (suruklenenIdx >= 0) { e.preventDefault(); gemiAlan.classList.add('hedef-ustu'); } });
  gemiAlan.addEventListener('dragleave', () => gemiAlan.classList.remove('hedef-ustu'));
  gemiAlan.addEventListener('drop', e => {
    e.preventDefault(); gemiAlan.classList.remove('hedef-ustu', 'hedef-hazir');
    if (suruklenenIdx >= 0) { tak(suruklenenIdx); suruklenenIdx = -1; }
  });

  // Doğrudan 3D canlı gemi (canvas) üzerine sürükleyip bırakma desteği!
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

  // Düşman batırıldığında belirli yüzde ile yelken düşür
  function dusmanGanimeti() {
    if (Math.random() > AYAR.yelkenDusmeSansi) return null;
    const bos = kutular.findIndex(x => !x);
    if (bos === -1) {
      ganimetBildir('Envanter dolu! (Z ile açıp yer açabilirsin)');
      return null;
    }
    const yeni = rastgeleYelken();
    kutular[bos] = yeni;
    if (!acik) okunmamis++;
    kaydet();
    ciz();
    sesDusen();
    const k = floatKademe(yeni.float);
    ganimetBildir(`Yelken düştü: ${yeni.ad} · Float ${yeni.float.toFixed(3)} (${k.ad})`, k.renk);
    return yeni;
  }

  yukle();
  yelkenTakildi(takili, true);
  ciz();

  return {
    get acik() { return acik; },
    get takili() { return takili; },
    acKapa,
    dusmanGanimeti,
    kutular: () => kutular
  };
}
