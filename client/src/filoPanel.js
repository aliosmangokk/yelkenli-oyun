// Filo paneli: filosu olmayana kurma formu (30.000 Altın), üyeye kadro, davet ve renk. Kayıt sunucudadır (server/src/filo.ts).
import { FILO_BEDEL, FILO_MAX_UYE, FILO_AD_EN_COK, FILO_RENKLERI, filoAdTemizle, filoBilgiHatasi, filoHasarCarpani, kisaltmaTemizle } from '../../shared/filo.js';
import { filoArma } from './filoArma.js';

const sayi = n => Number(n || 0).toLocaleString('tr-TR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const DAVET_SURE = 60000; // Sunucudaki davet süresiyle aynı

/** Girişte sunucuya gider. Kimlik gizlidir: üyeyi tanıtan tek şey odur, başka hiçbir mesaja konmaz. */
export function filoGirisBilgisi(profil) {
  const v = profil.veri;
  if (!/^[0-9a-f]{32}$/.test(v.filoKimlik || '')) {
    v.filoKimlik = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    profil.kaydet();
  }
  return { filoKimlik: v.filoKimlik, filoKopya: v.filoKopya || null };
}

export function filoPanelKur({ profil, agAl, gorunurKaptanlarAl, digerPanelleriKapat, ekonomiGuncelle, onDurumDegisti, bildir, ses }) {
  let acik = false, filo = null, benNo = '', davet = null, davetZaman = 0, bekliyor = 0, hata = '', onay = '', sonImza = '';
  const gonderilenDavetler = new Map(); // hedefId -> bitisMs
  const taslak = { ad: '', kisaltma: '', renk: FILO_RENKLERI[4][1] };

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
  const ust = (baslik, alt) => `<div class="kkl-ust"><div class="kkl-ust-sol"><div class="kkl-baslik">${baslik}</div><div class="kkl-alt-baslik">${alt}</div></div>
    <div class="kkl-ust-sag"><button type="button" class="kkl-kapat" data-fp="kapat" aria-label="Kapat">✕</button></div></div>`;
  const davetHtml = () => !davet ? '' : `<div class="grup-kart davet fp-davet">
    <span class="fp-davet-arma">${filoArma(kisaltmaTemizle(davet.kisaltma), davet.renk)}</span>
    <div><div class="fp-davet-ad">${esc(davet.ad)}</div>
      <div class="fp-davet-not"><b>${esc(davet.gonderenAd)}</b> seni filosuna çağırıyor (${davet.uye}/${FILO_MAX_UYE} kaptan).</div>
      <div class="grup-btn-satir"><button type="button" class="grup-btn" data-fp="kabul">Katıl</button><button type="button" class="grup-btn red" data-fp="red">Reddet</button></div></div></div>`;

  // ---- Filo kurma formu: bir kez çizilir, yazarken yalnız değişen parçalar güncellenir ----
  function formCiz() {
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
        <li>O gün denize açılan her üye için bütün filo <b>+%1 hasar</b> kazanır (en fazla +%${FILO_MAX_UYE}).</li>
      </ul>
      <div class="fp-alt"><span id="fp-not" role="status"></span><button type="submit" form="fp-form" class="kkl-btn fp-kur">Filo Kur · ${sayi(FILO_BEDEL)} Altın</button></div>`;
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
    if (!agAl()?.bagli) return 'Filo kurmak için çevrimiçi olmalısın.';
    const eksik = FILO_BEDEL - (profil.veri.altin || 0);
    return eksik > 0 ? `${sayi(eksik)} Altın daha gerekiyor.` : '';
  }
  function formGuncelle() {
    const engel = formEngeli(), uyari = engel || hata, not = bul('#fp-not'), btn = bul('.fp-kur');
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
    if (!agAl().filoKurYolla({ ad, kisaltma: taslak.kisaltma, renk: taslak.renk })) { hataGoster('Sunucuya ulaşılamadı, tekrar dene.'); return; }
    bekliyor = setTimeout(() => { bekliyor = 0; ciz(); }, 6000); // Cevap kaybolursa düğme kilitli kalmasın
    formGuncelle();
  }
  function hataGoster(metin) {
    ses?.esyaSec?.('hata');
    if (acik && !filo) { hata = metin; formGuncelle(); }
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
    const imza = JSON.stringify([filo, benNo, onay, !!ag?.bagli, adaylar.map(p => [p.id, p.ad, p.seviye, Math.round(p.mesafe || 0), davetGonderildiMi(p.id)])]);
    if (imza === sonImza) return;
    sonImza = imza;
    const kaydir = pencere.scrollTop;
    const bonus = Math.round((filoHasarCarpani(filo.aktif) - 1) * 100);
    pencere.innerHTML = `<div class="kkl-ust"><div class="fp-kimlik"><span class="fp-arma">${filoArma(filo.kisaltma, filo.renk)}</span>
        <div><div class="kkl-baslik">${esc(filo.ad)}</div><div class="kkl-alt-baslik">Sancak Reisi: ${esc(filo.uyeler.find(u => u.no === filo.reis)?.ad)}</div></div></div>
        <div class="kkl-ust-sag"><button type="button" class="kkl-kapat" data-fp="kapat" aria-label="Kapat">✕</button></div></div>
      <div class="kkl-sicil-serit fp-serit">
        <div class="kkl-sicil-kutu"><span>Kaptan</span><b>${filo.uyeler.length} / ${FILO_MAX_UYE}</b></div>
        <div class="kkl-sicil-kutu"><span>Bugün Denize Açılan</span><b>${filo.aktif}</b></div>
        <div class="kkl-sicil-kutu"><span>Filo Hasar Bonusu</span><b>+%${bonus}</b></div>
      </div>
      <div class="kkl-tablo-sarma"><table class="kkl-tablo"><thead><tr><th>Kaptan</th><th>Bugün</th><th>Durum</th>${reisMi && !tek ? '<th></th>' : ''}</tr></thead><tbody>
        ${filo.uyeler.map(u => `<tr class="${u.no === benNo ? 'benim' : ''}">
          <td><span class="kkl-isim-hucre"><b>${esc(u.ad)}</b>${u.no === benNo ? '<i class="kkl-sv">Sen</i>' : ''}${u.no === filo.reis ? '<span class="kkl-etiket lider">Sancak Reisi</span>' : ''}</span></td>
          <td>${u.aktif ? '+%1 hasar' : '—'}</td>
          <td><span class="fp-durum${u.cevrimici ? ' acik' : ''}">${u.cevrimici ? 'Denizde' : 'Çevrimdışı'}</span></td>
          ${reisMi && !tek ? `<td class="sag">${u.no === benNo ? '' : `<button type="button" class="grup-btn red" data-fp="cikar" data-v="${u.no}">${onay === u.no ? 'Emin misin?' : 'Çıkar'}</button>`}</td>` : ''}</tr>`).join('')}
      </tbody></table></div>
      ${filo.uyeler.length >= FILO_MAX_UYE ? '' : `<div class="fp-etiket">Görünür Alandaki Kaptanları Davet Et</div>
        <div class="fp-adaylar">${adaylar.length ? adaylar.map(p => {
          const yollandi = davetGonderildiMi(p.id);
          const mesTxt = Number.isFinite(p.mesafe) ? ` · ${Math.round(p.mesafe)}m` : '';
          return `<div class="grup-satir"><span class="grup-satir-ad">${esc(p.ad)} <i class="kkl-sv">${Number(p.seviye) || 1}. Seviye${mesTxt}</i></span><button type="button" class="grup-btn" data-fp="davet" data-v="${esc(p.id)}"${yollandi ? ' disabled' : ''}>${yollandi ? 'Gönderildi' : '🛡 Davet Et'}</button></div>`;
        }).join('')
          : '<p class="fp-bos">Görünür alanda filosuz kaptan yok. Davet etmek için yakınına yelken aç.</p>'}</div>`}
      ${reisMi ? `<div class="fp-etiket">Arma Rengi</div>${renkler(filo.renk)}` : ''}
      <div class="fp-alt"><span class="${onay === 'ayril' ? 'hata' : ''}">${onay !== 'ayril' ? '' : tek ? 'Son üye sensin: ayrılırsan filo dağılır, Altın geri gelmez.' : reisMi ? 'Ayrılırsan Sancak Reisliği en eski üyeye geçer.' : 'Geri dönmek için yeniden davet gerekir.'}</span>
        <button type="button" class="kkl-btn" data-fp="ayril">${onay === 'ayril' ? 'Evet, Ayrıl' : 'Filodan Ayrıl'}</button></div>`;
    pencere.scrollTop = kaydir;
  }

  function ciz() {
    if (!acik) return;
    if (filo) { kadroCiz(); return; }
    sonImza = '';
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
    if (fp === 'kabul' || fp === 'red') { ag?.filoCevapYolla(fp === 'kabul'); davetAyarla(null); return; }
    if (fp === 'davet') { davetEt(v); return; }
    if (fp === 'renk') {
      if (filo) ag?.filoRenkYolla(v);
      else {
        taslak.renk = v;
        pencere.querySelectorAll('.fp-renk').forEach(r => { r.classList.toggle('aktif', r === b); r.setAttribute('aria-pressed', r === b); });
      }
    }
    if (fp === 'ayril') { if (onayli === 'ayril') ag?.filoAyrilYolla(); else onay = 'ayril'; }
    if (fp === 'cikar') { if (onayli === v) ag?.filoCikarYolla(v); else onay = v; }
    ciz();
  }
  arka.addEventListener('click', tikla);
  davetKutu?.addEventListener('click', tikla);
  // Panel içindeyken Tab ve Boşluk oyuna gitmesin (sıralama tablosu açılmasın, top ateşlenmesin)
  arka.addEventListener('keydown', e => {
    if (e.key === 'Escape') kapat();
    if (['Escape', 'Tab', ' ', 'Enter'].includes(e.key)) e.stopPropagation();
  });

  let sayac = 0;
  function kapat() {
    if (!acik) return;
    acik = false; onay = hata = sonImza = '';
    clearInterval(sayac);
    arka.classList.remove('acik');
    if (arka.contains(document.activeElement)) document.activeElement.blur();
  }
  function acKapa() {
    if (acik) { kapat(); return; }
    digerPanelleriKapat?.();
    acik = true;
    arka.classList.add('acik');
    ciz();
    sayac = setInterval(ciz, 1000); // Davet listesi ve bakiye canlı kalsın; değişiklik yoksa DOM'a dokunmaz
    bul('#fp-ad')?.focus();
  }

  return {
    get acik() { return acik; },
    get davetAcikMi() { return !!(filo && filo.uyeler.length < FILO_MAX_UYE && agAl()?.bagli); },
    get filoId() { return filo?.id || ''; },
    get filo() { return filo; },
    get filoKisaltma() { return filo?.kisaltma || ''; },
    davetGonderildiMi,
    davetEt,
    acKapa, kapat,
    durumGeldi(m) {
      const v = profil.veri;
      benNo = m.benNo || '';
      filo = m.filo || null;
      clearTimeout(bekliyor); bekliyor = 0;
      gonderilenDavetler.clear();
      v.filoKopya = filo;
      // Bedel, sunucu filoyu gerçekten kurunca ve filo başına bir kez düşer: reddedilen ad para götürmez, kaybolan cevap bedava filo vermez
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
}
