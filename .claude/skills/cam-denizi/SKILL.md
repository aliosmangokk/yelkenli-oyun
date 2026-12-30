---
name: cam-denizi
description: Çam Denizi tarzı (harita 'cam', Niflheim Fiyordu) deniz ve ada üretim tarzı - koyu petrol deniz, zümrüt boyalı sığlık, ön kıyı köpüğü, Flow ile 4K çamlı kireçtaşı adaları ve pişirme adımları. "Çam Denizi", "Çam Denizi tarzı", "bu denizi başka haritada kullan", "yeni ada ekle", "Flow ile ada üret", "kıyı geçişi", "köpük", "deniz rengi" denince ve Çam Denizi'nin adasına/denizine dokunan her işte önce bunu oku.
---

# Çam Denizi

Oyundaki haritanın adı **Niflheim Fiyordu** (kod `cam`, 4. durak). "Çam Denizi" bu deniz ve ada tarzının adıdır.

**Görünüm:** sinematik, doğal, AAA. Dik üstten bakış, sıcak güneş sağ üstten, çamlı kireçtaşı adaları, koyu ahşap köyler, pagodalar, torii, koyu petrol deniz, zümrüt lagün.

Kullanıcı bu denizi çok beğendi ve oyunun ana rengine yakıştırdı. Renk, filtre veya efekt eklemeden önce sor.

## Onaylanan / reddedilen

| Onaylandı | Reddedildi |
|---|---|
| Sığlığın resmin kendi boyalı suyundan gelmesi | Kodla üretilmiş zümrüt halka (lekeli, yapay) |
| Su hareketi ve köpük yalnız **bize bakan** kıyıda | Adanın arkasında/üstünde hareket (keskinliği düşürür) |
| Adanın görünmeyen arka kenarı net kesik | Arka kenarda yumuşak, hatalı geçiş |
| Durgun ışıklı koyu deniz | Dalga kabarmasına göre gezen ışık |
| Git-gelli, kesik kesik, dantel köpük | Düz çizgi gibi köpük |
| Ağaçlar tek tek seçilen, keskin adalar | Bulanık resmi büyütüp kullanmak |

## Dosyalar

| Ne | Nerede |
|---|---|
| Deniz + ada çizimi (shader'lar) | `client/src/render/camDenizi.js` |
| Kaynak resimler (Flow çıktısı) | `.claude/skills/cam-denizi/kaynak/` |
| Pişirici | `pisir.js`, `pisir.html`, `sunucu.py` (bu klasörde) |
| Oyun dosyaları (üretilir) | `client/public/cam/` |
| Yerleşim ve çarpışma (üretilir, elle düzenleme) | `shared/camYerlesim.js`, `shared/adaMaskeleriCam.js` |
| Harita kaydı | `shared/haritalar.js` → `cam` |

Deneme adresi: `?harita=cam` (oyunda `[M]` atlasından da gidilir).

## Deniz tarifi

Oyunun `render/deniz.js` denizinin **ayrı bir örneği** kurulur ve yalnız onun shader metni değiştirilir. Diğer haritaların denizine dokunulmaz. `deniz.js`'te aranan satır değişirse konsolda "Çam denizi: deniz shader değişmiş" uyarısı çıkar.

| Ayar | Değer |
|---|---|
| Koyu / açık su | `rgb(6,50,62)` / `rgb(10,61,74)` |
| Sis (su / hava) | `rgb(12,66,79)` / `rgb(72,114,126)` |
| Kostik · kırışık · parıltı | .05 · .12 · .08 |
| Kabarma ışığı `uKabar` | **0** (koyu suda gezen leke yapar) |
| Dalga dokusu | `dalga.webp`, resmin açık suyundan, ekrana hizalı okunur |

- `deniz.guncelle`'ye `ortam` verme: verilirse sis rengi tropik tona kayar.
- Yağmur, kar, tutulma, Amazon sisi bu haritada kapalı. Bulut, fener, martı, duman yok.

## Ada ve kıyı geçişi

Her ada tek düzlem, tek çizim çağrısı. Resim + pişirilmiş maske (R görünürlük, G kıyıya uzaklık, B bize bakan su).

- Resmin açık deniz rengi kıyıdan uzaklaştıkça oyun denizine taşınır: dikiş kalmaz.
- Sığlıkta yumuşak güneş ağı, suda ince kırılma; kayanın dibinde sıfır.
- Köpük: yalnız ön yüzde ve su renginde; faz kıyı boyunca kayar, gelir ve çekilir.
- Ada düzlemi kamera yönünde 95 m geriye itilir, gemiler hep önünde kalır.

## Gemi-ada dengesi

Kullanıcı büyük adanın yanında geminin kaybolduğunu ve kameranın yakın kaldığını söyledi.

- Ana ada **340 m** (440 büyük geldi). Adacıklar `OLCEK = .77` ile küçültülür (`pisir.js`).
- Kamera bu haritada `kameraUzaklik: 1.25` (`haritalar.js`); sis de aynı oranda büyür.
- Ada boyutu değişirse liman `baslangic` ve `guvenli` noktaları aynı oranda güncellenir.

## Gemi-ada çarpışması

Adalar resimden geldiği için oyuncunun merkez payı pruva ve kıça yetmez. `shared/sim.js` içindeki `GOVDE_UC` noktaları yalnız `cam` haritasında gövdeyi adadan uzak tutar (elit gemide en kötü durumda giriş %9,4 → %0,13). Yeni bir resim-adalı haritada aynı koşula haritayı ekle ve gövdeyi simülasyonla yeniden ölç.

**Kara maskesini resmin üstüne bindirip gözle bak.** Sürüş testi maskeye göre ölçtüğü için maskede eksik kayayı göremez: gölgedeki gri/mavimsi kayalar su sayılmış, gemi içlerinden geçmişti. `pisir.js` bunun için çarpışmaya ayrı bir `engel` karası çıkarır (görsel maskeye dokunmaz). Renkten seçilemeyen kaya `ELLE_KAYA`, gemiyi sıkıştıran ince parça (kule anteni) `ELLE_SU` listesine yazılır. Yalnız çarpışma değiştiyse pişirdikten sonra `git checkout -- client/public/cam shared/camYerlesim.js`.

## Flow ile ada üretimi

Kullanıcının Chrome'unda Google Flow, **Nano Banana 3**, **21:9**, **4K** indir (kullanıcı kararı, 2026-12-30; eski Çam Denizi adaları 1:1 çizilmişti). 8K ek detay vermiyor. Kalite ve ölçek ölçütü Santorini liman adası: `docs/agent-v2/10-harita-ortak.md`.

- Adayı baştan ürettir. Bulanık resme bağlı "yeniden çiz" istemi bulanık kalır.
- Stil için net bir adayı referans ekle.
- Ana ada için 3 ayrı seçenek üret, kullanıcı seçsin.
- Ada karenin ortasında, dört yanı açık koyu su; gemi, insan, yazı, sis yok.

Tek adacık istemi (parantezleri doldur):

```text
Use Nano Banana. Generate exactly ONE image, 1:1 square. Use the attached images ONLY as style reference: same world, same architecture (dark weathered wooden houses with ridged roofs, black Japanese pagoda towers, stone walls, wooden jetties, red torii), same pines and cedars, pale grey limestone cliffs, same steep top-down aerial camera angle, same warm sunlight from the upper right with long shadows to the lower left, same color palette and dark teal sea. Create a NEW island: <ada tarifi>. The island sits in the CENTER and fills about 70 percent of the frame, completely surrounded by open calm dark teal water touching all four edges; nothing else in the frame. Emerald shallows hug its shore. Razor sharp AAA detail: individual trees with branches, cracked rock strata, moss. No ships, no people, no text, no fog.
```

Liman adasında ayrıca: `crescent (horseshoe) island whose open side faces the BOTTOM of the image`, `lagoon entrance about one third of the island width, completely free of rocks and piers`, `middle of the lagoon is open deep water where large sailing ships can anchor`.

## Pişirme

1. Resmi `kaynak/` içine koy (`adacik_<ad>.webp`, 2048²; ana ada `ada_ana.webp`, 4096²).
2. `pisir.js` içindeki `BUYUK`, `SERPME` veya `ADALAR` listesine ekle. Koordinat zemin metresi, `-z` ekranda yukarı. **İlk ada liman adası kalmalı.**
3. Depo kökünden çalıştır:

```bash
python3 .claude/skills/cam-denizi/sunucu.py
```

4. `http://127.0.0.1:5199/.claude/skills/cam-denizi/pisir.html` aç, sekme başlığı `BITTI` olunca sunucuyu kapat.

## Kontrol

- Liman başlangıcı ve güvenli daire suda mı (`haritalar.js` → `cam.liman`).
- `window.oyun.haritaGecis` / `hedef` / `ileri` / `karada` ile tur: gemi karaya girmemeli.
- Harita değiştirip dönünce `renderer.info.memory.textures` büyümemeli.
- `npm run check`: değişiklikten önceki sonuçla aynı olmalı.

## Bu tarzda yeni bir harita

Kayıt yerleri: `shared/` (`haritalar.js`, `ilerleme.js`, `adaMaskeleri.js`, `aileler.js`, `npcHarita.js`), `client/src/` (`main.js`, `miniharita.js`, `dunyaHaritasi.js`, `limanPanel.js`, `tersane.js`, `render/dunya.js`, `kaptanKart/oyunBagla.js`), `server/src/` (`rooms/DenizOdasi.ts`, `shared.d.ts`). Aramak için: `grep -rn "'cam'" shared client/src server/src`.

## Baharat Denizi (harita `baharat`, 2026-12-25)

Aynı teknik, kendi adaları ve havası. Ayrıntı: `docs/BAHARAT_HARITASI.md`.

- Kurulum: `camDeniziKur(S, { adalar: BAHARAT_ADALAR, hava: BAHARAT_HAVA })`; ilk girişte kurulur. Yeni harita için kendi `hava` nesnesini yaz.
- Pişirme: `pisir.html?harita=baharat`. Sekme takılırsa yeni sekmede aç.
- Ham Flow resminin denizi düz değildir: önce `denetim/denizDuzle.py`, sonra `denetim/denetle.py`.
- Işık yönü soldan ve hafif alttan (oyunun gemi güneşi), Niflheim'deki gibi sağ üstten değil.

## Fırtına Kıyısı (harita `karayip`, 2026-12-25)

Aynı teknik, fırtına sonrası havası. Ayrıntı: `docs/FIRTINA_KIYISI_HARITASI.md`.

- Bulut gölgesi haritaya özel ayarlanır: `hava.bulut` (`esik`, `olcek`, `ruzgar`); yazılmazsa Baharat değerleri kalır.
- Su altında mercan varsa kara maskesini renge bırakma: `denetim/karaMaske.py` + `kaynak/karayip/bolgeler.json`, pişiricide `kara_<ad>.png`.
- Doğal derinlik geçişi: `hava.derinlik` (`denizDerinligi.js`); yazılmazsa harita eskisi gibi çizilir.
- Su altı yamacını derine uzatmak: `denetim/yamacUzat.py`. Yalnız bize bakan ön yüzde ve birkaç adada; pişiricide `gecis` leke kenarını yumuşatır.
- Yamacı Flow'a çizdirip eski net karayla birleştirmek (Kuzey, en güzel sonuç): `denetim/kuzeyYamac.py`, ayrıntı `docs/KUZEY_HARITASI.md`.
- Ada boyunu metreyle değil, resimdeki ev / ağaç ile geminin oranına göre seç.
- Çarpışmayı Node'da sınarken önce `sunucuKaraKur()` çağır; çağrılmazsa kara hiç yoktur ve sonuç yanlışlıkla temiz çıkar.

## Penglai Adaları (harita `cin`, 2026-12-26)

**Ağaçlar bulanık görünüyorsa (2026-12-26):** sebep çözünürlük değil. Koyu yapraklar (parlaklık 53, taş 123) ekrana küçülünce tek leke oluyor. `pisir.js` içindeki `yaprakAc` yalnız yeşil ve doygun kırmızı piksellerde gölgeyi biraz açar, yaprak kümesi boyunda (0,4 birim) kontrast ekler; oyunda ek yük yok. Şimdilik yalnız `cin`; daha güçlüsü beyaz benek yapar.

**Sis evlerin üstünde az görünüyorsa (2026-12-26):** adanın temiz resmi değişince sis haritası da yeni resimden çıkarılır; renkli çatılar eski ince tülü yutuyor. Flow'a "ince sis ekle" demek yetmiyor, "heavy, clearly visible fog banks" gerekiyor. Kara üstündeki sis 2,1 kat güçlendirildi (üst evler %6 → %31, orta %6 → %21); açık denizdeki sis, rıhtım ve gemiler olduğu gibi bırakıldı.

**Liman içi ekranı ("Limana Gir"), ekranı kaplar (2026-12-26, kullanıcı kararı):** Santorini geniş ada olduğu için ekranı kendisi doldurur. Kareye yakın adayı bütün olarak ortaya koyma: iki yanı boş kaldı, "kötü olmuş" diye reddedildi. Köye yakınlaş: `pisir.js` → `limanSahnesi` ekran oranında kesit alır, `limanPanel.js` → `LIMAN_KISILERI`'nde `tamEkran: true` ve `oran` (kesitle aynı) verilir; arkadaki deniz saydamdır, Santorini'deki gibi koyu zemine karışır (yeşil deniz arkada istenmedi), koyun suyu kalır; yazı arkası kararması `index.html` `.tam-liman`. Kişileri evlerin üstüne yeniden yerleştir; 16:9, 21:9, 4:3 ve dik ekranda bak. Pişirme bitmeden (başlık BITTI) sayfadan ayrılma, dosya eski kalır.

**Resimden ada ayırma:** ada çokgenle kesilir, yeri çevredeki suyun yayılmasıyla (Laplace) ve boş denizin dalga dokusuyla doldurulur; kara ve sis haritaları da aynı çokgenle ayrılır. Flow'a "yarı boy" demek yetmeyebilir: küçülmeyi ölç, gerekirse ikinci düzenleme iste.

**8K indirme (ölçüldü, 2026-12-26):** Flow'un 4K ve 8K'sı aynı 2K aslından büyütülür. Oyundaki boya indirilince 8K daha yumuşak kaldı (keskinlik 4K 26,0, 8K 20,3). 8192'lik doku tek adada 358 MB ister. 4K indir; en önemli ada tam 4096, ötekiler daha küçük pişer.

Aynı teknik, üstüne sis. Ayrıntı: `docs/CIN_HARITASI.md`.

- Flow'da her ada üç adım: temiz ada → aynı adanın sislisi → kara maskesi. Üçü de aynı kadrajda kalmalı; `denetim/adaHazirla.py` kaymayı ölçer, denizi düzler, sis haritasını iki resmin farkından çıkarır.
- Yeni ada isterken pilotu referans ver ve "SAME HIGH CAMERA" yaz; yazılmazsa kamera alçalır, ışık ısınır, ada diğerlerine uymaz.
- Aynı şablondan çıkan kıyılar birbirine benzer: pişiricide `cevir` adayı yatay çevirir, `kaynak` başka adanın resmini küçük boyda yeniden kullanır.
- Doku yoğunluğu 9,5-11 piksel/birim; üstü bellek sınırını (300 MB) aşar.
- Deniz sisi suyu grileştirir: rengi kapatmadan önce oyundan kare al, suyun doygunluğunu referans fotoğrafla ölç.

## Unutulmuşların Adası (harita `map1`, pişirici adı `amazon`, 2026-12-26)
Ayrıntı `docs/UNUTULMUSLAR_HARITASI.md`. Bu haritada öğrenilenler:
- **Kapıyı paylaşma:** 5199 başka bir oturumun sunucusu olabilir; o zaman pişen dosyalar onun klasörüne yazılır. Önce `lsof -nP -iTCP:5199 -sTCP:LISTEN` bak, doluysa `PORT=5198 python3 .claude/skills/cam-denizi/sunucu.py`.
- `pisir.js` değişince tarayıcı eskisini tutabilir: sayfada `fetch('pisir.js',{cache:'reload'})`, sonra yenile.
- Flow 16:9 verirse `adaHazirla.py` kenarları denizle doldurur; `--sari` saz çatı ve toprak yolun sarısını azaltır; sissiz tek resim de kabul edilir.
- **Köprü altından geçiş:** köprü `ust` katmanı olarak ayrı pişer ve geminin üstüne çizilir. Uçurumun örttüğü su `gecit` + `gecitYari` ile yalnız çarpışmada açılır; koordinatlar 1024'lük ızgaradadır. Yarı genişliği tıklayıp rota buldurarak dene, elle geçmek yetmez.

## Filo Adası

Filo adası üretimi ayrı skill'dedir: `.claude/skills/filo-adasi/SKILL.md`.

## Bilinen yük

Ada dokuları yaklaşık 300 MB ekran kartı belleği (yalnız bu haritadayken). Zayıf cihazda sorun olursa doku sıkıştırma veya küçük sürüm düşünülür.

## Santorini (harita `map3`, 2026-12-27)

Santorini'nin denizi de artık bu teknik. Adaları pişirilmemiştir: resimleri `dunya.js` çizer, deniz onların yerini yalnız derinlik geçişi için bilir.

- Ton: `camDenizi.js` → `SANTORINI_TONLAR` (A Ege Safiri, B Koyu Petrol, C Açık Kaldera); hava ve derinlik: `SANTORINI_HAVA`. Kıyının su rengi tonla birlikte değişir (`ADA_KIYI`).
- Admin düğmesi / **K** tonları ve en sonda eski turkuazı (`zumrutSabitDeniz.js`) gezdirir; `?deniz=a|b|c` ile de açılır. Kullanıcı ton seçince ötekiler kaldırılabilir.
- Kullanıcı B Koyu Petrol'ü seçti (varsayılan) ve "adalara uygun" istedi: kıyı rengi adaların kendi boyalı suyuna (≈ 33,88,97) yakın tutulur; koyu lav kayalı adalar `dik` ile derinden yükselir (şapel, tiyatro, mağara dahil), turkuaz yalnız kumlu koylarda (Zeytin Koyu, Mavi Boğaz) kalır. Kayalığın önünde geniş turkuaz leke = `dik` eksik demektir.
- Kıyıya gelip çekilen köpük `dunya.js` ada gölgelendiricisindedir ("3)" bölümü) ve `camDenizi.js` → `ADA_FS` formülünün aynısıdır: birini değiştirirsen ötekini de değiştir. Deniz tarafındaki kıyı köpüğü (`kiyiShader`) kapalıdır; ada tarafı zayıflarsa Santorini'de dalga hiç kalmaz. Kıyıya uzaklık hazır dosyadan okunur: `map3/kiyi/<ada>.png`, `denetim/santoriniKiyi.py` pişirir. Santorini'ye ada ekler ya da resmini değiştirirsen betiği yeniden çalıştır (denetim klasörü verirsen kırmızı kıyı çizgili resim yazar), rengin yanıldığı yeri `santoriniKiyi.json`'da çokgenle düzelt; dosya yoksa o adada dalga olmaz. Çarpışma buna bakmaz, yine 240'lık ızgaradandır.
- `havaIsigiAyarla`'ya Santorini havası **verilmez**: verilirse Amaterasu'nun güneş tutulması ışığı çalışmaz.
- Eski beyaz bulut lekeleri bu denizde kapalıdır (`deniz.bulutGolgeli`), yerini gezen bulut gölgesi alır.
- Kullanıcı tercihleri: sarı güneş tonu yok, dalga doğal, akış yönü dalga çizgilerinden okunur.

## Endülüs Kıyıları (harita `endulus`, 2026-12-27)
Ayrıntı: `docs/ENDULUS_HARITASI.md`.
- Her adanın hatırlanacak tek bir rengi olsun (kullanıcı mor lavanta adasını örnek gösterdi); solgun gelirse `denetim/renkAc.py` yalnız o rengi açar.
- Köprü altından gemi geçecekse köprüyü ayrı üst katman pişir (`ust` + `ustKutu`), maskede geçidi açık bırak ve geçişi üç gemi boyunda sına.
- Netlik: büyük adayı 9 piksel/metrenin altına küçültme (kullanıcı 7,8'i bulanık buldu); küçültünce `karaKeskin` uygula. Uçuşan ögeler (yaprak, kuş) sisin altında çizilir, görüş sınırında erir.
- Geniş (21:9) limanda kenar binaları dışa yatıksa önce eğimi ölç, `denetim/dikle.py` ile düzelt; Flow'a yeniden çizdirmek işe yaramadı.
- Kızıl taşlı adada maske: `denetim/kizilMaske.py`.
- Kuzey araçları başka denizde `DENIZ` ortam değişkeniyle kullanılır.

## Donmuş Kuzey (harita `map2`, pişirici adı `kuzey`, 2026-12-26)
Ayrıntı: `docs/KUZEY_HARITASI.md`.
- Kar ve buzda kara maskesi renkten çıkmaz: maskeyi aynı resimden Flow'a yaptır, `denetim/kuzeyHazirla.py` ile hazırla.
- Küçük kaya ve buzları tek resimde 3×2 sayfa iste, `denetim/kuzeySerpme.py` böler; hepsi ayrı parça olur, kopya görünmez.
- Adayı derinden yükselen dağ gibi göstermek (en iyi yöntem): su altını Flow'a uzattır, `denetim/kuzeyYamac.py` ile eski net karayla birleştir, `pisir.js`'te `YAMAC` + `merkez` ver.
- Yeni parçayı `KUZEY_HAVA.derinlik.dik` listesine yazmayı unutma; yazılmazsa çevresinde geniş turkuaz hale çıkar.
