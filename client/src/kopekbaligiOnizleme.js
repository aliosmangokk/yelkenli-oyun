// Köpekbalığı gemileri önizlemesi (yalnız geliştirme): üç Tripo gövdesi oyunun gerçek denizi, yelkenleri ve kamera uzaklıklarıyla.
import * as THREE from 'three';
import { yeniGemi } from '../../shared/sim.js';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { M, gemiYap, gemiPoz, govdeBoyaUygula, yelkenFloatUygula, yelkenGorselleriHazir, ozelYelkenGorseliKaydet, gorselKumasRengi, glbGovdeHazirDinle } from './render/gemi.js';
import { efektlerKur } from './render/efektler.js';
import { korAgizTak } from './render/korAgiz.js';
import { kopekYelkenTak } from './render/kopekYelken.js';
import { kopekSusTak } from './render/kopekSus.js';
import { kopekKicTak } from './render/kopekKic.js';
import { avciYelkenTak } from './render/kopekAvciYelken.js';
import { icegardYelkenKur } from './render/kopekIcegardYelken.js';
import { derinYelkenKur } from './render/kopekDerinYelken.js';
import { KOPEKBALIGI_GEMILERI, KOPEKBALIGI_YELKENLERI, AVCI_TAKIMLARI } from './kopekbaligiVeri.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';

const el = id => document.getElementById(id), kap = el('sahne');
const p = new URLSearchParams(location.search);
const durum = { gemi: p.get('gemi') || 'hepsi', kamera: +(p.get('kamera') || 120), yon: p.get('yon') || 'don', isik: p.get('isik') || 'acik', yelken: p.get('yelken') || 'kafatasi', sus: p.get('sus') || 'tam', renk: 'buz', bas: +(p.get('bas') || 1) };

const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = denizKur(o.S), fx = efektlerKur(o.S);
const BOYA = { id: 'kopekbaligi', bitis: 'zirhli', govde: '#1b1a1c', guverte: '#2b2522', serit: '#8a6a38', susleme: '#a07c42', direk: '#171314' };

// Boyut kıyası: oyunda satılan gemiler kendi gövde, yelken ve ölçekleriyle C'nin iki yanına dizilir
const KIYAS = ['sis_hayaleti_amiral', 'lotus_ozel', 'suikastci', 'altin_kartal_v2'].map(id => {
  const m = GEMI_MODELLERI.find(g => g.id === id), d = m.armaDna;
  const gemi = gemiYap({ prototip: true, ...d, govdeUzunluk: m.govdeUzunluk || d.govdeUzunluk });
  gemi.grup.scale.setScalar(m.olcek);
  const kap3 = new THREE.Group(); kap3.add(gemi.grup); o.S.add(kap3);
  return { m, gemi, kap3, s: yeniGemi({ maxHp: m.maxHp, gemiOlcek: m.olcek, v: 9 }) };
});
const filo = [...KOPEKBALIGI_GEMILERI, ...AVCI_TAKIMLARI].map((v, i) => {
  const gemi = gemiYap({ prototip: true, glbGovde: v.glbGovde, arma: v.arma, ...v.yelken });
  if (v.derin) derinYelkenKur(gemi, v.kic);
  else if (v.icegard) icegardYelkenKur(gemi, v.kic);
  else if (v.avci) avciYelkenTak(gemi, v.desen, v.yalnizAna);
  const s = yeniGemi({ maxHp: 1750, gemiOlcek: 1.22, v: 9 });
  gemi.grup.scale.setScalar(1.22);
  const kap3 = new THREE.Group(); kap3.add(gemi.grup); o.S.add(kap3); // gemiPoz görünürlüğü yönettiği için gizleme bu kaptan
  return { v, gemi, kap3, s, i, kor: null };
});
govdeBoyaUygula(BOYA);
const uZafer = { value: -99 }; // C'nin bütün parçaları aynı zafer ışığını okur
const kopekYelken = kopekYelkenTak(filo[2].gemi, M.yelken, M.yelkenDuz, uZafer);
const yelkenBoya = () => { yelkenFloatUygula({ temelRenk: '#1d1a1c', float: 0.04, gorselId: 'kopek_' + durum.yelken }); kopekYelken.esle(); };
const renkUygula = f => { if (f.v.id !== 'c') return; f.kor?.palet(durum.renk); f.sus?.palet(durum.renk); if (f.sus && f.basNo !== durum.bas) f.sus.bas(f.basNo = durum.bas); kopekYelken.ac(durum.renk !== 'eski'); };
for (const [id] of KOPEKBALIGI_YELKENLERI) {
  const img = new Image(), url = `/yelken-onizleme/${id}.webp`;
  // Arka randa rengi resmin kenarından örneklenir; büyük arma karışmasın diye önce düz kumaş rengi önbelleğe alınır
  const duz = document.createElement('canvas'); duz.width = duz.height = 16; duz.complete = true; duz.naturalWidth = 16;
  const dg = duz.getContext('2d'); dg.fillStyle = '#26120f'; dg.fillRect(0, 0, 16, 16);
  ozelYelkenGorseliKaydet('kopek_' + id, duz, ''); gorselKumasRengi('kopek_' + id);
  ozelYelkenGorseliKaydet('kopek_' + id, img, url); // resim yüklenene dek düz kumaş çizilir
  img.onload = () => { ozelYelkenGorseliKaydet('kopek_' + id, img, url); if (id === durum.yelken) yelkenBoya(); };
  img.src = url;
}
yelkenBoya(); yelkenGorselleriHazir(yelkenBoya);

const korKur = () => {
  for (const f of filo) {
    if (f.kor || !f.gemi.govde.children.some(c => c.userData?.glbModel)) continue;
    if (f.v.yelkensiz) f.gemi.arma.visible = false; // yelkenler gövde onayından sonra yerleştirilecek
    if (f.v.kic) f.kic = kopekKicTak(f.gemi, f.v.kic);
    if (!f.v.kor) { f.kor = { ac() {}, palet() {}, guncelle() {} }; continue; }
    f.kor = korAgizTak(f.gemi, f.v.kor, f.v.id === 'c' ? uZafer : undefined);
    f.kor.ac(durum.isik === 'acik');
    if (f.v.sus) { f.sus = kopekSusTak(f.gemi, f.v.sus, uZafer); f.sus.sec(durum.sus, durum.isik === 'acik'); f.basNo = 1; }
    renkUygula(f);
  }
  window.__hazir = filo.every(f => f.kor);
};
glbGovdeHazirDinle(() => queueMicrotask(korKur));

function dugmeler(id, secenek) {
  el(id).replaceChildren(...secenek.map(([d, ad]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = ad;
    b.setAttribute('aria-pressed', String(durum[id]) === String(d)); b.className = String(durum[id]) === String(d) ? 'aktif' : '';
    b.onclick = () => { durum[id] = d; dugmeler(id, secenek); uygula(); };
    return b;
  }));
}
function uygula() {
  yelkenBoya();
  const kiyasMi = durum.gemi === 'kiyas' || durum.gemi === 'kiyas_v3';
  for (const k of KIYAS) k.kap3.visible = kiyasMi;
  for (const f of filo) {
    f.kap3.visible = (durum.gemi === 'hepsi' && !f.v.avci) || (durum.gemi === 'avci' && !!f.v.avci) || durum.gemi === f.v.id || (durum.gemi === 'kiyas' && f.v.id === 'c') || (durum.gemi === 'kiyas_v3' && f.v.id === 'd6');
    f.kor?.ac(durum.isik === 'acik');
    f.sus?.sec(durum.sus, durum.isik === 'acik');
    renkUygula(f);
  }
}
dugmeler('gemi', [['hepsi', 'Hepsi'], ...filo.map(f => [f.v.id, f.v.ad]), ['avci', '7 yelken yan yana'], ['kiyas_v3', 'Boyut kıyası · V3'], ['kiyas', 'Boyut kıyası · C']]);
dugmeler('kamera', [[52, 'Detay'], [120, 'Oyun · Yakın'], [270, 'Oyun · Uzak']]);
dugmeler('yon', [['don', 'Dönerek'], ['sag', 'Sağa'], ['bana', 'Bize doğru'], ['uzak', 'Uzağa'], ['yan', 'Tam yandan'], ['ust', 'Tam üstten'], ['on', 'Tam önden'], ['arka', 'Tam arkadan']]);
dugmeler('yelken', KOPEKBALIGI_YELKENLERI);
dugmeler('bas', [[1, '1 · Büyük Beyaz'], [2, '2 · Çekiç Baş'], [3, '3 · Megalodon'], [4, '4 · Zıpkın Burun'], [5, '5 · Buz Kralı']]);
dugmeler('sus', [['yok', 'Süssüz'], ['kemik', 'Kemik'], ['koz', 'Köz'], ['tam', 'Kemik + Köz']]);
dugmeler('isik', [['acik', 'Işık açık'], ['kapali', 'Işık kapalı']]);
uygula();
const batir = document.createElement('button'); batir.type = 'button'; batir.textContent = '☠ Düşman batırdım'; batir.onclick = () => filo[2].sus?.zafer(T); el('isik').after(batir);
window.__durum = durum; window.__uygula = uygula; window.__filo = filo; window.__kiyas = KIYAS; window.__sahne = o;

let son = performance.now(), T = 0, kare = 0, sonKamera = 0;
// Düzlük denetimi: gemi dalgasız ve yatay durur, kamera eksene tam diktir (perspektif yok)
const DUZ = { yan: [0, 0, 1], ust: [0, 1, .0001], on: [1, 0, 0], arka: [-1, 0, 0] };
const YON = { sag: 0, bana: -Math.PI / 2 + .35, uzak: Math.PI / 2 - .35 };
requestAnimationFrame(function don(t) {
  const dt = Math.min(.05, Math.max(0, (t - son) / 1000)); son = t; T = durum.zaman ?? T + dt; kare++;
  const tek = durum.gemi !== 'hepsi' && durum.gemi !== 'avci';
  const duz = durum.bakis || DUZ[durum.yon];
  for (const f of filo) {
    const s = f.s; f.s.v = 9;
    s.h = durum.aci ?? (durum.yon === 'don' ? -.3 + T * .22 : YON[durum.yon] ?? 0);
    s.turn = 0;
    // Gemiler yerinde süzülür: kamera sabit kalsın diye yan yana dizilir
    const ara = 44;
    s.x = tek ? 0 : (f.i - 1) * (durum.yon === 'on' ? 0 : ara); s.z = !tek && durum.yon === 'on' ? (f.i - 1) * 26 : 0;
    if (durum.gemi === 'avci' && f.v.avci) { const k = f.i - KOPEKBALIGI_GEMILERI.length; s.x = k < 3 ? (k - 1) * 48 : (k - 4.5) * 40; s.z = k < 3 ? -28 : 34; }
    gemiPoz(f.gemi.grup, s, T, false, dt);
    if (duz) { f.gemi.grup.rotation.set(0, 0, 0); f.gemi.grup.position.y = -.9; }
    f.kor?.guncelle(T, f.i * 1.7); f.sus?.guncelle(T, f.i * 1.7);
  }
  if (durum.gemi === 'kiyas' || durum.gemi === 'kiyas_v3') KIYAS.forEach((k, i) => {
    const s = k.s; s.v = 9; s.turn = 0; s.h = filo[2].s.h;
    s.x = [-84, -42, 42, 84][i]; s.z = 0;
    if (durum.yon === 'on') { s.x = 0; s.z = [-48, -24, 24, 48][i]; }
    gemiPoz(k.gemi.grup, s, T, false, dt);
    if (duz) { k.gemi.grup.rotation.set(0, 0, 0); k.gemi.grup.position.y = -.9; }
  });
  o.kameraTakip(durum.kx || 0, durum.kz || 0, durum.kamera, durum.kamera !== sonKamera ? 10 : dt); sonKamera = durum.kamera;
  if (duz) { const bak = new THREE.Vector3(durum.kx || 0, durum.yon === 'ust' ? 0 : 9, durum.kz || 0); o.C.position.copy(bak).addScaledVector(new THREE.Vector3(...duz), 600); o.C.lookAt(bak); }
  kopekYelken.guncelle(T, 3.4);
  fx.guncelle(dt, T, null);
  deniz.guncelle(T, o.C, 0, 0, 400, 600);
  o.ciz();
  requestAnimationFrame(don);
});
