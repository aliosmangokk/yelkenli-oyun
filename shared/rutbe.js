// Pirates of Goktuga — 15 Kademeli Rütbe Sistemi, İsim Plakası Madalyonu & Ctrl+1 / ⌥+1 Gösteri Kuralları (Tek Kaynak)
// Saf JS: hem istemci (HUD, isim plakası, önizleme, gösteri) hem sunucu (KaptanSchema, AOI yayını) kullanır.
// Renk & Tehdit Evrimi (1 → 15): Dökme Demir → Yanık Tunç → Danger Turuncu-Kızıl → Kan Kırmızısı → Obsidyen Siyah & Kan Koru

export const MAX_RUTBE = 15;
export const RUTBE_GOSTERI_BEKLEME_MS = 8000;
export const RUTBE_GOSTERI_SURE_MS = 3200;

const ROMEN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
export const rutbeRomen = sv => ROMEN[Math.max(1, Math.min(MAX_RUTBE, Math.floor(Number(sv) || 1))) - 1];

export const RUTBE_KADEMELER = {
  demir: {
    id: 'demir',
    ad: 'Dökme Demir',
    disHalka: '#7f8c9a',
    icHalka: '#bac7d4',
    zeminUst: '#232b34',
    zeminAlt: '#0d1116',
    vurgu: '#dbe5ef',
    ikincil: '#8f9eab',
    isik: '#b8cade',
    parlama: 'rgba(180, 200, 220, 0.48)',
    kurdeleZemin: 'linear-gradient(90deg, rgba(11,14,19,.95), rgba(30,37,46,.96), rgba(11,14,19,.95))'
  },
  bronz: {
    id: 'bronz',
    ad: 'Yanık Tunç',
    disHalka: '#b86a28',
    icHalka: '#eda255',
    zeminUst: '#351c0d',
    zeminAlt: '#140904',
    vurgu: '#ffca8c',
    ikincil: '#cf7c36',
    isik: '#ff9d47',
    parlama: 'rgba(255, 152, 66, 0.62)',
    kurdeleZemin: 'linear-gradient(90deg, rgba(18,10,5,.96), rgba(56,28,12,.96), rgba(18,10,5,.96))'
  },
  alev: {
    id: 'alev',
    ad: 'Tehlike Koru · Danger',
    disHalka: '#e64616',
    icHalka: '#ff8a42',
    zeminUst: '#4c1407',
    zeminAlt: '#190502',
    vurgu: '#ffb370',
    ikincil: '#ff521f',
    isik: '#ff6426',
    parlama: 'rgba(255, 86, 30, 0.78)',
    kurdeleZemin: 'linear-gradient(90deg, rgba(24,7,3,.96), rgba(88,24,8,.97), rgba(24,7,3,.96))'
  },
  kizil: {
    id: 'kizil',
    ad: 'Kan Kırmızısı · Danger',
    disHalka: '#d91224',
    icHalka: '#ff4858',
    zeminUst: '#57070e',
    zeminAlt: '#170204',
    vurgu: '#ff7078',
    ikincil: '#e81529',
    isik: '#ff2438',
    parlama: 'rgba(255, 24, 46, 0.9)',
    kurdeleZemin: 'linear-gradient(90deg, rgba(22,3,6,.97), rgba(98,10,18,.98), rgba(22,3,6,.97))'
  },
  kara: {
    id: 'kara',
    ad: 'Kara Sancak · Obsidyen',
    disHalka: '#120f15',
    icHalka: '#4a414d',
    zeminUst: '#130d14',
    zeminAlt: '#020103',
    vurgu: '#1b151e',
    ikincil: '#ff2236',
    isik: '#ff263b',
    parlama: 'rgba(18, 6, 12, 0.96)',
    kurdeleZemin: 'linear-gradient(90deg, rgba(2,1,3,.99), rgba(16,8,14,.99), rgba(2,1,3,.99))'
  }
};

export const RUTBELER = [
  { sv: 1,  ad: 'Miço',                  kademe: 'demir', minPuan: 0,     sembol: 'halat',    aciklama: 'Güverteye ilk adımını atan genç denizci.' },
  { sv: 2,  ad: 'Tayfa',                 kademe: 'demir', minPuan: 140,   sembol: 'capa',     aciklama: 'Halat ve yelken terbiyesi görmüş açık deniz neferi.' },
  { sv: 3,  ad: 'Dümenci',               kademe: 'demir', minPuan: 340,   sembol: 'dumen',    aciklama: 'Fırtınada pruvayı rotada tutan usta dümenci.' },
  { sv: 4,  ad: 'Topçubaşı',             kademe: 'bronz', minPuan: 620,   sembol: 'top',      aciklama: 'Borda bataryalarını tek düdükle ateşleyen barut ustası.' },
  { sv: 5,  ad: 'Güverte Reisi',         kademe: 'bronz', minPuan: 980,   sembol: 'pusula',   aciklama: 'Mürettebatın sözünü ikiletmediği kıdemli güverte amiri.' },
  { sv: 6,  ad: 'İkinci Kaptan',         kademe: 'bronz', minPuan: 1450,  sembol: 'kilic',    aciklama: 'Sancak gemisinde kaptanın sağ kolu ve savaş vekili.' },
  { sv: 7,  ad: 'Kalyon Kaptanı',        kademe: 'alev',  minPuan: 2050,  sembol: 'kalkan',   aciklama: 'Ağır bordalı savaş teknelerine hükmeden tehlikeli açık deniz kaptanı.' },
  { sv: 8,  ad: 'Akıncı Beyi',           kademe: 'alev',  minPuan: 2800,  sembol: 'ciftKilic', aciklama: 'Düşman kervanlarına ve devriyelerine ateş salan akıncı.' },
  { sv: 9,  ad: 'Boğaz Muhafızı',        kademe: 'alev',  minPuan: 3750,  sembol: 'mizrak',   aciklama: 'Dar geçitleri ve ticaret yollarını alevli iradeyle tutan muhafız.' },
  { sv: 10, ad: 'Filo Komutanı',         kademe: 'kizil', minPuan: 4900,  sembol: 'kanat',    aciklama: 'Kızıl sancak altında savaş filolarını yürüten komutan.' },
  { sv: 11, ad: 'Sancakbeyi',            kademe: 'kizil', minPuan: 6300,  sembol: 'yildiz',   aciklama: 'Deniz kalelerinde kan kırmızısı arması selamlanan sancak sahibi.' },
  { sv: 12, ad: 'Fırtına Amirali',       kademe: 'kizil', minPuan: 8000,  sembol: 'tacKilic', aciklama: 'Kanlı kasırgaların ortasında hat yaran yenilmez amiral.' },
  { sv: 13, ad: 'Kızıl Denizler Lordu',  kademe: 'kara',  minPuan: 10200, sembol: 'ejder',    aciklama: 'Kızıldan karanlığa geçen, adı korkuyla anılan deniz lordu.' },
  { sv: 14, ad: 'Büyük Amiral',          kademe: 'kara',  minPuan: 13000, sembol: 'gunesTac', aciklama: 'Kara sancakla okyanus filolarının kaderini mühürleyen büyük amiral.' },
  { sv: 15, ad: 'Denizlerin Hükümdarı',  kademe: 'kara',  minPuan: 16500, sembol: 'hukumdar', aciklama: 'Zifiri obsidyen ve kan koruyla tüm denizlerin mutlak hükümdarı.' }
];

export function rutbeBul(sv = 1) {
  const idx = Math.max(1, Math.min(MAX_RUTBE, Math.floor(Number(sv) || 1))) - 1;
  const r = RUTBELER[idx];
  return { ...r, romen: ROMEN[idx], palet: RUTBE_KADEMELER[r.kademe] };
}

// Kaptanın tüm oyun emeğinden (Seviye + Savaş + PvP + Kervan + Muhafızlık + Kan Davası + Başarımlar) Şeref Puanı üretir
export function rutbePuanHesapla(veri = {}) {
  if (!veri || typeof veri !== 'object') return 0;
  const sv = Math.max(1, Math.min(15, Math.floor(Number(veri.seviye) || 1)));
  const batirilan = Math.max(0, Math.floor(Number(veri.batirilan) || 0));
  const pvp = Math.max(0, Math.floor(Number(veri.pvpBatirilan) || 0));
  const nam = Math.max(0, Math.floor(Number(veri.korsanNami) || 0));
  const kervan = Math.max(0, Math.floor(Number(veri.ticaret?.tamamlanan ?? veri.ticaretSefer) || 0));
  const refakat = Math.max(0, Math.floor(Number(veri.ticaret?.kurtarilanKervan ?? veri.kurtarilanKervan) || 0));
  const alinanOc = Math.max(0, Math.floor(Number(veri.kanDavasi?.toplamAlinanOc ?? veri.alinanOc) || 0));
  const basarimSeref = Math.max(0, Math.floor(Number(veri.seyirDefteri?.toplamSeref ?? veri.basarimSeref) || 0));

  return (
    (sv - 1) * 360 +
    batirilan * 4 +
    pvp * 38 +
    nam * 2 +
    kervan * 48 +
    refakat * 70 +
    alinanOc * 60 +
    basarimSeref
  );
}

export function rutbeBilgi(puanVeyaVeri = 0) {
  const adminSv = (typeof puanVeyaVeri === 'object' && puanVeyaVeri !== null)
    ? Math.floor(Number(puanVeyaVeri.adminRutbeSv) || 0)
    : 0;
  const hamPuan = typeof puanVeyaVeri === 'object' && puanVeyaVeri !== null
    ? rutbePuanHesapla(puanVeyaVeri)
    : Math.max(0, Math.floor(Number(puanVeyaVeri) || 0));
  let secili = RUTBELER[0];
  if (adminSv >= 1 && adminSv <= MAX_RUTBE) {
    secili = RUTBELER[adminSv - 1];
  } else {
    for (let i = 0; i < RUTBELER.length; i++) {
      if (hamPuan >= RUTBELER[i].minPuan) secili = RUTBELER[i];
    }
  }
  const sonraki = RUTBELER.find(r => r.sv === secili.sv + 1) || null;
  const puan = (adminSv >= 1 && adminSv <= MAX_RUTBE)
    ? (hamPuan >= secili.minPuan && (!sonraki || hamPuan < sonraki.minPuan) ? hamPuan : secili.minPuan)
    : hamPuan;
  const taban = secili.minPuan;
  const tavan = sonraki ? sonraki.minPuan : secili.minPuan;
  const oran = sonraki ? Math.max(0, Math.min(1, (puan - taban) / Math.max(1, tavan - taban))) : 1;
  return {
    ...secili,
    romen: ROMEN[secili.sv - 1],
    palet: RUTBE_KADEMELER[secili.kademe],
    puan,
    sonraki,
    ilerlemeOran: +oran.toFixed(4)
  };
}

function sembolCiz(sembol, vurgu, ikincil, cekirdek = '#120506') {
  switch (sembol) {
    case 'halat':
      return `<circle cx="16" cy="16" r="5.6" fill="none" stroke="${vurgu}" stroke-width="2.2" stroke-dasharray="3.2 1.8"/>
              <circle cx="16" cy="16" r="2.3" fill="${ikincil}"/>`;
    case 'capa':
      return `<path d="M16 7.8 V22.5 M12.2 11.2 H19.8 M10.2 18.2 C10.6 21.8 13.2 23.6 16 23.6 C18.8 23.6 21.4 21.8 21.8 18.2" fill="none" stroke="${vurgu}" stroke-width="2.1" stroke-linecap="round"/>
              <circle cx="16" cy="6.8" r="1.7" fill="none" stroke="${vurgu}" stroke-width="1.6"/>`;
    case 'dumen':
      return `<circle cx="16" cy="16" r="5.2" fill="none" stroke="${vurgu}" stroke-width="1.95"/>
              <circle cx="16" cy="16" r="1.9" fill="${vurgu}"/>
              <path d="M16 7.2 V24.8 M7.2 16 H24.8 M9.8 9.8 L22.2 22.2 M22.2 9.8 L9.8 22.2" stroke="${vurgu}" stroke-width="1.6" stroke-linecap="round"/>`;
    case 'top':
      return `<path d="M9.0 20.6 L21.4 10.0 L23.6 12.6 L12.0 23.0 Z" fill="${vurgu}" stroke="${cekirdek}" stroke-width=".95" stroke-linejoin="round"/>
              <circle cx="11.2" cy="21.2" r="2.5" fill="${ikincil}" stroke="${vurgu}" stroke-width="1.15"/>
              <circle cx="22.8" cy="9.4" r="1.6" fill="${vurgu}"/>`;
    case 'pusula':
      return `<polygon points="16,6.6 18.8,13.2 25.4,16 18.8,18.8 16,25.4 13.2,18.8 6.6,16 13.2,13.2" fill="${vurgu}" stroke="${cekirdek}" stroke-width=".85" stroke-linejoin="round"/>
              <circle cx="16" cy="16" r="2.2" fill="${cekirdek}"/><circle cx="16" cy="16" r="1.15" fill="${ikincil}"/>`;
    case 'kilic':
      return `<path d="M16 6.4 L17.9 19.2 L16 21.4 L14.1 19.2 Z" fill="${vurgu}" stroke="${cekirdek}" stroke-width=".6"/>
              <path d="M11.2 19.2 H20.8" stroke="${ikincil}" stroke-width="2.2" stroke-linecap="round"/>
              <path d="M16 21.4 V25.2" stroke="${ikincil}" stroke-width="2.1" stroke-linecap="round"/>`;
    case 'kalkan':
      return `<path d="M16 6.8 L22.8 9.8 V16.4 C22.8 20.7 19.7 23.6 16 25.2 C12.3 23.6 9.2 20.7 9.2 16.4 V9.8 Z" fill="${ikincil}" fill-opacity=".38" stroke="${vurgu}" stroke-width="2" stroke-linejoin="round"/>
              <path d="M16 9.6 V22.6 M11.6 15.2 H20.4" stroke="${vurgu}" stroke-width="1.8" stroke-linecap="round"/>`;
    case 'ciftKilic':
      return `<path d="M9.0 8.8 L22.6 22.4 M23.0 8.8 L9.4 22.4" stroke="${vurgu}" stroke-width="2.3" stroke-linecap="round"/>
              <path d="M8.4 13.4 L13.4 8.4 M18.6 8.4 L23.6 13.4" stroke="${ikincil}" stroke-width="1.8" stroke-linecap="round"/>
              <circle cx="16" cy="15.8" r="2.3" fill="${ikincil}" stroke="${vurgu}" stroke-width="1.1"/>`;
    case 'mizrak':
      return `<path d="M16 6.4 V25.0 M11.0 10.2 V14.2 C11.0 16.5 13.1 17.5 16 17.5 C18.9 17.5 21.0 16.5 21.0 14.2 V10.2" fill="none" stroke="${vurgu}" stroke-width="2.05" stroke-linecap="round"/>
              <polygon points="16,5.5 14.0,9.2 18.0,9.2" fill="${vurgu}"/>
              <polygon points="11.0,8.2 9.4,11.2 12.6,11.2" fill="${ikincil}"/>
              <polygon points="21.0,8.2 19.4,11.2 22.6,11.2" fill="${ikincil}"/>`;
    case 'kanat':
      return `<path d="M16 7.6 L18.4 20.0 L16 24.0 L13.6 20.0 Z" fill="${vurgu}" stroke="${cekirdek}" stroke-width=".65"/>
              <path d="M13.4 13.0 C9.5 11.0 7.4 12.0 6.8 15.8 C9.4 15.8 11.5 16.8 13.4 18.8 Z" fill="${ikincil}" stroke="${vurgu}" stroke-width="1"/>
              <path d="M18.6 13.0 C22.5 11.0 24.6 12.0 25.2 15.8 C22.6 15.8 20.5 16.8 18.6 18.8 Z" fill="${ikincil}" stroke="${vurgu}" stroke-width="1"/>`;
    case 'yildiz':
      return `<polygon points="16,6.0 18.6,12.3 25.4,12.9 20.1,17.3 21.8,24.0 16,20.3 10.2,24.0 11.9,17.3 6.6,12.9 13.4,12.3" fill="${vurgu}" stroke="${cekirdek}" stroke-width=".95" stroke-linejoin="round"/>
              <circle cx="16" cy="15.8" r="2.5" fill="${ikincil}" stroke="#ffd2c8" stroke-width=".65"/>`;
    case 'tacKilic':
      return `<path d="M8.6 19.6 L10.3 11.2 L13.7 15.0 L16 9.6 L18.3 15.0 L21.7 11.2 L23.4 19.6 Z" fill="${vurgu}" stroke="${cekirdek}" stroke-width=".95" stroke-linejoin="round"/>
              <rect x="9.0" y="20.6" width="14.0" height="2.6" rx="1.1" fill="${ikincil}" stroke="${vurgu}" stroke-width=".6"/>
              <circle cx="16" cy="8.5" r="1.5" fill="#fff0e4"/>`;
    case 'ejder':
      return `<polygon points="16,5.8 23.4,13.0 20.2,24.2 11.8,24.2 8.6,13.0" fill="#0d0910" stroke="${ikincil}" stroke-width="1.65" stroke-linejoin="round"/>
              <polygon points="16,8.8 20.2,16.0 16,22.8 11.8,16.0" fill="#221926" stroke="#d0c2cc" stroke-width=".9"/>
              <polygon points="16,12.2 18.0,16.0 16,19.6 14.0,16.0" fill="${ikincil}"/>
              <circle cx="16" cy="16" r="1.2" fill="#fff0ea"/>`;
    case 'gunesTac':
      return `<path d="M16 5.4 L17.8 9.4 L22.0 7.8 L20.0 11.8 L24.5 13.4 L20.6 16.0 L23.6 19.4 L19.0 19.4 L19.4 23.8 L16 20.8 L12.6 23.8 L13.0 19.4 L8.4 19.4 L11.4 16.0 L7.5 13.4 L12.0 11.8 L10.0 7.8 L14.2 9.4 Z" fill="#17121b" stroke="${ikincil}" stroke-width="1.1" stroke-linejoin="round"/>
              <circle cx="16" cy="15.8" r="4.1" fill="#050307" stroke="#cfc2cc" stroke-width="1"/>
              <circle cx="16" cy="15.8" r="2.0" fill="${ikincil}"/>
              <circle cx="16" cy="15.8" r=".9" fill="#fff4ee"/>`;
    case 'hukumdar':
    default:
      return `<path d="M7.6 19.6 L9.4 9.6 L13.3 14.2 L16 6.8 L18.7 14.2 L22.6 9.6 L24.4 19.6 Z" fill="#16111a" stroke="#d8cad4" stroke-width="1.15" stroke-linejoin="round"/>
              <path d="M9.6 18.6 L10.8 11.8 L13.6 15.0 L16 9.2 L18.4 15.0 L21.2 11.8 L22.4 18.6 Z" fill="#08050a" stroke="${ikincil}" stroke-width=".95" stroke-linejoin="round"/>
              <polygon points="16,11.6 18.2,15.6 16,19.6 13.8,15.6" fill="${ikincil}" stroke="#ffe6dc" stroke-width=".6"/>
              <rect x="8.2" y="20.6" width="15.6" height="2.7" rx="1.2" fill="#120d16" stroke="${ikincil}" stroke-width=".95"/>
              <circle cx="16" cy="5.8" r="1.45" fill="${ikincil}" stroke="#fff0ea" stroke-width=".5"/>`;
  }
}

// Dairesel silüeti bozmadan (tamamı r <= 19.2 çemberi içinde) her kademede ağırlaşan zırh/dişli/tutulma geometrisi
function daireselDisCiz(adet, rIc, rDis, renk, kalinlik = 1.35, aciOfset = 0) {
  let out = '';
  for (let i = 0; i < adet; i++) {
    const a = ((i / adet) * Math.PI * 2) + aciOfset;
    const x1 = (20 + Math.cos(a) * rIc).toFixed(2);
    const y1 = (20 + Math.sin(a) * rIc).toFixed(2);
    const x2 = (20 + Math.cos(a) * rDis).toFixed(2);
    const y2 = (20 + Math.sin(a) * rDis).toFixed(2);
    out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${renk}" stroke-width="${kalinlik}" stroke-linecap="round"/>`;
  }
  return out;
}

// İsim plakasındaki .ge-madalyon (24–30px) ve Ctrl+1 / ⌥+1 gösterisi (96–140px) için kademeli yuvarlak PBR madalyon
let _svgSeq = 0;
export function rutbeMadalyonSvg(sv = 1, { romenGoster = false } = {}) {
  const r = rutbeBul(sv);
  const p = r.palet;
  const kademeIci = ((r.sv - 1) % 3) + 1; // 1, 2 veya 3 yıldız/yakut noktası
  const gid = `rtb-bg-${r.sv}-${++_svgSeq}`;

  // Kırmızıdan siyaha geçişte Sv.13 (koyu bordo-siyah) → Sv.14 (kömür siyah) → Sv.15 (mutlak zifiri obsidyen)
  const karaZeminUst = r.sv === 13 ? '#24080e' : r.sv === 14 ? '#150c14' : '#0b090e';
  const karaZeminAlt = r.sv === 13 ? '#070205' : r.sv === 14 ? '#030204' : '#010102';
  const zeminUst = r.kademe === 'kara' ? karaZeminUst : p.zeminUst;
  const zeminAlt = r.kademe === 'kara' ? karaZeminAlt : p.zeminAlt;

  let cerceveKatman = '';
  if (r.kademe === 'demir') {
    // Sv.1-3: Sade dövme çelik halka + iki yan perçin
    cerceveKatman = `
      <circle cx="20" cy="20" r="18.2" fill="${zeminAlt}" stroke="${p.disHalka}" stroke-width="2.1"/>
      <circle cx="20" cy="20" r="15.0" fill="url(#${gid})" stroke="${p.icHalka}" stroke-width="1.05" stroke-opacity=".82"/>
      <circle cx="3.8" cy="20" r="1.05" fill="${p.icHalka}"/><circle cx="36.2" cy="20" r="1.05" fill="${p.icHalka}"/>`;
  } else if (r.kademe === 'bronz') {
    // Sv.4-6: Çift tunç çember + 4 yönlü kabartma perçin çıkıntısı (daire içinde)
    cerceveKatman = `
      <circle cx="20" cy="20" r="18.4" fill="${zeminAlt}" stroke="${p.disHalka}" stroke-width="2.3"/>
      <circle cx="20" cy="20" r="15.0" fill="url(#${gid})" stroke="${p.icHalka}" stroke-width="1.2"/>
      <circle cx="20" cy="20" r="13.2" fill="none" stroke="${p.disHalka}" stroke-width=".65" stroke-opacity=".65"/>
      ${daireselDisCiz(4, 15.2, 18.2, p.icHalka, 1.75)}
      <circle cx="20" cy="3.5" r="1.35" fill="${p.vurgu}"/>
      <circle cx="3.5" cy="20" r="1.2" fill="${p.icHalka}"/><circle cx="36.5" cy="20" r="1.2" fill="${p.icHalka}"/>`;
  } else if (r.kademe === 'alev') {
    // Sv.7-9: Danger Turuncu-Kızıl — 8 dişli dairesel pusula çarkı + sıcak kor halkası
    cerceveKatman = `
      <circle cx="20" cy="20" r="18.5" fill="#2a0903" stroke="${p.disHalka}" stroke-width="2.4"/>
      ${daireselDisCiz(8, 15.1, 18.5, p.icHalka, 1.7, Math.PI / 8)}
      <circle cx="20" cy="20" r="14.9" fill="url(#${gid})" stroke="${p.icHalka}" stroke-width="1.35"/>
      <circle cx="20" cy="20" r="12.9" fill="none" stroke="${p.ikincil}" stroke-width=".85" stroke-dasharray="3.2 2.4" stroke-opacity=".85"/>
      <polygon points="20,1.9 22.1,5.2 17.9,5.2" fill="${p.vurgu}" stroke="#260702" stroke-width=".65"/>`;
  } else if (r.kademe === 'kizil') {
    // Sv.10-12: Kan Kırmızısı Danger — 12 dişli zırhlı dairesel halka + yan kalkan yayları + üst yakut nişanı
    cerceveKatman = `
      <circle cx="20" cy="20" r="18.6" fill="#240307" stroke="${p.disHalka}" stroke-width="2.5"/>
      ${daireselDisCiz(12, 15.1, 18.7, '#ff5c6a', 1.65)}
      <circle cx="20" cy="20" r="14.9" fill="url(#${gid})" stroke="${p.icHalka}" stroke-width="1.5"/>
      <path d="M 7.8 13.0 A 13.8 13.8 0 0 0 7.8 27.0" fill="none" stroke="#ff828c" stroke-width="1.45" stroke-linecap="round" stroke-opacity=".88"/>
      <path d="M 32.2 13.0 A 13.8 13.8 0 0 1 32.2 27.0" fill="none" stroke="#ff828c" stroke-width="1.45" stroke-linecap="round" stroke-opacity=".88"/>
      <polygon points="20,1.4 23.0,5.4 20,7.0 17.0,5.4" fill="#ff3648" stroke="#ffd4cc" stroke-width=".7"/>`;
  } else {
    // Sv.13-15: Kara Sancak Obsidyen (Kırmızıdan zifiri siyaha) — siyah zırh dişli çember + ince kor-kızıl çatlak + daire içi siyah-kızıl taç
    const karaTac = r.sv === 13
      ? `<polygon points="20,1.6 22.8,5.8 17.2,5.8" fill="#160f18" stroke="#ff263b" stroke-width=".9"/>`
      : r.sv === 14
        ? `<polygon points="20,1.4 22.4,5.6 17.6,5.6" fill="#120d15" stroke="#ff263b" stroke-width=".9"/>
           <polygon points="14.2,3.0 16.8,6.2 13.2,6.8" fill="#18121c" stroke="#c82034" stroke-width=".75"/>
           <polygon points="25.8,3.0 23.2,6.2 26.8,6.8" fill="#18121c" stroke="#c82034" stroke-width=".75"/>`
        : `<path d="M12.6 6.8 L14.4 2.8 L17.6 5.4 L20 1.3 L22.4 5.4 L25.6 2.8 L27.4 6.8 Z" fill="#0d0a10" stroke="#e4d6de" stroke-width=".85" stroke-linejoin="round"/>
           <circle cx="20" cy="3.9" r="1.05" fill="#ff2034"/>`;
    cerceveKatman = `
      <circle cx="20" cy="20" r="18.7" fill="#030205" stroke="#2d2630" stroke-width="2.4"/>
      <circle cx="20" cy="20" r="17.8" fill="none" stroke="#08060a" stroke-width="1.6"/>
      ${daireselDisCiz(16, 15.2, 18.4, r.sv === 13 ? '#7c1a26' : '#4a404e', 1.45)}
      <circle cx="20" cy="20" r="15.0" fill="url(#${gid})" stroke="#060408" stroke-width="2"/>
      <circle cx="20" cy="20" r="14.4" fill="none" stroke="${r.sv === 15 ? '#ff263b' : '#b8182a'}" stroke-width=".95" stroke-dasharray="5.5 2.6"/>
      <path d="M 7.6 13.4 A 13.9 13.9 0 0 0 7.6 26.6" fill="none" stroke="#564a5a" stroke-width="1.35" stroke-linecap="round"/>
      <path d="M 32.4 13.4 A 13.9 13.9 0 0 1 32.4 26.6" fill="none" stroke="#564a5a" stroke-width="1.35" stroke-linecap="round"/>
      ${karaTac}`;
  }

  const noktaRenk = r.kademe === 'kara' ? '#ff283c' : r.kademe === 'kizil' ? '#ff7c86' : p.icHalka;
  const ortaNokta = r.kademe === 'kara' ? '#f5e8ef' : '#ffffff';
  const noktalar = kademeIci === 1
    ? `<circle cx="20" cy="34.2" r="1.55" fill="${noktaRenk}" stroke="#060306" stroke-width=".55"/>`
    : kademeIci === 2
      ? `<circle cx="17.2" cy="34.0" r="1.45" fill="${noktaRenk}" stroke="#060306" stroke-width=".5"/><circle cx="22.8" cy="34.0" r="1.45" fill="${noktaRenk}" stroke="#060306" stroke-width=".5"/>`
      : `<circle cx="15.4" cy="33.5" r="1.4" fill="${noktaRenk}" stroke="#060306" stroke-width=".5"/><circle cx="20" cy="34.4" r="1.65" fill="${ortaNokta}" stroke="#060306" stroke-width=".55"/><circle cx="24.6" cy="33.5" r="1.4" fill="${noktaRenk}" stroke="#060306" stroke-width=".5"/>`;

  const romenPlaka = `<g class="rtb-romen-plaka">
      <rect x="11.6" y="30.8" width="16.8" height="7.4" rx="3.7" fill="#060408" stroke="${r.kademe === 'kara' ? '#ff263b' : p.icHalka}" stroke-width=".85"/>
      <text x="20" y="36.25" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="5.3" letter-spacing=".35" fill="${r.kademe === 'kara' ? '#f8e9ec' : p.vurgu}">${r.romen}</text>
    </g>`;

  return `<svg viewBox="0 0 40 40" aria-hidden="true" class="rtb-svg rtb-${p.id} rtb-sv-${r.sv}">
    <defs>
      <radialGradient id="${gid}" cx="50%" cy="38%" r="64%">
        <stop offset="0%" stop-color="${zeminUst}"/>
        <stop offset="100%" stop-color="${zeminAlt}"/>
      </radialGradient>
    </defs>
    ${cerceveKatman}
    <g transform="translate(20 19.2) scale(1.04) translate(-16 -16)">
      ${sembolCiz(r.sembol, p.vurgu, p.ikincil, r.kademe === 'kara' ? '#040206' : '#160606')}
    </g>
    ${romenGoster ? romenPlaka : noktalar}
  </svg>`;
}
