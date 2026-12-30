// Pirates of Goktuga — Kan Davası (Nemesis / Öç Sistemi · Tek Kaynak Saf JS)
// Seni batıran veya kervanını yağmalayan kaptanları kalıcı kimliğiyle (uyeNo / ad) izler;
// denizde karşılaşıldığında Öç İşaretini yakar ve öç alındığında istatistik + onur ödülü üretir.

import { FILO_ADALARI } from './haritaCanlilik.js';

export const KAN_DAVASI_MAX_KAYIT = 40;
export const OC_SOGUMA_MS = 30 * 60 * 1000; // Aynı rakipten öç ödülü 30 dakikada en fazla 1 kez alınır (sömürü engeli)
export const OC_ODUL_ALTIN = 400;
export const OC_ODUL_INCI = 6;
export const OC_ODUL_XP = 140;
export const OC_ODUL_SIKKE = 1;

export function kanDavasiVarsayilan() {
  return {
    toplamAlinanOc: 0,
    toplamBatirilma: 0,
    kayitlar: []
  };
}

export function kanDavasiKimlikUret(uyeNo = '', ad = '') {
  const temizNo = String(uyeNo || '').trim().toLowerCase();
  if (/^[0-9a-f]{16}$/.test(temizNo)) return `u:${temizNo}`;
  const temizAd = String(ad || '').trim().toLocaleLowerCase('tr-TR').slice(0, 24);
  return temizAd ? `a:${temizAd}` : '';
}

export function kanDavasiSebepBelirle({ haritaId = 'map3', kurbanKargoDolu = 0, x = 0, z = 0 } = {}) {
  if ((Number(kurbanKargoDolu) || 0) > 0) return 'kervan';
  for (const ada of FILO_ADALARI) {
    if (ada.harita === haritaId && Math.hypot((Number(x) || 0) - ada.x, (Number(z) || 0) - ada.z) <= (ada.r || 56) + 48) {
      return 'ada';
    }
  }
  return 'acik_deniz';
}

export function kanDavasiSebepEtiket(sebep = 'acik_deniz') {
  if (sebep === 'kervan') return '📦 Kervan Yağması';
  if (sebep === 'ada') return '🏰 Ada Savaşı';
  return '⚔ Açık Deniz';
}

export function kanDavasiTemizle(ham) {
  const v = kanDavasiVarsayilan();
  if (!ham || typeof ham !== 'object') return v;
  v.toplamAlinanOc = Math.max(0, Math.floor(Number(ham.toplamAlinanOc) || 0));
  v.toplamBatirilma = Math.max(0, Math.floor(Number(ham.toplamBatirilma) || 0));
  if (Array.isArray(ham.kayitlar)) {
    const gorulen = new Set();
    for (const k of ham.kayitlar) {
      if (!k || typeof k !== 'object') continue;
      const ad = String(k.ad || 'Kaptan').trim().slice(0, 20) || 'Kaptan';
      const uyeNo = /^[0-9a-f]{16}$/.test(String(k.uyeNo || '')) ? String(k.uyeNo) : '';
      const kimlik = String(k.kimlik || kanDavasiKimlikUret(uyeNo, ad));
      if (!kimlik || gorulen.has(kimlik)) continue;
      gorulen.add(kimlik);
      v.kayitlar.push({
        kimlik,
        uyeNo,
        ad,
        seviye: Math.max(1, Math.min(15, Math.floor(Number(k.seviye) || 1))),
        rutbeSv: Math.max(1, Math.min(15, Math.floor(Number(k.rutbeSv) || Number(k.seviye) || 1))),
        filoKisaltma: String(k.filoKisaltma || '').trim().slice(0, 4),
        sonHarita: String(k.sonHarita || 'map3').slice(0, 24),
        sonSebep: k.sonSebep === 'kervan' || k.sonSebep === 'ada' ? k.sonSebep : 'acik_deniz',
        beniBatirdi: Math.max(1, Math.floor(Number(k.beniBatirdi) || 1)),
        benBatirdim: Math.max(0, Math.floor(Number(k.benBatirdim) || 0)),
        ocBekliyor: !!k.ocBekliyor,
        sonTarihMs: Math.max(0, Math.floor(Number(k.sonTarihMs) || Date.now())),
        sonOcOdulMs: Math.max(0, Math.floor(Number(k.sonOcOdulMs) || 0))
      });
      if (v.kayitlar.length >= KAN_DAVASI_MAX_KAYIT) break;
    }
  }
  return v;
}

function kayitBul(kayitlar, uyeNo, ad) {
  const temizNo = /^[0-9a-f]{16}$/.test(String(uyeNo || '').trim().toLowerCase()) ? String(uyeNo).trim().toLowerCase() : '';
  const kucukAd = String(ad || '').trim().toLocaleLowerCase('tr-TR');
  if (temizNo) {
    const noIle = kayitlar.find(k => k.uyeNo === temizNo || k.kimlik === `u:${temizNo}`);
    if (noIle) return noIle;
  }
  if (kucukAd) {
    return kayitlar.find(k => k.ad.toLocaleLowerCase('tr-TR') === kucukAd) || null;
  }
  return null;
}

// Rakip kaptan beni batırdığında (veya refakat ettiğim kervanı batırdığında) çağrılır
export function kanDavasiBatirildimKaydet(veri, {
  uyeNo = '',
  ad = 'Kaptan',
  seviye = 1,
  rutbeSv = 1,
  filoKisaltma = '',
  haritaId = 'map3',
  sebep = 'acik_deniz',
  simdiMs = Date.now()
} = {}) {
  const kd = veri || kanDavasiVarsayilan();
  const temizAd = String(ad || '').trim().slice(0, 20);
  if (!temizAd) return null;
  const temizNo = /^[0-9a-f]{16}$/.test(String(uyeNo || '').trim().toLowerCase()) ? String(uyeNo).trim().toLowerCase() : '';
  let mevcut = kayitBul(kd.kayitlar, temizNo, temizAd);
  kd.toplamBatirilma = Math.max(0, (kd.toplamBatirilma || 0) + 1);

  if (mevcut) {
    if (temizNo && !mevcut.uyeNo) {
      mevcut.uyeNo = temizNo;
      mevcut.kimlik = `u:${temizNo}`;
    }
    mevcut.ad = temizAd;
    mevcut.seviye = Math.max(1, Math.min(15, Math.floor(Number(seviye) || mevcut.seviye || 1)));
    mevcut.rutbeSv = Math.max(1, Math.min(15, Math.floor(Number(rutbeSv) || mevcut.rutbeSv || mevcut.seviye)));
    if (filoKisaltma !== undefined) mevcut.filoKisaltma = String(filoKisaltma || '').trim().slice(0, 4);
    mevcut.sonHarita = String(haritaId || mevcut.sonHarita || 'map3');
    mevcut.sonSebep = sebep === 'kervan' || sebep === 'ada' ? sebep : 'acik_deniz';
    mevcut.beniBatirdi = (mevcut.beniBatirdi || 0) + 1;
    mevcut.ocBekliyor = true;
    mevcut.sonTarihMs = simdiMs;
    kd.kayitlar = [mevcut, ...kd.kayitlar.filter(x => x !== mevcut)].slice(0, KAN_DAVASI_MAX_KAYIT);
    return mevcut;
  }

  const yeni = {
    kimlik: kanDavasiKimlikUret(temizNo, temizAd),
    uyeNo: temizNo,
    ad: temizAd,
    seviye: Math.max(1, Math.min(15, Math.floor(Number(seviye) || 1))),
    rutbeSv: Math.max(1, Math.min(15, Math.floor(Number(rutbeSv) || Number(seviye) || 1))),
    filoKisaltma: String(filoKisaltma || '').trim().slice(0, 4),
    sonHarita: String(haritaId || 'map3'),
    sonSebep: sebep === 'kervan' || sebep === 'ada' ? sebep : 'acik_deniz',
    beniBatirdi: 1,
    benBatirdim: 0,
    ocBekliyor: true,
    sonTarihMs: simdiMs,
    sonOcOdulMs: 0
  };
  kd.kayitlar = [yeni, ...(kd.kayitlar || [])].slice(0, KAN_DAVASI_MAX_KAYIT);
  return yeni;
}

// Ben bir rakibi batırdığımda çağrılır; listede varsa skor güncellenir, öç bekliyorsa öç kapatılır
export function kanDavasiZaferKaydet(veri, {
  uyeNo = '',
  ad = '',
  seviye = 1,
  rutbeSv = 1,
  filoKisaltma = '',
  haritaId = 'map3',
  simdiMs = Date.now()
} = {}) {
  const kd = veri || kanDavasiVarsayilan();
  const mevcut = kayitBul(kd.kayitlar || [], uyeNo, ad);
  if (!mevcut) return { kayitVar: false, ocAlindi: false, odulHakki: false, kayit: null };

  const temizNo = /^[0-9a-f]{16}$/.test(String(uyeNo || '').trim().toLowerCase()) ? String(uyeNo).trim().toLowerCase() : '';
  if (temizNo && !mevcut.uyeNo) {
    mevcut.uyeNo = temizNo;
    mevcut.kimlik = `u:${temizNo}`;
  }
  if (ad) mevcut.ad = String(ad).trim().slice(0, 20) || mevcut.ad;
  if (seviye) mevcut.seviye = Math.max(1, Math.min(15, Math.floor(Number(seviye) || mevcut.seviye)));
  if (rutbeSv) mevcut.rutbeSv = Math.max(1, Math.min(15, Math.floor(Number(rutbeSv) || mevcut.rutbeSv)));
  if (filoKisaltma !== undefined) mevcut.filoKisaltma = String(filoKisaltma || '').trim().slice(0, 4);
  if (haritaId) mevcut.sonHarita = String(haritaId);

  mevcut.benBatirdim = (mevcut.benBatirdim || 0) + 1;
  mevcut.sonTarihMs = simdiMs;

  let ocAlindi = false;
  let odulHakki = false;
  if (mevcut.ocBekliyor) {
    mevcut.ocBekliyor = false;
    ocAlindi = true;
    kd.toplamAlinanOc = Math.max(0, (kd.toplamAlinanOc || 0) + 1);
    if (!mevcut.sonOcOdulMs || simdiMs - mevcut.sonOcOdulMs >= OC_SOGUMA_MS) {
      odulHakki = true;
      mevcut.sonOcOdulMs = simdiMs;
    }
  }
  kd.kayitlar = [mevcut, ...kd.kayitlar.filter(x => x !== mevcut)];
  return { kayitVar: true, ocAlindi, odulHakki, kayit: mevcut };
}

export function kanDavasiAcikHedefMi(veri, { uyeNo = '', ad = '' } = {}) {
  if (!veri?.kayitlar?.length) return false;
  const k = kayitBul(veri.kayitlar, uyeNo, ad);
  return !!(k && k.ocBekliyor);
}

export function kanDavasiAcikUyeNolar(veri) {
  if (!veri?.kayitlar?.length) return [];
  const liste = [];
  for (const k of veri.kayitlar) {
    if (k.ocBekliyor && k.uyeNo && /^[0-9a-f]{16}$/.test(k.uyeNo)) {
      liste.push(k.uyeNo);
      if (liste.length >= KAN_DAVASI_MAX_KAYIT) break;
    }
  }
  return liste;
}

export function kanDavasiOzetHesapla(veri) {
  const kd = veri || kanDavasiVarsayilan();
  const kayitlar = Array.isArray(kd.kayitlar) ? kd.kayitlar : [];
  const acikKanDavasi = kayitlar.filter(k => k.ocBekliyor).length;
  let ezeli = null;
  for (const k of kayitlar) {
    if (!ezeli || (k.beniBatirdi || 0) > (ezeli.beniBatirdi || 0)) ezeli = k;
  }
  return {
    acikKanDavasi,
    alinanOc: kd.toplamAlinanOc || 0,
    toplamBatirilma: kd.toplamBatirilma || 0,
    ezeliRakip: ezeli ? `${ezeli.ad} (${ezeli.beniBatirdi}×)` : '—'
  };
}
