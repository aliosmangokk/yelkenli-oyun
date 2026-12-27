# Mısır · Altın Delta

**Antigravity için görev:** Bu haritayı baştan sona kur. Önce [01-URETIM.md](01-URETIM.md) dosyasını oku; adımların sırası, kalite sınırları ve oyuna ekleme yöntemi oradadır. Burada yalnız bu haritanın kararları var. Metinler 2026-12-27'de baştan yazıldı: eski promptlarla üretilmiş resimleri kullanma.

## 1. Kimlik
| | |
|---|---|
| Kod | `misir` (JS sabitlerinde `MISIR`) |
| Alt başlık | 13. Harita · Sütunlu Kanal & Batık Piramit |
| Liman | Sütunlu Kanal Limanı |
| Dünyadaki yeri | 13. harita; kuzeyde Santorini, batıda Batı Afrika, doğuda Muson |
| Tek kelime | **heybet** |
| Oyuncunun ilk cümlesi | “Zaman durmuş: taş çok büyük, insan küçük, su hiç ses çıkarmıyor.” |
| Merak kancası | Denizin ortasında yarısı suya batmış bir piramit var; basamakları aşağıda, karanlıkta kayboluyor. |

## 2. Tema
Nil’in yeşili ile çölün altını yan yana, aralarında bıçak gibi bir çizgi. Bir yanda sık hurma, papirüs, mavi keten; bir yanda dalgalı altın kum ve dev taş. Deniz koyu lacivert taşı renginde. Mısır’ı kum değil, **kumun yanındaki canlı yeşil** anlatır; yalnız sarı bir harita olursa olmamıştır.

**Kendine has tarzı: Yeşil çizgi.** Nil kıyısında gerçekten olduğu gibi: sulanan toprak bittiği yerde yeşil bir adımda kesilir, çöl başlar. Yapılı adaların çoğunda bu çizgi görünür. İkinci iz: büyük taşlar kıyıda bitmez, su altında devam eder.

**Beslendiği gerçek yerler:** Nil deltası ve hurmalıkları · Reşid’in kafesli tuğla evleri · Mısır köylerinin güvercin kuleleri · Asvan’daki yarım dikilitaş · Beyaz Çöl · Renkli Kanyon · denizin dibindeki İskenderiye Feneri taşları. Hiçbiri birebir kopya değildir; zaman 1500–1700 arasıdır.

## 3. Renk ve bitki örtüsü
Haritanın adını önce **ağacı ve rengi** söyler, binası sonra gelir. Renkler dolu ve doğal olur: solgun, tozlu, sütlü resim **kabul edilmez**; neon da olmaz.

| | Renk | Nerede |
|---|---|---|
| Hurma (imza) | #3F7A2E taç, #C8702A meyve salkımı | Sık koruluk; tek tek dizilmiş değil |
| Papirüs, saz | #7FA338 | Su kenarı, kanal boyu |
| Çiçek | #4F62B8 mavi keten ve nilüfer, #D2478A zakkum, #C93B2B nar | Tarla, havuz, avlu |
| Kum ve taş | #DDAE5E altın kum, #EFE6D3 beyaz kireçtaşı, #B97A6A pembe granit | Çizginin öte yanı |
| Boya izi | #1F9C97 turkuaz, #B5452E kızıl | Sütun başlıkları, kepenkler |

**Karanın ne kadarı bitki:** doğa adasında %60–80, köy ve şehir adasında %35–50, limanda en az %25. Çöl, kaya, kum ve göl adalarında bu oran aranmaz (`beyazcol`, `kanyon`, `piramit`, `sutunlu`, `fener`, `dikilitas`).

## 4. Hangi kalite nereden
Bu haritalar **ölçüdür, kopya değildir**: biçimleri, yapıları ve imzaları alınmaz.

| Konu | Ölçü | Alınacak | Alınmayacak |
|---|---|---|---|
| Kum ve kayanın dokusu | Baharat (`baharat`) | Kumun dalgası, kayanın katmanı, çakıl: hiçbir yer düz değil | Kerpiç köy, batık sokaklar, tuz adası |
| Yeşilin sıklığı | Baharat’ın mangrovu ve Niflheim (`cam`) | Hurmalık orman gibi sık; ağaç sayılmaz | Çam, mangrov |
| Büyük yapının yalnız duruşu | Fırtına Kıyısı (`karayip`) harap kalesi | Tek dev yapı, çevresi doğa; boşluk heybeti büyütür | Kale |
| Su altına inen gövde | Kuzey (`map2`) buzdağı | Piramidin basamakları aynı böyle derine iner | Buz |
| Ev boyu ve netlik | Endülüs (`endulus`) | Küçük ev, okunan kafes ve tuğla | Kiremit çatı, kemer |

## 5. Haritanın kurgusu
**Nil yolu.** Haritayı kuzeybatıdan güneydoğuya geniş bir su yolu keser: liman → dev kapı → açık su → piramit. Oyuncu kapının altından geçince piramidi karşısında bulur. Yolun iki yanında yeşil adalar, uçlarda çöl adaları durur.

| Yer | Ne için |
|---|---|
| Liman (kuzeybatı) | Başlangıç; önünde papirüs sazlığı, kolay gemiler |
| Dev Kapı (orta kuzey) | Dar geçit ve sahne: altından geçince piramit görünür |
| Orta su | Açık savaş suyu; piramidin önü boş |
| Batık Piramit (doğu orta) | Haritanın odağı; her yerden görünür |
| Papirüs Sazlığı (batı) | Kanallı, saklı kıyı |
| Beyaz Çöl ve Renkli Kanyon (iki uç) | Kimsenin yaşamadığı keşif adaları |
| Yıkık Fener (güney) | Yön taşı |

| Dosya | Ada | Boy | Ana renk | Uzaktan görünen | Yaklaşınca bulunan |
|---|---|---|---|---|---|
| `kapi` | **Dev Kapı** | 340 m | Bal rengi kumtaşı #C99A5B, hurma yeşili | İki dev taş kulenin arasında suyun üstünden geçen tek taş kiriş | Kule dibindeki hurmalık köy · renkli boya izi · kiriş üstünde büyümüş yabani incir |
| `piramit` | **Batık Piramit** | 300 m | Beyaz kireçtaşı #EFE6D3, altın kum | Yarısı denizde duran, tepesi beyaz dev piramit | Su altında inen dev basamaklar · kum dilindeki balıkçı köyü · kırık kaplamanın altındaki sıra sıra taş |
| `tarla` | **Nil Tarlaları** | 270 m | Keten mavisi #5E74C4, yonca yeşili | Mavi, yeşil, altın şeritler halinde ekili ada | Beyaz güvercin kuleleri · su kaldıran ağaç kollar · yarı biçilmiş buğday |
| `papirus` | **Papirüs Sazlığı** | 260 m | Parlak saz yeşili #7FA338, nilüfer mavisi | Kanallarla bölünmüş yemyeşil saz denizi | Saz evler · örülen saz kayık · nilüfer gölcükleri |
| `resid` | **Kafesli Evler** | 250 m | Kızıl kara tuğla #9A4A36, nar kırmızısı | Hurmaların arasında yükselen dar, uzun tuğla evler | Ahşap kafes cumbalar · avlu havuzları · bakırcılar sokağı |
| `beyazcol` | **Beyaz Çöl** | 240 m | Tebeşir beyazı #F3EFE6, altın kum | Altın kumun üstünde kar gibi beyaz kaya mantarları | Tek yeşil pınar · kumda taşlaşmış midyeler · rüzgârın çizdiği dalgalar |
| `kanyon` | **Renkli Kanyon** | 235 m | Gül, mor, amber #B8614A | Boya akmış gibi dalga dalga renkli kaya | Kıvrılan dar yarık · dibindeki gizli hurmalık · rüzgârın oyduğu pencere |
| `dikilitas` | **Yarım Dikilitaş** | 230 m | Pembe granit #B97A6A, akasya sarısı | Kayaya bağlı, yatık duran dev bir taş iğne | Gövdedeki çatlak · kızak yolu ve rampalar · ustaların gölgelik köyü |
| `sutunlu` | **Sütunlu Göl** | 190 m | Boya izli taş, nilüfer #4F62B8 | Yarısı suda duran, çatısı açık sütun ormanı | Suyun altında döşeme · sütun başlıklarında turkuaz izler · sütunlar arasında nilüferler |
| `fener` | **Yıkık Fener** | 150 m | Ağarmış beyaz taş #E9E2D2 | Kırık dev bir fener kulesinin dibi | Denizin dibinde yatan bloklar · içine kurulmuş balıkçı evi · kaparili duvarlar |

Ana liman 445 m genişliğindedir. Boylar bilerek farklıdır; hepsini aynı büyüklüğe getirme. Doğa adaları `--doga` ile ölçülür: `papirus`, `beyazcol`, `kanyon`. Su altı görünen imza adaları: `piramit`, `sutunlu`, `fener`.

## 6. Promptlar
**Her prompt = adanın kendi metni + hemen altına ortak metin.** İkisini de eksiksiz yapıştır; kısaltma, kendi sözlerini ekleme. Bir seferde bir resim.

### Ortak metin (her adanın ve limanın altına)
```text
VIEW: strict orthographic aerial view, tilted 55 degrees down exactly like the attached picture; more roof, treetop and ground than wall, vertical lines parallel, no horizon, no sky.
LIGHT: late golden afternoon in very dry, clean air, long quiet shadows; white limestone stays white, greens stay green. Sun from the LEFT and slightly from the BOTTOM, shadows to the RIGHT and slightly UP, soft and transparent. Neutral white balance.
COLOUR: palm crowns are deep living green, flax and lotus are true blue, oleander and pomegranate are strong red-pink, sand is warm gold with cool shadows in its ripples. The green must be as strong as the gold; the picture is never all yellow or beige, never pale, never neon.
PLANTS AND GROUND: date palms grow in dense groves of different height with heavy orange fruit clusters and dry skirts of old fronds; between them sycamore figs with round dark crowns, acacias, tamarisk with pink plumes, papyrus and reeds at every edge of water, vegetables and clover on the ground. Where watering ends the green stops in one sharp line and rippled sand begins.
SEA: deep dark lapis sea, calm and heavy, close to hex #173A5C; near the shore clear water shows pale silt, sunken stone blocks and reeds before it quickly turns deep; no white surf ring, no bright turquoise ring; one even tone to all four edges.
BUILDINGS, only where mentioned: a living Nile port of about 1600 between far older stone: thick painted columns with papyrus and lotus capitals, sloping smooth stone walls, flat roofs with reed shades; tall merchants houses of red and black patterned brick with wooden lattice bays; white domed dovecote towers; ornament without figures or writing.
FINISH: a real place with age and weather, painted with the realism of a great adventure game, never a toy or an icon, crisp from edge to edge. Forest, rock, paths and houses grow into each other naturally, and there is something to discover wherever the eye stops.
LEAVE OUT: ships and boats on the open water, people, animals, birds, writing, flags, borders, fog, clouds, smoke, places of worship, statues, temples with gods, sphinxes, god figures, pharaoh faces, hieroglyphs, mummies, tombs, mosques, step pyramid, camels.
```

### 6.0 Sütunlu Kanal Limanı (`liman`, 21:9), ilk bu üretilir
Ek resim: `secenekler/kamera_ornegi.jpg`

```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 21:9 ultrawide, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees; do not copy its land, outline or buildings.
The port of columns: the great home harbour of the Nile delta around 1600, laid out in long straight lines by ancient builders and grown green ever since.
The island is long, low and straight-edged, not round and not rocky. From the BOTTOM of the picture a wide straight canal, at least one fifth of the island width, leads into one large rectangular basin in the centre, about one quarter of the island width. Canal and basin are deep, dark and completely empty, so that several tall sailing ships can enter side by side. Quays of pale fitted stone with long stairs enclose the basin on three sides, and a shaded gallery of thick painted columns with papyrus capitals, turquoise and brick red, runs all the way around it. Two plain, tall needles of pink granite stand at the mouth like gateposts.
The harbour lies exactly on the line between river and desert. The whole left half of the island is lush: dense date palm groves with orange fruit clusters, small canals, papyrus, clover and blue flax fields, blue lotus pools, pink oleander, and among them about thirty tall brick houses with wooden lattice bays and white dovecote towers. At one sharp edge behind the basin the green stops, and on the right half rippled golden sand climbs against huge blocks of old stone, half-buried columns and a quarry ramp, with storehouses and workshops in their shade.
On the quays: two big timber cranes with counterweights, bales of linen, copper, clay jars, cedar planks and the ribs of a half-built river ship. Small boats are moored tight along the walls only.
FRAME: one single island in the centre, about 88 percent of the picture width, open sea on all sides, at least 6 percent at the top, left and right and 12 percent at the bottom, nothing cropped, no second island. It is about 445 metres wide in reality: an ordinary house front is only 2.8 percent of the picture width, an ordinary tree crown 2.2 percent.
```

**Özellikle bak:** Dış çizgi uzun ve düzdür. Sol yarı sık yeşil, sağ yarı çöl ve taş; ikisinin arasında net çizgi. `secenekler/misir/ham/liman.jpg` eski deneme: biçimi Endülüs’e benziyor ve neredeyse hiç yeşil yok. Silme, `liman_eski.jpg` diye ayır ve bunu baştan üret.

Bundan sonraki bütün promptlarda ek resim: onaylı limandan kesilen `secenekler/misir/olcu.jpg` (01-URETIM.md 3. adım).

### 6.1 Dev Kapı (`kapi`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
An ancient stone gate over a channel of the sea. Two enormous sloping towers of honey-coloured sandstone stand on two halves of an island, and high above the water between them lies ONE colossal span of stone with a deep curved cornice. The channel beneath runs from the top edge of the island to the bottom edge, about one quarter of the island width; its water is deep, dark, open and completely empty, so that a tall sailing ship can pass.
The walls are smooth but aged: worn joints, broken corners, faded bands of turquoise and red under the cornice, plain, without any figures. A wild fig has taken root on the span and hangs over its edge.
At the feet of the towers life is small and green. On the left half dense date palms, a canal with papyrus and about ten brick and plaster houses with reed-shaded roofs and a white dovecote. On the right half a smaller grove, vegetable beds, eight houses, and behind them the green ends in one clean line where golden sand has drifted against the tower. Long stone stairs go down into the water on both sides.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 340 metres wide in reality: an ordinary house front is only 3.4 percent of the picture width, an ordinary tree crown 2.7 percent.
```

### 6.2 Batık Piramit (`piramit`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A great smooth-sided pyramid stands at the edge of the sea and half of it has gone under. Its back rests on a low island of golden sand; its front corner and the whole face toward the viewer go straight down into the water. Through the clear sea its huge stone courses can be followed, step below step, greener and darker, until they vanish in the deep.
The upper third still wears its polished white limestone skin, broken along a jagged edge; below it the warm, worn rows of inner blocks are visible, with rubble, sand and dry grass on the ledges. It is a real, ancient building with chipped edges, simple and overwhelming in size.
Life around it is small so that the size can be felt: on the sheltered sandbar at the left a grove of date palms, a strip of papyrus and nine little reed and mud-plaster fishing houses with nets on poles. The sand is rippled by the wind, with fallen blocks half buried in it. Nothing else.
FRAME: one single island in the centre, about 82 percent of the picture width including the ground that shows under the water, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 300 metres wide in reality: an ordinary house front is only 3.4 percent of the picture width, an ordinary tree crown 2.6 percent.
```

### 6.3 Papirüs Sazlığı (`papirus`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A green maze rising straight out of the sea. Papyrus taller than a house fills the whole island, bright feathery heads in dense waving masses, cut into soft cushions by winding lanes of dark, still water. Seen from above the lanes branch and meet again like veins in a leaf.
In the wider places lie round pools covered with blue and white lotus and flat leaves. On the few dry spots stand clusters of date palms, a sycamore fig and tamarisk with pink plumes. The colours are fresh: many greens from yellow-green tips to deep green shade.
Five long houses, woven completely of golden reed with arched roofs, sit on low platforms of cut reed; beside them bundles drying in fans, a half-woven reed boat, fish baskets. The outer shore has no rock at all: reeds stand in the shallow water, thin out, and end on a narrow bank of pale silt where a simple plank landing begins.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 260 metres wide in reality: an ordinary house front is only 4.4 percent of the picture width, an ordinary tree crown 3.5 percent.
```

### 6.4 Nil Tarlaları (`tarla`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
The garden of the Nile: a flat, fertile island divided into long narrow fields by dozens of shining little canals. Flax in full blue flower lies beside deep green clover, beside ripening golden wheat that is half cut and standing in sheaves, beside onions, beans and dark soil just watered. The strips follow the curve of the river bank and are never perfectly regular.
Rows and groves of date palms with orange fruit stand along every canal; big sycamore figs shade the crossings. Two hamlets of about ten whitewashed and brick houses each, with flat roofs full of drying fruit. The most striking buildings are five tall white dovecote towers, rounded like beehives, full of small openings and little wooden perches.
Wooden water-lifting poles, straw stacks, linen spread to bleach on the grass. Along the right rim the fields end in one sharp line and a narrow crest of golden dune looks over them. The shore is a low mud bank with reeds, steps and one landing with sheaves.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 270 metres wide in reality: an ordinary house front is only 4.3 percent of the picture width, an ordinary tree crown 3.3 percent.
```

### 6.5 Kafesli Evler (`resid`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A merchants' town of tall, narrow brick houses, four storeys high, pressed together along shady lanes in the middle of a palm forest. Their walls are laid in red and black brick patterns with fine white joints; wooden lattice bays hang out over the lanes, one above the other, each carved differently, some painted green or turquoise. Flat roofs are lived in: reed shades, carpets, drying dates, pots of basil.
About thirty-six houses of different height stand around three small squares. Inner courtyards show pools, pomegranate trees with red fruit, pink oleander and vines. One long covered market street with patched cloth awnings runs down to the quay, with copper pots shining in front of the workshops.
All around, and between the houses, the date palm groves are so thick that the town seems to float in green; small canals bring water through brick arches. The shore is a brick quay with steps, and beside it reeds and leaning palms.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 250 metres wide in reality: an ordinary house front is only 4.6 percent of the picture width, an ordinary tree crown 3.6 percent.
```

### 6.6 Beyaz Çöl (`beyazcol`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A silent desert island where the wind has carved white chalk into shapes. Dozens of bright white rocks stand on rippled golden sand, some like mushrooms on thin stems, some like loaves, fins or broken slabs, from the height of a hut to the height of a tower, all worn smooth and grooved near the ground. They are natural erosion, not sculptures of anything.
The sand between them is alive with detail: fine wind ripples, dark iron pebbles, fossil shells, low white ridges just breaking through the surface. Blue shadows lie on the white stone.
In a hollow a little left of the middle there is one surprise: a small clear spring with a pocket of dense green around it, a dozen date palms, acacias in yellow bloom, reeds and grass, ending in one sharp line where the water no longer reaches. No buildings, no paths. The shore is a low white chalk ledge, broken into blocks that continue pale under the water.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 240 metres wide in reality: an ordinary tree crown is only 3.8 percent of the picture width; there are no houses to show the scale, so keep every tree small.
```

### 6.7 Yarım Dikilitaş (`dikilitas`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
An unfinished giant lies in a quarry of pink granite. A single needle of stone, longer than twenty houses in a row, has been cut free on three sides but is still joined to the rock beneath; a long crack runs through it, and that is why it was never raised. The trench around it is worn by thousands of hammer blows, with ledges, ramps and wooden levers left in place.
The whole island is rounded pink and grey granite, heaped in huge smooth boulders, with a stepped working face on the left and a broad slipway for heavy stones going down to the water. Finished blocks, a half-carved column drum and sledges wait beside it.
Green lives in the cracks and in the shade: thorny acacias covered in yellow blossom, tamarisk with pink plumes, a pocket of date palms around a cistern, and beneath them the stonecutters' hamlet of twelve small houses with reed roofs. The shore is steep, polished granite going down into dark water, with one stone landing.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 230 metres wide in reality: an ordinary house front is only 5 percent of the picture width, an ordinary tree crown 3.9 percent.
```

### 6.8 Sütunlu Göl (`sutunlu`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A hall of columns that the river has taken back. Rows of thick, tall stone columns, with capitals shaped like papyrus and open lotus, stand in shallow clear water; the roof is gone except for a few great beams still lying across the tops. Traces of turquoise, brick red and ochre paint survive under the capitals, simple bands and leaf shapes without figures.
Through the water one can see the paved floor, fallen pieces of column and a broad stairway that leads down, greener and darker, into the deep toward the viewer. Blue lotus and round leaves float between the columns, and papyrus grows where the walls have broken.
The small island behind the hall is a wild garden: old date palms leaning in all directions, a huge sycamore fig whose roots grip a wall, pink oleander, grass. Three little houses of the lotus gatherers stand in the shade with a reed boat pulled up on the bank. The golden desert is only a thin tongue of sand at the right end.
FRAME: one single island in the centre, about 82 percent of the picture width including the ground that shows under the water, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 190 metres wide in reality: an ordinary house front is only 5.3 percent of the picture width, an ordinary tree crown 4.2 percent.
```

### 6.9 Renkli Kanyon (`kanyon`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A rock painted by water and time. The island is one block of layered sandstone, and its layers flow in waves and swirls of rose, deep violet, amber, cream and rust, like wood grain on a huge scale. Seen from above, a narrow canyon winds through the whole block from one side to the other, with curved polished walls, sometimes only a few steps wide.
Where the canyon opens in the middle, a hidden garden lies at the bottom: date palms, a thread of water, reeds and pink oleander, bright against the coloured walls. Natural hollows and one wind-worn window pierce the outer cliff. On the flat tops there are ripples of blown golden sand, scattered dark stones and single acacias in yellow bloom.
The outer cliffs are steep on the left and break down in broad striped steps on the right; at their foot lie fallen blocks showing the same coloured bands, some of them under the clear water. No buildings, no carvings.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 235 metres wide in reality: an ordinary tree crown is only 3.8 percent of the picture width; there are no houses to show the scale, so keep every tree small.
```

### 6.10 Yıkık Fener (`fener`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
All that is left of the tallest lighthouse of the old world. On a small rocky island stands the enormous square base of a white stone tower, broken off at half height, its upper edge ragged, with a spiral ramp visible inside. The rest of the tower lies where it fell: giant blocks, column pieces and a cracked cornice tumbled down the slope and into the sea, where they can be seen through the clear water, heaped on each other and fading into the deep.
People and plants have moved in quietly. Four small houses lean against the sunny side of the ruin with reed shades and fishing nets, using old stones for their walls. Fig trees grow out of the cracks, caper bushes and pink oleander hang over the edges, and a tight group of date palms stands at the landing beneath the wall.
The ground is pale limestone with dry golden grass and yellow flowers. One stone landing, partly ancient, partly mended with timber.
FRAME: one single island in the centre, about 82 percent of the picture width including the ground that shows under the water, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 150 metres wide in reality: an ordinary house front is only 6.7 percent of the picture width, an ordinary tree crown 5.3 percent.
```

### 6.11 Küçük kayalar (`kayalar`, 16:9, altısı tek resimde)
Dosya adları soldan sağa, yukarıdan aşağı: `sutunlar`, `granittop`, `tebesir`, `sazlik`, `kumtepe`, `blokkaya`

```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 16:9, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A sheet of SIX separate small sea rocks in 3 columns and 2 rows, with wide empty sea between them. Each fills about 60 percent of its cell; nothing touches a neighbour or the picture edge; no lines between the cells.
Top row, left to right: 1) three broken stone columns standing on a small sunken platform, plain capitals with papyrus shape, sea grass; 2) two huge smooth pink granite boulders leaning together, with one yellow-flowering acacia; 3) a white chalk rock shaped like a mushroom on a small ledge.
Bottom row, left to right: 4) a small cushion of tall papyrus and reeds on silt, with blue lotus at its edge; 5) a small golden sandbar with three date palms and ripples; 6) a heap of giant cut limestone blocks, partly under water.
Every rock has its own outline, rich natural colour and a narrow foot that disappears into the deep water.
```

## 7. Kod değerleri
### `pisir.js` dizisi
```js
const MISIR = [
  ['liman', -450, -600, 445, 4672],
  ['kapi', -10, -330, 340, 3872, { gecitYari: 44, gecit: [/* resimden okunur, 01-URETIM.md 5. adım */] }],
  ['piramit', 400, 190, 300, 3872, { sol: [170, 340], gecis: [4, 34] }],
  ['papirus', -630, -100, 260, 2944],
  ['tarla', 190, -690, 270, 3072],
  ['resid', 580, -420, 250, 2848],
  ['beyazcol', -480, 390, 240, 2720],
  ['dikilitas', -100, 670, 230, 2624],
  ['sutunlu', 700, -20, 190, 2464, { duz: true, sol: [170, 340], gecis: [4, 34] }],
  ['kanyon', 650, 590, 235, 2656],
  ['fener', 260, 680, 150, 1952, { sol: [170, 340], gecis: [4, 34] }],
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
```
Sıra: [ad, x, z, metre genişlik, piksel]; yukarısı kuzeydir (−z). Karanın resimdeki payı farklı çıkarsa pikseli 01-URETIM.md 6. adımdaki formülle düzelt. Tahmini doku yükü 388 MB (sınır 540).

Kaynak hazırlarken: `DENIZ=23,58,92`. Kalite ölçümünde: `--deniz 23,58,92`.

### `camDenizi.js` deniz ve ışık
```js
// Mısır · Altın Delta: Zaman durmuş: taş çok büyük, insan küçük, su hiç ses çıkarmıyor.
export const MISIR_HAVA = {
  deniz: { koyu: [15, 50, 82], acik: [24, 68, 102], sig: [70, 150, 140], sisSu: [40, 74, 102], sisHava: [126, 120, 112], vurgu: 0xffe0a8, kostik: .05, parilti: .15, dalga: .58, kirisik: .06 },
  derinlik: { harita: 'misir', orta: [34, 102, 118], sig: [72, 146, 134], genislik: 50,
    // kıyının derinliği (m): sarp kayalar derinden yükselir; listede olmayan kaya turkuaz hale yapar
    dik: { liman: 30, kapi: 30, piramit: 30, papirus: 8, tarla: 8, resid: 10, beyazcol: 8, dikilitas: 26, sutunlu: 8, kanyon: 28, fener: 30, sutunlar: 36, granittop: 36, tebesir: 36, sazlik: 12, kumtepe: 12, blokkaya: 36, sutunlar2: 36, granittop2: 36, tebesir2: 36, sazlik2: 12 }, cukur: [] },
  gunes: 0xffdfb0, gunesGuc: 1.55, gok: 0xe9e8e4, zemin: 0x3c4c5a, gokGuc: .82,
  isikli: [1.10, 1.07, 1.02], golge: [.86, .875, .90],
  bulut: { esik: [.62, .86], olcek: .0050, ruzgar: [2.2, .8] }
};
```
Deniz sakin ve koyu kalır. Ada resmindeki su ile oyundaki su arasında ton basamağı görünürse `koyu` ve `acik` değerini en çok ±6 oynat, ada resmini değil. Adalar oyunda resimdekinden solgun görünüyorsa neden sis rengidir: `sisHava` değerini koyulaştır.

### `haritalar.js` kaydı
```js
misir: { id: 'misir', durakNo: /* sıradaki boş sayı */, ad: 'Mısır · Altın Delta', altBaslik: '13. Harita · Sütunlu Kanal & Batık Piramit',
  limanAd: 'Sütunlu Kanal Limanı', limanKoruma: true, doygunluk: 1, acik: true, yaricap: 900, kenarUzunluk: 1800,
  karYagisi: false, tipiDestek: false, auroraDestek: false, ozelAda: true,
  adalar: MISIR_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]), adaGorsel: MISIR_ADALAR,
  liman: { ada: 0, baslangic: { x: -450, z: -450, h: -1.42 }, duvarlar: [], guvenli: { x: -450, z: -458, r: 70 } },
  kameraUzaklik: 1.25, atlasKonum: { x: 50, y: 78 },
  aciklama: 'Zaman durmuş: taş çok büyük, insan küçük, su hiç ses çıkarmıyor. Denizin ortasında yarısı suya batmış bir piramit var; basamakları aşağıda, karanlıkta kayboluyor.' }
```
`baslangic` ve `guvenli` noktası pişirmeden sonra açık suda olmalı; karaya düşerse limanın ağzına kaydır. Harita rengi `#e9c98a`, simgesi 🏺.

### Gemiler (12)
Şimdilik Santorini Beyaz Filosu, **aynı can, hasar ve ödül** ile: 4 gözcü, 4 fırkateyn, 3 kalyon, 1 Talos. Bu haritanın kendi ailesi ayrı iştir, uydurma. Açık noktalar: gözcü [[-700, -280], [-380, -150], [-180, -730], [-110, 60]], fırkateyn [[210, -190], [380, -730], [160, 260], [-180, 450]], kalyon [[740, -570], [-460, 780], [500, 480]], Talos [130, 750]. Karada doğma denemesini yine yap.

## 8. Hava ve canlılık (`client/src/render/misirAtmosfer.js`)
Örnek: `client/src/render/endulusAtmosfer.js`. Kurallar ve sınırlar 01-URETIM.md 9. adımda.

- **Kum tülü (imza):** `beyazcol`, `piramit`, `kanyon` kıyısından denize doğru alçaktan akan 5 ince altın kum bandı; saydamlık en çok .20, hız 5 m/sn.
- **Görüş sınırında altın toz:** 700 küçük zerre, `0xe8cf9c, 0xd9b77a`; geminin 110 m çevresi boş.
- **Papirüs tüyü:** `papirus` ve `tarla` çevresinde 70 beyaz tüy, çok yavaş.
- **Güvercinler:** `tarla` kulelerinden kalkıp dönen 14 kuşluk sıkı küme, 16–20 m/sn, 25 saniyede bir tur.
- **Balıkçıllar:** 3 grup, beşer kuş, açık V, 15–19 m/sn; `papirus`, `liman`, `sutunlu`. `piramit` tepesinde daire çizen tek doğan.
- **Ağır altın parıltı:** `parilti` .15, dalga ve kırışık az. Sis yok.

## 9. Bitti sayılması için
- [ ] Haritanın adını bilmeyen biri tek adaya bakınca **neresi olduğunu** söyleyebiliyor.
- [ ] Renkler dolu: hurma ve papirüs, saz uzaktan okunuyor, hiçbir ada solgun ya da tozlu değil.
- [ ] Her adada "Yaklaşınca bulunan" sütunundaki üç ayrıntı gerçekten görünüyor.
- [ ] Adalar yan yana konunca iki dış çizgi birbirine benzemiyor; hiçbiri Endülüs limanının çizgisi değil.
- [ ] Liman üç yandan sarıyor, ağzı geniş; `kapi` adasının altından iki yönde geçiliyor.
- [ ] Deniz tonu #173A5C çevresinde ve her adanın çevresinde aynı; turkuaz halka yok.
- [ ] 01-URETIM.md sonundaki ortak kabul listesinin tamamı işaretli.
