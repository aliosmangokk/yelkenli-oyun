// Kritik Son Vuruş patlama önizlemesi (yalnız geliştirme).
// Oyunun gerçek sahne, deniz, gemi, parçacık ve ses modülleriyle mevcut fx.kritikBatma'yı oynatır;
// V4.1 katmanları oyunla aynı modülden (render/kritikV41.js) gelir; kutularla tek tek açılıp kapatılabilir.
import { yeniGemi } from '../../shared/sim.js';
import { AILE_BY_ID } from '../../shared/aileler.js';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiPoz, yelkenGorselleriHazir } from './render/gemi.js';
import { aileNpcGemisi, aileYelkenleriniTazele } from './render/yaratiklar.js';
import { efektlerKur } from './render/efektler.js';
import { kritikV41Kur } from './render/kritikV41.js';
import { sesKur } from './ses.js';

const el = id => document.getElementById(id);
const R = Math.random;

// ---- Gemi listesi ----
const gemiler = Object.values(AILE_BY_ID).flatMap(a => a.kademeler.map(k => ({
  ad: `${a.kisaAd} · ${k.ad} (${k.tip})`, k, yap: () => aileNpcGemisi(null, a.id, k.kademe, k.olcek)
})));
el('gemi').innerHTML = gemiler.map((g, i) => `<option value="${i}">${g.ad}</option>`).join('');

// ---- Sahne ----
const ust = el('ust'), kap = el('sahne');
const yerlesim = () => { kap.style.top = ust.offsetHeight + 'px'; };
yerlesim(); addEventListener('resize', yerlesim);
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = denizKur(o.S), fx = efektlerKur(o.S), ses = sesKur();

const v41 = kritikV41Kur({ S: o.S, C: o.C, fx, ses });
v41.isikHazirla(true);

// ---- Durum ----
let mesh = null, s = null, gemi = null, T = 0, kare = 0, parca = null;
let patladi = false, finalOldu = false, batisT = 0, vurucu = null;
const acik = n => document.querySelector(`input[data-o="${n}"]`).checked;

function gemiKur() {
  if (mesh) o.S.remove(mesh);
  if (parca) { parca.temizle(); parca = null; }
  gemi = gemiler[+el('gemi').value];
  mesh = gemi.yap(); o.S.add(mesh);
  s = yeniGemi({ maxHp: gemi.k.maxHp, gemiOlcek: gemi.k.olcek, tip: gemi.k.tip, v: 2.2 });
  s.h = R() * 6.283;
  patladi = false; finalOldu = false; batisT = 0;
}

function kritikFlas(uzun) {
  const f = el('kritik-flas');
  f.classList.remove('vur', 'uzun'); void f.offsetWidth; f.classList.add(uzun ? 'uzun' : 'vur');
}

// ---- Patlat: oyundaki npcKritikBatmaOynat ile aynı akış (benimVurus = true) + V4.1 katmanları (render/kritikV41.js) ----
function patlat() {
  if (!s || patladi) { gemiKur(); }
  patladi = true;
  const m = s.tip === 'boss' ? 1.45 : s.tip === 'buyuk' ? 1.22 : 1;
  const bossMu = s.tip === 'boss', buyukMu = s.tip === 'buyuk';
  const sec = { sinematik: acik(1), isik: acik(2), deniz: acik(3), kor: acik(4), leke: acik(5), parcala: acik(6) };
  fx.kritikBatma(mesh, T, m, {
    dogalSu: sec.deniz,
    onTak(idx, b, perde) {
      ses.barutTak(b * .88, perde, 1);
      o.sarsit((.34 + idx * .14) * (bossMu ? 1.25 : 1), .15);
      if (idx === 0 || idx === 3) kritikFlas(false);
      v41.tak(mesh, idx, sec);
    },
    onCizirti(sure, sid) { ses.barutCizirti(sure, .98, sid * 1.22); },
    onFinal() {
      ses.ambarPatlama(1, bossMu || buyukMu);
      ses.batma(.68);
      kritikFlas(true);
      o.sarsit(bossMu ? 1.72 : buyukMu ? 1.4 : 1.2, bossMu ? .62 : .46);
      finalOldu = true; s.hp = 0; s.dead = 0;
      const va = R() * 6.283; // önizleme: oyuncu gemiye rastgele bir yönden 40 m öteden ateş etmiş sayılır
      vurucu = { x: mesh.position.x + Math.cos(va) * 40, z: mesh.position.z + Math.sin(va) * 40 };
      parca = v41.final(mesh, m, { g: 1, benimVurus: true, sec, tur: el('tur').value || null, vurucu });
    },
    onArtci(b, perde) {
      ses.barutTak(b * .72, perde, .82);
      o.sarsit(.35, .14);
      v41.artci(mesh, sec);
    }
  });
}

// ---- Döngü ----
gemiKur();
yelkenGorselleriHazir(aileYelkenleriniTazele);
el('gemi').onchange = gemiKur;
el('patlat').onclick = patlat;
el('mevcut').onclick = () => document.querySelectorAll('input[data-o]').forEach(c => { c.checked = false; });
el('hepsi').onclick = () => document.querySelectorAll('input[data-o]').forEach(c => { c.checked = true; });
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); patlat(); } });
window.__patlat = patlat;
window.__mesh = () => mesh;
window.__parca = () => parca;
window.__vurucu = () => vurucu;
window.__oneriler = (...n) => document.querySelectorAll('input[data-o]').forEach(c => { c.checked = n.includes(+c.dataset.o); });

let son = performance.now(), durdur = false;
function adim(gercekDt, cizilsin = true) {
  const zd = gercekDt * +el('zaman').value;
  T += zd; kare++;
  const dt = zd * v41.guncelle(zd, T); // sinematik an: yalnız efektler ve batan gemi yavaşlar

  if (!finalOldu) { s.h += .04 * dt; s.x += Math.cos(s.h) * s.v * dt; s.z += -Math.sin(s.h) * s.v * dt; }
  else { s.dead += dt; batisT += dt; }
  if (parca) { if (parca.bitti) parca = null; }
  else if (batisT < 6) {
    const eh = gemiPoz(mesh, s, T, false, dt);
    if (!finalOldu) fx.gemiSuIzi(s, eh, T, kare, false, dt, mesh.userData.boyC || 1);
  } else if (mesh.visible) mesh.visible = false;
  if (batisT > 6.5 && el('oto').checked) patlat();

  const kx = mesh.position.x, kz = mesh.position.z;
  o.kameraTakip(kx, kz, 64, gercekDt);
  fx.guncelle(dt, T, null);
  deniz.guncelle(T, o.C, kx, kz, 400, 600);
  if (cizilsin) o.ciz();
}
// Geliştirme: kare kare ilerletme (yavaş tarayıcıda anları yakalamak için)
window.__durdur = v => { durdur = !!v; };
window.__ileri = sn => { for (let i = 0, n = Math.round(sn * 60); i < n; i++) adim(1 / 60, i === n - 1); };
requestAnimationFrame(function don(tms) {
  const gercekDt = Math.min(.05, Math.max(0, (tms - son) / 1000)); son = tms;
  if (!durdur) adim(gercekDt);
  requestAnimationFrame(don);
});
