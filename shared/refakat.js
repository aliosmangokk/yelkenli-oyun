// Kervan refakatçileri: sahibin iki yanında akıcı seyreder, kervana ateş açanı üstüne çeker ve vurur, ara sıra konuşur.
// Sunucu ve tek oyunculu mod aynı davranışı kullanır.
import { salvo, yeniGemi, karada, kalkanAdim, limanda, kaydir, AYAR, HARITA_YARI } from './sim.js';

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

// Sahibin yanında karaya denk gelmeyen ilk nokta (h: sahibin yumuşatılmış pruvası)
function yerBul(sahip, sira, h) {
  const c = Math.cos(h), sn = Math.sin(h), yon = Math.sign(yanC[sira]);
  for (const [i, y] of [[ileriC[sira], 60], [-46, 36], [-62 - sira * 34, 0]]) {
    const x = sahip.x + c * i + sn * y * yon, z = sahip.z - sn * i + c * y * yon;
    if (!karada(x, z, 12)) return { x, z };
  }
  return { x: sahip.x - c * 40, z: sahip.z + sn * 40 };
}

export function refakatGemiKur(tip, sira, sahip) {
  const t = REFAKAT_TIPLERI[tip] || REFAKAT_TIPLERI.altin, p = yerBul(sahip, sira, sahip.h);
  return yeniGemi({
    x: p.x, z: p.z, h: sahip.h, tip: 'refakat', sv: t.sv, maxHp: t.maxHp, hp: t.maxHp, zirh: t.zirh, gemiOlcek: t.olcek,
    refTip: tip, refH: sahip.h, cd: 1, sozCd: 1.5 + sira * 14, sozTur: sira ? 'yol' : 'basla'
  });
}

// Gemiye en son vuranın kimliği (isabet() kaydı 4 sn tutar)
export function sonSaldiran(s, simdiMs = Date.now()) {
  let id = '', en = simdiMs - 4000;
  for (const k in s._saldiranlar) if (s._saldiranlar[k] > en) { en = s._saldiranlar[k]; id = k; }
  return id;
}

// Hedef noktaya sahibin hızıyla birlikte kayar: hız ve dönüş hep yumuşak değişir, dur-kalk yapmaz
function suzul(E, sahip, p, dt) {
  const sv = sahip.hp > 0 ? sahip.v || 0 : 0;
  const ex = p.x - E.x, ez = p.z - E.z, uzak = Math.hypot(ex, ez);
  let vx = Math.cos(sahip.h) * sv + ex * 0.55, vz = -Math.sin(sahip.h) * sv + ez * 0.55;
  const enHizli = Math.max(AYAR.azamiHiz, sv) * 1.3, istek = Math.hypot(vx, vz);
  let hiz = Math.min(enHizli, istek);
  if (sv < 1 && uzak < 7) hiz = 0;
  const pruva = hiz > 1.2 ? Math.atan2(-vz, vx) : E.h, fark = aci(pruva - E.h);
  const donus = Math.max(-1.25, Math.min(1.25, fark * 1.9));
  E.turn = yakinlas(E.turn || 0, donus, 2.6 * dt);
  E.h += E.turn * dt;
  hiz *= Math.max(0.35, Math.cos(Math.min(1.4, Math.abs(fark)))); // sert dönüşte yavaşlar
  E.v = yakinlas(E.v, hiz, 15 * dt);
  const [nx, nz] = kaydir(E, E.x + Math.cos(E.h) * E.v * dt, E.z - Math.sin(E.h) * E.v * dt, false, dt);
  E.x = Math.max(-HARITA_YARI, Math.min(HARITA_YARI, nx));
  E.z = Math.max(-HARITA_YARI, Math.min(HARITA_YARI, nz));
  E.open += ((E.v > 1.5 ? 1 : .4) - E.open) * Math.min(1, dt * 1.6);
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
  if (uzak > 330) { E.x = p.x; E.z = p.z; E.h = sahip.h; E.v = sahip.v || 0; }
  else if (H && uzak < 130) {
    // Hedefle sahibin arasına girer
    const d = Math.hypot(H.x - sahip.x, H.z - sahip.z) || 1, k = Math.min(58, d * 0.45);
    const ux = (H.x - sahip.x) / d, uz = (H.z - sahip.z) / d, y = sira % 2 ? -26 : 26;
    const q = { x: sahip.x + ux * k - uz * y, z: sahip.z + uz * k + ux * y };
    if (!karada(q.x, q.z, 12)) p = q;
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
