// Filo paneli (Fırtına Güvertesi · Geniş Düzen):
// Kadro & Davet (Subay rütbesi), Haftalık Filo Seferi (üye sayısına göre ölçeklenen 3 haritalı ortak hedef),
// Ada Kuşatması, Yönetim (Duyuru · Vergi · Arma), Tüm Filolar (arama/filtre) ve denizde Hızlı İşaret Bayrakları.
import {
  FILO_BEDEL, FILO_MAX_UYE, FILO_MAX_SUBAY, FILO_AD_EN_COK, FILO_DUYURU_EN_COK,
  FILO_RENKLERI, FILO_VERGI_KADEMELER, FILO_ISARETLERI, FILO_ISARET_COOLDOWN_MS, FILO_ISARET_SURE_MS,
  FILO_SEFER_AYAKLAR, FILO_SEFER_BUYUK_ODUL, FILO_KACAKCI_MALLAR,
  filoAdaHakimiyetBilgi, filoAdTemizle, filoBilgiHatasi, filoDuyuruTemizle, filoHaftaAnahtari,
  filoHasarCarpani, filoIsaretBul, filoPvpHasarCarpani, filoRutbeBul,
  filoSeferHaritaUygunMu, filoSeferTemizle, filoSubaylarTemizle, filoVergiTemizle, filoYoneticiMi, kisaltmaTemizle
} from '../../shared/filo.js';
import { FILO_ADALARI, FILO_KUSATMA_MAX_TARAF, filoAdalariTemizle, filoHaracPayiHesapla } from '../../shared/haritaCanlilik.js';
import { tsiSaatBilgi } from '../../shared/kuzeyIcerik.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { GUVERTE_SAYISI, GUVERTE_DAYANIKLILIK, guverteBonusHesapla, guverteCanlariDuzelt, topOlustur, barutImg, guverteAhsapImg, guverteInciImg, inciTopGorselAl } from './envanter.js';
import demirGulleImg from './assets/hud/demir.webp';
import karGulleImg from './assets/hud/kar.webp';
import mayinIkonImg from './assets/hud/mayin.webp';
import { filoArma } from './filoArma.js';
import { BAGIS_ALTIN, BAGIS_INCI, FILO_ADA_AD, FILO_ADA_HARITA, TERSANE_SEVIYELERI, adaDostMu, adaKuleBedeli, adaKuleEngeli, insaSureMetni, tersaneBilgi } from '../../shared/filoAda.js';
import { KULE_MAX_SEVIYE, adaNoktasi, kuleSeviyesi, kuleYerleri } from '../../shared/kule.js';
import { altinIkonHTML, inciIkonHTML, paraMetinHTML } from './paraIkon.js';

const sayi = n => Number(n || 0).toLocaleString('tr-TR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const DAVET_SURE = 60000;

const CEVRIMDISI_FILOLAR = [
  {
    id: 'f_demirtac0001', ad: 'Adalar Öncüleri', kisaltma: 'ADA', renk: '#d4a756',
    reisAd: 'Amiral Rodrigo', uyeSayi: 1, maxUye: FILO_MAX_UYE, aktif: 1, vergiOran: 2,
    duyuru: 'Yeni kaptanlar hoş geldi! Haftalık sefere katılıp tüm denizlerde sancağımızı dalgalandırın.',
    basvurdum: false
  }
];

const HARITA_AD = {
  map1: 'Amazon',
  map2: 'Donmuş Kuzey',
  map3: 'Adalar Denizi · Santorini',
  ruh: 'Ruh Ağacı Koyu'
};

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
  let sekme = 'liste'; // 'filom' | 'sefer' | 'kusatma' | 'yonetim' | 'liste' | 'kur'
  let tumFilolar = [];
  let basvuruAcikId = '';
  let basvuruNot = '';
  let listeArama = '';
  let sadeceBosYer = false;
  let duyuruDuzenle = false;
  let adaKule = 0, bagisHedef = 'hazine';
  let duyuruTaslak = '';
  let sonIsaretMs = 0;
  const aktifIsaretler = []; // { tip, ad, ikon, renk, mesaj, gonderenAd, filoKisaltma, haritaId, x, z, zaman, bitis }
  const yerelBasvurular = new Set();
  const gonderilenDavetler = new Map();
  const taslak = { ad: '', kisaltma: '', renk: FILO_RENKLERI[4][1] };

  function filoNormalle(f) {
    if (!f) return null;
    const uyeler = Array.isArray(f.uyeler) ? f.uyeler : [];
    const subaylar = filoSubaylarTemizle(f.subaylar, uyeler, f.reis);
    const sefer = filoSeferTemizle(f.sefer, uyeler.length);
    return {
      ...f,
      subaylar,
      duyuru: filoDuyuruTemizle(f.duyuru || ''),
      duyuruYazan: String(f.duyuruYazan || '').slice(0, 20),
      duyuruZaman: Number(f.duyuruZaman) || 0,
      vergiOran: filoVergiTemizle(f.vergiOran),
      hazineAltin: Math.max(0, Math.round(Number(f.hazineAltin) || 0)),
      hazineInci: Math.max(0, Math.round(Number(f.hazineInci) || 0)),
      sefer,
      uyeler: uyeler.map(u => ({ ...u, rutbe: u.rutbe || filoRutbeBul({ reis: f.reis, subaylar }, u.no) }))
    };
  }

  // Çevrimdışı açılışta kayıtlı filo kopyası gösterilir; çevrimiçi olunca sunucunun bilgisi geçerlidir
  if (profil.veri.filoKopya && profil.veri.filoBenNo) {
    filo = filoNormalle(profil.veri.filoKopya);
    benNo = profil.veri.filoBenNo;
  }

  const arka = document.createElement('div');
  arka.id = 'filo-modal';
  arka.className = 'kkl-arka';
  arka.innerHTML = '<div class="kkl-pencere fp-genis-pencere" role="dialog" aria-modal="true" aria-label="Filo"></div>';
  document.body.appendChild(arka);
  const pencere = arka.firstElementChild;
  const davetKutu = document.getElementById('filo-davet-kutu');
  const bul = s => pencere.querySelector(s);

  // Denizde tek tıkla Hızlı İşaret Bayrakları HUD çubuğu + gelen sinyal bandı
  const isaretBar = document.createElement('div');
  isaretBar.id = 'filo-isaret-bar';
  isaretBar.setAttribute('aria-label', 'Filo Hızlı İşaret Bayrakları');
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
    isaretBar.querySelectorAll('.fib-btn').forEach(b => { b.disabled = bekle; });
  }
  isaretBarYenile();

  function isaretGonder(tip) {
    if (!filo) return;
    const simdi = Date.now();
    if (simdi < sonIsaretMs + FILO_ISARET_COOLDOWN_MS) {
      const kalan = Math.ceil((sonIsaretMs + FILO_ISARET_COOLDOWN_MS - simdi) / 1000);
      bildir?.(`Yeni filo işareti için ${kalan} sn bekle.`, '#ffd56b');
      return;
    }
    const ag = agAl();
    const isaret = filoIsaretBul(tip);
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
    const basvuruSayi = Array.isArray(filo?.basvurular) ? filo.basvurular.length : 0;
    const seferHazir = filo ? seferAlinabilirSayi(filo) : 0;
    const btns = filo
      ? [
          ['filom', `🛡 Kadro & Davet (${filo.uyeler.length}/${FILO_MAX_UYE})${basvuruSayi && yoneticiMiAl() ? ` · ${basvuruSayi}` : ''}`],
          ['sefer', `🗺 Haftalık Sefer${seferHazir ? ` · 🎁${seferHazir}` : ''}`],
          ['ada', `⚓ ${FILO_ADA_AD}`],
          ['kacakci', '🕵️ Filo Kaçakçısı'],
          ['kusatma', `🏰 Ada Kuşatması (${FILO_KUSATMA_MAX_TARAF}v${FILO_KUSATMA_MAX_TARAF})`],
          ...(yoneticiMiAl() ? [['yonetim', '⚙ Yönetim']] : []),
          ['liste', `⚓ Tüm Filolar (${Math.max(1, tumFilolar.length)})`]
        ]
      : [
          ['liste', `⚓ Tüm Filolar (${Math.max(1, tumFilolar.length || CEVRIMDISI_FILOLAR.length)})`],
          ['ada', `⚓ ${FILO_ADA_AD}`],
          ['kusatma', `🏰 Ada Kuşatması (${FILO_KUSATMA_MAX_TARAF}v${FILO_KUSATMA_MAX_TARAF})`],
          ['kur', `✦ Filo Kur · ${paraMetinHTML(FILO_BEDEL, 'altin', { boyut: 14 })}`]
        ];
    return `<div class="fp-sekmeler">${btns.map(([id, etiket]) =>
      `<button type="button" class="fp-tab${sekme === id ? ' aktif' : ''}" data-fp="sekme" data-v="${id}">${etiket}</button>`
    ).join('')}</div>`;
  };

  function seferAlinabilirSayi(f) {
    const sf = filoSeferTemizle(f.sefer, f.uyeler.length);
    const katildi = sf.katilimcilar.includes(benNo) || f.uyeler.length <= 1;
    if (!katildi) return 0;
    let n = 0;
    let hepsi = true;
    for (const a of FILO_SEFER_AYAKLAR) {
      const d = sf.ayaklar[a.id];
      if (!d?.bitti) hepsi = false;
      else if (!d.alanlar.includes(benNo)) n++;
    }
    if (hepsi && !sf.buyukAlanlar.includes(benNo)) n++;
    return n;
  }

  const ust = (baslik, alt, armaHtml = '') => `<div class="kkl-ust fp-ust">
    <div class="fp-kimlik">${armaHtml}<div><div class="kkl-baslik">${baslik}</div><div class="kkl-alt-baslik">${alt}</div></div></div>
    <div class="kkl-ust-sag"><button type="button" class="kkl-kapat" data-fp="kapat" aria-label="Kapat">✕</button></div>
  </div>${sekmelerHtml()}`;

  const duyuruBandHtml = () => {
    if (!filo) return '';
    const yetkili = yoneticiMiAl();
    if (duyuruDuzenle && yetkili) {
      return `<form class="fp-duyuru-band duzenle" id="fp-duyuru-form">
        <span class="fp-duyuru-etiket">📢 FİLO DUYURUSU</span>
        <input type="text" class="fp-basvuru-girdi" id="fp-duyuru-girdi" maxlength="${FILO_DUYURU_EN_COK}" autocomplete="off" spellcheck="false" placeholder="Üyelere sabit mesaj yaz (örn. Akşam 21:00'de Buzul Boss'a toplanıyoruz!)" value="${esc(duyuruTaslak)}">
        <button type="submit" class="grup-btn filo">Kaydet</button>
        <button type="button" class="grup-btn red" data-fp="duyuru_iptal">İptal</button>
      </form>`;
    }
    const metin = filo.duyuru
      ? `<span>${esc(filo.duyuru)}</span>${filo.duyuruYazan ? `<small>— ${esc(filo.duyuruYazan)}</small>` : ''}`
      : `<span class="bos">Henüz filo duyurusu girilmedi.${yetkili ? ' Üyelere sabit emir veya saat bırakabilirsin.' : ''}</span>`;
    return `<div class="fp-duyuru-band">
      <span class="fp-duyuru-etiket">📢 DUYURU</span>
      <div class="fp-duyuru-metin">${metin}</div>
      ${yetkili ? `<button type="button" class="fp-mini-btn" data-fp="duyuru_ac">✎ Düzenle</button>` : ''}
    </div>`;
  };

  const davetHtml = () => !davet ? '' : `<div class="grup-kart davet fp-davet">
    <span class="fp-davet-arma">${filoArma(kisaltmaTemizle(davet.kisaltma), davet.renk)}</span>
    <div><div class="fp-davet-ad">${esc(davet.ad)}</div>
      <div class="fp-davet-not"><b>${esc(davet.gonderenAd)}</b> seni filosuna çağırıyor (${davet.uye}/${FILO_MAX_UYE} kaptan).</div>
      <div class="grup-btn-satir"><button type="button" class="grup-btn" data-fp="kabul">Katıl</button><button type="button" class="grup-btn red" data-fp="red">Reddet</button></div></div></div>`;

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
    const imza = JSON.stringify(['liste', !!filo, filo?.id || '', basvuruAcikId, listeArama, sadeceBosYer, [...yerelBasvurular], !!ag?.bagli, kaynak]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = pencere.scrollTop;

    const satirlar = kaynak.map(f => {
      const basvurdu = !!(f.basvurdum || yerelBasvurular.has(f.id));
      const benimFilom = !!(filo && filo.id === f.id);
      const dolu = f.uyeSayi >= (f.maxUye || FILO_MAX_UYE);
      const bonus = Math.round((filoHasarCarpani(f.aktif || 0) - 1) * 100);
      const pvpBonus = +((filoPvpHasarCarpani(f.aktif || 0) - 1) * 100).toFixed(1);
      const vergi = filoVergiTemizle(f.vergiOran);
      const acikForm = basvuruAcikId === f.id && !filo && !basvurdu && !dolu;

      let aksiyon = '';
      if (benimFilom) aksiyon = '<span class="fp-rozet-ben">Senin Filon</span>';
      else if (filo) aksiyon = '<span class="fp-rozet-pasif">Filodasın</span>';
      else if (basvurdu) aksiyon = '<span class="fp-rozet-ok">✓ Başvuruldu</span>';
      else if (dolu) aksiyon = '<span class="fp-rozet-pasif">Dolu</span>';
      else aksiyon = `<button type="button" class="grup-btn filo fp-basvur-ac" data-fp="basvur_ac" data-v="${esc(f.id)}">${acikForm ? 'Vazgeç' : '✉ Başvur'}</button>`;

      return `<div class="fp-liste-kart${acikForm ? ' acik' : ''}">
        <div class="fp-liste-ust">
          <span class="fp-liste-arma">${filoArma(f.kisaltma, f.renk)}</span>
          <div class="fp-liste-bilgi">
            <div class="fp-liste-ad"><b>${esc(f.ad)}</b> <span class="fp-liste-kisa">[${esc(f.kisaltma)}]</span></div>
            <div class="fp-liste-meta">Reis: <b>${esc(f.reisAd)}</b> · <b>${f.uyeSayi} / ${f.maxUye || FILO_MAX_UYE}</b> Üye · Vergi: <b>%${vergi}</b> · Bugün Aktif: <b>${f.aktif || 0}</b> (+%${bonus} PvE / +%${pvpBonus} PvP)</div>
            ${f.duyuru ? `<div class="fp-liste-duyuru">“${esc(f.duyuru)}”</div>` : ''}
          </div>
          <div class="fp-liste-aks">${aksiyon}</div>
        </div>
        ${acikForm ? `<form class="fp-basvuru-form" data-fp-form="${esc(f.id)}">
          <input type="text" class="fp-basvuru-girdi" maxlength="100" autocomplete="off" spellcheck="false" placeholder="Başvuru mesajın (örn. Aktif kaptanım, katılmak istiyorum!)" value="${esc(basvuruNot)}">
          <button type="submit" class="grup-btn filo fp-basvuru-gonder">Başvuruyu Gönder</button>
        </form>` : ''}
      </div>`;
    }).join('');

    pencere.innerHTML = `${ust('Filolar', 'Aktif filoları incele, vergi ve duyurularına bakıp başvur')}
      <div id="fp-davet-yer">${davetHtml()}</div>
      <div class="fp-filtre-bar">
        <input type="text" id="fp-liste-ara" class="fp-basvuru-girdi" placeholder="Filo adı, kısaltma veya reis ara..." value="${esc(listeArama)}">
        <button type="button" class="fp-mini-btn${sadeceBosYer ? ' aktif' : ''}" data-fp="filtre_bos">${sadeceBosYer ? '✓ Yalnız Boş Yer Olanlar' : 'Yalnız Boş Yer Olanlar'}</button>
      </div>
      <div class="fp-liste-sar">${satirlar || '<p class="fp-bos">Aramaya uygun filo bulunamadı.</p>'}</div>`;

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
    pencere.scrollTop = kaydir;
  }

  // ---- Filo kurma formu ----
  function formCiz() {
    sonImza = 'form';
    pencere.innerHTML = `${ust('Filo Kur', `Aynı sancak altında en fazla ${FILO_MAX_UYE} kaptan · ${FILO_MAX_SUBAY} Subay rütbesi`)}
      <div id="fp-davet-yer"></div>
      <form class="fp-form" id="fp-form">
        <div class="fp-onizleme"><div id="fp-arma"></div><b id="fp-ad-onizleme"></b><small>Kılıçlı Kalkan Sancağı</small></div>
        <div class="fp-alanlar">
          <label>Filo Adı<input id="fp-ad" maxlength="${FILO_AD_EN_COK}" autocomplete="off" spellcheck="false" placeholder="Kara Martılar" value="${esc(taslak.ad)}"></label>
          <label>Kısaltma (en fazla 3 harf)<input id="fp-kisa" maxlength="3" autocomplete="off" spellcheck="false" placeholder="KRM" value="${esc(taslak.kisaltma)}"></label>
          <div class="fp-etiket">Arma Rengi</div>${renkler(taslak.renk)}
        </div>
      </form>
      <div class="fp-kural-grid">
        <div class="fp-kural-kutu"><b>🛡 Sancak &amp; Harita</b><span>Arman geminde görünür; filo arkadaşların mini haritada özel renkle parlar.</span></div>
        <div class="fp-kural-kutu"><b>⚔ Günlük Aktiflik Bonusu</b><span>O gün denize çıkan her üye için PvE <b>+%1</b> (maks +%10), PvP <b>+%0.5</b> (maks +%5) hasar.</span></div>
        <div class="fp-kural-kutu"><b>⭐ Subay &amp; Hızlı İşaretler</b><span>1–2 Subay atayıp başvuru/davet yetkisi ver; denizde tek tıkla çağrı gönder.</span></div>
      </div>
      <div class="fp-alt"><span id="fp-not" role="status"></span><button type="submit" form="fp-form" class="kkl-btn fp-kur">Filo Kur · ${paraMetinHTML(FILO_BEDEL, 'altin', { boyut: 14 })}</button></div>`;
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
    bul('#fp-arma').innerHTML = filoArma(taslak.kisaltma || 'KRM', taslak.renk);
    bul('#fp-arma').classList.toggle('bos', !taslak.kisaltma);
    bul('#fp-ad-onizleme').textContent = filoAdTemizle(taslak.ad) || 'Filo Adı';
    not.textContent = uyari || `Altının: ${sayi(profil.veri.altin)}`;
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
      sefer: filoSeferTemizle(null, 1),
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
    const subaySayi = (filo.subaylar || []).length;
    return ust(
      `${esc(filo.ad)} <span class="fp-baslik-kisa">[${esc(filo.kisaltma)}]</span>`,
      `Sancak Reisi: <b>${esc(reisAd)}</b> · Subay: <b>${subaySayi}/${FILO_MAX_SUBAY}</b>`,
      `<span class="fp-arma">${filoArma(filo.kisaltma, filo.renk)}</span>`
    );
  }

  function ozetSeritHtml() {
    const aktifSay = filo.aktif ?? filo.uyeler.filter(u => u.aktif).length;
    const bonus = Math.round((filoHasarCarpani(aktifSay) - 1) * 100);
    const pvpBonus = +((filoPvpHasarCarpani(aktifSay) - 1) * 100).toFixed(1);
    return `<div class="kkl-sicil-serit fp-serit">
      <div class="kkl-sicil-kutu"><span>Kaptan</span><b>${filo.uyeler.length} / ${FILO_MAX_UYE}</b></div>
      <div class="kkl-sicil-kutu"><span>Filo Hazinesi</span><b>${paraMetinHTML(filo.hazineAltin || 0, 'altin', { boyut: 14 })} · ${paraMetinHTML(filo.hazineInci || 0, 'inci', { boyut: 14 })}</b></div>
      <div class="kkl-sicil-kutu"><span>Altın Vergisi</span><b>%${filoVergiTemizle(filo.vergiOran)}</b></div>
      <div class="kkl-sicil-kutu"><span>Filo Hasar Bonusu</span><b>+%${bonus} PvE · +%${pvpBonus} PvP</b></div>
    </div>`;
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

  // ---- 1) Kadro & Davet (Geniş 2 Sütunlu Fırtına Güvertesi Düzeni) ----
  function kadroCiz() {
    const reisMi = filo.reis === benNo;
    const yoneticiMi = yoneticiMiAl();
    const ag = agAl();
    const tek = filo.uyeler.length === 1;
    const subaylar = filo.subaylar || [];
    const gorunurListe = typeof gorunurKaptanlarAl === 'function' ? gorunurKaptanlarAl() : [];
    const adaylar = ag?.bagli && yoneticiMi && filo.uyeler.length < FILO_MAX_UYE
      ? gorunurListe.filter(p => p.id !== ag.id && !p.filoKisaltma)
      : [];
    const basvurular = Array.isArray(filo.basvurular) ? filo.basvurular : [];
    const imza = JSON.stringify(['filom', filo, benNo, onay, duyuruDuzenle, !!ag?.bagli, adaylar.map(p => [p.id, p.ad, p.seviye, Math.round(p.mesafe || 0), davetGonderildiMi(p.id)])]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = pencere.scrollTop;

    const uyeSatirlari = filo.uyeler.map(u => {
      const rutbe = filoRutbeBul(filo, u.no);
      const subayMi = rutbe === 'subay';
      const rutbeRozet = rutbe === 'reis'
        ? '<span class="fp-rutbe reis">👑 Sancak Reisi</span>'
        : subayMi
          ? '<span class="fp-rutbe subay">⭐ Subay</span>'
          : '<span class="fp-rutbe kaptan">Kaptan</span>';

      const yonetimDugmeleri = (reisMi && u.no !== benNo)
        ? `<div class="fp-uye-aks">
            <button type="button" class="fp-mini-btn${subayMi ? ' aktif' : ''}" data-fp="subay" data-v="${u.no}" data-subay="${subayMi ? '0' : '1'}" ${!subayMi && subaylar.length >= FILO_MAX_SUBAY ? 'disabled title="En fazla 2 Subay atanabilir"' : ''}>${subayMi ? 'Subay Al' : '⭐ Subay Yap'}</button>
            <button type="button" class="grup-btn red" data-fp="cikar" data-v="${u.no}">${onay === u.no ? 'Emin misin?' : 'Çıkar'}</button>
          </div>`
        : '';

      return `<tr class="${u.no === benNo ? 'benim' : ''}">
        <td><span class="kkl-isim-hucre"><b>${esc(u.ad)}</b>${u.no === benNo ? '<i class="kkl-sv">Sen</i>' : ''}</span></td>
        <td>${rutbeRozet}</td>
        <td>${u.aktif ? '<span class="fp-bonus-ok">+%1 PvE · +%0.5 PvP</span>' : '—'}</td>
        <td><span class="fp-durum${u.cevrimici ? ' acik' : ''}">${u.cevrimici ? '● Denizde' : 'Çevrimdışı'}</span></td>
        ${reisMi && !tek ? `<td class="sag">${yonetimDugmeleri}</td>` : ''}
      </tr>`;
    }).join('');

    pencere.innerHTML = `${filoUstBaslik()}
      ${duyuruBandHtml()}
      ${ozetSeritHtml()}
      <div class="fp-iki-sutun">
        <div class="fp-sutun-ana">
          <div class="fp-bolum-bas"><b>Filo Kadrosu</b><span>Subaylar (${subaylar.length}/${FILO_MAX_SUBAY}) başvuru onaylayıp davet atabilir</span></div>
          <div class="kkl-tablo-sarma"><table class="kkl-tablo"><thead><tr><th>Kaptan</th><th>Rütbe</th><th>Bugün</th><th>Durum</th>${reisMi && !tek ? '<th class="sag">Yetki</th>' : ''}</tr></thead><tbody>
            ${uyeSatirlari}
          </tbody></table></div>
        </div>
        <aside class="fp-sutun-yan">
          <div class="fp-yan-kutu">
            <div class="fp-bolum-bas"><b>🚩 Hızlı İşaret Bayrakları</b><span>Tek tıkla tüm filoya çağrı</span></div>
            <div class="fp-isaret-grid">
              ${FILO_ISARETLERI.map(it => `<button type="button" class="fp-isaret-btn" data-fp="isaret" data-v="${it.id}" style="--fib-r:${it.renk}"><span>${it.ikon}</span><b>${it.ad}</b></button>`).join('')}
            </div>
          </div>
          ${yoneticiMi ? `<div class="fp-yan-kutu">
            <div class="fp-bolum-bas"><b>✉ Gelen Başvurular (${basvurular.length})</b><span>Reis &amp; Subay onaylar</span></div>
            <div class="fp-adaylar">${basvurular.length ? basvurular.map(b => `<div class="grup-satir">
              <span class="grup-satir-ad"><b>${esc(b.ad)}</b> <i class="kkl-sv">Sv.${b.seviye}</i><small class="fp-bas-not">${esc(b.not)}</small></span>
              <span class="grup-btn-ikili">
                <button type="button" class="grup-btn" data-fp="basvuru_kabul" data-v="${esc(b.no)}">Kabul</button>
                <button type="button" class="grup-btn red" data-fp="basvuru_red" data-v="${esc(b.no)}">Red</button>
              </span>
            </div>`).join('') : '<p class="fp-bos">Bekleyen başvuru yok.</p>'}</div>
          </div>` : ''}
          ${filo.uyeler.length < FILO_MAX_UYE ? `<div class="fp-yan-kutu">
            <div class="fp-bolum-bas"><b>⚓ Yakındaki Kaptanlar</b><span>${yoneticiMi ? 'Davet et' : 'Yalnız Reis/Subay'}</span></div>
            <div class="fp-adaylar">${!yoneticiMi
              ? '<p class="fp-bos">Davet yetkisi Sancak Reisi ve Subaylardadır.</p>'
              : adaylar.length ? adaylar.map(p => {
                  const yollandi = davetGonderildiMi(p.id);
                  const mesTxt = Number.isFinite(p.mesafe) ? ` · ${Math.round(p.mesafe)}m` : '';
                  return `<div class="grup-satir"><span class="grup-satir-ad">${esc(p.ad)} <i class="kkl-sv">Sv.${Number(p.seviye) || 1}${mesTxt}</i></span><button type="button" class="grup-btn filo" data-fp="davet" data-v="${esc(p.id)}"${yollandi ? ' disabled' : ''}>${yollandi ? 'Gönderildi' : 'Davet Et'}</button></div>`;
                }).join('')
              : '<p class="fp-bos">Görünür alanda filosuz kaptan yok. Yakınına yelken aç.</p>'}</div>
          </div>` : ''}
        </aside>
      </div>
      ${!yoneticiMi ? `<div class="fp-alt"><span class="${onay === 'ayril' ? 'hata' : ''}">${onay === 'ayril' ? 'Geri dönmek için yeniden davet veya başvuru gerekir.' : 'Filodan ayrılmak istersen sağdaki düğmeye bas.'}</span>
        <button type="button" class="kkl-btn" data-fp="ayril">${onay === 'ayril' ? 'Evet, Ayrıl' : 'Filodan Ayrıl'}</button></div>` : ''}`;
    duyuruFormBagla();
    pencere.scrollTop = kaydir;
  }

  // ---- 2) Haftalık Filo Seferi (Üye sayısına göre ölçeklenen 3 haritalı ortak hedef) ----
  function seferCiz() {
    const sf = filoSeferTemizle(filo.sefer, filo.uyeler.length);
    const katildi = sf.katilimcilar.includes(benNo) || filo.uyeler.length <= 1;
    const tamamSayi = FILO_SEFER_AYAKLAR.filter(a => sf.ayaklar[a.id]?.bitti).length;
    const buyukHazir = tamamSayi === FILO_SEFER_AYAKLAR.length && katildi && !sf.buyukAlanlar.includes(benNo);
    const buyukAlindi = sf.buyukAlanlar.includes(benNo);
    const imza = JSON.stringify(['sefer', filo.id, filo.uyeler.length, sf, benNo]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = pencere.scrollTop;

    const kartlar = FILO_SEFER_AYAKLAR.map((a, idx) => {
      const d = sf.ayaklar[a.id] || { ilerleme: 0, hedef: a.bazHedef * sf.olcek, bitti: false, alanlar: [] };
      const yuzde = Math.min(100, Math.round((d.ilerleme / Math.max(1, d.hedef)) * 100));
      const alindi = d.alanlar.includes(benNo);
      const alinabilir = d.bitti && katildi && !alindi;
      return `<div class="fp-sefer-kart${d.bitti ? ' bitti' : ''}">
        <div class="fp-sefer-ust">
          <span class="fp-sefer-no">${idx + 1}. Ayak</span>
          <span class="fp-sefer-harita">${esc(a.haritaAd)}</span>
        </div>
        <h4>${esc(a.ad)}</h4>
        <p>${esc(a.aciklama)}</p>
        <div class="fp-sefer-bar-sar">
          <div class="fp-sefer-bar"><div style="width:${yuzde}%"></div></div>
          <b>${d.ilerleme} / ${d.hedef}</b>
        </div>
        <div class="fp-sefer-odul">
          <span>Kişi başı: ${paraMetinHTML(a.odulAltin, 'altin', { boyut: 13 })} + ${paraMetinHTML(a.odulInci, 'inci', { boyut: 13 })}</span>
          <small>Hazineye: +${sayi(a.hazineAltin)} Altın</small>
        </div>
        <div class="fp-sefer-aks">
          ${alindi
            ? '<span class="fp-rozet-ok">✓ Ödül Alındı</span>'
            : alinabilir
              ? `<button type="button" class="kkl-btn fp-odul-btn" data-fp="sefer_odul" data-v="${a.id}">🎁 Ödülü Al</button>`
              : d.bitti
                ? '<span class="fp-rozet-pasif">Katılım Gerekli (1 Batırma)</span>'
                : '<span class="fp-rozet-pasif">Devam Ediyor</span>'}
        </div>
      </div>`;
    }).join('');

    pencere.innerHTML = `${filoUstBaslik()}
      ${duyuruBandHtml()}
      <div class="fp-sefer-banner">
        <div>
          <div class="fp-sefer-etiket">HAFTALIK ORTAK SEFER · ${esc(sf.hafta)} · ÖLÇEK ${sf.olcek}× (${filo.uyeler.length} ÜYE)</div>
          <h3>Tüm Denizlerde Ortak Sefer (${tamamSayi} / ${FILO_SEFER_AYAKLAR.length} Ayak)</h3>
          <p>Hedefler filo üye sayısına göre otomatik ölçeklenir (1–2 üyede 1×, 10 üyede 5×). Herhangi bir üyenin ilgili haritada batırdığı gemiler ortak sayacı ilerletir; kaçırılan gün ceza getirmez.</p>
        </div>
        <div class="fp-sefer-buyuk">
          <small>3/3 Tamamlama Sandığı</small>
          <div class="fp-sefer-buyuk-odul">${paraMetinHTML(FILO_SEFER_BUYUK_ODUL.altin, 'altin', { boyut: 14 })} + ${paraMetinHTML(FILO_SEFER_BUYUK_ODUL.inci, 'inci', { boyut: 14 })}</div>
          ${buyukAlindi
            ? '<span class="fp-rozet-ok">✓ Sandık Alındı</span>'
            : `<button type="button" class="kkl-btn fp-odul-btn" data-fp="sefer_odul" data-v="buyuk"${buyukHazir ? '' : ' disabled'}>${buyukHazir ? '🏆 Büyük Sandığı Aç' : `🔒 ${tamamSayi}/3 Ayak`}</button>`}
        </div>
      </div>
      <div class="fp-sefer-grid">${kartlar}</div>`;
    duyuruFormBagla();
    pencere.scrollTop = kaydir;
  }

  // ---- 2b) Filo Kaçakçısı (1+ Ada ile açılır · 10+ Gün Hakimiyet ile üst kademe mallar açılır) ----
  function kacakciKayitAl() {
    const v = profil.veri;
    const gun = tsiSaatBilgi().gunAnahtar;
    const hafta = filoHaftaAnahtari();
    if (!v.kacakciAlim || typeof v.kacakciAlim !== 'object') v.kacakciAlim = { gun, hafta, gunluk: {}, haftalik: {} };
    if (v.kacakciAlim.gun !== gun) { v.kacakciAlim.gun = gun; v.kacakciAlim.gunluk = {}; }
    if (v.kacakciAlim.hafta !== hafta) { v.kacakciAlim.hafta = hafta; v.kacakciAlim.haftalik = {}; }
    return v.kacakciAlim;
  }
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
    const adalar = filoAdalariTemizle(v.filoAdalari);
    const hakim = filoAdaHakimiyetBilgi(filo.id, adalar);
    const kayit = kacakciKayitAl();
    const yoneticiMi = yoneticiMiAl();
    const portreVar = !!(gemiPortreleriAl?.()?.kraliyet_kalyonu);
    if (!portreVar) onKacakciAc?.();
    const imza = JSON.stringify(['kacakci', filo.id, filo.hazineAltin, v.altin, v.inci, hakim, kayit, yoneticiMi, v.sahipGemiler, v.gemiModeli, portreVar]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = pencere.scrollTop;

    const kartHtml = m => {
      const gemiMi = !!m.gemiId;
      const gemiSahip = !!(gemiMi && Array.isArray(v.sahipGemiler) && v.sahipGemiler.includes(m.gemiId));
      const gemiAktif = !!(gemiMi && v.gemiModeli === m.gemiId);
      const kSayi = gemiMi ? (gemiSahip ? 1 : 0) : (m.periyot === 'hafta' ? (kayit.haftalik[m.id] || 0) : (kayit.gunluk[m.id] || 0));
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
          ? '🔒 1 Filo Adası Gerekli'
          : !gunYeter
            ? `⏳ ${hakim.enUzunGun} / ${m.gerekGun} Gün Hakimiyet`
            : !yetkiYeter
              ? '🔒 Reis / Subay Yetkisi'
              : kalan <= 0
                ? `✓ ${m.periyot === 'hafta' ? 'Haftalık' : 'Günlük'} Limit Doldu`
                : '';
      const bedelHtml = m.para === 'inci'
        ? paraMetinHTML(m.fiyat, 'inci', { boyut: 14 })
        : m.para === 'hazine'
          ? `${altinIkonHTML(14)}<span>${sayi(m.fiyat)} Hazine</span>`
          : paraMetinHTML(m.fiyat, 'altin', { boyut: 14 });
      const aksHtml = gemiAktif
        ? `<span class="fp-rozet-pasif">✓ Denizde Aktif</span>`
        : gemiSahip
          ? `<button type="button" class="lt-btn altin" data-fp="kacak_gemi_sec" data-v="${m.gemiId}">⚓ Gemiye Geç</button>`
          : kilitSebep
            ? `<span class="fp-rozet-pasif">${kilitSebep}</span>`
            : `<button type="button" class="lt-btn ${m.para === 'inci' ? 'inci' : 'altin'}" data-fp="kacak_al" data-v="${m.id}"${bakiyeYeter ? '' : ' disabled'}>Al · ${bedelHtml}</button>`;
      const limitEtiket = gemiMi
        ? (gemiSahip ? '✓ Filo Tersanende' : 'Kalıcı · 1 Adet')
        : `${kalan}/${m.limit} ${m.periyot === 'hafta' ? 'Haftalık' : 'Günlük'}`;
      return `<div class="fp-kac-kart${acikMi ? '' : ' kilitli'}${m.gerekGun >= 10 ? ' kidemli' : ''}">
        <div class="fp-kac-ust">
          <div class="fp-kac-ikon"${gemiMi ? ' style="width:66px;height:46px;padding:0;overflow:hidden"' : ''}><img src="${kacakciIkon(m.ikonTip, m.gemiId)}" alt="${esc(m.ad)}" draggable="false"${gemiMi ? ' style="width:100%;height:100%;object-fit:cover"' : ''}></div>
          <div class="fp-kac-bas">
            <div class="fp-kac-ad"><b>${esc(m.ad)}</b>${m.gerekGun >= 10 ? '<span class="fp-kac-rozet">10+ Gün</span>' : ''}</div>
            <div class="fp-kac-ozet">${esc(m.ozet)}</div>
          </div>
        </div>
        <p class="fp-kac-not">${esc(m.aciklama)}</p>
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
          <div class="fp-sefer-etiket">🕵️ GİZLİ FİLO KAÇAKÇISI · SADECE ADA SAHİBİ FİLOLARA AÇIK</div>
          <h3>${hakim.adaSayi > 0 ? `✓ ${hakim.adaSayi} Filo Adası Aktif — Kaçakçı Tezgâhı Açık` : '🔒 Kaçakçı Tezgâhı Kilitli (En Az 1 Filo Adası Gerekli)'}</h3>
          <p>${hakim.adaSayi > 0
            ? `En uzun kesintisiz ada hakimiyetin: <b>${hakim.enUzunGun} / 10 Gün</b>. 10 güne ulaşınca nadir garantili İnci Top ve Usta Demirci Mührü açılır.`
            : 'Bir Filo Adasını fetheden filolar piyasa altı ikmallere, ömürlük güverte perçinlerine ve 10 gün elde tutunca elit kaçakçılık mallarına erişir.'}</p>
        </div>
        ${hakim.adaSayi > 0
          ? `<div class="fp-kac-hakim">
              <small>10 Günlük Hakimiyet</small>
              <b>${hakim.enUzunGun} / 10 Gün</b>
              <div class="fp-sefer-bar"><div style="width:${gunYuzde}%"></div></div>
            </div>`
          : `<button type="button" class="kkl-btn" data-fp="sekme" data-v="kusatma">⚔️ Ada Kuşatması'na Git</button>`}
      </div>
      <div class="fp-bolum-bas"><b>1+ Filo Adası Malları</b><span>Ada fethettiğin anda açılır</span></div>
      <div class="fp-kac-grid">${temelMallar.map(kartHtml).join('')}</div>
      <div class="fp-bolum-bas" style="margin-top:14px"><b>👑 10+ Gün Hakimiyet Özel Malları</b><span>Adayı kesintisiz 10 gün koruyan köklü filolara özel</span></div>
      <div class="fp-kac-grid">${kidemMallar.map(kartHtml).join('')}</div>`;
    pencere.scrollTop = kaydir;
  }

  function kacakciSatinAl(malId) {
    if (!filo) return;
    const m = FILO_KACAKCI_MALLAR.find(x => x.id === malId);
    if (!m) return;
    const v = profil.veri;
    const adalar = filoAdalariTemizle(v.filoAdalari);
    const hakim = filoAdaHakimiyetBilgi(filo.id, adalar);
    if (hakim.adaSayi < (m.gerekAda || 1)) { bildir?.('🔒 En az 1 Filo Adası sahibi olmalısın!', '#ff8470'); return; }
    if (hakim.enUzunGun < (m.gerekGun || 0)) { bildir?.(`⏳ Bu mal için adanı en az ${m.gerekGun} gün elinde tutmalısın (${hakim.enUzunGun}/${m.gerekGun}).`, '#ffd56b'); return; }
    if (m.yoneticiGerek && !yoneticiMiAl()) { bildir?.('🔒 Bunu yalnız Sancak Reisi veya Subaylar açabilir.', '#ff8470'); return; }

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
    if (m.para === 'hazine' && (filo.hazineAltin || 0) < m.fiyat) { bildir?.('Filo Hazinesinde yeterli Altın yok!', '#ff8470'); return; }

    // Bedel tahsilatı
    if (m.para === 'inci') profil.inciEkle(-m.fiyat);
    else if (m.para === 'altin') profil.altinEkle(-m.fiyat);
    else if (m.para === 'hazine') {
      filo = filoNormalle({ ...filo, hazineAltin: Math.max(0, (filo.hazineAltin || 0) - m.fiyat), surum: (filo.surum || 1) + 1 });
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

  // ---- 3) Yönetim Sekmesi (Yalnız Sancak Reisi & Subaylar) ----
  function yonetimCiz() {
    const reisMi = filo.reis === benNo;
    const tek = filo.uyeler.length === 1;
    const subaylar = filo.subaylar || [];
    const imza = JSON.stringify(['yonetim', filo, benNo, onay, duyuruDuzenle]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = pencere.scrollTop;

    pencere.innerHTML = `${filoUstBaslik()}
      ${duyuruBandHtml()}
      <div class="fp-yonetim-grid">
        <div class="fp-yan-kutu">
          <div class="fp-bolum-bas"><b>⚖ Üye Altın Vergisi (%0 – %7)</b><span>${reisMi ? 'Sancak Reisi belirler' : 'Yalnız Sancak Reisi değiştirebilir'}</span></div>
          <p class="fp-bos" style="margin-bottom:10px">Üyelerin kazandığı altından belirlenen oran Filo Hazinesine aktarılır.</p>
          <div class="fp-vergi-satir">${FILO_VERGI_KADEMELER.map(v => {
            const akt = filoVergiTemizle(filo.vergiOran) === v;
            return `<button type="button" class="fp-vergi-btn${akt ? ' aktif' : ''}" data-fp="vergi" data-v="${v}"${reisMi ? '' : ' disabled'}>%${v}</button>`;
          }).join('')}</div>
        </div>
        <div class="fp-yan-kutu">
          <div class="fp-bolum-bas"><b>🛡 Arma Rengi</b><span>${reisMi ? 'Kılıçlı Kalkan rengi' : 'Yalnız Sancak Reisi değiştirebilir'}</span></div>
          <p class="fp-bos" style="margin-bottom:8px">Hem gemi sancağında hem de mini haritadaki filo üyesi işaretinde kullanılır.</p>
          <div class="${reisMi ? '' : 'fp-pasif-alan'}">${renkler(filo.renk)}</div>
        </div>
        <div class="fp-yan-kutu">
          <div class="fp-bolum-bas"><b>⭐ Subay Kadrosu (${subaylar.length} / ${FILO_MAX_SUBAY})</b><span>Yetki dağılımı</span></div>
          <p class="fp-bos">Subaylar Reis çevrimdışıyken <b>başvuruları onaylayabilir</b>, <b>yakındaki kaptanları davet edebilir</b> ve <b>filo duyurusunu düzenleyebilir</b>. Subay atamasını Kadro sekmesinden yapabilirsin.</p>
        </div>
        <div class="fp-yan-kutu tehlike">
          <div class="fp-bolum-bas"><b>⚠ Filodan Ayrıl</b><span>${tek ? 'Son üye ayrılınca filo dağılır' : reisMi ? 'Reislik önce Subaya devredilir' : 'Yeniden katılım için davet gerekir'}</span></div>
          <div class="fp-alt" style="margin-top:8px;padding-top:10px">
            <span class="${onay === 'ayril' ? 'hata' : ''}">${onay !== 'ayril' ? 'Onaylamak için düğmeye iki kez tıkla.' : tek ? 'Emin misin? Filo tamamen dağılır, Altın geri gelmez.' : reisMi ? 'Emin misin? Sancak Reisliği devredilecek.' : 'Filodan ayrılmak istediğine emin misin?'}</span>
            <button type="button" class="kkl-btn" data-fp="ayril">${onay === 'ayril' ? 'Evet, Ayrıl' : 'Filodan Ayrıl'}</button>
          </div>
        </div>
      </div>`;
    duyuruFormBagla();
    pencere.scrollTop = kaydir;
  }

  // ---- Filo Adası Sekmesi: kuleler (yöneticiler), bağış ve tersane (bütün üyeler) ----
  function adaCiz() {
    const d = ada.al(), benim = !!filo && adaDostMu(d, filo.id), saldiri = ada.saldirida();
    const insaKalan = d.kuleler[adaKule].bitis ? Math.max(0, (d.kuleler[adaKule].bitis - Date.now()) / 1000) : 0, insada = d.kuleler[adaKule].bitis > 0;
    const imza = JSON.stringify(['ada', insada && insaSureMetni(insaKalan), d.sahip, d.kuleler, d.tersane, saldiri, filo, benNo, onay, adaKule, bagisHedef, profil.veri.altin, profil.veri.inci]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = pencere.scrollTop;
    const k = d.kuleler[adaKule], bilgi = kuleSeviyesi(k.seviye), bedel = adaKuleBedeli(k);
    const engel = benim ? adaKuleEngeli(d, filo, benNo, adaKule, Date.now()) : '';
    const gorsel = (sv, yikik) => `/atolye_haritalar/map3/kule/${yikik ? 'yikik' : 'saglam'}${sv}.webp`;
    const ayakta = d.kuleler.filter(x => !x.yikik).length;
    const t = tersaneBilgi(d.tersane), sonraki = TERSANE_SEVIYELERI[t.seviye];
    const oran = sonraki ? Math.round((d.tersane - t.esik) / (sonraki.esik - t.esik) * 100) : 100;
    if (!benim) bagisHedef = 'hazine';
    const isaretler = kuleYerleri(FILO_ADA_HARITA).map((y, i) => {
      const x = d.kuleler[i];
      return `<button type="button" class="fp-ada-kule${i === adaKule ? ' aktif' : ''}${x.yikik ? ' yikik' : ''}${x.bitis ? ' insaat' : ''}" style="left:${y.ix * 100}%;top:${y.iy * 100}%" data-fp="ada_kule" data-v="${i}" aria-label="${i + 1}. kule, ${x.yikik ? 'yıkık' : `seviye ${x.seviye}`}${x.bitis ? ', inşaat sürüyor' : ''}">${x.yikik ? '✕' : x.seviye}</button>`;
    }).join('');
    const bagisDugme = (tur, m) => {
      const kod = `${tur}_${m}`;
      return `<button type="button" class="fp-mini-btn${onay === kod ? ' aktif' : ''}" data-fp="bagis" data-v="${kod}"${(profil.veri[tur] || 0) >= m ? '' : ' disabled'}>${onay === kod ? 'Emin misin?' : paraMetinHTML(m, tur, { boyut: 13 })}</button>`;
    };
    const bagiscilar = (filo?.uyeler || []).filter(u => u.bagisAltin || u.bagisInci).sort((a, b) => (b.bagisAltin + b.bagisInci * 100) - (a.bagisAltin + a.bagisInci * 100));

    pencere.innerHTML = `${filo ? filoUstBaslik() : ust(FILO_ADA_AD, 'Santorini sularının batısı')}
      <div class="kkl-sicil-serit fp-serit">
        <div class="kkl-sicil-kutu"><span>Adanın Sahibi</span><b${d.sahip ? ` style="color:${esc(d.sahip.renk)}"` : ''}>${d.sahip ? `[${esc(d.sahip.kisaltma)}] ${esc(d.sahip.ad)}` : 'Korsanlar'}</b></div>
        <div class="kkl-sicil-kutu"><span>Ayaktaki Kule</span><b>${ayakta} / ${d.kuleler.length}</b></div>
        <div class="kkl-sicil-kutu"><span>Durum</span><b>${saldiri ? '⚔️ Saldırı altında' : 'Sakin'}</b></div>
        <div class="kkl-sicil-kutu"><span>Filo Hazinesi</span><b>${filo ? `${paraMetinHTML(filo.hazineAltin || 0, 'altin', { boyut: 14 })} · ${paraMetinHTML(filo.hazineInci || 0, 'inci', { boyut: 14 })}` : '—'}</b></div>
      </div>
      <div class="fp-iki-sutun">
        <div class="fp-sutun-ana">
          <div class="fp-ada-harita">${isaretler}</div>
          <div class="fp-yan-kutu fp-ada-detay">
            <img src="${gorsel(k.seviye, k.yikik)}" alt="">
            ${benim && bedel ? `<span class="fp-ada-ok">➜</span><img src="${gorsel(bedel.hedef, false)}" alt="">` : ''}
            <div class="fp-ada-metin">
              <div class="fp-bolum-bas"><b>${adaKule + 1}. Kule</b><span>${k.yikik ? 'Yıkık' : `Seviye ${k.seviye} / ${KULE_MAX_SEVIYE}`}</span></div>
              ${k.yikik ? '' : `<p class="fp-bos">Can ${sayi(bilgi.maxHp)} · Salvo hasarı ${bilgi.bazHasar}</p>`}
              ${benim && bedel ? `<p class="fp-bos">${k.yikik ? 'Kurulunca' : 'Sonraki seviye'}: Can <b>${sayi(kuleSeviyesi(bedel.hedef).maxHp)}</b> · Salvo hasarı <b>${kuleSeviyesi(bedel.hedef).bazHasar}</b></p>
              ${insada ? `<div class="fp-sefer-bar-sar"><div class="fp-sefer-bar"><div style="width:${Math.round((1 - insaKalan / bedel.sn) * 100)}%"></div></div><b>${insaSureMetni(insaKalan)}</b></div>
              <p class="fp-bos">Sv.${bedel.hedef} inşaatı sürüyor. Kule yıkılırsa inşaat da yanar.</p>` : `<button type="button" class="kkl-btn" data-fp="ada_gelistir" data-v="${adaKule}"${engel ? ' disabled' : ''}>${k.yikik ? 'Yeniden Kur' : `Sv.${bedel.hedef} Yap`} · ${paraMetinHTML(bedel.altin, 'altin', { boyut: 14 })}${bedel.inci ? ` ${paraMetinHTML(bedel.inci, 'inci', { boyut: 14 })}` : ''} · ${insaSureMetni(bedel.sn)}</button>`}` : ''}
              ${engel && !insada ? `<p class="fp-bos">${engel}</p>` : ''}
              ${benim ? '' : `<p class="fp-bos">Sekiz kule de yıkılınca ada, en çok hasar veren filoya geçer.</p>
              ${aktifHaritaAl() === FILO_ADA_HARITA ? '<button type="button" class="grup-btn filo" data-fp="ada_git">Adaya Rota Çiz</button>' : ''}`}
            </div>
          </div>
        </div>
        <aside class="fp-sutun-yan">
          <div class="fp-yan-kutu">
            <div class="fp-bolum-bas"><b>Tersane · Seviye ${t.seviye}</b><span>${sonraki ? `Seviye ${sonraki.seviye} için bağış topla` : 'Son seviye'}</span></div>
            <div class="fp-sefer-bar-sar"><div class="fp-sefer-bar"><div style="width:${oran}%"></div></div><b>${sonraki ? `${sayi(d.tersane)} / ${sayi(sonraki.esik)}` : sayi(d.tersane)}</b></div>
            <p class="fp-bos">Ada saldırı altındayken ${t.araSn / 60} dakikada bir <b>${t.adet} Filo Savunma Gemisi</b> çıkar (Can ${sayi(t.maxHp)}).</p>
            ${sonraki ? `<p class="fp-bos">Seviye ${sonraki.seviye}: ${sonraki.araSn / 60} dakikada bir ${sonraki.adet} gemi, Can ${sayi(sonraki.maxHp)}.</p>` : ''}
          </div>
          ${filo ? `<div class="fp-yan-kutu">
            <div class="fp-bolum-bas"><b>Bağış Yap</b><span>Geri alınmaz</span></div>
            <div class="fp-ada-satir">
              <button type="button" class="fp-mini-btn${bagisHedef === 'hazine' ? ' aktif' : ''}" data-fp="bagis_hedef" data-v="hazine">Hazine (kuleler)</button>
              <button type="button" class="fp-mini-btn${bagisHedef === 'tersane' ? ' aktif' : ''}" data-fp="bagis_hedef" data-v="tersane"${benim ? '' : ' disabled title="Ada filonun olunca açılır"'}>Tersane</button>
            </div>
            <div class="fp-ada-satir">${BAGIS_ALTIN.map(m => bagisDugme('altin', m)).join('')}</div>
            <div class="fp-ada-satir">${BAGIS_INCI.map(m => bagisDugme('inci', m)).join('')}</div>
          </div>
          <div class="fp-yan-kutu">
            <div class="fp-bolum-bas"><b>Bağış Yapanlar</b><span>Toplam</span></div>
            ${bagiscilar.length ? bagiscilar.map(u => `<div class="fp-ada-bagisci"><span>${esc(u.ad)}</span><b>${paraMetinHTML(u.bagisAltin || 0, 'altin', { boyut: 13 })} ${paraMetinHTML(u.bagisInci || 0, 'inci', { boyut: 13 })}</b></div>`).join('') : '<p class="fp-bos">Henüz bağış yok.</p>'}
          </div>` : ''}
        </aside>
      </div>`;
    pencere.scrollTop = kaydir;
  }
  // Tek oyunculuda kural filo nesnesini değiştirir: sürümü artırıp kopyayı saklar
  function yerelFiloKaydet() {
    filo = filoNormalle({ ...filo, surum: (filo.surum || 1) + 1 });
    profil.veri.filoKopya = filo;
    profil.kaydet();
  }
  function bagisOde({ altin = 0, inci = 0, tersane }) {
    if (altin) profil.altinEkle(-altin);
    if (inci) profil.inciEkle(-inci);
    ekonomiGuncelle?.();
    ses?.satinAl?.();
    bildir?.(`Bağışın ${tersane ? 'tersaneye' : 'Filo Hazinesine'} ulaştı.`, '#72ffb8');
    sonImza = '';
    ciz();
  }

  // ---- 4) Ada Kuşatması Sekmesi ----
  function kusatmaCiz() {
    const v = profil.veri;
    const adalar = filoAdalariTemizle(v.filoAdalari);
    const aktifHarita = aktifHaritaAl();
    const yerelFiloId = filo?.id || v.filoKopya?.id || `yerel_${v.ad || 'kaptan'}`;
    const haracHavuz = Math.max(0, Number(v.ihaleVeri?.filoHaracHavuz) || 0);
    const harac = filoHaracPayiHesapla({
      filoId: yerelFiloId,
      filoAdalari: adalar,
      ihaleHaracHavuzu: haracHavuz
    });
    const imza = JSON.stringify(['kusatma', aktifHarita, yerelFiloId, adalar, haracHavuz]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = pencere.scrollTop;

    const kartlar = FILO_ADALARI.map(a => {
      const d = adalar[a.id];
      const benimki = d.sahipFiloId && d.sahipFiloId === yerelFiloId;
      const ayniHarita = a.harita === aktifHarita;
      const haritaAd = a.harita === 'map3' ? 'Adalar Denizi · Santorini' : a.harita === 'map2' ? 'Donmuş Kuzey' : a.harita === 'ruh' ? 'Ruh Ağacı Koyu' : 'Amazon';
      return `<div class="fp-liste-kart">
        <div class="fp-liste-ust">
          <span class="fp-liste-arma">${filoArma(d.sahipKisaltma || 'ADA', d.sahipRenk || '#d4a756')}</span>
          <div class="fp-liste-bilgi">
            <div class="fp-liste-ad"><b>🏰 ${esc(a.ad)}</b> <span class="fp-liste-kisa">${haritaAd}</span></div>
            <div class="fp-liste-meta">
              Sahip Filo: <b style="color:${esc(d.sahipRenk || '#f0d28c')}">${esc(d.sahipFiloAd)}</b>
              · Kapasite: <b>${FILO_KUSATMA_MAX_TARAF}v${FILO_KUSATMA_MAX_TARAF}</b>
              · Taban Haraç: <b>${paraMetinHTML(a.saatlikTabanHarac, 'altin', { boyut: 13, isaret: '+' })}/saat</b>
              ${d.ilerleme > 0 && d.ilerleme < 100 ? ` · Kuşatma: <b style="color:#ffd56b">%${Math.round(d.ilerleme)}</b>` : ''}
            </div>
          </div>
          <div class="fp-liste-aks">
            ${benimki
              ? '<span class="fp-rozet-ben">✓ Filonun Adası</span>'
              : ayniHarita
                ? `<button type="button" class="grup-btn filo" data-fp="kusatma_git" data-v="${esc(a.id)}">⚔️ Kuşatmaya Git</button>`
                : '<span class="fp-rozet-pasif">Diğer Harita</span>'}
          </div>
        </div>
      </div>`;
    }).join('');

    pencere.innerHTML = `${filo ? filoUstBaslik() : ust(`Filo Adası Kuşatması (${FILO_KUSATMA_MAX_TARAF}v${FILO_KUSATMA_MAX_TARAF})`, 'Filo Adalarını fethedip Gizli Koy İhalesi %5 Pazar Haracından eşit pay al')}
      <div class="kkl-sicil-serit fp-serit fp-serit-3">
        <div class="kkl-sicil-kutu"><span>Sahip Olduğun Ada</span><b>${harac.sahipAdaSayi} / ${FILO_ADALARI.length}</b></div>
        <div class="kkl-sicil-kutu"><span>İhale %5 Haraç Havuzu</span><b>${paraMetinHTML(haracHavuz, 'altin', { boyut: 14 })}</b></div>
        <div class="kkl-sicil-kutu"><span>Alınabilir Pazar Haracı</span><b style="color:#8cf2b4">${paraMetinHTML(harac.toplamAltin, 'altin', { boyut: 14 })}</b></div>
      </div>
      <div class="fp-kusatma-bant">
        <span>⚔️ Kuşatma çemberine (<b>r = 56m</b>) girip 26 sn hakimiyet kurarak adayı fethet; her taraf en fazla <b>${FILO_KUSATMA_MAX_TARAF}</b> kaptanla katılır.</span>
        <button type="button" class="grup-btn filo" data-fp="harac_al"${harac.toplamAltin > 0 ? '' : ' disabled'}>${altinIkonHTML(15)} Haracı Topla</button>
      </div>
      <div class="fp-liste-sar">${kartlar}</div>`;
    pencere.scrollTop = kaydir;
  }

  function ciz() {
    if (!acik) return;
    if (filo && sekme === 'kur') sekme = 'filom';
    if (!filo && (sekme === 'filom' || sekme === 'sefer' || sekme === 'kacakci' || sekme === 'yonetim')) sekme = 'liste';
    if (filo && sekme === 'yonetim' && !yoneticiMiAl()) sekme = 'filom';
    if (sekme === 'ada') { adaCiz(); return; }
    if (sekme === 'kusatma') { kusatmaCiz(); return; }
    if (sekme === 'sefer' && filo) { seferCiz(); return; }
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

  function yerelSeferOdulAl(ayakId) {
    if (!filo) return;
    const sf = filoSeferTemizle(filo.sefer, filo.uyeler.length);
    let altin = 0, inci = 0, baslik = '';
    if (ayakId === 'buyuk') {
      if (!FILO_SEFER_AYAKLAR.every(a => sf.ayaklar[a.id]?.bitti)) return;
      if (sf.buyukAlanlar.includes(benNo)) return;
      sf.buyukAlanlar.push(benNo);
      altin = FILO_SEFER_BUYUK_ODUL.altin;
      inci = FILO_SEFER_BUYUK_ODUL.inci;
      baslik = 'Haftalık Büyük Sefer Sandığı';
    } else {
      const tanim = FILO_SEFER_AYAKLAR.find(a => a.id === ayakId);
      const d = tanim ? sf.ayaklar[tanim.id] : null;
      if (!tanim || !d?.bitti || d.alanlar.includes(benNo)) return;
      d.alanlar.push(benNo);
      altin = tanim.odulAltin;
      inci = tanim.odulInci;
      baslik = tanim.ad;
    }
    filo = filoNormalle({ ...filo, sefer: sf, surum: (filo.surum || 1) + 1 });
    profil.veri.filoKopya = filo;
    seferOdulUygula({ altin, inci, baslik });
  }

  function seferOdulUygula(m) {
    const a = Math.max(0, Math.round(Number(m?.altin) || 0));
    const inc = Math.max(0, Math.round(Number(m?.inci) || 0));
    if (a > 0) profil.altinEkle(a, { vergiMuaf: true });
    if (inc > 0) profil.inciEkle(inc);
    profil.kaydet();
    ekonomiGuncelle?.();
    ses?.hazine?.({ buyuk: true });
    bildir?.(`🏆 ${m?.baslik || 'Haftalık Filo Seferi'}: +${sayi(a)} Altın · +${sayi(inc)} İnci!`, '#72ffb8');
    sonImza = '';
    ciz();
  }

  function tikla(e) {
    if (e.target === arka) { kapat(); return; }
    const b = e.target.closest('[data-fp]');
    if (!b || b.disabled) return;
    const { fp, v } = b.dataset, ag = agAl(), onayli = onay;
    onay = '';
    if (fp === 'kapat') { kapat(); ses?.esyaSec?.('kapat'); return; }
    if (fp === 'sekme') {
      sekme = v;
      duyuruDuzenle = false;
      sonImza = '';
      if (sekme === 'liste') ag?.filoListeIste?.();
      ciz();
      return;
    }
    if (fp === 'filtre_bos') { sadeceBosYer = !sadeceBosYer; sonImza = ''; ciz(); return; }
    if (fp === 'duyuru_ac') { duyuruDuzenle = true; duyuruTaslak = filo?.duyuru || ''; sonImza = ''; ciz(); return; }
    if (fp === 'duyuru_iptal') { duyuruDuzenle = false; sonImza = ''; ciz(); return; }
    if (fp === 'isaret') { isaretGonder(v); return; }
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
    if (fp === 'sefer_odul') {
      if (ag?.bagli) ag.filoSeferOdulAlYolla?.(v);
      else yerelSeferOdulAl(v);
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
    if (fp === 'ada_kule') { adaKule = +v; ciz(); return; }
    if (fp === 'bagis_hedef') { bagisHedef = v; ciz(); return; }
    if (fp === 'ada_git') {
      const p = adaNoktasi(FILO_ADA_HARITA, .5, 1.14);
      kapat();
      onKusatmaRota?.(p.x, p.z, FILO_ADA_AD);
      return;
    }
    if (fp === 'ada_gelistir') {
      if (ag?.bagli) { ag.filoAdaKuleYolla(+v); return; }
      const r = ada.gelistir(filo, benNo, +v);
      if (r.hata) hataGoster(r.hata);
      else { yerelFiloKaydet(); ses?.satinAl?.(); bildir?.(`🏗️ ${+v + 1}. kulede Sv.${r.seviye} inşaatı başladı (${insaSureMetni(r.sn)}).`, '#72ffb8'); }
      sonImza = '';
      ciz();
      return;
    }
    if (fp === 'bagis') {
      if (onayli !== v) { onay = v; ciz(); return; }
      const [tur, m] = v.split('_'), veri = { hedef: bagisHedef, [tur]: +m };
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
    if (fp === 'harac_al') {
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
      return;
    }
    if (fp === 'vergi') {
      if (filo && filo.reis !== benNo) return;
      const yeniOran = filoVergiTemizle(v);
      if (ag?.bagli && filo) ag.filoVergiYolla?.(yeniOran);
      else {
        if (filo) filo = filoNormalle({ ...filo, vergiOran: yeniOran, surum: (filo.surum || 1) + 1 });
        if (profil.veri.filoKopya) {
          profil.veri.filoKopya = filo;
          profil.kaydet();
        }
        bildir?.(`⚖️ Filo altın vergisi %${yeniOran} olarak güncellendi.`, '#ffd56b');
      }
      sonImza = '';
      ciz();
      return;
    }
    if (fp === 'ayril') {
      if (onayli === 'ayril') {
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
    acik = false; onay = hata = sonImza = basvuruAcikId = ''; duyuruDuzenle = false;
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
    ciz();
    clearInterval(sayac);
    sayac = setInterval(() => {
      if (sekme === 'liste') agAl()?.filoListeIste?.();
      ciz();
    }, 2500);
  }

  // Tek oyunculuda NPC/Boss batınca haftalık filo seferini yerel olarak ilerletir
  function yerelSeferIlerlet(haritaId, bossMu = false) {
    if (!filo || agAl()?.bagli) return;
    const hafta = filoHaftaAnahtari();
    const sf = filoSeferTemizle(filo.sefer, filo.uyeler.length, hafta);
    let degisti = false;
    let tamamAd = '';
    for (const a of FILO_SEFER_AYAKLAR) {
      if (!filoSeferHaritaUygunMu(a, haritaId, bossMu)) continue;
      const d = sf.ayaklar[a.id];
      if (!d || d.bitti) continue;
      d.ilerleme = Math.min(d.hedef, (d.ilerleme || 0) + (bossMu ? 2 : 1));
      degisti = true;
      if (benNo && !sf.katilimcilar.includes(benNo)) sf.katilimcilar.push(benNo);
      if (d.ilerleme >= d.hedef) {
        d.bitti = true;
        tamamAd = a.ad;
        filo.hazineAltin = (filo.hazineAltin || 0) + a.hazineAltin;
      }
    }
    if (degisti) {
      filo = filoNormalle({ ...filo, sefer: sf, surum: (filo.surum || 1) + 1 });
      profil.veri.filoKopya = filo;
      profil.kaydet();
      if (tamamAd) bildir?.(`🏆 Haftalık Filo Seferi tamamlandı: ${tamamAd}! Ödülünü Filo → Haftalık Sefer sekmesinden al.`, '#72ffb8');
      if (acik && sekme === 'sefer') { sonImza = ''; ciz(); }
    }
  }

  const api = {
    get acik() { return acik; },
    get davetAcikMi() { return !!(filo && yoneticiMiAl() && filo.uyeler.length < FILO_MAX_UYE && agAl()?.bagli); },
    get filoKisaltma() { return filo?.kisaltma || ''; },
    get filoRenk() { return filo?.renk || ''; },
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
    seferOdulOkGeldi: seferOdulUygula,
    bagisOkGeldi: bagisOde,
    adaDegisti() { if (acik && sekme === 'ada') ciz(); },
    yerelSeferIlerlet,
    acKapa, kapat,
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
    durumGeldi(m) {
      const v = profil.veri;
      benNo = m.benNo || '';
      filo = filoNormalle(m.filo || null);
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
    baglantiDegisti(bagli) { if (!bagli) { gonderilenDavetler.clear(); davetAyarla(null); } else ciz(); isaretBarYenile(); onDurumDegisti?.(); }
  };
  return api;
}
