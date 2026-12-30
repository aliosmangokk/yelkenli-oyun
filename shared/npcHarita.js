// Harita-Bazlı Bağımsız NPC Üretici (Her haritanın NPC sistemi ayrı tutulur!)
import { KORSAN_AILELERI, aileBul } from './aileler.js';
import { HARITALAR } from './haritalar.js';
import { KUZEY_FILO_AILE } from './kuzeyIcerik.js';
import { SIS_KURTLARI_AILE, BAHARAT_AILE, KARA_FENER_AILE, YESIM_NOBET_AILE, BATIK_TAC_AILE, SANTORINI_FILO_AILE, HERKUL_AILE, APOFIS_AILE, ANANSI_AILE, MAMUT_AILE, KURKCU_AILE, KAPLAN_AILE, KUYRUK_AILE, GUNEY_AILE, RUH_FILO_AILE, RUH_BOSS_REF } from './npc/index.js';
import { MAP1_BOSS_REF } from './haritaCanlilik.js';
import { kuleTanimlari } from './kule.js';

// Bu haritalarda NPC gemisi çıkmaz (çevrimdışı ve sunucu). Boş: her haritanın ailesi açık.
export const NPC_KAPALI_HARITALAR = [];

// Unutulmuşların Adası: [aile, kademe, x, z, grup] — ilk dörder gemi kendi sularında, son ikişer gemi iki cephede.
// Aynı `grup` numaralı küçük gemi, büyüğünün peşinde gezer; 'kolacan' bütün haritayı dolaşır
export const MAP1_BOLGE_R = 130;
export const MAP1_FILO = [
  ['lotus', 1, -690, 60], ['lotus', 2, -480, 240, 'kolacan'], ['lotus', 3, -300, 30, 1], ['lotus', 4, -300, 30, 1], ['lotus', 2, 210, 0], ['lotus', 3, 150, 270],
  ['kizilbas', 1, 480, 0, 'kolacan'], ['kizilbas', 2, 630, 240, 2], ['kizilbas', 2, 390, 630], ['kizilbas', 3, 630, 240, 2], ['kizilbas', 1, 210, 0], ['kizilbas', 2, 150, 270]
];
const CIN_HAT_YOLLARI = [
  [[60, -360], [60, -180], [60, -40], [60, -180]],
  [[-420, 150], [-330, -30], [-420, 150], [-340, 290]]
];
const ABIS_YERLERI = { zincirli: [[-300, 420], [-420, 20], [300, 480]], can: [[20, -350], [575, 75], [260, -580]], tac: [-260, -420] };

// Bir aile gemisinin tanımı: değerler aile dosyasındaki kademeden, yer ve davranış haritadan gelir
const aileGemisi = (aileId, id, kd, x, z, r, ek) => ({
  id, sv: kd.sv, ad: kd.ad, tip: kd.tip,
  maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
  altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
  gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
  aileId, kademe: kd.kademe,
  serbestGez: true, bolgeX: x, bolgeZ: z, bolgeR: r, bolgeOran: 1,
  dogusX: x, dogusZ: z, dogusMinR: 0, dogusMaxR: 45,
  yenidenSn: 45, gizliDogus: true, ...ek
});
// Yerini bekleyen gemi: yalnız vurulunca karşılık verir. Sancak gemisi 12 dakikada bir döner
const BEKCI = { agresifGorus: 160, savunmaModu: true, hizCarpani: 0.7 };
const SANCAK = { agresifGorus: 170, savunmaModu: true, hizCarpani: 0.75, yenidenSn: 720 };
// Başa baş ağır gemi: yaklaşana ateş açar, 3 dakikada bir döner
const AGIR = { agresifGorus: 115, hizCarpani: 0.9, yenidenSn: 180 };
// Unutulmuşlar'ın iki büyük gemisi: Jaguar Reis sancak, Kara Lotus Hükümdarı ağır gemi (sunucu da buradan okur)
export const map1GemiEk = (aileId, kademe, grup) => {
  const buyuk = kademe === (aileId === 'lotus' ? 4 : 3);
  return { ...(!buyuk ? {} : aileId === 'kizilbas' ? SANCAK : { yenidenSn: AGIR.yenidenSn }),
    ...(grup === 'kolacan' && { akil: { is: 'kolacan' }, kusakTip: undefined }),
    ...(grup > 0 && { cift: grup, ciftOnder: buyuk, yardim: true, seyirHiz: 11, ...(!buyuk && { saf: [40, 40], kusakTip: undefined }) }) };
};

// ---- 15 haritanın son sekiz filosu (harita başına 12 gemi) ----
// Her satır: [ad, kademe, doğuş yerleri, gezme yarıçapı, davranış, gemi sayısı, eşin farkı]. Harita oyuna gelince filosu kendiliğinden açılır.
// Ağır gemi yaklaşana saldırır; sancak ve bekçiler yalnız vurulunca karşılık verir. Ana liman önleri boştur.
const SAKIN = { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.9 }, AKINCI = { agresifGorus: 125, hizCarpani: 0.95 };
const UZAK_ES = { esUzak: 110, yardimGecikme: 2, seyirHiz: 10, hizCarpani: 1.2, dogusMinR: 70, dogusMaxR: 130 };
const FILOLAR = {
  // Endülüs · Herkül Sütunları: Kalpe çifti iki sütun gibi durur, davuldan sonra aynı anda ateş eder
  endulus: [HERKUL_AILE, [
    ['hesperia', 1, [[-120, 120], [-540, 750], [130, 520], [-260, -190]], 110, SAKIN],
    ['kalpe', 2, [[549, -175], [-20, -370]], 90, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.8, yardim: true, ortakSalvo: true }, 2],
    ['ladon', 4, [[590, 520], [-330, -750], [720, 0]], 100, AGIR], ['geryon', 3, [[560, -670]], 110, SANCAK]]],
  // Mısır · Apofis: Skarabe çiftleri birbirine yardıma koşar
  misir: [APOFIS_AILE, [
    ['skarabe', 1, [[-710, -260], [-110, -720], [-130, 70]], 100, { ...AKINCI, yardim: true }, 2],
    ['sobek', 2, [[20, -110], [-430, 130], [530, 20]], 90, BEKCI],
    ['ammit', 4, [[750, -560], [-490, 690]], 100, AGIR], ['apofis', 3, [[450, 470]], 110, SANCAK]]],
  // Batı Afrika · Anansi: ortadaki gemiye vurulunca iki uçtakiler 2 sn sonra ağı kapatır
  afrika: [ANANSI_AILE, [
    ['agoren', 1, [[-10, -220], [480, 230]], 60, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.75, yardim: true }, 3, UZAK_ES],
    ['ninkinanka', 2, [[-420, -60], [-110, 230], [710, 510]], 90, BEKCI],
    ['sasabonsam', 4, [[-690, -640], [380, 650]], 100, AGIR], ['anansi', 3, [[-430, 650]], 110, SANCAK]]],
  // Sibirya · Mamut Dişi: herkes yalnız gezer; Samur vurup açılır
  sibirya: [MAMUT_AILE, [
    ['samur', 1, [[650, 790], [60, 520], [470, 10], [170, 180]], 110, { ...AKINCI, hizCarpani: 1.05, vurKac: true }],
    ['morozko', 2, [[-250, 150], [230, -540], [450, -180], [-420, -60]], 90, BEKCI],
    ['mamut', 4, [[-560, -350], [-770, 380], [-540, 760]], 100, AGIR], ['koscey', 3, [[480, -690]], 110, SANCAK]]],
  // Kanada · Lanetli Kürkçüler: Loup-Garou üçlü sürü hâlinde avlanır
  kanada: [KURKCU_AILE, [
    ['lupgaru', 1, [[-20, -440], [420, 250]], 110, { ...AKINCI, vurKac: true, yardim: true }, 3],
    ['sasquatch', 2, [[124, -10], [-320, -130], [440, 660]], 90, BEKCI],
    ['vendigo', 4, [[-760, -550], [-460, 250]], 100, AGIR], ['kano', 3, [[-630, 630]], 110, SANCAK]]],
  // Muson · Kaplanlar: Kris çifti en hızlı akıncıdır, vurur ve açılır
  muson: [KAPLAN_AILE, [
    ['kris', 1, [[-240, -130], [-410, -680], [50, -60]], 110, { ...AKINCI, hizCarpani: 1.15, vurKac: true }, 2],
    ['makara', 2, [[253, -240], [-610, 310], [-240, 600]], 90, BEKCI],
    ['naga', 4, [[680, 40], [480, -570]], 100, AGIR], ['harimau', 3, [[500, 740]], 110, SANCAK]]],
  // Japonya · Dokuz Kuyruk: Kitsune'nin biri görünür, eşi uzaktan gecikerek gelir
  japonya: [KUYRUK_AILE, [
    ['kitsune', 1, [[-470, -120], [-150, 110], [210, -50]], 100, { ...AKINCI, vurKac: true, yardim: true }, 2, { ...UZAK_ES, yardimGecikme: 1.5 }],
    ['oni', 2, [[440, -630], [440, -195], [-70, 520]], 90, BEKCI],
    ['orochi', 4, [[390, 280], [-740, 300]], 100, AGIR], ['umibozu', 3, [[-500, 720]], 120, SANCAK]]],
  // Avustralya · Güneyin Dişleri: Tuzlu Diş pusuda durur, çok yaklaşana birden kapanır
  avustralya: [GUNEY_AILE, [
    ['vatoz', 1, [[90, -40], [370, 60], [-90, 150], [170, -390]], 110, { ...AKINCI, vurKac: true }],
    ['tuzludis', 2, [[-310, 470], [500, -655], [150, 340], [510, -270]], 50, { agresifGorus: 85, hizCarpani: 1.05 }],
    ['bunyip', 4, [[750, -600], [-700, 690], [740, 530]], 100, AGIR], ['terra', 3, [[340, 710]], 110, SANCAK]]]
};
// Kendi NPC filosu olan haritalar: sunucu devriyeyi bu listeden açar
export const FILO_HARITALARI = ['cam', 'baharat', 'karayip', 'cin', 'abis', ...Object.keys(FILOLAR)];
function filoKur(haritaId) {
  const [aile, satirlar] = FILOLAR[haritaId]; let cift = 0;
  return satirlar.flatMap(([ad, kademe, yerler, r, ek, sayi = 1, esEk]) => yerler.flatMap(([x, z], j) => {
    const grup = sayi > 1 ? ++cift : 0;
    return Array.from({ length: sayi }, (_, i) => aileGemisi(aile.id, `${haritaId}_${ad}_${j}${grup ? i : ''}`, aile.kademeler[kademe - 1], x, z, i && esEk ? 130 : r,
      { ...ek, ...(grup && { cift: grup, ciftOnder: i === 0 }), ...(i && esEk) }));
  }));
}

// ---- Doğal seyir ve aile dayanışması (Santorini dışındaki bütün haritalar) ----
// Gemi geniş kavislerle kendi sularında gezer; ailesinden biri vurulunca en yakın iki boş gemi yardıma gelir.
// Sancak, ağır gemi ve yem yerinden ayrılmaz: kendisi vurulunca yardım alır ama başkasına gitmez.
const YERINDE_ROLLER = ['sancak', 'amiral', 'agir', 'yem'];
const rolBul = (aileId, kademe) => aileBul(aileId)?.kademeler[kademe - 1]?.rol;
// Küçük gemiler komşu adalar arasında devriye gezer, büyükler ve bekçiler kendi geçitlerinde nöbet tutar (shared/npcAkil.js)
const gorevi = (aileId, kademe) => ['akinci', 'gozcu'].includes(rolBul(aileId, kademe)) ? 'devriye' : 'nobet';
export const dogalGezi = (aileId, kademe, x, z, r) => ({
  aileId, dogalSeyir: true, dayanisma: true,
  yerinde: YERINDE_ROLLER.includes(rolBul(aileId, kademe)), akil: { is: gorevi(aileId, kademe) },
  kusakTip: 'bolge', kusakMerkezX: x, kusakMerkezZ: z, kusakMaxR: r * 1.6 + 80
});
function dogalFilo(liste) {
  const sira = {};
  return liste.map(t => {
    if (t.tip === 'boss') return t;
    const n = { ...t, ...dogalGezi(t.aileId, t.kademe, t.bolgeX, t.bolgeZ, t.bolgeR), ...(t.akil && { akil: t.akil }) };
    const es = t.cift && !t.ciftOnder && (sira[t.cift] = (sira[t.cift] || 0) + 1);
    // Rotalı gemi yolunu, eş gemi önderini izler: ikisine de gezi sınırı konmaz
    if (t.rota || es || t.akil?.is === 'kolacan') n.kusakTip = undefined;
    // Çiftler ve üçlüler dağınık dolanmaz, önderin iki yanında, biraz gerisinde yelken açar (uzakta bekleyen eşler hariç)
    if (t.cift && !t.rota && !t.esUzak) {
      n.seyirHiz = t.seyirHiz || 11;
      if (es) n.saf = t.saf || [40, es % 2 ? 40 : -40];
    }
    return n;
  });
}

// ---- Büyük geminin küçükleri ve haritayı kolaçan edenler ----
// refakat: [büyük geminin kimliği, yanındaki küçük gemi sayısı, küçüğün kademesi]. Küçükler önderin iki yanında gezer, biri vurulunca hepsi döner.
// Her büyük geminin peşinde küçük gemi yoktur; yalnız gezen de kalır. Mamut Dişi (Sibirya) hiç sürü gezmez.
// kolacan: bu gemi (çiftse eşiyle) bütün haritayı dolaşır. ek: haritaya eklenen [kademe, x, z, görev]
const FILO_EK = {
  map3: { refakat: [['m3_kalyon_0', 1, 2], ['m3_kalyon_2', 1, 2]], kolacan: ['m3_firkateyn_4'] },
  map2: { refakat: [['m2_ymir_0', 2, 1], ['m2_ymir_1', 1, 1]], kolacan: ['m2_akinci_1a'] },
  cam: { refakat: [['cam_managarm', 2, 1], ['cam_garm_0', 1, 1]], kolacan: ['cam_skoll_1'] },
  baharat: { refakat: [['baharat_suheyl', 2, 1], ['baharat_simurg_0', 1, 1]] },
  karayip: { refakat: [['karayip_sonisik', 2, 2], ['karayip_karibdis_0', 1, 2]] },
  cin: { refakat: [['cin_turna', 2, 1], ['cin_kunpeng_0', 1, 1]], ek: [[1, 330, -330, 'kolacan']] },
  abis: { refakat: [['abis_yarimtac', 2, 1], ['abis_taht_0', 1, 1]], kolacan: ['abis_zincirli_20'] },
  endulus: { refakat: [['endulus_geryon_0', 2, 1], ['endulus_ladon_0', 1, 1]], kolacan: ['endulus_hesperia_3'] },
  misir: { refakat: [['misir_apofis_0', 2, 1], ['misir_ammit_0', 1, 1]], kolacan: ['misir_skarabe_20'] },
  afrika: { refakat: [['afrika_anansi_0', 2, 1], ['afrika_sasabonsam_0', 1, 1]], ek: [[1, -110, 230, 'kolacan']] },
  sibirya: { kolacan: ['sibirya_samur_0'], ek: [[1, 450, -180, 'kolacan'], [1, -420, -60, 'devriye']] },
  kanada: { refakat: [['kanada_kano_0', 2, 1], ['kanada_vendigo_0', 1, 1]], kolacan: ['kanada_lupgaru_10'] },
  muson: { refakat: [['muson_harimau_0', 2, 1], ['muson_naga_0', 1, 1]], kolacan: ['muson_kris_10'] },
  japonya: { refakat: [['japonya_umibozu_0', 2, 1], ['japonya_orochi_0', 1, 1]], kolacan: ['japonya_kitsune_10'] },
  avustralya: { refakat: [['avustralya_terra_0', 2, 1], ['avustralya_bunyip_0', 1, 1]], kolacan: ['avustralya_vatoz_3'] }
};
function filoEkle(haritaId, liste) {
  const { refakat = [], kolacan = [], ek = [] } = FILO_EK[haritaId] || {};
  let grup = Math.max(0, ...liste.map(t => t.cift || 0));
  const n = liste.map(t => kolacan.includes(t.id) ? { ...t, akil: { is: 'kolacan' } } : t), yeni = [];
  const kademeAl = (aileId, k) => aileBul(aileId).kademeler[k - 1];
  for (const [id, adet, kademe] of refakat) {
    const i = n.findIndex(t => t.id === id), b = n[i], kd = kademeAl(b.aileId, kademe), acik = Math.max(40, Math.round(14.5 * (b.olcek + kd.olcek)));
    const ortak = { cift: ++grup, yardim: true, seyirHiz: 11, agresifGorus: b.agresifGorus };
    n[i] = { ...b, ...ortak, ciftOnder: true, akil: { is: 'devriye' } }; // filosu olan büyük gemi geçidinde durmaz, küçükleriyle gezer
    for (let j = 0; j < adet; j++) yeni.push(aileGemisi(b.aileId, `${id}_es${j}`, kd, b.bolgeX, b.bolgeZ, b.bolgeR, {
      ...ortak, savunmaModu: !!b.savunmaModu || haritaId === 'map3', yardimGecikme: haritaId === 'map3' ? 2 : 0,
      saf: [acik, j % 2 ? -acik : acik], akil: { is: 'devriye' }, dogalSeyir: true, hizCarpani: 1, yenidenSn: 75, dogusMinR: 30, dogusMaxR: 90
    }));
  }
  ek.forEach(([kademe, x, z, is], j) => yeni.push(aileGemisi(n[0].aileId, `${haritaId}_ek_${j}`, kademeAl(n[0].aileId, kademe), x, z, 110, { ...AKINCI, akil: { is } })));
  return [...n, ...yeni].map(t => t.cift && !t.yardim ? { ...t, yardim: true } : t); // birlikte gezen gemiler birbirini hiç yalnız bırakmaz
}

export function haritaNpcTanimlari(haritaId = 'map3') {
  const liste = filoEkle(haritaId, filoTanimlari(haritaId));
  return haritaId === 'map3' ? liste : [...dogalFilo(liste), ...kuleTanimlari(haritaId)];
}

function filoTanimlari(haritaId) {
  if (NPC_KAPALI_HARITALAR.includes(haritaId)) return [];
  if (FILOLAR[haritaId]) return filoKur(haritaId);
  if (haritaId === 'cam') {
    // Niflheim Fiyordu · Sis Kurtları (12 gemi): 3 Sköll + Hati çifti, 3 Stav Muhafızı, 2 Garm, 1 Mánagarm.
    // Çiftler yaklaşana saldırır; Muhafızlar ve Mánagarm yalnız vurulunca karşılık verir. Liman önü boştur.
    const [skoll, hati, stav, managarm, garm] = SIS_KURTLARI_AILE.kademeler;
    const gemi = (...a) => aileGemisi('sis_kurtlari', ...a);
    // Sköll ve Hati art arda durur: sıra numarası (ph) ikisini ters yönden dolandırır
    const kurtlar = [[-270, 30], [240, -120], [360, 480]].flatMap(([x, z], j) => {
      const ek = { agresifGorus: 125, hizCarpani: 0.9, cift: j + 1, vurKac: true };
      return [gemi(`cam_skoll_${j}`, skoll, x, z, 110, { ...ek, ciftOnder: true }), gemi(`cam_hati_${j}`, hati, x, z, 110, ek)];
    });
    const muhafizlar = [[390, -420], [-540, 60], [-390, 570]].map(([x, z], j) =>
      gemi(`cam_stav_${j}`, stav, x, z, 90, BEKCI));
    return [...kurtlar, ...muhafizlar, ...[[720, -120], [0, 720]].map(([x, z], j) => gemi(`cam_garm_${j}`, garm, x, z, 100, AGIR)),
      gemi('cam_managarm', managarm, -300, -420, 140, SANCAK)];
  }

  if (haritaId === 'baharat') {
    // Baharat Denizi · Altın Mevsim Kervanı (13 gemi): 2 kervan (Bağla + 2 Sambuk), 4 Gurab, 2 Simurg, 1 Süheyl.
    // Kervan yolunda gezer; biri vurulunca Bağla kaçar, Sambuklar araya girer. Gurablar geçidine yaklaşana saldırır.
    const [sambuk, bagla, gurab, suheyl, simurg] = BAHARAT_AILE.kademeler;
    const gemi = (...a) => aileGemisi('altin_kervan', ...a);
    const kervanlar = [
      [[-150, 300], [90, 150], [450, -210], [90, 150]],
      [[-360, 60], [-200, 40], [-25, 20], [-20, -200], [-120, -370], [-360, -370], [-380, -530], [-370, -730], [-50, -740], [-370, -730], [-380, -530], [-360, -370], [-120, -370], [-20, -200], [-25, 20], [-200, 40]] // Filo Adası'nın doğusundan dolanır
    ].flatMap((rota, j) => {
      const [x, z] = rota[0], ek = { cift: j + 1, rota, seyirHiz: 9, savunmaModu: true, yardim: true, agresifGorus: 160 };
      return [gemi(`baharat_bagla_${j}`, bagla, x, z, 60, { ...ek, ciftOnder: true, hizCarpani: 1.1, yenidenSn: 90 }),
        ...[-1, 1].map((yon, i) => gemi(`baharat_sambuk_${j}${i}`, sambuk, x, z, 60, { ...ek, saf: [12, yon * 46], hizCarpani: 0.95 }))];
    });
    const gurablar = [[450, -210], [660, -390], [150, -150], [-660, 240]].map(([x, z], j) =>
      gemi(`baharat_gurab_${j}`, gurab, x, z, 80, { agresifGorus: 105, hizCarpani: 0.75 }));
    return [...kervanlar, ...gurablar, ...[[-450, 720], [390, -720]].map(([x, z], j) => gemi(`baharat_simurg_${j}`, simurg, x, z, 100, AGIR)), gemi('baharat_suheyl', suheyl, 570, 330, 120, SANCAK)];
  }

  if (haritaId === 'karayip') {
    // Fırtına Kıyısı · Kara Fener Kardeşliği (14 gemi): 3 tuzak (Yaralı Brik + 2 Siren Şalopası), 2 Enkaz Kalyonu, 2 Karibdis, 1 Son Işık.
    // Brik'e ateş edilince feneri kızarır, 2 sn sonra uzakta bekleyen Sirenler gelir.
    const [brik, siren, enkaz, sonIsik, karibdis] = KARA_FENER_AILE.kademeler;
    const gemi = (...a) => aileGemisi('kara_fener', ...a);
    const tuzaklar = [[120, -210], [510, 210], [-540, 180]].flatMap(([x, z], j) => {
      const ek = { cift: j + 1, savunmaModu: true, yardim: true, agresifGorus: 160 };
      return [gemi(`karayip_brik_${j}`, brik, x, z, 60, { ...ek, ciftOnder: true, hizCarpani: 0.5 }),
        ...[0, 1].map(i => gemi(`karayip_siren_${j}${i}`, siren, x, z, 130, { ...ek, esUzak: 110, yardimGecikme: 2, seyirHiz: 10, hizCarpani: 1.25, dogusMinR: 70, dogusMaxR: 130 }))];
    });
    const kalyonlar = [[-150, -750], [-30, 600]].map(([x, z], j) =>
      gemi(`karayip_enkaz_${j}`, enkaz, x, z, 90, { agresifGorus: 110, hizCarpani: 0.7 }));
    return [...tuzaklar, ...kalyonlar, ...[[720, -450], [-720, 720]].map(([x, z], j) => gemi(`karayip_karibdis_${j}`, karibdis, x, z, 100, AGIR)), gemi('karayip_sonisik', sonIsik, -420, -330, 120, SANCAK)];
  }

  if (haritaId === 'cin') {
    // Penglai Adaları · Yeşim Nöbet Donanması (12 gemi): 2 üçlü hat (Jiao Cunku), 3 Bixi Kulesi, 2 Kunpeng, 1 Deniz Turnası.
    // Üçlü hat tek sıra gezer; önderin davulundan 1,5 sn sonra üçü aynı anda ateş eder.
    const [jiao, bixi, turna, kunpeng] = YESIM_NOBET_AILE.kademeler;
    const gemi = (...a) => aileGemisi('yesim_nobet', ...a);
    const hatlar = CIN_HAT_YOLLARI.flatMap((rota, j) => [0, 1, 2].map(i => gemi(`cin_jiao_${j}${i}`, jiao, ...rota[0], 90, {
      cift: j + 1, ciftOnder: i === 0, rota, saf: i ? [i * 50, 0] : undefined, seyirHiz: 9.5, ortakSalvo: true, yardim: true, agresifGorus: 125, hizCarpani: 0.85
    })));
    const kuleler = [[330, -330], [-240, 630], [450, -30]].map(([x, z], j) => gemi(`cin_bixi_${j}`, bixi, x, z, 80, BEKCI));
    return [...hatlar, ...kuleler, ...[[-390, -720], [-720, 570]].map(([x, z], j) => gemi(`cin_kunpeng_${j}`, kunpeng, x, z, 100, AGIR)), gemi('cin_turna', turna, 240, 480, 120, SANCAK)];
  }

  if (haritaId === 'abis') {
    // Abisin Laneti · Batık Taç Muhafızları (12 gemi): 3 Zincirli çifti, 3 Batık Çan, 2 Batık Taht, 1 Yarım Taç.
    const [zincirli, can, tac, taht] = BATIK_TAC_AILE.kademeler;
    const gemi = (...a) => aileGemisi('batik_tac', ...a);
    const ciftler = ABIS_YERLERI.zincirli.flatMap(([x, z], j) => [0, 1].map(i => gemi(`abis_zincirli_${j}${i}`, zincirli, x, z, 100, {
      cift: j + 1, ciftOnder: i === 0, yardim: true, agresifGorus: 125, hizCarpani: 0.9
    })));
    return [...ciftler, ...ABIS_YERLERI.can.map(([x, z], j) => gemi(`abis_can_${j}`, can, x, z, 80, BEKCI)), ...[[720, -720], [-720, 330]].map(([x, z], j) => gemi(`abis_taht_${j}`, taht, x, z, 100, AGIR)),
      gemi('abis_yarimtac', tac, ...ABIS_YERLERI.tac, 110, SANCAK)];
  }

  if (haritaId === 'ruh') {
    // Ruh Ağacı Koyu: 6 × B1 Abis Hayaleti (7.600 HP · 30 sn doğuş · 110 sn dalış) + 2 × A1 Obsidyen Ruh Muhafızı (18.500 HP · 2.5 dk doğuş)
    const b1 = RUH_FILO_AILE.kademeler[0];
    const a1 = RUH_FILO_AILE.kademeler[1];
    const b1Sektorler = [
      [-165,  -85, 200], // Kuzeybatı abis boğazı
      [ 175,  -95, 200], // Kuzeydoğu salkım geçidi
      [-115,  145, 210], // Güneybatı Kafatası - Kristal koridoru
      [ 125,  150, 210], // Güneydoğu açık sular
      [-455, -245, 210], // Batı dış uçurum açıkları
      [ 455, -235, 210]  // Doğu dış uçurum açıkları
    ];
    const a1Sektorler = [
      [   5,   45, 220], // Merkez Abis Çemberi (Ana Ağaç önü)
      [   0,  310, 225]  // Güney Kristal Boğazı
    ];
    const b1Liste = b1Sektorler.map(([sx, sz, sr], j) => ({
      id: `ruh_b1_${j}`,
      sv: b1.sv, ad: b1.ad, tip: b1.tip, stilId: b1.stilId,
      maxHp: b1.maxHp, zirh: b1.zirh, bazHasar: b1.bazHasar, olcek: b1.olcek,
      altin: b1.altin, xp: b1.xp, inci: b1.inci, inciSans: b1.inciSans, inciKademe: b1.inciKademe,
      ruhKristalMin: b1.ruhKristalMin, ruhKristalMax: b1.ruhKristalMax,
      yenidenSn: b1.yenidenSn, dalisSureSn: b1.dalisSureSn,
      gulleIkmal: b1.gulleIkmal, muhimmat: b1.muhimmat,
      aileId: 'ruh_filo', kademe: 1,
      serbestGez: true, agresifGorus: 165, akil: { is: 'devriye' },
      bolgeX: sx, bolgeZ: sz, bolgeR: sr,
      dogusX: sx, dogusZ: sz, dogusMinR: 15, dogusMaxR: 65
    }));
    const a1Liste = a1Sektorler.map(([sx, sz, sr], j) => ({
      id: `ruh_a1_${j}`,
      sv: a1.sv, ad: a1.ad, tip: a1.tip, stilId: a1.stilId,
      maxHp: a1.maxHp, zirh: a1.zirh, bazHasar: a1.bazHasar, olcek: a1.olcek,
      altin: a1.altin, xp: a1.xp, inci: a1.inci, inciSans: a1.inciSans, inciKademe: a1.inciKademe,
      ruhKristalMin: a1.ruhKristalMin, ruhKristalMax: a1.ruhKristalMax,
      yenidenSn: a1.yenidenSn, dalisSureSn: 0,
      gulleIkmal: a1.gulleIkmal, muhimmat: a1.muhimmat,
      aileId: 'ruh_filo', kademe: 2,
      serbestGez: true, agresifGorus: 175,
      bolgeX: sx, bolgeZ: sz, bolgeR: sr,
      dogusX: sx, dogusZ: sz, dogusMinR: 15, dogusMaxR: 60
    }));
    return [...b1Liste, ...a1Liste, { ...RUH_BOSS_REF, offlineOnly: true }];
  }

  if (haritaId === 'map3') {
    // Map 3 (Santorini & Ege Suları): 3 kademeli adım adım zorluk kuşağı (5 Liman Önü · 5 Orta Boğaz · 4 Dış Kenar + 1 Talos = 15 gemi)
    const [kd1, kd2, kd3, talos] = SANTORINI_FILO_AILE.kademeler;
    const kusakPlan = [
      {
        kd: kd1, prefix: 'm3_gozcu', hizCarpani: 0.88,
        kusak: { kusakTip: 'yakin', kusakMerkezX: -210, kusakMerkezZ: -315, kusakMaxR: 398, kusakKenarMax: 623 },
        sektorler: [
          [-435, -278, 248], // Liman güneybatı önü
          [-278, -233, 248], // Tam liman ağzı önü
          [ -83, -345, 263], // Liman güneydoğu önü
          [  23, -548, 263], // Liman doğusu — İkiz Değirmen geçidi
          [-218,  -60, 278]  // İç Kaldera güneybatı önü
        ]
      },
      {
        kd: kd2, prefix: 'm3_firkateyn', hizCarpani: 0.90,
        kusak: { kusakTip: 'orta', kusakMerkezX: -273, kusakMerkezZ: -520, kusakMinR: 465, kusakMaxR: 1080, kusakKenarMax: 683 },
        sektorler: [
          [ 353, -495, 323], // Kuzeydoğu İkiz Değirmen – Zeytinlik boğazı
          [ 323, -210, 330], // Doğu Zeytinlik – Mavi Boğaz iç kanalı
          [-190,  180, 330], // Merkez-Batı Hisar – Şapel kanalı
          [-323,  398, 330], // Güneybatı Hisar – Amfitiyatro boğazı
          [ 165,  390, 338]  // Güneydoğu Şapel – Fener – Mağara kanalı
        ]
      },
      {
        kd: kd3, prefix: 'm3_kalyon', hizCarpani: 0.92,
        kusak: { kusakTip: 'kenar', kusakMerkezX: -273, kusakMerkezZ: -520, kusakMinR: 510, kusakKenarMin: 548 },
        sektorler: [
          [-788, -120, 360], // Batı dış kenar (Değirmen – Hisar açıkları)
          [-263,  773, 360], // Güney-Batı kenar (Amfitiyatro – Fener sınırı)
          [ 765,  270, 368], // Doğu dış kenar (Mavi Boğaz – Mağara açıkları)
          [ 713, -585, 368]  // Kuzeydoğu dış kenar (Zeytinlik kuzeydoğu sınırı)
        ]
      }
    ];
    const santoriniGemileri = kusakPlan.flatMap(({ kd, prefix, hizCarpani, kusak, sektorler }) =>
      sektorler.map(([sx, sz, sr], j) => ({
        id: `${prefix}_${j}`,
        sv: kd.sv, ad: kd.ad, tip: kd.tip,
        maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
        altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
        gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
        aileId: 'santorini_filo', kademe: kd.kademe,
        // Dış kuşaktaki Kalyonlar yaklaşan gemiye ateş açar; gözcü ve fırkateynler yalnız vurulunca karşılık verir
        serbestGez: true, dogalSeyir: true, agresifGorus: kd.kademe >= 3 ? 118 : 160,
        hizCarpani, savunmaModu: kd.kademe < 3, akil: { is: kd.kademe < 3 ? 'devriye' : 'nobet' },
        ...kusak,
        bolgeX: sx, bolgeZ: sz, bolgeR: sr,
        dogusX: sx, dogusZ: sz,
        dogusMinR: 10, dogusMaxR: 48
      }))
    );
    // Map 3 (Santorini) Dünya Boss'u: Amaterasu (0/25 NPC batırılınca sahneye iner — başlangıçta gizli/ölü başlar)
    return [...santoriniGemileri, aileGemisi('santorini_filo', 'm3_talos', talos, -700, 372, 100, { ...AGIR, savunmaModu: true, agresifGorus: 160, dogalSeyir: true, yerinde: true, akil: { is: 'nobet' } }), { ...MAP1_BOSS_REF, offlineOnly: true }];
  }

  if (haritaId === 'map2') {
    // Donmuş Kuzey (12 gemi): 3 Ayaz Akıncısı çifti + tek gezen 4 Fiyort Muhafızı ve 2 Ymir; bütün denize yayılır
    const [akinci, muhafiz, ymir] = KUZEY_FILO_AILE.kademeler;
    const gemi = (id, kd, x, z, r, ek) => aileGemisi('kuzey_filo', id, kd, x, z, r, { agresifGorus: 165, bolgeOran: undefined, dogusMaxR: 60, ...ek });
    return [
      ...[[210, -150], [-450, 30], [270, 600]].flatMap(([x, z], j) => [
        gemi(`m2_akinci_${j}a`, akinci, x, z, 210, { cift: j + 1, ciftOnder: true }), gemi(`m2_akinci_${j}b`, akinci, x, z, 210, { cift: j + 1 })
      ]),
      ...[[480, -600], [-480, -270], [660, 210], [-30, 720]].map(([x, z], j) => gemi(`m2_muhafiz_${j}`, muhafiz, x, z, 220)),
      ...[[720, -240], [-480, 720]].map(([x, z], j) => gemi(`m2_ymir_${j}`, ymir, x, z, 100, { ...AGIR, agresifGorus: 130 }))
    ];
  }

  // Unutulmuşların Adası (12 gemi): Kara Lotus batıda, Kızıl Jaguarlar doğuda; iki cephede karşı karşıya. Çevrimiçi filoyu aynı tabloyla sunucu kurar
  return MAP1_FILO.map(([aileId, kademe, x, z, grup], i) => {
    const aile = KORSAN_AILELERI.find(a => a.id === aileId), kd = aile.kademeler[kademe - 1];
    return aileGemisi(aileId, `offline_${aileId}_${i}`, kd, x, z, MAP1_BOLGE_R, {
      offlineOnly: true, agresifGorus: 118, bolgeOran: 0.9,
      evX: aile.merkezX, evZ: aile.merkezZ,
      minMenzil: aile.devriyeMinR, maxMenzil: aile.devriyeMaxR, takipMax: aile.takipMaxR,
      ...map1GemiEk(aileId, kademe, grup)
    });
  });
}
