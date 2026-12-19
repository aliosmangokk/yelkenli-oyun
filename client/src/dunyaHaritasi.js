// V1 Arayüz · [M] Büyük Dünya Haritası (Pusula Atlası), İlk Giriş Hikâye Penceresi & Tipi/Aurora Atmosfer Kontrolcüsü
import { HARITALAR, HARITA_PARCALARI } from '../../shared/haritalar.js';
import { tsiSaatBilgi, sureBicimle } from '../../shared/kuzeyIcerik.js';
import { paraMetinHTML, ruhKristalIkonHTML } from './paraIkon.js';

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

  // ---- 2) [M] Büyük Dünya Haritası & Pusula Atlası Modalı (V1 Arayüz) ----
  let atlasModal = document.getElementById('dunya-atlas-modal');
  if (!atlasModal) {
    atlasModal = document.createElement('div');
    atlasModal.id = 'dunya-atlas-modal';
    atlasModal.className = 'kuzey-modal';
    document.body.appendChild(atlasModal);
  }

  // ---- 3) Donmuş Kuzey Fiyordu İlk Giriş Hikâye Penceresi (V1 Arayüz) ----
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
  let sonKuzeyDurum = { tipiAktif: false, auroraAktif: false, buzTaciSahip: '' };
  let sayacTimer = 0;

  function kuzeyDurumAyarla(durum = {}) {
    sonKuzeyDurum = { ...sonKuzeyDurum, ...durum };
    const map2Mi = aktifHaritaAl() === 'map2';
    auroraEl.classList.toggle('aktif', map2Mi && !!sonKuzeyDurum.auroraAktif);
    tipiEl.classList.toggle('aktif', map2Mi && !!sonKuzeyDurum.tipiAktif);
    if (atlasAcik) atlasCiz();
  }

  function atlasCiz() {
    const v = profil.veri;
    const aktifId = aktifHaritaAl();
    const parcalar = v.haritaParcalari || {};
    const toplananSay = HARITA_PARCALARI.filter(p => !!parcalar[p.id]).length;
    const kuzeyAcik = profil.kuzeyAcikMi(testKuzeyAcik);
    const tsi = tsiSaatBilgi();
    const kalanTxt = tsi.geceYarisiPenceresi || sonKuzeyDurum.auroraAktif
      ? '🌌 ŞU AN AKTİF!'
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
      return `
        <div class="atlas-gorev">
          <div class="atlas-gorev-sol">
            <b>${g.ad}</b>
            <small>Ödül: <span style="color:#ffd874">${paraMetinHTML(g.altin, 'altin', { boyut: 13 })}</span> · <span style="color:#8aeaff">${paraMetinHTML(g.inci, 'inci', { boyut: 13 })}</span> · <span style="color:#9ef5bd">${g.xp} XP</span></small>
            <div class="atlas-bar"><div style="width:${pct}%"></div></div>
          </div>
          <div class="atlas-gorev-sag">${odulBtn}</div>
        </div>`;
    }).join('');
    const map1GorevSatirlar = gorevSatirYap(v.map1Gorevler, 'Amiral Rodrigo');
    const gorevSatirlar = gorevSatirYap(v.kuzeyGorevler, 'Magnus');

    atlasModal.innerHTML = `
      <div class="kuzey-cerceve">
        <div class="kuzey-ust">
          <div>
            <div class="kuzey-eyebrow">BATIK İMPARATORLUK · DENİZCİ ATLASI [M]</div>
            <h2>Büyük Dünya Haritası &amp; Kuzey Seferi</h2>
          </div>
          <div class="kuzey-ust-sag">
            <button type="button" class="ylk-filtre-btn${aktifSekme === 'atlas' ? ' aktif' : ''}" data-atlas-sekme="atlas">🧭 Dünya Haritası</button>
            <button type="button" class="ylk-filtre-btn${aktifSekme === 'gorevler' ? ' aktif' : ''}" data-atlas-sekme="gorevler">📜 Görevler</button>
            <button type="button" class="kuzey-kapat" data-atlas-kapat>✕</button>
          </div>
        </div>

        ${aktifSekme === 'atlas' ? `
          <div class="atlas-govde">
            <div class="atlas-harita">
              <div class="atlas-pusula-bg"></div>
              <svg class="atlas-rota-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M 26 68 Q 44 48 64 31" class="atlas-rota-yol${kuzeyAcik ? ' acik' : ''}" />
                <path d="M 64 31 Q 78 24 88 18" class="atlas-rota-yol acik" />
              </svg>

              <button type="button" class="atlas-durak${aktifId === 'map1' ? ' aktif' : ''}" style="left:26%;top:68%" data-harita-git="map1">
                <span class="atlas-pin">⚓</span>
                <span class="atlas-etiket">
                  <b>1. Durak · Unutulmuşların Adası</b>
                  <small>${aktifId === 'map1' ? 'Şu an buradasın' : 'Başkent Tersanesi · Açık'}</small>
                </span>
              </button>

              <button type="button" class="atlas-durak kuzey${aktifId === 'map2' ? ' aktif' : ''}${kuzeyAcik ? '' : ' kilitli'}" style="left:64%;top:31%" data-harita-git="map2">
                <span class="atlas-pin">${kuzeyAcik ? '❄️' : '🔒'}</span>
                <span class="atlas-etiket">
                  <b>2. Durak · Donmuş Kuzey Fiyordu</b>
                  <small>${aktifId === 'map2' ? 'Şu an buradasın · Buzul Kraliyet Tersanesi' : kuzeyAcik ? 'Buz Geçidi Açık · Yelken Aç!' : `Kilitli · ${toplananSay}/${HARITA_PARCALARI.length} Harita Parçası`}</small>
                </span>
              </button>

              <button type="button" class="atlas-durak${aktifId === 'map3' ? ' aktif' : ''}" style="left:87%;top:18%" data-harita-git="map3">
                <span class="atlas-pin">🏛️</span>
                <span class="atlas-etiket">
                  <b>3. Durak · Santorini &amp; Ege Suları</b>
                  <small>${aktifId === 'map3' ? 'Şu an buradasın · Santorini Kaldera Tersanesi' : 'Kaldera Tersanesi · Yelken Aç!'}</small>
                </span>
              </button>

              <div class="atlas-tsi-kutu">
                <span>🔔 TSİ Saat Kulesi (${tsi.etiket})</span>
                <b>Gece Yarısı Donmuş Filo: <em>${kalanTxt}</em></b>
                ${sonKuzeyDurum.buzTaciSahip ? `<small>👑 Buz Hükümdarı: ${sonKuzeyDurum.buzTaciSahip}</small>` : `<small>👑 Buz Tacı henüz sahipsiz</small>`}
              </div>
            </div>

            <div class="atlas-yan">
              <div class="atlas-kutu">
                <div class="atlas-kutu-bas">🗺️ KAYIP KUZEY HARİTASI (${toplananSay} / ${HARITA_PARCALARI.length} PARÇA)</div>
                <div class="atlas-parca-liste">${parcaRozetler}</div>
              </div>

              <div class="atlas-kutu">
                <div class="atlas-kutu-bas">👑 BUZ TACI &amp; GECE YARISI SEFERİ</div>
                <p class="atlas-metin">
                  Her gece <b>TSİ 00:00</b>'da Buzul Kraliyet Tersanesi saat kulesi çaldığında <b>Kuzey Işıkları</b> parlar;
                  <b>Donmuş Filo</b> ve İmparatorluğun Donmuş Amiral Gemisi <b>MORS</b> buzu kırıp çıkar.
                </p>
                <div class="atlas-durum-satir">
                  <span>Buz Tacı Başarımın:</span>
                  <b style="color:${v.buzTaci ? '#8ef5d4' : '#c6b48e'}">${v.buzTaci ? '👑 Kazanıldı' : 'Henüz Ele Geçirilmedi'}</b>
                </div>
              </div>

              <div class="atlas-kutu">
                <div class="atlas-kutu-bas">${ruhKristalIkonHTML(16)} RUH AĞACI KOYU · RUH KRİSTALİ</div>
                <p class="atlas-metin">
                  Gizli gece boyutunda <b>B1 Abis Hayaleti (7.600 HP)</b> ve <b>A1 Obsidyen Ruh Muhafızı (18.500 HP)</b> 3D uçurumdan uyanır.
                </p>
                <div class="atlas-durum-satir">
                  <span>Toplanan Ruh Kristalin:</span>
                  <b class="para-deger ruh" style="color:#dfb6ff">${ruhKristalIkonHTML(16)}<span>${(v.ruhKristal || 0).toLocaleString('tr-TR')} Ruh Kristali</span></b>
                </div>
              </div>

              <div class="atlas-aksiyonlar">
                ${aktifId !== 'ruh'
                  ? `<button type="button" class="ylk-aks-btn inci" data-harita-git="ruh">🔮 Ruh Ağacı Koyu'na Gir (Gizli Gece Boyutu)</button>`
                  : ''}
                ${aktifId !== 'map3'
                  ? `<button type="button" class="ylk-aks-btn inci" data-harita-git="map3">🏛️ Santorini &amp; Ege Suları'na Yelken Aç (3. Durak)</button>`
                  : ''}
                ${aktifId !== 'map2'
                  ? `<button type="button" class="ylk-aks-btn${aktifId === 'map3' ? '' : ' inci'}" data-harita-git="map2" ${kuzeyAcik ? '' : 'disabled'}>${kuzeyAcik ? '❄️ Buz Geçidi\'nden Kuzeye Yelken Aç (2. Durak)' : `🔒 Önce ${HARITA_PARCALARI.length} Sancak Parçasını Topla (${toplananSay}/${HARITA_PARCALARI.length})`}</button>`
                  : ''}
                ${aktifId !== 'map1'
                  ? `<button type="button" class="ylk-aks-btn" data-harita-git="map1">⚓ Unutulmuşların Adası'na Dön (1. Durak)</button>`
                  : ''}
                <button type="button" class="ylk-filtre-btn" data-hikaye-oku>📜 Kuzey Efsanesini Oku</button>
              </div>
            </div>
          </div>
        ` : `
          <div class="atlas-gorev-alan">
            ${aktifId === 'map2' ? `
              <div class="atlas-kutu-bas" style="margin-bottom:8px">❄️ DONMUŞ KUZEY FİYORDU GÖREVLERİ (2. DURAK · MAGNUS EİSENBART)</div>
              <div class="atlas-gorev-liste" style="margin-bottom:14px">${gorevSatirlar}</div>
              <div class="atlas-kutu-bas" style="margin-bottom:8px">⚓ UNUTULMUŞLARIN ADASI GÖREVLERİ (1. DURAK · AMİRAL RODRİGO)</div>
              <div class="atlas-gorev-liste">${map1GorevSatirlar}</div>
            ` : `
              <div class="atlas-kutu-bas" style="margin-bottom:8px">⚓ UNUTULMUŞLARIN ADASI GÖREVLERİ (1. DURAK · AMİRAL RODRİGO)</div>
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
    atlasModal.querySelectorAll('[data-harita-git]').forEach(b => {
      b.addEventListener('click', () => {
        const hedef = b.dataset.haritaGit;
        if (hedef === 'map2' && !kuzeyAcik) return;
        kapat();
        if (hedef !== aktifId) onHaritaSec?.(hedef);
      });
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
    atlasModal.classList.add('acik');
    atlasCiz();
    clearInterval(sayacTimer);
    sayacTimer = setInterval(() => { if (atlasAcik) atlasCiz(); }, 1000);
  }

  function kapat() {
    atlasAcik = false;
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
