// Canlı Pazar'ın istemci tarafı: fiyatların tutulduğu durum ve kervan panelinin "Kendi malın" görünümü.
// · Çok oyunculuda fiyat sunucudan gelir (server/src/pazar.ts); tek oyunculuda aynı motor burada 14 robot tüccarla döner.
// · Sefer, ödeme, koruma ve batış ticaretSistemi.js'tedir; burası yalnız pazarı bilir.
import {
  AYAR_PAZAR, CINSLER, CINS_SIRASI, DK, LIMAN_MALLARI, PAZAR_HARITALAR, ROBOT_SAYI, alisBedeli, ambarYavasligi, bilinenCarpan, derinlik, haberler,
  korsanIlgisi, nedenler, pazarAdim, pazarKur, pazarPaketAc, pazarPaketle, robotAdim, robotKur, sat, satinAl, satisTahmini, seferDk, tazelik, ticaretXp, uzakPrimi
} from '../../shared/pazar.js';
import { DENIZ_ADI, batisPaketleriHesapla, denizUzakligi, yukDegeri } from '../../shared/ticaret.js';

const KAYIT = 'yelkenli_pazar_v1'; // tek oyunculu pazar: sayfa yenilenince fiyatlar sıfırlanmasın
const YEREL_DER = derinlik(ROBOT_SAYI + 1);
const ISINMA = 90 * DK, TAZELE_MS = 8000, BEKLEME_MS = 6000;
const FIYAT_PAYI = .02; // ekrandaki tutar ile işlem arasında bu kadar oynama kabul edilir
export const ILGI_RISK = ['dusuk', 'dusuk', 'orta', 'yuksek'];
export const pazarliMi = h => PAZAR_HARITALAR.includes(h);
const tl = n => Math.round(n).toLocaleString('tr-TR');
const isaret = n => `${n >= 0 ? '+' : '-'}${tl(Math.abs(n))}`;

// seferAl: ambardaki kendi malı (sf.pazarMi) ya da null · girisAl: o denize gidilebilir mi ({ acik, sebep }) · parca: kervan panelinin ortak çizimleri
export function pazarPanelKur({ pencere, profil, agAl, buradaAl, limandaMi, maxSlotAl, seferAl, girisAl, degisti, parca }) {
  const acikMi = h => girisAl(h).acik;
  const { ikon, kutu, SANDIK_SVG, CAPA_SVG, KURUKAFA_SVG, RENK, HARITA_NOKTA, rotaYolu } = parca;
  const el = s => pencere.querySelector(s);
  const S = { cins: '', hedef: '', adet: 1, yer: '' };
  const fiyatlar = {};

  // ---- Fiyat durumu ----
  let ortak = null, yerel = null, robotlar = null, sonIstek = 0, sonTam = 0;
  const bagliMi = () => !!agAl?.()?.bagli;
  function yerelAl() {
    if (!yerel) {
      const t = Date.now();
      let k = null;
      try { k = JSON.parse(localStorage.getItem(KAYIT)); } catch {}
      yerel = k?.ms > t - ISINMA && k.ms <= t ? pazarPaketAc(k) : pazarKur(t - ISINMA);
      robotlar = robotKur(yerel.ms);
    }
    const t = Date.now();
    if (t - yerel.ms > ISINMA) pazarAdim(yerel, t - ISINMA); // panel saatlerce açılmadıysa yalnız son bölümü canlandır
    robotAdim(yerel, robotlar, t);
    return { d: yerel, der: YEREL_DER };
  }
  const yerelKaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify(pazarPaketle(yerel, true))); } catch {} };
  // Sunucu saatiyle yürür: oyuncunun bilgisayar saati yanlış olsa da haber ve mevsim aynı görünür
  function pazarAl() {
    if (!bagliMi()) return yerelAl();
    if (!ortak) return null;
    pazarAdim(ortak.d, ortak.ms + (performance.now() - ortak.t));
    return ortak;
  }
  // Sunucu odaya girişte fiyatı kendi gönderir; o gelmeden istek atılmaz (pazarı bilmeyen eski sunucu bağlantıyı keserdi)
  function iste(tam) {
    const t = performance.now();
    if (!bagliMi() || !ortak) return;
    if (tam ? t - sonTam < 2000 : t - sonIstek < TAZELE_MS) return;
    sonIstek = t; if (tam) sonTam = t;
    agAl().pazarIsteYolla?.(!!tam);
  }
  function durumGeldi(m) {
    if (!(Number(m?.ms) > 0)) return;
    ortak = { d: pazarPaketAc(m, ortak?.d), der: Number(m.der) || 1, ms: m.ms, t: performance.now(), tam: !!m.g || !!ortak?.tam };
    degisti();
  }

  // ---- İşlem: sunucuda ya da yerelde yapılır, sonuç bir kez döner ----
  let bekleyen = null;
  function sonucGeldi(m) {
    const b = bekleyen;
    if (!b) return;
    bekleyen = null; clearTimeout(b.zaman);
    b.bitti(m || { ok: false });
  }
  function islem(tip, veri, yerelIs) {
    if (bekleyen) return Promise.resolve({ ok: false });
    if (!bagliMi()) { const r = yerelIs(yerelAl().d); yerelKaydet(); return Promise.resolve({ ok: true, ...r }); }
    return new Promise(bitti => {
      bekleyen = { bitti, zaman: setTimeout(() => sonucGeldi({ ok: false, hata: 'Pazar cevap vermedi. Bir daha dene.' }), BEKLEME_MS) };
      if (!agAl()[tip === 'al' ? 'pazarAlYolla' : 'pazarSatYolla']?.(veri)) sonucGeldi({ ok: false, hata: 'Bağlantı koptu.' });
    });
  }
  const al = x => islem('al', { cins: x.c, adet: x.n, enCok: Math.ceil(x.bedel * (1 + FIYAT_PAYI)) }, d => ({ bedel: satinAl(d, buradaAl(), x.c, x.n, YEREL_DER), ms: d.ms }));
  const satis = x => islem('sat', { cins: x.c, adet: x.n, kaynak: x.kaynak, alisMs: seferAl().alisMs, enAz: Math.floor(x.gelir * (1 - FIYAT_PAYI)) }, d => ({ gelir: sat(d, x.kaynak, buradaAl(), x.c, x.n, YEREL_DER, x.taze) }));

  // ---- Hesap ----
  const yukAl = () => { const sf = seferAl(); return sf ? { cins: sf.cins, adet: sf.gorevDolu, kaynak: sf.kaynakHarita, bedel: sf.bedel, alis: sf.alisMs, ek: sf.muhafizUcreti || 0 } : null; };
  // Ambarda mal varsa onun, yoksa seçilen malın h limanındaki karşılığı
  function hesap(h, c, P, y = yukAl()) {
    const { d, der } = P, yer = buradaAl(), max = maxSlotAl();
    c = y?.cins || c;
    const kaynak = y?.kaynak || yer, n = y?.adet || S.adet, yuk = { [c]: n };
    const dk = h === yer ? 0 : seferDk(yer, h, yuk, max), yolDk = (y ? Math.max(0, d.ms - y.alis) / DK : 0) + dk;
    const { carpan: f, yasDk } = bilinenCarpan(d, yer, h, c), taze = tazelik(c, yolDk);
    const gelir = satisTahmini(kaynak, h, c, n, f, der, taze), bedel = y ? y.bedel : alisBedeli(d, yer, c, n, der);
    return { h, c, n, kaynak, yuk, dk, f, yasDk, taze, gelir, bedel, ek: y?.ek || 0, net: gelir - bedel - (y?.ek || 0), kutuFiyat: gelir / n, deniz: denizUzakligi(yer, h), ilgi: korsanIlgisi(yuk), hiz: ambarYavasligi(yuk, max), burada: h === yer };
  }
  // Açık denizlerin en kârlısı. Hiç açık komşu yoksa kapalı limanlar yine görünür, yalnız gidilmez
  function enIyi(c, P) {
    const diger = PAZAR_HARITALAR.filter(h => h !== buradaAl()), acik = diger.filter(acikMi);
    return (acik.length ? acik : diger).map(h => hesap(h, c, P, null)).reduce((a, b) => b.net > a.net ? b : a);
  }
  // Ekrandaki seçim. Limana yeni gelindiyse mal yokken en kârlı iş, mal varken bulunduğun liman gelir
  function secim(P = pazarAl()) {
    if (!P) return null;
    const y = yukAl(), yer = buradaAl(), imza = `${yer}|${y ? y.alis : ''}`;
    S.adet = Math.max(1, Math.min(maxSlotAl(), S.adet));
    if (S.yer !== imza) {
      S.yer = imza;
      if (y) S.hedef = yer;
      else {
        S.adet = maxSlotAl();
        const e = CINS_SIRASI.map(c => enIyi(c, P)).reduce((a, b) => b.net / b.dk > a.net / a.dk ? b : a); S.cins = e.c; S.hedef = e.h;
        while (S.adet > 1 && alisBedeli(P.d, yer, S.cins, S.adet, P.der) > (profil.veri.altin || 0)) S.adet--; // keseye sığan kadar
      }
    }
    if (!y && S.hedef === yer) S.hedef = enIyi(S.cins, P).h;
    const x = hesap(S.hedef, S.cins, P, y);
    x.mal = LIMAN_MALLARI[x.kaynak][x.c][0]; x.ikon = LIMAN_MALLARI[x.kaynak][x.c][1];
    return x;
  }

  function nedenSatirlari(x, { d, der }) {
    const V = yukDegeri(x.kaynak), t = d.ms - x.yasDk * DK, ad = DENIZ_ADI[x.h], cins = CINSLER[x.c].ad;
    let q = d.q;
    if (x.yasDk) { q = {}; for (const g of d.gecmis) { if (g.t > t) break; q = g.q; } }
    const L = nedenler(d, x.h, x.c, t, undefined, q).map(n => {
      if (n.tur === 'cografya') return [n.etki >= 0 ? `${ad} ${cins} arıyor` : `${ad} ${cins} üretiyor`, n.etki];
      if (n.tur === 'mevsim') return ['Mevsim', n.etki];
      if (n.tur === 'doygunluk') { const k = Math.max(1, Math.round(Math.abs(n.etki) / AYAR_PAZAR.etki[x.c] * der)); return [n.etki < 0 ? `Kaptanlar ${k} kutu getirdi` : `Kaptanlar ${k} kutu topladı`, n.etki]; }
      return [n.ad, n.etki, n.yazi];
    });
    const prim = x.kaynak === x.h ? 0 : uzakPrimi(x.kaynak, x.h);
    if (prim) L.push(['Uzaktan gelen mal', prim]);
    if (x.taze < .995) L.push([x.burada ? 'Yolda bayatladı' : 'Yolda bayatlar', -(1 - x.taze) * x.f]);
    // İlk satır malın çıktığı limandaki değeri; satırlar toplanınca ekrandaki kutu fiyatını (pazar payı düşülmeden) verir
    return [['Malın değeri', V, '', true], ...L.map(([a, e, y]) => [a, e * V, y]).filter(([, e]) => Math.abs(e) >= 1).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 5)];
  }
  // Son 40 dakikanın fiyat çizgisi (bilinen ana kadar)
  function cizgi(x, { d }) {
    const son = d.ms - x.yasDk * DK, L = [];
    for (const g of d.gecmis) if (g.t <= son && g.t > son - 40 * DK) L.push(nedenler(d, x.h, x.c, g.t, haberler(g.t), g.q).reduce((t, n) => t + n.etki, 1));
    if (L.length < 3) return '';
    const a = Math.min(...L), k = Math.max(...L) - a || 1, p = L.map((v, i) => `${(i / (L.length - 1) * 120).toFixed(1)},${(26 - (v - a) / k * 22).toFixed(1)}`);
    const r = L[L.length - 1] >= L[0] ? '#72dba8' : '#ff9484', [cx, cy] = p[p.length - 1].split(',');
    return `<svg class="pz-cizgi" viewBox="0 0 120 30" role="img" aria-label="Son 40 dakikanın fiyatı"><polyline points="${p.join(' ')}" fill="none" stroke="${r}" stroke-width="2" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="3" fill="${r}"/></svg>`;
  }

  // ---- Çizim ----
  // Aynı HTML yeniden yazılmaz; kontrat görünümü alanı değiştirdiyse yazılır. Odak korunur
  function yaz(k, html) {
    if (k._pzHtml === html && k._pzIlk === k.firstElementChild) return;
    const odak = k.contains(document.activeElement) ? document.activeElement.dataset.k : '';
    k.innerHTML = html;
    k._pzHtml = html; k._pzIlk = k.firstElementChild;
    if (odak) k.querySelector(`[data-k="${odak}"]`)?.focus();
  }
  const kafalar = n => `<span class="kv-kurukafalar pz-kafalar" aria-label="Korsan ilgisi ${n} / 3">${[0, 1, 2].map(i => `<i class="${i < n ? 'kv-dolu' : ''}">${KURUKAFA_SVG}</i>`).join('')}</span>`;
  const sonuc = (sinif, arma, baslik, toplam, tur, satirlar) => `<div class="${sinif}"><div class="kv-sonuc-bas"><i>${arma}</i><small>${baslik}</small><b>${ikon('altin', 28)}${toplam}</b><em>${tur}</em></div><ul>${satirlar}</ul></div>`;
  const satir = (ikonHTML, ad, deger) => `<li>${ikonHTML}<span>${ad}</span><b>${deger}</b></li>`;
  const secimHTML = (mal, kilitli) => `<div class="pz-secim" role="group" aria-label="Yük türü"><button type="button" data-mod="kontrat" data-k="mk" aria-pressed="${!mal}" ${kilitli ? 'disabled' : ''}>Lonca kontratı</button><button type="button" data-mod="mal" data-k="mm" aria-pressed="${mal}" ${kilitli ? 'disabled' : ''}>Kendi malın</button></div>`;

  function cizHarita(x, P) {
    const katman = el('.kv-harita-katman'), yer = buradaAl(), y = yukAl();
    if (!katman.querySelector('.pz-pin')) {
      katman.innerHTML = `<svg viewBox="0 0 100 56.25" preserveAspectRatio="none" aria-hidden="true"></svg>${PAZAR_HARITALAR.map(h => `<button type="button" class="kv-pin pz-pin" data-hedef="${h}" data-k="p${h}" style="left:${HARITA_NOKTA[h][0]}%;top:${HARITA_NOKTA[h][1]}%"><i></i><span><b>${DENIZ_ADI[h]}</b><small></small></span></button>`).join('')}`;
    }
    const cizgiD = x.burada ? '' : rotaYolu(yer, x.h);
    yaz(katman.querySelector('svg'), cizgiD && `<path class="kv-secili-hale" style="stroke:var(--risk)" vector-effect="non-scaling-stroke" d="${cizgiD}"/><path class="kv-secili" style="stroke:var(--risk)" vector-effect="non-scaling-stroke" d="${cizgiD}"/>`);
    const yerelFiyat = x.bedel / x.n;
    katman.querySelectorAll('.pz-pin').forEach(p => {
      const h = p.dataset.hedef, burada = h === yer, alis = burada && !y, f = alis ? yerelFiyat : hesap(h, S.cins, P, y).kutuFiyat, acik = burada || acikMi(h);
      const eski = fiyatlar[h], anahtar = `${x.c}|${yer}|${x.kaynak}|${x.n}`;
      if (eski?.anahtar === anahtar && Math.abs(f - eski.f) / eski.f > .012) { p.classList.remove('pz-artti', 'pz-dustu'); void p.offsetWidth; p.classList.add(f > eski.f ? 'pz-artti' : 'pz-dustu'); fiyatlar[h] = { f, anahtar }; }
      else if (eski?.anahtar !== anahtar) fiyatlar[h] = { f, anahtar };
      const kar = f / yerelFiyat - 1;
      p.style.setProperty('--c', burada ? '#f5db98' : !acik ? '#7f929c' : kar > .3 ? '#72dba8' : kar > .04 ? '#e8d08a' : '#e08674');
      p.classList.toggle('kv-burada', burada); p.classList.toggle('kv-secili', h === x.h); p.classList.toggle('pz-kilitli', !acik);
      const kucuk = p.querySelector('small'), yazi = tl(f);
      if (kucuk.textContent !== yazi) kucuk.textContent = yazi;
      p.title = burada ? (alis ? 'Buradasın · alış fiyatı' : 'Buradasın · satış fiyatı') : `Kutusu ${yazi} · ${denizUzakligi(yer, h) * AYAR_PAZAR.haberDkDeniz} dk önceki fiyat${acik ? '' : ' · bu deniz sana kapalı'}`;
    });
  }

  function cizYuk() {
    const P = pazarAl(), x = secim(P), sf = seferAl(), y = yukAl();
    if (!x) {
      yaz(el('.kv-istih'), '<div class="kv-istih-bas"><h3>Fiyatlar geliyor…</h3></div>');
      yaz(el('.kv-kartlar'), `<div class="kv-satir">${secimHTML(true, !!sf)}</div>`);
      return;
    }
    cizHarita(x, P);
    const { d, der } = P, max = maxSlotAl(), kay = batisPaketleriHesapla(x.n), yer = buradaAl();
    yaz(el('.kv-istih'), `<div class="kv-istih-bas"><div><span class="kv-etiket">${x.burada ? 'Buradasın' : `${x.deniz} deniz · ${x.dk.toFixed(1).replace('.', ',')} dakika yol`}</span><h3>${DENIZ_ADI[x.h]}</h3></div>${x.burada ? '' : kafalar(x.ilgi)}</div>
      <div class="pz-fiyat"><b>${ikon('altin', 24)}${tl(x.kutuFiyat)}</b><span>kutusu · ${y ? 'aldığın' : 'burada'} ${tl(x.bedel / x.n)}<br>${x.burada ? 'Şu anki fiyat' : `${x.yasDk} dk önceki fiyat`}</span>${cizgi(x, P)}</div>
      <ul class="pz-neden" aria-label="Fiyatın nedenleri">${nedenSatirlari(x, P).map(([a, e, yazi, taban]) => `<li ${yazi ? `title="${yazi}"` : ''}><span>${a}</span><b class="${taban ? 'pz-taban' : e < 0 ? 'pz-ek' : ''}">${taban ? tl(e) : isaret(e)}</b></li>`).join('')}</ul>
      <div class="kv-bahis">${sonuc(x.net >= 0 ? 'kv-kaz' : 'kv-kaz kv-kay', CAPA_SVG, x.burada ? 'Burada satarsan' : 'Sağ varırsan', isaret(x.net), x.net >= 0 ? 'net kâr' : 'net zarar',
        satir(ikon('altin', 22), 'Satıştan gelir', '+' + tl(x.gelir)) + satir('', 'Tecrübe', '+' + tl(ticaretXp(x.kaynak, x.net))))}
        ${sonuc('kv-kay', KURUKAFA_SVG, x.burada ? 'Yola devam edip batarsan' : 'Batarsan', '-' + tl(x.bedel + x.ek), 'net zarar',
        satir(`<img src="/ticaret-ikon/${x.ikon}.webp" alt="" draggable="false">`, 'Dibe gider', `${kay.ziyan} kutu`) + satir('', 'Yağmacıya kalır', `${x.n - kay.ziyan} kutu`))}</div>`);

    // Haber gemi hızıyla yayılır: uzaktaki limanın haberi buraya gecikerek gelir
    const H = haberler(d.ms).filter(n => n.bas <= d.ms - denizUzakligi(yer, n.harita) * AYAR_PAZAR.haberDkDeniz * DK && n.bit > d.ms).sort((a, b) => b.bas - a.bas).slice(0, 2);
    yaz(el('.kv-kartlar'), `<div class="kv-satir">${secimHTML(true, !!sf)}
      <div class="pz-haberler">${H.map(n => `<button type="button" class="pz-haber" data-haber="${n.harita}|${n.cins}" data-k="h${n.harita}${n.cins}" title="${n.yazi}"><b class="${n.etki < 0 ? 'pz-ek' : ''}">${n.etki < 0 ? '▼' : '▲'}</b>${DENIZ_ADI[n.harita]}: ${n.ad}<small>${CINSLER[n.cins].ad} · ${Math.max(1, Math.round((n.bit - d.ms) / DK))} dk</small></button>`).join('')}</div>
      <div class="kv-miktar"><span>Yük</span><div>${Array.from({ length: max }, (_, i) => `<button type="button" class="kv-sandik ${i < x.n ? 'kv-dolu' : ''}" data-yuk="${i + 1}" data-k="y${i}" ${y ? 'disabled' : ''} aria-label="${i + 1} kutu" aria-pressed="${i < x.n}">${SANDIK_SVG}</button>`).join('')}</div><b>${x.n} / ${max}</b><small>${y ? 'Ödediğin' : 'Tutar'} ${tl(x.bedel)}</small></div></div>
      <div class="kv-kart-sira">${CINS_SIRASI.map(c => {
        const elde = y?.cins === c, [ad, resim] = LIMAN_MALLARI[elde ? x.kaynak : yer][c], n = x.n, e = y ? null : enIyi(c, P), sec = c === x.c, yuk = { [c]: n };
        return `<button type="button" class="kv-kart ${sec ? 'kv-secili' : ''} ${y && !elde ? 'pz-kapali' : ''}" data-cins="${c}" data-k="c${c}" ${y ? 'disabled' : ''} style="--c:${RENK[ILGI_RISK[korsanIlgisi(yuk)]][0]}" title="${CINSLER[c].tarz}: ${CINSLER[c].huy}">
          <span class="kv-sol"><img src="/ticaret-ikon/${resim}.webp" alt="" draggable="false"><b>${ad}</b><span>${CINSLER[c].huy}</span></span>
          <span class="kv-kutular">${kutu('', elde ? 'Aldığın kutu' : 'Alış, kutusu', ikon('altin', 20), tl(elde ? y.bedel / n : alisBedeli(d, yer, c, n, der) / n))}
          ${e ? kutu(e.net > 0 ? 'kv-kar' : 'kv-gider', DENIZ_ADI[e.h], ikon('altin', 20), isaret(e.net)) : elde ? kutu(x.net > 0 ? 'kv-kar' : 'kv-gider', DENIZ_ADI[x.h], ikon('altin', 20), isaret(x.net)) : kutu('kv-bos', '—', ikon('altin', 20), '—')}
          <span class="pz-huy"><span>Hız -%${ambarYavasligi(yuk, max)}</span>${kafalar(korsanIlgisi(yuk))}</span></span></button>`;
      }).join('')}</div>`);
  }

  // Panelin alt çubuğu. adimNo 2: koruma seçilmiş, sıra satın almada. koruma: { altin, inci, pay, engel }
  function cizAlt(adimNo, koruma) {
    const x = secim(), y = yukAl(), alt = el('footer');
    yaz(el('.pz-kese'), kutu('', 'Altın', ikon('altin'), tl(profil.veri.altin || 0)));
    if (!x) return yaz(alt, '<div class="kv-ipucu">Sunucudan fiyat bekleniyor.</div>');
    const ad = DENIZ_ADI[x.h], kapali = !x.burada && !acikMi(x.h), kacak = x.c === 'kacak', limanda = limandaMi(), mesgul = !!bekleyen;
    const dugme = (is, yazi, engel) => `<button type="button" class="kv-ileri" data-is="${is}" data-k="ana" ${engel || mesgul ? 'disabled' : ''}>${mesgul ? 'Bekle…' : yazi}</button>`;
    if (y) {
      const ipucu = kapali ? girisAl(x.h).sebep : !limanda ? 'Satmak için limana yanaş.' : x.burada ? 'Fiyatı beğenmezsen haritadan başka liman seç, malı oraya götür.' : `Fiyat ${x.yasDk} dakika öncesinin. Sen varana kadar oynayabilir.`;
      return yaz(alt, `<div class="kv-ipucu">${ipucu}</div>${x.burada ? dugme('sat', 'Burada sat', !limanda) : `<button type="button" class="kv-geri" data-is="don" data-k="geri">Buradaki fiyat</button>${dugme('git', `${ad} yoluna çık ›`, kapali)}`}`);
    }
    const altin = x.bedel + (koruma?.altin || 0), yetmez = (profil.veri.altin || 0) < altin || (profil.veri.inci || 0) < (koruma?.inci || 0);
    const son = adimNo === 2 || kacak, brut = x.net - (koruma?.altin || 0), net = brut > 0 ? brut * (1 - (koruma?.pay || 0) / 100) : brut;
    const ipucu = kapali ? girisAl(x.h).sebep : !limanda ? 'Mal almak için limana yanaş.'
      : adimNo === 2 ? `${x.n} kutu ${x.mal}: ${tl(x.bedel)} altın${koruma.altin ? ` + ${tl(koruma.altin)} muhafız` : koruma.inci ? ` + ${tl(koruma.inci)} inci muhafız` : ''}. ${ad} fiyatına göre net <b class="${net < 0 ? 'pz-ek' : ''}">${isaret(net)} altın</b>`
      : `${x.n} kutu ${x.mal} → ${ad}. ${kacak ? 'Kaçak yüke muhafız tutulmaz.' : 'Fiyatlar sen yoldayken de oynar.'}`;
    yaz(alt, `<button type="button" class="kv-geri ${adimNo === 1 ? 'kv-gizli' : ''}" data-git="1" data-k="geri">‹ Geri</button><div class="kv-ipucu">${ipucu}</div>${
      son ? dugme('al', yetmez ? 'Altının yetmiyor' : 'Satın al, denize çık ›', yetmez || kapali || !limanda || koruma?.engel)
        : `<button type="button" class="kv-ileri" data-git="2" data-k="ana" ${kapali || !limanda ? 'disabled' : ''}>Koruma seç ›</button>`}`);
  }

  // Panel içi tıklama: seçim değiştiyse true
  function tikla({ hedef, cins, yuk, haber, is }) {
    const y = yukAl();
    if (hedef) { if (hedef === buradaAl() && !y) return false; S.hedef = hedef; }
    else if (cins) { if (y) return false; S.cins = cins; const P = pazarAl(); if (P) S.hedef = enIyi(cins, P).h; }
    else if (yuk) S.adet = +yuk;
    else if (haber) { const [h, c] = haber.split('|'); if (!y) S.cins = c; if (h !== buradaAl() || y) S.hedef = h; }
    else if (is === 'don') S.hedef = buradaAl();
    else return false;
    return true;
  }

  return {
    ac() { S.yer = ''; if (ortak) ortak.tam = false; iste(true); },
    kapat() { if (yerel && !bagliMi()) yerelKaydet(); },
    tik: () => iste(!ortak?.tam),
    secim, cizYuk, cizAlt, secimHTML, tikla, al, sat: satis, durumGeldi, sonucGeldi,
    get mesgul() { return !!bekleyen; }
  };
}
