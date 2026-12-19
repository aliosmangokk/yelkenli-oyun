// Shark gemilerinin oyuna takılan parçaları: gövdeye kıç/süs/bordo topları, armaya sabit Shark yelkeni.
// gemi.js her gemi kurulduğunda (kendi gemin, uzak kaptan, market portresi) aynı iki adımı çağırır; görünüm her yerde birdir.
import { kopekKicTak, kopekNamlular } from './kopekKic.js';
import { kopekKicTak as kicV2, kopekNamlular as namlularV2 } from './kopekKicV2.js';
import { avciYelkenTak, avciMalzemeHazirla, avciDokuDinle } from './kopekAvciYelken.js';
import { sharkTonMalzeme } from './sharkTon.js';
import { derinYelkenKur, derinDokuDinle } from './kopekDerinYelken.js';

const ORAN = .9; // gövde uzayı (27 m) → gemi uzayı

// M: gemi.js'in ortak malzemeleri; dokuHazir: kumaş resmi inince portre/market tazelensin
export function sharkHazirla(M, dokuHazir) {
  avciMalzemeHazirla(M);
  let z = 0;
  const haber = () => { clearTimeout(z); z = setTimeout(dokuHazir, 250); };
  avciDokuDinle(haber); derinDokuDinle(haber);
}
// sar: GLB sarmalayıcısı (gövde değişince onunla birlikte gider). Dönen: top ağızları
export function sharkGovdeTak(sar, surum, ton, boyut = 1) {
  const v2 = surum === 'v2', g = (v2 ? kicV2 : kopekKicTak)({ govde: sar }, ORAN * boyut);
  g.traverse(o => {
    if (!o.isMesh) return;
    o.userData.glbPaylasimli = true;
    if (ton && o.material.isMeshStandardMaterial) o.material = sharkTonMalzeme(o.material, ton, '(12.6 - position.x) / 24.', 'vTemiz');
  });
  return (v2 ? namlularV2 : kopekNamlular)(ORAN * boyut);
}
export const sharkGovdeTonu = (mat, ton) => sharkTonMalzeme(mat, ton, '(position.z + .43) / .93');
export function sharkYelkenTak(gemi, y) {
  if (y.derin) derinYelkenKur(gemi, ORAN);
  else avciYelkenTak(gemi, y.desen, !!y.yalnizAna);
}
