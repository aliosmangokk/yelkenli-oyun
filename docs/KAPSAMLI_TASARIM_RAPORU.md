# Pirates of Goktuga: Kapsamlı Tasarım Raporu

> 2026-12-13 · Hazırlayan: Claude. Bu bir **öneri raporudur**, hiçbir şey koda geçmedi. Her madde ayrı onay ister; görsel ve mekanik olanlar önce önizlemeyle gelir.
> Kaynaklar: referans oyunlar için web araştırması (kaynaklar en altta) + oyunun bugünkü kodu (`docs/GEMINI_OYUN_TANITIMI.md`).
> İşaretler: **[Kaynak]** araştırmada bulunan bilgi · **[Analiz]** benim çıkarımım · **[Mevcut]** oyunda bugün olan şey.

---

## İçindekiler
1. Tek cümlelik teşhis
2. Oyuncuyu yıllarca tutan 8 direk
3. Referans oyunlar: ne yaptılar, neden düştüler, bize ne alınır
4. Oyunda gördüğüm eksikler (koddan)
5. Öneriler
   - 5.1 Hikâye, sır ve keşif
   - 5.2 Anlamlı seçim ve kazanç-kayıp hesabı
   - 5.3 Hiç bitmeyen tamamlanma hissi
   - 5.4 Q / W / E / R aktif yetenekleri
   - 5.5 Filo sistemi
   - 5.6 Haftalık takvim ve dünya olayları
   - 5.7 Haritalar arası denge ve ekonomi
   - 5.8 Kimlik, statü, şöhret
   - 5.9 Yeni oyuncuyu koruma
   - 5.10 Teknik temel (her şeyden önce)
6. Kaçınılacak 8 hata
7. Yol haritası (fazlar)
8. Senin karar vermen gerekenler

---

## 1. Tek cümlelik teşhis

Oyunun **savaş motoru güçlü, ama oyuncuya "neden yarın da gireyim?" diye bir sebep vermiyor.** Toplar, güverteler, yetenekler derin; ama keşfedilecek sır, geri alınamaz seçim, haftalık randevu, kaybedilecek şey ve gösterilecek şöhret çok az. Uzun soluklu MMO'ları ayakta tutan şey savaş değil, **savaşın etrafındaki bu beş şeydir.** [Analiz]

---

## 2. Oyuncuyu yıllarca tutan 8 direk

Araştırdığım oyunların hepsinde aşağıdaki direklerden en az 4–5'i var. Bizde bugün 2–3'ü tam.

| # | Direk | Ne demek | Kimde güçlü | Bizde |
|---|---|---|---|---|
| 1 | **Kalıcı taraf ve ortak düşman** | Oyuncu bir tarafa ait; karşı taraf her zaman var | Knight Online (Karus / El Morad), DarkOrbit (3 firma), Metin2 (3 krallık) | Yok (aileler NPC, oyuncu taraf seçmiyor) |
| 2 | **Riskli geliştirme (kumar heyecanı)** | "Bu sefer tutacak mı?" anı | Metin2 demirci +9 | Yok (İnci Top geliştirme kesin) |
| 3 | **Nadir düşüş ve onu gösterme** | Herkesin görebildiği nadir eşya | Seafight, Metin2, DarkOrbit | Kısmen (yelken düşmesi var, gösterme zayıf) |
| 4 | **Takvimli randevu** | "Cuma akşamı savaş var" | KO (haftalık ulus savaşı, pazar kale kuşatması) | Kısmen (Map 2 gece yarısı) |
| 5 | **Grup / klan yükümlülüğü** | "Arkadaşlarım bekliyor" | KO kale, Metin2 Şeytan Kulesi, Silkroad kervan | Zayıf (filo yalnız +%1 hasar) |
| 6 | **Kaybedilecek bir şey** | Batmanın bedeli, taşınan değerin riski | Silkroad (ticaret kervanı), KO (ölünce puan kaybı) | Kısmen (güverte dayanıklılığı) |
| 7 | **Merak ve gizem** | Kilitli kapı, söylenti, gizli yer | Tüm iyi RPG'ler | Kısmen (kilitli harita) |
| 8 | **Hiç bitmeyen liste** | Bir görev bitince yenisi açılır; koleksiyon %92'de | Tüm MMO'lar | Kısmen (Elit Yelken kademeleri) |

### Psikoloji tarafı [Kaynak + Analiz]
- **Bitmemiş iş etkisi (Zeigarnik):** İnsan bitmemiş işi daha çok hatırlar. MMO'lar görev listesini hiç boşaltmaz: bir görev bitince hemen yenisi gelir. Bu etkinin bilimsel tekrarlarında sonuçlar karışık; yani tek başına yetmez, ama tasarım dünyasında yaygın kullanılır.
- **Başlanmış ilerleme etkisi:** Çubuk sıfırdan değil biraz dolu başlarsa insan daha çok çabalar. Örnek: Koleksiyon defteri açılırken ilk 2 kutucuk zaten dolu gelir.
- **Koleksiyon setleri:** 12 parçalık bir setin 11'ine sahip olmak, 0'ına sahip olmaktan çok daha motive edicidir. "%40–60'tan sonra bırakamazsın" eşiği bir danışman kuralıdır, kanıtlanmış değildir; kendi verimizle test etmeliyiz.
- **Ölçmeden bilemeyiz:** 1., 7. ve 30. gün dönüş oranlarını (D1 / D7 / D30) ölçmeye başlamalıyız. Her yeni sistemin işe yarayıp yaramadığını bu sayılar söyler.

---

## 3. Referans oyunlar

### 3.1 Seafight (Bigpoint, 2006)
**Ne yaptı:** [Kaynak] Bigpoint'in kitlelere ulaşan ilk oyunu oldu ve şirketi dünyanın büyük çevrim içi oyun firmalarından biri yaptı. Tarayıcıda, kurulumsuz, gerçek zamanlı korsan savaşı. Özel olaylar: üç farklı davranışı olan Kraken, büyükten küçüğe bölünen Golemler, "elit mühimmat"la vurulması gereken olay gemileri, en çok hasar verene puan veren sıralamalar. Loncalar özel lonca adalarına saldırıp savunabiliyordu.

**Türkiye'de neden bu kadar tuttu:** [Analiz] Kurulumsuz tarayıcı oyunu, internet kafe çağına birebir uydu. Kontrol basitti (tıkla, git, ateş et). Korsan teması herkesin anladığı bir fanteziydi. Klanlar mahalle ve okul arkadaşlığı üzerine kuruldu. Nadir mühimmat ve gemi, kafede herkesin gördüğü bir statüydü.

**Neden düştü:** [Kaynak] Yorumcular, fiyatların yıllar içinde artmasıyla yeni oyuncunun eskileri yakalayamadığını ve premium para (İnci) almadan ilerlemenin çok yavaş kaldığını, bunun güçlü bir "parayla kazan" ortamı yarattığını yazıyor. Flash'ın bitmesi de teknik olarak darbe vurdu. Hareketin yavaş, başlangıcın sıkıcı, keşfin boş olduğu eleştirilmiş.

**Bize alınacak:**
- Olay boss'larının **davranış çeşitliliği** (Kraken'in 3 türü): aynı boss her seferinde aynı olmasın.
- **Bölünen boss** (Golem): büyük → orta → küçük. Herkese bir parça vuracak hedef çıkar, kalabalık olaylarda yeni oyuncu da katkı verir.
- **Hasar sıralaması** olaylarda: "en çok hasarı veren" ödülü.
- **Ders:** Gücü satma. Bizim "İnci"miz oyun içinde kazanılmalı, asla gerçek parayla güç olarak satılmamalı.

### 3.2 Pirate Storm (Bigpoint, 2012)
**Ne yaptı:** [Kaynak] Seafight'tan daha modern görünen 3D korsan oyunu. Ama yorumlar orta-zayıf: "fena değil ama değmez", "iyi oynanış parçaları var ama çok çabuk tekrara düşüp sıkıyor", "eski usul canavar kasma ve zayıf yapım".

**Neden çabuk söndü:** [Analiz; kapanış sebebini resmi kaynakta bulamadım] Görselle çekti ama içerikle tutamadı: tekrarlayan kasma, hikâye yok, sosyal amaç zayıf. Üstüne Bigpoint'in para modeli ve Flash sonrası dönüşüm geldi. Yani **"güzel görünmek yetmez"** dersi. Bu ders bize birebir uyuyor: bizim de görselimiz güçlü, içerik döngümüz zayıf.

**Bize alınacak:** Gemi özelleştirme ve görsel kalite iyi bir kancadır, ama ilk 3 günden sonra oyuncuyu **görsel değil, hedef ve insanlar** tutar.

### 3.3 DarkOrbit (Bigpoint)
**Ne yaptı:** [Kaynak] Oyunun kalbi 3 firmalı (faction) PvP ve gemi donanımını sürekli geliştirme. Güvenli başlangıç bölgelerinden çıkınca kurallar gevşer, PvP sürekli bir tehdit olur. Geliştirici bazı oyuncuların 5.000 saatten fazla oynadığını söylüyor. Bot temizliği oyunu adil yaptı ama "parayla kazan" ünü rekabette çok belirgin.

**[Analiz] Asıl başarısı:** Oyuncu doğduğu an bir firmaya ait. Haritanın renginden düşmanı tanıyor. Galaksi Kapıları gibi sistemlerde **parça topla → kapıyı aç → içerdeki dalgaları geç** döngüsü güçlü bir tamamlanma hissi verir. Bizim "Kuzey Haritası parçaları" fikrimiz bunun tohumudur.

**Bize alınacak:** Taraf kimliği, güvenli bölgeden tehlikeli bölgeye kademeli geçiş, parça toplayıp kapı açma döngüsünün her haritada tekrarı.

### 3.4 Metin2
**Ne yaptı:** [Kaynak] Demirci her şehirde. Geliştirme başarısız olunca eşya yok oluyordu. Demirci "oyunun en nefret edilen NPC'si" olarak hatırlanıyor, ama başarılı bir +9 o kadar ödüllendiriciydi ki insanlar oyuna bağlandı. Grup halinde Şeytan Kulesi koşuları insanları bir araya getirdi. Lonca demircisi şansı artırıyor ama daha pahalıya geliyordu.

**[Analiz] Neden kasıldılar:** Her basışta kalp atışı. Ama asıl sihir, başarının **görünmesiydi**: "+9 kılıç" yalnız bir stat değil, unvandı. Metin taşları dünyada ortak bir hedef olarak doğuyordu.

**Bize alınacak:** Riskli geliştirme heyecanı, ama **eşyayı yok etmeden** (bugünün oyuncusu bunu affetmez). Detay 5.2'de.

### 3.5 Knight Online
**Ne yaptı:** [Kaynak] Karus / El Morad ulus seçimi, sunucu başına kalıcı. Haftalık ulus savaşı (kaynaklarda Cuma akşamı geçiyor). Pazar akşamı Delos Kalesi kuşatması: kaleyi alıp tutan klan, bir sonraki kuşatmaya kadar Moradon ve Delos'taki vergi oranını belirler. Karşı ulustan oyuncu öldürmek Ulus Puanı kazandırır, ölmek kaybettirir.

**[Analiz] Neden kasıldılar:** (1) Seçim kalıcı → kimlik. (2) Haftalık randevu → alışkanlık. (3) Kalenin somut bir ödülü var (vergi) → klanın savaşmak için sebebi var. (4) Ölünce puan kaybı → her çatışma gergin.

**Bize alınacak:** Haftalık takvim, kale/liman kontrolü, ölünce kaybedilen şöhret puanı. **Dikkat:** Bizim oyuncu sayımız az; taraflara bölmek nüfusu ikiye böler. Çözüm 5.2'de.

### 3.6 Silkroad Online
**Ne yaptı:** [Kaynak] Tüccar / Avcı / Hırsız üçgeni. Tüccar ticaret koşusuyla XP kazanır, hırsız tüccarı ve avcıyı öldürerek seviye atlar ve düşen malı karaborsada satar, avcı kervana eskortluk eder. Loncalar kervanları, beklenen tehdide göre eskort büyüklüğü ve rota seçerek organize eder. Bir yorumcu ticaret koşusunu oyunun en iyi özelliği sayıyor: "Biri kâr edecek, biri bedelini ödeyecek." **Ama:** Geliştirici sonradan üçgenin oyunda "atıl" kaldığını kabul etti, tüccar oranını düşürdü ve koşu yapmadan ticareti mümkün kıldı.

**Bize alınacak:** **Taşınan değerin riski** = PvP'ye anlam verir. Korsan teması için biçilmiş kaftan: hazine taşıma, kervan basma. **Ders:** Her rol kendi başına keyifli ve kârlı olmalı; yoksa rol ölür.

### 3.7 Windward / Windward Horizon
**Ne yaptı:** [Kaynak] Her seferinde farklı, rastgele üretilen büyük dünya. Bir topluluğa görev yaptıkça itibar kazanırsın, ama bu başka toplulukları kızdırabilir: seninle konuşmayı reddedebilir ya da görür görmez saldırabilirler. Yüksek itibar unvan ve stat bonusu açar. İtibar büyüdükçe dost yapay zekâ gemileri seni takip edip yardım edebilir. Limanlarda mallar farklıdır; ucuz al pahalı sat. Steam'de "Çok Olumlu".

**Bize alınacak:**
- **İki yönlü aile itibarı:** Birine yardım = ötekine düşmanlık. Bizdeki "Aile Düşmanlığı" bunun yarısı; diğer yarısını eklemek ucuz ve çok güçlü.
- **Seni takip eden NPC eşlikçi:** Yüksek itibarda bir aile gemisi sana bir süre eşlik eder.
- **Biyom çeşitliliği:** Tropik → buzul → … Bizim dünya turu planımız zaten bu.

---

## 4. Oyunda gördüğüm eksikler (koddan)

| # | Eksik | Neden önemli |
|---|---|---|
| 1 | **Gerçek hesap ve veritabanı yok** (ilerleme tarayıcıda) | Tarayıcı temizlenince 6 aylık emek gider. 5 yıllık oyun bunun üstüne kurulamaz. Hile de kolaylaşır. **1 numaralı öncelik.** |
| 2 | **Map 1'de boss yok** (kodda sayaç var, tanım yok) | İlk haritada "büyük an" eksik. Oyuncuların çoğu en uzun burada kalıyor. |
| 3 | Görevler "X tane batır" sayacı | Keşif, seçim, sır yok |
| 4 | Oyuncu hiçbir tarafa ait değil | Kimlik ve ortak düşman yok |
| 5 | İnci Top geliştirme kesin sonuçlu | Heyecan anı yok |
| 6 | Batmanın tek bedeli güverte dayanıklılığı | Taşınan değer riski yok, PvP'nin ekonomik anlamı az |
| 7 | Filo = +%1 hasar | Bir arada olmak için sebep yok |
| 8 | Haftalık randevu yok (yalnız Map 2 gece yarısı) | Alışkanlık oluşmuyor |
| 9 | Q / W / E boş; zıpkın kodu var ama bardan kalktı | Savaşta oyuncunun "beceri anı" az (SPACE + kalkan + mayın) |
| 10 | Haritalar arası malzeme bağı yok | Yeni harita açılınca eski harita değersizleşir |
| 11 | Şöhret görünmüyor (unvan var, gösterim zayıf) | Statü motivasyonu boşa gidiyor |
| 12 | Yeni oyuncuyu PvP'de koruyan bir sistem yok (8 sn doğuş koruması dışında) | Yeni oyuncu ezilirse geri gelmez |
| 13 | Ölçüm yok (D1 / D7 / D30) | Neyin işe yaradığını bilemiyoruz |

---

## 5. Öneriler

Her öneride: **ne** · **neden** · **bugünkü hangi sisteme bağlanır** · **risk**. Saçma ya da oyunun kimliğini bozan fikirleri eledim. Reddettiğin şeyleri (Filo Kasası, balıkçılık, rüzgâr, zincir güllesi) geri getirmedim.

### 5.1 Hikâye, sır ve keşif

**A) Kayıp Seyir Defteri: oyuncunun kendi hikâyesi** ★ Çekirdek öneri
- **Ne:** Oyuncu oyuna hafızasını kaybetmiş bir kaptan olarak başlar ("Unutulmuşların Adası" adı burada anlam kazanır). Defterinin sayfaları dünyaya dağılmış. Sayfalar sancak gemilerinden, boss'lardan, gizli noktalardan ve görev zincirlerinden düşer. Her sayfa geçmişinden bir parça açar ve bir sonraki ipucunu verir.
- **Neden:** "Bir sırra ortak olma" ve "merak" direği. Her haritada kişisel bir soru açılır.
- **Bağ:** Kuzey Haritası parçaları zaten aynı mantıkla çalışıyor (sancak gemisi → parça). Magnus'un karşılama sözü ("Bir şeylerini mi kaybettin ki buraya geri döndün?") bu hikâyenin ilk cümlesi olur.
- **Risk:** Düşük. Çoğu metin ve küçük arayüz işi.

**B) Taç Parçaları: haritaları bağlayan ana gizem**
- Batık İmparatorluğun tacı denizin derinindeki bir şeyi mühürlüyordu. Taç kırıldı, parçaları medeniyetlere kaçırıldı (Demir Taç, Buz Tacı, …). **Her harita = bir parça.**
- İkilem: Parçaları topladıkça güçlenirsin, ama mühür zayıflar ve deniz uyanır. Sunucuda toplanan parça sayısı arttıkça olaylar sertleşir (kraken, fırtına, hayalet filo daha sık).
- Rodrigo'nun güneş usturlabı takıntısı ilk ipucu olur: Rodrigo dost mu, parçaların peşindeki rakip mi? Bu soru Map 1 boyunca açık kalır.

**C) Gizli keşif noktaları ve "sunucu ilki"**
- Her haritada 5–10 gizli nokta: adanın arkasında bir batık, köprünün altında bir mağara ağzı, gece görünen bir fener ışığı. Yaklaşınca küçük bir sinematik metin + defter sayfası + koleksiyon kutucuğu.
- Bir noktayı **sunucuda ilk bulan** kaptanın adı limandaki "Kâşifler Tablosu"na kalıcı yazılır.
- **Bağ:** Map 1'deki köprü altı geçitleri (`gecitler`) ve rasathaneler doğal saklanma yerleri.
- **Risk:** Düşük. Her harita paketine (`mapN.json`) "gizli noktalar" alanı eklenir. Bu, şablon ilkesine uyuyor.

**D) Topluluk bulmacası (yılda 1–2 kez)**
- Haritalara dağılmış ipuçları (şişedeki mektup, yıldız haritası, rasathanedeki semboller) birlikte çözülünce sunucu çapında bir kapı açılır. Örnek: Altın Güneş Rasathanesi'nde 4 sembol, 4 farklı adadaki işaretlerle eşleşince "Güneş Tutulması" olayı başlar.
- **Neden:** Topluluğu konuşturur ("Rasathanedeki sembolü çözen var mı?"). Uzun ömürlü oyunların efsaneleri böyle doğar.

**E) Görevleri hikâye anına çevirmek**
- Bugünkü sayaçlar kalsın, ama her zincirin ortasına bir **olay** ve sonuna bir **seçim** konsun. Örnek (Map 1, 3. görev): Sandıkları topla → sandıkların birinde Kara Lotus'un mührü çıkar → Rodrigo "Bunu kimseye gösterme" der → seçim: Rodrigo'ya ver / Lotus'a geri sat (5.2 C ile bağlanır).
- **Risk:** Orta. Metin ve mantık yükü, ama motor değişmez.

### 5.2 Anlamlı seçim ve kazanç-kayıp hesabı

**A) Ahit seçimi: kalıcı taraf** ★ Çekirdek öneri
- **Ne:** Map 1 sonunda (ilk Taç ipucu bulununca) oyuncu iki ahitten birine yemin eder. Taç hikâyesine bağlı öneri:
  - **Demir Taç Muhafızları:** Tacı birleştirip imparatorluğu geri kurmak isteyenler. Düzen, zırh, savunma kimliği.
  - **Kızıl Kanun:** "Bu sularda kral olmayacak." Tacı parçalamak isteyen özgür korsanlar. Bugünkü **Kral Katili** kimliği buraya birebir oturuyor.
- **Ne değişir:** Ahit sancağı ve rengi, ahit görevleri, ahit dükkânında farklı kozmetik ve yelken, haftalık ahit savaşı (5.6).
- **Kayıp hesabı:** Ahit değiştirilebilir ama bedeli var: biriken ahit şöhreti sıfırlanır, 14 gün beklenir, ahite özel eşyalar kilitlenir. "Öbür taraf nasıldı?" merakı kalır, ama geçmek ucuz olmaz.
- **Az oyuncu sorunu:** Ahitler **her zaman** birbirine düşman olmaz. Normal zamanda bugünkü serbest PvP sürer; ahit savaşı yalnız takvimli olaylarda ve belirli bölgelerde açılır. Nüfus ikiye bölünmez, kimlik yine oluşur. Başta **2 ahit** yeterli; üçüncüsü (tacı denize geri vermek isteyen "Derinlerin Ahdi") oyuncu sayısı artınca eklenir.
- **Risk:** Orta-yüksek. Büyük sistem, önizlemeyle aşama aşama.

**B) İki yönlü aile itibarı (Windward'dan)**
- **Ne:** Bugünkü tek yönlü "Aile Düşmanlığı" iki yönlü olur. Lotus gemisi batırmak Kızılbaşlarla itibarını artırır, Lotus'la düşürür (ve tersi).
- **Kazanç:** Yüksek itibarda o ailenin limanına girebilirsin (küçük bir yan liman), aile tüccarı indirim yapar, aileye özel yelken veya boya satın alınır, bir aile gemisi bir süre sana eşlik eder.
- **Kayıp:** Dost olduğun aile seni yaymaz, ama düşman aile alarm kademesini sana karşı daha hızlı yükseltir; onun sancak gemisine (yani Kuzey Haritası parçasına) ulaşmak zorlaşır.
- **Bağ:** `aileDusmanlikBilgi`, alarm kademesi, aile dayanışması zaten kodda. Mevcut sistemin genişlemesi.
- **Risk:** Düşük-orta. **Oyuna en ucuz yoldan "seçim" katan öneri bu.**

**C) Riskli geliştirme: "Cesur Döküm" (Metin2 hissi, eşya yok olmadan)**
- **Ne:** Demircide İnci Top geliştirirken iki seçenek:
  - **Güvenli Döküm:** Tablodaki fiyat, %100 başarı (bugünkü sistem).
  - **Cesur Döküm:** Yarı fiyat, %60 başarı. Başarısız olursa top **yok olmaz, seviye düşmez**; yalnız harcanan İnci gider. Başarılı olursa küçük ihtimalle (%5) topa ek bir nadir özellik gelir.
- **Neden:** Her basışta kalp atışı, ama oyuncu ağlamaz. Hesap yapar: "Sabırlı mıyım, şanslı mıyım?"
- **Bağ:** `INCI_TOP_GELISIM_TABLO`, `TOP_OZELLIKLER`.
- **Risk:** Düşük. Oranlar 20 numaralı pakete göre dengelenir.

**D) Taşınan hazine: batmanın ekonomik anlamı (Silkroad'dan)** ★
- **Ne:** Boss, sancak gemisi ve olay sandıkları ödülün bir kısmını hemen vermez: **"Ambarda Hazine"** olarak gemiye yükler. Limana getirince bozdurulur. Bu sürede gemide altın bir parıltı ve haritada işaret görünür. Batarsan hazinenin yarısı denize sandık olarak düşer, onu kim alırsa onundur.
- **Kazanç-kayıp:** "Hemen limana mı döneyim, yoksa bir sandık daha mı alayım?" Klasik korsan ikilemi. PvP'ye ekonomik sebep verir. Avcı oyuncular hazine taşıyanları kollar, filolar eskort yapar.
- **Yeni oyuncu koruması:** Seviye 10 altı oyuncuların hazinesi yalnız NPC'ye düşer (5.9).
- **Risk:** Orta. PvP dengesini değiştirir; önce bir haritada denenir.

**E) Mühür seçiminin derinleşmesi**
- Bugün aynı anda 1 mühür açık; bu güzel bir seçim. Bunu güçlendirmek için: mühür değişimi limanda yapılır ve 1 saat "uyum süresi" ister. Böylece savaş ortasında mühür değiştirilemez, seçim gerçek bir seçim olur.
- **Risk:** Düşük.

### 5.3 Hiç bitmeyen tamamlanma hissi

**A) Kaptanın Koleksiyon Defteri** ★
- **Ne:** Tek bir defter, harita başına bir bölüm. İçinde: aile sancak gemileri, boss'lar, yelkenler (Elit Yelken kademeleri dahil), gemiler, nadir top özellikleri, gizli noktalar, defter sayfaları. Her bölümde **"11 / 14"** gibi büyük bir sayaç ve gümüş-altın-efsane kademeleri.
- **Ödül:** Bölüm tamamlanınca **unvan + kozmetik** (sancak deseni, gövde süsü) ve en fazla **+%1'lik küçük bir stat**. Güç değil, statü ödülü; böylece zorunlu olmaz ama bırakılmaz.
- **Başlanmış ilerleme:** Defter ilk açıldığında kaptanın zaten sahip olduğu 2–3 şey dolu gelir.
- **Bağ:** Elit Yelken kademeleri (`elitYelkenTamMi`), `TOP_OZELLIKLER`, aile kademeleri.
- **Risk:** Düşük. Çoğu mevcut veriden okunur.

**B) Her haritada "parça → kapı" döngüsü**
- Map 1'deki "2 Kuzey Haritası parçası → Buz Geçidi" kalıbı her haritada tekrar eder ve büyür: harita parçası → geçit; Taç ipucu → ana hikâye; boss parçası → haritaya özel yelken. Oyuncunun her an **yarım kalmış bir set**i olur.

**C) Haftalık Korsan Kanunu sayfası**
- Her hafta 7 küçük madde (bir sancak gemisi batır, tipide 2 gemi batır, bir hazine taşı…). Hepsini bitirene haftalık bir **Kanun Sandığı**. Günlük 3 küçük iş + haftalık 1 büyük iş.
- **Risk:** Düşük. Bugünkü görev altyapısı (`tersane.js` görev kabulü) kullanılır.

**D) Rütbe yolunun görünür olması**
- Seviye ekranında bir sonraki rütbede ne açılacağı gösterilir ("Korsan Beyi: 2. özellik yuvası açılır"). Bugün rütbe yalnız bir isim; her rütbe küçük bir şey açarsa "bir seviye daha" isteği artar.

### 5.4 Q / W / E / R aktif yetenekleri

**Bugün:** SPACE ateş, 1 kalkan, 2 mayın, R tamir. Q, W, E boş.
**İlke:** Toplar zaten otomatik salvo atıyor. Q, W, E savaşta **zamanlama ve konum becerisi** katmalı, ham hasar değil. Her tuş bir yetenek dalına bağlı olsun; böylece yetenek ağacı ve mühürle anlam kazansın. 3 yuvaya 8 seçenekten 3'ü takılsın: oyuncunun kendi "build"i, yani bir seçim daha.

| Yetenek | Ne yapar | Dal bağı | Neden iyi |
|---|---|---|---|
| **Ateş Güllesi Salvosu** | Sonraki salvo hedefi 4 sn yakar (hasar zamanla işler) | I · Kızıl Barut | Yanma kodda zaten var |
| **Kartal Gözü** | Sonraki salvo +%20 menzil, kritik şansı +10 | I · Kızıl Barut | Uzaktan bitirme anı |
| **Tam Yelken** | 2.5 sn +%40 hız, sonra 2 sn yavaşlama | II · Kara Lotus | Kaçış ve kovalamaca. Rüzgâr sistemi değil, kısa bir atılma. |
| **Duman Perdesi** | Gemini dumana sarar: 3 sn boyunca seni kilitlemiş herkesin kilidi düşer | II · Kara Lotus | PvP'de karşı oyun |
| **Pruva Mahmuzu** | Önündeki gemiye çarpışma hasarı ×2, sen yarısını alırsın | III · Demir Taç | Çarpışma kodda var; cesaret ödüllendirilir |
| **Demir Siper** | 4 sn boyunca bordadan gelen hasar −%25, hızın −%30 | III · Demir Taç | Kalkandan farklı: uzun ama zayıf |
| **Zıpkın Atışı** | Bugünkü zıpkın sistemi geri gelir | IV · Kurukafa | Kod hazır, yalnız bara dönüyor |
| **Fener Fişeği** | 8 sn boyunca çevreyi aydınlatır: tipide görüş açar, sisteki pusucuyu (II-5) gösterir | IV · Kurukafa | Map 2 tipisiyle doğal uyum |

- **R tuşu için iki seçenek:**
  - **Seçenek 1 (önerim):** R tamir olarak kalır (onaylanmış alt bar bozulmaz). Q / W / E yeni olur.
  - **Seçenek 2:** R mühür yeteneği (ultimate) olur, tamir başka bir tuşa geçer. Daha güçlü bir his, ama alt barı değiştirir.
- **Risk:** Orta. Alt bar ve savaş hissi değişir. Önce önizleme sahnesinde 3 yetenekle denenir, hasar sayıları 20 numaralı paket kurallarıyla dengelenir.

### 5.5 Filo sistemi (10 kişi sınırı korunarak, kasa olmadan)

Bugün filo yalnız +%1 hasar. Küçük filo aslında avantaj: herkes birbirini tanır. Ona **hedef, tarih ve rütbe** verelim.

**A) Filo Seviyesi ve Filo Sancağı**
- Üyelerin batırdığı her NPC ve oyuncu filoya ortak XP verir. Filo seviye atladıkça: sancak deseni, filo yelkeni deseni, isim plakası çerçevesi açılır. Güç değil, görünüş ve gurur.

**B) Filo Kalesi: haftalık kuşatma (KO'dan)** ★
- Her haritada 1–2 küçük ada (Map 1'deki küçük kayalık adalar gibi) **filo kalesi** olur. Haftada bir (örneğin Pazar 21:00) 30 dakikalık kuşatma. Kaleyi en çok puanla bitiren filo bir hafta tutar.
- **Ödül (kasasız):** Kalede filonun sancağı ve kısaltması dalgalanır, herkes görür. O hafta o haritada üyelere küçük bir altın ve XP kazancı (+%5). Kale önündeki deniz o filonun "suyu" sayılır ve isimleri haritada yazar.
- **Neden:** Filoya haftalık bir randevu ve somut, görünür bir ödül verir. Para birikimi yok, yani reddettiğin kasa mantığına girmiyor.

**C) Filo görevleri**
- Haftalık ortak hedef: "Bu hafta filo olarak 150 Kızılbaş gemisi batır" → tüm üyelere sandık. Az oynayan üye de katkı verir.

**D) Filo rütbeleri**
- Sancak Reisi, Kaptan, Topçubaşı, Gözcü, Miço. Kimin davet edip kimin atabileceği, kimin sancak rengini değiştirebileceği rütbeye bağlı.

**E) Filo Defteri (tarih)**
- "Kara Kanlı Sancakbeyi'ni sunucuda ilk batıran filo", "3 hafta üst üste Kale sahibi". Filonun tarihi kalıcı yazılır. 5 yıl sonra "biz o filoyduk" denilen şey budur.

**F) Filo savaş ilanı**
- Bir filo diğerine 24 saat önceden savaş ilan eder. Savaş süresince aralarındaki batırmalar ekstra puan sayar ve sonuç Filo Defteri'ne yazılır. Kabul zorunlu değil, reddetmek de deftere yazılır ("geri çekildi").

### 5.6 Haftalık takvim ve dünya olayları

**Takvim önerisi (TSİ):**
| Gün | Olay | Kim için |
|---|---|---|
| Her gece 00:00 | Map 2 Donmuş Filo (mevcut) | Map 2 |
| Salı ve Perşembe 21:00 | **Kara Gelgit:** Lotus ve Kızılbaş arasında büyük aile savaşı; oyuncu taraf tutar, itibar kazanır | Map 1, herkes |
| Cuma 21:00 | **Ahit Savaşı** (ahitler gelince) | Seviye 10+ |
| Pazar 21:00 | **Filo Kalesi Kuşatması** | Filolar |
| Rastgele, haftada 1–2 | **Hazine Filosu:** Ağır yüklü bir imparatorluk kalyonu haritayı boydan boya geçer; batıran "Ambarda Hazine" kazanır (5.2 D) | Herkes |

**Map 1 boss'u (eksik)**
- **Güneş Tutulması:** Bugünkü 25 batırma sayacı dolunca gökyüzü kararır, Altın Güneş Rasathanesi'nden lanetli bir Aztek savaş kadırgası çıkar. Seafight'taki gibi **3 davranış türü** olsun (koruyucu çağıran, mayın döşeyen, kaçıp adalar arasından ateş eden), her seferinde rastgele biri.
- **Ödül:** Hazine (ambara), nadir yelken şansı, Taç ipucu sayfası.

**Sezonlar (3 ayda bir: "Gelgit")**
- Her sezonun bir hikâye bölümü, bir sezon boss'u ve sonunda sunucu çapında bir finali olur. Finalin sonucu dünyayı kalıcı değiştirir. Örnek: Kızıl Kanun kazanırsa bir sonraki sezon Map 1 limanında kırmızı sancaklar asılır ve Kızıl Kanun tüccarı gelir.
- Sezon sıralaması (PvP, kale, koleksiyon) sezon sonunda kalıcı rozete dönüşür.

### 5.7 Haritalar arası denge ve ekonomi

**Sorun:** Ödüller harita harita büyürse herkes son haritaya kaçar, ilk haritalar boşalır.

**A) Harita malzemeleri (çözümün kalbi)** ★
- Her harita kendine özgü bir malzeme düşürür: Map 1 **Obsidyen** ve **Lotus İpeği**, Map 2 **Buzul Demiri**, Map 3 … Üst seviye geliştirmeler **önceki haritaların malzemelerini de ister**. Örnek: İnci Top 6–10. seviye = İnci + Obsidyen + Buzul Demiri. Elit Yelken üst seviyeleri = Lotus İpeği.
- Sonuç: Map 2 oyuncusu da Map 1'e dönmek zorunda kalır. Yeni oyuncu eski haritada usta oyuncuyla karşılaşır, haritalar canlı kalır.

**B) Harita ustalığı**
- Her haritanın kendi ustalık seviyesi (o haritada batırılan gemi, bitirilen olay). Ustalık unvan, haritaya özel boya ve o haritada küçük bir altın kazancı verir.

**C) Ekonomi musluk ve lavabo dengesi**
- **Musluklar:** NPC, görev, boss, hazine.
- **Lavabolar:** Gülle ve barut, güverte yıpranması, geliştirme, Cesur Döküm, ahit değişimi, filo kurma.
- Yeni her musluğa bir lavabo eşlik etmeli; yoksa altın enflasyona girer.
- Oyuncular arası pazar **şimdilik yok**. Hesap sistemi ve hile koruması oturmadan açılırsa gerçek parayla altın satışı (RMT) ve hile patlar. Sonraki fazda açık artırma evi düşünülür.

**D) Para kazanma ilkesi (oyunun ömrü için kritik)**
- **Asla satılmayacak:** Hasar, can, İnci Top seviyesi, güverte, şans artışı.
- **Satılabilecek:** Gövde boyası, yelken deseni, sancak, isim plakası çerçevesi, ek kayıt yuvası, sezon kozmetik yolu.
- Seafight ve DarkOrbit'i düşüren asıl şey "parayla kazan" ünüydü. Bizim en büyük rekabet avantajımız **"adil korsan oyunu"** olmak.

### 5.8 Kimlik, statü, şöhret

**A) Ödül Posteri** ★ (korsan teması için mükemmel)
- Batmadan art arda oyuncu batıran kaptanın başına sistem ödül koyar. Limanda **"ARANIYOR"** posteri asılır: portre, gemi, ödül miktarı. Onu batıran ödülü ve Kral Katili Sikkesi'ni alır.
- **Bağ:** Kral Katili seri sistemi (`kralKatiliPuan`) zaten var; poster bunun görünür hâli.
- **Ek faydası:** Yeni oyuncuları ezen oyuncu kendiliğinden hedef olur (5.9).

**B) Limanda Efsaneler Duvarı**
- Haftanın en çok batıran kaptanı, kale sahibi filo, sunucu ilkleri, en uzun seri. Liman Merkezi'nde tıklanabilir bir duvar.

**C) Gemide görünen başarılar**
- Buz Tacı rozeti gibi: boss ve unvanlardan kazanılan küçük sancak süsleri, pruva feneri, gövde şeridi. Uzaktan görünen başarı Metin2'deki "+9 kılıç" etkisidir.

**D) Korsan Namı unvanlarının görünmesi**
- Nam unvanı isim plakasında küçük yazıyla. "Lotus Avcısı", "Tipi Kurdu", "Kâşif".

### 5.9 Yeni oyuncuyu koruma

- **Yeni Kaptan Sancağı:** Seviye 10'a kadar (ya da ilk 5 saat) beyaz sancak. Saldırırsan sancağı kaybedersin. Kendinden 5+ seviye büyük oyuncunun saldırısı ödül vermez ve Ödül Posteri puanını artırır.
- **Yeni oyuncunun hazinesi** yalnız NPC'ye düşer.
- **Eğitimden sonraki ilk 3 gün** "Rodrigo'nun Çırağı" görev zinciri: oyuncu yalnız kalmaz, her gün bir hedef olur (D1 → D3 dönüşü için).
- **Ders (Silkroad, Seafight):** Yeni oyuncu ilk haftada ezilir ya da eskiye yetişemeyeceğini hissederse geri gelmez.

### 5.10 Teknik temel (her şeyden önce)

1. **Hesap sistemi + gerçek veritabanı** (Render'da yönetilen PostgreSQL gibi). Kaptan ilerlemesi, filolar, koleksiyon, ahit hepsi sunucuda. Tarayıcıdaki kayıt ilk girişte hesaba taşınır.
2. **Sunucu doğrulaması:** Altın, İnci ve eşyalar yalnız sunucuda değişir (bugün savaş sunucu yetkili; ekonomi de öyle olmalı).
3. **Ölçüm:** D1 / D7 / D30, oturum süresi, oyuncuların hangi görevde bıraktığı. Basit bir sunucu kaydı yeter.
4. **Zamanlanmış olay altyapısı:** Haftalık takvim için tek bir saat ve olay planlayıcı (Map 2'deki TSİ saat kodu genelleştirilir).

> Bu dört madde olmadan sezonlar, ahitler ve filo kaleleri ya kaybolur ya hile ile bozulur. **Faz 0 budur.**

---

## 6. Kaçınılacak 8 hata

1. **Gücü satmak** (Seafight, DarkOrbit eleştirisi).
2. **Eşyayı yok eden geliştirme** (Metin2 sevildi ama bugün affedilmez).
3. **İçerik kuraklığı:** Görsel güzel ama yapacak şey tekrar (Pirate Storm).
4. **Ölü rol:** Bir yol kârsızsa kimse seçmez (Silkroad tüccarı). Her ahit, her mühür, her Q/W/E seçimi kendi başına değerli olmalı.
5. **Yeni oyuncuyu ezen PvP.**
6. **Az oyuncuyu fazla bölmek:** 3 ahit, 5 harita, 10 olay aynı anda açılırsa deniz boş görünür. Önce az ve dolu.
7. **Enflasyon:** Lavabosuz musluk.
8. **Hikâyeyi duvara yazmak:** Uzun metin okunmaz. Hikâye olayla, sırla ve seçimle anlatılır; metin kısa olur.

---

## 7. Yol haritası (öneri)

| Faz | İçerik | Neden bu sırada |
|---|---|---|
| **0 · Temel** | Hesap + veritabanı, ekonomi sunucuda, ölçüm, olay planlayıcı | Her şey bunun üstüne kurulur |
| **1 · Hızlı kazançlar** | İki yönlü aile itibarı · Cesur Döküm · Koleksiyon Defteri · Map 1 boss'u (Güneş Tutulması) · Yeni Kaptan Sancağı · Haftalık Korsan Kanunu | Mevcut sistemlerin genişlemesi; az risk, çok etki |
| **2 · Savaş ve sosyal** | Q / W / E aktif yetenekleri · Filo Seviyesi, rütbeleri, Defteri · Filo Kalesi kuşatması · Ödül Posteri · Kara Gelgit olayı | Savaş hissi ve haftalık randevu |
| **3 · Hikâye** | Kayıp Seyir Defteri · Taç Parçaları ana gizemi · gizli keşif noktaları · görevlerde olay ve seçim · Ambarda Hazine | Uzun soluklu merak |
| **4 · Kimlik ve dünya** | Ahit seçimi ve Ahit Savaşı · harita malzemeleri · Map 3 · ilk sezon ("1. Gelgit") · topluluk bulmacası | Kalıcı taraf ve sezon döngüsü |
| **5 · Sürekli** | Her yıl yeni medeniyet haritası (yeni Taç parçası) · her 3 ayda sezon · yılda 1–2 topluluk bulmacası | 5–10 yıllık ritim |

---

## 8. Senin karar vermen gerekenler

1. **Ahit fikri:** 2 ahit (Demir Taç Muhafızları / Kızıl Kanun) uygun mu, isimler ve kimlikler oturuyor mu?
2. **Taç Parçaları ana gizemi** ve **Kayıp Seyir Defteri** (hafızasını kaybetmiş kaptan) omurga olarak kabul mü?
3. **Q / W / E:** 8 yetenekten hangileri? R tamir mi kalsın (Seçenek 1), mühür mü olsun (Seçenek 2)?
4. **Ambarda Hazine:** Batınca hazinenin yarısının denize düşmesi fazla sert mi?
5. **Cesur Döküm** oranları: %60 başarı, yarı fiyat uygun mu?
6. **Filo Kalesi** ödülü (+%5 altın/XP, görünen sancak) yeterli mi?
7. **Faz 0** (hesap + veritabanı) ilk iş olarak başlasın mı?

---

## Kaynaklar
- Seafight: [f2p.com – Good & Bad](https://www.f2p.com/?p=43046) · [Bigpoint](https://bigpoint.net/?p=317) · [MMO Reviews – Good and Bad](https://www.mmoreviews.com/?p=56448) · [MMO Reviews – How Free-to-Play](https://mmoreviews.com/?p=56372) · [MMO Reviews – Review](https://mmoreviews.com/?p=56305) · [f2p.com – First Impressions](https://www.f2p.com/?p=42876) · [Seafight forum – Seaside Squad](https://board-en.seafight.com/threads/seaside-squad.183768) · [Seafight forum – Battle of the Titans](https://board-en.seafight.com/threads/the-battle-of-the-titans.76555/) · [browsergames.de – Cassiopeia](https://www.browsergames.de/seafight/die-mutter-der-ungeheuer-terrorisiert-die-meere) · [MMOGames – Earth Serpent](https://www.mmogames.com/articles/news/spring-event-in-seafight-battle-the-earth-serpent-invasion) · [MMOHuts – Seafight](https://mmohuts.com/game/seafight/)
- Pirate Storm: [Gamezebo](https://www.gamezebo.com/reviews/pirate-storm-review/) · [MMOGames](https://www.mmogames.com/articles/archives/browser-mmo-pirate-storm-review) · [MMO Reviews](https://www.mmoreviews.com/?p=38674) · [f2p.com](https://www.f2p.com/?p=50424) · [AOL – lansman](https://www.aol.com/news/2012-02-14-bigpoint-goes-live-with-pirate-storm.html)
- DarkOrbit: [MMOHuts](https://mmohuts.com/review/darkorbit) · [f2p.com](https://www.f2p.com/?p=39960) · [Bigpoint](https://bigpoint.net/?p=304) · [Massively OP](https://massivelyop.com/?p=317581) · [Wikipedia](https://Www.wikipedia.org/wiki/DarkOrbit) · [Gameforge – uzun vadeli motivasyon](https://gameforge.com/en-GB/games/space-game-long-term-motivation.html)
- Metin2: [mein-mmo – nostalji](https://mein-mmo.de/en/pure-nostalgia-from-2005-how-good-was-the-mmorpg-metin2-really,858076/) · [Gameforge – geliştirme rehberi](https://gameforge.com/en-GB/games/metin2-aufwertungs-guide.html) · [gamemarket.gg](https://gamemarket.gg/news/metin2/metin2-item-upgrading-bonus-switching-guide-build-endgame-gear-without-going-broke) · [Massively OP – geliştirme sistemleri](https://massivelyop.com/2022/10/20/four-winds-lost-ark-and-the-refinement-of-mmo-item-enhance-systems/) · [elitepvpers](https://www.elitepvpers.com/forum/metin2/1968633-how-get-9-a.html)
- Knight Online: [Steam](https://store.steampowered.com/app/389430/Knight_Online/) · [MMOHuts](https://mmohuts.com/review/knight-online) · [MMOGames](https://mmogames.com/game/knight-online) · [mmos.com](https://mmos.com/review/knight-online) · [Wikipedia](https://Www.Wikipedia.org/wiki/Knight_Online)
- Silkroad Online: [Wikipedia](https://en.wikipedia.org/wiki/Silkroad_Online) · [Giant Bomb](https://giantbomb.com/wiki/Games/Silkroad_Online) · [GuildOrder – Job System](https://guildorder.com/games/silkroad_online/wiki/the-job-system-and-caravan-runs) · [Ten Ton Hammer – Legend VII röportajı](https://www.tentonhammer.com/articles/silkroad-online-developer-interview-for-legend-7-update) · [Ten Ton Hammer – izlenim](https://www.tentonhammer.com/articles/silkroad-online-guided-walk-through-impressions)
- Windward Horizon: [Steam](https://store.steampowered.com/app/2665460/Windward_Horizon/) · [Roundtable Coop](https://roundtablecoop.com/?p=11699) · [Game*Spark](https://www.gamespark.jp/article/2025/08/13/155984.html) · [Yeni oyuncu rehberi](https://docs.google.com/document/d/1eN1x6cOCZsSv_7FbO2rQDl-xP32WjHdUOm0vqvqpha0/export?format=pdf)
- Psikoloji: [Psychology of Games – Zeigarnik](https://psychologyofgames.com/2013/03/the-zeigarnik-effect-and-quest-logs) · [Psychology Today](https://www.psychologytoday.com/us/blog/mind-games/201303/the-zeigarnik-effect-and-quest-logs-8) · [Game Developer – Endowed Progress](https://gamedeveloper.com/game-platforms/the-psychology-of-games-the-endowed-progress-effect-and-game-quests) · [Yu-kai Chou – Collection Sets](https://yukaichou.com/advanced-gamification/game-design-technique-collection-sets/) · [Laws of UX](https://lawsofux.com/zeigarnik-effect/index.md) · [Wbcom](https://wbcomdesigns.com/zeigarnik-effect-unfinished-course/) · [SMU tezi](https://scholar.smu.edu/guildhall_production_etds/11)

> Not: Pirate Storm'un kapanış sebebini, Seafight'ın Türkiye oyuncu sayılarını ve Metin2 krallık savaşı ayrıntılarını güvenilir bir kaynakta bulamadım; bu kısımlar **[Analiz]** olarak işaretli. Gemini araştırması bu boşlukları doldurursa rapor güncellenir.
