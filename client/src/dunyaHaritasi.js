// [M] Büyük Dünya Haritası (AAA Korsan Parşömen Atlası · Stil C V2 Minimal), İlk Giriş Hikâye Penceresi & Tipi/Aurora Kontrolcüsü
import { HARITALAR, HARITA_PARCALARI } from '../../shared/haritalar.js';
import { haritaGirisKontrol } from '../../shared/ilerleme.js';
import { MAP1_GOREV_VERICI } from '../../shared/map1Gorevler.js';
import { KUZEY_GOREV_VERICI } from '../../shared/kuzeyIcerik.js';
import { SANTORINI_GOREV_VERICI } from '../../shared/ruhVeSantoriniGorevler.js';
import { HARITA_GOREVLERI } from '../../shared/haritaGorevleri.js';
import { tsiSaatBilgi, sureBicimle } from '../../shared/kuzeyIcerik.js';
import { paraMetinHTML, ruhKristalIkonHTML } from './paraIkon.js';

const ATLAS_SVG_IKON = {
  gemi: `<svg viewBox="0 0 24 24"><path d="M12 3v12M12 4l6 8h-6M12 6l-5 6h5M4 16h16l-2 4H6l-2-4z"/></svg>`,
  capa: `<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><path d="M12 7v13M8 10h8M5 14c0 4 3 6 7 6s7-2 7-6"/></svg>`,
  kilit: `<svg viewBox="0 0 24 24"><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>`
};

// 7 Ana Durak + Gizli Gece Boyutu (Stil C V2 Minimal parşömen koordinatları)
const ATLAS_DURAKLAR = [
  {
    id: 'map3', roma: 'I. Durak', kisa: 'I', ad: 'Adalar Denizi · Santorini', alt: 'Beyaz Kaldera & Zümrüt Boğazlar',
    hazir: true, x: 20.5, y: 63.5,
    liman: 'Santorini Limanı', filo: 'Santorini Beyaz Filosu',
    boss: 'Amaterasu',
    hikaye: 'Kireçtaşı falezleri, mavi kubbeli kasabalar ve yel değirmenlerinin çevrelediği Adalar Denizi. Yolculuğun başladığı güvenli başlangıç limanı.'
  },
  {
    id: 'map2', roma: 'II. Durak', kisa: 'II', ad: 'Donmuş Kuzey', alt: 'Buz Tacı\'nın Fiyortları',
    hazir: true, x: 37.5, y: 25.5,
    liman: 'Buzul Kraliyet Tersanesi', filo: 'Kuzey Buzul Devriyesi',
    boss: 'TSİ 00:00 Donmuş Filo · MORS',
    hikaye: 'Tipi fırtınaları ve kuzey ışıkları altında buzullara gömülü fiyortlar. Gece yarısı saat kulesi çaldığında Donmuş Filo ve MORS uyanır.'
  },
  {
    id: 'map1', roma: 'III. Durak', kisa: 'III', ad: 'Unutulmuşların Adası', alt: 'Yağmur Ormanları & Rakip Kaleler',
    hazir: true, x: 44, y: 75,
    liman: 'Başkent Tersanesi', filo: 'Kara Lotus & Kızılbaşlar',
    boss: 'Aile Sancak Gemileri',
    hikaye: 'Sağanak yağmurlar, Aztek piramitleri ve şelaleler arasında batan imparatorluğun eski başkenti. Boş kalan taht için iki kadim korsan hanedanı bitmeyen bir savaş veriyor.'
  },
  {
    id: 'cam', roma: 'IV. Durak', kisa: 'IV', ad: 'Niflheim Fiyordu', alt: 'Sisli Kuzey Diyarı & Zümrüt Lagün',
    hazir: true, x: 73.8, y: 27.0,
    liman: 'Niflheim Limanı', filo: 'Sis Kurtları',
    boss: 'Henüz uyanmadı',
    hikaye: 'Sisli, soğuk kuzey diyarı. Koyu petrol sularda çamlı sarp adalar, şelaleler ve zümrüt bir lagün.'
  },
  {
    id: 'baharat', roma: 'V. Durak', kisa: 'V', ad: 'Baharat Denizi', alt: 'Altın Saat & Hürmüz Boğazı',
    hazir: true, x: 57.0, y: 43.0,
    liman: 'Baharat Limanı', filo: 'Altın Mevsim Kervanı',
    boss: '—',
    hikaye: 'Akşam güneşinde baharat yolu: kervan limanı, fenerin çevresindeki açık sular, Hürmüz\'ün dar boğazı ve dibi görünen batık şehir.'
  },
  {
    id: 'karayip', roma: 'VI. Durak', kisa: 'VI', ad: 'Fırtına Kıyısı', alt: 'Dinen Fırtına & Resif Labirenti',
    hazir: true, x: 79.5, y: 56.0,
    liman: 'Korsan Limanı', filo: 'Kara Fener Kardeşliği',
    boss: '—',
    hikaye: 'Fırtına yeni dindi: ıslak taşta güneş, açıkta gezen bulut gölgeleri. Harap kalenin boğazı, batık gemi mezarlığı, mercan labirenti ve mavi delik.'
  },
  {
    id: 'cin', roma: 'VII. Durak', kisa: 'VII', ad: 'Penglai Adaları', alt: 'Sabah Sisi & Kule Boğazı',
    hazir: true, x: 84.0, y: 21.0,
    liman: 'Penglai Limanı', filo: 'Yeşim Nöbet Donanması',
    boss: '—',
    hikaye: 'Yağmur sonrası bahar sabahı. Yeşim denizden dimdik yükselen kireçtaşı kuleler, aralarında gezen süt beyazı sis, hilal koyda tersaneli liman, kulelerin arasından kıvrılan Kule Boğazı ve ortada renkli çatılı büyük şehir.'
  },
  {
    id: 'endulus', roma: 'VIII. Durak', kisa: 'VIII', ad: 'Endülüs Kıyıları', alt: 'Altın Kule & Köprülü Boğaz',
    hazir: true, x: 8.5, y: 44.0,
    liman: 'Endülüs Limanı', filo: 'Santorini Beyaz Filosu',
    boss: '—',
    hikaye: 'Akdeniz\'in altın çağı. Mağara tersaneli başkent limanı, Altın Kule\'nin beklediği kanal şehri, altından gemi geçen köprülü boğaz, bilginlerin yıldız evi; çevrede lavanta tepeleri, portakal bahçeleri, badem çiçekleri ve hurma vahası.'
  },
  {
    id: 'avustralya', roma: 'XV. Durak', kisa: 'XV', ad: 'Avustralya · Kızıl Mercan', alt: 'Kızıl Yarık & Büyük Mercan Bahçesi',
    hazir: true, x: 86.0, y: 78.0,
    liman: 'Kızıl Yarık Limanı', filo: 'Güney Keşif Filosu',
    boss: '—',
    hikaye: 'Dünyanın öbür ucunda keskin güney güneşi. Alev-kızıl uçurumların böldüğü Kızıl Yarık Limanı, altından gemi geçen doğal kızıl taş kemer, kristal Büyük Mercan Bahçesi, beyaz silika kum girdabı, pembe tuz gölü ve 1629 Hollanda enkazı.'
  },
  {
    id: 'misir', roma: 'XIII. Harita', kisa: 'XIII', ad: 'Mısır · Altın Delta', alt: 'Sütunlu Kanal & Batık Piramit',
    hazir: true, x: 50.0, y: 78.0,
    liman: 'Sütunlu Kanal Limanı', filo: 'Santorini Beyaz Filosu',
    boss: '—',
    hikaye: 'Zaman durmuş: taş çok büyük, insan küçük, su hiç ses çıkarmıyor. Denizin ortasında yarısı suya batmış bir piramit var; basamakları aşağıda, karanlıkta kayboluyor.'
  },
  {
    id: 'japonya', roma: 'VI. Harita', kisa: 'VI', ad: 'Japonya · Kiraz Denizi', alt: 'Su Hisarı & Beş Kemer Boğazı',
    hazir: true, x: 91.5, y: 29.0,
    liman: 'Su Hisarı Limanı', filo: 'Santorini Beyaz Filosu',
    boss: '—',
    hikaye: 'Fırtınadan çıkıp bir bahçeye girdin: ses kesildi, yalnız suya düşen yapraklar var. Pembe bir bulut gibi görünen vadi uzaktan parlar; yaklaşınca yüzlerce kiraz ağacı olduğu anlaşılır.'
  },
  {
    id: 'afrika', roma: 'XII. Harita', kisa: 'XII', ad: 'Batı Afrika · Baobab Kıyısı', alt: 'Nehir Ağzı Limanı & Altın Pazarı',
    hazir: true, x: 32.0, y: 78.0,
    liman: 'Nehir Ağzı Limanı', filo: 'Santorini Beyaz Filosu',
    boss: '—',
    hikaye: 'Toprak kızıl, ağaçlar ihtiyar, uzaktan davul geliyor; burası senden çok önce de zengindi. Yukarıdan bakınca bir ada dev bir ağaca benziyor; dalları gelgitin suyla çizdiği kanallar.'
  },
  {
    id: 'sibirya', roma: 'VII. Harita', kisa: 'VII', ad: 'Sibirya · Buz Kapısı Denizi', alt: 'Mamut Kıyısı & Uyuyan Yanardağ',
    hazir: true, x: 68.0, y: 22.0,
    liman: 'Buz Kapısı Limanı', filo: 'Santorini Beyaz Filosu',
    boss: '—',
    hikaye: 'Saatlerdir kimse yok. Sonra karanlık suyun ucunda tek bir pencere ışığı görüyorsun. Eriyen kıyıdan dev dişler çıkıyor; daha içeride ormanın ortasında kusursuz yuvarlak, kapkara bir çukur var.'
  },
  {
    id: 'kanada', roma: 'X. Harita', kisa: 'X', ad: 'Kanada · Akçaağaç Kıyısı', alt: 'Çağlayan Limanı & Kızıl Orman',
    hazir: true, x: 14.0, y: 22.0,
    liman: 'Çağlayan Limanı', filo: 'Santorini Beyaz Filosu',
    boss: '—',
    hikaye: 'Soğuk temiz hava, yaprak hışırtısı ve uzakta bir sobanın dumanı: uzun yoldan eve dönmek gibi. Orman kıpkızıl yanıyor; ama tepelerin en üstüne gece ilk kar düşmüş.'
  },
  {
    id: 'muson', roma: 'XIV. Harita', kisa: 'XIV', ad: 'Muson Adaları', alt: 'Yüzen Pazar & Yaşayan Köprü',
    hazir: true, x: 68.0, y: 78.0,
    liman: 'Yüzen Pazar Limanı', filo: 'Santorini Beyaz Filosu',
    boss: '—',
    hikaye: 'Hava ıslak ve çiçek kokuyor; yağmur az önce dindi, her kayadan ince bir su iniyor. İki kayanın arasında bir köprü var; ama kimse yapmamış, ağaç kökleri kendi örmüş.'
  }
];

const ATLAS_RUH = {
  id: 'ruh', roma: 'Gizli Gece Boyutu', kisa: '✦', ad: 'Ruh Ağacı Koyu', alt: 'Karanlık Suların Nefes Alan Mabedi',
  hazir: true,
  liman: 'Kutsal Ağaç İskelesi', filo: 'Saf Ruh Filosu',
  boss: 'Abis Hükümdarı (Ruh Kristali)',
  hikaye: 'Haritanın normal rotalarının ötesindeki yakamozsuz çivit boyut. Denizin dibindeki uçurumdan uyanan Saf Ruh gemilerinin diyarı.'
};

// Kraken'in ve adaların etrafından doğal yay çizen deniz rotaları (V2 Minimal)
const ATLAS_YAYLAR = [
  ['map3', 'map2', 24.0, 40.5],
  ['map2', 'map1', 46.5, 52.0],
  ['map1', 'cam', 62.0, 52.0],
  ['cam', 'baharat', 69.0, 41.0],
  ['baharat', 'karayip', 67.0, 55.0],
  ['karayip', 'cin', 87.0, 38.0],
  ['map3', 'endulus', 10.0, 56.0],
  ['karayip', 'avustralya', 85.0, 68.0],
  ['map1', 'misir', 47.5, 79.0],
  ['cin', 'japonya', 88.5, 22.0],
  ['endulus', 'afrika', 15.0, 66.0],
  ['cam', 'sibirya', 71.0, 20.0],
  ['map2', 'kanada', 22.0, 22.0],
  ['misir', 'muson', 59.0, 81.0]
];

export function dunyaHaritasiKur({ profil, aktifHaritaAl, testKuzeyAcik, onHaritaSec, onKuzeyGorevAl, onTestOlay }) {
  // ---- 1) Tipi & Kuzey Işıkları (Aurora) Atmosferik Ekran Katmanları (GPU-only, 0 layout maliyet!) ----
  let auroraEl = document.getElementById('kuzey-aurora-katman');
  if (!auroraEl) {
    auroraEl = document.createElement('div');
    auroraEl.id = 'kuzey-aurora-katman';
    document.body.appendChild(auroraEl);
  }
  let tipiEl = document.getElementById('kuzey-tipi-katman');
  if (!tipiEl) {
    tipiEl = document.createElement('div');
    tipiEl.id = 'kuzey-tipi-katman';
    document.body.appendChild(tipiEl);
  }

  // ---- 2) [M] Büyük Dünya Haritası & Parşömen Atlas Modalı ----
  let atlasModal = document.getElementById('dunya-atlas-modal');
  if (!atlasModal) {
    atlasModal = document.createElement('div');
    atlasModal.id = 'dunya-atlas-modal';
    atlasModal.className = 'kuzey-modal';
    document.body.appendChild(atlasModal);
  }

  // ---- 3) Donmuş Kuzey Fiyordu İlk Giriş Hikâye Penceresi ----
  let hikayeModal = document.getElementById('kuzey-hikaye-modal');
  if (!hikayeModal) {
    hikayeModal = document.createElement('div');
    hikayeModal.id = 'kuzey-hikaye-modal';
    hikayeModal.className = 'kuzey-modal';
    document.body.appendChild(hikayeModal);
  }

  let atlasAcik = false;
  let hikayeAcik = false;
  let aktifSekme = 'atlas'; // 'atlas' | 'gorevler'
  let seciliId = 'map3';
  let hoverId = null;
  let sonKuzeyDurum = { tipiAktif: false, auroraAktif: false, buzTaciSahip: '' };
  let sayacTimer = 0;

  function kuzeyDurumAyarla(durum = {}) {
    sonKuzeyDurum = { ...sonKuzeyDurum, ...durum };
    const map2Mi = aktifHaritaAl() === 'map2';
    auroraEl.classList.toggle('aktif', map2Mi && !!sonKuzeyDurum.auroraAktif);
    tipiEl.classList.toggle('aktif', map2Mi && !!sonKuzeyDurum.tipiAktif);
    if (atlasAcik) tsiSaatGuncelle();
  }

  function tsiSaatGuncelle() {
    const elSaat = atlasModal.querySelector('[data-tsi-saat]');
    const elKalan = atlasModal.querySelector('[data-tsi-kalan]');
    if (!elSaat && !elKalan) return;
    const tsi = tsiSaatBilgi();
    if (elSaat) elSaat.textContent = `TSİ ${tsi.etiket}`;
    if (elKalan) {
      elKalan.textContent = sonKuzeyDurum.auroraAktif
        ? 'ŞU AN AKTİF!'
        : tsi.geceYarisiPenceresi ? 'BU GECE UYANIK'
        : sureBicimle(tsi.kalanGeceYarisiSn);
    }
  }

  function rotaVurguGuncelle() {
    const odak = hoverId || seciliId;
    const yollar = atlasModal.querySelectorAll('.atlas-p-rota');
    ATLAS_YAYLAR.forEach(([aId, bId], idx) => {
      if (yollar[idx]) yollar[idx].classList.toggle('vurgulu', odak === aId || odak === bId);
    });
  }

  function haritayaGit(hedefId) {
    const aktifId = aktifHaritaAl();
    const kuzeyAcik = profil.kuzeyAcikMi(testKuzeyAcik);
    const d = hedefId === 'ruh' ? ATLAS_RUH : ATLAS_DURAKLAR.find(x => x.id === hedefId);
    if (!d || !d.hazir) return;
    const giris = haritaGirisKontrol(hedefId, {
      seviye: profil.veri.seviye || 1,
      kuzeyAcik,
      zorlaAcik: !!testKuzeyAcik
    });
    if (!giris.acik) return;
    kapat();
    if (hedefId !== aktifId) onHaritaSec?.(hedefId);
  }

  function atlasCiz() {
    const v = profil.veri;
    const aktifId = aktifHaritaAl();
    if (!seciliId) seciliId = aktifId;
    const parcalar = v.haritaParcalari || {};
    const toplananSay = HARITA_PARCALARI.filter(p => !!parcalar[p.id]).length;
    const kuzeyAcik = profil.kuzeyAcikMi(testKuzeyAcik);
    const tsi = tsiSaatBilgi();
    const kalanTxt = sonKuzeyDurum.auroraAktif
      ? 'ŞU AN AKTİF!'
      : tsi.geceYarisiPenceresi ? 'BU GECE UYANIK'
      : sureBicimle(tsi.kalanGeceYarisiSn);

    const parcaRozetler = HARITA_PARCALARI.map(p => {
      const ok = !!parcalar[p.id];
      return `
        <div class="atlas-parca${ok ? ' tamam' : ''}" style="--renk:${p.renkHex}">
          <span class="atlas-parca-no">${ok ? '✓' : p.parcaNo}</span>
          <div>
            <b>${p.ad}</b>
            <small>${ok ? 'Ele geçirildi' : p.ipucu}</small>
          </div>
        </div>`;
    }).join('');

    const gorevSatirYap = (liste, kimden) => (liste || []).map(g => {
      const pct = Math.min(100, Math.round(((g.ilerleme || 0) / Math.max(1, g.hedef)) * 100));
      const odulBtn = g.alindi
        ? `<span class="atlas-badge ok">✓ Alındı</span>`
        : g.tamam
        ? `<button type="button" class="ylk-aks-btn" data-kgorev-al="${g.id}">Ödülü Al</button>`
        : g.kabul === false
        ? `<span class="atlas-badge">📜 ${kimden} Al</span>`
        : `<span class="atlas-badge">${(g.ilerleme || 0).toLocaleString('tr-TR')} / ${g.hedef.toLocaleString('tr-TR')}</span>`;
      const rkParca = (g.ruhKristal || 0) > 0
        ? ` · <span style="color:#dfb6ff">${paraMetinHTML(g.ruhKristal, 'ruh', { boyut: 13 })}</span>`
        : '';
      return `
        <div class="atlas-gorev">
          <div class="atlas-gorev-sol">
            <b>${g.ad}</b>
            <small>Ödül: <span style="color:#ffd874">${paraMetinHTML(g.altin, 'altin', { boyut: 13 })}</span> · <span style="color:#8aeaff">${paraMetinHTML(g.inci, 'inci', { boyut: 13 })}</span>${rkParca} · <span style="color:#9ef5bd">${g.xp} XP</span></small>
            <div class="atlas-bar"><div style="width:${pct}%"></div></div>
          </div>
          <div class="atlas-gorev-sag">${odulBtn}</div>
        </div>`;
    }).join('');
    // Bulunulan haritanın görevleri en üstte, diğerleri durak sırasıyla
    const gorevBloklar = [
      ...(HARITA_GOREVLERI[aktifId] ? [[aktifId, `⚓ ${HARITALAR[aktifId].ad.toLocaleUpperCase('tr-TR')} GÖREVLERİ`, profil.haritaGorevleri(aktifId), 'Görevler menüsünden']] : []),
      ['map3', '☀️ ADALAR DENİZİ · SANTORİNİ GÖREVLERİ (1. DURAK · AURELIA MARINA)', v.santoriniGorevler, SANTORINI_GOREV_VERICI.kimden],
      ['map2', '❄️ DONMUŞ KUZEY FİYORDU GÖREVLERİ (2. DURAK · MAGNUS EISENBART)', v.kuzeyGorevler, KUZEY_GOREV_VERICI.kimden],
      ['map1', '🌧️ UNUTULMUŞLARIN ADASI GÖREVLERİ (3. DURAK · AMİRAL RODRİGO)', v.map1Gorevler, MAP1_GOREV_VERICI.kimden],
      ['ruh', '🔮 RUH AĞACI KOYU GÖREVLERİ (GİZLİ GECE BOYUTU)', v.ruhGorevler, '']
    ].sort((a, b) => (b[0] === aktifId) - (a[0] === aktifId))
      .map(([, baslik, liste, kimden]) => `
              <div class="atlas-kutu-bas" style="margin-bottom:8px">${baslik}</div>
              <div class="atlas-gorev-liste" style="margin-bottom:14px">${gorevSatirYap(liste, kimden)}</div>`).join('');

    const durakById = Object.fromEntries(ATLAS_DURAKLAR.map(d => [d.id, d]));
    const odak = hoverId || seciliId;
    const yollarSvg = ATLAS_YAYLAR.map(([aId, bId, cx, cy]) => {
      const a = durakById[aId], b = durakById[bId];
      const vurgulu = odak === aId || odak === bId;
      return `<path d="M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}" class="atlas-p-rota${b.hazir ? '' : ' yakinda'}${vurgulu ? ' vurgulu' : ''}" />`;
    }).join('');

    const halkalarHtml = ATLAS_DURAKLAR.filter(d => !d.hazir).map(d =>
      `<div class="atlas-p-halka" style="left:${d.x}%;top:${d.y}%"></div>`
    ).join('');

    const seviye = profil.veri.seviye || 1;
    const girisDurum = id => haritaGirisKontrol(id, { seviye, kuzeyAcik, zorlaAcik: !!testKuzeyAcik });

    const pinlerHtml = ATLAS_DURAKLAR.map(d => {
      const aktif = d.id === aktifId;
      const secili = d.id === seciliId;
      const g = d.hazir ? girisDurum(d.id) : { acik: false, kisa: 'Yakında' };
      const kilitli = !d.hazir || !g.acik;
      const ikon = aktif ? ATLAS_SVG_IKON.gemi : kilitli ? ATLAS_SVG_IKON.kilit : ATLAS_SVG_IKON.capa;
      const altDurum = aktif ? 'Bulunduğun Liman'
        : !d.hazir ? 'Yakında'
        : (d.id === 'map2' && !kuzeyAcik) ? `${toplananSay}/${HARITA_PARCALARI.length} Parça`
        : !g.acik ? `🔒 ${g.kisa}`
        : 'Açık Deniz';
      return `<button type="button" class="atlas-p-durak${aktif ? ' aktif' : ''}${secili ? ' secili' : ''}${kilitli ? ' yakinda' : ''}" style="left:${d.x}%;top:${d.y}%" data-durak-sec="${d.id}">
        <span class="atlas-p-nokta">${ikon}</span>
        <span class="atlas-p-yazi">
          <span class="roma">${d.roma}</span>
          <span class="ad">${d.ad}</span>
          <span class="durum">${altDurum}</span>
        </span>
      </button>`;
    }).join('');

    const ruhGiris = girisDurum('ruh');
    const sec = seciliId === 'ruh' ? ATLAS_RUH : (durakById[seciliId] || ATLAS_DURAKLAR[0]);
    const secGiris = sec.hazir ? girisDurum(sec.id) : { acik: false, sebep: '', kisa: 'Yakında' };
    const secKilit = sec.hazir && !secGiris.acik;
    const secSuAn = sec.id === aktifId;
    const hapCls = !sec.hazir || secKilit ? 'yakinda' : 'hazir';
    const hapTxt = secSuAn ? 'BURADASIN' : !sec.hazir ? 'YAKINDA' : secKilit ? 'KİLİTLİ' : 'HAZIR';
    const btnPasif = !sec.hazir || secKilit || secSuAn;
    const btnTxt = secSuAn
      ? `⚓ ŞU AN BU SULARDA YELKEN AÇIYORSUN`
      : !sec.hazir
      ? 'KEŞFE KAPALI · YAKINDA'
      : (sec.id === 'map2' && !kuzeyAcik)
      ? `🔒 ÖNCE ${HARITA_PARCALARI.length} HARİTA PARÇASINI TOPLA (${toplananSay}/${HARITA_PARCALARI.length})`
      : secKilit
      ? `🔒 ${secGiris.sebep.toLocaleUpperCase('tr-TR')}`
      : `YELKEN AÇ · ${sec.ad.toLocaleUpperCase('tr-TR')}`;

    const miniSerit = [...ATLAS_DURAKLAR, ATLAS_RUH].map(x => {
      const kilit = !x.hazir || !girisDurum(x.id).acik;
      return `<button type="button" class="atlas-lb-mini${x.id === sec.id ? ' aktif' : ''}${kilit ? ' yakinda' : ''}" data-durak-sec="${x.id}" title="${x.ad}">${x.kisa}</button>`;
    }).join('');

    atlasModal.innerHTML = `
      <div class="kuzey-cerceve atlas-genis">
        <div class="kuzey-ust">
          <div>
            <div class="kuzey-eyebrow">BATIK İMPARATORLUK · DENİZCİ ATLASI [M]</div>
            <h2>Büyük Dünya Haritası &amp; Seyir Defteri</h2>
          </div>
          <div class="kuzey-ust-sag">
            <button type="button" class="ylk-filtre-btn${aktifSekme === 'atlas' ? ' aktif' : ''}" data-atlas-sekme="atlas">🧭 Dünya Haritası</button>
            <button type="button" class="ylk-filtre-btn${aktifSekme === 'gorevler' ? ' aktif' : ''}" data-atlas-sekme="gorevler">📜 Görevler</button>
            <button type="button" class="kuzey-kapat" data-atlas-kapat>✕</button>
          </div>
        </div>

        ${aktifSekme === 'atlas' ? `
          <div class="atlas-p-govde">
            <div class="atlas-p-cerceve">
              <div class="atlas-p-tuval">
                <img src="/atlas/stil_c_7harita_v2.jpg" alt="Batık İmparatorluk Korsan Parşömen Haritası" draggable="false" />
                ${halkalarHtml}
                <svg class="atlas-p-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${yollarSvg}</svg>
                ${pinlerHtml}
                <button type="button" class="atlas-p-ruh${seciliId === 'ruh' ? ' secili' : ''}${aktifId === 'ruh' ? ' aktif' : ''}${!ruhGiris.acik ? ' yakinda' : ''}" data-durak-sec="ruh">
                  <span class="atlas-p-ruh-ik">${ruhGiris.acik ? '✦' : '🔒'}</span>
                  <span>Ruh Ağacı Koyu${!ruhGiris.acik ? ` (${ruhGiris.kisa})` : ''}</span>
                </button>
                <div class="atlas-p-fener"></div>
                <div class="atlas-p-vinyet"></div>
              </div>
            </div>

            <aside class="atlas-lb">
              <div class="atlas-lb-ic">
                <div class="atlas-lb-ust">
                  <span>${sec.roma.toUpperCase()}</span>
                  <b class="atlas-lb-hap ${hapCls}">${hapTxt}</b>
                </div>
                <h3 class="atlas-lb-ad">${sec.ad}</h3>
                <div class="atlas-lb-alt">${sec.alt}</div>
                <p class="atlas-lb-hikaye">${sec.hikaye}</p>

                <div class="atlas-lb-bilgi">
                  <div class="atlas-lb-satir"><span>Ana Liman</span><b>${sec.liman}</b></div>
                  <div class="atlas-lb-satir"><span>Hakim Filo</span><b>${sec.filo}</b></div>
                  <div class="atlas-lb-satir"><span>Bölge Boss'u</span><b>${sec.boss}</b></div>
                  ${sec.id === 'ruh' ? `<div class="atlas-lb-satir"><span>Ruh Kristalin</span><b style="color:#dfb6ff">${ruhKristalIkonHTML(14)} ${(v.ruhKristal || 0).toLocaleString('tr-TR')}</b></div>` : ''}
                  ${sec.id === 'map2' ? `<div class="atlas-lb-satir"><span>Buz Tacı</span><b style="color:${v.buzTaci ? '#8ef5d4' : '#cbb48a'}">${v.buzTaci ? '👑 Kazanıldı' : 'Henüz Alınmadı'}</b></div>` : ''}
                </div>

                ${(sec.id === 'map2' || (!kuzeyAcik && sec.id === 'map3')) ? `
                  <div class="atlas-lb-parcalar">
                    <div class="atlas-kutu-bas" style="margin-bottom:6px">🗺️ KAYIP KUZEY HARİTASI (${toplananSay}/${HARITA_PARCALARI.length})</div>
                    <div class="atlas-parca-liste">${parcaRozetler}</div>
                  </div>
                ` : ''}

                <div class="atlas-lb-tsi">
                  <span>🔔 Saat Kulesi (<em data-tsi-saat>TSİ ${tsi.etiket}</em>)</span>
                  <b>Donmuş Filo: <em data-tsi-kalan>${kalanTxt}</em></b>
                  ${sonKuzeyDurum.buzTaciSahip ? `<small>👑 Buz Hükümdarı: ${sonKuzeyDurum.buzTaciSahip}</small>` : ''}
                </div>

                <div class="atlas-lb-serit">${miniSerit}</div>
              </div>

              <div class="atlas-lb-alt-aks">
                <button type="button" class="atlas-yelken-btn" data-harita-git="${sec.id}" ${btnPasif ? 'disabled' : ''}>${btnTxt}</button>
                <button type="button" class="ylk-filtre-btn" style="width:100%" data-hikaye-oku>📜 Kuzey Efsanesini Oku</button>
              </div>
            </aside>
          </div>
        ` : `
          <div class="atlas-gorev-alan">
            ${gorevBloklar}
            ${aktifId === 'map2' && testKuzeyAcik ? `
              <div class="atlas-test-serit">
                <span>🧪 Kuzey Olay Testi:</span>
                <button type="button" class="ylk-filtre-btn" data-test-olay="tipi">🌨️ Tipi Başlat</button>
                <button type="button" class="ylk-filtre-btn" data-test-olay="geceyarisi">🔔 TSİ 00:00 Donmuş Filo + Boss</button>
              </div>
            ` : ''}
          </div>
        `}
      </div>`;

    atlasModal.querySelector('[data-atlas-kapat]')?.addEventListener('click', kapat);
    atlasModal.querySelectorAll('[data-atlas-sekme]').forEach(b => {
      b.addEventListener('click', () => { aktifSekme = b.dataset.atlasSekme; atlasCiz(); });
    });
    atlasModal.querySelectorAll('[data-durak-sec]').forEach(b => {
      b.addEventListener('click', () => {
        seciliId = b.dataset.durakSec;
        atlasCiz();
      });
      b.addEventListener('dblclick', () => haritayaGit(b.dataset.durakSec));
      b.addEventListener('mouseenter', () => { hoverId = b.dataset.durakSec; rotaVurguGuncelle(); });
      b.addEventListener('mouseleave', () => { hoverId = null; rotaVurguGuncelle(); });
    });
    atlasModal.querySelector('[data-harita-git]')?.addEventListener('click', e => {
      haritayaGit(e.currentTarget.dataset.haritaGit);
    });
    atlasModal.querySelector('[data-hikaye-oku]')?.addEventListener('click', () => {
      kapat();
      hikayeAc(true);
    });
    atlasModal.querySelectorAll('[data-kgorev-al]').forEach(b => {
      b.addEventListener('click', () => {
        onKuzeyGorevAl?.(b.dataset.kgorevAl);
        atlasCiz();
      });
    });
    atlasModal.querySelectorAll('[data-test-olay]').forEach(b => {
      b.addEventListener('click', () => {
        kapat();
        onTestOlay?.(b.dataset.testOlay);
      });
    });
  }

  function hikayeAc(zorla = false) {
    if (!zorla && profil.veri.kuzeyGirisGoruldu) return;
    const h = HARITALAR.map2.girisHikaye;
    hikayeModal.innerHTML = `
      <div class="kuzey-cerceve hikaye">
        <div class="kuzey-ust">
          <div>
            <div class="kuzey-eyebrow">❄️ 2. DURAK · KEŞFEDİLDİ</div>
            <h2>${h.baslik}</h2>
          </div>
          <button type="button" class="kuzey-kapat" data-hikaye-kapat>✕</button>
        </div>
        <div class="hikaye-govde">
          <div class="hikaye-alinti">
            ${h.paragraflar.map(p => `<p>${p}</p>`).join('')}
          </div>
          <div class="hikaye-kartlar">
            ${h.ipucuListe.map(i => `
              <div class="hikaye-kart">
                <span>${i.ikon}</span>
                <b>${i.baslik}</b>
                <small>${i.metin}</small>
              </div>`).join('')}
          </div>
          <div class="hikaye-alt">
            <button type="button" class="ylk-aks-btn inci" data-hikaye-kapat>⚓ Buzul Kraliyet Tersanesi'nden Yelken Aç</button>
          </div>
        </div>
      </div>`;
    hikayeModal.querySelectorAll('[data-hikaye-kapat]').forEach(b => {
      b.addEventListener('click', () => {
        profil.kuzeyGirisIsaretle();
        hikayeAcik = false;
        hikayeModal.classList.remove('acik');
      });
    });
    hikayeAcik = true;
    hikayeModal.classList.add('acik');
  }

  function ac() {
    atlasAcik = true;
    seciliId = aktifHaritaAl();
    hoverId = null;
    atlasModal.classList.add('acik');
    atlasCiz();
    clearInterval(sayacTimer);
    sayacTimer = setInterval(() => { if (atlasAcik) tsiSaatGuncelle(); }, 1000);
  }

  function kapat() {
    atlasAcik = false;
    hoverId = null;
    atlasModal.classList.remove('acik');
    clearInterval(sayacTimer);
    if (hikayeAcik) {
      hikayeAcik = false;
      hikayeModal.classList.remove('acik');
    }
  }

  function acKapa() {
    if (atlasAcik) kapat();
    else ac();
  }

  atlasModal.addEventListener('click', e => { if (e.target === atlasModal) kapat(); });
  hikayeModal.addEventListener('click', e => { if (e.target === hikayeModal) kapat(); });

  return {
    get acik() { return atlasAcik || hikayeAcik; },
    ac, kapat, acKapa, hikayeAc, kuzeyDurumAyarla,
    yenile() { if (atlasAcik) atlasCiz(); }
  };
}
