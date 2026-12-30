// Pirates of Goktuga — Seyir Defteri (Gemi Gövdesi Bazlı Çentik Sayacı, Sıfır Yüklü Başarımlar & Kaptan Günlüğü)
// Performans kuralı: Hiçbir kare döngüsünde (tick / rAF) çalışmaz; yalnız olay gerçekleştiğinde tek sayaç ve eşik güncellenir.

export const SEYIR_GUNLUK_MAX = 25;

export const SEYIR_KATEGORILER = [
  { id: 'tumu',    ad: 'Tümü',                  ikon: '📖' },
  { id: 'savas',   ad: 'Deniz Savaşı',          ikon: '⚔️' },
  { id: 'ticaret', ad: 'Ticaret & Muhafızlık',  ikon: '⚖️' },
  { id: 'pvp',     ad: 'PvP & Kan Davası',      ikon: '🩸' },
  { id: 'kesif',   ad: 'Keşif & Armatörlük',    ikon: '🧭' },
  { id: 'filo',    ad: 'Filo & Egemenlik',      ikon: '🏰' }
];

// Her başarım açıldığında Şeref (Rütbe Puanı), açılabilir Unvan ve ölçülü Altın/İnci verir
export const SEYIR_BASARIMLARI = [
  // 1) Deniz Savaşı
  { id: 'sv_barut',      kat: 'savas',   ad: 'Barut Kokusu',            aciklama: 'Açık denizde toplam 25 düşman gemisi batır.',                       alan: 'toplamNpc',       hedef: 25,  seref: 120, altin: 1500, inci: 0,  unvan: 'Barut Kokan' },
  { id: 'sv_avci',       kat: 'savas',   ad: 'Açık Deniz Avcısı',       aciklama: 'Açık denizde toplam 150 düşman gemisi batır.',                      alan: 'toplamNpc',       hedef: 150, seref: 320, altin: 5000, inci: 25, unvan: 'Deniz Kurdu' },
  { id: 'sv_sancak',     kat: 'savas',   ad: 'Sancak Kıran',            aciklama: 'Hanedan Sancak Gemilerini veya Deniz Bosslarını 5 kez batır.',      alan: 'toplamSancak',    hedef: 5,   seref: 460, altin: 8000, inci: 45, unvan: 'Sancak Kıran' },

  // 2) Ticaret & Muhafızlık
  { id: 'tc_ilk_kervan', kat: 'ticaret', ad: 'İpek ve Baharat',         aciklama: '5 ticaret kervanını hedef limana sağ salim teslim et.',             alan: 'toplamKervan',    hedef: 5,   seref: 180, altin: 2500, inci: 10, unvan: 'Kervan Kaptanı' },
  { id: 'tc_kalkan',     kat: 'ticaret', ad: 'Kervanların Kalkanı',     aciklama: 'Muhafız olarak 5 dost kervanını koruyup limana ulaştır.',           alan: 'toplamRefakat',   hedef: 5,   seref: 380, altin: 6000, inci: 35, unvan: 'Kervanların Kalkanı' },
  { id: 'tc_fedakar',    kat: 'ticaret', ad: 'Fedakâr Muhafız',         aciklama: 'Kervanı korurken kendi gemin batsa da kervanın varmasını sağla.',   alan: 'fedakarRefakat',  hedef: 1,   seref: 500, altin: 4000, inci: 50, unvan: 'Fedakâr Muhafız' },

  // 3) PvP & Kan Davası
  { id: 'pv_ilk_oc',     kat: 'pvp',     ad: 'Kan Borcu Kalmaz',        aciklama: 'Kan Davası defterindeki bir rakipten ilk öcünü al.',                alan: 'toplamOc',        hedef: 1,   seref: 220, altin: 3000, inci: 15, unvan: 'Öç Alan' },
  { id: 'pv_hesap',      kat: 'pvp',     ad: 'Kızıl Defter',            aciklama: 'Kan Davası defterinden toplam 5 kez kan borcu tahsil et.',          alan: 'toplamOc',        hedef: 5,   seref: 480, altin: 7500, inci: 60, unvan: 'Kan Borcu Bırakmayan' },
  { id: 'pv_cellat',     kat: 'pvp',     ad: 'Fırtına Celladı',         aciklama: 'Batmadan tek seferde 5 rakip kaptanlık PvP serisine ulaş.',         alan: 'enUzunPvpSeri',   hedef: 5,   seref: 520, altin: 9000, inci: 75, unvan: 'Fırtına Celladı' },

  // 4) Keşif & Armatörlük
  { id: 'ks_ufuk',       kat: 'kesif',   ad: 'Yedi İklim',              aciklama: 'Dünya haritasında 5 farklı denizin kilidini aç.',                   alan: 'acikHaritaSayi',  hedef: 5,   seref: 240, altin: 4000, inci: 20, unvan: 'Ufuk Aşan' },
  { id: 'ks_onbes',      kat: 'kesif',   ad: 'On Beş Denizin Hakimi',   aciklama: 'Dünya haritasında 12 farklı denizin kilidini aç.',                  alan: 'acikHaritaSayi',  hedef: 12,  seref: 600, altin: 12000, inci: 95, unvan: 'On Beş Deniz Gezgini' },
  { id: 'ks_armator',    kat: 'kesif',   ad: 'Büyük Tersane',           aciklama: 'Filonda 3 farklı gemi gövdesine sahip ol.',                         alan: 'sahipGemiSayi',   hedef: 3,   seref: 260, altin: 3500, inci: 30, unvan: 'Armatör' },

  // 5) Filo & Egemenlik
  { id: 'fl_sancak',     kat: 'filo',    ad: 'Sancak Altında',          aciklama: 'Bir filoya katıl ya da kendi filonu kur.',                          alan: 'filoluMu',        hedef: 1,   seref: 150, altin: 2000, inci: 0,  unvan: 'Filo Neferi' },
  { id: 'fl_ada',        kat: 'filo',    ad: 'Kale Muhafızı',           aciklama: 'Filonla bir ada savun veya ada kuşatması zaferi kazan.',            alan: 'toplamAda',       hedef: 1,   seref: 420, altin: 6500, inci: 50, unvan: 'Kale Muhafızı' },
  { id: 'fl_efsane_gemi',kat: 'filo',    ad: 'Emektar Gövde',           aciklama: 'Tek bir gemi gövdesiyle toplam 100 gemi batır.',                    alan: 'tekGemiMaxBatirma', hedef: 100, seref: 400, altin: 7000, inci: 40, unvan: 'Sancak Efsanesi' }
];

export function gemiSicilBos(simdiMs = Date.now()) {
  return {
    npcBatirilan: 0,
    pvpBatirilan: 0,
    sancakBatirilan: 0,
    kervanTamam: 0,
    kervanRefakat: 0,
    adaSavunma: 0,
    alinanOc: 0,
    enUzunSeri: 0,
    toplamHasar: 0,
    ilkSeferMs: simdiMs
  };
}

export function seyirVarsayilan() {
  return {
    gemiSicil: {},
    acilanBasarimlar: [], // açılmış başarım id listesi
    acilanUnvanlar: [],   // kazanılmış unvan listesi
    seciliUnvan: '',
    fedakarRefakat: 0,
    toplamAda: 0,
    toplamSeref: 0,
    gunluk: []
  };
}

export function seyirTemizle(ham) {
  const v = seyirVarsayilan();
  if (!ham || typeof ham !== 'object') return v;
  if (ham.gemiSicil && typeof ham.gemiSicil === 'object') {
    for (const [gid, s] of Object.entries(ham.gemiSicil)) {
      if (!gid || !s || typeof s !== 'object') continue;
      v.gemiSicil[gid] = {
        npcBatirilan: Math.max(0, Math.floor(Number(s.npcBatirilan) || 0)),
        pvpBatirilan: Math.max(0, Math.floor(Number(s.pvpBatirilan) || 0)),
        sancakBatirilan: Math.max(0, Math.floor(Number(s.sancakBatirilan) || 0)),
        kervanTamam: Math.max(0, Math.floor(Number(s.kervanTamam) || 0)),
        kervanRefakat: Math.max(0, Math.floor(Number(s.kervanRefakat) || 0)),
        adaSavunma: Math.max(0, Math.floor(Number(s.adaSavunma) || 0)),
        alinanOc: Math.max(0, Math.floor(Number(s.alinanOc) || 0)),
        enUzunSeri: Math.max(0, Math.floor(Number(s.enUzunSeri) || 0)),
        toplamHasar: Math.max(0, Math.floor(Number(s.toplamHasar) || 0)),
        ilkSeferMs: Math.max(0, Math.floor(Number(s.ilkSeferMs) || Date.now()))
      };
    }
  }
  const gecerliIds = new Set(SEYIR_BASARIMLARI.map(b => b.id));
  if (Array.isArray(ham.acilanBasarimlar)) {
    v.acilanBasarimlar = [...new Set(ham.acilanBasarimlar.filter(id => gecerliIds.has(id)))];
  }
  const kazanilanUnvanSet = new Set();
  for (const id of v.acilanBasarimlar) {
    const b = SEYIR_BASARIMLARI.find(x => x.id === id);
    if (b?.unvan) kazanilanUnvanSet.add(b.unvan);
  }
  if (Array.isArray(ham.acilanUnvanlar)) {
    for (const u of ham.acilanUnvanlar) if (typeof u === 'string' && u.trim()) kazanilanUnvanSet.add(u.trim().slice(0, 32));
  }
  v.acilanUnvanlar = [...kazanilanUnvanSet];
  v.seciliUnvan = typeof ham.seciliUnvan === 'string' && kazanilanUnvanSet.has(ham.seciliUnvan) ? ham.seciliUnvan : '';
  v.fedakarRefakat = Math.max(0, Math.floor(Number(ham.fedakarRefakat) || 0));
  v.toplamAda = Math.max(0, Math.floor(Number(ham.toplamAda) || 0));
  v.toplamSeref = SEYIR_BASARIMLARI.filter(b => v.acilanBasarimlar.includes(b.id)).reduce((t, b) => t + b.seref, 0);
  if (Array.isArray(ham.gunluk)) {
    v.gunluk = ham.gunluk
      .filter(g => g && typeof g.metin === 'string' && g.metin.trim())
      .slice(0, SEYIR_GUNLUK_MAX)
      .map(g => ({
        t: Math.max(0, Math.floor(Number(g.t) || Date.now())),
        harita: String(g.harita || 'map3').slice(0, 24),
        ikon: String(g.ikon || '⚓').slice(0, 6),
        metin: String(g.metin).trim().slice(0, 140)
      }));
  }
  return v;
}

export function seyirGemiSicilAl(seyir, gemiModelId = 'korvet', profilVeri = null) {
  const id = String(gemiModelId || 'korvet');
  if (!seyir.gemiSicil[id]) {
    seyir.gemiSicil[id] = gemiSicilBos();
    // Eski kayıt uyumu: oyuncunun aktif gemisi ilk kez sicile açılıyorsa mevcut genel batırma geçmişi kaybolmasın
    if (profilVeri && Object.keys(seyir.gemiSicil).length === 1 && profilVeri.gemiModeli === id) {
      const topBat = Math.max(0, Math.floor(Number(profilVeri.batirilan) || 0));
      const pvpBat = Math.max(0, Math.floor(Number(profilVeri.pvpBatirilan) || 0));
      seyir.gemiSicil[id].npcBatirilan = Math.max(0, topBat - pvpBat);
      seyir.gemiSicil[id].pvpBatirilan = pvpBat;
      seyir.gemiSicil[id].kervanTamam = Math.max(0, Math.floor(Number(profilVeri.ticaret?.tamamlanan) || 0));
      seyir.gemiSicil[id].enUzunSeri = Math.max(0, Math.floor(Number(profilVeri.enIyiPvpSeri) || 0));
    }
  }
  return seyir.gemiSicil[id];
}

export function seyirGemiToplamBatirma(sicil) {
  if (!sicil) return 0;
  return (sicil.npcBatirilan || 0) + (sicil.pvpBatirilan || 0);
}

// Kullanıcının istediği vurucu çentik cümlesi: "Bu gövdeyle 184 gemi batırdın · 14 kervan kurtardın · 2 ada savundun"
export function seyirGemiOzetMetni(sicil) {
  const s = sicil || gemiSicilBos();
  const gemi = seyirGemiToplamBatirma(s);
  const kervan = (s.kervanRefakat || 0) + (s.kervanTamam || 0);
  const ada = s.adaSavunma || 0;
  return `Bu gövdeyle ${gemi.toLocaleString('tr-TR')} gemi batırdın · ${kervan.toLocaleString('tr-TR')} kervan kurtardın · ${ada.toLocaleString('tr-TR')} ada savundun`;
}

export function seyirGunlukEkle(seyir, { harita = 'map3', ikon = '⚓', metin = '', simdiMs = Date.now() } = {}) {
  const temiz = String(metin || '').trim();
  if (!temiz) return;
  if (!Array.isArray(seyir.gunluk)) seyir.gunluk = [];
  seyir.gunluk.unshift({
    t: simdiMs,
    harita: String(harita || 'map3').slice(0, 24),
    ikon: String(ikon || '⚓').slice(0, 6),
    metin: temiz.slice(0, 140)
  });
  if (seyir.gunluk.length > SEYIR_GUNLUK_MAX) seyir.gunluk.length = SEYIR_GUNLUK_MAX;
}

// Başarımların anlık ilerleme sayaçlarını profil + seyir verisinden tek seferde çıkarır
export function seyirIlerlemeHaritasi(profilVeri = {}) {
  const sd = profilVeri.seyirDefteri || seyirVarsayilan();
  const siciller = Object.values(sd.gemiSicil || {});
  const sicilNpc = siciller.reduce((t, s) => t + (s.npcBatirilan || 0), 0);
  const sicilSancak = siciller.reduce((t, s) => t + (s.sancakBatirilan || 0), 0);
  const sicilRefakat = siciller.reduce((t, s) => t + (s.kervanRefakat || 0), 0);
  const sicilAda = siciller.reduce((t, s) => t + (s.adaSavunma || 0), 0);
  const tekGemiMaxBatirma = siciller.reduce((m, s) => Math.max(m, seyirGemiToplamBatirma(s)), 0);

  const genelNpc = Math.max(0, (Number(profilVeri.batirilan) || 0) - (Number(profilVeri.pvpBatirilan) || 0));
  const sahipAdaSayi = Object.values(profilVeri.filoAdalari || {}).filter(
    a => a?.sahipFiloId && profilVeri.filoKopya?.id && a.sahipFiloId === profilVeri.filoKopya.id
  ).length;

  return {
    toplamNpc: Math.max(sicilNpc, genelNpc),
    toplamSancak: sicilSancak,
    toplamKervan: Math.max(0, Math.floor(Number(profilVeri.ticaret?.tamamlanan) || 0)),
    toplamRefakat: Math.max(sicilRefakat, Math.floor(Number(profilVeri.ticaret?.kurtarilanKervan) || 0)),
    fedakarRefakat: Math.max(0, Math.floor(Number(sd.fedakarRefakat) || 0)),
    toplamOc: Math.max(0, Math.floor(Number(profilVeri.kanDavasi?.toplamAlinanOc) || 0)),
    enUzunPvpSeri: Math.max(0, Math.floor(Number(profilVeri.enIyiPvpSeri) || 0)),
    acikHaritaSayi: Array.isArray(profilVeri.haritaAcilis?.acik) ? profilVeri.haritaAcilis.acik.length : 1,
    sahipGemiSayi: Array.isArray(profilVeri.sahipGemiler) ? profilVeri.sahipGemiler.length : 1,
    filoluMu: profilVeri.filoKopya?.id ? 1 : 0,
    toplamAda: Math.max(sicilAda, Number(sd.toplamAda) || 0, sahipAdaSayi),
    tekGemiMaxBatirma: Math.max(tekGemiMaxBatirma, genelNpc + (Number(profilVeri.pvpBatirilan) || 0))
  };
}

// Yalnız olay anında çağrılır; yeni açılan başarımların listesini döner
export function seyirBasarimKontrol(profilVeri, { harita = 'map3', simdiMs = Date.now() } = {}) {
  if (!profilVeri) return [];
  if (!profilVeri.seyirDefteri) profilVeri.seyirDefteri = seyirVarsayilan();
  const sd = profilVeri.seyirDefteri;
  const sayaclar = seyirIlerlemeHaritasi(profilVeri);
  const acikSet = new Set(sd.acilanBasarimlar || []);
  const unvanSet = new Set(sd.acilanUnvanlar || []);
  const yeniAcilanlar = [];

  for (const b of SEYIR_BASARIMLARI) {
    if (acikSet.has(b.id)) continue;
    const deger = sayaclar[b.alan] || 0;
    if (deger >= b.hedef) {
      acikSet.add(b.id);
      if (b.unvan) {
        unvanSet.add(b.unvan);
        if (!sd.seciliUnvan) sd.seciliUnvan = b.unvan;
      }
      yeniAcilanlar.push(b);
      seyirGunlukEkle(sd, {
        harita,
        ikon: '🏆',
        metin: `"${b.ad}" başarımı mühürlendi! (+${b.seref} Şeref${b.unvan ? ` · Unvan: ${b.unvan}` : ''})`,
        simdiMs
      });
    }
  }

  if (yeniAcilanlar.length) {
    sd.acilanBasarimlar = [...acikSet];
    sd.acilanUnvanlar = [...unvanSet];
    sd.toplamSeref = SEYIR_BASARIMLARI.filter(b => acikSet.has(b.id)).reduce((t, b) => t + b.seref, 0);
  }
  return yeniAcilanlar;
}
