// [M] Büyük Dünya Haritası (15 deniz tek parça, 5×3 bitişik kare), İlk Giriş Hikâye Penceresi & Tipi/Aurora Kontrolcüsü
import { HARITALAR } from '../../shared/haritalar.js';
import { HARITA_DUZENI, haritaKomsulari } from '../../shared/haritaDuzeni.js';
import { hakGorevSayisi, RUH_ACIK } from '../../shared/ilerleme.js';
import { MAP1_GOREV_VERICI } from '../../shared/map1Gorevler.js';
import { KUZEY_GOREV_VERICI } from '../../shared/kuzeyIcerik.js';
import { SANTORINI_GOREV_VERICI } from '../../shared/ruhVeSantoriniGorevler.js';
import { HARITA_GOREVLERI } from '../../shared/haritaGorevleri.js';
import { tsiSaatBilgi, sureBicimle } from '../../shared/kuzeyIcerik.js';
import { ticariHTML } from './ticariHarita.js';
import { paraMetinHTML, ruhKristalIkonHTML } from './paraIkon.js';

const ATLAS_SVG_IKON = {
  gemi: `<svg viewBox="0 0 24 24"><path d="M12 3v12M12 4l6 8h-6M12 6l-5 6h5M4 16h16l-2 4H6l-2-4z"/></svg>`,
  kilit: `<svg viewBox="0 0 24 24"><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>`
};

// 15 harita (5×3, Türkiye merkezli) + Gizli Gece Boyutu. Karelerin sırası HARITA_DUZENI'dedir.
const ATLAS_DURAKLAR = [
  {
    id: 'map3', roma: '3. Harita', no: 3, kisa: 'Santorini', ad: 'Adalar Denizi · Santorini', alt: 'Beyaz Kaldera & Zümrüt Boğazlar',
    hazir: true,
    liman: 'Santorini Limanı', filo: 'Santorini Beyaz Filosu',
    boss: 'Amaterasu',
    hikaye: 'Kireçtaşı falezleri, mavi kubbeli kasabalar ve yel değirmenlerinin çevrelediği Adalar Denizi. Yolculuğun başladığı güvenli başlangıç limanı.'
  },
  {
    id: 'map2', roma: '8. Harita', no: 8, kisa: 'Donmuş Kuzey', ad: 'Donmuş Kuzey', alt: 'Buz Tacı\'nın Fiyortları',
    hazir: true,
    liman: 'Buzul Kraliyet Tersanesi', filo: 'Kuzey Buzul Devriyesi',
    boss: 'TSİ 00:00 Donmuş Filo · MORS',
    hikaye: 'Tipi fırtınaları ve kuzey ışıkları altında buzullara gömülü fiyortlar. Gece yarısı saat kulesi çaldığında Donmuş Filo ve MORS uyanır.'
  },
  {
    id: 'map1', roma: '11. Harita', no: 11, kisa: 'Amazon', ad: 'Amazon', alt: 'Yağmur Ormanları & Rakip Kaleler',
    hazir: true,
    liman: 'Başkent Tersanesi', filo: 'Kara Lotus & Kızıl Jaguarlar',
    boss: 'Aile Sancak Gemileri',
    hikaye: 'Sağanak yağmurlar, Aztek piramitleri ve şelaleler arasında batan imparatorluğun eski başkenti. Boş kalan taht için iki kadim korsan hanedanı bitmeyen bir savaş veriyor.'
  },
  {
    id: 'cam', roma: '9. Harita', no: 9, kisa: 'Niflheim', ad: 'Niflheim Fiyordu', alt: 'Sisli Kuzey Diyarı & Zümrüt Lagün',
    hazir: true,
    liman: 'Niflheim Limanı', filo: 'Sis Kurtları',
    boss: 'Henüz uyanmadı',
    hikaye: 'Sisli, soğuk kuzey diyarı. Koyu petrol sularda çamlı sarp adalar, şelaleler ve zümrüt bir lagün.'
  },
  {
    id: 'baharat', roma: '4. Harita', no: 4, kisa: 'Baharat Denizi', ad: 'Baharat Denizi', alt: 'Altın Saat & Hürmüz Boğazı',
    hazir: true,
    liman: 'Baharat Limanı', filo: 'Altın Mevsim Kervanı',
    boss: '—',
    hikaye: 'Akşam güneşinde baharat yolu: kervan limanı, fenerin çevresindeki açık sular, Hürmüz\'ün dar boğazı ve dibi görünen batık şehir.'
  },
  {
    id: 'karayip', roma: '1. Harita', no: 1, kisa: 'Karayip', ad: 'Karayip', alt: 'Dinen Fırtına & Resif Labirenti',
    hazir: true,
    liman: 'Korsan Limanı', filo: 'Kara Fener Kardeşliği',
    boss: '—',
    hikaye: 'Fırtına yeni dindi: ıslak taşta güneş, açıkta gezen bulut gölgeleri. Harap kalenin boğazı, batık gemi mezarlığı, mercan labirenti ve mavi delik.'
  },
  {
    id: 'cin', roma: '5. Harita', no: 5, kisa: 'Doğu Çin', ad: 'Doğu Çin', alt: 'Sabah Sisi & Kule Boğazı',
    hazir: true,
    liman: 'Doğu Çin Limanı', filo: 'Yeşim Nöbet Donanması',
    boss: '—',
    hikaye: 'Yağmur sonrası bahar sabahı. Yeşim denizden dimdik yükselen kireçtaşı kuleler, aralarında gezen süt beyazı sis, hilal koyda tersaneli liman, kulelerin arasından kıvrılan Kule Boğazı ve ortada renkli çatılı büyük şehir.'
  },
  {
    id: 'endulus', roma: '2. Harita', no: 2, kisa: 'Endülüs', ad: 'Endülüs Kıyıları', alt: 'Altın Kule & Köprülü Boğaz',
    hazir: true,
    liman: 'Endülüs Limanı', filo: 'Herkül Sütunları',
    boss: '—',
    hikaye: 'Akdeniz\'in altın çağı. Mağara tersaneli başkent limanı, Altın Kule\'nin beklediği kanal şehri, altından gemi geçen köprülü boğaz, bilginlerin yıldız evi; çevrede lavanta tepeleri, portakal bahçeleri, badem çiçekleri ve hurma vahası.'
  },
  {
    id: 'avustralya', roma: '15. Harita', no: 15, kisa: 'Avustralya', ad: 'Avustralya · Kızıl Mercan', alt: 'Kızıl Yarık & Büyük Mercan Bahçesi',
    hazir: true,
    liman: 'Kızıl Yarık Limanı', filo: 'Güneyin Dişleri',
    boss: '—',
    hikaye: 'Dünyanın öbür ucunda keskin güney güneşi. Alev-kızıl uçurumların böldüğü Kızıl Yarık Limanı, altından gemi geçen doğal kızıl taş kemer, kristal Büyük Mercan Bahçesi, beyaz silika kum girdabı, pembe tuz gölü ve 1629 Hollanda enkazı.'
  },
  {
    id: 'misir', roma: '13. Harita', no: 13, kisa: 'Mısır', ad: 'Mısır · Altın Delta', alt: 'Sütunlu Kanal & Batık Piramit',
    hazir: true,
    liman: 'Sütunlu Kanal Limanı', filo: 'Apofis Filosu',
    boss: '—',
    hikaye: 'Zaman durmuş: taş çok büyük, insan küçük, su hiç ses çıkarmıyor. Denizin ortasında yarısı suya batmış bir piramit var; basamakları aşağıda, karanlıkta kayboluyor.'
  },
  {
    id: 'japonya', roma: '6. Harita', no: 6, kisa: 'Japonya', ad: 'Japonya · Kiraz Denizi', alt: 'Su Hisarı & Beş Kemer Boğazı',
    hazir: true,
    liman: 'Su Hisarı Limanı', filo: 'Dokuz Kuyruk Klanı',
    boss: '—',
    hikaye: 'Fırtınadan çıkıp bir bahçeye girdin: ses kesildi, yalnız suya düşen yapraklar var. Pembe bir bulut gibi görünen vadi uzaktan parlar; yaklaşınca yüzlerce kiraz ağacı olduğu anlaşılır.'
  },
  {
    id: 'afrika', roma: '12. Harita', no: 12, kisa: 'Batı Afrika', ad: 'Batı Afrika · Baobab Kıyısı', alt: 'Nehir Ağzı Limanı & Altın Pazarı',
    hazir: true,
    liman: 'Nehir Ağzı Limanı', filo: 'Anansi Kardeşliği',
    boss: '—',
    hikaye: 'Toprak kızıl, ağaçlar ihtiyar, uzaktan davul geliyor; burası senden çok önce de zengindi. Yukarıdan bakınca bir ada dev bir ağaca benziyor; dalları gelgitin suyla çizdiği kanallar.'
  },
  {
    id: 'sibirya', roma: '7. Harita', no: 7, kisa: 'Sibirya', ad: 'Sibirya · Buz Kapısı Denizi', alt: 'Mamut Kıyısı & Uyuyan Yanardağ',
    hazir: true,
    liman: 'Buz Kapısı Limanı', filo: 'Mamut Dişi Tayfası',
    boss: '—',
    hikaye: 'Saatlerdir kimse yok. Sonra karanlık suyun ucunda tek bir pencere ışığı görüyorsun. Eriyen kıyıdan dev dişler çıkıyor; daha içeride ormanın ortasında kusursuz yuvarlak, kapkara bir çukur var.'
  },
  {
    id: 'kanada', roma: '10. Harita', no: 10, kisa: 'Kanada', ad: 'Kanada · Akçaağaç Kıyısı', alt: 'Çağlayan Limanı & Kızıl Orman',
    hazir: true,
    liman: 'Çağlayan Limanı', filo: 'Lanetli Kürkçüler',
    boss: '—',
    hikaye: 'Soğuk temiz hava, yaprak hışırtısı ve uzakta bir sobanın dumanı: uzun yoldan eve dönmek gibi. Orman kıpkızıl yanıyor; ama tepelerin en üstüne gece ilk kar düşmüş.'
  },
  {
    id: 'muson', roma: '14. Harita', no: 14, kisa: 'Muson Adaları', ad: 'Muson Adaları', alt: 'Yüzen Pazar & Yaşayan Köprü',
    hazir: true,
    liman: 'Yüzen Pazar Limanı', filo: 'Muson Kaplanları',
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

export function dunyaHaritasiKur({ profil, aktifHaritaAl, testKuzeyAcik, onHaritaSec, onHaritaAcildi, ticariAdaAl, onDenizeRota, onKuzeyGorevAl, onTestOlay }) {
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
  let kenarMod = null; // sınırdan açıldıysa { komsular: [{ id, dx, dz }], git }
  let hikayeAcik = false;
  let aktifSekme = 'atlas'; // 'atlas' | 'ticari' | 'gorevler'
  let ticariSecili = ''; // Ticari Harita'da tıklanan deniz; boşsa en ucuz deniz
  let seciliId = 'map3';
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

  // 15 harita yalnız kenarlardan gezilir; [M]'den ancak RUH_ACIK iken Ruh Ağacı Koyu'na gidilir, oradan Santorini'ye dönülür
  const gidilirMi = (hedefId, aktifId) => kenarMod ? kenarMod.komsular.some(k => k.id === hedefId)
    : RUH_ACIK && (hedefId === 'ruh' || (aktifId === 'ruh' && hedefId === 'map3'));

  function haritayaGit(hedefId) {
    const aktifId = aktifHaritaAl();
    const d = hedefId === 'ruh' ? ATLAS_RUH : ATLAS_DURAKLAR.find(x => x.id === hedefId);
    if (!d || !d.hazir) return;
    const giris = profil.haritaGiris(hedefId, testKuzeyAcik);
    if (!giris.acik || !gidilirMi(hedefId, aktifId)) return;
    const git = kenarMod ? kenarMod.git : onHaritaSec;
    atlasModal.classList.toggle('sonerek', !!kenarMod); // kenardan geçişte panel kararan ekranın içinde erir
    kapat();
    if (hedefId !== aktifId) git?.(hedefId);
  }

  // Hakkı harcayıp seçili haritayı açar; pencere açık kalır, sınırdaysa aynı düğmeyle geçilir
  function haritayiAc(id) {
    if (!profil.haritaAc(id)) return;
    onHaritaAcildi?.(id);
    atlasCiz();
  }

  // Kullanılmamış haklar; hak yoksa bulunulan haritanın hakkına kaç görev kaldığı
  function hakKutusu(aktifId) {
    if (testKuzeyAcik) return '';
    const haklar = profil.haritaHaklari();
    if (haklar.length) {
      return `<div class="atlas-lb-parcalar">
        <div class="atlas-kutu-bas" style="margin-bottom:6px">🗺️ HARİTA AÇMA HAKKIN: ${haklar.length}</div>
        <div class="atlas-parca-liste">${haklar.map(h => `
          <div class="atlas-parca tamam" style="--renk:#ffd874">
            <span class="atlas-parca-no">✓</span>
            <div><b>${HARITALAR[h.kaynak].ad}</b><small>Birini seç: ${h.hedefler.map(id => ATLAS_DURAKLAR.find(d => d.id === id).kisa).join(', ')}</small></div>
          </div>`).join('')}</div>
      </div>`;
    }
    const { acik, kullanilan } = profil.veri.haritaAcilis, liste = profil.haritaGorevleri(aktifId);
    if (!acik.includes(aktifId) || kullanilan[aktifId]) return '';
    const n = hakGorevSayisi(aktifId, liste), biten = liste.slice(0, n).filter(g => g.alindi).length;
    if (biten >= n) return '';
    return `<div class="atlas-lb-parcalar">
      <div class="atlas-kutu-bas" style="margin-bottom:6px">🗺️ KOMŞU HARİTA AÇMA HAKKI</div>
      <div class="atlas-parca" style="--renk:#ffd874">
        <span class="atlas-parca-no">${n - biten}</span>
        <div><b>${HARITALAR[aktifId].ad}</b><small>${n - biten} görev sonra bir komşu harita açarsın</small></div>
      </div>
    </div>`;
  }

  function atlasCiz() {
    const v = profil.veri;
    const aktifId = aktifHaritaAl();
    if (!seciliId || (seciliId === 'ruh' && !RUH_ACIK)) seciliId = aktifId;
    const tsi = tsiSaatBilgi();
    const kalanTxt = sonKuzeyDurum.auroraAktif
      ? 'ŞU AN AKTİF!'
      : tsi.geceYarisiPenceresi ? 'BU GECE UYANIK'
      : sureBicimle(tsi.kalanGeceYarisiSn);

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
      ['map3', '☀️ ADALAR DENİZİ · SANTORİNİ GÖREVLERİ (3. HARİTA · AURELIA MARINA)', v.santoriniGorevler, SANTORINI_GOREV_VERICI.kimden],
      ['map2', '❄️ DONMUŞ KUZEY FİYORDU GÖREVLERİ (8. HARİTA · MAGNUS EISENBART)', v.kuzeyGorevler, KUZEY_GOREV_VERICI.kimden],
      ['map1', '🌧️ AMAZON GÖREVLERİ (11. HARİTA · AMİRAL RODRİGO)', v.map1Gorevler, MAP1_GOREV_VERICI.kimden],
      ...(RUH_ACIK ? [['ruh', '🔮 RUH AĞACI KOYU GÖREVLERİ (GİZLİ GECE BOYUTU)', v.ruhGorevler, '']] : [])
    ].sort((a, b) => (b[0] === aktifId) - (a[0] === aktifId))
      .map(([, baslik, liste, kimden]) => `
              <div class="atlas-kutu-bas" style="margin-bottom:8px">${baslik}</div>
              <div class="atlas-gorev-liste" style="margin-bottom:14px">${gorevSatirYap(liste, kimden)}</div>`).join('');

    const durakById = Object.fromEntries(ATLAS_DURAKLAR.map(d => [d.id, d]));
    const girisDurum = id => profil.haritaGiris(id, testKuzeyAcik);

    const karelerHtml = HARITA_DUZENI.flat().map(id => {
      const d = durakById[id];
      const aktif = id === aktifId;
      const g = d.hazir ? girisDurum(id) : { acik: false, kisa: 'Yakında' };
      const altDurum = g.acik ? '' : g.kisa;
      return `<button type="button" class="atlas-k${aktif ? ' aktif' : ''}${id === seciliId ? ' secili' : ''}${g.acik ? '' : g.acilabilir ? ' acilir' : ' kilitli'}${kenarMod?.komsular.some(k => k.id === id) ? ' komsu' : ''}" data-durak-sec="${id}" title="${d.ad}">
        <span class="atlas-k-ad"><b>${d.no}</b>${d.kisa}</span>
        ${aktif ? `<span class="atlas-k-gemi">${ATLAS_SVG_IKON.gemi}</span>` : ''}
        ${!aktif && altDurum ? `<span class="atlas-k-durum">${g.acilabilir ? '' : ATLAS_SVG_IKON.kilit}${altDurum}</span>` : ''}
      </button>`;
    }).join('');

    // Sınırdan açılınca bulunulan kareden gidilebilen komşulara akan oklar (kare 416×386 birim)
    let oklarHtml = '';
    if (kenarMod) {
      const r = HARITA_DUZENI.findIndex(s => s.includes(aktifId)), x = (HARITA_DUZENI[r].indexOf(aktifId) + .5) * 416, y = (r + .5) * 386;
      oklarHtml = `<svg class="atlas-k-ok" viewBox="0 0 2080 1158" preserveAspectRatio="none">${kenarMod.komsular.map(({ dx, dz }) => {
        const a = [x + dx * 118, y + (dz > 0 ? 178 : dz * 70)], b = [x + dx * 312, y + (dz > 0 ? 318 : dz * 212)], // dikey oklar ada adlarına binmez
          o = [(a[0] + b[0]) / 2 - dz * 30, (a[1] + b[1]) / 2 - Math.abs(dx) * 30];
        const l = Math.hypot(b[0] - o[0], b[1] - o[1]), ux = (b[0] - o[0]) / l, uy = (b[1] - o[1]) / l;
        const yol = `M${a}Q${o} ${b}`, uc = `M${b[0] - ux * 34 - uy * 25} ${b[1] - uy * 34 + ux * 25}L${b}L${b[0] - ux * 34 + uy * 25} ${b[1] - uy * 34 - ux * 25}`;
        return `<path class="hale" d="${yol}${uc}"/><path class="yol" d="${yol}"/><path class="uc" d="${uc}"/>`;
      }).join('')}</svg>`;
    }

    const ruhGiris = girisDurum('ruh');
    const sec = seciliId === 'ruh' ? ATLAS_RUH : (durakById[seciliId] || ATLAS_DURAKLAR[0]);
    const secGiris = sec.hazir ? girisDurum(sec.id) : { acik: false, sebep: '', kisa: 'Yakında' };
    const secKilit = sec.hazir && !secGiris.acik;
    const secSuAn = sec.id === aktifId;
    const secAcilir = secKilit && !!secGiris.acilabilir;
    const hapCls = !sec.hazir || secKilit ? 'yakinda' : 'hazir';
    const hapTxt = secSuAn ? 'BURADASIN' : !sec.hazir ? 'YAKINDA' : secAcilir ? 'AÇILABİLİR' : secKilit ? 'KİLİTLİ' : 'HAZIR';
    const secGidilir = gidilirMi(sec.id, aktifId);
    const secKomsu = haritaKomsulari(aktifId).find(k => k.id === sec.id);
    const btnPasif = !secAcilir && (!sec.hazir || secKilit || secSuAn || !secGidilir);
    const btnTxt = secSuAn
      ? `⚓ ŞU AN BU SULARDA YELKEN AÇIYORSUN`
      : !sec.hazir
      ? 'KEŞFE KAPALI · YAKINDA'
      : secAcilir
      ? `🗺️ BU HARİTAYI AÇ (1 HAK)`
      : secKilit
      ? `🔒 ${secGiris.sebep.toLocaleUpperCase('tr-TR')}`
      : secGidilir
      ? `YELKEN AÇ · ${sec.ad.toLocaleUpperCase('tr-TR')}`
      : secKomsu
      ? `🧭 ${secKomsu.dx ? (secKomsu.dx > 0 ? 'DOĞU' : 'BATI') : secKomsu.dz > 0 ? 'GÜNEY' : 'KUZEY'} KENARINDAN GEÇİLİR`
      : aktifId === 'ruh'
      ? '🧭 ÖNCE SANTORİNİ\'YE DÖN'
      : '🧭 KOMŞU DEĞİL · DENİZ DENİZ GİDİLİR';

    atlasModal.innerHTML = `
      <div class="kuzey-cerceve atlas-genis">
        <div class="kuzey-ust">
          <div>
            <div class="kuzey-eyebrow">BATIK İMPARATORLUK · DENİZCİ ATLASI [M]</div>
            <h2>${kenarMod ? `Rota: ${durakById[kenarMod.komsular[0].id].kisa}` : aktifSekme === 'ticari' ? 'Ticari Harita' : 'Büyük Dünya Haritası &amp; Seyir Defteri'}</h2>
          </div>
          <div class="kuzey-ust-sag">
            <button type="button" class="ylk-filtre-btn${aktifSekme === 'atlas' ? ' aktif' : ''}" data-atlas-sekme="atlas">🧭 Dünya Haritası</button>
            <button type="button" class="ylk-filtre-btn${aktifSekme === 'ticari' ? ' aktif' : ''}" data-atlas-sekme="ticari">⚖️ Ticari Harita</button>
            <button type="button" class="ylk-filtre-btn${aktifSekme === 'gorevler' ? ' aktif' : ''}" data-atlas-sekme="gorevler">📜 Görevler</button>
            <button type="button" class="kuzey-kapat" data-atlas-kapat>✕</button>
          </div>
        </div>

        ${aktifSekme === 'ticari' ? ticariHTML({ ada: ticariAdaAl(), burada: aktifId, secili: ticariSecili, haritaGiris: id => profil.haritaGiris(id, testKuzeyAcik), gemiIkon: ATLAS_SVG_IKON.gemi }) : aktifSekme === 'atlas' ? `
          <div class="atlas-p-govde">
            <div class="atlas-p-cerceve">
              <img class="atlas-k-deniz" src="/atlas/deniz15.webp" alt="15 denizin haritası" draggable="false" />
              <div class="atlas-k-izgara${kenarMod ? ' kenar' : ''}">${karelerHtml}${oklarHtml}</div>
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

                ${hakKutusu(aktifId)}

                <div class="atlas-lb-tsi">
                  <span>🔔 Saat Kulesi (<em data-tsi-saat>TSİ ${tsi.etiket}</em>)</span>
                  <b>Donmuş Filo: <em data-tsi-kalan>${kalanTxt}</em></b>
                  ${sonKuzeyDurum.buzTaciSahip ? `<small>👑 Buz Hükümdarı: ${sonKuzeyDurum.buzTaciSahip}</small>` : ''}
                </div>

                ${(!RUH_ACIK || kenarMod) ? '' : `<button type="button" class="atlas-p-ruh${seciliId === 'ruh' ? ' secili' : ''}${aktifId === 'ruh' ? ' aktif' : ''}" data-durak-sec="ruh">
                  <span class="atlas-p-ruh-ik">${ruhGiris.acik ? '✦' : '🔒'}</span>
                  <span>Ruh Ağacı Koyu${!ruhGiris.acik ? ` (${ruhGiris.kisa})` : ''}</span>
                </button>`}
              </div>

              <div class="atlas-lb-alt-aks">
                <button type="button" class="atlas-yelken-btn" ${secAcilir ? 'data-harita-ac' : 'data-harita-git'}="${sec.id}" ${btnPasif ? 'disabled' : ''}>${btnTxt}</button>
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
    atlasModal.querySelectorAll('[data-ticari-sec]').forEach(b => b.addEventListener('click', () => { ticariSecili = b.dataset.ticariSec; atlasCiz(); }));
    atlasModal.querySelector('[data-ticari-git]')?.addEventListener('click', e => { const id = e.currentTarget.dataset.ticariGit; kapat(); onDenizeRota?.(id); });
    atlasModal.querySelectorAll('[data-durak-sec]').forEach(b => {
      b.addEventListener('click', () => {
        if (kenarMod?.komsular.some(k => k.id === b.dataset.durakSec) && profil.haritaGiris(b.dataset.durakSec, testKuzeyAcik).acik) return haritayaGit(b.dataset.durakSec);
        seciliId = b.dataset.durakSec;
        atlasCiz();
      });
      b.addEventListener('dblclick', () => haritayaGit(b.dataset.durakSec));
    });
    atlasModal.querySelector('[data-harita-git]')?.addEventListener('click', e => {
      haritayaGit(e.currentTarget.dataset.haritaGit);
    });
    atlasModal.querySelector('[data-harita-ac]')?.addEventListener('click', e => haritayiAc(e.currentTarget.dataset.haritaAc));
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
            <div class="kuzey-eyebrow">❄️ 8. HARİTA · KEŞFEDİLDİ</div>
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

  // Sınırdaki "Harita Değiştir" butonu: yalnız o kenarın komşusu oklu ve tıklanır
  function kenarAc(komsular, git) {
    kenarMod = { komsular, git };
    atlasModal.classList.add('gelerek');
    aktifSekme = 'atlas';
    ac(komsular[0].id);
  }

  function ac(secili = aktifHaritaAl()) {
    atlasAcik = true;
    seciliId = secili;
    ticariSecili = '';
    atlasModal.classList.remove('sonerek');
    if (!kenarMod) atlasModal.classList.remove('gelerek');
    atlasModal.classList.add('acik');
    atlasCiz();
    clearInterval(sayacTimer);
    sayacTimer = setInterval(() => { if (atlasAcik) tsiSaatGuncelle(); }, 1000);
  }

  function kapat() {
    atlasAcik = false;
    kenarMod = null;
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
    ac, kenarAc, kapat, acKapa, hikayeAc, kuzeyDurumAyarla,
    yenile() { if (atlasAcik) atlasCiz(); },
    ticariDegisti() { if (atlasAcik && aktifSekme === 'ticari') atlasCiz(); }
  };
}
