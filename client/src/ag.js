// Faz 3: Gerçek Çok Oyunculu WebSocket İstemci Köprüsü.
// Aynı host/port üzerinden (arkadaşlara atılan ücretsiz linkle tek tıkla) bağlanır; sunucu kapalıysa sessizce tek oyunculuda devam eder.
export function agKur({ oyuncuGuncellendi, oyuncuAyrildi, uzakAtes, pvpHasarGeldi, pvpZafer, pvpDuyuru, pazarGuncellendi, liderlikGuncellendi, pazarAlindi, pazarSatildi, durumDegisti }) {
  let ws = null, benimId = null, bagli = false, sonGonder = 0;

  function urlBul() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    // Vite dev modunda (5173) yerel 8080 sunucusuna dene; üretimde (paylaşılan linkte) doğrudan aynı hosta bağlan!
    if (location.port === '5173') return `ws://${location.hostname}:8080`;
    return `${proto}//${location.host}`;
  }

  function baglan() {
    if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
    try { ws = new WebSocket(urlBul()); } catch { return; }
    ws.addEventListener('open', () => {
      bagli = true;
      durumDegisti?.(true);
    });
    ws.addEventListener('message', ev => {
      let m;
      try { m = JSON.parse(ev.data); } catch { return; }
      if (m.tip === 'hosgeldin') {
        benimId = m.id;
        (m.oyuncular || []).forEach(o => oyuncuGuncellendi?.(o));
        if (m.pazar) pazarGuncellendi?.(m.pazar);
        if (m.liderlik) liderlikGuncellendi?.(m.liderlik);
      } else if (m.tip === 'oyuncu' && m.oyuncu) {
        oyuncuGuncellendi?.(m.oyuncu);
      } else if (m.tip === 'ayrildi') {
        oyuncuAyrildi?.(m.id);
      } else if (m.tip === 'ates') {
        uzakAtes?.(m);
      } else if (m.tip === 'pvp_hasar') {
        pvpHasarGeldi?.(m);
      } else if (m.tip === 'pvp_zafer') {
        pvpZafer?.(m);
      } else if (m.tip === 'pvp_duyuru') {
        pvpDuyuru?.(m);
      } else if (m.tip === 'pazar') {
        pazarGuncellendi?.(m.pazar || []);
      } else if (m.tip === 'liderlik') {
        liderlikGuncellendi?.(m.liderlik || []);
      } else if (m.tip === 'pazar_alindi') {
        pazarAlindi?.(m.ilan);
      } else if (m.tip === 'pazar_satildi') {
        pazarSatildi?.(m);
      }
    });
    ws.addEventListener('close', () => {
      const onceki = bagli;
      bagli = false; benimId = null;
      if (onceki) durumDegisti?.(false);
    });
    ws.addEventListener('error', () => { /* Sunucu kapalıysa sessizce tek oyunculu devam eder */ });
  }

  function gonder(obj) {
    if (ws && ws.readyState === 1) {
      try { ws.send(JSON.stringify(obj)); return true; } catch {}
    }
    return false;
  }

  function durumYolla(veri, t) {
    if (!bagli || t - sonGonder < .075) return; // ~13 Hz pürüzsüz senkronizasyon
    sonGonder = t;
    gonder({ tip: 'durum', ...veri });
  }

  baglan();
  // Sunucu sonradan açılırsa 12 saniyede bir nazikçe tekrar dene
  setInterval(() => { if (!bagli) baglan(); }, 12000);

  return {
    get bagli() { return bagli; },
    get id() { return benimId; },
    durumYolla,
    atesYolla: veri => gonder({ tip: 'ates', ...veri }),
    pvpHasarYolla: veri => gonder({ tip: 'pvp_hasar', ...veri }),
    pvpBattiYolla: katilId => gonder({ tip: 'pvp_batti', katilId }),
    pazarEkle: (esya, fiyat) => gonder({ tip: 'pazar_ekle', esya, fiyat }),
    pazarAl: ilanId => gonder({ tip: 'pazar_al', ilanId })
  };
}
