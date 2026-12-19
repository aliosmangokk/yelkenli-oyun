// [M] Büyük Dünya Haritası (AAA Korsan Parşömen Atlası · Stil C V2 Minimal), İlk Giriş Hikâye Penceresi & Tipi/Aurora Kontrolcüsü
import { HARITALAR, HARITA_PARCALARI } from '../../shared/haritalar.js';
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
    id: 'map3', roma: 'I. Durak', kisa: 'I', ad: 'Santorini & Ege', alt: 'Beyaz Kaldera & Zümrüt Boğazlar',
    hazir: true, x: 21.5, y: 65.5,
    liman: 'Santorini Kaldera Tersanesi', filo: 'Beyaz Ege Filosu (Savunma)',
    boss: 'Amaterasu · Güneş Tutulması',
    hikaye: 'Kireçtaşı falezleri, mavi kubbeli kasabalar ve yel değirmenlerinin çevrelediği açık Ege suları. Yolculuğun başladığı güvenli başlangıç limanı.'
  },
  {
    id: 'map2', roma: 'II. Durak', kisa: 'II', ad: 'Donmuş Kuzey', alt: 'Buz Tacı\'nın Fiyortları',
    hazir: true, x: 37.5, y: 25.5,
    liman: 'Buzul Kraliyet Tersanesi', filo: 'Kuzey Buzul Devriyesi',
    boss: 'TSİ 00:00 Donmuş Filo · MORS',
    hikaye: 'Tipi fırtınaları ve kuzey ışıkları altında buzullara gömülü fiyortlar. Gece yarısı saat kulesi çaldığında Donmuş Filo ve MORS uyanır.'
  },
  {
    id: 'map1', roma: 'III. Durak', kisa: 'III', ad: 'Unutulmuşlar · Amazon', alt: 'Yağmur Ormanları & Rakip Kaleler',
    hazir: true, x: 40.5, y: 73.5,
    liman: 'Başkent Tersanesi', filo: 'Kara Lotus & Kızılbaşlar',
    boss: 'Aile Sancak Gemileri (Harita Parçası)',
    hikaye: 'Sağanak yağmurlar, Aztek piramitleri ve şelaleler arasında iki kadim korsan hanedanının bitmeyen hakimiyet savaşı.'
  },
  {
    id: 'map4', roma: 'IV. Durak', kisa: 'IV', ad: 'Kızıldeniz & Baharat', alt: 'Yakut Kanyonlar & Simya',
    hazir: false, x: 56.0, y: 42.0,
    liman: 'Petra Baharat Limanı', filo: 'Tüccar Prens Dhow Filosu',
    boss: 'Kızıl Serap Amirali',
    hikaye: 'Kızıl kumtaşı kemerlerin gölgesinde baharat kervanları ve simyacıların zehirli suları. Yakında keşfe açılacak.'
  },
  {
    id: 'map5', roma: 'V. Durak', kisa: 'V', ad: 'Uzak Doğu · Ejder', alt: 'Sisli Ha Long Sütunları',
    hazir: false, x: 74.5, y: 26.5,
    liman: 'Yeşim Ejder Limanı', filo: 'Atakebune & Ejder Cunkları',
    boss: 'Yeşim Hanedan Shogunu',
    hikaye: 'Sislerin içinden yükselen kireçtaşı sütunları, kızıl pagodalar ve yaylım ateş oklarıyla korunan Doğu boğazları.'
  },
  {
    id: 'map6', roma: 'VI. Durak', kisa: 'VI', ad: 'Ateş Çemberi', alt: 'Bazalt Kalderalar & Magma',
    hazir: false, x: 62.5, y: 74.5,
    liman: 'Bazalt Sığınağı', filo: 'Pasifik Savaş Kalyonları',
    boss: 'Magma Muhafızı',
    hikaye: 'Denize kızgın lav döken aktif volkanlar ve siyah bazalt kayalıklarının ardında saklı Magma Pusulası.'
  },
  {
    id: 'map7', roma: 'VII · Final', kisa: 'VII', ad: 'Batık İmparatorluk', alt: 'Yükselen Taht & Büyük Girdap',
    hazir: false, x: 78.5, y: 55.0,
    liman: 'Orikalkum İskelesi', filo: 'Ebedi İmparatorluk Donanması',
    boss: 'Son İmparator',
    hikaye: 'Altı mühür birleştiğinde dev girdabın ortasından şelalelerle yükselen kadim başkent ve büyük final.'
  }
];

const ATLAS_RUH = {
  id: 'ruh', roma: 'Gizli Gece Boyutu', kisa: '✦', ad: 'Ruh Ağacı Koyu', alt: 'Karanlık Suların Nefes Alan Mabedi',
  hazir: true,
  liman: 'Kutsal Ağaç İskelesi', filo: 'B1 Abis Hayaleti · A1 Obsidyen Muhafız',
  boss: 'Abis Hükümdarı (Ruh Kristali)',
  hikaye: 'Haritanın normal rotalarının ötesindeki yakamozsuz çivit boyut. Derinlikten 3D uçurumla uyanan Saf Ruh gemilerinin diyarı.'
};

// Kraken'in ve adaların etrafından doğal yay çizen deniz rotaları (V2 Minimal)
const ATLAS_YAYLAR = [
  ['map3', 'map2', 24.0, 40.5],
  ['map2', 'map1', 46.5, 52.0],
  ['map1', 'map4', 50.5, 60.5],
  ['map4', 'map5', 65.5, 29.0],
  ['map5', 'map6', 71.0, 52.5],
  ['map6', 'map7', 73.5, 69.5]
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
      elKalan.textContent = (tsi.geceYarisiPenceresi || sonKuzeyDurum.auroraAktif)
        ? 'ŞU AN AKTİF!'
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
    if (hedefId === 'map2' && !kuzeyAcik) return;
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
    const kalanTxt = tsi.geceYarisiPenceresi || sonKuzeyDurum.auroraAktif
      ? 'ŞU AN AKTİF!'
      : sureBicimle(tsi.kalanGeceYarisiSn);

    const parcaRozetler = HARITA_PARCALARI.map(p => {
      const ok = !!parcalar[p.id];
      return `
        <div class="atlas-parca${ok ? ' tamam' : ''}" style="--renk:${p.renkHex}">
          <span class="atlas-parca-no">${ok ? '✓' : p.parcaNo}</span>
          <div>
            <b>${p.ad}</b>
            <small>${ok ? `${p.sancakGemisi} batırıldı` : p.ipucu}</small>
          </div>
        </div>`;
    }).join('');

    const gorevSatirYap = (liste, verenAd) => (liste || []).map(g => {
      const pct = Math.min(100, Math.round(((g.ilerleme || 0) / Math.max(1, g.hedef)) * 100));
      const odulBtn = g.alindi
        ? `<span class="atlas-badge ok">✓ Alındı</span>`
        : g.tamam
        ? `<button type="button" class="ylk-aks-btn" data-kgorev-al="${g.id}">Ödülü Al</button>`
        : g.kabul === false
        ? `<span class="atlas-badge">📜 ${verenAd}'dan Al</span>`
        : `<span class="atlas-badge">${g.ilerleme || 0} / ${g.hedef}</span>`;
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
    const map1GorevSatirlar = gorevSatirYap(v.map1Gorevler, 'Amiral Rodrigo');
    const gorevSatirlar = gorevSatirYap(v.kuzeyGorevler, 'Magnus');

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

    const pinlerHtml = ATLAS_DURAKLAR.map(d => {
      const aktif = d.id === aktifId;
      const secili = d.id === seciliId;
      const kilitli = (d.id === 'map2' && !kuzeyAcik) || !d.hazir;
      const ikon = aktif ? ATLAS_SVG_IKON.gemi : kilitli ? ATLAS_SVG_IKON.kilit : ATLAS_SVG_IKON.capa;
      const altDurum = aktif ? 'Bulunduğun Liman'
        : !d.hazir ? 'Yakında'
        : (d.id === 'map2' && !kuzeyAcik) ? `${toplananSay}/${HARITA_PARCALARI.length} Parça`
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

    const sec = seciliId === 'ruh' ? ATLAS_RUH : (durakById[seciliId] || ATLAS_DURAKLAR[0]);
    const secKilit = sec.id === 'map2' && !kuzeyAcik;
    const secSuAn = sec.id === aktifId;
    const hapCls = !sec.hazir || secKilit ? 'yakinda' : 'hazir';
    const hapTxt = secSuAn ? 'BURADASIN' : !sec.hazir ? 'YAKINDA' : secKilit ? 'KİLİTLİ' : 'HAZIR';
    const btnPasif = !sec.hazir || secKilit || secSuAn;
    const btnTxt = secSuAn
      ? `⚓ ŞU AN BU SULARDA YELKEN AÇIYORSUN`
      : !sec.hazir
      ? 'KEŞFE KAPALI · YAKINDA'
      : secKilit
      ? `🔒 ÖNCE ${HARITA_PARCALARI.length} SANCAK PARÇASINI TOPLA (${toplananSay}/${HARITA_PARCALARI.length})`
      : `YELKEN AÇ · ${sec.ad.toLocaleUpperCase('tr-TR')}`;

    const miniSerit = [...ATLAS_DURAKLAR, ATLAS_RUH].map(x => {
      const kilit = !x.hazir || (x.id === 'map2' && !kuzeyAcik);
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
                <button type="button" class="atlas-p-ruh${seciliId === 'ruh' ? ' secili' : ''}${aktifId === 'ruh' ? ' aktif' : ''}" data-durak-sec="ruh">
                  <span class="atlas-p-ruh-ik">✦</span>
                  <span>Ruh Ağacı Koyu</span>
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

                ${(sec.id === 'map2' || (!kuzeyAcik && sec.id === 'map1')) ? `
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
            ${aktifId === 'map2' ? `
              <div class="atlas-kutu-bas" style="margin-bottom:8px">❄️ DONMUŞ KUZEY FİYORDU GÖREVLERİ (2. DURAK · MAGNUS EİSENBART)</div>
              <div class="atlas-gorev-liste" style="margin-bottom:14px">${gorevSatirlar}</div>
              <div class="atlas-kutu-bas" style="margin-bottom:8px">🌧️ UNUTULMUŞLARIN ADASI GÖREVLERİ (3. DURAK · AMİRAL RODRİGO)</div>
              <div class="atlas-gorev-liste">${map1GorevSatirlar}</div>
            ` : `
              <div class="atlas-kutu-bas" style="margin-bottom:8px">🌧️ UNUTULMUŞLARIN ADASI GÖREVLERİ (3. DURAK · AMİRAL RODRİGO)</div>
              <div class="atlas-gorev-liste" style="margin-bottom:14px">${map1GorevSatirlar}</div>
              <div class="atlas-kutu-bas" style="margin-bottom:8px">❄️ DONMUŞ KUZEY FİYORDU GÖREVLERİ (2. DURAK · MAGNUS EİSENBART)</div>
              <div class="atlas-gorev-liste">${gorevSatirlar}</div>
            `}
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
