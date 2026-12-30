// Filo Adası'nın istemcideki hâli. Çevrimiçinde sunucunun paketi geçerlidir; tek oyunculuda aynı kurallar
// (shared/filoAda.js) oyuncunun kendi kaydında işler.
import { tsiSaatBilgi } from '../../shared/kuzeyIcerik.js';
import {
  adaAdim, adaBagis, adaBinaGelistir, adaFetihAdim, adaInsaatBitir, adaKeresteAdim, adaKuleDustu, adaKuleGelistir,
  adaSaldiriAltinda, adaVuruldu, filoAdaTemizle, kesintiDegistir
} from '../../shared/filoAda.js';

export function filoAdaIstemciKur({ profil, degisti, insaatBitti }) {
  const yerel = profil.veri.filoAda = filoAdaTemizle(profil.veri.filoAda);
  let uzak = null;
  const filoAl = () => profil.veri.filoKopya || null;
  const yaz = () => { profil.kaydet(); degisti(); };
  const dene = r => { if (!r.hata) yaz(); return r; };
  return {
    al: () => uzak || yerel,
    saldirida: () => adaSaldiriAltinda(uzak || yerel, Date.now()),
    geldi(m) {
      uzak = { ...filoAdaTemizle(m), sonSaldiri: m.saldiri ? Infinity : 0 };
      const fark = Date.now() - (m.simdi || Date.now()); // anlar sunucu saatiyle gelir
      for (const k of [...uzak.kuleler, ...Object.values(uzak.binalar)]) if (k.bitis) k.bitis += fark;
      if (uzak.kesinti.zaman) uzak.kesinti.zaman += fark;
      uzak.gemiMs += fark; uzak.keresteMs += fark;
      degisti();
    },
    cevrimdisi() { if (uzak) { uzak = null; degisti(); } },
    // ---- Tek oyunculu ----
    vuruldu() { adaVuruldu(yerel, Date.now()); },
    kuleDustu(sira) { const r = adaKuleDustu(yerel, sira); yaz(); return r; },
    // Saniyede bir. icerde: oyuncu iç limanda mı. Ada alındıysa { eski, yeni }
    snAdim(icerde) {
      const simdi = Date.now(), biten = adaInsaatBitir(yerel, simdi), f = filoAl();
      if (biten.length) { yaz(); insaatBitti?.(biten); }
      if (adaAdim(yerel, simdi, id => f?.id === id ? f : null)) yaz();
      const sahip = yerel.sahip && f?.id === yerel.sahip.id ? f : null;
      if (adaKeresteAdim(yerel, sahip, simdi, tsiSaatBilgi().gunAnahtar)) yaz();
      const once = yerel.fetih, r = adaFetihAdim(yerel, 1, simdi, icerde && f ? [{ ...f, adet: 1 }] : []);
      if (r) yaz(); else if (once || yerel.fetih) degisti();
      return r;
    },
    gelistir: (filo, benNo, sira) => dene(adaKuleGelistir(yerel, filo, benNo, sira, Date.now())),
    binaGelistir: (filo, benNo, bina) => dene(adaBinaGelistir(yerel, filo, benNo, bina, Date.now())),
    kesintiAyarla: (filo, benNo, oran) => dene(kesintiDegistir(yerel, filo, benNo, oran, Date.now())),
    bagis: (filo, benNo, veri) => dene(adaBagis(filo, benNo, veri)),
    seviyeAyarla(sira, seviye) { Object.assign(yerel.kuleler[sira], { seviye, bitis: 0 }); yaz(); }
  };
}
