// Filo Adalarının istemcideki hâli (her denizin adası ayrı kayıt; `h` verilmezse bulunulan denizinki). Çevrimiçinde sunucunun paketi geçerlidir; tek oyunculuda aynı kurallar
// (shared/filoAda.js) oyuncunun kendi kaydında işler.
import { filoAdasiVar } from '../../shared/filoAdaYer.js';
import { tsiSaatBilgi } from '../../shared/kuzeyIcerik.js';
import {
  adaAdim, adaBagis, adaBinaGelistir, adaFetihAdim, adaInsaatBitir, adaKeresteAdim, adaKuleDustu, adaKuleGelistir,
  adaKayitlariTemizle, adaSaldiriAltinda, adaTerkEt, adaVuruldu, filoAdaSayisi, filoAdaTemizle, kesintiDegistir
} from '../../shared/filoAda.js';

export function filoAdaIstemciKur({ profil, haritaAl, degisti, insaatBitti }) {
  const yerel = profil.veri.filoAda = adaKayitlariTemizle(profil.veri.filoAda), BOS = filoAdaTemizle(null); // adasız denizde sahipsiz boş kayıt
  let uzak = null;
  const al = (h = haritaAl()) => (uzak || yerel)[h] || BOS;
  const filoAl = () => profil.veri.filoKopya || null;
  const yaz = () => { profil.kaydet(); degisti(); };
  const dene = r => { if (!r.hata) yaz(); return r; };
  return {
    al, hepsi: () => uzak || yerel,
    saldirida: h => adaSaldiriAltinda(al(h), Date.now()),
    geldi(m) {
      if (!filoAdasiVar(m.haritaId)) return;
      const d = { ...filoAdaTemizle(m), sonSaldiri: m.saldiri ? Infinity : 0 };
      const fark = Date.now() - (m.simdi || Date.now()); // anlar sunucu saatiyle gelir
      for (const k of [...d.kuleler, ...Object.values(d.binalar)]) if (k.bitis) k.bitis += fark;
      if (d.kesinti.zaman) d.kesinti.zaman += fark;
      d.gemiMs += fark; d.keresteMs += fark;
      uzak = { ...(uzak || adaKayitlariTemizle(null)), [m.haritaId]: d };
      degisti();
    },
    cevrimdisi() { if (uzak) { uzak = null; degisti(); } },
    // ---- Tek oyunculu ----
    vuruldu() { adaVuruldu(yerel[haritaAl()], Date.now()); },
    kuleDustu(sira) { const r = adaKuleDustu(yerel[haritaAl()], sira); yaz(); return r; },
    // Saniyede bir, bütün adalar. icerde: oyuncu bulunduğu denizin iç limanında mı. Ada alındıysa { eski, yeni }
    snAdim(icerde) {
      const simdi = Date.now(), f = filoAl(), gun = tsiSaatBilgi().gunAnahtar, burada = haritaAl();
      const sahipAdaSayi = f ? filoAdaSayisi(yerel, f.id) : 0;
      let alindi = null, kaydet = false, ciz = false;
      for (const [h, d] of Object.entries(yerel)) {
        const biten = adaInsaatBitir(d, simdi);
        if (biten.length) { kaydet = true; insaatBitti?.(biten, h); }
        if (adaAdim(d, simdi, id => f?.id === id ? f : null)) kaydet = true;
        if (adaKeresteAdim(d, d.sahip && f?.id === d.sahip.id ? f : null, simdi, gun, h)) kaydet = true;
        const once = d.fetih, r = adaFetihAdim(d, 1, simdi, h === burada && icerde && f ? [{ ...f, adet: 1, adaSayi: sahipAdaSayi }] : []);
        if (r) { alindi = r; kaydet = true; } else if (once || d.fetih) ciz = true;
      }
      if (kaydet) yaz(); else if (ciz) degisti();
      return alindi;
    },
    gelistir: (h, filo, benNo, sira) => dene(adaKuleGelistir(yerel[h], filo, benNo, sira, Date.now(), h)),
    binaGelistir: (h, filo, benNo, bina) => dene(adaBinaGelistir(yerel[h], filo, benNo, bina, Date.now(), h)),
    kesintiAyarla: (h, filo, benNo, oran) => dene(kesintiDegistir(yerel[h], filo, benNo, oran, Date.now())),
    terkEt: (h, filo, benNo) => dene(adaTerkEt(yerel[h], filo, benNo, Date.now())),
    bagis: (filo, benNo, veri) => dene(adaBagis(filo, benNo, veri)),
    seviyeAyarla(sira, seviye) { Object.assign(yerel[haritaAl()].kuleler[sira], { seviye, bitis: 0 }); yaz(); }
  };
}
