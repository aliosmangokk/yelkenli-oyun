// Haritanın deniz canlıları: hangi balık nerede ve ne yapıyor. Liste ve yer hesabı shared/canliHarita.js, çizim denizCanlisi.js, av src/av.js.
// Sürünün yeri yalnız saatten hesaplanır: bütün oyuncular aynı canlıyı aynı yerde görür. Ağdan yalnız "avda" ve "alındı" haberi gelir.
import { haritaBaliklari, uyeYeri as yeri, AV_YOK } from '../../../shared/canliHarita.js';

const PENCERE = 17; // bir canlının yeni harekete karar verme aralığı (sn)
const HAREKET = [[.56, 'nefes'], [.70, 'yunus'], [.76, 'yunus3'], [.88, 'sicra'], [.93, 'dalis']]; // gerisi: suyun altında yüzmeye devam
const KISA = { yunus3: 'yunus', sicra: 'nefes', yunus: 'nefes', hucum: 'nefes', dalis: 'nefes' }, UZAKTA = 1e6;
const zar = (a, b, c) => { let h = Math.imul(a + 11, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c | 0, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function canliSurusuKur(S, R, C, { hazirOlunca = null, deniz = () => null } = {}) {
  let harita = null, no = 0, takim = []; const P = { x: 0, z: 0, h: 0, pay: 0 }, Q = { ...P }, GEMI = new Float32Array(512), DURUM = new Map(), hepsi = []; let gemiN = 0; // GEMI: denizdeki gemiler x, z · DURUM: no → avda / alındı
  async function yukle(id, bu) {
    const B = [...haritaBaliklari(id).values()]; if (!B.length) return; const { canliKur } = await import('./denizCanlisi.js'), d = deniz(id) || {};
    for (const canli of new Set(B.map(b => b.canli))) { // türler sırayla: giriş takılmasın
      if (bu !== no) return; let K = null;
      try { K = await canliKur(S, { url: `/canli/${canli.tur}.bin`, koyu: d.koyu, acik: d.acik, renk: canli.renk }); if (bu === no) await K.hazirla(R, C); } catch (e) { console.warn('deniz canlısı yüklenemedi', canli.tur, e); K?.dispose(); continue; }
      if (bu !== no) { K.dispose(); return; } // hazırlanırken başka haritaya geçildi
      const sn = Date.now() / 1000;
      for (const b of B) if (b.canli === canli) { const c = K.ekle({ olcek: b.olcek }); if (!c) break; Object.assign(c, { K, canli, bilgi: b, Y: b.Y, L: b.L, yan: b.yan, geri: b.geri, no: b.no, gezi: b.hiz, pencere: null, derin: false, v0: b.hiz / (K.klip.suz.v * c.olcek), avim: false, yok: false, kacis: 0 }); yerlestir(c, sn); hepsi.push(c); }
      takim.push(K); hazirOlunca?.();
    }
  }
  const gemiYaz = s => { if (gemiN < 510) { GEMI[gemiN++] = s.x; GEMI[gemiN++] = s.z; } };
  const yerlestir = (c, sn) => { yeri(c, sn * c.gezi % c.L, sn, P); c.x = P.x; c.z = P.z; c.h = c.hedefH = P.h; };
  function yonet(c, sn, dt, uzak) {
    const K = c.K, D = DURUM.get(c.no); if (c.avim) return; /* oyuncunun avı: av.js sürer */ c.mesgul = !!D || c.kacis > 0; // avlanamaz
    if (D && sn > D.bitis) DURUM.delete(c.no);
    else if (D?.hal === 'yok') { c.yok = true; c.x = c.z = UZAKTA; return; }
    else if (D?.hal === 'avda') { // başka kaptanın avı: onun pruvasının önünde kaçar
      const s = uzak.get(D.kim)?.s; if (!s) { c.yok = true; c.x = c.z = UZAKTA; return; }
      const tx = s.x + Math.cos(s.h) * 52, tz = s.z - Math.sin(s.h) * 52, dx = tx - c.x, dz = tz - c.z, m = Math.hypot(dx, dz); if (c.yok || m > 170) { c.x = tx; c.z = tz; c.h = s.h; c.yok = false; }
      c.hedefH = m > 6 ? Math.atan2(-dz, dx) : s.h; c.hedefY = K.sirt; c.hiz = Math.min(30, (s.v || 0) + m * .8 + 3) / (K.klip.suz.v * c.olcek); c.donmusT = sn; return;
    }
    if (c.yok) { c.yok = false; K.yuzdur(c); yerlestir(c, sn); c.dy = -14; c.hedefY = 0; }
    if (c.kacis > 0) { c.kacis -= dt; c.hedefY = -13; c.hiz = c.v0 * 1.7; if (c.kacis <= 0) { c.zipkinli = false; K.yuzdur(c); yerlestir(c, sn); c.dy = -14; } return; } // halattan kurtulan dalar, sürüsünün yanında yeniden çıkar
    const s = sn * c.gezi % c.L; yeri(c, s, sn, P);
    let dx = c.x - P.x, dz = c.z - P.z; if (dx * dx + dz * dz > 26000) { if (K.mesgul(c)) return; yerlestir(c, sn); dx = dz = 0; } // sekme uzun süre arkada kaldıysa yerine döner
    const ch = Math.cos(P.h), sh = Math.sin(P.h), on = dx * ch - dz * sh, yan = dx * sh + dz * ch;
    if (c.ad === 'suz') c.hiz = c.v0 * (1 + Math.max(-.22, Math.min(.3, -on * .008))); // hareket sürerken hız sabit: gövde kayıtlı suyundan kopmaz
    // Üstünden gemi geçiyorsa derine iner, tam orada sıçramaz
    let yakin = 1e9; if (c.gorunur) { const gx = c.x + Math.cos(c.h) * 18 * K.oran, gz = c.z - Math.sin(c.h) * 18 * K.oran; for (let i = 0; i < gemiN; i += 2) { const d = (GEMI[i] - gx) ** 2 + (GEMI[i + 1] - gz) ** 2; if (d < yakin) yakin = d; } }
    const u = sn / PENCERE + zar(c.no, 3, 0), w = Math.floor(u);
    if (c.pencere !== w) {
      const ilk = c.pencere === null; c.pencere = w;
      if (!ilk && !c.secili && !K.mesgul(c)) { // avcının yanaştığı balık yeni harekete başlamaz
        c.derin = false; const r = zar(c.no, 5, w); let ad = HAREKET.find(q => r < q[0])?.[1]; if (ad && !K.klip[ad]) ad = K.klip.hucum ? 'hucum' : 'nefes';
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
    c.hedefH = P.h + Math.atan2(yan - it, 60); if (!K.mesgul(c) && (!c.derin || c.secili)) c.hedefY = yakin < 500 && !c.secili ? -5 : 0; // tam altına girilen balık biraz iner; av menzilinden kaçmaz
  }
  return {
    /** Karede bir. Canlısı olmayan haritada ilk satırlarda döner. */
    guncelle(id, dt, t, ekranY, oyuncu, dusmanlar, uzakOyuncular) {
      if (id !== harita) { harita = id; no++; for (const K of takim) K.dispose(); takim = []; hepsi.length = 0; DURUM.clear(); yukle(id, no); }
      if (!takim.length) return; const sn = Date.now() / 1000; gemiN = 0; gemiYaz(oyuncu); for (const d of dusmanlar) if (d.mesh.visible) gemiYaz(d.s); for (const u of uzakOyuncular.values()) gemiYaz(u.s);
      for (const c of hepsi) yonet(c, sn, dt, uzakOyuncular); for (const K of takim) K.guncelle(dt, t, C, ekranY);
    },
    /** Sunucudan: { no, hal: 'avda' | 'yok' | 'serbest', kim, sn }. Kendi avın buradan yönetilmez. */
    durum(m) { if (m.hal === 'serbest') DURUM.delete(m.no); else DURUM.set(m.no, { hal: m.hal, kim: m.kim, bitis: Date.now() / 1000 + (m.sn || AV_YOK) }); },
    bul: no => hepsi.find(c => c.no === no), hepsi,
    get suru() { return takim[0] || null; }
  };
}
