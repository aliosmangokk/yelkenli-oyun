import { Client } from 'colyseus.js';

// Faz 3+4 (v3.2.0): 20 Hz Colyseus (TypeScript) Sunucu-Yetkili Ortak Dünya + Uzamsal Izgara AOI Senkronu!
// Sunucu kapalıysa sessizce yerel tek oyunculu modda devam eder.
export const ISTEMCI_SURUM = 'Return V1.3';

function kaptanProfilCikar(k, id) {
  return {
    id: k.id || id,
    ad: k.ad || 'Kaptan',
    seviye: k.seviye || 1,
    batirilan: k.batirilan || 0,
    pvpSkor: k.pvpSkor || 0,
    pvpSeri: k.pvpSeri || 0,
    kralKatiliPuan: k.kralKatiliPuan || 0,
    bossHasar: k.bossHasar || 0,
    korsanNami: k.korsanNami || 0,
    maxHp: k.maxHp || 165,
    gemiModeli: !k.gemiModeli || k.gemiModeli === 'salopa' ? 'korvet' : k.gemiModeli === 'agir_bric' ? 'kalyon' : k.gemiModeli,
    yelken: k.yelken || '#dfd4bc',
    yelkenPaket: k.yelkenPaket || '',
    yelkenFloat: k.yelkenFloat ?? 0.22,
    govde: k.govde || '#6a3c1d',
    govdeBoya: k.govdeBoya || '',
    grupId: k.grupId || '',
    muhur: k.muhur || '',
    seciliRozet: k.seciliRozet || '',
    buzTaci: !!k.buzTaci,
    guverteler: k.guverteler || '',
    filoId: k.filoId || '',
    filoKisaltma: k.filoKisaltma || '',
    filoRenk: k.filoRenk || '',
    kanunsuz: !!k.kanunsuz,
    limanSavasta: !!k.limanSavasta,
    kargoDolu: k.kargoDolu || 0,
    ticariItibar: k.ticariItibar || 0,
    ticaretSefer: k.ticaretSefer || 0,
    uyeNo: k.uyeNo || '',
    rutbeSv: k.rutbeSv || k.seviye || 1,
    muhafizAcik: k.muhafizAcik !== false,
    muhafizPay: typeof k.muhafizPay === 'number' ? k.muhafizPay : 5,
    kurtarilanKervan: k.kurtarilanKervan || 0,
    refakatTuccarNo: k.refakatTuccarNo || ''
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
  npcDaldiGeldi,
  npcTerfiGeldi,
  namGuncelleGeldi,
  namDuyuruGeldi,
  sandikEklendi,
  sandikSilindi,
  ficiEklendi,
  refakatBattiGeldi,
  ficiGuncellendi,
  ficiSilindi,
  atesGeldi,
  vurusGeldi,
  batmaGeldi,
  atisRedGeldi,
  yetenekOkGeldi,
  bossGeldi,
  bossOdulGeldi,
  npcOdulGeldi,
  avGeldi,
  sandikOdulGeldi,
  pvpZafer,
  kanDeniziGeldi,
  pvpKayip,
  bogulmusBasla,
  bogulmusBitti,
  pvpDuyuru,
  pvpLiderGeldi,
  ficiPatlaGeldi,
  grupDavetGeldi,
  grupBilgiGeldi,
  filoDurumGeldi,
  filoBilgiGeldi,
  filoDavetGeldi,
  filoListeGeldi,
  filoBasvurOkGeldi,
  filoIsaretGeldi,
  filoAdaGeldi,
  filoGulleGeldi,
  filoSevkiyatOkGeldi,
  filoKacakciOkGeldi,
  filoBagisOkGeldi,
  filoDefterGeldi,
  ihaleDurumGeldi,
  ihaleTeklifSonucGeldi,
  ihaleGecildinGeldi,
  ihaleOdulGeldi,
  pazarDurumGeldi,
  pazarSonucGeldi,
  sohbetGeldi,
  sohbetGecmisGeldi,
  sohbetCevrimiciGeldi,
  sohbetUyariGeldi,
  geriBildirimOkGeldi,
  geriBildirimHataGeldi,
  ozellikDurumGeldi,
  npcSeslenGeldi,
  canliGuncelleGeldi,
  kuzeyOlayGeldi,
  kuzeyDurumGeldi,
  rutbeGosterGeldi,
  kervanMuhafizDavetGeldi,
  kervanMuhafizCevapGeldi,
  kervanMuhafizBasladiGeldi,
  kervanMuhafizDurumGeldi,
  kervanMuhafizOdulGeldi,
  kervanMuhafizKayipGeldi,
  kervanMuhafizIadeGeldi,
  baglantiOncesiTemizle,
  durumDegisti
}) {
  let room = null;
  let benimId = null;
  let bagli = false;
  let baglaniyor = false;
  let sonRotaZaman = 0;
  let odaNesil = 0;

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
    const nesil = ++odaNesil;
    try {
      const client = new Client(urlBul());
      const sec = typeof baslangicSecenek === 'function' ? baslangicSecenek() : {};
      const r = await client.joinOrCreate('deniz', sec);
      if (nesil !== odaNesil) {
        try { r.leave(); } catch {}
        return;
      }
      const gecerliMi = () => nesil === odaNesil;
      room = r;
      benimId = r.sessionId;
      bagli = true;
      baglaniyor = false;
      profiller.clear();
      aoiOyuncuSet.clear();
      aoiNpcSet.clear();
      baglantiOncesiTemizle?.();

      r.state.listen('surum', v => { if (gecerliMi() && v) surumGeldi?.(v); });
      r.state.listen('bossSayac', v => { if (gecerliMi() && typeof v === 'number') bossSayacGeldi?.(v); });
      const kuzeyBildir = () => {
        if (!gecerliMi()) return;
        kuzeyDurumGeldi?.({
          harita: r.state.harita || 'map3',
          tipiAktif: !!r.state.tipiAktif,
          auroraAktif: !!r.state.auroraAktif,
          buzTaciSahip: r.state.buzTaciSahip || ''
        });
      };
      r.state.listen('tipiAktif', kuzeyBildir);
      r.state.listen('auroraAktif', kuzeyBildir);
      r.state.listen('buzTaciSahip', kuzeyBildir);
      r.state.listen('harita', kuzeyBildir);
      r.state.listen('pvpLiderId', v => { if (gecerliMi()) pvpLiderGeldi?.(v || ''); });
      pvpLiderGeldi?.(r.state.pvpLiderId || '');

      // Düşük frekanslı kaptan profilleri (giriş/çıkış/gemi/yelken/grup)
      r.state.oyuncular.onAdd((k, id) => {
        const bildir = () => {
          if (!gecerliMi()) return;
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
        if (!gecerliMi()) return;
        profiller.delete(id);
        aoiOyuncuSet.delete(id);
        if (id !== benimId) oyuncuAyrildi?.(id);
      });

      // Dinamik Korsan Ailesi / Kale / Sınır Çatışması NPC şema senkronu (en fazla 20 gemi!)
      r.state.npcler.onAdd((n, id) => {
        const bildir = () => {
          if (!gecerliMi()) return;
          npcEklendi?.({
            id: n.id || id,
            ad: n.ad || 'KORSAN GEMİSİ',
            tip: n.tip || 'korsan',
            maxHp: n.maxHp || 100,
            aileId: n.aileId || '',
            kademe: n.kademe || 1,
            sv: n.sv || 1,
            olcek: n.olcek || 1,
            zafer: n.zafer || 0,
            rutbe: n.rutbe || 0,
            sahipId: n.sahipId || ''
          });
        };
        bildir();
        n.onChange(bildir);
      });
      r.state.npcler.onRemove((_n, id) => {
        if (!gecerliMi()) return;
        aoiNpcSet.delete(id);
        npcSilindi?.(id);
      });

      r.state.sandiklar.onAdd((sd, id) => {
        if (!gecerliMi()) return;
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
      r.state.sandiklar.onRemove((_sd, id) => { if (gecerliMi()) sandikSilindi?.(id); });

      r.onMessage('refakat_batti', () => { if (gecerliMi()) refakatBattiGeldi?.(); });

      r.state.ficilar.onAdd((f, id) => {
        if (!gecerliMi()) return;
        ficiEklendi?.({ id: f.id || id, x: f.x, z: f.z, sahipId: f.sahipId, hazir: f.hazir });
        f.onChange(() => { if (gecerliMi()) ficiGuncellendi?.({ id: f.id || id, x: f.x, z: f.z, sahipId: f.sahipId, hazir: f.hazir }); });
      });
      r.state.ficilar.onRemove((_f, id) => { if (gecerliMi()) ficiSilindi?.(id); });

      // 20 Hz Uzamsal Izgara AOI Kanalı (yalnız kendi gemin + 380m içindeki gemiler & NPC'ler!)
      r.onMessage('aoi', m => {
        if (!gecerliMi() || !m) return;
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
            yavasSure: b[25], sonHasarSure: b[26], sonAtisSure: b[27],
            kiyametCd: b[28] || 0, abisCd: b[29] || 0, gazapCd: b[30] || 0, sarapnelCd: b[31] || 0,
            harOran: b[32] || 0, harVurus: b[33] || 0, harEsik: b[34] || 400
          });
        }
        // AOI içindeki diğer oyuncular (380m ön-hazırlama ile sıfır gecikmeli giriş!)
        if (m.o) {
          for (let i = 0; i < m.o.length; i++) {
            const o = m.o[i];
            const oid = o[0];
            const ilkGiris = !aoiOyuncuSet.has(oid);
            aoiOyuncuSet.add(oid);
            const p = profiller.get(oid) || { id: oid, ad: 'Kaptan', gemiModeli: 'korvet', maxHp: 265 };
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
      r.onMessage('ates', m => { if (gecerliMi()) atesGeldi?.(m); });
      r.onMessage('vurus', m => { if (gecerliMi()) vurusGeldi?.(m); });
      r.onMessage('vurus_toplu', liste => {
        if (!gecerliMi() || !Array.isArray(liste)) return;
        for (let i = 0; i < liste.length; i++) vurusGeldi?.(liste[i]);
      });
      r.onMessage('batma', m => { if (gecerliMi()) batmaGeldi?.(m); });
      r.onMessage('atis_red', m => { if (gecerliMi()) atisRedGeldi?.(m); });
      r.onMessage('yetenek_ok', m => { if (gecerliMi()) yetenekOkGeldi?.(m); });
      r.onMessage('boss_geldi', m => { if (gecerliMi()) bossGeldi?.(m); });
      r.onMessage('boss_odul', m => { if (gecerliMi()) bossOdulGeldi?.(m); });
      r.onMessage('npc_odul', m => { if (gecerliMi()) npcOdulGeldi?.(m); });
      for (const tip of ['av_odul', 'av_red', 'av_durum']) r.onMessage(tip, m => { if (gecerliMi()) avGeldi?.(tip, m); });
      r.onMessage('sandik_odul', m => { if (gecerliMi()) sandikOdulGeldi?.(m); });
      r.onMessage('pvp_zafer', m => { if (gecerliMi()) pvpZafer?.(m); });
      r.onMessage('kan_denizi', m => { if (gecerliMi()) kanDeniziGeldi?.(m); });
      r.onMessage('bogulmus_basla', () => { if (gecerliMi()) bogulmusBasla?.(); });
      r.onMessage('bogulmus_bitti', () => { if (gecerliMi()) bogulmusBitti?.(); });
      r.onMessage('pvp_kayip', m => { if (gecerliMi()) pvpKayip?.(m); });
      r.onMessage('pvp_duyuru', m => { if (gecerliMi()) pvpDuyuru?.(m); });
      r.onMessage('fici_patla', m => { if (gecerliMi()) ficiPatlaGeldi?.(m); });
      r.onMessage('grup_davet_geldi', m => { if (gecerliMi()) grupDavetGeldi?.(m); });
      r.onMessage('grup_bilgi', m => { if (gecerliMi()) grupBilgiGeldi?.(m); });
      r.onMessage('filo_durum', m => { if (gecerliMi()) filoDurumGeldi?.(m); });
      r.onMessage('filo_bilgi', m => { if (gecerliMi()) filoBilgiGeldi?.(m); });
      r.onMessage('filo_davet_geldi', m => { if (gecerliMi()) filoDavetGeldi?.(m); });
      r.onMessage('filo_liste', m => { if (gecerliMi()) filoListeGeldi?.(m); });
      r.onMessage('filo_basvur_ok', m => { if (gecerliMi()) filoBasvurOkGeldi?.(m); });
      r.onMessage('filo_isaret_geldi', m => { if (gecerliMi()) filoIsaretGeldi?.(m); });
      r.onMessage('filo_ada', m => { if (gecerliMi()) filoAdaGeldi?.(m); });
      r.onMessage('filo_gulle_ok', m => { if (gecerliMi()) filoGulleGeldi?.(m); });
      r.onMessage('filo_sevkiyat_ok', m => { if (gecerliMi()) filoSevkiyatOkGeldi?.(m); });
      r.onMessage('filo_kacakci_ok', m => { if (gecerliMi()) filoKacakciOkGeldi?.(m); });
      r.onMessage('filo_defter', m => { if (gecerliMi()) filoDefterGeldi?.(m); });
      r.onMessage('filo_bagis_ok', m => { if (gecerliMi()) filoBagisOkGeldi?.(m); });
      r.onMessage('ihale_durum', m => { if (gecerliMi()) ihaleDurumGeldi?.(m); });
      r.onMessage('ihale_teklif_sonuc', m => { if (gecerliMi()) ihaleTeklifSonucGeldi?.(m); });
      r.onMessage('ihale_gecildin', m => { if (gecerliMi()) ihaleGecildinGeldi?.(m); });
      r.onMessage('ihale_odul', m => { if (gecerliMi()) ihaleOdulGeldi?.(m); });
      r.onMessage('pazar_durum', m => { if (gecerliMi()) pazarDurumGeldi?.(m); });
      for (const tip of ['pazar_al_sonuc', 'pazar_sat_sonuc']) r.onMessage(tip, m => { if (gecerliMi()) pazarSonucGeldi?.(m); });
      r.onMessage('sohbet', m => { if (gecerliMi()) sohbetGeldi?.(m); });
      r.onMessage('sohbet_gecmis', m => { if (gecerliMi()) sohbetGecmisGeldi?.(m); });
      r.onMessage('sohbet_cevrimici', m => { if (gecerliMi()) sohbetCevrimiciGeldi?.(m); });
      r.onMessage('sohbet_uyari', m => { if (gecerliMi()) sohbetUyariGeldi?.(m); });
      r.onMessage('geri_bildirim_ok', m => { if (gecerliMi()) geriBildirimOkGeldi?.(m); });
      r.onMessage('geri_bildirim_hata', m => { if (gecerliMi()) geriBildirimHataGeldi?.(m); });
      r.onMessage('ozellik_durum', m => { if (gecerliMi()) ozellikDurumGeldi?.(m); });
      r.onMessage('npc_dogdu', m => { if (gecerliMi()) npcDogduGeldi?.(m); });
      r.onMessage('npc_daldi', m => { if (gecerliMi()) npcDaldiGeldi?.(m); });
      r.onMessage('npc_terfi', m => { if (gecerliMi()) npcTerfiGeldi?.(m); });
      r.onMessage('npc_seslen', m => { if (gecerliMi()) npcSeslenGeldi?.(m); });
      r.onMessage('nam_guncelle', m => { if (gecerliMi()) namGuncelleGeldi?.(m); });
      r.onMessage('nam_duyuru', m => { if (gecerliMi()) namDuyuruGeldi?.(m); });
      r.onMessage('canli_guncelle', m => { if (gecerliMi()) canliGuncelleGeldi?.(m); });
      r.onMessage('kuzey_olay', m => { if (gecerliMi()) kuzeyOlayGeldi?.(m); });
      r.onMessage('rutbe_goster', m => { if (gecerliMi()) rutbeGosterGeldi?.(m); });
      r.onMessage('kervan_muhafiz_davet', m => { if (gecerliMi()) kervanMuhafizDavetGeldi?.(m); });
      r.onMessage('kervan_muhafiz_cevap', m => { if (gecerliMi()) kervanMuhafizCevapGeldi?.(m); });
      r.onMessage('kervan_muhafiz_basladi', m => { if (gecerliMi()) kervanMuhafizBasladiGeldi?.(m); });
      r.onMessage('kervan_muhafiz_durum', m => { if (gecerliMi()) kervanMuhafizDurumGeldi?.(m); });
      r.onMessage('kervan_muhafiz_odul', m => { if (gecerliMi()) kervanMuhafizOdulGeldi?.(m); });
      r.onMessage('kervan_muhafiz_kayip', m => { if (gecerliMi()) kervanMuhafizKayipGeldi?.(m); });
      r.onMessage('kervan_muhafiz_iade', m => { if (gecerliMi()) kervanMuhafizIadeGeldi?.(m); });

      // Tüm dinleyiciler hazır → sunucudan 0ms başlangıç AOI paketini iste
      r.send('aoi_hazir', {});

      r.onLeave(() => {
        if (!gecerliMi()) return;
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
      if (nesil !== odaNesil) return;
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

  function rotaYolla(x, z, zorla = false, hizC = 1) { // hizC < 1: avda balığa yaklaşırken yavaş seyir
    if (!bagli) return;
    const simdi = performance.now();
    if (!zorla && simdi - sonRotaZaman < 45) return;
    sonRotaZaman = simdi;
    gonder('rota', hizC < 1 ? { x: +x.toFixed(2), z: +z.toFixed(2), h: +hizC.toFixed(2) } : { x: +x.toFixed(2), z: +z.toFixed(2) });
  }

  function rotaDurYolla() {
    if (!bagli) return;
    gonder('rota', { dur: true });
  }

  function haritaDegistir() {
    // Eski odadan gelen TÜM AOI/konum/onLeave paketlerini 0ms'de sustur (eski konuma geri ışınlama ve donmayı önler!)
    odaNesil++;
    const eski = room;
    room = null;
    benimId = null;
    bagli = false;
    baglaniyor = false;
    profiller.clear();
    aoiOyuncuSet.clear();
    aoiNpcSet.clear();
    if (eski) {
      try { eski.removeAllListeners?.(); } catch {}
      try { eski.leave(); } catch {}
    }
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
    otoSaldiriYolla: veri => gonder('oto_saldiri', veri),
    yetenekYolla: tur => gonder('yetenek', { tur }),
    zipkinYolla: veri => gonder('zipkin', veri),
    avYolla: (tip, veri) => gonder(tip, veri),
    bossCagirYolla: () => gonder('boss_cagir', {}),
    kuleTestYolla: (id, yik) => gonder('kule_test', { id, yik }),
    dirilYolla: () => gonder('diril', {}),
    bogulmusTestYolla: () => gonder('bogulmus_test', {}),
    grupDavetYolla: hedefId => gonder('grup_davet', { hedefId }),
    grupUyeDavetYolla: uyeNo => gonder('grup_davet', { uyeNo }),
    grupCevapYolla: (gonderenId, kabul) => gonder('grup_cevap', { gonderenId, kabul: !!kabul }),
    grupAyrilYolla: () => gonder('grup_ayril', {}),
    filoKurYolla: veri => gonder('filo_kur', veri),
    filoDavetYolla: hedefId => gonder('filo_davet', { hedefId }),
    filoCevapYolla: kabul => gonder('filo_cevap', { kabul }),
    filoAyrilYolla: () => gonder('filo_ayril', {}),
    filoCikarYolla: uyeNo => gonder('filo_cikar', { uyeNo }),
    filoRenkYolla: renk => gonder('filo_renk', { renk }),
    filoVergiYolla: oran => gonder('filo_vergi', { oran }),
    filoHazinePayYolla: altin => gonder('filo_hazine_pay', { altin }),
    filoBagisYolla: veri => gonder('filo_bagis', veri),
    filoAdaKuleYolla: (haritaId, sira) => gonder('filo_ada_kule', { haritaId, sira }),
    filoAdaBinaYolla: (haritaId, bina) => gonder('filo_ada_bina', { haritaId, bina }),
    filoGulleAlYolla: () => gonder('filo_gulle_al', {}),
    filoSevkiyatBaslatYolla: () => gonder('filo_sevkiyat_baslat', {}),
    filoSevkiyatAlYolla: () => gonder('filo_sevkiyat_al', {}),
    filoKacakciHazineYolla: malId => gonder('filo_kacakci_hazine', { malId }),
    filoDiplomasiYolla: (islem, hedefFiloId) => gonder('filo_diplomasi', { islem, hedefFiloId }),
    filoAdaTerkYolla: haritaId => gonder('filo_ada_terk', { haritaId }),
    filoLoncaPrimYolla: (tur, brutAltin, haritaId) => gonder('filo_lonca_prim', { tur, brutAltin, haritaId }),
    filoKesintiYolla: (haritaId, oran) => gonder('filo_kesinti', { haritaId, oran }),
    filoKesintiPayYolla: (para, fiyat) => gonder('filo_kesinti_pay', { para, fiyat }),
    filoGunlukGorevYolla: () => gonder('filo_gunluk_gorev', {}),
    filoDefterIste: () => gonder('filo_defter_iste', {}),
    filoListeIste: () => gonder('filo_liste_iste', {}),
    filoBasvurYolla: (filoId, not) => gonder('filo_basvur', { filoId, not }),
    filoBasvuruCevapYolla: (adayNo, kabul) => gonder('filo_basvuru_cevap', { adayNo, kabul: !!kabul }),
    filoSubayYolla: (uyeNo, subay) => gonder('filo_subay', { uyeNo, subay: !!subay }),
    filoDuyuruYolla: metin => gonder('filo_duyuru', { metin }),
    filoIsaretYolla: tip => gonder('filo_isaret', { tip }),
    sohbetYolla: metin => gonder('sohbet', { metin }),
    geriBildirimYolla: metin => gonder('geri_bildirim', { metin }),
    rutbeGosterYolla: rutbeSv => gonder('rutbe_goster', { rutbeSv }),
    filoAdaHaracYolla: (filoId, miktar, haritaId) => gonder('filo_ada_harac', { filoId, miktar, haritaId }),
    ihaleIsteYolla: () => gonder('ihale_iste', {}),
    ihaleTeklifYolla: (urunId, tutar) => gonder('ihale_teklif', { urunId, tutar }),
    pazarIsteYolla: tam => gonder('pazar_iste', { tam }),
    pazarAlYolla: veri => gonder('pazar_al', veri),
    pazarSatYolla: veri => gonder('pazar_sat', veri),
    kervanMuhafizDavetYolla: veri => gonder('kervan_muhafiz_davet', veri),
    kervanMuhafizDavetIptalYolla: hedefId => gonder('kervan_muhafiz_davet_iptal', { hedefId }),
    kervanMuhafizCevapYolla: (tuccarId, kabul) => gonder('kervan_muhafiz_cevap', { tuccarId, kabul: !!kabul }),
    kervanSozlesmeBaslatYolla: veri => gonder('kervan_sozlesme_baslat', veri),
    kervanTeslimYolla: veri => gonder('kervan_teslim_bildir', veri),
    kervanIptalYolla: veri => gonder('kervan_iptal_bildir', veri),
    kervanBattiYolla: veri => gonder('kervan_batti_bildir', veri)
  };
}
