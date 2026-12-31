// Havai Fişek Güllesi'nin oyundaki görüntüsü: kara gövdeli gülleler, gövdede kızıl patlamalar, salvonun son güllesinde bütün barutun tutuşması.
// Yalnız çizer; güllenin hasardan başka etkisi yoktur (shared/atisMekanik.js GULLE_HASAR_CARPANI).
// Çizim motoru Kor Güllesi'yle ortaktır (E).

const TOP = 4;        // bir salvoda görünen en çok gülle; kalan gülleler görünmez, hasarları aynen işler
const TOP_UZAK = 3;   // atan ya da vurulan ben değilsem
const ISKA_M = 3;     // isabet eden gülle gemi ortasına en çok ~1,9 m, ıskalayan en az ~7,8 m düşer (shared/sim.js salvo)
const BUYUK_SN = 2;   // aynı gemide iki büyük patlamanın en kısa arası: kalabalık savaşta gemi dumanın altında kaybolmaz

// E: yeniGulleEfekt motoru · gorunur(x,z): nokta ekranda mı
export function havaiGulleKur(E, { gorunur }) {
  const salvolar = new Map(); // salvo no → { kac: kaçıncı isabet, yer: isabet sırası → görünen gülle sırası, n: görünen gülle }
  const salvoYaz = (no, v) => { if (salvolar.size > 160) salvolar.delete(salvolar.keys().next().value); salvolar.set(no, v); return v; };
  let buyukler = new WeakMap(); // gemi durumu → { t: son büyük patlama, benim }
  const _vuran = [], _iska = [], varis = g => (g.ft || 1) - (g.t || 0);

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
      const V = _vuran.length, m = Math.min(n, V), yer = new Map();
      for (let i = 0; i < m; i++) { const k = m > 1 ? Math.round(i * (V - 1) / (m - 1)) : V - 1; _vuran[k].korSira = i; _vuran[k].korAdet = m; yer.set(k, i); }
      for (let i = 0; i < _iska.length && m + i < n; i++) { _iska[i].korSira = m + i; _iska[i].korAdet = 0; }
      _vuran.length = _iska.length = 0;
      if (no) salvoYaz(no, { kac: 0, yer, n: m });
    },
    // Gülle namludan çıktı. s: hedefin canlı durumu ya da null
    at(B, s, benim) {
      if (B.korSira < 0 || !(gorunur(B.ox, B.oz) || gorunur(B.px, B.pz))) return null;
      const kule = s?.tip === 'kule', ol = kule ? 1 : s?.gemiOlcek || 1, i = B.korSira, n = B.korAdet, iska = !s || !n;
      E.kim(benim);
      return E.havaiUcus({ x: B.ox, y: B.oy, z: B.oz }, s, { x: B.px, z: B.pz }, B.h, B.ft,
        { gec: -B.t, boy: iska || kule ? 0 : boy(i, n, ol), y: iska ? .5 : kule ? B.py : yuk(i, n, ol), dx: iska ? B.sapX : 0, dz: iska ? B.sapZ : 0, buyuk: !iska && i === n - 1 });
    },
    // Gülle gemiye değdi (kalkana çarpan ve şarapnel sıçraması buraya gelmez). p: vuruş noktası
    // ozel: vuruşu efsanevi top çizdi, küçük patlama çizilmez · kiyamet: bu salvo Kıyamet'in dördüncü salvosu, büyük patlama da ona bırakılır
    // batti: gemiyi bu gülle batırdı; kalan gülleler artık değmeyeceği için büyük patlama buna geçer
    // Dönen: ne çizildi (0 hiç · 1 küçük vuruş · 2 büyük patlama · 3 gemiyi batıran patlama), ses buna göre çalar
    isabet(s, p, { no = 0, benim = false, ozel = false, kiyamet = false, batti = false } = {}) {
      const v = (no && salvolar.get(no)) || salvoYaz(no || 'tek', { kac: 0, yer: new Map([[0, 0], [1, 1], [2, 2]]), n: 3 }), sira = v.yer.get(v.kac++), i = batti ? v.n - 1 : sira;
      if (i === undefined) return 0;
      const kule = s.tip === 'kule', ol = kule ? 1 : s.gemiOlcek || 1, b = kule ? 0 : boy(i, v.n, ol), t = E.simdi, son = buyukler.get(s);
      let buyuk = i === v.n - 1 && !kiyamet;
      if (buyuk && !batti && son && t - son.t < BUYUK_SN && (son.benim || !benim)) buyuk = false; // benim salvom, başkasının patlamasını beklemez
      if (!buyuk && ozel) return 0;
      if (buyuk) buyukler.set(s, { t, benim });
      E.kim(benim);
      E.havaiVur(s, { x: kule ? p.x : s.x + Math.cos(s.h) * b, y: kule ? p.y : yuk(i, v.n, ol), z: kule ? p.z : s.z - Math.sin(s.h) * b }, buyuk, batti);
      return buyuk ? batti ? 3 : 2 : 1;
    },
    temizle() { salvolar.clear(); buyukler = new WeakMap(); }
  };
}
