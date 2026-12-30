// Filo Adası'nın istemcideki hâli. Çevrimiçinde sunucunun paketi geçerlidir; tek oyunculuda aynı kurallar
// (shared/filoAda.js) oyuncunun kendi kaydında işler.
import { adaAdim, adaBagis, adaFetihAdim, adaInsaatBitir, adaKuleDustu, adaKuleGelistir, adaSaldiriAltinda, adaVuruldu, filoAdaTemizle } from '../../shared/filoAda.js';

export function filoAdaIstemciKur({ profil, degisti, insaatBitti }) {
  const yerel = profil.veri.filoAda = filoAdaTemizle(profil.veri.filoAda);
  let uzak = null;
  const filoAl = () => profil.veri.filoKopya || null;
  const yaz = () => { profil.kaydet(); degisti(); };
  return {
    al: () => uzak || yerel,
    saldirida: () => adaSaldiriAltinda(uzak || yerel, Date.now()),
    geldi(m) {
      uzak = { ...filoAdaTemizle(m), sonSaldiri: m.saldiri ? Infinity : 0 };
      const fark = Date.now() - (m.simdi || Date.now()); // bitiş anı sunucu saatiyle gelir
      for (const k of uzak.kuleler) if (k.bitis) k.bitis += fark;
      degisti();
    },
    cevrimdisi() { if (uzak) { uzak = null; degisti(); } },
    // ---- Tek oyunculu ----
    vuruldu() { adaVuruldu(yerel, Date.now()); },
    kuleDustu(sira) { const r = adaKuleDustu(yerel, sira); yaz(); return r; },
    // Saniyede bir. icerde: oyuncu iç limanda mı. Ada alındıysa { eski, yeni }
    snAdim(icerde) {
      const biten = adaInsaatBitir(yerel, Date.now());
      if (biten.length) { yaz(); insaatBitti?.(biten); }
      if (adaAdim(yerel, Date.now(), id => { const f = filoAl(); return f?.id === id ? f : null; })) yaz();
      const f = filoAl(), once = yerel.fetih, r = adaFetihAdim(yerel, 1, Date.now(), icerde && f ? [{ ...f, adet: 1 }] : []);
      if (r) yaz(); else if (once || yerel.fetih) degisti();
      return r;
    },
    gelistir(filo, benNo, sira) { const r = adaKuleGelistir(yerel, filo, benNo, sira, Date.now()); if (!r.hata) yaz(); return r; },
    bagis(filo, benNo, veri) { const r = adaBagis(yerel, filo, benNo, veri); if (!r.hata) yaz(); return r; },
    seviyeAyarla(sira, seviye) { Object.assign(yerel.kuleler[sira], { seviye, bitis: 0 }); yaz(); }
  };
}
