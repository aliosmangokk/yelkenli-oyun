import { AYAR } from '../../shared/sim.js';
import {
  TOP_KATEGORILER, TOP_SEVIYELER, YELKEN_SEVIYELER, ZIPKIN_SEVIYELER, GEMI_MODELLERI,
  topUret, topStatYenile, zipkinUret, bordaStatHesapla, yelkenHizHesapla, yelkenDonusHesapla
} from '../../shared/ekipman.js';
import { floatRenk, floatYelkenOnizlemeURL, YELKEN_GORSEL_URL } from './render/gemi.js';
import topSv1Img from './assets/toplar/top_sv1.png';
import topSv2Img from './assets/toplar/top_sv2.png';
import topSv3Img from './assets/toplar/top_sv3.png';
import topSv4Img from './assets/toplar/top_sv4.png';
import topSv5Img from './assets/toplar/top_sv5.png';

const TOP_GORSEL = [topSv1Img, topSv2Img, topSv3Img, topSv4Img, topSv5Img];

export { TOP_KATEGORILER, TOP_SEVIYELER, YELKEN_SEVIYELER, ZIPKIN_SEVIYELER, GEMI_MODELLERI, topUret, zipkinUret, bordaStatHesapla, yelkenHizHesapla, yelkenDonusHesapla };

// 1) YELKEN SERİLERİ — her serinin uzaktan net okunan büyük deseni var!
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

// 1.5) 3 ÖZEL SANAT ESERİ YELKEN PAKETİ (Marketten 500 İnci — her paket 5 Float kademesinin TAMAMINI içerir, tamamı Siyah Gövde üzerinde!)
export const OZEL_YELKEN_PAKETLERI = [
  {
    id: 'kizil_korsan',
    ad: 'Kızıl Korsan Paketi',
    kisaAd: '☠ Kızıl Korsan',
    fiyat: 500,
    para: 'inci',
    gorselId: 'kizil_korsan',
    temelRenk: '#85161e',
    amblem: '#e8c45e',
    amblem2: '#fff2b0',
    desen: 'kurukafa',
    renkKod: '#ff7864',
    aciklama: 'Koyu kızıl kadife ipek yelken, ortada altın kurukafa & çapraz palalar. 5 Float kademesinin tamamı dahildir.'
  },
  {
    id: 'zumrut_kraken',
    ad: 'Zümrüt Kraken Paketi',
    kisaAd: '🧭 Zümrüt Kraken',
    fiyat: 500,
    para: 'inci',
    gorselId: 'zumrut_kraken',
    temelRenk: '#0e6036',
    amblem: '#e6c35a',
    amblem2: '#fff0b2',
    desen: 'pusula',
    renkKod: '#5effb0',
    aciklama: 'Zengin zümrüt ipek yelken, Kraken dokunaçlı altın pusula yıldızı. 5 Float kademesinin tamamı dahildir.'
  },
  {
    id: 'obsidyen_anka',
    ad: 'Obsidyen Anka Paketi',
    kisaAd: '🔥 Obsidyen Anka',
    fiyat: 500,
    para: 'inci',
    gorselId: 'obsidyen_anka',
    temelRenk: '#171b22',
    amblem: '#ffbe2e',
    amblem2: '#ffe98a',
    desen: 'gunes',
    renkKod: '#ffd264',
    aciklama: 'Kraliyet siyahı ipek yelken, alevli altın Anka arması ve oyma altın çerçeve. 5 Float kademesinin tamamı dahildir.'
  }
];

// 2) GÖVDE BOYALARI (klasik kahverengi meşe ile başlar; diğerleri denizden kazanılır!)
export const GOVDE_BOYALARI = [
  { id: 'mese',      ad: 'Klasik Meşe',        govde: '#6a3c1d', guverte: '#54321a', serit: '#946a38', susleme: '#b88b4a', direk: '#362112' },
  { id: 'maun',      ad: 'Koyu Maun & Altın',  govde: '#5a3118', guverte: '#4a2a18', serit: '#d8a638', susleme: '#e5b842', direk: '#2b1a0e' },
  { id: 'lacivert',  ad: 'Kraliyet Laciverti', govde: '#1c2c4a', guverte: '#2b3648', serit: '#e0b341', susleme: '#f0c85c', direk: '#241c16' },
  { id: 'komur',     ad: 'Kömür Siyahı',       govde: '#121417', guverte: '#1b1e23', serit: '#d2a238', susleme: '#ebb94a', direk: '#0d0f12' },
  { id: 'fildisi_g', ad: 'Fildişi & Gümüş',    govde: '#e8e2d5', guverte: '#7c7870', serit: '#7c8b99', susleme: '#d4dce4', direk: '#4a3829' },
  { id: 'kizil_g',   ad: 'Kızıl Meşe',         govde: '#4a1b16', guverte: '#45221d', serit: '#d8a43a', susleme: '#e8b74c', direk: '#1c1514' },
  { id: 'zumrut_g',  ad: 'Zümrüt Zırh',        govde: '#16382b', guverte: '#1e3a2f', serit: '#2cc26e', susleme: '#ebd06b', direk: '#19221d' }
];

export function floatKademe(f) {
  const y = Math.round((f ?? 0) * 100);
  if (f < .10) return { ad: 'Tersane Çıkışı', renk: '#4ff0a0', yama: '0 yama · Parlak İpek', yuzde: y };
  if (f < .30) return { ad: 'Tuz Görmemiş', renk: '#7dd8ff', yama: '1 küçük yama', yuzde: y };
  if (f < .55) return { ad: 'Açık Deniz', renk: '#e2e6ec', yama: '2 kumaş yama · Hafif soluk', yuzde: y };
  if (f < .80) return { ad: 'Sıradan / Yıpranmış', renk: '#dca86a', yama: '4 kahve yama · Soluk bez', yuzde: y };
  return { ad: 'Ağır Savaş Eskisi', renk: '#b87d4b', yama: '6 çuval yama · Kahverengi & isli', yuzde: y };
}

let siraId = 1;
const uid = p => p + '_' + (siraId++) + '_' + Math.floor(Math.random() * 9999);

export function yelkenOlustur(seriId, f, tohum, sv = 1) {
  const s = YELKEN_SERILERI.find(x => x.id === seriId) || YELKEN_SERILERI[0];
  const ySv = YELKEN_SEVIYELER[sv >= 2 ? 1 : 0];
  const fl = Math.max(0, Math.min(.9999, f));
  return {
    id: uid('y'), tip: 'yelken', seriId: s.id, sv: ySv.sv, para: ySv.para,
    hizYuzde: ySv.hizYuzde, donusYuzde: ySv.donusYuzde, renkKod: ySv.renkKod, etiket: ySv.etiket,
    ad: `${ySv.ad} ${s.ad}`, temelRenk: s.temelRenk, amblem: s.amblem, amblem2: s.amblem2,
    desen: s.desen, float: fl, tohum: tohum ?? Math.floor(Math.random() * 999) + 1
  };
}
export function govdeOlustur(boyaId) {
  const b = GOVDE_BOYALARI.find(x => x.id === boyaId) || GOVDE_BOYALARI[0];
  return { id: uid('g'), tip: 'govde', ...b, ad: b.ad };
}
export function topOlustur(sv = 1, kategoriId = null, rnd = Math.random, zorlaOzellik = false) {
  return topUret(sv, kategoriId, rnd, zorlaOzellik);
}
export function zipkinOlustur(sv = 1) {
  return zipkinUret(sv);
}

export function rastgeleYelken(rnd = Math.random, maksFloat = 1, maksSv = 2) {
  const seri = YELKEN_SERILERI[Math.floor(rnd() * YELKEN_SERILERI.length)];
  const zar = rnd();
  let f = zar < .15 ? rnd() * .099 : zar < .35 ? .10 + rnd() * .20 : zar < .62 ? .30 + rnd() * .25 : zar < .85 ? .55 + rnd() * .25 : .80 + rnd() * .199;
  f = Math.min(maksFloat, f);
  const sv = maksSv >= 2 && rnd() < .22 ? 2 : 1;
  return yelkenOlustur(seri.id, f, Math.floor(rnd() * 999) + 1, sv);
}

// Eşya altın satış değeri (Altın / İnci + Float + Nadir Özellik)
export function esyaDegeri(e) {
  if (!e) return 0;
  const inciMi = e.para === 'inci' || ((e.tip === 'top' || e.tip === 'yelken') && (e.sv || 1) >= 2);
  if (e.tip === 'yelken') {
    const f = e.float ?? .5;
    const flC = f < .10 ? 2.0 : f < .30 ? 1.45 : f < .55 ? 1.0 : .75;
    return Math.round((inciMi ? 180 : 75) * flC);
  }
  if (e.tip === 'govde') return 110;
  if (e.tip === 'top') return Math.round((inciMi ? 190 : 70) * (e.ozellik ? 1.55 : 1));
  if (e.tip === 'zipkin') return Math.round(48 * (e.sv || 1));
  return 40;
}

// Eşyanın kısa anlaşılır stat satırı (Tersane, Pazar ve Tooltip'te net okunur)
export function esyaOzetMetin(e) {
  if (!e) return '';
  if (e.tip === 'top') {
    const oz = e.ozellik ? ` · ★ ${e.ozellik.ad} +${e.ozellik.deger}${e.ozellik.birim}` : '';
    return `${e.etiket || 'Altın Top'} · Hasar ${e.hasar} · Dolum ${e.dolum}s · Menzil ${e.menzil}m · İsabet %${e.isabet} · Kritik %${e.kritik}${oz}`;
  }
  if (e.tip === 'yelken') {
    const k = floatKademe(e.float);
    const hiz = ((e.hizYuzde || 2.5) * (1 - (e.float ?? .5) * .45)).toFixed(1);
    const donus = ((e.donusYuzde || (e.sv >= 2 ? 5.0 : 2.0)) * (1 - (e.float ?? .5) * .35)).toFixed(1);
    return `${e.etiket || 'Altın Yelken'} · Hız +%${hiz} · Dönüş +%${donus} · Float %${k.yuzde} (${k.ad})`;
  }
  if (e.tip === 'zipkin') {
    return `${e.etiket || 'Sv.' + (e.sv || 1)} · Güç ${e.zipkinGuc} · Menzil ${e.menzil || 86}m · Kritik %${e.kritik || 5}${e.zirhDelme ? ` · Zırh Delme %${e.zirhDelme}` : ''}`;
  }
  return `Gövde & Güverte Boyası`;
}

// Düşman sınıfına göre ganimet eşyası üret (Basit 2'li temel: Altın = 1, İnci = 2)
export function ganimetEsyaUret(dusmanTip = 'korsan', rnd = Math.random) {
  if (dusmanTip === 'boss') {
    // Amiral Boss: her zaman İnci Top (%55) veya parlak İnci Yelken (%45)!
    return rnd() < .55 ? topUret(2, null, rnd) : yelkenOlustur(YELKEN_SERILERI[Math.floor(rnd() * YELKEN_SERILERI.length)].id, rnd() * .16, Math.floor(rnd() * 999) + 1, 2);
  }
  if (dusmanTip === 'buyuk') {
    const sv = rnd() < .45 ? 2 : 1;
    return rnd() < .6 ? topUret(sv, null, rnd) : yelkenOlustur(YELKEN_SERILERI[Math.floor(rnd() * YELKEN_SERILERI.length)].id, rnd() * .35, Math.floor(rnd() * 999) + 1, sv);
  }
  if (dusmanTip === 'kraken') {
    const sv = rnd() < .55 ? 2 : rnd() < .85 ? 3 : 4;
    return rnd() < .55 ? zipkinUret(sv) : yelkenOlustur(YELKEN_SERILERI[Math.floor(rnd() * YELKEN_SERILERI.length)].id, rnd() * .30, Math.floor(rnd() * 999) + 1, rnd() < .45 ? 2 : 1);
  }
  if (dusmanTip === 'tuccar') {
    return rnd() < .45 ? govdeOlustur(GOVDE_BOYALARI[Math.floor(rnd() * GOVDE_BOYALARI.length)].id) : rastgeleYelken(rnd, .55, 1);
  }
  if (rnd() > AYAR.yelkenDusmeSansi) return null;
  const r = rnd();
  if (r < .46) return topUret(rnd() < .86 ? 1 : 2, null, rnd);
  if (r < .78) return rastgeleYelken(rnd, 1, 2);
  if (r < .90) return govdeOlustur(GOVDE_BOYALARI[Math.floor(rnd() * GOVDE_BOYALARI.length)].id);
  return zipkinUret(rnd() < .7 ? 1 : 2);
}

// ---- Kutu içi SVG ikonları (Büyük kutularda jilet gibi okunur) ----
export function esyaIkonSVG(esya) {
  if (!esya) return '';
  if (esya.tip === 'yelken') {
    if (esya.gorselId && YELKEN_GORSEL_URL[esya.gorselId]) {
      return `<img class="top-ikon-img" src="${YELKEN_GORSEL_URL[esya.gorselId]}" alt="${esya.ad}" draggable="false" style="border-radius:3px">`;
    }
    const c = floatRenk(esya.temelRenk, esya.float), f = esya.float;
    const amb = floatRenk(esya.amblem, Math.min(.95, f * .85));
    const parilti = f < .10 ? '<path d="M11 10 L29 10" stroke="#fff7cc" stroke-width="1.6" opacity=".9"/>' : '';
    const yama1 = f >= .30 ? '<rect x="12" y="21" width="7" height="6" rx=".8" fill="#7d5d39" stroke="#24160a" stroke-width=".9"/>' : '';
    const yama2 = f >= .55 ? '<rect x="21" y="13" width="6.5" height="5.5" rx=".8" fill="#5e4326" stroke="#24160a" stroke-width=".9"/>' : '';
    const delik = f >= .80 ? '<circle cx="25" cy="25" r="2.2" fill="#181008"/>' : '';
    return `<svg viewBox="0 0 40 40" fill="none">
      <line x1="20" y1="4" x2="20" y2="36" stroke="#6a4b2c" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="8" y1="8" x2="32" y2="8" stroke="#85603a" stroke-width="2" stroke-linecap="round"/>
      <path d="M9 9 Q20 11 31 9 L29 29 Q20 32 11 29 Z" fill="${c}" stroke="${esya.renkKod || (f < .10 ? '#f0c869' : '#2a1c10')}" stroke-width="1.4"/>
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
    const inciMi = esya.para === 'inci' || (esya.sv || 1) >= 2;
    return `<img class="top-ikon-img" src="${inciMi ? topSv3Img : topSv2Img}" alt="${esya.ad}" draggable="false">`;
  }
  return `<svg viewBox="0 0 40 40" fill="none">
    <line x1="8" y1="32" x2="29" y2="11" stroke="${esya.kenar}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M33 7 L29 18 L26 14 L22 11 Z" fill="${esya.renk}" stroke="${esya.kenar}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M23 17 L18 15 M25 19 L23 24" stroke="${esya.kenar}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M7 33 Q12 35 15 31" stroke="#c89a56" stroke-width="1.5" fill="none"/>
  </svg>`;
}

const KAYIT_ANAHTAR = 'yelkenli_envanter_v5';
const KUTU_SAYISI = 28; // Büyütülmüş 94x94 ferah kutular

function govdeTamamla(e) {
  if (!e || e.tip !== 'govde' || e.guverte) return e;
  const ref = GOVDE_BOYALARI.find(b => b.ad === e.ad || b.govde === e.govde);
  return { ...e, guverte: ref ? ref.guverte : e.govde };
}

export function envanterKur({ profil, ekonomiGuncelle, yelkenTakildi, govdeTakildi, bordalarDegisti, zipkinTakildi, portreGuncelle, floatVitrinResimUret, sesDusen, ganimetBildir, canvasEl }) {
  const panel = document.getElementById('env-panel');
  const izgara = document.getElementById('env-izgara');
  const tasarimEl = document.getElementById('env-tasarim');
  const floatVitrinEl = document.getElementById('env-float-vitrin');
  const kusbakisiAlanEl = document.getElementById('kusbakisi-alan');
  const altTepsiEl = document.getElementById('env-alt-tepsi');
  const vitrinIpucu = document.getElementById('vitrin-alt-ipucu');
  const kapatBtn = document.getElementById('env-kapat');
  const vitrin = document.getElementById('gemi-portre-kutu');
  const kusbakisiGemiEl = document.getElementById('kusbakisi-gemi');
  const statBar = document.getElementById('env-statlar');
  const tooltip = document.getElementById('env-tooltip');
  const yeniRozet = document.getElementById('alt-env-rozet');
  const sekmeler = [...document.querySelectorAll('#env-sekmeler button')];

  const solWrap = document.getElementById('slot-sol-toplar');
  const sagWrap = document.getElementById('slot-sag-toplar');
  const onWrap = document.getElementById('slot-on-toplar');
  const yelkenWrap = document.getElementById('slot-yelkenler');
  const slotGovde = document.getElementById('slot-govde');
  const slotZipkin = document.getElementById('slot-zipkin');

  let acik = false, okunmamis = 0, suruklenen = null, aktifFiltre = 'tumu';
  let vitrinPaketId = 'kizil_korsan';
  let vitrinCache = {}; // { paketId: { resimler3D: [...], resimler2D: [...], yelkenler: [...] } }
  let aktifGorunumYelken = null;
  let kutular = Array(KUTU_SAYISI).fill(null);
  let aktifKap = { sol: 4, sag: 4, on: 2, gemiAd: 'Klasik Şalopa' };
  const grupKap = g => g === 'solToplar' ? aktifKap.sol : g === 'sagToplar' ? aktifKap.sag : g === 'onToplar' ? aktifKap.on : 1;

  // 25 Top Yuvası (10 Sol + 10 Sağ + 5 Ön) + 1 Tek Aktif Yelken Seçimi + 1 Siyah Gövde + 1 Zıpkın
  let takili = {
    solToplar: Array(10).fill(null),
    sagToplar: Array(10).fill(null),
    onToplar:  Array(5).fill(null),
    yelkenler: [null],
    govde: govdeOlustur('komur'),
    zipkin: zipkinUret(1)
  };

  function varsayilanYukle() {
    takili.solToplar = [topUret(1), topUret(1), null, null, null, null, null, null, null, null];
    takili.sagToplar = [topUret(1), topUret(1), null, null, null, null, null, null, null, null];
    takili.onToplar  = [topUret(1), null, null, null, null];
    takili.yelkenler = [yelkenOlustur('fildisi', .74, 101, 1)];
    takili.govde = govdeOlustur('komur');
    takili.zipkin = zipkinUret(1);
    kutular = Array(KUTU_SAYISI).fill(null);
  }

  function yukle() {
    try {
      const ham = JSON.parse(localStorage.getItem(KAYIT_ANAHTAR) || 'null');
      if (ham && Array.isArray(ham.kutular) && ham.takili?.solToplar && ham.takili?.yelkenler) {
        const esyaDuzelt = e => e ? topStatYenile(govdeTamamla(e)) : null;
        kutular = Array.from({ length: KUTU_SAYISI }, (_, i) => esyaDuzelt(ham.kutular[i]));
        let gvd = govdeTamamla(ham.takili.govde || govdeOlustur('komur'));
        // Kullanıcı isteği: tüm tasarımlarda gövde siyah (Kömür Siyahı) olsun
        if (!gvd || gvd.ad === 'Klasik Meşe' || gvd.id === 'mese') gvd = govdeOlustur('komur');
        const tekYelken = (ham.takili.yelkenler || []).map(esyaDuzelt).find(Boolean) || yelkenOlustur('fildisi', .74, 101, 1);
        takili = {
          solToplar: Array.from({ length: 10 }, (_, i) => esyaDuzelt(ham.takili.solToplar[i])),
          sagToplar: Array.from({ length: 10 }, (_, i) => esyaDuzelt(ham.takili.sagToplar[i])),
          onToplar:  Array.from({ length: 5 },  (_, i) => esyaDuzelt(ham.takili.onToplar[i])),
          yelkenler: [tekYelken],
          govde: gvd,
          zipkin: ham.takili.zipkin || zipkinUret(1)
        };
        kaydet();
        return;
      }
    } catch {}
    varsayilanYukle();
  }

  function kaydet() {
    try { localStorage.setItem(KAYIT_ANAHTAR, JSON.stringify({ kutular, takili })); } catch {}
  }

  // 5 Kademeli Float Tanımları (Görseldeki tabloyla birebir!)
  const FLOAT_KADEMELER = [
    { aralik: '%0 – %10',  f: .04, tohum: 701, ad: 'Tersane Çıkışı',      aciklama: 'Çok canlı, parlak ipek doku, altın kenar dikişi, 0 yama ve tertemiz keskin arma.' },
    { aralik: '%10 – %30', f: .22, tohum: 702, ad: 'Tuz Görmemiş',        aciklama: 'Hafif matlaşma, alt ve yan kenarlarda ince beyaz tuz izi, 1 küçük dikilmiş köşe yaması.' },
    { aralik: '%30 – %55', f: .44, tohum: 703, ad: 'Açık Deniz',          aciklama: 'Renk soluklaşıp eski beze kayar, 2 dikilmiş kumaş yaması ve hafif kirlenme.' },
    { aralik: '%55 – %80', f: .68, tohum: 704, ad: 'Sıradan / Yıpranmış', aciklama: 'Belirgin kahverengimsi soluk bez, soluk arma, 4 farklı tonda kahve yama ve barut isi.' },
    { aralik: '%80 – %100', f: .92, tohum: 705, ad: 'Ağır Savaş Eskisi',   aciklama: 'Tamamen sıradan kahverengi çuval/eski bez, 6 kalın dikişli yama, yoğun is, alt kenar yırtıkları ve gülle delikleri.' }
  ];
  function paketYelkenUret(paketId, idx) {
    const p = OZEL_YELKEN_PAKETLERI.find(x => x.id === paketId) || OZEL_YELKEN_PAKETLERI[0];
    const k = FLOAT_KADEMELER[idx] || FLOAT_KADEMELER[0];
    return {
      id: uid('yp'), tip: 'yelken', seriId: p.id, gorselId: p.gorselId, paketId: p.id,
      sv: 3, para: 'inci', hizYuzde: 25, donusYuzde: 25, renkKod: p.renkKod, etiket: 'Özel Paket',
      ad: `${p.ad.replace(' Paketi', '')} · ${k.ad}`,
      temelRenk: p.temelRenk, amblem: p.amblem, amblem2: p.amblem2, desen: p.desen,
      float: k.f, tohum: k.tohum
    };
  }

  // Gemide görünen tek aktif yelken!
  function anaYelkenAl() {
    if (aktifGorunumYelken) return aktifGorunumYelken;
    return takili.yelkenler.find(Boolean) || yelkenOlustur('fildisi', .74, 101, 1);
  }

  function statlariBildir(ilk = false) {
    const stat = {
      sol: bordaStatHesapla(takili.solToplar.slice(0, aktifKap.sol), aktifKap.sol),
      sag: bordaStatHesapla(takili.sagToplar.slice(0, aktifKap.sag), aktifKap.sag),
      on:  bordaStatHesapla(takili.onToplar.slice(0, aktifKap.on), aktifKap.on),
      hizYuzde: yelkenHizHesapla(takili.yelkenler),
      donusYuzde: yelkenDonusHesapla(takili.yelkenler)
    };
    bordalarDegisti?.(stat, ilk);
    return stat;
  }

  function gemiKapasiteAyarla(model, ilk = false) {
    if (!model) return;
    aktifKap = { sol: model.solKap || 4, sag: model.sagKap || 4, on: model.onKap || 2, gemiAd: model.ad || 'Gemi' };
    statlariBildir(ilk);
    ciz();
  }

  // ---- Tasarım Koleksiyonu Kilidi ----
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
    [...takili.yelkenler, takili.govde, ...kutular].filter(Boolean).forEach(koleksiyonAcEsya);
  }
  function koleksiyonKaydet() {
    try { localStorage.setItem(KOL_ANAHTAR, JSON.stringify({ yelken: [...koleksiyon.yelken], desen: [...koleksiyon.desen], govde: [...koleksiyon.govde] })); } catch {}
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

  // ---- Büyük, Kristal Okunaklı Eşya & Gemi Önizleme Kartı (Tooltip) ----
  function tooltipKonumla(e) {
    tooltip.style.display = 'block';
    const tw = tooltip.offsetWidth || 380, th = tooltip.offsetHeight || 280;
    let x = e.clientX + 20, y = e.clientY + 14;
    if (x + tw > innerWidth - 12) x = e.clientX - tw - 18;
    if (y + th > innerHeight - 12) y = innerHeight - th - 12;
    tooltip.style.left = Math.max(10, x) + 'px';
    tooltip.style.top = Math.max(10, y) + 'px';
  }
  function tooltipGoster(esya, e) {
    if (!esya) { tooltip.style.display = 'none'; return; }
    const kalite = (esya.tip === 'top' || esya.tip === 'yelken') ? (esya.para === 'inci' || (esya.sv || 1) >= 2 ? 3 : 2) : (esya.sv || 2);
    if (esya.tip === 'top') {
      const ozSatir = esya.ozellik
        ? `<div class="tt-ozellik" style="color:${esya.ozellik.renk}">★ NADİR ÖZELLİK: ${esya.ozellik.ad} +${esya.ozellik.deger}${esya.ozellik.birim}</div>`
        : '';
      tooltip.innerHTML = `
        <div class="tt-ust-esya">
          <div class="tt-buyuk-ikon kalite-${kalite}">${esyaIkonSVG(esya)}</div>
          <div>
            <div class="tt-baslik"><b style="color:${esya.renkKod}">${esya.ad}</b></div>
            <div class="tt-kademe" style="color:${esya.renkKod}">${esya.etiket} · ${esya.para === 'inci' ? '2 Top = 1 Gülle' : '3 Top = 1 Gülle'}</div>
          </div>
        </div>
        <div class="tt-satir"><span>Top Başı Hasar</span><b>${esya.hasar} (±%15 sapma)</b></div>
        <div class="tt-satir"><span>Dolum Süresi</span><b>${esya.dolum} sn</b></div>
        <div class="tt-satir"><span>Atış Menzili</span><b>${esya.menzil} m</b></div>
        <div class="tt-satir"><span>İsabet / Kritik</span><b>%${esya.isabet} / %${esya.kritik} (+%30–60 ek)</b></div>
        ${ozSatir}
        <div class="tt-satir"><span>Satış Değeri</span><b>${esyaDegeri(esya)} Altın</b></div>
        <div class="tt-ipucu">Sol(${aktifKap.sol}), Sağ(${aktifKap.sag}) veya Ön(${aktifKap.on}) açık yuvaya sürükle · Çift tıkla tak</div>`;
    } else if (esya.tip === 'yelken') {
      const k = floatKademe(esya.float);
      const gercekHiz = ((esya.hizYuzde || 2.5) * (1 - (esya.float ?? .5) * .45)).toFixed(2);
      const bazDonus = esya.donusYuzde || (esya.para === 'inci' || (esya.sv || 1) >= 2 ? 5.0 : 2.0);
      const gercekDonus = (bazDonus * (1 - (esya.float ?? .5) * .35)).toFixed(2);
      tooltip.innerHTML = `
        <div class="tt-ust-esya">
          <div class="tt-buyuk-ikon kalite-${kalite}">${esyaIkonSVG(esya)}</div>
          <div>
            <div class="tt-baslik"><b style="color:${esya.renkKod || k.renk}">${esya.ad}</b></div>
            <div class="tt-kademe" style="color:${k.renk}">${esya.etiket || 'Altın Yelken'} · ${k.ad} · #${esya.tohum}</div>
          </div>
        </div>
        <div class="tt-satir"><span>Seyir Hızı Bonusu</span><b>+%${gercekHiz}</b></div>
        <div class="tt-satir"><span>Dönüş Hızı Bonusu</span><b>+%${gercekDonus}</b></div>
        <div class="tt-satir"><span>Yıpranma (Float)</span><b style="color:${k.renk}">%${k.yuzde} (${esya.float.toFixed(3)})</b></div>
        <div class="env-float-bar"><div class="env-float-pin" style="left:${k.yuzde}%"></div></div>
        <div class="tt-satir"><span>Satış Değeri</span><b>${esyaDegeri(esya)} Altın</b></div>
        <div class="tt-ipucu">5 Yelken yuvasından birine sürükle · En iyi yelken geminde görünür</div>`;
    } else if (esya.tip === 'govde') {
      tooltip.innerHTML = `
        <div class="tt-ust-esya">
          <div class="tt-buyuk-ikon">${esyaIkonSVG(esya)}</div>
          <div>
            <div class="tt-baslik"><b style="color:#ffd885">${esya.ad}</b></div>
            <div class="tt-kademe" style="color:#a9c4de">Gövde &amp; Güverte Kaplaması</div>
          </div>
        </div>
        <div class="tt-satir"><span>Satış Değeri</span><b>${esyaDegeri(esya)} Altın</b></div>
        <div class="tt-ipucu">Gövde yuvasına veya gemi portresine sürükle</div>`;
    } else {
      tooltip.innerHTML = `
        <div class="tt-ust-esya">
          <div class="tt-buyuk-ikon kalite-${esya.sv || 1}">${esyaIkonSVG(esya)}</div>
          <div>
            <div class="tt-baslik"><b style="color:${esya.renkKod}">${esya.ad}</b></div>
            <div class="tt-kademe" style="color:${esya.renkKod}">${esya.etiket || 'Zıpkın'}</div>
          </div>
        </div>
        <div class="tt-satir"><span>Zıpkın Gücü</span><b>${esya.zipkinGuc} (Kraken ×3)</b></div>
        <div class="tt-satir"><span>Menzil / Kritik</span><b>${esya.menzil || 86} m / %${esya.kritik || 5}</b></div>
        ${esya.zirhDelme ? `<div class="tt-satir"><span>Zırh Delme</span><b>+%${esya.zirhDelme}</b></div>` : ''}
        <div class="tt-satir"><span>Satış Değeri</span><b>${esyaDegeri(esya)} Altın</b></div>
        <div class="tt-ipucu">Zıpkın yuvasına veya gemi portresine sürükle</div>`;
    }
    tooltipKonumla(e);
  }
  function gemiTooltipGoster(m, imgUrl, e) {
    if (!m) { tooltip.style.display = 'none'; return; }
    const fiyat = m.fiyat === 0 ? 'Başlangıç Gemisi' : m.para === 'inci'
      ? `${m.fiyat} İnci${m.id === 'buyuk_firkateyn' ? ' (75 İnci Top)' : ''}`
      : `${m.fiyat} Altın`;
    tooltip.innerHTML = `
      <div class="tt-gemi-vitrin" style="border-color:${m.renkKod}">
        ${imgUrl ? `<img src="${imgUrl}" alt="${m.ad}">` : ''}
        <span class="tt-gemi-rozet">${m.sinif}</span>
      </div>
      <div class="tt-baslik"><b style="color:${m.renkKod}">${m.id === 'buyuk_firkateyn' ? '★ ' : ''}${m.ad}</b></div>
      <div class="tt-satir"><span>Gemi Canı</span><b>${m.maxHp} HP</b></div>
      <div class="tt-satir"><span>Toplam Top Kapasitesi</span><b style="color:#ffe28a">${m.toplamKap} Top (Sol ${m.solKap} · Sağ ${m.sagKap} · Ön ${m.onKap})</b></div>
      <div class="tt-satir"><span>Gövde Ölçeği</span><b>×${m.olcek.toFixed(2)}</b></div>
      ${m.hasarC > 1 ? `<div class="tt-satir"><span>Top Hasarı Bonusu</span><b style="color:#6effb8">+%${Math.round((m.hasarC - 1) * 100)}</b></div>` : ''}
      ${m.menzilEk ? `<div class="tt-satir"><span>Ekstra Atış Menzili</span><b style="color:#8ceeff">+${m.menzilEk} m</b></div>` : ''}
      ${(m.hizEk || m.donusEk) ? `<div class="tt-satir"><span>Hız / Dönüş Bonusu</span><b>+%${m.hizEk} / +%${m.donusEk}</b></div>` : ''}
      <div class="tt-satir"><span>Değer</span><b style="color:${m.para === 'inci' ? '#8ceeff' : '#ffe082'}">${fiyat}</b></div>
      <div class="tt-aciklama">${m.aciklama}</div>`;
    tooltipKonumla(e);
  }
  function kilitTooltipGoster(grup, idx, e) {
    const gereken = idx < 6 ? 'Hızlı Korvet (15 Top)' : idx < 8 ? 'Savaş Kalyonu (20 Top)' : '★ Büyük Fırkateyn (25 Top)';
    const gerekenOn = idx < 3 ? 'Hızlı Korvet (3 Ön)' : idx < 4 ? 'Savaş Kalyonu (4 Ön)' : '★ Büyük Fırkateyn (5 Ön)';
    tooltip.innerHTML = `
      <div class="tt-baslik"><b style="color:#ffd878">🔒 Kilitli Top Yuvası</b></div>
      <div class="tt-aciklama">Mevcut gemin (<b>${aktifKap.gemiAd}</b>) bu yuvayı desteklemiyor.</div>
      <div class="tt-satir"><span>Açmak İçin Gerekli Gemi</span><b style="color:#8ceeff">${grup === 'onToplar' ? gerekenOn : gereken}</b></div>
      <div class="tt-ipucu">[B] Pazar &amp; Gemiler sekmesinden daha büyük gemi alabilirsin!</div>`;
    tooltipKonumla(e);
  }
  function tooltipGizle() { tooltip.style.display = 'none'; }

  // ---- Takma / Çıkarma / Sürükle-Bırak İşlemleri ----
  function yuvayaTak(cantaIdx, hedefGrup, hedefSlotIdx) {
    const esya = kutular[cantaIdx];
    if (!esya) return false;
    if (hedefGrup === 'solToplar' || hedefGrup === 'sagToplar' || hedefGrup === 'onToplar') {
      if (esya.tip !== 'top' || hedefSlotIdx >= grupKap(hedefGrup)) return false;
      const eski = takili[hedefGrup][hedefSlotIdx];
      takili[hedefGrup][hedefSlotIdx] = esya;
      kutular[cantaIdx] = eski;
      statlariBildir(false);
    } else if (hedefGrup === 'yelkenler') {
      if (esya.tip !== 'yelken') return false;
      const eski = takili.yelkenler[0];
      takili.yelkenler = [esya];
      kutular[cantaIdx] = eski;
      aktifGorunumYelken = esya;
      yelkenTakildi(anaYelkenAl(), false);
      statlariBildir(false);
    } else if (hedefGrup === 'govde') {
      if (esya.tip !== 'govde') return false;
      const eski = takili.govde;
      takili.govde = esya;
      kutular[cantaIdx] = eski;
      govdeTakildi(esya, false);
    } else if (hedefGrup === 'zipkin') {
      if (esya.tip !== 'zipkin') return false;
      const eski = takili.zipkin;
      takili.zipkin = esya;
      kutular[cantaIdx] = eski;
      zipkinTakildi(esya, false);
    } else return false;
    tooltipGizle(); kaydet(); ciz();
    return true;
  }

  // Çift tıkla veya 3D gemiye sürükle → otomatik en uygun boş yuvaya tak!
  function otomatikTak(cantaIdx) {
    const esya = kutular[cantaIdx];
    if (!esya) return false;
    if (esya.tip === 'top') {
      for (const grup of ['solToplar', 'sagToplar', 'onToplar']) {
        const cap = grupKap(grup);
        const bos = takili[grup].slice(0, cap).findIndex(x => !x);
        if (bos >= 0) return yuvayaTak(cantaIdx, grup, bos);
      }
      // Tüm açık yuvalar doluysa en düşük seviye/hasarlı topu değiştir
      let enZayifGrup = 'solToplar', enZayifIdx = 0, enAz = 1e9;
      for (const grup of ['solToplar', 'sagToplar', 'onToplar']) {
        const cap = grupKap(grup);
        takili[grup].slice(0, cap).forEach((t, idx) => {
          const skor = (t?.sv || 0) * 100 + (t?.hasar || 0);
          if (skor < enAz) { enAz = skor; enZayifGrup = grup; enZayifIdx = idx; }
        });
      }
      return yuvayaTak(cantaIdx, enZayifGrup, enZayifIdx);
    }
    if (esya.tip === 'yelken') {
      const bos = takili.yelkenler.findIndex(x => !x);
      return yuvayaTak(cantaIdx, 'yelkenler', bos >= 0 ? bos : 0);
    }
    if (esya.tip === 'govde') return yuvayaTak(cantaIdx, 'govde', 0);
    if (esya.tip === 'zipkin') return yuvayaTak(cantaIdx, 'zipkin', 0);
    return false;
  }

  // Takılı bir topu veya yelkeni çantaya geri çıkar
  function yuvadanCikar(grup, idx) {
    const esya = takili[grup]?.[idx];
    if (!esya) return false;
    const bos = kutular.findIndex(x => !x);
    if (bos === -1) { ganimetBildir('Çanta dolu!'); return false; }
    kutular[bos] = esya;
    takili[grup][idx] = null;
    if (grup === 'yelkenler') yelkenTakildi(anaYelkenAl(), false);
    statlariBildir(false);
    tooltipGizle(); kaydet(); ciz();
    return true;
  }

  // Bir bordadaki tüm açık boş yuvaları çantadaki toplarla hızlı doldur!
  function bordaDoldur(grup) {
    let eklenen = 0;
    const cap = grupKap(grup);
    for (let i = 0; i < cap; i++) {
      if (takili[grup][i]) continue;
      // Çantadaki en yüksek seviyeli topu bul
      let enIdx = -1, enSkor = -1;
      kutular.forEach((e, ci) => {
        if (e && e.tip === 'top') {
          const sk = (e.sv || 1) * 100 + (e.ozellik ? 25 : 0) + (e.hasar || 0);
          if (sk > enSkor) { enSkor = sk; enIdx = ci; }
        }
      });
      if (enIdx < 0) break;
      takili[grup][i] = kutular[enIdx];
      kutular[enIdx] = null;
      eklenen++;
    }
    if (eklenen > 0) { statlariBildir(false); kaydet(); ciz(); sesDusen?.(); }
  }

  // ---- Kalite Puanı: hangi ürünün iyi hangisinin kötü olduğunu 0.2 sn'de göstermek için ----
  function esyaPuan(e) {
    if (!e) return 0;
    if (e.tip === 'top') return (e.sv || 1) * 100 + (e.ozellik ? 35 : 0) + (e.hasar || 0);
    if (e.tip === 'yelken') return (e.sv || 1) * 100 + Math.round((1 - (e.float ?? .5)) * 45);
    if (e.tip === 'zipkin') return (e.sv || 1) * 100 + (e.zipkinGuc || 0);
    return 120; // govde
  }
  function enIyiTopPuani() {
    const hepsi = [...takili.solToplar, ...takili.sagToplar, ...takili.onToplar, ...kutular].filter(e => e && e.tip === 'top');
    return hepsi.length ? Math.max(...hepsi.map(esyaPuan)) : 0;
  }
  function enZayifTakiliPuan(tip) {
    if (tip === 'top') {
      const tum = [...takili.solToplar, ...takili.sagToplar, ...takili.onToplar];
      if (tum.some(x => !x)) return 0; // boş yuva varsa çantadaki her top işe yarar!
      return Math.min(...tum.map(esyaPuan));
    }
    if (tip === 'yelken') {
      if (takili.yelkenler.some(x => !x)) return 0;
      return Math.min(...takili.yelkenler.map(esyaPuan));
    }
    if (tip === 'zipkin') return esyaPuan(takili.zipkin);
    return 1e9;
  }

  // ---- Mini Ekipman Yuvası Çizici (Kademeli Gemi Kapasitesi: açık + kilitli 🔒 yuvalar!) ----
  function miniYuvaDiz(kap, grup, baslik, liste, statMetin, doldurButon = false, dikey = false) {
    if (!kap) return;
    const acikLimit = grup === 'yelkenler' ? liste.length : grupKap(grup);
    const dolu = liste.slice(0, acikLimit).filter(Boolean).length;
    const enIyiTop = grup !== 'yelkenler' ? enIyiTopPuani() : 0;
    kap.innerHTML = `
      <div class="borda-bas">
        <span><b>${baslik}</b> <small>(${dolu}/${acikLimit})</small></span>
        <span class="borda-stat">${statMetin}${doldurButon && dolu < acikLimit ? `<button class="doldur-btn" data-doldur="${grup}">Doldur</button>` : ''}</span>
      </div>
      <div class="mini-izgara${dikey ? ' dikey' : ''}"></div>`;
    kap.querySelector('[data-doldur]')?.addEventListener('click', () => bordaDoldur(grup));
    const izg = kap.querySelector('.mini-izgara');
    liste.forEach((esya, idx) => {
      const kilitli = idx >= acikLimit;
      const cell = document.createElement('div');
      if (kilitli) {
        cell.className = 'mini-yuva kilitli';
        cell.textContent = '🔒';
        cell.addEventListener('mouseenter', e => kilitTooltipGoster(grup, idx, e));
        cell.addEventListener('mousemove', e => kilitTooltipGoster(grup, idx, e));
        cell.addEventListener('mouseleave', tooltipGizle);
        izg.appendChild(cell);
        return;
      }
      const sv = esya ? (esya.sv || 1) : 0;
      const kalite = !esya ? 0 : (esya.tip === 'top' || esya.tip === 'yelken') ? (esya.para === 'inci' || sv >= 2 ? 3 : 2) : sv;
      const enIyiMi = esya && esya.tip === 'top' && enIyiTop > 0 && esyaPuan(esya) >= enIyiTop - 5;
      cell.className = 'mini-yuva' + (esya ? ` dolu kalite-${kalite}` : '') + (enIyiMi ? ' en-iyi' : '');
      if (esya) {
        cell.draggable = true;
        // Yalnızca gerçekten en iyi top(lar)da büyük parlak altın yıldız; nadir özellikli düşük seviyede küçük elmas
        const rozet = enIyiMi
          ? `<span class="mini-yildiz" title="En İyi Top!">★</span>`
          : esya.ozellik
          ? `<span class="mini-nadir" style="color:${esya.ozellik.renk}" title="Nadir: ${esya.ozellik.ad}">✦</span>`
          : '';
        const kisaEtiket = (esya.tip === 'top' || esya.tip === 'yelken') ? (esya.para === 'inci' || sv >= 2 ? 'İnci' : 'Altın') : `Sv.${sv}`;
        cell.innerHTML = `${rozet}${esyaIkonSVG(esya)}<span class="mini-etiket" style="color:${esya.renkKod || '#f0d8a0'}">${kisaEtiket}</span>`;
        cell.addEventListener('mouseenter', e => tooltipGoster(esya, e));
        cell.addEventListener('mousemove', e => tooltipGoster(esya, e));
        cell.addEventListener('mouseleave', tooltipGizle);
        cell.addEventListener('dblclick', () => yuvadanCikar(grup, idx));
        cell.addEventListener('contextmenu', e => { e.preventDefault(); yuvadanCikar(grup, idx); });
        cell.addEventListener('dragstart', e => {
          suruklenen = { kaynak: 'yuva', grup, idx, esya };
          e.dataTransfer.effectAllowed = 'move';
          tooltipGizle();
        });
        cell.addEventListener('dragend', () => { suruklenen = null; });
      }
      cell.addEventListener('dragover', e => {
        if (!suruklenen) return;
        const beklenenTip = grup === 'yelkenler' ? 'yelken' : 'top';
        if (suruklenen.esya?.tip === beklenenTip) { e.preventDefault(); cell.classList.add('hedef-ustu'); }
      });
      cell.addEventListener('dragleave', () => cell.classList.remove('hedef-ustu'));
      cell.addEventListener('drop', e => {
        e.preventDefault(); cell.classList.remove('hedef-ustu');
        if (!suruklenen) return;
        if (suruklenen.kaynak === 'canta') {
          yuvayaTak(suruklenen.idx, grup, idx);
        } else if (suruklenen.kaynak === 'yuva') {
          const beklenenTip = grup === 'yelkenler' ? 'yelken' : 'top';
          if (suruklenen.esya?.tip !== beklenenTip) return;
          const tmp = takili[grup][idx];
          takili[grup][idx] = takili[suruklenen.grup][suruklenen.idx];
          takili[suruklenen.grup][suruklenen.idx] = tmp;
          if (grup === 'yelkenler') yelkenTakildi(anaYelkenAl(), false);
          statlariBildir(false); kaydet(); ciz();
        }
        suruklenen = null;
      });
      izg.appendChild(cell);
    });
  }

  // ---- Kuş Bakışı (Yukarıdan) Gemi Silueti: seçili gövde/güverte rengiyle ve takılı top namlularıyla canlı çizilir! ----
  function kusbakisiGemiCiz() {
    if (!kusbakisiGemiEl) return;
    const g = takili.govde, y = anaYelkenAl();
    const yelRenk = floatRenk(y.temelRenk, y.float ?? .1);
    const solNamlular = takili.solToplar.slice(0, aktifKap.sol).map((t, i) => {
      const cy = 84 + i * 16.5;
      return `<rect x="20" y="${cy - 2.2}" width="16" height="4.4" rx="1.2" fill="${t ? (t.renkKod || '#e8c470') : '#2a221a'}" stroke="#0b0907" stroke-width="1"/>`;
    }).join('');
    const sagNamlular = takili.sagToplar.slice(0, aktifKap.sag).map((t, i) => {
      const cy = 84 + i * 16.5;
      return `<rect x="144" y="${cy - 2.2}" width="16" height="4.4" rx="1.2" fill="${t ? (t.renkKod || '#e8c470') : '#2a221a'}" stroke="#0b0907" stroke-width="1"/>`;
    }).join('');
    const onNamlular = takili.onToplar.slice(0, aktifKap.on).map((t, i) => {
      const cx = 66 + i * 12;
      return `<rect x="${cx - 2.2}" y="28" width="4.4" height="14" rx="1.2" fill="${t ? (t.renkKod || '#e8c470') : '#2a221a'}" stroke="#0b0907" stroke-width="1"/>`;
    }).join('');

    kusbakisiGemiEl.innerHTML = `
      <span class="kb-yon">▲ PRUVA (ÖN)</span>
      <svg viewBox="0 0 180 290" fill="none">
        <!-- Cıvadra / Burun direği -->
        <line x1="90" y1="6" x2="90" y2="56" stroke="${g.direk || '#241c16'}" stroke-width="4.5" stroke-linecap="round"/>
        ${onNamlular}${solNamlular}${sagNamlular}
        <!-- Dış Gövde Borda -->
        <path d="M90 30 C118 52 146 92 146 154 L142 246 C140 264 126 274 90 274 C54 274 40 264 38 246 L34 154 C34 92 62 52 90 30 Z"
          fill="${g.govde}" stroke="${g.susleme}" stroke-width="3"/>
        <!-- İç Güverte Kalasları -->
        <path d="M90 42 C113 61 136 96 136 154 L132 242 C131 255 119 264 90 264 C61 264 49 255 48 242 L44 154 C44 96 67 61 90 42 Z"
          fill="${g.guverte || '#4a3525'}" stroke="#120e0a" stroke-width="2"/>
        <g stroke="rgba(0,0,0,.28)" stroke-width="1.2">
          <line x1="72" y1="54" x2="72" y2="262"/><line x1="90" y1="44" x2="90" y2="264"/><line x1="108" y1="54" x2="108" y2="262"/>
        </g>
        <!-- Kıç Kaptan Köşkü -->
        <rect x="55" y="218" width="70" height="40" rx="4" fill="${g.govde}" stroke="${g.susleme}" stroke-width="1.8" opacity=".9"/>
        <!-- 3 Direk & Yelken Serenleri (Yukarıdan görünüm) -->
        <line x1="48" y1="98" x2="132" y2="98" stroke="${yelRenk}" stroke-width="6" stroke-linecap="round" opacity=".88"/>
        <circle cx="90" cy="98" r="5.5" fill="${g.direk || '#1c1510'}" stroke="${g.susleme}" stroke-width="1.6"/>
        <line x1="36" y1="154" x2="144" y2="154" stroke="${yelRenk}" stroke-width="7.5" stroke-linecap="round" opacity=".92"/>
        <circle cx="90" cy="154" r="7" fill="${g.direk || '#1c1510'}" stroke="${g.susleme}" stroke-width="1.8"/>
        <line x1="54" y1="208" x2="126" y2="208" stroke="${yelRenk}" stroke-width="5.5" stroke-linecap="round" opacity=".85"/>
        <circle cx="90" cy="208" r="5" fill="${g.direk || '#1c1510'}" stroke="${g.susleme}" stroke-width="1.5"/>
      </svg>
      <span class="kb-yon">KIÇ</span>`;
  }

  function yuvalariCiz() {
    const st = statlariBildir(true);
    miniYuvaDiz(solWrap, 'solToplar', 'SOL [Q]', takili.solToplar, `${st.sol.toplamHasar} · ${st.sol.menzil}m`, true, true);
    miniYuvaDiz(sagWrap, 'sagToplar', 'SAĞ [E]', takili.sagToplar, `${st.sag.toplamHasar} · ${st.sag.menzil}m`, true, true);
    miniYuvaDiz(onWrap,  'onToplar',  'ÖN BORDA [W]', takili.onToplar, `Hasar ${st.on.toplamHasar} · ${st.on.menzil}m`, true, false);
    if (yelkenWrap) {
      const y = anaYelkenAl();
      const fk = floatKademe(y.float);
      yelkenWrap.innerHTML = `
        <div class="borda-bas">
          <span><b>AKTİF YELKEN</b></span>
          <span class="borda-stat">Hız +%${st.hizYuzde} · Dönüş +%${st.donusYuzde}</span>
        </div>
        <div class="ekip-yuva" id="tek-yelken-kart" style="cursor:pointer;border-color:${y.renkKod || '#8a7048'}">
          <div class="ekip-ikon kucuk">${esyaIkonSVG(y)}</div>
          <div class="ekip-bilgi">
            <div class="ekip-etiket" style="color:${fk.renk}">FLOAT %${fk.yuzde} · ${fk.ad.toUpperCase()}</div>
            <div class="ekip-ad" style="color:${y.renkKod || '#f7e4bc'}">${y.ad}</div>
          </div>
          <button class="doldur-btn" id="btn-yelken-vitrin-ac" style="flex-shrink:0">Seç</button>
        </div>`;
      const tekKart = yelkenWrap.querySelector('#tek-yelken-kart');
      tekKart?.addEventListener('click', () => floatVitrinAc(y.paketId || vitrinPaketId));
      tekKart?.addEventListener('mouseenter', e => tooltipGoster(y, e));
      tekKart?.addEventListener('mousemove', e => tooltipGoster(y, e));
      tekKart?.addEventListener('mouseleave', tooltipGizle);
      tekKart?.addEventListener('dragover', e => { if (suruklenen?.kaynak === 'canta' && suruklenen.esya?.tip === 'yelken') { e.preventDefault(); tekKart.classList.add('hedef-ustu'); } });
      tekKart?.addEventListener('dragleave', () => tekKart.classList.remove('hedef-ustu'));
      tekKart?.addEventListener('drop', e => {
        e.preventDefault(); tekKart.classList.remove('hedef-ustu');
        if (suruklenen?.kaynak === 'canta' && suruklenen.esya?.tip === 'yelken') yuvayaTak(suruklenen.idx, 'yelkenler', 0);
        suruklenen = null;
      });
    }
    kusbakisiGemiCiz();

    if (slotGovde) {
      const g = takili.govde;
      slotGovde.innerHTML = `<div class="ekip-ikon kucuk">${esyaIkonSVG(g)}</div><div class="ekip-bilgi"><div class="ekip-etiket">GÖVDE</div><div class="ekip-ad" style="color:#ffd885">${g.ad}</div></div>`;
    }
    if (slotZipkin) {
      const z = takili.zipkin;
      slotZipkin.innerHTML = `<div class="ekip-ikon kucuk">${esyaIkonSVG(z)}</div><div class="ekip-bilgi"><div class="ekip-etiket">ZIPKIN · Sv.${z.sv || 1}</div><div class="ekip-ad" style="color:${z.renkKod}">${z.ad}</div></div>`;
    }
    if (statBar) {
      const enCanCalma = Math.max(st.sol.canCalma, st.sag.canCalma, st.on.canCalma);
      const enZirh = Math.max(st.sol.zirhDelme, st.sag.zirhDelme, st.on.zirhDelme);
      statBar.innerHTML = `
        <div><span>İsabet / Kritik</span><b>%${st.sol.isabet} / %${st.sol.kritik}</b></div>
        <div><span>Hız / Dönüş</span><b>+%${st.hizYuzde} / +%${st.donusYuzde}</b></div>
        <div><span>Can Çalma</span><b>%${enCanCalma}</b></div>
        <div><span>Zırh Delme</span><b>%${enZirh}</b></div>`;
    }
  }

  // ---- Tasarım Atölyesi (Koleksiyon Kilitli) ----
  const TAS_PALET = {
    yelken:  ['#f2ede2', '#1fb05c', '#c82b22', '#2864c8', '#e0a524', '#222d3a', '#7c34bd', '#1ca6a6'],
    amblem:  ['#f7d872', '#ffffff', '#1a1512', '#d94534', '#72f0b0', '#7dd8ff'],
    govde:   ['#1c2c4a', '#5a3118', '#1e2228', '#e8e2d5', '#4a1b16', '#16382b', '#382a45'],
    guverte: ['#2b3648', '#4a2a18', '#24272c', '#7c7870', '#45221d', '#1e3a2f', '#5c4632'],
    susleme: ['#f0c85c', '#d4dce4', '#d88542', '#2cc26e', '#e05248', '#8c7a5b']
  };
  const DESENLER = [['pusula', 'Pusula'], ['kurukafa', 'Kurukafa'], ['tac', 'Taç'], ['capa', 'Çapa'], ['gunes', 'Güneş'], ['simsek', 'Şimşek']];

  function tasarimCiz() {
    if (!tasarimEl) return;
    const y = anaYelkenAl(), g = takili.govde;
    const pullar = (liste, mevcut, alan, hedef, kilitSet = null) => liste.map(hex => {
      const acikMi = !kilitSet || kilitSet.has(hex.toLowerCase());
      return `<button class="tas-pul${mevcut.toLowerCase() === hex.toLowerCase() ? ' secili' : ''}${acikMi ? '' : ' kilitli'}" data-hedef="${hedef}" data-alan="${alan}" data-deger="${hex}" ${acikMi ? '' : 'disabled'} style="background:${hex}" title="${acikMi ? hex : 'Kilitli — Denizden düşürerek aç!'}">${acikMi ? '' : '🔒'}</button>`;
    }).join('') + (!kilitSet ? `<input class="tas-secici" type="color" data-hedef="${hedef}" data-alan="${alan}" value="${mevcut}" title="Özel renk seç">` : '');

    const desenBtn = DESENLER.map(([id, ad]) => {
      const acikMi = koleksiyon.desen.has(id);
      return `<button class="tas-desen-btn${(y.desen || 'pusula') === id ? ' secili' : ''}${acikMi ? '' : ' kilitli'}" data-desen="${id}" ${acikMi ? '' : 'disabled'}>${acikMi ? ad : '🔒 ' + ad}</button>`;
    }).join('');

    tasarimEl.innerHTML = `
      <div class="tas-grup"><div class="tas-baslik"><span>Yelken Ana Rengi</span><small>${koleksiyon.yelken.size}/${TAS_PALET.yelken.length}</small></div><div class="tas-renkler">${pullar(TAS_PALET.yelken, y.temelRenk, 'temelRenk', 'yelken', koleksiyon.yelken)}</div></div>
      <div class="tas-grup"><div class="tas-baslik"><span>Yelken Deseni</span><small>${koleksiyon.desen.size}/${DESENLER.length}</small></div><div class="tas-desenler">${desenBtn}</div></div>
      <div class="tas-grup"><div class="tas-baslik"><span>Amblem Rengi</span></div><div class="tas-renkler">${pullar(TAS_PALET.amblem, y.amblem, 'amblem', 'yelken')}</div></div>
      <div class="tas-grup"><div class="tas-baslik"><span>Gövde Borda Rengi</span><small>${koleksiyon.govde.size}/${TAS_PALET.govde.length}</small></div><div class="tas-renkler">${pullar(TAS_PALET.govde, g.govde, 'govde', 'govde', koleksiyon.govde)}</div></div>
      <div class="tas-grup"><div class="tas-baslik"><span>Güverte Ahşap Rengi</span></div><div class="tas-renkler">${pullar(TAS_PALET.guverte, g.guverte || g.govde, 'guverte', 'govde')}</div></div>
      <div class="tas-grup"><div class="tas-baslik"><span>Süsleme &amp; Şerit</span><button id="tas-sifirla">Sıfırla</button></div><div class="tas-renkler">${pullar(TAS_PALET.susleme, g.susleme, 'susleme', 'govde')}</div></div>`;

    const uygulaRenk = (hedef, alan, deger) => {
      if (hedef === 'yelken') {
        const idx = takili.yelkenler.findIndex(Boolean);
        if (idx >= 0) {
          takili.yelkenler[idx] = { ...takili.yelkenler[idx], [alan]: deger };
          yelkenTakildi(takili.yelkenler[idx], true);
        }
      } else {
        const ek = alan === 'susleme' ? { susleme: deger, serit: deger } : { [alan]: deger };
        takili.govde = { ...takili.govde, ...ek };
        govdeTakildi(takili.govde, true);
      }
      kaydet(); yuvalariCiz(); tasarimCiz(); portreGuncelle?.();
    };

    tasarimEl.querySelectorAll('.tas-pul:not(.kilitli)').forEach(b => b.addEventListener('click', () => uygulaRenk(b.dataset.hedef, b.dataset.alan, b.dataset.deger)));
    tasarimEl.querySelectorAll('.tas-secici').forEach(inp => inp.addEventListener('input', () => uygulaRenk(inp.dataset.hedef, inp.dataset.alan, inp.value)));
    tasarimEl.querySelectorAll('.tas-desen-btn:not(.kilitli)').forEach(b => b.addEventListener('click', () => {
      const idx = takili.yelkenler.findIndex(Boolean);
      if (idx >= 0) { takili.yelkenler[idx] = { ...takili.yelkenler[idx], desen: b.dataset.desen }; yelkenTakildi(takili.yelkenler[idx], true); }
      kaydet(); yuvalariCiz(); tasarimCiz(); portreGuncelle?.();
    }));
    tasarimEl.querySelector('#tas-sifirla')?.addEventListener('click', () => {
      const idx = takili.yelkenler.findIndex(Boolean);
      if (idx >= 0) {
        const yRef = YELKEN_SERILERI.find(s => s.id === takili.yelkenler[idx].seriId) || YELKEN_SERILERI[0];
        takili.yelkenler[idx] = { ...takili.yelkenler[idx], temelRenk: yRef.temelRenk, amblem: yRef.amblem, amblem2: yRef.amblem2, desen: yRef.desen };
        yelkenTakildi(takili.yelkenler[idx], true);
      }
      const gRef = GOVDE_BOYALARI.find(b => b.ad === takili.govde.ad) || GOVDE_BOYALARI[0];
      takili.govde = { ...takili.govde, ...gRef };
      govdeTakildi(takili.govde, true);
      kaydet(); yuvalariCiz(); tasarimCiz(); portreGuncelle?.();
    });
  }

  function paketTak(paketId, idx = 0, bildir = true) {
    const secilen = paketYelkenUret(paketId, idx);
    takili.govde = govdeOlustur('komur');
    takili.yelkenler = [secilen];
    aktifGorunumYelken = secilen;
    govdeTakildi(takili.govde, true);
    yelkenTakildi(secilen, !bildir);
    statlariBildir(true);
    kaydet();
    yuvalariCiz();
    portreGuncelle?.();
  }

  function floatVitriniCiz() {
    if (!floatVitrinEl) return;
    const siyahBoya = GOVDE_BOYALARI.find(b => b.id === 'komur') || GOVDE_BOYALARI[0];
    const paket = OZEL_YELKEN_PAKETLERI.find(x => x.id === vitrinPaketId) || OZEL_YELKEN_PAKETLERI[0];
    const sahipSet = new Set(profil?.veri?.sahipYelkenPaketleri || []);
    const sahipMi = sahipSet.has(paket.id);
    const inciYetiyor = (profil?.veri?.inci || 0) >= paket.fiyat;

    if (!vitrinCache[paket.id]) {
      const yelkenler = FLOAT_KADEMELER.map((_, idx) => paketYelkenUret(paket.id, idx));
      const resimler3D = floatVitrinResimUret ? floatVitrinResimUret(yelkenler, siyahBoya) : [];
      const resimler2D = yelkenler.map(y => floatYelkenOnizlemeURL(y));
      vitrinCache[paket.id] = { yelkenler, resimler3D, resimler2D };
    }
    const { yelkenler, resimler3D, resimler2D } = vitrinCache[paket.id];
    const mevcutY = anaYelkenAl();

    const paketButonlar = OZEL_YELKEN_PAKETLERI.map(p => {
      const sMi = sahipSet.has(p.id);
      return `<button class="fv-btn${p.id === paket.id ? ' aktif' : ''}" data-fv-paket="${p.id}">
        ${p.kisaAd} <span style="opacity:.85;margin-left:4px;color:${sMi ? '#6effb8' : '#8ceeff'}">${sMi ? '✓ Açık' : `${p.fiyat} İnci`}</span>
      </button>`;
    }).join('');

    const kartlar = FLOAT_KADEMELER.map((k, idx) => {
      const y = yelkenler[idx];
      const fk = floatKademe(k.f);
      const hiz = (y.hizYuzde * (1 - k.f * .45)).toFixed(1);
      const donus = (y.donusYuzde * (1 - k.f * .35)).toFixed(1);
      const seciliMi = mevcutY?.gorselId === paket.gorselId && Math.abs((mevcutY?.float ?? -1) - k.f) < .015;
      return `
        <div class="fv-kart${seciliMi ? ' secili' : ''}" data-fv-idx="${idx}">
          <div class="fv-kart-ust">
            <span class="fv-kademe-ad" style="color:${fk.renk}">${idx + 1}. ${k.ad}</span>
            <span class="fv-yuzde" style="color:${fk.renk}">%${fk.yuzde}</span>
          </div>
          <div class="fv-gorsel-alan">
            ${resimler3D[idx] ? `<img class="fv-3d" src="${resimler3D[idx]}" alt="${k.ad}">` : ''}
            <span class="fv-aralik">${k.aralik}</span>
          </div>
          <div class="fv-2d-serit" title="Yakın Yelken Kumaşı & Yama Dokusu">
            <div class="fv-2d-kutu"><img class="fv-2d" src="${resimler2D[idx]}" alt="Yelken dokusu"></div>
          </div>
          <div class="fv-govde">
            <div class="env-float-bar" style="margin:0"><div class="env-float-pin" style="left:${fk.yuzde}%"></div></div>
            <div class="fv-aciklama">${k.aciklama}</div>
            <div class="fv-stat"><span>Hız +%${hiz}</span><span>Dönüş +%${donus}</span></div>
            <button class="fv-tak-btn">${seciliMi ? '✓ Siyah Gemide Takılı' : sahipMi ? 'Siyah Gemiye Tak' : '👁 Önizle / Al (500 İnci)'}</button>
          </div>
        </div>`;
    }).join('');

    const satinAlBtn = sahipMi
      ? `<span class="fv-btn" style="border-color:#58d898;color:#7effbe;cursor:default">✓ Pakete Sahipsin · 5 Float Açık</span>`
      : `<button class="fv-btn altin" id="fv-paket-al" ${inciYetiyor ? '' : 'title="Admin panelinden +500 İnci ekleyebilirsin"'}>★ ${paket.ad} Al (${paket.fiyat} İnci)</button>`;

    floatVitrinEl.innerHTML = `
      <div class="fv-ust">
        <div class="fv-baslik">
          <b style="color:${paket.renkKod}">${paket.ad} · Siyah Gövdeli Gemi 5 Kademeli Float Vitrini</b>
          <small>${paket.aciklama}</small>
        </div>
        <div class="fv-araclar">
          ${paketButonlar}
          ${satinAlBtn}
        </div>
      </div>
      <div class="fv-izgara">${kartlar}</div>`;

    floatVitrinEl.querySelectorAll('[data-fv-paket]').forEach(btn => btn.addEventListener('click', () => {
      vitrinPaketId = btn.dataset.fvPaket;
      floatVitriniCiz();
    }));

    const paketiSatinAl = (takIdx = 0) => {
      if (!profil?.yelkenPaketiAl) return false;
      const sonuc = profil.yelkenPaketiAl(paket.id);
      if (!sonuc.ok) { ganimetBildir(sonuc.hata, '#ff7866'); return false; }
      sesDusen?.();
      ekonomiGuncelle?.();
      paketTak(paket.id, takIdx, false);
      ganimetBildir(`★ ${paket.ad} açıldı! 5 Float kademesinin tamamı Siyah Gövde üzerinde kullanıma hazır!`, paket.renkKod);
      floatVitriniCiz();
      return true;
    };

    floatVitrinEl.querySelector('#fv-paket-al')?.addEventListener('click', () => paketiSatinAl(0));
    floatVitrinEl.querySelectorAll('.fv-kart').forEach(kart => kart.addEventListener('click', () => {
      const idx = Number(kart.dataset.fvIdx);
      if (sahipMi) {
        paketTak(paket.id, idx, true);
        floatVitriniCiz();
      } else if (inciYetiyor) {
        paketiSatinAl(idx);
      } else {
        ganimetBildir(`${paket.ad} için ${paket.fiyat} İnci gerekli! (Sağdaki Admin panelinden +500 İnci alabilir veya Marketten [B] inceleyebilirsin.)`, '#8ceeff');
      }
    }));
  }

  function ciz() {
    yuvalariCiz();
    const vitrinAcik = aktifFiltre === 'floatvitrin';
    const tasarimAcik = aktifFiltre === 'tasarim';
    if (kusbakisiAlanEl) kusbakisiAlanEl.style.display = vitrinAcik ? 'none' : '';
    if (altTepsiEl) altTepsiEl.style.display = vitrinAcik ? 'none' : '';
    if (floatVitrinEl) floatVitrinEl.classList.toggle('acik', vitrinAcik);
    izgara.style.display = (tasarimAcik || vitrinAcik) ? 'none' : 'grid';
    if (tasarimEl) tasarimEl.classList.toggle('acik', tasarimAcik);
    if (vitrinAcik) {
      floatVitriniCiz();
      if (yeniRozet) { yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis); yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none'; }
      return;
    }
    if (vitrinIpucu) {
      vitrinIpucu.textContent = tasarimAcik
        ? 'Yelken, desen, gövde ve güverte renklerini canlı 3D geminde ayarla'
        : 'Topu Sol(10)/Sağ(10)/Ön(5) yuvalarına veya 3D gemiye sürükle · Çift tıkla hızlı tak/çıkar';
    }
    if (tasarimAcik) {
      tasarimCiz();
      if (yeniRozet) { yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis); yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none'; }
      return;
    }
    izgara.innerHTML = '';
    const enIyiTop = enIyiTopPuani();
    const minTop = enZayifTakiliPuan('top'), minYelken = enZayifTakiliPuan('yelken'), minZipkin = enZayifTakiliPuan('zipkin');

    // En iyiden en düşüğe sade dizilim (hangisi iyi hangisi kötü tek bakışta belli olur!)
    const doluSirali = kutular
      .map((e, i) => ({ e, i }))
      .filter(x => x.e && (aktifFiltre === 'tumu' || x.e.tip === aktifFiltre))
      .sort((a, b) => esyaPuan(b.e) - esyaPuan(a.e));
    const boslar = aktifFiltre === 'tumu'
      ? kutular.map((e, i) => (!e ? i : -1)).filter(i => i >= 0)
      : Array(Math.max(0, 8 - doluSirali.length)).fill(-1);
    const gosterListe = [...doluSirali.map(x => x.i), ...boslar];

    gosterListe.forEach(i => {
      const esya = i >= 0 ? kutular[i] : null;
      const sv = esya ? (esya.sv || (esya.tip === 'govde' ? 2 : 1)) : 0;
      const kalite = !esya ? 0 : (esya.tip === 'top' || esya.tip === 'yelken') ? (esya.para === 'inci' || sv >= 2 ? 3 : 2) : sv;
      const puan = esyaPuan(esya);
      const enIyiMi = esya && esya.tip === 'top' && enIyiTop > 0 && puan >= enIyiTop - 5;
      const dahaIyiMi = esya && (
        (esya.tip === 'top' && puan > minTop) ||
        (esya.tip === 'yelken' && puan > minYelken) ||
        (esya.tip === 'zipkin' && puan > minZipkin)
      );
      const hucre = document.createElement('div');
      hucre.className = 'env-kutu' + (esya ? ` dolu kalite-${kalite}` : '') + (enIyiMi ? ' en-iyi' : '');
      if (esya) {
        hucre.draggable = true;
        const yildizlar = esya.tip === 'govde' ? 'Boya'
          : (esya.tip === 'top' || esya.tip === 'yelken') ? (esya.para === 'inci' || sv >= 2 ? 'İNCİ' : 'ALTIN')
          : '★'.repeat(sv);
        let altYazi = '';
        if (esya.tip === 'top') altYazi = esya.menzil + 'm';
        else if (esya.tip === 'yelken') altYazi = '%' + Math.round((esya.float ?? 0) * 100);
        else if (esya.tip === 'govde') altYazi = 'Gövde';
        else altYazi = 'Güç ' + (esya.zipkinGuc || 20);

        const enIyiRozet = enIyiMi
          ? `<span class="en-iyi-yildiz" title="En İyi Top!">★</span>`
          : esya.ozellik
          ? `<span class="nadir-yildiz" style="color:${esya.ozellik.renk}" title="Nadir Özellik: ${esya.ozellik.ad}">✦</span>`
          : '';
        const ustOk = dahaIyiMi ? `<span class="yukselt-ok" title="Mevcut takılı olandan daha güçlü!">▲</span>` : '';

        hucre.innerHTML = `
          <span class="env-yildiz-sira" style="color:${esya.renkKod || '#e8cfa0'}">${ustOk}${yildizlar}</span>
          ${enIyiRozet}
          ${esyaIkonSVG(esya)}
          <span class="env-alt-etiket">${altYazi}</span>`;
        hucre.addEventListener('dragstart', e => {
          suruklenen = { kaynak: 'canta', idx: i, esya };
          hucre.classList.add('surukleniyor');
          e.dataTransfer.effectAllowed = 'move';
          vitrin?.classList.add('hedef-hazir'); tooltipGizle();
        });
        hucre.addEventListener('dragend', () => {
          suruklenen = null; hucre.classList.remove('surukleniyor');
          vitrin?.classList.remove('hedef-hazir', 'hedef-ustu');
        });
        hucre.addEventListener('mouseenter', e => tooltipGoster(esya, e));
        hucre.addEventListener('mousemove', e => tooltipGoster(esya, e));
        hucre.addEventListener('mouseleave', tooltipGizle);
        hucre.addEventListener('dblclick', () => otomatikTak(i));
      }
      if (i >= 0) {
        hucre.addEventListener('dragover', e => { if (suruklenen) { e.preventDefault(); hucre.classList.add('kutu-ustu'); } });
        hucre.addEventListener('dragleave', () => hucre.classList.remove('kutu-ustu'));
        hucre.addEventListener('drop', e => {
          e.preventDefault(); hucre.classList.remove('kutu-ustu');
          if (!suruklenen) return;
          if (suruklenen.kaynak === 'canta' && suruklenen.idx !== i) {
            const tmp = kutular[i]; kutular[i] = kutular[suruklenen.idx]; kutular[suruklenen.idx] = tmp;
            kaydet(); ciz();
          } else if (suruklenen.kaynak === 'yuva') {
            if (!kutular[i]) {
              kutular[i] = takili[suruklenen.grup][suruklenen.idx];
              takili[suruklenen.grup][suruklenen.idx] = null;
              if (suruklenen.grup === 'yelkenler') yelkenTakildi(anaYelkenAl(), false);
              statlariBildir(false); kaydet(); ciz();
            }
          }
          suruklenen = null;
        });
      }
      izgara.appendChild(hucre);
    });
    if (yeniRozet) {
      yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis);
      yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none';
    }
  }

  // Gövde & Zıpkın tekli yuvalarına sürükle-bırak
  [[slotGovde, 'govde'], [slotZipkin, 'zipkin']].forEach(([el, tip]) => {
    if (!el) return;
    el.addEventListener('dragover', e => { if (suruklenen?.kaynak === 'canta' && suruklenen.esya?.tip === tip) { e.preventDefault(); el.classList.add('hedef-ustu'); } });
    el.addEventListener('dragleave', () => el.classList.remove('hedef-ustu'));
    el.addEventListener('drop', e => {
      e.preventDefault(); el.classList.remove('hedef-ustu');
      if (suruklenen?.kaynak === 'canta') yuvayaTak(suruklenen.idx, tip, 0);
      suruklenen = null;
    });
    el.addEventListener('mouseenter', e => tooltipGoster(takili[tip], e));
    el.addEventListener('mousemove', e => tooltipGoster(takili[tip], e));
    el.addEventListener('mouseleave', tooltipGizle);
  });

  // 3D vitrin üzerine bırakma (otomatik uygun boş yuvaya takar!)
  [vitrin, canvasEl].filter(Boolean).forEach(hedefAlan => {
    hedefAlan.addEventListener('dragover', e => { if (suruklenen?.kaynak === 'canta') { e.preventDefault(); vitrin?.classList.add('hedef-ustu'); } });
    hedefAlan.addEventListener('dragleave', () => vitrin?.classList.remove('hedef-ustu'));
    hedefAlan.addEventListener('drop', e => {
      if (suruklenen?.kaynak === 'canta') { e.preventDefault(); vitrin?.classList.remove('hedef-ustu', 'hedef-hazir'); otomatikTak(suruklenen.idx); suruklenen = null; }
    });
  });

  sekmeler.forEach(btn => btn.addEventListener('click', () => {
    aktifFiltre = btn.dataset.filtre;
    sekmeler.forEach(b => b.classList.toggle('aktif', b === btn));
    ciz();
  }));

  function acKapa(zorla) {
    acik = typeof zorla === 'boolean' ? zorla : !acik;
    panel.classList.toggle('acik', acik);
    if (acik) { okunmamis = 0; ciz(); portreGuncelle?.(); }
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
      let metin = `Alındı: ${temiz.ad}`, renk = temiz.renkKod || '#ffd885';
      if (temiz.tip === 'top') metin = `Top: ${temiz.ad} (${temiz.etiket})${temiz.ozellik ? ' ★ ' + temiz.ozellik.ad + ' +' + temiz.ozellik.deger + temiz.ozellik.birim : ''}`;
      else if (temiz.tip === 'yelken') { const k = floatKademe(temiz.float); metin = `Yelken: ${temiz.ad} · %${k.yuzde} (${k.ad})`; renk = k.renk; }
      ganimetBildir(metin, renk);
    }
    return true;
  }

  function esyaCikar(idx) {
    const e = kutular[idx]; if (!e) return null;
    kutular[idx] = null; kaydet(); ciz(); return e;
  }

  function yelkenBirlestir(indeksler) {
    if (!Array.isArray(indeksler) || indeksler.length !== 5) return null;
    const secilen = indeksler.map(i => kutular[i]);
    if (secilen.some(e => !e || e.tip !== 'yelken')) return null;
    const ortFloat = secilen.reduce((t, e) => t + (e.float ?? .5), 0) / 5;
    const maxSv = Math.min(2, Math.max(...secilen.map(e => e.sv || 1)) + (Math.random() < .35 ? 1 : 0));
    const yeniFloat = Math.max(.008, Math.min(.95, ortFloat * (.32 + Math.random() * .26)));
    const seri = YELKEN_SERILERI[Math.floor(Math.random() * YELKEN_SERILERI.length)];
    indeksler.forEach(i => { kutular[i] = null; });
    const yeni = yelkenOlustur(seri.id, yeniFloat, Math.floor(Math.random() * 999) + 1, maxSv);
    esyaEkle(yeni, true);
    const k = floatKademe(yeni.float);
    ganimetBildir(`Trade-Up! ${yeni.ad} (${yeni.etiket}) · %${k.yuzde} (${k.ad})`, k.renk);
    sesDusen();
    return yeni;
  }

  yukle();
  koleksiyonYukle();
  govdeTakildi(takili.govde, true);
  yelkenTakildi(anaYelkenAl(), true);
  zipkinTakildi(takili.zipkin, true);
  statlariBildir(true);
  ciz();

  // Admin Test yardımcıları: aktif geminin tüm açık top yuvalarını ve 5 yelkeni tek tıkla fulle!
  function toplariFulle(sv = 2) {
    takili.solToplar = Array.from({ length: 10 }, (_, i) => i < aktifKap.sol ? topUret(sv) : null);
    takili.sagToplar = Array.from({ length: 10 }, (_, i) => i < aktifKap.sag ? topUret(sv) : null);
    takili.onToplar  = Array.from({ length: 5 },  (_, i) => i < aktifKap.on  ? topUret(sv) : null);
    statlariBildir(false); kaydet(); ciz();
  }
  function yelkenleriFulle(sv = 2, fl = .02) {
    takili.yelkenler = [paketYelkenUret('kizil_korsan', 0)];
    aktifGorunumYelken = takili.yelkenler[0];
    yelkenTakildi(anaYelkenAl(), false);
    statlariBildir(false); kaydet(); ciz();
  }
  function sifirlaAdmin() {
    aktifKap = { sol: 4, sag: 4, on: 2, gemiAd: 'Klasik Şalopa' };
    aktifGorunumYelken = null;
    varsayilanYukle();
    govdeTakildi(takili.govde, true);
    yelkenTakildi(anaYelkenAl(), true);
    zipkinTakildi(takili.zipkin, true);
    statlariBildir(false); kaydet(); ciz();
    portreGuncelle?.();
  }

  function floatVitrinAc(paketId = null) {
    if (paketId && OZEL_YELKEN_PAKETLERI.some(p => p.id === paketId)) vitrinPaketId = paketId;
    aktifFiltre = 'floatvitrin';
    sekmeler.forEach(b => b.classList.toggle('aktif', b.dataset.filtre === 'floatvitrin'));
    takili.govde = govdeOlustur('komur');
    govdeTakildi(takili.govde, true);
    kaydet();
    acKapa(true);
  }

  function vitrinYenile() {
    vitrinCache = {};
    if (acik && aktifFiltre === 'floatvitrin') floatVitriniCiz();
    else if (acik) yuvalariCiz();
  }

  return {
    get acik() { return acik; },
    get takili() { return { ...takili, yelken: anaYelkenAl() }; },
    get aktifKap() { return aktifKap; },
    acKapa, floatVitrinAc, paketTak, vitrinYenile, esyaEkle, esyaCikar, yelkenBirlestir,
    gemiKapasiteAyarla, toplariFulle, yelkenleriFulle, sifirlaAdmin,
    tooltipGoster, gemiTooltipGoster, tooltipGizle,
    kutular: () => kutular
  };
}
