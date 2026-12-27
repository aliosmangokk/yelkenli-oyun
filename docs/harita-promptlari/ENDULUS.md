# Endülüs — görsel üretim promptları

> **Bitti (2026-12-27):** harita üretildi ve oyuna girdi, yeni görsel üretmeye gerek yok. Son hali `docs/ENDULUS_HARITASI.md` dosyasında. Aşağıdakiler ilk taslaktır; Çelikhane, İpek Hanı, Işık Şehri ve Kurtuba Çarkı kullanılmadı, yerlerine lavanta, portakal, vaha ve beyaz köy geldi. Çelikhaneyi üretme, kullanıcı istemiyor.

Oyundaki yeri: **2. durak**, Karayip ile Santorini arası. Liman adı **Endülüs Limanı**. Kod önerisi: `endulus`.

**Bir cümlede hissi:** Çağının en gelişmiş medeniyeti: saraylar, rasathane, ipek çarşısı, dev su çarkı; sıcağın kırıldığı saatte her yerden su sesi geliyor.

## Neden diğer haritalara benzemeyecek
| | Endülüs | Karışmasın diye |
|---|---|---|
| Yapı | Kızıl kerpiç sur, beyaz ev, **eğimli kiremit çatı**, avlu ve havuz | Santorini'nin mavi kubbesi, Baharat'ın düz damı yok |
| Bitki | Portakal, servi, nar, zeytin, bir adada badem çiçeği | Amazon'un begonvili, Japonya'nın kirazı yok |
| İmza | Akıl ve su: rasathane, su saati, dev çark, avlu havuzu, çizgili kızıl-beyaz kemer | Hiçbir haritamızda bilim ve zanaat adası yok |
| Deniz | Koyu kobalt-petrol `#16405F`, kıyıda dar yeşim sığlık | Niflheim ve Baharat'tan daha mavi |
| Işık | Soldan ve hafif alttan, akşamüstü | Oyunun gemi güneşiyle aynı yön |

Cami, kilise ve ibadet yeri bilerek yok: adaların çevresinde savaşılıyor.

## Nasıl kullanılır
1. Her promptta şu referansları yükle (`secenekler/endulus/referans/`):
   - `1_liman_bicimi_21x9.jpg`: yalnız 1A, 1B ve 1C'de
   - `4_endulus_malzeme.jpg`: 1D ve 1E'de **tek başına**; hilal biçimini kopyalamasın diye ötekileri ekleme
   - `2_kalite_ve_kamera.jpg`: her promptta
   - `3_kaya_ve_isik.jpg`: her promptta
2. Önce **0**, sonra liman (**1D** ve **1E**). Limanı seçmeden adalara geçme.
3. Seçilen limanı bundan sonra her adada ek referans yap. Haritanın tutarlı olmasını en çok bu sağlar.
4. Liman **21:9**, adalar **1:1**. Promptta 2K yazar, çünkü Flow 4K istenince durup soru soruyor. **İndirirken 4K seç.** 8K gerekmez, ölçtük: oyunda daha yumuşak kalıyor.
5. Her ada için iki dosya gerekir: ada resmi ve kara maskesi (en alttaki prompt).

### Antigravity'ye verilecek görev metni
```text
Önce docs/harita-promptlari/00-DUNYA.md dosyasını oku; oyunun dünyasını ve haritaların birbirinden farkını orada öğren. Sonra bu klasördeki docs/harita-promptlari/ENDULUS.md dosyasını oku ve görselleri tek tek üret.
Kurallar:
1. Hiçbir oyun dosyasını değiştirme, git komutu çalıştırma. Yalnız secenekler/endulus/ham/ klasörüne yaz.
2. Her promptu değiştirmeden, kısaltmadan ve çevirmeden kullan. Her istekte secenekler/endulus/referans/ içindeki, promptun üstünde yazan resimleri ekle.
3. Her istekte tek görsel üret. Oranı prompttaki gibi seç. 2K üret, indirirken Flow'un 4K seçeneğini kullan.
4. Sıra: önce 0 (hava karesi), sonra 1D ve 1E. Burada DUR ve benim seçimimi bekle.
5. Seçtiğim liman resmini bundan sonra her adada ek referans olarak yükle. Böylece bütün adalar aynı elden çıkmış görünür.
6. Dosya adı prompt başlığındaki koddur: ada_bahce.png gibi. Aynı adayı yeniden üretirsen eskisini silme: ada_bahce_v2.png.
7. Her görseli kendin kontrol et: kamera dik mi, güneş soldan mı, ada kenara değiyor mu, gemi/insan/yazı var mı. Hata varsa dosyadaki "Düzeltme promptları"ndan uygun olanı kullan, en fazla 3 deneme.
8. Her adadan sonra bana göster; toplu halde bitirip gelme.
```

## 0 · Hava karesi (16:9)
Oyuna girmez. Işığı ve denizi buna göre ayarlarım. Dosya: `hedef_kare.png`

```text
Use Nano Banana. Generate exactly ONE image, 16:9, 2K. Use the attached images ONLY as reference for camera height, detail and realism.

SUBJECT: an in-game moment from an AAA sailing game: one weathered three-masted Andalusian merchant ship with cream lateen sails glides across open deep water between two islands of al-Andalus. At the upper left lies the end of a port town with rust-red walls, whitewashed houses, terracotta roofs, orange trees and cypresses; at the lower right a pale limestone headland with one small square watchtower. The space in the middle belongs to the sea. The ship is about 12 percent of the frame width and leaves a thin natural wake.

MOOD: the hour when the heat breaks. Low honey-coloured sun, long cool shadows, warm sparkle on the water only near the ship, a very light golden haze in the far corner. The viewer should almost smell orange blossom and salt, and want to sail on to see what lies behind the headland.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: deep cobalt-petrol Atlantic water, close to hex #16405F, clear jade green only in narrow shallows below the rocks, fine natural wave pattern.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: people, text, letters, interface, flags with symbols, mosque, church, dome, minaret, fantasy elements, frame, border.
```

## 1 · Ana liman (21:9) — kullanıcının seçtiği yön: D ve E
**1A bir kez denendi** (2026-12-27, Flow, Nano Banana 3): `secenekler/endulus/ham/ada_liman_a_onizleme.jpg`. Kalite iyi, ama hilal biçimi Kuzey ve Santorini'ye benzediği ve yeterince liman hissi vermediği için kullanıcı başka plan istedi. 1A, 1B ve 1C yedekte durur. **1D ve 1E de denendi:** `ada_liman_d_onizleme.jpg`, `ada_liman_e_onizleme.jpg`; ikisi de tuttu, kullanıcının seçimi bekleniyor. Seçilen yeniden üretilirse liman ağzı daha geniş istensin. Denizin üst tarafı açık çıkıyor; oyuna koyarken düzeltilir, bunun için yeniden üretme.

### 1D · Endülüs Limanı · Deniz Kapısı
Mendirekli, havuzlu büyük liman. Gemi kapısı ve kayanın tepesindeki kale ilk bakışta çarpar. Dosya: `ada_liman_d.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 21:9 ultrawide, 2K. Use the attached image ONLY as reference for camera angle, building materials, colours, realism and size of the houses. The harbour layout and the island outline must be COMPLETELY DIFFERENT from it: NOT a crescent, NOT a round bay with a beach, no fortress wall forming an arc.

SUBJECT: a great WORKING SEAPORT of al-Andalus where Spanish, Portuguese and Moorish seafarers meet. The harbour itself is the hero, the town is its background. At first glance the viewer must think: this is a real port. DRAMA: a towering limestone crag rises straight behind the middle of the port, about six houses high, and carries a bold rust-red citadel on its very edge, its walls growing out of the rock; a zigzag stair and a hoisting platform on ropes connect it to the quays. LAYOUT: a geometric, powerful sea-front. Two mighty stone breakwaters of different length and angle reach out from the island toward the bottom of the picture and enclose a broad outer harbour with a wide gap between their heads. The left breakwater ends in a very tall square stone lighthouse with a tiled band, the right one in a round bastion with bronze cannons. In the middle stands the monumental SEA GATE: two massive square towers joined high above the water by a great stone arch with a raised iron portcullis; behind it a deep rectangular inner dock basin cuts into the heart of the town, warehouses standing directly on its quays. To the right of the basin a royal arsenal of five parallel brick ship halls with huge arches opens onto the water; on the slipway in front lies one impressive half-planked wooden galleon hull, ribs exposed, surrounded by scaffolding. Long timber piers divide the left side.

WORKING PORT DETAILS (large and clearly readable): straight quays of heavy worn stone blocks with iron mooring rings, bollards and water stairs; three big old timber treadwheel cranes; long two-storey warehouses with arched doors, open to show stacked goods; rows of barrels, olive-oil jars, wine casks, cotton bales, timber, coiled ropes, anchors and spare masts lying in the yards; sail lofts with canvas spread to dry. About twelve small moored working boats (feluccas and lateen-rigged fishing boats, sails furled) lie tied tightly to the quays INSIDE the inner harbour only.

TOWN: whitewashed houses with pitched terracotta roofs, tall merchant houses with blue-and-white azulejo fronts in faded rose and pale blue, a small market square with orange trees and striped awnings, slender cypresses, one compact rust-red citadel. Varied heights, real lanes and stairs, about 45 separate houses.

COMPOSITION: one single island, about 88 percent of the ultrawide frame width, harbour side facing the BOTTOM of the picture. The entrance is wide and open toward the bottom edge; the open sea in front of it is completely empty and deep, because large sailing ships arrive there. At least 6 percent empty sea above the highest roof and at both sides, at least 12 percent below. Nothing is cropped.

SCALE: the island is about 460 metres wide. An ordinary two-storey house is only about 4 percent of the image width.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: large ships, ships on the open sea, people, animals, birds, text, letters, logos, flags, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent symbol, cross, statues, sandy beach, fantasy architecture, snow.
```

### 1E · Endülüs Limanı · Gizli Yar
İki uçurumun arasına saklanmış liman, tersanesi kayanın içinde. En heyecanlısı. Dosya: `ada_liman_e.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 21:9 ultrawide, 2K. Use the attached image ONLY as reference for camera angle, building materials, colours, realism and size of the houses. The harbour layout and the island outline must be COMPLETELY DIFFERENT from it: NOT a crescent, NOT a round bay with a beach, no fortress wall forming an arc.

SUBJECT: a great WORKING SEAPORT of al-Andalus where Spanish, Portuguese and Moorish seafarers meet. The harbour itself is the hero, the town is its background. At first glance the viewer must think: this is a real port. DRAMA: a smugglers' and navigators' port hidden in a great cleft of a sheer limestone cliff island. LAYOUT: the island is a high rugged plateau split open from the middle to the bottom of the picture by a deep, wide, funnel-shaped inlet of dark blue water that widens to the open sea. Cliffs of different height, tall and overhanging on the left, stepped on the right, drop to stone quays built along their feet. In the cliff at the inner end of the inlet yawn three enormous rock-cut arches: a CAVE ARSENAL, inside which the bow of an unfinished wooden galleon, scaffolding and stacked timber are lit by the low sun. Houses with terracotta roofs, tiled fronts and wooden balconies cling to the cliff ledges in steep stacks, joined by stairs, hanging walkways, rope hoists and one slender stone bridge spanning the back of the cleft. A narrow waterfall drops from the plateau beside the arsenal into the harbour. A rust-red citadel crowns the highest left cliff; on the lower right headland stands a stout round cannon tower with a thick rusty chain hanging down to the water. Umbrella pines, olive trees and wild rosemary grow on the plateau.

WORKING PORT DETAILS (large and clearly readable): straight quays of heavy worn stone blocks with iron mooring rings, bollards and water stairs; three big old timber treadwheel cranes; long two-storey warehouses with arched doors, open to show stacked goods; rows of barrels, olive-oil jars, wine casks, cotton bales, timber, coiled ropes, anchors and spare masts lying in the yards; sail lofts with canvas spread to dry. About twelve small moored working boats (feluccas and lateen-rigged fishing boats, sails furled) lie tied tightly to the quays INSIDE the inner harbour only.

TOWN: whitewashed houses with pitched terracotta roofs, tall merchant houses with blue-and-white azulejo fronts in faded rose and pale blue, a small market square with orange trees and striped awnings, slender cypresses, one compact rust-red citadel. Varied heights, real lanes and stairs, about 45 separate houses.

COMPOSITION: one single island, about 88 percent of the ultrawide frame width, harbour side facing the BOTTOM of the picture. The entrance is wide and open toward the bottom edge; the open sea in front of it is completely empty and deep, because large sailing ships arrive there. At least 6 percent empty sea above the highest roof and at both sides, at least 12 percent below. Nothing is cropped.

SCALE: the island is about 460 metres wide. An ordinary two-storey house is only about 4 percent of the image width.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: large ships, ships on the open sea, people, animals, birds, text, letters, logos, flags, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent symbol, cross, statues, sandy beach, fantasy architecture, snow.
```

### 1A · Endülüs Limanı · Kızıl Hisar
İspanyol, Portekiz ve Endülüs bir arada: kızıl surlar, çinili cepheler, nehir ağzında taş kule. Dosya: `ada_liman_a.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 21:9 ultrawide, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: the main harbour of al-Andalus, the first sight that makes a sailor stop and stare: a rich, busy, sheltered port town on ONE long crescent-shaped island. Behind the town a low limestone ridge carries a long rust-red hill fortress: stepped rammed-earth walls and seven square crenellated towers of different heights, following the terrain, impressive but believable. Below it the town descends to the water in terraces: whitewashed houses with pitched terracotta tile roofs, wooden lattice balconies, inner courtyards with small rectangular pools and glazed tile benches. In the centre, on the quay, an open market square with striped awnings in madder red, indigo and cream, shaded by a neat grid of orange trees full of fruit. Portuguese character is woven into the waterfront: several taller merchant houses in faded rose, ochre-pink and pale blue whose fronts are completely covered in blue-and-white azulejo tiles, wrought-iron balconies with flowers, and a quay paved in black-and-white stone mosaic with a wave pattern. An ornate pale-limestone river tower with carved rope mouldings, small round corner turrets and a low gun terrace stands in the shallow water at the tip of the left arm. Dark slender cypresses rise between the roofs, pomegranate and fig trees lean over walls, and a narrow water channel runs from the fortress down through the town in small steps to the bay.

SHIPYARD (must be clearly readable): on the right arm, three long brick arsenal halls with open pointed-horseshoe arches facing the water; beside them ONE small wooden caravel under construction on a slipway, ribs and keel exposed, under an old timber treadwheel crane, with stacked planks, rope coils and tar barrels. The unfinished ship is modest in size, never larger than two houses.

COMPOSITION: the crescent stretches almost the full width of the ultrawide frame, about 88 percent, long and shallow like the first reference. Both arms curve toward the BOTTOM of the picture and embrace a wide calm bay that opens to the BOTTOM edge. The bay and the whole sea in front of it are completely EMPTY and deep: no rocks, no islets, no breakwater, no pier in the middle, because large sailing ships enter here. Stone quays and short wooden jetties only along the inner shore. At least 6 percent empty sea above the highest roof, at the left and at the right; at least 12 percent below the arms. Nothing is cropped.

SCALE: the island is about 460 metres wide. An ordinary two-storey house is only about 4 percent of the image width. Around 45 to 60 separate houses in three to four rising rows, with real lanes, stairs, small squares and courtyards between them. No large empty ground, and no wall of identical houses: vary height, roof direction, plaster tone and courtyard size.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 1B · Endülüs Limanı · Nehir Kapısı
Suyu öne alan seçenek: şehrin ortasından kanal akar. Dosya: `ada_liman_b.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 21:9 ultrawide, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: the main harbour of al-Andalus, the first sight that makes a sailor stop and stare: a rich, busy, sheltered port town on ONE long crescent-shaped island. A tidal canal enters the middle of the town and splits it in two white quarters, crossed by three modest humped brick-and-stone bridges at different heights. On the left bank a great wooden waterwheel, a noria about three houses tall, lifts water onto a short brick aqueduct that runs behind the roofs. On the right bank a merchants' inn with a large square galleried courtyard, two storeys of slender horseshoe arches and a pool in the middle. Low rust-red town walls with square towers climb the hill on both sides and close behind the town. Riverside gardens with orange, lemon and pomegranate trees, rows of cypresses, dyers' yards with vats of indigo, saffron and madder red, and drying cloths on roof terraces give strong small notes of colour.

SHIPYARD (must be clearly readable): on the right arm, three long brick arsenal halls with open pointed-horseshoe arches facing the water; beside them ONE small wooden caravel under construction on a slipway, ribs and keel exposed, under an old timber treadwheel crane, with stacked planks, rope coils and tar barrels. The unfinished ship is modest in size, never larger than two houses.

COMPOSITION: the crescent stretches almost the full width of the ultrawide frame, about 88 percent, long and shallow like the first reference. Both arms curve toward the BOTTOM of the picture and embrace a wide calm bay that opens to the BOTTOM edge. The bay and the whole sea in front of it are completely EMPTY and deep: no rocks, no islets, no breakwater, no pier in the middle, because large sailing ships enter here. Stone quays and short wooden jetties only along the inner shore. At least 6 percent empty sea above the highest roof, at the left and at the right; at least 12 percent below the arms. Nothing is cropped.

SCALE: the island is about 460 metres wide. An ordinary two-storey house is only about 4 percent of the image width. Around 45 to 60 separate houses in three to four rising rows, with real lanes, stairs, small squares and courtyards between them. No large empty ground, and no wall of identical houses: vary height, roof direction, plaster tone and courtyard size.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 1C · Endülüs Limanı · Beyaz Teraslar
En dik ve en dramatik olan: beyaz şehir uçurumun kenarına tırmanır. Dosya: `ada_liman_c.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 21:9 ultrawide, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: the main harbour of al-Andalus, the first sight that makes a sailor stop and stare: a rich, busy, sheltered port town on ONE long crescent-shaped island. The town climbs a dramatic pale limestone amphitheatre: brilliant whitewashed houses with weathered terracotta roofs stacked on natural rock ledges, stairs and arched passages cut between them, flower pots with red geraniums on blue-painted sills. The highest ledge carries a compact rust-red citadel with one broad square keep and two lower towers. A thin natural waterfall drops beside it into a stepped water garden with long narrow pools and clipped myrtle hedges, then flows to the harbour. Along the quay a line of arched warehouses, a fish market with striped awnings and a small orange-tree square. Umbrella pines and cypresses crown the cliffs, olive trees hold on to the dry outer slopes.

SHIPYARD (must be clearly readable): on the right arm, three long brick arsenal halls with open pointed-horseshoe arches facing the water; beside them ONE small wooden caravel under construction on a slipway, ribs and keel exposed, under an old timber treadwheel crane, with stacked planks, rope coils and tar barrels. The unfinished ship is modest in size, never larger than two houses.

COMPOSITION: the crescent stretches almost the full width of the ultrawide frame, about 88 percent, long and shallow like the first reference. Both arms curve toward the BOTTOM of the picture and embrace a wide calm bay that opens to the BOTTOM edge. The bay and the whole sea in front of it are completely EMPTY and deep: no rocks, no islets, no breakwater, no pier in the middle, because large sailing ships enter here. Stone quays and short wooden jetties only along the inner shore. At least 6 percent empty sea above the highest roof, at the left and at the right; at least 12 percent below the arms. Nothing is cropped.

SCALE: the island is about 460 metres wide. An ordinary two-storey house is only about 4 percent of the image width. Around 45 to 60 separate houses in three to four rising rows, with real lanes, stairs, small squares and courtyards between them. No large empty ground, and no wall of identical houses: vary height, roof direction, plaster tone and courtyard size.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

## Adalar (1:1)
13 ada, üç grup. Yaşayan adaların her birinde küçük bir taş rıhtım ve o adanın sattığı mal görünür; böylece adalar arasında ticaret olduğu yazı okumadan anlaşılır. (Bu yalnız görüntüdür, oyuna yeni ticaret kuralı eklemez.)

**Denenen dört ada** (2026-12-27, Flow): `ada_kizilsaray`, `ada_yildizevi`, `ada_ipekhani`, `ada_celik` (`secenekler/endulus/ham/*_onizleme.jpg`). Bina çeşitliliği tuttu. Dördünde rıhtım, vinç ve kaya aynı çıktığı için her adaya ayrı iskele ve kıyı tarifi eklendi; kırmızı nehir de pas rengine çekildi.

| Grup | Adalar | Malı |
|---|---|---|
| Tarih ve bilim | Kızıl Saray · Kemerli Boğaz · Yıldız Evi · Işık Şehri | Halı ve sedir · deri ve şarap · harita ve usturlap · mermer ve cam |
| Zanaat ve ticaret | İpek Hanı · Kurtuba Çarkı · Çini Ocakları · Çelikhane · Tuz ve Yel | İpek · kâğıt · çini · kılıç ve top · tuz |
| Doğa ve efsane | Uçurum Köyü · Herkül Kayası · Badem Vadisi · Işık Mağarası | Az yapı, bol nefes |

### Tarih ve bilim
Oyuncunun "burası büyük bir medeniyet" dediği dört yer.

### 2 · Kızıl Saray
Gırnata'daki Elhamra ve Generalife bahçelerinden. Haritanın en görkemli adası. Dosya: `ada_kizilsaray.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: a hilltop palace-city inspired by the Alhambra and the Generalife of Granada. A long wooded limestone ridge carries plain rust-red outer walls and strong square towers; the surprise is inside: three open courts seen clearly from above. The first has a long still pool between myrtle hedges, mirrored by a white arcade of seven arches; the second is a jewel-like court of slender paired white columns with four thin water channels meeting at a round marble basin; the third is a garden of oranges and roses. One tall square throne tower dominates. A separate white summer residence on the right slope is joined to the palace by a cypress avenue and a stair whose handrails carry running water. Below the walls elm and pomegranate woods and a small quarter of artisans. The outline is long, like a ship, with a sharp prow on the left.

CIVILISATION: this is the most advanced country of its age, rich, learned and well kept, around the year 1500. Buildings are inventive and different from each other, designed by real architects: horseshoe and many-lobed arches, voussoirs alternating brick red and white stone, slim paired marble columns, carved stucco screens, cedar eaves and lattice bays, roof-top lookout pavilions, tiled dadoes, courtyards with running water, clever wooden and stone machines. BALANCE: exactly ONE landmark dominates the island; around it stand three or four special buildings with their own silhouette, and the rest are modest ordinary houses. Rich in ideas, calm in composition: open ground, gardens and rock leave the eye room to rest.

TRADE: at the shore facing the bottom of the picture lies one small landing place, different from every other island: a ceremonial water gate with a broad marble stair going down into the water between two low carved pillars, no crane. Beside it stand the goods this island sells: carved cedar chests, rolled carpets, baskets of pomegranates and oranges. The approach water is clear and empty. SHORE: pale limestone crag with a wide natural sea cave on the left and wooded slopes reaching the water on the right.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 330 metres wide and fills about 80 percent of the frame width. An ordinary two-storey house is about 5 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 3 · Kemerli Boğaz (altından gemi geçer)
Ronda'daki uçurum köprüsü. Haritanın imza geçidi; köprü ayrı katman olacağı için 3b'yi de üret. Dosya: `ada_bogaz.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: a proud cliff city inspired by Ronda, on a high limestone island split in two by a deep straight gorge of navigable sea water. The channel runs from the TOP of the island to the BOTTOM, is about one fifth of the island width, open at both ends, deep blue and completely free of rocks, so a tall sailing ship can pass. A monumental stone bridge spans the gorge high above the water: one tall central arch with two small side arches, with a windowed guard chamber above the crown of the arch. On the left cliff the old town: a mansion with a hanging terrace garden, a tiled public bath house with rows of small star-shaped skylights in its low vaults, stacked white houses with terracotta roofs. On the right cliff the merchants' quarter: arcaded mansions, a covered lookout gallery on the edge, a zigzag water-stair cut inside the cliff wall down to a hidden landing. Sheer layered cliffs with caves and hanging shrubs.

CIVILISATION: this is the most advanced country of its age, rich, learned and well kept, around the year 1500. Buildings are inventive and different from each other, designed by real architects: horseshoe and many-lobed arches, voussoirs alternating brick red and white stone, slim paired marble columns, carved stucco screens, cedar eaves and lattice bays, roof-top lookout pavilions, tiled dadoes, courtyards with running water, clever wooden and stone machines. BALANCE: exactly ONE landmark dominates the island; around it stand three or four special buildings with their own silhouette, and the rest are modest ordinary houses. Rich in ideas, calm in composition: open ground, gardens and rock leave the eye room to rest.

TRADE: at the shore facing the bottom of the picture lies one small landing place, different from every other island: a hidden landing cut into the foot of the cliff inside a rock niche, goods lifted by a rope hoist from above. Beside it stand the goods this island sells: saddles and tooled leather, wine casks, bales of wool. The approach water is clear and empty. SHORE: tall layered cliffs, almost no loose boulders.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 330 metres wide and fills about 80 percent of the frame width. An ordinary two-storey house is about 5 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 3b · Aynı ada, köprüsüz
3 numaranın çıktısını yükle. Gemi köprünün altından geçerken köprüyü ayrı çizebilmem için gerekli. Dosya: `ada_bogaz_koprusuz.png`

```text
Use the attached island image as the exact base. EDIT ONLY ONE THING: remove the stone bridge completely, including both bridge piers and its shadow, and rebuild the two natural cliff edges and the open sea channel that were hidden behind it. Keep every other pixel area identical: same framing, same camera, same size and position of the island, same houses, trees, cliffs, light and sea colour. The channel must be continuous deep blue water from the top opening to the bottom opening, without rocks. Aspect ratio 1:1, 2K. No text.
```

### 4 · Yıldız Evi
Kurtuba ve Tuleytula bilginleri: rasathane, kütüphane, su saati ve İbn Firnas'ın uçuş kanadı. En yaratıcı ada. Dosya: `ada_yildizevi.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: an island of science, home of the astronomers, map makers and inventors of Cordoba and Toledo. Landmark: an open round OBSERVATORY terrace on the summit, paved with an enormous engraved stone astrolabe disc, with a tall curved masonry quadrant arc, a bronze armillary sphere and a sundial wall. Next to it a slim square tower, on whose open top platform a large bird-like glider wing of willow ribs and pale silk rests on a wooden launching ramp, as built by the inventor Ibn Firnas. Below, a long two-storey library around a courtyard, with a reading arcade of striped red and white arches and a roof lantern of glass and wood; a water-clock house with two round basins and small bronze pipes; a physic garden laid out in neat numbered-looking beds without any numbers; a workshop where chart tables and a half-built globe stand under an awning. The island rises in three circular terraces like a spiral shell.

CIVILISATION: this is the most advanced country of its age, rich, learned and well kept, around the year 1500. Buildings are inventive and different from each other, designed by real architects: horseshoe and many-lobed arches, voussoirs alternating brick red and white stone, slim paired marble columns, carved stucco screens, cedar eaves and lattice bays, roof-top lookout pavilions, tiled dadoes, courtyards with running water, clever wooden and stone machines. BALANCE: exactly ONE landmark dominates the island; around it stand three or four special buildings with their own silhouette, and the rest are modest ordinary houses. Rich in ideas, calm in composition: open ground, gardens and rock leave the eye room to rest.

TRADE: at the shore facing the bottom of the picture lies one small landing place, different from every other island: a round stone jetty shaped like a compass disc with a short arm, one slim swinging boom. Beside it stand the goods this island sells: rolled sea charts in leather tubes, brass astrolabes in open crates, stacks of bound books. The approach water is clear and empty. SHORE: three circular man-made sea walls growing out of low rock.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 240 metres wide and fills about 77 percent of the frame width. An ordinary two-storey house is about 7 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 5 · Işık Şehri
Medinetüzzehra: bir ömür yaşayıp yıkılan saray şehri. Batık imparatorluk hikâyesine bağlanır. Dosya: `ada_isiksehri.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: the half-lost palace city inspired by Medina Azahara near Cordoba, once the brightest city of the west. Three broad terraces descend a green hill toward the sea. The top and left parts are romantic ruins: rows of red-and-white striped horseshoe arches standing free without a roof, fallen marble columns, broken tiled floors with young fig trees growing through, a dry square pool. The right part is being carefully restored: one great reception hall with a new terracotta roof, rose and pale-blue marble columns, wooden scaffolding and stone-cutters' yards. The lowest terrace has sunk: under the clear jade shallow water the plan of drowned courtyards, a paved street and column bases can be clearly read. Wild poppies, umbrella pines and cypresses.

CIVILISATION: this is the most advanced country of its age, rich, learned and well kept, around the year 1500. Buildings are inventive and different from each other, designed by real architects: horseshoe and many-lobed arches, voussoirs alternating brick red and white stone, slim paired marble columns, carved stucco screens, cedar eaves and lattice bays, roof-top lookout pavilions, tiled dadoes, courtyards with running water, clever wooden and stone machines. BALANCE: exactly ONE landmark dominates the island; around it stand three or four special buildings with their own silhouette, and the rest are modest ordinary houses. Rich in ideas, calm in composition: open ground, gardens and rock leave the eye room to rest.

TRADE: at the shore facing the bottom of the picture lies one small landing place, different from every other island: a half-sunken old marble quay, its left half under clear water, a new timber jetty on the right. Beside it stand the goods this island sells: marble blocks and columns on rollers, crates of old tiles, coloured glass vessels in straw. The approach water is clear and empty. SHORE: soft green slope and a flat shore of fallen marble blocks, no cliffs.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 280 metres wide and fills about 78 percent of the frame width. An ordinary two-storey house is about 6 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### Zanaat ve ticaret
Her biri tek bir malla anılır; yapılar o işe göredir.

### 6 · İpek Hanı
Gırnata'nın kervansarayı ve ipek çarşısı. Ticaretin kalbi: adaların malları burada buluşur. Dosya: `ada_ipekhani.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: the great trading island where the goods of all neighbouring islands meet. Landmark: a grand square four-storey merchants' inn inspired by the Corral del Carbon of Granada, open courtyard in the centre with galleries on every floor, a tall carved horseshoe gateway facing the viewer. Around it a dense covered silk market: narrow bazaar lanes roofed with wooden slats and coloured cloth in madder red, indigo, saffron and pistachio; a money-changers' arcade with striped arches; a weighing house with a huge wooden balance beam; a silk dyers' yard with a honeycomb of round stone vats filled with natural colours, and long freshly dyed silk banners without symbols drying on frames in the wind. Mulberry trees shade the small squares. The island is compact and almost rectangular, with stone quays on three sides, very different from a natural rock.

CIVILISATION: this is the most advanced country of its age, rich, learned and well kept, around the year 1500. Buildings are inventive and different from each other, designed by real architects: horseshoe and many-lobed arches, voussoirs alternating brick red and white stone, slim paired marble columns, carved stucco screens, cedar eaves and lattice bays, roof-top lookout pavilions, tiled dadoes, courtyards with running water, clever wooden and stone machines. BALANCE: exactly ONE landmark dominates the island; around it stand three or four special buildings with their own silhouette, and the rest are modest ordinary houses. Rich in ideas, calm in composition: open ground, gardens and rock leave the eye room to rest.

TRADE: at the shore facing the bottom of the picture lies one small landing place, different from every other island: long straight stone quays on three sides with two double cranes and wide steps. Beside it stand the goods this island sells: bolts of coloured silk, spice sacks, sealed jars, weighing scales, stacked trade chests. The approach water is clear and empty. SHORE: built stone edge everywhere, natural rock only at the back left corner.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 260 metres wide and fills about 78 percent of the frame width. An ordinary two-storey house is about 7 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 7 · Kurtuba Çarkı
Nehirdeki dev su çarkı ve kâğıt değirmeni. Avrupa'ya kâğıdı Endülüs öğretti. Dosya: `ada_noria.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: an island of water engineering inspired by the river mills of Cordoba. A clear stream drops through the island in stepped weirs. Landmark: one giant wooden waterwheel, as tall as four houses, dark wet timber and iron, beside a crenellated stone mill tower; it lifts water into a brick aqueduct with uneven arches that crosses the whole island. Along the aqueduct stand paper mills with tall wooden drying lofts, whose open shutters show hundreds of white paper sheets hanging in rows; rows of wooden stamping hammers under a shed; a bookbinders' house; terraced water gardens, rice beds and round cisterns below. Willows, white poplars and pink oleander. The shape is flat and wide with a ragged reedy shore on the left and a rocky weir on the right.

CIVILISATION: this is the most advanced country of its age, rich, learned and well kept, around the year 1500. Buildings are inventive and different from each other, designed by real architects: horseshoe and many-lobed arches, voussoirs alternating brick red and white stone, slim paired marble columns, carved stucco screens, cedar eaves and lattice bays, roof-top lookout pavilions, tiled dadoes, courtyards with running water, clever wooden and stone machines. BALANCE: exactly ONE landmark dominates the island; around it stand three or four special buildings with their own silhouette, and the rest are modest ordinary houses. Rich in ideas, calm in composition: open ground, gardens and rock leave the eye room to rest.

TRADE: at the shore facing the bottom of the picture lies one small landing place, different from every other island: a timber staithe on piles beside a mill sluice, flat barges' ramps without boats. Beside it stand the goods this island sells: reams of white paper tied with cord, leather book covers, sacks of rice. The approach water is clear and empty. SHORE: reed beds, gravel banks and low weirs, no cliffs.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 250 metres wide and fills about 78 percent of the frame width. An ordinary two-storey house is about 7 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 8 · Çini Ocakları
İşbiliye'nin Triana çinicileri. Adanın kendisi bir vitrin: her duvar başka desen. Dosya: `ada_cini.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: the tile makers' island inspired by Triana in Seville. Landmark: a cluster of five tall bottle-shaped brick kilns of different heights on a low hill, cold and clean, without smoke. Around them inventive workshop houses that serve as their own showroom: each facade, stair riser, bench and garden wall is covered in a different hand-painted tile pattern of cobalt, copper green, honey and white, kept in calm areas next to plain whitewash. Drying yards with ordered rows of bowls and tiles on boards, a clay pit in soft pink and grey layers, a glaze mill turned by a wooden wheel, a sunken tiled plaza with a small round fountain in the centre. Lemon trees in big glazed pots, bougainvillea-free walls with jasmine. The outline is a rounded triangle with a clay cliff on the right.

CIVILISATION: this is the most advanced country of its age, rich, learned and well kept, around the year 1500. Buildings are inventive and different from each other, designed by real architects: horseshoe and many-lobed arches, voussoirs alternating brick red and white stone, slim paired marble columns, carved stucco screens, cedar eaves and lattice bays, roof-top lookout pavilions, tiled dadoes, courtyards with running water, clever wooden and stone machines. BALANCE: exactly ONE landmark dominates the island; around it stand three or four special buildings with their own silhouette, and the rest are modest ordinary houses. Rich in ideas, calm in composition: open ground, gardens and rock leave the eye room to rest.

TRADE: at the shore facing the bottom of the picture lies one small landing place, different from every other island: a curved landing whose steps are covered with patterned tiles, a small hand winch. Beside it stand the goods this island sells: stacks of patterned tiles packed in straw, glazed jars and bowls, clay blocks. The approach water is clear and empty. SHORE: soft pink and grey clay banks with a little gravel beach.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 220 metres wide and fills about 76 percent of the frame width. An ordinary two-storey house is about 8 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 9 · Kızıl Nehir Çelikhanesi
Tuleytula çeliği ile Huelva'daki gerçek kızıl nehir bir arada. En sert ve en renkli ada. Dosya: `ada_celik.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: a swordsmiths' island that joins the steel of Toledo with the real mineral river Rio Tinto. A winding river of dark rust-red to tea-brown water runs from an open terraced ore mine through rust, ochre, plum and pale sulphur-green crusts and dissolves in jade water at the sea. Landmark: a fortress-like foundry on the rock spur above the river, massive granite and brick, stepped buttresses, four square chimneys without smoke, a big wooden wheel driving trip hammers. Around it steep lanes of armourers' houses with blackened timber doors, a proving yard with racks of shining blades, helmets and breastplates, a bronze cannon casting pit with two finished cannon barrels on a cradle, an ore railway of wooden tracks crossing the red river on a trestle bridge. Stone pines on grey slopes. The river colours are natural oxidised minerals: earthy, wet, layered. NOT lava, not glowing, not blood.

CIVILISATION: this is the most advanced country of its age, rich, learned and well kept, around the year 1500. Buildings are inventive and different from each other, designed by real architects: horseshoe and many-lobed arches, voussoirs alternating brick red and white stone, slim paired marble columns, carved stucco screens, cedar eaves and lattice bays, roof-top lookout pavilions, tiled dadoes, courtyards with running water, clever wooden and stone machines. BALANCE: exactly ONE landmark dominates the island; around it stand three or four special buildings with their own silhouette, and the rest are modest ordinary houses. Rich in ideas, calm in composition: open ground, gardens and rock leave the eye room to rest.

TRADE: at the shore facing the bottom of the picture lies one small landing place, different from every other island: a heavy iron-bound timber pier where the ore railway ends at a loading chute. Beside it stand the goods this island sells: sword crates, anchors, bronze cannon barrels on sledges, copper ingots. The approach water is clear and empty. SHORE: dark slate-grey crags streaked with rust, sharper and darker than other islands.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 270 metres wide and fills about 78 percent of the frame width. An ordinary two-storey house is about 6 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 10 · Tuz ve Yel
Pembe, beyaz ve gök mavisi su aynaları; üstünde yel değirmenleri. Uzaktan bile tanınır. Dosya: `ada_tuzla.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: a very low, flat salt-works island, organised with great skill. Most of its surface is a patchwork of about thirty shallow salt pans divided by thin clay banks, each a slightly different real mineral tone: pale rose, dusty coral, milky white, soft sky blue and olive. Landmark: three white cylindrical windmills with dark conical wooden roofs and lattice sails, standing on the banks and turning wooden Archimedes screws that lift the water from pan to pan. Rows of small white salt cones, plank walkways, stone sluice gates with carved horseshoe arches, one long salt store with a rhythm of nine white gables, and the elegant arcaded house of the salt master with a small lookout pavilion on its roof. Glasswort in deep red and green on the ragged marsh shore. The pinks are natural and muted, not neon. The outline is irregular, like a torn sheet of paper.

CIVILISATION: this is the most advanced country of its age, rich, learned and well kept, around the year 1500. Buildings are inventive and different from each other, designed by real architects: horseshoe and many-lobed arches, voussoirs alternating brick red and white stone, slim paired marble columns, carved stucco screens, cedar eaves and lattice bays, roof-top lookout pavilions, tiled dadoes, courtyards with running water, clever wooden and stone machines. BALANCE: exactly ONE landmark dominates the island; around it stand three or four special buildings with their own silhouette, and the rest are modest ordinary houses. Rich in ideas, calm in composition: open ground, gardens and rock leave the eye room to rest.

TRADE: at the shore facing the bottom of the picture lies one small landing place, different from every other island: a very long thin plank pier on many posts reaching out over the shallows. Beside it stand the goods this island sells: white salt cones, salt sacks, barrels of salted tuna, olive-oil jars. The approach water is clear and empty. SHORE: flat marsh shore with salt crust and glasswort, no rocks at all.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 260 metres wide and fills about 79 percent of the frame width. An ordinary two-storey house is about 7 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### Doğa ve efsane
Göz burada dinlenir. Saraylar bu boşluk sayesinde etkileyici kalır.

### 11 · Uçurum Köyü
Endülüs'ün meşhur beyaz köyleri; Santorini'ye benzemesin diye eğimli kiremit çatı ve kaya altı evler var. Dosya: `ada_beyazkoy.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: a white village built along and UNDER a huge overhanging limestone brow. The long bent rock shelters a street of cave houses whose back walls are the cliff itself; in front, two more rows of whitewashed houses with pitched terracotta roofs step down toward a tiny stone landing. Blue shutters, red geraniums, tiled fountain, vine pergola across the lane, almond and fig trees in walled plots, prickly pear on the dry slope. The island is long and curved like a bent bow, high on the right and low on the left. Absolutely no flat roofs and no blue domes.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 230 metres wide and fills about 76 percent of the frame width. An ordinary two-storey house is about 7 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 12 · Herkül Kayası
Boğazı bekleyen dev kaya. Denizcinin 'dünyanın kapısı' dediği yer. Dosya: `ada_herkul.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: one colossal limestone rock, the legendary gate of the known world. A sheer pale-grey wall rises on the right side like the bow of a giant ship, while the left side falls in steep green slopes of wild olive and dwarf palm. Horizontal strata, rock-fall scars, sea caves at the foot. A narrow zigzag path climbs to one small, old, square signal tower on the summit; a tiny stone hut and cistern halfway up. Almost no other buildings: the feeling of awe comes from the rock itself. The rock stays inside the frame with clear sea above its summit.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 260 metres wide and fills about 74 percent of the frame width. An ordinary two-storey house is about 6 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 13 · Badem Vadisi
Endülüs efsanesi: kar özleyen Rumeykiyye için tepeye badem ağaçları dikilir, çiçekleri kar gibi görünür. Dosya: `ada_badem.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: a small horseshoe valley filled with old almond trees in full early-spring bloom: airy white and very pale pink blossom, dark twisted trunks, fallen petals lying like thin snow on fresh green grass and on the stone path. In the middle one small open garden pavilion with a terracotta roof on slim marble columns beside a round pool. Grey limestone crags protect the valley from behind, two or three cypresses mark the path, a hidden sandy landing lies in front. The blossoms are loose and natural, individual branches can be seen; it must not look like Japanese cherry trees or cotton balls.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 210 metres wide and fills about 74 percent of the frame width. An ordinary two-storey house is about 8 percent of the image width; doors, stairs and trees match that size. Use many ordinary buildings of that size instead of a few giant ones.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 14 · Işık Mağarası
Algarve kıyısındaki gibi tavanı açık deniz mağarası. Dosya: `ada_magara.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 1:1, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: a wild sea-carved cliff island with no buildings. Its flat top is covered with dry grass, wild fennel and small umbrella pines, and is pierced by one large round natural opening. Through the opening we look down into a sunlit sea cave with a hidden crescent of pale sand and glowing clear green water. On the side facing the viewer two tall natural arches lead from the open sea into the cave. Layered cliffs in warm rust, pinkish cream and pale grey with fossil bands, sharp vertical erosion grooves, two sea stacks attached closely to the main island.

COMPOSITION: one single island in the CENTRE, completely surrounded by open water, with at least 8 percent empty sea on every side. Nothing is cropped. No second island and no loose rocks near the picture edges.

SCALE: the land is about 190 metres wide and fills about 72 percent of the frame width. A mature tree crown is about 5 percent of the image width, so the rock reads as large and real.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

### 15 · Küçük kayalar (altısı tek resimde)
Adaların arasını dolduran küçük parçalar. Dosya: `serpme.png`

```text
Use Nano Banana. Generate exactly ONE image. Aspect ratio 3:2, 2K. Use the attached images ONLY as reference for camera angle, level of detail, realism and object scale. Do NOT copy their buildings, colours of architecture, snow, or island outline. The architecture and plants below are new.

SUBJECT: an asset sheet with exactly SIX separate small sea rocks in a clean grid of 3 columns and 2 rows, all from the coast of southern Spain, every one with a different outline: (1) a low limestone shelf with two wind-bent umbrella pines; (2) a slim sea stack with a small natural hole; (3) a sandy islet with dwarf palms and driftwood; (4) a cracked rock carrying the stump of an old square red watchtower; (5) a rounded rock with a wild olive tree and yellow broom flowers; (6) three close reddish boulders joined under water by one reef.

COMPOSITION: each rock is centred in its own cell, fills about 60 percent of the cell and never touches the next cell. The same continuous sea lies behind all six, without grid lines, frames or numbers.

CAMERA: strict orthographic aerial view for a top-down sailing game, camera tilted down 55 degrees from the horizon, identical to the references. We see roofs and also the front walls that face the bottom of the picture. Parallel lines stay parallel: no perspective convergence, no horizon, no sky, no tilt-shift blur. Everything from the nearest rock to the farthest roof is equally sharp.

LIGHT: clear warm Andalusian late-afternoon sun coming from the LEFT and slightly from the BOTTOM of the picture. Left-facing and viewer-facing walls and cliffs glow warmly; shadows fall to the RIGHT and slightly UP, medium long, soft-edged, cool blue-violet and transparent, never black. Neutral white balance: whitewash stays clean white, no yellow or sepia wash over the picture.

SEA: calm deep cobalt-petrol Atlantic water, close to hex #16405F, one even tone right to all four edges, only very fine natural ripples. No vignette, no lighter top or darker bottom. At the shore facing the viewer the rock visibly continues down under the surface: submerged boulders, pale sand and seagrass fading through clear jade green into the deep blue. This shallow band is narrow and irregular, not a glowing ring. The back shore meets deep water directly. No white surf, no painted foam.

DETAIL AND MATERIALS: AAA game environment art, painterly realism, a believable real place weathered by salt and sun. Every terracotta barrel tile, limestone crack, wooden beam and tree crown can be read individually. Chipped lime plaster, rust-red rammed-earth walls with faint horizontal courses and small putlog holes, narrow brick bands, cedar doors and lattice, a few small accents of cobalt, green and white glazed tile. Leaves have lit tops and open shadows so trees never turn into dark blobs. Colours are rich but natural. It must NOT look like a toy, plastic diorama, mobile-game icon, cartoon or 3D-printed model.

EXCLUDE: ships and boats on the water, people, animals, birds, text, letters, logos, flags, map pins, frame, border, fog, clouds, cloud shadows, smoke, lamp glow, mosque, church, dome, minaret, crescent, cross, statues, palace of fantasy scale, snow, black pagodas.
```

## Kara maskesi (her ada ve liman için)
Biten ada resmini tek başına yükle; oranı ada resmiyle aynı olsun. Dosya: `kara_bahce.png` gibi.

```text
Use the attached island image as the exact base. Turn it into a precise black and white land mask with IDENTICAL framing, size and position. Pure white (#FFFFFF): all dry land above the water line, including cliffs, beaches, quays, jetties, buildings, trees and every rock that breaks the surface. Pure black (#000000): all water, including shallow water, submerged rocks, sand and reefs seen under the water, pools of open sea and navigable channels. Hard clean edges, no grey, no shading, no outlines, no texture, no text.
```

## Düzeltme promptları
Resmi baştan üretme; bozuk resmi yükle ve uygun metni yaz.

**Oyuncak / plastik göründü**
```text
Keep the composition exactly. Remove the toy and plastic look: make the materials older and rougher, add fine lime cracks, tile variation, dust, dry grass between stones, uneven edges and natural small irregularities. Slightly lower saturation, same light direction.
```

**Kamera alçaldı veya ufuk göründü**
```text
Same island, same light. Raise the camera to the SAME HIGH CAMERA as the reference: strict orthographic view, 55 degrees down, no horizon, no perspective. Show more of the roofs and less of the front walls.
```

**Güneş yanlış taraftan geliyor**
```text
Keep everything identical. Change only the sun: it comes from the LEFT and slightly from the BOTTOM of the picture. Shadows fall to the right and slightly up. Re-light every roof, cliff and tree consistently.
```

**Ada kenara taştı / kesildi**
```text
Keep the island exactly the same. Zoom out so the whole island is visible in the centre with at least 8 percent empty deep blue sea on all four sides.
```

**Koyun önünde kaya veya iskele çıktı (liman)**
```text
Keep everything identical. Remove every rock, islet, reef and pier from the bay and from the sea in front of it. The bay must be open, deep and empty from the inner quay down to the bottom edge of the picture.
```

**Ağaçlar koyu leke gibi**
```text
Keep everything identical. Only improve the trees: individual crowns with lit tops, visible branch and leaf clusters, lighter transparent shadows, small colour variation between trees.
```

**Kıyıda parlak turkuaz halka çıktı**
```text
Keep the land identical. Remove the bright turquoise ring. The shallow water is narrow, uneven and darker, with submerged rocks and sand fading naturally into deep cobalt-petrol water.
```

**Her yer sarı / turuncu oldu**
```text
Keep everything identical. Correct the white balance to neutral: clean white plaster, grey limestone, rust-red walls, natural greens and deep blue sea. Remove the yellow colour cast.
```

## Kabul listesi
- [ ] Kamera referansla aynı diklikte, ufuk yok
- [ ] Güneş soldan, gölge sağa
- [ ] Dört kenarda boş deniz, kesik yer yok
- [ ] Limanın önü tamamen açık
- [ ] Kiremit, taş ve ağaç yakınlaştırınca tek tek seçiliyor
- [ ] Gemi, insan, yazı, bayrak, ibadet yeri yok (kızaktaki yarım tekne ve kumsaldaki iki sandal hariç)
- [ ] Yan yana konunca iki ada aynı biçimde değil
