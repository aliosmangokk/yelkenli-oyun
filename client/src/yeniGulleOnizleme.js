// Beş yeni gülle önerisinin canlı önizlemesi (yalnız geliştirme). Oyunun gerçek sahnesi, denizi, gemileri ve hasar görünümü kullanılır; oyuna hiçbir şey eklemez.
import * as THREE from 'three';
import { yeniGemi, yayYuksekligi, AYAR } from '../../shared/sim.js';
import { MAX_TOP_MENZIL } from '../../shared/atisMekanik.js';
import { AILE_BY_ID } from '../../shared/aileler.js';
import { sahneKur } from './render/sahne.js';
import { camDeniziKur, SANTORINI_HAVA } from './render/camDenizi.js';
import { gemiPoz, yelkenGorselleriHazir } from './render/gemi.js';
import { aileNpcGemisi, aileYelkenleriniTazele } from './render/yaratiklar.js';
import { efektlerKur } from './render/efektler.js';
import { namluUcu } from './render/namlular.js';
import { hasarKur } from './render/hasarGorunum.js';
import { bossKorKur } from './render/bossKor.js';
import { NAMLU_RENKLERI } from './render/ozelTopEfekt.js';
import { yeniGulleEfektKur } from './render/yeniGulleEfekt.js';

const el = id => document.getElementById(id), P = new URLSearchParams(location.search), kap = el('sahne');
const yerlesim = () => { const y = el('ust').offsetHeight; kap.style.top = y + 'px'; el('ucus').style.top = y + 14 + 'px'; };
yerlesim(); addEventListener('resize', yerlesim);
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = camDeniziKur(o.S, { santorini: true, adalar: [], hava: SANTORINI_HAVA });
deniz.gorunurAyarla(true); if (deniz.arkaplan) o.S.background = deniz.arkaplan;
const fx = efektlerKur(o.S), nokta = o.S.children.find(q => q.isPointLight);
let cakma = 0, cakmaSure = .1, cakmaGuc = 0;
const E = yeniGulleEfektKur(o.S, {
  isik: (x, y, z, g, s, c = 0xff9e38) => { nokta?.color.setHex(c); o.namluIsigiYak(x, y, z, g, s); }, sarsit: o.sarsit,
  flas: (g, s) => { cakmaGuc = g; cakma = cakmaSure = s; }, koyu: SANTORINI_HAVA.deniz.koyu, acik: SANTORINI_HAVA.deniz.acik
});
const yangin = bossKorKur(o.S, { parlak: .85, kivilcim: 80 });

// ---- Gemiler ----
const AILELER = Object.values(AILE_BY_ID);
function gemiKoy(x, z, h, i, a = 0) {
  const aile = AILELER[a], K = aile.kademeler, kad = K[Math.min(i, K.length - 1)], mesh = aileNpcGemisi(null, aile.id, kad.kademe, kad.olcek); o.S.add(mesh);
  const s = yeniGemi({ maxHp: 9999, gemiOlcek: kad.olcek, tip: kad.tip, v: 0 });
  return { mesh, s, x0: x, z0: z, h0: h, x, z, h, dy: 0, eg: 0, ex: 0, ez: 0 };
}
// Oyundaki gerçek ölçü: gemiler arası en uzun top menzili (175 m), kamera oyunun açılış uzaklığı (380 m) ya da en yakını (200 m), uçuş süresi ve yay oyunun kuralından
const MENZIL = MAX_TOP_MENZIL, UZAK = 380, YAKIN = 200, UCUS = AYAR.ucusSure, YAY = yayYuksekligi(MENZIL), YAN_Z = 5, YAN_X = Math.sqrt(MENZIL * MENZIL / 4 - YAN_Z * YAN_Z);
const atan = gemiKoy(-YAN_X, YAN_Z, Math.PI / 2 + .10, 2, +P.get('a1') || 2), hedef = gemiKoy(YAN_X, -YAN_Z, Math.PI / 2 + .40, 2, +P.get('a2') || 1);
// Yalnız Denizyaran sahnesinde: hedefin önünde, aynı hatta duran ikinci gemi
const ara = gemiKoy(-YAN_X + 2 * YAN_X * .56, YAN_Z - 2 * YAN_Z * .56, Math.PI / 2 - .25, 2, 3); let hasarA = null, hasarAH = 0, hasarAHedef = 0, araVar = false;
yelkenGorselleriHazir(aileYelkenleriniTazele);
let hasar = null, hasarH = 0, hasarHedef = 0, yaniyor = false;

// ---- Zaman çizgisi: her gülle kendi sahnesini yazar ----
const v = new THREE.Vector3(), nm = new THREE.Vector3(), v2 = new THREE.Vector3();
let T = 0, yol = 0, hiz = 3, donus = false, kare = 0, sahneT = 0, islem = [], durum = null, N = 7;
const an = (k, f) => islem.push({ k, f });
const durumKoy = (yazi, sure, sade = false) => { durum = { yazi, sure, k: sure, sade }; }; // sade: geri sayım yazılmaz
// Dönerek savaş: iki gemi 87,5 m yarıçaplı dairede karşılıklı döner (aralarında hep 175 m), oyunun gerçek seyir hızıyla
const DON_R = MENZIL / 2, DON_W = AYAR.azamiHiz / DON_R, donYer = (q, t) => { const a = (q === hedef ? .42 : .42 + Math.PI) - DON_W * t; return { x: DON_R * Math.cos(a), z: DON_R * Math.sin(a) - yol, h: Math.PI / 2 - a }; };
// Geminin ft saniye sonraki yeri
const sonraki = (q, ft) => donus ? donYer(q, sahneT + ft) : { x: q.s.x, z: q.s.z - hiz * ft, h: q.s.h };
const hizV = s => donus ? [Math.cos(s.h) * s.v, -Math.sin(s.h) * s.v] : [0, 0];
const atisYan = () => donus ? -1 : 1; // dairede iç borda ateş eder
const yan = () => { const h = hedef.s; return (atan.s.x - h.x) * Math.sin(h.h) + (atan.s.z - h.z) * Math.cos(h.h) > 0 ? 1 : -1; };
function namlu(i, n = N) {
  const a = atan.s, oran = (i + .5) / n, y = atisYan();
  if (!namluUcu(atan.mesh, a, y, oran, 0, nm)) { const b = (oran - .5) * 9 * a.gemiOlcek, c = Math.cos(a.h), s = -Math.sin(a.h); nm.set(a.x + c * b + Math.sin(a.h) * y * 2.3 * a.gemiOlcek, atan.mesh.position.y + 1.1 * a.gemiOlcek, a.z + s * b + Math.cos(a.h) * y * 2.3 * a.gemiOlcek); }
  return { x: nm.x, y: nm.y, z: nm.z };
}
// Hedefin bize bakan bordasında bir nokta (oran -.5..+.5 boyunca), ft saniye sonraki yerine göre
function bordaNokta(oran, ft, y = 2.6, dis = 2.4) {
  const ol = hedef.s.gemiOlcek, h = sonraki(hedef, ft), c = Math.cos(h.h), s = -Math.sin(h.h), b = oran * 15 * ol, q = yan() * dis * ol;
  return { x: h.x + c * b + Math.sin(h.h) * q, y: y * ol, z: h.z + s * b + Math.cos(h.h) * q, ol, ileri: f => sonraki(hedef, f) };
}
// n topluk salvo; vur(noktalar) son güllenin değil ilk güllenin varışında bir kez çağrılır
function salvo(at, renk, vur, n = N, ara = .035, dagit = 0, ust = false) {
  const noktalar = [], ilk = sahneT + UCUS * .96;
  for (let i = 0; i < n; i++) an(sahneT + i * ara + (i && Math.random() * dagit), () => {
    const y = atisYan(), sx = Math.sin(atan.s.h) * y, sz = Math.cos(atan.s.h) * y, [gx, gz] = hizV(atan.s), a = namlu(i, n), ft = UCUS * (.94 + Math.random() * .12), b = bordaNokta(((i + .5) / n - .5) * .8, ft, ust ? 4.2 : 2.2 + Math.random() * 1.4, ust ? .5 : 2.4);
    fx.namlu(v.set(a.x, a.y, a.z), sx, sz, true, gx, gz, atan.s.gemiOlcek, true, false, NAMLU_RENKLERI[renk]); o.namluIsigiYak(a.x + sx, a.y + 1, a.z + sz, 3, .23);
    at(a, b, YAY * (.88 + Math.random() * .24), ft); b.gec = Math.max(0, sahneT + ft - ilk); noktalar.push(b); if (i === 0) an(ilk, () => vur(noktalar));
  });
}
const izBirak = (p, r = 1.6) => hasar?.izEkle(v.set(p.x, p.y, p.z), r), izBirakA = (p, r) => hasarA?.izEkle(v.set(p.x, p.y, p.z), r);

const GULLELER = [
  {
    id: 'rum', ad: '🔥 Rum Ateşi', baslik: 'Rum Ateşi · tamiri keser', hiz: 0, don: true, sure: 9.4, stil: 'harap',
    ucuslar: [
      { ad: '1 · Kara duman', n: 5, ara: .09, dagit: .08, sahne: 'Yağ dolu koyu küpler, arkalarında yırtık alevle uçar; yolda kalın, kara duman kemerleri asılı kalır.' },
      { ad: '2 · Ateş yağmuru', n: 4, ara: .11, dagit: .05, ust: true, sahne: 'Küpler gülle gibi kavis çizer, gemiye inerken yelken hizasında çatlar; yanan yağ güverteye dökülür.' }
    ],
    get sahne() { return this.ucuslar[E.rumUcus - 1].sahne + ' Düştüğü yerde deniz tutuşur; ateş geminin izine doğru incelerek uzar.'; },
    taktik: 'Ateş sürdükçe gövde yanar ve tamir yapılamaz; ateş sönünce ikisi de biter. Karşı hamle: kalkan açıkken tutuşmaz.',
    oyna() {
      const u = this.ucuslar[E.rumUcus - 1], YANMA = 5; // deniz, gövde, tamir engeli ve iz aynı süreyi kullanır
      an(.4, () => salvo(E.rumGulle, 'kiyamet', n => {
        E.rumIsabet(hedef.s, n, yan(), YANMA); durumKoy('Yanıyor, tamir yapamaz', YANMA);
        n.forEach(p => izBirak(p)); hasarHedef = .22; yaniyor = true; an(sahneT + YANMA, () => { yaniyor = false; });
      }, u.n, u.ara, u.dagit, u.ust));
    }
  },
  {
    id: 'firtina', ad: '⚡ Fırtına Çağıran', baslik: 'Fırtına Çağıran · hasarı biriktirir', hiz: 0, don: true, sure: 23.5,
    sahne: 'Yüklü gülleler havada birbirine elektrik atlatır. İlk üç salvo gemiyi yükler, elektrik giderek artar. Dördüncüde gökten gövdeye art arda şimşek iner ve yük boşalır; sonra baştan birikir.',
    taktik: 'İlk üç salvonun her birinden %10 birikir, toplamı dördüncü salvoda ek hasar olarak patlar. Hedef 8 saniye hasar almazsa bağ kopar, yük silinir. Yazıdaki sayılar, her salvo 100 hasar vurursa.',
    oyna() {
      const BAG = 8; // iki tam tur, ardından iki salvo daha: atış kesilince bağın kopuşu görünür
      for (let i = 0; i < 10; i++) an(.4 + i * 1.35, () => salvo(E.firtinaGulle, 'yanki', n => {
        const kac = i % 4 + 1; E.firtinaIsabet(hedef.s, hedef.mesh, n, kac, BAG, p => izBirak(p, 1.8));
        if (kac < 4) { hasarHedef += .03; durumKoy(`Yük ${kac} / 3 · biriken ${kac * 10}`, BAG); }
        else an(sahneT + .12, () => { durumKoy('Patladı: 100 + 30 hasar', 1.6, true); hasarHedef += .16; });
        if (i === 9) an(sahneT + BAG, () => durumKoy('Bağ koptu, yük silindi', 1.4, true));
      }, 5));
    }
  },
  {
    id: 'mizrak', ad: '⚫ Denizyaran', baslik: 'Denizyaran · hattı deler', hiz: 3, sure: 6.2,
    sahne: 'Kara Mızrak\'ın yeni hali: salvo yerine tek, dev bir demir gülle. Alevi yok: denizi yararak yuvarlanır, öndeki gemiyi deler, arkadakine de vurur.',
    taktik: 'Aynı hattaki bütün gemilere değer, zırhları 4 saniye düşer. Karşı hamle: hattan çık; dolumu yavaştır, ıska geçen savunmasız kalır.',
    oyna() {
      an(.7, () => {
        const hizM = MENZIL / 1.1, a = namlu(3), g = bordaNokta(.06, 1.1, 2.0, 2.2), dx = g.x - a.x, dz = g.z - a.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, h = hedef.s.gemiOlcek, yon = { x: ux, z: uz };
        a.y = 3.1; const son = { x: a.x + ux * (L + 46), y: 1.9, z: a.z + uz * (L + 46) }, ft = E.mizrakAt(a, son, hizM);
        const LA = (ara.s.x - a.x) * ux + (ara.s.z - hiz * .6 - a.z) * uz, nokta = (m, y) => ({ x: a.x + ux * m, y, z: a.z + uz * m });
        [[LA, ara, izBirakA], [L + 2.6 * h, hedef, izBirak]].forEach(([m, gemi, iz], i) => {
          const p = nokta(m - 2.6 * h, 2.4), c = nokta(m + 2.6 * h, 2.6);
          an(sahneT + (m - 2.6 * h) / hizM, () => { E.mizrakGiris(p, yon); iz(p, 2.2); gemi.s.recoilRollV = 1.1; });
          an(sahneT + (m + 2.6 * h) / hizM, () => { E.mizrakCikis(c, yon); iz(c, 2.8); gemi.s.recoilRollV = 1.5; if (i) { hasarHedef = .42; durumKoy('2 geminin zırhı delindi', 4); } else hasarAHedef = .42; });
        });
        an(sahneT + ft, () => E.mizrakSuya(son));
      });
    }
  },
  {
    id: 'gok', ad: '☄️ Gökdüşen', baslik: 'Gökdüşen · kuşatma', hiz: 2, sure: 9.4,
    sahne: 'Gülleler göğe fırlar ve gözden kaybolur. Suda büyüyen gölgeler belirir, ardından alev kuyruklu göktaşları iner ve dev su sütunları kalkar.',
    taktik: 'En yüksek hasar, Filo Adası kulelerine ek hasar. Karşı hamle: düşmesi yaklaşık 1,5 saniye sürer, manevrayla kaçılır.',
    oyna() {
      for (let i = 0; i < 5; i++) an(.4 + i * .13, () => { const a = namlu(i, 5); a.x -= 2; a.y += 2; E.gokAt(a); });
      const yer = [[-24, -19], [21, 18], [-20, 23], [27, -20]];
      yer.forEach((q, i) => an(1.55 + i * .17, () => { const h = hedef.s; E.gokDus({ x: h.x + q[0], y: .5, z: h.z + q[1] - hiz * 1.5 }, 1.5); }));
      an(2.30, () => { const h = hedef.s, p = { x: h.x, y: 3.2 * h.gemiOlcek, z: h.z - hiz * 1.5 }; E.gokDus(p, 1.5, true, true); an(sahneT + 1.5, () => { izBirak(p, 3); hasarHedef = .66; hedef.s.recoilRollV = 1.3; hedef.s.recoilPitchV = -.6; }); });
      an(1.6, () => durumKoy('Gölge altında: kaç', 2.1));
    }
  },
  {
    id: 'girdap', ad: '🌀 Girdap', baslik: 'Girdap · kaçanı tutar', hiz: 0, sure: 8.6,
    sahne: 'Hedefin yanında deniz çöker, köpük kolları döner, gemi merkeze doğru yatar. Sonunda su geri fırlar.',
    taktik: '3 saniye merkeze çeker, kaçınmayı düşürür; aynı hedefe 12 saniyede bir. Karşı hamle: tam hızla dışarı.',
    oyna() {
      const M = { x: hedef.x0 - 3, z: hedef.z0 + 29 }; // merkez geminin kameraya bakan yanında: çukur yelkenlerin arkasında kalmaz
      for (let i = 0; i < 3; i++) an(.4 + i * .07, () => {
        const a = namlu(i * 2 + 1), sx = Math.sin(atan.s.h), sz = Math.cos(atan.s.h);
        fx.namlu(v.set(a.x, a.y, a.z), sx, sz, true, 0, 0, atan.s.gemiOlcek, true, false, NAMLU_RENKLERI.yanki);
        E.girdapGulle(a, { x: M.x + (i - 1) * 2.4, y: .3, z: M.z + (i - 1) * 1.6 - yol }, YAY * 1.1, UCUS);
        if (i === 1) an(sahneT + UCUS - .03, () => { E.girdapAc(M.x, M.z - yol, 3.3, 66, 26); durumKoy('Girdapta: kaçamaz', 3.3); });
      });
    }
  },
  {
    id: 'havai', ad: '🎆 Havai Fişek', baslik: 'Havai Fişek Güllesi · kızıl barut', hiz: 0, don: true, sure: 5.2,
    sahne: 'Kara gövdeli gülleler, ardına kızıl kıvılcım ve is dökerek alçaktan gelir. İlk üçü gövdede patlar; sonuncuda bütün barut birden tutuşur: beyaz çakış, kara dumanın içinde kızıl ateş, ardından aynı dumanın içinden sarı, yeşil ve mavi patlar.',
    taktik: 'Yalnız görünüş denemesidir; hasarı ve özelliği yok.',
    oyna() {
      const n = 4, u = hedef.s.gemiOlcek; let k = 0;
      an(.4, () => salvo((a, b, yay, ft) => {
        const i = k++, son = i === n - 1, boy = son ? 0 : (i - 1) * 5.2 * u, y = (son ? 7 : 4.6) * u;
        E.havaiUcus(a, hedef.s, b, yay, ft, { boy, y, buyuk: son });
        an(sahneT + ft, () => { const h = hedef.s, p = { x: h.x + Math.cos(h.h) * boy, y, z: h.z - Math.sin(h.h) * boy }; E.havaiVur(h, p, son); izBirak(p, son ? 2.4 : 1.6); hasarHedef += son ? .34 : .07; h.recoilRollV = son ? 1.5 : .5; if (son) h.recoilPitchV = -.5; });
      }, 'kiyamet', () => {}, n, .12, .03, true));
    }
  },
  {
    // Hız denemesi: 12 gerçek gemi aynı anda, sürekli yanar. Sıralı gösterime girmez
    id: 'filo', ad: '🔥 12 gemi', baslik: 'Hız denemesi · 12 gemi yanıyor', hiz: 0, sure: 1e9, filo: true,
    sahne: '12 gerçek gemi döner; her biri 2,6 saniyede bir vurulur, gövdesi, yelkenleri ve arkasındaki deniz hiç sönmeden yanar.',
    taktik: 'Sağ üstteki FPS sayacına bak. Oyunda aynı anda bu kadar gemi yanması en ağır durumdur.',
    oyna() { E.rumUcus = 2; filoKur(); filo.forEach((q, i) => { q.son = i * FILO_ARA / FILO_N - FILO_ARA + .3; q.yan = false; q.hs = 0; }); }
  }
];
const TEKLI = GULLELER.length - 1; // sırayla oynayanlar

// ---- 12 gemilik yangın ----
const FILO_N = Math.min(24, +P.get('filo') || 12), FILO_ARA = 2.6, filo = [];
const filoYer = (q, t) => { const a = q.a + AYAR.azamiHiz / q.r * t; return { x: q.mx + Math.cos(a) * q.r, z: q.mz + Math.sin(a) * q.r, h: -(a + Math.PI / 2) }; };
function filoKur() {
  if (filo.length) return;
  const su = Math.ceil(Math.sqrt(FILO_N * 1.7)), sa = Math.ceil(FILO_N / su);
  for (let i = 0; i < FILO_N; i++) {
    const q = gemiKoy(0, 0, 0, 2, i % AILELER.length);
    Object.assign(q, { mx: ((i % su + .5) / su - .5) * 330, mz: (((i / su | 0) + .5) / sa - .5) * 200, r: 34, a: i * 1.7, hasar: hasarKur(q.mesh, i * 13.7, true), kor: bossKorKur(o.S, { parlak: .85, kivilcim: 80 }) });
    q.hasar.stil('harap'); q.s.v = AYAR.azamiHiz; q.s.turn = -AYAR.azamiHiz / q.r; filo.push(q);
  }
}
const filoAc = { gemi: true, ates: true, kor: true, hasar: true }; // ölçümde parçaları ayrı ayrı kapatmak için
function filoAdim(dt) {
  const acik = !!GULLELER[sec].filo; for (const q of filo) q.mesh.visible = acik && filoAc.gemi;
  if (!acik) { for (const q of filo) q.kor.guncelle(dt, T, null, false); return; }
  for (const q of filo) {
    Object.assign(q.s, filoYer(q, sahneT)); const h0 = gemiPoz(q.mesh, q.s, T, false, dt); fx.gemiSuIzi(q.s, h0, T, kare, false, dt, q.mesh.userData?.boyC || 1);
    if (filoAc.ates && sahneT - q.son >= FILO_ARA) {
      q.son = sahneT; const noktalar = [];
      for (let i = 0; i < 4; i++) an(sahneT + i * .11, () => {
        const t1 = sahneT, B = filoYer(q, t1 + UCUS), b = { ...B, y: 4.2 * q.s.gemiOlcek, ol: q.s.gemiOlcek, gec: i * .11, ileri: f => filoYer(q, t1 + f) }, y = Math.sin(q.a) * .5; noktalar.push(b);
        E.rumGulle({ x: B.x - MENZIL * Math.cos(y), y: 5, z: B.z + MENZIL * Math.sin(y) }, b, YAY, UCUS);
        if (!i) an(sahneT + UCUS, () => { E.rumIsabet(q.s, noktalar, 1, 5); q.yan = true; });
      });
    }
    q.hs += ((q.yan && filoAc.hasar ? .55 : 0) - q.hs) * Math.min(1, dt * 2); q.hasar.ayarla(q.hs, .6); q.hasar.guncelle(T);
    q.kor.guncelle(dt, T, q.mesh, q.yan && filoAc.kor);
  }
}

E.rumUcus = Math.min(2, Math.max(1, +P.get('ucus') || 1));
let sec = Math.max(0, GULLELER.findIndex(g => g.id === P.get('gulle'))), sirali = P.has('hepsi') || !P.get('gulle'), gorus = +P.get('gorus') || UZAK;
function kur() {
  const g = GULLELER[sec];
  islem = []; durum = null; sahneT = 0; hiz = g.hiz; donus = !!g.don; yaniyor = false; hasarH = hasarHedef = 0; cakma = 0;
  E.temizle(); hasar?.sifirla(); hasar?.stil(g.stil || 'gercekci');
  atan.mesh.visible = hedef.mesh.visible = !g.filo; if (!g.filo) filo.forEach(q => { q.mesh.visible = false; });
  ara.mesh.visible = araVar = g.id === 'mizrak'; hasarAH = hasarAHedef = 0; hasarA?.sifirla();
  for (const q of [atan, hedef, ara]) { Object.assign(q, { x: q.x0, z: q.z0, h: q.h0, dy: 0, eg: 0, ex: 0, ez: 0 }); q.s.recoilRoll = q.s.recoilRollV = q.s.recoilPitch = q.s.recoilPitchV = 0; }
  for (const q of [atan, hedef]) { const hp = q.s.hp; q.s.hp = 0; fx.gemiSuIzi(q.s, 0, T, 0, q === atan, 9); q.s.hp = hp; } // önceki sahnenin köpük izini sil
  const b = el('bilgi').children; b[0].textContent = g.baslik; b[1].textContent = g.sahne; b[2].textContent = g.taktik;
  dugmeler.forEach(d => d._sec()); el('ucus').hidden = g.id !== 'rum'; g.oyna();
}
const dugme = (yer, ad, al, koy) => { const b = Object.assign(document.createElement('button'), { textContent: ad }); b.onclick = () => { koy(); kur(); }; b._sec = () => b.classList.toggle('secili', al()); el(yer).append(b); return b; };
const dugmeler = [
  dugme('gulleler', 'Hepsini sırayla oynat', () => sirali, () => { sirali = true; sec = 0; }),
  ...GULLELER.map((g, i) => dugme('gulleler', g.ad, () => sec === i, () => { sec = i; sirali = false; })),
  dugme('kamera', 'Oyun 380 m', () => gorus > YAKIN, () => { gorus = UZAK; }), dugme('kamera', 'Yakın 200 m', () => gorus <= YAKIN, () => { gorus = YAKIN; })
];
dugmeler.push(...GULLELER[0].ucuslar.map((u, i) => dugme('ucus', u.ad, () => E.rumUcus === i + 1, () => { E.rumUcus = i + 1; sec = 0; sirali = false; })));
el('ates').onclick = kur; addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); kur(); } });
el('zaman').oninput = () => { el('zamanY').textContent = (+el('zaman').value).toLocaleString('tr') + '×'; };
const durumEl = Object.assign(document.createElement('div'), { className: 'durum' }), durumY = document.createElement('span'), durumC = document.createElement('i'); durumEl.append(durumY, durumC); kap.append(durumEl);

const ciz = () => { E.tampon(o.R, o.C); o.ciz(); };
const _q = new THREE.Quaternion(), _e = new THREE.Vector3();
function adim(g, cizilsin = true) {
  const dt = g * +el('zaman').value, sn = GULLELER[sec];
  T += dt; yol += hiz * dt; sahneT += dt;
  for (let i = islem.length - 1; i >= 0; i--) if (sahneT >= islem[i].k) islem.splice(i, 1)[0].f();
  if (sahneT > sn.sure) { if (sirali) sec = (sec + 1) % TEKLI; kur(); }
  // Girdap: hedef merkeze sürüklenir, çevresinde döner, yamacın eğimine yatar
  const u = E.girdapYukseklik(hedef.s.x, hedef.s.z);
  if (u && u.k > .02) {
    const cek = u.k * Math.min(1, Math.max(0, u.r - 17) / 7);
    hedef.x += (-u.dx * 5.2 * cek + u.dz * 3.4 * u.k) * dt; hedef.z += (-u.dz * 5.2 * cek - u.dx * 3.4 * u.k) * dt; hedef.h += .24 * u.k * dt;
  }
  kare++;
  for (const q of sn.filo ? [] : araVar ? [atan, hedef, ara] : [atan, hedef]) {
    if (donus) { Object.assign(q.s, donYer(q, sahneT)); q.s.v = AYAR.azamiHiz; q.s.turn = DON_W; } else { q.s.x = q.x; q.s.z = q.z - yol; q.s.h = q.h; q.s.v = q.s.turn = 0; }
    const h0 = gemiPoz(q.mesh, q.s, T, false, dt);
    if (donus) fx.gemiSuIzi(q.s, h0, T, kare, q === atan, dt, q.mesh.userData?.boyC || 1); // oyundaki köpük izi
  }
  const ey = u ? u.y * .50 : 0, eg = u ? u.k * .36 : 0;
  hedef.dy += (ey - hedef.dy) * Math.min(1, dt * 5); hedef.eg += (eg - hedef.eg) * Math.min(1, dt * 4); if (u) { hedef.ex = u.dx; hedef.ez = u.dz; }
  if (Math.abs(hedef.dy) > .01 || hedef.eg > .002) { hedef.mesh.position.y += hedef.dy; _q.setFromAxisAngle(_e.set(-hedef.ez, 0, hedef.ex), hedef.eg); hedef.mesh.quaternion.premultiply(_q); }
  hedef.mesh.updateMatrixWorld(true);
  // Hasar görünümü oyundaki katmanın aynısı
  if (!hasar && T > .2) { hasar = hasarKur(hedef.mesh, 41.7, true); hasar.stil(sn.stil || 'gercekci'); }
  if (yaniyor) hasarHedef = Math.min(.74, hasarHedef + .11 * dt); // yandığı sürece hasar işler
  hasarH += (hasarHedef - hasarH) * Math.min(1, dt * 5); hasar?.ayarla(hasarH, .6); hasar?.guncelle(T);
  if (araVar) { if (!hasarA && T > .2) { hasarA = hasarKur(ara.mesh, 17.3, true); hasarA.stil('gercekci'); } hasarAH += (hasarAHedef - hasarAH) * Math.min(1, dt * 5); hasarA?.ayarla(hasarAH, .6); hasarA?.guncelle(T); }
  yangin.guncelle(dt, T, hedef.mesh, yaniyor); filoAdim(dt);
  const kt = donus && gorus <= YAKIN ? .55 : 0; // yakın bakışta kamera dönen hedefi izler, yoksa kadrajdan çıkar
  o.kameraTakip(1 + hedef.s.x * kt, -yol - 1 + (hedef.s.z + yol) * kt, gorus, g);
  if (cakma > 0) { cakma = Math.max(0, cakma - dt); const k = cakma / cakmaSure; o.tutulmaAtmosfer?.(0, cakmaGuc * k * k); }
  E.guncelle(dt); fx.guncelle(dt, T, null); deniz.guncelle(T, o.C, 1, -yol - 1, 400, 600);
  if (durum && (durum.k -= dt) <= 0) durum = null;
  if (!cizilsin) return;
  ciz();
  durumEl.style.opacity = durum ? 1 : 0;
  if (durum) { durumY.textContent = durum.sade ? durum.yazi : `${durum.yazi} · ${durum.k.toLocaleString('tr', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} sn`; durumC.style.transform = `scaleX(${durum.k / durum.sure})`; (sn.id === 'rum' ? v2.set(hedef.s.x, 66, hedef.s.z) : v2.set(hedef.s.x + 3, 0, hedef.s.z + (sn.id === 'girdap' ? -1 : 1) * (sn.id === 'gok' || donus ? 38 : 24) - (sn.id === 'girdap' ? 26 : 0) + gorus * (sn.id === 'girdap' ? -.06 : .12))).project(o.C); durumEl.style.left = (v2.x + 1) / 2 * kap.clientWidth + 'px'; durumEl.style.top = (1 - v2.y) / 2 * kap.clientHeight + 'px'; }
}
kur(); yerlesim();
// Isıtma: hasar katmanı, kor görünümü ve gülle efektleri ilk atıştan önce hazır olsun
hasar = hasarKur(hedef.mesh, 41.7, true); hasar.stil(GULLELER[sec].stil || 'gercekci'); hasar.ayarla(.1, .6); yangin.guncelle(.05, 0, hedef.mesh, true);
await E.hazirla(o.R, o.C).catch(() => {});
for (let i = 0; i < 4; i++) { yangin.guncelle(.05, 0, hedef.mesh, true); hasar?.guncelle(0); E.guncelle(0); ciz(); }
kur();
let son = performance.now(), dur = P.has('dur'), fpsT = 0, fpsN = 0;
Object.assign(window, { __dur: x => { dur = x; }, __sec: id => { sec = GULLELER.findIndex(g => g.id === id); sirali = false; kur(); }, __o: o, __E: E, __filo: filo, __ciz: ciz, __filoAc: filoAc, __hedef: hedef, __an: () => sahneT, __ucus: x => { E.rumUcus = x; }, __gorus: x => { gorus = x; }, __ileri: sn => { for (let i = 0, n = Math.max(1, Math.round(sn * 60)); i < n; i++) adim(1 / 60, i === n - 1); } });
requestAnimationFrame(function don(t) {
  const d = Math.min(.05, Math.max(0, (t - son) / 1000)); E.hiz(t - son); son = t;
  if (!dur) adim(d);
  if ((fpsN++, t - fpsT) > 500) { el('fps').textContent = Math.round(fpsN * 1000 / (t - fpsT)) + ' FPS'; fpsN = 0; fpsT = t; }
  requestAnimationFrame(don);
});
