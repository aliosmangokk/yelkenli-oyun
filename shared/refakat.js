// Kervan refakatçileri: sahibin iki yanında akıcı seyreder, adaların etrafından A* ile dolanır, kervana ateş açanı üstüne çeker ve vurur, ara sıra konuşur.
// Sunucu ve tek oyunculu mod aynı davranışı kullanır.
import { salvo, yeniGemi, karada, gorusAcik, yolBul, karadanCikar, kacisNoktasi, kalkanAdim, limanda, kaydir, AYAR, HARITA_YARI } from './sim.js';

export const REFAKAT_TIPLERI = {
  altin: { ad: 'Altın Muhafız', gemiModeli: 'kalyon', sv: 4, maxHp: 900, zirh: 5, salvoHasar: 50, gulle: 2, olcek: 1.12, renk: '#f2c864' },
  inci: { ad: 'İnci Muhafız', gemiModeli: 'elit_gemi', sv: 6, maxHp: 1500, zirh: 8, salvoHasar: 81, gulle: 3, olcek: 1.18, renk: '#7ee4ff' }
};
const SOZLER = {
  basla: ['Kervan bize emanet, yelken aç kaptan!', 'Yanındayız kaptan, yola çıkalım!'],
  yol: ['Ufuk temiz kaptan.', 'Rotayı koru, arkan bizde.', 'Bu mal limana varacak!', 'Gözünüz açık olsun çocuklar!'],
  savas: ['Kervana dokunan batar!', 'Arkamıza geç kaptan, bizde!', 'Topçular, bordaya!'],
  yarali: ['Su alıyoruz, dayanın!', 'Gövde delindi, ateşi kesmeyin!'],
  temiz: ['Deniz temiz, yola devam!', 'Bir daha gelemezler kaptan!']
};
const MENZIL = 118, TAKIP = 240, KILIT_SN = 10, ATIS_ARALIK = 3.2;
const ileriC = [-8, -14], yanC = [60, -60];
const aci = a => Math.atan2(Math.sin(a), Math.cos(a));
const yakinlas = (a, b, enCok) => a + Math.max(-enCok, Math.min(enCok, b - a));
const sinirIcinde = (x, z, pay = 18) => Math.abs(x) <= HARITA_YARI - pay && Math.abs(z) <= HARITA_YARI - pay;

// Sahibin yanında karaya denk gelmeyen, harita sınırı içinde ve görüş hattı açık ilk nokta
function yerBul(sahip, sira, h) {
  const c = Math.cos(h), sn = Math.sin(h), yon = Math.sign(yanC[sira] || 1);
  // Harita kenarında arka taraf dışarı taşabilir: yan + ileri-yan + dar yan + arka kademe adayları (iki muhafız asla çakışmaz)
  const adaylar = [
    [ileriC[sira] ?? -10, 60 * yon],
    [ileriC[sira] ?? -10, 42 * yon],
    [22, 46 * yon],
    [-38, 36 * yon],
    [36, 28 * yon],
    [-44 - sira * 28, 18 * yon],
    [-58 - sira * 32, 0],
    [32 + sira * 24, 14 * yon]
  ];
  for (const [pay, gorusPay] of [[12, 8], [8, 4]]) {
    for (const [i, y] of adaylar) {
      const x = sahip.x + c * i + sn * y, z = sahip.z - sn * i + c * y;
      if (sinirIcinde(x, z, 18) && !karada(x, z, pay) && gorusAcik(sahip.x, sahip.z, x, z, gorusPay)) return { x, z };
    }
  }
  // Çok dar koy/liman çıkışında: iki muhafız ters açılardan halka aramasıyla güvenli açık su bulur
  const bazAci = h + (sira % 2 ? -Math.PI * 0.5 : Math.PI * 0.5);
  for (const r of [28, 40, 54]) {
    for (let k = 0; k < 12; k++) {
      const a = bazAci + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 6);
      const x = sahip.x + Math.cos(a) * r, z = sahip.z - Math.sin(a) * r;
      if (sinirIcinde(x, z, 16) && !karada(x, z, 7) && gorusAcik(sahip.x, sahip.z, x, z, 3)) return { x, z };
    }
  }
  const lim = HARITA_YARI - 18;
  return {
    x: Math.max(-lim, Math.min(lim, sahip.x + sn * 16 * yon)),
    z: Math.max(-lim, Math.min(lim, sahip.z + c * 16 * yon))
  };
}

export function refakatGemiKur(tip, sira, sahip) {
  const t = REFAKAT_TIPLERI[tip] || REFAKAT_TIPLERI.altin, p = yerBul(sahip, sira, sahip.h);
  return yeniGemi({
    x: p.x, z: p.z, h: sahip.h, tip: 'refakat', sv: t.sv, maxHp: t.maxHp, hp: t.maxHp, zirh: t.zirh, gemiOlcek: t.olcek,
    refTip: tip, refH: sahip.h, cd: 1, sozCd: 1.5 + sira * 14, sozTur: sira ? 'yol' : 'basla',
    capaX: p.x, capaZ: p.z, durT: 0
  });
}

// Gemiye en son vuranın kimliği (isabet() kaydı 4 sn tutar)
export function sonSaldiran(s, simdiMs = Date.now()) {
  let id = '', en = simdiMs - 4000;
  for (const k in s._saldiranlar) if (s._saldiranlar[k] > en) { en = s._saldiranlar[k]; id = k; }
  return id;
}

// Ortak dümen ve kıyı-güvenli hareket adımı
function adimAt(E, vx, vz, enHizli, durEsik, dt, darGecis = false) {
  let hiz = Math.min(enHizli, Math.hypot(vx, vz));
  if (durEsik) hiz = 0;
  const pruva = hiz > 1.2 ? Math.atan2(-vz, vx) : E.h, fark = aci(pruva - E.h);
  const donus = Math.max(-1.6, Math.min(1.6, fark * 2.2));
  E.turn = yakinlas(E.turn || 0, donus, 3.4 * dt);
  E.h += E.turn * dt;
  hiz *= Math.max(0.32, Math.cos(Math.min(1.4, Math.abs(fark)))); // sert dönüşte yavaşlar
  E.v = yakinlas(E.v, hiz, 18 * dt);
  const [nx, nz] = kaydir(E, E.x + Math.cos(E.h) * E.v * dt, E.z - Math.sin(E.h) * E.v * dt, !darGecis, dt);
  const sinir = HARITA_YARI - 10;
  E.x = Math.max(-sinir, Math.min(sinir, nx));
  E.z = Math.max(-sinir, Math.min(sinir, nz));
  E.open += ((E.v > 1.5 ? 1 : .4) - E.open) * Math.min(1, dt * 1.6);
}

// Açık denizde sahibin hızıyla birlikte kayar; arada ada varsa A* rotasıyla adanın etrafından dolanır
function suzul(E, sahip, p, dt) {
  const sv = sahip.hp > 0 ? sahip.v || 0 : 0;
  const enHizli = Math.max(AYAR.azamiHiz, sv) * 1.3;
  // Karaya sürtüp içeri girdiyse önce yumuşakça açık suya çıkar
  if (E.cikis || karada(E.x, E.z, 6)) {
    karadanCikar(E, 14, false, dt);
    return;
  }
  // Kıyıya takılma kaçışı aktifse önce açıktan sıyrıl
  if (E.refKacis) {
    E.refKacis.t -= dt;
    const kx = E.refKacis.x - E.x, kz = E.refKacis.z - E.z;
    if (E.refKacis.t <= 0 || Math.hypot(kx, kz) < 10) {
      E.refKacis = null;
      E.refYol = null; E.refYolH = null;
    } else {
      adimAt(E, kx * 1.8, kz * 1.8, enHizli, false, dt, true);
      return;
    }
  }

  const ex = p.x - E.x, ez = p.z - E.z, uzak = Math.hypot(ex, ez);
  // 16 m kıyı payı: npcUcKara pruva kilidine girmeden önce A* rotasına geçer
  const acikHat = uzak < 14 || gorusAcik(E.x, E.z, p.x, p.z, 16);

  if (acikHat) {
    E.refYol = null;
    E.refYolH = null;
    const vx = Math.cos(sahip.h) * sv + ex * 0.65, vz = -Math.sin(sahip.h) * sv + ez * 0.65;
    adimAt(E, vx, vz, enHizli, sv < 1 && uzak < 7, dt);
  } else {
    // Arada ada/kara var: A* ile etrafından dolan; dar boğazda NPC payı dev dolaşım yaparsa sahibin geçtiği dar kanaldan izle
    E.refYolT = (E.refYolT || 0) - dt;
    const degisti = !E.refYolH || Math.hypot(E.refYolH.x - p.x, E.refYolH.z - p.z) > 22;
    if ((!E.refYol || !E.refYol.length || degisti) && E.refYolT <= 0) {
      const yolBoy = y => {
        if (!y || !y.length) return 1e9;
        let t = Math.hypot(y[0].x - E.x, y[0].z - E.z);
        for (let i = 1; i < y.length; i++) t += Math.hypot(y[i].x - y[i - 1].x, y[i].z - y[i - 1].z);
        return t;
      };
      let y = yolBul(E.x, E.z, p.x, p.z, true);
      let dar = false;
      if (!y || yolBoy(y) > uzak * 2.0 + 110) {
        const y2 = yolBul(E.x, E.z, p.x, p.z, false) || yolBul(E.x, E.z, sahip.x, sahip.z, false);
        if (y2 && (!y || yolBoy(y2) < yolBoy(y) * 0.72)) { y = y2; dar = true; }
      }
      E.refYol = y || null;
      E.refYolDar = dar;
      E.refYolH = { x: p.x, z: p.z };
      E.refYolT = 0.35;
    }
    if (E.refYol && E.refYol.length) {
      while (E.refYol.length > 1) {
        const d0 = Math.hypot(E.refYol[0].x - E.x, E.refYol[0].z - E.z);
        if (d0 < 10 || (d0 < 20 && gorusAcik(E.x, E.z, E.refYol[1].x, E.refYol[1].z, E.refYolDar ? 7 : 14))) E.refYol.shift();
        else break;
      }
      const w = E.refYol[0];
      const wx = w.x - E.x, wz = w.z - E.z, wd = Math.hypot(wx, wz) || 1;
      const hizHedef = Math.max(AYAR.azamiHiz * 0.96, sv * 1.2, Math.min(enHizli, uzak * 0.8));
      adimAt(E, (wx / wd) * hizHedef, (wz / wd) * hizHedef, enHizli, false, dt, !!E.refYolDar || (E.durT || 0) > 0.35);
    } else {
      const vx = ex * 0.9, vz = ez * 0.9;
      adimAt(E, vx, vz, enHizli, sv < 1 && uzak < 7, dt, true);
    }
  }

  // Gerçek ilerleme takibi: kıyıda 3.5 m içinde salınan gemi hemen kaçış manevrasına girer
  if (uzak > 28 && Math.hypot(E.x - (E.capaX ?? E.x), E.z - (E.capaZ ?? E.z)) <= 3.5) {
    E.durT = (E.durT || 0) + dt;
    if (E.durT > 0.65) {
      const k = kacisNoktasi(E, true);
      if (k) { k.t = 0.95; E.refKacis = k; }
      E.refYol = null; E.refYolH = null; E.refYolT = 0; E.durT = 0;
    }
  } else {
    E.durT = 0; E.capaX = E.x; E.capaZ = E.z;
  }
}

const soyle = (E, tur, rnd, bekle) => { E.sozCd = bekle; const l = SOZLER[tur]; E.soz = l[Math.floor(rnd() * l.length)]; };

// hedefAl(id): saldırabileceği geminin durumu veya null. tehditAl(): sahibine top doğrultan geminin kimliği veya ''.
// Döner: { atis, hedefId } veya null. Söyleyecek sözü varsa E.soz dolar; çağıran gösterip boşaltır.
export function refakatAdim(E, sahip, sira, hedefAl, dt, rnd = Math.random, tehditAl = null) {
  if (E.hp <= 0) {
    E.dead += dt; E.v *= Math.exp(-3 * dt);
    return null;
  }
  const vuran = sonSaldiran(sahip) || sonSaldiran(E);
  const yeni = vuran && hedefAl(vuran) ? vuran : E.refKilit > 0 ? '' : tehditAl?.() || '';
  if (yeni && hedefAl(yeni)) { E.refHedef = yeni; E.refKilit = KILIT_SN; }
  E.refKilit = Math.max(0, (E.refKilit || 0) - dt);
  let H = E.refKilit > 0 && E.refHedef ? hedefAl(E.refHedef) : null;
  if (H && (H.hp <= 0 || limanda(H.x, H.z) || Math.hypot(H.x - sahip.x, H.z - sahip.z) > TAKIP)) H = null;

  // Konuşma: savaş başı, ağır yara ve savaş sonu hemen; yol sözleri seyrek ve sırayla
  E.sozCd = (E.sozCd ?? 6) - dt;
  if (H && !E.savasta) { E.savasta = true; if (sira === 0) soyle(E, 'savas', rnd, 20); }
  else if (!H && E.savasta) { E.savasta = false; if (sira === 0) soyle(E, 'temiz', rnd, 24); }
  if (E.hp < E.maxHp * 0.35 && !E.yaraliDedi) { E.yaraliDedi = true; soyle(E, 'yarali', rnd, 20); }
  if (E.sozCd <= 0 && !H) { soyle(E, E.sozTur || 'yol', rnd, 34 + rnd() * 16); E.sozTur = 'yol'; }

  const uzak = Math.hypot(E.x - sahip.x, E.z - sahip.z);
  E.refH = (E.refH ?? sahip.h) + aci(sahip.h - (E.refH ?? sahip.h)) * (1 - Math.exp(-1.1 * dt)); // sahip dönünce yeri savrulmaz
  let p = yerBul(sahip, sira, E.refH);
  if (uzak > 360) {
    E.x = p.x; E.z = p.z; E.h = sahip.h; E.v = sahip.v || 0;
    E.refYol = null; E.refYolH = null; E.refKacis = null; E.durT = 0; E.capaX = p.x; E.capaZ = p.z;
  } else if (H && uzak < 130) {
    // Hedefle sahibin arasına girer
    const d = Math.hypot(H.x - sahip.x, H.z - sahip.z) || 1, k = Math.min(58, d * 0.45);
    const ux = (H.x - sahip.x) / d, uz = (H.z - sahip.z) / d, y = sira % 2 ? -26 : 26;
    const q = { x: sahip.x + ux * k - uz * y, z: sahip.z + uz * k + ux * y };
    if (sinirIcinde(q.x, q.z, 18) && !karada(q.x, q.z, 12) && gorusAcik(sahip.x, sahip.z, q.x, q.z, 6)) p = q;
  }
  suzul(E, sahip, p, dt);
  kalkanAdim(E, dt);
  E.cd -= dt;
  if (!H || E.cd > 0 || limanda(E.x, E.z) || Math.hypot(H.x - E.x, H.z - E.z) > MENZIL) return null;
  E.cd = ATIS_ARALIK;
  E.sonAtisSure = 0;
  const t = REFAKAT_TIPLERI[E.refTip] || REFAKAT_TIPLERI.altin;
  const top = Math.round(t.salvoHasar / t.gulle);
  const atis = salvo(E.x, E.z, E.h, H.x, H.z, 'e', rnd, 0, false, 1, 'demir', t.gulle,
    { gulleHasar: top, hasar: top, zorlaVurur: true, isabet: 100, kritik: 0, canCalma: 0, zirhDelme: 0 });
  return { atis, hedefId: E.refHedef };
}
