import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OZELLIK_SLOT_SAYISI, ozellikSlotlariDogrula } from '../../shared/ozellikler.js';

// Her korsanın 3 kalıcı özellik slotunu ayrı dosyada tutan sunucu kaydı.
// · Slot 1 (Başlangıç Yemini) bir kez mühürlenince değiştirilemez.
// · Slot 2 ve Slot 3 ileride eklenecek özellikler için hazırdır.
export interface KaptanOzellikKayit {
  uyeNo: string;
  ad: string;
  slotlar: (string | null)[];
  guncellemeMs: number;
}

const DOSYA =
  process.env.OZELLIK_DOSYA ||
  path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'kaptan_ozellikler.json');

const kayitlar = new Map<string, KaptanOzellikKayit>();

try {
  const ham = JSON.parse(fs.readFileSync(DOSYA, 'utf8'));
  for (const k of ham?.kayitlar || []) {
    if (typeof k?.uyeNo === 'string' && /^[0-9a-f]{16}$/.test(k.uyeNo)) {
      kayitlar.set(k.uyeNo, {
        uyeNo: k.uyeNo,
        ad: String(k.ad || 'Kaptan').slice(0, 20),
        slotlar: ozellikSlotlariDogrula(k.slotlar),
        guncellemeMs: Number(k.guncellemeMs) || Date.now()
      });
    }
  }
} catch (e: any) {
  if (e?.code !== 'ENOENT') console.error('[kaptan-ozellik] Kayıt okunamadı:', e?.message);
}

let yazimBekliyor: NodeJS.Timeout | null = null;
function diskeKaydet() {
  if (yazimBekliyor) return;
  yazimBekliyor = setTimeout(() => {
    yazimBekliyor = null;
    const gecici = DOSYA + '.tmp';
    const veri = JSON.stringify({ kayitlar: [...kayitlar.values()] }, null, 2);
    fs.promises
      .writeFile(gecici, veri)
      .then(() => fs.promises.rename(gecici, DOSYA))
      .catch(e => console.error('[kaptan-ozellik] Kayıt yazılamadı:', e?.message));
  }, 400);
}

/**
 * Girişte veya özellik seçiminde çağrılır.
 * Kural: Bir slota geçerli bir özellik bir kez mühürlendiyse sunucu onu asla değiştirmez.
 */
export function kaptanOzellikSenkronla(uyeNo: string, ad: string, gelenSlotlar: any): (string | null)[] {
  const temizGelen = ozellikSlotlariDogrula(gelenSlotlar);
  if (!uyeNo || !/^[0-9a-f]{16}$/.test(uyeNo)) {
    return temizGelen;
  }
  const mevcut = kayitlar.get(uyeNo);
  const sonuc: (string | null)[] = Array(OZELLIK_SLOT_SAYISI).fill(null);
  let degisti = !mevcut;

  for (let i = 0; i < OZELLIK_SLOT_SAYISI; i++) {
    const eski = mevcut?.slotlar?.[i] || null;
    if (eski) {
      sonuc[i] = eski; // Mühürlü slot değiştirilemez!
    } else if (temizGelen[i]) {
      sonuc[i] = temizGelen[i];
      degisti = true;
    }
  }

  const temizAd = String(ad || mevcut?.ad || 'Kaptan').slice(0, 20);
  if (mevcut && mevcut.ad !== temizAd) degisti = true;

  if (sonuc.some(Boolean) && degisti) {
    kayitlar.set(uyeNo, {
      uyeNo,
      ad: temizAd,
      slotlar: sonuc,
      guncellemeMs: Date.now()
    });
    diskeKaydet();
  }
  return sonuc;
}

export function kaptanOzellikAl(uyeNo: string): (string | null)[] {
  return kayitlar.get(uyeNo)?.slotlar?.slice() || Array(OZELLIK_SLOT_SAYISI).fill(null);
}
