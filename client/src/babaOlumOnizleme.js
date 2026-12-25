// Baba Ölüm önizleme sayfası: oyunun ışığı, denizi ve kamerasıyla. Oyun koduna dokunmaz.
import './render/renkYonetimi.js';
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { babaOlumGovde, BORDALAR } from './render/babaOlumGovde.js';
import { kalyonGovde, kalyonArma } from './render/kraliyetKalyonu.js';
import { babaOlumArma, YELKENLER } from './render/babaOlumArma.js';
import { PALETLER } from './render/babaOlumDoku.js';

const el = id => document.getElementById(id), kap = el('sahne'), qs = new URLSearchParams(location.search), V = (x, y, z) => new THREE.Vector3(x, y, z);
// ad, kamera yönü, hedef, ekranın gösterdiği yükseklik
const ACI = {
  oyun: ['Oyun kamerası', KAMERA_YON.clone(), V(0, 14, 0), 58],
  gercek: ['Oyundaki gerçek boy', KAMERA_YON.clone(), V(0, 8, 0), 270],
  yakin: ['Yakın', V(.45, .52, .73).normalize(), V(1, 11, 0), 40],
  yan: ['Yandan', V(0, .10, 1).normalize(), V(0, 17, 0), 50],
  ust: ['Üstten', V(0, 1, .02).normalize(), V(0, 4, 0), 30],
  on: ['Önden', V(1, .20, 0).normalize(), V(0, 17, 0), 50],
  bas: ['Baş figürü', V(.80, .42, .43).normalize(), V(9.6, 4.6, 0), 10],
  top: ['Toplar', V(.12, .34, .93).normalize(), V(.2, 3, 0), 12],
  kic: ['Kıç', V(-.82, .36, .44).normalize(), V(-9.5, 7, 0), 17]
};
const durum = { palet: PALETLER[qs.get('palet')] ? qs.get('palet') : 'hayalet', aci: qs.get('aci') || 'oyun', borda: BORDALAR[qs.get('borda')] ? qs.get('borda') : 'kanat', kiyas: false, yelken: YELKENLER[qs.get('yelken')] ? qs.get('yelken') : 'kan', mod: qs.get('mod') || 'tam', don: false };
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight }), deniz = denizKur(o.S);
const kok = new THREE.Group(); kok.scale.setScalar(1.22); o.S.add(kok);
const depo = {};
const al = () => {
  const ad = durum.palet + '|' + durum.borda + '|' + durum.yelken ;
  if (!depo[ad]) { const g = babaOlumGovde(durum.palet, durum.borda), a = babaOlumArma(g.olcu, durum.palet, durum.yelken), k = new THREE.Group(); k.add(g.grup, a.grup); kok.add(k); depo[ad] = { kok: k, govde: g.grup, arma: a }; }
  for (const [id, d] of Object.entries(depo)) d.kok.visible = id === ad; return depo[ad];
};
let paladin = null; // Paladin ile kıyas: yelkenli / yalnız gövde
const kiyasla = () => { if (!durum.kiyas) { if (paladin) paladin.kok.visible = false; return; } if (!paladin) { const k = new THREE.Group(), a = kalyonArma().grup; k.add(kalyonGovde(), a); k.position.z = -26; kok.add(k); paladin = { kok: k, arma: a }; } paladin.kok.visible = true; paladin.arma.visible = durum.mod === 'tam'; };

let azimut, egim, gorus; const hedef = V(0, 0, 0);
function kameraSec() { const [, d, h, g] = ACI[durum.aci]; azimut = Math.atan2(d.x, d.z); egim = Math.asin(d.y); gorus = g; hedef.copy(h).multiplyScalar(1.22); kok.rotation.y = 0; }
let tut = null;
kap.addEventListener('pointerdown', e => { tut = [e.clientX, e.clientY]; });
addEventListener('pointerup', () => { tut = null; });
addEventListener('pointermove', e => { if (!tut) return; azimut -= (e.clientX - tut[0]) * .0075; egim = Math.max(.02, Math.min(1.55, egim + (e.clientY - tut[1]) * .006)); tut = [e.clientX, e.clientY]; });
kap.addEventListener('wheel', e => { e.preventDefault(); gorus = Math.max(4, Math.min(300, gorus * (e.deltaY > 0 ? 1.09 : .92))); }, { passive: false });

const ucgen = g => { let n = 0; g.traverse(m => { if (m.isMesh) n += (m.geometry.index?.count || m.geometry.attributes.position.count) / 3; }); return Math.round(n); };
const dugme = (id, liste, sec, bas) => el(id).replaceChildren(...liste.map(([v, ad]) => { const b = document.createElement('button'); b.textContent = ad; b.setAttribute('aria-pressed', sec(v)); b.onclick = () => { bas(v); ui(); }; return b; }));
function ui() {
  dugme('palet', Object.entries(PALETLER).map(([k, p], i) => [k, `${'ABC'[i]} · ${p.ad}`]), v => durum.palet === v, v => { durum.palet = v; });
  dugme('aci', Object.entries(ACI).map(([k, a]) => [k, a[0]]), v => durum.aci === v, v => { durum.aci = v; kameraSec(); });
  dugme('yelken', Object.entries(YELKENLER).map(([k, ad], i) => [k, `Yelken ${i + 1} · ${ad}`]), v => durum.yelken === v, v => { durum.yelken = v; durum.mod = 'tam'; durum.kiyas = false; });
  dugme('borda', Object.entries(BORDALAR).map(([k, ad], i) => [k, `Borda ${i + 1} · ${ad}`]), v => durum.borda === v, v => { durum.borda = v; });
  dugme('mod', [['tam', 'Yelkenli'], ['govde', 'Yalnız gövde'], ['don', 'Döndür'], ['kiyas', 'Paladin ile kıyas']], v => v === 'don' ? durum.don : v === 'kiyas' ? durum.kiyas : durum.mod === v, v => { if (v === 'don') durum.don = !durum.don; else if (v === 'kiyas') { durum.kiyas = !durum.kiyas; if (durum.kiyas) { durum.aci = 'yakin'; kameraSec(); hedef.set(0, 14, -16); gorus = 66; azimut = .45; egim = .72; } else kameraSec(); } else { durum.mod = v; } });
  const a = al(); el('bilgi').textContent = `Üçgen: gövde ${ucgen(a.govde).toLocaleString('tr')} + arma ${ucgen(a.arma.grup).toLocaleString('tr')} = ${ucgen(a.kok).toLocaleString('tr')} (sınır 60.000) · sürükle: çevir · tekerlek: yaklaş`;
}
function kare(T) {
  const W = kap.clientWidth, H = kap.clientHeight; if (!W || !H) return;
  const a = al(); kiyasla(); a.arma.grup.visible = durum.mod === 'tam'; a.arma.dalga(T);
  o.R.setSize(W, H); o.kameraTakip(hedef.x, hedef.z, gorus, 10);
  o.C.position.copy(hedef).addScaledVector(V(Math.sin(azimut) * Math.cos(egim), Math.sin(egim), Math.cos(azimut) * Math.cos(egim)), 520); o.C.lookAt(hedef);
  const G = gorus * Math.max(1, 1.2 * H / W); o.C.top = G / 2; o.C.bottom = -G / 2; o.C.left = -G * W / H / 2; o.C.right = G * W / H / 2; o.C.updateProjectionMatrix();
  deniz.guncelle(T, o.C, hedef.x, hedef.z, 400, 600); o.R.setRenderTarget(null); o.R.shadowMap.needsUpdate = true; o.R.render(o.S, o.C);
}
kameraSec(); ui();
let son = 0;
requestAnimationFrame(function f(t) { if (durum.don) kok.rotation.y += Math.min(.05, (t - son) / 1000) * .5; son = t; if (!window.anDur) kare(t / 1000); requestAnimationFrame(f); });
// geliştirme: tek kare çiz ve açı seç
window.sec = (aci, palet, don = 0, mod, borda, kiyas, yelken) => { if (yelken) durum.yelken = yelken; if (aci) { durum.aci = aci; kameraSec(); } if (palet) durum.palet = palet; if (mod) durum.mod = mod; if (borda) durum.borda = borda; durum.kiyas = !!kiyas; ui(); kok.rotation.y = don; kare(2); };
window.bak = (x, y, z, g, az, eg) => { hedef.set(x, y, z).multiplyScalar(1.22); gorus = g; azimut = az; egim = eg; kare(2); };
window.HAZIR = true;
