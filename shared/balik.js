// Serpme ağ avı — ortak kurallar. Çevrimiçi avı sunucu, çevrimdışı avı istemci bu dosyayla yürütür;
// istemci iki durumda da aynı olayları (atildi, girdi, dolu, cekildi, guverte, bitti) çizer.
// Oyuncu avı bir kez başlatır; tayfa ağı sırayla iki bordadan atar, dolunca çeker.
import { karada, HARITA_YARI, LIMAN } from './sim.js';

export const AMBAR_MAX = 120;
export const AV_SURELERI = [180, 300];
export const UZUN_NADIR = 2;        // 5 dakikalık avda kılıç balığı şansı ikiye katlanır
export const UCUS = .95;            // ağın havada kaldığı süre (sn)
export const DOLUM = 5;             // ağın dolma süresi
const HAZIRLIK = [.4, 1.1], ASILMA = [.2, .8]; // atmadan ve dolu ağı çekmeden önceki duraksama; her turda değişir
export const CEKIS = 2.9;           // ağın toplanıp güverteye gelmesi
const AGIR_KILIC = .25, AGIR_EK = 3; // ağırlaşan ağdan çıkan: kılıç balığı ya da 3 ek balık
const ATIS_ARA = 10.4;                // bir turun ortalama süresi (yalnız tahmin için)
export const YANASMA = 34;          // sürüye bu kadar yaklaşınca av başlatılabilir
export const HASAR_BEKLEME = 8, ATES_BEKLEME = 2;
export const SURU_SAYISI = 8, SURU_YENILENME = 45;

// Sıra ağdaki dağılımla aynıdır
export const BALIK_TURLERI = ['sardalya', 'levrek', 'orkinos', 'kilic'];
export const BALIK = {
  sardalya: { ad: 'Sardalya', fiyat: 10, boy: 2.9, sirt: '#3f7391', karin: '#e6f1f4' },
  levrek: { ad: 'Levrek', fiyat: 16, boy: 3.6, sirt: '#66705a', karin: '#e9ead6' },
  orkinos: { ad: 'Orkinos', fiyat: 28, boy: 4.8, sirt: '#1d3a63', karin: '#d3dee6' },
  kilic: { ad: 'Kılıç Balığı', fiyat: 120, boy: 7.2, sirt: '#3a3565', karin: '#cfd3e4', kilic: true }
};
// av: atış başına ortalama balık · r: ağın suda açıldığı yarıçap
export const AG_KADEMELERI = [
  { ad: 'Keten Ağ', altin: 0, inci: 0, r: 8, av: 2.3, dagilim: [.62, .30, .075, .005], renk: '#ffffff', agirlik: '#4b5358' },
  { ad: 'Kenevir Ağ', altin: 1500, inci: 0, r: 9.5, av: 2.5, dagilim: [.54, .34, .112, .008], renk: '#e2b978', agirlik: '#4b5358' },
  { ad: 'Kurşunlu Ağ', altin: 4000, inci: 0, r: 11, av: 2.7, dagilim: [.46, .37, .158, .012], renk: '#c9c2b4', agirlik: '#23282c' },
  { ad: 'Çelik Halkalı Ağ', altin: 9000, inci: 0, r: 12.5, av: 2.9, dagilim: [.38, .40, .204, .016], renk: '#b9d3e2', agirlik: '#c3ced6' },
  { ad: 'İnci İşlemeli Ağ', altin: 0, inci: 120, r: 14, av: 3.2, dagilim: [.30, .42, .26, .02], renk: '#8ff0ff', agirlik: '#f2fbff' }
];
export const agKademeDogrula = k => { const n = Math.floor(Number(k)); return n >= 0 && n < AG_KADEMELERI.length ? n : 0; };

// ---------------- Ambar ----------------
export function ambarDogrula(o) {
  const a = { sardalya: 0, levrek: 0, orkinos: 0, kilic: 0 };
  let bos = AMBAR_MAX;
  for (const t of BALIK_TURLERI) { const n = Math.floor(Number(o?.[t])); a[t] = n > 0 ? Math.min(n, bos) : 0; bos -= a[t]; }
  return a;
}
export const ambarAdet = a => a.sardalya + a.levrek + a.orkinos + a.kilic;
export const ambarDeger = a => { let d = 0; for (const t of BALIK_TURLERI) d += a[t] * BALIK[t].fiyat; return d; };
/** Gemi batınca her türün yarısı denize dökülür; dökülen adedi döndürür. */
export function ambarDok(a) { let d = 0; for (const t of BALIK_TURLERI) { const n = Math.floor(a[t] / 2); a[t] -= n; d += n; } return d; }

// ---------------- Av ----------------
const agirlik = (av, i) => AG_KADEMELERI[av.kademe].dagilim[i] * (i === 3 && av.sure === AV_SURELERI[1] ? UZUN_NADIR : 1);
/** Bir avın ortalaması: { adet, deger } */
export function avTahmini(kademe, sure) {
  const av = { kademe, sure }, atis = sure / ATIS_ARA, adet = atis * AG_KADEMELERI[kademe].av;
  let top = 0, ort = 0;
  for (let i = 0; i < 4; i++) { const p = agirlik(av, i); top += p; ort += p * BALIK[BALIK_TURLERI[i]].fiyat; }
  const agir = 1 + (atis - 2) / 5 - .4; // ilki 2. atışta, sonra ortalama 5 atışta bir
  const ek = AGIR_KILIC * BALIK.kilic.fiyat + (1 - AGIR_KILIC) * AGIR_EK * (BALIK.orkinos.fiyat + BALIK.levrek.fiyat) / 2;
  return { adet: Math.round(adet + agir * (AGIR_KILIC + (1 - AGIR_KILIC) * AGIR_EK)), deger: Math.round((adet * ort / top + agir * ek) / 10) * 10 };
}
function turSec(av, rnd) {
  let top = 0; for (let i = 0; i < 4; i++) top += agirlik(av, i);
  let z = rnd() * top; for (let i = 0; i < 4; i++) if ((z -= agirlik(av, i)) <= 0) return BALIK_TURLERI[i];
  return BALIK_TURLERI[0];
}

const arasi = ([a, b], rnd) => a + rnd() * (b - a);
/** ambar doğrudan güncellenir. yerler: avYerleri() sonucu; ilk atış sürünün olduğu bordadandır */
export function avKur(kademe, sure, ambar, yerler, rnd = Math.random) {
  const av = {
    kademe: agKademeDogrula(kademe), sure: sure === AV_SURELERI[1] ? sure : AV_SURELERI[0], kalan: sure === AV_SURELERI[1] ? sure : AV_SURELERI[0],
    ambar, yerler, borda: yerler.length - 1, x: 0, z: 0, durum: 'hazir', t: 0, bekle: 1.4, atis: 0, agirAtis: 2, agir: false, n: 0, giren: 0, dolu: false, liste: [], toplam: 0, deger: 0, bitti: false
  };
  yerSec(av, rnd); return av;
}
/** Sıradaki atış: öbür borda, o bordanın baş, orta ya da kıç tarafı */
function yerSec(av, rnd) {
  av.borda = (av.borda + 1) % av.yerler.length;
  const b = av.yerler[av.borda], y = b[Math.floor(rnd() * b.length)], s = v => Math.round((v + (rnd() - .5) * 3) * 10) / 10;
  av.x = s(y.x); av.z = s(y.z);
}
function cek(av, yay, rnd) {
  const ek = [];
  if (av.agir && av.dolu) { if (rnd() < AGIR_KILIC) ek.push('kilic'); else for (let i = 0; i < AGIR_EK; i++) ek.push(rnd() < .5 ? 'orkinos' : 'levrek'); av.liste.push(...ek); }
  av.durum = 'cekiliyor'; av.t = 0; yerSec(av, rnd);
  yay('cekildi', { ek, x: av.x, z: av.z }); // sürü ağdan ürküp sıradaki atış yerine yüzer
}
function ambaraAl(av, yay) {
  const adet = {}; let sigmayan = 0, bos = AMBAR_MAX - ambarAdet(av.ambar);
  for (const t of av.liste) { if (bos > 0) { bos--; av.ambar[t]++; adet[t] = (adet[t] || 0) + 1; av.toplam++; av.deger += BALIK[t].fiyat; } else sigmayan++; }
  av.liste.length = 0;
  yay('guverte', { adet, sigmayan, ambar: { ...av.ambar }, toplam: av.toplam });
}
function bitir(av, neden, yay) { av.bitti = true; yay('bitti', { neden, toplam: av.toplam, deger: av.deger }); }

function at(av, yay, rnd) {
  const ort = AG_KADEMELERI[av.kademe].av;
  av.atis++; av.agir = av.atis === av.agirAtis; if (av.agir) av.agirAtis += 4 + Math.floor(rnd() * 3);
  av.n = Math.floor(ort) + (rnd() < ort % 1 ? 1 : 0); av.giren = 0; av.dolu = false; av.liste.length = 0;
  av.durum = 'ucus'; av.t = 0;
  yay('atildi', { x: av.x, z: av.z });
}
export function avAdim(av, dt, yay, rnd = Math.random) {
  if (av.bitti) return;
  av.kalan = Math.max(0, av.kalan - dt); av.t += dt;
  if (av.durum === 'hazir') { if (av.kalan <= 0) bitir(av, 'sure', yay); else if (av.t >= av.bekle) at(av, yay, rnd); }
  else if (av.durum === 'ucus') { if (av.t >= UCUS) { av.durum = 'suda'; av.t = 0; } }
  else if (av.durum === 'suda') {
    while (av.giren < av.n && av.t > DOLUM * (av.giren + 1) / av.n - .05) { const tur = turSec(av, rnd); av.giren++; av.liste.push(tur); yay('girdi', { tur }); }
    if (!av.dolu && av.t >= DOLUM) { av.dolu = true; av.bekle = DOLUM + arasi(ASILMA, rnd) + (av.agir ? .7 : 0); yay('dolu', { agir: av.agir }); }
    if (av.kalan <= 0 || (av.dolu && av.t >= av.bekle)) cek(av, yay, rnd);
  } else if (av.t >= CEKIS) {
    ambaraAl(av, yay); av.durum = 'hazir'; av.t = 0; av.bekle = arasi(HAZIRLIK, rnd);
    if (ambarAdet(av.ambar) >= AMBAR_MAX) bitir(av, 'ambar', yay); else if (av.kalan <= 0) bitir(av, 'sure', yay);
  }
}
/** Avı hemen bitirir (demir, hasar, ates, batti, kopma). Ağa girmiş balık kaybolmaz. */
export function avKes(av, neden, yay) { if (av.bitti) return; if (av.liste.length) ambaraAl(av, yay); bitir(av, neden, yay); }

/** Ağın atılabileceği yerler, borda borda: [[{x,z}...], [{x,z}...]]. Sürünün olduğu borda önce; kara olan yerler elenir, hiç yer yoksa boş dizi. */
export function avYerleri(s, suruX, suruZ, kademe) {
  const r = AG_KADEMELERI[kademe].r, yan = (suruX - s.x) * Math.sin(s.h) + (suruZ - s.z) * Math.cos(s.h) > 0 ? -1 : 1, yerler = [];
  for (const b of [yan, -yan]) {
    const L = [];
    for (const ek of [0, .5, -.5]) {
      const a = s.h + b * (Math.PI / 2 + ek), u = r + 7 + Math.abs(Math.sin(ek)) * 12, x = s.x + Math.cos(a) * u, z = s.z - Math.sin(a) * u;
      if (!karada(x, z, r + 3)) L.push({ x, z });
    }
    if (L.length) yerler.push(L);
  }
  return yerler;
}
/** Av başlatmayı engelleyen neden; '' ise başlayabilir. */
export function avEngeli(s, ambar) {
  if (!(s.hp > 0)) return 'batik';
  if (Math.hypot(s.x - LIMAN.guvenli.x, s.z - LIMAN.guvenli.z) < LIMAN.guvenli.r) return 'liman';
  if (ambarAdet(ambar) >= AMBAR_MAX) return 'ambar';
  if ((s.sonHasarSure ?? 99) < HASAR_BEKLEME || (s.sonAtisSure ?? 99) < ATES_BEKLEME) return 'savas';
  return '';
}

// ---------------- Balık sürüleri ----------------
/** Seçili haritada limandan gemiyle ulaşılan, çevresi açık noktalar. Ada maskeleri yüklendikten sonra bir kez çağrılır. */
export function suruAdaylari(kacin = []) {
  const K = 15, S = HARITA_YARI - 55, N = Math.floor(S * 2 / K) + 1, yer = i => -S + i * K, gez = new Uint8Array(N * N), kuyruk = [], aday = [];
  const ac = (i, j) => { if (i < 0 || j < 0 || i >= N || j >= N || gez[i * N + j]) return; gez[i * N + j] = 1; if (!karada(yer(i), yer(j), 9)) kuyruk.push(i, j); };
  const bi = Math.round((LIMAN.guvenli.x + S) / K), bj = Math.round((LIMAN.guvenli.z + S) / K);
  for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) ac(bi + a, bj + b);
  for (let q = 0; q < kuyruk.length; q += 2) {
    const i = kuyruk[q], j = kuyruk[q + 1], x = yer(i), z = yer(j), liman = Math.hypot(x - LIMAN.guvenli.x, z - LIMAN.guvenli.z);
    ac(i + 1, j); ac(i - 1, j); ac(i, j + 1); ac(i, j - 1);
    if (liman < LIMAN.guvenli.r + 55 || karada(x, z, 26) || kacin.some(k => Math.hypot(x - k.x, z - k.z) < (k.r || 0) + 60)) continue;
    aday.push({ x, z, liman });
  }
  return aday;
}
/** mevcut: [{x,z}] · yakin: limana yakın bir yer isteniyor */
export function suruSec(aday, mevcut, yakin = false, rnd = Math.random) {
  let enIyi = null, enPuan = -1;
  for (let i = 0; i < 40 && aday.length; i++) {
    const a = aday[Math.floor(rnd() * aday.length)]; let u = 260;
    for (const m of mevcut) u = Math.min(u, Math.hypot(a.x - m.x, a.z - m.z));
    const p = u - (yakin ? Math.max(0, a.liman - 230) * 2 : 0) + 1e4;
    if (p > enPuan) { enPuan = p; enIyi = a; }
  }
  return enIyi && { x: enIyi.x, z: enIyi.z };
}
/** Denizde hep SURU_SAYISI boş sürü tutar. Avlanan sürü havuzdan düşer, yenisi SURU_YENILENME sn sonra başka yerde çıkar. */
export function suruHavuzuKur(kacin = [], rnd = Math.random) {
  const aday = suruAdaylari(kacin); let seq = 1, bekle = 0;
  const H = {
    liste: [], // { id, x, z, kim }
    ekle() {
      let yakin = 0; for (const s of H.liste) if (Math.hypot(s.x - LIMAN.guvenli.x, s.z - LIMAN.guvenli.z) < 240) yakin++;
      const y = suruSec(aday, H.liste, yakin < 2, rnd); if (y) H.liste.push({ id: seq++, x: y.x, z: y.z, kim: '' }); return !!y;
    },
    bul: id => H.liste.find(s => s.id === id),
    /** Sürü av noktasına toplanır */
    tut(s, kim, x, z) { s.kim = kim; s.x = x; s.z = z; },
    birak(kim, tukendi) { const i = H.liste.findIndex(s => s.kim === kim); if (i < 0) return; if (tukendi) H.liste.splice(i, 1); else H.liste[i].kim = ''; },
    /** Liste değiştiyse true */
    adim(dt) {
      let bos = 0; for (const s of H.liste) if (!s.kim) bos++;
      if (bos >= SURU_SAYISI) { bekle = 0; return false; }
      bekle += dt; if (bekle < SURU_YENILENME / (SURU_SAYISI - bos)) return false;
      bekle = 0; return H.ekle();
    },
    paket: () => H.liste.map(s => [s.id, s.x, s.z, s.kim ? 1 : 0])
  };
  for (let i = 0; i < SURU_SAYISI; i++) H.ekle();
  return H;
}
