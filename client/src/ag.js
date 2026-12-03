import { Client } from 'colyseus.js';

// Faz 3+4 (v3.0.0): 20 Hz Colyseus (TypeScript) Sunucu-Yetkili Ortak Dünya & Anlık PvP Köprüsü.
// Sunucu kapalıysa sessizce yerel tek oyunculu modda devam eder.
export const ISTEMCI_SURUM = '3.1.0';

function kaptanOzetCikar(k, id) {
  return {
    id: k.id || id,
    ad: k.ad || 'Kaptan',
    seviye: k.seviye || 1,
    batirilan: k.batirilan || 0,
    x: k.x ?? -4,
    z: k.z ?? -93,
    h: k.h ?? -1.89,
    v: k.v || 0,
    hp: k.hp ?? 100,
    maxHp: k.maxHp || 100,
    sh: k.sh || 0,
    shCd: k.shCd || 0,
    solCd: k.solCd || 0,
    ortaCd: k.ortaCd || 0,
    sagCd: k.sagCd || 0,
    tamir: k.tamir || 0,
    tamirCd: k.tamirCd || 0,
    hizSure: k.hizSure || 0,
    hizCd: k.hizCd || 0,
    ficiCd: k.ficiCd || 0,
    dead: k.dead || 0,
    limanTamir: !!k.limanTamir,
    gemiModeli: k.gemiModeli || 'salopa',
    yelken: k.yelken || '#dfd4bc',
    yelkenPaket: k.yelkenPaket || '',
    yelkenFloat: k.yelkenFloat ?? 0.22,
    govde: k.govde || '#6a3c1d',
    grupId: k.grupId || ''
  };
}

function npcOzetCikar(n, id) {
  return {
    id: n.id || id,
    ad: n.ad || '',
    tip: n.tip || 'korsan',
    x: n.x ?? 0,
    z: n.z ?? 0,
    h: n.h ?? 0,
    v: n.v || 0,
    hp: n.hp ?? 0,
    maxHp: n.maxHp || 100,
    sh: n.sh || 0,
    dead: n.dead || 0,
    fitil: n.fitil || 0
  };
}

export function agKur({
  baslangicSecenek,
  surumGeldi,
  bossSayacGeldi,
  benGuncellendi,
  oyuncuGuncellendi,
  oyuncuAyrildi,
  npcGuncellendi,
  sandikEklendi,
  sandikSilindi,
  ficiEklendi,
  ficiGuncellendi,
  ficiSilindi,
  atesGeldi,
  vurusGeldi,
  batmaGeldi,
  atisRedGeldi,
  yetenekOkGeldi,
  bossGeldi,
  bossOdulGeldi,
  sandikOdulGeldi,
  pvpZafer,
  pvpDuyuru,
  ficiPatlaGeldi,
  grupDavetGeldi,
  grupBilgiGeldi,
  durumDegisti
}) {
  let room = null;
  let benimId = null;
  let bagli = false;
  let baglaniyor = false;
  let sonRotaZaman = 0;

  function urlBul() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    if (location.port === '5173') return `ws://${location.hostname}:8080`;
    return `${proto}//${location.host}`;
  }

  async function baglan() {
    if (bagli || baglaniyor) return;
    baglaniyor = true;
    try {
      const client = new Client(urlBul());
      const sec = typeof baslangicSecenek === 'function' ? baslangicSecenek() : {};
      const r = await client.joinOrCreate('deniz', sec);
      room = r;
      benimId = r.sessionId;
      bagli = true;
      baglaniyor = false;

      // Oda durum şeması dinleyicileri (20 Hz ikili delta senkronu)
      r.state.listen('surum', v => { if (v) surumGeldi?.(v); });
      r.state.listen('bossSayac', v => { if (typeof v === 'number') bossSayacGeldi?.(v); });

      r.state.oyuncular.onAdd((k, id) => {
        const bildir = () => {
          const ozet = kaptanOzetCikar(k, id);
          if (id === benimId) benGuncellendi?.(ozet);
          else oyuncuGuncellendi?.(ozet);
        };
        bildir();
        k.onChange(bildir);
      });
      r.state.oyuncular.onRemove((_k, id) => {
        if (id !== benimId) oyuncuAyrildi?.(id);
      });

      r.state.npcler.onAdd((n, id) => {
        npcGuncellendi?.(npcOzetCikar(n, id), true);
        n.onChange(() => npcGuncellendi?.(npcOzetCikar(n, id), false));
      });

      r.state.sandiklar.onAdd((sd, id) => {
        sandikEklendi?.({
          id: sd.id || id,
          x: sd.x,
          z: sd.z,
          altin: sd.altin,
          inci: sd.inci,
          xp: sd.xp,
          nadir: !!sd.nadir,
          npcTip: sd.npcTip || 'korsan'
        });
      });
      r.state.sandiklar.onRemove((_sd, id) => sandikSilindi?.(id));

      r.state.ficilar.onAdd((f, id) => {
        ficiEklendi?.({ id: f.id || id, x: f.x, z: f.z, sahipId: f.sahipId, hazir: f.hazir });
        f.onChange(() => ficiGuncellendi?.({ id: f.id || id, x: f.x, z: f.z, sahipId: f.sahipId, hazir: f.hazir }));
      });
      r.state.ficilar.onRemove((_f, id) => ficiSilindi?.(id));

      // Olay yayınları (tüm atış, vuruş, batma ve ödüller!)
      r.onMessage('ates', m => atesGeldi?.(m));
      r.onMessage('vurus', m => vurusGeldi?.(m));
      r.onMessage('batma', m => batmaGeldi?.(m));
      r.onMessage('atis_red', m => atisRedGeldi?.(m));
      r.onMessage('yetenek_ok', m => yetenekOkGeldi?.(m));
      r.onMessage('boss_geldi', m => bossGeldi?.(m));
      r.onMessage('boss_odul', m => bossOdulGeldi?.(m));
      r.onMessage('sandik_odul', m => sandikOdulGeldi?.(m));
      r.onMessage('pvp_zafer', m => pvpZafer?.(m));
      r.onMessage('pvp_duyuru', m => pvpDuyuru?.(m));
      r.onMessage('fici_patla', m => ficiPatlaGeldi?.(m));
      r.onMessage('grup_davet_geldi', m => grupDavetGeldi?.(m));
      r.onMessage('grup_bilgi', m => grupBilgiGeldi?.(m));

      r.onLeave(() => {
        const onceki = bagli;
        bagli = false;
        room = null;
        benimId = null;
        if (onceki) durumDegisti?.(false);
      });
      r.onError(() => { /* Bağlantı hatası onLeave ile yönetilir */ });

      durumDegisti?.(true);
    } catch {
      baglaniyor = false;
      bagli = false;
      room = null;
      benimId = null;
    }
  }

  function gonder(tip, veri) {
    if (room && bagli) {
      try { room.send(tip, veri); return true; } catch {}
    }
    return false;
  }

  function rotaYolla(x, z, zorla = false) {
    if (!bagli) return;
    const simdi = performance.now();
    if (!zorla && simdi - sonRotaZaman < 45) return; // ~22 Hz tavan (sağ tık basılı sürüklemede ideal)
    sonRotaZaman = simdi;
    gonder('rota', { x: +x.toFixed(2), z: +z.toFixed(2) });
  }

  function rotaDurYolla() {
    if (!bagli) return;
    gonder('rota', { dur: true });
  }

  baglan();
  setInterval(() => { if (!bagli && !baglaniyor) baglan(); }, 5000);

  return {
    get bagli() { return bagli; },
    get id() { return benimId; },
    rotaYolla,
    rotaDurYolla,
    ekipmanYolla: veri => gonder('ekipman', veri),
    atesYolla: veri => gonder('ates', veri),
    yetenekYolla: tur => gonder('yetenek', { tur }),
    bossCagirYolla: () => gonder('boss_cagir', {}),
    grupDavetYolla: hedefId => gonder('grup_davet', { hedefId }),
    grupCevapYolla: (gonderenId, kabul) => gonder('grup_cevap', { gonderenId, kabul: !!kabul }),
    grupAyrilYolla: () => gonder('grup_ayril', {})
  };
}
