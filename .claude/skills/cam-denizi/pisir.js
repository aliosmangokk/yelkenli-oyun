// Çam Denizi pişirici: kaynak ada resimlerinden oyunun kullanacağı dosyaları üretir.
// Çıktı: client/public/cam/*.webp, shared/camYerlesim.js, shared/adaMaskeleriCam.js
// Çalıştırma: SKILL.md "Pişirme" bölümü.
// ?harita=baharat: Baharat Denizi → client/public/baharat/, shared/baharatYerlesim.js, shared/adaMaskeleriBaharat.js
// ?harita=karayip: Fırtına Kıyısı → client/public/karayip/, shared/karayipYerlesim.js, shared/adaMaskeleriKarayip.js
// ?harita=kuzey: Donmuş Kuzey (oyunda 'map2') → client/public/kuzey/, shared/kuzeyYerlesim.js, shared/adaMaskeleriKuzey.js
// ?harita=cin: Penglai Adaları → client/public/cin/ (+ <ad>_s.webp sis dokusu), shared/cinYerlesim.js, shared/adaMaskeleriCin.js
// ?harita=endulus: Endülüs → client/public/endulus/ (+ bogaz_ust köprü), shared/endulusYerlesim.js, shared/adaMaskeleriEndulus.js
// ?harita=amazon: Unutulmuşların Adası (oyundaki kodu map1) → client/public/amazon/ (+ <ad>_s sis, obsidyen_ust köprü), shared/amazonYerlesim.js, shared/adaMaskeleriAmazon.js
// ?harita=avustralya: Avustralya (Kızıl Mercan Denizi) → client/public/avustralya/ (+ sutun_ust doğal kemer), shared/avustralyaYerlesim.js, shared/adaMaskeleriAvustralya.js
// ?harita=japonya: Japonya · Kiraz Denizi → client/public/japonya/ (+ bogaz_ust beş kemerli köprü), shared/japonyaYerlesim.js, shared/adaMaskeleriJaponya.js
// ?harita=afrika: Batı Afrika · Baobab Kıyısı → client/public/afrika/ (+ kopru_ust toron köprüsü), shared/afrikaYerlesim.js, shared/adaMaskeleriAfrika.js
// ?harita=sibirya: Sibirya · Buz Kapısı Denizi → client/public/sibirya/ (+ kapi_ust doğal taş kemer), shared/sibiryaYerlesim.js, shared/adaMaskeleriSibirya.js
// ?harita=kanada: Kanada · Akçaağaç Kıyısı → client/public/kanada/ (+ kopru_ust kapalı köprü), shared/kanadaYerlesim.js, shared/adaMaskeleriKanada.js
// ?harita=muson: Muson Adaları → client/public/muson/ (+ kokkopru_ust yaşayan kök köprü), shared/musonYerlesim.js, shared/adaMaskeleriMuson.js
const G = 1024;
const HARITA = ['baharat', 'karayip', 'cin', 'kuzey', 'amazon', 'endulus', 'avustralya', 'misir', 'japonya', 'afrika', 'sibirya', 'kanada', 'muson'].find(h => h === new URLSearchParams(location.search).get('harita')) || 'cam';
const SISLI = HARITA === 'cin' || HARITA === 'amazon'; // kaynakları denetim/adaHazirla.py'den gelen haritalar (kara + sis resmi)
const MASKELI = HARITA === 'kuzey' || HARITA === 'endulus' || HARITA === 'avustralya' || HARITA === 'misir' || HARITA === 'japonya' || HARITA === 'afrika' || HARITA === 'sibirya' || HARITA === 'kanada' || HARITA === 'muson'; // kara maskesi hazır gelir, sis yok
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Oyun kamerası (client/src/render/sahne.js ile aynı): ekran sağı = -KAMERA_SAG
const SAG = { x: 0.9778024140774095, z: -0.20952908873087345 }, YUK = { x: -0.17177950029416045, z: -0.8016376680394156 };
const dunya = (x, z) => [x * SAG.x + z * SAG.z, x * YUK.x + z * YUK.z];
const zeminden = (a, b) => { const det = SAG.x * YUK.z - SAG.z * YUK.x; return [(a * YUK.z - SAG.z * b) / det, (SAG.x * b - a * YUK.x) / det]; };
// Gemiye göre denge: ana adanın genişliği (m) ve adacıkların küçültme oranı
const adaM = 340, OLCEK = .77;

// Büyük adalar halkası (zemin x,z; -z = ekranda yukarı)
const BUYUK = [
  { ad: 'balikci', x: -560, z: -510, en: 205 },
  { ad: 'pagoda', x: 70, z: -650, en: 190 },
  { ad: 'liman', x: 610, z: -420, en: 225 },
  { ad: 'kopru', x: 580, z: 390, en: 185 },
  { ad: 'kemer', x: -220, z: 630, en: 180 },
  { ad: 'selale', x: -695, z: 165, en: 215 }
];
// Aralara serpilen adacıklar (mevcut dört adacığın tekrarları)
const SERPME = [['kayalar', 680, 10, 80], ['zirve', 220, 640, 88], ['hilal', -700, -190, 120], ['tapinak', -270, -720, 100],
  ['kayalar', 430, -730, 70], ['zirve', -660, 640, 100], ['hilal', 690, 690, 125], ['kayalar', -760, -700, 85]];
// Baharat Denizi (zemin x,z; en: karanın genişliği m; px: 4K kaynağın oyundaki doku boyu, yük bütçesi için)
const BAHARAT = [
  ['sirt', -390, 360, 305, 3840], ['pazar', 70, 610, 175, 1984], ['fener', 70, -20, 92, 1536],
  ['hurmuz', 250, -520, 190, 2176], ['kemer', 560, -590, 180, 2048], ['siraf', -190, -590, 195, 2176], ['sokotra', -600, -440, 180, 2048],
  ['mangrov', 640, 110, 195, 2176], ['vaha', -690, -20, 170, 1920], ['kum', 560, 640, 170, 1920],
  ['kayalar', 355, 300, 180, 2048], ['kaya_dip', 545, 455, 78, 1280], ['kaya_ikiz', 340, -190, 66, 1280], ['kaya_dip', -330, 735, 84, 1280], ['kaya_ikiz', -700, 690, 80, 1280]
].map(([ad, x, z, en, px, ek]) => ({ ad, ek, src: `/.claude/skills/cam-denizi/kaynak/baharat/ada_${ad}.webp`, konum: dunya(x, z), en, px }));
// Fırtına Kıyısı. Çarpışma karası her adada kaynak/karayip/kara_<ad>.png (denetim/karaMaske.py): su altındaki mercan
// renkten kara sanılıyor. duz: alçak mercan adası, arkasındaki sığlık kesilmez ve görünürlük de bu maskeden çıkar
const KARAYIP = [
  // Boy, adanın kendi genişliğine göre değil resimdeki ev / ağaç / batık boyunun oyuncu gemisine oranına göre seçildi (Baharat oranı).
  // _yamac: su altı yamacı derine uzatılmış imza adaları (denetim/yamacUzat.py)
  // Düzen hikâyeye göre: batıda mağara → kale boğazı → batık mezarlığı → kaçakçı koyu; güneyde resif + atol tek mercan kuşağı; orta açık savaş suyu
  ['liman', 459, -462, 290, 4096], ['kale', -562, -50, 205, 2048], ['burun', -335, -110, 220, 2048],
  ['resif_yamac', 100, 480, 250, 2880, { duz: true, sol: [110, 300], gecis: [4, 44] }], ['atol_yamac', 400, 455, 245, 2880, { duz: true, sol: [110, 300], gecis: [5, 30] }], ['batik', -310, 335, 185, 1792],
  ['mangrov', -590, 600, 185, 2048, { duz: true }], ['seker', -60, -600, 150, 1536], ['magara', -580, -470, 205, 2048],
  ['balikci_yamac', 680, 90, 185, 2240, { sol: [110, 300], gecis: [4, 44] }], ['fener', 215, -240, 80, 1536],
  ['kum', -100, -350, 60, 1280, { duz: true }], ['kum', -770, 230, 70, 1280, { duz: true }], ['kum', 700, 610, 64, 1280, { duz: true }], ['kum', -250, 690, 74, 1280, { duz: true }]
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/karayip/ada_${ad}.webp`, konum: dunya(x, z), en, px, ek }));
// Penglai Adaları. Kara (görünürlük + çarpışma) ve sis kaynak/cin/kara_<ad>.png, sis_<ad>.png'den gelir (denetim/adaHazirla.py)
// cevir: resim yatay aynalanır (adaların kıyısı birbirine benzemesin); kaynak: aynı resmi kullanan başka ada
const CIN = [
  ['liman', -440, -430, 300, 4096], ['uclu', 230, -520, 170, 1920], ['ikiz', 600, -500, 160, 1792], ['kemer', -90, -690, 165, 1856],
  ['sira', 690, -90, 180, 2048, { cevir: true }], ['teras', -660, 50, 190, 2176], ['kopru', 600, 380, 175, 1984, { cevir: true }],
  ['hisar', 90, 620, 175, 1984], ['bambu', -430, 510, 170, 1920, { cevir: true }], ['tek', 330, -120, 120, 1408],
  ['igne', -210, -190, 80, 1024], ['igne2', 740, 700, 62, 896, { kaynak: 'igne', cevir: true }], ['igne3', -760, 720, 70, 896, { kaynak: 'igne' }],
  ['kaya', -760, -640, 75, 1024], ['kaya2', 330, 330, 66, 896, { kaynak: 'kaya', cevir: true }],
  ['sehir', -60, 180, 215, 2496],
  ['akca', -750, 390, 80, 1536] // limanın önünden ayrılan kırmızı akçaağaçlı kaya
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/cin/ada_${ek?.kaynak || ad}.webp`, konum: dunya(x, z), en, px, ek: { maskeli: true, gecis: [4, 40], sol: [110, 260], ...ek } }));
// Donmuş Kuzey. Kara maskesi kaynak/kuzey/kara_<ad>.png (denetim/kuzeyHazirla.py): kar ve buz renkten ayrılamaz.
// İlk 6 adanın sırası sabit: görev bilmeceleri, filo adası ve ticaret iskeleleri bu sırayı ve yönleri kullanır.
// YAMAC: su altı derine uzatılmış ada (denetim/kuzeyYamac.py). Resim kutusu aşağı büyür; merkez = oyunun kullandığı ada merkezi, yerinde kalır
const YAMAC = { sol: [330, 500], gecis: [3, 26] };
const KUZEY = [
  ['liman', -40, -610, 365, 4352], ['kale', -600, -90, 195, 2176, { ...YAMAC, dosya: 'kale_yamac', merkez: [-599.73, -79.55] }], ['degirmen', 520, 470, 185, 2112, { ...YAMAC, dosya: 'degirmen_yamac', merkez: [520.88, 481.37] }], ['hisar', 480, -400, 160, 1856], ['pazar', -120, 80, 180, 2048, { ...YAMAC, dosya: 'pazar_yamac', merkez: [-122.94, 90.77] }], ['zirve', 690, 10, 175, 1984, { ...YAMAC, dosya: 'zirve_yamac', merkez: [695.74, 18.51] }],
  ['buzul', -640, -615, 215, 2304, { ...YAMAC, dosya: 'buzul_yamac', merkez: [-636.97, -603.94] }], ['donanma', -278, -92, 160, 1856], ['balina', 235, 225, 145, 1600, { ...YAMAC, dosya: 'balina_yamac', merkez: [235.93, 231.54] }], ['kemik', 40, 590, 175, 1920], ['kemer', -530, 470, 170, 1920, { ...YAMAC, dosya: 'kemer_yamac', merkez: [-530.34, 478.93] }],
  ['rasathane', 755, -640, 160, 1856, { ...YAMAC, dosya: 'rasathane_yamac', merkez: [755.74, -631] }], ['selale', 760, 690, 160, 1856, { ...YAMAC, dosya: 'selale_yamac', merkez: [762.3, 702.77] }], ['kaplica', -775, 190, 140, 1536], ['buzkemer', -335, -330, 150, 1664], ['mors', -660, -345, 135, 1536],
  ['buzdagi', 330, -690, 125, 1840, { ...YAMAC, dosya: 'buzdagi_yamac', merkez: [332.74, -676.85] }], ['buzdagi2', 420, 160, 74, 1100, { ...YAMAC, dosya: 'buzdagi_yamac', cevir: true, merkez: [421.71, 167.77] }], ['foklar', 330, -110, 92, 960], ['foklar2', -790, 670, 78, 832, { kaynak: 'foklar', cevir: true }],
  ['canli', 320, 700, 72, 896], ['canli2', -320, 720, 66, 800, { kaynak: 'canli', cevir: true }],
  // serpme: açık sudaki küçük karlı kayalar ve buzlar (kuzeySerpme.py)
  ['plaka', -515, -430, 46, 640], ['egik', -440, -545, 36, 640], ['yuvarlak', -790, -440, 38, 640], ['buzkaya', -400, -740, 40, 640], ['ikiz', 455, -775, 44, 640], ['cam', 420, -625, 24, 448],
  ['igne', 845, -470, 30, 640], ['tasisaret', 845, 300, 28, 512], ['basamak', 545, 262, 40, 640], ['halkabuz', 140, 372, 42, 640],
  ['enkaz', -375, 115, 44, 640], ['yalniz', -640, 770, 36, 640], ['camkaya', 520, 770, 42, 640]
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/kuzey/ada_${ek?.dosya || ek?.kaynak || ad}.webp`, konum: dunya(x, z), en, px, ek: { maskeli: true, gecis: [5, 40], sol: [110, 260], ...ek } }));
// Unutulmuşların Adası. Sıra 0-11 oyunda anlam taşır (kaleler, görev ve hazine yerleri: shared/aileler.js, haritaCanlilik.js); bozma, yenisini sona ekle
const AMAZON = [
  ['liman', -300, -640, 320, 3840], ['obsidyen', 545, -570, 270, 2880, { gecitYari: 72, gecit: [[662, 160], [659, 205], [656, 250], [652, 300], [652, 350], [648, 375], [634, 410], [620, 440], [603, 480], [600, 550], [593, 580], [582, 625], [575, 655], [568, 700], [562, 745]] }], ['lotus', -520, -70, 200, 2176],
  ['rasathane', -105, 625, 175, 1984], ['selale', 310, -235, 185, 2048], ['cenote', -690, 665, 165, 1856],
  ['teras', -70, 160, 195, 2176], ['kizilbas', 450, 395, 200, 2176], ['tasbas', -705, -400, 145, 1600],
  ['kaya', 720, 60, 95, 1152], ['bazalt', -680, 320, 165, 1856], ['kemer', 700, 690, 145, 1600],
  ['koy', -395, 420, 160, 1792],
  ['mangrov', 120, -480, 75, 896], ['mangrov2', 735, -235, 68, 896, { kaynak: 'mangrov', cevir: true }],
  ['kaya2', 195, 520, 66, 896, { kaynak: 'kaya', cevir: true }], ['mangrov3', 330, 745, 72, 896, { kaynak: 'mangrov' }],
  ['kaya3', -795, -120, 62, 896, { kaynak: 'kaya' }]
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/amazon/ada_${ek?.kaynak || ad}.webp`, konum: dunya(x, z), en, px, ek: { maskeli: true, gecis: [4, 40], sol: [110, 260], ...ek } }));
// Endülüs. Kara maskesi kaynak/endulus/kara_<ad>.png (denetim/kizilMaske.py + kuzeyHazirla.py, DENIZ=22,64,95). Sıra: 0 liman; yenisini sona ekle
// Denge: üç şehir (liman, isbiliye, bogaz), kalanların her biri kendi rengi ve bitki örtüsüyle ayrı bir yer
const ENDULUS = [
  ['liman', -330, 500, 360, 4096], ['isbiliye', 30, -110, 215, 2496], ['bogaz', 540, -430, 270, 3072, { gecitYari: 62, gecit: [[505, 285], [503, 330], [502, 380], [502, 640], [500, 700], [495, 760], [500, 830]] }],
  ['kizilsaray', -500, -165, 185, 2176], ['yildizevi', -150, -640, 160, 1920], ['cini', 700, 190, 155, 1856],
  ['vaha', 370, 570, 190, 2176], ['lavanta', -540, -540, 185, 2304], ['portakal', 120, 255, 175, 2048], ['badem', 205, -560, 160, 1920],
  ['tuzla', -715, 200, 180, 2112], ['beyazkoy', 440, -40, 165, 1920], ['magara', 770, -710, 140, 1664], ['herkul', -345, 145, 155, 1856],
  // serpme: açık sudaki küçük kayalar
  ['camlik', -270, -370, 74, 1024], ['sutun', 335, -290, 46, 768], ['kumluk', -780, -290, 80, 1024], ['kule', 20, 720, 62, 896], ['zeytinlik', 330, 170, 62, 896], ['kizilkaya', -760, 690, 56, 768],
  ['camlik2', 545, 375, 60, 768, { kaynak: 'camlik', cevir: true }], ['kizilkaya2', 420, -760, 48, 704, { kaynak: 'kizilkaya', cevir: true }], ['zeytinlik2', 720, 440, 56, 768, { kaynak: 'zeytinlik', cevir: true }], ['kizilkaya3', 800, -130, 52, 704, { kaynak: 'kizilkaya' }]
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/endulus/ada_${ek?.kaynak || ad}.webp`, konum: dunya(x, z), en, px, ek: { maskeli: true, gecis: [5, 40], sol: [110, 260], ...ek } }));
// Avustralya (Kızıl Mercan Denizi). Kara maskesi kaynak/avustralya/kara_<ad>.png (DENIZ=18,76,118). Sıra: 0 liman; sutun doğal taş kemer üst katmanı
// Ölçekler Kuzey (map2) ve Niflheim (cam) ev/gemi/ağaç oranına göre kalibre edildi (batik gemisi, liman tersanesi, kulübe ve ağaçlar gemi boyuyla birebir uyumlu)
const AVUSTRALYA = [
  ['liman', -260, -575, 365, 4096],
  ['sutun', 495, -490, 265, 2560, { gecitYari: 64, gecit: [[535, 220], [535, 270], [528, 320], [525, 375], [514, 420], [501, 465], [490, 515], [492, 565], [504, 620], [504, 680], [485, 745], [480, 795]] }],
  ['kizilkaya', -620, -45, 225, 2304],
  ['mercan', 150, 120, 135, 2560, { duz: true, sol: [170, 340], gecis: [4, 34] }],
  ['silika', 615, 50, 225, 2304, { duz: true, sol: [140, 290], gecis: [4, 34] }],
  ['pembe', -485, 520, 215, 2176],
  ['inci', 555, 560, 150, 1632],
  ['batik', 115, 625, 145, 1792, { sol: [120, 270], gecis: [4, 36] }],
  ['rasat', 180, -645, 128, 1440],
  ['kereste', -705, -515, 195, 2016],
  ['balina', -170, 290, 185, 1920],
  ['opal', -695, 290, 185, 1920],
  // serpme: açık sudaki 6 özgün Avustralya kayası + 3 aynalı vurgu
  ['kizilstak', -40, -210, 40, 640],
  ['mercanraf', 370, 290, 56, 832, { duz: true, sol: [130, 270] }],
  ['okaliptuskaya', -340, -160, 60, 832],
  ['isaretkaya', 330, -180, 50, 768],
  ['otkaya', -180, 685, 62, 832],
  ['uclublok', 765, -240, 54, 768],
  ['kizilstak2', 760, 340, 38, 640, { kaynak: 'kizilstak', cevir: true }],
  ['mercanraf2', -430, 240, 52, 768, { kaynak: 'mercanraf', cevir: true, duz: true, sol: [130, 270] }],
  ['uclublok2', 410, -760, 48, 704, { kaynak: 'uclublok', cevir: true }]
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/avustralya/ada_${ek?.kaynak || ad}.webp`, konum: dunya(x, z), en, px, ek: { maskeli: true, gecis: [5, 40], sol: [110, 260], ...ek } }));
// Mısır · Altın Delta. Kara maskesi kaynak/misir/kara_<ad>.png (DENIZ=23,58,92). Sıra: 0 liman; kapi taş geçit üst katmanı
const MISIR = [
  ['liman', -450, -600, 370, 4096],
  ['kapi', -10, -330, 265, 3136, { gecitYari: 70, gecit: [[506, 120], [510, 180], [515, 250], [522, 315], [535, 385], [548, 455], [562, 525], [584, 600], [612, 680], [640, 760], [665, 850], [676, 910]] }],
  ['piramit', 400, 190, 285, 3840, { sol: [170, 340], gecis: [4, 34] }],
  ['papirus', -630, -100, 215, 2528],
  ['tarla', 190, -690, 215, 2560],
  ['resid', 580, -420, 212, 2496],
  ['beyazcol', -480, 390, 212, 2496],
  ['dikilitas', -100, 670, 200, 2368],
  ['sutunlu', 700, -20, 158, 2144, { duz: true, sol: [170, 340], gecis: [4, 34] }],
  ['kanyon', 650, 590, 225, 2656],
  ['fener', 260, 680, 140, 1888, { sol: [170, 340], gecis: [4, 34] }],
  ['sutunlar', -760, 150, 46, 704],
  ['granittop', 50, 790, 54, 768],
  ['tebesir', -700, 560, 60, 832],
  ['sazlik', -790, -360, 58, 800, { duz: true }],
  ['kumtepe', 330, -60, 56, 768, { duz: true }],
  ['blokkaya', -560, 170, 48, 704],
  ['sutunlar2', 800, 280, 46, 704, { kaynak: 'sutunlar', cevir: true }],
  ['granittop2', -330, 790, 50, 704, { kaynak: 'granittop', cevir: true }],
  ['tebesir2', -250, 560, 50, 704, { kaynak: 'tebesir', cevir: true }],
  ['sazlik2', 360, -250, 52, 736, { kaynak: 'sazlik', cevir: true, duz: true }]
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/misir/ada_${ek?.kaynak || ad}.webp`, konum: dunya(x, z), en, px, ek: { maskeli: true, gecis: [5, 40], sol: [110, 260], ...ek } }));
// Japonya · Kiraz Denizi. Kara maskesi kaynak/japonya/kara_<ad>.png (DENIZ=42,76,98). Sıra: 0 liman; bogaz beş kemerli taş köprü üst katmanı
const JAPONYA = [
  ['liman', -90, -622, 350, 3840],
  ['kiraz', -600, -330, 205, 2432],
  ['bogaz', 430, -430, 275, 3264, { keskin: .95, gecitYari: 68, gecit: [[506, 210], [508, 260], [511, 320], [512, 365], [512, 415], [515, 465], [510, 515], [512, 565], [516, 620], [514, 680], [508, 750], [512, 800]] }],
  ['gassho', -650, 60, 165, 1952],
  ['kayikhane', -480, 440, 205, 2752, { sol: [170, 340], gecis: [4, 34] }],
  ['matsu', 20, 380, 140, 1888, { sol: [170, 340], gecis: [4, 34] }],
  ['morsalkim', -90, 690, 185, 2176],
  ['yanardag', 610, 380, 245, 2880, { keskin: 1.1 }],
  ['kaplica', 330, 690, 155, 1824],
  ['semsiye', 660, -60, 158, 1856],
  ['gemi', -330, 190, 88, 1184, { keskin: 1.15, duz: true, sol: [170, 340], gecis: [4, 34] }],
  ['camkaya', -330, -330, 60, 832],
  ['ikizkaya', 180, -330, 54, 768],
  ['kirazkaya', -770, -610, 60, 832],
  ['bazalt', 800, 620, 54, 768],
  ['fenertas', 60, -370, 46, 704],
  ['yosunkaya', -740, 640, 62, 864],
  ['camkaya2', 640, 140, 50, 704, { kaynak: 'camkaya', cevir: true }],
  ['ikizkaya2', -200, 480, 50, 704, { kaynak: 'ikizkaya', cevir: true }],
  ['kirazkaya2', 770, -690, 56, 768, { kaynak: 'kirazkaya', cevir: true }],
  ['bazalt2', 240, 520, 46, 704, { kaynak: 'bazalt', cevir: true }]
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/japonya/ada_${ek?.kaynak || ad}.webp`, konum: dunya(x, z), en, px, ek: { maskeli: true, gecis: [5, 40], sol: [110, 260], ...ek } }));
// Batı Afrika · Baobab Kıyısı. Kara maskesi kaynak/afrika/kara_<ad>.png (DENIZ=38,82,84). Sıra: 0 liman; kopru toron köprüsü üst katmanı
const AFRIKA = [
  ['liman', 480, -560, 350, 3840],
  ['kopru', -20, -420, 265, 3136, { keskin: .92, gecitYari: 68, gecit: [[512, 120], [518, 198], [506, 276], [511, 355], [512, 433], [510, 512], [512, 590], [512, 668], [506, 747], [494, 825], [510, 904]] }],
  ['baobab', -480, -610, 260, 3072],
  ['gelgit', 680, 60, 255, 3008],
  ['altin', -630, -190, 230, 2720],
  ['kabuk', 300, 100, 168, 2272, { duz: true, sol: [170, 340], gecis: [4, 34] }],
  ['boyali', -330, 190, 175, 2080],
  ['civit', 520, 500, 185, 2176],
  ['alev', -650, 440, 210, 2464, { keskin: 1.2 }],
  ['kapok', 150, 520, 150, 1696],
  ['kuleler', -180, 690, 205, 2432],
  ['baobabkaya', -230, -740, 58, 800],
  ['laterit', 150, -760, 54, 768],
  ['kumdil', 330, 330, 56, 768, { duz: true }],
  ['mangrovtop', 790, 300, 56, 768, { duz: true }],
  ['kapokkok', -330, -300, 48, 704],
  ['direkler', 430, -50, 44, 704],
  ['baobabkaya2', -790, 120, 54, 768, { kaynak: 'baobabkaya', cevir: true }],
  ['laterit2', -760, 690, 54, 768, { kaynak: 'laterit', cevir: true }],
  ['kumdil2', 250, 720, 54, 768, { kaynak: 'kumdil', cevir: true, duz: true }],
  ['mangrovtop2', 760, 680, 54, 768, { kaynak: 'mangrovtop', cevir: true, duz: true }]
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/afrika/ada_${ek?.kaynak || ad}.webp`, konum: dunya(x, z), en, px, ek: { maskeli: true, gecis: [5, 40], sol: [110, 260], ...ek } }));
// Sibirya · Buz Kapısı Denizi. Kara maskesi kaynak/sibirya/kara_<ad>.png (DENIZ=17,46,62). Sıra: 0 liman; kapi doğal taş kemer üst katmanı
const SIBIRYA = [
  ['liman', 430, 458, 345, 3840],
  ['karacam', 700, 10, 205, 2368],
  ['kapi', 440, -430, 260, 2816, { keskin: 1.25, gecitYari: 67, gecit: [[310, 210], [345, 280], [390, 345], [450, 415], [492, 485], [496, 555], [500, 625], [510, 700], [515, 780], [515, 860]] }],
  ['yanardag', -20, -620, 225, 2624, { keskin: 1.25 }],
  ['gayzer', -430, -530, 155, 1824],
  ['mamut', -660, -190, 155, 1792, { keskin: 1.4 }],
  ['baykal', -600, 250, 175, 2048],
  ['kurk', -300, 620, 175, 2048],
  ['petek', 120, 720, 180, 2112],
  ['goktasi', 760, -730, 165, 1792, { keskin: 1.25 }],
  ['hus', -120, 20, 120, 1408],
  ['buzplaka', -400, -300, 62, 864],
  ['buzyigin', 400, 190, 54, 768],
  ['sutunkaya', 180, -330, 54, 768],
  ['karacamkaya', 780, -250, 56, 768],
  ['disler', -770, 30, 54, 768, { duz: true }],
  ['kaburga', -230, -420, 50, 704],
  ['buzplaka2', -400, 390, 58, 800, { kaynak: 'buzplaka', cevir: true }],
  ['buzyigin2', -770, 520, 50, 704, { kaynak: 'buzyigin', cevir: true }],
  ['sutunkaya2', 600, -830, 46, 704, { kaynak: 'sutunkaya', cevir: true }],
  ['karacamkaya2', 800, 730, 52, 736, { kaynak: 'karacamkaya', cevir: true }],
  ['disler2', -620, -700, 48, 704, { kaynak: 'disler', cevir: true, duz: true }]
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/sibirya/ada_${ek?.kaynak || ad}.webp`, konum: dunya(x, z), en, px, ek: { maskeli: true, gecis: [5, 40], sol: [110, 260], ...ek } }));
// Kanada · Akçaağaç Kıyısı. Kara maskesi kaynak/kanada/kara_<ad>.png (DENIZ=20,58,73). Sıra: 0 liman; kopru kırmızı kapalı köprü üst katmanı
const KANADA = [
  ['liman', 450, -590, 350, 3840],
  ['akca', -74, -661.6, 218.6, 2688, { keskin: 1.15 }],
  ['kopru', 120, -240, 300, 3520, { keskin: 1.1, gecitYari: 68, gecit: [[575, 110], [570, 235], [553, 281], [566, 320], [586, 366], [562, 415], [540, 455], [530, 500], [530, 562], [535, 610], [537, 675], [532, 750], [530, 806], [526, 862], [530, 930]] }],
  ['ayna', -560, -480, 250, 2944, { keskin: 1.15 }],
  ['sedir', 690, -180, 230, 2720, { keskin: 1.15 }],
  ['kunduz', -500, -60, 205, 2752, { keskin: 1.15, duz: true, sol: [170, 340], gecis: [4, 34] }],
  ['balikci', 640, 250, 220, 2592, { keskin: 1.1 }],
  ['kale', 260, 430, 190, 2240, { keskin: 1.15 }],
  ['kizilcik', -650, 390, 220, 2592, { keskin: 1.15 }],
  ['saksi', -290, 630, 170, 2272, { keskin: 1.25, sol: [170, 340], gecis: [4, 34] }],
  ['tomruk', 620, 640, 185, 2176, { keskin: 1.1 }],
  ['fener', 40, 720, 105, 1408, { sol: [170, 340], gecis: [4, 34] }],
  ['saksikaya', -60, 470, 56, 768],
  ['granitkubbe', 420, 60, 52, 736],
  ['akcakaya', -300, -300, 58, 800],
  ['ladinkaya', -310, -690, 54, 768],
  ['tomrukkaya', 820, 40, 46, 704],
  ['balikkafes', 430, 520, 44, 704],
  ['saksikaya2', -480, 790, 52, 736, { kaynak: 'saksikaya', cevir: true }],
  ['granitkubbe2', 330, 790, 48, 704, { kaynak: 'granitkubbe', cevir: true }],
  ['akcakaya2', -790, -700, 56, 768, { kaynak: 'akcakaya', cevir: true }],
  ['ladinkaya2', -800, 150, 54, 768, { kaynak: 'ladinkaya', cevir: true }]
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/kanada/ada_${ek?.kaynak || ad}.webp`, konum: dunya(x, z), en, px, ek: { maskeli: true, gecis: [5, 40], sol: [110, 260], ...ek } }));
// Muson Adaları. Kara maskesi kaynak/muson/kara_<ad>.png (DENIZ=31,100,100). Sıra: 0 liman; kokkopru yaşayan kök köprü üst katmanı
const MUSON = [
  ['liman', -560, -330, 330, 3456, { keskin: 0.9 }],
  ['kokkopru', 250, -460, 270, 2848, { keskin: 1.35, gecitYari: 68, gecit: [[504, 150], [505, 192], [508, 256], [512, 320], [514, 384], [514, 448], [516, 512], [516, 576], [520, 640], [524, 704], [528, 768], [532, 832], [536, 896], [538, 940]] }],
  ['teras', 630, -200, 230, 2720, { keskin: 0.9 }],
  ['gol', -60, -700, 260, 2688, { keskin: 1.65 }],
  ['kokev', 690, -620, 188, 2208, { keskin: 1.15 }],
  ['boynuz', 560, 250, 205, 2432, { keskin: 0.9 }],
  ['yesilkaya', 270, 170, 200, 2688, { keskin: 1.15, sol: [170, 340], gecis: [4, 34] }],
  ['cicek', 360, 590, 195, 2304, { keskin: 0.95 }],
  ['gocebe', -40, 670, 160, 2144, { keskin: 0.85, duz: true, sol: [170, 340], gecis: [4, 34] }],
  ['pinisi', -440, 560, 210, 2464, { keskin: 1.15 }],
  ['muskat', -720, 140, 165, 1952, { keskin: 0.9 }],
  ['porselen', -300, 300, 90, 1184, { keskin: 1.1, duz: true, sol: [170, 340], gecis: [4, 34] }],
  ['yesiltop', 420, -140, 58, 800],
  ['ikizyesil', 10, -360, 54, 768],
  ['palmkum', -420, 190, 56, 768, { duz: true }],
  ['mercantop', 130, 470, 50, 704],
  ['kokagac', 780, 480, 52, 736],
  ['bambuiskele', 650, 720, 50, 704],
  ['yesiltop2', -760, -690, 54, 768, { kaynak: 'yesiltop', cevir: true }],
  ['ikizyesil2', 480, -740, 50, 704, { kaynak: 'ikizyesil', cevir: true }],
  ['palmkum2', -740, 740, 54, 768, { kaynak: 'palmkum', cevir: true, duz: true }],
  ['mercantop2', -470, 320, 46, 704, { kaynak: 'mercantop', cevir: true }]
].map(([ad, x, z, en, px, ek]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/muson/ada_${ek?.kaynak || ad}.webp`, konum: dunya(x, z), en, px, ek: { maskeli: true, gecis: [5, 40], sol: [110, 260], ...ek } }));
const ADALAR = HARITA === 'muson' ? MUSON : HARITA === 'kanada' ? KANADA : HARITA === 'sibirya' ? SIBIRYA : HARITA === 'afrika' ? AFRIKA : HARITA === 'japonya' ? JAPONYA : HARITA === 'misir' ? MISIR : HARITA === 'avustralya' ? AVUSTRALYA : HARITA === 'endulus' ? ENDULUS : HARITA === 'kuzey' ? KUZEY : HARITA === 'amazon' ? AMAZON : HARITA === 'baharat' ? BAHARAT : HARITA === 'karayip' ? KARAYIP : HARITA === 'cin' ? CIN : [
  { ad: 'ana', src: '/.claude/skills/cam-denizi/kaynak/ada_ana.webp', konum: [0, 0], en: adaM },
  { ad: 'tapinak', src: '/.claude/skills/cam-denizi/kaynak/adacik_tapinak.webp', konum: [336, -102], en: 112 },
  { ad: 'hilal', src: '/.claude/skills/cam-denizi/kaynak/adacik_hilal.webp', konum: [-344, -77], en: 135 },
  { ad: 'zirve', src: '/.claude/skills/cam-denizi/kaynak/adacik_zirve.webp', konum: [-293, 225], en: 96 },
  { ad: 'kayalar', src: '/.claude/skills/cam-denizi/kaynak/adacik_kayalar.webp', konum: [60, -310], en: 92 },
  { ad: 'kayalar2', src: '/.claude/skills/cam-denizi/kaynak/adacik_kayalar.webp', konum: [293, 242], en: 62 },
  ...BUYUK.map(b => ({ ad: b.ad, src: `/.claude/skills/cam-denizi/kaynak/adacik_${b.ad}.webp`, konum: dunya(b.x, b.z), en: b.en })),
  ...SERPME.map(([ad, x, z, en]) => ({ ad, src: `/.claude/skills/cam-denizi/kaynak/adacik_${ad}.webp`, konum: dunya(x, z), en }))
];
// Filo Adası (zemin x,z): her haritada listenin hep sonunda durur. Maske dolu (Sv.4) resimden, renk boş (Sv.1) resimden;
// bina seviyeleri denetim/filoAdaHazirla.py, kara maskesi denetim/filoKara.py. ?tek=filo yalnız bu adayı pişirir, öteki adalara
// dokunmaz: satırı kaynak/<harita>/filo_satir.json'a yazar, denetim/filoSatir.py iki shared dosyasının sonuna koyar.
const FILO_YER = {
  baharat: [-300, -165], amazon: [-200, -240], kuzey: [-220, 320], cam: [-600, 420], karayip: [-400, -720], cin: [320, 140], endulus: [620, 700],
  avustralya: [-260, 60], misir: [-260, -40], japonya: [-300, -40], afrika: [-280, 440], sibirya: [-200, -180], kanada: [-280, 320], muson: [-240, 20]
};
// Kanalı dar adalarda su yolunun ortası (yalnız çarpışma, 1024'lük ızgara): gemi 8 m enindedir, kıyının güvenlik payı yolu kapatmasın
const FILO_GECIT = {
  amazon: [[640, 477], [601, 481], [569, 509], [544, 533], [504, 561], [453, 572], [401, 585], [356, 606], [310, 645]],
  cin: [[401, 551], [440, 543], [491, 542], [549, 551], [592, 564], [621, 585], [672, 611], [708, 638], [731, 706]],
  endulus: [[653, 527], [601, 530], [562, 551], [517, 571], [453, 590], [414, 605], [368, 619], [310, 642], [259, 674]],
  avustralya: [[336, 509], [388, 520], [440, 533], [501, 555], [549, 585], [608, 594], [666, 629], [711, 667]],
  misir: [[394, 516], [446, 527], [491, 546], [525, 583], [562, 625], [582, 687]],
  kuzey: [[453, 501], [517, 501], [562, 499], [621, 495], [659, 503], [705, 520], [743, 538], [789, 549], [840, 556], [899, 559], [950, 558], [996, 558]],
  japonya: [[530, 530], [485, 538], [453, 549], [420, 569], [388, 587], [356, 598], [323, 616], [278, 632], [226, 655], [194, 687]],
  afrika: [[465, 548], [517, 564], [562, 579], [608, 585], [659, 578], [705, 563], [743, 550], [795, 538], [840, 529], [886, 519], [931, 516], [983, 519]],
  sibirya: [[614, 486], [646, 506], [672, 528], [698, 554], [737, 585], [779, 617], [798, 655], [808, 693]],
  kanada: [[491, 539], [530, 547], [566, 552], [601, 569], [621, 596], [646, 625], [669, 655], [692, 693]],
  muson: [[634, 525], [582, 532], [543, 541], [504, 554], [465, 571], [427, 580], [388, 582], [349, 580], [310, 577], [272, 571], [233, 577], [200, 593], [168, 616], [129, 629]]
};
const TEK = new URLSearchParams(location.search).get('tek') === 'filo';
const FILO = {
  ad: 'filo', src: `/.claude/skills/cam-denizi/kaynak/${HARITA}/ada_filo.webp`, konum: dunya(...FILO_YER[HARITA]), en: 425, px: 4352,
  ek: { dolu: true, ...(HARITA !== 'baharat' && { maskeli: true, gecis: [5, 40], sol: [110, 260] }), ...(FILO_GECIT[HARITA] && { gecit: FILO_GECIT[HARITA], gecitYari: 32 }) }
};
if (HARITA === 'cam') for (const d of ADALAR.slice(1)) d.en = Math.round(d.en * OLCEK);

// Her pikselin kaynak==1 olan en yakın piksele uzaklığı (ızgara pikseli)
function uzaklik(kaynak) {
  const uz = new Float32Array(G * G);
  for (let i = 0; i < uz.length; i++) uz[i] = kaynak[i] ? 0 : 1e4;
  const bak = (i, j, m) => { if (uz[j] + m < uz[i]) uz[i] = uz[j] + m; };
  for (let y = 1; y < G; y++) for (let x = 1; x < G - 1; x++) { const i = y * G + x; bak(i, i - 1, 1); bak(i, i - G, 1); bak(i, i - G - 1, 1.414); bak(i, i - G + 1, 1.414); }
  for (let y = G - 2; y >= 0; y--) for (let x = G - 2; x > 0; x--) { const i = y * G + x; bak(i, i + 1, 1); bak(i, i + G, 1); bak(i, i + G + 1, 1.414); bak(i, i + G - 1, 1.414); }
  return uz;
}
// Resim kenarından, gecer==1 pikseller üzerinden yayılır
function kenardanDol(gecer) {
  const N = G * G, dolu = new Uint8Array(N), yigin = new Int32Array(N);
  let n = 0;
  const ekle = i => { if (gecer[i] && !dolu[i]) { dolu[i] = 1; yigin[n++] = i; } };
  for (let k = 0; k < G; k++) { ekle(k); ekle(N - G + k); ekle(k * G); ekle(k * G + G - 1); }
  while (n) { const i = yigin[--n], x = i % G; if (x) ekle(i - 1); if (x < G - 1) ekle(i + 1); if (i >= G) ekle(i - G); if (i < N - G) ekle(i + G); }
  return dolu;
}
// min pikselden küçük lekeleri siler
function kucukleriSil(dizi, min) {
  const gorul = new Uint8Array(G * G);
  for (let s0 = 0; s0 < dizi.length; s0++) {
    if (!dizi[s0] || gorul[s0]) continue;
    const parca = [s0]; gorul[s0] = 1;
    for (let j = 0; j < parca.length; j++) {
      const i = parca[j], x = i % G;
      for (const q of [x ? i - 1 : -1, x < G - 1 ? i + 1 : -1, i - G, i + G]) if (q >= 0 && q < dizi.length && dizi[q] && !gorul[q]) { gorul[q] = 1; parca.push(q); }
    }
    if (parca.length < min) for (const i of parca) dizi[i] = 0;
  }
  return dizi;
}

// Bakış açısından görünmeyen arka taraf: ekranda yukarısında kara YOK, aşağısında VAR olan su.
// 128'lik ızgarada ışın atılır, sonuç yumuşatılır. 1 = arka (net kesilir), 0 = ön ve yanlar.
function arkaAlani(kara) {
  const N = 128, K = G / N, k = new Uint8Array(N * N);
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (kara[y * G + x]) k[(y / K | 0) * N + (x / K | 0)]++;
  const yonler = [-54, -36, -18, 0, 18, 36, 54].map(a => [Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)]);
  const vurur = (x, y, dx, dy) => { for (let r = 1; r < 52; r++) { const px = Math.round(x + dx * r), py = Math.round(y + dy * r); if (px < 0 || py < 0 || px >= N || py >= N) return 0; if (k[py * N + px] > 12) return 1; } return 0; };
  let a = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let ust = 0, alt = 0;
    for (const [dx, dy] of yonler) { ust += vurur(x, y, dx, -dy); alt += vurur(x, y, dx, dy); }
    a[y * N + x] = sm(0, .45, alt / 7) * (1 - sm(0, .45, ust / 7));
  }
  for (let tur = 0; tur < 2; tur++) {
    const b = a.slice();
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; b[i] = (a[i] * 4 + (a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) * 2 + a[i - N - 1] + a[i - N + 1] + a[i + N - 1] + a[i + N + 1]) / 16; }
    a = b;
  }
  return (px, py) => { // 1024'lük ızgara pikselinden çift doğrusal okuma
    const x = Math.min(N - 1.001, Math.max(0, px / K - .5)), y = Math.min(N - 1.001, Math.max(0, py / K - .5)), ix = x | 0, iy = y | 0, fx = x - ix, fy = y - iy, i = iy * N + ix;
    return (a[i] * (1 - fx) + a[i + 1] * fx) * (1 - fy) + (a[i + N] * (1 - fx) + a[i + N + 1] * fx) * fy;
  };
}

// Rengi koyu suyla aynı olan kayalar renkten seçilemiyor: kaynak resmin 1024'lük ızgarasında elle çokgen (yalnız çarpışma)
const ELLE_KAYA = {
  hilal: [
    [[144, 426], [157, 405], [187, 392], [195, 415], [226, 412], [235, 439], [226, 468], [199, 477], [170, 473], [140, 456]],
    [[113, 608], [132, 574], [164, 566], [166, 608], [201, 642], [250, 658], [254, 705], [208, 701], [187, 680], [157, 675], [147, 646], [119, 637]]
  ]
};
// Muson limanı (2026-12-30): köprülü kanal ve mağara gölü gemiye kapalı, resimde su olarak kalır
if (HARITA === 'muson') ELLE_KAYA.liman = [
  [[157, 393], [267, 400], [380, 467], [420, 543], [357, 553], [320, 513], [220, 460], [153, 433]],
  [[593, 383], [773, 383], [773, 453], [593, 427]]
];
// Batı Afrika limanı: köprülü dar nehir gemiye kapalı
if (HARITA === 'afrika') ELLE_KAYA.liman = [[[560, 215], [612, 215], [645, 280], [710, 320], [700, 380], [655, 420], [690, 500], [660, 545], [600, 545], [630, 470], [610, 400], [640, 330], [570, 260]]];
const kare = (x, y, r) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]];
// Kule anteni gibi ince, yüksekte duran parçalar: çarpışmadan çıkarılır (gemi üstüne geçip sıkışmasın)
const ELLE_SU = {
  ana: [[[556, 60], [628, 60], [628, 98], [556, 98]]],
  siraf: [[[236, 690], [330, 630], [800, 722], [790, 880], [540, 880], [236, 740]], kare(730, 882, 44), kare(655, 866, 26), kare(794, 840, 30)], // batık sokaklar: gemi üstünden geçer
  // su altındaki mercan öbekleri engel değil
  kum: [[932, 466], [176, 570], [975, 599], [392, 754], [368, 849], [595, 958]].map(([x, y]) => kare(x, y, 30))
};
// Mısır limanı: kanala sarkan fener tepesi yüksekte, gemi yolunu daraltmasın
if (HARITA === 'misir') ELLE_SU.liman = [[[225, 690], [300, 690], [300, 732], [225, 732]]];
function cokgenDoldur(kara, kose, deger = 1) {
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    let ic = false;
    for (let i = 0, j = kose.length - 1; i < kose.length; j = i++) {
      const [ax, ay] = kose[i], [bx, by] = kose[j];
      if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) ic = !ic;
    }
    if (ic) kara[y * G + x] = deger;
  }
}

// sol: karadan bu uzaklıkta (ızgara px) resmin suyu oyun denizine karışır; kenar: resim kenarında yumuşama
// ek (yalnız Karayip): duz, karaDizi (1024×1024 0/1 kara), sol, gecis (su altı lekelerinin kenar yumuşaklığı)
function analiz(img, ek = {}, sol = ek.sol || [90, 230], kenar = 90) {
  const c = Object.assign(document.createElement('canvas'), { width: G, height: G }), g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, G, G);
  const d = g.getImageData(0, 0, G, G).data, N = G * G;
  // 1-2) Kara: resim kenarına bağlı su dışarıda (bkz. karaBul). kayaSart: koyu pikselin su sayılması için ek şart
  const karaBul = kayaSart => {
    const aday = new Uint8Array(N);
    for (let i = 0; i < N; i++) { const r = d[i * 4], gr = d[i * 4 + 1], b = d[i * 4 + 2]; aday[i] = ((Math.min(gr, b) - r > 14 && b > gr * .8) || (gr < 52 && b >= gr * .95 && gr >= r)) && kayaSart(r, gr) ? 1 : 0; }
    const ham = kenardanDol(aday); // yalnız resim kenarına bağlı olanlar gerçek su (liman ağzından içeri dolar)
    // Kara maskesi: orman/kaya gölgesindeki dar "su" çatlaklarını kapat (genişlet → daralt), küçük lekeleri at
    const kara0 = kucukleriSil(ham.map(v => 1 - v), 60);
    const genis = uzaklik(kara0).map(v => v <= 5 ? 1 : 0);
    const daral = uzaklik(Uint8Array.from(genis, v => 1 - v));
    const kapali = Uint8Array.from(kara0, (v, i) => v || daral[i] > 5 ? 1 : 0);
    const acikSu = kenardanDol(kapali.map(v => 1 - v));
    return { ham, acikSu, kara: kucukleriSil(acikSu.map(v => 1 - v), 260) };
  };
  const elle = (ek.duz || ek.maskeli) && ek.karaDizi && { kara: ek.karaDizi, ham: ek.karaDizi.map(v => 1 - v), acikSu: ek.karaDizi.map(v => 1 - v) };
  const { ham, acikSu, kara: buyukKara } = elle || karaBul(() => true);
  const kiyi = uzaklik(buyukKara);
  const su = Uint8Array.from(acikSu, (v, i) => v && (ham[i] || kiyi[i] > 4) ? 1 : 0);
  // Çarpışma karası: gölgedeki gri / mavimsi kaya da yukarıda su sayılıyor. Koyu ve orta tonlu suyun
  // kızılı yeşilinin yarısından azdır; fazlası kayadır. Yalnız çarpışmayı etkiler, görsel maske değişmez.
  const engel = ek.maskeli ? kucukleriSil(ek.karaDizi.slice(), 90) : ek.karaDizi ? ek.karaDizi.slice() : karaBul((r, gr) => gr > 110 || r < gr * .5 + 4).kara.map((v, i) => v | buyukKara[i]);
  // 3) Karaya uzaklık (kıyı efektleri için yumuşatılmış)
  let uz = uzaklik(buyukKara);
  for (let tur = 0; tur < 2; tur++) {
    const y2 = uz.slice();
    for (let y = 2; y < G - 2; y++) for (let x = 2; x < G - 2; x++) { const i = y * G + x; y2[i] = (uz[i] * 2 + uz[i - 2] + uz[i + 2] + uz[i - 2 * G] + uz[i + 2 * G]) / 6; }
    uz = y2;
  }
  // 4) Köşelerden açık deniz rengi (resimde sol alt koyu, sağ üst açık)
  const kose = (x0, y0) => { let r = 0, gr = 0, b = 0, s = 0; for (let y = y0; y < y0 + 40; y++) for (let x = x0; x < x0 + 40; x++) { const i = (y * G + x) * 4; r += d[i]; gr += d[i + 1]; b += d[i + 2]; s++; } return [r / s, gr / s, b / s]; };
  const bg = [kose(4, 4), kose(G - 44, 4), kose(4, G - 44), kose(G - 44, G - 44)];
  // 5) Maske: R = resmin görünürlüğü, G = kıyıya uzaklık, B = hareketli su (yalnız ön ve yanlar)
  const arka = arkaAlani(buyukKara);
  const maske = new ImageData(G, G), m = maske.data;
  let x0 = G, y0 = G, x1 = 0, y1 = 0;
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    const i = y * G + x, u = x / (G - 1), v = y / (G - 1);
    let fark = 0;
    for (let k = 0; k < 3; k++) { const z = (bg[0][k] * (1 - u) + bg[1][k] * u) * (1 - v) + (bg[2][k] * (1 - u) + bg[3][k] * u) * v; fark = Math.max(fark, Math.abs(d[i * 4 + k] - z)); }
    const gorunmez = su[i] && !ek.duz ? sm(.25, .75, arka(x, y)) : 0; // arkadaki su çizilmez, ada net kesilir
    let a = su[i] ? Math.max(1 - sm(8, 60, uz[i]), sm(...(ek.gecis || [5, 26]), fark) * (1 - sm(sol[0], sol[1], uz[i]))) * (1 - gorunmez) : 1;
    if (ek.ortu) { // hazır maske: kara kenarı (çam dalı) kademeli saydam
      const aw = Math.max(1 - sm(8, 60, uz[i]), sm(...ek.gecis, fark) * (1 - sm(sol[0], sol[1], uz[i]))) * (1 - sm(.25, .75, arka(x, y)));
      a = ek.ortu[i] + (1 - ek.ortu[i]) * aw;
    }
    a *= sm(0, kenar, Math.min(x, y, G - 1 - x, G - 1 - y));
    const j = Math.min(G - 3, Math.max(2, y)) * G + Math.min(G - 3, Math.max(2, x)); // en dış sıralarda uzaklık hesaplanmaz
    m[i * 4] = a * 255; m[i * 4 + 1] = Math.min(255, uz[j]); m[i * 4 + 2] = su[j] * (1 - gorunmez) * 255; m[i * 4 + 3] = 255;
    if (ek.sis) ek.sis[i] *= 1 - sm(70, 170, uz[j]); // sis adanın çevresinde kalır
    if (a > .004 || ek.sis?.[i] > .03) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  let a0 = G, b0 = G, a1 = 0, b1 = 0; // karanın sınır kutusu
  for (let i = 0; i < N; i++) if (buyukKara[i]) { const x = i % G, y = i / G | 0; if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; }
  return { maske, bg, sis: ek.sis, kutu: [x0, y0, x1 + 1, y1 + 1], kara: buyukKara, engel, karaKutu: [a0, b0, a1 + 1, b1 + 1] };
}


const gunluk = m => { document.body.append(m, document.createElement('br')); };
const tuval = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
async function yaz(yol, veri) {
  const r = await fetch('/yaz?yol=' + encodeURIComponent(yol), { method: 'POST', body: veri });
  if (!r.ok) throw new Error(yol + ' yazılamadı: ' + r.status);
}
// Küçülürken yumuşayan taş, çatı ve yaprak dokusunu geri kazandırır; yalnız karada (su ve kıyı geçişi değişmez), renk kaydırmadan parlaklıkta
function karaKeskin(rc, ortu, x0, y0, D, guc = .7) {
  const W = rc.width, H = rc.height, g = rc.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, W, H), d = im.data, L = new Float32Array(W * H), Y = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) L[i] = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2];
  for (let y = 0; y < H; y++) for (let x = 0, i = y * W; x < W; x++, i++) Y[i] = (L[x ? i - 1 : i] + 2 * L[i] + L[x < W - 1 ? i + 1 : i]) / 4;
  for (let y = 0; y < H; y++) for (let x = 0, i = y * W; x < W; x++, i++) {
    const o = ortu[Math.min(G - 1, y0 + (y / D | 0)) * G + Math.min(G - 1, x0 + (x / D | 0))]; if (o < .02) continue;
    const f = Math.max(-26, Math.min(26, L[i] - (Y[y ? i - W : i] + 2 * Y[i] + Y[y < H - 1 ? i + W : i]) / 4)) * guc * o;
    d[i * 4] += f; d[i * 4 + 1] += f; d[i * 4 + 2] += f;
  }
  g.putImageData(im, 0, 0);
}
const blob = (c, tip, q) => new Promise(r => c.toBlob(r, tip, q));
const yuvarla = (v, n = 3) => +v.toFixed(n);

// Koyu yaprak kütleleri oyunda ekrana küçülünce tek leke oluyor: gölge biraz açılır, yaprak kümelerinin yerel kontrastı artar.
// Yalnız karadaki yeşil ve doygun kırmızı (akçaağaç) pikseller; kaya, çatı ve su aynı kalır. bpx: dokuda bir birim kaç piksel
function yaprakAc(rc, a, D, bpx) {
  const w = rc.width, h = rc.height, [x0, y0] = a.kutu, g = rc.getContext('2d'), bc = tuval(w, h), bg = bc.getContext('2d', { willReadFrequently: true });
  bg.filter = `blur(${(bpx * .4).toFixed(2)}px)`; bg.drawImage(rc, 0, 0);
  const B = bg.getImageData(0, 0, w, h).data, im = g.getImageData(0, 0, w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!a.kara[Math.min(G - 1, y0 + (y / D | 0)) * G + Math.min(G - 1, x0 + (x / D | 0))]) continue;
    const i = (y * w + x) * 4, br = B[i] / 255, bgr = B[i + 1] / 255, bb = B[i + 2] / 255; // renk kararı yumuşak resimden: benek olmaz
    const yes = sm(.01, .06, bgr - bb) * sm(-.04, .02, bgr - br), kir = sm(.20, .32, br - Math.max(bgr, bb));
    const y1 = Math.max(yes, kir); if (y1 <= 0) continue;
    const lu = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, lg = br * .3 + bgr * .59 + bb * .11;
    const k = 1 + y1 * (.38 * (1 - sm(.06, .42, lg)) + Math.max(-.30, Math.min(.34, .75 * (lu - lg) / (lg + .08))));
    d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
  }
  g.putImageData(im, 0, 0);
}
// Liman ekranı görseli: köy yakından, tam ekran; arkada deniz Santorini'deki gibi koyu zemine karışır, koyun yeşim suyu kalır.
// Kutu 1024'lük ızgarada (oran limanPanel.js ile aynı: 985/616). Yazıların arkası index.html'de (.tam-liman) koyulaşır.
// 1:1 yeni limanlar (2026-12-30): [X, Y, W, H, B, koy KX, KY, KA, KB, ön kıyı S0, S1]
const KARE_LIMAN = {
  muson: [20, 250, 985, 616, 3.6, 500, 640, 150, 130, 640, 820],
  sibirya: [20, 165, 985, 616, 3.6, 740, 530, 260, 150, 640, 780],
  misir: [20, 275, 985, 616, 3.6, 330, 650, 330, 110, 700, 880],
  avustralya: [20, 180, 985, 616, 3.6, 480, 570, 330, 220, 640, 800],
  japonya: [0, 172, 1024, 640, 3.5, 440, 720, 330, 140, 640, 810],
  kanada: [20, 310, 985, 616, 3.6, 620, 760, 200, 140, 720, 920],
  afrika: [20, 330, 985, 616, 3.6, 560, 730, 180, 170, 720, 940]
};
async function limanSahnesi(rc, a, D) {
  const [X, Y, W, H, B, KX, KY, KA, KB, S0, S1] = KARE_LIMAN[HARITA] || (HARITA === 'endulus' ? [14, 306, 996, 404, 4.25, 520, 590, 200, 150, 575, 690] : HARITA === 'kuzey' ? [28, 364, 968, 336, 4.25, 525, 620, 250, 55, 505, 603] : HARITA === 'amazon' ? [20, 226, 985, 616, 3.6, 487, 672, 135, 95, 430, 640] : [20, 185, 985, 616, 3.6, 600, 655, 190, 115, 430, 640]), kara = KARE_LIMAN[HARITA] ? a.engel : a.kara, uz = uzaklik(kara), at = tuval(W, H), ag = at.getContext('2d'), al = ag.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const gx = x + X, gy = y + Y, on = sm(S0, S1, gy), koy = 1 - sm(.4, 1.42, Math.hypot((gx - KX) / KA, (gy - KY) / KB));
    const kn = Math.min(1, (SISLI || KARE_LIMAN[HARITA] ? Math.min(x, W - 1 - x) : Math.min(x, W - 1 - x, y, H - 1 - y)) / 24);
    al.data[(y * W + x) * 4 + 3] = 255 * Math.max((1 - sm(3 * on, 7 + 43 * on, uz[gy * G + gx])) * (kara[gy * G + gx] ? 1 : .5 + .5 * on), koy) * kn;
  }
  ag.putImageData(al, 0, 0);
  const lc = tuval(W * B, H * B), g = lc.getContext('2d'); g.imageSmoothingQuality = 'high';
  g.drawImage(rc, (a.kutu[0] - X) * B, (a.kutu[1] - Y) * B, rc.width / D * B, rc.height / D * B);
  g.globalCompositeOperation = 'destination-in'; g.filter = `blur(${B * 1.1}px)`; g.drawImage(at, 0, 0, lc.width, lc.height);
  if (HARITA === 'misir' || HARITA === 'avustralya') { // Flow'un canlı mavisi oyunun koyu, sakin denizine iner (yalnız koyu mavi su)
    const im = g.getImageData(0, 0, lc.width, lc.height), p = im.data;
    for (let i = 0; i < p.length; i += 4) {
      const w = sm(1.12, 1.5, p[i + 2] / (p[i + 1] + 1)) * sm(18, 50, p[i + 2] - p[i]);
      if (w > 0) { const L = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; p[i] += (L * .42 - p[i]) * w; p[i + 1] += (L * 1.06 - p[i + 1]) * w; p[i + 2] += (L * 1.22 - p[i + 2]) * w; }
    }
    g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.putImageData(im, 0, 0);
  }
  await yaz(`client/public/${HARITA}/liman_sahne.webp`, await blob(lc, 'image/webp', SISLI ? .9 : .92));
}
const sonuc = {}, ada = [], maske = [];
if (TEK) ADALAR.length = 0;
if (TEK || HARITA === 'baharat') ADALAR.push(FILO); // tam pişirmede öteki haritaların filo satırı denetim/filoSatir.py ile geri eklenir
for (const [k, d] of ADALAR.entries()) {
  const ad = d === FILO || SISLI || MASKELI ? d.ad : d.src.split('/').pop().replace(/^ada(cik)?_/, '').replace(/(_yamac)?\.webp$/, '');
  const resim = async src => {
    const i = Object.assign(new Image(), { src }); await i.decode();
    if (!d.ek?.cevir) return i;
    const c = tuval(i.naturalWidth, i.naturalHeight), g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(i, 0, 0);
    return Object.assign(c, { naturalWidth: c.width, naturalHeight: c.height });
  };
  if (!sonuc[ad]) {
    const img = await resim(d.src);
    const ek = { ...d.ek };
    if (d === FILO ? ek.maskeli : HARITA === 'karayip' || MASKELI || SISLI) {
      const ki = await resim(d.src.replace('/ada_', '/kara_').replace('.webp', '.png'));
      const kc = tuval(G, G), kg = kc.getContext('2d'); kg.drawImage(ki, 0, 0, G, G);
      const kd = kg.getImageData(0, 0, G, G).data; ek.karaDizi = Uint8Array.from({ length: G * G }, (_, i) => kd[i * 4] > 127 ? 1 : 0);
      if (ek.maskeli) {
        ek.ortu = Float32Array.from({ length: G * G }, (_, i) => kd[i * 4] / 255);
        if (SISLI && d === FILO) ek.sis = new Float32Array(G * G); // filo adası sissiz: boş sis dokusu
        else if (HARITA === 'cin') {
        const si = await resim(d.src.replace('/ada_', '/sis_').replace('.webp', '.png'));
        kg.drawImage(si, 0, 0, G, G); const sd = kg.getImageData(0, 0, G, G).data;
        ek.sis = Float32Array.from({ length: G * G }, (_, i) => sd[i * 4] / 255);
        }
      }
    }
    const a = analiz(d.ek?.dolu ? await resim(d.src.replace('/ada_', '/dolu_')) : img, ek), [x0, y0, x1, y1] = a.kutu, K = img.naturalWidth / G;
    for (const kose of ELLE_KAYA[ad] || []) cokgenDoldur(a.engel, kose);
    for (const kose of ELLE_SU[ad] || []) cokgenDoldur(a.engel, kose, 0);
    // renk dokusu (görünen dikdörtgen, kaynak çözünürlüğü)
    const D = d.px ? d.px / G : K, rc = tuval((x1 - x0) * D, (y1 - y0) * D);
    rc.getContext('2d').imageSmoothingQuality = 'high'; rc.getContext('2d').drawImage(img, x0 * K, y0 * K, (x1 - x0) * K, (y1 - y0) * K, 0, 0, rc.width, rc.height);
    if (HARITA === 'endulus' || HARITA === 'avustralya' || HARITA === 'misir' || HARITA === 'japonya' || HARITA === 'afrika' || HARITA === 'sibirya' || HARITA === 'kanada' || HARITA === 'muson') if (d !== FILO) karaKeskin(rc, ek.ortu, x0, y0, D, ek.keskin);
    if (SISLI) yaprakAc(rc, a, D, (a.karaKutu[2] - a.karaKutu[0]) * D / d.en);
    await yaz(`client/public/${HARITA}/${ad}.webp`, await blob(rc, 'image/webp', .92));
    if ((SISLI || MASKELI) && ad === 'liman') await limanSahnesi(rc, a, D);
    // köprü: geçen gemilerin üstüne ayrıca çizilir (yalnız köprünün kutusu)
    let ust = null;
    if ((HARITA === 'amazon' && ad === 'obsidyen') || (HARITA === 'endulus' && ad === 'bogaz') || (HARITA === 'avustralya' && ad === 'sutun') || (HARITA === 'misir' && ad === 'kapi') || (HARITA === 'japonya' && ad === 'bogaz') || (HARITA === 'afrika' && ad === 'kopru') || (HARITA === 'sibirya' && ad === 'kapi') || (HARITA === 'kanada' && ad === 'kopru') || (HARITA === 'muson' && ad === 'kokkopru')) {
      const ki = await resim(d.src.replace('/ada_', '/kopru_').replace('.webp', '.png')), kc = tuval(G, G), kg = kc.getContext('2d', { willReadFrequently: true });
      kg.drawImage(ki, 0, 0, G, G);
      const kd = kg.getImageData(0, 0, G, G).data; let u0 = G, v0 = G, u1 = 0, v1 = 0;
      for (let i = 0; i < G * G; i++) if (kd[i * 4 + 3] > 8) { const x = i % G, y = i / G | 0; u0 = Math.min(u0, x - 2); u1 = Math.max(u1, x + 3); v0 = Math.min(v0, y - 2); v1 = Math.max(v1, y + 3); }
      const uc = tuval((u1 - u0) * D, (v1 - v0) * D), ug = uc.getContext('2d'); ug.imageSmoothingQuality = 'high';
      ug.drawImage(ki, -u0 * D, -v0 * D, G * D, G * D);
      ug.globalCompositeOperation = 'source-in'; ug.drawImage(rc, (x0 - u0) * D, (y0 - v0) * D);
      await yaz(`client/public/${HARITA}/${ad}_ust.webp`, await blob(uc, 'image/webp', .92));
      ust = [(u0 - x0) / (x1 - x0), (v0 - y0) / (y1 - y0), (u1 - u0) / (x1 - x0), (v1 - v0) / (y1 - y0)].map(v => yuvarla(v, 5)); // görünen kutuya oranla [sol, üst, en, boy]
    }
    // maske (kayıpsız): R görünürlük, G kıyıya uzaklık, B hareketli su
    const mc = tuval(x1 - x0, y1 - y0);
    mc.getContext('2d').putImageData(a.maske, -x0, -y0);
    await yaz(`client/public/${HARITA}/${ad}_m.webp`, await blob(mc, 'image/webp', 1));
    if (a.sis) { // sisin yeri ve gücü: yarım boy, tek kanal
      const tam = tuval(G, G), tg = tam.getContext('2d'), td = tg.createImageData(G, G);
      for (let i = 0; i < G * G; i++) { td.data[i * 4] = td.data[i * 4 + 1] = td.data[i * 4 + 2] = Math.min(255, a.sis[i] * 255); td.data[i * 4 + 3] = 255; }
      tg.putImageData(td, 0, 0);
      const sc = tuval((x1 - x0) / 2, (y1 - y0) / 2), sg = sc.getContext('2d'); sg.imageSmoothingQuality = 'high'; sg.drawImage(tam, x0, y0, x1 - x0, y1 - y0, 0, 0, sc.width, sc.height);
      await yaz(`client/public/${HARITA}/${ad}_s.webp`, await blob(sc, 'image/webp', .95));
    }
    // mini harita küçük resmi: su dışarıda kalacak şekilde saydam
    const kw = 640, kh = Math.round(kw * (y1 - y0) / (x1 - x0));
    const kc = tuval(kw, kh), g = kc.getContext('2d');
    g.drawImage(rc, 0, 0, kw, kh);
    const at = tuval(x1 - x0, y1 - y0), ag = at.getContext('2d'), al = ag.createImageData(at.width, at.height);
    for (let y = 0; y < at.height; y++) for (let x = 0; x < at.width; x++) al.data[(y * at.width + x) * 4 + 3] = a.maske.data[((y + y0) * G + x + x0) * 4];
    ag.putImageData(al, 0, 0);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(at, 0, 0, kw, kh);
    await yaz(`client/public/${HARITA}/${ad}_k.webp`, await blob(kc, 'image/webp', .9));
    sonuc[ad] = { ...a, ust, maske: null, px: [rc.width, rc.height], kpx: [kw, kh] };
    gunluk(`${ad}: ${rc.width}×${rc.height}`);
  }
  const { bg, kutu: [x0, y0, x1, y1], engel, karaKutu: [a0, b0, a1, b1], kpx } = sonuc[ad];
  const EN = d.en * G / (a1 - a0), mx = (a0 + a1) / 2, my = (b0 + b1) / 2;
  const sx = d.konum[0] - (mx / G - .5) * EN, sy = d.konum[1] - (.5 - my / G) * EN;
  const [x, z] = zeminden(sx + ((x0 + x1) / 2 / G - .5) * EN, sy + (.5 - (y0 + y1) / 2 / G) * EN);
  const genislik = (x1 - x0) / G * EN, boyM = (y1 - y0) / G * EN;
  ada.push({
    r: Math.round(d.en * .36), ayna: true,
    url: `/${HARITA}/${ad}_k.webp`, doku: `/${HARITA}/${ad}.webp`, maske: `/${HARITA}/${ad}_m.webp`, ...(SISLI && { sis: `/${HARITA}/${ad}_s.webp` }), ...(sonuc[ad].ust && { ust: `/${HARITA}/${ad}_ust.webp`, ustKutu: sonuc[ad].ust }),
    x: yuvarla(x, 2), z: yuvarla(z, 2), ...(d.ek?.merkez && { mx: d.ek.merkez[0], mz: d.ek.merkez[1] }), genislik: yuvarla(genislik, 2), en: kpx[0], boy: kpx[1], boyM: yuvarla(boyM, 2),
    texelM: yuvarla(EN / G, 5), uOn: d.ek?.duz ? 1.2 : yuvarla(1 - (b0 + (b1 - b0) * .55) / G, 4),
    kirp: [x0 / G, 1 - y1 / G, (x1 - x0) / G, (y1 - y0) / G].map(v => yuvarla(v, 6)),
    uPx: [1 / (x1 - x0), 1 / (y1 - y0)].map(v => yuvarla(v, 7)),
    bg: bg.map(c => c.map(v => yuvarla(v / 255, 4)))
  });
  // Çarpışma: kara ızgarası, görünen dikdörtgen üzerinde 1 bit (satır 0 = ekranda üst)
  const kw = k === 0 && !TEK ? 360 : HARITA !== 'cam' ? Math.max(200, Math.round(genislik)) : 240, kh = Math.round(kw * boyM / genislik);
  const bit = new Uint8Array(Math.ceil(kw * kh / 8));
  for (let iy = 0; iy < kh; iy++) for (let ix = 0; ix < kw; ix++) {
    let top = 0;
    for (let v = 0; v < 3; v++) for (let u = 0; u < 3; u++) {
      const px = Math.min(G - 1, Math.floor(x0 + (ix + (u + .5) / 3) / kw * (x1 - x0))), py = Math.min(G - 1, Math.floor(y0 + (iy + (v + .5) / 3) / kh * (y1 - y0)));
      top += engel[py * G + px];
    }
    if (top >= 4) bit[(iy * kw + ix) >> 3] |= 1 << ((iy * kw + ix) & 7);
  }
  // Geçit: resimde köprünün ve uçurumun örttüğü suda gemi geçebilsin (yalnız çarpışma; görüntü değişmez)
  for (const [i, [bx, by]] of (d.ek?.gecit || []).entries()) {
    const [cx, cy] = d.ek.gecit[i + 1] || [bx, by], P = kw / (x1 - x0), R = d.ek.gecitYari * P;
    for (let k = 0; k <= 40; k++) {
      const mx2 = (bx + (cx - bx) * k / 40 - x0) * P, my2 = (by + (cy - by) * k / 40 - y0) * P;
      for (let iy = Math.max(0, Math.floor(my2 - R)); iy <= Math.min(kh - 1, my2 + R); iy++) for (let ix = Math.max(0, Math.floor(mx2 - R)); ix <= Math.min(kw - 1, mx2 + R); ix++) {
        if (Math.hypot(ix - mx2, iy - my2) <= R) bit[(iy * kw + ix) >> 3] &= ~(1 << ((iy * kw + ix) & 7));
      }
    }
  }
  let ikili = ''; for (const b of bit) ikili += String.fromCharCode(b);
  maske.push({ x: yuvarla(x, 2), z: yuvarla(z, 2), en: yuvarla(genislik, 2), boy: yuvarla(boyM, 2), ayna: true, kw, kh, b64: btoa(ikili) });
}

if (TEK) await yaz(`.claude/skills/cam-denizi/kaynak/${HARITA}/filo_satir.json`, JSON.stringify({ ada: ada[0], maske: maske[0] }));
else if (HARITA === 'baharat') {
  // Liman ekranı görseli: köyün, kumsalın ve iskelenin olduğu alt sağ yüz (764:430)
  const liman = Object.assign(new Image(), { src: ADALAR[0].src }); await liman.decode();
  const L = liman.naturalWidth / 1024, lc = tuval(3056, 1720);
  lc.getContext('2d').imageSmoothingQuality = 'high'; lc.getContext('2d').drawImage(liman, 230 * L, 470 * L, 764 * L, 430 * L, 0, 0, lc.width, lc.height);
  await yaz('client/public/baharat/liman_sahne.webp', await blob(lc, 'image/webp', .9));
  await yaz('shared/baharatYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=baharat (elle düzenleme)
export const BAHARAT_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriBaharat.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=baharat · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_BAHARAT = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'karayip') {
  // Liman ekranı görseli: koy, iskeleler ve koloni evleri (764:430)
  const liman = Object.assign(new Image(), { src: ADALAR[0].src }); await liman.decode();
  const L = liman.naturalWidth / 1024, lc = tuval(3056, 1720);
  lc.getContext('2d').imageSmoothingQuality = 'high'; lc.getContext('2d').drawImage(liman, 60 * L, 370 * L, 764 * L, 430 * L, 0, 0, lc.width, lc.height);
  await yaz('client/public/karayip/liman_sahne.webp', await blob(lc, 'image/webp', .9));
  await yaz('shared/karayipYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=karayip (elle düzenleme)
export const KARAYIP_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriKarayip.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=karayip · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_KARAYIP = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'kuzey') {
  await yaz('shared/kuzeyYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=kuzey (elle düzenleme)
export const KUZEY_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriKuzey.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=kuzey · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_KUZEY = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'avustralya') {
  await yaz('shared/avustralyaYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=avustralya (elle düzenleme)
export const AVUSTRALYA_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriAvustralya.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=avustralya · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_AVUSTRALYA = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'endulus') {
  await yaz('shared/endulusYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=endulus (elle düzenleme)
export const ENDULUS_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriEndulus.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=endulus · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_ENDULUS = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'misir') {
  await yaz('shared/misirYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=misir (elle düzenleme)
export const MISIR_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriMisir.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=misir · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_MISIR = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'japonya') {
  await yaz('shared/japonyaYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=japonya (elle düzenleme)
export const JAPONYA_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriJaponya.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=japonya · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_JAPONYA = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'afrika') {
  await yaz('shared/afrikaYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=afrika (elle düzenleme)
export const AFRIKA_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriAfrika.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=afrika · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_AFRIKA = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'sibirya') {
  await yaz('shared/sibiryaYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=sibirya (elle düzenleme)
export const SIBIRYA_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriSibirya.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=sibirya · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_SIBIRYA = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'kanada') {
  await yaz('shared/kanadaYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=kanada (elle düzenleme)
export const KANADA_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriKanada.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=kanada · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_KANADA = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'muson') {
  await yaz('shared/musonYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=muson (elle düzenleme)
export const MUSON_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriMuson.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=muson · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_MUSON = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'cin') {
  await yaz('shared/cinYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=cin (elle düzenleme)
export const CIN_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriCin.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=cin · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_CIN = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else if (HARITA === 'amazon') {
  await yaz('shared/amazonYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=amazon (elle düzenleme)
export const AMAZON_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
  await yaz('shared/adaMaskeleriAmazon.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js?harita=amazon · 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_AMAZON = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
else {
// Liman ekranı görseli: ana adanın köy koyu (adacık adlarıyla çakışmasın: liman_sahne)
const liman = Object.assign(new Image(), { src: ADALAR[0].src }); await liman.decode();
const L = liman.naturalWidth / 1024, lc = tuval(764 * L, 430 * L);
lc.getContext('2d').drawImage(liman, 130 * L, 230 * L, lc.width, lc.height, 0, 0, lc.width, lc.height);
await yaz('client/public/cam/liman_sahne.webp', await blob(lc, 'image/webp', .9));

// Doğal dalga dokusu (deniz) olduğu gibi kopyalanır
await yaz('client/public/cam/dalga.webp', await (await fetch('/.claude/skills/cam-denizi/kaynak/dalga.webp')).blob());

await yaz('shared/camYerlesim.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js (elle düzenleme)
// x/z/genislik/boyM: ada düzleminin zemindeki yeri (m) · r: kara yarıçapı · url/en/boy: mini harita küçük resmi
export const CAM_ADALAR = [
${ada.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
await yaz('shared/adaMaskeleriCam.js', `// Otomatik üretildi: .claude/skills/cam-denizi/pisir.js · Çam Denizi 1-bit kara maskeleri (ayna: ekran sağı)
export const HAM_MASKELER_CAM = [
${maske.map(a => '  ' + JSON.stringify(a)).join(',\n')}
];
`);
}
gunluk(`BİTTİ: ${ada.length} ada`);
document.title = 'BITTI';
