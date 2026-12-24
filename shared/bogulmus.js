// Boğulmuş Filo baskını: ortak kural (sunucu ve çevrimdışı mod aynı sayacı kullanır).
import { karada, limanda, limanYakinMi } from './sim.js';

export const BOGULMUS_BASKIN = {
  yalnizSn: 600, // bu kadar süre hiç oyuncu görmeyen kaptanı avlar
  gorusM: 400,   // "oyuncu görme" mesafesi
  kilitSn: 25.4, // prangalar kapanır: gemi durur
  bitisSn: 46    // gemi batar (kayıp yok)
};

// Filo yaklaşık 130 m yarıçapta döner: açık deniz ister (ada ve liman üstüne çıkmasın)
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
