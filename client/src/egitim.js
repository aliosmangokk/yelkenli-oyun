// Amiral Rodrigo de Solis — Eksiksiz Sıfırdan Yeni Oyuncu Eğitimi & Büyük Parlayan SVG Ok Rehberi
// Akış: Seyir (Sağ Tık) → İlk Saldırı (Sol Tık + [SPACE]) → 6 Kaptan Yemini Seçimi
//       → Temel Savaş Düğmeleri (Barut [2], Tamir [8]) → 1. Görev (Ödül Seçimi: 1× İnci Yelken VEYA 1× İnci Top)
//       → (Top seçildiyse Depodan Tak) → Marketten Gülle Al → 2. Görev (1× İnci Top)
//       → Filo Sayfası & Başvuru → İnci Top Tak & Menzil/Güç Anlatımı
import { topUret } from '../../shared/ekipman.js';
import { ozellikAcikMi } from '../../shared/ilerleme.js';
import { yelkenOlustur } from './envanter.js';

const ADIM_SIRA = [
  'seyir',
  'saldiri',
  'yemin',
  'buton_barut',
  'buton_tamir',
  'gorev1',
  'odul1_sec',
  'odul1_tak',
  'gulle_al',
  'gorev2',
  'filo_basvur',
  'inci_tak',
  'inci_ozet'
];

const ODUL_YELKENLER = [
  { id: 'kizil', ad: 'Kızıl Korsan', renk: '#c82b22' },
  { id: 'gece', ad: 'Gece Kartalı', renk: '#2c3d52' },
  { id: 'altin', ad: 'Altın Güneş', renk: '#e0a524' },
  { id: 'zumrut', ad: 'Zümrüt Yeşili', renk: '#1fb05c' }
];

function okSvg(yon) {
  const rot = yon === 'yukari' ? 180 : yon === 'sol' ? 90 : yon === 'sag' ? -90 : 0;
  return `<svg class="eg-ok-svg" viewBox="0 0 44 44" style="transform:rotate(${rot}deg)" aria-hidden="true">
    <path d="M22 4 V31 M10 21 L22 35 L34 21" stroke="#181006" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M22 4 V31 M10 21 L22 35 L34 21" stroke="#ffe46b" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </svg>`;
}

export function egitimKur({
  profil,
  env,
  tersane,
  filoPanel,
  yeminModal,
  digerPanelleriKapat,
  ekonomiGuncelle,
  bildir,
  ses
}) {
  const kutu = document.getElementById('egitim-kutu');
  const adimBas = document.getElementById('eg-adim-bas');
  const sayacEl = document.getElementById('eg-sayac');
  const metinEl = document.getElementById('eg-metin');
  const ilerlemeEl = document.getElementById('eg-ilerleme');
  const devamBtn = document.getElementById('eg-devam');
  const atlaBtn = document.getElementById('eg-atla');
  const vurguEl = document.getElementById('egitim-vurgu');
  const okEl = document.getElementById('egitim-ok');

  // 1. Görev Ödül Seçimi Modalı (1× Seçeceğin İnci Yelken VEYA 1× İnci Top)
  const odulArka = document.createElement('div');
  odulArka.id = 'eg-odul-modal';
  odulArka.className = 'kkl-arka';
  odulArka.innerHTML = '<div class="kkl-pencere ego-pencere" role="dialog" aria-modal="true" aria-label="1. Görev Ödül Seçimi"></div>';
  document.body.appendChild(odulArka);
  const odulPencere = odulArka.firstElementChild;
  let seciliYelkenSeri = 'kizil';

  let basladi = false;
  let izleyici = 0;

  const durum = () => profil.veri.egitim || { adim: 'seyir', oldurme: 0, tamam: false };

  function takiliTopSay(sv) {
    const tk = env?.takili;
    if (!tk) return 0;
    const tum = [...(tk.solToplar || []), ...(tk.sagToplar || []), ...(tk.onToplar || [])];
    return tum.filter(t => t && t.tip === 'top' && (t.sv || 1) === sv).length;
  }

  function cantadaTopVarMi(sv) {
    const k = typeof env?.kutular === 'function' ? env.kutular() : [];
    return k.some(e => e && e.tip === 'top' && (e.sv || 1) === sv);
  }

  function okGizle() {
    if (vurguEl) vurguEl.style.display = 'none';
    if (okEl) okEl.style.display = 'none';
  }

  function okGoster(hedefEl, etiket, tercihYon = 'oto') {
    if (!hedefEl || !vurguEl || !okEl) { okGizle(); return; }
    const r = hedefEl.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) { okGizle(); return; }

    vurguEl.style.display = 'block';
    vurguEl.style.left = `${Math.round(r.left - 5)}px`;
    vurguEl.style.top = `${Math.round(r.top - 5)}px`;
    vurguEl.style.width = `${Math.round(r.width + 10)}px`;
    vurguEl.style.height = `${Math.round(r.height + 10)}px`;

    let yon = tercihYon;
    if (yon === 'oto') {
      if (r.left < 160 && r.top > 54 && r.bottom < innerHeight - 120) yon = 'sol';
      else if (r.top < 110) yon = 'yukari';
      else yon = 'asagi';
    }

    okEl.className = `yon-${yon}${yon === 'sol' ? ' yatay' : ''}`;
    if (yon === 'yukari') {
      okEl.innerHTML = `${okSvg('yukari')}<span class="eg-ok-yazi">${etiket}</span>`;
    } else if (yon === 'sol') {
      okEl.innerHTML = `${okSvg('sol')}<span class="eg-ok-yazi">${etiket}</span>`;
    } else {
      okEl.innerHTML = `<span class="eg-ok-yazi">${etiket}</span>${okSvg('asagi')}`;
    }
    okEl.style.display = 'flex';

    const ow = okEl.offsetWidth || 180;
    const oh = okEl.offsetHeight || 72;
    let ox = r.left + r.width / 2 - ow / 2;
    let oy = r.top - oh - 8;

    if (yon === 'yukari') {
      oy = r.bottom + 8;
    } else if (yon === 'sol') {
      ox = r.right + 10;
      oy = r.top + r.height / 2 - oh / 2;
    }

    ox = Math.max(10, Math.min(innerWidth - ow - 10, ox));
    oy = Math.max(8, Math.min(innerHeight - oh - 8, oy));
    okEl.style.left = `${Math.round(ox)}px`;
    okEl.style.top = `${Math.round(oy)}px`;
  }

  function odul1ModalCiz() {
    odulPencere.innerHTML = `
      <div class="ego-bas">
        <img src="/yemin-ikon/amiral_rodrigo.webp" alt="Amiral Rodrigo">
        <div>
          <b>🏆 1. Eğitim Görevi Tamamlandı! (+2.200 Altın)</b>
          <p>“İlk korsanı batırdın kaptan! <b>2.200 Altın</b> hazinene eklendi. Şimdi yanına hangisini almak istersin — seçeceğin <b>1× İnci Yelken</b> mi, yoksa <b>1× İnci Top</b> mu?”</p>
        </div>
      </div>
      <div class="ego-grid">
        <div class="ego-kart">
          <div class="ego-kart-bas">⛵ 1× İnci Yelken</div>
          <div class="ego-kart-alt">▲ +%5 Seyir Hızı · ▲ +%5 Dümen Dönüşü</div>
          <div class="ego-kart-not">Tersaneden Yeni Çıkmış (kusursuz) ipek sancak — rengini seç, anında direğine çekilsin!</div>
          <div class="ego-yelken-sec">
            ${ODUL_YELKENLER.map(y => `
              <button type="button" class="ego-y-btn${seciliYelkenSeri === y.id ? ' aktif' : ''}" data-ego-y="${y.id}">
                <span class="ego-y-nokta" style="background:${y.renk}"></span>
                <span>${y.ad}</span>
              </button>
            `).join('')}
          </div>
          <button type="button" class="ego-al-btn" id="ego-sec-yelken">⛵ 1× İnci Yelkeni Al &amp; Tak</button>
        </div>
        <div class="ego-kart inci">
          <div class="ego-kart-bas">⚔ 1× İnci Top (Sv.3)</div>
          <div class="ego-kart-alt">▲ 130m Menzil · ▲ 2.5 sn Dolum · ▲ +%8 Zırh Delme</div>
          <div class="ego-kart-not">Denizlerin en uzun menzilli ve en keskin topu! Depona eklenir ve şimdi birlikte bordana takarız.</div>
          <button type="button" class="ego-al-btn inci" id="ego-sec-top">⚔ 1× İnci Topu Al</button>
        </div>
      </div>
    `;
    odulPencere.querySelectorAll('[data-ego-y]').forEach(b => {
      b.addEventListener('click', () => {
        seciliYelkenSeri = b.dataset.egoY;
        ses?.tik?.();
        odul1ModalCiz();
      });
    });
    odulPencere.querySelector('#ego-sec-yelken')?.addEventListener('click', () => {
      const y = yelkenOlustur(seciliYelkenSeri, 0.04, 701, 2);
      env.yelkenDirektTak?.(y);
      odulArka.classList.remove('acik');
      ses?.hazine?.();
      bildir?.(`⛵ ${y.ad} direğine çekildi! (+%5 Hız · +%5 Dönüş)`, '#72ffb8');
      adimaGec('gulle_al', { odul1Tip: 'yelken' });
    });
    odulPencere.querySelector('#ego-sec-top')?.addEventListener('click', () => {
      env.esyaEkle(topUret(3));
      odulArka.classList.remove('acik');
      ses?.hazine?.();
      bildir?.('⚔ 1× İnci Top depona eklendi! Şimdi Gemim içinden bordana tak.', '#8ceeff');
      adimaGec('odul1_tak', { odul1Tip: 'inci_top', oncekiInciSay: takiliTopSay(3) });
    });
  }

  function odul1ModalAc() {
    digerPanelleriKapat?.();
    okGizle();
    odul1ModalCiz();
    odulArka.classList.add('acik');
  }

  function adimUygunla(adim) {
    const sv = profil?.veri?.seviye || 1;
    if (adim === 'buton_barut' && !ozellikAcikMi('barut', sv)) return 'buton_tamir';
    if (adim === 'filo_basvur' && !ozellikAcikMi('filo', sv)) return 'inci_tak';
    return adim;
  }

  function adimaGec(yeniAdim, ek = {}) {
    const hedefAdim = adimUygunla(yeniAdim);
    const d = profil.egitimGuncelle({ adim: hedefAdim, ...ek });
    if (hedefAdim === 'yemin') {
      okGizle();
      digerPanelleriKapat?.();
      setTimeout(() => yeminModal?.ac?.(), 260);
    }
    if (hedefAdim === 'odul1_sec') {
      setTimeout(() => odul1ModalAc(), 220);
    }
    if (hedefAdim === 'bitti') {
      profil.egitimGuncelle({ adim: 'bitti', tamam: true });
      durdur();
      return;
    }
    ciz();
    return d;
  }

  function hedefBul() {
    const d = durum();
    if (d.tamam || !basladi) return null;

    if (d.adim === 'saldiri' || d.adim === 'gorev1' || d.adim === 'gorev2') {
      const sp = document.getElementById('sk-space');
      if (sp) return [sp, d.adim === 'saldiri' ? '[SPACE] Saldırı' : 'Kilitle & [SPACE]!', 'yukari'];
    }

    if (d.adim === 'buton_barut') {
      const br = document.getElementById('alt-barut');
      if (br) return [br, 'Barut (+%6 Hasar)', 'asagi'];
    }

    if (d.adim === 'buton_tamir') {
      const tm = document.getElementById('alt-tamir');
      if (tm) return [tm, 'Tamir [R]', 'asagi'];
    }

    if (d.adim === 'odul1_tak' || d.adim === 'inci_tak') {
      if (!env.acik) return [document.getElementById('um-depo'), 'Tıkla → Gemim', 'yukari'];
      const topTab = document.querySelector('#env-sekmeler button[data-filtre="top"]');
      if (topTab && !topTab.classList.contains('aktif')) return [topTab, 'Toplar Sekmesine Tıkla', 'yukari'];
      const inciKutu = document.querySelector('#env-izgara .top-istif-kutu.kalite-3');
      if (inciKutu) return [inciKutu, 'Sağ Tıkla → İnci Topu Tak!', 'asagi'];
      return null;
    }

    if (d.adim === 'gulle_al') {
      if (!tersane.acik) return [document.getElementById('market-ust-btn'), 'Tıkla → MARKET', 'yukari'];
      const ikmalTab = document.querySelector('#ter-sekmeler button[data-sekme="ikmal"]');
      if (ikmalTab && !ikmalTab.classList.contains('aktif')) return [ikmalTab, 'İtemler Sekmesine Tıkla', 'yukari'];
      const demirBtn = document.querySelector('#ter-icerik button[data-item-al="demir"]');
      if (demirBtn) return [demirBtn, '+1.000 Demir Gülle Al!', 'asagi'];
      return null;
    }

    if (d.adim === 'filo_basvur') {
      if (!filoPanel.acik) return [document.getElementById('um-filo'), 'Tıkla → Filo Sayfası', 'yukari'];
      const gonderBtn = document.querySelector('#filo-modal .fp-basvuru-gonder');
      if (gonderBtn) return [gonderBtn, 'Başvuruyu Gönder!', 'asagi'];
      const basvurBtn = document.querySelector('#filo-modal .fp-basvur-ac');
      if (basvurBtn) return [basvurBtn, 'Tıkla → Başvur Yaz!', 'asagi'];
      const listeTab = document.querySelector('#filo-modal .fp-tab[data-v="liste"]');
      if (listeTab && !listeTab.classList.contains('aktif')) return [listeTab, 'Tüm Filolara Geç', 'yukari'];
      return null;
    }

    return null;
  }

  function ciz() {
    const d = durum();
    if (!kutu) return;
    if (!basladi || d.tamam) {
      kutu.classList.remove('acik');
      okGizle();
      return;
    }

    if ((d.adim === 'yemin' && yeminModal?.acik) || (d.adim === 'odul1_sec' && odulArka.classList.contains('acik'))) {
      kutu.classList.remove('acik');
      okGizle();
      return;
    }

    const modalAcik = !!(env?.acik || tersane?.acik || filoPanel?.acik);
    kutu.classList.toggle('sag-kose', modalAcik);
    kutu.classList.add('acik');

    const idx = Math.max(0, ADIM_SIRA.indexOf(d.adim));
    if (sayacEl) sayacEl.textContent = `${idx + 1} / ${ADIM_SIRA.length}`;
    if (devamBtn) devamBtn.style.display = 'none';

    const takiliInci = takiliTopSay(3);

    if (d.adim === 'seyir') {
      adimBas.textContent = '⚓ Amiral Rodrigo · 1. Ders: Seyir';
      metinEl.innerHTML = 'Hoş geldin Kaptan! Gemiyi yürütmek için denizde gitmek istediğin yere <b>Sağ Tık</b> yap.';
      ilerlemeEl.textContent = '▶ Denize Sağ Tıkla';
    } else if (d.adim === 'saldiri') {
      adimBas.textContent = '⚓ Amiral Rodrigo · 2. Ders: Saldırı [SPACE]';
      metinEl.innerHTML = 'Şimdi yakındaki bir korsan gemisine <b>Sol Tık</b>la kilitle, sonra <b>SPACE</b> tuşuna (veya okun gösterdiği <b>Saldırı</b> kutusuna) basıp ilk top atışını yap!';
      ilerlemeEl.textContent = '▶ Sol Tık Kilitle + SPACE Ateş Et';
    } else if (d.adim === 'yemin') {
      adimBas.textContent = '⚓ Amiral Rodrigo · Kaptan Yemini';
      metinEl.innerHTML = 'Güzel atıştı! Şimdi <b>3 özellik yuvandan ilkine</b> kalıcı Kaptan Yeminini mühürle.';
      ilerlemeEl.textContent = '';
      devamBtn.textContent = 'Yemini Seç';
      devamBtn.style.display = 'inline-block';
    } else if (d.adim === 'buton_barut') {
      adimBas.textContent = '⚓ Amiral Rodrigo · Barut Düğmesi';
      metinEl.innerHTML = 'Yeminin 1. yuvana yerleşti! Alt bardaki <b>Kara Barut</b> kutusunu açtığında her atışın <b>+%6 fazla hasar</b> vurur. Denemek için tıkla!';
      ilerlemeEl.textContent = '▶ Barut kutusuna tıkla';
      devamBtn.textContent = 'Anladım →';
      devamBtn.style.display = 'inline-block';
    } else if (d.adim === 'buton_tamir') {
      adimBas.textContent = '⚓ Amiral Rodrigo · Gemi Tamiri';
      metinEl.innerHTML = 'Canın azaldığında <b>Tamir</b> kutusuna tıkla (veya <b>R</b> tuşuna bas); gemin %100 olana kadar kendini onarır. Sol üstteki kaptan portresine tıklayarak <b>Kaptan Geliştirme</b> ekranını açabilirsin.';
      ilerlemeEl.textContent = '▶ Hazırsan ilk görevine geç!';
      devamBtn.textContent = '1. Göreve Başla →';
      devamBtn.style.display = 'inline-block';
    } else if (d.adim === 'gorev1') {
      adimBas.textContent = '⚓ Eğitim Görevi 1 · İlk Korsanı Batır';
      metinEl.innerHTML = 'Açık denizde bir korsan gemisine <b>Sol Tık</b>la kilitle ve <b>SPACE</b> ile batır! Ödülün: <b>2.200 Altın</b> + seçeceğin <b>1× İnci Yelken</b> veya <b>1× İnci Top</b>!';
      ilerlemeEl.textContent = `İlerleme: ${Math.min(1, d.oldurme || 0)} / 1 Korsan`;
    } else if (d.adim === 'odul1_sec') {
      adimBas.textContent = '⚓ 1. Görev Ödülünü Seç';
      metinEl.innerHTML = 'İlk korsanı batırdın! Ödül olarak <b>1× İnci Yelken</b> veya <b>1× İnci Top</b> seç.';
      ilerlemeEl.textContent = '';
      devamBtn.textContent = 'Ödülü Seç';
      devamBtn.style.display = 'inline-block';
    } else if (d.adim === 'odul1_tak') {
      adimBas.textContent = '⚓ Amiral Rodrigo · İnci Topu Tak';
      metinEl.innerHTML = 'Seçtiğin <b>1× İnci Top</b> depona geldi! Okları takip edip <b>Gemim → Toplar</b> sekmesinden <b>Sağ Tık</b>la bordana tak!';
      ilerlemeEl.textContent = `▶ Depo → Toplar → Sağ Tıkla Tak`;
    } else if (d.adim === 'gulle_al') {
      adimBas.textContent = '⚓ Amiral Rodrigo · Marketten Gülle Al';
      metinEl.innerHTML = 'Harika! Şimdi okları takip edip <b>MARKET → İtemler</b> sekmesinden <b>+1.000 Demir Gülle</b> satın al.';
      ilerlemeEl.textContent = '▶ Marketten +1.000 Demir Gülle al';
    } else if (d.adim === 'gorev2') {
      adimBas.textContent = '⚓ Eğitim Görevi 2 · 2 Korsan Batır';
      metinEl.innerHTML = 'Yeni ekipmanın ve güllelerinle <b>2 Korsan Gemisi</b> daha batır! Ödülün: <b>1.500 Altın</b>, <b>15 İnci</b> ve <b>1× İnci Top</b>!';
      ilerlemeEl.textContent = `İlerleme: ${Math.min(2, d.oldurme || 0)} / 2 Korsan`;
    } else if (d.adim === 'filo_basvur') {
      adimBas.textContent = '⚓ Amiral Rodrigo · Filolar & Başvuru';
      metinEl.innerHTML = 'Açık denizde tek başına kalma! Okları takip edip <b>Filo</b> sayfasını aç, tüm filoları ve üye sayılarını gör ve birine <b>Başvur</b> yaz!';
      ilerlemeEl.textContent = '▶ Bir filoya başvuru gönder';
      if (filoPanel.filoKisaltma) {
        devamBtn.textContent = 'Zaten Filodayım →';
        devamBtn.style.display = 'inline-block';
      }
    } else if (d.adim === 'inci_tak') {
      adimBas.textContent = '⚓ Amiral Rodrigo · İnci Topu Kuşan';
      metinEl.innerHTML = 'Şimdi 2. görevden kazandığın <b>1× İnci Top</b>u okları takip ederek <b>Gemim → Toplar</b> sekmesinden <b>Sağ Tık</b>la bordana tak!';
      ilerlemeEl.textContent = `Takılan İnci Top: ${takiliInci}`;
    } else if (d.adim === 'inci_ozet') {
      adimBas.textContent = '⚓ Amiral Rodrigo · Eğitim Tamamlandı!';
      metinEl.innerHTML = 'Tebrikler Kaptan! <b>İnci Top</b>; <b>130m uzun menzili</b>, <b>2.5 sn hızlı dolumu</b>, <b>%75 isabeti</b> ve <b>+%8 zırh delmesiyle</b> denizlerin en ölümcül topudur. Hedefin yarım menziline yaklaştığında <b>+%25 kritik şansı</b> kazanırsın. Artık denizler senin — <b>GOKTUGA’nın tacını geri al!</b>';
      ilerlemeEl.textContent = '✓ Tüm Eğitim Tamamlandı';
      devamBtn.textContent = '⚓ Eğitimi Bitir & Özgür Yelken Aç';
      devamBtn.style.display = 'inline-block';
    }

    const hedef = hedefBul();
    if (hedef) okGoster(hedef[0], hedef[1], hedef[2]);
    else okGizle();
  }

  function kontrolTik() {
    const d = durum();
    if (!basladi || d.tamam) { durdur(); return; }

    const modalAcik = !!(env?.acik || tersane?.acik || filoPanel?.acik);
    kutu?.classList.toggle('sag-kose', modalAcik);

    if (d.adim === 'odul1_tak') {
      const hedefSay = (Number(d.oncekiInciSay) || 0) + 1;
      if (takiliTopSay(3) >= hedefSay || (!cantadaTopVarMi(3) && takiliTopSay(3) >= 1)) {
        bildir?.('⚔ İnci Top bordana yerleşti! Şimdi cephane ikmaline geçelim.', '#8ceeff');
        ses?.esyaSec?.('tak');
        if (env.acik) env.acKapa(false);
        adimaGec('gulle_al');
        return;
      }
    }
    if (d.adim === 'inci_tak') {
      const hedefSay = (Number(d.oncekiInciSay2) || 0) + 1;
      if (takiliTopSay(3) >= hedefSay || (!cantadaTopVarMi(3) && takiliTopSay(3) >= 1)) {
        ses?.hazine?.();
        if (env.acik) env.acKapa(false);
        adimaGec('inci_ozet');
        return;
      }
    }
    if (d.adim === 'yemin' && profil.veri.ozellikSlotlari?.[0]) {
      adimaGec('buton_barut');
      return;
    }

    const hedef = hedefBul();
    if (hedef) okGoster(hedef[0], hedef[1], hedef[2]);
    else okGizle();
  }

  function durdur() {
    clearInterval(izleyici);
    izleyici = 0;
    kutu?.classList.remove('acik', 'sag-kose');
    odulArka.classList.remove('acik');
    okGizle();
  }

  function baslat() {
    const d = durum();
    if (d.tamam) { durdur(); return; }
    basladi = true;
    if (d.adim === 'yemin' && profil.veri.ozellikSlotlari?.[0]) {
      profil.egitimGuncelle({ adim: adimUygunla('buton_barut') });
    }
    const gecerliAdim = adimUygunla(durum().adim);
    if (gecerliAdim !== durum().adim) {
      profil.egitimGuncelle({ adim: gecerliAdim });
    }
    ciz();
    if (durum().adim === 'odul1_sec') odul1ModalAc();
    clearInterval(izleyici);
    izleyici = setInterval(kontrolTik, 180);
  }

  devamBtn?.addEventListener('click', () => {
    const d = durum();
    if (d.adim === 'yemin') { digerPanelleriKapat?.(); yeminModal?.ac?.(); return; }
    if (d.adim === 'odul1_sec') { odul1ModalAc(); return; }
    if (d.adim === 'buton_barut') { ses?.tik?.(); adimaGec('buton_tamir'); return; }
    if (d.adim === 'buton_tamir') { ses?.tik?.(); adimaGec('gorev1', { oldurme: 0 }); return; }
    if (d.adim === 'filo_basvur') { adimaGec('inci_tak', { oncekiInciSay2: takiliTopSay(3) }); return; }
    if (d.adim === 'inci_ozet') {
      ses?.hazine?.();
      bildir?.('⚓ Eğitim tamamlandı! Artık özgürce yelken açabilirsin kaptan.', '#72ffb8');
      adimaGec('bitti', { tamam: true });
    }
  });

  atlaBtn?.addEventListener('click', () => {
    if (!profil.veri.ozellikSlotlari?.[0]) {
      profil.egitimGuncelle({ adim: 'bitti', tamam: true });
      durdur();
      digerPanelleriKapat?.();
      yeminModal?.ac?.();
      return;
    }
    adimaGec('bitti', { tamam: true });
  });

  function olay(tip) {
    const d = durum();
    if (!basladi || d.tamam) return;

    if (tip === 'seyir' && d.adim === 'seyir') {
      ses?.tik?.();
      adimaGec('saldiri');
      return;
    }
    if (tip === 'saldiri' && d.adim === 'saldiri') {
      adimaGec('buton_barut');
      return;
    }
    if (tip === 'yemin_secildi' && d.adim === 'yemin') {
      adimaGec('buton_barut');
      return;
    }
    if (tip === 'barut_tik' && d.adim === 'buton_barut') {
      ses?.tik?.();
      adimaGec('buton_tamir');
      return;
    }
    if (tip === 'tamir_tik' && d.adim === 'buton_tamir') {
      ses?.tik?.();
      adimaGec('gorev1', { oldurme: 0 });
      return;
    }
    if (tip === 'npc_batir' && d.adim === 'gorev1') {
      const yeni = (d.oldurme || 0) + 1;
      if (yeni >= 1) {
        profil.altinEkle(2200);
        ekonomiGuncelle?.();
        ses?.hazine?.();
        bildir?.('🏆 EĞİTİM GÖREVİ 1 TAMAM! +2.200 Altın + Ödül Seçimi açıldı!', '#ffe066');
        adimaGec('odul1_sec', { oldurme: 0 });
      } else {
        profil.egitimGuncelle({ oldurme: yeni });
        ciz();
      }
      return;
    }
    if (tip === 'borda_degisti' && (d.adim === 'odul1_tak' || d.adim === 'inci_tak')) {
      kontrolTik();
      ciz();
      return;
    }
    if (tip === 'gulle_alindi' && d.adim === 'gulle_al') {
      if (tersane.acik) tersane.acKapa(false);
      bildir?.('💣 Gülle ikmali tamam! 2. Eğitim Görevi başladı: 2 Korsan batır!', '#9ceeff');
      adimaGec('gorev2', { oldurme: 0 });
      return;
    }
    if (tip === 'npc_batir' && d.adim === 'gorev2') {
      const yeni = (d.oldurme || 0) + 1;
      if (yeni >= 2) {
        profil.altinEkle(1500);
        profil.inciEkle(15);
        env.esyaEkle(topUret(3));
        ekonomiGuncelle?.();
        ses?.hazine?.();
        bildir?.('🏆 EĞİTİM GÖREVİ 2 TAMAM! +1.500 Altın, +15 İnci & +1× İnci Top kazandın!', '#8ceeff');
        adimaGec('filo_basvur', { oldurme: 0, oncekiInciSay2: takiliTopSay(3) });
      } else {
        profil.egitimGuncelle({ oldurme: yeni });
        ciz();
      }
      return;
    }
    if (tip === 'filo_basvuru' && d.adim === 'filo_basvur') {
      if (filoPanel.acik) filoPanel.kapat();
      bildir?.('✉ Filo başvurun iletildi! Şimdi ödülün olan İnci Topu takma zamanı.', '#72ffb8');
      adimaGec('inci_tak', { oncekiInciSay2: takiliTopSay(3) });
      return;
    }
    if (tip === 'panel_degisti') {
      ciz();
    }
  }

  return {
    baslat,
    olay,
    yenile: ciz,
    get aktifMi() { return basladi && !durum().tamam; }
  };
}
