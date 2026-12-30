// Kaptan aklı: NPC gemisinin ne yapacağına karar verir (gez, gözle, koru, savaş, çekil, toparlan) ve dümeni gerçek gemi gibi çevirir.
// shared/sim.js → dusmanAdim çağırır; çevrimdışı oyun ve sunucu aynı kodu kullanır. Yalnız `akil` alanı olan gemilerde çalışır
// (boss, kule, Filo Adası savunma gemisi ve kervan refakatçisi eski düzende kalır).
// E.akil.is: 'nobet' kendi sularındaki geçitleri bekler · 'devriye' komşu adalar arasında gezer · 'kolacan' bütün haritayı dolaşır
import { karada, kiyiMesafe, gorusAcik, limanda, limanNpcSinir, suBagliMi, kusakUygunMu, npcKaraPay, npcUcKara, grupBasi, safHedefi, rotaHedefi, HARITA_YARI, LIMAN } from './sim.js';

// Aile karakteri. korku: canı bu oranın altına inen gemi bir kez geri çekilir (0 = sonuna kadar dövüşür)
// hat: dövüşte de önderin ardında tek sıra kalır · fedai: kendini hazine gemisine siper eder · nazik: ilk harita, sarma ve siper yok
const KARAKTER = {
  santorini_filo: { korku: 0, nazik: true },
  kuzey_filo: { korku: .25 },
  lotus: { korku: .25 },
  kizilbas: { korku: 0 },
  sis_kurtlari: { korku: .35 },
  altin_kervan: { korku: .2, fedai: true },
  kara_fener: { korku: .25 },
  yesim_nobet: { korku: 0, hat: true },
  batik_tac: { korku: 0 },
  ruh_filo: { korku: 0 },
  herkul_sutunlari: { korku: .2 },
  apofis_filosu: { korku: .25 },
  anansi_kardesligi: { korku: .3 },
  mamut_disi: { korku: 0 },
  lanetli_kurkculer: { korku: .3 },
  muson_kaplanlari: { korku: .3 },
  dokuz_kuyruk: { korku: .35 },
  guneyin_disleri: { korku: .2 }
};
const VARSAYILAN = { korku: .25 };

const KARAR_SAVAS = .22, KARAR_SAF = .3, KARAR_GEZI = .45; // sn: kaptan bu aralıkla düşünür
const CEKIL_SN = 9, KOSE_M = 42;       // geri çekilme süresi · bu kadar sokulan düşmana dönüp dövüşür
const ONARIM_BEKLE = 10, ONARIM_ORAN = .02; // son yaradan bu kadar sn sonra saniyede canının %2'si
const GOZ_M = 165, GOZ_SN = 10;         // yabancı gemiyi fark etme uzaklığı · yanında gitme süresi
const LIMAN_ACIK_M = 260;               // geziler ana limanın önünden geçmez

const fark = a => Math.atan2(Math.sin(a), Math.cos(a));
const sinirla = (x, a, b) => x < a ? a : x > b ? b : x;
const uzak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const yonHedef = (E, h, L) => { E.wx = E.x + Math.cos(h) * L; E.wz = E.z - Math.sin(h) * L; };
const bas = (a, b) => Math.atan2(-(b.z - a.z), b.x - a.x); // a'dan b'ye pruva açısı

// ---- Dümen ----
// h yönünde L m ileri açık mı? Kıyıya zaten sokulmuş gemi, daha fazla yaklaşmayan yönü açık sayar
const YOKLA = [14, 26, 40, 54];
function yonAcik(E, h, L, pay) {
  const c = Math.cos(h), s = -Math.sin(h);
  for (let i = 0; i < YOKLA.length && (i === 0 || YOKLA[i] <= L + 8); i++) if (karada(E.x + c * YOKLA[i], E.z + s * YOKLA[i], pay)) return false;
  return true;
}
const SAPMA = [.3, .6, .9, 1.2, 1.55, 1.95, 2.4];
// İstenen yön karaya çıkıyorsa en az sapan açık yön; dönülen taraf korunur, gemi kıyıda bir o yana bir bu yana dönmez
function acikYon(E, h, L) {
  const pay = Math.min(npcKaraPay(E), kiyiMesafe(E.x, E.z) / .94 - 4.2);
  if (yonAcik(E, h, L, pay)) { E.kivrim = 0; return h; }
  const ilk = E.kivrim || (fark(E.h - h) >= 0 ? 1 : -1);
  for (const s of SAPMA) for (const y of [ilk, -ilk]) if (yonAcik(E, h + y * s, Math.min(L, 40), pay)) { E.kivrim = y; return h + y * s; }
  return null;
}
// Yolları kesişecek gemiler çarpışmadan önce açılır: en yakın geçiş anına bakılır, kafa kafaya gelen ikisi de aynı yana kırar
function kacinma(E, digerleri, p, sonuc) {
  const c = Math.cos(E.h), sn = Math.sin(E.h), vx0 = E.v * c, vz0 = -E.v * sn, oE = E.gemiOlcek || 1;
  let ek = 0, fren = 1;
  const bak = (s, guv) => {
    const dx = s.x - E.x, dz = s.z - E.z, d2 = dx * dx + dz * dz;
    if (d2 > 9000) return;
    const sv = s.v || 0, sh = s.h || 0, vx = sv * Math.cos(sh) - vx0, vz = -sv * Math.sin(sh) - vz0, vv = vx * vx + vz * vz;
    const t = vv > .5 ? sinirla(-(dx * vx + dz * vz) / vv, 0, 6) : 0;
    const cx = dx + vx * t, cz = dz + vz * t, dc = Math.hypot(cx, cz);
    if (dc >= guv) return;
    const onde = dx * c - dz * sn; // öteki önümde mi (m)
    if (onde < -8 && d2 > guv * guv * .5) return; // arkadan gelen kendisi kaçınır
    const yana = -(cx * sn + cz * c); // + : öteki, pruvamın arttığı yanda geçecek
    const guc = (1 - dc / guv) * (1 - t / 7.5);
    ek += (yana > -3 ? -1 : 1) * guc * 1.5;
    if (onde > 0 && t < 3) fren = Math.min(fren, 1 - guc * .45);
  };
  if (digerleri) for (let i = 0; i < digerleri.length; i++) {
    const s = digerleri[i].s;
    if (s !== E && s.hp > 0 && s.tip !== 'kule') bak(s, 15.5 * (oE + (s.gemiOlcek || 1)) + 2);
  }
  if (p && p.hp > 0 && Number.isFinite(p.v)) bak(p, 13 * (oE + (p.gemiOlcek || 1)));
  sonuc.ek = sinirla(ek, -1.1, 1.1); sonuc.fren = fren;
}
// Kıyıya dayanıp dönemeyen gemi durur; dönecek yer açılana kadar yavaşça denize, olmazsa kıçına doğru süzülür (4 m/sn)
function kiyidanAcil(E, dt) {
  const gx = kiyiMesafe(E.x + 5, E.z) - kiyiMesafe(E.x - 5, E.z), gz = kiyiMesafe(E.x, E.z + 5) - kiyiMesafe(E.x, E.z - 5), g = Math.hypot(gx, gz);
  const c = Math.cos(E.h), s = -Math.sin(E.h), uc = npcUcKara(E, E.x, E.z, E.h), pay = Math.min(npcKaraPay(E), kiyiMesafe(E.x, E.z)) - 2;
  const it = (x, z) => {
    x = E.x + x * 4 * dt; z = E.z + z * 4 * dt;
    if (karada(x, z, pay) || npcUcKara(E, x, z, E.h) > uc) return false;
    E.x = x; E.z = z;
    return true;
  };
  (g > .01 && it(gx / g, gz / g)) || it(-c, -s) || it(c, s);
}
const _k = { ek: 0, fren: 1 };
// Dümeni w noktasına çevirir; dönüş hızla başlamaz, ivmelenir ve hedefe yaklaşınca söner. Kalan açıyı döndürür
export function kaptanDumen(E, w, dt, digerleri, p) {
  const olcek = E.gemiOlcek || 1, cevik = sinirla(1.2 / olcek, .6, 1.1), kacis = !!E.kacis;
  let da = 0;
  if (w) {
    let h = Math.atan2(-(w.z - E.z), w.x - E.x);
    if (!kacis) {
      kacinma(E, digerleri, p, _k);
      E.kacFren = _k.fren;
      const yol = acikYon(E, h + _k.ek, Math.hypot(w.x - E.x, w.z - E.z));
      if (yol !== null) h = yol;
      E.onuKapali = yol === null ? (E.onuKapali || 0) + dt : 0;
    } else { E.kacFren = 1; E.onuKapali = 0; }
    da = fark(h - E.h);
  }
  const azami = (kacis ? 1.7 : E.savasta || E.cekT > 0 ? 1 : .78) * cevik, ivme = (kacis ? 4.5 : 1.9) * cevik, ab = Math.abs(da);
  const istek = Math.sign(da) * Math.min(azami, ab * 2.2, Math.sqrt(1.3 * ivme * ab));
  E.dumen = (E.dumen || 0) + sinirla(istek - (E.dumen || 0), -ivme * dt, ivme * dt);
  let tr = E.dumen * dt;
  // Dönüş pruvayı ya da kıçı karaya sokacaksa gemi önce kıyıdan uzaklaşır
  E.dayandi = !!tr && npcUcKara(E, E.x, E.z, E.h + tr) > npcUcKara(E, E.x, E.z, E.h);
  if (E.dayandi) { tr = 0; E.dumen = 0; E.v *= Math.max(0, 1 - 6 * dt); kiyidanAcil(E, dt); }
  E.h += tr;
  E.turn = (E.turn || 0) + (E.dumen - (E.turn || 0)) * (1 - Math.exp(-6 * dt));
  return da;
}
// Hedef bordada mı? Toplar yanda: burnu ya da kıçı dönük gemi ateş edemez
export const bordadaMi = (E, p) => Math.abs(Math.cos(bas(E, p) - E.h)) < .766; // 40°–140°

// ---- Karar ----
// durum: { ed, kiskirtildi, avci, siraBekler, hedefLimanda, savunmaBekle }
export function kaptanAdim(E, p, dt, rnd, digerleri, durum) {
  const K = KARAKTER[E.aileId] || VARSAYILAN;
  E.sonHasarSure = E.hp < E.sonHp - .01 ? 0 : Math.min(99, (E.sonHasarSure ?? 99) + dt);
  if (E.sonHasarSure > ONARIM_BEKLE && !(E.saldiriSure > 0) && E.hp < E.maxHp) E.hp = Math.min(E.maxHp, E.hp + E.maxHp * ONARIM_ORAN * dt);
  E.sonHp = E.hp;
  if (E.kacti && E.hp > E.maxHp * .9) E.kacti = false;
  if (E.cekT > 0) E.cekT = Math.max(0, E.cekT - dt);
  if (E.gozCd > 0) E.gozCd -= dt;
  if (E.birakT > 0) E.birakT -= dt;
  if (E.yonT > 0) E.yonT -= dt;
  if (E.acT > 0) E.acT -= dt;
  if (E.bekT > 0) E.bekT -= dt;
  if (E.wt > 0) return;
  E.hizIst = 1;

  const onder = grupBasi(E, digerleri), oran = E.hp / E.maxHp;
  const { ed, kiskirtildi, avci } = durum;
  const olabilir = E.tip !== 'tuccar' && !!p && p.hp > 0 && !durum.hedefLimanda && !E.ateskesHedef && !durum.savunmaBekle && !durum.siraBekler;
  let savas = false;
  if (olabilir) {
    if (avci) savas = true;
    else if (kiskirtildi || E.rakipKilit) savas = ed < (E.savunmaModu ? E.takipGorus || 240 : Math.max(E.agresifGorus || 155, 310));
    else if (!E.savunmaModu && !(E.birakT > 0)) savas = ed < (E.agresifGorus || 155) + (E.savasta ? 30 : 0) && (E.savasta || gorusAcik(E.x, E.z, p.x, p.z, 3));
  }
  // Vurulmadan sürdürülen kovalama uzamaz: yetişemeyen ya da kendi sularından çok ayrılan gemi işine döner
  if (savas && !E.savunmaModu && !avci && !E.yardimDost && E.sonHasarSure > 10) {
    E.kovT = ed > 110 ? (E.kovT || 0) + KARAR_SAVAS : 0;
    if (E.kovT > 12 || (E.kusakTip === 'bolge' && Math.hypot(E.x - E.kusakMerkezX, E.z - E.kusakMerkezZ) > E.kusakMaxR + 170)) {
      savas = false; E.birakT = 20; E.kovT = 0; E.saldiriSure = 0;
    }
  }
  if (!savas) { E.savasta = false; E.savasHedef = null; E.yon = 0; }

  if (savas) {
    E.savasta = true; E.savasHedef = p;
    if (!E.kacti && K.korku && !E.yerinde && (oran < K.korku || onderBatti(E, digerleri))) { E.kacti = true; E.cekT = CEKIL_SN; E.cekX = undefined; }
    if (E.cekT > 0 && ed < KOSE_M && E.cekT < CEKIL_SN - 3) E.cekT = 0;
    E.wt = KARAR_SAVAS;
    if (E.cekT > 0) return cekil(E, p, digerleri, rnd);
    return savasManevra(E, p, K, onder, digerleri, rnd);
  }
  if (E.yardimDost?.hp > 0 && uzak(E, E.yardimDost) > 70) { // vurulan dosta tam yelken
    E.niyet = 'yardim'; E.wt = KARAR_GEZI; E.wx = E.yardimDost.x; E.wz = E.yardimDost.z; E.hizIst = 1.08;
    return;
  }
  if (E.cekT > 0 || (E.kacti && E.sonHasarSure < 45)) return toparlan(E, p, digerleri, rnd);
  if (E.tip === 'tuccar' && kiskirtildi && !E.rota && p) { E.niyet = 'kac'; E.wt = KARAR_SAF; return kacYon(E, p, 90); }
  if (gozle(E, onder, digerleri, rnd)) return;
  return gez(E, p, kiskirtildi, onder, digerleri, rnd);
}

// Büyük gemisi batan küçük gemiler dağılır
function onderBatti(E, digerleri) {
  if (!E.cift || E.ciftOnder || !digerleri) return false;
  for (let i = 0; i < digerleri.length; i++) {
    const s = digerleri[i].s;
    if (s.cift === E.cift && s.ciftOnder && s.aileId === E.aileId) return s.hp <= 0 && s.dead < 2 && s.yerinde;
  }
  return false;
}

// Merkezin çevresinde R yarıçaplı çember: uzaktaysa verev sokulur, yakındaysa açılır, çemberde bordasını verir
function cember(E, cx, cz, R, yon, L = 48) {
  const ux = E.x - cx, uz = E.z - cz, r = Math.hypot(ux, uz) || 1;
  const k = sinirla((R - r) / 38, -1.3, 1.15), ck = Math.cos(k), sk = Math.sin(k);
  const x = -uz / r * yon * ck + ux / r * sk, z = ux / r * yon * ck + uz / r * sk;
  E.wx = E.x + x * L; E.wz = E.z + z * L;
}
const cemberYonu = (E, cx, cz) => (-(E.z - cz) * Math.cos(E.h) - (E.x - cx) * Math.sin(E.h)) >= 0 ? 1 : -1; // en az dönüş isteyen yön

function savasManevra(E, p, K, onder, digerleri, rnd) {
  E.niyet = 'savas';
  if (K.hat && onder !== E && E.saf && onder.savasHedef === p && uzak(E, onder) < 170) { [E.wx, E.wz] = safHedefi(E, onder); E.hizIst = sinirla(E.safHiz * 1.05, .5, 1.35); return; }
  // Hedefin az sonraki yeri: hızlı gemi kovalanmaz, önü kesilir
  const pv = p.v || 0, px = p.x + Math.cos(p.h || 0) * pv * .9, pz = p.z - Math.sin(p.h || 0) * pv * .9;
  const r = Math.hypot(E.x - px, E.z - pz), b = Math.atan2(E.z - pz, E.x - px), olcek = E.gemiOlcek || 1;
  const taban = (olcek >= 1.45 ? 80 : 66) + ((E.ph || 0) * 7.3 % 1) * 10;
  if (E.vurKac && E.vurSay >= 3) { E.vurSay = 0; E.acT = 5; }
  let R = E.acT > 0 ? 132 : taban;
  if (r > R + 25 && !gorusAcik(E.x, E.z, p.x, p.z, 8)) { E.wx = p.x; E.wz = p.z; E.wt = .5; return; } // arada ada var: çevresinden dolan

  let it = 0, dost = null, dostM = 1e9;
  if (!K.nazik && digerleri) for (let i = 0; i < digerleri.length; i++) {
    const s = digerleri[i].s;
    if (s === E || s.hp <= 0 || s.aileId !== E.aileId) continue;
    const yarali = s.cekT > 0 || (s.savasHedef === p && s.hp < s.maxHp * .35), yuklu = K.fedai && s.tip === 'tuccar' && s.cift === E.cift;
    if ((yarali || yuklu) && E.hp > E.maxHp * .5) { const m = uzak(s, E); if (m < 200 && m < dostM && uzak(s, p) < 190) { dostM = m; dost = s; } }
    if (s.savasHedef !== p) continue;
    const f = fark(b - Math.atan2(s.z - pz, s.x - px)), a = Math.abs(f);
    if (a < 1.3) it += (f >= 0 ? 1 : -1) * (1.3 - a);
  }
  if (!E.yon) { E.yon = Math.abs(it) > .15 ? Math.sign(it) : cemberYonu(E, px, pz); E.yonT = 2; } // dövüşe girerken dostunun olmadığı yandan sokulur
  if (dost) { // yaralıyla (ya da hazineyle) düşmanın arasına gir
    E.niyet = 'siper';
    const f = fark(Math.atan2(dost.z - pz, dost.x - px) - b);
    if (Math.abs(f) > .4 && !(E.yonT > 0)) { const y = Math.sign(f); if (y !== E.yon) E.yonT = 2.5; E.yon = y; }
    R = Math.min(R, Math.max(50, uzak(dost, p) * .6));
  } else if (!(E.yonT > 0) && it * E.yon < -.55) { E.yon = -E.yon; E.yonT = 6; } // dostum bu yanda: öteki yandan sar
  if (!dost && r > R + 30 && Math.abs(it) > .15) { // uzaktan gelirken doğrudan boş yana yönel
    const a = b + sinirla(it, -1.25, 1.25), on = pv * Math.min(3, r / 45), x = p.x + Math.cos(p.h || 0) * on + Math.cos(a) * R, z = p.z - Math.sin(p.h || 0) * on + Math.sin(a) * R; // gittiği yere, önüne
    if (!karada(x, z, 20) && gorusAcik(E.x, E.z, x, z, 12)) { E.wx = x; E.wz = z; E.hizIst = 1.1; return; }
  }
  cember(E, px, pz, R, E.yon);
  const h = Math.atan2(-(E.wz - E.z), E.wx - E.x), acik = acikYon(E, h, 48);
  if (acik === null || Math.abs(fark(acik - h)) > 1.3) { if (!(E.yonT > 0)) { E.yon = -E.yon; E.yonT = 4; } } // kıyı önü kapattı: öteki yönden dön
  E.hizIst = r > R + 60 ? 1.08 : 1;
}

// Yaralı gemi: sağlam dostunun yanına, yoksa kendi sularına; düşmanın üstünden geçmeden
function siginakSec(E, p, digerleri, rnd) {
  let en = -1e9, x = NaN, z = NaN;
  const dx = p.x - E.x, dz = p.z - E.z, dp = Math.hypot(dx, dz) || 1, sinir = HARITA_YARI - 40;
  const dene = (tx, tz, ek) => {
    const m = Math.hypot(tx - E.x, tz - E.z);
    if (m < 40 || Math.abs(tx) > sinir || Math.abs(tz) > sinir || karada(tx, tz, 22) || limanNpcSinir(tx, tz)) return;
    const uste = ((tx - E.x) * dx + (tz - E.z) * dz) / (m * dp); // 1: tam düşmanın üstüne
    const puan = ek + Math.min(260, Math.hypot(tx - p.x, tz - p.z)) * .5 - m * .12 - (uste > .2 ? uste * 260 : 0) - (gorusAcik(E.x, E.z, tx, tz, 10) ? 0 : 35);
    if (puan > en) { en = puan; x = tx; z = tz; }
  };
  if (digerleri) for (let i = 0; i < digerleri.length; i++) {
    const s = digerleri[i].s;
    if (s !== E && s.aileId === E.aileId && s.hp > s.maxHp * .5 && !(s.cekT > 0) && s.tip !== 'tuccar' && uzak(s, E) < 480) dene(s.x, s.z, s.yerinde ? 150 : 90);
  }
  if (Number.isFinite(E.bolgeX)) dene(E.bolgeX, E.bolgeZ, 70);
  const a0 = Math.atan2(-dz, -dx);
  for (let i = 0; i < 9; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .38; dene(E.x + Math.cos(a) * 190, E.z + Math.sin(a) * 190, rnd() * 10); }
  if (Number.isFinite(x)) { E.cekX = x; E.cekZ = z; }
}
function cekil(E, p, digerleri, rnd) {
  E.niyet = 'cekil';
  if (!Number.isFinite(E.cekX) || !(E.cekSec > 0)) { siginakSec(E, p, digerleri, rnd); E.cekSec = 2.4; }
  E.cekSec -= KARAR_SAVAS;
  if (!Number.isFinite(E.cekX)) return kacYon(E, p, 80);
  E.wx = E.cekX; E.wz = E.cekZ;
  E.hizIst = E.cekT > CEKIL_SN - 5 ? 1.15 : 1; // ilk 5 sn bütün yelkenler açık; oyuncu yine de yetişir
}
function kacYon(E, p, L) {
  yonHedef(E, bas(p, E), L);
  const h = acikYon(E, bas(p, E), L);
  if (h !== null) yonHedef(E, h, L);
}
// Dövüşten kurtulan yaralı: sığınağında ağır ağır döner, yarasını sarar
function toparlan(E, p, digerleri, rnd) {
  E.niyet = 'toparlan'; E.wt = KARAR_GEZI;
  if (!Number.isFinite(E.cekX)) { E.cekX = E.bolgeX ?? E.x; E.cekZ = E.bolgeZ ?? E.z; }
  if (Math.hypot(E.cekX - E.x, E.cekZ - E.z) > 75) { E.wx = E.cekX; E.wz = E.cekZ; return; }
  if (!E.yon) E.yon = cemberYonu(E, E.cekX, E.cekZ);
  cember(E, E.cekX, E.cekZ, 52, E.yon, 34); E.hizIst = .5;
}

// Yabancı gemi yaklaşınca: grupta en yakın gemi önderle arasına girer, yalnız gemi bir süre yanında gider; sonra işine döner
function gozle(E, onder, digerleri, rnd) {
  const g = E.goz;
  if (!g || g.hp <= 0 || E.tip === 'tuccar' || limanda(g.x, g.z)) { E.gozT = 0; return false; }
  const m = uzak(g, E), sinir = (E.savunmaModu ? GOZ_M : (E.agresifGorus || 155) + 45) + (E.gozT > 0 ? 25 : 0);
  if (m > sinir || (!(E.gozT > 0) && (E.gozCd > 0 || !gorusAcik(E.x, E.z, g.x, g.z, 3)))) { if (E.gozT > 0) { E.gozT = 0; E.gozCd = 12; } return false; }
  if (E.cift && digerleri) for (let i = 0; i < digerleri.length; i++) { // gruptan yalnız biri ilgilenir, önder yolundan şaşmaz
    const s = digerleri[i].s;
    if (s !== E && s.cift === E.cift && s.aileId === E.aileId && s.hp > 0 && (E === onder || s.gozT > 0 || (s !== onder && uzak(s, g) < m - 4))) return false;
  }
  if (!(E.gozT > 0)) { E.gozT = GOZ_SN * (.8 + rnd() * .6); E.yon = 0; }
  E.gozT -= KARAR_SAF; E.wt = KARAR_SAF;
  if (E.gozT <= 0) { E.gozT = 0; E.gozCd = 28 + rnd() * 25; return false; }
  if (onder !== E) {
    E.niyet = 'koru';
    const a = Math.atan2(g.z - onder.z, g.x - onder.x), ov = onder.v || 0, d = 24 * ((onder.gemiOlcek || 1) + (E.gemiOlcek || 1)) * .85;
    const x = onder.x + Math.cos(a) * d + Math.cos(onder.h) * (ov * 2.2 + 14), z = onder.z + Math.sin(a) * d - Math.sin(onder.h) * (ov * 2.2 + 14);
    if (karada(x, z, 20)) { E.gozT = 0; E.gozCd = 10; return false; }
    E.wx = x; E.wz = z; E.hizIst = sinirla(.7 + Math.hypot(x - E.x, z - E.z) / 90, .8, 1.5);
    return true;
  }
  E.niyet = 'gozle';
  if (!E.yon) { const gv = g.v || 0; E.yon = gv > 3 ? ((-(E.z - g.z) * Math.cos(g.h) - (E.x - g.x) * Math.sin(g.h)) >= 0 ? 1 : -1) : cemberYonu(E, g.x, g.z); }
  cember(E, g.x, g.z, Math.max(96, (E.agresifGorus || 0) * .75), E.yon); E.hizIst = .92;
  return true;
}

// ---- Amaçlı gezi ----
const limanaUzak = (x, z) => Math.hypot(x - LIMAN.guvenli.x, z - LIMAN.guvenli.z);
// (x0,z0)→(x1,z1) bacağı ana limanın önünden geçiyor mu?
function limandanGecer(x0, z0, x1, z1) {
  const vx = x1 - x0, vz = z1 - z0, L = vx * vx + vz * vz || 1, k = sinirla(((LIMAN.guvenli.x - x0) * vx + (LIMAN.guvenli.z - z0) * vz) / L, 0, 1);
  return limanaUzak(x0 + vx * k, z0 + vz * k) < LIMAN_ACIK_M;
}
function duraklariKur(E, rnd) {
  const is = E.akil.is, D = [], Y = HARITA_YARI, sinir = Y - 45;
  const uygun = (x, z, pay) => Math.abs(x) < sinir && Math.abs(z) < sinir && !karada(x, z, pay) && !limanNpcSinir(x, z) && suBagliMi(E.x, E.z, x, z);
  if (is === 'kolacan') { // sekiz yönde birer durak: haritayı baştan başa dolaşır, her turda yerler değişir
    const a0 = Math.atan2(E.z, E.x), yon = (E.ph || 0) % 2 < 1 ? 1 : -1;
    for (let k = 1; k <= 8; k++) for (let i = 0; i < 14; i++) {
      const a = a0 + yon * (k + rnd() * .7 - .35) * Math.PI / 4, r = Y * (.38 + rnd() * .55), x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (!uygun(x, z, 26) || limanaUzak(x, z) < LIMAN_ACIK_M + 40) continue;
      D.push([x, z]); break;
    }
    return D;
  }
  // Nöbet ve devriye: kıyıya yakın, ada aralarındaki noktalar (açık denizin ortası değil). Sıra, merkezin çevresinde tek yönlüdür
  const mx = E.bolgeX ?? E.x, mz = E.bolgeZ ?? E.z, R = is === 'nobet' ? (E.bolgeR || 100) * 1.25 + 25 : Math.max(280, (E.bolgeR || 0) * 1.1), adet = is === 'nobet' ? 4 : 5;
  const aday = [];
  for (let i = 0; i < 60; i++) {
    const a = rnd() * 6.283, r = R * Math.sqrt(.08 + rnd() * .92), x = mx + Math.cos(a) * r, z = mz + Math.sin(a) * r;
    if (!uygun(x, z, E.ciftOnder ? 42 : 24) || (E.kusakTip && E.kusakTip !== 'bolge' ? !kusakUygunMu(E, x, z) : limanaUzak(x, z) < LIMAN_ACIK_M)) continue;
    const km = kiyiMesafe(x, z);
    aday.push([x, z, (km < 60 ? 40 : 0) - Math.abs(km - (E.ciftOnder ? 52 : 38)) * .5 + rnd() * 25]); // filo dar boğazda dönmez
  }
  aday.sort((a, b) => b[2] - a[2]);
  const ara = R * (is === 'nobet' ? .7 : .62);
  for (const [x, z] of aday) if (D.length < adet && D.every(d => Math.hypot(d[0] - x, d[1] - z) > ara)) D.push([x, z]);
  const ox = D.reduce((t, d) => t + d[0], 0) / (D.length || 1), oz = D.reduce((t, d) => t + d[1], 0) / (D.length || 1), y = (E.ph || 0) % 2 < 1 ? 1 : -1;
  return D.sort((a, b) => y * (Math.atan2(a[1] - oz, a[0] - ox) - Math.atan2(b[1] - oz, b[0] - ox)));
}
// Eşlik eden küçük gemi önderin hangi yanındaysa orada kalır; iki küçük varsa sağdaki sağı, soldaki solu tutar.
// Önder dönünce yerler böylece kendiliğinden değişir, kimse önderin önünden karşıya geçmez
function safYani(E, onder, digerleri) {
  const yan = Math.abs(E.saf[1]);
  if (!yan) return;
  const c = Math.cos(onder.h), sn = Math.sin(onder.h), lat = s => (s.x - onder.x) * sn + (s.z - onder.z) * c;
  let fk = lat(E);
  for (let i = 0; i < digerleri.length; i++) { const s = digerleri[i].s; if (s !== E && s !== onder && s.cift === E.cift && s.aileId === E.aileId && s.hp > 0) { fk -= lat(s); break; } }
  if (fk * E.saf[1] < 0 && Math.abs(fk) > 14) E.saf = [E.saf[0], -E.saf[1]];
}
function gez(E, p, kiskirtildi, onder, digerleri, rnd) {
  E.niyet = 'gez'; E.yon = 0; E.wt = KARAR_GEZI;
  if (onder !== E) {
    E.niyet = 'eslik';
    if (E.saf) { safYani(E, onder, digerleri); [E.wx, E.wz] = safHedefi(E, onder); E.wt = KARAR_SAF; if (!E.seyirHiz) E.hizIst = E.safHiz; return; }
    if (E.esUzak) { // uzaktan izleyen eş: önderin çevresinde hep aynı yöne döner
      if (uzak(E, onder) > E.esUzak + 90) { E.wx = onder.x; E.wz = onder.z; return; }
      cember(E, onder.x, onder.z, E.esUzak + 20, (E.ph || 0) % 2 < 1 ? 1 : -1); E.hizIst = .85; return;
    }
  }
  E.safHiz = 1;
  if (E.rota) { [E.wx, E.wz] = rotaHedefi(E, E.tip === 'tuccar' && kiskirtildi ? p : null); return; }
  if (Number.isFinite(E.gorevX)) { cember(E, E.gorevX, E.gorevZ, 62, (E.ph || 0) % 2 < 1 ? 1 : -1); return; } // sunucunun verdiği görev yeri
  if (!E.durak?.length) { E.durak = duraklariKur(E, rnd); E.durakNo = 0; E.durakT = 0; }
  const d = E.durak[E.durakNo % (E.durak.length || 1)];
  if (!d) { cember(E, E.bolgeX ?? E.x + 40, E.bolgeZ ?? E.z, 70, 1); E.hizIst = .6; E.durak = null; return; }
  E.durakT += KARAR_GEZI;
  const yanlis = E.akil.is === 'kolacan' && E.durakT < 1 && limandanGecer(E.x, E.z, d[0], d[1]);
  if (Math.hypot(d[0] - E.x, d[1] - E.z) < 36 || E.durakT > 110 || E.yolsuz > .8 || yanlis) {
    if (E.akil.is === 'nobet' && !yanlis && !(E.yolsuz > .8)) E.bekT = 5 + rnd() * 6; // geçitte yavaşlar, etrafı kollar
    E.durakNo++; E.durakT = 0; E.yolsuz = 0;
    if (E.durakNo >= E.durak.length) E.akil.is === 'kolacan' ? E.durak = null : E.durakNo = 0;
    E.wt = .05;
    return;
  }
  E.wx = d[0]; E.wz = d[1];
  E.hizIst = E.bekT > 0 ? .5 : 1;
}
