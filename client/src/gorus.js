// Görüş sınırı: bütün haritalarda ve ekranlarda aynı (AYAR.gorusNet / AYAR.gorusTam). Muson daha dar, Kuzey'de tipi geçici daraltır.
import { AYAR } from '../../shared/sim.js';

export const GORUS_MUSON = { net: 169, tam: 283 }; // yağmur 260 m'de sisin içinde söner (musonAtmosfer YAG_ALAN)
export const GORUS_TIPI = { net: 135, tam: 283 };
// O karedeki sis sınırı; main.js her karede yazar
export const gorus = { net: AYAR.gorusNet, tam: AYAR.gorusTam };

// İsim plakası gemiyle birlikte sise karışır, tam siste kaybolur (stil yalnız değişince yazılır)
export function plakaSis(can, x, z, oyuncu) {
  const kalan = (gorus.tam - 10 - Math.hypot(x - oyuncu.x, z - oyuncu.z)) / (gorus.tam - gorus.net - 40);
  const o = Math.round(Math.max(0, Math.min(1, kalan)) * 10) / 10;
  if (o !== can.sisO) { can.sisO = o; can.el.style.opacity = o === 1 ? '' : o; }
  return o > 0;
}

// Ada sise gömülünce liman ve görev yazısı da görünmez
export const yaziSiste = (x, z, oyuncu) => !!oyuncu && Math.hypot(x - oyuncu.x, z - oyuncu.z) > gorus.tam - 20;
