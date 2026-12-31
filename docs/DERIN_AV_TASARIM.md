# Derin Av: Balık, Canavar ve Ekonomi

> 31 Aralık 2026 · Öneri belgesidir, oyun koduna dokunulmadı.
> Yerel `main` (`7e4874d`, son kontrol `87fb601`) okunarak hazırlandı. Oyun açılıp oynanmadı. "Öneri" yazan sayılar başlangıç değeridir.
> **Hareketleri dene:** [derin-av-hareket.html](derin-av-hareket.html) tarayıcıda açılır. Yalnız hareketi gösterir, oyunun görüntüsü değildir.

---

## 1. Kısa sonuç

**Balık ve canavar iki ayrı sistem olmasın, tek zincir olsun:** balık yemdir, canavar hedeftir, leşi yüktür, malı ekonomidir.

Oyuncunun yaşadığı şey:

> Suda bir iz görür. Sürüden yem toplar. Geminin altından kendinden büyük bir gölge geçer. Zıpkını saplar, halat gerilir. Canavarı yener ama iş bitmemiştir: leşi yedeğe alıp yavaşlamış gemisiyle limana götürmesi gerekir. Arkasında kan izi vardır.

Bunun için oyuna iki kalıcı alet girer: **Ağ** ve **Zıpkın**. İkisi yalnız ava değil, savaşa ve filo oyununa da yarar (Bölüm 5).

- **Günlük iş balıktır:** Age of Empires 2 gibi, gemi sağına soluna ağ atıp çeker.
- **Büyük av Ak Balina'dır:** Moby Dick havasında, denizi yararak gelir.

Üç sebeple bunu öneriyorum:

1. **Oyunda bugün tek fiil var: gemi batırmak.** Görev, boss, filo savaşı ve günlük görev hep aynı hareketle bitiyor. Kervan ve Canlı Pazar ikinci fiili (taşımak) getirdi. Avlanmak üçüncüsü olur.
2. **Hiçbir oyuncu bir şey üretmiyor.** Altın ve inci NPC'den çıkıp dükkâna gidiyor. Bir oyuncunun ürettiği malın başka oyuncunun işine yaradığı bir halka yok. Ekonomik zenginlik burada eksik.
3. **15 denizin 13'ünde boss yok, haftalık hedef hiç yok.** Büyük canavarlar iki boşluğu birden doldurur.

---

## 2. Bugünkü durum

### 2.1 Elimizde duran ama kullanılmayan parçalar

| Parça | Durum |
|---|---|
| Zıpkın | 5 seviyesi, menzili, bekleme süresi, efekti, sesi ve sunucu hesabı yazılı. **Oyunda düğmesi, tuşu ve satışı yok**, atılamıyor |
| Alt bar | Gülle, Barut, Mayın ve Tamir dolu. **Ortada dört boş yuva duruyor** |
| Eski ağlar | Keten'den İnci İşlemeli'ye 5 kademe, fiyatlarıyla eski kodda var |
| Denizyaran | Yeni Gülleler çalışmasındaki, suyu yararak giden gülle. Suyun yüzeyi ekran kartında gerçekten çöküyor |
| `kraken` türü | Sunucu, ödül ve zıpkın kodu bu türü tanıyor (zıpkın ×3 vuruyor). Hiçbir denizde doğmuyor |
| Boss sayacı (0/25) | Santorini, Kuzey ve Ruh Koyu'nda çalışıyor, diğer denizlerde boşta |
| Yük hız cezası | Dolu gemi %50'ye kadar yavaşlıyor. Leş çekmeye aynen uyar |
| Seyir Defteri | Başarım, unvan ve kategori yapısı hazır |

Yani temelin önemli bir kısmı yazılmış. Eksik olan canavarın kendisi: modeli, hareketi ve dövüşü.

### 2.2 Eski balıkçılık neden tutmadı

Kaldırılan kodu çalıştırıp hesapladım:

| | Eski balıkçılık | Aynı sürede gemi avı (tahmin) |
|---|---|---|
| Santorini | saatte 17.000–29.000 altın | saatte 34.000 altın |
| Avustralya | saatte 17.000–29.000 altın | saatte 178.000 altın |

- **Karar yoktu.** Süre seçiliyor, 3–5 dakika bekleniyordu.
- **Fiyat her denizde aynıydı.** Oyuncu ilerledikçe değersizleşiyordu.
- **Hiçbir yere bağlanmıyordu.** Balık yalnız altına dönüyordu.
- **Risk neredeyse yoktu.** NPC'ler avlanana saldırmıyordu.

Bu dördü, yeni sistemin geçmesi gereken sınavdır.

---

## 3. Temel: beş kural

Seafight tarzı canavar avında canavar, hareket eden bir can barıdır: tıkla, vur, ödülü al. Farkı aşağıdaki beş kural kurar. Bir ekleme bunlardan birini bozuyorsa sisteme girmez.

1. **Her 30–60 saniyede bir karar.** Bekleyerek kazanılmaz; tayfa ağı atar ama sürüyü bordana getiren sensin.
2. **Canavarın ağırlığı var.** Gemiyi çeker, dalga yapar, ölünce yük olur, başkaları görür. Listede bir hedef değil, denizde bir cisimdir.
3. **Bir işin çıktısı başka işin girdisidir.** Yalnız altına dönen hiçbir mal yok.
4. **Oyuncuyu bilgi güçlendirir, yüzde değil.** Kalıcı hasar veya can bonusu verilmez. Usta avcı zayıf noktayı ve doğru anı bilen avcıdır.
5. **Av iz bırakır.** Gemide, defterde ve limanda görünür.

---

## 4. Üç yön

| | A · Balıkçılık | B · Canavar avı | C · Derin Av (önerim) |
|---|---|---|---|
| Ne | Ağ at, sat | Canavarı bul, öldür | Yem → av → yedek → mal |
| Yeni oynanış | Az | Orta | Çok |
| Ekonomiye katkı | Bir altın kaynağı daha | Bir altın kaynağı daha | Üretici oyuncu doğar |
| Eski hataya düşme | Yüksek | Düşük | Düşük |
| İş yükü | Küçük | Büyük | Büyük, ama parça parça gelir |

**B ile C'nin görsel maliyeti neredeyse aynı**, çünkü asıl iş canavarın kendisi. C'nin eklediği yedekte çekme ve mal halkası çoğunlukla var olan kodu kullanır.

---

## 5. Ağ ve Zıpkın

İkisinin de tek fiili var, neye değdiğine göre sonucu değişir. Oyuncu bir kural öğrenir, her yerde kullanır.

| | Fiil | Kural |
|---|---|---|
| **Ağ** | Sar | İçinde kalan kurtulamaz |
| **Zıpkın** | Bağla | Hafif olan ağır olana gelir |

Savaştaki yerleri de ayrıdır: **Kar Güllesi hızı, Zıpkın mesafeyi, Ağ dönüşü keser.** Üçü birbirinin yerini tutmaz.

### 5.1 Balık nasıl avlanır
Age of Empires 2'deki balıkçı gemisi gibi: gemi sağına ve soluna ağ atar, çeker, balık güverteye gelir. Farkı şu: **gemi durmaz, sürüyü sen kovalarsın.**

1. **Bul.** Martılar döner, su kıpırdar.
2. **Ağı aç.** E'ye bir kez basarsın. Gerisini tayfa yapar.
3. **İçinden geç.** Balık bir bordaya yaklaşınca tayfa o yandan ağı atar, açar, çeker. Bir atış yaklaşık 3 saniyedir.
4. **Dön, bir daha geç.** Sürü gemiden kaçar. Ortasından geçersen ikiye bölünür, **iki ağ birden dolar**.
5. **Bitir.** Sürü boşalınca ağlar kendiliğinden toplanır.

Ağ suda iken gemi %30 yavaşlar. Vurulursan ağ toplanır, tayfa savaşa döner.

**Eski balıkçılıktan farkı.** Orada da tayfa ağı iki yandan atıyordu, ama gemi 3–5 dakika bekliyordu. Şimdi bekleyen az tutar. Bir sürüyü boşaltma süresi:

| Nasıl oynadı | Keten ağ | Kurşunlu ağ | İnci İşlemeli ağ |
|---|---|---|---|
| Ortadan geçip hemen dönen | 25 sn | 15 sn | 10 sn |
| Dağınık dolaşan | 51 sn | 33 sn | 23 sn |
| Yerinde duran | 40 sn'de sürünün dörtte biri | 40 sn'de beşte ikisi | 40 sn'de üçte ikisi |

*Bilgisayar oyuncusuyla, her durum 200–300 deneme. Gerçek oyuncuda ölçülüp düzeltilecek.*

### 5.2 Ağ başka neye yarar
Yakında sürü yoksa ya da savaştaysan E ağı fareyle gösterdiğin yere, 45 metreye kadar atar.

| Hedef | Ne olur |
|---|---|
| Düşman gemi | Dümenine dolanır, 5 saniye dönemez (oyuncuda 2,5) |
| Mayın | Mayını toplar, stoğuna eklenir |
| Hücum eden balina | Hızı yarıya düşer |
| Kraken'in kolu | Kolu gemiden ayırır |
| **Dev sürü** | İki gemi etrafında daire çizip tek halkada kapatır. Filonun savaş dışındaki ilk ortak işi olur |

**Seviyeler:** Eski beş ağ geri gelir. Büyüdükçe daha geniş açılır ve daha çok balık alır.

| Ağ | Genişlik | Bir atışta | Eski fiyatı |
|---|---|---|---|
| Keten | 13 m | 9 balık | Bedava |
| Kenevir | 15 m | 11 | 1.500 altın |
| Kurşunlu | 17 m | 13 | 4.000 altın |
| Çelik Halkalı | 19 m | 15 | 9.000 altın |
| İnci İşlemeli | 22 m | 18 | 120 inci |

*Her borda için. İki borda birden dolarsa iki katı.*

### 5.3 Zıpkın neye yarar
Bugünkü kod en yakın hedefe kendiliğinden vuruyor. Yenisi **nişanlıdır**: Q'yu basılı tutunca çizgi çıkar, bırakınca uçar. Önünü hesaplayamazsan ıskalarsın.

| Hedef | Ağırlık | Ne olur |
|---|---|---|
| Büyük balık (orkinos, kılıç) | Hafif | 6–10 saniye boğuşursun, yorulunca güverteye gelir |
| Kaçan NPC | Eşit | 5 saniye uzaklaşamaz. Bugün birçok ailenin gemisi canı azalınca 9 saniye kaçıyor; zıpkın tam o anın aletidir |
| Rakip oyuncu | Eşit | 2,5 saniye bağlı kalır, yani bir salvoluk ek süre |
| Balina | Ağır | Dalamaz, gemini çeker |
| Boss | Çok ağır | Onu tutmaz, seni ona yaklaştırır |
| Filo arkadaşı | Eşit | Yaralı gemiyi çatışmadan çeker. Arkadaşın kabul ederse çalışır |
| Leş | Ağır | Yedekte limana gider |

**Seviyeler:** Var olan beş zıpkın kalır (250 altından 50 inciye). Hasarları değişmez, her seviye **halatı uzatır**. Uzun halat geç tepkiyi affeder:

| Halat | 0,5 sn tepki | 1 sn | 1,5 sn | 2 sn |
|---|---|---|---|---|
| Sv.1 · 75 m | %100 | %71 | %15 | %2 |
| Sv.2 · 80 m | %100 | %96 | %32 | %21 |
| Sv.3 · 85 m | %100 | %100 | %78 | %54 |
| Sv.4 · 90 m | %100 | %100 | %99 | %82 |
| Sv.5 · 95 m | %100 | %100 | %100 | %100 |

*Balinayı halat kopmadan yorma oranı, bilgisayar oyuncusuyla.* Usta oyuncu ilk zıpkınla da avlanır, yeni oyuncu yükselttikçe rahatlar.

**Öğrenme sırası:** sürü ağı öğretir, büyük balık zıpkını öğretir, balina ikisini birden ister.

### 5.4 Oyundaki yeri
- Alt barda Mayın'ın yanındaki iki boş yuvaya girerler. Yuvaya tıklamak da tuşun işini yapar.
- **Q ve E tuşlarını 13 Aralık'ta sen kaldırmıştın.** Geri gelmesi senin kararın (Bölüm 13).
- Satış **Tersane → İtemler** altında. Yeni sekme yok.
- Gemi sayfasına iki yuva gelir. Zıpkın yuvasının kodu duruyor, ekranda kutusu yok.
- IV-2 yeteneği bugün zıpkını güçlendiriyor ama kartında yazmıyor. Zıpkın dönünce karta yazılmalı.

### 5.5 Kötüye kullanım

| Tehlike | Kural |
|---|---|
| Arka arkaya bağlanıp kıpırdayamamak | Aynı oyuncu 15 saniye içinde ikinci kez bağlanamaz ve ağa takılamaz |
| Limandan çekip çıkarmak | Limanda ve yeni doğanda çalışmaz (bugünkü kural) |
| Yeni oyuncuyu ezmek | Santorini'deki Kanunsuz kuralı aynen geçerli |
| Kuleyi ya da adayı çekmek | Kuleye ve karaya saplanmaz |
| Ekran başında olmadan balık toplamak | Duran gemi az tutar, sürü boşalınca ağ kapanır |

---

## 6. Denizde hareketler

Ölçü: oyuncu gemisi saniyede 28,5 m, sıradan NPC yaklaşık 17 m gider.

### 6.1 Balık sürüsü

| Hâl | Hareket | Ekranda |
|---|---|---|
| Sakin | 4 m/sn, geniş kavislerle gezer | Dağınık parıltı, martılar üstte |
| Ürkek | Gemi 36 m'ye girince 8–11 m/sn ile kaçar | Sıkışır, hızlanır, gemi içinden geçerse ikiye ayrılır |
| Ağda | Ağla birlikte bordaya gelir | Su kaynar, balıklar parlar |

Sürü sekiz kümeden oluşur, kümeler ayrı ayrı kaçar. Bir denizde 6 sürü olursa sıradaki sürü ortalama 370 m, yani 13 saniye uzaktadır.

### 6.2 Halat
Halat gerçek ip gibi davranır: gevşekken sarkar, gerildikçe düzleşir, kopmadan önce titrer. Üç yönün üç anlamı var:

| Gemiyi çevirdiğin yön | Halat | Sonuç |
|---|---|---|
| Balinadan uzağa | Hızla gerilir | En çok yorar, 2,8 saniyede kopar |
| Yan | Orta | Hem yorar hem borda açar. Balina asılınca, yaklaşık 6. saniyede kopar |
| Balinaya doğru | Gevşer | Halat dinlenir, ama balina 67 saniyede yorulur |

Balina **asılmadan 0,8 saniye önce belli eder.** Doğru oynayış yan gidip asılınca ona dönmektir; böyle 16 saniyede yorulur.

### 6.3 Balina

| Hareket | Hız | Oyuncuya haberi |
|---|---|---|
| Dipte gezer | 9 m/sn | Soluk, dev bir gölge |
| Etrafında döner | 17 m/sn | Gölge daire çizer |
| Yüzeye çıkar | 8 m/sn, 7 saniye | 1,5 saniye önce kabarcık |
| Asılır | 31 m/sn, 2,4 saniye | 0,8 saniye önce sırtı gerilir |
| **Hücum eder, denizi yarar** | 40 m/sn, düz çizgi | 1,5 saniye önce sana döner |
| Yorulur | Durur | Karnı döner, 6–9 saniye açık |

- **Her saldırının haberi var.** Vurulan oyuncu "göremedim" değil "geç kaldım" der.
- Hücumda balina gemiden hızlıdır ama dönemez. Düz kaçan vurulur, yana kaçan kurtulur.
- **Gövde başı izler:** baş gider, sırt ve kuyruk aynı yoldan geçer. Kıvrılma kendiliğinden doğru görünür.
- Diğer denizlerin canavarları bu altı hareketi farklı sıra ve hızla kullanır.

### 6.4 FPS düşmeden nasıl
Hedef oyunun değişmez kuralı: 120+ FPS, takılma yok.

| Parça | Yöntem |
|---|---|
| Balık sürüsü | Bütün balıklar **tek çizimde** gider. Kıpırdamalarını ekran kartı hesaplar, işlemci yalnız sekiz kümenin yerini söyler |
| Balina gövdesi | Tek model, tek çizim. Kıvrılmayı ekran kartı yapar. Çoğu suyun altında kalır, denizde aynı anda bir tane olur |
| Denizin yarılması | Denizyaran güllesinin su yarığı örnek alınır. O düz bir çizgi açıyor; balina için **kıvrılan yolu izlemesi gerekir, bu ek iştir** |
| Köpük ve damla | Sabit havuzdan gelir, karede yeni nesne üretilmez |
| İlk görünüşte takılma | Balina yükleme ekranında bir kez gizlice çizilir; dün Kor Güllesi'ndeki takılma da böyle giderildi |
| Zayıf bilgisayar | Güllelerdeki otomatik hafifletme kademeleri burada da çalışır |

Sunucu yalnız kümelerin ve balinanın yerini gönderir.

**Söz değil, şart:** Aynı yerde, aynı gemilerle bir balinalı bir balinasız FPS ölçülür. Fark çıkarsa düzeltilmeden oyuna girmez. Bugün ölçülmüş bir sayı yok.

---

## 7. Bir av, adım adım (7–8 dakika)

### 7.1 İz (yaklaşık 1 dakika)
Harita işareti yok. Deniz söyler: martılar bir noktada döner, su köpürür, balıklar kaçar. Görüş 340 m olduğu için oyuncu gerçekten arar. Bir denizde aynı anda **tek canavar** bulunur, avlandıktan yaklaşık 20 dakika sonra yenisi gelir.

### 7.2 Yem (yaklaşık 45 saniye)
Bir sürüden ağla ya da büyük balıktan zıpkınla yem alırsın (5.1, 5.3).

- Yem canavarı yüzeye çağırır ve ilk açılışı avcıya verir. Büyük balık daha iyi yemdir.
- Yemsiz de avlanılır, ama ilk hamle canavarındır.
- Fazla balık limanda **Erzak** olarak satılır. Canlı Pazar tasarımında erzak 4 dakika taze kalıp sonra değer yitiriyor; balığın doğal huyu bu.

### 7.3 Dövüş (yaklaşık 3 dakika)
Yürüme ve ateş aynı kalır: tıkla git, Space ile ateş. Üstüne zıpkın ve ağ gelir.

| Aşama | Canavar | Oyuncu |
|---|---|---|
| **Gölge** | Dipte dolaşır, kısa süre yüzeye çıkar | Kabarcığı kollar, bordasını oraya çevirir |
| **Halat** | Zıpkın saplanınca dalamaz, gemiyi çeker | Yan gider, asılınca ona döner (6.2). Çok sokulursa kuyruk vurur |
| **Öfke** | Canı azalınca denizi yararak hücum eder | Yana kaçar ya da önüne ağ atar. Iskalayan canavarın karnı 6 saniye açık kalır |

Halat dövüşün kalbi: rakibe **bağlısın** ve gemini dümenle konuşturuyorsun. Oyunda bugün böyle bir an yok.

### 7.4 Karar: kes ya da çek
Canavar ölünce leş yüzer. İki seçenek:

| | Kesip al | Yedekte çek |
|---|---|---|
| Süre | 12 saniye | Limana kadar, yaklaşık 2,5 dakika |
| Kazanç | Malın yarısı | Malın tamamı + efsane parçası şansı |
| Risk | Yok | Gemi %35 yavaşlar, suda kan izi kalır |

Kan izini gören korsan ya da avcı NPC peşine düşer. Batarsan leş 3 dakika denizde kalır ve isteyen halatını bağlar. **Tatmin duygusunun kaynağı burası:** ödülü eve sen getirirsin.

### 7.5 Limana giriş
Leş arkanda, limandakiler görür. Ödül mevcut ganimet bildiriminde yazar. Tam ekran kutlama yok.

---

## 8. Ekonomi

### 8.1 Üç mal, üç hedef

| Mal | Nereye gider | Kimin için |
|---|---|---|
| **Canavar Yağı** | Demirci'de Kor Güllesi'ne dönüşür | Kendin |
| **Canavar Kemiği** | Filo Adası binalarında kereste yerine geçer | Filon |
| **Efsane Parçası** | Kupa ve Seyir Defteri sayfası | Adın |

Yağ ve kemik Canlı Pazar'da **Ağır Yük** olarak da satılır. Yeni para birimi ve yeni sekme yok.

### 8.2 Oyuncu tarzları birbirine bağlanır

- **Avcı** yağ ve kemik üretir.
- **Tüccar** onu pahalı denize taşır.
- **Savaşçı** Kor Güllesi'ni harcar.
- **Korsan** yedek çeken avcıyı ve yağ taşıyan kervanı basar.
- **Filo** kemikle adasını büyütür, avcısını korur.

Bugün bu beş kişi aynı denizde yan yana oynuyor. Bu halkayla birbirine ihtiyaç duyar.

### 8.3 Denge hesabı

Ölçü, kervandakiyle aynı: **1,00 = aynı sürede o denizde gemi avlamanın kazancı.** Tam avın değeri 7,5 dakikalık gemi avının 1,25 katı, kesmenin değeri bunun yarısı.

| Oyuncu | Kesip alır | Yedekte çeker |
|---|---|---|
| Acemi (yenme %55, ulaştırma %60) | 0,50 | 0,41 |
| Orta (yenme %80, ulaştırma %80) | 0,72 | 0,80 |
| Usta (yenme %95, ulaştırma %90) | 0,86 | **1,07** |

- **Seçim gerçek:** leşi ulaştırma ihtimali %72'nin altındaysa kesmek, üstündeyse çekmek kârlı. Etrafına bakıp karar verirsin.
- **Av gemi avını ezmez.** Tek denizde saatte en çok 22 dakika canavar avlanır, usta bir oyuncunun saatlik kazancı yaklaşık %3 artar.
- **Canavar inci düşürmez.** İnci değeri yalnız yağdan yapılan Kor Güllesi'yle gelir: tam av en çok 200 Kor Güllesi, yani 20 inci değerinde. O sürede gemi avından gelen inci 15–42 arası.

Başlangıç değerleri (öneri):

| Deniz | Canavar canı | Tam avın değeri (altın) |
|---|---|---|
| Santorini | 700 | 5.400 |
| Mısır, Endülüs | 1.350–1.550 | 10.400–11.700 |
| Baharat, Batı Afrika, Fırtına, Muson, Amazon | 1.600–1.900 | 11.300–13.200 |
| Kuzey | 2.000 | 13.000 |
| Niflheim, Doğu Çin | 2.850–3.250 | 18.100–20.400 |
| Sibirya, Kanada, Japonya, Avustralya | 3.900–4.800 | 24.700–27.900 |

**Balık (öneri):** Bir sürü, 20 saniyelik gemi avı kadar eder: Santorini'de yaklaşık 190, Avustralya'da 990 altın. Sürüler arası yol da sayılınca balıkçılık gemi avının şu kadarını kazandırır:

| | Keten | Kurşunlu | İnci İşlemeli |
|---|---|---|---|
| Ortadan geçip hemen dönen | 0,50 | 0,67 | 0,80 |
| Dağınık dolaşan | 0,30 | 0,42 | 0,53 |

Balık tek başına en kârlı iş olmaz; yemi, erzağı ve sakinliği için tutulur. Fiyat denize göre arttığı için eski sistemdeki "her yerde aynı fiyat" hatası kapanır.

**Varsayımlar:** gemi başına 85 saniye (kervan dengesinde de kullanılan tahmin), dövüşün %60'ında atış fırsatı, yenme ve ulaştırma oranları tahmin. İlk denemede ölçülüp düzeltilecek.

### 8.4 Altın nereye gider
Her av önce harcatır: halat kopar ve yenilenir, zıpkının seviyesi vardır (250 altından 50 inciye, tablo hazır), gülle tükenir. Kor Güllesi yapmak altın ister. Yani sistem yalnız para basmaz.

---

## 9. Canavarlar

### 9.1 Görünüş kuralı
**Canavarın büyük kısmı suyun altında kalır.** Oyuncu koyu bir gölge, yarılan su, bir sırt, bir kuyruk görür. Yukarıdan bakan kamerada bu daha ürkütücü durur, tam gövde modelinden de hafiftir.

**İlk canavar Ak Balina.** Ketos eski Yunancada deniz canavarı ve balina demek. Santorini'nin Ketos'unu bu yüzden Moby Dick havasında, yara izli, soluk beyaz, tek bir dev balina yaparız. Gövdesi suyun altında soluk yeşil parlar, yüzeye çıkınca denizi yararak gelir.

Sıradan yunus ve balina avlanmaz; hedef yalnız efsane yaratıklarıdır. Koddaki eski kraken küre ve silindirlerden yapılmış, kullanılmaz.

### 9.2 On beş deniz, on beş ders
Her canavar farklı tek bir şey öğretir. Böylece on beşincisi de yeni olur.

| Deniz | Canavar | Efsanesi | Dersi |
|---|---|---|---|
| **Santorini** | **Ketos, Ak Balina** | Yunan deniz canavarı, Moby Dick havası | Nereden çıkacağını kestir |
| Kuzey | Kraken | Kuzey denizlerinin kolları | Önce kolları kes, sonra başa vur |
| Baharat | Zaratan ✓ | Ada sanılan yaratık; Sinbad'ın adası | Durgun "adaya" yaklaşma |
| Doğu Çin | Shen ✓ | Nefesiyle serap kuran dev istiridye, Penglai serapları | Sahte gemilere ateş etme |
| Amazon | Boiúna ✓ | Işıklı gemi kılığına giren kara yılan | Gelen gemi gerçekten gemi mi? |
| Batı Afrika | Bida ✓ | Wagadu'ya altın yağdıran yılan | Öldürmeden sabret, çok altın bırakır |
| Niflheim | Jörmungandr'ın yavrusu | Dünya yılanı | Halkası kapanmadan çık |
| Sibirya | Çudo-Yudo | Gemi yutan masal balinası | Yuttuğu gemileri kurtar |
| Muson | Bakunawa | Ayı yutan deniz ejderi | Karanlıkta ışığını takip et |
| Japonya | Namazu | Deprem yapan yayın balığı | Dalganın arasından geç |
| Endülüs | Cuélebre | Denizde hazine bekleyen yılan | Hazinesinden uzaklaştır |
| Mısır | Abtu ile Anet | Güneş kayığının iki kutsal balığı | İkisini birlikte yor |
| Kanada | Mişipeşu | Bakırı koruyan su panteri | Saldırmadan önce izin ver, sonra vur |
| Fırtına Kıyısı | Lusca | Mavi deliklerin canavarı | Girdaba kapılma |
| Avustralya | Muldjewangk | Murray nehri efsanesi | Halatı ne zaman keseceğini bil |

- ✓ işaretlileri kaynaktan doğruladım. Diğerleri kendi bilgimdir, üretmeden önce doğrulanmalı.
- **Lusca adı çakışıyor:** Fırtına Kıyısı'nda Lusca Kalyonu var. Ya "o kalyon bu canavarın avcısı" diye bağlarız ya da başka ad seçeriz.
- Kanada ve Avustralya yaratıkları yaşayan yerli inançlarından geliyor. İsim ve kullanım o gözle tekrar bakılmalı.

### 9.3 Kadim: denizin büyük canavarı
Bir denizde oyuncuların toplamı **25 av** olunca Kadim uyanır. Saat ve randevu yok, var olan 0/25 sayacı kullanılır.

- Tek gemi yenemez. Üç iş gerekir: halatı tutan, topu atan, halatçıyı koruyan.
- Leşini en az üç gemi birlikte çeker. Yol boyunca bütün deniz görür.
- İnci yalnız burada vardır; başlangıç için Amaterasu'nun havuzu (380 inci) örnek alınır.
- 13 denizdeki boss boşluğunu bu kapatır. `LOL_ILHAM_HAVUZU.md` belgesindeki 13 gemi bossu önerisinin yerine geçer, ikisi birden yapılmaz.

---

## 10. Uzun soluk ve tatmin

| Süre | Oyuncunun hedefi |
|---|---|
| Saniyeler | Halatı koparmadan tutmak |
| Dakikalar | Leşi limana ulaştırmak |
| Bir oturum | O denizin canavarını ilk kez yenmek |
| Bir hafta | Üç ayrı denizde av; bugün haftalık hedef yok |
| Aylar | Defterin 15 sayfasını tamamlamak |

**Avcı sayfaları.** Seyir Defteri'ne tek kategori eklenir. Her canavarın sayfası önce boş bir siluettir; gördükçe, yendikçe, zayıf noktasını buldukça dolar.

**Kupa, güç vermez.** Kıç fenerinin ışığı, flama ve isim plakasında avcı işareti. Gemiye kemik ya da kafatası takılmaz; gövdelerin derli toplu görünüşü bozulmasın.

---

## 11. Riskler

| Risk | Önlem |
|---|---|
| **Canavar ucuz durur** (en büyük risk) | Önce yalnız önizleme. Beğenilmezse balina oyuna girmez, ağ ve zıpkın kalır |
| Yedekte sürekli soyulmak yıldırır | Kesme seçeneği hep var. Santorini'deki Kanunsuz kuralı geçerli |
| Güçlü filo canavarı kapatır | Denizde tek canavar ama 15 deniz var. Yeri belli değil, yeri değişir |
| FPS ve ağ yükü | 6.4'teki yöntem ve ölçüm şartı. Canavar, denizdeki 20 NPC sınırının içinde tek yer tutar |
| Bekleyen işler birikir | Mal halkası Canlı Pazar `main`'e girmeden başlamaz |

---

## 12. Sıra

Küçük ve sağlam olandan başlarız. Her adımın sonunda durabiliriz.

| Adım | İş | Boyut |
|---|---|---|
| **1** | **Ağ ve balık önizlemesi**, oyunun görüntüsüyle: sürü, sağa sola ağ, çekiş. FPS ölçülür | Orta |
| 2 | Ağ ve balık Santorini'de oyuna girer. Zıpkın da büyük balık ve NPC için gelir | Orta |
| **3** | **Ak Balina önizlemesi:** gölge, denizi yarma, halat, leşin çekilişi. FPS ölçülür | Orta |
| 4 | Ak Balina Santorini'de: iz, dövüş, kes ya da çek. Ödül şimdilik altın | Büyük |
| 5 | Yağ ve kemik, Demirci, Filo Adası, Canlı Pazar | Orta |
| 6 | Oyuncuya karşı zıpkın ve ağ, iki gemiyle dev sürü | Orta |
| 7 | Kadim ve haftalık av | Büyük |
| 8 | Diğer 14 deniz, birer birer | Her biri orta |

Ağ ve zıpkın önce gelir: daha küçük iştir, tek başına da eğlencelidir, balina beğenilmese bile kalır.

**2. ve 4. adımın sınavı aynı:** Oyuncu ilkinden sonra kendiliğinden ikincisine gidiyor mu? Gitmiyorsa sonraki adıma geçilmez, his düzeltilir.

---

## 13. Senden beklenen kararlar

1. Yön: A, B ya da C?
2. İlk deniz Santorini mi? Önerim evet: herkes orada başlıyor. Ak Balina da orada.
3. Yedekteki leşi başka oyuncu alabilsin mi? Önerim evet, heyecanın yarısı bu.
4. **Q ve E geri gelsin mi?** Önerim evet, yalnız Zıpkın ve Ağ için. Gelmezse yuvaya tıklayarak kullanılır; savaşta yavaş kalır.
5. Zıpkın ve ağ oyuncuya karşı da çalışsın mı? Önerim evet, ama 6. adımda ve 5.5'teki sınırlarla.
6. Yağdan Kor Güllesi yapılsın mı? Bugün markette yalnız inciyle satılıyor; bu yol inci harcamasını biraz azaltır.

---

## Kaynaklar

- [Shen](https://www.wikipedia.org/wiki/Shen_(clam-monster)) · [Penglai serapları](https://www.theworldofchinese.com/2019/04/seeking-immortals-in-penglai/)
- [Boiúna](https://abookofcreatures.com/2020/05/11/boiuna/)
- [Zaratan](https://en.wikipedia.org/wiki/Zaratan): en eski anlatımda yengeç, kaplumbağa hâli sonradan yaygınlaşmış
- [Wagadu ve Bida](https://mythlok.com/epics/epic-of-wagadu/)
- Oyun içi: `40-npc-aileleri.md`, `23-gulle-barut-kalkan-mayin-zipkin.md`, `KAPSAMLI_TASARIM_RAPORU.md`, `CANLI_PAZAR.md`
