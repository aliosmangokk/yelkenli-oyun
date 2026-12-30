// Kaptan Kart Sistemi — Ana Oyuna Bağlama Köprüsü
// Başlangıç Çekilişi, Kaptan Geliştirme (9×6 + 3 Mühür) ve Kara Bakır Kazanı pencerelerini yönetir;
// Gemim → Gemi Profili sekmesini de aynı profil.veri.kartSistemi kaydıyla canlı çizer.

import './tema.css';
import { temaUygula } from './varliklar.js';
import { baslangicCiz, gemiProfiliCiz, kaptanGelistirmeCiz, kazanCiz } from './arayuz.js';
import { seyirDefteriCiz } from '../seyirDefteriPanel.js';
import { GEMI_MODELLERI, topUret } from '../../../shared/ekipman.js';
import { baslangicCekilisi, KAPTAN_MUHUR_YUVA, KAPTAN_ASAMALARI } from '../../../shared/kaptanKartlari.js';
import { SISE_BY_ID, MAX_MUHURLU_SISE, siseKazandaErit } from '../../../shared/haritaCanlilik.js';
import { paraMetinHTML } from '../paraIkon.js';

export function kartSistemiVarsayilan() {
  return {
    kartlar: ['barut_kokusu', 'hafif_govde', 'saglam_kaburga'], // Gemim → Gemi Profili için başlangıç taşları
    gemiYuvalari: {
      korvet: [null, null, null, null],
      kalyon: [null, null, null, null],
      elit: [null, null, null, null],
      koleksiyon: [null, null, null, null]
    },
    kaptanDagilimi: Array(KAPTAN_ASAMALARI.length).fill(0),
    kaptanMuhurler: Array(KAPTAN_MUHUR_YUVA).fill(null),
    baslangicTamam: false,
    baslangicUcretsiz: true,
    baslangicKartlar: [],
    kazanAnahtar: 3,
    kazanSayac: 0,
    kazanGecmis: []
  };
}

export function kartSistemiTemizle(ham) {
  const v = kartSistemiVarsayilan();
  if (!ham || typeof ham !== 'object') return v;
  const yuvalar = { ...v.gemiYuvalari };
  if (ham.gemiYuvalari && typeof ham.gemiYuvalari === 'object') {
    for (const k of ['korvet', 'kalyon', 'elit', 'koleksiyon']) {
      if (Array.isArray(ham.gemiYuvalari[k])) {
        const arr = ham.gemiYuvalari[k].slice(0, 4);
        while (arr.length < 4) arr.push(null);
        yuvalar[k] = arr;
      }
    }
  }
  const dag = Array.isArray(ham.kaptanDagilimi) && ham.kaptanDagilimi.length === KAPTAN_ASAMALARI.length
    ? ham.kaptanDagilimi.map(n => Math.max(0, Math.min(6, Number(n) || 0)))
    : v.kaptanDagilimi;
  const muh = Array.isArray(ham.kaptanMuhurler) ? ham.kaptanMuhurler.slice(0, KAPTAN_MUHUR_YUVA) : v.kaptanMuhurler;
  while (muh.length < KAPTAN_MUHUR_YUVA) muh.push(null);
  return {
    kartlar: Array.isArray(ham.kartlar) && ham.kartlar.length ? [...new Set(ham.kartlar)] : v.kartlar,
    gemiYuvalari: yuvalar,
    kaptanDagilimi: dag,
    kaptanMuhurler: muh,
    baslangicTamam: !!ham.baslangicTamam,
    baslangicUcretsiz: typeof ham.baslangicUcretsiz === 'boolean' ? ham.baslangicUcretsiz : true,
    baslangicKartlar: Array.isArray(ham.baslangicKartlar) ? ham.baslangicKartlar : [],
    kazanAnahtar: typeof ham.kazanAnahtar === 'number' ? Math.max(0, ham.kazanAnahtar) : v.kazanAnahtar,
    kazanSayac: typeof ham.kazanSayac === 'number' ? Math.max(0, ham.kazanSayac) : 0,
    kazanGecmis: Array.isArray(ham.kazanGecmis) ? ham.kazanGecmis.slice(0, 30) : []
  };
}

export function aktifGemiSinifiAl(profil) {
  const m = GEMI_MODELLERI.find(x => x.id === (profil?.veri?.gemiModeli || 'korvet')) || GEMI_MODELLERI[0];
  if (!m) return 'korvet';
  if (m.koleksiyon) return 'koleksiyon';
  if (m.anaElit || m.id === 'elit_gemi') return 'elit';
  if (m.id === 'kalyon') return 'kalyon';
  return 'korvet';
}

export function aktifKartPaketiAl(profil) {
  const ks = profil?.veri?.kartSistemi || kartSistemiVarsayilan();
  const sinif = aktifGemiSinifiAl(profil);
  return {
    gemiSinif: sinif,
    gemiYuvalari: ks.gemiYuvalari?.[sinif] || [null, null, null, null],
    kaptanDagilimi: ks.kaptanDagilimi || Array(KAPTAN_ASAMALARI.length).fill(0),
    kaptanMuhurler: ks.kaptanMuhurler || [null, null, null]
  };
}

function yakindaGelecekHTML(baslik, aciklama, onKapat = null) {
  return `<div class="kk-panel" style="max-width:560px;margin:24px auto;padding:28px 26px;text-align:center;border:1px solid rgba(242,207,126,.42);border-radius:10px;background:linear-gradient(180deg,rgba(26,20,14,.96),rgba(13,10,8,.98));box-shadow:0 18px 44px rgba(0,0,0,.65)">
    <div style="display:inline-block;padding:4px 12px;border-radius:999px;border:1px solid #f2cf7e;background:rgba(242,207,126,.14);color:#ffe49a;font:700 11.5px/1.2 -apple-system,sans-serif;letter-spacing:.08em;margin-bottom:12px">⚓ YAKINDA GELECEK</div>
    <h3 style="margin:0 0 10px;color:#fff2cc;font:700 21px/1.25 Georgia,serif">${baslik}</h3>
    <p style="margin:0 auto 18px;max-width:440px;color:#d6c7a9;font:400 14px/1.55 -apple-system,sans-serif">${aciklama}</p>
    ${onKapat ? '<button type="button" class="kk-btn altin" data-r="yakindaKapat" style="min-width:140px">Tamam</button>' : ''}
  </div>`;
}

export function gemiProfilSekmeCiz(kap) {
  if (!kap) return;
  temaUygula();
  kap.classList.add('kk');
  kap.innerHTML = yakindaGelecekHTML(
    'Gemi Kartları & Rün Sistemi',
    'Gemiye takılan 4 yuvalı özel savaş rünleri şu an yeniden dengeleniyor ve çok yakında yeni koşullu özellikleriyle açılacak. Şimdilik hiçbir gemi kartı savaşa etki etmez.'
  );
}

export function kaptanKartModallariKur({
  profil,
  digerPanelleriKapat = () => {},
  onDegisti = () => {},
  onEkonomi = () => {},
  onTopVer = null,
  onMuhurlendi = () => {},
  gemiResimAl = () => '',
  onYeminSec = null,
  onYetenekAc = null,
  ses = null,
  bildir = () => {}
}) {
  temaUygula();
  const arka = document.createElement('div');
  arka.id = 'kk-oyun-modal';
  arka.className = 'kk kk-oyun-modal';
  arka.innerHTML = `<div class="kk-oyun-ic"><div class="kk-oyun-icerik"></div></div>`;
  document.body.appendChild(arka);

  const icerik = arka.querySelector('.kk-oyun-icerik');
  let aktifTur = null; // 'baslangic' | 'kaptan' | 'kazan' | null
  let kazanSekme = 'cekilis'; // 'cekilis' | 'sise'
  let zorunlu = false;

  const kapat = () => {
    if (zorunlu) return;
    aktifTur = null;
    kazanSekme = 'cekilis';
    arka.classList.remove('acik');
    document.getElementById('um-kaptan')?.classList.remove('aktif');
  };
  arka.addEventListener('click', e => { if (e.target === arka) kapat(); });

  function ac(tur, opts = {}) {
    digerPanelleriKapat();
    aktifTur = tur;
    if (tur === 'kazan') kazanSekme = opts.sekme === 'sise' ? 'sise' : 'cekilis';
    zorunlu = !!opts.zorunlu;
    arka.classList.add('acik');
    if (tur === 'kaptan' || tur === 'seyir') document.getElementById('um-kaptan')?.classList.add('aktif');
    ciz(opts);
  }

  function ciz(opts = {}) {
    const ks = profil.veri.kartSistemi || (profil.veri.kartSistemi = kartSistemiVarsayilan());
    const kapatCb = zorunlu ? null : kapat;
    if (aktifTur === 'baslangic') {
      if (!ks.baslangicKartlar?.length) ks.baslangicKartlar = baslangicCekilisi().map(c => c.id);
      const d = { ucretsizHak: ks.baslangicUcretsiz, inci: profil.veri.inci || 0, kartlar: ks.baslangicKartlar };
      baslangicCiz(icerik, d, {
        onKapat: kapatCb,
        durumDegisti: y => {
          const harcanan = Math.max(0, (profil.veri.inci || 0) - y.inci);
          if (harcanan > 0) profil.veri.inci = Math.max(0, (profil.veri.inci || 0) - harcanan);
          ks.baslangicUcretsiz = y.ucretsizHak;
          ks.baslangicKartlar = [...y.kartlar];
          profil.kartSistemiKaydet?.();
          onEkonomi();
        },
        onMuhurle: id => {
          ks.kaptanMuhurler[0] = id;
          ks.baslangicTamam = true;
          profil.kartSistemiKaydet?.();
          zorunlu = false;
          onDegisti();
          onMuhurlendi(id);
          // Efekt + ZINK sesiyle doğrudan Kaptan Geliştirme'ye geç!
          ac('kaptan', { yeniMuhur: true });
        }
      });
      return;
    }
    if (aktifTur === 'kaptan') {
      const m = GEMI_MODELLERI.find(x => x.id === (profil.veri.gemiModeli || 'korvet')) || GEMI_MODELLERI[0];
      const d = {
        seviye: Math.max(1, profil.veri.seviye || 1),
        dagilim: ks.kaptanDagilimi,
        muhurler: ks.kaptanMuhurler,
        ad: profil.veri.ad || 'Kaptan',
        gemiAd: m?.ad || 'Hızlı Korvet',
        gemiSinif: aktifGemiSinifiAl(profil),
        ozellikSlotlari: profil.veri.ozellikSlotlari || [null, null, null],
        aileItibar: profil.veri.aileItibar || { lotus: 0, kizilbas: 0 },
        sicil: {
          nam: profil.veri.korsanNami || 0,
          batirilan: profil.veri.batirilan || 0,
          pvp: profil.veri.pvpBatirilan || 0,
          sikke: profil.veri.kralKatiliSikke || 0
        }
      };
      kaptanGelistirmeCiz(icerik, d, {
        onizleme: false,
        onKapat: kapatCb,
        onYeminSec,
        onYetenekAc: onYetenekAc ? () => { kapat(); onYetenekAc(); } : null,
        onSeyirAc: () => { aktifTur = 'seyir'; ciz(); },
        yeniMuhur: !!opts.yeniMuhur,
        durumDegisti: y => {
          ks.kaptanDagilimi = [...y.dagilim];
          profil.kartSistemiKaydet?.();
          onDegisti();
        }
      });
      return;
    }
    if (aktifTur === 'seyir') {
      seyirDefteriCiz(icerik, {
        profil,
        gemiResimAl,
        ses,
        onKapat: kapatCb,
        onKaptanGec: () => { aktifTur = 'kaptan'; ciz(); },
        onYetenekGec: onYetenekAc ? () => { kapat(); onYetenekAc(); } : null,
        onUnvanSec: yeniUnvan => {
          profil.unvanSec?.(yeniUnvan);
          onDegisti();
        }
      });
      return;
    }
    if (aktifTur === 'kazan') {
      const siseler = Array.isArray(profil.veri.muhurluSiseler) ? profil.veri.muhurluSiseler : [];
      if (kazanSekme === 'cekilis') {
        const d = {
          anahtar: Math.max(0, Number(ks.kazanAnahtar) || 0),
          inci: Math.max(0, Math.floor(Number(profil.veri.inci) || 0)),
          sayac: Math.max(0, Number(ks.kazanSayac) || 0),
          gecmis: Array.isArray(ks.kazanGecmis) ? [...ks.kazanGecmis] : []
        };
        const kazanOdulUygula = o => {
          if (!profil.veri.cephane) profil.veri.cephane = { demir: 0, kar: 0, fici: 0, barut: 0 };
          const adet = Math.max(1, Math.floor(Number(o.miktar) || 1));
          if (o.t === 'inci_top') {
            // Sadece seviyesiz (yükseltilmemiş, 1. Seviye) İnci Top çıkar
            for (let i = 0; i < adet; i++) onTopVer?.(topUret(3, null, Math.random, false, 1));
          } else if (o.t === 'altin_top') {
            for (let i = 0; i < adet; i++) onTopVer?.(topUret(2, null, Math.random, false));
          } else if (o.t === 'demir_top') {
            for (let i = 0; i < adet; i++) onTopVer?.(topUret(1, null, Math.random, false));
          } else if (o.t === 'kar_gulle') {
            profil.veri.cephane.kar = (profil.veri.cephane.kar || 0) + adet;
          } else if (o.t === 'demir_gulle') {
            profil.veri.cephane.demir = (profil.veri.cephane.demir || 0) + adet;
          } else if (o.t === 'barut') {
            profil.veri.cephane.barut = (profil.veri.cephane.barut || 0) + adet;
          } else if (o.t === 'mayin') {
            profil.veri.cephane.fici = (profil.veri.cephane.fici || 0) + adet;
          } else if (o.t === 'altin') {
            profil.altinEkle(adet);
          }
        };
        kazanCiz(icerik, d, {
          onKapat: kapatCb,
          bildir,
          siseSayi: siseler.length,
          onSiseAc: () => { kazanSekme = 'sise'; ciz(); },
          onOdul: o => { kazanOdulUygula(o); },
          durumDegisti: y => {
            ks.kazanAnahtar = Math.max(0, Number(y.anahtar) || 0);
            profil.veri.inci = Math.max(0, Math.floor(Number(y.inci) || 0));
            ks.kazanSayac = Math.max(0, Number(y.sayac) || 0);
            ks.kazanGecmis = Array.isArray(y.gecmis) ? y.gecmis.slice(0, 30) : [];
            profil.kartSistemiKaydet?.();
            profil.kaydet?.();
            onEkonomi();
          },
          onTurTamam: (sonuclar, en) => {
            if (!sonuclar?.length) return;
            const inciAdet = sonuclar.filter(x => x.t === 'inci_top').length;
            if (inciAdet > 0) {
              bildir(`💎 KARA BAKIR KAZANI! +${inciAdet}× İnci Top (Seviyesiz · 1. Sv) envanterine eklendi!`, '#68d4ee');
            } else if (sonuclar.length === 1) {
              const o = sonuclar[0];
              const m = o.t === 'altin' ? `+${o.miktar.toLocaleString('tr-TR')} Altın` : `+${o.miktar.toLocaleString('tr-TR')}× ${o.ad}`;
              bildir(`🔥 Kara Bakır Kazanı: ${m}`, o.renk || '#ffe28a');
            } else if (en) {
              bildir(`🔥 Kara Bakır Kazanı (${sonuclar.length}×): En nadir ödül ${en.ad}!`, en.renk || '#ffe28a');
            }
          }
        });
        return;
      }

      const siseKartlari = siseler.length
        ? siseler.map(item => {
            const b = SISE_BY_ID[item.id];
            if (!b) return '';
            const haritaAd = b.harita === 'map3' ? 'Adalar Denizi · Santorini' : b.harita === 'map2' ? 'Donmuş Kuzey' : b.harita === 'cam' ? 'Niflheim Fiyordu' : b.harita === 'baharat' ? 'Baharat Denizi' : b.harita === 'karayip' ? 'Karayip' : b.harita === 'endulus' ? 'Endülüs Kıyıları' : b.harita === 'avustralya' ? 'Avustralya · Kızıl Mercan' : b.harita === 'misir' ? 'Mısır · Altın Delta' : b.harita === 'japonya' ? 'Japonya · Kiraz Denizi' : b.harita === 'afrika' ? 'Batı Afrika · Baobab Kıyısı' : b.harita === 'sibirya' ? 'Sibirya · Buz Kapısı Denizi' : b.harita === 'kanada' ? 'Kanada · Akçaağaç Kıyısı' : b.harita === 'muson' ? 'Muson Adaları' : b.harita === 'cin' ? 'Doğu Çin' : b.harita === 'ruh' ? 'Ruh Ağacı Koyu' : 'Amazon';
            return `<div style="text-align:left;padding:12px 14px;border-radius:6px;background:rgba(16,12,9,.90);border:1px solid rgba(235,192,102,.44);display:flex;gap:13px;align-items:center">
              <img src="/muhurlu-sise.webp" alt="Mühürlü Şişe" style="width:68px;height:68px;border-radius:6px;object-fit:cover;border:1.5px solid #d8ab54;flex-shrink:0;box-shadow:0 4px 14px rgba(0,0,0,.75)">
              <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                  <b style="color:#ffe49a;font:700 14px/1.2 Georgia,serif">${b.ad}</b>
                  <span style="font:600 10.5px/1 -apple-system,sans-serif;color:#9ed4e8;padding:3px 7px;border-radius:3px;background:rgba(72,168,210,.15);border:1px solid rgba(110,202,238,.35)">${haritaAd}</span>
                </div>
                <div style="color:#e6d8be;font:italic 12.5px/1.48 Georgia,serif;padding:5px 9px;border-left:2px solid #d4a756;background:rgba(212,167,86,.07)">“${b.bilmece}”</div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px">
                  <span style="font:500 11px/1.3 -apple-system,sans-serif;color:#b8aa8f">🗺️ Gizli yer ödülü: <b style="color:#ffe8a8">${paraMetinHTML(b.odul.altin, 'altin', { boyut: 14, isaret: '+' })}</b> · <b style="color:#9ceeff">${paraMetinHTML(b.odul.inci, 'inci', { boyut: 14, isaret: '+' })}</b> · <b style="color:#9ef2b8">+${b.odul.karGulle} Kar Güllesi</b></span>
                  <button type="button" class="kk-btn altin" data-sise-erit="${b.id}" style="padding:6px 12px;font-size:11px">🔥 KAZANA AT &amp; ERİT</button>
                </div>
              </div>
            </div>`;
          }).join('')
        : `<div style="display:flex;align-items:center;gap:14px;padding:16px;border-radius:6px;background:rgba(12,10,8,.82);border:1px dashed rgba(186,150,92,.38);color:#bcae94;font:500 12.5px/1.5 -apple-system,sans-serif;text-align:left">
            <img src="/muhurlu-sise.webp" alt="Mühürlü Şişe" style="width:62px;height:62px;border-radius:6px;object-fit:cover;border:1.5px solid rgba(216,171,84,.6);opacity:.85;flex-shrink:0">
            <div>
              Şu an çantanda <b>Mühürlü Şişe</b> yok.<br>
              Tüm NPC'lerden, deniz enkazlarından (sandıklardan) <b>%2,5 şansla</b> veya <b>Santorini Güneş Tutulması Boss</b>'undan (Amaterasu) kesin olarak düşer!
            </div>
          </div>`;

      icerik.innerHTML = `<div class="kk-panel" style="max-width:690px;margin:18px auto;padding:20px 22px;border:1.5px solid rgba(242,207,126,.48);border-radius:8px;background:linear-gradient(180deg,rgba(26,20,14,.97),rgba(12,9,7,.99));box-shadow:0 18px 44px rgba(0,0,0,.72)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding-bottom:10px;border-bottom:1px solid rgba(186,150,92,.35);margin-bottom:14px">
          <div style="display:flex;align-items:center;gap:11px">
            <img src="/muhurlu-sise.webp" alt="" style="width:40px;height:40px;border-radius:5px;object-fit:cover;border:1.5px solid #d8ab54">
            <div>
              <h3 style="margin:0;color:#fff2cc;font:700 19px/1.2 Georgia,serif">Mühürlü Şişeler</h3>
              <small style="color:#c8b89a;font:500 12px/1.3 -apple-system,sans-serif">Çanta: <b>${siseler.length} / ${MAX_MUHURLU_SISE} Şişe</b> · Bilmeceyi denizde çöz ya da Kazanda erit</small>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <button type="button" class="kk-ust-chip kk-ust-btn vurgulu" data-r="kazanaDon">← Kazana Dön</button>
            ${kapatCb ? '<button type="button" class="kk-kapat-btn" data-r="yakindaKapat" aria-label="Kapat">✕</button>' : ''}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;max-height:56vh;overflow-y:auto;padding-right:2px">${siseKartlari}</div>
      </div>`;
      icerik.querySelector('[data-r="kazanaDon"]')?.addEventListener('click', () => { kazanSekme = 'cekilis'; ciz(); });
      if (kapatCb) icerik.querySelector('[data-r="yakindaKapat"]')?.addEventListener('click', kapatCb);
      icerik.querySelectorAll('[data-sise-erit]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.siseErit;
          const idx = (profil.veri.muhurluSiseler || []).findIndex(x => x.id === id);
          if (idx < 0) return;
          const odul = siseKazandaErit(id);
          if (!odul) return;
          profil.veri.muhurluSiseler.splice(idx, 1);
          profil.altinEkle(odul.altin);
          profil.inciEkle(odul.inci);
          profil.veri.cephane.kar = (profil.veri.cephane.kar || 0) + odul.karGulle;
          profil.kaydet?.();
          onEkonomi();
          bildir(`🧪 Kazan Eritme (${odul.ad}): +${odul.altin.toLocaleString('tr-TR')} Altın · +${odul.inci} İnci · +${odul.karGulle} Kar Güllesi${odul.bonusPatlama ? ' ✨ (+10 İnci Simyacı Patlaması!)' : ''}`, '#8ef5b4');
          ciz();
        });
      });
    }
  }

  return {
    baslangicAc: (o = {}) => ac('baslangic', o),
    kaptanAc: (o = {}) => ac('kaptan', o),
    seyirAc: (o = {}) => ac('seyir', o),
    kazanAc: (o = {}) => ac('kazan', o),
    kapat,
    acikMi: () => !!aktifTur,
    yenile: () => { if (aktifTur) ciz(); }
  };
}
