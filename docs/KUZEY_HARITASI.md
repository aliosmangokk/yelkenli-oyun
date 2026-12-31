# Donmuş Kuzey — yeni nesil harita

**Durum (2026-12-26):** 2. durak (kod `map2`) baştan üretildi. Eski 6 adanın yerleşim fikri ve ruhu (kar, çam, sıcak pencere ışığı) korundu; bütün resimler Flow'da yeniden yapıldı (Nano Banana 3, 4K; ana liman 21:9). Deneme: `?harita=map2`, tipi `&olay=tipi`, gece yarısı `&olay=geceyarisi`.

**Yön (kullanıcı):** "Her şeyden önce burası Kuzey." Fantastik değil; AAA his ve durup baktıran birkaç yer. Balina iskeleti balina/orka gibi olmalı, ejderha ya da dinozor gibi değil. Rün taşları düz ve ışıksız.

## Adalar (35 parça, 1800×1800 m)
İlk altı sıra değişmez: bilmece, filo adası, NPC ve ticaret bu sıraya bağlıdır.

| Yer | Ne için |
|---|---|
| `liman` | Ana liman: hisar, saat kulesi, iki kızakta gemi, demirhane, fener |
| `kale`, `degirmen`, `hisar`, `pazar`, `zirve` | Eski beş adanın yeni hâli |
| `buzul`, `donanma`, `balina`, `kemik` | Durup baktıran yerler: buzul, buza sıkışmış dört gemi, donmuş balina, balina kemiği kumsalı |
| `rasathane`, `selale`, `kaplica`, `kemer`, `buzkemer`, `mors` | Köşe adaları ve doğa |
| `buzdagi`, `foklar`, `canli` | İkişer kez (biri aynalı) |
| `plaka` … `camkaya` (13 parça) | Açık sudaki küçük karlı kayalar ve buzlar; hepsi ayrı resim. Karsız dört kaya (`bazalt`, `resif`, `sirt`, `yassi`) kullanıcı isteğiyle çıkarıldı: "gereksiz"; anlamı olan ada tercih edilir |

Haritanın ortasında `pazar` durur (kullanıcı isteği: derine inen yamacı herkes görsün); buza sıkışmış filo (`donanma`) hemen batısında, bazalt kemer (`kemer`) güneybatıda. Pazarın önü (güney) ve doğusu bilerek açık: Donmuş Filo gece yarısı `donmusFilo` noktasından çıkar (`shared/haritalar.js`; sunucu, istemci ve Buzul Çemberi aynı noktayı okur).

## Geniş ana liman (2026-12-27)
Kullanıcı seçimi **B**: `liman` 360 m yerine **457 m**, evler aynı boyda, derinlik aynı (ada boydan boya uzadı). Hisar, saat kulesi, tersane, demirhane, fener korundu; ortaya evler, çamlı tepe, ateşli meydan ve iskele eklendi.
- Genişletme yöntemi: ada koydan ikiye ayrılır, aradaki boşluk düz bantla doldurulmuş taslak Flow'a verilir ("fill the middle, keep both sides").
- Buzdağına yaklaşmasın diye merkez batıya kaydı (`-40, -610`); başlangıç ve güvenli su `-30, -500`.
- Pişirme 5376 px: metre başına netlik eskisiyle aynı. Liman ekranı oranı `968 / 336` (`pisir.js` `limanSahnesi` ile `limanPanel.js` birlikte değişir).
- `main.js`: "adaya tıklayınca liman açılır" yarıçapı 130 ile sınırlı; ada büyüyünce açık suya tıklamak limanı açmasın.

## Üretim sırası
1. Flow'da ada resmi, sonra aynı resimden siyah-beyaz kara maskesi. Kar ile buz renkten ayrılmadığı için kara **hiçbir yerde renkten bulunmaz**. 21:9 liman maskesi 16:9'a tamamlanmış kopyadan alınır.
2. `denetim/kuzeyHazirla.py`: denizi tek tona (`rgb(27,67,87)`) düzler, kareye tamamlar.
3. Küçük parçalar: tek resimde 3×2 sayfa, `denetim/kuzeySerpme.py` altıya böler.
4. `pisir.html?harita=kuzey` → `client/public/kuzey/`, `shared/kuzeyYerlesim.js`, `shared/adaMaskeleriKuzey.js`.

## Derine inen su altı yamacı (11 ada)
`pazar`, `buzdagi` (iki kez), `kale`, `degirmen`, `zirve`, `kemer`, `rasathane`, `selale`, `buzul`, `balina`. Kullanıcı: "hissiyatı katlamış".
1. `denetim/kuzeyYamac.py hazirla`: ada üstte, altı boş deniz olan tuval. Flow'a "adayı aynen koru, su altındaki gövdeyi derine uzat" denir.
2. `denetim/kuzeyYamac.py birlestir`: kara eski net resimden, suyun altı yeni resimden gelir; deniz tonu eşitlenir.
   - pazar: tuval `1024`, kayma `0 -215` · buzdagi: tuval `1400`, kayma `188 -65`, iç sınır `190 1210` (Flow resmi yanlarda dikişliydi)
   - selale: tuval `1400`, kayma `188 -53` · ötekiler tuval `1024`, kayma `0 y`: kale -218, degirmen -182, zirve -186, kemer -228, rasathane -201, buzul -214, balina -219
   - buzul ve balinada son değer `buz`: su altındaki parlak beyaz buzu söndürür, yoksa yüzeyde duruyor sanılır
3. `pisir.js` `YAMAC` ayarı. Resim kutusu aşağı büyür, ada merkezi (`merkez` → `mx/mz`) karanın ortasında kalır: çarpışma, sığ su ve NPC noktaları değişmez.

**Yapılmayanlar:** `mors` ve `buzkemer` denendi; su altındaki buz adadan kopuk durdu, eski hâlleri kaldı. Taş adalarda yamaç güzel, düz buz parçalarında değil.
**Flow buzda yarı su altı kesiti çiziyor** (ufuk çizgisi gibi su hattı). İstemde "aerial view of ONE continuous water surface, NOT split-level, NO horizontal waterline" ve "ONE continuous body" yaz.

## Dersler
- Yeni ada eklenince `KUZEY_HAVA.derinlik.dik` listesine de yaz. Yazılmazsa küçük kayanın çevresinde kocaman turkuaz hale oluşur (buz için 40, kaya için 34).
- Mini haritanın küçük resim belleği (`adaYukle.js`) 36 ada ile sınırlıydı; 39 adada mini harita boş kalıyordu. Sınır 64 oldu ve açık haritanın resmi silinmez.
- Tipide sis beyaza döner: `KUZEY_HAVA.tipi`.

## Kar (2026-12-26)
`client/src/render/kuzeyKar.js`, `dunya.js` içinden çağrılır. Taneler tek `Points`, havadaki kar tülü tek ekran düzlemi; hareketin tamamı ekran kartında.
- Kullanıcı kararı: normalde **sakin**; haritada canlı boss varken (Fiyort Lordu veya gece yarısı Donmuş Amiral) **lapa lapa**. Boss tipiden önce gelir: sunucu her bossla 120-150 sn tipi de başlatır, o sırada kar yine lapa lapadır (tipinin sisi ve dar görüşü aynen sürer). Çevrimiçinde uzaktaki bossun canı 0 görünür; `main.js` listede durmasını canlı sayar. Geçişler birkaç saniyede yumuşak. Ayarlar `KAR_TURLERI`.
- Kullanıcı kararı (2026-12-31): tipide kar iki kez %20 yavaşlatıldı, ilk hızın %64'ü (`dusus`, `ruzgar`, `tulHiz` birlikte; açı aynı kalsın diye). Miktar (`yogun`) değişmedi.
- Rüzgârlı ve sırayla değişen "yaşayan hava" seçilmedi; ayarları git geçmişinde (`d9ad2f5`).
- Deneme: Dünya Haritası → Görevler → "Donmuş Filo + Boss" ve "Tipi" test düğmeleri (`?harita=map2`).
- Dersler: kristal desenli tane küçükken nokta gibi durur, düzensiz yumuşak yumak doğal görünür. Öndeki flu tane düzgün daire olursa su damlası sanılır. Kamera dik izdüşümlü; derinlik boy, hız ve gemi gidince kayma payıyla verilir.
- Chrome 1728×817 2×: sakin, lapa lapa ve tipi 120-130 FPS (eski kar 126).

## Orkalar (2026-12-31)
Kuzey'e özel üç orka sürüsü (5, 4 ve 3 üye, ikisi yavru) açık denizde gezer; nefes alır, yunuslar, sıçrar, dalar. Yalnız görüntüdür: çarpışma, hasar ve ses yok. Yerleri saatten hesaplanır, herkes aynı orkayı aynı yerde görür.
- Sürüler ve deniz rengi: `client/src/render/canliSurusu.js` → `HARITA_CANLISI.map2`. Yollar `shared/canliYollari.js` (3,5 · 2,8 · 2,1 km, kıyıya en dar 48 m); **ada yeri değişirse** `node tools/deniz-canlisi/yol.mjs map2` yeniden çalıştırılır.
- Deneme: `node tools/deniz-canlisi/oyunda.mjs map2`. Üç saatlik gezide karaya değen yok (su üstünde en yakın 13 m). Yük: 12 orka 0-0,2 ms, 50 orka 0-0,5 ms.
- Adım sırası ve dersler: `.claude/skills/deniz-canlisi/SKILL.md`. Zayıf bilgisayarda ölçülmedi.

## Ölçüm (2026-12-26, Chrome, 1728×817, 2×)
Merkez, buz bölgesi ve kale önü 120 FPS; en yavaş %1 kare 10,5 ms. Doku yükü 404 MB (Çin 451, Baharat 342). Sekiz yeni yamaç dosyaların açılmış boyunu yaklaşık %13 büyüttü; oyunda yeniden ölçülmedi. `npm run check`: 44 geçti, 5 eski hata (bu işten önce de vardı).
Bakılmayan: gece yarısı filosunun canlı çıkışı ve çevrimiçi oyun.

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `kaynak/kuzey/ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`.
