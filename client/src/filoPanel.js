// Filo paneli (Fırtına Güvertesi · Geniş Düzen):
// Üyeler (Filo Seviyesi, kadro), Filo Kasası (hazine, bağış, aylık ödül, katkılar), Adalar (Filo Adası: kuleler + dört bina, kale adaları),
// Yönetim (yöneticiler · üyeler · başvuru · davet · vergi · arma), Tüm Filolar, en sağda Filo Kaçakçısı; denizde filo komutları.
import {
  FILO_BEDEL, FILO_MAX_UYE, FILO_MAX_ADA, FILO_MAX_MUTTEFIK, FILO_MAX_SUBAY, FILO_AD_EN_COK, FILO_DUYURU_EN_COK,
  FILO_RENKLERI, FILO_MAX_VERGI, FILO_ISARETLERI, FILO_ISARET_COOLDOWN_MS, FILO_ISARET_SURE_MS,
  FILO_KACAKCI_MALLAR,
  filoAdaHakimiyetBilgi, filoAdTemizle, filoBilgiHatasi, filoDiplomasiTemizle, filoDostMu, filoDuyuruTemizle, filoHaftaAnahtari,
  filoHasarCarpani, filoIliskiDurumu, filoIsaretBul, filoIsaretEngeli, filoPvpHasarCarpani, filoRutbeBul,
  filoSubaylarTemizle, filoVergiAl, filoVergiKilidi, filoVergiTemizle, filoYoneticiMi, kisaltmaTemizle
} from '../../shared/filo.js';
import { FILO_ADALARI, FILO_KUSATMA_SURE_SN, filoAdalariTemizle, filoHaracPayiHesapla } from '../../shared/haritaCanlilik.js';
import { tsiSaatBilgi } from '../../shared/kuzeyIcerik.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { GUVERTE_SAYISI, GUVERTE_DAYANIKLILIK, guverteBonusHesapla, guverteCanlariDuzelt, topOlustur, barutImg, guverteAhsapImg, guverteInciImg, inciTopGorselAl } from './envanter.js';
import demirGulleImg from './assets/hud/demir.webp';
import karGulleImg from './assets/hud/kar.webp';
import mayinIkonImg from './assets/hud/mayin.webp';
import { celenk, filoArma } from './filoArma.js';
import './filoSayfa.css';
import { filoKarsilamaAc, kasayaGiren } from './filoKarsilama.js';
import { defterYaz } from '../../shared/filoDefter.js';
import {
  BAGIS_ALTIN, BAGIS_INCI, BINALAR, BINA_MAX_SEVIYE, PAZAR_KESINTI, TERSANE_SEVIYELERI,
  adaAcigi, adaAcikMi, adaBinaEngeli, adaDostMu, adaKuleBedeli, adaKuleEngeli, filoAdaAdi, filoAdaSayisi, filoBinaSeviyesi, insaSureMetni, kesintiKilidi, kesintiOrani, kesintiPayOrani, kesintiTavani, vergiKazancOzet, vergiMetni
} from '../../shared/filoAda.js';
import {
  AYLIK_ODUL, GUNLUK_MESAI_ODUL, CIRAK_MAX_SV, CIRAK_ODUL, KERESTE_SEVKIYAT_BEDEL, KERESTE_SEVKIYAT_PAKET,
  EMEK_GUN_TAVAN, FILO_SEVIYE_ODUL, aylikAl, gunlukMesaiAl, keresteSevkiyatBaslat, keresteSevkiyatPayAl,
  filoEmekBugun, filoSeviyeBilgi, filoYoneticiTavan, armaCelenk, filoOyuncu, gulleAl, gulleUretim, GULLE_UYE_EK, GULLE_OYUNCU_EK,
  keresteEmek, keresteSaatlik, oncekiGun, uyeEmekBugun
} from '../../shared/filoEmek.js';
import { FILO_ADALAR, FILO_ADA_HARITALAR, filoAdasiVar } from '../../shared/filoAdaYer.js';
import { binaKatmanlari, filoResmi } from './filoBina.js';
import { KULE_MAX_SEVIYE, kuleSeviyesi, kuleYerleri } from '../../shared/kule.js';
import { HARITALAR } from '../../shared/haritalar.js';
import { DENIZ_ADI } from '../../shared/ticaret.js';
import { rutbeBul, rutbeMadalyonSvg } from '../../shared/rutbe.js';
import { KOSE } from './isleme.js';
import { altinIkonHTML, inciIkonHTML, keresteIkonHTML, paraMetinHTML } from './paraIkon.js';

const sayi = n => Number(n || 0).toLocaleString('tr-TR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const DAVET_SURE = 60000;

const CEVRIMDISI_FILOLAR = [
  {
    id: 'f_demirtac0001', ad: 'Adalar Öncüleri', kisaltma: 'ADA', renk: '#d4a756',
    reisAd: 'Amiral Rodrigo', uyeSayi: 1, maxUye: FILO_MAX_UYE, aktif: 1, vergiOran: 2,
    duyuru: 'Yeni kaptanlar hoş geldi! Tüm denizlerde sancağımızı dalgalandırın.',
    basvurdum: false
  }
];

const HARITA_AD = { ...DENIZ_ADI, ruh: 'Ruh Ağacı Koyu', abis: 'Abisin Laneti' };
const KONUM_AD = { reis: 'Başkan', subay: 'Yönetici', kaptan: 'Üye' };

/** Girişte sunucuya gider. Kimlik gizlidir: üyeyi tanıtan tek şey odur, başka hiçbir mesaja konmaz. */
export function filoGirisBilgisi(profil) {
  const v = profil.veri;
  if (!/^[0-9a-f]{32}$/.test(v.filoKimlik || '')) {
    v.filoKimlik = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    profil.kaydet();
  }
  return { filoKimlik: v.filoKimlik, filoKopya: v.filoKopya || null };
}

export function filoPanelKur({
  profil, ada, env, agAl, gorunurKaptanlarAl, digerPanelleriKapat, ekonomiGuncelle,
  onDurumDegisti, onBasvuruYapildi, aktifHaritaAl = () => 'map1',
  oyuncuKonumAl = () => ({ x: 0, z: 0 }), onKusatmaRota = null,
  gemiDegisti = null, gemiPortreleriAl = () => null, onKacakciAc = null, bildir, ses
}) {
  let acik = false, filo = null, benNo = '', davet = null, davetZaman = 0, bekliyor = 0, hata = '', onay = '', sonImza = '';
  let sekme = 'liste'; // 'filom' | 'kasa' | 'ada' | 'yonetim' | 'liste' | 'kacakci' | 'kur'
  let tumFilolar = [];
  let basvuruAcikId = '';
  let basvuruNot = '';
  let listeArama = '';
  let sadeceBosYer = false;
  let duyuruDuzenle = false;
  let adaSecim = 'kamp'; // bina adı ya da kule sırası
  let adaGorunum = 'bina'; // kendi adanda: 'bina' (dört bina) ya da 'kule' (harita)
  let adaHarita = ''; // Adalar sayfasında bakılan deniz; boşsa bulunulan deniz
  const adaHaritaAl = () => adaHarita || (filoAdasiVar(aktifHaritaAl()) ? aktifHaritaAl() : FILO_ADA_HARITALAR[0]);
  let duyuruTaslak = '';
  let vergiTaslak = null; // kutuya yazılan, henüz onaylanmamış vergi
  let sunucuFiloGeldi = false; // bu bağlantıda sunucunun filo bilgisi geldi mi
  let sonIsaretMs = 0;
  const aktifIsaretler = []; // { tip, ad, ikon, renk, mesaj, gonderenAd, filoKisaltma, haritaId, x, z, zaman, bitis }
  const yerelBasvurular = new Set();
  const gonderilenDavetler = new Map();
  const taslak = { ad: '', kisaltma: '', renk: FILO_RENKLERI[4][1] };

  function filoNormalle(f) {
    if (!f) return null;
    const uyeler = Array.isArray(f.uyeler) ? f.uyeler : [];
    const subaylar = filoSubaylarTemizle(f.subaylar, uyeler, f.reis, filoYoneticiTavan(f));
    const dip = filoDiplomasiTemizle(f);
    return {
      ...f,
      ...dip,
      karsiDusmanlar: Array.isArray(f.karsiDusmanlar) ? f.karsiDusmanlar : [],
      subaylar,
      duyuru: filoDuyuruTemizle(f.duyuru || ''),
      duyuruYazan: String(f.duyuruYazan || '').slice(0, 20),
      duyuruZaman: Number(f.duyuruZaman) || 0,
      vergiOran: filoVergiTemizle(f.vergiOran),
      hazineAltin: Math.max(0, Math.round(Number(f.hazineAltin) || 0)),
      hazineInci: Math.max(0, Math.round(Number(f.hazineInci) || 0)),
      uyeler: uyeler.map(u => ({ ...u, rutbe: u.rutbe || filoRutbeBul({ reis: f.reis, subaylar }, u.no) }))
    };
  }

  // Çevrimdışı açılışta kayıtlı filo kopyası gösterilir; çevrimiçi olunca sunucunun bilgisi geçerlidir
  if (profil.veri.filoKopya && profil.veri.filoBenNo) {
    filo = profil.veri.filoKopya = filoNormalle(profil.veri.filoKopya); // tek nesne: vergi ve haraç kopyaya yazılınca sayfa da görür
    benNo = profil.veri.filoBenNo;
  }

  const arka = document.createElement('div');
  arka.id = 'filo-modal';
  arka.className = 'kkl-arka';
  const isleme = (sinif, kutu, cizgi) => `<svg class="isleme ${sinif}" viewBox="0 0 ${kutu}" aria-hidden="true">${cizgi}</svg>`;
  arka.innerHTML = `<div class="kkl-pencere fp-genis-pencere" role="dialog" aria-modal="true" aria-label="Filo">${['tl', 'tr', 'bl', 'br'].map(k => isleme(`kose ${k}`, '96 96', KOSE)).join('')}
    <svg class="fp-pusula" viewBox="0 0 200 200" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="100" cy="100" r="88"/><circle cx="100" cy="100" r="74" stroke-width=".6" stroke-dasharray="3 5"/><path d="M100 6L112 88L194 100L112 112L100 194L88 112L6 100L88 88Z" stroke-width="1.2"/></svg>
    <div class="fp-ic"></div></div>`;
  document.body.appendChild(arka);
  const pencere = arka.querySelector('.fp-ic');
  const davetKutu = document.getElementById('filo-davet-kutu');
  const bul = s => pencere.querySelector(s);
  const kaydirAl = () => bul('.fp-govde')?.scrollTop || 0;
  const kaydirVer = y => { const g = bul('.fp-govde'); if (g) g.scrollTop = y; };

  // Denizde filo komutları çubuğu + gelen çağrı bandı
  const isaretBar = document.createElement('div');
  isaretBar.id = 'filo-isaret-bar';
  isaretBar.setAttribute('aria-label', 'Filo komutları');
  isaretBar.innerHTML = `<span class="fib-etiket" id="fib-etiket">FİLO</span>` +
    FILO_ISARETLERI.map(it => `<button type="button" class="fib-btn" data-fib="${it.id}" style="--fib-r:${it.renk}" title="${it.ad}: ${it.mesaj}"><span>${it.ikon}</span><small>${it.ad}</small></button>`).join('');
  document.body.appendChild(isaretBar);

  const isaretUyari = document.createElement('div');
  isaretUyari.id = 'filo-isaret-uyari';
  document.body.appendChild(isaretUyari);
  let uyariZamanlayici = 0;

  function isaretBarYenile() {
    const goster = !!filo;
    isaretBar.classList.toggle('acik', goster);
    const et = isaretBar.querySelector('#fib-etiket');
    if (et && filo) {
      et.textContent = `[${filo.kisaltma}]`;
      et.style.color = filo.renk || '#e8c67c';
    }
    const bekle = Date.now() < sonIsaretMs + FILO_ISARET_COOLDOWN_MS;
    isaretBar.querySelectorAll('.fib-btn').forEach(b => {
      b.disabled = bekle;
      b.hidden = !!filoIsaretEngeli(filo, benNo, filoIsaretBul(b.dataset.fib));
    });
  }
  isaretBarYenile();

  function isaretGonder(tip) {
    if (!filo) return;
    const isaret = filoIsaretBul(tip);
    if (filoIsaretEngeli(filo, benNo, isaret)) return;
    const simdi = Date.now();
    if (simdi < sonIsaretMs + FILO_ISARET_COOLDOWN_MS) {
      const kalan = Math.ceil((sonIsaretMs + FILO_ISARET_COOLDOWN_MS - simdi) / 1000);
      bildir?.(`Yeni komut için ${kalan} sn bekle.`, '#ffd56b');
      return;
    }
    const ag = agAl();
    sonIsaretMs = simdi;
    isaretBarYenile();
    setTimeout(isaretBarYenile, FILO_ISARET_COOLDOWN_MS + 120);
    if (ag?.bagli) {
      ag.filoIsaretYolla?.(isaret.id);
    } else {
      const knm = oyuncuKonumAl() || { x: 0, z: 0 };
      isaretAl({
        tip: isaret.id,
        ad: isaret.ad,
        ikon: isaret.ikon,
        renk: isaret.renk,
        mesaj: isaret.mesaj,
        gonderenAd: profil.veri.ad || 'Kaptan',
        filoKisaltma: filo.kisaltma,
        haritaId: aktifHaritaAl(),
        x: Math.round(knm.x || 0),
        z: Math.round(knm.z || 0),
        zaman: simdi
      });
    }
  }

  function isaretAl(m) {
    if (!m) return;
    const simdi = Date.now();
    const isaret = filoIsaretBul(m.tip);
    const kayit = {
      tip: isaret.id,
      ad: m.ad || isaret.ad,
      ikon: m.ikon || isaret.ikon,
      renk: m.renk || isaret.renk,
      mesaj: m.mesaj || isaret.mesaj,
      gonderenAd: String(m.gonderenAd || 'Kaptan').slice(0, 20),
      filoKisaltma: String(m.filoKisaltma || filo?.kisaltma || '').slice(0, 3),
      haritaId: m.haritaId || aktifHaritaAl(),
      x: Math.round(Number(m.x) || 0),
      z: Math.round(Number(m.z) || 0),
      zaman: simdi,
      bitis: simdi + FILO_ISARET_SURE_MS
    };
    aktifIsaretler.push(kayit);
    while (aktifIsaretler.length > 6) aktifIsaretler.shift();
    ses?.isaret?.();

    const ayniHarita = kayit.haritaId === aktifHaritaAl();
    const haritaAd = HARITA_AD[kayit.haritaId] || kayit.haritaId;
    isaretUyari.style.setProperty('--fib-r', kayit.renk);
    isaretUyari.innerHTML = `
      <span class="fiu-ikon">${kayit.ikon}</span>
      <div class="fiu-metin">
        <div class="fiu-ust"><b>[${esc(kayit.filoKisaltma)}] ${esc(kayit.gonderenAd)}</b> · <span style="color:${esc(kayit.renk)}">${esc(kayit.ad)}</span></div>
        <div class="fiu-alt">${esc(kayit.mesaj)} · ${ayniHarita ? `(${kayit.x}, ${kayit.z})` : esc(haritaAd)}</div>
      </div>
      ${ayniHarita && onKusatmaRota ? `<button type="button" class="fiu-rota" data-fiu-rota="1">🧭 Rotaya Git</button>` : ''}`;
    isaretUyari.classList.add('acik');
    isaretUyari.querySelector('[data-fiu-rota]')?.addEventListener('click', () => {
      onKusatmaRota?.(kayit.x, kayit.z, `${kayit.ikon} ${kayit.gonderenAd} · ${kayit.ad}`);
      isaretUyari.classList.remove('acik');
    });
    clearTimeout(uyariZamanlayici);
    uyariZamanlayici = setTimeout(() => isaretUyari.classList.remove('acik'), 9000);
  }

  isaretBar.addEventListener('click', e => {
    const b = e.target.closest('[data-fib]');
    if (!b || b.disabled) return;
    isaretGonder(b.dataset.fib);
  });

  const renkler = secili => `<div class="fp-renkler" role="group" aria-label="Arma rengi">${FILO_RENKLERI.map(([ad, h]) =>
    `<button type="button" class="fp-renk${h === secili ? ' aktif' : ''}" style="--r:${h}" data-fp="renk" data-v="${h}" title="${ad}" aria-label="${ad}" aria-pressed="${h === secili}"></button>`).join('')}</div>`;

  const yoneticiMiAl = () => !!(filo && filoYoneticiMi(filo, benNo));

  const sekmelerHtml = () => {
    const basvuruSayi = (Array.isArray(filo?.basvurular) ? filo.basvurular.length : 0) + (Array.isArray(filo?.muttefikGelen) ? filo.muttefikGelen.length : 0);
    const btns = filo
      ? [
          ['filom', 'Üyeler'],
          ['kasa', 'Filo Kasası'],
          ['ada', 'Adalar'],
          ...(yoneticiMiAl() ? [['yonetim', 'Yönetim', basvuruSayi]] : []),
          ['liste', 'Tüm Filolar'],
          ['kacakci', 'Filo Kaçakçısı']
        ]
      : [['liste', 'Tüm Filolar'], ['kur', 'Filo Kur']];
    return `<div class="fp-sekmeler">${btns.map(([id, etiket, sayac]) =>
      `<button type="button" class="fp-tab${sekme === id ? ' aktif' : ''}" data-fp="sekme" data-v="${id}">${etiket}${sayac ? `<i class="fp-sayac">${sayac}</i>` : ''}</button>`
    ).join('')}</div>`;
  };

  // Üst kısım ve sekmeler yerinde durur; sonrası .fp-govde içinde kayar (kapanışını şablonun sonu yapar)
  const ust = (baslik, alt, { arma = '', renk = '', sayilar = '' } = {}) => `<header class="fp-ust"${renk ? ` style="--sancak:${esc(renk)}"` : ''}>
      ${arma}<div class="fp-kimlik"><h2>${baslik}</h2><div class="kkl-alt-baslik">${alt}</div>${sayilar}</div>
      <button type="button" class="kkl-kapat" data-fp="kapat" aria-label="Kapat">✕</button>
    </header>${sekmelerHtml()}<div class="fp-govde">`;
  // Filonun elindeki denizler, en uzun süredir tutulan başta
  const denizlerimiz = () => FILO_ADA_HARITALAR.map(h => [h, ada.al(h)]).filter(([, d]) => filo && adaDostMu(d, filo.id)).sort((a, b) => (a[1].fetihMs || Infinity) - (b[1].fetihMs || Infinity));
  const gunSay = d => d.fetihMs ? Math.floor((Date.now() - d.fetihMs) / 864e5) : 0;

  const duyuruBandHtml = () => {
    if (!filo) return '';
    const yetkili = yoneticiMiAl();
    if (!filo.duyuru && !yetkili) return '';
    if (duyuruDuzenle && yetkili) {
      return `<form class="fp-duyuru-band duzenle" id="fp-duyuru-form">
        <span class="fp-duyuru-etiket">Duyuru</span>
        <input type="text" class="fp-basvuru-girdi" id="fp-duyuru-girdi" maxlength="${FILO_DUYURU_EN_COK}" autocomplete="off" spellcheck="false" placeholder="Üyelere sabit mesaj yaz (örn. Akşam 21:00'de Buzul Boss'a toplanıyoruz!)" value="${esc(duyuruTaslak)}">
        <button type="submit" class="fd ana">Kaydet</button>
        <button type="button" class="fd tehlike" data-fp="duyuru_iptal">İptal</button>
      </form>`;
    }
    const metin = filo.duyuru
      ? `<span>${esc(filo.duyuru)}</span>${filo.duyuruYazan ? `<small>— ${esc(filo.duyuruYazan)}</small>` : ''}`
      : `<span class="bos">Üyelerine bir mesaj bırak.</span>`;
    return `<div class="fp-duyuru-band">
      <span class="fp-duyuru-etiket">Duyuru</span>
      <div class="fp-duyuru-metin">${metin}</div>
      ${yetkili ? `<button type="button" class="fd" data-fp="duyuru_ac">Düzenle</button>` : ''}
    </div>`;
  };

  const davetHtml = () => !davet ? '' : `<div class="grup-kart davet fp-davet">
    <span class="fp-davet-arma">${filoArma(kisaltmaTemizle(davet.kisaltma), davet.renk)}</span>
    <div><div class="fp-davet-ad">${esc(davet.ad)}</div>
      <div class="fp-davet-not"><b>${esc(davet.gonderenAd)}</b> seni filosuna çağırıyor (${davet.uye}/${FILO_MAX_UYE} kaptan).</div>
      <div class="grup-btn-satir"><button type="button" class="fd ana" data-fp="kabul">Katıl</button><button type="button" class="fd tehlike" data-fp="red">Reddet</button></div></div></div>`;

  const nedenler = (baslik, liste) => `<section class="fp-kart fp-neden"><h3>${baslik}</h3>${liste.map(([ad, metin]) => `<p><b>${ad}</b>${metin}</p>`).join('')}</section>`;

  // ---- Tüm Filolar listesi + Arama/Filtre + Başvuru ----
  function listeCiz() {
    const ag = agAl();
    const hamKaynak = (ag?.bagli && tumFilolar.length) ? tumFilolar : CEVRIMDISI_FILOLAR;
    const aranan = listeArama.trim().toLocaleLowerCase('tr-TR');
    const kaynak = hamKaynak.filter(f => {
      if (sadeceBosYer && f.uyeSayi >= (f.maxUye || FILO_MAX_UYE)) return false;
      if (aranan && !(`${f.ad} ${f.kisaltma} ${f.reisAd}`.toLocaleLowerCase('tr-TR').includes(aranan))) return false;
      return true;
    });
    const imza = JSON.stringify(['liste', !!filo, filo?.id || '', basvuruAcikId, listeArama, sadeceBosYer, [...yerelBasvurular], !!ag?.bagli, kaynak, FILO_ADA_HARITALAR.map(h => ada.al(h).sahip?.id)]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = kaydirAl();

    const satirlar = kaynak.map(f => {
      const basvurdu = !!(f.basvurdum || yerelBasvurular.has(f.id));
      const benimFilom = !!(filo && filo.id === f.id);
      const dolu = f.uyeSayi >= (f.maxUye || FILO_MAX_UYE);
      const vergi = filoVergiTemizle(f.vergiOran);
      const acikForm = basvuruAcikId === f.id && !filo && !basvurdu && !dolu;
      const yetkili = yoneticiMiAl();
      const muttefikMi = !!(filo && (filo.muttefikler || []).includes(f.id));
      const dusmanMi = !!(filo && (filo.dusmanlar || []).includes(f.id));
      const karsiDusmanMi = !!(filo && !dusmanMi && (filo.karsiDusmanlar || []).includes(f.id));
      const teklifGitti = !!(filo && (filo.muttefikGiden || []).includes(f.id));
      const teklifGeldi = !!(filo && (filo.muttefikGelen || []).includes(f.id));
      const mutDolu = (filo?.muttefikler?.length || 0) >= FILO_MAX_MUTTEFIK;

      let aksiyon = '';
      if (benimFilom) aksiyon = '<span class="fp-rozet-ben">Senin Filon</span>';
      else if (filo) {
        const etiket = muttefikMi
          ? '<span class="fp-rozet-ok">🤝 Müttefik</span>'
          : dusmanMi
            ? '<span class="fp-rozet-dusman">⚔ Düşman</span>'
            : karsiDusmanMi
              ? '<span class="fp-rozet-dusman">⚔ Sizi Düşman Sayıyor</span>'
              : teklifGeldi
                ? '<span class="fp-rozet-ok">🤝 Müttefiklik Teklifi</span>'
                : teklifGitti
                  ? '<span class="fp-rozet-pasif">✉ Teklif Gönderildi</span>'
                  : '';
        if (!yetkili) {
          aksiyon = etiket || '<span class="fp-rozet-pasif">Tarafsız</span>';
        } else {
          const mutBtn = muttefikMi
            ? `<button type="button" class="fd" data-fp="diplomasi" data-islem="muttefik_boz" data-v="${esc(f.id)}">Müttefikliği Boz</button>`
            : teklifGeldi
              ? `<button type="button" class="fd ana" data-fp="diplomasi" data-islem="muttefik_kabul" data-v="${esc(f.id)}"${mutDolu ? ' disabled' : ''}>Kabul Et</button>
                 <button type="button" class="fd" data-fp="diplomasi" data-islem="muttefik_red" data-v="${esc(f.id)}">Red</button>`
              : teklifGitti
                ? `<button type="button" class="fd" data-fp="diplomasi" data-islem="muttefik_iptal" data-v="${esc(f.id)}">Teklifi Çek</button>`
                : `<button type="button" class="fd ana" data-fp="diplomasi" data-islem="muttefik_teklif" data-v="${esc(f.id)}"${mutDolu ? ' disabled' : ''}>🤝 Müttefik Ekle</button>`;
          const dusBtn = dusmanMi
            ? `<button type="button" class="fd" data-fp="diplomasi" data-islem="dusman_cikar" data-v="${esc(f.id)}">Düşmanlıktan Çıkar</button>`
            : `<button type="button" class="fd tehlike" data-fp="diplomasi" data-islem="dusman_ekle" data-v="${esc(f.id)}">⚔ Düşman Ekle</button>`;
          aksiyon = `<div class="fp-dip-aks">${etiket}${mutBtn}${dusBtn}</div>`;
        }
      } else if (basvurdu) aksiyon = '<span class="fp-rozet-ok">✓ Başvuruldu</span>';
      else if (dolu) aksiyon = '<span class="fp-rozet-pasif">Dolu</span>';
      else aksiyon = `<button type="button" class="fd ana fp-basvur-ac" data-fp="basvur_ac" data-v="${esc(f.id)}">${acikForm ? 'Vazgeç' : 'Başvur'}</button>`;

      const tavan = f.maxUye || FILO_MAX_UYE;
      const denizler = FILO_ADA_HARITALAR.filter(h => ada.al(h).sahip?.id === f.id).map(h => esc(HARITA_AD[h] || h)).join(', ');
      return `<article class="fl-satir" style="--sancak:${esc(f.renk)}">
        ${filoArma(f.kisaltma, f.renk)}
        <div class="fl-bilgi">
          <h3>${esc(f.ad)}</h3>
          <p>Başkan <b>${esc(f.reisAd)}</b> · Seviye&nbsp;<b>${filoSeviyeBilgi(f.emek).seviye}</b> · Vergi&nbsp;<b>%${vergi}</b>${denizler ? ` · <b>${denizler}</b>` : ''}</p>
          ${f.duyuru ? `<p class="fl-duyuru">${esc(f.duyuru)}</p>` : ''}
        </div>
        <div class="fl-doluluk"><span><b>${f.uyeSayi}/${tavan}</b> kaptan</span><i><i style="width:${Math.min(100, f.uyeSayi / tavan * 100)}%"></i></i></div>
        <div class="fl-aks">${aksiyon}</div>
        ${acikForm ? `<form class="fp-basvuru-form" data-fp-form="${esc(f.id)}">
          <input type="text" class="fp-basvuru-girdi" maxlength="100" autocomplete="off" spellcheck="false" placeholder="Başvuru mesajın (örn. Aktif kaptanım, katılmak istiyorum!)" value="${esc(basvuruNot)}">
          <button type="submit" class="fd ana fp-basvuru-gonder">Başvuruyu Gönder</button>
        </form>` : ''}
      </article>`;
    }).join('');

    pencere.innerHTML = `${filo ? filoUstBaslik() : ust('Filolar', 'Bir sancağın altına gir ya da kendi sancağını aç')}
      <div id="fp-davet-yer">${davetHtml()}</div>
      <div class="${filo ? '' : 'fp-iki'}"><div>
      <div class="fp-filtre-bar">
        <input type="text" id="fp-liste-ara" class="fp-basvuru-girdi" placeholder="Filo adı, kısaltma veya başkan ara..." value="${esc(listeArama)}">
        <button type="button" class="fd${sadeceBosYer ? ' aktif' : ''}" data-fp="filtre_bos">Boş yeri olanlar</button>
      </div>
      ${satirlar || '<p class="fp-bos">Aramaya uygun filo bulunamadı.</p>'}
      </div>${filo ? '' : `<aside>
        ${nedenler('Filoya girince', [
          ['Her gün gülle', 'Dökümhanesi olan filo, dünkü Emeğine göre sana Demir Gülle ayırır.'],
          ['Daha çok hasar', 'Denize çıkan her üye için düşman gemilerine +%1 (en çok %10), oyunculara +%0,5 (en çok %5).'],
          ['Yalnız kalmazsın', 'Yardım istersin, filo arkadaşların haritada yerini görür.'],
          ['Filo Kaçakçısı', 'Adası olan filoların üyelerine özel mallar satar.']])}
        <section class="fp-kart fp-sancagin"><h3>Kendi sancağın</h3><p>Adını, kısaltmanı ve rengini seç, ${FILO_MAX_UYE} kaptana kadar topla.</p>
          <button type="button" class="fd" data-fp="sekme" data-v="kur">Filo Kur · ${paraMetinHTML(FILO_BEDEL, 'altin', { boyut: 14 })}</button></section>
      </aside>`}</div>`;

    const araInp = bul('#fp-liste-ara');
    if (araInp) {
      araInp.addEventListener('input', e => {
        listeArama = e.target.value;
        sonImza = '';
        listeCiz();
        const yeni = bul('#fp-liste-ara');
        if (yeni) { yeni.focus(); yeni.setSelectionRange(yeni.value.length, yeni.value.length); }
      });
    }

    const bf = pencere.querySelector('.fp-basvuru-form');
    if (bf) {
      const inp = bf.querySelector('.fp-basvuru-girdi');
      inp?.addEventListener('input', e => { basvuruNot = e.target.value; });
      bf.addEventListener('submit', e => {
        e.preventDefault();
        const fid = bf.dataset.fpForm;
        const hedef = kaynak.find(x => x.id === fid);
        const not = (inp?.value || '').trim() || 'Aktif kaptanım, filonuza katılmak istiyorum!';
        if (ag?.bagli) ag.filoBasvurYolla(fid, not);
        else {
          yerelBasvurular.add(fid);
          bildir?.(`✉ ${hedef?.ad || 'Filo'} için başvurun iletildi!`, '#72ffb8');
          onBasvuruYapildi?.(hedef?.ad || 'Filo');
        }
        basvuruAcikId = '';
        basvuruNot = '';
        sonImza = '';
        ses?.esyaSec?.('tak');
        ciz();
      });
      setTimeout(() => inp?.focus(), 0);
    }
    kaydirVer(kaydir);
  }

  // ---- Filo kurma formu ----
  function formCiz() {
    sonImza = 'form';
    pencere.innerHTML = `${ust('Filo Kur', 'Kendi sancağını aç, kaptanlarını topla', { renk: taslak.renk })}
      <div id="fp-davet-yer"></div>
      <form class="fp-form fp-iki" id="fp-form">
        <div>
          <div class="fp-sancak"><div id="fp-arma"></div><div><h3 id="fp-ad-onizleme"></h3><p>Başkan <b>${esc(profil.veri.ad || 'Kaptan')}</b> · Seviye <b>1</b> · <b>1/${FILO_MAX_UYE}</b> kaptan</p></div></div>
          <div class="fp-alanlar">
            <label>Filo Adı<input id="fp-ad" maxlength="${FILO_AD_EN_COK}" autocomplete="off" spellcheck="false" placeholder="Kara Martılar" value="${esc(taslak.ad)}"></label>
            <label>Kısaltma<input id="fp-kisa" maxlength="3" autocomplete="off" spellcheck="false" placeholder="KRM" value="${esc(taslak.kisaltma)}"></label>
          </div>
          <div class="fp-etiket">Sancak Rengi</div>${renkler(taslak.renk)}
        </div>
        <aside>
          ${nedenler('Başkan olunca', [
            ['Kaptanlarını seç', 'Başvuruları kabul eder, yakındaki filosuz kaptanları davet edersin.'],
            ['Yöneticilerini ata', `${FILO_MAX_SUBAY} yönetici başvuru ve davetlere seninle bakar.`],
            ['Vergiyi belirle', 'Üyelerin kazandığı Altından Filo Kasasına girecek payı sen seçersin.'],
            ['Denizleri tut', 'Filo Adası alan filonun kasasına o denizin haracı girer.']])}
          <section class="fp-kart fp-bedel"><h3>Kuruluş bedeli</h3>
            <div class="fp-yerim-deger"><span>Altının<b id="fp-altin"></b></span><span>Bedel<b>${sayi(FILO_BEDEL)}</b></span></div>
            <p id="fp-not" role="status"></p>
            <button type="submit" class="fd ana fp-kur">Filoyu Kur</button></section>
        </aside>
      </form>`;
    bul('.fp-form').addEventListener('submit', e => { e.preventDefault(); kur(); });
    bul('#fp-ad').addEventListener('input', e => { taslak.ad = e.target.value; hata = ''; formGuncelle(); });
    bul('#fp-kisa').addEventListener('input', e => {
      if (!e.isComposing) e.target.value = kisaltmaTemizle(e.target.value);
      taslak.kisaltma = kisaltmaTemizle(e.target.value);
      hata = '';
      formGuncelle();
    });
    bul('#fp-davet-yer').innerHTML = davetHtml();
    formGuncelle();
  }
  function formEngeli() {
    const eksik = FILO_BEDEL - (profil.veri.altin || 0);
    return eksik > 0 ? `${sayi(eksik)} Altın daha gerekiyor.` : '';
  }
  function formGuncelle() {
    const engel = formEngeli(), uyari = engel || hata, not = bul('#fp-not'), btn = bul('.fp-kur');
    if (!not || !btn) return;
    bul('#fp-arma').innerHTML = filoArma(taslak.kisaltma, taslak.renk);
    bul('#fp-ad-onizleme').textContent = filoAdTemizle(taslak.ad) || 'Filonun Adı';
    pencere.querySelectorAll('.fp-ust, .fp-sancak').forEach(e => e.style.setProperty('--sancak', taslak.renk));
    bul('#fp-altin').textContent = sayi(profil.veri.altin);
    not.textContent = uyari || `Kurunca sana ${sayi((profil.veri.altin || 0) - FILO_BEDEL)} Altın kalır.`;
    not.classList.toggle('hata', !!uyari);
    btn.disabled = !!engel || !!bekliyor;
  }
  function kur() {
    if (bekliyor || formEngeli()) return;
    const ad = filoAdTemizle(taslak.ad), yanlis = filoBilgiHatasi(ad, taslak.kisaltma);
    if (yanlis) { hataGoster(yanlis); return; }
    if (!agAl()?.bagli) { cevrimdisiKur(ad); return; }
    if (!agAl().filoKurYolla({ ad, kisaltma: taslak.kisaltma, renk: taslak.renk })) { hataGoster('Sunucuya ulaşılamadı, tekrar dene.'); return; }
    bekliyor = setTimeout(() => { bekliyor = 0; ciz(); }, 6000);
    formGuncelle();
  }
  async function cevrimdisiKur(ad) {
    const v = profil.veri;
    filoGirisBilgisi(profil);
    if (CEVRIMDISI_FILOLAR.some(f => f.kisaltma === taslak.kisaltma)) { hataGoster(`${taslak.kisaltma} kısaltması alınmış, başka bir tane seç.`); return; }
    bekliyor = setTimeout(() => { bekliyor = 0; ciz(); }, 6000);
    formGuncelle();
    const hex = a => Array.from(a, b => b.toString(16).padStart(2, '0')).join('');
    const no = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v.filoKimlik)))).slice(0, 16);
    const yeni = {
      id: 'f_' + hex(crypto.getRandomValues(new Uint8Array(6))),
      ad, kisaltma: taslak.kisaltma, renk: taslak.renk,
      kurucu: no, reis: no, subaylar: [], duyuru: '', duyuruYazan: '', duyuruZaman: 0,
      surum: 1, geriYuklendi: false, vergiOran: 0, hazineAltin: 0, aktif: 1,
      uyeler: [{ no, ad: String(v.ad || 'Kaptan').slice(0, 20), rutbe: 'reis', aktif: true, cevrimici: true, gun: '', onayli: true }],
      basvurular: []
    };
    api.durumGeldi({ benNo: no, filo: yeni });
    bildir(`⚓ ${ad} [${yeni.kisaltma}] filosu kuruldu!`, '#ffd56b');
  }
  function hataGoster(metin) {
    ses?.esyaSec?.('hata');
    if (acik && !filo && sekme === 'kur') { hata = metin; formGuncelle(); }
    else bildir(metin, '#ff8470');
  }

  function davetGonderildiMi(hedefId) {
    const bitis = gonderilenDavetler.get(hedefId) || 0;
    if (bitis > Date.now()) return true;
    if (bitis) gonderilenDavetler.delete(hedefId);
    return false;
  }
  function davetEt(hedefId) {
    const ag = agAl();
    if (!ag?.bagli || !filo || !yoneticiMiAl() || filo.uyeler.length >= FILO_MAX_UYE || !hedefId || davetGonderildiMi(hedefId)) return false;
    const ok = ag.filoDavetYolla(hedefId);
    if (ok) {
      gonderilenDavetler.set(hedefId, Date.now() + 15000);
      setTimeout(() => {
        if ((gonderilenDavetler.get(hedefId) || 0) <= Date.now()) {
          gonderilenDavetler.delete(hedefId);
          onDurumDegisti?.();
          ciz();
        }
      }, 15200);
      onDurumDegisti?.();
      ciz();
    }
    return ok;
  }

  function filoUstBaslik() {
    const reisAd = filo.uyeler.find(u => u.no === filo.reis)?.ad || 'Kaptan';
    const sayi1 = (n, ad) => `<span><b>${n}</b>${ad}</span>`;
    return ust(esc(filo.ad), `Başkan <b>${esc(reisAd)}</b>`, {
      arma: `<span class="fp-arma">${celenk(armaCelenk(filoSeviyeBilgi(filo.emek).seviye))}${filoArma(filo.kisaltma, filo.renk)}</span>`, renk: filo.renk,
      sayilar: `<div class="fp-sayilar">${sayi1(filoSeviyeBilgi(filo.emek).seviye, 'Filo Seviyesi')}${sayi1(denizlerimiz().length, 'Deniz')}${sayi1(`${filo.uyeler.length}/${FILO_MAX_UYE}`, 'Kaptan')}</div>`
    });
  }

  const gunAl = () => tsiSaatBilgi().gunAnahtar;
  const kereste = (n, boyut = 15) => `<span class="para-deger">${keresteIkonHTML(boyut)}<span>${sayi(n)} Kereste</span></span>`;
  function seviyeSeridi() {
    const b = filoSeviyeBilgi(filo.emek), sonraki = Object.entries(FILO_SEVIYE_ODUL).find(([sv]) => +sv > b.seviye);
    return `<div class="fp-seviye fp-kart"><div class="fp-seviye-no"><b>${b.seviye}</b><span>Filo Seviyesi</span></div>
      <div class="fp-seviye-ic"><div class="fp-seviye-ust"><b>${b.son ? `${sayi(b.emek)} Emek` : `${sayi(b.emek)} / ${sayi(b.hedef)} Emek`}</b><span>Bugün <em>+${sayi(filoEmekBugun(filo, gunAl()))}</em></span></div>
        <div class="fp-bar"><div style="width:${(b.oran * 100).toFixed(1)}%"></div></div>
        ${sonraki ? `<small>Seviye ${sonraki[0]}: ${sonraki[1]}</small>` : ''}</div></div>`;
  }

  function duyuruFormBagla() {
    const df = bul('#fp-duyuru-form');
    if (!df) return;
    const inp = bul('#fp-duyuru-girdi');
    inp?.addEventListener('input', e => { duyuruTaslak = e.target.value; });
    df.addEventListener('submit', e => {
      e.preventDefault();
      const metin = filoDuyuruTemizle(inp?.value || '');
      duyuruDuzenle = false;
      const ag = agAl();
      if (ag?.bagli) {
        ag.filoDuyuruYolla?.(metin);
      } else if (filo) {
        filo = filoNormalle({ ...filo, duyuru: metin, duyuruYazan: profil.veri.ad || 'Kaptan', duyuruZaman: Date.now(), surum: (filo.surum || 1) + 1 });
        profil.veri.filoKopya = filo;
        profil.kaydet();
        bildir?.(metin ? '📢 Filo duyurusu güncellendi.' : '📢 Filo duyurusu temizlendi.', '#ffd56b');
      }
      sonImza = '';
      ciz();
    });
    setTimeout(() => inp?.focus(), 0);
  }

  // ---- 1) Üyeler: tek liste; Başkan, Yöneticiler, sonra üyeler ----
  /** Aynı denizdeki üyenin canlı bilgisi (seviye, rütbe, grup); başka denizdeyse sunucunun son bildirdiği */
  function uyeleriAl() {
    const ag = agAl();
    const canli = new Map((ag?.bagli ? ag.profiller : []).filter(p => p.uyeNo).map(p => [p.uyeNo, p]));
    const SIRA = { reis: 0, subay: 1, kaptan: 2 };
    return filo.uyeler.map(u => {
      const p = canli.get(u.no), ben = u.no === benNo;
      const v = ben ? { seviye: profil.veri.seviye, rutbeSv: profil.rutbeBilgiAl?.()?.sv } : p || u;
      return {
        no: u.no, ad: u.ad, ben, konum: filoRutbeBul(filo, u.no),
        seviye: Number(v.seviye) || 1, rutbeSv: Number(v.rutbeSv) || 1,
        acik: ben || !!u.cevrimici, harita: ben ? aktifHaritaAl() : u.harita || '',
        grupId: p?.grupId || '', emek: uyeEmekBugun(u, gunAl())
      };
    }).sort((a, b) => SIRA[a.konum] - SIRA[b.konum] || b.acik - a.acik || b.rutbeSv - a.rutbeSv || b.seviye - a.seviye);
  }

  // Üyenin filodaki yeri: rütbesi, bugünkü sırası, verdikleri
  function yerimKarti(uyeler) {
    const u = uyeler.find(x => x.ben), kayit = filo.uyeler.find(x => x.no === benNo);
    if (!u) return '';
    const sira = uyeler.filter(x => x.emek > u.emek).length + 1;
    return `<section class="fp-kart fp-yerim">${rutbeMadalyonSvg(u.rutbeSv)}<div><b>${esc(u.ad)}</b><small>${KONUM_AD[u.konum]} · ${esc(rutbeBul(u.rutbeSv).ad)}</small></div>
      <p>${u.emek ? `Bugün filonun <b>${sira}. emekçisisin</b>` : 'Bugün daha Emek kazanmadın'}</p>
      <div class="fp-yerim-deger"><span>Bugünkü Emek<b>${u.emek} / ${EMEK_GUN_TAVAN}</b></span><span>Verdiğin Altın<b>${sayi(kayit?.bagisAltin)}</b></span><span>Verdiğin İnci<b>${sayi(kayit?.bagisInci)}</b></span></div></section>`;
  }
  function denizKarti() {
    const l = denizlerimiz();
    return `<section class="fp-kart"><h3>Denizlerimiz</h3>${l.length ? `<div class="fp-denizler">${l.map(([h, d]) => `<button type="button" data-fp="deniz_ac" data-v="${h}" style="background-image:url(${filoResmi(h, 'kucuk')})"><b>${esc(HARITA_AD[h] || h)}</b><small>${gunSay(d) ? `${gunSay(d)} gündür bizim` : 'Bugün alındı'}</small></button>`).join('')}</div>`
      : '<p class="fp-bos">Daha bir denizimiz yok. İlk adayı alın, sayfanız o adanın önünde açılsın.</p><button type="button" class="fd ana" data-fp="sekme" data-v="ada">Adalara Bak</button>'}</section>`;
  }

  function kadroCiz() {
    const yoneticiMi = yoneticiMiAl();
    const ag = agAl();
    const uyeler = uyeleriAl();
    const grubum = ag?.bagli ? ag.profiller.find(p => p.id === ag.id)?.grupId || '' : '';
    const imza = JSON.stringify(['filom', denizlerimiz().map(([h]) => h), filo, benNo, onay, duyuruDuzenle, !!ag?.bagli, grubum, uyeler, uyeler.map(u => davetGonderildiMi(`grup:${u.no}`))]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = kaydirAl();

    const grupHucre = u => {
      if (u.ben || !u.acik || !ag?.bagli) return '';
      if (grubum && u.grupId === grubum) return '<span class="fp-durum acik">Grubunda</span>';
      const yollandi = davetGonderildiMi(`grup:${u.no}`);
      return `<button type="button" class="fd" data-fp="grup_davet" data-v="${esc(u.no)}"${yollandi ? ' disabled' : ''}>${yollandi ? 'Gönderildi' : 'Gruba Davet Et'}</button>`;
    };
    const durum = u => `<span class="fp-durum${u.acik ? ' acik' : ''}">${u.acik ? `● ${esc(HARITA_AD[u.harita] || 'Denizde')}` : 'Çevrimdışı'}</span>`;
    const satir = u => `<tr class="${u.ben ? 'benim' : ''}${u.acik ? '' : ' kapali'}">
        <td><span class="fp-rutbe ${u.konum}">${KONUM_AD[u.konum]}</span></td>
        <td><span class="fp-uye">${rutbeMadalyonSvg(u.rutbeSv)}<span><b>${esc(u.ad)}${u.ben ? '<i class="kkl-sv">Sen</i>' : ''}</b><small>${esc(rutbeBul(u.rutbeSv).ad)}</small></span></span></td>
        <td class="orta"><b class="fp-uye-sv">${u.seviye}</b></td>
        <td class="orta"><span class="fp-emek${u.emek >= EMEK_GUN_TAVAN ? ' tam' : ''}"><i style="width:${u.emek}%"></i><b>${u.emek}</b></span></td>
        <td>${durum(u)}</td>
        <td class="sag">${grupHucre(u)}</td>
      </tr>`;

    const aktifSay = filo.aktif ?? filo.uyeler.filter(u => u.aktif).length;
    const bonus = Math.round((filoHasarCarpani(aktifSay) - 1) * 100), pvpBonus = +((filoPvpHasarCarpani(aktifSay) - 1) * 100).toFixed(1);
    pencere.innerHTML = `${filoUstBaslik()}
      <div class="fp-uye-sayfa"><div>
      ${duyuruBandHtml()}
      <div class="fp-bolum-bas"><b>${uyeler.filter(u => u.acik).length} kaptan denizde</b><span>Bugünkü hasar bonusu <em>+%${bonus}</em> · oyunculara karşı <em>+%${pvpBonus}</em></span></div>
      <div class="kkl-tablo-sarma"><table class="kkl-tablo fp-uyeler"><thead><tr><th>Konum</th><th>Kaptan</th><th class="orta">Seviye</th><th class="orta">Bugünkü Emek</th><th>Durum</th><th></th></tr></thead><tbody>${uyeler.map(satir).join('')}</tbody></table></div>
      </div><aside>${yerimKarti(uyeler)}${denizKarti()}${seviyeSeridi()}</aside></div>
      ${!yoneticiMi ? `<div class="fp-alt"><span class="${onay === 'ayril' ? 'hata' : ''}">${onay === 'ayril' ? 'Geri dönmek için yeniden davet veya başvuru gerekir.' : ''}</span>
        <button type="button" class="fd tehlike" data-fp="ayril">${onay === 'ayril' ? 'Evet, Ayrıl' : 'Filodan Ayrıl'}</button></div>` : ''}`;
    duyuruFormBagla();
    kaydirVer(kaydir);
  }

  // ---- 2) Filo Kaçakçısı (1+ Ada ile açılır · 10+ Gün Hakimiyet ile üst kademe mallar açılır) ----
  function kacakciKayitAl() {
    const v = profil.veri;
    const gun = tsiSaatBilgi().gunAnahtar;
    const hafta = filoHaftaAnahtari();
    if (!v.kacakciAlim || typeof v.kacakciAlim !== 'object') v.kacakciAlim = { gun, hafta, gunluk: {}, haftalik: {} };
    if (v.kacakciAlim.gun !== gun) { v.kacakciAlim.gun = gun; v.kacakciAlim.gunluk = {}; }
    if (v.kacakciAlim.hafta !== hafta) { v.kacakciAlim.hafta = hafta; v.kacakciAlim.haftalik = {}; }
    return v.kacakciAlim;
  }
  // Filo Adası da kale adaları gibi sayılır
  const adaHakimiyeti = () => {
    const filoAdalari = Object.fromEntries(Object.entries(ada.hepsi()).map(([h, d]) => [`filo_${h}`, { sahipFiloId: d.sahip?.id, sonFetihMs: d.fetihMs }]));
    return filoAdaHakimiyetBilgi(filo.id, { ...filoAdalariTemizle(profil.veri.filoAdalari), ...filoAdalari });
  };
  function kacakciIkon(tip, gemiId = '') {
    if (gemiId) {
      const portre = gemiPortreleriAl?.()?.[gemiId];
      if (portre) return portre;
      return guverteInciImg;
    }
    if (tip === 'kar') return karGulleImg;
    if (tip === 'barut') return barutImg;
    if (tip === 'mayin') return mayinIkonImg;
    if (tip === 'guverte') return guverteAhsapImg;
    if (tip === 'guverte_inci') return guverteInciImg;
    if (tip === 'inci_top') return inciTopGorselAl(3);
    return demirGulleImg;
  }
  function kacakciCiz() {
    const v = profil.veri;
    const hakim = adaHakimiyeti();
    const kayit = kacakciKayitAl();
    const yoneticiMi = yoneticiMiAl();
    const portreVar = !!(gemiPortreleriAl?.()?.kraliyet_kalyonu);
    if (!portreVar) onKacakciAc?.();
    const imza = JSON.stringify(['kacakci', filo.id, filo.hazineAltin, v.altin, v.inci, hakim, kayit, yoneticiMi, v.sahipGemiler, v.gemiModeli, portreVar]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = kaydirAl();

    const kartHtml = m => {
      const gemiMi = !!m.gemiId;
      const gemiSahip = !!(gemiMi && Array.isArray(v.sahipGemiler) && v.sahipGemiler.includes(m.gemiId));
      const gemiAktif = !!(gemiMi && v.gemiModeli === m.gemiId);
      const kSayi = gemiMi
        ? (gemiSahip ? 1 : 0)
        : m.para === 'hazine'
          ? ((filo?.uyeler?.find(u => u.no === benNo)?.kacakHazineGun === gunAl()) || (kayit.gunluk[m.id] || 0) ? 1 : 0)
          : (m.periyot === 'hafta' ? (kayit.haftalik[m.id] || 0) : (kayit.gunluk[m.id] || 0));
      const kalan = Math.max(0, m.limit - kSayi);
      const adaYeter = hakim.adaSayi >= (m.gerekAda || 1);
      const gunYeter = hakim.enUzunGun >= (m.gerekGun || 0);
      const yetkiYeter = !m.yoneticiGerek || yoneticiMi;
      const bakiyeYeter = m.para === 'inci'
        ? (v.inci || 0) >= m.fiyat
        : m.para === 'hazine'
          ? (filo.hazineAltin || 0) >= m.fiyat
          : (v.altin || 0) >= m.fiyat;
      const acikMi = gemiSahip || (adaYeter && gunYeter && yetkiYeter && kalan > 0);
      const kilitSebep = gemiSahip
        ? ''
        : !adaYeter
          ? 'Ada gerekli'
          : !gunYeter
            ? `${hakim.enUzunGun} / ${m.gerekGun} gün`
            : !yetkiYeter
              ? 'Başkan ve Yönetici alır'
              : kalan <= 0
                ? `${m.periyot === 'hafta' ? 'Bu hafta' : 'Bugün'} alındı`
                : '';
      const bedelHtml = m.para === 'inci'
        ? paraMetinHTML(m.fiyat, 'inci', { boyut: 14 })
        : m.para === 'hazine'
          ? `${altinIkonHTML(14)}<span>${sayi(m.fiyat)} (kasadan)</span>`
          : paraMetinHTML(m.fiyat, 'altin', { boyut: 14 });
      const aksHtml = gemiAktif
        ? `<span class="fp-rozet-pasif">Denizde</span>`
        : gemiSahip
          ? `<button type="button" class="fd ana" data-fp="kacak_gemi_sec" data-v="${m.gemiId}">Gemiye Geç</button>`
          : kilitSebep
            ? `<span class="fp-rozet-pasif">${kilitSebep}</span>${bedelHtml}`
            : `<button type="button" class="fd ana" data-fp="kacak_al" data-v="${m.id}"${bakiyeYeter ? '' : ' disabled'}>Al · ${bedelHtml}</button>`;
      const limitEtiket = gemiMi
        ? 'Kalıcı'
        : `${kalan}/${m.limit} ${m.periyot === 'hafta' ? 'bu hafta' : 'bugün'}`;
      return `<div class="fp-kac-kart${acikMi ? '' : ' kilitli'}${m.gerekGun >= 10 ? ' kidemli' : ''}">
        <div class="fp-kac-ust">
          <div class="fp-kac-ikon"${gemiMi ? ' style="width:66px;height:46px;padding:0;overflow:hidden"' : ''}><img src="${kacakciIkon(m.ikonTip, m.gemiId)}" alt="${esc(m.ad)}" draggable="false"${gemiMi ? ' style="width:100%;height:100%;object-fit:cover"' : ''}></div>
          <div class="fp-kac-bas">
            <div class="fp-kac-ad"><b>${esc(m.ad)}</b></div>
            <div class="fp-kac-ozet">${esc(m.ozet)}</div>
          </div>
        </div>
        <div class="fp-kac-alt">
          <span class="fp-kac-limit">${limitEtiket}</span>
          ${aksHtml}
        </div>
      </div>`;
    };

    const temelMallar = FILO_KACAKCI_MALLAR.filter(m => !(m.gerekGun >= 10));
    const kidemMallar = FILO_KACAKCI_MALLAR.filter(m => m.gerekGun >= 10);
    const gunYuzde = Math.min(100, Math.round((hakim.enUzunGun / 10) * 100));

    pencere.innerHTML = `${filoUstBaslik()}
      <div class="fp-kac-banner${hakim.adaSayi > 0 ? ' acik' : ''}">
        <div>
          <h3>${hakim.adaSayi > 0 ? 'Tezgâh açık' : 'Tezgâh kapalı'}</h3>
          <p>${hakim.adaSayi > 0 ? 'Adanı 10 gün elinde tut, alttaki mallar da açılsın.' : 'Kaçakçı yalnız adası olan filolara satar.'}</p>
        </div>
        ${hakim.adaSayi > 0
          ? `<div class="fp-kac-hakim"><b>${Math.min(10, hakim.enUzunGun)} / 10 gün</b><div class="fp-bar"><div style="width:${gunYuzde}%"></div></div></div>`
          : '<button type="button" class="fd ana" data-fp="sekme" data-v="ada">Adalara Git</button>'}
      </div>
      <div class="fp-bolum-bas"><b>Ada Sahiplerine</b></div>
      <div class="fp-kac-grid">${temelMallar.map(kartHtml).join('')}</div>
      <div class="fp-bolum-bas fp-ara"><b>10 Gün Elinde Tutanlara</b></div>
      <div class="fp-kac-grid">${kidemMallar.map(kartHtml).join('')}</div>`;
    kaydirVer(kaydir);
  }

  function kacakciSatinAl(malId) {
    if (!filo) return;
    const m = FILO_KACAKCI_MALLAR.find(x => x.id === malId);
    if (!m) return;
    const v = profil.veri;
    const hakim = adaHakimiyeti();
    if (hakim.adaSayi < (m.gerekAda || 1)) { bildir?.('Önce filonun bir adası olmalı.', '#ff8470'); return; }
    if (hakim.enUzunGun < (m.gerekGun || 0)) { bildir?.(`⏳ Bu mal için adanı en az ${m.gerekGun} gün elinde tutmalısın (${hakim.enUzunGun}/${m.gerekGun}).`, '#ffd56b'); return; }
    if (m.yoneticiGerek && !yoneticiMiAl()) { bildir?.('🔒 Bunu yalnız Filo Başkanı ve Yöneticiler açabilir.', '#ff8470'); return; }

    const kayit = kacakciKayitAl();
    const havuz = m.periyot === 'hafta' ? kayit.haftalik : kayit.gunluk;
    if (m.gemiId) {
      if (Array.isArray(v.sahipGemiler) && v.sahipGemiler.includes(m.gemiId)) {
        bildir?.('Bu sancak gemisine zaten sahipsin!', '#ffd56b');
        return;
      }
    } else if ((havuz[m.id] || 0) >= m.limit) {
      bildir?.('Bu mal için dönem limitin doldu.', '#ffd56b');
      return;
    }

    if (m.para === 'inci' && (v.inci || 0) < m.fiyat) { bildir?.('Yeterli İnci yok!', '#ff8470'); return; }
    if (m.para === 'altin' && (v.altin || 0) < m.fiyat) { bildir?.('Yeterli Altın yok!', '#ff8470'); return; }
    if (m.para === 'hazine' && (filo.hazineAltin || 0) < m.fiyat) { bildir?.('Filo Kasasında yeterli Altın yok!', '#ff8470'); return; }

    // Çevrimiçi oyunda Filo Kasası İkmali sunucu kasasından yetkili düşülür ve Defter'e yazılır
    if (m.para === 'hazine' && agAl()?.bagli) {
      if (filo?.uyeler?.find(u => u.no === benNo)?.kacakHazineGun === gunAl()) {
        bildir?.('Bugünkü Filo Kasası İkmali hakkını kullandın.', '#ffd56b');
        return;
      }
      agAl().filoKacakciHazineYolla?.(m.id);
      return;
    }

    // Bedel tahsilatı
    if (m.para === 'inci') profil.inciEkle(-m.fiyat);
    else if (m.para === 'altin') profil.altinEkle(-m.fiyat);
    else if (m.para === 'hazine') {
      const gun = gunAl();
      const uyeler = (filo.uyeler || []).map(u => u.no === benNo ? { ...u, kacakHazineGun: gun } : u);
      filo = filoNormalle({ ...filo, uyeler, hazineAltin: Math.max(0, (filo.hazineAltin || 0) - m.fiyat), surum: (filo.surum || 1) + 1 });
      defterYaz(filo, 'kacakci', { kim: v.ad || 'Kaptan', ek: m.ad, altin: -m.fiyat });
      v.filoKopya = filo;
    }

    if (m.gemiId) {
      const model = GEMI_MODELLERI.find(g => g.id === m.gemiId);
      profil.gemiHediyeAc?.(m.gemiId);
      profil.gemiSec?.(m.gemiId);
      if (model) gemiDegisti?.(model, true);
      profil.kaydet();
      ekonomiGuncelle?.();
      ses?.satinAl?.();
      bildir?.(`👑 Filo Kaçakçısı'ndan açıldı: ${m.ad}!`, '#ffd97a');
      sonImza = '';
      ciz();
      return;
    }

    if (!v.cephane) v.cephane = {};
    let harHedefNot = '';
    if (m.id === 'kacak_cephane') {
      v.cephane.demir = (v.cephane.demir || 0) + 2000;
      v.cephane.barut = (v.cephane.barut || 0) + 1500;
      v.cephane.fici = (v.cephane.fici || 0) + 15;
    } else if (m.id === 'kacak_kar') {
      v.cephane.kar = (v.cephane.kar || 0) + 1000;
    } else if (m.id === 'kacak_har' || m.id === 'kacak_tam_har') {
      if (!v.demirciHar) v.demirciHar = { 1: 0, 2: 0, 3: 0, 4: 0 };
      const topSay = env?.inciTopSayilari?.() || {};
      const hedefSv =
        [4, 3, 2, 1].find(sv => (topSay[sv] || 0) > 0 && (Number(v.demirciHar[sv]) || 0) < 100) ||
        [1, 2, 3, 4].find(sv => (Number(v.demirciHar[sv]) || 0) < 100) ||
        1;
      v.demirciHar[hedefSv] = m.id === 'kacak_tam_har' ? 100 : Math.min(100, (Number(v.demirciHar[hedefSv]) || 0) + 35);
      harHedefNot = ` (Sv.${hedefSv}→Sv.${hedefSv + 1} · %${v.demirciHar[hedefSv]})`;
    } else if (m.id === 'kacak_inci_top') {
      const top = topOlustur(3, null, () => 0.001, true);
      env?.esyaEkle?.(top);
    } else if (m.id === 'kacak_ruh_sandik') {
      v.ruhKristal = (v.ruhKristal || 0) + 2;
      profil.inciEkle(120);
      v.cephane.barut = (v.cephane.barut || 0) + 1500;
    } else if (m.id === 'kacak_hazine_ikmal') {
      v.cephane.demir = (v.cephane.demir || 0) + 1000;
      v.cephane.barut = (v.cephane.barut || 0) + 500;
      profil.inciEkle(25);
    }

    havuz[m.id] = (havuz[m.id] || 0) + 1;
    profil.kaydet();
    ekonomiGuncelle?.();
    ses?.satinAl?.();
    bildir?.(`🕵️ Kaçakçıdan alındı: ${m.ad} (${m.ozet})${harHedefNot}!`, '#72ffb8');
    sonImza = '';
    ciz();
  }

  // ---- 3) Yönetim Sekmesi (yalnız Filo Başkanı ve Yöneticiler) ----
  function yonetimCiz() {
    const reisMi = filo.reis === benNo;
    const tek = filo.uyeler.length === 1;
    const ag = agAl();
    const bosYer = filo.uyeler.length < FILO_MAX_UYE;
    const adaylar = ag?.bagli && bosYer ? (gorunurKaptanlarAl?.() || []).filter(p => p.id !== ag.id && !p.filoKisaltma) : [];
    const basvurular = Array.isArray(filo.basvurular) ? filo.basvurular : [];
    const vergiKilit = filoVergiKilidi(filo) / 1000, vergiAday = vergiKilit <= 0 && onay.startsWith('vergi_') ? onay.slice(6) : '';
    const vergiYaziyor = document.activeElement?.id === 'fp-vergi-girdi';
    const imza = JSON.stringify(['yonetim', vergiKilit > 0 && insaSureMetni(vergiKilit), filo, benNo, onay, duyuruDuzenle, !!ag?.bagli, adaylar.map(p => [p.id, p.ad, p.seviye, davetGonderildiMi(p.id)])]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = kaydirAl();
    const uyeler = uyeleriAl();
    const yonetim = uyeler.filter(u => u.konum !== 'kaptan'), digerleri = uyeler.filter(u => u.konum === 'kaptan');
    const tavan = filoYoneticiTavan(filo), yer = yonetim.length - 1 < tavan;
    const satir = (ad, ek, dugmeler) => `<div class="fp-satir"><span class="fp-satir-ad">${ad}${ek}</span><span class="fp-satir-aks">${dugmeler}</span></div>`;
    const bolum = (ad, not, ic) => `<section class="fp-bolum"><div class="fp-bolum-bas"><b>${ad}</b><span>${not}</span></div>${ic}</section>`;
    const sv = n => ` <i class="kkl-sv">Sv.${Number(n) || 1}</i>`;
    const filoBilgiBul = id => (filo.muttefikOzet || []).find(x => x.id === id)
      || (filo.dusmanOzet || []).find(x => x.id === id)
      || (filo.muttefikGelenOzet || []).find(x => x.id === id)
      || tumFilolar.find(x => x.id === id)
      || CEVRIMDISI_FILOLAR.find(x => x.id === id)
      || { id, ad: id, kisaltma: 'FLO', renk: '#d4a756' };
    const mutList = (filo.muttefikler || []).map(filoBilgiBul);
    const dusList = (filo.dusmanlar || []).map(filoBilgiBul);
    const gelenTeklif = (filo.muttefikGelen || []).map(filoBilgiBul);
    const mutDolu = mutList.length >= FILO_MAX_MUTTEFIK;
    const dipSatir = (f, dugmeler) => satir(`<span class="fp-mini-arma">${filoArma(f.kisaltma, f.renk)}</span><b>${esc(f.ad)}</b>`, ` <i class="kkl-sv">[${esc(f.kisaltma)}]</i>`, dugmeler);

    pencere.innerHTML = `${filoUstBaslik()}
      ${duyuruBandHtml()}
      ${gelenTeklif.length ? bolum('Müttefiklik Teklifleri', `${gelenTeklif.length} bekliyor`, gelenTeklif.map(f => dipSatir(f,
        `<button type="button" class="fd ana" data-fp="diplomasi" data-islem="muttefik_kabul" data-v="${esc(f.id)}"${mutDolu ? ' disabled' : ''}>Kabul</button>
         <button type="button" class="fd tehlike" data-fp="diplomasi" data-islem="muttefik_red" data-v="${esc(f.id)}">Red</button>`)).join('')) : ''}
      ${bolum('Filo Diplomasisi', `Müttefik ${mutList.length} / ${FILO_MAX_MUTTEFIK} · Düşman ${dusList.length} · Tüm Filolar sekmesinden seçilir`,
        `${mutList.length ? mutList.map(f => dipSatir(f, `<span class="fp-rozet-ok">🤝 Müttefik</span><button type="button" class="fd" data-fp="diplomasi" data-islem="muttefik_boz" data-v="${esc(f.id)}">Boz</button>`)).join('') : '<p class="fp-bos">Henüz müttefik filo yok (müttefik gemiler ve ada kuleleri birbirini vurmaz).</p>'}
         ${dusList.length ? dusList.map(f => dipSatir(f, `<span class="fp-rozet-dusman">⚔ Düşman</span><button type="button" class="fd" data-fp="diplomasi" data-islem="dusman_cikar" data-v="${esc(f.id)}">Çıkar</button>`)).join('') : ''}`)}
      ${basvurular.length ? bolum('Başvurular', `${basvurular.length} bekliyor`, basvurular.map(b => satir(`<b>${esc(b.ad)}</b>`, `${sv(b.seviye)}<small class="fp-bas-not">${esc(b.not)}</small>`,
        `<button type="button" class="fd ana" data-fp="basvuru_kabul" data-v="${esc(b.no)}">Kabul</button>
         <button type="button" class="fd tehlike" data-fp="basvuru_red" data-v="${esc(b.no)}">Red</button>`)).join('')) : ''}
      ${bolum('Yöneticiler', `${yonetim.length - 1} / ${tavan}`, yonetim.map(u => satir(`<span class="fp-rutbe ${u.konum}">${KONUM_AD[u.konum]}</span><b>${esc(u.ad)}</b>`, sv(u.seviye),
        reisMi && u.konum === 'subay' ? `<button type="button" class="fd" data-fp="subay" data-v="${u.no}" data-subay="0">Görevden Al</button>` : '')).join(''))}
      ${digerleri.length ? bolum('Üyeler', digerleri.length, digerleri.map(u => satir(`<b>${esc(u.ad)}</b>`, sv(u.seviye), !reisMi ? '' :
        `${yer ? `<button type="button" class="fd" data-fp="subay" data-v="${u.no}" data-subay="1">Yönetici Yap</button>` : ''}
         <button type="button" class="fd tehlike" data-fp="cikar" data-v="${u.no}">${onay === u.no ? 'Emin misin?' : 'Çıkar'}</button>`)).join('')) : ''}
      ${bolum('Kaptan Davet Et', 'Yakındaki filosuz kaptanlar', adaylar.length ? adaylar.map(p => {
        const yollandi = davetGonderildiMi(p.id);
        return satir(`<b>${esc(p.ad)}</b>`, sv(p.seviye), `<button type="button" class="fd" data-fp="davet" data-v="${esc(p.id)}"${yollandi ? ' disabled' : ''}>${yollandi ? 'Gönderildi' : 'Davet Et'}</button>`);
      }).join('') : `<p class="fp-bos">${bosYer ? 'Yakında filosuz kaptan yok.' : 'Filo dolu.'}</p>`)}
      ${bolum('Üye Vergisi', vergiKilit > 0 ? `${insaSureMetni(vergiKilit)} sonra değiştirilebilir` : 'Değişince 12 saat kilitlenir', `<p class="fp-bos">Üyelerin kazandığı altından Filo Kasasına giden pay. Günde bir kez, gece 00:00'da alınır.</p>
        ${vergiAday ? `<div class="fp-vergi-yaz onay"><p><b>Emin misin?</b> Günlük vergi <b>%${vergiAday}</b> olacak. Bir daha ancak 12 saat sonra değiştirebilirsin.</p>
          <button type="button" class="fd ana" data-fp="vergi" data-v="${vergiAday}">Evet, Onayla</button><button type="button" class="fd" data-fp="vergi_vazgec">Vazgeç</button></div>`
          : `<div class="fp-vergi-yaz"><label><i>%</i><input type="text" class="fp-basvuru-girdi" id="fp-vergi-girdi" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="Günlük üye vergisi, yüzde" value="${vergiTaslak ?? filoVergiTemizle(filo.vergiOran)}"${vergiKilit > 0 ? ' disabled' : ''}></label>
          <button type="button" class="fd ana" data-fp="vergi"${vergiKilit > 0 ? ' disabled' : ''}>Belirle</button><span>0 ile ${FILO_MAX_VERGI} arası</span></div>`}`)}
      ${bolum('Arma Rengi', reisMi ? '' : 'Başkan belirler', `<div class="${reisMi ? '' : 'fp-pasif-alan'}">${renkler(filo.renk)}</div>`)}
      <div class="fp-alt"><span class="${onay === 'ayril' ? 'hata' : ''}">${onay !== 'ayril' ? '' : tek ? 'Filo tamamen dağılır, altın geri gelmez.' : reisMi ? 'Başkanlık devredilir.' : 'Geri dönmek için yeniden davet gerekir.'}</span>
        <button type="button" class="fd tehlike" data-fp="ayril">${onay === 'ayril' ? 'Evet, Ayrıl' : 'Filodan Ayrıl'}</button></div>`;
    duyuruFormBagla();
    const vergiGirdi = bul('#fp-vergi-girdi');
    vergiGirdi?.addEventListener('input', () => { vergiTaslak = vergiGirdi.value; });
    vergiGirdi?.addEventListener('keydown', e => { if (e.key === 'Enter') bul('[data-fp="vergi"]')?.click(); });
    if (vergiYaziyor && vergiGirdi) { vergiGirdi.focus({ preventScroll: true }); vergiGirdi.setSelectionRange(9, 9); } // sayfa yenilenince yazmaya devam
    kaydirVer(kaydir);
  }

  // Hangi denizin marketinden ne geldi: yalnız Başkan ve Yöneticiler görür
  function haracBolumu() {
    if (!yoneticiMiAl()) return '';
    const l = vergiKazancOzet(filo, Date.now(), FILO_ADA_HARITALAR.filter(h => adaDostMu(ada.al(h), filo.id)));
    const top = alan => l.reduce((t, x) => t + x[alan], 0), p = (n, tur) => `<span>${paraMetinHTML(n, tur, { boyut: 15 })}</span>`;
    const satir = (ad, x, ek = '') => `<div class="fp-satir fp-harac${ek}"><span class="fp-satir-ad"><b>${ad}</b></span>${p(x.gunAltin, 'altin')}${p(x.gunInci, 'inci')}${p(x.altin, 'altin')}${p(x.inci, 'inci')}</div>`;
    return `<section class="fp-bolum">
        <div class="fp-bolum-bas"><b>Filonun Haracı</b><span>Hâkim olduğunuz denizlerin marketinden</span></div>
        ${l.length ? `<div class="fp-satir fp-harac bas"><span>Harita</span><span>Son 24 Saat</span><span>Ömür Boyu</span></div>
        ${l.map(x => satir(esc(HARITA_AD[x.harita] || x.harita), x)).join('')}
        ${l.length > 1 ? satir('Toplam', { gunAltin: top('gunAltin'), gunInci: top('gunInci'), altin: top('altin'), inci: top('inci') }, ' toplam') : ''}` : '<p class="fp-bos">Bir Filo Adası alın: o denizin marketinden haraç kasanıza akar.</p>'}
      </section>`;
  }

  // ---- Filo Kasası: hazine, bağış, ayın ödülü, üyelerin katkısı ----
  function kasaCiz() {
    const gun = gunAl(), imza = JSON.stringify(['kasa', filo, Math.floor(Date.now() / 3600e3), FILO_ADA_HARITALAR.map(h => ada.al(h).sahip?.id), gun, onay, profil.veri.altin, profil.veri.inci]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = kaydirAl(), defterY = bul('.fp-defter-liste')?.scrollTop || 0;
    const dugme = (tur, m) => {
      const kod = `${tur}_${m}`;
      return `<button type="button" class="fp-bagis${onay === kod ? ' aktif' : ''}" data-fp="bagis" data-v="${kod}"${(profil.veri[tur] || 0) >= m ? '' : ' disabled'}>${onay === kod ? 'Emin misin?' : paraMetinHTML(m, tur, { boyut: 15 })}</button>`;
    };
    const ay = aylikAl(filo, gun), mesai = gunlukMesaiAl(filo, gun), bugunEmek = filoEmekBugun(filo, gun), emek = u => uyeEmekBugun(u, gun);
    const katki = [...filo.uyeler].sort((a, b) => emek(b) - emek(a) || (b.bagisAltin || 0) + (b.bagisInci || 0) * 100 - (a.bagisAltin || 0) - (a.bagisInci || 0) * 100);
    pencere.innerHTML = `${filoUstBaslik()}
      <div class="kkl-sicil-serit fp-serit fp-kasa">
        <div class="kkl-sicil-kutu"><span>Altın</span><b>${altinIkonHTML(22)} ${sayi(filo.hazineAltin)}</b></div>
        <div class="kkl-sicil-kutu"><span>İnci</span><b>${inciIkonHTML(22)} ${sayi(filo.hazineInci)}</b></div>
        <div class="kkl-sicil-kutu"><span>Kereste</span><b>${keresteIkonHTML(22)} ${sayi(filo.kereste)}</b></div>
        <div class="kkl-sicil-kutu"><span>Günlük Üye Vergisi</span><b>%${filoVergiTemizle(filo.vergiOran)}</b></div>
      </div>
      <div class="fp-kasa-govde"><div>
      <section class="fp-bolum">
        <div class="fp-bolum-bas"><b>Günlük Ortak Filo Mesaisi</b><span>Bugün toplam <em>${sayi(bugunEmek)} Emek</em></span></div>
        <div class="fp-aylik fp-mesai">${GUNLUK_MESAI_ODUL.map((o, i) => {
          const alt = i ? GUNLUK_MESAI_ODUL[i - 1].emek : 0, oran = Math.max(0, Math.min(1, (bugunEmek - alt) / (o.emek - alt))), tamam = mesai.alinan > i;
          return `<div class="fp-ay${tamam ? ' tamam' : ''}"><div class="fp-ay-ust"><b>${sayi(o.emek)} Emek</b>${tamam ? '<em>Kasada</em>' : ''}</div><div class="fp-bar"><div style="width:${(tamam ? 100 : oran * 100).toFixed(1)}%"></div></div><div class="fp-mesai-odul">${paraMetinHTML(o.altin, 'altin', { boyut: 14 })} · ${paraMetinHTML(o.inci, 'inci', { boyut: 14 })}</div></div>`;
        }).join('')}</div>
        <p class="fp-bos" style="margin-top:8px">Görev ve kervanlardan üyenin kazancı kesilmeden kasaya <b>+%10 Lonca Primi</b>, Sv.1–${CIRAK_MAX_SV} genç kaptanların 100 Emek ve seviye terfilerinden <b>+${CIRAK_ODUL.altin} Altın · +${CIRAK_ODUL.kereste} Kereste · +${CIRAK_ODUL.inci} İnci</b> Sancak Çıraklığı bereketi girer.</p>
      </section>
      ${haracBolumu()}
      <section class="fp-bolum">
        <div class="fp-bolum-bas"><b>Bağış Yap</b><span>Geri alınmaz</span></div>
        <div class="fp-bagislar">${BAGIS_ALTIN.map(m => dugme('altin', m)).join('')}${BAGIS_INCI.map(m => dugme('inci', m)).join('')}</div>
      </section>
      <section class="fp-bolum">
        <div class="fp-bolum-bas"><b>Ayın Ödülleri</b><span>Bu ay <em>${sayi(ay.npc)}</em> gemi batırıldı</span></div>
        <div class="fp-aylik">${AYLIK_ODUL.map((o, i) => {
          const alt = i ? AYLIK_ODUL[i - 1].npc : 0, oran = Math.max(0, Math.min(1, (ay.npc - alt) / (o.npc - alt))), tamam = ay.alinan > i;
          return `<div class="fp-ay${tamam ? ' tamam' : ''}"><div class="fp-ay-ust"><b>${sayi(o.npc)} gemi</b>${tamam ? '<em>Kasada</em>' : ''}</div><div class="fp-bar"><div style="width:${(tamam ? 100 : oran * 100).toFixed(1)}%"></div></div>${paraMetinHTML(o.inci, 'inci', { boyut: 16 })}</div>`;
        }).join('')}</div>
      </section>
      <section class="fp-bolum">
        <div class="fp-bolum-bas"><b>Üyelerin Katkısı</b><span>Emek bugün · bağış toplam</span></div>
        ${katki.map((u, i) => `<div class="fp-satir fp-katki"><span class="fp-satir-ad"><i class="fp-sira">${i + 1}</i><b>${esc(u.ad)}</b></span><span>${emek(u)} Emek</span><span>${paraMetinHTML(u.bagisAltin || 0, 'altin', { boyut: 15 })}</span><span>${paraMetinHTML(u.bagisInci || 0, 'inci', { boyut: 15 })}</span></div>`).join('')}
      </section>
      </div>${defterHTML(gun)}</div>`;
    kaydirVer(kaydir);
    bul('.fp-defter-liste').scrollTop = defterY;
  }

  // ---- Defter (Filo Kasası'nın sağ sütunu): kasaya giren ve çıkanlar, en yeni üstte, gün gün ----
  let defterT = 0;
  function defterIste(hemen = false) {
    if (!filo || sekme !== 'kasa' || (!hemen && Date.now() - defterT < 8000)) return;
    defterT = Date.now();
    agAl()?.filoDefterIste?.();
  }
  const DEFTER_AD = {
    vergi: () => 'Günlük üye vergisi', bagis: () => 'Bağış', odul: x => `Ayın ödülü · ${esc(x.e)}`, kacakci: x => `Filo Kaçakçısı · ${esc(x.e)}`,
    mesai: x => `Günlük Filo Mesaisi · ${esc(x.e)}`, cirak: x => `Sancak Çıraklığı · ${esc(x.e)}`,
    prim: x => `${esc(x.e || 'Lonca primi')}${x.h ? ` · ${esc(HARITA_AD[x.h] || x.h)}` : ''}`,
    sevkiyat: x => `${esc(x.e || 'Dökümhane Sevkiyatı')}`,
    harac: x => `Filonun Haracı · ${esc(HARITA_AD[x.h] || x.h)} marketi`, gorev: x => `Görev haracı · ${esc(HARITA_AD[x.h] || x.h)}`,
    kereste: x => `Kereste Kampı · ${esc(HARITA_AD[x.h] || x.h)}`, insaat: x => `${esc(x.e)} inşaatı · ${esc(HARITA_AD[x.h] || x.h)}`
  };
  function defterHTML(gun) {
    const tsi = { timeZone: 'Europe/Istanbul' };
    const gunBas = z => { const g = tsiSaatBilgi(z).gunAnahtar; return g === gun ? 'Bugün' : g === oncekiGun(gun) ? 'Dün' : new Date(z).toLocaleDateString('tr-TR', { ...tsi, day: 'numeric', month: 'long' }); };
    const tutar = (n, tur) => n ? `<span class="${n > 0 ? 'giren' : 'cikan'}">${n > 0 ? '+' : '−'}${tur === 'kereste' ? kereste(Math.abs(n)) : paraMetinHTML(Math.abs(n), tur, { boyut: 14 })}</span>` : '';
    let sonGun = '';
    return `<aside class="fp-defter"><div class="fp-bolum-bas"><b>Defter</b><span>Kasaya giren ve çıkanlar</span></div><div class="fp-defter-liste">${[...(filo.defter || [])].reverse().map(x => {
      const g = gunBas(x.z), bas = g === sonGun ? '' : `<h4>${g}</h4>`;
      sonGun = g;
      return `${bas}<div class="fp-defter-satir"><time>${new Date(x.z).toLocaleTimeString('tr-TR', { ...tsi, hour: '2-digit', minute: '2-digit' })}</time><span class="fp-defter-ad">${x.k ? `<b>${esc(x.k)}</b>` : ''}<span>${DEFTER_AD[x.t]?.(x) || ''}</span></span><span class="fp-defter-tutar">${tutar(x.a, 'altin')}${tutar(x.i, 'inci')}${tutar(x.w, 'kereste')}</span></div>`;
    }).join('') || '<p class="fp-bos">Defter boş. Kasaya giren ve çıkan her şey buraya yazılır.</p>'}</div></aside>`;
  }

  // ---- Adalar: Filo Adası (kuleleri yöneticiler geliştirir) ve kale adaları ----
  const deger = (ad, simdi, sonra) => `<div class="fp-ada-deger"><span>${ad}</span><b>${typeof simdi === 'number' ? sayi(simdi) : simdi}${sonra === undefined || sonra === null ? '' : ` <i>→ ${typeof sonra === 'number' ? sayi(sonra) : sonra}</i>`}</b></div>`;
  // Kule ve bina kartının ortak alt bölümü: süren inşaat ya da bedel kutuları + düğme (düğme yalnız Başkan ve Yöneticilere)
  function insaatAlt({ kalan, bedel, hedef, engel, saldiri, dugme, veri }) {
    if (!bedel) return '';
    if (kalan > 0) return `<div class="fp-insaat"><p><b>${hedef}. Seviye kuruluyor</b><span>${insaSureMetni(kalan)}</span></p><div class="fp-bar"><div style="width:${Math.round((1 - kalan / bedel.sn) * 100)}%"></div></div></div>`;
    const para = [['altin', 'Altın', altinIkonHTML(16), filo.hazineAltin], ['inci', 'İnci', inciIkonHTML(16), filo.hazineInci], ['kereste', 'Kereste', keresteIkonHTML(16), filo.kereste]].filter(([tur]) => bedel[tur]).map(([tur, ad, ikon, kasada]) => {
      const eksik = bedel[tur] - (kasada || 0);
      return `<span${eksik > 0 ? ' class="yok"' : ''}>${ikon}<b>${sayi(bedel[tur])}</b><small>${eksik > 0 ? `${sayi(eksik)} eksik` : ad}</small></span>`;
    }).join('');
    return `<div class="fp-ada-bedel">${para}<span><em aria-hidden="true">◷</em><b>${insaSureMetni(bedel.sn)}</b><small>İnşaat</small></span></div>
      ${yoneticiMiAl() ? `<button type="button" class="fd ana fp-gelistir" data-fp="${veri[0]}" data-v="${veri[1]}"${engel ? ` disabled title="${engel}"` : ''}>${saldiri ? 'Ada Saldırı Altında' : dugme}</button>` : ''}`;
  }
  function kuleKart(d, benim) {
    const k = d.kuleler[adaSecim], kalan = k.bitis ? Math.max(1, (k.bitis - Date.now()) / 1000) : 0;
    const bilgi = kuleSeviyesi(k.seviye), bedel = benim ? adaKuleBedeli(k) : null, yeni = bedel && kuleSeviyesi(bedel.hedef);
    const gorsel = (sv, yikik) => `<img src="/atolye_haritalar/map3/kule/${yikik ? 'yikik' : 'saglam'}${sv}.webp" alt="">`;
    const satir = (ad, alan) => deger(ad, k.yikik ? '—' : bilgi[alan], yeni?.[alan]);
    return `<div class="fp-yan-kutu">
      <div class="fp-bolum-bas"><b>${adaSecim + 1}. Kule</b><span>${k.yikik ? 'Yıkık' : `Seviye ${k.seviye} / ${KULE_MAX_SEVIYE}`}</span></div>
      <div class="fp-ada-detay">
        ${gorsel(k.seviye, k.yikik)}${bedel ? `<span class="fp-ada-ok">➜</span>${gorsel(bedel.hedef, false)}` : ''}
        <div class="fp-ada-metin">${satir('Darbe Puanı', 'maxHp')}${satir('Hasar', 'bazHasar')}${satir('Zırh', 'zirh')}</div>
      </div>
      ${insaatAlt({ kalan, bedel, hedef: bedel?.hedef, saldiri: ada.saldirida(adaHaritaAl()), engel: benim && !kalan ? adaKuleEngeli(d, filo, benNo, adaSecim, Date.now()) : '', dugme: k.yikik ? 'Yeniden Kur' : `${bedel?.hedef}. Seviyeye Geliştir`, veri: ['ada_gelistir', adaSecim] })}
      ${benim && !yoneticiMiAl() ? '<p class="fp-bos">Kuleleri Filo Başkanı ve Yöneticiler geliştirir.</p>' : ''}
    </div>`;
  }
  // Bir binanın ne işe yaradığı, değerleri (şimdi → sonraki seviye) ve o binada yapılacak iş
  function binaBilgi(ad, d, benim) {
    const sv = d.binalar[ad].seviye, s2 = benim && BINALAR[ad].bedel[sv + 1] ? sv + 1 : 0, gun = gunAl();
    if (ad === 'kamp') {
      const emek = benim ? keresteEmek(filo, gun) : 0, saatlik = n => keresteSaatlik(n, emek);
      return {
        ne: 'Üyelerin Emeği arttıkça daha çok üretir',
        satirlar: deger('Saatte Kereste', saatlik(sv), s2 ? saatlik(s2) : null) + deger('Günde Kereste', saatlik(sv) * 24, s2 ? saatlik(s2) * 24 : null) + (benim ? deger('Filonun Emeği', emek) : '')
      };
    }
    if (ad === 'tersane') {
      const t = TERSANE_SEVIYELERI[sv - 1], y = s2 ? TERSANE_SEVIYELERI[s2 - 1] : {}, fark = alan => y[alan] === t[alan] ? null : y[alan];
      return {
        ne: d.sahip ? `Adayı korur. Şu an ${d.gemiStok} / ${t.hazir} gemi hazır.` : 'Ada vurulunca savunma gemisi çıkarır',
        satirlar: deger('Hazır Gemi', t.hazir, fark('hazir')) + deger('Aynı Anda Denizde', t.ayni, fark('ayni')) + deger('Çıkış Aralığı', `${t.cikis} sn`, y.cikis && `${y.cikis} sn`) + deger('Darbe Puanı', t.maxHp, y.maxHp) + deger('Hasar', t.bazHasar, y.bazHasar) + deger('Zırh', t.zirh, y.zirh)
      };
    }
    if (ad === 'dokumhane') {
      const kisi = benim ? filo.uyeler.find(u => u.no === benNo) : null;
      const dokumhaneMaxSv = benim ? filoBinaSeviyesi(ada.hepsi(), filo.id, 'dokumhane') : sv;
      const sevkiyatAcik = benim && filo.sevkiyatGun === gun;
      const sevkiyatAldim = benim && kisi?.sevkiyatGun === gun;
      const yetkili = yoneticiMiAl();
      const keresteYeter = (filo?.kereste || 0) >= KERESTE_SEVKIYAT_BEDEL;
      const sevkiyatHTML = !benim ? '' : sv < 4
        ? ''
        : sevkiyatAcik
          ? `<div class="fp-gulle"><img src="${karGulleImg}" alt=""><span><small>Kereste Sevkiyatı</small><b style="font:600 12.5px/1.35 -apple-system,sans-serif">+${sayi(KERESTE_SEVKIYAT_PAKET.demir)} Demir · +${sayi(KERESTE_SEVKIYAT_PAKET.kar)} Kar · +${sayi(KERESTE_SEVKIYAT_PAKET.barut)} Barut</b></span><button type="button" class="fd ana" data-fp="sevkiyat_al"${sevkiyatAldim ? ' disabled' : ''}>${sevkiyatAldim ? 'Alındı' : 'Al'}</button></div>`
          : yetkili
            ? `<div class="fp-gulle"><img src="${barutImg}" alt=""><span><small>Kereste Sevkiyatı</small><b style="font:600 12.5px/1.35 -apple-system,sans-serif">${KERESTE_SEVKIYAT_BEDEL} Kereste ile herkese ek gülle ve barut</b></span><button type="button" class="fd ana" data-fp="sevkiyat_baslat"${keresteYeter ? '' : ' disabled'}>Başlat</button></div>`
            : '<p class="fp-bos">Başkan veya Yöneticiler 400 Kereste ile bugünkü cephane sevkiyatını başlatabilir.</p>';
      const uye = benim ? filo.uyeler.length : 0, oyuncu = benim ? filoOyuncu(filo, gun) : 0, uret = n => gulleUretim(n, uye, oyuncu), alindi = gulleAlindi();
      const pay = `<div class="fp-gulle"><img src="${demirGulleImg}" alt=""><span><small>Bugünkü payın</small><b>${sayi(alindi && profil.veri.filoGulle?.gun === gun ? profil.veri.filoGulle.adet : uret(filoBinaSeviyesi(ada.hepsi(), filo?.id, ad)))} Demir Gülle</b></span>${alindi ? '<em>✓ Alındı</em>' : ''}</div>`;
      return {
        ne: 'Payın oyuna girince cephanene eklenir',
        satirlar: deger('Günlük Her Oyuncu İçin Üretilen Gülle', uret(sv), s2 ? uret(s2) : null) + (benim ? deger('Üye Sayısı', `${uye} <i>+%${uye * GULLE_UYE_EK}</i>`) + deger('Günlük Oyuncu', `${oyuncu} <i>+%${oyuncu * GULLE_OYUNCU_EK}</i>`) + (dokumhaneMaxSv < 4 ? deger('Kereste Sevkiyatı', 'Kapalı', s2 === 4 ? 'Açılır' : null) : '') : ''),
        ek: benim ? pay + sevkiyatHTML : ''
      };
    }
    const reisMi = benim && filo.reis === benNo, kilit = kesintiKilidi(d, Date.now()) / 1000, tavan = kesintiTavani(d), oran = kesintiOrani(d);
    const fiyat = o => o ? `%${Math.abs(o)} ${o > 0 ? 'pahalı' : 'ucuz'}` : 'Normal', isaretli = o => o > 0 ? `+${o}` : o < 0 ? `−${-o}` : '0';
    const secim = String(onay || '').startsWith('kesinti_') && reisMi && !(kilit > 0), aday = secim && onay !== 'kesinti_sec' ? +onay.slice(8) : null;
    return {
      ne: 'Bu denizin marketinden filoya haraç getirir',
      satirlar: deger('Fiyat Aralığı', `±%${tavan}`, s2 ? `±%${PAZAR_KESINTI[s2]}` : null) + deger('En Çok Haraç', `%${tavan * 2}`, s2 ? `%${PAZAR_KESINTI[s2] * 2}` : null) + deger('Filonun Haracı', `%${kesintiPayOrani(d)}`),
      ek: !benim ? '<p class="fp-bos">Bu denizin marketinden alınan her malda Filonun Haracı adanın sahibine gider.</p>'
        : secim ? `<div class="fp-vergi-satir fp-kesinti">${Array.from({ length: tavan * 2 + 1 }, (_, i) => i - tavan).map(o => `<button type="button" class="fp-vergi-btn${(aday ?? oran) === o ? ' aktif' : ''}" data-fp="kesinti" data-v="${o}"${o === d.kesinti.oran ? ' disabled' : ''}>${isaretli(o)}</button>`).join('')}</div>
          <p class="fp-bos">${aday === null ? 'Ucuzlatırsan alıcı çoğalır, haraç azalır.' : `Fiyatlar ${fiyat(aday).toLocaleLowerCase('tr-TR')}, haraç %${aday + tavan} olur. 12 saat değişmez. Onaylamak için tekrar bas.`}</p>`
          : `<div class="fp-gulle"><span><small>Market fiyatı</small><b>${fiyat(oran)}</b></span>${kilit > 0 ? `<small>${insaSureMetni(kilit)} sonra değişir</small>` : reisMi ? '<button type="button" class="fd" data-fp="kesinti_sec">Ayarla</button>' : '<small>Başkan belirler</small>'}</div>`
    };
  }
  const binaResmi = (ad, sv) => `<img src="${filoResmi(adaHaritaAl(), `ikon_${ad}${sv}`)}" alt="">`;
  // Başkasının adasında haritadan seçilen bina
  function binaKart(d) {
    const { ne, satirlar, ek = '' } = binaBilgi(adaSecim, d, false), sv = d.binalar[adaSecim].seviye;
    return `<div class="fp-yan-kutu">
      <div class="fp-bolum-bas"><b>${BINALAR[adaSecim].ad}</b><span>Seviye ${sv} / ${BINA_MAX_SEVIYE}</span></div>
      <div class="fp-bina-resim">${binaResmi(adaSecim, sv)}</div>
      <div class="fp-bina-deger">${satirlar}</div>${ek || `<p class="fp-bos">${ne}</p>`}
    </div>`;
  }
  // Filonun kendi adası: dört bina yan yana, bedeli ve düğmesiyle
  function binalarHTML(d) {
    const saldiri = ada.saldirida(adaHaritaAl());
    return `<div class="fp-binalar">${Object.keys(BINALAR).map(ad => {
      const b = d.binalar[ad], hedef = b.seviye + 1, bedel = BINALAR[ad].bedel[hedef], kalan = b.bitis ? Math.max(1, (b.bitis - Date.now()) / 1000) : 0, { ne, satirlar, ek = '' } = binaBilgi(ad, d, true);
      return `<section class="fp-bk">
        <div class="fp-bk-resim">${binaResmi(ad, b.seviye)}${bedel ? `<span>${binaResmi(ad, hedef)}<small>${hedef}. Seviye</small></span>` : ''}</div>
        <h4>${BINALAR[ad].ad}<span class="fp-pip" role="img" aria-label="Seviye ${b.seviye} / ${BINA_MAX_SEVIYE}">${Array.from({ length: BINA_MAX_SEVIYE }, (_, i) => `<i${i < b.seviye ? ' class="dolu"' : kalan && i === b.seviye ? ' class="insa"' : ''}></i>`).join('')}</span></h4>
        <p>${ne}</p>
        <div>${satirlar}</div>${ek}
        <div class="fp-bk-alt">${bedel ? insaatAlt({ kalan, bedel, hedef, saldiri, engel: kalan ? '' : adaBinaEngeli(d, filo, benNo, ad, Date.now()), dugme: `${hedef}. Seviyeye Geliştir`, veri: ['bina_gelistir', ad] }) : '<p class="fp-bk-son">Son seviyede</p>'}</div>
      </section>`;
    }).join('')}</div>${yoneticiMiAl() ? '' : '<p class="fp-bos fp-bk-not">Binaları Filo Başkanı ve Yöneticiler geliştirir.</p>'}`;
  }
  const haritaZemini = h => { const g = HARITALAR[h].adaGorsel[FILO_ADALAR[h].sira]; return `aspect-ratio:${g.en}/${g.boy};background-image:url(${filoResmi(h, 'panel')})`; };
  function adaCiz() {
    const v = profil.veri, ah = adaHaritaAl(), d = ada.al(ah), benim = !!filo && adaDostMu(d, filo.id), saldiri = ada.saldirida(ah), f = d.fetih, simdi = Date.now();
    const kaleler = filoAdalariTemizle(v.filoAdalari), haritaId = aktifHaritaAl(), filoNo = filo?.id || `yerel_${v.ad || 'kaptan'}`;
    const harac = filoHaracPayiHesapla({ filoId: filoNo, filoAdalari: kaleler, ihaleHaracHavuzu: Math.max(0, Number(v.ihaleVeri?.filoHaracHavuz) || 0) });
    const bizimMi = h => !!filo && adaDostMu(ada.al(h), filo.id), insaatSay = h => bizimMi(h) ? [...ada.al(h).kuleler, ...Object.values(ada.al(h).binalar)].filter(x => x.bitis).length : 0;
    const denizler = [...FILO_ADA_HARITALAR.filter(bizimMi), ...FILO_ADA_HARITALAR.filter(h => !bizimMi(h))], binaMi = benim && adaGorunum === 'bina'; // kendi adaların başta
    const suren = [...d.kuleler, ...Object.values(d.binalar)].map(x => x.bitis && insaSureMetni((x.bitis - simdi) / 1000));
    const imza = JSON.stringify(['ada', ah, denizler.map(h => [h, ada.al(h).sahip, insaatSay(h)]), suren, insaSureMetni(kesintiKilidi(d, simdi) / 1000), d.sahip, d.kuleler, d.binalar, d.kesinti, d.gemiStok, f?.filo, Math.floor(f?.yuzde || 0), saldiri, filo, benNo, onay, adaSecim, adaGorunum, gulleAlindi(), kaleler, haritaId, harac.toplamAltin]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = kaydirAl();
    const kuleler = kuleYerleri(ah).map((y, i) => {
      const x = d.kuleler[i];
      return `<button type="button" class="fp-ada-kule${i === adaSecim ? ' aktif' : ''}${x.yikik ? ' yikik' : ''}${x.bitis ? ' insaat' : ''}" style="left:${y.ix * 100}%;top:${y.iy * 100}%" data-fp="ada_kule" data-v="${i}" aria-label="${i + 1}. kule, ${x.yikik ? 'yıkık' : `seviye ${x.seviye}`}${x.bitis ? ', inşaat sürüyor' : ''}">${x.yikik ? '✕' : x.seviye}</button>`;
    }).join('');
    const binalar = Object.entries(FILO_ADALAR[ah].binaYer).map(([ad, [x, y]]) => `<button type="button" class="fp-ada-bina${ad === adaSecim ? ' aktif' : ''}${d.binalar[ad].bitis ? ' insaat' : ''}" style="left:${x * 100}%;top:${y * 100}%" data-fp="ada_bina" data-v="${ad}">${BINALAR[ad].ad}<b>${d.binalar[ad].seviye}</b></button>`).join('');
    const yamalar = binaKatmanlari(ah, d.binalar).map(({ url, kutu: [x, y, en, boy] }) => `<img src="${url}" alt="" style="left:${x * 100}%;top:${y * 100}%;width:${en * 100}%;height:${boy * 100}%">`).join('');
    const sahipAdaAdet = filo ? filoAdaSayisi(ada.hepsi(), filo.id) : 0;
    const durum = adaAcikMi(d) ? (f?.durum === 'sinir' ? `5 ada sınırı dolu` : f?.filo ? `[${esc(f.filo.kisaltma)}] ele geçiriyor · %${Math.floor(f.yuzde)}` : 'Kuleler yıkık, ada açık') : saldiri ? 'Saldırı altında' : '';
    const reisTerkAcik = benim && filo.reis === benNo && !saldiri;

    pencere.innerHTML = `${filoUstBaslik()}
      <div class="fp-ada-liste">${denizler.map(h => {
        const s = ada.al(h).sahip, n = insaatSay(h);
        return `<button type="button" class="fp-ada-deniz${h === ah ? ' aktif' : ''}" data-fp="ada_deniz" data-v="${h}" style="background-image:url(${filoResmi(h, 'kucuk')})"><b>${esc(HARITA_AD[h] || h)}</b>${bizimMi(h) ? `<small class="bizim${n ? ' insaat' : ''}">${n ? `${n} inşaat sürüyor` : 'Bizim'}</small>` : `<small${s ? ` style="color:${esc(s.renk)}"` : ''}>${s ? esc(s.kisaltma) : 'Korsanlar'}</small>`}</button>`;
      }).join('')}</div>
      <div class="fp-ada-bas">
        <h3>${esc(HARITA_AD[ah] || ah)}</h3>
        ${benim ? `<span class="fp-ada-sec">${[['bina', 'Binalar'], ['kule', 'Kuleler']].map(([g, ad]) => `<button type="button" class="fd${adaGorunum === g ? ' aktif' : ''}" data-fp="ada_gorunum" data-v="${g}">${ad}</button>`).join('')}</span>`
          : `<span>Sahibi <b${d.sahip ? ` style="color:${esc(d.sahip.renk)}"` : ''}>${d.sahip ? esc(d.sahip.ad) : 'Korsanlar'}</b></span>`}
        ${filo ? `<span>Filonun Adaları <b>${sahipAdaAdet} / ${FILO_MAX_ADA}</b></span>` : ''}
        ${durum ? `<em>${durum}</em>` : ''}
        <span class="fp-ada-kasa">${benim ? `<small>Filo Kasası</small>${[[altinIkonHTML(16), filo.hazineAltin], [inciIkonHTML(16), filo.hazineInci], [keresteIkonHTML(16), filo.kereste]].map(([ikon, n]) => `<span>${ikon}<b>${sayi(n)}</b></span>`).join('')}` : ''}</span>
        ${haritaId === ah ? '<button type="button" class="fd" data-fp="ada_git">Rota Çiz</button>' : ''}
        ${reisTerkAcik ? `<button type="button" class="fd tehlike" data-fp="ada_terk" data-v="${ah}">${onay === `terk_${ah}` ? 'Emin misin? Terk Et' : 'Adayı Terk Et'}</button>` : ''}
      </div>
      ${binaMi ? binalarHTML(d) : `<div class="fp-iki-sutun">
        <div class="fp-ada-harita" style="background:${FILO_ADALAR[ah].deniz}"><div style="${haritaZemini(ah)}">${yamalar}${binalar}${kuleler}</div></div>
        <aside class="fp-sutun-yan">
          ${typeof adaSecim === 'number' ? kuleKart(d, benim) : benim ? '<div class="fp-yan-kutu"><p class="fp-bos">Haritadan bir kule seç.</p></div>' : binaKart(d)}
          ${benim ? '' : `<div class="fp-yan-kutu">
            <div class="fp-bolum-bas"><b>Ada Nasıl Alınır?</b></div>
            <ol class="fp-adimlar"><li>Sekiz kuleyi yık</li><li>Filonla iç limana gir</li><li>Doluluğu %100 yap</li></ol>
            <p class="fp-bos">İçeride en kalabalık filo doldurur.</p>
          </div>`}
        </aside>
      </div>`}
      <div class="fp-bolum-bas fp-ara">
        <span class="bilgi-sar">
          <b>Kale Adaları</b>
          <button type="button" class="bilgi-i-btn" data-fp="harac_bilgi" aria-label="Filo Adası Haracı nedir?" title="Filo Adası Haracı nedir?">i</button>
          <div class="bilgi-pop sol" id="fp-harac-pop">
            <div class="bilgi-pop-bas">
              <b>Filo Adası Pazar Haracı (%5)</b>
              <button type="button" class="bilgi-pop-kapat" data-fp="harac_bilgi_kapat">✕</button>
            </div>
            <ul class="bilgi-madde-liste">
              <li><b>İhale</b> sekmesinde harcanan tüm Altınların <b class="ok">%5'i</b> ortak haraç havuzunda birikir.</li>
              <li>Kale Adalarını tutan filolar sahip oldukları ada oranında havuzdan pay + saatlik taban haraç kazanır.</li>
              <li>Biriken tutar <b>Haracı Topla</b> butonuyla alınır.</li>
            </ul>
          </div>
        </span>
        ${harac.toplamAltin > 0
        ? `<button type="button" class="fd" data-fp="harac_al">Haracı Topla · ${paraMetinHTML(harac.toplamAltin, 'altin', { boyut: 13 })}</button>`
        : `<span>Çemberinde ${FILO_KUSATMA_SURE_SN} saniye kalan alır</span>`}
      </div>
      ${FILO_ADALARI.map(a => {
        const x = kaleler[a.id];
        return `<div class="fp-kale">
          ${filoArma(x.sahipKisaltma || '—', x.sahipRenk)}
          <b>${esc(a.ad)}</b><span>${esc(HARITA_AD[a.harita] || a.harita)}</span>
          <span>${x.sahipFiloId ? `<b style="color:${esc(x.sahipRenk)}">${esc(x.sahipFiloAd)}</b>` : 'Sahipsiz'}</span>
          <span>${paraMetinHTML(a.saatlikTabanHarac, 'altin', { boyut: 13 })} / saat</span>
          ${x.sahipFiloId === filoNo ? '<span class="sag">Filonun</span>' : a.harita === haritaId ? `<button type="button" class="fd" data-fp="kusatma_git" data-v="${esc(a.id)}">Rota Çiz</button>` : '<span class="sag">Başka haritada</span>'}
        </div>`;
      }).join('')}`;
    kaydirVer(kaydir);
  }
  // Tek oyunculuda kural filo nesnesini değiştirir: sürümü artırıp kopyayı saklar
  function yerelFiloKaydet() {
    filo = filoNormalle({ ...filo, surum: (filo.surum || 1) + 1 });
    profil.veri.filoKopya = filo;
    profil.kaydet();
  }
  // Günlük üye vergisi: gün değişince birikmiş borç cepten bir kez alınır. Sunucunun filo bilgisi gelmeden alınmaz;
  // çok üyeli filoda çevrimdışıyken bağlantı beklenir, yoksa para kasaya ulaşmaz.
  function vergiAdim(hemen = false) {
    const v = profil.veri, borc = v.filoVergi, gun = gunAl(), ag = agAl();
    if (!filo || borc?.filoId !== filo.id || (!hemen && borc.gun === gun)) return;
    if (ag?.bagli ? !sunucuFiloGeldi : filo.uyeler.length > 1) return;
    const { pay, kalan } = filoVergiAl(borc, v.altin, gun);
    v.filoVergi = kalan;
    if (!pay) { profil.kaydet(); return; }
    profil.altinEkle(-pay);
    if (ag?.bagli) ag.filoHazinePayYolla(pay);
    else {
      filo.hazineAltin = (filo.hazineAltin || 0) + pay;
      defterYaz(filo, 'vergi', { kim: v.ad || 'Kaptan', altin: pay });
      yerelFiloKaydet();
    }
    ekonomiGuncelle?.();
    bildir?.(`Günlük filo vergisi alındı: ${sayi(pay)} Altın.`, '#ffd56b');
    if (acik) ciz();
  }
  function bagisOde({ altin = 0, inci = 0 }) {
    if (altin) profil.altinEkle(-altin);
    if (inci) profil.inciEkle(-inci);
    ekonomiGuncelle?.();
    ses?.satinAl?.();
    bildir?.('Bağışın Filo Kasasına ulaştı.', '#72ffb8');
    sonImza = '';
    ciz();
  }

  function sevkiyatPaketEkle(paket) {
    if (!paket) return;
    const c = profil.veri.cephane || (profil.veri.cephane = {});
    if (paket.demir) c.demir = (c.demir || 0) + paket.demir;
    if (paket.kar) c.kar = (c.kar || 0) + paket.kar;
    if (paket.barut) c.barut = (c.barut || 0) + paket.barut;
    profil.kaydet();
    ekonomiGuncelle?.();
    ses?.satinAl?.();
    bildir?.(`🪵 Dökümhane Sevkiyatı alındı: +${sayi(paket.demir)} Demir · +${sayi(paket.kar)} Kar · +${sayi(paket.barut)} Barut!`, '#72ffb8');
    sonImza = '';
    ciz();
  }

  // ---- Dökümhane payı: oyuncu oyundayken günde bir kez kendiliğinden cephanesine girer ----
  let gulleIstenen = ''; // sunucudan bu bağlantıda istenen gün
  const gulleAlindi = () => { const gun = gunAl(); return profil.veri.filoGulle?.gun === gun || filo?.uyeler.find(u => u.no === benNo)?.gulleGun === gun; }; // profildeki kayıt: aynı gün filo değiştiren ikinci kez almaz
  const gulleHakki = () => !filo || gulleAlindi() || (agAl()?.bagli && !sunucuFiloGeldi) ? 0 : gulleUretim(filoBinaSeviyesi(ada.hepsi(), filo.id, 'dokumhane'), filo.uyeler.length, filoOyuncu(filo, gunAl()));
  function gulleEkle(adet) {
    if (!adet) return;
    profil.veri.cephane.demir = (profil.veri.cephane.demir || 0) + adet;
    profil.veri.filoGulle = { gun: gunAl(), adet };
    profil.kaydet();
    ekonomiGuncelle?.();
    if (!document.getElementById('filo-karsilama')) bildir?.(`Dökümhaneden günlük payın geldi: ${sayi(adet)} Demir Gülle.`, '#72ffb8');
    sonImza = '';
    ciz();
  }
  function payGulleAl() {
    const ag = agAl(), gun = gunAl();
    if (ag?.bagli) {
      if (gulleIstenen !== gun) { gulleIstenen = gun; ag.filoGulleAlYolla(); }
      return;
    }
    const r = gulleAl(filo, benNo, filoBinaSeviyesi(ada.hepsi(), filo.id, 'dokumhane'), gun);
    if (r.hata) return;
    yerelFiloKaydet();
    gulleEkle(r.adet);
  }
  // Açılıştaki karşılama payı kendisi verir; bu adım gün dönünce ve karşılama açılmadığında çalışır
  function gulleAdim() { if ((acik || Date.now() > karsilamaBitis) && gulleHakki()) payGulleAl(); }
  function kaleHaraciAl() {
    const pv = profil.veri;
    const yerelFiloId = filo?.id || pv.filoKopya?.id || `yerel_${pv.ad || 'kaptan'}`;
    const adalar = filoAdalariTemizle(pv.filoAdalari);
    const haracHavuz = Math.max(0, Number(pv.ihaleVeri?.filoHaracHavuz) || 0);
    const pay = filoHaracPayiHesapla({ filoId: yerelFiloId, filoAdalari: adalar, ihaleHaracHavuzu: haracHavuz });
    if (pay.toplamAltin <= 0) { bildir?.('Henüz toplanacak Filo Adası Pazar Haracı yok.', '#ffd56b'); return; }
    const simdi = Date.now();
    for (const a of FILO_ADALARI) {
      if (adalar[a.id]?.sahipFiloId === yerelFiloId) adalar[a.id].sonHaracAlimMs = simdi;
    }
    pv.filoAdalari = adalar;
    if (pv.ihaleVeri) pv.ihaleVeri.filoHaracHavuz = Math.max(0, haracHavuz - pay.ihalePay);
    profil.altinEkle(pay.toplamAltin, { vergiMuaf: true });
    profil.kaydet();
    ekonomiGuncelle?.();
    ses?.hazine?.({ buyuk: true });
    bildir?.(`💰 Filo Adası %5 Pazar Haracı toplandı: +${sayi(pay.toplamAltin)} Altın!`, '#72ffb8');
    sonImza = '';
    ciz();
  }

  // ---- Açılış karşılaması: oyuncu denize açılınca, alınacak payı varsa bir kez ----
  let karsilamaBitis = Infinity; // denize açılana kadar pay beklesin; karşılama açılınca 0 olur
  function karsilamaDene() {
    if (Date.now() > karsilamaBitis || !filo || acik || (agAl()?.bagli && !sunucuFiloGeldi)) return;
    const v = profil.veri, gulle = gulleHakki();
    const altin = filoHaracPayiHesapla({ filoId: filo.id, filoAdalari: filoAdalariTemizle(v.filoAdalari), ihaleHaracHavuzu: Math.max(0, Number(v.ihaleVeri?.filoHaracHavuz) || 0) }).toplamAltin;
    if (!gulle && !altin) return;
    karsilamaBitis = 0;
    filoKarsilamaAc({
      filo, ad: v.ad || 'Kaptan', kademe: armaCelenk(filoSeviyeBilgi(filo.emek).seviye), resim: denizlerimiz()[0] ? filoResmi(denizlerimiz()[0][0], 'panel') : '/kaptan-kart/flow/sahne-zemin.webp',
      pay: { gulle, altin }, giren: kasayaGiren(filo.defter, v.filoGorulen || Date.now() - 864e5), ses,
      al() { if (altin) kaleHaraciAl(); }
    });
    if (gulle) payGulleAl();
    v.filoGorulen = Date.now();
    profil.kaydet();
  }

  function ciz() {
    if (!acik) return;
    if (filo && sekme === 'kur') sekme = 'filom';
    if (!filo && sekme !== 'kur') sekme = 'liste'; // filosuz kaptan yalnız filoları ve kuruluş formunu görür
    if (filo && sekme === 'yonetim' && !yoneticiMiAl()) sekme = 'filom';
    if (sekme === 'ada') { adaCiz(); return; }
    if (sekme === 'kasa' && filo) { kasaCiz(); return; }
    if (sekme === 'kacakci' && filo) { kacakciCiz(); return; }
    if (sekme === 'yonetim' && filo) { yonetimCiz(); return; }
    if (sekme === 'liste') { listeCiz(); return; }
    if (filo) { kadroCiz(); return; }
    if (bul('.fp-form')) formGuncelle(); else formCiz();
  }
  function davetAyarla(d) {
    clearTimeout(davetZaman);
    davet = d;
    if (d) davetZaman = setTimeout(() => davetAyarla(null), DAVET_SURE);
    for (const yer of [davetKutu, bul('#fp-davet-yer')]) if (yer) yer.innerHTML = davetHtml();
    ciz();
  }

  function tikla(e) {
    if (e.target === arka) { kapat(); return; }
    const b = e.target.closest('[data-fp]');
    if (!e.target.closest('.bilgi-sar')) {
      pencere.querySelectorAll('.bilgi-pop.acik').forEach(p => p.classList.remove('acik'));
      pencere.querySelectorAll('.bilgi-i-btn.acik').forEach(btn => btn.classList.remove('acik'));
    }
    if (!b || b.disabled) return;
    const { fp, v } = b.dataset, ag = agAl(), onayli = onay;
    if (fp === 'harac_bilgi') {
      const pop = bul('#fp-harac-pop');
      const acikti = pop?.classList.contains('acik');
      pop?.classList.toggle('acik', !acikti);
      b.classList.toggle('acik', !acikti);
      return;
    }
    if (fp === 'harac_bilgi_kapat') {
      bul('#fp-harac-pop')?.classList.remove('acik');
      pencere.querySelectorAll('.bilgi-i-btn.acik').forEach(btn => btn.classList.remove('acik'));
      return;
    }
    onay = '';
    if (fp === 'kapat') { kapat(); ses?.esyaSec?.('kapat'); return; }
    if (fp === 'sekme') {
      sekme = v;
      duyuruDuzenle = false;
      sonImza = '';
      if (sekme === 'liste') ag?.filoListeIste?.();
      defterIste(true);
      ciz();
      return;
    }
    if (fp === 'filtre_bos') { sadeceBosYer = !sadeceBosYer; sonImza = ''; ciz(); return; }
    if (fp === 'duyuru_ac') { duyuruDuzenle = true; duyuruTaslak = filo?.duyuru || ''; sonImza = ''; ciz(); return; }
    if (fp === 'duyuru_iptal') { duyuruDuzenle = false; sonImza = ''; ciz(); return; }
    if (fp === 'subay') {
      const subayYap = b.dataset.subay === '1';
      if (ag?.bagli) ag.filoSubayYolla?.(v, subayYap);
      else if (filo && filo.reis === benNo) {
        const sub = subayYap ? [...(filo.subaylar || []), v] : (filo.subaylar || []).filter(x => x !== v);
        filo = filoNormalle({ ...filo, subaylar: sub, surum: (filo.surum || 1) + 1 });
        profil.veri.filoKopya = filo;
        profil.kaydet();
      }
      sonImza = '';
      ciz();
      return;
    }
    if (fp === 'kacak_al') { kacakciSatinAl(v); return; }
    if (fp === 'kacak_gemi_sec') {
      const model = GEMI_MODELLERI.find(g => g.id === v);
      if (model && profil.gemiSec?.(v)) {
        gemiDegisti?.(model, false);
        ses?.esyaSec?.('tak');
        bildir?.(`⚓ Sancak gemisine geçildi: ${model.ad}`, '#ffd97a');
        sonImza = '';
        ciz();
      }
      return;
    }
    if (fp === 'basvur_ac') {
      basvuruAcikId = basvuruAcikId === v ? '' : v;
      basvuruNot = '';
      sonImza = '';
      ciz();
      return;
    }
    if (fp === 'basvuru_kabul' || fp === 'basvuru_red') {
      ag?.filoBasvuruCevapYolla?.(v, fp === 'basvuru_kabul');
      return;
    }
    if (fp === 'kabul' || fp === 'red') { ag?.filoCevapYolla(fp === 'kabul'); davetAyarla(null); return; }
    if (fp === 'davet') { davetEt(v); return; }
    if (fp === 'renk') {
      if (filo && filo.reis !== benNo) return;
      if (filo && ag?.bagli) ag.filoRenkYolla(v);
      else if (filo) {
        filo = filoNormalle({ ...filo, renk: v, surum: (filo.surum || 1) + 1 });
        api.durumGeldi({ benNo, filo });
      } else {
        taslak.renk = v;
        pencere.querySelectorAll('.fp-renk').forEach(r => { r.classList.toggle('aktif', r === b); r.setAttribute('aria-pressed', r === b); });
      }
    }
    if (fp === 'grup_davet') {
      if (ag?.bagli && ag.grupUyeDavetYolla(v) !== false) gonderilenDavetler.set(`grup:${v}`, Date.now() + 15000);
      ciz();
      return;
    }
    if (fp === 'deniz_ac') { adaHarita = v; sekme = 'ada'; ciz(); return; }
    if (fp === 'ada_deniz') { if (filoAdasiVar(v)) adaHarita = v; ciz(); return; }
    if (fp === 'ada_kule') { adaSecim = +v; ciz(); return; }
    if (fp === 'ada_bina') { adaSecim = v; adaGorunum = 'bina'; ciz(); return; } // kendi adanda bina ekranına geçer
    if (fp === 'ada_gorunum') { adaGorunum = v; if (v === 'kule' && typeof adaSecim !== 'number') adaSecim = 0; ciz(); return; }
    if (fp === 'kesinti_sec') { onay = 'kesinti_sec'; ciz(); return; }
    if (fp === 'ada_git') {
      const h = adaHaritaAl(), p = adaAcigi(h);
      kapat();
      onKusatmaRota?.(p.x, p.z, filoAdaAdi(h));
      return;
    }
    if (fp === 'ada_gelistir') {
      if (ag?.bagli) { ag.filoAdaKuleYolla(adaHaritaAl(), +v); return; }
      const r = ada.gelistir(adaHaritaAl(), filo, benNo, +v);
      if (r.hata) hataGoster(r.hata);
      else { yerelFiloKaydet(); ses?.satinAl?.(); bildir?.(`🏗️ ${+v + 1}. kulede Sv.${r.seviye} inşaatı başladı (${insaSureMetni(r.sn)}).`, '#72ffb8'); }
      sonImza = '';
      ciz();
      return;
    }
    if (fp === 'bina_gelistir') {
      if (ag?.bagli) { ag.filoAdaBinaYolla(adaHaritaAl(), v); return; }
      const r = ada.binaGelistir(adaHaritaAl(), filo, benNo, v);
      if (r.hata) hataGoster(r.hata);
      else { yerelFiloKaydet(); ses?.satinAl?.(); bildir?.(`🏗️ ${r.ad} için Sv.${r.seviye} inşaatı başladı (${insaSureMetni(r.sn)}).`, '#72ffb8'); }
      sonImza = '';
      ciz();
      return;
    }
    if (fp === 'sevkiyat_baslat') {
      if (ag?.bagli) { ag.filoSevkiyatBaslatYolla?.(); return; }
      const r = keresteSevkiyatBaslat(filo, benNo, filoBinaSeviyesi(ada.hepsi(), filo.id, 'dokumhane'), gunAl());
      if (r.hata) { hataGoster(r.hata); return; }
      yerelFiloKaydet();
      ses?.satinAl?.();
      bildir?.('🪵 Dökümhane Kereste Sevkiyatı başlatıldı! Bugünkü payını alabilirsin.', '#72ffb8');
      sonImza = '';
      ciz();
      return;
    }
    if (fp === 'sevkiyat_al') {
      if (ag?.bagli) { ag.filoSevkiyatAlYolla?.(); return; }
      const r = keresteSevkiyatPayAl(filo, benNo, gunAl());
      if (r.hata) { hataGoster(r.hata); return; }
      yerelFiloKaydet();
      sevkiyatPaketEkle(r.paket);
      return;
    }
    if (fp === 'ada_terk') {
      if (onayli !== `terk_${v}`) { onay = `terk_${v}`; ciz(); return; }
      if (ag?.bagli) { ag.filoAdaTerkYolla?.(v); ciz(); return; }
      const r = ada.terkEt(v, filo, benNo);
      if (r.hata) hataGoster(r.hata);
      else bildir?.(`${filoAdaAdi(v)} terk edildi.`, '#ffd56b');
      sonImza = '';
      ciz();
      return;
    }
    if (fp === 'diplomasi') {
      const islem = b.dataset.islem || '';
      if (!filo || !yoneticiMiAl() || !v || !islem) return;
      if (ag?.bagli) { ag.filoDiplomasiYolla?.(islem, v); return; }
      // Tek oyunculu çevrimdışı diplomasi
      let mut = [...(filo.muttefikler || [])], dus = [...(filo.dusmanlar || [])];
      if (islem === 'muttefik_teklif' || islem === 'muttefik_kabul') {
        if (mut.length >= FILO_MAX_MUTTEFIK) { hataGoster(`En fazla ${FILO_MAX_MUTTEFIK} müttefik eklenebilir.`); return; }
        dus = dus.filter(x => x !== v);
        if (!mut.includes(v)) mut.push(v);
        bildir?.('🤝 Müttefik eklendi.', '#72ffb8');
      } else if (islem === 'muttefik_boz' || islem === 'muttefik_iptal' || islem === 'muttefik_red') {
        mut = mut.filter(x => x !== v);
        bildir?.('Müttefiklik kaldırıldı.', '#ffd56b');
      } else if (islem === 'dusman_ekle') {
        mut = mut.filter(x => x !== v);
        if (!dus.includes(v)) dus.push(v);
        bildir?.('⚔ Filo düşman listesine eklendi!', '#ff8470');
      } else if (islem === 'dusman_cikar') {
        dus = dus.filter(x => x !== v);
        bildir?.('Düşman listesinden çıkarıldı.', '#ffd56b');
      }
      filo = filoNormalle({ ...filo, muttefikler: mut, dusmanlar: dus, surum: (filo.surum || 1) + 1 });
      profil.veri.filoKopya = filo;
      profil.kaydet();
      onDurumDegisti?.();
      sonImza = '';
      ciz();
      return;
    }
    if (fp === 'kesinti') {
      if (onayli !== `kesinti_${v}`) { onay = `kesinti_${v}`; ciz(); return; }
      if (ag?.bagli) { ag.filoKesintiYolla(adaHaritaAl(), +v); ciz(); return; }
      const r = ada.kesintiAyarla(adaHaritaAl(), filo, benNo, +v);
      if (r.hata) hataGoster(r.hata);
      else bildir?.(`Market fiyatları ${vergiMetni(r.oran)}. 12 saat değiştirilemez.`, '#ffd56b');
      ciz();
      return;
    }
    if (fp === 'bagis') {
      if (onayli !== v) { onay = v; ciz(); return; }
      const [tur, m] = v.split('_'), veri = { [tur]: +m };
      if ((profil.veri[tur] || 0) < +m) { ciz(); return; }
      if (ag?.bagli) { ag.filoBagisYolla(veri); ciz(); return; }
      const r = ada.bagis(filo, benNo, veri);
      if (r.hata) { hataGoster(r.hata); ciz(); return; }
      yerelFiloKaydet();
      bagisOde(r);
      return;
    }
    if (fp === 'kusatma_git') {
      const hedefAda = FILO_ADALARI.find(a => a.id === v);
      if (hedefAda && onKusatmaRota) {
        kapat();
        onKusatmaRota(hedefAda.x, hedefAda.z, hedefAda.ad);
      }
      return;
    }
    if (fp === 'harac_al') { kaleHaraciAl(); return; }
    if (fp === 'vergi') {
      if (!yoneticiMiAl() || filoVergiKilidi(filo) > 0) return;
      const yazilan = v ?? bul('#fp-vergi-girdi')?.value.trim() ?? '';
      if (!/^\d+$/.test(yazilan) || +yazilan > FILO_MAX_VERGI) { hataGoster(`Vergi 0 ile ${FILO_MAX_VERGI} arasında bir sayı olmalı.`); return; }
      const yeniOran = +yazilan;
      if (yeniOran === filoVergiTemizle(filo.vergiOran)) { bildir?.(`Vergi zaten %${yeniOran}.`, '#ffd56b'); return; }
      if (onayli !== `vergi_${yeniOran}`) { onay = `vergi_${yeniOran}`; ciz(); return; }
      vergiTaslak = null;
      if (ag?.bagli) ag.filoVergiYolla?.(yeniOran);
      else {
        filo = filoNormalle({ ...filo, vergiOran: yeniOran, vergiZaman: Date.now(), surum: (filo.surum || 1) + 1 });
        if (profil.veri.filoKopya) {
          profil.veri.filoKopya = filo;
          profil.kaydet();
        }
        bildir?.(`Günlük filo vergisi %${yeniOran} oldu. 12 saat değiştirilemez.`, '#ffd56b');
      }
      sonImza = '';
      ciz();
      return;
    }
    if (fp === 'ayril') {
      if (onayli === 'ayril') {
        if (filo.uyeler.length > 1) vergiAdim(true); // ayrılan, o güne kadarki vergisini öder
        if (ag?.bagli) ag.filoAyrilYolla();
        else { onay = ''; api.durumGeldi({ benNo, filo: null }); return; }
      } else onay = 'ayril';
    }
    if (fp === 'cikar') { if (onayli === v) ag?.filoCikarYolla(v); else onay = v; }
    ciz();
  }
  arka.addEventListener('click', tikla);
  davetKutu?.addEventListener('click', tikla);
  arka.addEventListener('keydown', e => {
    if (e.key === 'Escape') kapat();
    if (['Escape', 'Tab', ' ', 'Enter'].includes(e.key)) e.stopPropagation();
  });

  let sayac = 0;
  function kapat() {
    if (!acik) return;
    acik = false; onay = hata = sonImza = basvuruAcikId = ''; duyuruDuzenle = false; vergiTaslak = null;
    clearInterval(sayac);
    arka.classList.remove('acik');
    if (arka.contains(document.activeElement)) document.activeElement.blur();
  }
  function acKapa(zorlaSekme) {
    if (acik && !zorlaSekme) { kapat(); return; }
    digerPanelleriKapat?.();
    if (typeof zorlaSekme === 'string') sekme = zorlaSekme;
    else sekme = filo ? 'filom' : 'liste';
    acik = true;
    sonImza = '';
    arka.classList.add('acik');
    agAl()?.filoListeIste?.();
    defterIste(true);
    ciz();
    clearInterval(sayac);
    sayac = setInterval(() => {
      if (sekme === 'liste') agAl()?.filoListeIste?.();
      defterIste();
      ciz();
    }, 2500);
  }

  const api = {
    get acik() { return acik; },
    get davetAcikMi() { return !!(filo && yoneticiMiAl() && filo.uyeler.length < FILO_MAX_UYE && agAl()?.bagli); },
    get filoId() { return filo?.id || ''; },
    get filoKisaltma() { return filo?.kisaltma || ''; },
    get filoRenk() { return filo?.renk || ''; },
    dostFiloMu(digerFiloId) {
      return !!(filo?.id && digerFiloId && filoDostMu(filo.id, digerFiloId, filo.muttefikler));
    },
    muttefikMi(filoAId, filoBId) {
      if (!filoAId || !filoBId) return false;
      if (filoAId === filoBId) return true;
      if (filo?.id === filoAId) return (filo.muttefikler || []).includes(filoBId);
      if (filo?.id === filoBId) return (filo.muttefikler || []).includes(filoAId);
      return false;
    },
    iliskiDurumu(digerFiloId) {
      return filoIliskiDurumu(filo, digerFiloId, filo?.karsiDusmanlar);
    },
    aktifIsaretlerAl() {
      const simdi = Date.now();
      for (let i = aktifIsaretler.length - 1; i >= 0; i--) {
        if (aktifIsaretler[i].bitis <= simdi) aktifIsaretler.splice(i, 1);
      }
      return aktifIsaretler;
    },
    filolarAl() {
      const ag = agAl();
      return (ag?.bagli && tumFilolar.length) ? tumFilolar : CEVRIMDISI_FILOLAR;
    },
    davetGonderildiMi,
    davetEt,
    isaretGonder,
    isaretGeldi: isaretAl,
    bagisOkGeldi: bagisOde,
    defterGeldi(m) {
      if (!filo || filo.id !== m?.filoId) return;
      filo = profil.veri.filoKopya = { ...filo, defter: m.defter, vergiKazanc: m.vergiKazanc };
      profil.kaydet();
      if (sekme === 'kasa') ciz();
    },
    gulleGeldi: m => gulleEkle(Math.max(0, Math.round(Number(m?.adet) || 0))),
    sevkiyatGeldi: m => sevkiyatPaketEkle(m?.paket),
    kacakciOkGeldi(m) {
      const mal = FILO_KACAKCI_MALLAR.find(x => x.id === m?.malId);
      if (!mal) return;
      const v = profil.veri;
      if (!v.cephane) v.cephane = {};
      if (mal.id === 'kacak_hazine_ikmal') {
        v.cephane.demir = (v.cephane.demir || 0) + 1000;
        v.cephane.barut = (v.cephane.barut || 0) + 500;
        profil.inciEkle(25);
      }
      const kayit = kacakciKayitAl();
      const havuz = mal.periyot === 'hafta' ? kayit.haftalik : kayit.gunluk;
      havuz[mal.id] = (havuz[mal.id] || 0) + 1;
      profil.kaydet();
      ekonomiGuncelle?.();
      ses?.satinAl?.();
      bildir?.(`🕵️ Filo Kasasından alındı: ${mal.ad} (${mal.ozet})!`, '#72ffb8');
      sonImza = '';
      ciz();
    },
    kopyaDegisti() { if (filo && profil.veri.filoKopya) filo = profil.veri.filoKopya = filoNormalle(profil.veri.filoKopya); },
    adaDegisti() { if (acik && ['ada', 'kasa', 'filom'].includes(sekme)) ciz(); },
    acKapa, kapat,
    // Denize açılınca çağrılır; çevrimiçinde filo ve ada bilgisi biraz sonra gelir, o yüzden bir dakika beklenir
    karsila() { karsilamaBitis = Date.now() + 60000; const t = setInterval(() => { if (Date.now() > karsilamaBitis) clearInterval(t); else karsilamaDene(); }, 1500); },
    yenile() { sonImza = ''; ciz(); },
    // Admin testi: 10+ gün ada hakimiyetli filo + 2.500 İnci ile doğrudan Filo Kaçakçısı tezgâhını açar
    adminKacakciAc() {
      const v = profil.veri;
      v.seviye = Math.max(5, v.seviye || 1);
      v.inci = Math.max(v.inci || 0, 2500);
      if (!filo) {
        benNo = benNo || v.filoBenNo || 'adm_test_reis';
        v.filoBenNo = benNo;
        filo = filoNormalle({
          id: 'f_admin_test',
          ad: 'Kraliyet Öncüleri',
          kisaltma: 'KRL',
          renk: '#d4a756',
          kurucu: benNo,
          reis: benNo,
          subaylar: [],
          hazineAltin: 50000,
          vergiOran: 2,
          uyeler: [{ uyeNo: benNo, ad: v.kaptanAd || 'Amiral', sonGun: tsiSaatBilgi().gunAnahtar }]
        });
        v.filoKopya = filo;
      }
      const adalar = filoAdalariTemizle(v.filoAdalari);
      const ilkAda = FILO_ADALARI[0];
      if (ilkAda) {
        adalar[ilkAda.id] = {
          ...(adalar[ilkAda.id] || {}),
          sahipFiloId: filo.id,
          sahipFiloAd: filo.ad,
          sahipKisaltma: filo.kisaltma,
          sahipRenk: filo.renk,
          sonFetihMs: Date.now() - 11 * 86400000
        };
        v.filoAdalari = adalar;
      }
      profil.kaydet();
      ekonomiGuncelle?.();
      onDurumDegisti?.();
      sekme = 'kacakci';
      sonImza = '';
      acKapa(true);
      bildir?.('🕵️ Admin Test: 11 Günlük Filo Adası + 2.500 İnci açıldı — Paladin Kaçakçıda hazır!', '#8ce8ff');
    },
    listeGeldi(m) {
      if (Array.isArray(m?.filolar)) {
        tumFilolar = m.filolar;
        sonImza = '';
        ciz();
      }
    },
    basvurOkGeldi(m) {
      if (m?.filoId) yerelBasvurular.add(m.filoId);
      bildir?.(`✉ ${m?.filoAd || 'Filo'} için başvurun gönderildi!`, '#72ffb8');
      onBasvuruYapildi?.(m?.filoAd || 'Filo');
      sonImza = '';
      ciz();
    },
    gunlukAdim() { vergiAdim(); gulleAdim(); },
    durumGeldi(m) {
      sunucuFiloGeldi = !!agAl()?.bagli;
      const v = profil.veri;
      benNo = m.benNo || '';
      // Defter ve haraç kazancı ayrı paketle gelir (filo_defter); gelene kadar eldeki durur
      const eski = m.filo && v.filoKopya?.id === m.filo.id ? v.filoKopya : null;
      filo = filoNormalle(m.filo ? { ...(eski && { defter: eski.defter, vergiKazanc: eski.vergiKazanc }), ...m.filo } : null);
      profil.veri.filoBenNo = benNo;
      clearTimeout(bekliyor); bekliyor = 0;
      gonderilenDavetler.clear();
      v.filoKopya = filo;
      const odenen = Array.isArray(v.filoOdenen) ? v.filoOdenen : [];
      if (filo && filo.kurucu === benNo && !odenen.includes(filo.id)) {
        v.filoOdenen = [...odenen, filo.id];
        profil.altinEkle(-FILO_BEDEL);
        taslak.ad = taslak.kisaltma = '';
        ses?.satinAl?.();
        ekonomiGuncelle?.();
      }
      profil.kaydet();
      isaretBarYenile();
      if (filo && davet) davetAyarla(null);
      else { sonImza = ''; ciz(); }
      onDurumDegisti?.();
    },
    bilgiGeldi(m) {
      clearTimeout(bekliyor); bekliyor = 0;
      if (m.hata) { gonderilenDavetler.clear(); onDurumDegisti?.(); hataGoster(m.hata); }
      else if (m.mesaj) bildir(m.mesaj, '#ffd56b');
    },
    davetGeldi(m) { ses?.isaret?.(); davetAyarla(m); },
    baglantiDegisti(bagli) { sunucuFiloGeldi = false; gulleIstenen = ''; if (!bagli) { gonderilenDavetler.clear(); davetAyarla(null); } else ciz(); isaretBarYenile(); onDurumDegisti?.(); }
  };
  return api;
}
