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
  // Önce hem gemi hem refakatçiler için geniş koridorlu (ICERI_YOL + yanlar açık), yoksa dar koridor, yoksa kısa/açık nokta aranır
  for (const [yol, yanPay] of [[ICERI_YOL, 38], [ICERI_YOL, 0], [100, 0], [0, 0]]) {
    for (let k = 0; k <= 2 * boy; k += 20) {
      for (const y of k ? [k, -k] : [0]) {
        const ham = (dx ? z0 : x0) + y;
        if (ham < -boy || ham > boy) continue;
        const x = dx ? x0 : ham, z = dx ? ham : z0;
        let acik = true;
        for (let i = 0; i <= yol && acik; i += 20) {
          const px = x + dx * i, pz = z + dz * i;
          if (karada(px, pz, 26)) { acik = false; break; }
          if (yanPay && i <= 80 && (karada(px - dz * yanPay, pz + dx * yanPay, 14) || karada(px + dz * yanPay, pz - dx * yanPay, 14))) {
            acik = false; break;
          }
        }
        if (acik) return { x, z, h };
      }
    }
  }
  return { ...HARITALAR[haritaId].liman.baslangic };
}

// Haritadan komşu haritaya çıkarken hedef kenardaki en yakın açık su çıkış noktasını bulur (kıyıdaki adaya hedef koymaz).
export function kenarCikisNoktasi(haritaId, dx, dz, ox = 0, oz = 0, karada = null) {
  const yari = HARITALAR[haritaId].yaricap, sinir = yari - 24, boy = yari - 140;
  const sik = v => Math.max(-boy, Math.min(boy, v || 0));
  const x0 = dx ? dx * sinir : sik(ox), z0 = dz ? dz * sinir : sik(oz);
  if (!karada) return { x: x0, z: z0 };
  for (const derinlik of [100, 40, 0]) {
    for (let k = 0; k <= 2 * boy; k += 24) {
      for (const y of k ? [k, -k] : [0]) {
        const ham = (dx ? z0 : x0) + y;
        if (ham < -boy || ham > boy) continue;
        const x = dx ? x0 : ham, z = dx ? ham : z0;
        let acik = true;
        for (let i = 0; i <= derinlik && acik; i += 20) {
          if (karada(x - dx * i, z - dz * i, 18)) acik = false;
        }
        if (acik) return { x, z };
      }
    }
  }
  return { x: x0, z: z0 };
}

// İstemciden gelen kenar bilgisini doğrular (sunucu)
export function kenarDogrula(k) {
  const yon = v => (v === 1 || v === -1 ? v : 0), oran = v => Math.max(-1, Math.min(1, Number(v) || 0));
  const dx = yon(k?.dx), dz = dx ? 0 : yon(k?.dz);
  return dx || dz ? { dx, dz, ox: oran(k.ox), oz: oran(k.oz) } : null;
}
