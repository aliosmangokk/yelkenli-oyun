// Filo paneli: Tüm Filolar listesi + Başvuru, Filo Kurma formu (30.000 Altın), üye kadrosu, davet, başvuru onayı ve renk.
import { FILO_BEDEL, FILO_MAX_UYE, FILO_AD_EN_COK, FILO_RENKLERI, FILO_VERGI_KADEMELER, filoAdTemizle, filoBilgiHatasi, filoHasarCarpani, filoPvpHasarCarpani, filoVergiTemizle, kisaltmaTemizle } from '../../shared/filo.js';
import { FILO_ADALARI, FILO_KUSATMA_MAX_TARAF, filoAdalariTemizle, filoHaracPayiHesapla } from '../../shared/haritaCanlilik.js';
import { filoArma } from './filoArma.js';
import { altinIkonHTML, paraMetinHTML } from './paraIkon.js';

const sayi = n => Number(n || 0).toLocaleString('tr-TR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const DAVET_SURE = 60000;

const CEVRIMDISI_FILOLAR = [
  { id: 'f_demirtac0001', ad: 'Demir Taç Öncüleri', kisaltma: 'DTC', renk: '#d4a756', reisAd: 'Amiral Rodrigo', uyeSayi: 1, maxUye: FILO_MAX_UYE, aktif: 1, basvurdum: false }
];

/** Girişte sunucuya gider. Kimlik gizlidir: üyeyi tanıtan tek şey odur, başka hiçbir mesaja konmaz. */
export function filoGirisBilgisi(profil) {
  const v = profil.veri;
  if (!/^[0-9a-f]{32}$/.test(v.filoKimlik || '')) {
    v.filoKimlik = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    profil.kaydet();
  }
  return { filoKimlik: v.filoKimlik, filoKopya: v.filoKopya || null };
}

export function filoPanelKur({ profil, agAl, gorunurKaptanlarAl, digerPanelleriKapat, ekonomiGuncelle, onDurumDegisti, onBasvuruYapildi, aktifHaritaAl = () => 'map1', onKusatmaRota = null, bildir, ses }) {
  let acik = false, filo = null, benNo = '', davet = null, davetZaman = 0, bekliyor = 0, hata = '', onay = '', sonImza = '';
  let sekme = 'liste'; // 'liste' = Tüm Filolar, 'kur' = Filo Kur, 'filom' = Filom
  let tumFilolar = [];
  let basvuruAcikId = '';
  let basvuruNot = '';
  const yerelBasvurular = new Set();
  const gonderilenDavetler = new Map();
  const taslak = { ad: '', kisaltma: '', renk: FILO_RENKLERI[4][1] };
  // Çevrimdışı açılışta kayıtlı filo kopyası gösterilir; çevrimiçi olunca sunucunun bilgisi geçerlidir
  if (profil.veri.filoKopya && profil.veri.filoBenNo) { filo = profil.veri.filoKopya; benNo = profil.veri.filoBenNo; }

  const arka = document.createElement('div');
  arka.id = 'filo-modal';
  arka.className = 'kkl-arka';
  arka.innerHTML = '<div class="kkl-pencere kkl-tablo-pencere" role="dialog" aria-modal="true" aria-label="Filo"></div>';
  document.body.appendChild(arka);
  const pencere = arka.firstElementChild;
  const davetKutu = document.getElementById('filo-davet-kutu');
  const bul = s => pencere.querySelector(s);

  const renkler = secili => `<div class="fp-renkler" role="group" aria-label="Arma rengi">${FILO_RENKLERI.map(([ad, h]) =>
    `<button type="button" class="fp-renk${h === secili ? ' aktif' : ''}" style="--r:${h}" data-fp="renk" data-v="${h}" title="${ad}" aria-label="${ad}" aria-pressed="${h === secili}"></button>`).join('')}</div>`;

  const sekmelerHtml = () => {
    const btns = filo
      ? [
          ['filom', `🛡 Filom (${filo.uyeler.length}/${FILO_MAX_UYE})`],
          ['kusatma', `🏰 Ada Kuşatması (${FILO_KUSATMA_MAX_TARAF}v${FILO_KUSATMA_MAX_TARAF})`],
          ['liste', `⚓ Tüm Filolar (${Math.max(1, tumFilolar.length)})`]
        ]
      : [
          ['liste', `⚓ Tüm Filolar (${Math.max(1, tumFilolar.length || CEVRIMDISI_FILOLAR.length)})`],
          ['kusatma', `🏰 Ada Kuşatması (${FILO_KUSATMA_MAX_TARAF}v${FILO_KUSATMA_MAX_TARAF})`],
          ['kur', `✦ Filo Kur · ${paraMetinHTML(FILO_BEDEL, 'altin', { boyut: 14 })}`]
        ];
    return `<div class="fp-sekmeler">${btns.map(([id, etiket]) =>
      `<button type="button" class="fp-tab${sekme === id ? ' aktif' : ''}" data-fp="sekme" data-v="${id}">${etiket}</button>`
    ).join('')}</div>`;
  };

  const ust = (baslik, alt) => `<div class="kkl-ust"><div class="kkl-ust-sol"><div class="kkl-baslik">${baslik}</div><div class="kkl-alt-baslik">${alt}</div></div>
    <div class="kkl-ust-sag"><button type="button" class="kkl-kapat" data-fp="kapat" aria-label="Kapat">✕</button></div></div>${sekmelerHtml()}`;

  const davetHtml = () => !davet ? '' : `<div class="grup-kart davet fp-davet">
    <span class="fp-davet-arma">${filoArma(kisaltmaTemizle(davet.kisaltma), davet.renk)}</span>
    <div><div class="fp-davet-ad">${esc(davet.ad)}</div>
      <div class="fp-davet-not"><b>${esc(davet.gonderenAd)}</b> seni filosuna çağırıyor (${davet.uye}/${FILO_MAX_UYE} kaptan).</div>
      <div class="grup-btn-satir"><button type="button" class="grup-btn" data-fp="kabul">Katıl</button><button type="button" class="grup-btn red" data-fp="red">Reddet</button></div></div></div>`;

  // ---- Tüm Filolar listesi + Başvur ----
  function listeCiz() {
    const ag = agAl();
    const kaynak = (ag?.bagli && tumFilolar.length) ? tumFilolar : CEVRIMDISI_FILOLAR;
    const imza = JSON.stringify(['liste', !!filo, filo?.id || '', basvuruAcikId, [...yerelBasvurular], !!ag?.bagli, kaynak]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = pencere.scrollTop;

    const satirlar = kaynak.map(f => {
      const basvurdu = !!(f.basvurdum || yerelBasvurular.has(f.id));
      const benimFilom = !!(filo && filo.id === f.id);
      const dolu = f.uyeSayi >= (f.maxUye || FILO_MAX_UYE);
      const bonus = Math.round((filoHasarCarpani(f.aktif || 0) - 1) * 100);
      const pvpBonus = +((filoPvpHasarCarpani(f.aktif || 0) - 1) * 100).toFixed(1);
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
            <div class="fp-liste-meta">Reis: <b>${esc(f.reisAd)}</b> · <b>${f.uyeSayi} / ${f.maxUye || FILO_MAX_UYE}</b> Üye · Bugün Aktif: <b>${f.aktif || 0}</b> (+%${bonus} PvE / +%${pvpBonus} PvP)</div>
          </div>
          <div class="fp-liste-aks">${aksiyon}</div>
        </div>
        ${acikForm ? `<form class="fp-basvuru-form" data-fp-form="${esc(f.id)}">
          <input type="text" class="fp-basvuru-girdi" maxlength="100" autocomplete="off" spellcheck="false" placeholder="Başvuru mesajın (örn. Aktif kaptanım, katılmak istiyorum!)" value="${esc(basvuruNot)}">
          <button type="submit" class="grup-btn fp-basvuru-gonder">Başvuruyu Gönder</button>
        </form>` : ''}
      </div>`;
    }).join('');

    pencere.innerHTML = `${ust('Filolar', 'Tüm aktif filoları incele, üye sayılarına bak ve başvur')}
      <div id="fp-davet-yer">${davetHtml()}</div>
      <div class="fp-liste-sar">${satirlar || '<p class="fp-bos">Henüz kurulu filo yok.</p>'}</div>`;

    const bf = pencere.querySelector('.fp-basvuru-form');
    if (bf) {
      const inp = bf.querySelector('.fp-basvuru-girdi');
      inp?.addEventListener('input', e => { basvuruNot = e.target.value; });
      bf.addEventListener('submit', e => {
        e.preventDefault();
        const fid = bf.dataset.fpForm;
        const hedef = kaynak.find(x => x.id === fid);
        const not = (inp?.value || '').trim() || 'Aktif kaptanım, filonuza katılmak istiyorum!';
        if (ag?.bagli) {
          ag.filoBasvurYolla(fid, not);
        } else {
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
    pencere.innerHTML = `${ust('Filo Kur', `Aynı sancak altında en fazla ${FILO_MAX_UYE} kaptan`)}
      <div id="fp-davet-yer"></div>
      <form class="fp-form" id="fp-form">
        <div class="fp-onizleme"><div id="fp-arma"></div><b id="fp-ad-onizleme"></b></div>
        <div class="fp-alanlar">
          <label>Filo Adı<input id="fp-ad" maxlength="${FILO_AD_EN_COK}" autocomplete="off" spellcheck="false" placeholder="Kara Martılar" value="${esc(taslak.ad)}"></label>
          <label>Kısaltma (en fazla 3 harf)<input id="fp-kisa" maxlength="3" autocomplete="off" spellcheck="false" placeholder="KRM" value="${esc(taslak.kisaltma)}"></label>
          <div class="fp-etiket">Arma Rengi</div>${renkler(taslak.renk)}
        </div>
      </form>
      <ul class="fp-kurallar">
        <li>Arman tüm üyelerin gemisinde, isminin yanında görünür.</li>
        <li>O gün denize açılan her üye için bütün filo PvE'de <b>+%1</b> (maks +%${FILO_MAX_UYE}), PvP'de <b>+%0.5</b> (maks +%${FILO_MAX_UYE / 2}) hasar kazanır.</li>
      </ul>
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
  // Tek oyunculu: filo bu cihazda kurulur. Sunucudaki kimlikle (sha256(filoKimlik) ilk 16) aynı üye numarası
  // ve geçerli bir filo kimliği verilir; çevrimiçi girişte sunucu bu kopyadan filoyu geri kurar.
  async function cevrimdisiKur(ad) {
    const v = profil.veri;
    filoGirisBilgisi(profil); // kimlik yoksa üretir
    if (CEVRIMDISI_FILOLAR.some(f => f.kisaltma === taslak.kisaltma)) { hataGoster(`${taslak.kisaltma} kısaltması alınmış, başka bir tane seç.`); return; }
    bekliyor = setTimeout(() => { bekliyor = 0; ciz(); }, 6000);
    formGuncelle();
    const hex = a => Array.from(a, b => b.toString(16).padStart(2, '0')).join('');
    const no = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v.filoKimlik)))).slice(0, 16);
    const yeni = {
      id: 'f_' + hex(crypto.getRandomValues(new Uint8Array(6))), ad, kisaltma: taslak.kisaltma, renk: taslak.renk,
      kurucu: no, reis: no, surum: 1, geriYuklendi: false, vergiOran: 0, hazineAltin: 0,
      uyeler: [{ no, ad: String(v.ad || 'Kaptan').slice(0, 20), gun: '', onayli: true }]
    };
    api.durumGeldi({ benNo: no, filo: yeni });
    bildir(`⚓ ${ad} [${yeni.kisaltma}] filosu kuruldu!`, '#ffd56b');
  }
  function hataGoster(metin) {
    ses?.esyaSec?.('hata');
    if (acik && !filo && sekme === 'kur') { hata = metin; formGuncelle(); }
    else bildir(metin, '#ff8470');
  }

  // ---- Filo kadrosu ----
  function davetGonderildiMi(hedefId) {
    const bitis = gonderilenDavetler.get(hedefId) || 0;
    if (bitis > Date.now()) return true;
    if (bitis) gonderilenDavetler.delete(hedefId);
    return false;
  }
  function davetEt(hedefId) {
    const ag = agAl();
    if (!ag?.bagli || !filo || filo.uyeler.length >= FILO_MAX_UYE || !hedefId || davetGonderildiMi(hedefId)) return false;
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
  function kadroCiz() {
    const reisMi = filo.reis === benNo, ag = agAl(), tek = filo.uyeler.length === 1;
    const gorunurListe = typeof gorunurKaptanlarAl === 'function' ? gorunurKaptanlarAl() : [];
    const adaylar = ag?.bagli && filo.uyeler.length < FILO_MAX_UYE
      ? gorunurListe.filter(p => p.id !== ag.id && !p.filoKisaltma)
      : [];
    const basvurular = Array.isArray(filo.basvurular) ? filo.basvurular : [];
    const imza = JSON.stringify(['filom', filo, benNo, onay, !!ag?.bagli, adaylar.map(p => [p.id, p.ad, p.seviye, Math.round(p.mesafe || 0), davetGonderildiMi(p.id)])]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = pencere.scrollTop;
    const bonus = Math.round((filoHasarCarpani(filo.aktif) - 1) * 100);
    const pvpBonus = +((filoPvpHasarCarpani(filo.aktif) - 1) * 100).toFixed(1);
    pencere.innerHTML = `<div class="kkl-ust"><div class="fp-kimlik"><span class="fp-arma">${filoArma(filo.kisaltma, filo.renk)}</span>
        <div><div class="kkl-baslik">${esc(filo.ad)}</div><div class="kkl-alt-baslik">Sancak Reisi: ${esc(filo.uyeler.find(u => u.no === filo.reis)?.ad)}</div></div></div>
        <div class="kkl-ust-sag"><button type="button" class="kkl-kapat" data-fp="kapat" aria-label="Kapat">✕</button></div></div>
      ${sekmelerHtml()}
      <div class="kkl-sicil-serit fp-serit">
        <div class="kkl-sicil-kutu"><span>Kaptan</span><b>${filo.uyeler.length} / ${FILO_MAX_UYE}</b></div>
        <div class="kkl-sicil-kutu"><span>Filo Hazinesi</span><b>${paraMetinHTML(filo.hazineAltin || profil.veri.filoKopya?.hazineAltin || 0, 'altin', { boyut: 14 })}</b></div>
        <div class="kkl-sicil-kutu"><span>Altın Vergisi</span><b>%${filoVergiTemizle(filo.vergiOran ?? profil.veri.filoKopya?.vergiOran)}</b></div>
        <div class="kkl-sicil-kutu"><span>Filo Hasar Bonusu</span><b>+%${bonus} PvE · +%${pvpBonus} PvP</b></div>
      </div>
      <div class="kkl-tablo-sarma"><table class="kkl-tablo"><thead><tr><th>Kaptan</th><th>Bugün</th><th>Durum</th>${reisMi && !tek ? '<th></th>' : ''}</tr></thead><tbody>
        ${filo.uyeler.map(u => `<tr class="${u.no === benNo ? 'benim' : ''}">
          <td><span class="kkl-isim-hucre"><b>${esc(u.ad)}</b>${u.no === benNo ? '<i class="kkl-sv">Sen</i>' : ''}${u.no === filo.reis ? '<span class="kkl-etiket lider">Sancak Reisi</span>' : ''}</span></td>
          <td>${u.aktif ? '+%1 PvE / +%0.5 PvP' : '—'}</td>
          <td><span class="fp-durum${u.cevrimici ? ' acik' : ''}">${u.cevrimici ? 'Denizde' : 'Çevrimdışı'}</span></td>
          ${reisMi && !tek ? `<td class="sag">${u.no === benNo ? '' : `<button type="button" class="grup-btn red" data-fp="cikar" data-v="${u.no}">${onay === u.no ? 'Emin misin?' : 'Çıkar'}</button>`}</td>` : ''}</tr>`).join('')}
      </tbody></table></div>
      ${reisMi && basvurular.length ? `<div class="fp-etiket">Gelen Başvurular (${basvurular.length})</div>
        <div class="fp-adaylar">${basvurular.map(b => `<div class="grup-satir">
          <span class="grup-satir-ad"><b>${esc(b.ad)}</b> <i class="kkl-sv">Sv.${b.seviye}</i> — ${esc(b.not)}</span>
          <span class="grup-btn-ikili">
            <button type="button" class="grup-btn" data-fp="basvuru_kabul" data-v="${esc(b.no)}">Kabul</button>
            <button type="button" class="grup-btn red" data-fp="basvuru_red" data-v="${esc(b.no)}">Red</button>
          </span>
        </div>`).join('')}</div>` : ''}
      ${filo.uyeler.length >= FILO_MAX_UYE ? '' : `<div class="fp-etiket">Görünür Alandaki Kaptanları Davet Et</div>
        <div class="fp-adaylar">${adaylar.length ? adaylar.map(p => {
          const yollandi = davetGonderildiMi(p.id);
          const mesTxt = Number.isFinite(p.mesafe) ? ` · ${Math.round(p.mesafe)}m` : '';
          return `<div class="grup-satir"><span class="grup-satir-ad">${esc(p.ad)} <i class="kkl-sv">${Number(p.seviye) || 1}. Seviye${mesTxt}</i></span><button type="button" class="grup-btn" data-fp="davet" data-v="${esc(p.id)}"${yollandi ? ' disabled' : ''}>${yollandi ? 'Gönderildi' : '🛡 Davet Et'}</button></div>`;
        }).join('')
          : '<p class="fp-bos">Görünür alanda filosuz kaptan yok. Davet etmek için yakınına yelken aç.</p>'}</div>`}
      ${reisMi ? `<div class="fp-etiket">Üye Altın Vergisi (%0 – %7 · Başkan &amp; Yönetim)</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">${FILO_VERGI_KADEMELER.map(v => {
          const akt = filoVergiTemizle(filo.vergiOran ?? profil.veri.filoKopya?.vergiOran) === v;
          return `<button type="button" class="grup-btn${akt ? '' : ' filo'}" data-fp="vergi" data-v="${v}" style="min-width:44px;${akt ? 'border-color:#ffe084;background:rgba(128,88,24,.88);color:#fff6d0' : 'opacity:.78'}">%${v}</button>`;
        }).join('')}</div>` : ''}
      ${reisMi ? `<div class="fp-etiket">Arma Rengi</div>${renkler(filo.renk)}` : ''}
      <div class="fp-alt"><span class="${onay === 'ayril' ? 'hata' : ''}">${onay !== 'ayril' ? '' : tek ? 'Son üye sensin: ayrılırsan filo dağılır, Altın geri gelmez.' : reisMi ? 'Ayrılırsan Sancak Reisliği en eski üyeye geçer.' : 'Geri dönmek için yeniden davet gerekir.'}</span>
        <button type="button" class="kkl-btn" data-fp="ayril">${onay === 'ayril' ? 'Evet, Ayrıl' : 'Filodan Ayrıl'}</button></div>`;
    pencere.scrollTop = kaydir;
  }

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
      const haritaAd = a.harita === 'map3' ? 'Map 1 · Santorini' : a.harita === 'map2' ? 'Map 2 · Donmuş Kuzey' : a.harita === 'ruh' ? 'Ruh Ağacı Koyu' : 'Map 3 · Unutulmuşların Adası';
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

    pencere.innerHTML = `${ust(`Filo Adası Kuşatması (${FILO_KUSATMA_MAX_TARAF}v${FILO_KUSATMA_MAX_TARAF})`, 'Filo Adalarını fethedip Gizli Koy İhalesi %5 Pazar Haracından eşit pay al')}
      <div class="kkl-sicil-serit fp-serit">
        <div class="kkl-sicil-kutu"><span>Sahip Olduğun Ada</span><b>${harac.sahipAdaSayi} / ${FILO_ADALARI.length}</b></div>
        <div class="kkl-sicil-kutu"><span>İhale %5 Haraç Havuzu</span><b>${paraMetinHTML(haracHavuz, 'altin', { boyut: 14 })}</b></div>
        <div class="kkl-sicil-kutu"><span>Alınabilir Pazar Haracı</span><b style="color:#8cf2b4">${paraMetinHTML(harac.toplamAltin, 'altin', { boyut: 14 })}</b></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 12px;margin-bottom:8px;border-radius:5px;background:rgba(44,32,16,.55);border:1px solid rgba(212,167,86,.35);font-size:12px;color:#dccbb0">
        <span>⚔️ Kuşatma çemberine (<b>r = 56m</b>) girip 26 sn hakimiyet kurarak adayı fethet; her taraf en fazla <b>${FILO_KUSATMA_MAX_TARAF}</b> kaptanla katılır.</span>
        <button type="button" class="grup-btn" data-fp="harac_al"${harac.toplamAltin > 0 ? '' : ' disabled'}>${altinIkonHTML(15)} Haracı Topla</button>
      </div>
      <div class="fp-liste-sar">${kartlar}</div>`;
    pencere.scrollTop = kaydir;
  }

  function ciz() {
    if (!acik) return;
    if (filo && sekme === 'kur') sekme = 'filom';
    if (!filo && sekme === 'filom') sekme = 'liste';
    if (sekme === 'kusatma') { kusatmaCiz(); return; }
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
    if (!b) return;
    const { fp, v } = b.dataset, ag = agAl(), onayli = onay;
    onay = '';
    if (fp === 'kapat') { kapat(); ses?.esyaSec?.('kapat'); return; }
    if (fp === 'sekme') {
      sekme = v;
      sonImza = '';
      if (sekme === 'liste') ag?.filoListeIste?.();
      ciz();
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
      if (filo && ag?.bagli) ag.filoRenkYolla(v);
      else if (filo) { // tek oyunculu: renk yerel kopyada değişir
        filo = { ...filo, renk: v, surum: (filo.surum || 1) + 1 };
        api.durumGeldi({ benNo, filo });
      }
      else {
        taslak.renk = v;
        pencere.querySelectorAll('.fp-renk').forEach(r => { r.classList.toggle('aktif', r === b); r.setAttribute('aria-pressed', r === b); });
      }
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
      const yeniOran = filoVergiTemizle(v);
      if (ag?.bagli && filo) {
        ag.filoVergiYolla?.(yeniOran);
      } else {
        if (filo) filo.vergiOran = yeniOran;
        if (profil.veri.filoKopya) {
          profil.veri.filoKopya.vergiOran = yeniOran;
          profil.kaydet();
        }
        bildir?.(`⚖️ Filo altın vergisi %${yeniOran} olarak güncellendi.`, '#ffd56b');
      }
      sonImza = '';
      ciz();
      return;
    }
    if (fp === 'ayril') { if (onayli === 'ayril') { if (ag?.bagli) ag.filoAyrilYolla(); else { onay = ''; api.durumGeldi({ benNo, filo: null }); return; } } else onay = 'ayril'; }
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
    acik = false; onay = hata = sonImza = basvuruAcikId = '';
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

  const api = {
    get acik() { return acik; },
    get davetAcikMi() { return !!(filo && filo.uyeler.length < FILO_MAX_UYE && agAl()?.bagli); },
    get filoKisaltma() { return filo?.kisaltma || ''; },
    filolarAl() {
      const ag = agAl();
      return (ag?.bagli && tumFilolar.length) ? tumFilolar : CEVRIMDISI_FILOLAR;
    },
    davetGonderildiMi,
    davetEt,
    acKapa, kapat,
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
      filo = m.filo || null;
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
      if (filo && davet) davetAyarla(null);
      else ciz();
      onDurumDegisti?.();
    },
    bilgiGeldi(m) {
      clearTimeout(bekliyor); bekliyor = 0;
      if (m.hata) { gonderilenDavetler.clear(); onDurumDegisti?.(); hataGoster(m.hata); }
      else if (m.mesaj) bildir(m.mesaj, '#ffd56b');
    },
    davetGeldi(m) { ses?.isaret?.(); davetAyarla(m); },
    baglantiDegisti(bagli) { if (!bagli) { gonderilenDavetler.clear(); davetAyarla(null); } else ciz(); onDurumDegisti?.(); }
  };
  return api;
}
