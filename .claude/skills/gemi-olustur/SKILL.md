---
name: gemi-olustur
description: Yelkenli Oyun'da gemi üretiminin baştan sona adım sırası (tasarım, Blender kalıbı, gümüş parlaması, tırtıksız ip, ölçüm, oyuna ekleme). "Gemi oluştur", "yeni gemi", "gemi yap", "gemi tasarla", "gemi revizesi", "fotoğraftan gemi", "elit gemi", "gemiyi güzelleştir / hafiflet / sadeleştir", "Paladin gibi yap" denince ve gemi gövdesi, ip, top veya gümüş parlamasına dokunan her işte önce bunu oku.
---

# Gemi oluşturma akışı

**Hedef:** yakından ultra detaylı, uzaktan 4K netliğinde, çok gemili savaşta akıcı. Kalite kaybı kabul edilmez.

**Ana fikir:** ayrıntı Blender'da on binlerce üçgenle kurulur, sonra dokuya işlenir. Oyuna az üçgenli parça gider ama ışığı ayrıntılı parça gibi yakalar.

Örnek gemi **Paladin** (`kraliyet_kalyonu`): gövde 66.566 → 47.594 üçgen, 30 geminin çizimi 4,79 → 3,94 ms, görünüm eskisinden zengin.

Kullanıcı detaycıdır: yamuk, oyuncak gibi, havada duran veya oyunun ışığına uymayan parçayı hemen görür. İlk sunumda son kaliteye yakın ol.

Adımları sırayla yap. Her adımın "Bitti" şartı sağlanmadan sonrakine geçme: bir sonraki adım öncekinin üstüne kurulur, geri dönmek pahalıdır.

| # | Adım | Ne kazandırır | Kullanıcı onayı |
|---|---|---|---|
| 1 | Tasarım kararı | Yanlış gemiye emek harcanmaz | **Evet** |
| 2 | Üçgen planı | Hız: üçgen yalnız görünen yere gider | |
| 3 | Gövde ve ölçü | Siluet, top ve direk yerleri kesinleşir | |
| 4 | Blender parça takımı | Kalite: ultra detay, az üçgen | |
| 5 | Gümüş ve malzeme | Premium parlama | |
| 6 | Direk, yelken, ip | 4K netlik, titremeyen ipler | |
| 7 | Görünmeyeni sil | Bedava hız, görünüm aynı | |
| 8 | Ölç ve yan yana göster | Kalite kaybı olmadığının kanıtı | **Evet** |
| 9 | Oyuna bağla | Herkes aynı gemiyi görür | |
| 10 | Oyunda dene ve kaydet | Sürpriz çıkmaz | Kayıt için |

---

## 1. Tasarım kararı
**Neye yarar:** en pahalı hata, beğenilmeyen gemiyi detaylandırmaktır.

- Kullanıcının zevki: gerçek savaş gemisi gibi, derli toplu; **tek** güçlü kimlik öğesi. Karışık, savruk, oyuncak gibi duran tasarım istemez. Paralı gemi "binmek ayrıcalık" hissi vermeli.
- 55° sabit kameradan bakılır: silueti yelken, borda ve toplar taşır. Uzun gövde, yükselen pruva, iri ve net toplar.
- Renk: ağır ve disiplinli. Koyu grafit-gri + ayna krom, ya da obsidyen + derin kızıl. Parlak sarı/turuncu bu ışıkta ucuz durur; gereksiz kahverengi ahşap karıştırma.
- 2-4 seçenek sun, birbirinden gözle net ayrışsın. Resimler Google Flow ile 4K üretilir.
- Yol seç:

| Gemi | Yol |
|---|---|
| Düz hatlı, tekrar eden parçalı (Paladin tipi) | Gövde kodla, parçalar Blender kalıbıyla: bu akış |
| Heykelsi, organik (canavar başı, büyük figür) | Kodla baş **kurma** ("balon gibi" bulundu). Önce tek parça konsept resim, sonra Tripo'dan **yalnız çıplak gövde** (Akıllı Ağ Quad, 4-7 bin; `docs/agent-v2/30`; kredi için ayrıca onay al). Yelken ve arma hep oyunun motorundan. Sonra 5. adım |
| Var olan ağır gemi (ör. Shark, 77-93 bin üçgen) | 2. adımdan başla, eskisini karşılaştırma için sakla |

**Bitti:** kullanıcı bir seçeneği onayladı; renkler, kimlik öğesi, top sayısı ve direk sayısı belli.

## 2. Üçgen planı
**Neye yarar:** üçgen bütçesini oyuncunun gördüğü yere harcar.

- Var olan gemide üçgenin nereye gittiğini parça parça say; yeni gemide aynı tabloyu tahminle kur.
- **Kalıba gider:** tekrar eden ve dıştan görünen her şey (top, pencere, kuşak, kurukafa, kalkan, kubbe).
- **Kodda kalır:** düz borda, güverte, ızgara; zaten ucuz.
- **Üçgen azaltma (decimate) yapma:** topları yamultur, korkuluğu eritir. Tripo gövdede Blender ile iç yüz temizliği ve düz yüzey birleştirme (planar dissolve) yap, sonra WebP + Meshopt ile sıkıştır.
- Hedef: elit gemide gövde 50 binin altında.

**Bitti:** "parça → kalıp / kod → tahmini üçgen" tablosu var.

## 3. Gövde ve ölçü
**Neye yarar:** siluet ve bağlantı noktaları parçalardan önce sabitlenir; sonra değişirse her parça yeniden oturtulur.

**Dosya düzeni:** `<ad>Govde.js` (yüzey + doku) · `<ad>Arma.js` (direk, ip, yelken) · `<ad>.js` (kalıp önbelleği, namlular, ölçü). Örnekler: `kraliyetKalyonu*.js`, `buyukFirkateyn*.js`. Kalıp bir kez kurulur, gemiler `.clone()` ile paylaşır.

- **Tek matematiksel yüzey:** kuşak, top, küpeşte, güverte, kalkan ve galeri aynı `nokta / xs / yariEn / dik` fonksiyonlarına oturur. Göz kararı koordinat havada parça bırakır.
- **Düz ve paralel orta borda:** ortadan şişen gövde tombul durur, topları yelpaze gibi açar. Paladin değerleri: `basS ~.59`, `kicS ~.36`; topların yan açılması `ya * .30`, top sırası düz (`salTop`).
- **Kıçtaki son 1-2 top:** borda orada içeri kıvrılır, standart top dışarı taşar. Öne topla (+.22-.58 m), içeri göm (`gomZ`, `geriEk`), boy ve çapı %8-14 küçült.
- **Pruva:** koçbaşı alttan kütük gibi çıkmaz; su hattından bıçak gibi süzülür, baş yan kemerleri gövdeye sıfır oturur.
- **Dolu güverte:** oyuncu gemiye %95 tepeden bakar. Top kundağı, ırgat, gülle piramidi, çan, direk bileziği, ışıklı pencere koy.
- **Gövde yelkene göre büyük kalırsa** yalnız gövdeyi geometri olarak küçült (`GOVDE_OLCEK`), `uclar`, `olcu`, direk x ve cıvadrayı aynı katsayıyla taşı. `mesh.scale` kullanma; hasar ve parçalanma bozulur.
- **Normaller:** kubbe, boru gibi eğri yüzeyde `computeVertexNormals()` **`toNonIndexed()` öncesinde**; sonra yeniden hesaplama, yüzey köşeli olur. İçe dönük yüz gemiyi içi boş kafes gibi gösterir.
- **İnce ama kayık değil (Çelik Rüzgâr dersi):** ilk gövde boy/en ≈ 6, orta borda 4 birimdi; kullanıcı "kayık gibi, fazla uzun" dedi. Doğrusu: boy/en ≈ 4,7, orta borda suyun ~5,5 birim üstünde, ana kavis ortada düz, kıç ve baş kasara basamakla yükselir. Yan top **sırada en çok 8** ama üst üste sıralar da "çok fazla, çok dışarıda" bulundu: Çelik Rüzgâr'da yalnız **tek sıra 8 büyük top**, namlunun çoğu bordanın içinde.
- **NPC gövdesi dersi (27 Aralık):** boy/en 5,4 ve kasarasız gövde "tahta gibi, kayık gibi" diye reddedildi. Tutan ölçü: boy/en ≈ 3,1, orta borda alçak (3,2–3,4), kıç iki basamakla yükselir (kasara 1,8–2,0 + üst 1,7–2,0), baş kasara ~1, öne 4–4,5 birim gaga ve baş kemerleri. Büyük geminin gaga dahil ekran boyu Yacumama'yı (32,5) geçmesin; uzun gemi dönerken de kötü durur.
- **NPC gövdesi ikinci ders (27 Aralık):** yuvarlak kıçlı gövde bu kez "kıçı kavisli, kayık gibi, tombul" diye reddedildi. Çözüm `ilkUcGemi` içindeki `keskin` ayarı (`npcAileGemi.js` → `HAT`): kıç düz ve dik ayna, köşeler belirgin, yanlar düz levha, pruva bıçak; toplar düz sırada. Yeni NPC'de `HAT` olduğu gibi kullanılır. Kontrol: kıçtan bakınca ayna düz mü, üstten bakınca yanlar paralel mi, iki yan eşit mi.
- **NPC gövdesi üçüncü ders (27 Aralık, Paladin nizamı):** ikinci dersteki gövde de "ortası tombul, genişliyor, arkadan küt, alttan hilal gibi" diye geri geldi. Sebepler ve ölçüler: (1) kıç güvertesi ortadan %32 dardı → göz bunu şişkin orta diye okur; en fazla %13 daralsın, daralma boyun son %36'sında ve sıfır eğimle başlasın. (2) Gövde enliydi → en %25 azaltıldı. (3) Güverte iki uçta kalkınca boya kuşakları da kıvrılıp hilal çizer → `EGIM` kalkışları düşük. (4) Küt arka yanları şişirerek değil, yukarı içeri yatırarak (`devrik` .20) ve altı dümene kavisle toplayarak düzelir. (5) Su hattındaki daralma kısa ve doğrusal olursa ilk topun orada kırık görünür. (6) Deniz gövdeyi örtmez: gövde su hattının hemen altında bitmeli. (7) Kıç su hattından tepeye kadar geriye en fazla boyun %11'i kadar taşsın (Paladin %14,6; %16 "arkaya uzuyor" durdu). (8) Kıç kuşağının altı düz duvar olarak inerse "düz küt inmiş" denir: kuşağın hemen altından kadeh gibi içeri toplanıp dümen direğinde bitsin, pano gövdeden koyu tahta olsun, kenarını ince pervaz izlesin. (9) Yandan da dik inmesin: alt kısım suya doğru öne süzülsün (`tasma` .57 × gövde yüksekliği), üst kıç yerinde kalsın. Toplar bordadan az taşar. Kontrol açıları: 90/5 (yan), 90/89 (üst), 0/10 (kıç), 62/50 (oyun kamerası); hepsi Paladin'le yan yana.
- **Gemiler birbirine benzemesin (Çelik Rüzgâr dersi):** süs ve renk değiştirmek yetmez; önce **yandan siluet** değişir (küpeşte çizgisi, kıç ve baş biçimi, dümen). İlk çizimi Paladin ile yan yana, yalnız gövde görünümünde karşılaştır; benziyorsa süslemeye geçme.
- **Toplar dümdüz hizada:** kuşak, kaplama ve toplar ana kavise değil düz bir hatta (`HAT`) bağlanır; kavis yalnız küpeştede hafif kalır. Namlu uçları üstten de aynı çizgide biter (`NAMLU_Z`). Su altı V kesitle incelir, kalın siyah kütle bırakılmaz.
- **Süs öne çıkacaksa gövde susar (Çelik Rüzgâr dersi):** kahverengi tahta ve kızıl top kuşağı, yılan ve yelkenle yarıştı; kullanıcı "çok karışık olmasın" dedi. Çözüm: gövde tek renk (yeşim alt tonlu obsidyen siyahı), bordür yalnız mat altın; canlı renk yalnız yılanda ve yelkende. Yelkendeki motif (gözlü tüy) gövde süsünde de tekrar edilir.
- **Baş figürü geminin en önünde olsun:** cıvadra başın üstünden aşarsa figür ezilir. Cıvadrayı kısalt, ucunu figürün boynuna oturt, flokları o boya sığdır; pruva namlusunu da figürün ağzına taşı (yoksa gülle boyundan çıkar).
- **Oyma yaratık başı:** gövde derisini başa sarmak ucuz durur. Başa ayrı doku yaması pişir (dudak plakası, göz bandı, tepe plakası); göz çukuru, kaş ve yanak ağda kabartılır; tüyler düz renk değil, pişmiş tüy yaması kullanır. Kesitler arası geçiş Hermite olsun, basamak kalmasın.
- **Kıç gemiye özel olsun:** düz aynalı, sıra sıra pencereli kıç "küt ve diğer gemilere benziyor" dendi. Balkonlu, dik arka hatlı, yüksek ahşap duvarlı kıç da "kutu gibi" dendi. Çözüm (Çelik Rüzgâr): bodoslama yukarı çıktıkça geriye süzülür, borda top kuşağından yukarı incelip sivri biter, bordür küpeşteyle birlikte yükselir, siluet tek figürle (havaya kalkan sarmal kuyruk) kapanır.
- **Figür gövdeden renkle ayrılsın:** gövde koyu (katranlı ahşap), figür canlı ve tek ana renkli (yeşim); ikinci renk yalnız vurgu (seyrek altın pul). İki renk eşit dağılırsa oyuncak gibi durur, uzaktan okunmaz.
- **Her özel gemiye kültürel bir kimlik:** oyun saf gemi oyunu değil; kullanıcı etnik ve kültürel damarı beslemek istiyor. Önce dünya gemi ve süsleme gelenekleri araştırılır (Orta Amerika tüylü yılanı ve basamaklı kıvrım, Māori kıç sarmalı, Kuzey oyma pruvası, Osmanlı köşkü, Çin gemi gözü), sonra yelkenle aynı hikâyeyi anlatan **tek** büyük figür seçilir ve gövdeyi sarar. Örnek: `celikRuzgarYilan.js` (tek baş, iki eş gövde; simetri bozulmaz). Toplar figüre yer açmak için gruplanabilir, hizaları bozulmaz.
- **Tema Karayip korsanı, ütopik değil:** gövdede tüy, kanat, parlak metal kaplama "çok ütopik" diye reddedildi. Fantezi en çok yelkende kalır; gövde gerçek gemi işçiliğidir: katranlı eski ahşap, aşınmış boya, dövme demir, kararmış pirinç, menteşeli lombar kapağı. Dokuda `eskit()` (celik_ruzgar.py, `eski` rengi) aşınmayı üretir; malzemede `ayna/gunes/capraz` düşürülür.
- Yan ve kıç şeritleri köşede aynı `kose(y, d)` noktasında birleşir; yoksa kuşak uçları açık kalır.
- **Simetriyi ölç:** önizlemede `simetriOlc()`; döner parçada (ırgat, dümen) çubuk kenar sayısı çift olsun, tek sayı eş çıkmaz.
- Gövde şunları vermeli: `olcu` (direkler buna hizalanır) ve `uclar` (gülle ve duman gerçek namlu ucundan çıkar).
- Yarısını kur, aynala. Aynı malzemeli parçaları tek ağda birleştir (az çizim çağrısı).

**Bitti:** 55°, yan, üst, pruva ve kıç görünüşünde siluet doğru; tombulluk yok, toplar düz sırada, hiçbir parça havada değil.

## 4. Blender parça takımı
**Neye yarar:** kalitenin ana kaynağı. Üretimi hızlandıran da budur: takım bir kez yapılır, sonraki gemide yeniden kullanılır.

1. **Önce hazır takıma bak:** `paladinKalip.js` içinde top, 3 pencere, kurukafa, kalkan, kubbe, kaburga ve şeritler (`SERIT`: çelik, sarmaşık, kiriş, başlık) var. Uyan parçayı aynen kullan, yalnız gemiye özel olanı yeni yap.
2. `tools/blender-kalip/paladin.py` dosyasını örnek alıp geminin betiğini yaz. Ortak araçlar `kalip.py` içinde:
   - `Hafif` = oyuna giden sade yüzey
   - `kutu / kure / tel / torna / levha / zambak` = yüksek ayrıntı
   - `pisir(...)` = ayrıntıyı dokuya işle · `serit(...)` = tekrar eden kuşak
   - Çelik perçinli kuşak, altın halat ve filiz şerit, sekizgen lombar, rüzgâr gülü, kemer pencere, sarmal burun, torna baba ve fener `celikRuzgarKalip.js` içinde hazır; `DUZ` maden yamaları kodla çizilen küçük parçayı aynı malzemede tutar (4 çizim). Renk seçeneği aynı betiğe palet vererek üretilir.
3. Üret (~20-25 sn), çıktıda `BITTI` yazmalı:
   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/blender-kalip/<gemi>.py -- client/src/render/<gemi>Kalip.js client/public/gemi-kalip/<gemi>
   ```
4. Dokular kendiliğinden webp çıkar (normal kayıpsız, renk ve orm %94). Normal dokusunu sıkıştırma; parıltıyı o taşır.

   - İlk üç geminin sade ahşap takımı `ilkUcKalip.js` içinde (`ilk_uc.py`): döküm namlu, cıvatalı top çemberi, camlı pencere, menteşeli kapı, fener, ahşap/maden şeritleri ve döşenen uzun tahta dokusu (`ilkuc-tahta`).

**5 renk parçası (her yeni gemide, kullanıcı isteği):** parçalar Blender'da bu beş başlık altında ayrı koleksiyonda durur ve her başlık oyunda tek renkle değişir. Renk kararı böylece yeniden pişirmeden, önizlemedeki panelden verilir.

| Başlık | İçindekiler |
|---|---|
| Top | Namlu, ağız, top çemberi |
| Gövde | Borda, yanlar, kıç |
| Güverte ve direk | Güverte, direk, seren |
| Yelken işlemesi | Yelken bordürü, dikiş, tepedeki bayrağın şeridi |
| İp, halka, lamba | Merdiven, ip, direk halkası, gözcü sepeti halkası, direk lambası |

- Beşin dışında kalan (süs kuşağı, cam, su altı, yelken resmi) sabit renktir; hangileri olduğu kullanıcıya baştan söylenir.
- Renk, dokunun üstüne çarpan olarak biner: taban rengi orta-açık pişir. Çok koyu pişen parça sonradan açılmaz.
- Başlık başına ayrı çizim açma; aynı dokuyu paylaşan parça köşe rengiyle boyanır (Sis Hayaleti topları).
- `M.*` malzemeleri bütün gemilerle ortaktır, doğrudan boyama; gemiye özel kopya giydir. Örnek: `sisHayaletiGovde.js` → `SIS_RENK`, `sisRenkVer` · `gemi.js` → `sisArmaBoya` · panel `sis-hayaleti-onizleme.html`.

**Kurallar (her biri yaşanmış hatadan):**
- Üst-ön kenara 45° **gerçek pah** ver ve cilala. Yalnız dokuya işlenen kenar parıltısı uzakta silinir.
- Pahın önüne köşe, inci veya halat taşmasın; ışık önce ona çarpar, kenar söner.
- Top yuvası simit değil gerçek oyuktur: karanlık derin iç, gölge duvarları, pahlı çelik kasa, köşe perçini.
- Yuvarlak siluette (top ağzı) en az 16 kenar.
- Açık yüzeyde `kapali=False`; yoksa ters döner. Dokuda zeytin rengi bölge bunun işaretidir.
- Simetrik heykelde yarısını yap, `pisir(..., ayna=True)` ile aynala. Bütününü azaltmak çatlak gibi iz bırakır.
- Yüksek ayrıntı işlemeden önce tek gövdede birleşir (kitaplık yapıyor); yoksa işleme dakikalar sürer.
- **Renk ham pişirilir (Sis Hayaleti dersi):** oyun dokuları dönüştürmeden okur; onaltılık renk doğrusala çevrilirse gemi kapkara çıkar (`tools/blender-kalip/sis_hayaleti.py` → `hx`).
- **Kuşak siyah çıkarsa** yüksek detaylı şeridin yüzü içe bakıyordur; köşe sırası ters çevrilir.
- **Topun içeride kalan yarısı kesilir:** kuyruk halkaları iç duvarı delip güvertede beyaz yay gibi görünür. Kalıp yalnız bordadan görünen parçadır.
- **Hazır parçalar (`sisHayaletiKalip.js`):** sekizgen lombarlı top, dikme, kayış, kuşak şeridi, pencere, baba, fener.

**Bitti:** parçalar yakından temiz, delik ve ters yüz yok, doku ve üçgen sayısı planda.

## 5. Gümüş ve malzeme
**Neye yarar:** oyuncuyu etkileyen parlama. Işık, doku ve üçgen eklemeden, tek malzemeyle gelir.

`client/src/render/gemiKalip.js` → `kalipMalzeme`. Ayarlar `material.userData.ayar` içinde, canlı değişir:

| Ayar | Değer | Ne yapar | Ne zaman değişir |
|---|---|---|---|
| `uAyna` | .52 | Gök ve deniz yansıması | Gemi genel olarak mat veya fazla parlaksa |
| `uGunes` | 1.85 | Güneş parıltısı | Güneşli yönler sönük veya yanıksa |
| `uCapraz` | 3 | Gemi çapraza dönünce namlu, kuşak ve küpeşte çakar | Etki azsa artır, göz yorarsa düşür |
| `uSakin` | 8 | Çapraz parıltıyı ince ayrıntıda kısar | Çaprazda kırpışma varsa artır |
| `uYumusak` | 1.3 | Uzakta normal dokusunu yumuşatır | İnce işleme titriyorsa artır |
| `uUfuk` | 1 | Yansımadaki ufuk çizgisini yumuşatır | Siyah-beyaz atlama varsa artır |

- Kamera ve güneş sabittir; parıltı yalnız geminin yönüne bağlıdır. **En az 8 yönde** bak.
- Yansıma dokudaki normalden hesaplanır; gövde normaliyle hesaplanırsa işlenmiş ayrıntı parlamaz.
- **Siyaha gömülme:** bu ışıkta `#1b-#27` gibi renkler çamur görünür. Koyu gri taban `#30363f` / `#4b5766`, süsleme `#cad7e4`-`#ffffff`.
- **Kalıba girmeyen gövde:** doku en az 2048×1024; su hattında ıslak/tuz koyulaşması, kuşak altında gölge bandı, perçin ve damar. Parlama için `metalYansimaEkle` (Paladin: gövde pürüz .36 / metal .56 / güç 1.18; metal parça .22 / .88 / 1.48).
- Boyalı ve beyaz alanda metal düşük (~.12); yüksekse kararır.
- Titremeyi pürüzlülüğü artırarak çözme; parlamayı öldürür, titremeyi kesmez.
- Özel ışık kodu olan her malzemeye `userData.ozelYama = true`. Hasar görünümü malzemeyi kopyalar; işaret yoksa parlaklık ilk darbede söner.

**Bitti:** 8 yönde bak; en az birkaç çaprazda belirgin çakma var, hiçbir yönde gemi ölü durmuyor.

## 6. Direk, yelken ve ip
**Neye yarar:** ekranda en çok yer kaplayan yelkendir, tırtığı en çok gösteren iptir.

- Örnek: `client/src/render/kraliyetKalyonuArma.js`.
- **Kıç oyun kamerasından denetlenir (Sis Hayaleti dersi):** yandan iyi duran kıç oyunda üstten bakınca "kısa ve kesik" göründü. Üç şey birlikte çözdü: küpeşte arkaya yükselir, üst kat arka yelkenin gerisine taşar, gövde pruva ucu gibi kıçta da biraz ağarır (koyu denizde ve kendi gölgesinde kaybolmaz). Arka yelkenin sereni küpeşteye değmesin. Güneşe ters yanda hatlar sönüyorsa küpeşte üstüne kendi ışığını taşıyan yuvarlak hat konur (Sis Hayaleti `isik` parçası: köşe rengi 2'den büyükse `buzParlat` gölgede söndürmez; ek çizim yok). Hat işlemeli kuşağın üstünde durmalı, yoksa bize bakan yanda kuşak onu örter.
- **Halat merdiveni direğe yakın ve ince (Sis Hayaleti dersi):** bordaya kadar açılan geniş merdiven güverteyi ve direği kapattı, "çok yer kaplıyor" dendi. Ortak armada `merdivenEn: .5, merdivenIc: .72`.

**Yelken**
- **Piramit kademe:** orta direk zirve (×1.00), ön direk alçak (boy ×.85, en ×.94), arka direk en kısa (×.76, ×.89). Boyu değil **dünya tepe yüksekliğini** (`y0 + direkBoy`) karşılaştır; arka direk yüksek kasarada durduğu için aynı hizaya gelip kalıp gibi görünür.
- **Ferah etek:** alt yelken güverteden netçe yüksekte biter (`t >= .54`), toplar ve güverte görünür.
- **Kumaş:** `M.yelken.clone()` + `yelkenKumasKaydi(mat, .12)`, çift yüz, gölge verir ve alır. Ağır normal dokusu, kalın dikiş ve 50 piksel üstü koyu çerçeve halı gibi gösterir; ince dikiş + 24-30 piksel şerit yeter. Yastık gibi şişirme.
- **Beyaz patlama:** saf `#ffffff` kullanma; taban `#f2f0ea`-`#f9f8f4`, güneşe bakan pruva yelkeninde `parlakC` .80-.83.
- **Özgün yelken:** düz beyaz kare yelken + ortada arma beğenilmedi. Kesim (`etek`) ile kumaş resmi birlikte tasarlanır, bütün kumaşı kaplar; tasarımlar `celikRuzgarYelken.js` içinde. Serbest fırça izi ve küçük kıyı lekeleri uzaktan karalama gibi durdu, kullanılmadı.
- **Yelkenin canlı yüzü dışta olur:** güneş arkadan gelince öne bakan yüz kararır, renk yalnız içte görünür. `yuzIsigiEkle` + tasarımdaki `yuz: [dış gölge ışığı, iç renk çarpanı]` iki yüzü ayrı ayarlar.
- **Flok ve randa:** ayrı kumaş türü (`flok`), gölge almaz (alırsa çizgi çizgi olur), renk çarpanı ~.74 (yoksa beyaza patlar). Flok köşeleri kademeli olsun, iskotalar öndeki yelkeni delmesin.
- **Tam oturuş:** direk bileziğe, çarmıh makarayla küpeşteye (`olcu.borda(x)`), cıvadra baş yastığına değer.
- **Arma ve elit yelken:** arma yalnız ana yelkenlerde, kumaşa karışık (~.86). Elit Yelken takılınca `yelken` ve `yelkenArmali` birlikte değişir.

**İp**
- **İp neden tırtıklı:** uzak kamerada ip 0,3-0,55 pikseldir, ekran onu kesik kesik yakalar. Çözünürlük artırmak pahalıdır, gerekmez.
- **Çözüm:** `inceIp.js` → `inceIpEkle(mat.halat)`. İp en az ~1,2 piksel çizilir, kalınlaştığı oranda saydamlaşır; uzaktan yine ince ama kesintisiz görünür.
- **Üç şart:** ipin normali eksenden dışa bakar · `uv.x` ipin yarıçapıdır (`cubuk` fonksiyonuna bak) · ip malzemesini direk veya seren kullanmaz (saydam olurlar).
- Ekran yüksekliğini `onBeforeRender` ile verme; gemi kopyalanınca kaybolur. Hazır kod bunu çözüyor.

- **Gövde iddialıysa yelken de iddialı olmalı (Baba Ölüm dersi):** küçük, dar, katlı veya düz gri yelkenler "sıradan, berbat" diye üst üste reddedildi. Onaylanan: bir dev ana kanat + daha alçak iki yan kanat, borda süsüyle aynı kemik dili, koyu gövde tonu; tepe yüksekliği Paladin'i aşmaz (kullanıcı şartı). Kod: `babaOlumYelken.js`.

**Bitti:** uzak kamerada (270) halat merdiveni kesintisiz; yakında (120) ip kalınlaşmış görünmüyor; yelkenler piramit, beyaz patlamıyor; Elit Yelken Sv.1, 5 ve 10 doğru giyiyor.

## 7. Görünmeyeni sil
**Neye yarar:** hiçbir açıdan görünmeyen üçgenler atılır; görünüm değişmez, hız artar.

- Önce ölç: Çelik Rüzgâr'da gizli üçgen yalnızca %1,3 çıktı, silinmedi. Oran küçükse bu adımı atla.
- Gövde kesinleşince yap. `client/kalyon-gizli-olc.html` içinde gövdeyi seç, aç (~25 sn), `window.SONUC` listesini geminin gizli dosyasına yaz (örnek `kraliyetKalyonuGizli.js`, uygulayan `gizliSil`).
- Gövdede tek üçgen değişse liste **geçersizdir** ve sessizce uygulanmaz: yeniden üret.

**Bitti:** üçgen sayısı düştü, silmeden önce ve sonra görüntü aynı.

## 8. Ölç ve yan yana göster
**Neye yarar:** "güzel oldu" yerine kanıt. Kullanıcı kararını buna bakarak verir.

`client/gemi-karsilastir.html` (solda eski, sağda yeni). Gemi `client/src/gemiKarsilastir.js` başındaki `GEMI` satırından seçilir. Tarayıcı konsolunda:

| Komut | Ölçer | Geçme şartı |
|---|---|---|
| `parlakOlc('oyun')` | Gümüş parlaması | Eskisinin altına düşmez |
| `yonOlc(3)` | Tam turda her yönün parlaklığı | Ölü yön yok |
| `titremeOlc('oyun')` | Gemi kayarken titreme | Hedef %5'ten az artış; çapraz parıltı Paladin'de %3-23 getirdi, aşarsa kullanıcıya söyle |
| `ipOlc()` | İp titremesi, süresi ve resmi | Titreme azalır |
| `sureOlc('asil')`, `sureOlc('U')` | 30 geminin çizim süresi | Eskisinden yavaş değil |

- Yeni tasarımda seçenekli önizleme kur (`client/<gemi>-onizleme.html`): A-D ızgarası, yan yana, 360° dönüş, yan / üst / pruva / kıç, yalnız gövde, elit yelken denemesi.
- Kullanıcıya göstermeden önce **en az 5 açıdan ekran görüntüsü al ve kendin incele:** ters yüz, çakışan top, havada ip, siyaha gömülme, beyaz patlama, kesik direk varsa önce düzelt.
- `oyun`, `yakin`, `pruva`, `top`, `kic` açılarının hepsinde ölç.
- Hızı sırayı değiştirerek birkaç kez ölç; tek sıra ısınma yüzünden yanıltır.
- Panel arka plandayken FPS 1-10 görünür, gerçek değildir. Çizim süresine bak.
- Sonucu kazanç **ve** kayıpla birlikte söyle.

**Bitti:** kullanıcı yan yana gördü ve onayladı. Onaysız oyuna ekleme.

## 9. Oyuna bağla
**Neye yarar:** gemi herkeste, her ekranda aynı görünür. Bir yer atlanırsa "başka gemiyle açıldı" hatası çıkar.

| Yer | Ne eklenir |
|---|---|
| `shared/ekipman.js` → `GEMI_MODELLERI` | Ad, fiyat, can, zırh, top, `armaDna` anahtarı. Özel gemiler Büyük Fırkateyn ile eşit dengede; güncel sayıyı oradan al (2026-12-21: 2.250 can / 12 zırh / 35 top). Önce `docs/agent-v2/20` |
| `client/src/render/<gemi>.js` | Gövde + arma kalıbı, `userData.namlular`, ölçüler (örnek `kraliyetKalyonu.js`) |
| `client/src/render/gemi.js` | `gemiYap` ve `gemiArmasiDegistir`: gövde ve arma seçimi, paylaşılan kalıbı silmeme |
| `client/src/render/yaratiklar.js` | Uzak kaptanın kendi yelken kopyası |
| `client/src/render/gemiPortre.js` | Dokular inmeden market kartı çekilmesin (`kalyonDokuHazir` örneği); açı sabittir (`GEMI_ACI`) |
| `client/src/main.js` + `index.html` | İstenirse Admin Test'e tek tıkla deneme düğmesi (Paladin örneği) |
| Satış yeri | Market veya `shared/filo.js` (kaçakçı); karttaki sayılar gerçek değerle aynı olsun |

- **Kaçakçı gemisi (Paladin örneği):** `armaDna` anahtarı `kraliyetKalyonu`, mal kaydı `FILO_KACAKCI_MALLAR` içinde `gemiId` ile. Kaçakçı resmi, listedeki bütün gemilerin portresi hazır olunca çizilir.
- **Haritaya özel gemi (Yacumama, kod kimliği `celik_ruzgar`):** `amazonOzel: true` yeter (Niflheim için `niflheimOzel: true`, örnek Sis Hayaleti `sis_hayaleti_amiral`; satış yerleri `tersane.js` → `ozelSatisYeri`); `profil.gemiAl` haritayı denetler, Baharat Denizi için `baharatOzel: true` (örnek Baba Ölüm `baba_olum`); tersane listesi gemiyi yalnız o haritada (ya da sahibine) gösterir, satın alma limana yanaşınca açılır.
- **Gemiye özel binme anı:** `client/src/yacumamaAni.js`, bağlantısı `main.js` → `gemiyeBinildi`. Yalnız tersaneden gemiye geçince oynar (açılışta ve stat tazelemede oynamaz). Göstergeler an boyunca söner, çünkü yazı alt barın arkasında kalıyordu; tıklama, Esc veya hasar anı keser.
- **`olcek` oynanış sayısıdır (ilk üç gemi dersi):** isabet, çarpışma ve can barı ona bağlıdır. Gemi yenilenince `olcek` değiştirilmez; kalıp `1 / olcek` küçük kurulur (`buyukFirkateyn.js` → `ilkUcKalip`), ekrandaki boy onaylanan boy kalır. İpin `uv.x` yarıçapı da aynı oranda küçülür.
- **İlk üç gemi:** `armaDna.buyukFirkateyn: 'korvet' | 'kalyon' | 'firkateyn'`; ölçüler `ilkUcGemi.js` → `ILK_UC`. Seviyeyle büyüyen üç şey: borda yüksekliği, top boyu, kıç kamarası. Kod resmi ayrı yüklüyorsa market kartı onu da beklemeli (`firkateynDokuHazir`).
- **Gövde ağını yerinde düzelten kod dünya konumuna bağlı olmasın (Sis Hayaleti dersi):** matris gövdeye göre alınır. Dünya matrisiyle hesaplanınca gemi denizdeyken ilk kez kurulduğunda gövde 85 birim uzağa düştü. Gemiyi `?harita=<satıldığı harita>` ile, sahip değilken aç; market kartına ve satın alınca denizdeki gemiye bak.
- **Boya:** gövdesi işlenmiş gemi 3 renkli boyayı giymez; `sabitGovde: true` koy, yoksa panelde işe yaramayan renk seçici kalır.
- Karşılaştırma gerekiyorsa geçici adres anahtarı koy (`?gemi=eski` gibi); onaydan sonra kaldır.
- Yelken ve boya için `env.gorunumYelkenAyarla`, `yelkenMatBoya`, `gemiBoyaKodu` yollarını kullan.

**Bitti:** gemi alınıyor, sayfa yenilenince aynı yelken ve gövdeyle açılıyor.

## 10. Oyunda dene ve kaydet
**Neye yarar:** önizlemede çıkmayan hatalar savaşta çıkar.

- [ ] Sağlam, yarı hasarlı (gümüş sönmüyor), parçalanma, batma
- [ ] Uzak ve yakın kamera, 8 yönde dönüş
- [ ] Gülle ve duman namlu ucundan çıkıyor
- [ ] Market kartı ve profil resmi doğru
- [ ] İki oyuncu (localhost + 127.0.0.1) birbirini aynı görüyor
- [ ] `?stres=50` ile 50 gemi, konsolda hata yok
- [ ] `npm run check` ve derleme: yeni hata yok
- [ ] Yalnız bu geminin dosyaları kaydedildi; canlıya gönderme ayrı onay ister

**Kaynaklar:** eski atölye skill'i `.agents/skills/aaa-gemi-atolyesi/SKILL.md` (dersleri bu akışa işlendi) · Tripo kuralları `docs/agent-v2/30` · Tripo araç kullanımı `tripo-studio-mcp` skill'i · yelken `docs/agent-v2/31`.

**Son iş:** bu gemide öğrenilen yeni dersi ilgili adımın içine yaz. Yeni parçaları 4. adımdaki hazır takım listesine ekle. Böylece her gemi bir öncekinden hızlı çıkar.
