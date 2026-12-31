// Kor Güllesi'nin oyundaki görüntüsü: ateş yağmuru uçuşu, geminin ve denizin yanması, yanan geminin üstündeki kor.
// Yalnız çizer. Hasar, yanma süresi ve tamir engeli shared/sim.js'tedir (isabet, kalkanAdim, tamirAc).
import { yeniGulleEfektKur } from './yeniGulleEfekt.js';
import { bossKorKur } from './bossKor.js';
import { KOR_YANMA_SN } from '../../../shared/atisMekanik.js';

const KUP = 4;       // bir salvoda görünen en çok küp; kalan gülleler görünmez, hasarları aynen işler
const KUP_UZAK = 3;  // atan ya da vurulan ben değilsem
const KOR_GEMI = 12; // üstü aynı anda korlaşan en çok gemi (fazlası yine alev ve dumanla yanar)
const ISKA_M = 3;    // isabet eden gülle gemi ortasına en çok ~1,9 m, ıskalayan en az ~7,8 m düşer (shared/sim.js salvo)

// guvenli(s): gemi limanda mı · gorunur(x,z): nokta ekranda mı
export function korGulleKur(S, { isik, sarsit, guvenli, gorunur }) {
  // Ateşin ışığı oyunun kendi turuncusudur; yalnız Fırtına Çağıran'ın soğuk şimşek ışığı renk taşır
  const E = yeniGulleEfektKur(S, { isik: (x, y, z, guc, sure, c) => isik(x, y, z, guc, sure, (c & 0xff) > 0xc0 ? c : null), sarsit, gorunur });
  E.rumUcus = 2;
  const salvolar = new Map(); // salvo no → { kac: kaçıncı isabet, yer: isabet sırası → küp sırası, n: küp sayısı }
  const salvoYaz = (no, v) => { if (salvolar.size > 160) salvolar.delete(salvolar.keys().next().value); salvolar.set(no, v); return v; };
  const yanan = new Map(); // gemi durumu → { mesh, kal, kor }
  const batan = new WeakSet(); // battığı yerde izi yanan gemiler: aynı salvonun sonraki gülleleri yeni yangın açmaz
  const korlar = [];       // { b, mesh, dolu }

  // Salvonun küpleri güverteye baştan kıça eşit dağılır
  const boy = (i, n, ol) => ((i + .5) / n - .5) * 12 * ol;
  const korAl = mesh => {
    let k = korlar.find(q => !q.dolu && q.mesh === mesh) || korlar.find(q => !q.dolu);
    if (!k && korlar.length < KOR_GEMI) korlar.push(k = { b: bossKorKur(S, { parlak: .85, kivilcim: 80 }) });
    if (k) { k.mesh = mesh; k.dolu = true; }
    return k || null;
  };

  return {
    E,
    // Ateşlenen salvo havuza girmeden önce: hangi gülleler küp olarak uçacak. İsabet edenler önce gelir
    diz(liste, no, benim) {
      const vuran = [], iska = [], n = benim ? KUP : KUP_UZAK;
      for (const g of liste) { g.korSira = -1; (Math.hypot(g.sapX || 0, g.sapZ || 0) > ISKA_M ? iska : vuran).push(g); }
      const m = Math.min(n, vuran.length);
      const yer = new Map();
      for (let i = 0; i < m; i++) { const k = Math.floor(i * vuran.length / m); vuran[k].korSira = i; vuran[k].korAdet = m; yer.set(k, i); }
      for (let i = 0; i < iska.length && m + i < n; i++) { iska[i].korSira = m + i; iska[i].korAdet = 0; }
      if (no) salvoYaz(no, { kac: 0, yer, n: m });
    },
    // Gülle namludan çıktı. s: hedefin canlı durumu ya da null
    at(B, s, benim) {
      if (B.korSira < 0 || !(gorunur(B.ox, B.oz) || gorunur(B.px, B.pz))) return null;
      const kule = s?.tip === 'kule', ol = kule ? 1 : s?.gemiOlcek || 1, iska = !s || !B.korAdet;
      E.kim(benim);
      return E.korGulle({ x: B.ox, y: B.oy, z: B.oz }, s, { x: B.px, z: B.pz }, B.h, B.ft,
        { gec: -B.t, iska, ol, gy: kule ? B.py : 4.2 * ol, boy: iska || kule ? 0 : boy(B.korSira, B.korAdet, ol), dx: iska ? B.sapX : 0, dz: iska ? B.sapZ : 0 });
    },
    sil: q => E.ucusSil(q),
    // Gülle gemiye değdi (kalkana çarpan ve şarapnel sıçraması buraya gelmez). p: vuruş noktası · atan: ateş eden geminin durumu · patla: false ise patlamayı başka efekt çizer
    isabet(s, mesh, p, { no = 0, atan = null, benim = false, patla = true } = {}) {
      const v = (no && salvolar.get(no)) || salvoYaz(no || 'tek', { kac: 0, yer: new Map([[0, 0], [1, 1], [2, 2]]), n: 3 }), i = v.yer.get(v.kac++), ol = s.gemiOlcek || 1, c = Math.cos(s.h), d = Math.sin(s.h);
      const cizilir = patla && i !== undefined;
      E.kim(benim);
      if (s.hp > 0) batan.delete(s);
      if (s.tip === 'kule' || batan.has(s)) { if (cizilir) E.rumPatla(s, [{ x: p.x, y: p.y, z: p.z }]); return; }
      const b = i === undefined ? 0 : boy(i, v.n, ol), yan = atan && (atan.x - s.x) * d + (atan.z - s.z) * c < 0 ? -1 : 1;
      E.rumIsabet(s, [{ x: s.x + c * b, y: Math.max(p.y, 4.2 * ol), z: s.z - d * b }], yan, KOR_YANMA_SN, { patla: cizilir, orta: 0 });
      const y = yanan.get(s);
      if (y) { y.kal = KOR_YANMA_SN; y.mesh = mesh; } else yanan.set(s, { mesh, kal: KOR_YANMA_SN, kor: korAl(mesh) });
    },
    yaniyorMu: s => yanan.has(s),
    guncelle(dt, T) {
      for (const [s, y] of yanan) {
        y.kal -= dt;
        if (y.kal > 0 && s.hp > 0 && y.mesh.visible && y.mesh.parent && !guvenli(s)) continue;
        const batti = s.hp <= 0; if (batti) batan.add(s);
        E.sondur(s, batti); yanan.delete(s); if (y.kor) y.kor.dolu = false;
      }
      for (const k of korlar) if (k.dolu || k.b.guc > .01 || k.acik) { k.b.guncelle(dt, T, k.mesh, k.dolu); k.acik = k.dolu || k.b.guc > .01; }
      E.guncelle(dt);
    },
    temizle() { E.temizle(); salvolar.clear(); yanan.clear(); for (const k of korlar) k.b.birak(); korlar.length = 0; }
  };
}
