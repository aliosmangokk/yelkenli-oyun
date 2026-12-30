# Filo Savaşları: Araştırma ve Tasarım Raporu

Tarih: 2026-12-29 · İncelenen kod: yerel `main` (f47e624) · Durum: Filo Adası, kuleler, fetih, bağış, tersane ve savunma gemisi `claude/guild-fleet-system-design-d7a4cd` dalında çalışıyor; raporun kalanı öneri

Önceki rapor: `docs/FILO_SISTEMI_ARASTIRMA.md` (2026-12-08). Bu rapor onun yerine geçmez, 15 haritalık dünyaya göre üstüne koyar.

## 1. Kısa cevap

**Önerim: Seafight'ın ada savaşını kendi denizlerimize kurmak.** Her denizde bir filo adası, adanın üstünde top kuleleri olur. Kuleleri yıkan filo adayı alır, kendi kulesini diker ve korur. Adanın sahibi büyük haritada görünür.

| Parça | Ne yapar? | Hangi isteğini karşılar? |
|---|---|---|
| **Filo adası ve kuleler** | Yıkılır, alınır, yeniden kurulur, savunulur | Uğruna savaşılacak şey, risk, dopamin |
| **Dost, tarafsız, savaş** | Kuleler yalnız düşmana ateş eder | Diğer oyuncuların denizi rahat kalır |
| **Harita sahipliği** | Adada sancak, haritada filonun kısaltması | Prestij |
| **Tersane ve Filo Savunma Gemisi** | Bağışla büyür, saldırıda adanın önüne gemi çıkarır | Her üyenin katkısı savaşta görünür |
| **Büyük Kervan ve birlikte seyir** | Filoyu her gün bir araya getirir | Toplu hareket |

**Önce bilmen gereken:** Oyundaki "Ada Kuşatması" bugün gerçek bir savaş değil (Bölüm 2). Yeni sistem onun yerine geçmeli.

## 2. Bugün oyunda ne var?

Filo epey ilerlemiş: 10 üye, Subay rütbesi, vergi, hazine, dört işaret (Toplan, Boss, Kuşatma, Yardım), haftalık sefer, Kaçakçı Pazarı ve ada kuşatması var. Ama kodu okuyunca filoyu içeriden zayıflatan sorunlar gördüm:

| Sorun | Ayrıntı | Sonucu |
|---|---|---|
| **Kuşatma yalnız kendi tarayıcında** | Ada sahipliği oyuncunun kendi profiline yazılıyor, sunucu bilmiyor. Ekrandaki "Savunan 0/10" sabit yazı | Herkes aynı adanın sahibi olabilir, kimse kimseyle savaşmaz |
| **Tek başına 26 saniyede ada alınıyor** | Çemberde durmak yetiyor, filo bile gerekmiyor | Kazanılan şeyin değeri yok |
| **Karşılıksız altın** | 3 ada saatte 8.800 Altın verir, 6 saate kadar birikir (52.800). Filo kurmak 30.000. Para hazineye değil kişiye gidiyor | Ekonomiyi şişirir |
| **Vergi çevrimiçinde kaybolur** | Altın üyeden kesiliyor ama yalnız kendi kopyasına ekleniyor. Sunucudan gelen ilk filo bilgisi o kopyanın üstüne yazıyor | Üye öder, hazine dolmaz |
| **Büyük sandığın hazine payı ödenmiyor** | Haftalık seferin büyük sandığında hazine için 5.000 Altın tanımlı, ama sunucu bunu hiç eklemiyor. Hazineye yalnız üç ayağın 6.000 Altını giriyor | Hazine yavaş dolar |
| **Filo arkadaşı vurulabiliyor** | Dost ateşi yalnız 5 kişilik grupta kapalı | 10 kişilik filo birlikte savaşamaz |
| **Ödül bölünüyor** | Birlikte avlanınca ödül gemi sayısına bölünüyor. Uzaktaki grup üyesi de pay alıyor, grupta olmayan filo arkadaşı almıyor | Toplu hareket kazandırmıyor |
| **Haftalık sefer eski haritalarda** | Ayaklar Amazon, Donmuş Kuzey ve Santorini/Ruh Koyu'na bakıyor | 12 yeni denizde yalnız boss batırmak sayılıyor |
| **Sikke açığı sürüyor** | Aynı kişiyi tekrar batırınca altın düşüyor, Kral Katili Sikkesi düşmüyor | Anlaşmalı batırma kârlı |

Bunları koddan okudum. Vergi kaybını iki oyuncuyla çalıştırıp denemedim.

**Elimizde hazır olanlar:** 15 liman, her denize ait NPC ailesi, kenardan harita geçişi, uzaklığa göre riskli kervanlar, muhafız gemileri, filo arması ve renkleri, 4 filo işareti, Boğulmuş Filo'nun sinematik tekniği. Önerinin büyük bölümü bunları birbirine bağlıyor.

## 3. Diğer oyunlar ne öğretiyor?

| Oyun | Ne yapıyor? | Bize dersi |
|---|---|---|
| **Seafight** | Haritada tek lonca adası, üstünde kuleler. Kuleler yıkılınca en çok hasar veren lonca adayı alır. Ayrıntısı Bölüm 4'te. [17][18][19][20] | Ana modelimiz |
| **Black Desert**, Blue Battlefield (gemili lonca savaşı) | Akşam 1 saatlik pencere, en fazla 20 kişi. Savaş 20–60 dakika sürer, **bitiş anı rastgeledir**. Süre bitince kaleyi kim tutuyorsa onundur. Bir lonca günde tek kale alabilir. Yenilen de iyi savaştıysa ödül alır. [1] | Bize en yakın örnek. Rastgele bitiş son saniye beklemeyi bozar, tek kale sınırı tekeli önler |
| **Throne and Liberty**, kale kuşatması | 45 dakika sürer, süre dolduğunda taht çekişmeliyse 3 dakika uzar. Kazanan vergiyi yönetir. Tahta oynamayan loncalar da kasadan pay kapabilir. [2] Verginin kaleye taşınması ayrı bir yol kesme savaşıdır. [3] | Ödülün taşınması başlı başına içeriktir. Büyük Kervan'ın dayanağı |
| **World of Sea Battle** (en yakın rakip) | Temmuz 2026'da saldırı penceresi 2 saatten **1 saate** indi, filo sınırı 30 oldu. [4] Her lonca bütün şehirleri için tek saldırı saati seçer, sezon sonunda sıralama sıfırlanır. [5] | Kısa ve belli saat. Sezon sıfırlaması yeni filoya umut verir |
| **Sea of Thieves** | Lonca ödülleri ağırlıkla görünüm. [6] Elçi bayrağının derecesi yükseldikçe kazanç %150'ye kadar artar. Batan gemi kırık bayrağını bırakır, en üst derecenin bayrağı 9.500–10.500 altın eder. [7][8] | Rakibin bayrağı en güzel ganimettir. |
| **New World** | 50'ye 50 savaşta kadroyu yönetim seçti, küçük şirketler dışarıda kaldı. [9] Şirketler anlaşmalı yenilgiyle toprak devretti. [10] Sonradan paravan şirketlere karşı 72 saat bekleme duyuruldu. [11] | Küçük filoya yer, tekele sınır, anlaşmalı savaşa önlem baştan konmalı |
| **Albion Online** | Yaklaşık iki aylık sezonlar, sıralamaya göre görünüm ödülleri ve en iyilere lonca heykeli. [12] | Kalıcı anıt ve sezon unvanı güçlü hedeftir |
| **DarkOrbit** (bize benzeyen tarayıcı oyunu) | Klan istasyonu üyelere her haritada onur ve tecrübe, bulunduğu haritada hasar bonusu verir. [13] | Kaçınmamız gereken örnek: kazanan güçlenir, ara açılır |
| **Naval Action** | 2017'de bir oyuncu, zafer ödülleri küçük ülkelere fazla zor gelince kalabalığın 800–1.400'den en fazla 300–350 kişiye indiğini yazdı. Başkaları savaşın yalnız klanlara kalmasından yakındı. [14] | Zirveye ulaşamayan bırakır. Küçük filonun da kazanabileceği bir savaş şart |

### Araştırmadan çıkan kurallar

1. **Kazanan ölçülü ödül almalı.** Ada küçük bir kazanç kolaylığı verir, hasar veya can vermez.
2. **Uyurken kaybetmek soğutur.** Diğer oyunların çoğu saldırıya saat koyuyor, Seafight koymuyor. Bölüm 4.5'te buna bir seçenek var.
3. **Kaybeden geri dönebilmeli.** Yeni alınan ada zayıf olursa karşı saldırı mümkün kalır.
4. **Bir filo her yeri alamamalı.**
5. **Savaşmayan oyuncu zarar görmemeli.**
6. **Az oyuncuyla da çalışmalı.** Bizim için en önemlisi bu.

## 4. Önerilen sistem: Seafight'ın ada savaşı

![Başkent filo adasında sekiz Seviye 5 kule](filo-kule/baskent-hepsi-seviye5.jpg)

Ada, uğruna filoların savaşacağı bir başkent olarak baştan çizildi: ortada gemilerin girebildiği geniş ağızlı bir iç liman, solda tersane, sağda ticaret kasabası, tepede filo sarayı ve çevresinde **8 kule yeri**. Boş hâli: [baskent-kaynak-4k.jpg](filo-kule/baskent-kaynak-4k.jpg). Farklı seviyeler bir arada: [baskent-karisik-seviyeler.jpg](filo-kule/baskent-karisik-seviyeler.jpg).

Görüntüler çalışan oyundan alındı. Bu kareler ilk önizlemedendir: beşinci seviye sonra kaldırıldı. Oyundaki ada **340 m**; evleri ana limandakilerle aynı boyda ve ada 380 metrelik kamerada tek ekrana sığıyor.

### 4.1 Seafight'ta nasıl işliyor, bizde nasıl olur?

| Konu | Seafight | Bizde |
|---|---|---|
| Ada | Haritada tek lonca adası [18] | Her denizde bir filo adası. İlki Santorini'nin batısındaki **Filo Adası** (eski Deniz Hisarı'nın yeri) |
| Ele geçirme | Bütün kuleler yıkılır, en çok hasar veren lonca alır [17] | Aynısı |
| Kuleler | Seviyeli; saldırgan, normal ve savunmacı üç tür [17] | 8 kule, **tek tip, 4 seviye** (senin kararın) |
| Tamir | Yalnız kule ateş altında değilken [17] | Aynısı |
| Masraf | Lonca kasasından [18] | Filo Hazinesi'nden, **altın ve inci** (senin kararın) |
| İlişki | Dost, tarafsız, savaş [19] | Aynısı |
| Yardım | Kiralık filo: 3 gemi, 10 dakika. Her kiralamada pahalanır [20] | Hazır muhafız gemilerimizle aynısı |
| Kazanç | O haritada %10 fazla ganimet, %10 az gülle; ada başına %1 pazar indirimi [17] | Aynı oranlarla başlanabilir |
| Risk | Kendi haritanda batarsan düşman fazladan savaş puanı alır [17] | Düşman fazladan 1 Kral Katili Sikkesi alır |
| Sınır | Lonca başına en çok 10 ada [17] | 15 denizimiz var, en çok 3 ada |
| Haber | Ada vurulunca bildirim gider [17] | Filodaki herkese uyarı ve adaya rota düğmesi |

Seafight'ta savaş için randevu yoktur: ada her an saldırıya açıktır. Heyecanı da buradan gelir.

### 4.2 Diğer oyuncular ve ana liman

Bu sorunu Seafight da yaşadı. Kuleler tarafsız gemileri de vuruyordu ve küçük oyuncular şikâyet etti. Nisan 2024'te kural değiştirildi [19]. Bizde baştan yeni hâli olmalı:

- **Kuleler yalnız düşmana ateş eder:** savaş ilan edilen filoya veya adaya, filo üyesine ya da dostuna saldırana.
- **Tarafsız ve filosuz gemi rahatça geçer.**
- **Ana limanın kulesi ve sahibi olmaz.** Filo Adası limandan 713 m uzakta, kule menzili 140 m civarı olur. Savaş limana ulaşmaz.

Filo Adası Endülüs ile Baharat arasındaki yolun kenarındadır. Bu bir artı: herkes sancağı ve savaşı görür, ama kendisi vurulmaz.

### 4.3 Bir ada savaşı nasıl geçer?

1. Başta kuleler Santorini'nin NPC ailesinindir. Rakip filo olmasa da ada alınabilir.
2. Filo adaya gelir ve kuleleri tek tek yıkar.
3. Son kule yıkılınca en çok hasar veren filonun sancağı çekilir. Sekiz kule Seviye 1'den ayağa kalkar.
4. Reis ve Subaylar hazinedeki altın ve inciyle kulelere seviye atlatır, yıkılanı yeniden kurar. Son vuruştan sonra 60 saniye inşaat yapılamaz.
5. Rakip saldırınca haber gelir ve tersaneden Filo Savunma Gemisi çıkar (Bölüm 4.4). Üyeler savunmaya koşar, kiralık filo çağırır, boşta kalan kuleyi tamir eder.

**Başlangıç sayıları** (30 İnci Toplu 3 gemi, savunma yok):

| Kule | Tepedeki top | Can | Bir kule | 8 kulenin hepsi |
|---|---|---|---|---|
| Sv. 1 | 1 | 8.000 | 1 dk | 8 dk |
| Sv. 2 | 2 | 12.000 | 1,5 dk | 12 dk |
| Sv. 3 | 2 | 17.000 | 2 dk | 17 dk |
| Sv. 4 | 3 | 23.000 | 3 dk | 23 dk |

Bu kâğıt üstünde bir hesap, oyunda denenmedi. Savunma gemisi süreyi uzatır, o da hesaba katılmadı.

![Tek tip kulenin beş seviyesi ve yıkılmış hâlleri](filo-kule/kule-seviyeleri.jpg)

- **Seviye atlama:** duvar aşağıdan yukarı örülür, hafif toz kalkar, kule yerine oturur. Yaklaşık 3 saniye sürer, ekranı kaplayan bir şey yoktur.
- **Yıkılma:** kule toz bulutu içinde çöker, yerinde o seviyenin enkazı kalır. Yeniden dikilene kadar öyle görünür.
- Geçişlerin oyun içi kaydı: [kule-seviye-atlama.mp4](filo-kule/kule-seviye-atlama.mp4). Ayrı seviye ve enkaz dosyaları: `docs/filo-kule/kuleler/`.

![Kuşatma sırasında yıkılmış kuleler](filo-kule/baskent-yikik-kuleler.jpg)

### 4.4 Tersane ve Filo Savunma Gemisi (senin fikrin)

Döngü: **üye bağış yapar → tersane büyür → ada saldırıya uğrayınca savunma gemisi çıkar.**

- Üyeler tersaneye bağış yapar. Kimin ne kadar verdiği filo panelinde görünür.
- Kuleye ilk isabetle birlikte adanın önünde ilk gemi belirir, sonrakiler belirli aralıklarla gelir.
- Gemi yalnız saldırana ateş eder, tarafsız gemiye dokunmaz.
- Saldırı kesilince gemiler adaya döner.
- Savunma gemisi batınca ganimet bırakmaz. Yoksa insanlar ada için değil, gemi avlamak için saldırır.

**Önerdiğim başlangıç sayıları** (denenmedi):

| Tersane | Yeni gemi aralığı | Aynı anda en çok |
|---|---|---|
| Sv. 1 | 5 dk | 1 gemi |
| Sv. 2 | 4 dk | 1 gemi |
| Sv. 3 | 4 dk | 2 gemi |
| Sv. 4 | 3 dk | 2 gemi |

Üst sınır şart: sınırsız gemi çıkarsa ada hiç alınamaz.

Tersane eşikleri: 150.000, 450.000 ve 1.000.000 puan (1 altın 1 puan, 1 inci 100 puan). Tersaneye yalnız adanın sahibi filo bağış yapabilir; hazineye her filo.

**Senin kararın gereken nokta:** Ada kaybedilince tersane adada kalıyor ve bir seviye düşüyor; oyuna böyle kondu, istersen değişir. Ada böylece daha değerli bir hedef olur ama yeni sahibi hazır bir kaleye konmaz.

### 4.5 Gece koruması olsun mu?

Az oyuncuyla başlıyoruz. Gece 04.00'te herkes uyurken ada kaybetmek insanı oyundan soğutur. İstersen 02.00–10.00 arası kuleler hasar almaz. Seafight'ın birebir aynısı istenirse bu kural konmaz.

### 4.6 Büyük Kervan

- Filo haftada iki kez Büyük Kervan kaldırır. En fazla 3 gemi yük taşır, diğerleri korur.
- Yol 2 veya 3 denizden geçer. Rakip filolar ve denizin NPC ailesi yolunu kesebilir.
- Kârın bir payı hazineye gider, hazine kule olur: **kervan → hazine → kule → ada → rakip.**

### 4.7 Filo hâlinde seyir (temel)

- Filo arkadaşları ve dost filolar birbirini vuramaz.
- Toplan işaretine basan gemi Reis'in arkasında sıraya girer, filo en yavaş geminin hızında gider.
- Kenardan geçerken "Filoyla geç" seçeneği çıkar.
- Av ödülünü yalnız yakındaki üyeler alır. Her ek gemi toplam ödülü %8 büyütür, en fazla %40. Kervan ve av dengesiyle birlikte hesaplanmalı.

## 5. Heyecan anları

| An | Oyuncu ne görür ve duyar? |
|---|---|
| **Saldırı haberi** | Boru sesi ve "Filo Adası Saldırı Altında" yazısı |
| **Kulenin yıkılması** | Taşlar dökülür, toz ve duman çıkar, o yönden ateş kesilir |
| **Son kule** | Eski sancak iner, yenisi açılır, adanın çanı çalar |
| **Haritanın değişmesi** | Büyük haritada denizin üstünde yeni filonun kısaltması görünür |
| **Ertesi gün** | Denizden geçen herkes sancağı görür |

Görev ödüllerinde ekranı kaplayan kutlamayı istememiştin. Bunlar denizde, oyunun içinde geçer.

## 6. Para harcama

İki ayrı konu var.

### Oyun altını nereye gider?

Kule dikmek, tamir etmek ve yükseltmek (altın ve inci), tersane bağışı, kiralık filo ve Kaçakçı Pazarı. Yıkılan kulenin parası geri gelmez, böylece altın ve inci ekonomiden çıkar.

### Gerçek para nasıl kazandırır?

Elimdeki tek sayısal veri 2013 tarihli bir geliştirici sunumundan [15]:

| Oyun | Loncasız | Loncalı |
|---|---|---|
| Dawn of the Dragons, satın alan oyuncu oranı | %3,2 | %23 |
| Tyrant, ödeme yapan oyuncu başına gelir | 36,59 $ | 91,60 $ |

Bu fark "lonca kurarsan herkes harcar" demek değil. Harcamaya hevesli oyuncu zaten loncaya giriyor olabilir. Yine de yön net: insanlar kendini tanıyan bir topluluğun önünde daha çok harcıyor.

**Satılabilir:**

| Ürün | Neden işe yarar? |
|---|---|
| Filo sancağı kumaşı ve işlemesi | Bir kişi alır, 10 kişi taşır. Limanda ve haritada görünür |
| Zafer selamı, boru sesi, top dumanı rengi | Savaştan sonra herkes görür |
| Filo ziyafeti | Alan kişi bütün filoya bir günlük havai fişek ve fener hediye eder, adı duyurulur. Mobile Strike ve Game of War'daki hediye sistemi [16], güç vermeyen hâliyle |
| Sezon bileti | İki aylık görünüm yolu |

**Satılmamalı:** hasar, can, savaşa giriş hakkı, savaşta yeniden doğma, hazine altını ve hazine incisi. Bunlar satılırsa ada savaşını en çok ödeyen kazanır. Ödeme açılmadan önce bu konu bir hukukçuya sorulmalı.

**Senin kararın gereken nokta:** Güçlü gemilerin çoğu 8.000–10.000 İnci. İnciyi gerçek parayla satarsak gücü de satmış oluruz. Seafight'ta güçlü kuleler inci ve taçla dikiliyor [17]. Bizde de kule artık altın ve inciyle güçlenecek. Bu yüzden inci satılırsa kule gücü de satılmış olur. Önerim, gerçek paranın yalnız görünüm alması ve hazineye yalnız oyunda kazanılan incinin girmesi.

## 7. Az oyuncuyla nasıl başlar?

Bütün adalar birden açılırsa hepsi boş kalır. İlk ada Santorini'de açılır. Her 3 düzenli filoya bir ada daha eklenir. Sahipsiz adayı denizin NPC ailesi tutar.

## 8. Yapım sırası

| Aşama | İçerik | Büyüklük |
|---|---|---|
| **0. Temel** | Filoda dost ateşi kapalı, vergi ve sefer payı hazineye gerçekten girer, sahte kuşatma ve karşılıksız altın kalkar, sikke açığı kapanır | Küçük |
| **1. Önizleme** | **Yapıldı.** Ateş eden, hasar alan ve yıkılan kule; ada, kıyı ve iç liman | Orta |
| **2. İlk ada** | **Yapıldı.** Santorini'de kuleler sunucuda çalışır, ada alınır ve sahibi değişir | Büyük |
| **3. Savunma** | **Yapıldı:** kule geliştirme, bağış, tersane, savunma gemisi, saldırı haberi. **Kaldı:** dost ve savaş ilişkisi, kiralık filo | Büyük |
| **4. Birlikte seyir** | Filo sırası, birlikte harita geçişi, Büyük Kervan | Büyük |
| **5. Dünya** | Yeni adalar, büyük haritada sahiplik | Orta |
| **6. Gelir** | Filo görünümleri | Hesap ve ödeme sisteminden sonra |

2. aşama eğlenceli çıkmazsa orada dururuz.

**Altyapı:** Hesap, hile koruması ve ücretli sunucuyu en sona bırakmıştın, bu plan onu değiştirmiyor. İlk aşamalar arkadaşlarla denenebilir. Gerçek oyunculara açarken filo, hazine ve ada sahipliği kalıcı veritabanında durmalı. Kalabalık savaş ücretsiz sunucuda hiç ölçülmedi.

## 9. Bilerek dışarıda bıraktıklarım

- **Filo Kasası, zincir ve Sancak Gemisi avı:** reddetmiştin. Kuleler sonradan eklenen Filo Hazinesi'ni kullanır.
- **Filo adasına bina kurma ve kale adaları:** "dursun" demiştin. Bu planda adada yalnız kule ve tersane var. Eski kale görselleri kullanılmadı, ada baştan çizildi, surla çevrili değil. Tersane seviyelerinin ayrı görüntüsü henüz çizilmedi. Diğer denizlerin adalarına bu gözle bakmadım.
- **10 kişiden büyük filo:** kararın geçerli, bütün sayılar 10'a göre.
- **Ek hasar bonusu:** günlük üye başına bonus aynen kalır, üstüne bir şey gelmez.

## 10. Eğlenceli olduğunu nasıl anlarız?

- Adasını kaybeden filoların kaçı 7 gün içinde geri saldırıyor? Bence en önemli ölçü bu.
- Saldırı haberine kaç üye geliyor?
- Oturumların kaçında en az 2 filo üyesi yan yana oynuyor?
- Aynı filo adayı kaç hafta tutuyor? Üç haftayı geçiyorsa kuleler fazla güçlüdür.

## 11. Bu raporun sınırları

- 1, 2, 4–8, 11, 12, 15 ve 16 numaralı kaynakların sayfası okundu. 13 ve 14'ün ilk bölümü okundu; ikisi de oyuncu kaynaklı ve eski, 14 kişisel görüş. 6'nın son bölümü yalnız özet olarak geldi. 9 ve 10'un yazısı ve bazı oyuncu yorumları okundu.
- 3 için yalnız arama özetini gördüm, sayfa açılmadı.
- Loncanın oyuncuyu oyunda tuttuğunu veya harcattığını **kesin kanıtlayan** bir araştırma bulamadım. Elimdeki veriler ilişki gösteriyor, sebep göstermiyor.
- Seafight kuralları resmî forumdan okundu (17–20). Yazılar 2017–2024 arası, bugünkü sayılar değişmiş olabilir.

## Kaynaklar

1. [Black Desert resmî rehberi: Blue Battlefield (Kasım 2026)](https://www.naeu.playblackdesert.com/en-us/Wiki?wikiNo=464)
2. [Throne and Liberty: Castle Siege Deep Dive](https://www.playthroneandliberty.com/en-us/news/articles/castle-siege-deep-dive)
3. [Throne and Liberty vergi taşıma haberi](https://inara.cz/morps/article/41469)
4. [World of Sea Battle B20, Temmuz 2026](https://www.worldofseabattle.com/en/news/d782d3df-17f1-4180-b67e-2f91d5ce460a)
5. [World of Sea Battle B13, Kasım 2024](https://www.worldofseabattle.com/en/news/3d2f9a62-1a8a-463f-aaa7-6041a4797ad2)
6. [Sea of Thieves Wiki: Guilds](https://seaofthieves.wiki.gg/wiki/Guilds)
7. [Sea of Thieves Wiki: Emissary](https://seaofthieves.wiki.gg/wiki/Emissary)
8. [Sea of Thieves Wiki: Broken Emissary Flags](https://seaofthieves.wiki.gg/wiki/Broken_Emissary_Flags)
9. [MeinMMO: New World savaşları küçük şirketleri dışlıyor, 2021](https://mein-mmo.de/en/the-new-world-endgame-pvp-has-a-problem-it-excludes-players-without-a-large-guild,731698)
10. [MeinMMO: New World'de toprak devretme, 2021](https://mein-mmo.de/en/players-in-new-world-are-now-pushing-territories-onto-each-other-instead-of-waging-war,737491)
11. [PC Gamer: New World ve paravan şirketler, 2022](https://www.pcgamer.com/uk/new-world-is-finally-cracking-down-on-shell-companies/)
12. [Albion Online 34. sezon rehberi](https://gamemarket.gg/news/albion-online/albion-online-season-34-guide-dates-changes-and-the-premium-requirement)
13. [DarkOrbit klan istasyonu, oyuncu rehberi](https://darkorbitguides.blogspot.com/search/label/clan%20battle%20stations)
14. [Naval Action oyuncu tartışması, 2017](https://steamcommunity.com/app/311310/discussions/1/1473095331494747967/)
15. [Kongregate: Pragmatic F2P Guild Design, GDC Europe 2013](https://www.slideshare.net/kongregate/building-games-for-the-long-term-pragmatic-f2p-guild-design-gdc-europe-2013)
16. [PocketGamer.biz: Mobile Strike gelir incelemesi](https://www.pocketgamer.biz/iap-inspector-mobile-strike/)
17. [Seafight resmî forumu: Guild Islands, 2018](https://board-en.seafight.com/threads/guild-islands.172089/) ve [Donanma Adaları ve Kuleler, 2019–2024](https://board-tr.seafight.com/threads/donanma-adalari-ve-kuleler.87481/)
18. [Seafight resmî forumu: Gilden und Gildeninseln, 2017](https://board-de.seafight.com/threads/gilden-und-gildeninseln.73318/)
19. [Seafight resmî forumu: Guild Towers and Fleets, Nisan 2024](https://board-en.seafight.com/threads/guild-towers-and-fleets-open-beta.184557/)
20. [Seafight resmî forumu: Mercenary Fleet, 2018](https://board-en.seafight.com/threads/mercenary-fleet.171665/)
