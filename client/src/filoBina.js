// Filo Adası binalarının seviye resimleri: ada resminin üstüne binen yamalar (Sv.1 ada resminin kendisidir).
// Kutu [sol, üst, en, boy]: adanın görünen kesitine oran. Üretimi: .claude/skills/filo-adasi/SKILL.md
const KUTU = {
  kamp: { 2: [.14115, .4787, .24354, .32353], 3: [.14115, .47112, .24354, .33415], 4: [.14115, .47112, .24354, .36374] },
  dokumhane: { 2: [.27863, .2792, .12839, .19799], 3: [.27863, .2792, .12839, .20102], 4: [.27863, .2792, .12839, .20102] },
  tersane: { 2: [.36814, .38919, .17918, .18357], 3: [.36102, .36568, .18629, .20709], 4: [.36102, .36416, .18646, .20861] },
  pazar: { 2: [.42257, .22079, .24023, .22264], 3: [.42257, .22079, .24023, .22416], 4: [.42257, .22079, .24023, .22416] }
};
export const binaResmi = (bina, seviye) => `/baharat/filo_${bina}${seviye}.webp`;
export const binaKatmanlari = binalar => Object.entries(binalar).filter(([, b]) => b.seviye > 1)
  .map(([yer, b]) => ({ yer, url: binaResmi(yer, b.seviye), kutu: KUTU[yer][b.seviye] }));
export const binaKutusu = (bina, seviye) => KUTU[bina][Math.max(2, seviye)];
