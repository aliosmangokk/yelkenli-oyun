// NPC aileleri önizlemesi: oyunun ışığı, Niflheim denizi ve oyun kamerası. Oyun koduna dokunmaz.
import './render/renkYonetimi.js';
import * as THREE from 'three';
import { aileNpcGemisi, uzakKaptanGemisi } from './render/yaratiklar.js';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { camDeniziKur, BAHARAT_HAVA, KARAYIP_HAVA, CIN_HAVA, KUZEY_HAVA, AMAZON_HAVA, SANTORINI_HAVA, ENDULUS_HAVA, AVUSTRALYA_HAVA } from './render/camDenizi.js';
import { aileGemiYap, AILE_GEMILERI } from './render/npcAileGemi.js';
import { firkateynGovde, firkateynArma } from './render/buyukFirkateyn.js';
import { flamaDalga } from './render/buyukFirkateynArma.js';

const el = id => document.getElementById(id), kap = el('sahne'), V = (x, y, z) => new THREE.Vector3(x, y, z);
const ACI = { oyun: ['Oyun kamerası', KAMERA_YON.clone(), 10, 52], yakin: ['Yakın', V(.45, .52, .73), 9, 38], yan: ['Yandan', V(0, .08, 1), 13, 40], ust: ['Üstten', V(0, 1, .02), 4, 36], on: ['Pruva', V(1, .22, .18), 13, 40], kic: ['Kıç', V(-.82, .36, .44), 8, 30] };
const S = new URLSearchParams(location.search), AILE = {
  sis: ['Sis Kurtları · Niflheim', ['skoll', 'hati', 'stav', 'managarm', 'garm'], {}], santorini: ['Beyaz Filo · Santorini', ['gozcu', 'egefirkateyn', 'egekalyon', 'talos'], { santorini: true, hava: SANTORINI_HAVA }], kuzey: ['Ayaz Filosu · Donmuş Kuzey', ['akinci', 'muhafiz', 'ymir'], { hava: KUZEY_HAVA }],
  lotus: ['Kara Lotus · Unutulmuşlar', ['lotus1', 'lotus2', 'lotus3', 'lotus4'], { hava: AMAZON_HAVA }], kizilbas: ['Kızıl Jaguarlar · Amazon', ['kizil1', 'kizil2', 'kizil3'], { hava: AMAZON_HAVA }], baharat: ['Altın Mevsim Kervanı · Baharat', ['sambuk', 'bagla', 'gurab', 'suheyl', 'simurg'], { hava: BAHARAT_HAVA }],
  firtina: ['Kara Fener Kardeşliği · Fırtına Kıyısı', ['yaralibrik', 'sirensalopa', 'enkaz', 'sonisik', 'karibdis'], { hava: KARAYIP_HAVA }], penglai: ['Yeşim Nöbet Donanması · Penglai', ['jiao', 'bixi', 'turna', 'kunpeng'], { hava: CIN_HAVA }], abis: ['Batık Taç Muhafızları · Abisin Laneti', ['zincirli', 'batikcan', 'yarimtac', 'batiktaht'], {}],
  endulus: ['Herkül Sütunları · Endülüs', ['hesperia', 'kalpe', 'ladon', 'geryon'], { hava: ENDULUS_HAVA }], misir: ['Apofis Filosu · Mısır', ['skarabe', 'sobek', 'ammit', 'apofis'], { hava: ENDULUS_HAVA }], afrika: ['Anansi Kardeşliği · Batı Afrika', ['agoren', 'ninkinanka', 'sasabonsam', 'anansi'], { hava: AMAZON_HAVA }], sibirya: ['Mamut Dişi Tayfası · Sibirya', ['samur', 'morozko', 'mamutgemi', 'koscey'], { hava: KUZEY_HAVA }],
  kanada: ['Lanetli Kürkçüler · Kanada', ['lupgaru', 'sasquatch', 'vendigo', 'lanetlikano'], { hava: KARAYIP_HAVA }], muson: ['Muson Kaplanları · Muson', ['kris', 'makara', 'naga', 'harimau'], { hava: CIN_HAVA }], japonya: ['Dokuz Kuyruk Klanı · Japonya', ['kitsune', 'onigemi', 'orochi', 'umibozu'], { hava: KARAYIP_HAVA }], avustralya: ['Güneyin Dişleri · Avustralya', ['vatoz', 'tuzludis', 'bunyip', 'terra'], { hava: AVUSTRALYA_HAVA }] };
const aile = AILE[S.get('aile')] ? S.get('aile') : 'sis', [AD, TIPLER, DENIZ] = AILE[aile];
const LISTE = { ...Object.fromEntries(TIPLER.map(t => [t, AILE_GEMILERI[t].ad])), hepsi: 'Hepsi yan yana', kiyas: 'Bizim gemilerle kıyas', ...(aile === 'sis' ? { eski: 'Eski NPC ile kıyas' } : {}) };
const durum = { gemi: 'hepsi', aci: 'oyun', don: -.55 }, M0 = [Number(S.get('x') ?? 300), Number(S.get('z') ?? -60)];
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight }), deniz = camDeniziKur(o.S, DENIZ);
deniz.gorunurAyarla(true); if (deniz.arkaplan) o.S.background = deniz.arkaplan;
const kok = new THREE.Group(); o.S.add(kok); const depo = {};
const YER = { ...Object.fromEntries(TIPLER.map(t => [t, [[t, 0, 0]]])), hepsi: TIPLER.map((t, i) => [t, (i - (TIPLER.length - 1) / 2) * 34, 0]), eski: [['hati', -26, 0], ['stav', 4, 0], ['eski1', 34, 0], ['firkateyn', 64, 0]] };
const BIZIM = ['elit_gemi', 'elit_gemi_v2', 'kraliyet_kalyonu'], SIRA = [...TIPLER, ...BIZIM]; BIZIM.forEach(t => { YER[t] = [[t, 0, 0]]; }); YER.kiyas = SIRA.map((t, i) => [t, (i % 4 - 1.5) * 56, (i < 4 ? -1 : 1) * 34]);
const DON = { hati: .12, skoll: -.06 };
function yap(ad) {
  if (AILE_GEMILERI[ad]) { const g = aileGemiYap(ad); g.scale.setScalar(AILE_GEMILERI[ad].olcek); return g; }
  if (BIZIM.includes(ad)) return uzakKaptanGemisi(null, { gemiModeli: ad });
  if (ad === 'eski1') return aileNpcGemisi(null, 'kuzey_filo', 2, 1.36);
  const g = new THREE.Group(); g.add(firkateynGovde('firkateyn'), firkateynArma('firkateyn').grup); return g;
}
function al() { if (!depo[durum.gemi]) { const g = depo[durum.gemi] = new THREE.Group(); for (const [ad, x, z] of YER[durum.gemi]) { const m = yap(ad); m.position.set(x, 0, z); m.userData.don = DON[ad] || 0; g.add(m); } kok.add(g); } for (const [k, g] of Object.entries(depo)) g.visible = k === durum.gemi; return depo[durum.gemi]; }
const say = g => { let u = 0, c = 0; g.traverse(m => { if (m.isMesh) { u += (m.geometry.index?.count || m.geometry.attributes.position.count) / 3; c++; } }); return [Math.round(u), c]; };
let az, eg, gorus; const hedef = V(0, 0, 0);
function kameraSec() { const [, d, y, g] = ACI[durum.aci], n = d.clone().normalize(); az = Math.atan2(n.x, n.z); eg = Math.asin(n.y); gorus = g * ((durum.gemi === 'hepsi' ? .45 + TIPLER.length * .36 : durum.gemi === 'kiyas' ? 2.9 : durum.gemi === 'eski' ? 2.3 : Math.max(1, .72 * (AILE_GEMILERI[durum.gemi]?.boy ?? 1) ** 1.6))); hedef.set(durum.gemi === 'eski' ? 19 : 0, y, 0); }
let tut = null;
kap.addEventListener('pointerdown', e => { tut = [e.clientX, e.clientY]; }); addEventListener('pointerup', () => { tut = null; });
addEventListener('pointermove', e => { if (!tut) return; az -= (e.clientX - tut[0]) * .0075; eg = Math.max(.02, Math.min(1.55, eg + (e.clientY - tut[1]) * .006)); tut = [e.clientX, e.clientY]; });
kap.addEventListener('wheel', e => { e.preventDefault(); gorus = Math.max(6, Math.min(320, gorus * (e.deltaY > 0 ? 1.09 : .92))); }, { passive: false });
const dugme = (id, liste, k) => el(id).replaceChildren(...liste.map(([v, ad]) => { const b = document.createElement('button'); b.textContent = ad; b.setAttribute('aria-pressed', durum[k] === v); b.onclick = () => { durum[k] = v; kameraSec(); ui(); }; return b; }));
function ui() { dugme('gemi', Object.entries(LISTE), 'gemi'); dugme('aci', Object.entries(ACI).map(([k, a]) => [k, a[0]]), 'aci'); const [u, c] = say(al()); el('bilgi').textContent = `${u.toLocaleString('tr')} üçgen · ${c} çizim · sürükle: çevir · tekerlek: yaklaş`; }
function kare(T) {
  const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; const g = al(); let i = 0;
  g.traverse(m => { if (m.userData.kumas === 'flama') flamaDalga(m.geometry, T); }); for (const m of g.children) { m.position.y = Math.sin(T * 1.1 + i) * .18; m.rotation.y = durum.don * (durum.aci === 'oyun' ? 1 : 0) + m.userData.don; m.rotation.x = Math.sin(T * .8 + i++ * 1.7) * .022; }
  o.R.setSize(w, h); o.kameraTakip(M0[0] + hedef.x, M0[1] + hedef.z, gorus, 10); kok.position.set(M0[0], 0, M0[1]);
  const b = V(M0[0] + hedef.x, hedef.y, M0[1] + hedef.z), G = gorus * Math.max(1, 1.2 * h / w); o.C.position.copy(b).addScaledVector(V(Math.sin(az) * Math.cos(eg), Math.sin(eg), Math.cos(az) * Math.cos(eg)), 520); o.C.lookAt(b);
  o.C.top = G / 2; o.C.bottom = -G / 2; o.C.left = -G * w / h / 2; o.C.right = G * w / h / 2; o.C.updateProjectionMatrix();
  deniz.guncelle(T, o.C, b.x, b.z, 400, 600); o.R.setRenderTarget(null); o.R.shadowMap.needsUpdate = true; o.R.render(o.S, o.C);
}
document.title = AD; el('ad').textContent = AD; el('aile').replaceChildren(...Object.entries(AILE).map(([k, a]) => { const b = document.createElement('button'); b.textContent = a[0]; b.setAttribute('aria-pressed', k === aile); b.onclick = () => { location.search = '?aile=' + k; }; return b; }));
kameraSec(); ui(); requestAnimationFrame(function f(t) { if (!window.anDur) kare(t / 1000); requestAnimationFrame(f); });
window.sec = (gemi, aci, don = -.55) => { durum.don = don; durum.gemi = gemi; durum.aci = aci; kameraSec(); ui(); kare(2); }; window.olc = { say, al, o, kare };
// Gövde incelemesi: yelkenler gizli, açılar yakın. acilar: [yatay, dikey] derece
window.govde = (gemiler = TIPLER, acilar = [[90, 6], [-60, 28], [200, 30], [270, 14], [35, 40], [90, 89]], yelkenli = false, en = 22, y = 4, x = 0) => {
  const w0 = innerWidth * 1.6 | 0, h0 = innerHeight * 1.6 | 0; window.anDur = true; let k = el('foy'); if (!k) { k = document.createElement('canvas'); k.id = 'foy'; k.style.cssText = 'position:fixed;inset:0;z-index:9;width:100vw;height:100vh'; document.body.append(k); }
  k.width = w0; k.height = h0; const g = k.getContext('2d'), w = w0 / acilar.length, h = h0 / gemiler.length;
  gemiler.forEach((t, j) => acilar.forEach(([a, e], i) => { window.sec(t, 'yan', 0); const m = al(); m.traverse(q => { if (q.userData.rol === 'yelken' || q.userData.kumas) q.visible = yelkenli; }); az = (a - 90) * Math.PI / 180; eg = Math.min(1.55, e * Math.PI / 180); gorus = en * (AILE_GEMILERI[t]?.boy ?? 1); hedef.set(x * (AILE_GEMILERI[t]?.boy ?? 1), y, 0); kare(2);
    m.traverse(q => { q.visible = true; }); const c = o.R.domElement, oran = Math.min(c.width / w, c.height / h), sw = w * oran, sh = h * oran; g.drawImage(c, (c.width - sw) / 2, (c.height - sh) / 2, sw, sh, i * w, j * h, w - 3, h - 3); if (!i) { g.fillStyle = '#fff'; g.font = '20px system-ui'; g.fillText(`${LISTE[t]} · ${say(m)}`, 10, j * h + 24); } }));
};
// Kontrol tablosu: seçilen gemiler × açılar tek resimde
window.foy = (gemiler = TIPLER, acilar = ['oyun', 'yan', 'on', 'kic'], don = [-.55]) => {
  window.anDur = true; let k = el('foy'); if (!k) { k = document.createElement('canvas'); k.id = 'foy'; k.style.cssText = 'position:fixed;inset:0;z-index:9;width:100vw;height:100vh'; document.body.append(k); }
  const W = k.width = innerWidth * 1.6 | 0, H = k.height = innerHeight * 1.6 | 0, g = k.getContext('2d'), kol = acilar.length * don.length, w = W / kol, h = H / gemiler.length;
  gemiler.forEach((t, j) => acilar.forEach((a, i) => don.forEach((d, q) => { window.sec(t, a, d); const c = o.R.domElement, oran = Math.min(c.width / w, c.height / h), sw = w * oran, sh = h * oran; g.drawImage(c, (c.width - sw) / 2, (c.height - sh) / 2, sw, sh, (i * don.length + q) * w, j * h, w - 3, h - 3); if (!i && !q) { g.fillStyle = '#fff'; g.font = '20px system-ui'; g.fillText(`${LISTE[t]} · ${say(al())}`, 10, j * h + 24); } })));
};
