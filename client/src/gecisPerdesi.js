// Haritadan haritaya geçiş: Boğulmuş Filo'nun limana dönüşündeki kararma perdesiyle aynı ipeksi geçiş.
// Ekran kararır → yap() → hazirMi() olana kadar karanlık nefes → yavaşça aydınlanır, aydınlanırken yolaCik() çağrılır.
const KARARMA = 1.5, NEFES = .7, EN_COK_BEKLE = 3, ACILIS = 2.25, YOLA_CIK = .55;
const ipek = x => { const t = Math.max(0, Math.min(1, x)); return t * t * t * (t * (t * 6 - 15) + 10); };

export function gecisPerdesiKur(perde) {
  let g = null; // { asama: 'karar' | 'yap' | 'bekle' | 'ac', t, yap, hazirMi, yolaCik }
  const gec = asama => { g.asama = asama; g.t = 0; };
  return {
    get aktif() { return !!g; },
    basla(yap, hazirMi, yolaCik) { if (!g) g = { asama: 'karar', t: 0, yap, hazirMi, yolaCik }; },
    guncelle(dt) {
      if (!g) return;
      g.t += Math.min(dt, 1 / 30); // harita yüklenirken takılan kare geçişi atlatmasın
      if (g.asama === 'karar') {
        perde(ipek(g.t / KARARMA));
        if (g.t >= KARARMA) gec('yap');
      } else if (g.asama === 'yap') { // ekran bir kare tam karanlık çizildikten sonra harita değişir
        gec('bekle');
        g.yap();
        perde(1);
      } else if (g.asama === 'bekle') {
        perde(1);
        if (!g.hazirT && (g.t >= EN_COK_BEKLE || g.hazirMi())) g.hazirT = g.t; // adalar ilk kez karanlıkta çizilsin, takılma görünmesin
        if (g.hazirT && g.t >= Math.max(NEFES, g.hazirT + .2)) gec('ac');
      } else {
        perde(1 - ipek(g.t / ACILIS));
        if (g.yolaCik && g.t >= YOLA_CIK) { g.yolaCik(); g.yolaCik = null; }
        if (g.t >= ACILIS) g = null;
      }
    }
  };
}
