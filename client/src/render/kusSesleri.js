// Unutulmuşların Adası (Map 1) kuş sesi — saf Web Audio (yalnız Tukan Ahşap Trili; diğer 6 ses kaldırıldı).
// Oyun (amazonAtmosfer.js) ve önizleme (kus-sesleri-onizleme.html) aynı listeyi kullanır:
// bir sesi oyundan çıkarmak için yalnız bu dizideki kaydını silmek yeterlidir.

function notaCal(ctx, cikis, { t0, tip = 'sine', f, fSon, ses, atak, sure, filtre = null }) {
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = tip;
  osc.frequency.setValueAtTime(f, t0);
  osc.frequency.exponentialRampToValueAtTime(fSon, t0 + sure * 0.9);
  g.gain.setValueAtTime(0.0004, t0);
  g.gain.linearRampToValueAtTime(ses, t0 + atak);
  g.gain.exponentialRampToValueAtTime(0.0004, t0 + sure);
  if (filtre) {
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = filtre.f; bp.Q.value = filtre.q;
    osc.connect(bp); bp.connect(g);
  } else osc.connect(g);
  g.connect(cikis);
  osc.start(t0); osc.stop(t0 + sure + 0.012);
}

export const KUS_SESLERI = [
  {
    id: 'tukan', ad: 'Tukan Ahşap Trili',
    cal(ctx, cikis, simdi) {
      for (let k = 0; k < 4; k++) notaCal(ctx, cikis, { t0: simdi + k * 0.056, tip: 'triangle', f: 840 + k * 85, fSon: 620 + k * 60, ses: 0.020, atak: 0.01, sure: 0.050 });
    }
  }
];
