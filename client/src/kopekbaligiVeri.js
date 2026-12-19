// Üç köpekbalığı gemisinin gövde, yelken ve ışık ayarları (önizleme). Işık noktaları gövde uzayında metredir (+x pruva).
const yelken = { direkTip: '3', kat: 2, kesim: 'duz', yanKanat: 'yok', pruva: 'yok', tepe: 'fener', yelkenOlcek: 1.18, kavis: .9, egimDeg: 0 };
// Güverte yüksekliği ve borda genişliği gövdeden ölçüldü: direkler güverteye dik oturur, halat merdivenleri küpeştede biter
const arma = (guverteY, bordaZ, kicX, kicY) => ({ guverteY, bordaZ, direkKaymaX: -1.2, direkYayilim: .95, pruvaBasX: 9, pruvaBasY: guverteY + 1, kicX, kicY, randaAltEk: 1.1 });
const govde = url => ({ url, hedefBoy: 31, donmeY: -90, suY: -2.2, kaymaX: 1.2, enOlcek: 1, yukOlcek: .92, tema: 'orijinal' });
const iki = (x, y, z) => [[x, y, z], [x, y, -z]];

// C'nin küpeşte hattı [x, y, z]: altın küpeşte ve güvertedeki altın kakma aynı hattı izler
const KUPESTE = [[-7.4, 3.5, 1.08], [-6.5, 3.32, 1.42], [-5.75, 3.24, 1.66], [-5, 3.19, 1.9], [-4.25, 3.15, 2.08], [-3.5, 3.12, 2.26], [-2.8, 3.1, 2.40], [-2, 2.70, 2.68], [-1.25, 2.40, 2.86], [-.5, 2.33, 2.94], [.25, 2.33, 3.0], [1, 2.31, 3.04], [2.5, 2.28, 3.06], [4, 2.28, 3.06], [5.5, 2.28, 3.0], [6.25, 2.36, 2.96], [7, 2.86, 2.76], [7.75, 2.93, 2.63], [8.5, 3.0, 2.5], [9.5, 3.1, 2.44]];

// Dövme Zırh ölçeği V2 ile aynıdır (27 × .9 = 24.3 m gövde): su hattı, direk dipleri ve kıç zırhı aynı oranı okur
const GOVDE_ORAN = .9;
const DOVME = { ...govde('/modeller3d/kopekbaligi_dovme.glb?v=3k'), hedefBoy: 25.13 * GOVDE_ORAN, suY: -2.054 * GOVDE_ORAN, kaymaX: .264 * GOVDE_ORAN, yukOlcek: 1 };

export const KOPEKBALIGI_GEMILERI = [
  { id: 'a', ad: 'A · Köz Ağız', glbGovde: govde('/modeller3d/kopekbaligi_koz_agiz.glb'), arma: arma(2.95, 3.0, -13, 5.2), yelken,
    kor: { agizIc: [12.8, 2.1, 0], agiz: [15.2, 1.7, 0], agizCap: 5, gozler: iki(13.9, 4.5, 2.05), su: [14.2, 12, 9], onX: 7, gecis: [9.5, 15] } },
  { id: 'b', ad: 'B · Çelik', glbGovde: govde('/modeller3d/kopekbaligi_celik.glb'), arma: arma(2.75, 2.8, -13, 4.6), yelken,
    kor: { agizIc: [13.2, 2.3, 0], agiz: [15.2, 1.7, 0], agizCap: 5, gozler: iki(14, 4.7, 1.75), su: [14.2, 12, 9], onX: 7, gecis: [9.2, 15.2] } },
  // C orta gövdesi kısaltılmış modeldir (scripts/govde-kisalt.mjs): boy, en ve direk yüksekliği oyundaki elit gemilerle aynı aralıkta
  // Model 90° döndüğü için enOlcek boya, hedefBoy ene etki eder: boy 27 × 1.22 = 33 m, en %15 geniş
  // Yelken yeri gövdeden bağımsız: direkKaymaX ileri/geri, direkYayilim aralık, guverteY yükseklik, yelkenOlcek boy
  { id: 'c', ad: 'C · Tam Köpekbalığı', glbGovde: { ...govde('/modeller3d/kopekbaligi_tam_kisa.glb'), hedefBoy: 29.66, enOlcek: .91, yukOlcek: .80 },
    arma: { ...arma(1.72, 2.2, -8.7, 3.4), direkKaymaX: 1.1, direkYayilim: 1 }, yelken: { ...yelken, kat: 1, kesim: 'tac', yelkenOlcek: 1.5, kavis: 1.55 },
    kor: { buz: true, hat: KUPESTE, kes: 10.2, agizIc: [11, 1.7, 0], agiz: [12.9, 1.1, 0], agizCap: 2.6, cekirdek: false, gozler: [], su: [9.2, 9, 10], onX: 5.6, gecis: [6.1, 12.6], kiris: [7.7, 10.6, 2.25] },
    // Süs yerleri gövdeden ölçüldü. kupeste: [x, yarı en, yükseklik]; dişler top namlularının arasına gelir; izgaralar: [x, y, boy, en]
    sus: { kupeste: [[-7.3, 1.2, 3.4], [-5, 2.0, 3.2], [-3, 2.5, 3.0], [-.5, 2.95, 2.45], [4, 3.1, 2.3], [6, 3.0, 2.35], [9.4, 2.25, 3]],
      disler: [-3.65, -2.3, -.95, .38, 1.72, 3.08, 4.5, 6], omur: [[-8.7, 3.75, .8], [-9.5, 4.4, .95], [-10.3, 5.1, .8]],
      maske: { kupeste: KUPESTE }, direkler: [[5.9, 1.9, 23.6], [1.2, 1.9, 27.4], [-3.3, 1.9, 21]], // [x, güverte, tepe]
      lombar: { x0: -4.6, x1: 7, y0: .45, y1: 1.3, ic: [[-4.6, 1.75, 0], [-3, 2.15, 0], [-1, 2.5, 0], [1, 2.65, 0], [4, 2.65, 0], [5.9, 2.5, 0], [7, 2.3, 0]] },
      yuzgec: { x0: 8.1, x1: 11, y: 2.4, boy: 3.3 }, fener: [-7.5, 3.3, 1.15],
      izgaralar: [[-4.35, 2.7, 1, 1.2], [-.3, 1.8, .85, 1.65], [2.17, 1.72, 1.75, 2.6], [5, 1.72, .85, 1.6]] } },
  // Baştan tasarlanan V3 Anti sancak gemisi: baş-boyun-solungaç-borda-kıç tek akış, Gladiator/Paladin ağır zırhlı kuşatma bataryası
  { id: 'd', yelkensiz: true, ad: 'V3 Anti · Dövme Zırh', kic: GOVDE_ORAN, glbGovde: DOVME, arma: arma(2.92 * GOVDE_ORAN, 2.69 * GOVDE_ORAN, -11.5 * GOVDE_ORAN, 6.15 * GOVDE_ORAN), yelken: { ...yelken, kat: 1, yelkenOlcek: 1.46 } }
];

// C'ye özel yelken armaları (Google Flow, yalnız önizleme): [kimlik, düğme adı]
export const KOPEKBALIGI_YELKENLERI = [
  ['kafatasi', 'Kafatası & Çene'], ['kopekbasi', 'Köpekbalığı Başı'], ['kemik', 'Kemik & Çapa']
];

// V3 Anti · Dövme Zırh için avcı gemisi yelkenleri (Google Flow kumaşları, yalnız önizleme). Ortak dil: geriye yatık direk, açık pruva, baş hiç örtülmez
// Güverte ve küpeşte V3 (%15 inceltilmiş) gövdeden ölçüldü: direk dipleri kasaraların içinden çıkar, çarmıh merdivenleri tam küpeşteye oturur
const dovmeArma = ek => ({ guverteY: 2.92 * GOVDE_ORAN, bordaZ: 2.69 * GOVDE_ORAN, direkKaymaX: -.25 * GOVDE_ORAN, direkYayilim: .96 * GOVDE_ORAN, pruvaBasX: 7.2 * GOVDE_ORAN, pruvaBasY: 4.55 * GOVDE_ORAN, kicX: -11.5 * GOVDE_ORAN, kicY: 6.15 * GOVDE_ORAN, randaAltEk: 1.65, ...ek });
const avci = { ...yelken, kat: 1, yelkenOlcek: 1.46, kavis: 1.25, egimDeg: 6 };
export const AVCI_TAKIMLARI = [
  { id: 'd1', ad: '1 · Çene Ganimeti', desen: 'avci-cene', arma: dovmeArma(), yelken: { ...avci, kesim: 'tac' } },
  { id: 'd2', ad: '2 · Zırhlı Avcı', desen: 'avci-zirh', yalnizAna: true, arma: dovmeArma(), yelken: { ...avci, kesim: 'latin', yanKanat: 'ara', egimDeg: 7 } },
  { id: 'd3', ad: '3 · Çapraz Zıpkın', desen: 'avci-zipkin', arma: dovmeArma(), yelken: { ...avci, kesim: 'kemer', egimDeg: 5 } },
  { id: 'd4', ad: '4 · Derin Pençe', desen: 'avci-pence', arma: dovmeArma(), yelken: { ...avci, kesim: 'kalkan', egimDeg: 8 } },
  { id: 'd5', ad: '5 · Ay ve Yüzgeç', desen: 'avci-ay', arma: dovmeArma(), yelken: { ...avci, direkTip: '2egik', kesim: 'viking', yelkenOlcek: 1.56, egimDeg: 9 } },
  // 6. Yelken: Pirate Storm "Buzgard'ın Yumruğu" (Fist of Icegard) — sıfırdan özel 3B kavisli pençe/kubbe yelkenleri (3 ana + 1 alt iç kubbe) & 3'lü keskin bıçak ön floklar
  { id: 'd6', ad: '6 · Buzgard\'ın Yumruğu', icegard: true, arma: dovmeArma(), yelken: avci },
  // 7. Yelken: dişli etek, sırt yüzgeci randa ve köpekbalığı-zıpkın arması (render/kopekDerinYelken.js)
  { id: 'd7', ad: '7 · Derin Çene', derin: true, arma: dovmeArma(), yelken: avci }
].map(t => ({ ...t, avci: true, kic: GOVDE_ORAN, glbGovde: DOVME }));
