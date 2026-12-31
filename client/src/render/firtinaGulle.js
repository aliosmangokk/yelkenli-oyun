// Fırtına Çağıran'ın oyundaki görüntüsü: elektrikli gülleler, gemide biriken yük, dördüncü salvodaki şimşekler.
// Yalnız çizer. Biriken hasar, patlama ve 8 saniyelik bağ shared/sim.js'tedir (firtinaYukle).
// Çizim motoru Kor Güllesi'yle ortaktır (E); elektriğin yürüdüğü yollar türün hazır kalıbından gelir (elektrikKalibi.js).
import { elektrikKalibi } from './elektrikKalibi.js';
import { FIRTINA_BAG_SN, FIRTINA_YUK_SALVO } from '../../../shared/atisMekanik.js';

const TOP = 5;       // bir salvoda görünen en çok elektrikli gülle; kalan gülleler görünmez, hasarları aynen işler
const TOP_UZAK = 3;  // atan ya da vurulan ben değilsem
const ISKA_M = 3;    // isabet eden gülle gemi ortasına en çok ~1,9 m, ıskalayan en az ~7,8 m düşer (shared/sim.js salvo)

// E: yeniGulleEfekt motoru · guvenli(s): gemi limanda mı · gorunur(x,z): nokta ekranda mı · meshBul(s): geminin görüntüsü
export function firtinaGulleKur(E, { guvenli, gorunur, meshBul }) {
  const salvolar = new Map(); // salvo no → { son: son uçan gülle, vurdu, benim }
  const salvoAl = no => { let v = salvolar.get(no); if (!v) { if (salvolar.size > 160) salvolar.delete(salvolar.keys().next().value); salvolar.set(no, v = { son: null, vurdu: false }); } return v; };
  const yuklu = new Map();    // gemi durumu → { mesh, kal: bağın kalanı, kaptan: atan → kaçıncı salvo }
  const enCok = y => { let m = 0; for (const k of y.kaptan.values()) if (k > m) m = k; return m; };

  return {
    // Ateşlenen salvo havuza girmeden önce: hangi gülleler görünecek. İsabet edenler önce gelir
    diz(liste, benim) {
      const vuran = [], iska = [], n = benim ? TOP : TOP_UZAK;
      for (const g of liste) { g.korSira = -1; (Math.hypot(g.sapX || 0, g.sapZ || 0) > ISKA_M ? iska : vuran).push(g); }
      const m = Math.min(n, vuran.length);
      for (let i = 0; i < m; i++) { const g = vuran[Math.floor(i * vuran.length / m)]; g.korSira = i; g.korAdet = m; }
      for (let i = 0; i < iska.length && m + i < n; i++) { iska[i].korSira = m + i; iska[i].korAdet = 0; }
    },
    // Gülle namludan çıktı. s: hedefin canlı durumu ya da null
    at(B, s, no, benim) {
      if (s && s.tip !== 'kule') { const m = meshBul(s); if (m) elektrikKalibi.hazirla(m); } // kalıp gülle havadayken çıkar
      if (B.korSira < 0 || !(gorunur(B.ox, B.oz) || gorunur(B.px, B.pz))) return null;
      const kule = s?.tip === 'kule', ol = kule ? 1 : s?.gemiOlcek || 1, iska = !s || !B.korAdet, v = no ? salvoAl(no) : { son: null };
      const yan = s && (B.ox - s.x) * Math.sin(s.h) + (B.oz - s.z) * Math.cos(s.h) < 0 ? -1 : 1;
      E.kim(benim);
      return v.son = E.firtinaUcus({ x: B.ox, y: B.oy, z: B.oz }, s, { x: B.px, z: B.pz }, B.h, B.ft, { gec: -B.t, es: v.son,
        boy: iska || kule ? 0 : ((B.korSira + .5) / B.korAdet - .5) * 12 * ol, yanal: iska || kule ? 0 : yan * 2.4 * ol,
        y: iska ? .5 : kule ? B.py : (2.2 + Math.random() * 1.4) * ol, dx: iska ? B.sapX : 0, dz: iska ? B.sapZ : 0 });
    },
    // Gülle gemiye değdi (kalkana çarpan ve şarapnel sıçraması buraya gelmez). kac: firtinaYukle'nin sonucu · atan: yükün sahibi · patla: false ise vuruşu başka efekt çizer
    // izle(p): şimşeğin yaktığı yer
    isabet(s, mesh, p, { no = 0, kac = 0, atan = '', benim = false, patla = true, izle = null } = {}) {
      const v = no ? salvoAl(no) : { vurdu: false }, n = [{ x: p.x, y: Math.max(p.y, 2.4 * (s.gemiOlcek || 1)), z: p.z }];
      E.kim(benim);
      if (s.tip === 'kule' || s.hp <= 0 && kac <= FIRTINA_YUK_SALVO || !kac || v.vurdu === kac) { if (patla) E.firtinaDegdi(s, n); return; }
      v.vurdu = kac; // aynı salvonun sonraki gülleleri yalnız kendi küçük çakmasını yapar
      let y = yuklu.get(s); if (!y) yuklu.set(s, y = { mesh, kal: 0, kaptan: new Map() });
      y.mesh = mesh; y.benim = benim; y.kal = FIRTINA_BAG_SN;
      if (kac <= FIRTINA_YUK_SALVO) { y.kaptan.set(atan, kac); E.firtinaIsabet(s, mesh, n, enCok(y), FIRTINA_BAG_SN); return; }
      y.kaptan.delete(atan); E.firtinaIsabet(s, mesh, n, kac, FIRTINA_BAG_SN, izle);
      const m = enCok(y); if (m) E.firtinaYuk(s, mesh, m, FIRTINA_BAG_SN); // başka kaptanın yükü gemide durur
    },
    // Gemi herhangi bir hasar aldı: bağ baştan başlar
    tazele(s) { const y = yuklu.get(s); if (y) { y.kal = FIRTINA_BAG_SN; E.firtinaTazele(s, FIRTINA_BAG_SN); } },
    yuk: s => { const y = yuklu.get(s); return y ? enCok(y) : 0; },
    guncelle(dt) {
      for (const [s, y] of yuklu) {
        y.kal -= dt;
        if (s.hp > 0 && y.mesh.visible && y.mesh.parent && !guvenli(s)) { if (y.kal > 0 || E.firtinaVar(s)) { if (y.kal <= 0) y.kaptan.clear(); continue; } }
        E.kim(y.benim); E.firtinaSondur(s, s.hp <= 0); yuklu.delete(s);
      }
    },
    temizle() { salvolar.clear(); yuklu.clear(); }
  };
}
