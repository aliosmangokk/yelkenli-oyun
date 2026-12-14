// Gemi hasar görünümü önizlemesi (yalnız geliştirme): gerçek sahne, deniz, gemi ve efekt modülleriyle
// render/hasarGorunum.js katmanını dener. Oyun koduna dokunmaz.
import { yeniGemi } from '../../shared/sim.js';
import { AILE_BY_ID } from '../../shared/aileler.js';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiPoz, yelkenGorselleriHazir } from './render/gemi.js';
import { aileNpcGemisi, aileYelkenleriniTazele } from './render/yaratiklar.js';
import { efektlerKur } from './render/efektler.js';
import { hasarKur, HASAR_STILLERI } from './render/hasarGorunum.js';
import { kritikV41Kur } from './render/kritikV41.js';
import { sesKur } from './ses.js';

const el = id => document.getElementById(id);
const R = Math.random;

const gemiler = Object.values(AILE_BY_ID).flatMap(a => a.kademeler.map(k => ({
  ad: `${a.kisaAd} · ${k.ad} (${k.tip})`, k, yap: () => aileNpcGemisi(null, a.id, k.kademe, k.olcek)
})));
el('gemi').innerHTML = gemiler.map((g, i) => `<option value="${i}">${g.ad}</option>`).join('');
el('stil').innerHTML = Object.entries(HASAR_STILLERI).map(([k, s]) => `<option value="${k}">${s.ad}</option>`).join('');

const ust = el('ust'), kap = el('sahne');
const yerlesim = () => { kap.style.top = ust.offsetHeight + 'px'; };
yerlesim(); addEventListener('resize', yerlesim);
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = denizKur(o.S), fx = efektlerKur(o.S), ses = sesKur();
const v41 = kritikV41Kur({ S: o.S, C: o.C, fx, ses });
v41.isikHazirla(true);

let mesh = null, s = null, h = null, T = 0, kare = 0, agSayi = 0, savas = false, savasT = 0, parca = null, patladi = false, batisT = 0;
const izler = []; // dünya değil gemi yerelinde tutulmaz: izEkle çağrıları yeniden kurulumda tekrarlanır

function agSay(k) { let n = 0; k.traverse(x => { if (x.isMesh) n++; }); return n; }
function hasarYenidenKur() {
  if (h) { h.kaldir(); h = null; }
  if (el('kapali').checked) return;
  h = hasarKur(mesh, 41.7);
  h.stil(el('stil').value);
  h.ayarla(1 - s.hp / s.maxHp);
  for (const iz of izler) h.izEkle(mesh.localToWorld(iz.clone()));
}
function gemiKur() {
  if (h) { h.kaldir(); h = null; }
  if (parca) { parca.temizle(); parca = null; }
  patladi = false; batisT = 0;
  if (mesh) o.S.remove(mesh);
  const g = gemiler[+el('gemi').value];
  mesh = g.yap(); o.S.add(mesh);
  s = yeniGemi({ maxHp: g.k.maxHp, gemiOlcek: g.k.olcek, tip: g.k.tip, v: 1.2 });
  s.h = R() * 6.283;
  izler.length = 0; savas = false;
  el('can').value = 100; canYaz();
  agSayi = agSay(mesh);
  hasarYenidenKur();
}
function canYaz() { el('canDeger').textContent = `%${Math.round(s.hp / s.maxHp * 100)}`; }
function canAyarla(yuzde) {
  s.hp = Math.max(0, s.maxHp * yuzde / 100);
  el('can').value = Math.round(yuzde); canYaz();
  h?.ayarla(1 - s.hp / s.maxHp);
}
function gulleAt() {
  if (!h && !el('kapali').checked) return;
  const yan = R() < .5 ? -1 : 1;
  const p = h ? h.rastgeleIsabet(yan) : mesh.localToWorld(mesh.position.clone().set((R() - .5) * 8, 1.5, yan * 1.6));
  fx.patlama(p, T, 1.2); fx.parla(mesh, .08);
  ses.isabet?.(.8);
  izler.push(mesh.worldToLocal(p.clone()));
  if (izler.length > 10) izler.shift();
  h?.izEkle(p);
  canAyarla(Math.max(0, s.hp / s.maxHp * 100 - (7 + R() * 6)));
}

function kritikFlas(uzun) {
  const f = el('kritik-flas');
  f.classList.remove('vur', 'uzun'); void f.offsetWidth; f.classList.add(uzun ? 'uzun' : 'vur');
}
// Oyundaki npcKritikBatmaOynat ile aynı akış + V4.1 katmanları; parçalar hasarlı görünümüyle ayrılır
function patlat() {
  if (patladi) gemiKur();
  patladi = true; savas = false;
  const m = s.tip === 'boss' ? 1.45 : s.tip === 'buyuk' ? 1.22 : 1;
  const iri = s.tip === 'boss' || s.tip === 'buyuk';
  fx.kritikBatma(mesh, T, m, {
    dogalSu: true,
    onTak(idx, b, perde) { ses.barutTak(b * .88, perde, 1); o.sarsit((.34 + idx * .14), .15); if (idx === 0 || idx === 3) kritikFlas(false); v41.tak(mesh, idx); },
    onCizirti(sure, sid) { ses.barutCizirti(sure, .98, sid * 1.22); },
    onFinal() {
      ses.ambarPatlama(1, iri); ses.batma(.68); kritikFlas(true); o.sarsit(iri ? 1.4 : 1.2, .46);
      canAyarla(0); s.dead = 0;
      parca = v41.final(mesh, m, { g: 1, benimVurus: true, parcaHazir: (g, pv) => h?.parcaBagla(g, pv) });
    },
    onArtci(b, perde) { ses.barutTak(b * .72, perde, .82); o.sarsit(.35, .14); v41.artci(mesh); }
  });
}
el('patlat').onclick = patlat;
el('gemi').onchange = gemiKur;
el('stil').onchange = () => h?.stil(el('stil').value);
el('can').oninput = () => canAyarla(+el('can').value);
el('gulle').onclick = gulleAt;
el('savas').onclick = () => { if (s.hp <= 0 || patladi) gemiKur(); savas = true; savasT = 0; };
el('sifirla').onclick = gemiKur;
el('kapali').onchange = hasarYenidenKur;
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); gulleAt(); } else if (e.code === 'KeyP') patlat(); });
yelkenGorselleriHazir(aileYelkenleriniTazele);
gemiKur();
window.__h = () => h; window.__patlat = patlat; window.__parca = () => parca; window.__can = canAyarla; window.__gulle = gulleAt; window.__mesh = () => mesh;

let son = performance.now(), durdur = false;
function adim(gdt, cizilsin = true) {
  T += gdt; kare++;
  const dt = gdt * v41.guncelle(gdt, T); // sinematik an: efektler kısa ağır çekim
  // GLB gövde sonradan yüklenir: ağ sayısı değişince hasar katmanı yeniden kurulur
  const n = agSay(mesh); if (n !== agSayi) { agSayi = n; hasarYenidenKur(); }
  if (savas && !patladi && s.hp > 0 && (savasT -= dt) <= 0) { savasT = .55; gulleAt(); if (s.hp <= 0) savas = false; }
  if (!patladi || !parca) {
    if (!patladi) { s.h += .03 * dt; s.x += Math.cos(s.h) * s.v * dt; s.z += -Math.sin(s.h) * s.v * dt; }
    else { s.dead += dt; batisT += dt; }
    if (batisT < 6) {
      const eh = gemiPoz(mesh, s, T, false, dt);
      if (!patladi) fx.gemiSuIzi(s, eh, T, kare, false, dt, mesh.userData.boyC || 1);
    }
  } else if (parca.bitti) parca = null;
  if (!patladi) fx.yangin(mesh, (s.hp / s.maxHp) * 100, dt); // oyunda zaten olan %60 altı yangın/duman
  h?.guncelle(T);
  o.kameraTakip(mesh.position.x, mesh.position.z, +el('kamera').value, dt);
  fx.guncelle(dt, T, null);
  deniz.guncelle(T, o.C, mesh.position.x, mesh.position.z, 400, 600);
  if (cizilsin) o.ciz();
}
window.__durdur = v => { durdur = !!v; };
window.__ileri = sn => { for (let i = 0, n = Math.round(sn * 60); i < n; i++) adim(1 / 60, i === n - 1); };
requestAnimationFrame(function don(tms) {
  const dt = Math.min(.05, Math.max(0, (tms - son) / 1000)); son = tms;
  if (!durdur) adim(dt);
  requestAnimationFrame(don);
});
