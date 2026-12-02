import { AYAR } from '../../shared/sim.js';
import { floatRenk } from './render/gemi.js';

// 1) YELKEN SERİLERİ — her serinin kendine has uzaktan net okunan büyük deseni var!
export const YELKEN_SERILERI = [
  { id: 'zumrut',   ad: 'Zümrüt Yeşili',   temelRenk: '#1fb05c', amblem: '#f7d872', amblem2: '#ffffff', desen: 'pusula' },
  { id: 'kizil',    ad: 'Kızıl Korsan',    temelRenk: '#c82b22', amblem: '#f5e6c8', amblem2: '#1a1512', desen: 'kurukafa' },
  { id: 'kraliyet', ad: 'Kraliyet Mavisi', temelRenk: '#2864c8', amblem: '#f6d269', amblem2: '#ffffff', desen: 'tac' },
  { id: 'altin',    ad: 'Altın Güneş',     temelRenk: '#e0a524', amblem: '#2a180a', amblem2: '#fff2c2', desen: 'gunes' },
  { id: 'gece',     ad: 'Gece Kartalı',    temelRenk: '#222d3a', amblem: '#f0be52', amblem2: '#d94534', desen: 'kurukafa' },
  { id: 'mor',      ad: 'Fırtına Moru',    temelRenk: '#7c34bd', amblem: '#ffe082', amblem2: '#ffffff', desen: 'simsek' },
  { id: 'turkuaz',  ad: 'Lagün Turkuazı',  temelRenk: '#1ca6a6', amblem: '#fff5d8', amblem2: '#143038', desen: 'capa' },
  { id: 'fildisi',  ad: 'Fildişi İpek',    temelRenk: '#f2ede2', amblem: '#232830', amblem2: '#c99b32', desen: 'pusula' }
];

// 2) GÖVDE BOYALARI (yan borda + güverte + süsleme + direk uyumlu)
export const GOVDE_BOYALARI = [
  { id: 'lacivert',  ad: 'Kraliyet Laciverti', govde: '#1c2c4a', guverte: '#2b3648', serit: '#e0b341', susleme: '#f0c85c', direk: '#241c16' },
  { id: 'maun',      ad: 'Koyu Maun & Altın',  govde: '#5a3118', guverte: '#4a2a18', serit: '#d8a638', susleme: '#e5b842', direk: '#2b1a0e' },
  { id: 'komur',     ad: 'Kömür Siyahı',       govde: '#1e2228', guverte: '#24272c', serit: '#cfa132', susleme: '#e8b948', direk: '#141518' },
  { id: 'fildisi_g', ad: 'Fildişi & Gümüş',    govde: '#e8e2d5', guverte: '#7c7870', serit: '#7c8b99', susleme: '#d4dce4', direk: '#4a3829' },
  { id: 'kizil_g',   ad: 'Kızıl Meşe',         govde: '#4a1b16', guverte: '#45221d', serit: '#d8a43a', susleme: '#e8b74c', direk: '#1c1514' },
  { id: 'zumrut_g',  ad: 'Zümrüt Zırh',        govde: '#16382b', guverte: '#1e3a2f', serit: '#2cc26e', susleme: '#ebd06b', direk: '#19221d' }
];

// 3) TOPLAR (gerçek hasar ve dolum süresi etkisi verir!)
export const TOP_TURLERI = [
  { id: 'demir12',   ad: '12-Librelik Demir Top',  renk: '#525b66', kenar: '#9aa6b2', hasarCarpan: 1.00, dolumCarpan: 1.00, nadir: 'Sıradan', renkKod: '#cfd8e2' },
  { id: 'bronz24',   ad: '24-Librelik Bronz Top',  renk: '#b87a38', kenar: '#f0c47a', hasarCarpan: 1.16, dolumCarpan: .94,  nadir: 'Nadir',   renkKod: '#7dd8ff' },
  { id: 'celikSeri', ad: 'Seri Çelik Karronad',    renk: '#364a5e', kenar: '#84c4f5', hasarCarpan: 1.08, dolumCarpan: .82,  nadir: 'Nadir',   renkKod: '#7dd8ff' },
  { id: 'altin32',   ad: '32-Librelik Altın Top',  renk: '#d99e26', kenar: '#ffe89c', hasarCarpan: 1.32, dolumCarpan: .88,  nadir: 'Efsane',  renkKod: '#ffd56b' }
];

// 4) ZIPKINLAR (deniz canavarı / yakın dövüş / zıpkın gücü)
export const ZIPKIN_TURLERI = [
  { id: 'demir_z',   ad: 'Demir Zıpkın',          renk: '#6b747d', kenar: '#b8c2cc', zipkinGuc: 18, nadir: 'Sıradan', renkKod: '#cfd8e2' },
  { id: 'celik_z',   ad: 'Çelik Dişli Zıpkın',    renk: '#3f7ea6', kenar: '#9be0ff', zipkinGuc: 32, nadir: 'Nadir',   renkKod: '#7dd8ff' },
  { id: 'kraken_z',  ad: 'Altın Kraken Zıpkını',  renk: '#d89b28', kenar: '#ffe994', zipkinGuc: 50, nadir: 'Efsane',  renkKod: '#ffd56b' }
];

export function floatKademe(f) {
  const y = Math.round(f * 100);
  if (f < .10) return { ad: 'Tersane Çıkışı', renk: '#4ff0a0', yama: '0 yama · Parlak İpek', yuzde: y };
  if (f < .30) return { ad: 'Tuz Görmemiş', renk: '#7dd8ff', yama: '1 küçük yama', yuzde: y };
  if (f < .55) return { ad: 'Açık Deniz', renk: '#e2e6ec', yama: '2 kumaş yama · Hafif soluk', yuzde: y };
  if (f < .80) return { ad: 'Sıradan / Yıpranmış', renk: '#dca86a', yama: '4 kahve yama · Soluk bez', yuzde: y };
  return { ad: 'Ağır Savaş Eskisi', renk: '#b87d4b', yama: '6 çuval yama · Kahverengi & isli', yuzde: y };
}

let siraId = 1;
const uid = p => p + '_' + (siraId++) + '_' + Math.floor(Math.random() * 9999);
export function yelkenOlustur(seriId, f, tohum) {
  const s = YELKEN_SERILERI.find(x => x.id === seriId) || YELKEN_SERILERI[0];
  const fl = Math.max(0, Math.min(.9999, f));
  return { id: uid('y'), tip: 'yelken', seriId: s.id, ad: s.ad + ' Yelkeni', temelRenk: s.temelRenk, amblem: s.amblem, amblem2: s.amblem2, desen: s.desen, float: fl, tohum: tohum ?? Math.floor(Math.random() * 999) + 1 };
}
export function govdeOlustur(boyaId) {
  const b = GOVDE_BOYALARI.find(x => x.id === boyaId) || GOVDE_BOYALARI[0];
  return { id: uid('g'), tip: 'govde', ...b, ad: b.ad };
}
export function topOlustur(topId) {
  const t = TOP_TURLERI.find(x => x.id === topId) || TOP_TURLERI[0];
  return { id: uid('t'), tip: 'top', ...t };
}
export function zipkinOlustur(zipId) {
  const z = ZIPKIN_TURLERI.find(x => x.id === zipId) || ZIPKIN_TURLERI[0];
  return { id: uid('z'), tip: 'zipkin', ...z };
}

export function rastgeleYelken(rnd = Math.random, maksFloat = 1) {
  const seri = YELKEN_SERILERI[Math.floor(rnd() * YELKEN_SERILERI.length)];
  const zar = rnd();
  let f = zar < .15 ? rnd() * .099 : zar < .35 ? .10 + rnd() * .20 : zar < .62 ? .30 + rnd() * .25 : zar < .85 ? .55 + rnd() * .25 : .80 + rnd() * .199;
  f = Math.min(maksFloat, f);
  return yelkenOlustur(seri.id, f, Math.floor(rnd() * 999) + 1);
}

// Eşya altın satış değeri (düşük Float yelkenler ve efsane silahlar çok daha değerlidir!)
export function esyaDegeri(e) {
  if (!e) return 0;
  if (e.tip === 'yelken') {
    const f = e.float ?? .5;
    if (f < .10) return 240;
    if (f < .30) return 145;
    if (f < .55) return 85;
    if (f < .80) return 48;
    return 28;
  }
  if (e.tip === 'govde') return 110;
  if (e.tip === 'top') return e.nadir === 'Efsane' ? 320 : e.nadir === 'Nadir' ? 160 : 50;
  if (e.tip === 'zipkin') return e.nadir === 'Efsane' ? 280 : e.nadir === 'Nadir' ? 140 : 45;
  return 40;
}

// Düşman sınıfına göre ganimet eşyası üret (sandığın içine konur!)
export function ganimetEsyaUret(dusmanTip = 'korsan', rnd = Math.random) {
  if (dusmanTip === 'boss') {
    // Amiral Boss: %65 garanti düşük float (<%18) yelken, %35 Efsane/Nadir top!
    return rnd() < .65 ? rastgeleYelken(rnd, .18) : topOlustur(rnd() < .55 ? 'altin32' : 'celikSeri');
  }
  if (dusmanTip === 'kraken') {
    // Kraken: %60 nadir/efsane zıpkın, %40 düşük-orta float yelken
    return rnd() < .60 ? zipkinOlustur(rnd() < .42 ? 'kraken_z' : 'celik_z') : rastgeleYelken(rnd, .35);
  }
  if (dusmanTip === 'tuccar') {
    // Tüccar: %55 gövde boyası, %45 yelken
    return rnd() < .55 ? govdeOlustur(GOVDE_BOYALARI[Math.floor(rnd() * GOVDE_BOYALARI.length)].id) : rastgeleYelken(rnd, .65);
  }
  if (rnd() > AYAR.yelkenDusmeSansi) return null;
  const r = rnd();
  if (r < .48) return rastgeleYelken(rnd);
  if (r < .68) return govdeOlustur(GOVDE_BOYALARI[Math.floor(rnd() * GOVDE_BOYALARI.length)].id);
  if (r < .85) return topOlustur(TOP_TURLERI[1 + Math.floor(rnd() * (TOP_TURLERI.length - 1))].id);
  return zipkinOlustur(ZIPKIN_TURLERI[Math.floor(rnd() * ZIPKIN_TURLERI.length)].id);
}

// ---- Kutu içi SVG ikonları ----
export function esyaIkonSVG(esya) {
  if (esya.tip === 'yelken') {
    const c = floatRenk(esya.temelRenk, esya.float), f = esya.float;
    const amb = floatRenk(esya.amblem, Math.min(.95, f * .85));
    const parilti = f < .10 ? '<path d="M11 10 L29 10" stroke="#fff7cc" stroke-width="1.6" opacity=".9"/>' : '';
    const yama1 = f >= .30 ? '<rect x="12" y="21" width="7" height="6" rx=".8" fill="#7d5d39" stroke="#24160a" stroke-width=".9"/>' : '';
    const yama2 = f >= .55 ? '<rect x="21" y="13" width="6.5" height="5.5" rx=".8" fill="#5e4326" stroke="#24160a" stroke-width=".9"/>' : '';
    const delik = f >= .80 ? '<circle cx="25" cy="25" r="2.2" fill="#181008"/>' : '';
    return `<svg viewBox="0 0 40 40" fill="none">
      <line x1="20" y1="4" x2="20" y2="36" stroke="#6a4b2c" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="8" y1="8" x2="32" y2="8" stroke="#85603a" stroke-width="2" stroke-linecap="round"/>
      <path d="M9 9 Q20 11 31 9 L29 29 Q20 32 11 29 Z" fill="${c}" stroke="${f < .10 ? '#f0c869' : '#2a1c10'}" stroke-width="1.3"/>
      <circle cx="20" cy="19.5" r="4.5" fill="none" stroke="${amb}" stroke-width="1.4" opacity="${Math.max(.14, .94 - f * .82)}"/>
      ${parilti}${yama1}${yama2}${delik}
    </svg>`;
  }
  if (esya.tip === 'govde') {
    return `<svg viewBox="0 0 40 40" fill="none">
      <path d="M5 20 L34 19 L37 15 L31 29 Q20 33 9 29 Z" fill="${esya.govde}" stroke="${esya.susleme}" stroke-width="1.6"/>
      <path d="M9 23.5 H31" stroke="${esya.serit}" stroke-width="2.4" stroke-dasharray="4 3"/>
      <circle cx="14" cy="23.5" r="1.3" fill="#111"/><circle cx="20" cy="23.5" r="1.3" fill="#111"/><circle cx="26" cy="23.5" r="1.3" fill="#111"/>
    </svg>`;
  }
  if (esya.tip === 'top') {
    return `<svg viewBox="0 0 40 40" fill="none">
      <path d="M9 22 L30 14 L32 21 L12 27 Z" fill="${esya.renk}" stroke="${esya.kenar}" stroke-width="1.4"/>
      <circle cx="31" cy="17.5" r="3.4" fill="${esya.renk}" stroke="${esya.kenar}" stroke-width="1.2"/>
      <circle cx="15" cy="28" r="5" fill="#5e3a1c" stroke="#d8a852" stroke-width="1.4"/>
      <circle cx="15" cy="28" r="1.8" fill="#231409"/>
      <path d="M8 20 L4 18 M8 24 L3 25" stroke="#ffb84d" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  }
  // zipkin
  return `<svg viewBox="0 0 40 40" fill="none">
    <line x1="8" y1="32" x2="29" y2="11" stroke="${esya.kenar}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M33 7 L29 18 L26 14 L22 11 Z" fill="${esya.renk}" stroke="${esya.kenar}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M23 17 L18 15 M25 19 L23 24" stroke="${esya.kenar}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M7 33 Q12 35 15 31" stroke="#c89a56" stroke-width="1.5" fill="none"/>
  </svg>`;
}

const KAYIT_ANAHTAR = 'yelkenli_envanter_v3';
const KUTU_SAYISI = 24; // 4x6 sade, ferah ve okunaklı Metin2 ızgarası

function govdeTamamla(e) {
  if (!e || e.tip !== 'govde' || e.guverte) return e;
  const ref = GOVDE_BOYALARI.find(b => b.ad === e.ad || b.govde === e.govde);
  return { ...e, guverte: ref ? ref.guverte : e.govde };
}

export function envanterKur({ yelkenTakildi, govdeTakildi, topTakildi, zipkinTakildi, sesDusen, ganimetBildir, canvasEl }) {
  const panel = document.getElementById('env-panel');
  const izgara = document.getElementById('env-izgara');
  const tasarimEl = document.getElementById('env-tasarim');
  const vitrinIpucu = document.getElementById('vitrin-alt-ipucu');
  const kapatBtn = document.getElementById('env-kapat');
  const vitrin = document.getElementById('env-vitrin');
  const statBar = document.getElementById('env-statlar');
  const tooltip = document.getElementById('env-tooltip');
  const yeniRozet = document.getElementById('alt-env-rozet');
  const sekmeler = [...document.querySelectorAll('#env-sekmeler button')];
  const slotEl = {
    yelken: document.getElementById('slot-yelken'),
    govde: document.getElementById('slot-govde'),
    top: document.getElementById('slot-top'),
    zipkin: document.getElementById('slot-zipkin')
  };

  let acik = false, okunmamis = 0, suruklenenIdx = -1, aktifFiltre = 'tumu';
  let kutular = Array(KUTU_SAYISI).fill(null);
  let takili = {
    yelken: yelkenOlustur('fildisi', .04, 101),
    govde: govdeOlustur('lacivert'),
    top: topOlustur('demir12'),
    zipkin: zipkinOlustur('demir_z')
  };

  function yukle() {
    try {
      const ham = JSON.parse(localStorage.getItem(KAYIT_ANAHTAR) || 'null');
      if (ham && Array.isArray(ham.kutular) && ham.takili?.yelken && ham.takili?.govde && ham.takili?.top && ham.takili?.zipkin) {
        const dolu = ham.kutular.filter(Boolean).map(govdeTamamla);
        kutular = Array.from({ length: KUTU_SAYISI }, (_, i) => (ham.kutular[i] ? govdeTamamla(ham.kutular[i]) : null));
        // Eski 42'lik düzende 24'ün ötesinde eşya kaldıysa boş yuvalara taşı
        dolu.forEach(e => {
          if (!kutular.some(k => k && k.id === e.id)) {
            const bos = kutular.findIndex(x => !x);
            if (bos >= 0) kutular[bos] = e;
          }
        });
        takili = { ...ham.takili, govde: govdeTamamla(ham.takili.govde) };
        return;
      }
    } catch {}
    // 4 bölümün tamamını hemen test edebilmek için başlangıç eşyaları
    kutular[0] = yelkenOlustur('zumrut', .02, 777);   // %2 Parlak Zümrüt (Pusula)
    kutular[1] = yelkenOlustur('zumrut', .42, 319);   // %42 Açık Deniz Zümrüt (2 yama)
    kutular[2] = yelkenOlustur('zumrut', .88, 512);   // %88 Kahverengi Yamalı Zümrüt (6 yama)
    kutular[3] = yelkenOlustur('kizil', .05, 256);    // %5 Kızıl Korsan (Kurukafa)
    kutular[4] = yelkenOlustur('kraliyet', .06, 888); // %6 Kraliyet Mavisi (Taç)
    kutular[5] = yelkenOlustur('turkuaz', .08, 404);  // %8 Lagün Turkuazı (Çapa)
    kutular[6] = govdeOlustur('komur');               // Gövde: Kömür Siyahı
    kutular[7] = govdeOlustur('maun');                // Gövde: Koyu Maun
    kutular[8] = govdeOlustur('zumrut_g');            // Gövde: Zümrüt Zırh
    kutular[9] = topOlustur('bronz24');               // Top: 24-Librelik Bronz
    kutular[10] = topOlustur('altin32');              // Top: 32-Librelik Altın
    kutular[11] = zipkinOlustur('celik_z');           // Zıpkın: Çelik Dişli
    kutular[12] = zipkinOlustur('kraken_z');          // Zıpkın: Altın Kraken
  }
  function kaydet() {
    try { localStorage.setItem(KAYIT_ANAHTAR, JSON.stringify({ kutular, takili })); } catch {}
  }

  function yuvalariCiz() {
    // 1) Yelken yuvası
    const y = takili.yelken, k = floatKademe(y.float);
    slotEl.yelken.innerHTML = `
      <div class="ekip-ikon">${esyaIkonSVG(y)}</div>
      <div class="ekip-bilgi">
        <div class="ekip-etiket">YELKEN</div>
        <div class="ekip-ad" style="color:${k.renk}">${y.ad}</div>
        <div class="ekip-alt"><span>${k.ad}</span><b>%${k.yuzde}</b></div>
        <div class="env-float-bar"><div class="env-float-pin" style="left:${k.yuzde}%"></div></div>
      </div>`;
    // 2) Gövde yuvası
    const g = takili.govde;
    slotEl.govde.innerHTML = `
      <div class="ekip-ikon">${esyaIkonSVG(g)}</div>
      <div class="ekip-bilgi">
        <div class="ekip-etiket">GÖVDE</div>
        <div class="ekip-ad" style="color:#ffd885">${g.ad}</div>
        <div class="ekip-alt"><span>Boya &amp; Süsleme</span><span class="govde-nokta" style="background:${g.govde};border-color:${g.serit}"></span></div>
      </div>`;
    // 3) Toplar yuvası
    const t = takili.top;
    const hArt = Math.round((t.hasarCarpan - 1) * 100), dAz = Math.round((1 - t.dolumCarpan) * 100);
    slotEl.top.innerHTML = `
      <div class="ekip-ikon">${esyaIkonSVG(t)}</div>
      <div class="ekip-bilgi">
        <div class="ekip-etiket">TOPLAR</div>
        <div class="ekip-ad" style="color:${t.renkKod}">${t.ad}</div>
        <div class="ekip-alt"><span>Hasar +${hArt}%</span><span>Hız +${dAz}%</span></div>
      </div>`;
    // 4) Zıpkın yuvası
    const z = takili.zipkin;
    slotEl.zipkin.innerHTML = `
      <div class="ekip-ikon">${esyaIkonSVG(z)}</div>
      <div class="ekip-bilgi">
        <div class="ekip-etiket">ZIPKIN</div>
        <div class="ekip-ad" style="color:${z.renkKod}">${z.ad}</div>
        <div class="ekip-alt"><span>Zıpkın Gücü</span><b>${z.zipkinGuc}</b></div>
      </div>`;
    if (statBar) {
      const topHasar = Math.round(AYAR.hasar * t.hasarCarpan);
      const dolum = (AYAR.solBekleme * t.dolumCarpan).toFixed(2);
      statBar.innerHTML = `
        <div><span>Borda Hasarı</span><b>${topHasar}</b></div>
        <div><span>Sol Dolum</span><b>${dolum} sn</b></div>
        <div><span>Zıpkın Gücü</span><b>${z.zipkinGuc}</b></div>
        <div><span>Yelken Float</span><b>%${k.yuzde}</b></div>`;
    }
  }

  function tooltipGoster(esya, e) {
    if (!esya) { tooltip.style.display = 'none'; return; }
    if (esya.tip === 'yelken') {
      const k = floatKademe(esya.float), c = floatRenk(esya.temelRenk, esya.float);
      tooltip.innerHTML = `
        <div class="tt-baslik"><span class="tt-renk" style="background:${c}"></span><b style="color:${k.renk}">${esya.ad}</b></div>
        <div class="tt-kademe" style="color:${k.renk}">${k.ad} · Desen: ${esya.desen || 'pusula'} · #${esya.tohum}</div>
        <div class="tt-satir"><span>Yıpranma (Float)</span><b>%${k.yuzde} (${esya.float.toFixed(3)})</b></div>
        <div class="tt-satir"><span>Durum</span><span>${k.yama}</span></div>
        <div class="env-float-bar"><div class="env-float-pin" style="left:${k.yuzde}%"></div></div>
        <div class="tt-ipucu">Yelken yuvasına veya 3D gemiye sürükle</div>`;
    } else if (esya.tip === 'govde') {
      tooltip.innerHTML = `
        <div class="tt-baslik"><span class="tt-renk" style="background:${esya.govde};border-color:${esya.serit}"></span><b style="color:#ffd885">${esya.ad}</b></div>
        <div class="tt-kademe" style="color:#a9c4de">Gövde Boyası &amp; Süsleme</div>
        <div class="tt-ipucu">Gövde yuvasına veya 3D gemiye sürükle</div>`;
    } else if (esya.tip === 'top') {
      const hArt = Math.round((esya.hasarCarpan - 1) * 100), dAz = Math.round((1 - esya.dolumCarpan) * 100);
      tooltip.innerHTML = `
        <div class="tt-baslik"><span class="tt-renk" style="background:${esya.renk};border-color:${esya.kenar}"></span><b style="color:${esya.renkKod}">${esya.ad}</b></div>
        <div class="tt-kademe" style="color:${esya.renkKod}">${esya.nadir} Top Seti</div>
        <div class="tt-satir"><span>Salvo Hasarı</span><b>+${hArt}%</b></div>
        <div class="tt-satir"><span>Dolum Hızı</span><b>+${dAz}%</b></div>
        <div class="tt-ipucu">Toplar yuvasına veya 3D gemiye sürükle</div>`;
    } else {
      tooltip.innerHTML = `
        <div class="tt-baslik"><span class="tt-renk" style="background:${esya.renk};border-color:${esya.kenar}"></span><b style="color:${esya.renkKod}">${esya.ad}</b></div>
        <div class="tt-kademe" style="color:${esya.renkKod}">${esya.nadir} Zıpkın</div>
        <div class="tt-satir"><span>Zıpkın Gücü</span><b>${esya.zipkinGuc}</b></div>
        <div class="tt-ipucu">Zıpkın yuvasına veya 3D gemiye sürükle</div>`;
    }
    tooltip.style.display = 'block';
    const x = Math.min(innerWidth - 245, e.clientX + 16), y = Math.min(innerHeight - 175, e.clientY + 14);
    tooltip.style.left = x + 'px'; tooltip.style.top = y + 'px';
  }
  function tooltipGizle() { tooltip.style.display = 'none'; }

  function tak(slotIdx, hedefTip = null) {
    const esya = kutular[slotIdx];
    if (!esya) return false;
    if (hedefTip && esya.tip !== hedefTip) return false;
    const eski = takili[esya.tip];
    takili[esya.tip] = esya;
    kutular[slotIdx] = eski;
    if (esya.tip === 'yelken') yelkenTakildi(esya, false);
    else if (esya.tip === 'govde') govdeTakildi(esya, false);
    else if (esya.tip === 'top') topTakildi(esya, false);
    else if (esya.tip === 'zipkin') zipkinTakildi(esya, false);
    tooltipGizle(); kaydet(); ciz();
    const el = slotEl[esya.tip];
    if (el) { el.classList.remove('takildi-parla'); void el.offsetWidth; el.classList.add('takildi-parla'); }
    return true;
  }

  // ---- Tasarım Koleksiyonu Kilidi: temel renk/desenler açık, nadir renk/desenler denizden düşürülünce kalıcı açılır! ----
  const KOL_ANAHTAR = 'yelkenli_koleksiyon_v1';
  const koleksiyon = {
    yelken: new Set(['#f2ede2', '#1fb05c', '#2864c8']),
    desen: new Set(['pusula', 'capa']),
    govde: new Set(['#1c2c4a', '#5a3118', '#1e2228'])
  };
  function koleksiyonYukle() {
    try {
      const ham = JSON.parse(localStorage.getItem(KOL_ANAHTAR) || 'null');
      if (ham) {
        (ham.yelken || []).forEach(x => koleksiyon.yelken.add(x.toLowerCase()));
        (ham.desen || []).forEach(x => koleksiyon.desen.add(x));
        (ham.govde || []).forEach(x => koleksiyon.govde.add(x.toLowerCase()));
      }
    } catch {}
    // Çantada veya takılı olan tüm eşyaların renk & desenlerini otomatik aç
    [takili.yelken, takili.govde, ...kutular].filter(Boolean).forEach(koleksiyonAcEsya);
  }
  function koleksiyonKaydet() {
    try {
      localStorage.setItem(KOL_ANAHTAR, JSON.stringify({
        yelken: [...koleksiyon.yelken], desen: [...koleksiyon.desen], govde: [...koleksiyon.govde]
      }));
    } catch {}
  }
  function koleksiyonAcEsya(e) {
    if (!e) return;
    if (e.tip === 'yelken') {
      if (e.temelRenk) koleksiyon.yelken.add(e.temelRenk.toLowerCase());
      if (e.desen) koleksiyon.desen.add(e.desen);
    } else if (e.tip === 'govde' && e.govde) {
      koleksiyon.govde.add(e.govde.toLowerCase());
    }
  }

  // ---- Tasarım Atölyesi: Canlı 3D gemide yelken, desen, gövde, güverte ve süsleme ayarı ----
  const TAS_PALET = {
    yelken:  ['#f2ede2', '#1fb05c', '#c82b22', '#2864c8', '#e0a524', '#222d3a', '#7c34bd', '#1ca6a6'],
    amblem:  ['#f7d872', '#ffffff', '#1a1512', '#d94534', '#72f0b0', '#7dd8ff'],
    govde:   ['#1c2c4a', '#5a3118', '#1e2228', '#e8e2d5', '#4a1b16', '#16382b', '#382a45'],
    guverte: ['#2b3648', '#4a2a18', '#24272c', '#7c7870', '#45221d', '#1e3a2f', '#5c4632'],
    susleme: ['#f0c85c', '#d4dce4', '#d88542', '#2cc26e', '#e05248', '#8c7a5b']
  };
  const DESENLER = [
    ['pusula', 'Pusula'], ['kurukafa', 'Kurukafa'], ['tac', 'Taç'],
    ['capa', 'Çapa'], ['gunes', 'Güneş'], ['simsek', 'Şimşek']
  ];
  function tasarimCiz() {
    if (!tasarimEl) return;
    const y = takili.yelken, g = takili.govde;
    const pullar = (liste, mevcut, alan, hedef, kilitSet = null) => liste.map(hex => {
      const acikMi = !kilitSet || kilitSet.has(hex.toLowerCase());
      return `<button class="tas-pul${mevcut.toLowerCase() === hex.toLowerCase() ? ' secili' : ''}${acikMi ? '' : ' kilitli'}" data-hedef="${hedef}" data-alan="${alan}" data-deger="${hex}" ${acikMi ? '' : 'disabled'} style="background:${hex}" title="${acikMi ? hex : 'Kilitli — Bu rengi denizden düşürerek aç!'}">${acikMi ? '' : '🔒'}</button>`;
    }).join('') + (!kilitSet ? `<input class="tas-secici" type="color" data-hedef="${hedef}" data-alan="${alan}" value="${mevcut}" title="Özel renk seç">` : '');

    const desenBtn = DESENLER.map(([id, ad]) => {
      const acikMi = koleksiyon.desen.has(id);
      return `<button class="tas-desen-btn${(y.desen || 'pusula') === id ? ' secili' : ''}${acikMi ? '' : ' kilitli'}" data-desen="${id}" ${acikMi ? '' : 'disabled'} title="${acikMi ? ad : 'Kilitli — Bu desene sahip yelken düşürerek aç!'}">${acikMi ? ad : '🔒 ' + ad}</button>`;
    }).join('');

    tasarimEl.innerHTML = `
      <div class="tas-grup">
        <div class="tas-baslik"><span>Yelken Ana Rengi</span><small>${koleksiyon.yelken.size}/${TAS_PALET.yelken.length}</small></div>
        <div class="tas-renkler">${pullar(TAS_PALET.yelken, y.temelRenk, 'temelRenk', 'yelken', koleksiyon.yelken)}</div>
      </div>
      <div class="tas-grup">
        <div class="tas-baslik"><span>Yelken Deseni</span><small>${koleksiyon.desen.size}/${DESENLER.length}</small></div>
        <div class="tas-desenler">${desenBtn}</div>
      </div>
      <div class="tas-grup">
        <div class="tas-baslik"><span>Amblem Rengi</span></div>
        <div class="tas-renkler">${pullar(TAS_PALET.amblem, y.amblem, 'amblem', 'yelken')}</div>
      </div>
      <div class="tas-grup">
        <div class="tas-baslik"><span>Gövde Borda Rengi</span><small>${koleksiyon.govde.size}/${TAS_PALET.govde.length}</small></div>
        <div class="tas-renkler">${pullar(TAS_PALET.govde, g.govde, 'govde', 'govde', koleksiyon.govde)}</div>
      </div>
      <div class="tas-grup">
        <div class="tas-baslik"><span>Güverte Ahşap Rengi</span></div>
        <div class="tas-renkler">${pullar(TAS_PALET.guverte, g.guverte || g.govde, 'guverte', 'govde')}</div>
      </div>
      <div class="tas-grup">
        <div class="tas-baslik"><span>Süsleme &amp; Şerit</span><button id="tas-sifirla" title="Takılı ekipmanı orijinal rengine döndür">Sıfırla</button></div>
        <div class="tas-renkler">${pullar(TAS_PALET.susleme, g.susleme, 'susleme', 'govde')}</div>
      </div>`;

    const uygulaRenk = (hedef, alan, deger) => {
      if (hedef === 'yelken') {
        takili.yelken = { ...takili.yelken, [alan]: deger };
        yelkenTakildi(takili.yelken, true);
      } else {
        const ek = alan === 'susleme' ? { susleme: deger, serit: deger } : { [alan]: deger };
        takili.govde = { ...takili.govde, ...ek };
        govdeTakildi(takili.govde, true);
      }
      kaydet(); yuvalariCiz(); tasarimCiz();
    };

    tasarimEl.querySelectorAll('.tas-pul:not(.kilitli)').forEach(b => b.addEventListener('click', () => uygulaRenk(b.dataset.hedef, b.dataset.alan, b.dataset.deger)));
    tasarimEl.querySelectorAll('.tas-secici').forEach(inp => inp.addEventListener('input', () => uygulaRenk(inp.dataset.hedef, inp.dataset.alan, inp.value)));
    tasarimEl.querySelectorAll('.tas-desen-btn:not(.kilitli)').forEach(b => b.addEventListener('click', () => {
      takili.yelken = { ...takili.yelken, desen: b.dataset.desen };
      yelkenTakildi(takili.yelken, true);
      kaydet(); yuvalariCiz(); tasarimCiz();
    }));
    tasarimEl.querySelector('#tas-sifirla')?.addEventListener('click', () => {
      const yRef = YELKEN_SERILERI.find(s => s.id === takili.yelken.seriId) || YELKEN_SERILERI[0];
      const gRef = GOVDE_BOYALARI.find(b => b.ad === takili.govde.ad) || GOVDE_BOYALARI[0];
      takili.yelken = { ...takili.yelken, temelRenk: yRef.temelRenk, amblem: yRef.amblem, amblem2: yRef.amblem2, desen: yRef.desen };
      takili.govde = { ...takili.govde, ...gRef };
      yelkenTakildi(takili.yelken, true); govdeTakildi(takili.govde, true);
      kaydet(); yuvalariCiz(); tasarimCiz();
    });
  }

  function ciz() {
    yuvalariCiz();
    const tasarimAcik = aktifFiltre === 'tasarim';
    izgara.style.display = tasarimAcik ? 'none' : 'grid';
    if (tasarimEl) tasarimEl.classList.toggle('acik', tasarimAcik);
    if (vitrinIpucu) {
      vitrinIpucu.textContent = tasarimAcik
        ? 'Yelken, desen, gövde ve güverte renklerini canlı 3D geminde anlık ayarla'
        : 'Alttaki eşyayı geminin üzerine sürükle veya çift tıkla';
    }
    if (tasarimAcik) {
      tasarimCiz();
      if (yeniRozet) { yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis); yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none'; }
      return;
    }
    izgara.innerHTML = '';
    const gorunenIndeksler = aktifFiltre === 'tumu'
      ? kutular.map((_, i) => i)
      : kutular.map((e, i) => (e && e.tip === aktifFiltre ? i : -1)).filter(i => i >= 0);

    // Kategori seçiliyse sadece o kategorinin eşyalarını + en az 8 kutu dolgu göstersin (sade ve karmaşasız)
    const gosterListe = aktifFiltre === 'tumu'
      ? gorunenIndeksler
      : [...gorunenIndeksler, ...Array(Math.max(0, 8 - gorunenIndeksler.length)).fill(-1)];

    gosterListe.forEach(i => {
      const esya = i >= 0 ? kutular[i] : null;
      const hucre = document.createElement('div');
      hucre.className = 'env-kutu' + (esya ? ' dolu' : '');
      if (i >= 0) hucre.dataset.idx = i;
      if (esya) {
        hucre.draggable = true;
        let rozet = '', kenar = '#6b583d', rozetRenk = '#e2cfa0';
        if (esya.tip === 'yelken') {
          const k = floatKademe(esya.float);
          rozet = '%' + k.yuzde; rozetRenk = k.renk;
          kenar = esya.float < .10 ? '#4fd896' : '#6b583d';
        } else if (esya.tip === 'govde') { rozet = 'GÖV'; }
        else if (esya.tip === 'top') { rozet = 'TOP'; rozetRenk = esya.renkKod; }
        else { rozet = 'ZPK'; rozetRenk = esya.renkKod; }
        hucre.style.borderColor = kenar;
        hucre.innerHTML = `${esyaIkonSVG(esya)}<span class="env-fl" style="color:${rozetRenk}">${rozet}</span>`;
        hucre.addEventListener('dragstart', e => {
          suruklenenIdx = i; hucre.classList.add('surukleniyor');
          e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i));
          slotEl[esya.tip]?.classList.add('hedef-hazir'); vitrin?.classList.add('hedef-hazir'); tooltipGizle();
        });
        hucre.addEventListener('dragend', () => {
          suruklenenIdx = -1; hucre.classList.remove('surukleniyor');
          Object.values(slotEl).forEach(el => el.classList.remove('hedef-hazir', 'hedef-ustu'));
          vitrin?.classList.remove('hedef-hazir', 'hedef-ustu');
        });
        hucre.addEventListener('mouseenter', e => tooltipGoster(esya, e));
        hucre.addEventListener('mousemove', e => tooltipGoster(esya, e));
        hucre.addEventListener('mouseleave', tooltipGizle);
        hucre.addEventListener('dblclick', () => tak(i));
      }
      if (i >= 0) {
        hucre.addEventListener('dragover', e => { if (suruklenenIdx >= 0) { e.preventDefault(); hucre.classList.add('kutu-ustu'); } });
        hucre.addEventListener('dragleave', () => hucre.classList.remove('kutu-ustu'));
        hucre.addEventListener('drop', e => {
          e.preventDefault(); hucre.classList.remove('kutu-ustu');
          if (suruklenenIdx < 0 || suruklenenIdx === i) return;
          const tmp = kutular[i]; kutular[i] = kutular[suruklenenIdx]; kutular[suruklenenIdx] = tmp;
          suruklenenIdx = -1; kaydet(); ciz();
        });
      }
      izgara.appendChild(hucre);
    });
    if (yeniRozet) {
      yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis);
      yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none';
    }
  }

  // 4 ayrı ekipman yuvasına özel sürükle-bırak
  Object.entries(slotEl).forEach(([tip, el]) => {
    el.addEventListener('dragover', e => {
      if (suruklenenIdx >= 0 && kutular[suruklenenIdx]?.tip === tip) { e.preventDefault(); el.classList.add('hedef-ustu'); }
    });
    el.addEventListener('dragleave', () => el.classList.remove('hedef-ustu'));
    el.addEventListener('drop', e => {
      e.preventDefault(); el.classList.remove('hedef-ustu', 'hedef-hazir');
      if (suruklenenIdx >= 0) { tak(suruklenenIdx, tip); suruklenenIdx = -1; }
    });
  });
  // Orta canlı 3D gemi vitrini + canvas üzerine bırakma (otomatik ilgili yuvaya takar!)
  [vitrin, canvasEl].filter(Boolean).forEach(hedefAlan => {
    hedefAlan.addEventListener('dragover', e => { if (suruklenenIdx >= 0) { e.preventDefault(); vitrin?.classList.add('hedef-ustu'); } });
    hedefAlan.addEventListener('dragleave', () => vitrin?.classList.remove('hedef-ustu'));
    hedefAlan.addEventListener('drop', e => {
      if (suruklenenIdx >= 0) { e.preventDefault(); vitrin?.classList.remove('hedef-ustu', 'hedef-hazir'); tak(suruklenenIdx); suruklenenIdx = -1; }
    });
  });
  // Kategori filtre sekmeleri
  sekmeler.forEach(btn => btn.addEventListener('click', () => {
    aktifFiltre = btn.dataset.filtre;
    sekmeler.forEach(b => b.classList.toggle('aktif', b === btn));
    ciz();
  }));

  function acKapa(zorla) {
    acik = typeof zorla === 'boolean' ? zorla : !acik;
    panel.classList.toggle('acik', acik);
    if (acik) { okunmamis = 0; ciz(); }
    else tooltipGizle();
  }
  kapatBtn.addEventListener('click', () => acKapa(false));

  function esyaEkle(yeni, sessiz = false) {
    if (!yeni) return false;
    const bos = kutular.findIndex(x => !x);
    if (bos === -1) {
      if (!sessiz) ganimetBildir('Envanter dolu! Liman Tersanesinde [F] satabilir veya birleştirebilirsin.');
      return false;
    }
    const temiz = govdeTamamla(yeni);
    kutular[bos] = temiz;
    koleksiyonAcEsya(temiz); koleksiyonKaydet();
    if (!acik) okunmamis++;
    kaydet(); ciz();
    if (!sessiz) {
      sesDusen();
      let metin = `Eşya eklendi: ${temiz.ad}`, renk = '#ffd885';
      if (temiz.tip === 'yelken') { const k = floatKademe(temiz.float); metin = `Yelken alındı: ${temiz.ad} · %${k.yuzde} (${k.ad})`; renk = k.renk; }
      else if (temiz.tip === 'top' || temiz.tip === 'zipkin') { metin = `Ganimet: ${temiz.ad}`; renk = temiz.renkKod; }
      ganimetBildir(metin, renk);
    }
    return true;
  }

  function esyaCikar(idx) {
    const e = kutular[idx];
    if (!e) return null;
    kutular[idx] = null;
    kaydet(); ciz();
    return e;
  }

  // CS2 Trade-Up: 5 yelkeni birleştir → ortalamanın ~%42'si kadar çok daha temiz (düşük Float) yeni 1 yelken üret!
  function yelkenBirlestir(indeksler) {
    if (!Array.isArray(indeksler) || indeksler.length !== 5) return null;
    const secilen = indeksler.map(i => kutular[i]);
    if (secilen.some(e => !e || e.tip !== 'yelken')) return null;
    const ortFloat = secilen.reduce((t, e) => t + (e.float ?? .5), 0) / 5;
    const yeniFloat = Math.max(.008, Math.min(.95, ortFloat * (.32 + Math.random() * .26)));
    const seri = YELKEN_SERILERI[Math.floor(Math.random() * YELKEN_SERILERI.length)];
    indeksler.forEach(i => { kutular[i] = null; });
    const yeni = yelkenOlustur(seri.id, yeniFloat, Math.floor(Math.random() * 999) + 1);
    esyaEkle(yeni, true);
    const k = floatKademe(yeni.float);
    ganimetBildir(`Trade-Up Başarılı! ${yeni.ad} · %${k.yuzde} (${k.ad})`, k.renk);
    sesDusen();
    return yeni;
  }

  function dusmanGanimeti(tip = 'korsan') {
    const yeni = ganimetEsyaUret(tip);
    if (!yeni) return null;
    return esyaEkle(yeni, false) ? yeni : null;
  }

  yukle();
  koleksiyonYukle();
  govdeTakildi(takili.govde, true);
  yelkenTakildi(takili.yelken, true);
  topTakildi(takili.top, true);
  zipkinTakildi(takili.zipkin, true);
  ciz();

  return { get acik() { return acik; }, get takili() { return takili; }, acKapa, dusmanGanimeti, esyaEkle, esyaCikar, yelkenBirlestir, kutular: () => kutular };
}
