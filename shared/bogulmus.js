// Boğulmuş Filo baskını: ortak kural (sunucu ve çevrimdışı mod aynı sayacı ve hız eğrisini kullanır).
import { karada, limanda, limanYakinMi } from './sim.js';

export const BOGULMUS_BASKIN = {
  yalnizSn: 600,    // bu kadar süre hiç oyuncu görmeyen kaptanı avlar
  gorusM: 400,      // "oyuncu görme" mesafesi
  cikisSn: 6.20,    // 4 Boğulmuş geminin denizden fırladığı an (oyuncu hızı Boğulmuşlara eşitlenir)
  zincirSn: 15.30,  // 9.1 sn tam 360° sarmal kuşatma sonrası müzik kutusu geriliminde pranga atışı
  kilitSn: 17.90,   // müzik DROP patlaması: prangalar tam kilitlenir, oyuncu hızı 0 olur
  bitisSn: 42.80,   // tam kararma perdesi altında ölüm ekranı açılmadan doğrudan limanda doğar (kayıp yok)
  muzikOfset: 7.50  // soundtrack başlangıç kaydırması (51.31 -> 43.81 sn + soprano katedral yankı kuyruğu)
};

const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const qst = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };

// Baskındaki oyuncunun adım adım sindirilme eğrisi (sunucu ve istemci birebir aynı çarpanı uygular, Zero-GC):
// • 0.0 -> 6.2 sn (fırtına çöküşü): hız %100 -> %49 (~28.5 -> ~14.0 m/sn, gemiler çıktığı an Boğulmuşların -%20 hızına eşit!), dümen %100 -> %20
// • 6.2 -> 15.3 sn (9.1 sn tam 360° sarmal kuşatma): hız %49 -> %12 (~14.0 -> ~3.4 m/sn), dümen %20 -> %5
// • 15.3 -> 17.9 sn (prangalar saplanır): zincir yüküyle kalan hız yumuşakça 0'a erir (17.9 sn DROP anında tam 0!)
const _HAREKET = { hizC: 1, donusC: 1 };
export function bogulmusHareketCarpani(baskinT) {
  const t = Number(baskinT) || 0;
  if (t >= BOGULMUS_BASKIN.kilitSn) {
    _HAREKET.hizC = 0;
    _HAREKET.donusC = 0;
    return _HAREKET;
  }
  if (t < BOGULMUS_BASKIN.cikisSn) {
    const u = qst(0, BOGULMUS_BASKIN.cikisSn, t);
    _HAREKET.hizC = lerp(1.0, 0.49, u);
    _HAREKET.donusC = lerp(1.0, 0.20, u);
  } else if (t < BOGULMUS_BASKIN.zincirSn) {
    const u0 = clamp01((t - BOGULMUS_BASKIN.cikisSn) / (BOGULMUS_BASKIN.zincirSn - BOGULMUS_BASKIN.cikisSn));
    const u = st(0, 1, 1 - Math.pow(1 - u0, 2.2));
    _HAREKET.hizC = lerp(0.49, 0.12, u);
    _HAREKET.donusC = lerp(0.20, 0.05, u);
  } else {
    const u = qst(BOGULMUS_BASKIN.zincirSn, BOGULMUS_BASKIN.kilitSn, t);
    _HAREKET.hizC = lerp(0.12, 0.0, u);
    _HAREKET.donusC = lerp(0.05, 0.0, u);
  }
  return _HAREKET;
}

// Oyuncunun mevcut anlık hızıyla kilit anına (14.0 sn) kadar gideceği analitik fren süresi (durma noktasını sarmal merkezine oturtmak için)
const FREN_ADIM = 0.1;
const FREN_N = Math.round(BOGULMUS_BASKIN.kilitSn / FREN_ADIM);
const FREN_TAU = new Float32Array(FREN_N + 1);
{
  let alan = 0;
  for (let i = FREN_N - 1; i >= 0; i--) {
    const h0 = bogulmusHareketCarpani(i * FREN_ADIM).hizC;
    const h1 = bogulmusHareketCarpani((i + 1) * FREN_ADIM).hizC;
    alan += 0.5 * (h0 + h1) * FREN_ADIM;
    FREN_TAU[i] = h0 > 1e-4 ? alan / h0 : 0;
  }
}
export function bogulmusKalanSureEtkin(baskinT) {
  const t = Number(baskinT) || 0;
  if (t >= BOGULMUS_BASKIN.kilitSn) return 0;
  if (t <= 0) return FREN_TAU[0];
  const f = t / FREN_ADIM;
  const i = Math.min(FREN_N - 1, f | 0);
  return lerp(FREN_TAU[i], FREN_TAU[i + 1], f - i);
}

// Filo yaklaşık 110 m yarıçapta döner: açık denizde tetiklenir
export function baskinAlaniUygunMu(x, z) {
  if (limanda(x, z) || limanYakinMi(x, z) || karada(x, z, 60)) return false;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    if (karada(x + Math.cos(a) * 110, z + Math.sin(a) * 110, 12)) return false;
  }
  return true;
}

// s: gemi durumu (s.yalnizSn birikir). true dönerse baskın başlamalı.
export function yalnizlikAdim(s, dt, oyuncuGordu) {
  if (s.hp <= 0 || oyuncuGordu) { s.yalnizSn = 0; return false; }
  if (limanda(s.x, s.z)) return false; // limanda sayaç durur
  s.yalnizSn = (s.yalnizSn || 0) + dt;
  if (s.yalnizSn < BOGULMUS_BASKIN.yalnizSn || (s.kargoDolu || 0) > 0 || !baskinAlaniUygunMu(s.x, s.z)) return false;
  s.yalnizSn = 0;
  return true;
}
