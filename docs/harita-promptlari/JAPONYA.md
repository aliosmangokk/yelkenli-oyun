# Japonya · Kiraz Denizi

**Antigravity için görev:** Bu haritayı baştan sona kur. Önce [01-URETIM.md](01-URETIM.md) dosyasını oku; adımların sırası, kalite sınırları ve oyuna ekleme yöntemi oradadır. Burada yalnız bu haritanın kararları var. Metinler 2026-12-27'de baştan yazıldı: eski promptlarla üretilmiş resimleri kullanma.

## 1. Kimlik
| | |
|---|---|
| Kod | `japonya` (JS sabitlerinde `JAPONYA`) |
| Alt başlık | 6. Harita · Su Hisarı & Beş Kemer Boğazı |
| Liman | Su Hisarı Limanı |
| Dünyadaki yeri | 6. harita; batıda Sibirya, güneyde Doğu Çin |
| Tek kelime | **huzur** |
| Oyuncunun ilk cümlesi | “Fırtınadan çıkıp bir bahçeye girdin: ses kesildi, yalnız suya düşen yapraklar var.” |
| Merak kancası | Pembe bir bulut gibi görünen vadi uzaktan parlar; yaklaşınca yüzlerce kiraz ağacı olduğu anlaşılır. |

## 2. Tema
Yılın tek haftası: bütün kirazlar aynı anda açmış. Koyu yeşil, eğri çamların arasında dolu dolu pembe; altında beyaz sıva, duman grisi kiremit, sivri saz çatı. Deniz çelik mavisi ve sessiz. Oyuncu daha ilk adada, yazı okumadan "burası Japonya" demeli.

**Kendine has tarzı: Yaprak suyu.** Dökülen yapraklar durgun koylarda pembe bir halı olur. Her ada baharın başka bir çiçeğini taşır: kiraz, açelya, morsalkım, kolza, süsen. Kiraz ve kara çam bütün adalarda ortaktır; ikinci çiçek adanın kendi rengidir.

**Beslendiği gerçek yerler:** Himeji ve Takamatsu su hisarları · İne’nin kayıkhaneleri · Şirakava’nın dik saz çatıları · Matsuşima’nın çamlı beyaz adacıkları · Kintai köprüsü · Sakurajima yanardağı. Hiçbiri birebir kopya değildir; zaman 1500–1700 arasıdır.

## 3. Renk ve bitki örtüsü
Haritanın adını önce **ağacı ve rengi** söyler, binası sonra gelir. Renkler dolu ve doğal olur: solgun, tozlu, sütlü resim **kabul edilmez**; neon da olmaz.

| | Renk | Nerede |
|---|---|---|
| Kiraz (imza) | #E27A9C ana, #F6C3D0 ışık alan uç, #B94A72 gölge | Her adada; dolu taç, açık pembe leke değil |
| Kara çam (imza) | #1F4A38 | Kirazın hemen arkasında; pembeyi bu koyuluk parlatır |
| Yer örtüsü | #7FA64A genç ot, #E5C33A kolza, #3D6B4A eğrelti | Boş düz çimen yok |
| Taş | #8C8F90 gri granit, #D9D2C0 beyaz tüf | Hisar ve adacıklar |
| Çatı | #5C646B duman grisi kiremit, #8A7350 kalın saz | Hisar, tüccar evi · köy evi |

**Karanın ne kadarı bitki:** doğa adasında %60–80, köy ve şehir adasında %35–50, limanda en az %25. Çöl, kaya, kum ve göl adalarında bu oran aranmaz (`yanardag`, `matsu`).

## 4. Hangi kalite nereden
Bu haritalar **ölçüdür, kopya değildir**: biçimleri, yapıları ve imzaları alınmaz.

| Konu | Ölçü | Alınacak | Alınmayacak |
|---|---|---|---|
| Ağaç sıklığı | Niflheim (`cam`) | Yamacı örten orman: kara yüzeyinin yarısı ağaç | Siyah pagoda, at nalı lagün |
| Canlı rengin koyu üstünde parlaması | Doğu Çin (`cin`) | Kara çamın içindeki kızıl ağaç gibi: az yerde değil, öbek öbek ve doygun | Kızıl akçaağaç, renkli sırlı çatı, sivri kule |
| Ada biçimleri | Baharat (`baharat`) | Hiçbir ada ötekinin yuvarlağı değil: vadi, yarık, adacık kümesi, dil | Kuru kaya |
| Küçük hikâyeler | Kuzey (`map2`) | Balina gibi durup baktıran tek şey: burada güvertesinde kiraz büyüyen eski gemi | Buz, kemik |
| Su altı | Fırtına Kıyısı (`karayip`) | Kıyının suya inişi görünür, sonra koyulaşır | Turkuaz lagün |

## 5. Haritanın kurgusu
**İç deniz.** Adalar geniş ve sakin bir suyun çevresinde halka olur; liman kuzeyden bu suya açılır. Oyuncu limandan çıktığı anda ortadaki açıklığı, solda pembe vadiyi, sağda köprüyü görür.

| Yer | Ne için |
|---|---|
| Liman (kuzey), önü güneye açık | Başlangıç; ilk kolay gemiler hemen önünde |
| Orta iç deniz | Açık savaş suyu |
| Beş Kemer Boğazı (kuzeydoğu) | Dar geçit; altından geçilir, pusu yeri |
| Çamlı Adacıklar (orta güney) | Küçük teknenin sığındığı, büyüğün giremediği yer |
| Kiraz Gemisi (batı) | Yol üstünde keşif; yaklaşmadan ne olduğu anlaşılmaz |
| Kiraz Vadisi → Saz Çatılı Köy → Kayıkhane (batı kıyısı) | Uzun uzun izlenen gezi hattı |
| Yanardağ ve Kaplıca (güneydoğu) | Uzaktan yön gösterir; dumanı her yerden görünür |

| Dosya | Ada | Boy | Ana renk | Uzaktan görünen | Yaklaşınca bulunan |
|---|---|---|---|---|---|
| `bogaz` | **Beş Kemer Boğazı** | 340 m | Koyu çam yeşili, macenta açelya #C2407E | İki dik yakayı aşan ahşap kemer köprü | Taş merdivenli köprücü mahallesi · marangozların küçük deneme kemeri · kayadan sızan ince su |
| `yanardag` | **Dumanlı Dağ** | 330 m | Mor siyah lav #3A3438, kolza sarısı | Eteği sarı ve pembe, tepesi kara yanardağ | Külün altında kalmış köyün çatı tepeleri · lavın içinde büyüyen ilk çamlar · mandalina bahçesi |
| `kiraz` | **Kiraz Vadisi** | 310 m | Dolu pembe #E27A9C | Ortasından dere akan pembe vadi | Derenin taşıdığı yaprak halısı · dere üstünde saz çatılı çay evi · kolza tarlası |
| `gassho` | **Saz Çatılı Köy** | 240 m | Saz kahvesi, ayna gibi su #8A7350 | Dimdik saz çatılar ve aralarında gökyüzünü tutan su dolu tarlalar | Su çarkı · çatısı yarı yenilenmiş ev · dut ağaçları ve ipek kozası sergisi |
| `kayikhane` | **Kayıkhane Köyü** | 235 m | Gümüş gri ahşap, koyu yeşil koy #7E8583 | Suyun içinde halka olmuş evler | Evlerin altına giren kayıklar · su altında görünen taş kızaklar · askıda kuruyan ağlar |
| `morsalkim` | **Morsalkım Bahçesi** | 235 m | Mor #7A5BB5, leylak #B79AE0 | Gölet üstüne dökülen mor çiçek çatısı | Yüz yıllık tek kök · yarım daire köprü · süsen yatakları |
| `semsiye` | **Bambu ve Şemsiye** | 215 m | Taze bambu yeşili #6FA03A, renkli kâğıt | Bambu ormanının ortasında açılmış yüzlerce renkli şemsiye | Yarı bitmiş şemsiye kaburgaları · kâğıt yıkanan dere · bambu iskele |
| `matsu` | **Çamlı Adacıklar** | 210 m | Beyaz tüf, kara çam #D9D2C0 | Denizin oyduğu bembeyaz adacıklar, üstünde eğri çamlar | Küçük doğal kemer · iki adacığı bağlayan ince ahşap köprü · balıkçı barakası |
| `kaplica` | **Kaplıca Koyağı** | 190 m | Süt mavisi havuz #8FB9C4, sedir yeşili | Dev sedirlerin arasında basamak basamak süt mavisi havuzlar | Ahşap su olukları · üç katlı ahşap han · taşların arasında kırmızı kamelya |
| `gemi` | **Kiraz Gemisi** | 120 m | Ağarmış tekne, tek pembe taç | Sığlığa oturmuş eski geminin güvertesinde kocaman bir kiraz | Gövdeyi saran kökler · kum altında kalan kıç · suda yaprak izi |

Ana liman 445 m genişliğindedir. Boylar bilerek farklıdır; hepsini aynı büyüklüğe getirme. Doğa adaları `--doga` ile ölçülür: `kiraz`, `matsu`, `gemi`. Su altı görünen imza adaları: `kayikhane`, `matsu`, `gemi`.

## 6. Promptlar
**Her prompt = adanın kendi metni + hemen altına ortak metin.** İkisini de eksiksiz yapıştır; kısaltma, kendi sözlerini ekleme. Bir seferde bir resim.

### Ortak metin (her adanın ve limanın altına)
```text
VIEW: strict orthographic aerial view, tilted 55 degrees down exactly like the attached picture; more roof, treetop and ground than wall, vertical lines parallel, no horizon, no sky.
LIGHT: a clear spring morning just after a night of rain, fresh and bright, slightly warm; whites are clean and wet leaves shine. Sun from the LEFT and slightly from the BOTTOM, shadows to the RIGHT and slightly UP, soft and transparent. Neutral white balance.
COLOUR: blossom is a full, warm pink with deeper rose in the shade, pines are deep blue-green, young grass is fresh green, plaster is clean white. Colours are as rich as real cherry blossom seen on a clear day; never pale, never greyed, never neon.
PLANTS AND GROUND: cherry trees have dark crooked branches showing through heavy round clouds of blossom, black pines are bent by the wind with flat layered crowns; every tree differs in size, age and tone, and they grow in natural drifts, not in rows of equal balls. Between them moss, ferns, azalea and young grass, no empty lawn.
SEA: calm steel-blue sea with a quiet undertone, close to hex #2A4C62; near the shore the water is clear enough to show granite boulders, sand and dark seaweed on the bottom before it quickly turns deep; no white surf ring, no bright turquoise ring; one even tone to all four edges.
BUILDINGS, only where mentioned: Japanese coast around 1650: layered roofs of smoke-grey tile with lifted eaves, white plaster, charred dark cedar boards, fine wooden lattice, very steep thick thatch on farmhouses, fitted granite walls.
FINISH: a real place with age and weather, painted with the realism of a great adventure game, never a toy or an icon, crisp from edge to edge. Forest, rock, paths and houses grow into each other naturally, and there is something to discover wherever the eye stops.
LEAVE OUT: ships and boats on the open water, people, animals, birds, writing, flags, borders, fog, clouds, smoke, places of worship, statues, torii gates, shrines, temples, pagodas, Buddha figures, red lacquered roofs, coloured glazed tiles, black castle, red autumn maples.
```

### 6.0 Su Hisarı Limanı (`liman`, 21:9), ilk bu üretilir
Ek resim: `secenekler/kamera_ornegi.jpg`

```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 21:9 ultrawide, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees; do not copy its land, outline or buildings.
The water castle: the great home harbour of a Japanese inland sea around 1650, in the one week of the year when every cherry tree is in full bloom. The sea itself is the moat.
A low, broad granite island carries battered stone walls, one inside the other. The outer wall curves around the back and both sides; toward the BOTTOM of the picture it opens, and between its two arms lies one large, calm, deep harbour basin, almost square, about one quarter of the island width, with a mouth at least one fifth of the island width. Basin and mouth are completely empty, so that several tall sailing ships can enter side by side. Wide stone steps run down into the water on the three inner sides.
Behind the basin, a little left of the centre, stands a white four-storey castle keep with layered smoke-grey tile roofs and lifted eaves; this roofline alone tells everyone that this is Japan. From its foot a narrow canal runs to the basin between two rows of old cherry trees whose deep pink crowns almost meet over the water; fallen petals cover the canal like a carpet.
Cherry trees are everywhere: in thick drifts along the walls, above the steps, between the roofs and down the back slope, set against dark, wind-bent black pines. Trees and gardens together cover about a third of the island. On the right a merchants' quarter of about fifty small grey-tiled houses follows crooked lanes; in front of it a long open boat shed with the ribs of a half-built ship, two timber cranes, cedar logs, straw-wrapped barrels and rice bales. On the left arm there are garden walls, a fish hall on posts and a tall plain stone harbour lantern at the tip of the breakwater. Small boats are moored tight along the quays only.
FRAME: one single island in the centre, about 88 percent of the picture width, open sea on all sides, at least 6 percent at the top, left and right and 12 percent at the bottom, nothing cropped, no second island. It is about 445 metres wide in reality: an ordinary house front is only 2.8 percent of the picture width, an ordinary tree crown 2.2 percent.
```

**Özellikle bak:** Dış çizgi kare ve surludur, yuvarlak kayalık değil. Kirazlar surların **içinde ve arasında** dolu dolu; yalnız kenara dizilmiş birkaç pembe top görürsen yeniden üret.

Bundan sonraki bütün promptlarda ek resim: onaylı limandan kesilen `secenekler/japonya/olcu.jpg` (01-URETIM.md 3. adım).

### 6.1 Kiraz Vadisi (`kiraz`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A whole valley of cherry trees at the height of bloom, open toward the viewer. More than two hundred old trees fill both slopes with overflowing clouds of warm pink and deep rose, so dense that the ground only shows along the paths; dark crooked branches are visible between the blossoms. Along the upper ridge stands a line of dark black pines, which makes the pink glow.
A clear brook winds down the middle over stepping stones and small falls. It carries so many petals that its last bend and the quiet cove at its mouth are covered by a soft pink carpet. One thatched tea house stands on wooden posts over the water, a small arched footbridge beside it; higher up a gardener's hut half hidden by blossom.
At the edges of the valley there are patches of yellow rapeseed, fresh grass, ferns and mossy granite. The shore is low and gentle, with two pebble coves and one simple wooden landing with baskets of blossoms.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 310 metres wide in reality: an ordinary house front is only 3.7 percent of the picture width, an ordinary tree crown 2.9 percent.
```

### 6.2 Beş Kemer Boğazı (`bogaz`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
Two steep, wooded granite halves face each other across one straight sea channel, and a great wooden bridge leaps between them. The channel runs from the top edge of the island to the bottom edge, about one quarter of the island width; its water is deep, dark, open and completely empty, so that a tall sailing ship can pass.
The bridge is built without nails, curved like a drawn bow: ONE very wide and very high arch of honey-coloured timber crosses the whole channel in a single leap. Two smaller arches on each side rest on tapered stone piers that stand on LAND, never in the water.
Dark pines hold on to every ledge, and wild azaleas spill down the rock in strong magenta. On the left half about twelve grey-tiled houses of the bridge keepers climb a mossy stone stair under a few cherry trees in bloom. On the right half is the carpenters' yard: stacked beams, a long workshop roof and a small trial arch standing alone on the grass. Thin threads of water run down the granite into fern beds.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 340 metres wide in reality: an ordinary house front is only 3.4 percent of the picture width, an ordinary tree crown 2.7 percent.
```

### 6.3 Saz Çatılı Köy (`gassho`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A farming village with the steepest thatched roofs in Japan, standing among flooded rice fields in spring. About sixteen big wooden farmhouses, each turned a little differently, their straw roofs thick, mossy on the shady side and freshly golden where they were repaired; one roof is half finished with bundles of straw stacked beside it.
Between the houses small irregular fields hold still water, and the bright sky and pink trees are mirrored in it. Old cherry trees in full bloom stand at every crossing of the field paths and along the stream; behind the village a dark wall of cedar and pine closes the slope. A narrow stream turns a wooden water wheel. There are mulberry trees, vegetable beds, drying frames with silk cocoons, firewood under the eaves, stone garden walls with ferns.
The shore is low and grassy with old willows bending over the water, and one small stone landing with straw bales.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 240 metres wide in reality: an ordinary house front is only 4.8 percent of the picture width, an ordinary tree crown 3.8 percent.
```

### 6.4 Kayıkhane Köyü (`kayikhane`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A fishing village built right at the edge of the water. The island bends around a quiet bay that opens toward the bottom of the picture, and along the whole inside of the bay about thirty-four narrow wooden houses stand shoulder to shoulder directly over the water, with an open boat store on the ground floor and living rooms above. Silver-grey weathered boards, dark tile roofs, no two alike in height and lean.
Below the open boat doors the clear water shows old stone slipways, mossy steps and round boulders going down until they disappear in deep green. Nets and squid dry on racks, indigo cloth hangs from upper windows.
Behind the single row of houses a steep forest begins at once: dark cedar and pine, and through it a broad river of wild cherry in full pink running down from the ridge to the roofs. Small stairs, a stone well, garden plots with leeks between the walls. The outer coast is rough grey rock with bent pines.
FRAME: one single island in the centre, about 82 percent of the picture width including the ground that shows under the water, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 235 metres wide in reality: an ordinary house front is only 4.3 percent of the picture width, an ordinary tree crown 3.4 percent.
```

### 6.5 Çamlı Adacıklar (`matsu`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
Not one island but a close family of nine small white islets, as if a garden had been scattered on the sea. The soft pale stone is layered and hollowed by the waves into overhangs, one low arch and small caves; narrow, calm lanes of water lie between the islets.
Every islet wears a crown of old black pines, bent and layered by the wind, with roots gripping the bare stone; on three of them a single wild cherry in full pink leans out over the water. Below, tufts of grass, yellow stonecrop and azalea grow in the cracks.
The white rock continues under water: around the feet of the islets the clear sea shows pale ledges, boulders and dark waving seaweed stepping down into the deep. A thin wooden footbridge joins the two largest islets, and beside it stands one weathered fisherman's hut with a drying rack. The nine islets together form one compact, irregular group.
FRAME: one single compact group in the centre, about 82 percent of the picture width including the ground that shows under the water, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 210 metres wide in reality: an ordinary house front is only 4.8 percent of the picture width, an ordinary tree crown 3.8 percent.
```

### 6.6 Morsalkım Bahçesi (`morsalkim`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A garden island where wisteria has been allowed to rule for a hundred years. Its long blossom clusters, strong violet at the tip and lilac above, hang from wide wooden trellises, climb into the pines and pour over walls, so that seen from above a flowing violet roof covers almost half of the garden. One enormous old plant, with a trunk as thick as a hut, carries the largest trellis alone.
In the middle lies a winding pond, dark and clear, with stepping stones, a high round drum bridge and beds of deep blue iris; the violet roof hangs down to its water. A quiet garden residence with long grey-tiled roofs and open wooden galleries follows the bank, with small tea pavilions between the trees. Around the garden stand pruned black pines, a few cherry trees in pink, clipped azaleas, raked gravel paths and moss.
A low granite wall with a wooden water gate meets the sea; the outside shore is soft, with grass, boulders and one stone landing with flower boxes.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 235 metres wide in reality: an ordinary house front is only 4.9 percent of the picture width, an ordinary tree crown 3.8 percent.
```

### 6.7 Dumanlı Dağ (`yanardag`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
An old volcano with flowering slopes. The cone rises on the far side of the island, dark plum-grey and rust, with sharp gullies, a notch in the crater rim and a dusting of pale ash. From the notch an old lava flow has crept down to the sea at the left, black, broken and knobbly; the first small pines and tufts of grass already grow in its cracks, and near its edge the upper roofs of a few old storehouses still stick out of the hardened ash.
On the right side life has returned with force: terraces of bright yellow rapeseed and dark mandarin orchards with orange fruit, belts of magenta azalea climbing up the ash slopes, cherry trees in full pink around a village of about fourteen grey-tiled houses and a small harbour wall of black lava stone. Between the two sides runs a dry ravine with grey boulders.
The shore is black sand and lava blocks, with warm rusty stains near the water line. No glowing lava, no smoke in the picture.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 330 metres wide in reality: an ordinary house front is only 3.5 percent of the picture width, an ordinary tree crown 2.7 percent.
```

### 6.8 Kaplıca Koyağı (`kaplica`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A hidden hollow of hot springs in an old cedar forest. Giant dark cedars, straight and mossy, cover the island like a coat; in the middle they step back around a rocky ravine where milk-blue pools lie one above the other, joined by small falls and mossy wooden gutters. The stones around the pools are orange and cream from the minerals, with wet fern and moss between them.
One old bathing inn leans over the ravine, three storeys of dark wood with wide grey-tiled roofs, open balconies and a covered bridge to the other side; a few small bath huts with bark roofs sit directly beside the pools. Red camellias and pink cherry trees bloom at the edge of the hollow where the light comes in, and fallen petals gather at the rim of the pools.
A stone path with worn steps leads down through the trees to a tiny pebble cove. Outer shore: steep grey rock with roots, ferns and thin streams.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 190 metres wide in reality: an ordinary house front is only 6 percent of the picture width, an ordinary tree crown 4.7 percent.
```

### 6.9 Bambu ve Şemsiye (`semsiye`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A bamboo island where umbrellas are made. Tall bamboo fills most of it, thousands of slender stems with fresh green feathery tops that lean together like a field of tall grass; narrow paths disappear inside.
In the middle is a sunny clearing with the workshops: about fifteen low houses with grey tile or thatch around a sloping yard. There hundreds of oiled-paper umbrellas have been opened to dry, side by side on the ground and on low racks, in vermilion, indigo, saffron, plum, pine green and cream. They are small, real, slightly irregular objects, the only strong many-coloured spot of the island. Around them lie bundles of split bamboo, half-finished ribs like wheels, vats of paste, sheets of white paper drying on boards; a stream runs through the yard for washing the paper.
Cherry trees in full pink frame the clearing. The shore is dark rock and moss, with a landing built completely of bamboo poles.
FRAME: one single island in the centre, about 82 percent of the picture width, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 215 metres wide in reality: an ordinary house front is only 5.3 percent of the picture width, an ordinary tree crown 4.2 percent.
```

### 6.10 Kiraz Gemisi (`gemi`, 1:1)
```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 1:1, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A small sandbank with a wonder on it: long ago a wooden cargo ship ran aground here, and a cherry tree grew up through its deck. The broad old hull lies slightly tilted, silver-grey, planks open in places, half filled with earth, grass and moss; its stern has sunk into the shallows, where its ribs and planks can be followed under the clear water until they fade into the deep.
Out of the middle of the deck rises one very old cherry tree with a thick twisted trunk and a wide crown in full, heavy pink bloom, larger than the ship itself; its roots have wrapped the hull and hold it together. Fallen petals lie on the deck, on the sand and in a long pink drift on the still water beside the hull.
Around it only a little land: pale sand, granite boulders, beach grass, two small bent pines. It must look like something nature did slowly by itself, quiet and believable, not magical.
FRAME: one single island in the centre, about 82 percent of the picture width including the ground that shows under the water, open sea on all sides, at least 8 percent on each, nothing cropped, no second island. Its outline is irregular and follows the description, not a plain oval. It is about 120 metres wide in reality: an ordinary tree crown is only 6.6 percent of the picture width; there are no houses to show the scale, so keep every tree small except the one great cherry tree.
```

### 6.11 Küçük kayalar (`kayalar`, 16:9, altısı tek resimde)
Dosya adları soldan sağa, yukarıdan aşağı: `camkaya`, `ikizkaya`, `kirazkaya`, `bazalt`, `fenertas`, `yosunkaya`

```text
Use Nano Banana. Generate exactly ONE image, aspect ratio 16:9, 2K. Use the attached picture only as a reference for camera angle, light direction, sharpness and the size of houses and trees, and for the sea tone; do not copy its land, outline or buildings.
A sheet of SIX separate small sea rocks in 3 columns and 2 rows, with wide empty sea between them. Each fills about 60 percent of its cell; nothing touches a neighbour or the picture edge; no lines between the cells.
Top row, left to right: 1) a flat grey granite rock with one bent black pine; 2) two sea-worn granite needles close together, with ferns and moss; 3) a small mossy rock with one old cherry tree in full, deep pink bloom.
Bottom row, left to right: 4) a cluster of dark six-sided basalt columns, broken at different heights; 5) a low rock with a few worn steps and a simple old stone garden lantern, unlit; 6) a broad low reef rock with green seaweed, shells and a tide pool.
Every rock has its own outline, rich natural colour and a narrow foot that disappears into the deep water.
```

## 7. Kod değerleri
### `pisir.js` dizisi
```js
const JAPONYA = [
  ['liman', -90, -600, 445, 4672],
  ['kiraz', -600, -330, 310, 3520],
  ['bogaz', 430, -430, 340, 3872, { gecitYari: 44, gecit: [/* resimden okunur, 01-URETIM.md 5. adım */] }],
  ['gassho', -650, 60, 240, 2720],
  ['kayikhane', -480, 440, 235, 3040, { sol: [170, 340], gecis: [4, 34] }],
  ['matsu', 20, 380, 210, 2720, { sol: [170, 340], gecis: [4, 34] }],
  ['morsalkim', -90, 690, 235, 2656],
  ['yanardag', 610, 380, 330, 3744],
  ['kaplica', 330, 690, 190, 2144],
  ['semsiye', 660, -60, 215, 2432],
  ['gemi', -330, 190, 120, 1536, { duz: true, sol: [170, 340], gecis: [4, 34] }],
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
```
Sıra: [ad, x, z, metre genişlik, piksel]; yukarısı kuzeydir (−z). Karanın resimdeki payı farklı çıkarsa pikseli 01-URETIM.md 6. adımdaki formülle düzelt. Tahmini doku yükü 382 MB (sınır 540).

Kaynak hazırlarken: `DENIZ=42,76,98`. Kalite ölçümünde: `--deniz 42,76,98`.

### `camDenizi.js` deniz ve ışık
```js
// Japonya · Kiraz Denizi: Fırtınadan çıkıp bir bahçeye girdin: ses kesildi, yalnız suya düşen yapraklar var.
export const JAPONYA_HAVA = {
  deniz: { koyu: [22, 60, 82], acik: [32, 78, 100], sig: [70, 146, 148], sisSu: [46, 84, 104], sisHava: [112, 126, 144], vurgu: 0xffe9e2, kostik: .04, parilti: .10, dalga: .60, kirisik: .06 },
  derinlik: { harita: 'japonya', orta: [40, 104, 122], sig: [72, 144, 146], genislik: 48,
    // kıyının derinliği (m): sarp kayalar derinden yükselir; listede olmayan kaya turkuaz hale yapar
    dik: { liman: 30, kiraz: 20, bogaz: 30, gassho: 10, kayikhane: 20, matsu: 26, morsalkim: 10, yanardag: 30, kaplica: 20, semsiye: 10, gemi: 8, camkaya: 36, ikizkaya: 36, kirazkaya: 36, bazalt: 36, fenertas: 36, yosunkaya: 36, camkaya2: 36, ikizkaya2: 36, kirazkaya2: 36, bazalt2: 36 }, cukur: [] },
  gunes: 0xfff0e4, gunesGuc: 1.48, gok: 0xe8edf4, zemin: 0x32505f, gokGuc: .88,
  isikli: [1.10, 1.075, 1.05], golge: [.86, .88, .905],
  bulut: { esik: [.54, .80], olcek: .0056, ruzgar: [2.4, 1.0] }
};
```
Deniz sakin ve koyu kalır. Ada resmindeki su ile oyundaki su arasında ton basamağı görünürse `koyu` ve `acik` değerini en çok ±6 oynat, ada resmini değil. Adalar oyunda resimdekinden solgun görünüyorsa neden sis rengidir: `sisHava` değerini koyulaştır.

### `haritalar.js` kaydı
```js
japonya: { id: 'japonya', durakNo: /* sıradaki boş sayı */, ad: 'Japonya · Kiraz Denizi', altBaslik: '6. Harita · Su Hisarı & Beş Kemer Boğazı',
  limanAd: 'Su Hisarı Limanı', limanKoruma: true, doygunluk: 1, acik: true, yaricap: 900, kenarUzunluk: 1800,
  karYagisi: false, tipiDestek: false, auroraDestek: false, ozelAda: true,
  adalar: JAPONYA_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]), adaGorsel: JAPONYA_ADALAR,
  liman: { ada: 0, baslangic: { x: -90, z: -450, h: -1.42 }, duvarlar: [], guvenli: { x: -90, z: -458, r: 70 } },
  kameraUzaklik: 1.25, atlasKonum: { x: 86, y: 22 },
  aciklama: 'Fırtınadan çıkıp bir bahçeye girdin: ses kesildi, yalnız suya düşen yapraklar var. Pembe bir bulut gibi görünen vadi uzaktan parlar; yaklaşınca yüzlerce kiraz ağacı olduğu anlaşılır.' }
```
`baslangic` ve `guvenli` noktası pişirmeden sonra açık suda olmalı; karaya düşerse limanın ağzına kaydır. Harita rengi `#f0b7c6`, simgesi 🌸.

### Gemiler (12)
Şimdilik Santorini Beyaz Filosu, **aynı can, hasar ve ödül** ile: 4 gözcü, 4 fırkateyn, 3 kalyon, 1 Talos. Bu haritanın kendi ailesi ayrı iştir, uydurma. Açık noktalar: gözcü [[150, -670], [-300, -780], [150, -30], [-500, -90]], fırkateyn [[-160, 100], [-790, -510], [-450, 270], [750, -580]], kalyon [[300, 470], [-800, 360], [210, 800]], Talos [-690, 710]. Karada doğma denemesini yine yap.

## 8. Hava ve canlılık (`client/src/render/japonyaAtmosfer.js`)
Örnek: `client/src/render/endulusAtmosfer.js`. Kurallar ve sınırlar 01-URETIM.md 9. adımda.

- **Kiraz yaprağı (imza):** `kiraz`, `liman`, `gemi` çevresinde 150 + 60 + 30 yaprak; görüş sınırında 1100. Endülüs’teki `SINIR` düzeni aynen, renkler `0xf0a9be, 0xf8d3dc, 0xd9708f`.
- **Yaprak suyu:** `kiraz` deresinin ağzından ve `gemi` yanından açık denize doğru, suyun üstünde çok yavaş süzülen 120 + 40 yaprak; kıyıdan 70 m sonra erir.
- **Rüzgâr nefesi:** 40 saniyede bir, 6 saniyelik tek esinti; yaprakların hızı 1,8 katına çıkar, sonra yatışır. Saatten hesaplanır, sıçrama olmaz.
- **Dağın dumanı:** `yanardag` tepesinden tek, ince, yavaş eğilen duman (12 öbek); haritanın pusulası.
- **Kaplıca buharı:** `kaplica` havuzlarında 10 ince buhar öbeği. `liman` ve `gassho` bacalarında ikişer ince duman.
- **Turna çifti:** 3 çift beyaz turna, 14–17 m/sn, geniş ve sakin yol; `gassho`, `morsalkim`, `matsu` üstünde.

## 9. Bitti sayılması için
- [ ] Haritanın adını bilmeyen biri tek adaya bakınca **neresi olduğunu** söyleyebiliyor.
- [ ] Renkler dolu: kiraz ve kara çam uzaktan okunuyor, hiçbir ada solgun ya da tozlu değil.
- [ ] Her adada "Yaklaşınca bulunan" sütunundaki üç ayrıntı gerçekten görünüyor.
- [ ] Adalar yan yana konunca iki dış çizgi birbirine benzemiyor; hiçbiri Endülüs limanının çizgisi değil.
- [ ] Liman üç yandan sarıyor, ağzı geniş; `bogaz` adasının altından iki yönde geçiliyor.
- [ ] Deniz tonu #2A4C62 çevresinde ve her adanın çevresinde aynı; turkuaz halka yok.
- [ ] 01-URETIM.md sonundaki ortak kabul listesinin tamamı işaretli.
