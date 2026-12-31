// Haritanın deniz canlıları: hangi haritada hangi tür gezer, sürüler nerede ve ne yapıyor.
// Sürünün yeri ve hareketi yalnız saatten hesaplanır: ağ paketi yok, bütün oyuncular aynı canlıyı aynı yerde görür. Oynanışa, çarpışmaya dokunmaz.
// Gezi yolları: tools/deniz-canlisi/yol.mjs → shared/canliYollari.js. Yeni harita: buraya bir satır ekle, yolunu üret.
import { CANLI_YOLLARI } from '../../../shared/canliYollari.js';
import { KUZEY_HAVA } from './camDenizi.js';

// Sürü üyesi: yana, geriye (m), boy (1 = yetişkin erkek)
const HARITA_CANLISI = {
  map2: { url: '/canli/orka.bin', deniz: KUZEY_HAVA.deniz, suruler: [
    [[0, 0, 1], [-31, -28, .88], [28, -37, .9], [-20, -78, .85], [-36, -88, .56]],
    [[0, 0, .92], [30, -26, .86], [-27, -40, .84], [16, -80, 1]],
    [[0, 0, .87], [22, -18, .55], [-28, -44, .98]]
  ] }
};
const ARALIK = 25, PENCERE = 17; // yol noktaları (m) · bir canlının yeni harekete karar verme aralığı (sn)
const HAREKET = [[.56, 'nefes'], [.70, 'yunus'], [.76, 'yunus3'], [.88, 'sicra'], [.93, 'dalis']]; // gerisi: suyun altında yüzmeye devam
const KISA = { yunus3: 'yunus', sicra: 'nefes', yunus: 'nefes', dalis: 'nefes' };
const zar = (a, b, c) => { let h = Math.imul(a + 11, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c | 0, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// Kapalı yolun s. metresi: yer, yön, kıyı payı (Catmull-Rom)
function yolda(Y, s, o) {
  const n = Y.length, u = s / ARALIK, i = Math.floor(u), f = u - i, a = Y[((i - 1) % n + n) % n], b = Y[(i % n + n) % n], c = Y[((i + 1) % n + n) % n], d = Y[((i + 2) % n + n) % n], f2 = f * f, f3 = f2 * f;
  const kn = q => .5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f3), tr = q => .5 * (c[q] - a[q] + 2 * (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f + 3 * (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f2);
  o.x = kn(0); o.z = kn(1); o.h = Math.atan2(-tr(1), tr(0)); o.pay = b[2] + (c[2] - b[2]) * f; return o;
}

export function canliSurusuKur(S, R, C, { hazirOlunca = null } = {}) {
  let harita = null, suru = null, no = 0; const P = { x: 0, z: 0, h: 0, pay: 0 }, Q = { ...P }, GEMI = new Float32Array(512); let gemiN = 0; // denizdeki gemiler: x, z
  // Üyenin sürüdeki yeri: kıyıya yaklaşınca sıra daralır, zamanla ağır ağır kayar
  const yeri = (c, s, sn, o) => { yolda(c.Y, s - c.geri, o); const y = c.yan * Math.max(.2, Math.min(1, (o.pay - 34) / 28)) + Math.sin(sn * .05 + c.no * 2.1) * 5; o.x += Math.sin(o.h) * y; o.z += Math.cos(o.h) * y; o.pay -= Math.abs(y); return o; };
  async function yukle(A, yollar, bu) {
    const { canliKur } = await import('./denizCanlisi.js'), K = await canliKur(S, { url: A.url, koyu: A.deniz.koyu, acik: A.deniz.acik });
    if (bu !== no) { K.dispose(); return; }
    await K.hazirla(R, C); if (bu !== no) { K.dispose(); return; } // hazırlanırken başka haritaya geçildi
    const hiz = K.klip.suz.v * Math.sqrt(K.oran) * .93, sn = Date.now() / 1000;
    A.suruler.forEach((uye, g) => uye.forEach(([yan, geri, olcek], i) => {
      const Y = yollar[g]; if (!Y) return; const c = K.ekle({ olcek }); if (!c) return;
      Object.assign(c, { Y, L: Y.length * ARALIK, yan: yan * K.oran, geri: -geri * K.oran, no: g * 16 + i, pencere: null, derin: false, v0: hiz / (K.klip.suz.v * c.olcek) }); yerlestir(c, sn, hiz);
    }));
    suru.K = K; suru.hiz = hiz; hazirOlunca?.();
  }
  const gemiYaz = s => { if (gemiN < 510) { GEMI[gemiN++] = s.x; GEMI[gemiN++] = s.z; } };
  const yerlestir = (c, sn, hiz) => { yeri(c, sn * hiz % c.L, sn, P); c.x = P.x; c.z = P.z; c.h = c.hedefH = P.h; };
  function yonet(K, c, sn, hiz) {
    const s = sn * hiz % c.L; yeri(c, s, sn, P);
    let dx = c.x - P.x, dz = c.z - P.z; if (dx * dx + dz * dz > 26000) { if (K.mesgul(c)) return; yerlestir(c, sn, hiz); dx = dz = 0; } // sekme uzun süre arkada kaldıysa yerine döner
    const ch = Math.cos(P.h), sh = Math.sin(P.h), on = dx * ch - dz * sh, yan = dx * sh + dz * ch;
    if (c.ad === 'suz') c.hiz = c.v0 * (1 + Math.max(-.22, Math.min(.3, -on * .008))); // hareket sürerken hız sabit: gövde kayıtlı suyundan kopmaz
    // Üstünden gemi geçiyorsa derine iner, tam orada sıçramaz
    let yakin = 1e9; if (c.gorunur) { const gx = c.x + Math.cos(c.h) * 18 * K.oran, gz = c.z - Math.sin(c.h) * 18 * K.oran; for (let i = 0; i < gemiN; i += 2) { const d = (GEMI[i] - gx) ** 2 + (GEMI[i + 1] - gz) ** 2; if (d < yakin) yakin = d; } }
    const u = sn / PENCERE + zar(c.no, 3, 0), w = Math.floor(u);
    if (c.pencere !== w) {
      const ilk = c.pencere === null; c.pencere = w;
      if (!ilk && !K.mesgul(c)) {
        c.derin = false; const r = zar(c.no, 5, w); let ad = HAREKET.find(q => r < q[0])?.[1];
        for (; ad; ad = KISA[ad]) { // yol bu harekete yetecek kadar düz değilse daha kısası
          const D = K.klip[ad].duz * c.olcek / K.oran + 14, bx = (yeri(c, s + D, sn, Q), Q.x - c.x), bz = Q.z - c.z, b = Math.hypot(bx, bz) || 1; let olur = Q.pay > 12;
          for (let i = 1; i < 5 && olur; i++) { yeri(c, s + D * i / 5, sn, Q); olur = Q.pay - Math.abs((Q.x - c.x) * bz - (Q.z - c.z) * bx) / b > 12; } // kirişin kıyıya payı
          if (olur) break;
        }
        for (const e of K.hepsi) if (e !== c && e.Y === c.Y && Math.hypot(e.x - c.x, e.z - c.z) < 24 * K.oran) ad = null; // yanındaki çok yakınsa sıradaki aralığı bekler
        if (ad && yakin > (ad === 'nefes' ? 2500 : 8100)) { K.yap(c, ad); c.duz = K.klip[ad].duz * c.olcek / K.oran; c.derin = ad === 'dalis'; }
      }
    }
    if (c.istek) { yeri(c, s + c.duz + 10, sn, Q); c.hedefH = Math.atan2(-(Q.z - c.z), Q.x - c.x); return; } // hareketin biteceği yere hizalan
    // Yanındakine sokulmaz: yakın üyeden yana kayar
    let it = 0; for (const e of K.hepsi) if (e !== c && e.Y === c.Y) { const ex = c.x - e.x, ez = c.z - e.z, d = Math.hypot(ex, ez), R = 30 * K.oran; if (d < R) it += (ex * sh + ez * ch + (c.no > e.no ? 2 : -2) >= 0 ? 1 : -1) * (1 - d / R) * 40; }
    c.hedefH = P.h + Math.atan2(yan - it, 60); if (!K.mesgul(c) && !c.derin) c.hedefY = yakin < 1700 ? -8 : 0;
  }
  return {
    /** Karede bir. Canlısı olmayan haritada ilk satırlarda döner. */
    guncelle(id, dt, t, ekranY, oyuncu, dusmanlar, uzakOyuncular) {
      if (id !== harita) { harita = id; no++; suru?.K?.dispose(); suru = null; const A = HARITA_CANLISI[id], Y = CANLI_YOLLARI[id]; if (A && Y) { suru = { K: null, hiz: 0 }; yukle(A, Y, no).catch(e => console.warn('deniz canlısı yüklenemedi', e)); } }
      const K = suru?.K; if (!K) return; const sn = Date.now() / 1000; gemiN = 0; gemiYaz(oyuncu); for (const d of dusmanlar) if (d.mesh.visible) gemiYaz(d.s); for (const u of uzakOyuncular.values()) gemiYaz(u.s);
      for (const c of K.hepsi) yonet(K, c, sn, suru.hiz); K.guncelle(dt, t, C, ekranY);
    },
    get suru() { return suru?.K || null; }
  };
}
