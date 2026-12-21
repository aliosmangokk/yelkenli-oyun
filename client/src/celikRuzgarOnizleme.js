// Yacumama önizleme sayfası: oyunun ışığı, denizi ve kamerasıyla. Oyun koduna dokunmaz.
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { yacumamaAni } from './yacumamaAni.js';
import { ruzgarGovde, ruzgarArma, RUZGAR_BITISLER, RUZGAR_YELKENLER } from './render/celikRuzgar.js';

const el = id => document.getElementById(id), kap = el('sahne'), qs = new URLSearchParams(location.search), V = (x, y, z) => new THREE.Vector3(x, y, z);
const ACI = {
  oyun: ['Oyun kamerası', KAMERA_YON.clone(), V(1, 12.5, 0), 62],
  yakin: ['Yakın', V(.42, .5, .76).normalize(), V(1, 5, 0), 30],
  yan: ['Yandan', V(0, .13, 1).normalize(), V(1.5, 16, 0), 48],
  ust: ['Üstten', V(0, 1, .02).normalize(), V(1.5, 4, 0), 26],
  on: ['Tam önden', V(1, .16, 0).normalize(), V(0, 16.5, 0), 47],
  pruva: ['Pruva', V(.75, .35, .56).normalize(), V(12.6, 5.6, 0), 17],
  top: ['Toplar', V(.1, .3, .95).normalize(), V(0, 3.4, 0), 12],
  kic: ['Kıç', V(-.7, .4, .6).normalize(), V(-10, 4.8, 0), 13]
};
const durum = { bitis: qs.get('bitis') || 'kizil', yelken: qs.get('yelken') ?? 'yesim', aci: qs.get('aci') || 'oyun', mod: qs.get('mod') || 'tam', kars: qs.get('kars') || 'yok', don: false };
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight }), deniz = denizKur(o.S);
const kok = new THREE.Group(); kok.scale.setScalar(1.22); o.S.add(kok);
const depo = {};
const kimlik = () => durum.yelken ? durum.bitis + ':' + durum.yelken : durum.bitis;
const al = (b = kimlik()) => { if (!depo[b]) { const a = ruzgarArma(b), g = ruzgarGovde(b), k = new THREE.Group(); k.add(g, a.grup); kok.add(k); depo[b] = { kok: k, govde: g, arma: a }; } return depo[b]; };
let paladin = null;
async function paladinAl() { if (paladin) return; const m = await import('./render/kraliyetKalyonu.js'), a = m.kalyonArma(), g = m.kalyonGovde('kraliyet:tam'), k = new THREE.Group(); k.add(g, a.grup); kok.add(k); paladin = { kok: k, govde: g, arma: a }; ui(); }

let azimut, egim, gorus; const hedef = V(0, 0, 0);
function kameraSec() { const [, d, h, g] = ACI[durum.aci]; azimut = Math.atan2(d.x, d.z); egim = Math.asin(d.y); gorus = g; hedef.copy(h); kok.rotation.y = 0; }
window.bak = (x, y, z, g, az, eg) => { hedef.set(x, y, z); gorus = g; azimut = az; egim = eg; };
let tut = null;
kap.addEventListener('pointerdown', e => { tut = [e.clientX, e.clientY]; });
addEventListener('pointerup', () => { tut = null; });
addEventListener('pointermove', e => { if (!tut) return; azimut -= (e.clientX - tut[0]) * .0075; egim = Math.max(.02, Math.min(1.55, egim + (e.clientY - tut[1]) * .006)); tut = [e.clientX, e.clientY]; });
kap.addEventListener('wheel', e => { e.preventDefault(); gorus = Math.max(4, Math.min(200, gorus * (e.deltaY > 0 ? 1.09 : .92))); }, { passive: false });

// Binme anı: oyun kamerasında oynar; oyunda da aynı açıdan görünecek
let an = null, sesCtx = null;
function anBaslat(sessiz) { an?.kapat(); durum.aci = 'oyun'; durum.kars = 'yok'; durum.mod = 'tam'; durum.don = false; kameraSec(); const g = al(); let ses = null; if (sessiz !== true) { sesCtx ||= new AudioContext(); sesCtx.resume(); ses = { ctx: sesCtx, cikis: sesCtx.destination }; } an = yacumamaAni({ kap, gemi: g.kok, govde: g.govde, ses, bitti: () => { kameraSec(); ui(); } }); }
const anKare = dt => { if (!an?.acik) return; const k = an.guncelle(dt); if (an.acik) { gorus = 62 - 15 * k; hedef.set(1 + 3 * k, 12.5 - 2.5 * k, 0); } };
window.anBaslat = anBaslat; window.anKare = anKare;

const ucgen = g => { let n = 0; g.traverse(m => { if (m.isMesh) n += (m.geometry.index?.count || m.geometry.attributes.position.count) / 3; }); return Math.round(n); };
const dugme = (id, liste, sec, bas) => el(id).replaceChildren(...liste.map(([v, ad]) => { const b = document.createElement('button'); b.textContent = ad; b.setAttribute('aria-pressed', sec(v)); b.onclick = () => { bas(v); ui(); }; return b; }));
function ui() {
  dugme('bitis', Object.entries(RUZGAR_BITISLER).map(([k, b]) => [k, b.ad]), v => durum.bitis === v, v => { durum.bitis = v; });
  dugme('yelken', [...Object.entries(RUZGAR_YELKENLER).map(([k, y], i) => [k, `${i + 1} · ${y.ad}`]), ['', 'Eski yelken']], v => durum.yelken === v, v => { durum.yelken = v; });
  dugme('aci', Object.entries(ACI).map(([k, a]) => [k, a[0]]), v => durum.aci === v, v => { durum.aci = v; kameraSec(); });
  dugme('mod', [['tam', 'Yelkenli'], ['govde', 'Yalnız gövde'], ['don', 'Döndür']], v => v === 'don' ? durum.don : durum.mod === v, v => { v === 'don' ? durum.don = !durum.don : durum.mod = v; });
  dugme('kars', [['paladin', 'Paladin ile yan yana']], v => durum.kars === v, v => { durum.kars = durum.kars === v ? 'yok' : v; if (durum.kars === 'paladin') paladinAl(); });
  dugme('an', [['an', '▶ Gemiye binme anı']], () => !!an?.acik, anBaslat);
  const iki = durum.kars === 'paladin'; el('sag').hidden = !iki; el('sag').style.display = iki ? '' : 'none';
  el('sol').textContent = (iki ? 'Paladin' : `Yacumama · ${RUZGAR_YELKENLER[durum.yelken]?.ad || 'Eski yelken'}`); el('sag').textContent = 'Yacumama';
}
function ciz(g, x, w, W, H) {
  for (const k of [...Object.values(depo), paladin]) if (k) k.kok.visible = k === g;
  g.arma.grup.visible = durum.mod === 'tam';
  const G = gorus * Math.max(1, 1.25 * H / w); // dar pencerede de geminin tamamı görünür
  o.C.top = G / 2; o.C.bottom = -G / 2; o.C.left = -G * w / H / 2; o.C.right = G * w / H / 2; o.C.updateProjectionMatrix();
  o.R.shadowMap.needsUpdate = true; o.R.setViewport(x, 0, w, H); o.R.setScissor(x, 0, w, H); o.R.render(o.S, o.C);
}
function kare(T, tek) {
  const W = kap.clientWidth, H = kap.clientHeight; if (!W || !H) return;
  o.R.setSize(W, H); o.kameraTakip(hedef.x, hedef.z, gorus, 10);
  o.C.position.copy(hedef).addScaledVector(V(Math.sin(azimut) * Math.cos(egim), Math.sin(egim), Math.cos(azimut) * Math.cos(egim)), 520); o.C.lookAt(hedef);
  deniz.guncelle(T, o.C, hedef.x, hedef.z, 400, 600); o.R.setRenderTarget(null); o.R.setScissorTest(true);
  const g = tek || al(); if (!tek && durum.kars === 'paladin' && paladin) { const h = W >> 1; ciz(paladin, 0, h, W, H); ciz(g, h, W - h, W, H); } else ciz(g, 0, W, W, H);
}
kameraSec(); al(); if (durum.kars === 'paladin') paladinAl(); ui();
let dur = false, son = 0;
requestAnimationFrame(function f(t) { if (!dur) { if (!window.anDur) anKare(Math.min(.05, (t - son) / 1000)); if (durum.don) kok.rotation.y += Math.min(.05, (t - son) / 1000) * .5; const a = al().arma; if (a.bayrakG && a.dalga) a.dalga(a.bayrakG, t / 1000); kare(t / 1000); } son = t; requestAnimationFrame(f); });

// ---- Ölçümler (yalnız geliştirme) ----
// Simetri: her köşenin karşı bordada eşi var mı? (yelken ve flama rüzgârla şiştiği için yalnız gövde)
window.simetriOlc = () => { let n = 0, eksik = 0; const c = {}; al().govde.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position, s = new Map(), h = (x, y, z) => [x, y, z].map(v => Math.round(v * 200)); for (let i = 0; i < p.count; i++) s.set(h(p.getX(i), p.getY(i), p.getZ(i)).join(), 1); let e = 0; for (let i = 0; i < p.count; i++) { const [a, b, d] = h(p.getX(i), p.getY(i), -p.getZ(i)); let v = false; for (let q = -1; q < 2 && !v; q++) for (let w = -1; w < 2 && !v; w++) for (let r = -1; r < 2 && !v; r++) v = s.has([a + q, b + w, d + r].join()); if (!v) e++; } c[m.name] = [e, p.count]; n += p.count; eksik += e; }); return { eksik, n, c }; };
const oku = () => { const gl = o.R.getContext(), a = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4); gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
window.yonOlc = async (adim = 8) => { await paladinAl(); dur = true; const c = []; for (let i = 0; i < adim; i++) { kok.rotation.y = i / adim * Math.PI * 2; c.push([paladin, al()].map(g => { kare(1, g); const a = oku(); let p = 0, q = 0; for (let k = 0; k < a.length; k += 4) { const l = Math.min(a[k], a[k + 1], a[k + 2]); if (l > 170) p++; if (l > 215) q++; } return [p, q]; })); } kok.rotation.y = 0; dur = false; return c; };
window.titremeOlc = async () => { await paladinAl(); dur = true; const x0 = hedef.x, H = kap.clientHeight, c = {}; for (const [ad, g] of [['paladin', paladin], ['ruzgar', al()]]) { let once, t = 0, n = 0; for (let i = 0; i < 6; i++) { hedef.x = x0 + i * gorus / H * .5; kare(1, g); const a = oku(); if (once) for (let k = 0; k < a.length; k += 4) { const d = Math.abs(a[k] - once[k]); t += d; if (d > 60) n++; } once = a; } c[ad] = [+(t / (once.length / 4 * 5)).toFixed(3), Math.round(n / 5)]; } hedef.x = x0; dur = false; return c; };
window.sureOlc = async () => { await paladinAl(); dur = true; const c = { paladin: [], ruzgar: [] }, gl = o.R.getContext(), px = new Uint8Array(4), ekler = {}; for (const [ad, g] of [['paladin', paladin], ['ruzgar', al()]]) { const e = new THREE.Group(); for (let i = 0; i < 29; i++) { const k = g.kok.clone(); k.visible = true; k.position.set((i % 6) * 6 - 15, 0, Math.floor(i / 6) * 6 - 12); e.add(k); } e.visible = false; kok.add(e); ekler[ad] = e; }
  for (let i = 0; i < 40; i++) for (const [ad, g] of [['paladin', paladin], ['ruzgar', al()]]) { for (const k in ekler) ekler[k].visible = k === ad; const t = performance.now(); kare(1, g); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); c[ad].push(performance.now() - t); }
  for (const k in ekler) kok.remove(ekler[k]); dur = false; for (const k in c) c[k] = +c[k].sort((a, b) => a - b)[20].toFixed(2); return c; };
window.ucgenOlc = async () => { await paladinAl(); const s = g => ({ govde: ucgen(g.govde), arma: ucgen(g.arma.grup), parca: (() => { let n = 0; g.kok.traverse(m => { if (m.isMesh) n++; }); return n; })() }); return { paladin: s(paladin), ruzgar: s(al()) }; };
window.durum = durum; window.kok = kok; window.HAZIR = true;
