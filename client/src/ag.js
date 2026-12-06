import { Client } from 'colyseus.js';

// Faz 3+4 (v3.2.0): 20 Hz Colyseus (TypeScript) Sunucu-Yetkili Ortak Dünya + Uzamsal Izgara AOI Senkronu!
// Sunucu kapalıysa sessizce yerel tek oyunculu modda devam eder.
export const ISTEMCI_SURUM = '3.9.0';

function kaptanProfilCikar(k, id) {
  return {
    id: k.id || id,
    ad: k.ad || 'Kaptan',
    seviye: k.seviye || 1,
    batirilan: k.batirilan || 0,
    pvpSkor: k.pvpSkor || 0,
    bossHasar: k.bossHasar || 0,
    korsanNami: k.korsanNami || 0,
    maxHp: k.maxHp || 165,
    gemiModeli: k.gemiModeli || 'salopa',
    yelken: k.yelken || '#dfd4bc',
    yelkenPaket: k.yelkenPaket || '',
    yelkenFloat: k.yelkenFloat ?? 0.22,
    govde: k.govde || '#6a3c1d',
    govdeBoya: k.govdeBoya || '',
    grupId: k.grupId || '',
    muhur: k.muhur || '',
    buzTaci: !!k.buzTaci
  };
}

export function agKur({
  baslangicSecenek,
  surumGeldi,
  bossSayacGeldi,
  benGuncellendi,
  oyuncuProfilGuncellendi,
  oyuncuGuncellendi,
  oyuncuAoiCikti,
  oyuncuAyrildi,
  npcEklendi,
  npcSilindi,
  npcGuncellendi,
  npcAoiCikti,
  npcDogduGeldi,
  namGuncelleGeldi,
  namDuyuruGeldi,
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
  npcSeslenGeldi,
  canliGuncelleGeldi,
  haritaParcaGeldi,
  kuzeyOlayGeldi,
  kuzeyDurumGeldi,
  durumDegisti
}) {
  let room = null;
  let benimId = null;
  let bagli = false;
  let baglaniyor = false;
  let sonRotaZaman = 0;

  // Küresel kaptan profilleri (düşük frekanslı — ad, gemi, yelken, grup)
  const profiller = new Map();
  // AOI aktif kümesi
  const aoiOyuncuSet = new Set();
  const aoiNpcSet = new Set();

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
      profiller.clear();
      aoiOyuncuSet.clear();
      aoiNpcSet.clear();

      r.state.listen('surum', v => { if (v) surumGeldi?.(v); });
      r.state.listen('bossSayac', v => { if (typeof v === 'number') bossSayacGeldi?.(v); });
      const kuzeyBildir = () => kuzeyDurumGeldi?.({
        harita: r.state.harita || 'map1',
        tipiAktif: !!r.state.tipiAktif,
        auroraAktif: !!r.state.auroraAktif,
        buzTaciSahip: r.state.buzTaciSahip || ''
      });
      r.state.listen('tipiAktif', kuzeyBildir);
      r.state.listen('auroraAktif', kuzeyBildir);
      r.state.listen('buzTaciSahip', kuzeyBildir);
      r.state.listen('harita', kuzeyBildir);

      // Düşük frekanslı kaptan profilleri (giriş/çıkış/gemi/yelken/grup)
      r.state.oyuncular.onAdd((k, id) => {
        const bildir = () => {
          const p = kaptanProfilCikar(k, id);
          profiller.set(id, p);
          if (id === benimId) {
            benGuncellendi?.({ ...p, sadeceProfil: true });
          } else {
            oyuncuProfilGuncellendi?.(p);
          }
        };
        bildir();
        k.onChange(bildir);
      });
      r.state.oyuncular.onRemove((_k, id) => {
        profiller.delete(id);
        aoiOyuncuSet.delete(id);
        if (id !== benimId) oyuncuAyrildi?.(id);
      });

      // Dinamik Korsan Ailesi / Kale / Sınır Çatışması NPC şema senkronu (en fazla 20 gemi!)
      r.state.npcler.onAdd((n, id) => {
        const bildir = () => {
          npcEklendi?.({
            id: n.id || id,
            ad: n.ad || 'KORSAN GEMİSİ',
            tip: n.tip || 'korsan',
            maxHp: n.maxHp || 100,
            aileId: n.aileId || '',
            kademe: n.kademe || 1,
            sv: n.sv || 1,
            olcek: n.olcek || 1
          });
        };
        bildir();
        n.onChange(bildir);
      });
      r.state.npcler.onRemove((_n, id) => {
        aoiNpcSet.delete(id);
        npcSilindi?.(id);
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

      // 20 Hz Uzamsal Izgara AOI Kanalı (yalnız kendi gemin + 380m içindeki gemiler & NPC'ler!)
      r.onMessage('aoi', m => {
        if (!m) return;
        // Kendi gemi durumu
        if (m.b) {
          const b = m.b;
          const p = profiller.get(benimId) || {};
          benGuncellendi?.({
            id: benimId,
            ad: p.ad || 'Kaptan',
            grupId: p.grupId || '',
            x: b[0], z: b[1], h: b[2], v: b[3],
            hp: b[4], maxHp: b[5],
            sh: b[6], shCd: b[7],
            solCd: b[8], ortaCd: b[9], sagCd: b[10],
            tamir: b[11], tamirCd: b[12],
            hizSure: b[13], hizCd: b[14], ficiCd: b[15],
            dead: b[16], limanTamir: !!b[17],
            gazapIstif: b[18] || 0, gazapSure: b[19] || 0,
            firtinaSure: b[20] || 0, sonSancakSure: b[21] || 0,
            fermanIstif: b[22] || 0, armadaHazir: !!b[23],
            zipkinCd: b[24] || 0,
            yavasSure: b[25], sonHasarSure: b[26], sonAtisSure: b[27]
          });
        }
        // AOI içindeki diğer oyuncular (380m ön-hazırlama ile sıfır gecikmeli giriş!)
        if (m.o) {
          for (let i = 0; i < m.o.length; i++) {
            const o = m.o[i];
            const oid = o[0];
            const ilkGiris = !aoiOyuncuSet.has(oid);
            aoiOyuncuSet.add(oid);
            const p = profiller.get(oid) || { id: oid, ad: 'Kaptan', gemiModeli: 'salopa', maxHp: 100 };
            oyuncuGuncellendi?.({
              ...p,
              id: oid,
              x: o[1], z: o[2], h: o[3], v: o[4],
              hp: o[5], sh: o[6], dead: o[7],
              aoiAktif: true,
              ilkGiris
            });
          }
        }
        // AOI dışına çıkan oyuncular (450m histerezis sonrası uyku moduna alınır)
        if (m.oc) {
          for (let i = 0; i < m.oc.length; i++) {
            const oid = m.oc[i];
            aoiOyuncuSet.delete(oid);
            oyuncuAoiCikti?.(oid);
          }
        }
        // AOI içindeki NPC'ler
        if (m.n) {
          for (let i = 0; i < m.n.length; i++) {
            const n = m.n[i];
            const nid = n[0];
            const ilkGiris = !aoiNpcSet.has(nid);
            aoiNpcSet.add(nid);
            npcGuncellendi?.({
              id: nid,
              x: n[1], z: n[2], h: n[3], v: n[4],
              hp: n[5], sh: n[6], dead: n[7], fitil: n[8],
              aoiAktif: true
            }, ilkGiris);
          }
        }
        // AOI dışına çıkan NPC'ler
        if (m.nc) {
          for (let i = 0; i < m.nc.length; i++) {
            const nid = m.nc[i];
            aoiNpcSet.delete(nid);
            npcAoiCikti?.(nid);
          }
        }
      });

      // Olay yayınları (AOI-filtreli atış, vuruş, batma, mayın + küresel duyurular)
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
      r.onMessage('npc_dogdu', m => npcDogduGeldi?.(m));
      r.onMessage('npc_seslen', m => npcSeslenGeldi?.(m));
      r.onMessage('nam_guncelle', m => namGuncelleGeldi?.(m));
      r.onMessage('nam_duyuru', m => namDuyuruGeldi?.(m));
      r.onMessage('canli_guncelle', m => canliGuncelleGeldi?.(m));
      r.onMessage('harita_parca', m => haritaParcaGeldi?.(m));
      r.onMessage('kuzey_olay', m => kuzeyOlayGeldi?.(m));

      // Tüm dinleyiciler hazır → sunucudan 0ms başlangıç AOI paketini iste
      r.send('aoi_hazir', {});

      r.onLeave(() => {
        const onceki = bagli;
        bagli = false;
        room = null;
        benimId = null;
        profiller.clear();
        aoiOyuncuSet.clear();
        aoiNpcSet.clear();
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
    if (!zorla && simdi - sonRotaZaman < 45) return;
    sonRotaZaman = simdi;
    gonder('rota', { x: +x.toFixed(2), z: +z.toFixed(2) });
  }

  function rotaDurYolla() {
    if (!bagli) return;
    gonder('rota', { dur: true });
  }

  async function haritaDegistir() {
    try { if (room) await room.leave(); } catch {}
    room = null;
    bagli = false;
    baglaniyor = false;
    profiller.clear();
    aoiOyuncuSet.clear();
    aoiNpcSet.clear();
    baglan();
  }

  baglan();
  setInterval(() => { if (!bagli && !baglaniyor) baglan(); }, 5000);

  return {
    get bagli() { return bagli; },
    get id() { return benimId; },
    get aoiOyuncuSayisi() { return aoiOyuncuSet.size; },
    get toplamOyuncuSayisi() { return profiller.size || 1; },
    get profiller() { return [...profiller.values()]; },
    rotaYolla,
    rotaDurYolla,
    haritaDegistir,
    kuzeyTestOlayYolla: tip => gonder('kuzey_test_olay', { tip }),
    ekipmanYolla: veri => gonder('ekipman', veri),
    atesYolla: veri => gonder('ates', veri),
    yetenekYolla: tur => gonder('yetenek', { tur }),
    zipkinYolla: veri => gonder('zipkin', veri),
    bossCagirYolla: () => gonder('boss_cagir', {}),
    grupDavetYolla: hedefId => gonder('grup_davet', { hedefId }),
    grupCevapYolla: (gonderenId, kabul) => gonder('grup_cevap', { gonderenId, kabul: !!kabul }),
    grupAyrilYolla: () => gonder('grup_ayril', {})
  };
}
