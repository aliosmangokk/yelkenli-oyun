"""13 denizin filo adası kurguları ve Flow istemleri.
Kullanım: python3 istem.py <çıktı klasörü> <kaynak klasörü>   → <çıktı>/<harita>/{ref1,ref2}.jpg, ada.txt, s1.txt, s2.txt, s3.txt, s4.txt"""
import os, sys
from PIL import Image
# ref: iki net ada · tas/ev/agac: o denizin malzemesi · kim: adanın kimliği · cografya: kanalın ve koyun hikâyesi · yer: yamaçlar ve kıyı · bina: dört iş yerinin malzemesi
A = {
 'amazon': dict(ref=['kizilbas', 'selale'], deniz='deep green-teal', tas='dark mossy basalt and granite', ev='terracotta-roofed and thatched stone houses', agac='dense rainforest with a few scarlet flowering trees',
  kim='a rainforest plateau cut by a jungle river',
  cografya='a wide jungle estuary enters from the LOWER LEFT, runs inland behind a low forested spit and opens into a broad deep river basin right of centre, with two small waterfalls falling into its far end',
  yer='The left side is a low mangrove-edged spit, the back is a high broken plateau under forest, the right side drops to the sea in tall dark cliffs with one small pale beach', bina='mossy stone, dark hardwood and terracotta or palm thatch'),
 'kuzey': dict(ref=['degirmen', 'canli'], deniz='deep cold steel blue', tas='dark granite under fresh snow', ev='steep-roofed dark timber Norse houses with snow on the roofs', agac='snow-laden firs',
  kim='a snowbound fjord island',
  cografya='a deep glacier-carved fjord enters from the RIGHT, stays wide and straight, then bends once and ends in a broad basin left of centre below a pale glacier tongue',
  yer='The back is a jagged snowy ridge, the front is a lower shelf of bare wind-swept rock, the left end falls in black cliffs with ice at the foot', bina='dark tarred timber, grey stone and snow-dusted roofs'),
 'cam': dict(ref=['ana', 'liman'], deniz='dark petrol teal', tas='pale grey limestone', ev='dark weathered wooden houses with ridged roofs', agac='pines and cedars',
  kim='two pine-covered limestone massifs of unequal height grown together',
  cografya='the sea enters between them from the BOTTOM, a little left of the middle, then turns right and widens into a broad deep basin in the right half of the island, sheltered by the smaller front massif',
  yer='The larger massif at the back left is steep with cracked cliffs, the smaller one at the front right is rounded and forested, a low saddle joins them at the back', bina='dark weathered cedar, pale limestone and black ridged roofs'),
 'karayip': dict(ref=['liman', 'balikci'], deniz='deep navy blue', tas='honey-grey coral limestone', ev='small timber colonial houses with clay-tile and palm roofs', agac='tropical scrub and coconut palms',
  kim='a long low coral-limestone island with one high end',
  cografya='a natural channel enters from the LEFT, passes behind a long curved palm spit and opens into a broad deep lagoon basin in the middle of the front side',
  yer='The right end rises to a high rocky headland with scrub, the back is a long uneven ridge, the front spit is low sand and rock with palms and a few gaps in the trees', bina='sun-bleached planks, coral stone and clay tiles'),
 'cin': dict(ref=['liman', 'sehir'], deniz='jade green', tas='tall grey karst limestone', ev='small Chinese timber and plaster houses with curved grey tiled roofs', agac='twisted pines, bamboo and a few red maples',
  kim='a drowned karst valley between limestone pillars of very different heights',
  cografya='a wide drowned river winds in from the LOWER RIGHT between two unequal karst towers and opens into a broad deep basin left of centre',
  yer='The back is a row of uneven karst towers, the left is a slope of small rice terraces, the right is a cluster of lower wooded pillars, and low rocky land lies along the front', bina='grey stone, red-brown timber and curved grey tiles'),
 'endulus': dict(ref=['beyazkoy', 'liman'], deniz='deep Mediterranean blue', tas='pale golden limestone', ev='whitewashed houses with terracotta roofs', agac='olive trees, cypresses and umbrella pines',
  kim='a tilted limestone mesa with olive terraces',
  cografya='a flooded valley cuts into the mesa from the LOWER LEFT, wide and deep, bends right and opens into a broad basin near the centre right',
  yer='The back and right are high pale cliffs above the sea, the left is a gentle slope of olive terraces, the front is broken into two low capes of different size', bina='golden stone, white plaster and terracotta tiles'),
 'avustralya': dict(ref=['liman', 'inci'], deniz='deep sapphire blue', tas='layered red sandstone', ev='simple timber and corrugated-roof frontier houses', agac='pale-trunked eucalyptus and dry scrub',
  kim='a red sandstone tableland split by a gorge',
  cografya='a broad flooded gorge enters diagonally from the LOWER RIGHT, widens as it goes and ends in a big deep basin in the left half of the island',
  yer='The back is a high domed red rock, the walls step down in layered ledges, the right end is a low tongue with one white sand beach, the left end is broken red stacks', bina='red sandstone, grey hardwood and rusted iron roofs'),
 'misir': dict(ref=['liman', 'resid'], deniz='deep lapis blue', tas='pale sandstone and pink granite boulders', ev='mud-brick and cream-plastered flat-roofed houses', agac='date palms, acacias and papyrus reeds',
  kim='a low river-delta island between desert and granite',
  cografya='a wide river mouth enters from the BOTTOM, a little right of the middle, curves left and opens into a broad deep basin left of centre',
  yer='The left end is a hill of huge rounded pink granite boulders, the right end is a long pale sand dune, the back is a low rocky ridge with palms, reeds only at the outer edges, never in the channel', bina='mud brick, cream plaster, pale sandstone and palm timber'),
 'japonya': dict(ref=['liman', 'kayikhane'], deniz='deep indigo-petrol', tas='dark mossy volcanic rock', ev='Japanese timber houses with dark tiled roofs', agac='pines and pink flowering cherry trees',
  kim='the worn remains of an old volcano, broken open on one side',
  cografya='the sea enters through the broken side at the LOWER LEFT, a wide deep channel that turns right around a low lava cape and opens into a broad off-centre basin',
  yer='The back right is the highest part, a green eroded slope with cherry trees, the left is a low black lava field, the front is an uneven shore of basalt columns and boulders', bina='dark cedar, white plaster, black tiles and basalt'),
 'afrika': dict(ref=['liman', 'boyali'], deniz='deep green petrol', tas='red laterite', ev='red earthen houses with flat or conical thatched roofs', agac='baobabs, palms and a few scarlet flame trees',
  kim='a red laterite plateau with a tidal creek',
  cografya='a broad tidal creek enters from the RIGHT, wide and deep, bends once towards the front and opens into a big basin near the centre left',
  yer='The back is a red cliffed plateau with baobabs, the left falls in crumbling red bluffs, the front is a lower sandy shore with palms, two capes of different size guard the creek', bina='red earth walls, hardwood poles and golden thatch'),
 'sibirya': dict(ref=['liman', 'kurk'], deniz='deep cold arctic navy', tas='dark grey weathered rock', ev='weathered log houses with plank roofs', agac='golden larch forest and red tundra',
  kim='a golden larch island at a river mouth',
  cografya='a wide deep river mouth enters from the LOWER RIGHT, passes a low gravel cape and opens into a broad calm basin right of centre that reaches far back into the forest',
  yer='The left half is a long rounded hill of golden larch, the back is a line of dark broken cliffs, the front is bare rock and red tundra', bina='weathered logs, grey stone and plank roofs'),
 'kanada': dict(ref=['balikci', 'liman'], deniz='deep northern blue-green', tas='smooth pale pink-grey granite', ev='grey shingled timber houses', agac='red and orange maples with dark spruce',
  kim='a glacier-smoothed granite island in autumn',
  cografya='a deep glacial inlet enters from the BOTTOM RIGHT, wide between bare granite shoulders, then turns left and opens into a long broad basin across the middle of the island',
  yer='The back is a high rounded granite dome with maples, the left is a low headland of bare rock, the right shoulder is forested and steep, the front is a lower granite arm', bina='grey shingles, squared logs and pale granite'),
 'muson': dict(ref=['liman', 'pinisi'], deniz='deep green turquoise', tas='grey limestone with hanging jungle', ev='bamboo and timber houses with high curved thatched roofs', agac='lush monsoon jungle, coconut palms and a few orange flowering trees',
  kim='a monsoon jungle island with one great limestone wall',
  cografya='a wide deep passage enters from the LEFT below a limestone wall, bends towards the front and opens into a broad basin right of centre',
  yer='The back left is the high jungle-hung limestone wall, the right is a slope of small green rice terraces, the front is a low arm with palms and one pale beach', bina='bamboo, dark teak, grey stone and thatch'),
}
ADA = """Generate 1 image, 21:9. Use the two attached images ONLY as style reference: same sea, same {tas}, same {ev}, same {agac}, same steep aerial game camera (about 55 degrees down, orthographic, no horizon, no perspective convergence), exactly the same light direction, colours and mood, same calm {deniz} sea. Draw a completely NEW large island: {kim}, about four times larger than the reference islands, so every house looks much smaller relative to the island. PLAN: nature came first and people built where the land allowed. {cografya}. The channel mouth is wide, about one fifth of the island width, with open deep water all the way in so large sailing ships can enter; no piers, rocks, bridges or shallows block it. The basin is large, about one quarter of the island width. {yer}. The coastline is irregular, with capes, notches, fallen boulders and two tiny rocks offshore. Strictly asymmetrical: NO horseshoe, NO ring, NO arch, NO mirrored halves, nothing centred, no palace, no castle, no walls, no temple, no monument. EIGHT EMPTY TOWER SITES: exactly eight round flat empty stone platforms, low plain masonry with nothing on them, each about as wide as two houses (6 percent of the island width). They are scattered unevenly at different heights where a real commander would put guns: on capes, on a cliff shoulder, on the ridge, at both sides of the channel mouth at different distances, above the basin. Uneven spacing, far apart from each other, connected by worn footpaths and rock-cut steps. FOUR WORKPLACES, each on its own roomy levelled yard, clearly separate, still small and modest with free ground around them to grow, built of {bina}: (1) a timber yard with log stacks, sawing trestles and one open shed; (2) a shipyard on the basin shore with one sloping slipway and a bare wooden hull frame on land; (3) a foundry with one squat brick furnace, chimney and stacked cannonballs; (4) a lively market square by the quay with coloured awnings, sacks and baskets. A small village climbs unevenly between them along winding lanes, and a short quay follows the natural curve of the basin. Island in the centre filling about 75 percent of the frame width, open dark water on all four sides. Believable, weathered, realistic AAA detail, razor sharp. No ships on the water, no people, no text, no fog, no towers, no flags, no painted white surf."""
S1 = """Keep this exact image, same framing, same camera, same island outline, same village, same light. Change only two things. 1) Make each of the eight round empty stone platforms about 40 percent wider so a massive round gun tower can stand on it, keeping its position; level the rock around it where needed. Still exactly eight platforms, still flat, plain and empty. 2) Make the open sea one uniform calm {deniz} from top to bottom, no lighter haze at the top, no white surf around the rocks. Everything else stays pixel for pixel identical."""
ORTAK = """Keep this exact image: same framing, camera, coastline, rocks, village houses, sea, light and the eight empty round platforms, all pixel for pixel identical. This is upgrade step {n} of 4 for a strategy game. {cumle}, built of {bina}. (1) TIMBER YARD: {b1} (2) SHIPYARD on the basin shore: {b2} (3) FOUNDRY: {b3} (4) MARKET: {b4} Do not touch anything else, do not add towers, ships on water, people or text."""
SV = {
 2: ('ONLY the four workplaces grow a little, each inside its own yard, believable and restrained', 'add a second open timber shed, a sawing pit and more neatly stacked logs.', 'a proper timber-lined slipway, the hull now half planked, one small crane and a low rope shed.', 'add a second furnace, a stone casting hall and neat rows of cannonballs.', 'more coloured awnings and stalls and one small storehouse.'),
 3: ('ONLY the four workplaces change, but they must now look CLEARLY bigger and richer than before when seen from far away, still realistic', 'a long sawmill hall with a pitched roof, two sheds, tall log stacks and a loading ramp.', 'a wide stone slipway, a fully planked hull in scaffolding, a tall sheerlegs crane and a long workshop.', 'three tall furnaces glowing faintly, a big hall with arches, a walled yard and bronze barrels.', 'a full covered market street and two storehouses with arches.'),
 4: ('This is the final level: ONLY the same four workplaces, on the same ground, become impressive but still realistic', 'a stone ground floor under the sawmill, a second hall, a treadwheel crane, a paved yard and a sturdy short timber pier.', 'stone side walls, a finished warship on the slipway with two bare masts, two tall cranes and a long stone hall with arches.', 'five furnaces in a row, a grand high-roofed hall and a walled yard full of cannonballs and cannons.', 'a row of handsome market halls behind the quay and a dense street of coloured awnings.'),
}
if __name__ == '__main__':
    C, K = sys.argv[1:3]
    for h, d in A.items():
        k = f'{C}/{h}'; os.makedirs(k, exist_ok=True)
        for i, r in enumerate(d['ref'], 1):
            y = f'{K}/{h}/ada_{r}.webp' if h != 'cam' else f'{K}/' + ('ada_ana.webp' if r == 'ana' else f'adacik_{r}.webp')
            Image.open(y).convert('RGB').resize((2048, 2048), Image.LANCZOS).save(f'{k}/filo_{h}_ref{i}.jpg', quality=90)
        open(f'{k}/ada.txt', 'w').write(ADA.format(**d)); open(f'{k}/s1.txt', 'w').write(S1.format(**d))
        for n, (c, *b) in SV.items():
            open(f'{k}/s{n}.txt', 'w').write(ORTAK.format(n=n, cumle=c, bina=d['bina'], **{f'b{i+1}': x for i, x in enumerate(b)}))
    print(len(A), 'deniz')
