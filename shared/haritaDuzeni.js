// 15 haritanın 5×3 düzeni (Türkiye merkezli): batı solda, doğu sağda, soğuk üstte, sıcak altta.
// [M] haritasının kareleri ve kenardan komşu haritaya geçiş bu tek listeyi kullanır. Ruh Ağacı Koyu düzende yoktur.
import { HARITALAR } from './haritalar.js';

export const HARITA_DUZENI = [
  ['kanada', 'cam', 'map2', 'sibirya', 'japonya'],
  ['karayip', 'endulus', 'map3', 'baharat', 'cin'],
  ['map1', 'afrika', 'misir', 'muson', 'avustralya']
];

const KENAR_SERIT = 60;   // sınıra bu kadar kala "Harita Değiştir" butonu çıkar
const GIRIS_PAY = 40;     // yeni haritada kenardan bu kadar içeride, sisin içinde belirir
export const ICERI_YOL = 180; // sisten çıkan gemi içeri doğru bu kadar yol alır
const KOSE_PAY = 180;     // köşeye sıkışmasın: kenar boyunca köşeden en az bu kadar uzakta belirir

// Komşu harita: dx +1 doğu / -1 batı, dz +1 güney / -1 kuzey (çapraz geçiş yoktur)
export function haritaKomsu(haritaId, dx, dz) {
  for (let r = 0; r < HARITA_DUZENI.length; r++) {
    const c = HARITA_DUZENI[r].indexOf(haritaId);
    if (c >= 0) return HARITA_DUZENI[r + dz]?.[c + dx] || null;
  }
  return null;
}

// Dört yandaki komşular: [{ id, dx, dz }]. Düzende olmayan haritada (Ruh Ağacı Koyu) boştur.
export function haritaKomsulari(haritaId) {
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => ({ id: haritaKomsu(haritaId, dx, dz), dx, dz })).filter(k => k.id);
}

// Gemi harita sınırındaki sisin içinde mi? En yakın kenarı verir; o yanda harita yoksa id null olur.
export function kenarYakin(haritaId, x, z, serit = KENAR_SERIT) {
  if (HARITALAR[haritaId].yaricap - Math.max(Math.abs(x), Math.abs(z)) > serit) return null;
  const dx = Math.abs(x) >= Math.abs(z) ? Math.sign(x) : 0, dz = dx ? 0 : Math.sign(z);
  return { id: haritaKomsu(haritaId, dx, dz), dx, dz };
}

// Komşudan gelen gemi karşı kenarda, aynı hizada ve burnu içeri dönük belirir. Önü karaysa kenar boyunca en yakın açık suya kayar.
// karada(x, z, pay) çağrıldığında hedef harita seçili olmalıdır. Hem istemci hem sunucu kullanır.
export function kenarGiris(haritaId, { dx, dz, ox = 0, oz = 0 }, karada) {
  const yari = HARITALAR[haritaId].yaricap, sinir = yari - GIRIS_PAY, boy = yari - KOSE_PAY, h = Math.atan2(-dz, dx);
  const sik = v => Math.max(-boy, Math.min(boy, v));
  const x0 = dx ? -dx * sinir : sik(ox * yari), z0 = dz ? -dz * sinir : sik(oz * yari);
  // Önce önü ICERI_YOL kadar açık bir yer aranır ki gemi sisten çıkıp içeri süzülebilsin; yoksa yalnız kendisi açık olan yer
  for (const yol of [ICERI_YOL, 0]) for (let k = 0; k <= 2 * boy; k += 20) {
    for (const y of k ? [k, -k] : [0]) {
      const x = dx ? x0 : sik(x0 + y), z = dx ? sik(z0 + y) : z0;
      let acik = true;
      for (let i = 0; i <= yol && acik; i += 20) acik = !karada(x + dx * i, z + dz * i, 26);
      if (acik) return { x, z, h };
    }
  }
  return { ...HARITALAR[haritaId].liman.baslangic };
}

// İstemciden gelen kenar bilgisini doğrular (sunucu)
export function kenarDogrula(k) {
  const yon = v => (v === 1 || v === -1 ? v : 0), oran = v => Math.max(-1, Math.min(1, Number(v) || 0));
  const dx = yon(k?.dx), dz = dx ? 0 : yon(k?.dz);
  return dx || dz ? { dx, dz, ox: oran(k.ox), oz: oran(k.oz) } : null;
}
