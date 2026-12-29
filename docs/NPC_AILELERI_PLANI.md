# NPC Aileleri Planı

Tarih: 2026-12-26 · Durum: **bütün haritaların ailesi bitti.** Yedi harita oyunda denendi; Abis ailesi hazır, haritası bu dala gelince açılır. Yalnız bu dalda; commit ve canlı yayın yok.

## 1. Kısaca

Her haritanın kendi denizcileri olacak: kendi gövdesi, kendi yelkeni, kendi savaşma biçimi. Haritayı tanımak için adaya bakmak gerekmeyecek; ufuktaki gemi hangi denizde olduğunu söyleyecek.

- **Beş yeni aile:** Niflheim, Baharat, Fırtına Kıyısı, Penglai ve Abisin Laneti.
- **Üç yenileme:** Donmuş Kuzey, Unutulmuşların Adası ve Santorini.
- **Aynen kalan:** Ruh Ağacı Koyu.
- **Daha az, daha anlamlı gemi:** Kuzey 20'den 12'ye, Santorini 18'den 14'e iner. Gemiler tek tek dağılmaz; çift, kervan, pusu ve hat olarak gezer.
- **Performans:** yeni gemiler mevcut gövde kurucusunu ve dokuları paylaşır; sıradan bir NPC 11.000–17.000 üçgendir (bugünküler 10.600–16.300).
- **Mitoloji:** her aile kendi denizinin efsanesinden beslenir.

## 2. Bugünkü sorun

| Bulgu | Oyuncunun gördüğü |
|---|---|
| Baharat, Fırtına Kıyısı ve Penglai'de Santorini filosu var, yalnız adı değişik | Üç yeni harita, aynı beyaz gemi |
| Niflheim'da Kuzey'in gemileri var, yalnız canı yüksek | Sisli fiyortta kar gemisi |
| Bütün aileler 3 gövde modelini paylaşıyor | Uzaktan hepsi aynı siluet |
| 5., 6. ve 7. durakta can 90–480; 4. durakta 1100–1450 | İlerledikçe oyun kolaylaşıyor |
| "Büyük" tipteki NPC, normal tipten 1,75 kat sık ateş ediyor; Kuzey'in 20 gemisi de büyük tip | Kuzey kalabalık ve boğucu |
| Hemen her NPC aynı biçimde dönüp ateş ediyor | Dövüşler birbirine benziyor |

Örnek: 22 altın toplu Fırkateyn, tek bir Fiyort Muhafızı'nı 45 saniyede batırıyor. Muhafız aynı sürede oyuncunun canının %116'sı kadar hasar veriyor; yani oyuncu tamir etmeden kazanamıyor.

## 3. Tasarım kuralları

1. **Her ailenin tek güçlü kimliği olur.** Gerçek gemi oranı korunur; üst üste süs, karışık fantezi yok.
2. **Üç mesafeden tanınır:** uzakta siluet, ortada yelken ve renk, yakında işçilik (kaplama tahtası, demir bağ, küpeşte, kıç feneri).
3. **Gemi yelkeniyle var olur.** Direk başına tek, geniş kare yelken; eteği derin oyuk, altından güverte ve toplar görünür. İşleme bütün yelkeni kaplar. Gövde kısa ve derli toplu: kıçta basamaklı yüksek kasara, alçak orta güverte, yükselen baş, öne uzanan gaga (27 Aralık: ilk uzun gövdeler "tahta gibi, kayık gibi" bulundu). Gaga dahil ekranda ince gemi ~25, ağır gemi ~30, sancak ~32 birim; Paladin 28, Yacumama 32,5; bordada 2–3 iri top. Tombul, kısa ya da küçük yelkenli gemi yok.
4. **Gövde kurucusu ortak, silüet ayrı.** Korvet, Kalyon ve Fırkateyn'in kurucusu ve işlenmiş dokuları kullanılır; her gemi kendi ölçüsünü, armasını ve rengini alır. Özel gemilerin (Paladin, Yacumama, Baba Ölüm, Sis Hayaleti, Büyük Fırkateyn) gövdesi NPC'ye verilmez.
5. **Dövüş biçimi haritadan doğar:** siste pusu, boğazda kervan, fırtınada tuzak, nöbet denizinde düzenli hat.
6. **Tehlike önceden belli olur.** Her saldırının görünür ya da duyulur bir işareti vardır; oyuncu "haksızlık" demez.
7. **Yelken ve gövde rengi haritanın paletinden gelir.** Niflheim'da kırmızı yok: sis beyazı, gece petrolü, çam yeşili, soluk ay.
8. **Gemi küt ya da dikdörtgen durmaz.** Pruva sivri; kıç dik ve düz aynalı, kavisli ya da kayık gibi değil; yanlar düz, tombulluk yok; güverte hattı kesintisiz (27 Aralık'ta yuvarlak kıç reddedildi).
9. **Deniz nefes alır.** Batan gemi aynı yerde 15 saniyede belirmez; 45 saniye sonra, gözden uzakta doğar. (Oyuncu doğum yerinden ayrılmazsa en geç 90 saniyede doğar.)
10. **Yelkenleri kullanıcı numarayla seçti (27 Aralık, ikinci seçim).** Santorini 2 ahtapot, Kuzey 5 kar kristali, Niflheim 8 rün, Fırtına 16 kurukafa dümen, Kızılbaş 22 çapraz pala, Abis 30 kırık taç. İki yelkenli aileler: Baharat 11 (Sambuk, Bağla) ve 12 (Gurab, Süheyl); Kara Lotus 20 (Kül, Kor) ve 21 (Gölge, Hükümdar); Penglai 25 (Jiao, Bixi) ve 27 (Turna). Rütbeyi boy, direk, top ve kıç ayırır. Öteki resimler saklı: numaralı tablo `docs/npc-yelkenleri.jpg`, değiştirme yeri `npcAileGemi.js` içindeki `AILE_YELKENI`. Aşağıdaki tablolarda gemi gemi anlatılan yelkenler ilk tasarımlardır.

## 4. Aileler

### 4.1 Niflheim Fiyordu — **Sis Kurtları**
*Sisin içinde önce feneri görürsün. Sonra ikincisini, arkanda.*

İskandinav efsanesinde Sköll güneşi, Hati ayı kovalar; Mánagarm ise ayı yutan kurttur.

| Gemi | Silüet ve yelken |
|---|---|
| **Sköll** (ince) | İki direk, iki kare yelken. Sis beyazı bezde soluk altın güneşi ısıran kara kurt |
| **Hati** (ince, Sköll'ün ikizi) | Aynı gövde, farklı arma: tek dev kare yelken ve kıçta yan yelken. Gece petrolü bezde hilali ısıran gümüş kurt. İkisi yan yana gelince kurtlar birbirine ayna olur |
| **Stav Muhafızı** (ağır) | İki kare yelken, kıçta yan yelken, bordada üç iri top. Petrol yeşili bezde bütün yelkeni kaplayan koruyucu rün |
| **Mánagarm** (sancak) | Üç kare yelkenli tek gemi, ailenin en uzun gövdesi. Koyu petrol bezde soluk dolunayın önünde uluyan kurt |

- **Renk:** fiyort köyünün koyu meşesi, çam yeşili küpeşte kuşağı, kenarda gümüş örgü bordür.
- **Dövüş:** çift, sisin kenarında yavaş bekler. Yaklaşınca biri önüne geçer, öteki arkana dolanır; birkaç salvodan sonra sise çekilip yeniden gelir.
- **İşaret:** çift ilk kez ateş açarken boru sesi; ayrıca konuşma balonu ve "ateş ediyor" kartı.
- **Unutulmaz an:** sisin içinden boruyla birlikte iki yanından çıkan iki kurt.
- **Davranış:** çiftler 125 metreye girene saldırır; Stav ve Mánagarm yalnız vurulunca karşılık verir.

### 4.2 Baharat Denizi — **Altın Mevsim Kervanı**
*Muson döndü, ambarlar dolu. Boğaza varırlarsa kaybettin.*

| Gemi | Siluet ve işçilik |
|---|---|
| **Sambuk** (ince, kervan koruması) | Dikişli tik gövde, ileri yatık iki direk, geniş üçgen yelken |
| **Bağla** (hazine gemisi, silahsız) | Yüksek oymalı kıç, güvertede bağlı balyalar ve küpler |
| **Gurab** (ağır, boğaz bekçisi) | Uzun sivri pruva, alçak ön güverte, iri baş topları |
| **Süheyl** (sancak) | Üç yatık direk, oyma tik kıç, pirinç işleme; adını denizcilerin yön bulduğu yıldızdan alır |

- **Renk:** bal rengi tik, pirinç, safran ve çivit yelken; kenarda baskı kumaş bordürü.
- **Dövüş:** iki kervan gezer; her birinde 1 Bağla ve 2 Sambuk var. Vurulunca Bağla boğaza kaçar, Sambuklar araya girer.
- **Seçim:** önce korumayı mı batırırsın, hazinenin peşine mi düşersin?
- **Unutulmaz an:** altın ışıkta, boğaza yetişmeden hazine gemisini yakalamak.
- **Sınır:** din, tanrı ya da ibadet yeri kullanılmaz. Oyuncu ticaret paneline dokunulmaz.

### 4.3 Fırtına Kıyısı — **Kara Fener Kardeşliği**
*Kıyıda yanan her ışık liman değildir.*

Sahte ışıkla gemileri kayalara çeken enkaz yağmacıları.

| Gemi | Siluet ve işçilik |
|---|---|
| **Yaralı Brik** (yem) | Üst direği kırık, tek kehribar feneri yanan brik |
| **Siren Şalopası** (ince, pusucu; gemileri kayalara çağıran sirenlerden) | Alçak siyah gövde, eğik direk, uzun yan yelken |
| **Enkaz Kalyonu** (ağır, yağmacı) | Geniş gövde; eski gemilerden gelen tahtalar kalın demir kuşakla düzenli biçimde bağlanmış |
| **Son Işık** (sancak) | Ağır gövde, kıçta insan boyunu aşan demir kafesli fener |

- **Renk:** katran siyahı, paslı demir, fırtına grisi yelken; tek sıcak renk kehribar fener.
- **Dövüş:** Yaralı Brik yalnız ve zayıf görünür. Ona saldırınca iki Siren Şalopası, burnun arkasından çıkıp kaçış yolunu kapatır.
- **İşaret:** Brik'in feneri kehribardan kırmızıya döner; Siren Şalopaları 2 saniye sonra çıkar. Dikkatli kaptan tuzağı fenerden tanır.
- **Unutulmaz an:** "kolay av" dediğin geminin feneri kırmızıya döndüğünde.

### 4.4 Penglai Adaları — **Yeşim Nöbet Donanması**
*Tek davul vuruşu, üç gemi, tek salvo.*

| Gemi | Siluet ve işçilik |
|---|---|
| **Jiao Cunku** (ince, üçlü hat; seli getiren deniz ejderinden) | Yüksek kıç, küt pruva, çıtalı yelpaze yelken |
| **Bixi Kulesi** (ağır; sırtında yazıt taşıyan ejder kaplumbağadan) | İki katlı savaş kulesi, siperli küpeşte, iri borda topları |
| **Deniz Turnası** (sancak; ölümsüzlerin adasına yol gösteren turnadan) | Üç direk, fildişi yelpaze yelkenler, kıçta ince turna oyması |

- **Renk:** bal rengi ahşap, seladon yeşili, fildişi yelken; yelkende çok soluk mürekkep dağları. Siyah pagoda, kırmızı kapı ve koyu ahşap yok.
- **Dövüş:** üç Jiao Cunku tek sıra gelir ve aynı anda ateş eder. Aradaki sessizlik senin fırsatın; hattı bozan kazanır.
- **İşaret:** ortak salvodan 1,5 saniye önce tek davul.
- **Unutulmaz an:** sabah sisinden düzgün aralıkla çıkan üç yelpaze yelken.

### 4.5 Donmuş Kuzey — **Ayaz Filosu** (yenileme)
Havası, renkleri, adları ve bossları korunur; sorun kalabalık olmasıydı.

- **20 → 12 gemi:** üç çift Ayaz Akıncısı ve tek gezen altı Fiyort Muhafızı.
- **Görünüm:** Muhafız'a demir kaplı buz kıran pruva; ikisine de küpeşte ve halatta buz işçiliği.
- **Dövüş:** Akıncılardan biri kar güllesiyle yavaşlatır, öteki yanaşır. Akıncı artık normal hızda ateş eder; ağır ve sık ateş yalnız Muhafız'da kalır.
- Kar Boss, Donmuş Filo ve MORS aynen kalır.

### 4.6 Unutulmuşların Adası — **Kara Lotus ve Kızılbaş** (yenileme, geri açılış)
Şu an kapalı olan harita, iki ailenin savaşıyla açılır.

- **6'ya 6, 12 gemi.** Cephe haritanın ortasında; oyuncu gelmese de savaşırlar.
- **Lotus:** ince obsidyen gövde, taç yaprağı gibi kapanan kıç, uzun mesafeden atış.
- **Kızılbaş:** kızıl ağır gövde, demir mahmuz, yakına girip borda dayama.
- **Unutulmaz an:** iki filonun ortasına girip savaşın yönünü değiştirmek. Mevcut itibar sistemi kullanılır.

### 4.7 Santorini — **Beyaz Filo** (hafif yenileme)
Başlangıç denizi sakin kalır, gemiler yine ilk ateşi açmaz.

- **18 → 14 gemi.** Can, hasar ve ödül **değişmez**.
- **Görünüm:** kireç beyazı gövde, ince altın küpeşte, Ege mavisi şerit; daha belirgin üç boy farkı.

### 4.8 Abisin Laneti — **Batık Taç Muhafızları**
*Batan imparatorluğun donanması zincirini koparıp geri döndü.*

| Gemi | Siluet ve yelken |
|---|---|
| **Zincirli** (ince, çift gezer) | Solgun deniz yeşili bezde kopuk zincirli çapa |
| **Batık Çan** (ağır, bekçi) | Kemik rengi bezde çatlak çan ve ses halkaları |
| **Yarım Taç** (sancak) | Gece petrolü bezde kırık taç; uçlarında soğuk camgöbeği ışıklar, kıçta iri fener |

- **Renk:** ıslak kurşuni ahşap, kurumuş pirinç, tek ışık olarak camgöbeği.
- **Diziliş:** 3 Zincirli çifti, 3 Batık Çan, 1 Yarım Taç.
- **Durum:** gemiler ve sayılar hazır; Abis haritası bu dalda olmadığı için oyunda görülmedi. Öbür daldaki Abis haritasında 10 dakikalık seyir denemesinden temiz geçti.
- **Birleştirmede karar:** Abis dalında aynı harita için 8 gemilik "Boğulmuş Filo" var. İkisinden biri seçilmeli.

### 4.9 Ruh Ağacı Koyu
6 Abis Hayaleti, 2 Obsidyen Muhafız ve boss aynen kalır.

> **2026-12-29:** 4.10, 4.11 ve bölüm 6 içindeki seviye, can, hasar ve ödül sayıları eskidir. Güncel tablo: `docs/agent-v2/40-npc-aileleri.md` → "Harita zorluğu".

### 4.10 Başa baş ağır gemiler ve yeni boylar (27 Aralık)

Kullanıcı bazı haritalarda NPC'leri çok küçük buldu ve oyuncuyla başa baş dövüşecek heybetli gemi istedi.

- **Boylar:** küçük gemi 30–33 m, ağır gemi 38–44 m, sancak 49–53 m (bizim Büyük Fırkateyn 48,5 m, Paladin 54,5 m). Santorini daha yumuşak: 26 / 33 / 40 m. Yalnız görünüş büyüdü (`boy`); vuruş kutusu (`olcek`) aynı kaldı.
- **Kervanlar:** ticaret kervanları yanlış ölçekle 15–21 m çiziliyordu; artık ailenin o kademedeki gemisiyle aynı boyda (`ticaretDunya.js`).
- **Yeni gemiler** ortak `HEYBET` gövdesini kullanır: çift sıra 9 top, üç basamaklı kıç. Boya, yelken ve süs aileden gelir.

| Gemi | Harita | Sv | Can | Zırh | Hasar | Altın | XP | Adet |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Talos | Santorini | 8 | 900 | 7 | 62 | 2.400 | 600 | 1 |
| Ymir | Donmuş Kuzey | 9 | 1.100 | 8 | 62 | 3.100 | 720 | 2 |
| Garm | Niflheim | 14 | 3.100 | 12 | 100 | 7.400 | 780 | 2 |
| Simurg | Baharat | 16 | 3.400 | 12 | 102 | 7.800 | 820 | 2 |
| Karibdis | Fırtına Kıyısı | 18 | 4.700 | 13 | 125 | 9.600 | 1.000 | 2 |
| Kunpeng | Penglai | 20 | 6.100 | 14 | 150 | 11.500 | 1.180 | 2 |
| Batık Taht | Abisin Laneti | 23 | 7.400 | 15 | 165 | 13.800 | 1.380 | 2 |

- **Unutulmuşlar'a yeni gemi eklenmedi;** iki sancak güçlendi: Kara Lotus Hükümdarı 1.400 can / 84 hasar / 5.000 altın, Kızılbaş Sancakbeyi 1.500 / 86 / 5.200.
- **Davranış:** 115 metreye (Ymir 130) girene ateş açar, batınca 3 dakikada döner. Talos yalnız vurulunca karşılık verir.
- **Hedef:** yaklaşık 72–79 saniyelik dövüş; hiç kaçınmayan oyuncu canının %116–130'unu yer. Bu, 6. bölümdeki tablodan orantıyla hesaplandı; gerçek oyuncuyla denenmedi.
- **Sınıf atlama:** Santorini ve Kuzey gemileri zaferle ağır gemiye dönüşmez (`terfiUst`).
- **Açık kalan:** Abis haritası bu dalda olmadığından Batık Taht'ın yerleri kıyı maskesiyle sınanamadı.

### 4.11 Yeni sekiz harita (27 Aralık, ikinci tur)

Oyun 15 haritaya çıkıyor; filosu olmayan sekiz haritanın ailesi hazırlandı. Endülüs ve Avustralya oyunda. Öbür altısının filosu kodda bekler: harita `shared/haritalar.js`'e aynı kodla eklenince kendiliğinden açılır, **geçici Santorini filosu koymaya gerek yoktur**.

| Harita (kod) | Aile | Efsane | Kimlik işareti |
|---|---|---|---|
| Endülüs (`endulus`) | Herkül Sütunları | Hesperidlerin altın elması, Kalpe kayası, Ladon, Geryon | Turuncu sütun ve elma, lacivert bez |
| Mısır (`misir`) | Apofis Filosu | Güneşi yutan yılan, Sobek, Ammit | Kıçta papirüs sütunları, kobra |
| Batı Afrika (`afrika`) | Anansi Kardeşliği | Ağ ören hilekâr örümcek, Ninki Nanka, Sasabonsam | Bordada örme kalkan, kente bordürü |
| Sibirya (`sibirya`) | Mamut Dişi Tayfası | Ateş kuşu, Morozko, ölümsüz Koşçey | Pruvada mamut dişi |
| Kanada (`kanada`) | Lanetli Kürkçüler | Uçan lanetli kano, Loup-Garou, Wendigo | Pruvada geyik boynuzu |
| Muson (`muson`) | Muson Kaplanları | Harimau, Makara, Naga | Kıçta semer çatı, kaplan yüzü |
| Japonya (`japonya`) | Dokuz Kuyruk Klanı | Kitsune, Oni, Orochi, Umibozu | Kiremitli savaş köşkü, maske |
| Avustralya (`avustralya`) | Güneyin Dişleri | Bunyip, tuzlu su timsahı, Terra Australis | Mercan ve pas kızılı bez, timsah |

| Harita | Akıncı | Muhafız | Ağır | Sancak |
|---|---|---|---|---|
| Endülüs | Hesperia Sv.8 · 620 can | Kalpe 9 · 900 | Ladon 10 · 1.700 | Geryon 12 · 3.400 |
| Mısır | Skarabe 9 · 760 | Sobek 11 · 1.450 | Ammit 12 · 2.300 | Apofis 13 · 4.700 |
| Batı Afrika | Ağ Ören 10 · 880 | Ninki Nanka 12 · 1.700 | Sasabonsam 13 · 2.700 | Anansi 14 · 5.300 |
| Sibirya | Samur 12 · 1.250 | Morozko 14 · 2.200 | Mamut 16 · 4.000 | Koşçey 17 · 7.000 |
| Kanada | Loup-Garou 14 · 1.300 | Sasquatch 16 · 2.600 | Wendigo 17 · 4.200 | Lanetli Kano 19 · 8.800 |
| Muson | Kris 15 · 1.500 | Makara 17 · 2.900 | Naga 18 · 4.600 | Harimau 20 · 10.200 |
| Japonya | Kitsune 19 · 2.150 | Oni 21 · 4.300 | Orochi 22 · 6.700 | Umibozu 24 · 15.200 |
| Avustralya | Vatoz 20 · 2.300 | Tuzlu Diş 22 · 4.500 | Bunyip 23 · 7.100 | Terra Australis 25 · 16.200 |

- **Davranış:** Kalpe çifti ortak salvo atar (ölçüm: salvoların %91'i aynı anda) · Skarabe ve Kitsune çiftleri birbirine yardıma gelir · Ağ Ören üçlüsünün eşleri uzaktan 2 sn sonra yetişir · Samur, Loup-Garou ve Kris vurup kaçar · Tuzlu Diş yerinde bekler, 85 m'ye girene saldırır · sancaklar yalnız vurulunca karşılık verir.
- **Gövde yenilendi (bütün ailelerde, eskiler dahil):** kıç düz ve dik ayna, yanlar düz levha, pruva bıçak gibi. Kullanıcı eski kıçı "kavisli ve kayık gibi", gövdeyi "tombul" bulmuştu. Kurucuda `keskin` ayarı, değerleri `npcAileGemi.js` → `HAT`. Oyuncu gemileri bu ayarı almaz; nokta nokta karşılaştırıldı, birebir aynı.
- **Gövde ikinci düzeltme (aynı gün, kullanıcı isteği):** Paladin nizamı: orta genişlemez, yanlar paralel, alt hat düz, kıç yukarı ve suya doğru yumuşakça incelir, dümen o kavisi izler, toplar biraz içeride. 69 gemi simetrik, en ağırı 27.438 üçgen; oyuncu gemileri aynı. Kıçın altı kuşaktan sonra kadeh gibi dümene toplanır, yandan da suya doğru öne süzülür; üst kıç geriye uzatılmadı. Önce/sonra: `docs/npc-govde-once-sonra.jpg`, kıç altı: `docs/npc-kic-alti-once-sonra.jpg`.
- **Hassas konular:** hiçbir ailede tapınma sahnesi yok; Batı Afrika ailesinde kale, zincir ve köle ticareti çağrışımı yok (Endülüs bordüründeki zincir, boğazı kapatan zincirdir).
- **Denenenler:** 69 gemi tipinin hepsinde gövde iki yana eşit; en ağırı 27.494 üçgen, 14 çizimi aşan yok. Endülüs'te 7 NPC ekrandayken çizim 3,4–3,6 ms, NPC'siz 3,0 ms. Endülüs ve Avustralya'da karaya çıkan ya da takılan gemi yok; ikisi de yerel sunucuda açıldı.
- **Açık kalan:** altı haritanın adaları henüz yok; konumlar haritanın planına göre seçildi, harita gelince kıyı maskesiyle yeniden sınanmalı (`FILOLAR`, `shared/npcHarita.js`). Denge gerçek oyuncuyla oynanmadı; çift ve üçlüler hesapta canın yaklaşık %58–120'sini alıyor.

### 4.12 Yerleşim: sekiz yeni harita (28 Aralık)

Adalar yeniden ölçeklendiği için yerler haritaların son hâline göre seçildi; koordinatların asıl kaydı `shared/npcHarita.js` → `FILOLAR`. Bekçiler köprü ve boğaz ağızlarında, sancak gemisi limandan en az 1.240 m uzakta, saldırgan gemi en az 320 m uzakta durur. Merkezler kıyıdan 90 m ve üstünde.

- **Endülüs Kıyıları:** Hesperia Işbiliye batısı · Hesperia Liman batısı · Hesperia Portakal Bahçesi güneyi · Hesperia Kızıl Saray doğusu · Kalpe ×2 Köprülü Boğaz güney ağzı · Kalpe ×2 Badem Bahçesi güneybatısı · Ladon Vaha ile Çini Ocakları arası · Ladon Lavanta ile Yıldız Evi arası · Ladon Beyaz Köy doğusu · Geryon Köprülü Boğaz kuzey ağzı
- **Mısır · Altın Delta:** Skarabe ×2 Papirüs Bataklığı kuzeyi · Skarabe ×2 Liman ile Delta Tarlaları arası · Skarabe ×2 Orta deniz · Sobek Taş Geçit güney ağzı · Sobek Papirüs Bataklığı doğusu · Sobek Sütunlu Sığlık · Ammit Reşid Evleri dışı · Ammit Beyaz Çöl güneyi · Apofis Batık Piramit güneyi
- **Batı Afrika · Baobab Kıyısı:** Ağ Ören ×3 Toron Köprüsü güney ağzı · Ağ Ören ×3 Kabuk Adası ile Gelgit Ağı arası · Ninki Nanka Altın Pazarı doğusu · Ninki Nanka Boyalı Avlular doğusu · Ninki Nanka Çivit Kuyuları doğusu · Sasabonsam Baobab Ormanı · Sasabonsam Dev Kapok doğusu · Anansi Alev Ağaçları Tepesi
- **Sibirya · Buz Kapısı Denizi:** Samur Liman güneydoğusu · Samur Petek Tundra kuzeyi · Samur Altın Karaçam Koyu · Samur Orta deniz doğusu · Morozko Tek Pencere batısı · Morozko Yanardağ ile Taş Kapı arası · Morozko Taş Kapı güney ağzı · Morozko Buz ovası · Mamut Mamut Kıyısı · Mamut Cam Buz Gölü · Mamut Kürk Şehri · Koşçey Gök Taşı Çukuru
- **Japonya · Kiraz Denizi:** Kitsune ×2 Kiraz Vadisi · Kitsune ×2 Kiraz Gemisi · Kitsune ×2 Orta açık su · Oni Beş Kemer Boğazı kuzey ağzı · Oni Beş Kemer Boğazı güney ağzı · Oni Çamlı Adacıklar güneyi · Orochi Dumanlı Dağ batısı · Orochi Saz Çatılı Köy · Umibozu Güneybatı açığı
- **Avustralya · Kızıl Mercan:** Vatoz Mercan Bahçesi kuzeyi · Vatoz Mercan Bahçesi doğusu · Vatoz Balina Koyu kuzeyi · Vatoz Rasat Adası güneyi · Tuzlu Diş Pembe Göl ile Balina arası · Tuzlu Diş Kızıl Kemer kuzey ağzı · Tuzlu Diş Mercan Bahçesi güneyi · Tuzlu Diş Kızıl Kemer güney ağzı · Bunyip Kızıl Kemer dışı · Bunyip Pembe Göl · Bunyip İnci Kıyısı · Terra Australis Güney açığı
- **Kanada · Akçaağaç Kıyısı:** Loup-Garou ×3 Akça Köyü güneyi, Kapalı Köprü batısı · Loup-Garou ×3 Balıkçı Köyü batısı · Sasquatch Kapalı Köprü güney ağzı · Sasquatch Kunduz Gölü doğusu · Sasquatch Tomruk Yolu batısı · Wendigo Ayna Göl batısı · Wendigo Kızılcık Tarlaları doğusu · Lanetli Kano Güneybatı açığı
- **Muson Adaları:** Kris ×2 Liman doğusu · Kris ×2 Liman kuzeyi · Kris ×2 Orta deniz · Makara Yaşayan Kök Köprü güney ağzı · Makara Muskat Adası güneyi · Makara Pinisi Tersanesi ile Göçebe Köy arası · Naga Teraslar ile Boynuz arası · Naga Kök Köprü doğusu · Harimau Güneydoğu açığı

## 5. Sayılar

| Harita | Bugün | Yeni | Diziliş |
|---|---:|---:|---|
| Santorini | 18 | **15** | 5 Gözcü, 5 Fırkateyn, 4 Kalyon, 1 Talos |
| Donmuş Kuzey | 20 | **12** | 3 çift Akıncı, 4 Muhafız, 2 Ymir |
| Unutulmuşların Adası | 0 | **12** | 6 Lotus, 6 Kızılbaş |
| Abisin Laneti | – | **12** | 3 Zincirli çifti, 3 Çan, 2 Batık Taht, 1 sancak |
| Niflheim | 5 | **12** | 3 çift Kurt, 3 Muhafız, 2 Garm, 1 sancak |
| Baharat | 8 | **13** | 2 kervan (3'er gemi), 4 Gurab, 2 Simurg, 1 sancak |
| Fırtına Kıyısı | 8 | **14** | 3 tuzak (3'er gemi), 2 Kalyon, 2 Karibdis, 1 sancak |
| Penglai | 8 | **12** | 2 hat (3'er gemi), 3 Kule, 2 Kunpeng, 1 sancak |
| Ruh Ağacı Koyu | 8 | **8** | değişmez |
| Sekiz yeni harita | – | **12'şer** | 4.11'e bak |

Bosslar bu sayılara dahil değil. Haritada en fazla 18 NPC sınırı hiçbir yerde aşılmıyor.

**Tempo:** 15–60 saniyelik küçük dövüş → 40–90 saniyelik grup dövüşü → 12 dakikada bir sancak gemisi. Sancak gemisi mini haritada işaretlenir; aynı yere gelen kaptanlar birbirleriyle de karşılaşır.

## 6. Denge

Hesap, oyunun kendi formülleriyle yapıldı; NPC atış hızı oyun kodu çalıştırılarak ölçüldü. Tamir, yetenek ve manevra hesaba katılmadı. Bu yüzden gerçek oyunda oyuncunun bu tablodan daha rahat olmasını bekliyorum; oyunda ayrıca denenecek.

"Yenen hasar", dövüş boyunca alınan hasarın oyuncunun toplam canına oranıdır.

| Harita · örnek oyuncu gemisi | NPC | Can | Zırh | Hasar | Altın | XP | Batırma | Yenen hasar |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| **Kuzey** · Fırkateyn, 22 altın top | Akıncı | 360 | 5 | 40 | 1.020 | 270 | 28 sn | %28 |
| | Akıncı çifti | | | | 2.040 | 540 | 55 sn | %84 |
| | Muhafız (sık ateş) | 600 | 7 | 40 | 1.720 | 400 | 47 sn | %83 |
| **Unutulmuşlar** (27 Aralık'ta yalnız iki sancak güçlendi) | Kül Lotusu Gözcüsü | 440 | 5 | 46 | 1.100 | 290 | – | – |
| | Kor Lotus Akıncısı | 520 | 6 | 50 | 1.400 | 330 | – | – |
| | Gölge Lotus Korveti | 620 | 7 | 56 | 1.800 | 420 | – | – |
| | Kara Lotus Hükümdarı | 1.400 | 9 | 84 | 5.000 | 900 | – | – |
| | Kızılbaş Akıncısı | 560 | 6 | 48 | 1.400 | 340 | – | – |
| | Kara Kan Zırhlısı | 720 | 8 | 60 | 1.900 | 440 | – | – |
| | Kara Kanlı Sancakbeyi | 1.500 | 10 | 86 | 5.200 | 950 | – | – |
| **Niflheim** · Büyük Fırkateyn, 35 inci top | Sköll / Hati | 1.050 | 8 | 74 | 2.300 | 280 | 23 sn | %28 |
| | Kurt çifti | | | | 4.600 | 560 | 47 sn | %84 |
| | Stav Muhafızı (sık ateş) | 1.950 | 11 | 68 | 4.400 | 480 | 45 sn | %86 |
| | Mánagarm | 6.000 | 13 | 92 | 14.000 | 1.400 | 140 sn | %364 |
| **Baharat** · Büyük Fırkateyn, 35 inci top | Sambuk | 1.150 | 8 | 72 | 2.400 | 260 | 26 sn | %30 |
| | Bağla (silahsız) | 2.200 | 10 | 0 | 6.200 | 460 | | |
| | Kervanın tamamı | | | | 11.000 | 980 | 101 sn | %89 |
| | Gurab (sık ateş) | 2.150 | 12 | 70 | 4.700 | 500 | 50 sn | %98 |
| | Süheyl | 6.900 | 13 | 94 | 17.000 | 1.500 | 161 sn | %427 |
| **Fırtına** · Büyük Fırkateyn, 51 inci top | Yaralı Brik | 1.250 | 8 | 66 | 2.500 | 260 | 19 sn | %16 |
| | Siren Şalopası | 1.700 | 9 | 80 | 3.400 | 360 | | |
| | Tuzağın tamamı | | | | 9.300 | 980 | 71 sn | %139 |
| | Enkaz Kalyonu (sık ateş) | 3.000 | 12 | 88 | 6.000 | 620 | 48 sn | %96 |
| | Son Işık | 10.400 | 14 | 118 | 22.000 | 2.000 | 169 sn | %454 |
| **Penglai** · Büyük Fırkateyn, 67 inci top | Jiao Cunku | 1.950 | 9 | 92 | 3.600 | 370 | 23 sn | %23 |
| | Üçlü hat | | | | 10.800 | 1.110 | 69 sn | %136 |
| | Bixi Kulesi (sık ateş) | 3.900 | 13 | 104 | 7.200 | 740 | 48 sn | %93 |
| | Deniz Turnası | 13.800 | 15 | 146 | 28.000 | 2.400 | 172 sn | %472 |
| **Abis** (dövüş hesabı yapılmadı) | Zincirli | 2.400 | 10 | 102 | 4.300 | 430 | – | – |
| | Batık Çan (sık ateş) | 4.700 | 14 | 114 | 8.600 | 860 | – | – |
| | Yarım Taç | 17.000 | 16 | 160 | 34.000 | 2.900 | – | – |

- **Tek gemi rahat, grup heyecanlı, sancak ortak iştir.** İki kaptan bir sancağı 70–86 saniyede batırır; hasar bölüşülürse kişi başına canın %91–118'i gider, yani manevra ve tamir şarttır.
- **Altın geliri basamaklı artar:** Kuzey'de dakikada yaklaşık 1.700, Niflheim'da 4.500, Baharat kervanında 5.700, Fırtına tuzağında 6.500, Penglai hattında 7.800. Süreye her dövüş için 15 saniye yol eklendi.
- **XP bilerek düşük tutuldu.** Niflheim bugün dakikada 685–761 XP veriyor; yeni planda 440–545. Seviyeler yanıp geçmesin.
- **Baharat, Fırtına ve Penglai seviye 1'e açık kalabilir.** Kervanlar, Kara Fener tuzakları, Bixi Kuleleri ve sancaklar ilk ateşi açmaz. Yalnız Gurab (105 m), Enkaz Kalyonu (110 m) ve Jiao hatları (125 m) yaklaşana ateş eder; zayıf oyuncu bunlardan uzak durmalı. Sıralama kararı sana kalır.

**Zorluk:** Niflheim'dan başlayarak NPC canı ve hasarı ilk plana göre yaklaşık %10–17 artırıldı, ödüller aynı kaldı. Çift ve ağır gemi, hiç kaçınmayan oyuncunun canının %84–139'unu alır: dövüş manevra ve tamirle kazanılır.

**Seviyeler** (oyunun tavanı 30):

| Harita | Seviyeler |
|---|---|
| Santorini | Gözcü 2 · Fırkateyn 4 · Kalyon 6 (değişmez) |
| Donmuş Kuzey | Akıncı 6 · Muhafız 7 (değişmez) |
| Unutulmuşların Adası | 7–10 (değişmez) |
| Niflheim | Sköll 11 · Hati 12 · Stav Muhafızı 13 · Mánagarm 15 |
| Baharat | Sambuk 13 · Bağla 13 · Gurab 15 · Süheyl 17 |
| Fırtına Kıyısı | Yaralı Brik 14 · Siren Şalopası 16 · Enkaz Kalyonu 17 · Son Işık 20 |
| Penglai | Jiao Cunku 17 · Bixi Kulesi 19 · Deniz Turnası 22 |
| Abisin Laneti | Zincirli 20 · Batık Çan 22 · Yarım Taç 25 |

## 7. Yerler

Noktaların, kervan yollarının ve cephelerin asıl kaydı `shared/npcHarita.js` içindedir (Unutulmuşlar: `MAP1_FILO`, `MAP1_BOLGE_R`). Yeni noktalar gerçek kıyı maskeleriyle sınandı: kıyıya yaklaşık 85 metre ve üstü; Lotus ile Kızılbaş liman ağızları yaklaşık 60 metre.

**Seyir denemesi (haritaların her birinde 10 dakika):** hiçbir gemi karaya çıkmadı, uzun süre takılan olmadı, kervanlar ve üçlü hatlar dağılmadı.

## 8. Kalite ve performans

Önizleme sayfasında, aynı noktada, bütün gemiler ekrandayken ölçüldü (kare süresi: deniz dahil, üç turun ortancası):

| Ekrandaki gemiler | Kare süresi | Çizim çağrısı | Gemilerin üçgeni |
|---|---:|---:|---:|
| Boş deniz | 0,84 ms | 5 | 0 |
| **10 yeni Niflheim gemisi** | **1,34 ms** | **193** | 139.886 |
| 10 eski Kuzey gemisi | 1,35 ms | 265 | 134.540 |
| 20 eski Kuzey gemisi (Kuzey'in bugünkü sayısı) | 1,80 ms | 525 | 269.080 |

120 FPS için kare başına 8,3 ms vardır. Bu ölçüm yalnız gemi ve denizi kapsar ve gövdeler son biçimini almadan önce yapıldı.

**Oyunun içinde** (adalar, arayüz ve dövüş dahil, 200 karenin ortancası): 10 gemi oyuncunun çevresinde dövüşürken 3,4 ms, gemiler uzaktayken 2,3 ms. Gerçekte aynı anda ekranda 2–4 gemi olur.

| Gemi | Üçgen | Çizim |
|---|---:|---:|
| Sköll | 11.904 | 10 |
| Hati | 11.616 | 10 |
| Stav Muhafızı | 16.536 | 11 |
| Mánagarm (haritada tek) | 18.208 | 11 |

Diğer ailelerin sınırı: ince gemi 15.000, ağır gemi 21.000, çift top sıralı ağır gemi ve sancak 29.000 üçgen. Niflheim'da 12 gemi birden ekrandayken kare 3,6–3,8 ms, gemisiz 3,4 ms (27 Aralık). Sis Kurtları'nın dokuları hesaben 63 MB; yaklaşık yarısı oyunun zaten kullandığı ortak dokular.

- **Yeni model dosyası inmez.** Gövdeler oyundaki kurucudan, ayrıntı Blender'da işlenmiş ortak dokudan gelir. Yelken resmi her tipte bir kez çizilir, aynı tipteki bütün gemiler paylaşır.
- **Baş oymaları kodla çizilmez.** Gerekirse Blender'da yontulur; Tripo için ayrıca sorarım.
- **Işık:** yeni gerçek ışık yok; fenerler parlayan malzemeyle yapılır.
- **Ambiyans gemiden gelir:** sis feneri, balyalı güverte, kehribar ışık, yelpaze yelken. Her aileye bir kısa ses: boru, denizci çağrısı, zincir, davul.
- Aile yalnız kendi haritasında yüklenir.
- Hedef 120 FPS. Her aile eklenmeden önce ve sonra aynı noktada ölçülür; düşüş görülürse aile oyuna girmez.

## 9. Yapım sırası

| Aşama | İş |
|---|---|
| 1 ✔ | Sis Kurtları önizlemesi |
| 2 ✔ | Sis Kurtları oyunda; Kuzey 12, Santorini 14 gemi |
| 3 ✔ | Altın Mevsim Kervanı oyunda |
| 4 ✔ | Kara Fener Kardeşliği oyunda |
| 5 ✔ | Yeşim Nöbet Donanması oyunda |
| 6 ✔ | Kara Lotus ve Kızılbaş yenilendi, harita NPC'lere açıldı |
| 7 ✔ | Kuzey ve Santorini görünümü yenilendi |
| 8 ✔ | Batık Taç Muhafızları hazır; harita birleşince açılır |
| 9 ✔ | Sekiz yeni haritanın ailesi; sekizi de haritasında |

**Denenenler:** yedi harita tek oyunculu; Baharat, Fırtına, Penglai ve Unutulmuşlar ayrıca yerel sunucuda çevrimiçi. Kervanın kaçışı, tuzak ve kırmızı fener, davullu ortak salvo, iki ailenin savaşı ve terfisi, batma, ödül ve geri doğma çalıştı.

**Hız:** Penglai'de üç Jiao ekrandayken kare çizimi 2,2 ms, gemisiz 2,0 ms (120 FPS sınırı 8,3 ms).

**Kalanlar:** denge gerçek oyuncu eliyle oynanmadı. Abis ailesi haritasında oyun içinde görülmedi.

## 10. Teknik notlar

**Hazır olup kullanılacaklar** (`shared/sim.js`, `dusmanAdim`): bölgede gezme, hat savunması, rakibe kilitlenme, koruma hedefi, en fazla üç gemiyle kuşatma, kaçan tüccar, kar güllesi, hız çarpanı.

**Yeni yazılanlar:**
- ✔ Niflheim: çift gezme (`cift`, `ciftOnder`) ve menzil dışına açılıp dönme (`vurKac`).
- ✔ Baharat: noktadan noktaya kervan yolu ve korumalar.
- ✔ Fırtına: yem vurulunca pusucuları çağırma ve fener rengi.
- ✔ Penglai: davullu ortak salvo.
- ✔ Hepsi: 45 saniyelik, gözden uzak yeniden doğuş (`yenidenSn`, `gizliDogus`); sancak 12 dakika ve mini haritada altın flama.

**Birlikte güncellenecek yerler:**
- Aile kaydı: `shared/aileler.js`, `shared/npc/index.js`, `shared/npc/gemiTipleri.js`, `shared/npcHarita.js`.
- Çizim: `client/src/render/yaratiklar.js`, `client/src/render/gemi.js`, `client/src/main.js` içindeki aile kimlikleri.
- Sunucu: `server/src/rooms/DenizOdasi.ts`. Yeni haritaların NPC'leri `haritaDevriyeKur` yolundan geçer; Unutulmuşlar'ın cepheleri `MAP1_FILO`'dan gelir.
- Eşya: `HARITA_PARCALARI` içindeki aile kimlikleri.
- Denetim: `scripts/oyun-denetim.mjs`.

**Korunacaklar:** `santorini_filo`, `kuzey_filo`, `lotus` ve `kizilbas` kimlikleri değişmez; görevler bunlara bağlı. Akıncı'nın tipi normale döndü; Kuzey görev sayaçları denendi, çalışıyor.

**Bu planda olmayanlar:** yeni haritalara boss, görev zinciri, ticaret ve harita sırası.
