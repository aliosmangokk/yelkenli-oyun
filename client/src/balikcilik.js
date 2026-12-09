// Serpme ağ avı: sürüye yanaş → süre seç (F) → tayfa ağı sırayla iki bordadan atıp çeker → limanda sat.
// Çevrimiçiyken avı sunucu yürütür; çevrimdışıyken aynı kurallar (shared/balik.js) burada çalışır. İkisi de olay() ile çizilir.
import { limanYakinMi } from '../../shared/sim.js';
import {
  AG_KADEMELERI, AMBAR_MAX, AV_SURELERI, BALIK, BALIK_TURLERI, HASAR_BEKLEME, YANASMA,
  ambarAdet, ambarDeger, ambarDogrula, ambarDok, avAdim, avEngeli, avKes, avKur, avTahmini, avYerleri, suruHavuzuKur
} from '../../shared/balik.js';
import { balikGorselKur } from './render/balikGorsel.js';
import sardalyaImg from './assets/balik/sardalya.webp';
import levrekImg from './assets/balik/levrek.webp';
import orkinosImg from './assets/balik/orkinos.webp';
import kilicImg from './assets/balik/kilic.webp';

const IMG = { sardalya: sardalyaImg, levrek: levrekImg, orkinos: orkinosImg, kilic: kilicImg };
const sayi = n => Number(n || 0).toLocaleString('tr-TR');
const BITIS = { sure: 'Sürü tükendi', demir: 'Demir alındı', ambar: 'Ambar doldu', hasar: 'Gemin vuruldu, av durdu', ates: 'Ateş ettin, av durdu', kopma: 'Bağlantı koptu, av durdu' };
const RED = { liman: 'Limanda balık avlanmaz.', ambar: 'Ambarın dolu. Balıkları limanda sat.', savas: 'Savaştayken balık avlanmaz.', suru: 'Bu sürüde yer yok, biraz daha yanaş.' };
const AV_YAKINLIK = 165;

export function balikcilikKur({ sahne, kamera, oyuncu, profil, agAl, uzakOyuncular, buzGecidiAl, ses, bildir, ekonomiGuncelle, seferiDurdur, yakinlikAl, yakinlikVer, digerPanelleriKapat, panelAcikMi }) {
  const gorsel = balikGorselKur(sahne), v = profil.veri;
  const bosHedef = { id: '', x: 0, z: 0, v: 0, h: 0, hp: 0 }; // çevrimdışı NPC'ler demirli balıkçıya saldırmaz
  let suruler = [], havuz = null;        // havuz yalnız çevrimdışında
  let yerel = null, yerelHp = 0, dokuldu = false;
  let av = null;                         // { sure, kalan, suru, kademe, toplam } ekrandaki av
  let bekle = 0, seciliSure = AV_SURELERI[0], oncekiYakinlik = 0, yakin = null, acik = false;

  // ---------------- Arayüz ----------------
  const kart = document.getElementById('balik-kart'), pazarBtn = document.getElementById('balik-pazar-btn'), katman = document.getElementById('hasar-katman');
  kart.innerHTML = `
    <div class="bk-av" hidden><b></b><span class="bk-cubuk"><i></i></span><span class="bk-tutulan"></span><span class="bk-ambar"></span><button type="button" class="bk-demir">Demir Al</button></div>
    <div class="bk-yakin" hidden><div class="bk-baslik"><b>Balık Sürüsü</b><span></span></div>
      <div class="bk-sureler">${AV_SURELERI.map(s => `<button type="button" data-sure="${s}"><kbd>F</kbd><b>${s / 60} Dakika</b><span></span></button>`).join('')}</div></div>`;
  const q = s => kart.querySelector(s), E = { av: q('.bk-av'), saat: q('.bk-av b'), bar: q('.bk-cubuk i'), tutulan: q('.bk-tutulan'), ambar: q('.bk-ambar'), yakin: q('.bk-yakin'), not: q('.bk-baslik span'), sureler: q('.bk-sureler') };
  const yaz = (el, m) => { if (el.textContent !== m) el.textContent = m; };
  const goster = (el, g) => { if (el.hidden === g) el.hidden = !g; };
  q('.bk-demir').addEventListener('click', () => demirAl());
  E.sureler.addEventListener('click', e => { const b = e.target.closest('[data-sure]'); if (b) basla(+b.dataset.sure); });
  function tahminYaz() {
    for (const b of E.sureler.children) { const t = avTahmini(v.balikAg, +b.dataset.sure); b.lastElementChild.textContent = `~${t.adet} balık, ~${sayi(t.deger)} altın`; b.classList.toggle('secili', +b.dataset.sure === seciliSure); }
  }
  function kartCiz() {
    const panel = panelAcikMi() || acik;
    const yakinGoster = !av && !!yakin && !panel && !bekle;
    goster(E.av, !!av); goster(E.yakin, yakinGoster);
    if (av) {
      const sn = Math.ceil(av.kalan); yaz(E.saat, `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`); E.bar.style.transform = `scaleX(${(av.kalan / av.sure).toFixed(3)})`;
      yaz(E.tutulan, `${av.toplam} balık`); yaz(E.ambar, `Ambar ${ambarAdet(v.ambar)} / ${AMBAR_MAX}`);
    } else if (yakinGoster) {
      const engel = avEngeli(oyuncu, v.ambar);
      goster(E.sureler, !engel);
      yaz(E.not, engel === 'savas' ? `Savaştan çıkınca avlanabilirsin (${Math.max(1, Math.ceil(HASAR_BEKLEME - (oyuncu.sonHasarSure ?? 99)))} sn)` : engel ? RED[engel] || '' : `${AG_KADEMELERI[v.balikAg].ad} · 5 dakikada kılıç balığı şansı iki katı`);
    }
  }
  function ucur(adet) {
    const p = kamera.position.clone().set(oyuncu.x, 20, oyuncu.z).project(kamera), el = document.createElement('div');
    el.className = 'h-yazi odul'; el.style.left = (p.x + 1) / 2 * innerWidth + 'px'; el.style.top = (1 - p.y) / 2 * innerHeight + 'px';
    el.innerHTML = `<div class="bk-ucan${adet.kilic ? ' nadir' : ''}">${BALIK_TURLERI.filter(t => adet[t]).map(t => `<span><img src="${IMG[t]}" alt="">+${adet[t]} ${BALIK[t].ad}</span>`).join('')}</div>`;
    katman.appendChild(el); setTimeout(() => el.remove(), 3480);
  }

  // ---------------- Av ----------------
  const yerelYay = (tip, veri) => olay({ tip, ...veri });
  function basla(sure) {
    if (av || bekle || !yakin) return;
    const engel = avEngeli(oyuncu, v.ambar); if (engel) { if (RED[engel]) bildir(RED[engel], '#ffcf8a'); return; }
    seciliSure = sure; tahminYaz(); seferiDurdur();
    if (agAl().bagli) { bekle = 1.5; agAl().balikBaslaYolla(sure); return; }
    const yerler = avYerleri(oyuncu, yakin.x, yakin.z, v.balikAg); if (!yerler.length) { olay({ tip: 'red', neden: 'suru' }); return; }
    yerel = avKur(v.balikAg, sure, v.ambar, yerler); yerelHp = oyuncu.hp; havuz.tut(yakin, 'ben', yerel.x, yerel.z);
    olay({ tip: 'basladi', sure: yerel.sure, kademe: yerel.kademe, suru: yakin.id });
  }
  /** Sürü geminin altından öbür bordaya geçer; ağ da oraya atılır */
  function suruTasi(id, x, z) { const s = suruler.find(q => q.id === id); if (s) { s.x = x; s.z = z; } }
  function demirAl() { if (!av) return; if (yerel) avKes(yerel, 'demir', yerelYay); else agAl().balikDemirYolla(); }
  function ambarYaz(a) { v.ambar = ambarDogrula(a); if (yerel) yerel.ambar = v.ambar; profil.kaydet(); if (acik) pazarCiz(); }
  function avKapat() {
    av = null; yerel = null; bekle = 0;
    if (oncekiYakinlik && yakinlikAl() === AV_YAKINLIK) yakinlikVer(oncekiYakinlik); oncekiYakinlik = 0;
  }

  /** Avın tek girişi: sunucudan ya da yerel kurallardan gelen olay */
  function olay(m) {
    if (m.tip === 'red') { bekle = 0; bildir(RED[m.neden] || 'Av başlatılamadı.', '#ffcf8a'); return; }
    if (m.tip === 'basladi') {
      bekle = 0; av = { sure: m.sure, kalan: m.sure, suru: m.suru, kademe: m.kademe, toplam: 0 };
      seferiDurdur(); gorsel.sicra(oyuncu.x + Math.cos(oyuncu.h) * 9, oyuncu.z - Math.sin(oyuncu.h) * 9, 1.3); ses.sicrama(.3);
      if (yakinlikAl() > AV_YAKINLIK) { oncekiYakinlik = yakinlikAl(); yakinlikVer(AV_YAKINLIK); }
      return;
    }
    if (!av) return;
    if (m.tip === 'atildi') gorsel.at('ben', oyuncu, m.x, m.z, av.kademe, av.suru, () => ses.sicrama(.4));
    else if (m.tip === 'girdi') gorsel.girdi('ben', m.tur);
    else if (m.tip === 'dolu') gorsel.gerginlik('ben', m.agir ? 1 : .25);
    else if (m.tip === 'cekildi') { for (const t of m.ek) gorsel.girdi('ben', t); if (m.ek.length) ses.sicrama(.6); gorsel.cek('ben'); suruTasi(av.suru, m.x, m.z); }
    else if (m.tip === 'guverte') {
      av.toplam = m.toplam; ambarYaz(m.ambar);
      if (Object.keys(m.adet).length) { ucur(m.adet); ses.sicrama(.2); }
      gorsel.suruDoldur(av.suru, Math.max(0, av.kalan - 5) / av.sure);
    } else if (m.tip === 'bitti') {
      const bagli = !yerel; if (!bagli) havuz?.birak('ben', yerel.atis > 0);
      gorsel.birak('ben', m.neden === 'batti'); avKapat();
      if (BITIS[m.neden]) bildir(m.toplam ? `${BITIS[m.neden]}: ${m.toplam} balık${m.deger ? `, ${sayi(m.deger)} altın değerinde` : ''}` : BITIS[m.neden], m.neden === 'hasar' ? '#ff9a7a' : '#8ceeff');
    }
  }

  // ---------------- Balık Pazarı (limanda) ----------------
  const arka = document.createElement('div');
  arka.id = 'balik-pazar'; arka.className = 'kkl-arka'; arka.innerHTML = '<div class="kkl-pencere kkl-tablo-pencere" role="dialog" aria-modal="true" aria-label="Balık Pazarı"></div>';
  document.body.appendChild(arka);
  const pencere = arka.firstElementChild;
  function pazarCiz() {
    const adet = ambarAdet(v.ambar);
    pencere.innerHTML = `<div class="kkl-ust"><div class="kkl-ust-sol"><div class="kkl-baslik">Balık Pazarı</div><div class="kkl-alt-baslik">Ambar ${adet} / ${AMBAR_MAX}</div></div>
      <div class="kkl-ust-sag"><button type="button" class="kkl-kapat" data-bp="kapat" aria-label="Kapat">✕</button></div></div>
      <div class="kkl-tablo-sarma"><table class="kkl-tablo bp-tablo"><thead><tr><th>Balık</th><th class="sag">Adet</th><th class="sag">Fiyat</th><th class="sag">Tutar</th></tr></thead><tbody>
      ${BALIK_TURLERI.map(t => `<tr class="${v.ambar[t] ? '' : 'yok'}"><td><span class="kkl-isim-hucre"><img src="${IMG[t]}" alt="">${BALIK[t].ad}</span></td><td class="sag">${v.ambar[t]}</td><td class="sag">${BALIK[t].fiyat}</td><td class="sag vurgu">${sayi(v.ambar[t] * BALIK[t].fiyat)}</td></tr>`).join('')}</tbody></table></div>
      <button type="button" class="kkl-btn bp-sat" data-bp="sat" ${adet ? '' : 'disabled'}>${adet ? `Balıkları Sat: ${sayi(ambarDeger(v.ambar))} Altın` : 'Ambar boş'}</button>
      <div class="kkl-baslik bp-ara">Serpme Ağlar</div>
      <div class="bp-aglar">${AG_KADEMELERI.map((K, i) => {
        const t = avTahmini(i, AV_SURELERI[0]), yeter = K.inci ? v.inci >= K.inci : v.altin >= K.altin;
        return `<div class="bp-ag${i === v.balikAg ? ' takili' : ''}"><i style="--r:${K.renk}"></i><div><b>${K.ad}</b><span>3 dakikada ~${t.adet} balık, ~${sayi(t.deger)} altın</span></div>${i === v.balikAg ? '<em>Kullanımda</em>' : i < v.balikAg ? '<em class="eski">Daha iyisi sende</em>'
          : `<button type="button" class="kkl-btn" data-bp="al" data-k="${i}" ${yeter ? '' : 'disabled'}>${K.inci ? `${sayi(K.inci)} İnci` : `${sayi(K.altin)} Altın`}</button>`}</div>`;
      }).join('')}</div>
      <div class="kkl-alt-bilgi">Balık sürüleri mini haritada balık işaretiyle görünür. Gemin batarsa ambardaki balığın yarısı denize dökülür.</div>`;
  }
  function acKapa(d = !acik) {
    if (d === acik || (d && !limandaMi())) return; acik = d; arka.classList.toggle('acik', acik);
    if (acik) { digerPanelleriKapat(); pazarCiz(); } ses.esyaSec(acik ? 'panel' : 'kapat');
  }
  function satildi({ adet, altin }) {
    ambarYaz(null); profil.altinEkle(altin); ses.satinAl(); ekonomiGuncelle(); if (acik) pazarCiz();
    bildir(`${sayi(adet)} balık satıldı: +${sayi(altin)} Altın`, '#ffd970');
  }
  arka.addEventListener('click', e => {
    if (e.target === arka) { acKapa(false); return; }
    const b = e.target.closest('[data-bp]'); if (!b || b.disabled) return;
    if (b.dataset.bp === 'kapat') acKapa(false);
    else if (b.dataset.bp === 'sat') { b.disabled = true; if (agAl().bagli) agAl().balikSatYolla(); else satildi({ adet: ambarAdet(v.ambar), altin: ambarDeger(v.ambar) }); }
    else if (b.dataset.bp === 'al') {
      const k = +b.dataset.k, K = AG_KADEMELERI[k]; if (!K || k <= v.balikAg || v.altin < K.altin || v.inci < K.inci) return;
      v.altin -= K.altin; v.inci -= K.inci; v.balikAg = k; profil.kaydet(); agAl().balikAgYolla(k);
      ses.satinAl(); ekonomiGuncelle(); tahminYaz(); pazarCiz();
    }
  });
  pazarBtn.addEventListener('click', () => acKapa(true));
  const limandaMi = () => oyuncu.hp > 0 && limanYakinMi(oyuncu.x, oyuncu.z);

  tahminYaz();
  return {
    girisBilgisi: () => ({ ambar: v.ambar, balikAg: v.balikAg }),
    olay, satildi,
    get suruler() { return suruler; },
    get avda() { return !!av; },
    get acik() { return acik; },
    gorsel, acKapa, kapat: () => acKapa(false), demirAl,
    /** NPC'lerin göreceği oyuncu (yalnız çevrimdışı) */
    npcHedefi() { if (!av) return oyuncu; bosHedef.x = oyuncu.x; bosHedef.z = oyuncu.z; return bosHedef; },
    tus() { if (av) return; if (acik) acKapa(false); else if (panelAcikMi()) return; else if (limandaMi()) acKapa(true); else if (yakin) basla(seciliSure); },
    surulerGeldi(l) { havuz = null; suruler = l.map(([id, x, z, dolu]) => ({ id, x, z, kim: dolu ? 'x' : '' })); },
    ambarGeldi({ ambar, dokulen }) { ambarYaz(ambar); bildir(`Ambardan ${sayi(dokulen)} balık denize döküldü`, '#ff9a7a'); },
    uzakOlay(m) {
      if (m.id === agAl().id) return; const u = uzakOyuncular.get(m.id); if (!u) return;
      if (m.tip === 'atildi') { gorsel.suruDoldur(m.suru, 1); gorsel.at(m.id, u.s, m.x, m.z, m.kademe, m.suru); }
      else if (m.tip === 'cekildi') { for (let i = 0; i < Math.min(8, m.n); i++) gorsel.girdi(m.id, 'sardalya'); gorsel.cek(m.id); suruTasi(m.suru, m.x, m.z); }
      else gorsel.birak(m.id);
    },
    baglantiDegisti(bagli) {
      if (yerel) avKes(yerel, 'demir', yerelYay); else if (av) olay({ tip: 'bitti', neden: 'kopma', toplam: av.toplam, deger: 0 });
      bekle = 0; havuz = null; if (!bagli) suruler = [];
    },
    haritaDegisti() { if (yerel) avKes(yerel, 'demir', yerelYay); avKapat(); gorsel.temizle(); suruler = []; havuz = null; yakin = null; acKapa(false); },
    adim(dt, T, gorus) {
      if (bekle > 0) bekle = Math.max(0, bekle - dt);
      if (!agAl().bagli) {
        if (!havuz) { const g = buzGecidiAl(); havuz = suruHavuzuKur(g ? [g] : []); suruler = havuz.liste; }
        havuz.adim(dt);
        if (oyuncu.hp <= 0) {
          if (!dokuldu) { dokuldu = true; if (yerel) avKes(yerel, 'batti', yerelYay); const n = ambarDok(v.ambar); if (n) this.ambarGeldi({ ambar: v.ambar, dokulen: n }); }
        } else {
          dokuldu = false;
          if (yerel) {
            if (oyuncu.sonHasarSure < 1 || oyuncu.hp < yerelHp - .01) avKes(yerel, 'hasar', yerelYay);
            else if (oyuncu.sonAtisSure < 1) avKes(yerel, 'ates', yerelYay);
            else { yerelHp = oyuncu.hp; avAdim(yerel, dt, yerelYay); }
          }
        }
      }
      if (av) { av.kalan = yerel ? yerel.kalan : Math.max(0, av.kalan - dt); }
      yakin = null;
      if (!av && oyuncu.hp > 0) { let en = YANASMA; for (const s of suruler) { const d = Math.hypot(s.x - oyuncu.x, s.z - oyuncu.z); if (!s.kim && d < en) { en = d; yakin = s; } } }
      const liman = limandaMi(); if (acik && !liman) acKapa(false);
      pazarBtn.classList.toggle('acik', liman && !acik && !panelAcikMi());
      kartCiz();
      gorsel.guncelle(dt, T, suruler, oyuncu.x, oyuncu.z, gorus);
    }
  };
}
