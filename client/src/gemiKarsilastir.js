// Gemi karşılaştırma ve ölçüm sayfası: eski (sol) ve yeni (sağ) aynı ışık ve açıda. Oyun koduna dokunmaz.
// Yeni gemide yalnız GEMI satırları ve gerekirse ACI değişir. Kullanım: .claude/skills/gemi-olustur/SKILL.md
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { yelkenGorselleriHazir } from './render/gemi.js';
import { kalyonGovde, kalyonArma, kalyonYelkenGiydir } from './render/kraliyetKalyonu.js';
import { bogulmusFiloGovde } from './render/bogulmusFiloGovde.js';
import { bogulmusFiloArma } from './render/bogulmusFiloArma.js';

const _qsGemi = new URLSearchParams(location.search).get('gemi');
const GEMI = (_qsGemi === 'hukumdar' || _qsGemi === 'muhafiz')
  ? {
      eski: () => bogulmusFiloGovde(_qsGemi + ':eski').grup,
      yeni: () => bogulmusFiloGovde(_qsGemi).grup,
      arma: () => bogulmusFiloArma(bogulmusFiloGovde(_qsGemi).olcu, _qsGemi),
      yelken: () => {}
    }
  : { eski: () => kalyonGovde('kraliyet:eski'), yeni: () => kalyonGovde('kraliyet:tam'), arma: () => kalyonArma(), yelken: mat => kalyonYelkenGiydir(mat, 'orijinal') };

const el = id => document.getElementById(id), kap = el('sahne'), qs = new URLSearchParams(location.search);
const SURUM = { U: 'Yeni' };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ACI = {
  oyun: ['Oyun 55°', KAMERA_YON.clone(), V(2, 12.5, 0), 64],
  yakin: ['Yakın', V(.42, .5, .76).normalize(), V(.5, 5, 0), 34],
  pruva: ['Pruva', V(.75, .35, .56).normalize(), V(9, 5, 0), 16],
  top: ['Toplar', V(.1, .3, .95).normalize(), V(0, 4, 0), 14],
  kic: ['Kıç', V(-.7, .4, .6).normalize(), V(-9, 7, 0), 17]
};
const durum = { surum: qs.get('surum') || 'U', aci: qs.get('aci') || 'yakin', mod: qs.get('mod') || 'govde' };

const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = denizKur(o.S);
const asil = GEMI.eski();
const arma = GEMI.arma();
GEMI.yelken(arma.mat);
yelkenGorselleriHazir(() => GEMI.yelken(arma.mat));
const ucgen = g => { let n = 0; g.traverse(m => { if (m.isMesh) n += (m.geometry.index?.count || m.geometry.attributes.position.count) / 3; }); return n; };

const gemiler = { asil };
const kok = new THREE.Group(); kok.scale.setScalar(1.22); kok.add(asil, arma.grup); o.S.add(kok);
gemiler.U = GEMI.yeni(); kok.add(gemiler.U); window.gemiler = gemiler; // oyunun kendi kodu
window.kalipAyar = gemiler.U.children.find(c => c.material?.userData?.ayar)?.material.userData.ayar || gemiler.U.children.at(-1).material.userData?.ayar;

let azimut, egim, gorus; const hedef = V(0, 0, 0);
function kameraSec() { const [, d, h, g] = ACI[durum.aci]; azimut = Math.atan2(d.x, d.z); egim = Math.asin(d.y); gorus = g; hedef.copy(h); }
window.bak = (x, y, z, g, az, eg) => { hedef.set(x, y, z); gorus = g; azimut = az; egim = eg; };
let tut = null;
kap.addEventListener('pointerdown', e => { tut = [e.clientX, e.clientY]; });
addEventListener('pointerup', () => { tut = null; });
addEventListener('pointermove', e => { if (!tut) return; azimut -= (e.clientX - tut[0]) * .0075; egim = Math.max(.02, Math.min(1.48, egim + (e.clientY - tut[1]) * .006)); tut = [e.clientX, e.clientY]; });
kap.addEventListener('wheel', e => { e.preventDefault(); gorus = Math.max(6, Math.min(180, gorus * (e.deltaY > 0 ? 1.09 : .92))); }, { passive: false });

function dugme(id, liste, degis = () => {}) {
  el(id).replaceChildren(...liste.map(([v, ad]) => { const b = document.createElement('button'); b.textContent = ad; b.className = durum[id] === v ? 'aktif' : ''; b.onclick = () => { durum[id] = v; degis(); ui(); }; return b; }));
}
const yaz = n => Math.round(n).toLocaleString('tr-TR');
function ui() {
  dugme('surum', Object.entries(SURUM)); dugme('aci', Object.entries(ACI).map(([k, a]) => [k, a[0]]), kameraSec); dugme('mod', [['govde', 'Yalnız gövde'], ['tam', 'Yelkenli']]);
  el('sol').textContent = `Eski · ${yaz(ucgen(asil))} üçgen`; el('sag').textContent = `${SURUM[durum.surum]} · ${yaz(ucgen(gemiler[durum.surum]))} üçgen`;
}
function ciz(ad, x, w, W, H) {
  for (const k in gemiler) gemiler[k].visible = k === ad;
  arma.grup.visible = durum.mod === 'tam';
  o.C.top = gorus / 2; o.C.bottom = -gorus / 2; o.C.left = -gorus * w / H / 2; o.C.right = gorus * w / H / 2; o.C.updateProjectionMatrix();
  o.R.shadowMap.needsUpdate = true; o.R.setViewport(x, 0, w, H); o.R.setScissor(x, 0, w, H); o.R.render(o.S, o.C);
}
function kare(T, tek) {
  const W = kap.clientWidth, H = kap.clientHeight; if (!W || !H) return;
  o.R.setSize(W, H); o.kameraTakip(hedef.x, hedef.z, gorus, 10);
  o.C.position.copy(hedef).addScaledVector(V(Math.sin(azimut) * Math.cos(egim), Math.sin(egim), Math.cos(azimut) * Math.cos(egim)), 520); o.C.lookAt(hedef);
  deniz.guncelle(T, o.C, hedef.x, hedef.z, 400, 600);
  o.R.setRenderTarget(null); o.R.setScissorTest(true);
  if (tek) ciz(tek, 0, W, W, H); else { const h = W >> 1; ciz('asil', 0, h, W, H); ciz(durum.surum, h, W - h, W, H); }
}
kameraSec(); ui();
let dur = false;
requestAnimationFrame(function f(t) { if (!dur) kare(t / 1000); requestAnimationFrame(f); });

// Piksel farkı ölçümü: aynı an ve açıda eski/yeni gövdeyi çizip karşılaştırır
window.farkOlc = (surum, aci) => {
  dur = true; const eski = { ...durum }; durum.aci = aci; kameraSec();
  const gl = o.R.getContext(), oku = ad => { kare(1, ad); const a = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4); gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
  const a = oku('asil'), a2 = oku('asil'), b = oku(surum); let n8 = 0, n24 = 0, top = 0, taban = 0;
  for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); top += d; if (d > 8) n8++; if (d > 24) n24++; if (a[i] !== a2[i]) taban++; }
  Object.assign(durum, eski); kameraSec(); dur = false; const N = a.length / 4;
  return { surum, aci, fark8: +(n8 / N * 100).toFixed(3), fark24: +(n24 / N * 100).toFixed(3), ort: +(top / N).toFixed(3), taban };
};
// Gümüş parlaması: gemide 170 ve 215 üstü parlaklıktaki piksel sayısı (eski / yeni)
window.parlakOlc = aci => {
  dur = true; const eski = { ...durum }; durum.aci = aci; kameraSec(); const gl = o.R.getContext(), c = {};
  for (const ad of ['asil', durum.surum]) { kare(1, ad); const a = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4); gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, a); let p = 0, q = 0; for (let i = 0; i < a.length; i += 4) { const l = Math.min(a[i], a[i + 1], a[i + 2]); if (l > 170) p++; if (l > 215) q++; } c[ad] = [p, q]; }
  Object.assign(durum, eski); kameraSec(); dur = false; return { aci, ...c };
};
// Hareket titremesi: gemi yarım piksel adımlarla kayarken ardışık karelerin ortalama farkı (eski / yeni)
window.titremeOlc = aci => {
  dur = true; const eski = { ...durum }; durum.aci = aci; kameraSec(); const gl = o.R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, c = {}, x0 = hedef.x, ad0 = gorus / H * .5;
  for (const ad of ['asil', durum.surum]) { let once = null, t = 0, n = 0; for (let i = 0; i < 6; i++) { hedef.x = x0 + i * ad0; kare(1, ad); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); if (once) for (let k = 0; k < a.length; k += 4) { const d = Math.abs(a[k] - once[k]); t += d; if (d > 60) n++; } once = a; } c[ad] = [+(t / (W * H * 5)).toFixed(3), Math.round(n / 5)]; }
  Object.assign(durum, eski); kameraSec(); dur = false; return { aci, ...c };
};
// 30 geminin çizim süresi (ms, ortanca)
window.sureOlc = ad => {
  dur = true; const ek = new THREE.Group(); for (let i = 0; i < 29; i++) { const g = gemiler[ad].clone(); g.visible = true; g.position.set((i % 6) * 6 - 15, 0, Math.floor(i / 6) * 6 - 12); ek.add(g); } kok.add(ek);
  const gl = o.R.getContext(), px = new Uint8Array(4), l = [];
  for (let i = 0; i < 40; i++) { const t = performance.now(); kare(1, ad); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); l.push(performance.now() - t); }
  kok.remove(ek); dur = false; return +l.sort((a, b) => a - b)[20].toFixed(2);
};
// Gemi tam tur dönerken parlak piksel sayısı (yön → [>170, >215]); guc: çapraz parıltı gücü
window.yonOlc = (guc, aci = 'oyun', adim = 16) => {
  dur = true; const eski = { ...durum }; durum.aci = aci; kameraSec(); const gl = o.R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, a = new Uint8Array(W * H * 4), c = []; kalipAyar.uCapraz.value = guc;
  for (let i = 0; i < adim; i++) { kok.rotation.y = i / adim * Math.PI * 2; kare(1, 'U'); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); let p = 0, q = 0; for (let k = 0; k < a.length; k += 4) { const l = Math.min(a[k], a[k + 1], a[k + 2]); if (l > 170) p++; if (l > 215) q++; } c.push([p, q]); }
  Object.assign(durum, eski); kameraSec(); dur = false; return c;
};
// Sekiz yönü yan yana çizer: üst sıra güç 0, alt sıra verilen güç
window.yonGoster = (guc, yonler = [0, 45, 90, 135], bakis = [0, 6, 0, 36]) => {
  dur = true; const W = kap.clientWidth, H = kap.clientHeight, w = W / yonler.length | 0, h = H >> 1; o.R.setSize(W, H); hedef.set(bakis[0], bakis[1], bakis[2]); gorus = bakis[3]; const d = KAMERA_YON;
  o.kameraTakip(hedef.x, hedef.z, gorus, 10); o.C.position.copy(hedef).addScaledVector(d, 520); o.C.lookAt(hedef); deniz.guncelle(1, o.C, 0, 0, 400, 600); o.R.setScissorTest(true); arma.grup.visible = false; asil.visible = false; gemiler.U.visible = true;
  yonler.forEach((y, i) => [0, guc].forEach((g, j) => { kalipAyar.uCapraz.value = g; kok.rotation.y = y * Math.PI / 180; o.C.top = gorus / 2; o.C.bottom = -gorus / 2; o.C.left = -gorus * w / h / 2; o.C.right = -o.C.left; o.C.updateProjectionMatrix(); o.R.shadowMap.needsUpdate = true; o.R.setViewport(i * w, j ? 0 : h, w, h); o.R.setScissor(i * w, j ? 0 : h, w, h); o.R.render(o.S, o.C); }));
};
// İp ölçümü: oyunun MSAA'sı ve uzak kamerasıyla eski (solda) / yeni (sağda) arma; gemi yarım piksel kayarken titreme
import('./render/inceIp.js').then(m => { window.ipAyar = m.inceIpAyar; });
window.ipOlc = (gor = 270, satir = 1440, ornek = 4, buyut = 0) => {
  dur = true; const gen = 480, yuk = 480, rt = new THREE.WebGLRenderTarget(gen, yuk, { samples: ornek }), g = gor * yuk / satir, C = new THREE.OrthographicCamera(-g / 2, g / 2, g / 2, -g / 2, 1, 2000), R = o.R, son = {}, gor2 = [];
  asil.visible = false; gemiler.U.visible = arma.grup.visible = true; R.setScissorTest(false);
  for (const acik of [0, 1]) { ipAyar.uAcik.value = acik; let once, t = 0, n = 0, ilk; for (let i = 0; i < 8; i++) { C.position.set(i * gor / satir * .37, 12, 0).addScaledVector(KAMERA_YON, 520); C.lookAt(C.position.clone().addScaledVector(KAMERA_YON, -520)); R.setRenderTarget(rt); R.shadowMap.needsUpdate = true; R.render(o.S, C); const a = new Uint8Array(gen * yuk * 4); R.readRenderTargetPixels(rt, 0, 0, gen, yuk, a); ilk ||= a; if (once) for (let k = 0; k < a.length; k += 4) { const d = Math.abs(a[k] - once[k]); t += d; if (d > 40) n++; } once = a; } son[acik ? 'yeni' : 'eski'] = [+(t / 7 / gen / yuk).toFixed(3), Math.round(n / 7)]; gor2.push(ilk); }
  let sure = [0, 0]; for (let k = 0; k < 30; k++) for (const acik of [0, 1]) { ipAyar.uAcik.value = acik; const p = new Uint8Array(4), s = performance.now(); for (let q = 0; q < 6; q++) R.render(o.S, C); R.readRenderTargetPixels(rt, 0, 0, 1, 1, p); sure[acik] += (performance.now() - s) / 180; }
  R.setRenderTarget(null); ipAyar.uAcik.value = 1; document.getElementById('ipT')?.remove(); const c = document.createElement('canvas'); c.id = 'ipT'; c.width = gen * 2; c.height = yuk; c.style.cssText = 'position:fixed;inset:0;margin:auto;width:1500px;height:750px;image-rendering:pixelated;z-index:99'; const x = c.getContext('2d');
  gor2.forEach((a, j) => { const im = new ImageData(gen, yuk); for (let y = 0; y < yuk; y++) im.data.set(a.subarray((yuk - 1 - y) * gen * 4, (yuk - y) * gen * 4), y * gen * 4); for (let k = 3; k < im.data.length; k += 4) im.data[k] = 255; const t = new OffscreenCanvas(gen, yuk); t.getContext('2d').putImageData(im, 0, 0); x.imageSmoothingEnabled = false; const b = buyut || 1, sw = gen / b; x.drawImage(t, (gen - sw) / 2, (yuk - sw) / 2, sw, sw, j * gen, 0, gen, yuk); });
  document.body.append(c); rt.dispose(); dur = false; return { son, ms: sure.map(v => +v.toFixed(3)) };
};
window.kok = kok; window.HAZIR = true;
