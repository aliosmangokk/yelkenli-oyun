// Havai Fişek Güllesi'nin oyundaki görüntüsü: kara gövdeli gülleler, gövdede kızıl patlamalar, salvonun son güllesinde bütün barutun tutuşması.
// Yalnız çizer; güllenin hasardan başka etkisi yoktur (shared/atisMekanik.js GULLE_HASAR_CARPANI).
// Çizim motoru Kor Güllesi'yle ortaktır (E).

const TOP = 4;        // bir salvoda görünen en çok gülle; kalan gülleler görünmez, hasarları aynen işler
const TOP_UZAK = 3;   // atan ya da vurulan ben değilsem
const ISKA_M = 3;     // isabet eden gülle gemi ortasına en çok ~1,9 m, ıskalayan en az ~7,8 m düşer (shared/sim.js salvo)
const BUYUK_SN = 2;   // aynı gemide iki büyük patlamanın en kısa arası: kalabalık savaşta gemi dumanın altında kaybolmaz
const SALVO_HAVUZ = 160;

// E: yeniGulleEfekt motoru · guvenli(s): gemi limanda mı · gorunur(x,z): nokta ekranda mı
export function havaiGulleKur(E, { guvenli = null, gorunur }) {
  // Sabit halkalı salvo havuzu: salvo başına new Map() ve dizi üretimi sıfır
  const salvolar = new Map(); // salvo no → { kac, sira: Int16Array(TOP), n }
  const havuz = Array.from({ length: SALVO_HAVUZ + 1 }, () => ({ kac: 0, sira: new Int16Array(TOP), n: 0 }));
  let havuzIdx = 0;
  const salvoAc = (no, n) => {
    if (salvolar.size >= SALVO_HAVUZ && !salvolar.has(no)) salvolar.delete(salvolar.keys().next().value);
    const v = salvolar.get(no) || havuz[havuzIdx++ % havuz.length];
    v.kac = 0; v.n = n; salvolar.set(no, v); return v;
  };
  const salvoTek = () => {
    const v = salvoAc('tek', 3);
    v.sira[0] = 0; v.sira[1] = 1; v.sira[2] = 2; v.sira[3] = -1;
    return v;
  };
  let buyukler = new WeakMap(); // gemi durumu → { t: son büyük patlama, benim }
  const _vuran = [], _iska = [], varis = g => (g.ft || 1) - (g.t || 0);
  const _atA = { x: 0, y: 0, z: 0 }, _atP = { x: 0, z: 0 }, _vurNokta = { x: 0, y: 0, z: 0 };
  const _atOpt = { gec: 0, boy: 0, y: 0, dx: 0, dz: 0, buyuk: false };

  // İlk gülleler gövdeye dağılır, sonuncusu geminin ortasında patlar
  const boy = (i, n, ol) => i === n - 1 ? 0 : (n < 3 ? -1 : i - (n - 2) / 2) * 5.2 * ol;
  const yuk = (i, n, ol) => (i === n - 1 ? 7 : 4.6) * ol;

  return {
    // Ateşlenen salvo havuza girmeden önce: hangi gülleler görünecek. Gemiye en son varan gülle her zaman görünür, büyük patlama onundur
    diz(liste, no, benim) {
      _vuran.length = _iska.length = 0;
      const n = benim ? TOP : TOP_UZAK;
      for (let i = 0; i < liste.length; i++) { const g = liste[i]; g.korSira = -1; (Math.hypot(g.sapX || 0, g.sapZ || 0) > ISKA_M ? _iska : _vuran).push(g); }
      _vuran.sort((a, b) => varis(a) - varis(b));
      const V = _vuran.length, m = Math.min(n, V), v = no ? salvoAc(no, m) : null;
      if (v) v.sira.fill(-1);
      for (let i = 0; i < m; i++) { const k = m > 1 ? Math.round(i * (V - 1) / (m - 1)) : V - 1; _vuran[k].korSira = i; _vuran[k].korAdet = m; if (v) v.sira[i] = k; }
      for (let i = 0; i < _iska.length && m + i < n; i++) { _iska[i].korSira = m + i; _iska[i].korAdet = 0; }
      _vuran.length = _iska.length = 0;
    },
    // Gülle namludan çıktı. s: hedefin canlı durumu ya da null (0 nesne üretimi)
    at(B, s, benim) {
      if (B.korSira < 0 || !(gorunur(B.ox, B.oz) || gorunur(B.px, B.pz))) return null;
      const kule = s?.tip === 'kule', ol = kule ? 1 : s?.gemiOlcek || 1, i = B.korSira, n = B.korAdet, iska = !s || !n;
      _atA.x = B.ox; _atA.y = B.oy; _atA.z = B.oz; _atP.x = B.px; _atP.z = B.pz;
      _atOpt.gec = -B.t; _atOpt.boy = iska || kule ? 0 : boy(i, n, ol);
      _atOpt.y = iska ? .5 : kule ? B.py : yuk(i, n, ol);
      _atOpt.dx = iska ? B.sapX : 0; _atOpt.dz = iska ? B.sapZ : 0; _atOpt.buyuk = !iska && i === n - 1;
      E.kim(benim);
      return E.havaiUcus(_atA, s, _atP, B.h, B.ft, _atOpt);
    },
    // Ekran dışına düşen isabet salvonun sayacını ilerletir; hedef kadraja girdiğinde son gülle doğru sırada patlar
    say(no) { const v = no && salvolar.get(no); if (v) v.kac++; },
    // Gülle gemiye değdi (kalkana çarpan ve şarapnel sıçraması buraya gelmez). p: vuruş noktası
    // ozel: vuruşu efsanevi top çizdi, küçük patlama çizilmez · kiyamet: bu salvo Kıyamet'in dördüncü salvosu, büyük patlama da ona bırakılır
    // batti: gemiyi bu gülle batırdı; kalan gülleler artık değmeyeceği için büyük patlama buna geçer
    // Dönen: ne çizildi (0 hiç · 1 küçük vuruş · 2 büyük patlama · 3 gemiyi batıran patlama), ses buna göre çalar
    isabet(s, p, { no = 0, benim = false, ozel = false, kiyamet = false, batti = false } = {}) {
      const v = (no && salvolar.get(no)) || salvoTek(), idx = v.kac++;
      let sira = -1;
      for (let j = 0; j < v.n; j++) if (v.sira[j] === idx) { sira = j; break; }
      const i = batti ? v.n - 1 : sira;
      if (i < 0) return 0;
      const kule = s.tip === 'kule', ol = kule ? 1 : s.gemiOlcek || 1, b = kule ? 0 : boy(i, v.n, ol), t = E.simdi, son = buyukler.get(s);
      let buyuk = i === v.n - 1 && !kiyamet;
      if (buyuk && !batti && son && t - son.t < BUYUK_SN && (son.benim || !benim)) buyuk = false; // benim salvom, başkasının patlamasını beklemez
      if (!buyuk && ozel) return 0;
      if (buyuk) { if (son) { son.t = t; son.benim = benim; } else buyukler.set(s, { t, benim }); }
      _vurNokta.x = kule ? p.x : s.x + Math.cos(s.h) * b;
      _vurNokta.y = kule ? p.y : yuk(i, v.n, ol);
      _vurNokta.z = kule ? p.z : s.z - Math.sin(s.h) * b;
      E.kim(benim);
      E.havaiVur(s, _vurNokta, buyuk, batti);
      return buyuk ? batti ? 3 : 2 : 1;
    },
    sondur(s) { E.havaiSondur?.(s); },
    guncelle() {
      const tuten = E.havaiTutenler?.(); if (!tuten?.size) return;
      for (const s of tuten.keys()) if (s.hp <= 0 || (guvenli && guvenli(s))) E.havaiSondur(s);
    },
    temizle() { salvolar.clear(); buyukler = new WeakMap(); }
  };
}
