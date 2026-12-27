# Avustralya (Kızıl Mercan Denizi) — görsel üretim promptları

Oyundaki yeri: **15. durak**, Muson'un güneydoğusu, dünyanın öbür ucu. Liman adı **Kızıl Yarık Limanı**. Kod: `avustralya`.

**Bir cümlede hissi:** Dünyanın öbür ucunda keskin güney güneşi: alev-kızıl kumtaşı uçurumlar, bembeyaz gövdeli okaliptüsler, cam gibi safir-turkuaz mercan rafları ve erken keşif çağının sert kereste limanı.

## Neden diğer haritalara benzemeyecek
| | Avustralya | Karışmasın diye |
|---|---|---|
| Yapı | Koyu okaliptüs/jarrah kerestesi, gümüş-gri ağaç kabuğu (stringybark) ve çalı çatılar, demir-kızıl kumtaşı rıhtım ve alçak tabyalar | Santorini beyaz küp, Baharat düz kerpiç, Endülüs kiremit/kemer, Çin sırlı çatı, Kuzey Hansa evi yok |
| Kaya & Toprak | Alev-kızıl ve demir-okre katmanlı kumtaşı uçurumlar, bembeyaz silika kum, pembe-krem mercan resifleri | Kireçtaşı grisi ve tropik koyu bazalt ağırlıklı değil |
| Bitki | Beyaz gövdeli okaliptüs (ghost gum), gümüşi-mavi okaliptüs yaprakları, siyah gövdeli ot ağacı (grass tree), boab ve banksia | Palmiye (Karayip), hurma (Baharat), çam (Niflheim), portakal/servi (Endülüs) yok |
| Deniz | Parlak berrak derin safir `#0E4B78`, kıyıda kristal camgöbeği-turkuaz sığ mercan rafları | Niflheim petrolü, Çin yeşimi ve Amazon koyu yeşilinden belirgin biçimde daha berrak ve safir |
| Işık | Soldan ve hafif alttan, keskin berrak güney güneşi, serin kobalt gölgeler, nötr beyaz dengesi | Altın saat sarısı, pus, sis, kar veya yağmur yok |
| İmza | Kızıl yarık limanı, 12 Havari tarzı kızıl deniz sütunları & kemer, Büyük Mercan Bahçesi, Pembe Tuz Gölü, Whitsunday beyaz kum girdabı | Hiçbir haritamızda kızıl kıyı kanyonu, pembe göl veya mercan bahçesi yok |

## Kültür ve medeniyet dengesi (1500–1700 Yelken Çağı)
- **Üç ayak (doğa + keşif + kadim kıyı kültürü dengeli):** 1 Ana Liman + 3 Tarih & Kadim Kültür + 4 Zanaat & Deniz Ticareti + 4 Doğa & Efsane + 1 Küçük Kayalar sayfası.
- **Zaman sınırı:** 1600–1700 erken keşif dönemi (*Terra Australis / Yeni Hollanda* ahşap-kumtaşı ileri karakolları + kadim Aborjin kıyı barınakları, oyma kanoları, kaya resimleri). Oluklu sac, demir çatı, buhar, modern bina, hayvan (kanguru vb.), ibadet yeri yok.

## Referanslar (`secenekler/avustralya/referans/`)
- `2_kalite_ve_kamera.jpg`: kamera yüksekliği (55° ortografik), keskinlik ve AAA detay ölçüsü (her promptta).
- `3_kaya_ve_isik.jpg`: güneş yönü (soldan ve hafif alttan), doğal kaya katmanı ve gerçekçilik ölçüsü (her promptta).
- Seçilen ana liman (`ada_liman.png`): onaylandıktan sonra tüm 1:1 adalarda ek stil ve ölçek referansı olarak eklenir.

## 0 · Hava karesi (16:9)
Oyuna girmez; deniz rengi, ışık ve atmosfer reçetesi bundan ölçülür. Dosya: `hedef_kare.png`

```text
Use Nano Banana. Generate exactly ONE image, 16:9, 2K. Use the attached images ONLY as reference for camera height, detail and realism.

SUBJECT: an in-game moment from an AAA Age of Sail game set on the southern coast of Australia around 1650: one weathered seventeenth-century Dutch-style three-masted wooden exploration ship with cream square sails glides across open clear sapphire-blue ocean between two Australian coastal islands. At the upper left lies the tip of a red-sandstone cliff headland topped with white-barked ghost gum eucalyptus trees, weathered dark-timber outpost sheds with silver-grey bark roofs, and a heavy red-stone beacon tower; at the lower right lies a shallow turquoise coral reef shelf with submerged amber and rose coral heads beside a red rock stack. Wide open sapphire sea fills the centre; the ship is about 12 percent of the frame width and leaves a crisp thin wake.

MOOD: crisp southern hemisphere afternoon at the edge of the known world. Bright clear dry ocean air, bold contrast between flame-red ironstone cliffs, silvery-blue eucalyptus foliage, blinding white sand strips and crystal-clear sapphire-to-turquoise reef water.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything equally sharp.

LIGHT: clear crisp southern afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing red cliffs and timber walls glow brightly; shadows fall to the RIGHT and slightly UP, crisp-edged, cool cobalt-blue and transparent, never black. Neutral white balance: white silica sand and white eucalyptus trunks stay crisp clean white, no yellow or sepia wash.

SEA: deep clear sapphire-blue southern ocean close to hex #0E4B78, shifting through luminous translucent cyan-turquoise over shallow submerged coral reefs and pale sand only close to the shore, fine natural wave pattern.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a real salt-weathered wild coast. Every iron-red sandstone stratum, white eucalyptus trunk, silvery-green leaf cluster, rough jarrah plank, bark roof sheet and submerged coral head reads individually. No toy or plastic look, no cartoon saturation.

EXCLUDE: people, animals, kangaroos, birds, text, letters, UI, flags with symbols, corrugated metal roofs, modern buildings, steam, church, temple, statues, palm trees, fog, frame, border.
```

## 1 · Ana Liman (21:9 Şov Adası) — Kızıl Yarık Limanı (Red Gorge Harbour)
Hilal koy DEĞİL: dev alev-kızıl kumtaşı kaya bloğunu yaran derin, düz-açılı bir **Kızıl Kanyon Yarığı** ve okyanusa uzanan ağır **uzun kereste iskele**. Dosya: `ada_liman.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 21:9 ultrawide, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism and house scale. Do NOT copy their architecture, snow, terracotta roofs, Mediterranean white plaster, or crescent bay outline. The layout, red sandstone geology, eucalyptus flora and harbour structures below are completely new.

SUBJECT: a breathtaking, dramatic WORKING SEAPORT at the edge of the southern world (circa 1660, early maritime Australia — Red Gorge Harbour). The harbour itself is the hero, not a sprawling city. DRAMA AND LAYOUT: ONE monumental, rugged flame-red and iron-ochre layered sandstone mesa island split deep down the middle toward the BOTTOM of the picture by a dramatic, wide, funnel-shaped deep-water RED GORGE INLET. On the left side, sheer stratified iron-red sandstone cliffs rise six houses high, crowned at the cliff edge by a compact weathered red-sandstone star-shaped bastion fort and a tall octagonal red-and-white banded stone lighthouse; zigzag stone stairs and a wooden rope-hoist crane link the cliff fortress to heavy red-stone quays carved along the cliff foot, with two deep rock-cut sandstone storage arches opening directly onto the water. On the right side, the red rock steps down to a wide working waterfront with ONE iconic long heavy dark jarrah-timber main pier extending straight along the right edge of the inlet, three old wooden treadwheel cargo cranes, long timber-and-red-stone expedition warehouses with pitched silver-grey weathered stringybark and timber-shingle roofs and shaded verandas, and an open coastal SHIPYARD slipway where ONE impressive half-planked seventeenth-century wooden sailing ship hull with exposed ribs rests under wooden scaffolding surrounded by stacked red jarrah logs, rope coils, anchors, tar barrels and sail-drying frames. Tucked beside a sheltered white-sand cove on the far right rocky shelf sits a peaceful coastal Aboriginal trading camp of curved dark-bark shelters (gunyahs), woven baskets, ochre bowls and two carved wooden dugout canoes pulled onto the sand.

WORKING PORT DETAILS (clearly readable): heavy timber-crib and red-sandstone quays with iron bollards, mooring rings, water steps, rows of wooden oil casks, pearl-shell crates, red timber stacks, dried canvas sails, wooden handcarts, and about ten small moored wooden rowing boats and cutters tied tightly along the inner quays INSIDE the gorge only.

FLORA AND TERRAIN: scattered white-trunked ghost gum eucalyptus trees with airy silvery-blue-green leaf crowns, dark-trunked black grass trees (Xanthorrhoea) with spiky tufts, gnarled coastal banksia shrubs, dusty red ochre paths and dry golden-olive coastal scrub between buildings. Varied building heights and spacing (~30 separate weathered timber-and-red-stone structures), plenty of dramatic red rock ledges and open work yards so the port feels rugged, believable and alive. NO palm trees.

COMPOSITION: one single dramatic island filling about 88 percent of the ultrawide frame width, gorge entrance wide and completely OPEN toward the BOTTOM edge. The entire middle of the gorge entrance and the open sea in front of it are completely EMPTY and deep blue so large sailing ships can enter smoothly. At least 6 percent empty sea above the highest cliff and at both sides, at least 12 percent empty sea below. Nothing is cropped.

SCALE: the island is about 460 metres wide. An ordinary two-storey timber-and-stone harbour building is only about 4 percent of the image width.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything equally sharp.

LIGHT: clear crisp southern hemisphere afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing red sandstone cliffs and timber walls glow richly; shadows fall to the RIGHT and slightly UP, crisp-edged, cool cobalt-blue and transparent, never black. Neutral white balance: white eucalyptus trunks and white sand cove stay clean bright white, no yellow or sepia wash.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, one even tone right to all four edges, only fine natural ripples. No vignette, no lighter top or darker bottom. At the viewer-facing shoreline only, the red rock shelves continue visibly under the crystal-clear water with submerged boulders, patches of pale sand and subtle coral heads fading through translucent turquoise into deep sapphire. The back shore meets deep sapphire directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, weathered by salt, heat and wind. Every iron-red sandstone layer, crack, rough timber plank, weathered grey bark roof, white eucalyptus trunk and airy leaf crown is razor sharp and individually readable. Leaves have sunlit silvery tops and open shadows so trees never turn into dark blobs. Strictly NOT a toy, plastic diorama, mobile icon or cartoon.

EXCLUDE: large ships, ships on the open sea, people, animals, kangaroos, birds, text, letters, logos, flags, corrugated iron or metal roofs, modern buildings, terracotta Mediterranean tiles, palm trees, snow, pagodas, churches, domes, statues, fog, clouds, smoke, lamp glow, frame, border.
```

## Adalar (1:1) — 11 Özgün Ada (3 Grup)

| Grup | Adalar | Malı / İmzası |
|---|---|---|
| Tarih & Kadim Kültür | `ada_kizilkaya` · `ada_batik` · `ada_rasat` | Aşı boyası & oyma · Enkaz kerestesi & top · Harita & pusula |
| Zanaat & Deniz Ticareti | `ada_inci` · `ada_balina` · `ada_kereste` · `ada_opal` | İnci & sedef · Yağ & halat · Kızıl kereste · Ateş opali & taş |
| Doğa & Efsane | `ada_sutun` · `ada_mercan` · `ada_silika` · `ada_pembe` | Kızıl deniz kemeri · Büyük mercan bahçesi · Beyaz kum girdabı · Pembe tuz gölü |

### 2 · Kızıl Anıt Kaya (`ada_kizilkaya.png`)
Uluru ve Kakadu kıyı esintisi: alev-kızıl monolit, berrak tatlı su göleti (billabong), kaya sanatı sığınağı ve Aborjin kıyı iskelesi.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, red-sandstone colour palette, eucalyptus trees and object scale. Do NOT copy the harbour layout or outline.

SUBJECT: a sacred wild Australian coastal monolith island inspired by Uluru and Kakadu. Dominating the centre-left rises ONE colossal, weathered flame-red sandstone monolith dome carved with deep vertical rain flutes, wind caves and horizontal ochre strata. At its lower right base nestles a crystal-clear freshwater billabong pool ringed by bright green sedge, pale smooth-barked paperbark trees and tall white-trunked ghost gum eucalyptus. Under an overhanging red rock shelter at the cliff foot, authentic natural ochre-red and white geometric Aboriginal rock-art patterns are faintly painted on the stone face. Beside a small crescent of pale sand facing the bottom shore stand five modest curved dark-bark shelters (gunyahs), low stone windbreaks, woven reed mats, bowls of red and yellow mineral ochre pigment, bundles of carved hardwood spears, and two slender bark-and-dugout canoes pulled fully onto the dry sand. Natural coastal scrub, black grass trees and red dust tracks. No European buildings, no stone fortress, no cranes.

COMPOSITION: one single island in the CENTRE, completely surrounded by open sapphire sea, with at least 8 percent empty sea on every side. Nothing is cropped. No loose rocks near edges.

SCALE: the island is about 290 metres wide and fills about 78 percent of the frame width. A bark shelter is tiny, about 3.5 percent of the image width, making the red monolith feel truly monumental.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur.

LIGHT: clear crisp southern hemisphere afternoon sun from the LEFT and slightly from the BOTTOM. Shadows fall RIGHT and slightly UP, crisp-edged, cool cobalt-blue and transparent. Neutral white balance.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, one even tone right to all four edges. At the viewer-facing shore only, red rock shelves and pale sand fade through translucent turquoise into deep sapphire. Back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Razor-sharp layered red sandstone, white ghost-gum bark, silvery-green airy eucalyptus crowns, fine sand ripples. Not toy-like or cartoon.

EXCLUDE: ships or boats in water, people, animals, kangaroos, birds, text, letters, flags, corrugated metal, palm trees, temples, statues, fog, clouds, smoke, frame, border.
```

### 3 · Hollanda Enkazı & Kazazede Kalesi (`ada_batik.png`)
1629 Batavia gerçeğinden: sığ resifte batmış 17. yy ahşap gemi iskeleti ve enkaz kerestesiyle kurulmuş kazazede taş kalesi.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, colour palette and object scale. Do NOT copy the harbour layout or outline.

SUBJECT: a dramatic shipwreck-survivor island inspired by the real 1629 Batavia wreck on the Abrolhos coral islands of Western Australia. Low rugged cream-coral and iron-red limestone island with an elongated rocky hook. LANDMARK: perched directly on the shallow viewer-facing coral reef shelf lies the huge broken wooden skeleton of a wrecked seventeenth-century galleon, half-submerged in crystal turquoise water, ribs and shattered stern timbers clearly visible, no sails. On the dry rocky ridge just behind the wreck stands a rough, low square dry-stone and coral-block SURVIVORS' FORT built hastily from coral slabs and salvaged ship planks, with salvaged timber roof beams, tattered canvas shade awnings, two rescued bronze cannon barrels on timber cradles, stacked shipwreck chests, salvaged ship masts, water casks, and a small rough landing jetty made of broken ship spars facing the bottom. Sparse saltbush, low gnarled coastal scrub and sun-bleached driftwood; almost no tall trees so the island feels starkly exposed and unforgettable.

COMPOSITION: one single island in the CENTRE, completely surrounded by open sapphire sea, with at least 8 percent empty sea on every side. The half-submerged wreck sits tightly against the island reef, well inside the frame. Nothing cropped.

SCALE: the island is about 250 metres wide and fills about 76 percent of the frame width. The rough fort and timber huts are about 5 to 6 percent of the frame width.

CAMERA: strict orthographic aerial view, camera tilted down 55 degrees from the horizon, identical to the references. No perspective convergence, no horizon, no sky.

LIGHT: clear crisp southern afternoon sun from the LEFT and slightly from the BOTTOM; cool cobalt-blue shadows to the RIGHT and slightly UP. Neutral white balance.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, even tone right to all four edges. Over the viewer-facing reef shelf, crystal-clear turquoise shallows reveal coral heads and the submerged half of the broken ship timbers. Back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Salt-bleached broken oak ribs, rough porous coral blocks, iron-red rock outcrops, weathered sailcloth. Not toy-like.

EXCLUDE: intact floating ships, people, animals, birds, text, flags, corrugated metal, palm trees, terracotta tiles, fog, smoke, lamp glow, frame, border.
```

### 4 · Güney Haçı Gözlem Burnu (`ada_rasat.png`)
Keşif çağı haritacılarının yüksek kızıl kayalık burnundaki deniz feneri ve gözlem karakolu.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, red-sandstone palette and house scale. Do NOT copy the harbour layout or outline.

SUBJECT: a high wind-carved coastal chartmakers' headland island at the edge of the southern sea. The island rises steeply on the left into a sharp prow-like iron-red sandstone cliff. LANDMARK: crowning the cliff summit stands a tall, stout weathered red-sandstone and dark-timber EXPLORERS' LIGHTHOUSE TOWER with an iron brazier cage on top (unlit, no flame or glow), linked by a stone walkway to a circular stone compass-rose terrace with a brass-and-wood sighting table and stone sundial. Stepped down the sheltered eastern slope stand four weathered red-stone and dark-jarrah cottages with pitched grey timber-shingle roofs, a stone rainwater cistern terrace, a small chartmaker's shed with wooden map tubes and wooden crates, and a steep zigzag stair descending to a narrow rock-cut stone landing niche at the bottom shore with one slender timber boom hoist, water casks and bundled provisions. Wind-bent coastal banksia shrubs, silvery eucalyptus and spiky grass trees cling to the red ledges.

COMPOSITION: one single island in the CENTRE, completely surrounded by open sapphire sea, with at least 8 percent empty sea on every side. Nothing cropped.

SCALE: the island is about 230 metres wide and fills about 75 percent of the frame width. A two-storey cottage is about 6 percent of the image width.

CAMERA: strict orthographic aerial view, camera tilted down 55 degrees from the horizon, identical to the references. No horizon, no sky.

LIGHT: clear crisp southern afternoon sun from the LEFT and slightly from the BOTTOM; cool cobalt-blue shadows to the RIGHT and slightly UP. Neutral white balance.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, even tone right to all four edges. Viewer-facing rock shelves show narrow translucent turquoise shallows; back shore meets deep sapphire directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Chiseled red sandstone blocks, weathered dark timber shingles, crisp rock strata, airy silvery-green foliage.

EXCLUDE: ships or boats in water, fire or lamp glow, people, animals, birds, text, flags, corrugated iron, palm trees, terracotta tiles, fog, smoke, frame, border.
```

### 5 · İnci Dalgıçları Koyu (`ada_inci.png`)
Broome & Torres Boğazı esintisi: kristal turkuaz sığlığa uzanan kazıklı ahşap iskeleler, sedef tezgâhları ve şişkin gövdeli dev boab ağaçları.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, colour palette and house scale. Do NOT copy the harbour layout or outline.

SUBJECT: a sunlit Australian pearl-divers' trading island inspired by Broome and the Kimberley coast. Warm rust-red sandy earth and flat ironstone shelves slope gently into a crystal-clear turquoise shallow bay facing the bottom of the picture. LANDMARK: an intricate branching network of weathered dark-timber STILT PIERS and raised wooden sorting platforms reaching out over the translucent turquoise shallows, shaded by pitched silver-grey bark and woven-thatch open pavilions. On the open decks sit clearly readable gleaming piles of large mother-of-pearl oyster shells, open wooden pearl crates, hanging diving baskets, coiled hemp ropes and sorting tables. Along the red-earth shore behind the piers stand six modest raised timber stilt-houses with wide shaded verandas and dark-bark pitched roofs, shaded by four unmistakable monumental Australian BOAB TREES with huge swollen bottle-shaped grey trunks and spreading airy green crowns, alongside spindly paperbarks and dry red grass. Completely distinct shore: flat rust-red sand and ironstone reef shelf, no tall cliffs.

COMPOSITION: one single island in the CENTRE, completely surrounded by open sapphire sea, with at least 8 percent empty sea on every side. The branching stilt piers stay well inside the frame. Nothing cropped.

SCALE: the island is about 260 metres wide and fills about 78 percent of the frame width. A timber stilt house is about 6 percent of the image width.

CAMERA: strict orthographic aerial view, camera tilted down 55 degrees from the horizon, identical to the references. No horizon, no sky.

LIGHT: clear crisp southern afternoon sun from the LEFT and slightly from the BOTTOM; cool cobalt-blue shadows to the RIGHT and slightly UP. Neutral white balance.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, even tone right to all four edges. Wide clear translucent turquoise shallows hug the viewer-facing stilt bay so the wooden pilings and pale sandy bottom are visible underwater; back shore meets deep sapphire directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Rough salt-bleached pier pilings, iridescent pale pearl-shell piles, swollen textured boab trunks, rich iron-red earth.

EXCLUDE: ships or boats in water, people, animals, birds, text, flags, corrugated metal roofs, palm trees, terracotta tiles, fog, smoke, frame, border.
```

### 6 · Güney Denizleri Yağ & Halat İskelesi (`ada_balina.png`)
Rüzgârlı koyu kaya koyunda 17. yy açık deniz ikmal istasyonu: ağır ahşap rıhtım, dev halat örme sundurması, taş kazan avlusu ve yüzlerce fıçı.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, colour palette and house scale. Do NOT copy the harbour layout or outline.

SUBJECT: a rugged southern-ocean maritime supply and ropewalk island on dark ironstone and weathered grey-red coastal basalt. The island has a jagged crescent-free triangular rocky profile with a deep protected notch facing the bottom. LANDMARK: a remarkably long, narrow timber-framed ROPEWALK SHED with pitched weathered wooden shingle roof running along the spine of the island, beside a stone try-works courtyard with three heavy black-iron rendering cauldrons set into red-stone masonry (cold and clean, no smoke or fire) and a tall wooden barrel-hoisting derrick crane on a massive heavy-timber wharf. Stacked neatly across the stone yard sit dense rows of weathered oak oil barrels, gigantic coiled anchor cables, spare spars, wooden blocks, wax cakes and dark timber cooperage sheds. Six sturdy low red-stone and weathered-plank seamen's quarters huddle in the lee of the wind-swept rock, framed by wind-sculpted coastal eucalyptus and rough tussock grass.

COMPOSITION: one single island in the CENTRE, completely surrounded by open sapphire sea, with at least 8 percent empty sea on every side. Nothing cropped.

SCALE: the island is about 250 metres wide and fills about 77 percent of the frame width. A seamen's house is about 6 percent of the image width.

CAMERA: strict orthographic aerial view, camera tilted down 55 degrees from the horizon, identical to the references. No horizon, no sky.

LIGHT: clear crisp southern afternoon sun from the LEFT and slightly from the BOTTOM; cool cobalt-blue shadows to the RIGHT and slightly UP. Neutral white balance.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, even tone right to all four edges. Narrow dark-turquoise rocky shallows along the viewer-facing shore only; back shore meets deep sapphire directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Tarred heavy wharf pilings, banded wooden casks, twisted hemp cables, split stone masonry, wind-bent silvery foliage.

EXCLUDE: ships or boats in water, whales or animal carcasses, people, birds, text, flags, corrugated iron, smoke, fire, palm trees, terracotta tiles, fog, frame, border.
```

### 7 · Demir-Ağaç Tersanesi (`ada_kereste.png`)
Dev beyaz gövdeli okaliptüs (ghost gum) ve kızıl jarrah ormanı, yamaçtan inen tomruk kaydırağı ve küçük şalopa kızağı.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, colour palette and house scale. Do NOT copy the harbour layout or outline.

SUBJECT: a lush forested Australian timber-and-shipwright island covered in towering white-trunked ghost gum and red-barked jarrah eucalyptus trees across a stepped red-earth ridge. LANDMARK: a long inclined wooden LOG CHUTE (timber slide) descending from the upper forest clearing straight down to a busy riverside-style coastal sawmill terrace with open timber saw-pits, stacked neat pyramids of deep reddish-brown jarrah planks, long shaved ship masts, resin barrels and a weathered timber-and-bark workshop. At the bottom rocky cove sits a stout timber boatbuilding slipway holding ONE small half-built wooden sloop hull with exposed ribs under an A-frame wooden hoist, beside a sturdy timber loading jetty. Five modest dark-timber woodcutters' cabins with grey bark roofs tuck among the bright white eucalyptus trunks and fern gullies. Individual tree crowns are airy, silvery-blue-green and sunlit so the forest feels bright, spacious and sharp, never a dark blob.

COMPOSITION: one single island in the CENTRE, completely surrounded by open sapphire sea, with at least 8 percent empty sea on every side. Nothing cropped.

SCALE: the island is about 270 metres wide and fills about 78 percent of the frame width. A woodcutter's cabin is about 5.5 percent of the image width.

CAMERA: strict orthographic aerial view, camera tilted down 55 degrees from the horizon, identical to the references. No horizon, no sky.

LIGHT: clear crisp southern afternoon sun from the LEFT and slightly from the BOTTOM; cool cobalt-blue shadows to the RIGHT and slightly UP. Neutral white balance.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, even tone right to all four edges. Viewer-facing rocky cove shows clear turquoise shallows with submerged red boulders; back shore meets deep sapphire directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Gleaming white ghost-gum bark, silvery eucalyptus leaf clusters, richly grained red jarrah planks, sawdust-dusted yards.

EXCLUDE: ships or boats in water, people, animals, birds, text, flags, corrugated metal, palm trees, pine trees, terracotta tiles, fog, smoke, frame, border.
```

### 8 · Ateş Taşı Ocakları (`ada_opal.png`)
Katmanlı kızıl-pembe açık taş ocağı, kayaya oyulmuş gölgeli mağara barınakları (dugouts) ve ahşap çıkrıklar.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, colour palette and house scale. Do NOT copy the harbour layout or outline.

SUBJECT: a dramatic arid Australian opal-and-sandstone quarry island inspired by outback red-earth mesas. The island is an angular, terraced iron-red, burnt-orange and pale rose-pink stratified sandstone plateau carved into stepped open-cast quarry benches. LANDMARK: six shaded CAVE DWELLINGS (dugouts) with heavy dark-timber door frames and cool bark-roofed porches carved directly into the vertical layered sandstone cliff walls, linked by stepped rock ledges, three wooden hand-cranked windlass hoists over pale-clay mine shafts, and a short wooden rail trolley track carrying cut red sandstone blocks down toward the shore. Below stands a stone sorting yard with timber shade awnings, open wooden crates gleaming subtly with pale rough opal and quartz stones, stacked quarried red stone blocks, iron tools and a rugged stepped red-stone loading ramp into the bottom water. Sparse black grass trees, red spinifex tufts and two gnarled ghost gums give crisp natural scale.

COMPOSITION: one single island in the CENTRE, completely surrounded by open sapphire sea, with at least 8 percent empty sea on every side. Nothing cropped.

SCALE: the island is about 250 metres wide and fills about 77 percent of the frame width. A dugout porch or timber shed is about 5.5 percent of the image width.

CAMERA: strict orthographic aerial view, camera tilted down 55 degrees from the horizon, identical to the references. No horizon, no sky.

LIGHT: clear crisp southern afternoon sun from the LEFT and slightly from the BOTTOM; cool cobalt-blue shadows to the RIGHT and slightly UP. Neutral white balance.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, even tone right to all four edges. Narrow clear turquoise shallows over red boulders on the viewer-facing side only; back shore meets deep sapphire directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Striking geological bands of iron-red, terracotta, pale peach and white claystone, rough timber hoists, dry earthy dust.

EXCLUDE: ships or boats in water, glowing neon crystals, fantasy magic, people, animals, birds, text, flags, corrugated iron, palm trees, fog, smoke, frame, border.
```

### 9 · Kızıl Sütunlar Boğazı (`ada_sutun.png` + `ada_sutun_kemersiz.png`)
12 Havari (Great Ocean Road) esintisi: gemi geçecek genişlikte berrak safir kanal, üstünde dev doğal kızıl taş kemer ve denizden yükselen kaya sütunları.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, red-sandstone palette and object scale. Do NOT copy the harbour layout or outline.

SUBJECT: a breathtaking wild Australian sea-arch and sea-stack island inspired by the Twelve Apostles and Loch Ard Gorge. NO houses and NO town: pure monumental coastal geology. Two sheer, towering horizontal-banded golden-ochre and iron-red sandstone cliff islands face each other across a straight, deep, navigable open sea channel running cleanly from the TOP edge of the island to the BOTTOM edge (channel width about one quarter of the island width, deep sapphire blue and completely free of rocks so a large sailing ship can sail straight through). Spanning high across the middle of the channel arches ONE monumental natural layered red-sandstone SEA ARCH BRIDGE. Flanking the outer corners rise three dramatic detached slender red-sandstone sea stacks standing tightly beside the main cliffs. The flat plateau tops carry hardy olive-green coastal heath, wind-bent scrub and ONE tiny weathered square red-stone navigation cairn on the left rim.

COMPOSITION: the twin cliff islands and attached sea stacks sit cleanly in the CENTRE as one cohesive group, completely surrounded by open sapphire sea, with at least 8 percent empty sea on every side. Channel completely open and deep blue at top and bottom. Nothing cropped.

SCALE: the whole formation is about 280 metres wide and fills about 78 percent of the frame width. Mature coastal shrubs are tiny (~3 percent width), making the cliffs and arch look towering and epic.

CAMERA: strict orthographic aerial view, camera tilted down 55 degrees from the horizon, identical to the references. No perspective convergence, no horizon, no sky.

LIGHT: clear crisp southern afternoon sun from the LEFT and slightly from the BOTTOM; cool cobalt-blue shadows to the RIGHT and slightly UP. Neutral white balance.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, even tone right to all four edges. Clear deep sapphire straight through the channel; narrow turquoise rocky shallows only at the outer viewer-facing cliff bases. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Razor-sharp horizontal sedimentary sandstone strata, vertical erosion fissures, sea caves at water level, natural coastal heath.

EXCLUDE: ships or boats, houses, bridges built by humans, people, animals, birds, text, flags, palm trees, fog, smoke, frame, border.
```

### 9b · Kızıl Sütunlar, kemersiz (`ada_sutun_kemersiz.png`)
9 numaranın çıktısını yükle; kemer ayrı üst katman olup gemi altından geçebilsin diye.

```text
Use the attached island image as the exact base. EDIT ONLY ONE THING: remove the natural sandstone sea-arch bridge completely across the central water channel, including its shadow on the water, and cleanly rebuild the two sheer red cliff faces and the continuous deep sapphire sea channel hidden beneath it. Keep every other pixel area identical: same framing, same camera, same cliffs, sea stacks, scrub, light and sea colour. The central channel must be uninterrupted deep sapphire water from top to bottom with zero rocks. Aspect ratio 1:1, 2K. No text.
```

### 10 · Büyük Mercan Bahçesi (`ada_mercan.png`)
Great Barrier Reef imzası: dar bembeyaz mercan kumu adacığı + önünde suyun altından nefes kesici biçimde okunan devasa doğal yaşayan mercan bahçesi.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, colour palette and object scale. Do NOT copy the harbour layout or outline.

SUBJECT: an unforgettable Australian Great Barrier Reef coral cay island. Above water rises ONLY a slender, curved sandbank of crisp pure-white coral sand with one low iron-red rock outcrop, two wind-sculpted silvery coastal trees, sparse sea grass, a weathered wooden navigation tripod beacon and a tiny plank landing ramp. The true hero lies just beneath the crystal-clear water: extending around the viewer-facing side and flanks spreads a vast, intricate, hyper-realistic submerged LIVING CORAL GARDEN seen sharply through luminous translucent turquoise-to-aqua water—natural earthy coral plates, brain corals, staghorn branches and reef channels in believable muted tones of dusty terracotta, warm ochre, pale rose, olive-green, cream and soft lavender-grey, separated by winding pure-white sand ribbons that fade gradually into deep sapphire ocean. Natural documentary beauty, NEVER neon or glowing.

COMPOSITION: the coral cay and its submerged reef garden sit in the CENTRE, completely surrounded by open deep sapphire sea, with at least 10 percent uniform deep sapphire water on every side so the reef edges dissolve cleanly before the picture borders. Nothing cropped.

SCALE: the dry sand cay is about 130 metres wide inside a ~250 metre reef garden (about 76 percent of frame width).

CAMERA: strict orthographic aerial view, camera tilted down 55 degrees from the horizon, identical to the references. No horizon, no sky.

LIGHT: clear crisp southern afternoon sun from the LEFT and slightly from the BOTTOM; crisp sunlight penetrating the shallow reef water. Neutral white balance.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78 at all four edges, transitioning smoothly from luminous translucent turquoise over the submerged coral reef into uniform deep sapphire well before the edges. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Individual coral ridges, sand ripples underwater, crisp white coral grains, weathered driftwood.

EXCLUDE: ships or boats, fish, turtles, people, animals, birds, neon glowing colours, buildings, palm trees, text, flags, fog, frame, border.
```

### 11 · Beyaz Kum Girdabı (`ada_silika.png`)
Whitsunday / Whitehaven Beach esintisi: okaliptüs tepesinin eteğinden kristal turkuaz sığlığa S çizerek akan bembeyaz silika kum şeritleri.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, colour palette and object scale. Do NOT copy the harbour layout or outline.

SUBJECT: a stunning natural Australian coastal paradise inspired by Whitehaven Beach and Hill Inlet in the Whitsundays. On the upper-left side rises a green-and-ochre rocky headland covered in bright silvery-green eucalyptus forest and weathered red-brown boulders, carrying two tiny weathered bark-roofed lookout shelters on a high ledge. Sweeping gracefully across the entire lower-right and front side stretches a breathtaking natural mosaic of swirling pure-white silica sandbars and curving shallow tidal channels of luminous translucent aqua-turquoise water winding like silk ribbons into the deep sapphire sea. Completely natural, clean, restful and iconic—no town, no port, no cranes.

COMPOSITION: one single island with its swirling silica sandbars in the CENTRE, completely surrounded by open deep sapphire sea, with at least 8 percent uniform deep sapphire water on every side. Nothing cropped.

SCALE: the whole island and sandbar mosaic is about 270 metres wide and fills about 78 percent of the frame width. Mature eucalyptus crowns are about 4.5 percent width.

CAMERA: strict orthographic aerial view, camera tilted down 55 degrees from the horizon, identical to the references. No horizon, no sky.

LIGHT: clear crisp southern afternoon sun from the LEFT and slightly from the BOTTOM; cool cobalt-blue shadows to the RIGHT and slightly UP. Neutral white balance so the silica sand stays crisp luminous white.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, one even tone right to all four edges, opening into bright translucent aqua-turquoise inside the shallow sandbar channels only. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Fine rippled silica sand patterns, airy silvery-green eucalyptus canopies, crisp water-sand transitions.

EXCLUDE: ships or boats, people, animals, birds, palm trees, terracotta tiles, text, flags, fog, frame, border.
```

### 12 · Pembe Tuz Gölü (`ada_pembe.png`)
Lake Hillier esintisi: okaliptüs ve beyaz gövdeli paperbark ormanı ortasında doğal gül-pembe iç göl ve ince beyaz tuz şeridi.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, colour palette and object scale. Do NOT copy the harbour layout or outline.

SUBJECT: an extraordinary real-world Australian island wonder inspired by Lake Hillier in Western Australia. An oblong, forested rocky island ringed by pale red-and-grey granite boulders and dense bright woods of white-trunked paperbark and silvery-green eucalyptus trees. LANDMARK: occupying the entire centre of the island sits a smooth, oval, naturally mineral-tinted DUSTY ROSE-PINK SALT LAKE bordered by a crisp narrow rim of pure white salt crust—a real natural muted strawberry-milk-and-coral pink, believable and painterly, never neon or magenta—separated from the deep sapphire ocean on the lower edge by only a narrow forested sandbar and granite ridge. At one small flat rocky nook on the bottom shore stands a tiny weathered plank landing with three white salt sacks and a small bark storage hut; otherwise untouched wild nature.

COMPOSITION: one single island in the CENTRE, completely surrounded by open sapphire sea, with at least 8 percent empty sea on every side. Nothing cropped.

SCALE: the island is about 260 metres wide and fills about 78 percent of the frame width. Mature eucalyptus crowns are about 4.5 percent width.

CAMERA: strict orthographic aerial view, camera tilted down 55 degrees from the horizon, identical to the references. No horizon, no sky.

LIGHT: clear crisp southern afternoon sun from the LEFT and slightly from the BOTTOM; cool cobalt-blue shadows to the RIGHT and slightly UP. Neutral white balance.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, one even tone right to all four edges, creating dramatic natural contrast against the muted rose-pink inland salt lake. Narrow clear turquoise shallows at the viewer-facing shore only; back shore meets deep sapphire directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Delicate crystalline white salt rim, calm glossy natural pink brine surface, sharp white paperbark trunks and individual eucalyptus leaf crowns.

EXCLUDE: ships or boats, flamingos, animals, people, birds, neon pink glow, palm trees, text, flags, fog, frame, border.
```

### 13 · Küçük Kayalar Sayfası (3:2 · 6 Parça — `serpme.png`)
Adaların arasını dolduran 6 özgün Avustralya kayası ve resif parçası.

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 3:2, 2K. Use the attached images ONLY as reference for camera angle, sharpness, realism, colour palette and object scale. Do NOT copy the harbour layout or outline.

SUBJECT: an asset sheet with exactly SIX separate small Australian coastal sea rocks and reef islets in a clean grid of 3 columns and 2 rows, every one with a completely different outline: (1) a tall slim stratified flame-red sandstone sea stack with a tiny tuft of coastal scrub; (2) a low pale coral-reef rock shelf half-submerged in clear turquoise water with a strip of white sand; (3) a red-ochre boulder islet carrying two wind-bent white-trunked ghost gum eucalyptus trees; (4) a cracked ironstone rock holding a weathered wooden navigation tripod beacon; (5) a flat red-sandstone slab with spiky black grass trees and red earth patches; (6) three close flame-red sea boulders linked underwater by a small submerged coral patch.

COMPOSITION: each rock is centred in its own cell, fills about 60 percent of the cell and never touches the next cell. The same continuous calm deep sapphire sea (#0E4B78) lies behind all six, without grid lines, frames or numbers.

CAMERA: strict orthographic aerial view, camera tilted down 55 degrees from the horizon, identical to the references. No horizon, no sky.

LIGHT: clear crisp southern afternoon sun from the LEFT and slightly from the BOTTOM; cool cobalt-blue shadows to the RIGHT and slightly UP. Neutral white balance.

SEA: calm deep clear sapphire-blue southern ocean close to hex #0E4B78, one even tone right to all four edges, narrow clear turquoise shallows only on the viewer-facing side of each rock. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism. Crisp red sandstone strata, white eucalyptus bark, realistic underwater coral textures.

EXCLUDE: ships or boats, people, animals, birds, text, numbers, grid lines, frames, palm trees, fog, border.
```

## Kara maskesi (her ada ve liman için)
Biten ada resmini tek başına yükle; oranı ada resmiyle aynı olsun. Dosya: `kara_<ad>.png`.

```text
Use the attached island image as the exact base. Turn it into a precise black and white land mask with IDENTICAL framing, size and position. Pure white (#FFFFFF): all dry land above the water line, including cliffs, beaches, sandbars, quays, piers, buildings, trees and every rock that breaks the surface. Pure black (#000000): all water, including shallow turquoise water, submerged coral reefs, submerged sandbars, submerged wreck timbers below water, pools of open sea and navigable channels. Hard clean edges, no grey, no shading, no outlines, no texture, no text.
```
