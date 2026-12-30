// Filo Defteri: kasaya giren ve çıkan her şey, en yeni kayıt sonda. Kayıt: { z: an, t: tür, k: kaptan, h: harita, e: ayrıntı, a: altın, i: inci, w: kereste } (çıkış eksi)
const DEFTER_BOY = 200, GUN_MS = 86400e3, TSI_MS = 3 * 3600e3;
const TOPLANAN = ['vergi', 'harac', 'gorev', 'kereste']; // sık gelir: aynı kaptanın bir gündeki payları tek satırda toplanır
const gunNo = ms => Math.floor((ms + TSI_MS) / GUN_MS);
const sayi = v => Math.max(-1e9, Math.min(1e9, Math.round(Number(v) || 0)));

export function defterYaz(f, tur, { kim = '', harita = '', ek = '', altin = 0, inci = 0, kereste = 0 }, simdi = Date.now()) {
  if (!altin && !inci && !kereste) return;
  const d = f.defter ||= [];
  const i = TOPLANAN.includes(tur) ? d.findIndex(x => x.t === tur && x.k === kim && x.h === harita && gunNo(x.z) === gunNo(simdi)) : -1;
  const x = i < 0 ? { z: 0, t: tur, k: kim, h: harita, e: ek, a: 0, i: 0, w: 0 } : d.splice(i, 1)[0];
  x.z = simdi; x.a += altin; x.i += inci; x.w += kereste;
  d.push(x);
  if (d.length > DEFTER_BOY) d.splice(0, d.length - DEFTER_BOY);
}
// Kayıttan ya da oyuncunun kopyasından gelen defteri süzer
export const defterTemizle = v => (Array.isArray(v) ? v : []).slice(-DEFTER_BOY).filter(x => x && typeof x === 'object').map(x => ({
  z: Math.max(0, Math.min(Date.now(), Number(x.z) || 0)), t: String(x.t || '').slice(0, 10), k: String(x.k || '').slice(0, 20), h: String(x.h || '').slice(0, 12), e: String(x.e || '').slice(0, 40), a: sayi(x.a), i: sayi(x.i), w: sayi(x.w)
}));
