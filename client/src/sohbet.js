// Sol alt 2 sekmeli sohbet kutusu:
// 1. Sekme: Geri Bildirim (Admin ALİOS karşılama notu + sunucuya kalıcı kayıt)
// 2. Sekme: Genel Sohbet (tüm haritalardaki çevrimiçi kaptanların ortak kanalı)
const MAX_MESAJ = 80;
const GB_YEREL_ANAHTAR = 'yelkenli_geri_bildirim_v1';
const MAX_GB_YEREL = 30;

function saatBicimle(ms) {
  const d = new Date(Number(ms) || Date.now());
  const s = String(d.getHours()).padStart(2, '0');
  const dk = String(d.getMinutes()).padStart(2, '0');
  return `${s}:${dk}`;
}

function renkGuvenli(r) {
  return /^#[0-9a-fA-F]{3,8}$/.test(String(r || '')) ? r : '#d4a756';
}

function yerelGbOku() {
  try {
    const v = JSON.parse(localStorage.getItem(GB_YEREL_ANAHTAR) || '[]');
    return Array.isArray(v) ? v.slice(-MAX_GB_YEREL) : [];
  } catch {
    return [];
  }
}

function yerelGbSakla(liste) {
  try {
    localStorage.setItem(GB_YEREL_ANAHTAR, JSON.stringify(liste.slice(-MAX_GB_YEREL)));
  } catch {}
}

export function sohbetKur({ agAl, cv }) {
  const kutu = document.getElementById('sohbet-kutu');
  const ust = document.getElementById('sohbet-ust');
  const nokta = document.getElementById('sohbet-nokta');
  const cevrimiciEl = document.getElementById('sohbet-cevrimici');
  const okunmamisEl = document.getElementById('sohbet-okunmamis');
  const gizleBtn = document.getElementById('sohbet-gizle');
  const sekmeGbBtn = document.getElementById('shb-tab-gb');
  const sekmeGenelBtn = document.getElementById('shb-tab-genel');
  const gbListe = document.getElementById('sohbet-gb-liste');
  const liste = document.getElementById('sohbet-liste');
  const uyariEl = document.getElementById('sohbet-uyari');
  const form = document.getElementById('sohbet-form');
  const girdi = document.getElementById('sohbet-girdi');
  const gonderBtn = document.getElementById('sohbet-gonder');

  if (!kutu || !liste || !gbListe || !form || !girdi) {
    return {
      gecmisGeldi() {},
      mesajGeldi() {},
      geriBildirimOkGeldi() {},
      cevrimiciGuncelle() {},
      uyariGoster() {},
      baglantiDegisti() {},
      odaklan() {},
      get yaziyorMu() { return false; }
    };
  }

  let aktifSekme = 'gb'; // 'gb' = 1. sekme (Geri Bildirim), 'genel' = 2. sekme (Genel Sohbet)
  let kapali = false;
  let bagli = false;
  let okunmamis = 0;
  let uyariZamanlayici = 0;
  const gorulenId = new Set();
  const gonderilenGb = yerelGbOku();

  function bosNotGoster() {
    if (liste.children.length) return;
    const bos = document.createElement('div');
    bos.className = 'shb-bos';
    bos.textContent = 'Tüm denizlerdeki kaptanlar burada buluşur. Yazmak için [Enter].';
    liste.appendChild(bos);
  }
  bosNotGoster();

  function gbSatirEkle(k) {
    if (!k?.metin) return;
    const satir = document.createElement('div');
    satir.className = 'shb-satir shb-gb-satir';

    const zaman = document.createElement('span');
    zaman.className = 'shb-zaman';
    zaman.textContent = saatBicimle(k.zaman);
    satir.appendChild(zaman);

    const rozet = document.createElement('span');
    rozet.className = 'shb-gb-ok';
    rozet.textContent = '✓ İletildi';
    satir.appendChild(rozet);

    const metin = document.createElement('span');
    metin.className = 'shb-metin';
    metin.textContent = ` ${k.metin}`;
    satir.appendChild(metin);

    gbListe.appendChild(satir);
    gbListe.scrollTop = gbListe.scrollHeight;
  }

  for (const k of gonderilenGb) gbSatirEkle(k);

  function okunmamisYenile() {
    if (!okunmamisEl) return;
    if ((kapali || aktifSekme !== 'genel') && okunmamis > 0) {
      okunmamisEl.textContent = okunmamis > 99 ? '99+' : String(okunmamis);
      okunmamisEl.classList.add('var');
    } else {
      okunmamisEl.textContent = '';
      okunmamisEl.classList.remove('var');
    }
  }

  function girdiAyarla() {
    if (!bagli) {
      girdi.placeholder = 'Sunucuya bağlanılıyor...';
    } else if (aktifSekme === 'gb') {
      girdi.maxLength = 500;
      girdi.placeholder = 'Geri bildirimini yaz... [Enter]';
    } else {
      girdi.maxLength = 180;
      girdi.placeholder = 'Genel sohbete yaz... [Enter]';
    }
  }

  function sekmeSec(sekme) {
    aktifSekme = sekme === 'genel' ? 'genel' : 'gb';
    sekmeGbBtn?.classList.toggle('aktif', aktifSekme === 'gb');
    sekmeGenelBtn?.classList.toggle('aktif', aktifSekme === 'genel');
    gbListe.classList.toggle('gizli', aktifSekme !== 'gb');
    liste.classList.toggle('gizli', aktifSekme !== 'genel');
    if (aktifSekme === 'genel' && !kapali) {
      okunmamis = 0;
      okunmamisYenile();
      liste.scrollTop = liste.scrollHeight;
    } else if (aktifSekme === 'gb' && !kapali) {
      gbListe.scrollTop = gbListe.scrollHeight;
    }
    uyariGoster('');
    girdiAyarla();
  }

  function kapaliAyarla(durum) {
    kapali = !!durum;
    kutu.classList.toggle('kapali', kapali);
    if (gizleBtn) gizleBtn.textContent = kapali ? '+' : '−';
    if (!kapali) {
      if (aktifSekme === 'genel') {
        okunmamis = 0;
        okunmamisYenile();
        liste.scrollTop = liste.scrollHeight;
      } else {
        gbListe.scrollTop = gbListe.scrollHeight;
      }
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
    if ((kapali || aktifSekme !== 'genel') && sayacArtir) {
      okunmamis++;
      okunmamisYenile();
    }
  }

  function uyariGoster(metin, basari = false) {
    if (!uyariEl) return;
    clearTimeout(uyariZamanlayici);
    uyariEl.textContent = metin || '';
    uyariEl.classList.toggle('basari', !!basari);
    uyariEl.classList.toggle('acik', !!metin);
    if (metin) {
      uyariZamanlayici = setTimeout(() => {
        uyariEl.classList.remove('acik');
      }, 2800);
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
    if (nokta) nokta.title = bagli ? 'Sunucuya Bağlı' : 'Sunucuya bağlanılıyor...';
    girdi.disabled = !bagli;
    if (gonderBtn) gonderBtn.disabled = !bagli;
    if (!bagli) cevrimiciGuncelle(1);
    girdiAyarla();
  }

  // Fare tekeri ve tıklamalar 3D deniz sahnesine geçmesin
  kutu.addEventListener('mousedown', e => e.stopPropagation());
  kutu.addEventListener('wheel', e => e.stopPropagation(), { passive: true });
  kutu.addEventListener('contextmenu', e => e.stopPropagation());

  sekmeGbBtn?.addEventListener('click', e => {
    e.stopPropagation();
    if (kapali) kapaliAyarla(false);
    sekmeSec('gb');
  });
  sekmeGenelBtn?.addEventListener('click', e => {
    e.stopPropagation();
    if (kapali) kapaliAyarla(false);
    sekmeSec('genel');
  });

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
    const ok = aktifSekme === 'gb' ? ag.geriBildirimYolla(metin) : ag.sohbetYolla(metin);
    if (ok) {
      girdi.value = '';
      uyariGoster('');
      girdi.blur();
      cv?.focus?.({ preventScroll: true });
    }
  });

  sekmeSec('gb');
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
    geriBildirimOkGeldi(veri) {
      const k = veri?.kayit;
      if (k?.metin) {
        gonderilenGb.push({ id: k.id, metin: k.metin, zaman: k.zaman || Date.now() });
        yerelGbSakla(gonderilenGb);
        gbSatirEkle(k);
      }
      uyariGoster('Geri bildirimin kaydedildi, teşekkürler!', true);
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
