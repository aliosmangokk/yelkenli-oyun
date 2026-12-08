// Batık İmparatorluk — 5 Kademeli 20 Düzgün Savaş Gemisi & Google Flow (4K · 16:9) Prompt Kataloğu
// Kilitli Standart: Yelkeni/Direği Kusursuz Taşıyan Uzun Düz Ana Güverte + Alçak/İnce Borda + İri Çıkık Toplar (2.4×–2.6×) + Zarif Uzun Pruva

export const KATEGORILER = [
  { id: 'tumu', ad: 'Tümü (20)' },
  { id: 'k1', ad: 'Kademe 1 · Başlangıç (4)' },
  { id: 'k2', ad: 'Kademe 2 · Korvet & Avcı (4)' },
  { id: 'k3', ad: 'Kademe 3 · Fırkateyn & Kalyon (4)' },
  { id: 'k4', ad: 'Kademe 4 · Elit Sancak (4)' },
  { id: 'k5', ad: 'Kademe 5 · Zirve Amiral (4)' }
];

export function flowPromptUret(g) {
  return [
    `3D game asset studio render of a bare historical 17th-century tall-ship warship hull ONLY — "${g.enAd}" — built with dignified, grounded, realistic naval proportions (Age of Empires IV meets Pirate Storm) engineered specifically to carry tall sailing masts cleanly from a high 55-degree overhead camera, ZERO black cartoon ink outlines, ZERO fantasy monsters or goofy spikes.`,
    `SAIL-READY BALANCED LOW-FREEBOARD HULL: ${g.enGovde} Keep the hull side walls noticeably low, slim, and gracefully curved so the heavy artillery stands out cleanly while preserving a long, straight, uncluttered flat dark slate-grey main deck with ample mast spacing.`,
    `PROMINENT OVERSIZED BROADSIDE CANNONS (PRIMARY FOCUS): ${g.enTop} Every cannon barrel and armored gunport must be bold, thick, and protruding prominently outward (2.4x to 2.6x heroic isometric scale) so the cannon battery dominates the sleek hull sides from 55 degrees above.`,
    `ELEGANT EXTENDED NAVAL PROW: ${g.enPruva} (solid structural wooden-and-steel naval beakhead prow integrated cleanly into the hull, NOT a thin bowsprit pole).`,
    `CLEAN PROPORTIONAL STERN: ${g.enKic}`,
    `3-MATERIAL PAINT SEPARATION & STUDIO: crisp color separation between cool dark hull planking/steel, neutral dark slate-grey open planked center deck, and warm burnished antique-gold trim so PBR recoloring works cleanly. Elevated 35-degree 3/4 front-right isometric studio hero angle (prow pointing front-right, stern back-left), entire hull, long prow, and protruding cannons completely uncropped with generous empty margin on all four sides, clean curved keel bottom floating cleanly. Seamless flat solid light neutral grey studio background, soft even diffuse studio lighting, photorealistic AAA PBR craftsmanship. Strictly NO masts, NO sails, NO bowsprit pole, NO wooden spars, NO rigging, NO ropes, NO flags, NO crew, NO water, NO waves, NO pedestal, NO base, NO glowing neon, NO text.`
  ].join(' ');
}

export const GEMI_TASARIMLARI = [
  // ==================== KADEME 1 · BAŞLANGIÇ & KEŞİF (1 Direk · #01–#04) ====================
  {
    no: 1, id: 'kiyi_salopasi', ad: 'Kıyı Şalopası', enAd: 'Coastal War Sloop',
    kategori: 'k1', etiket: 'Kademe 1 · 1 Direk', harita: 'Demir Taç Suları',
    topAdet: 4, topStil: 'uzun_cift_halka', bordaYuk: 0.68, boyOran: 0.94, enOran: 0.84,
    pruvaUzunluk: 1.08, pruvaTip: 'mizrak', kicTip: 'tek_fener_zarif', denizTema: 'tropik',
    renk: { govde: '#232428', zirh: '#34363c', guverte: '#3e4046', sus: '#cfa550', top: '#22252b', ic: '#7a1f1f' },
    ozet: 'Kompakt, çevik 1 direkli başlangıç şalopası: alçak temiz gövde, 4’er iri dökme demir top, derli toplu sivri pruva ve tek direğe tam açık güverte.',
    enGovde: 'compact, nimble, low-freeboard dark weathered charcoal-oak 1-mast coastal sloop hull with neat iron rub-rails and restrained antique-brass molding.',
    enTop: '4 OVERSIZED chunky cast-iron naval cannons per side protruding boldly out from clean square dark-crimson gunports with slim brass rims.',
    enPruva: 'a tidy moderately extended forward-sweeping wooden naval beakhead prow reinforced with a slim dark-iron stem band',
    enKic: 'a clean low simple transom stern with neat timber rail and a single compact brass stern lantern.'
  },
  {
    no: 2, id: 'hizli_kotra', ad: 'Hızlı Kotra', enAd: 'Swift Naval Cutter',
    kategori: 'k1', etiket: 'Kademe 1 · 1 Direk', harita: 'Demir Taç Suları',
    topAdet: 5, topStil: 'keskin_uzun', bordaYuk: 0.64, boyOran: 1.00, enOran: 0.78,
    pruvaUzunluk: 1.18, pruvaTip: 'mizrak', kicTip: 'alcak_kuyruk', denizTema: 'tropik',
    renk: { govde: '#1e242b', zirh: '#2f3842', guverte: '#3c4047', sus: '#d8ae56', top: '#252a30', ic: '#7c1c1e' },
    ozet: 'Dar, hızlı ve akıcı keskin gövde; öne eğimli uzun pruva gagası ve alçak kenarlardan fırlayan 5’er uzun namlulu top.',
    enGovde: 'lean, narrow, fast-sailing low-freeboard dark slate-oak cutter hull built for speed with clean iron strakes and crisp thin gold sheer line.',
    enTop: '5 OVERSIZED long-barreled dark cast-iron cannons per side jutting prominently beyond the slim gunwales from neat crimson-lined gunports.',
    enPruva: 'a sharp, sleek, extended forward-raking cutter beakhead prow with a clean forged-iron edge and subtle gold scroll trim',
    enKic: 'a streamlined low sloped stern deck with tidy carved timber taffrail and a single ornate brass lantern.'
  },
  {
    no: 3, id: 'korsan_briketi', ad: 'Korsan Briketi', enAd: 'Corsair Brigantine',
    kategori: 'k1', etiket: 'Kademe 1 · 1–2 Direk', harita: 'Demir Taç Suları',
    topAdet: 5, topStil: 'bronz_agir', bordaYuk: 0.68, boyOran: 1.04, enOran: 0.84,
    pruvaUzunluk: 1.20, pruvaTip: 'mizrak', kicTip: 'tek_fener_zarif', denizTema: 'tropik',
    renk: { govde: '#1d1c20', zirh: '#312f35', guverte: '#3b3b40', sus: '#d4a348', top: '#7a5d30', ic: '#841d20' },
    ozet: '1–2 direk geçiş teknesi: perçinli ince çelik kuşaklı alçak karina, 5’er iri ağır bronz top ve hafif yükseltilmiş zarif kıç.',
    enGovde: 'agile low-walled dark charcoal-oak brigantine hull reinforced with slim riveted dark-iron hull bands and subtle burnished bronze-gold trim.',
    enTop: '5 LARGE chunky burnished-bronze naval cannons per side extending well outside the low hull sides from prominent gold-rimmed crimson gunports.',
    enPruva: 'an extended sweeping curved brigantine beakhead prow framed by riveted iron bands and neat gilded cheek rails',
    enKic: 'a modest slightly elevated stern quarterdeck with clean recessed cabin windows and one prominent antique-brass lantern.'
  },
  {
    no: 4, id: 'kuzey_briki', ad: 'Kuzey Brik Gemisi', enAd: 'Northern Iron Brig',
    kategori: 'k1', etiket: 'Kademe 1 · 2 Direk', harita: 'Donmuş Kuzey',
    topAdet: 6, topStil: 'kalkanli_dev', bordaYuk: 0.70, boyOran: 1.06, enOran: 0.86,
    pruvaUzunluk: 1.16, pruvaTip: 'kogge_tabya', kicTip: 'kuzey_hisar', denizTema: 'kuzey',
    renk: { govde: '#212932', zirh: '#36424f', guverte: '#3d434a', sus: '#caa662', top: '#2b343d', ic: '#751e22' },
    ozet: 'Soğuk gri-meşe kaplama ve demir kuşaklı derli toplu 2 direkli brik: düz ferah güverte ve 6’şar iri dökme demir top.',
    enGovde: 'sturdy yet trim low-freeboard cold slate-grey timber and dark hammered-iron northern brig hull with clean plank lines and muted brass accents.',
    enTop: '6 PROMINENT oversized dark cast-iron heavy cannons per side pushing cleanly out of squared iron-rimmed crimson gunports.',
    enPruva: 'a sturdy extended straight-sweeping iron-plated northern naval beakhead prow with riveted dark-steel ribs',
    enKic: 'a neat low-profile angular northern stern cabin with iron corner straps and two classic brass lanterns.'
  },

  // ==================== KADEME 2 · KORVET & AVCI (2 Direk · #05–#08) ====================
  {
    no: 5, id: 'liman_korveti', ad: 'Liman Korveti', enAd: 'Royal Harbor Corvette',
    kategori: 'k2', etiket: 'Kademe 2 · 2 Direk', harita: 'Demir Taç Suları',
    topAdet: 6, topStil: 'uzun_cift_halka', bordaYuk: 0.70, boyOran: 1.12, enOran: 0.86,
    pruvaUzunluk: 1.24, pruvaTip: 'mizrak', kicTip: 'tek_fener_zarif', denizTema: 'tropik',
    renk: { govde: '#1c2129', zirh: '#2d3542', guverte: '#3a3e45', sus: '#e2b652', top: '#252930', ic: '#821d20' },
    ozet: 'Klasik dengeli 2 direkli donanma korveti: ince altın şeritli koyu gövde, 6’şar iri ağır top ve zarif uzun pruva gagası.',
    enGovde: 'balanced, graceful, low-freeboard 17th-century naval corvette hull in matte charcoal-oak with crisp burnished antique-gold sheer rails and clean lines.',
    enTop: '6 OVERSIZED thick heavy cast-iron cannons per side jutting boldly outward from wide square crimson-lined gunports with crisp gold borders.',
    enPruva: 'a graceful extended forward-and-upward sweeping gilded naval beakhead prow with clean carved scrollwork along both bow cheeks',
    enKic: 'a tidy stepped naval quarterdeck stern with mullioned stern windows and a single large ornate brass lantern.'
  },
  {
    no: 6, id: 'avci_uskuna', ad: 'Avcı Uskuna', enAd: 'Hunter War Schooner',
    kategori: 'k2', etiket: 'Kademe 2 · 2 Eğik Direk', harita: 'Demir Taç Suları',
    topAdet: 6, topStil: 'keskin_uzun', bordaYuk: 0.62, boyOran: 1.18, enOran: 0.78,
    pruvaUzunluk: 1.32, pruvaTip: 'mizrak', kicTip: 'alcak_kuyruk', denizTema: 'tropik',
    renk: { govde: '#181d22', zirh: '#283038', guverte: '#353a40', sus: '#d8ae4e', top: '#21262c', ic: '#7d1b1d' },
    ozet: 'Rüzgârı kesen çok ince ve uzun avcı uskunası; 2 eğik yüksek yelken direği için ideal alçak gövde ve 6’şar uzun menzilli top.',
    enGovde: 'long, razor-slim, ultra-low-freeboard fast war-schooner hull in matte blackened-oak and slim dark-steel ribs built to carry tall raked masts cleanly.',
    enTop: '6 OVERSIZED extra-long heavy naval cannons per side extending dramatically beyond the narrow low hull sides from crisp gold-trimmed crimson ports.',
    enPruva: 'a long, sharp, forward-thrusting sleek schooner beakhead prow rising gracefully with gilded edge fillets',
    enKic: 'a low sleek tapered stern counter with fine gilded molding and two small angled brass stern lanterns.'
  },
  {
    no: 7, id: 'akdeniz_sebeki', ad: 'Akdeniz Şebeki', enAd: 'Mediterranean War Xebec',
    kategori: 'k2', etiket: 'Kademe 2 · 2–3 Direk', harita: 'Akdeniz',
    topAdet: 7, topStil: 'bronz_agir', bordaYuk: 0.62, boyOran: 1.22, enOran: 0.80,
    pruvaUzunluk: 1.36, pruvaTip: 'kadirga_mahmuz', kicTip: 'osmanli_kosk', denizTema: 'akdeniz',
    renk: { govde: '#1b232c', zirh: '#2b3846', guverte: '#3a3e43', sus: '#e6b950', top: '#8c692e', ic: '#8c1c22' },
    ozet: 'Çok uzun, ince ve alçak Akdeniz şebeki: öne uzanan sivri mahmuz gagası, 7’şer iri bronz top ve ferah uzun direk hattı.',
    enGovde: 'very long, lean, ultra-low-freeboard historical Mediterranean war-xebec hull in matte dark slate-oak with fine geometric antique-gold sheer trim.',
    enTop: '7 OVERSIZED long-barreled cast-bronze cannons per side protruding boldly outside the low slim hull waist from rich crimson-lined gilded gunports.',
    enPruva: 'a signature extra-long, low, sharp upward-sweeping pointed Mediterranean xebec beakhead prow trimmed in forged iron and burnished gold',
    enKic: 'an elegant overhanging Mediterranean stern balcony with fine carved wooden rails and two domed brass lanterns.'
  },
  {
    no: 8, id: 'zirhli_firtina_korveti', ad: 'Zırhlı Fırtına Korveti', enAd: 'Armored Storm Corvette',
    kategori: 'k2', etiket: 'Kademe 2 · 2 Direk', harita: 'Demir Taç Suları',
    topAdet: 7, topStil: 'kalkanli_dev', bordaYuk: 0.68, boyOran: 1.16, enOran: 0.86,
    pruvaUzunluk: 1.26, pruvaTip: 'mizrak', kicTip: 'zirhli_tabya', denizTema: 'gece',
    renk: { govde: '#191d23', zirh: '#2e343e', guverte: '#373b42', sus: '#d8a846', top: '#252a32', ic: '#861b1e' },
    ozet: 'Perçinli koyu çelik yan kuşaklı alçak savaş korveti; 7’şer kalın dökme demir top ve sade 2 fenerli zırhlı kıç.',
    enGovde: 'muscular yet sleek low-freeboard charcoal-oak corvette armored with a clean belt of riveted dark hammered-steel strakes and burnished gold rails.',
    enTop: '7 MASSIVE thick heavy dark cast-iron cannons per side jutting far out of armored gold-framed crimson gunports along the sleek hull.',
    enPruva: 'a long reinforced armored dark-steel and antique-gold beakhead prow curving cleanly forward and upward',
    enKic: 'a clean armored quarterdeck stern with neat iron reinforcement bands and two sturdy antique-brass lanterns.'
  },

  // ==================== KADEME 3 · FIRKATEYN & KALYON (3 Direk · #09–#12) ====================
  {
    no: 9, id: 'kraliyet_firkateyni', ad: 'Kraliyet Fırkateyni', enAd: 'Royal 3-Mast Frigate',
    kategori: 'k3', etiket: 'Kademe 3 · 3 Direk', harita: 'Demir Taç Suları',
    topAdet: 8, topStil: 'bronz_agir', bordaYuk: 0.72, boyOran: 1.22, enOran: 0.88,
    pruvaUzunluk: 1.32, pruvaTip: 'mizrak', kicTip: 'uc_fener_kale', denizTema: 'tropik',
    renk: { govde: '#1c222c', zirh: '#2c3544', guverte: '#3b3e44', sus: '#e5b94c', top: '#86652f', ic: '#881c20' },
    ozet: '3 direk için kusursuz oranlı klasik savaş fırkateyni: uzun düz ana güverte, 8’er iri bronz-demir top ve 3 fenerli asil kıç.',
    enGovde: 'classic, long, well-proportioned 3-mast dark charcoal-oak royal frigate hull with low trim freeboard, crisp antique-gold sheer moldings, and a long flat center deck.',
    enTop: '8 MASSIVE oversized heavy bronze-iron naval cannons per side protruding proudly far outside the sleek hull sides from wide crimson gold-framed gunports.',
    enPruva: 'a long sweeping aristocratic gilded wooden beakhead prow extending gracefully forward and gently upward',
    enKic: 'a refined stepped gilded stern gallery with tall paned captains windows and three classic ornate antique-brass stern lanterns.'
  },
  {
    no: 10, id: 'demir_savas_kalyonu', ad: 'Demir Savaş Kalyonu', enAd: 'Iron War Galleon',
    kategori: 'k3', etiket: 'Kademe 3 · 3 Direk', harita: 'Demir Taç Suları',
    topAdet: 8, topStil: 'uzun_cift_halka', bordaYuk: 0.74, boyOran: 1.20, enOran: 0.92,
    pruvaUzunluk: 1.30, pruvaTip: 'mizrak', kicTip: 'uc_fener_kale', denizTema: 'gece',
    renk: { govde: '#191c22', zirh: '#2d323c', guverte: '#383b41', sus: '#dca944', top: '#24282f', ic: '#8c1c1e' },
    ozet: 'Perçinli koyu zırh şeritli klasik 3 direkli savaş kalyonu: 8’er iri ağır dökme demir top, uzun zırhlı pruva ve derli toplu 3 fenerli kıç.',
    enGovde: 'dignified 17th-century dark charcoal-oak war galleon reinforced with sleek riveted hammered-steel armor strakes and crisp burnished gold rails, kept low-sided so the guns command the profile.',
    enTop: '8 EXTRA-LARGE thick heavy cast-iron cannons per side jutting boldly out from huge square crimson-lined armored gunports framed in antique gold.',
    enPruva: 'an extended sturdy armored steel-and-oak galleon beakhead prow rising proudly forward with gilded rail scrollwork',
    enKic: 'a handsome well-proportioned gilded galleon stern gallery with arched windows and three prominent brass stern lanterns.'
  },
  {
    no: 11, id: 'clipper_avci_firkateyni', ad: 'Clipper Avcı Fırkateyni', enAd: 'War Clipper Frigate',
    kategori: 'k3', etiket: 'Kademe 3 · 3 Eğik Direk', harita: 'Demir Taç Suları',
    topAdet: 8, topStil: 'keskin_uzun', bordaYuk: 0.64, boyOran: 1.28, enOran: 0.80,
    pruvaUzunluk: 1.42, pruvaTip: 'mizrak', kicTip: 'alcak_kuyruk', denizTema: 'tropik',
    renk: { govde: '#171c22', zirh: '#27303a', guverte: '#363b42', sus: '#e4b852', top: '#22272f', ic: '#841b1e' },
    ozet: 'Jilet gibi ince, çok uzun ve yüksek hızlı 3 direkli clipper gövdesi: uzun sivri pruva ve 8’er ekstra uzun ağır top — yüksek yelkenlerle muhteşem uyum.',
    enGovde: 'extra-long, ultra-sleek, low-profile 3-mast fast war-clipper hull in blackened charcoal-oak and fine dark-steel ribs with an elongated unobstructed deck for high billowing sails.',
    enTop: '8 MASSIVE extra-long heavy cast-iron naval cannons per side protruding far beyond the narrow sleek hull sides from clean crimson gold-trimmed ports.',
    enPruva: 'an unusually long, razor-sharp, sweeping aristocratic clipper prow thrusting far forward and gently upward with crisp gilded fillets',
    enKic: 'a sleek tapered low-profile clipper stern counter with subtle gilded carvings and three compact ornate brass lanterns.'
  },
  {
    no: 12, id: 'dogu_savas_kalyonu', ad: 'Doğu Savaş Kalyonu', enAd: 'Eastern War Galleon',
    kategori: 'k3', etiket: 'Kademe 3 · 3 Direk', harita: 'Uzak Doğu',
    topAdet: 8, topStil: 'bronz_agir', bordaYuk: 0.70, boyOran: 1.22, enOran: 0.90,
    pruvaUzunluk: 1.28, pruvaTip: 'lotus', kicTip: 'pagoda_kic', denizTema: 'tropik',
    renk: { govde: '#1c1e24', zirh: '#2f323b', guverte: '#3b3c42', sus: '#e2b046', top: '#7a5c2c', ic: '#901c1c' },
    ozet: 'Abartısız, temiz tarihsel Doğu 3 direkli savaş gemisi: uzun düz güverte, 8’er iri bronz top, zarif yukarı kıvrık pruva ve alçak ahşap kıç köşkü.',
    enGovde: 'dignified historical Far Eastern 3-mast dark-lacquer oak warship hull with clean brass-banded horizontal ribs, low hull walls, and a long flat unobstructed center deck.',
    enTop: '8 MASSIVE oversized heavy dark-bronze naval cannons per side jutting boldly from crisp rectangular gold-framed crimson gunports.',
    enPruva: 'a clean extended gently upturned eastern wooden-and-brass warship prow with subtle carved gilded cheek bands (no giant monster heads)',
    enKic: 'a modest low-profile curved-eave gilded wooden eastern stern bridge with three clean hexagonal antique-brass lanterns.'
  },

  // ==================== KADEME 4 · ELİT SANCAK & HAT GEMİLERİ (3 Yüksek Direk · #13–#16) ====================
  {
    no: 13, id: 'elit_demir_mizrak', ad: 'Elit Savaş Gemisi', enAd: 'Elite Man-of-War Flagship',
    kategori: 'k4', etiket: 'Kademe 4 · Ana Elit Gemi', harita: 'Demir Taç Suları',
    topAdet: 9, topStil: 'uzun_cift_halka', bordaYuk: 0.72, boyOran: 1.28, enOran: 0.88,
    pruvaUzunluk: 1.44, pruvaTip: 'mizrak', kicTip: 'uc_fener_kale', denizTema: 'tropik',
    renk: { govde: '#171b22', zirh: '#2a313e', guverte: '#363a42', sus: '#e8bc52', top: '#20252d', ic: '#8c1b1e' },
    ozet: 'Oyunun Ana Elit Gemisi: uzun ve ince koyu kömür-meşe & çelik gövde, öne çok uzun uzanan altın şeritli mızrak pruva, 9’ar iri ağır top, 3 fenerli asil kıç.',
    enGovde: 'extra-long, commanding, razor-sleek low-freeboard blackened charcoal-oak elite warship hull reinforced with slim riveted dark-steel strakes and crisp burnished antique-gold sheer rails.',
    enTop: '9 MASSIVE oversized heavy cast-iron naval cannons per side protruding far outward from bold square crimson-lined armored gunports framed in antique gold, plus 2 forward bow chasers.',
    enPruva: 'an iconic extra-long, sweeping forward-and-upward armored dark-steel and antique-gold aristocratic spearhead beakhead prow with fine gilded filigree along both long bow cheeks',
    enKic: 'a stately tapered gilded stern gallery with tall paned windows and three oversized ornate antique-brass lanterns.'
  },
  {
    no: 14, id: 'kraliyet_hat_gemisi', ad: 'Kraliyet Hat Gemisi', enAd: 'Royal Ship of the Line',
    kategori: 'k4', etiket: 'Kademe 4 · 3 Yüksek Direk', harita: 'Demir Taç Suları',
    topAdet: 9, topStil: 'bronz_agir', bordaYuk: 0.74, boyOran: 1.26, enOran: 0.92,
    pruvaUzunluk: 1.38, pruvaTip: 'imparator', kicTip: 'kraliyet_balkon', denizTema: 'tropik',
    renk: { govde: '#1a2230', zirh: '#2a364c', guverte: '#3b3e46', sus: '#edc054', top: '#8c692e', ic: '#8e1c22' },
    ozet: 'Asil koyu lacivert-çelik uzun hat gemisi: alçak kenarlardan fırlayan 9’ar dev bronz top, taç armalı uzun kraliyet pruvası ve 3 fenerli balkon kıç.',
    enGovde: 'long regal low-freeboard deep navy-charcoal oak warship hull with crisp double antique-gold sheer stripes and clean long deck proportions for three tall masts.',
    enTop: '9 EXTRA-LARGE thick burnished heavy bronze naval cannons per side jutting boldly out from large royal-crimson gunports with thick gilded frames.',
    enPruva: 'a long sweeping forward-and-upward aristocratic gilded beakhead prow featuring a clean sculpted antique-gold royal crown crest integrated neatly into the prow tip',
    enKic: 'an elevated baroque gilded stern gallery with wrap-around quarter balconies and three large crown-topped brass lanterns.'
  },
  {
    no: 15, id: 'kuzey_amiral_firkateyni', ad: 'Kuzey Amiral Fırkateyni', enAd: 'Northern Admiral Frigate',
    kategori: 'k4', etiket: 'Kademe 4 · Donmuş Kuzey', harita: 'Donmuş Kuzey Fiyordu',
    topAdet: 9, topStil: 'kalkanli_dev', bordaYuk: 0.70, boyOran: 1.26, enOran: 0.88,
    pruvaUzunluk: 1.38, pruvaTip: 'buzkiran', kicTip: 'kuzey_hisar', denizTema: 'kuzey',
    renk: { govde: '#1c2630', zirh: '#324252', guverte: '#3b424a', sus: '#d8ba6c', top: '#354350', ic: '#7d1e22' },
    ozet: 'Buz grisi-çelik zırhlı uzun 3 direkli Kuzey sancak gemisi: 9’ar iri soğuk çelik ağır top, çelik kenarlı uzun pruva gagası ve düzenli açık güverte.',
    enGovde: 'long, sharp, low-freeboard frost-charcoal timber and brushed dark-steel armored northern flagship hull with subtle pale-gold trim lines and an uncluttered 3-mast deck.',
    enTop: '9 MASSIVE oversized heavy cold-steel octagonal cannons per side protruding far outward from armored dark-crimson gunports trimmed in pale antique brass.',
    enPruva: 'a long sweeping steel-sheathed northern warship beakhead prow with a reinforced angled ice-cutting iron stem and neat gilded cheek moldings',
    enKic: 'a crisp angular timber-and-steel northern stern gallery with carved trim and three iron-framed brass storm lanterns.'
  },
  {
    no: 16, id: 'akdeniz_buyuk_galeasi', ad: 'Akdeniz Büyük Galeası', enAd: 'Grand Mediterranean Galleass',
    kategori: 'k4', etiket: 'Kademe 4 · Akdeniz', harita: 'Akdeniz',
    topAdet: 9, topStil: 'bronz_agir', bordaYuk: 0.64, boyOran: 1.32, enOran: 0.82,
    pruvaUzunluk: 1.48, pruvaTip: 'kadirga_mahmuz', kicTip: 'osmanli_kosk', denizTema: 'akdeniz',
    renk: { govde: '#1a232c', zirh: '#2b3948', guverte: '#3b3e43', sus: '#eab94c', top: '#946e2e', ic: '#921c24' },
    ozet: 'Çok uzun, ince ve alçak Akdeniz sancak galeası: uzun kılıç-mahmuz pruva, 9’ar dev Osmanlı bronz şahi topu ve alçak zarif kubbeli kıç balkonu.',
    enGovde: 'extraordinarily long, lean, low-freeboard historical Mediterranean grand war-galleass hull in matte dark slate-timber with crisp antique-gold geometric sheer bands and a very long unobstructed mast deck.',
    enTop: '9 GIGANTIC long-barreled cast-bronze imperial cannons per side protruding boldly outside the low slim hull sides from crimson-lined gilded gunports, plus 2 heavy bow chase cannons.',
    enPruva: 'an iconic super-long, slender, upward-sweeping forged-steel and burnished-gold scimitar-blade Mediterranean beakhead prow',
    enKic: 'a graceful low-profile arched gilded Mediterranean stern pavilion with filigree rails and three domed antique-brass lanterns.'
  },

  // ==================== KADEME 5 · ZİRVE AMİRAL & İMPARATORLUK (3–4 Dev Direk · #17–#20) ====================
  {
    no: 17, id: 'sancak_amiral_gemisi', ad: 'Sancak Amiral Gemisi', enAd: 'Grand Admiral Flagship',
    kategori: 'k5', etiket: 'Kademe 5 · 3–4 Direk', harita: 'Özel Koleksiyon',
    topAdet: 10, topStil: 'uzun_cift_halka', bordaYuk: 0.74, boyOran: 1.32, enOran: 0.90,
    pruvaUzunluk: 1.46, pruvaTip: 'mizrak', kicTip: 'uc_fener_kale', denizTema: 'tropik',
    renk: { govde: '#191d24', zirh: '#2d3440', guverte: '#393d44', sus: '#ecc054', top: '#242932', ic: '#901a20' },
    ozet: 'Kusursuz oranlı 17. yüzyıl zirve amiral gemisi: çok uzun ince gövde, alçak bordadan fırlayan 10’ar ağır top, uzun yükselen kraliyet pruvası.',
    enGovde: 'very long, stately, commanding 17th-century sovereign admiral hull in blackened charcoal-oak and hammered-steel strakes with rich antique-gold rails and a grand flat open deck for 3 to 4 tall masts.',
    enTop: '10 MASSIVE oversized heavy cast-iron cannons per side jutting boldly far outward from huge crimson-lined gold-framed gunports dominating the entire broadside.',
    enPruva: 'a sweeping extra-long forward-and-upward aristocratic gilded admiral beakhead prow with sculpted laurel moldings and a refined spearhead finial',
    enKic: 'a grand sculpted gilded admiral stern gallery with double rows of paned windows and three oversized ornate brass lanterns.'
  },
  {
    no: 18, id: 'altin_aslan_sancagi', ad: 'Altın Aslan Sancağı', enAd: 'Golden Lion Sovereign',
    kategori: 'k5', etiket: 'Kademe 5 · Özel Koleksiyon', harita: 'Özel Koleksiyon',
    topAdet: 10, topStil: 'bronz_agir', bordaYuk: 0.74, boyOran: 1.32, enOran: 0.92,
    pruvaUzunluk: 1.44, pruvaTip: 'aslan', kicTip: 'kraliyet_balkon', denizTema: 'tropik',
    renk: { govde: '#182130', zirh: '#27354b', guverte: '#3a3e46', sus: '#f0c454', top: '#906c2e', ic: '#921c22' },
    ozet: 'Koyu lacivert-çelik uzun amiral gövdesi, 10’ar dev bronz top, uzun pruva ucuna zarifçe bütünleşmiş asil altın aslan figürü ve 3 fenerli kraliyet kıçı.',
    enGovde: 'extra-long regal deep navy-charcoal oak and dark-steel first-rate warship hull adorned with crisp burnished antique-gold rails and a clean unobstructed long deck.',
    enTop: '10 GIGANTIC heavy burnished-bronze naval cannons per side protruding boldly outward from large royal-crimson armored gunports with thick gilded frames.',
    enPruva: 'a long sweeping aristocratic gilded beakhead prow culminating neatly in a dignified sculpted antique-gold royal lion figurehead seamlessly integrated into the prow line',
    enKic: 'a tall baroque gilded sovereign stern castle with curved quarter balconies and three monumental ornate antique-brass lanterns.'
  },
  {
    no: 19, id: 'obsidyen_hukumdar', ad: 'Obsidyen Hükümdar', enAd: 'Obsidian Fleet Sovereign',
    kategori: 'k5', etiket: 'Kademe 5 · Özel Koleksiyon', harita: 'Özel Koleksiyon',
    topAdet: 10, topStil: 'keskin_uzun', bordaYuk: 0.68, boyOran: 1.34, enOran: 0.86,
    pruvaUzunluk: 1.50, pruvaTip: 'mizrak', kicTip: 'uc_fener_kale', denizTema: 'gece',
    renk: { govde: '#13151a', zirh: '#242830', guverte: '#30343c', sus: '#e4b64c', top: '#1c2026', ic: '#94181e' },
    ozet: 'Mat siyah kömür-meşe ve ince altın şeritli çok uzun jilet hat gemisi; 10’ar ağır uzun kara demir top ve uzun keskin imparatorluk pruvası.',
    enGovde: 'extra-long, razor-sleek, low-profile matte obsidian-charcoal oak and riveted blackened-steel fleet flagship hull accented with razor-sharp thin burnished antique-gold trim lines.',
    enTop: '10 TITANIC long-barreled dark forged-iron heavy cannons per side extending far beyond the sleek low hull sides from stark crimson-lined gilded gunports.',
    enPruva: 'an extraordinarily long, sharp, aristocratic obsidian-steel and antique-gold sweeping blade beakhead prow rising proudly forward',
    enKic: 'a sleek tall dark-obsidian and gilded stern gallery with tall arched stern windows and three dramatic ornate brass lanterns.'
  },
  {
    no: 20, id: 'batik_imparatorluk_amirali', ad: 'Batık İmparatorluk Amiralı', enAd: 'Sunken Empire First-Rate',
    kategori: 'k5', etiket: 'Kademe 5 · Final 4 Direk', harita: 'Batık İmparatorluk Merkezi',
    topAdet: 10, topStil: 'kalkanli_dev', bordaYuk: 0.74, boyOran: 1.36, enOran: 0.94,
    pruvaUzunluk: 1.52, pruvaTip: 'imparator', kicTip: 'imparator_saray', denizTema: 'gece',
    renk: { govde: '#151922', zirh: '#273040', guverte: '#353a44', sus: '#f2c652', top: '#272f3b', ic: '#981a24' },
    ozet: 'Oyunun en uzun, en dengeli zirve sancak gemisi: katmanlı çelik-altın zırh, çok uzun görkemli taçlı pruva, 10’ar dev top ve 5 fenerli saray kıçı — 4 dev direğe hazır.',
    enGovde: 'monumental, longest, perfectly balanced 4-mast imperial first-rate warship hull of blackened oak and layered beveled dark-steel armor plates linked by refined antique-gold moldings, keeping hull walls trim and the long center deck completely flat and open.',
    enTop: '10 TITANIC oversized heavy imperial cast-iron and gold-banded cannons per side protruding boldly far outside huge double-framed crimson armored gunports, plus 2 heavy bow chasers.',
    enPruva: 'an awe-inspiring extra-long soaring imperial gilded beakhead prow sheathed in dark steel plates and refined antique-gold laurel-and-crown filigree rising cleanly forward',
    enKic: 'a grand historical imperial palace stern gallery with tiered gilded balconies, paned stern windows, and FIVE oversized ornate antique-brass sovereign lanterns.'
  }
];
