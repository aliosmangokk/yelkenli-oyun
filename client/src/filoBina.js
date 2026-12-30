// Filo Adası binalarının seviye resimleri: ada resminin üstüne binen yamalar (Sv.1 ada resminin kendisidir).
// Yerleri shared/filoAdaYer.js · kutu; üretimi .claude/skills/filo-adasi/SKILL.md
import { FILO_ADALAR } from '../../shared/filoAdaYer.js';
import { HARITALAR } from '../../shared/haritalar.js';

// Resim klasörü adanın kendi dokusundan gelir (map1 → /amazon/, map2 → /kuzey/)
export const filoResmi = (haritaId, ad) => HARITALAR[haritaId].adaGorsel[FILO_ADALAR[haritaId].sira].doku.replace(/[^/]+$/, `filo_${ad}.webp`);
export const binaKatmanlari = (haritaId, binalar) => Object.entries(binalar).filter(([, b]) => b.seviye > 1)
  .map(([yer, b]) => ({ yer, url: filoResmi(haritaId, yer + b.seviye), kutu: FILO_ADALAR[haritaId].kutu[yer][b.seviye] }));
