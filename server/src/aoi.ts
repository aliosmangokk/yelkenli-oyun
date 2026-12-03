// Uzamsal Izgara (Uniform Spatial Grid) tabanlı O(1) İlgi Alanı (AOI) Yöneticisi.
// Sunucuya kişi bazında O(N²) yük bindirmeden sadece yakın çevreye (380m giriş / 450m çıkış histerezis)
// veri yayınlar. Giriş yarıçapı ekran/sis sınırının ~110m dışındadır → alana girerken 0ms gecikme & ön-hazırlama!

export const AOI_HUCRE = 140;      // Izgara hücre boyutu (metre)
export const AOI_GIR = 380;        // Ön-hazırlama giriş yarıçapı (ekran/sis kenarından ~110m önce!)
export const AOI_CIK = 450;        // Histerezis çıkış yarıçapı (sınırda titreme / kopma önlenir)
export const AOI_OLAY = 380;       // Atış, vuruş, batma, patlama olay yayın yarıçapı

export const AOI_GIR_KARE = AOI_GIR * AOI_GIR;
export const AOI_CIK_KARE = AOI_CIK * AOI_CIK;
export const AOI_OLAY_KARE = AOI_OLAY * AOI_OLAY;

interface IzgaraKayit {
  id: string;
  x: number;
  z: number;
  cx: number;
  cz: number;
  anahtar: number;
}

const anahtarYap = (cx: number, cz: number) => ((cx + 2048) << 12) | ((cz + 2048) & 0xfff);

export class UzamsalIzgara {
  private hucreler = new Map<number, Set<string>>();
  private kayitlar = new Map<string, IzgaraKayit>();

  guncelle(id: string, x: number, z: number) {
    const cx = Math.floor(x / AOI_HUCRE);
    const cz = Math.floor(z / AOI_HUCRE);
    const eski = this.kayitlar.get(id);
    if (eski) {
      eski.x = x;
      eski.z = z;
      if (eski.cx === cx && eski.cz === cz) return;
      const eskiKova = this.hucreler.get(eski.anahtar);
      if (eskiKova) {
        eskiKova.delete(id);
        if (eskiKova.size === 0) this.hucreler.delete(eski.anahtar);
      }
      const yeniAnahtar = anahtarYap(cx, cz);
      eski.cx = cx;
      eski.cz = cz;
      eski.anahtar = yeniAnahtar;
      let kova = this.hucreler.get(yeniAnahtar);
      if (!kova) { kova = new Set(); this.hucreler.set(yeniAnahtar, kova); }
      kova.add(id);
      return;
    }

    const anahtar = anahtarYap(cx, cz);
    this.kayitlar.set(id, { id, x, z, cx, cz, anahtar });
    let kova = this.hucreler.get(anahtar);
    if (!kova) { kova = new Set(); this.hucreler.set(anahtar, kova); }
    kova.add(id);
  }

  sil(id: string) {
    const eski = this.kayitlar.get(id);
    if (!eski) return;
    const kova = this.hucreler.get(eski.anahtar);
    if (kova) {
      kova.delete(id);
      if (kova.size === 0) this.hucreler.delete(eski.anahtar);
    }
    this.kayitlar.delete(id);
  }

  // Yalnız (x,z) çevresindeki hücreleri tarar — tüm oyuncuları dolaşmaz!
  yakinindakiler(x: number, z: number, yaricap: number, hedef: Set<string>): Set<string> {
    hedef.clear();
    const minCx = Math.floor((x - yaricap) / AOI_HUCRE);
    const maxCx = Math.floor((x + yaricap) / AOI_HUCRE);
    const minCz = Math.floor((z - yaricap) / AOI_HUCRE);
    const maxCz = Math.floor((z + yaricap) / AOI_HUCRE);
    const r2 = yaricap * yaricap;

    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const kova = this.hucreler.get(anahtarYap(cx, cz));
        if (!kova) continue;
        for (const id of kova) {
          const k = this.kayitlar.get(id);
          if (!k) continue;
          const dx = k.x - x;
          const dz = k.z - z;
          if (dx * dx + dz * dz <= r2) hedef.add(id);
        }
      }
    }
    return hedef;
  }

  mesafeKare(idA: string, idB: string): number {
    const a = this.kayitlar.get(idA);
    const b = this.kayitlar.get(idB);
    if (!a || !b) return Infinity;
    const dx = a.x - b.x;
    const dz = a.z - b.z;
    return dx * dx + dz * dz;
  }
}
