// Sol alt Genel Sohbet kutusu: tüm haritalardaki çevrimiçi kaptanların ortak sohbet kanalı.
const MAX_MESAJ = 80;

function saatBicimle(ms) {
  const d = new Date(Number(ms) || Date.now());
  const s = String(d.getHours()).padStart(2, '0');
  const dk = String(d.getMinutes()).padStart(2, '0');
  return `${s}:${dk}`;
}

function renkGuvenli(r) {
  return /^#[0-9a-fA-F]{3,8}$/.test(String(r || '')) ? r : '#d4a756';
}

export function sohbetKur({ agAl, cv }) {
  const kutu = document.getElementById('sohbet-kutu');
  const ust = document.getElementById('sohbet-ust');
  const nokta = document.getElementById('sohbet-nokta');
  const cevrimiciEl = document.getElementById('sohbet-cevrimici');
  const okunmamisEl = document.getElementById('sohbet-okunmamis');
  const gizleBtn = document.getElementById('sohbet-gizle');
  const liste = document.getElementById('sohbet-liste');
  const uyariEl = document.getElementById('sohbet-uyari');
  const form = document.getElementById('sohbet-form');
  const girdi = document.getElementById('sohbet-girdi');
  const gonderBtn = document.getElementById('sohbet-gonder');

  if (!kutu || !liste || !form || !girdi) {
    return {
      gecmisGeldi() {},
      mesajGeldi() {},
      cevrimiciGuncelle() {},
      uyariGoster() {},
      baglantiDegisti() {},
      odaklan() {},
      get yaziyorMu() { return false; }
    };
  }

  let kapali = false;
  let bagli = false;
  let okunmamis = 0;
  let uyariZamanlayici = 0;
  const gorulenId = new Set();

  function bosNotGoster() {
    if (liste.children.length) return;
    const bos = document.createElement('div');
    bos.className = 'shb-bos';
    bos.textContent = 'Tüm denizlerdeki kaptanlar burada buluşur. Yazmak için [Enter].';
    liste.appendChild(bos);
  }
  bosNotGoster();

  function okunmamisYenile() {
    if (!okunmamisEl) return;
    if (kapali && okunmamis > 0) {
      okunmamisEl.textContent = okunmamis > 99 ? '99+' : String(okunmamis);
      okunmamisEl.classList.add('var');
    } else {
      okunmamisEl.textContent = '';
      okunmamisEl.classList.remove('var');
    }
  }

  function kapaliAyarla(durum) {
    kapali = !!durum;
    kutu.classList.toggle('kapali', kapali);
    if (gizleBtn) gizleBtn.textContent = kapali ? '+' : '−';
    if (!kapali) {
      okunmamis = 0;
      okunmamisYenile();
      liste.scrollTop = liste.scrollHeight;
    } else if (document.activeElement === girdi) {
      girdi.blur();
      cv?.focus?.({ preventScroll: true });
    }
  }

  function altaInmeliMi() {
    return liste.scrollHeight - liste.scrollTop - liste.clientHeight < 34;
  }

  function satirOlustur(m) {
    const satir = document.createElement('div');
    satir.className = 'shb-satir';
    const benMi = !!(m.gonderenId && m.gonderenId === agAl?.()?.id);
    if (benMi) satir.classList.add('ben');

    const zaman = document.createElement('span');
    zaman.className = 'shb-zaman';
    zaman.textContent = saatBicimle(m.zaman);
    satir.appendChild(zaman);

    if (m.filoKisaltma) {
      const filo = document.createElement('span');
      filo.className = 'shb-filo';
      filo.style.color = renkGuvenli(m.filoRenk);
      filo.textContent = `[${m.filoKisaltma}]`;
      satir.appendChild(filo);
    }

    const ad = document.createElement('span');
    ad.className = 'shb-ad';
    ad.textContent = `${m.ad || 'Kaptan'}:`;
    satir.appendChild(ad);

    const metin = document.createElement('span');
    metin.className = 'shb-metin';
    metin.textContent = ` ${m.metin || ''}`;
    satir.appendChild(metin);

    return satir;
  }

  function mesajEkle(m, zorlaKaydir = false, sayacArtir = true) {
    if (!m || !m.metin) return;
    if (m.id != null) {
      if (gorulenId.has(m.id)) return;
      gorulenId.add(m.id);
    }
    const bosEl = liste.querySelector('.shb-bos');
    if (bosEl) bosEl.remove();

    const kaydir = zorlaKaydir || altaInmeliMi();
    liste.appendChild(satirOlustur(m));
    while (liste.children.length > MAX_MESAJ) {
      liste.removeChild(liste.firstElementChild);
    }
    if (gorulenId.size > MAX_MESAJ * 3) {
      const son = [...gorulenId].slice(-MAX_MESAJ);
      gorulenId.clear();
      for (const id of son) gorulenId.add(id);
    }
    if (kaydir) liste.scrollTop = liste.scrollHeight;
    if (kapali && sayacArtir) {
      okunmamis++;
      okunmamisYenile();
    }
  }

  function uyariGoster(metin) {
    if (!uyariEl) return;
    clearTimeout(uyariZamanlayici);
    uyariEl.textContent = metin || '';
    uyariEl.classList.toggle('acik', !!metin);
    if (metin) {
      uyariZamanlayici = setTimeout(() => {
        uyariEl.classList.remove('acik');
      }, 2600);
    }
  }

  function cevrimiciGuncelle(sayi) {
    if (!cevrimiciEl) return;
    const n = Math.max(1, Number(sayi) || 1);
    cevrimiciEl.textContent = String(n);
    cevrimiciEl.title = `${n} çevrimiçi kaptan`;
  }

  function baglantiDegisti(durum) {
    bagli = !!durum;
    kutu.classList.toggle('cevrimdisi', !bagli);
    if (nokta) nokta.title = bagli ? 'Genel Sohbet Bağlı' : 'Sunucuya bağlanılıyor...';
    girdi.placeholder = bagli ? 'Mesaj yaz... [Enter]' : 'Sunucuya bağlanılıyor...';
    girdi.disabled = !bagli;
    if (gonderBtn) gonderBtn.disabled = !bagli;
    if (!bagli) cevrimiciGuncelle(1);
  }

  // Fare tekeri ve tıklamalar 3D deniz sahnesine geçmesin
  kutu.addEventListener('mousedown', e => e.stopPropagation());
  kutu.addEventListener('wheel', e => e.stopPropagation(), { passive: true });
  kutu.addEventListener('contextmenu', e => e.stopPropagation());

  gizleBtn?.addEventListener('click', e => {
    e.stopPropagation();
    kapaliAyarla(!kapali);
  });
  ust?.addEventListener('click', () => {
    if (kapali) kapaliAyarla(false);
  });

  girdi.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      girdi.blur();
      cv?.focus?.({ preventScroll: true });
    }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const metin = girdi.value.replace(/\s+/g, ' ').trim();
    if (!metin) {
      girdi.blur();
      cv?.focus?.({ preventScroll: true });
      return;
    }
    const ag = agAl?.();
    if (!ag?.bagli) {
      uyariGoster('Sunucu bağlantısı bekleniyor...');
      return;
    }
    if (ag.sohbetYolla(metin)) {
      girdi.value = '';
      uyariGoster('');
      girdi.blur();
      cv?.focus?.({ preventScroll: true });
    }
  });

  baglantiDegisti(false);

  return {
    gecmisGeldi(veri) {
      if (typeof veri?.cevrimici === 'number') cevrimiciGuncelle(veri.cevrimici);
      const listeVeri = Array.isArray(veri?.mesajlar) ? veri.mesajlar : [];
      for (const m of listeVeri) mesajEkle(m, true, false);
      if (listeVeri.length) liste.scrollTop = liste.scrollHeight;
    },
    mesajGeldi(m) {
      mesajEkle(m, false, true);
    },
    cevrimiciGuncelle,
    uyariGoster,
    baglantiDegisti,
    odaklan() {
      if (!bagli) return;
      if (kapali) kapaliAyarla(false);
      girdi.focus();
    },
    get yaziyorMu() {
      return document.activeElement === girdi;
    }
  };
}
