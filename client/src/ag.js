// Faz 3+4: Sunucu-Yetkili Ortak Dünya & Gerçek Zamanlı PvP WebSocket Köprüsü.
// Aynı host/port üzerinden bağlanır; sunucu kapalıysa sessizce yerel tek oyunculu modda devam eder.
export const ISTEMCI_SURUM = '2.0.0';

export function agKur({
  hosgeldinGeldi, oyuncuGuncellendi, oyuncuAyrildi, uzakAtes,
  npcDurumGeldi, npcAtesGeldi, npcHasarGeldi, npcBattiGeldi, bossGeldi, bossOdulGeldi,
  sandikOdulGeldi, sandikSilGeldi,
  pvpHasarGeldi, pvpZafer, pvpDuyuru,
  pazarGuncellendi, liderlikGuncellendi, pazarAlindi, pazarSatildi, durumDegisti
}) {
  let ws = null, benimId = null, bagli = false, sonGonder = 0;

  function urlBul() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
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
        hosgeldinGeldi?.(m);
        (m.oyuncular || []).forEach(o => oyuncuGuncellendi?.(o));
        if (m.pazar) pazarGuncellendi?.(m.pazar);
        if (m.liderlik) liderlikGuncellendi?.(m.liderlik);
      } else if (m.tip === 'oyuncu' && m.oyuncu) {
        oyuncuGuncellendi?.(m.oyuncu);
      } else if (m.tip === 'ayrildi') {
        oyuncuAyrildi?.(m.id);
      } else if (m.tip === 'ates') {
        uzakAtes?.(m);
      } else if (m.tip === 'npc_durum') {
        npcDurumGeldi?.(m);
      } else if (m.tip === 'npc_ates') {
        npcAtesGeldi?.(m);
      } else if (m.tip === 'npc_hasar') {
        npcHasarGeldi?.(m);
      } else if (m.tip === 'npc_batti') {
        npcBattiGeldi?.(m);
      } else if (m.tip === 'boss_geldi') {
        bossGeldi?.(m);
      } else if (m.tip === 'boss_odul') {
        bossOdulGeldi?.(m);
      } else if (m.tip === 'sandik_odul') {
        sandikOdulGeldi?.(m);
      } else if (m.tip === 'sandik_sil') {
        sandikSilGeldi?.(m);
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

  function durumYolla(veri, t, zorla = false) {
    if (!bagli) return;
    if (!zorla && t - sonGonder < .065) return; // ~15 Hz pürüzsüz senkron + değişimde ANLIK yayın!
    sonGonder = t;
    gonder({ tip: 'durum', ...veri });
  }

  baglan();
  setInterval(() => { if (!bagli) baglan(); }, 6000);

  return {
    get bagli() { return bagli; },
    get id() { return benimId; },
    durumYolla,
    atesYolla: veri => gonder({ tip: 'ates', ...veri }),
    npcVurusYolla: veri => gonder({ tip: 'npc_vurus', ...veri }),
    pvpVurusYolla: veri => gonder({ tip: 'pvp_vurus', ...veri }),
    bossCagirYolla: () => gonder({ tip: 'boss_cagir' }),
    pazarEkle: (esya, fiyat) => gonder({ tip: 'pazar_ekle', esya, fiyat }),
    pazarAl: ilanId => gonder({ tip: 'pazar_al', ilanId })
  };
}
