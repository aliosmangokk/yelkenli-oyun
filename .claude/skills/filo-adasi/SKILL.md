---
name: filo-adasi
description: Yelkenli Oyun'da filo savaşı adasının baştan sona üretim sırası (Flow istemleri, dört seviye bina, sekiz kule yeri, pişirme, savunma gemisi, hızlı denetim). "Filo adası", "yeni filo adası", "adayı bu denize de yap", "kule yeri", "savunma gemisi", "tersane / kereste kampı / dökümhane / pazar resmi", "ada kademeleri" denince ve filo adasının resmine, yerine veya binasına dokunan her işte önce bunu oku.
---

# Filo Adası

İlk ada: Baharat (`baharat`, 2026-12-30). Her denizin adası **farklı**; kamera, ölçek, kuleler, kurallar ve üretim sırası **aynı**. Sıradaki adada hiçbir şey baştan denenmez, bu sıra izlenir.

## Hız kuralı
- **Oyunun kendisi yeniden denenmez.** Kule, inşaat, fetih, kasa, tersane ve sunucu kodu bütün adalarda ortaktır; yalnız o kod değişince denenir.
- Her adada yalnız adaya özel olan ölçülür: `node .claude/skills/filo-adasi/dene.mjs <harita>`. Tarayıcı açmaz, bir saniyeden kısa sürer.
- Oyuna **bir kez** girilir: Sv.1 ve Sv.4, kanal ağzı ve iç liman. Her düzeltmeden sonra yeniden girilmez; düzeltmeler toplanır, `dene.mjs` ile ölçülür.
- Birbirini beklemeyen işler aynı anda yürür: Flow sıradaki seviyeyi çizerken kule yerleri ölçülür.
- İlk iyi resim kullanıcıya hemen gösterilir; onaydan önce seviye çizdirilmez.

Baharat'ta ölçülen: Flow'da beş resmin istemleri 13.06 - 13.13 arasında, yaklaşık 7 dakikada gönderildi. Asıl süre sonradan gitti: tekrar tekrar açılan tarayıcı ve elle ölçülen yerler.

## Değişmeyenler
| Ne | Değer |
|---|---|
| Üretim | Flow, Nano Banana 3, 21:9, 4K (6122×2624). Proje: "Yelkenli Oyun - Filo Adası ve Kuleler" (adres `docs/agent-v2/70-filo.md`) |
| Ölçek | Evler ana limandakilerle aynı boyda (ölçüt Santorini liman adası). Baharat adası 461 m, kule yerleri 16-24 m |
| Plan | 8 kule yeri, 4 bina (Kereste Kampı, Tersane, Dökümhane, Pazar), 4 seviye, içine girilen geniş kanal |
| Kuleler | Ortak resimler (`atolye_haritalar/map3/kule/`). **Yeniden çizdirme**; adada yalnız boş yuvarlak yer olur. Adanın kayası gri, koyu ya da karlıysa satıra `tas: [k, y, m]` ekle (örnekler `shared/filoAdaYer.js`) |
| Savunma gemisi | O denizin NPC ailesinin gövdeleri, hepsinde **tek yelken**. Ek model ve resim yok |

## Sıra
1. **Referans:** o haritanın iki net adası, "ONLY as style reference". Yerleşim değil; taş, ışık ve ev alınır.
2. **Ada istemi** (aşağıda). 4 resim iste, en doğal olanı seç, kullanıcıya göster.
3. **Sv.1:** aynı resimde kule yerlerini büyüt, denizi düzle.
4. **Sv.2, Sv.3, Sv.4:** her biri bir öncekinin düzenlemesi. Ayrı ayrı baştan çizdirilmez.
5. **Kayma:** `denetim/filoAdaOlc.py kayma s1.jpg s2.jpg s3.jpg s4.jpg`. (0, 0) çıkmayan resim kullanılmaz.
6. **İş yerleri:** dört binanın çevresini `kaynak/<harita>/filo_bolge.json` içine yaz (1584 px genişliğe göre çokgen; örnek `kaynak/baharat/`).
7. **Hazırla ve pişir:** `denetim/filoAdaHazirla.py <s1-s4 klasörü> <kaynak>`; `pisir.js` listesine **en sona** `['filo', x, z, en, 4352, { dolu: true }]`. Çarpışma en dolu hâlden (Sv.4) çıkar. Yeniden yazılan öteki `*.webp` dosyalarını `git checkout` ile geri al.
8. **Bina katmanları:** `filoAdaHazirla.py`'nin beş değerli kipi, bina başına küçük parça (12 parça, Baharat'ta 1,8 MB). Çıkan `yamalar.json` oyundaki `KUTU` tablosudur (`client/src/filoBina.js`). Sonra `filo-adasi/ikon.py`.
9. **Kule yerleri:** `filoAdaOlc.py izgara` ile merkezi oku, `yer` ile satırı yazdır (`shared/kule.js`). Gözle koyma.
10. **Denetim:** `dene.mjs <harita>`, ardından `filoAdaOlc.py maske` çıktısına bir kez bak. HATA varsa oyuna girme, önce düzelt.
11. **Oyunda tek bakış:** Sv.1 ve Sv.4, ev boyu ana limanla yan yana, kule tabanı yerine oturuyor mu.

(`denetim/`, `kaynak/`, `pisir.js`: `.claude/skills/cam-denizi/`.)

## İstemler
Köşeli parantezleri denize göre doldur, kalanını değiştirme.

**Ada**
```text
Generate 4 images, 21:9. Use the two attached images ONLY as style reference: same sea, same [taş], same [ev], same [ağaç], same steep aerial game camera (about 55 degrees down, orthographic, no horizon, no perspective convergence), same [ışık: o haritanın kendi ışığı; Baharat: low golden sunlight from the LEFT and slightly below with shadows falling to the right], same calm dark teal sea. Draw a completely NEW large island: [adanın kimliği], about four times larger than the reference islands, so every house looks much smaller relative to the island. PLAN: nature came first and people built where the land allowed. [Coğrafi hikâye; Baharat: a drowned river valley cuts into the island from the LOWER RIGHT, bends once, and opens into a broad deep natural harbour basin off-centre inside the island]. The channel mouth is wide, about one fifth of the island width, with open deep water all the way in so large sailing ships can enter; no piers, rocks or shallows block it. [Yamaçlar, alçak yer, koy]. The coastline is irregular, with capes, notches, fallen boulders and two tiny rocks offshore. Strictly asymmetrical: NO horseshoe, NO ring, NO arch, NO mirrored halves, nothing centred, no palace, no temple, no monument. EIGHT EMPTY TOWER SITES: exactly eight round flat empty stone platforms, low plain masonry with nothing on them, each about as wide as two houses (6 percent of the island width). They are scattered unevenly at different heights where a real commander would put guns: on capes, on a cliff shoulder, on the ridge, at both sides of the channel mouth at different distances, above the basin. Uneven spacing, connected by worn footpaths and rock-cut steps. FOUR WORKPLACES, each on its own roomy levelled yard, clearly separate, still small and modest with free ground around them to grow: (1) a timber yard with log stacks, sawing trestles and one open shed; (2) a shipyard on the basin shore with one sloping slipway and a bare wooden hull frame on land; (3) a foundry with one squat brick furnace, chimney and stacked cannonballs; (4) a lively market square by the quay with coloured awnings, sacks and baskets. A small village climbs unevenly between them along winding lanes, and a short quay follows the natural curve of the basin. Island in the centre filling about 75 percent of the frame width, open dark teal water on all four sides. Believable, weathered, realistic AAA detail, razor sharp. No ships on the water, no people, no text, no fog, no towers, no flags, no painted white surf.
```

**Sv.1 (kule yerini büyüt, denizi düzle)**
```text
Keep this exact image, same framing, same camera, same island outline, same village, same light. Change only two things. 1) Make each of the eight round empty stone platforms about 40 percent wider so a massive round gun tower can stand on it, keeping its position; level the rock around it where needed. Still exactly eight platforms, still flat, plain and empty. 2) Make the open sea one uniform calm dark teal from top to bottom, no lighter haze at the top, no white surf around the rocks. Everything else stays pixel for pixel identical.
```

**Sv.2, Sv.3, Sv.4 (ortak kalıp)**
```text
Keep this exact image: same framing, camera, coastline, rocks, village houses, sea, light and the eight empty round platforms, all pixel for pixel identical. This is upgrade step [2/3/4] of 4 for a strategy game. [Seviye cümlesi]. (1) TIMBER YARD: [...] (2) SHIPYARD: [...] (3) FOUNDRY: [...] (4) MARKET: [...] Do not touch anything else, do not add towers, ships on water, people or text.
```

| | Sv.2 | Sv.3 | Sv.4 |
|---|---|---|---|
| Seviye cümlesi | `ONLY the four workplaces grow a little, each inside its own yard, believable and restrained` | `the four workplaces must now look CLEARLY bigger and richer than before when seen from far away, still realistic` | `the final level: the same four workplaces, on the same ground, become impressive but still realistic` |
| Kereste Kampı | second open shed, sawing pit, more stacked logs | long sawmill hall with pitched plank roof, two sheds, tall stacks, loading ramp | stone ground floor, second hall, treadwheel crane, paved yard, sturdy timber pier |
| Tersane | timber-lined slipway, hull half planked, one small crane, low rope shed | wide stone slipway, planked hull in scaffold, tall sheerlegs crane, long workshop | stone side walls, finished warship with two bare masts, two tall cranes, long stone hall with arches |
| Dökümhane | second furnace, stone casting hall, rows of cannonballs | three tall furnaces glowing faintly, big hall with arches, walled yard, bronze barrels | five furnaces in a row, grand domed hall, walled yard full of cannonballs and cannons |
| Pazar | more awnings, stalls, one small storehouse | full covered bazaar street, two storehouses with arches | row of small stone domes and arches behind the quay, dense street of awnings |

Taş, çatı ve kumaş rengi o denizin malzemesiyle yazılır.

## Doğruluk
- `orthographic, no perspective convergence` her ada isteminde bulunur; unutulursa kenardaki binalar dışa yatar, kuleler eğri durur. Yatık çıkarsa `dikle.py`; yeniden çizdirmek işe yaramıyor.
- Kule yerleri yatay ve yuvarlaktır: elipsin boyu eninin yaklaşık yarısı. Yan yatmış yer varsa o resimden devam etme.
- Kule resmi döndürülmez, eğilmez. Tabanı yerin duvarının içinde kalır.
- Resim hiçbir adımda kırpılıp yeniden Flow'a verilmez: kadraj kayar, bütün ölçüler bozulur.
- Yönü elle çevirme: `adaNoktasi` resmin sol üstünden okur, `ayna` işini kendisi yapar.
- Ada yeri değişince yakındaki NPC rotalarına bak (`shared/npcHarita.js`); `dene.mjs` değen yolu söyler.

## Savunma gemileri
- `shared/filoAda.js` → `TERSANE_SEVIYELERI`: `gemi` aile kademesi, `olcek` o geminin NPC boyu, `cikis` iki gemi arasındaki süre. `SAVUNMA_AILE` ve `SAVUNMA_YELKEN` denize göre seçilir.
- Baharat: Sambuk, Gurab, Simurg, Süheyl; hepsi `gurab` yelkeninde. Aynı denizde gezen ailenin **öteki** yelkeniyle karışmayan yelken seçilir.
- Çıkış süresi Sv.1-4: 120, 80, 45, 20 sn. İlk gemi hemen çıkar.
- Gemi çıkış noktaları kanalın içinde, çevresinde en az 10 m su olan yerde (`savunmaGemisiTanimi`).

## Yapma
- At nalı, halka, ortalanmış simetrik ada; hapishane ya da ütopik kale. Aynı planı başka denizde kullanmak.
- Boş kule yerini küçük bırakmak: ilk resimde hep dar çıkar, 3. adım atlanmaz.
- Ada resmini dört kez yüklemek. Yalnız değişen yer katmandır.
- Kodda dışarıdan gelen bina adını denetlemeden nesneye sormak: `Object.hasOwn` şart (`__proto__` sunucuyu düşürmüştü).

## Durum (2026-12-30)
- **Oyunda:** Baharat, Unutulmuşlar (`map1`, pişirici adı `amazon`), Niflheim (`cam`), Penglai (`cin`), Endülüs, Avustralya, Mısır.
- **Flow'da çizildi, indirilmedi:** Kuzey (`map2`, pişirici adı `kuzey`), Fırtına Kıyısı (`karayip`), Japonya, Batı Afrika, Sibirya (Sv.3 eksik), Kanada, Muson. Japonya ve Kanada'nın bir kısmı indi. Santorini PvE'dir, ada almaz. **Flow adresleri, inen dosyalar ve devam sırası: `docs/FILO_ADALARI_KALAN.md`.**
- **Flow'u hızlı betikle sürme:** art arda otomatik indirme ve üretim "olağan dışı etkinlik" uyarısı çıkardı. Uyarı gelince dur, aşmaya çalışma; indirmeyi kullanıcı elle yapar.

## Hızlı hat (resimler indikten sonra, ada başına birkaç dakika)
Kod çok adalıdır: yeni ada = `shared/filoAdaYer.js` içine bir satır. `$PY` numpy ve Pillow olan Python, `D` = `denetim/` (cam-denizi), `K` = `kaynak/<pişirici adı>`.
1. Bir klasöre `s1.jpg` … `s4.jpg`; `$PY D/filoAdaOlc.py kayma s1.jpg s2.jpg s3.jpg s4.jpg`, sonra `$PY filo-adasi/fark.py <klasör>`. **Kule yerlerini say: sekiz olmalı.** Flow iki adada yedi çizdi; eksik yer, var olan yerin dört resme de yumuşak kenarla kopyalanmasıyla tamamlandı.
2. `fark.png` ızgarasından `K/filo_bolge.json` (dört bina çokgeni) ve kule merkezleri. Bölge **Sv.1'deki binayı da** içine alsın, yoksa ilk iki seviye boş görünür.
3. `$PY D/filoKara.py <klasör> K <denetim.jpg>` kara maskesi; çıktıya bak, gölgedeki kaya eksikse `K/filo_elle.json`.
4. `DENIZ=r,g,b KARA=<klasör>/kara.png $PY D/filoAdaHazirla.py <klasör> K`, sonra `pisir.html?harita=<ad>&tek=filo` (yalnız bu adayı pişirir, 6 sn) ve `$PY D/filoSatir.py <ad>` (yerleşim ve çarpışma satırını ekler).
5. `filoAdaHazirla.py <klasör> K <kirp> 4352 client/public/<ad>`: bina katmanları ve `yamalar.json`.
6. `tarif.json` içine kuleler (zayıftan güçlüye: arka ve uzak olan önce, kanal ağzı en son), koy, çıkışlar, bekleme yeri, savunma ailesi ve panel denizi; `node filo-adasi/satir.mjs tarif.json <ad> yamalar.json` satırı yazar. Koy ve çıkışı en açık suya, panel yazılarını birbirinden uzağa kendisi çeker.
7. `DENIZ=r,g,b KARA=K/kara_filo.png KIRP=K/filo_satir.json $PY filo-adasi/ikon.py client/public/<ad>/ yamalar.json <önizleme> $(cat K/ikon.txt)`.
8. `node filo-adasi/dene.mjs <oyun kodu>`, sonra oyunda tek bakış.

Takılınan yerler:
- **Kanal kuleyi yutar:** `FILO_GECIT` çizgisi kule ortasına 1584'lük resimde 50 pikselden yakın geçerse kule suda kalır (Kuzey, Kanada); çizgiyi karşı kıyıya kaydır.
- **Üst üste kule:** iki yer arasında dikey 90 pikselden az varsa Sv.4 kule arkadakini kapatır (Kanada). Yeri dört resimde de boş bir burna yumuşak kenarla taşı, eski yeri yanındaki çimle ört.
- **Maske dosyaları karışmasın:** `filoKara.py` ikisini de kendisi yazar: `<klasör>/kara.png` 21:9 (`filoAdaHazirla.py` için), `K/kara_filo.png` kare (pişirici ve `ikon.py` için). Birbirinin üstüne kopyalama; açık denizde soluk leke ve yersiz köpük çıkar.
- **Dar kanal:** resimde 16-20 m su, güvenlik payıyla gemiye kapanır. `pisir.js` → `FILO_GECIT` kanalın ortasını yalnız çarpışmada açar; resme dokunmaz.
- **Bekleme yeri (`acik`)** başka adanın üstüne düşebilir; `dene.mjs` söyler, adanın öteki yanına al.
- **NPC doğuş yeri** yeni adanın altında kalabilir (Avustralya'da `vatoz_2` taşındı): `shared/npcHarita.js`.
- **Turkuaz hale:** haritanın `derinlik.dik` listesi varsa `filo` satırını ekle (`camDenizi.js`, 22-26).
- **Panelin denizi** oyundan ölçülür (açık suyun rengi), Flow resminden alınmaz.
- Test profilinde filo yoksa oyun adayı sahipsize çevirir: seviyeleri oyunda görmek için `sahip: null` bırak.
