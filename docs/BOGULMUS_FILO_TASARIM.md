# Boğulmuş Filo — Dipsiz Hükümdar & Lanetli Boğulmuşlar Tasarım Notu

> Durum: **Blender öncesi canlı oyun-içi önizleme aşamasında** · Tarih: 2026-12-24
> Bağlı paketler: `docs/agent-v2/04-evren-hikaye.md` · `40-npc-aileleri.md` · `30-gemi-govdeleri-modeller.md` · `61-ses.md` · `71-ag-sunucu.md`

## 1. Kesinleşen Kimlik & Mitoloji (*İkiye Bölünen Taç ve Tuz Yemini*)
- **Aile / Filo Adı:** Boğulmuş Filo
- **Boss / Baş Sancak Gemisi:** **Dipsiz Hükümdar** (*Dominus Abyssi*)
- **Kuşatma Muhafızları (3 Gemi):** **Lanetli Boğulmuşlar** (*Kuzey Prangası*, *Güney Kefeni*, *Abis İnfazcısı*)
- **Mitoloji:**
  - *Batık İmparatorluk* çöküp **Abis Yarığı** açıldığında Son İmparator tacını ikiye kırdı. Bir yarısını (**Buz Tacı**) alıp Kuzey Filosu’yla (`map2` · MORS & Donmuş Filo) buzullara kaçtı.
  - Başkenti ve hazineyi korumak için geride bıraktığı 4 Merkez Muhafız Kalyonu’na **Tuz Yemini** ettirdi: *“Dönene dek suları koruyun; imparatorluğun tek bir altınını bile yağmacılara bırakmayın. Gemisini terk edenin ruhunu deniz yutsun.”*
  - İmparator hiç dönmedi. Baş Amiral ve 4 gemisi kendi zincirlerini kendi çapalarına vurup diri diri Abis Yarığı’na gömüldü. **Ruh Ağacı** kökleri ve abisin soğuk zümrüt ateşi bedenlerini eritti ama yemin bozulmadığı için ruhları gemilerin yosunlu ahşabına ve oksitli bronzuna mühürlendi.
  - Onlara göre bugün açık denizde gezen tüm korsanlar imparatorluğun mirasını yağmalayan borçlulardır. *“Açık denizde sürüden ayrılan, Abis’in yargısına açıktır.”*

## 2. Tek İkonik Gemi & Yüksek Kontrastlı *Abis Kabuğu* Görsel Kimliği
- **Referans Ruh:** Karayip Korsanları **Uçan Hollandalı (Flying Dutchman)** — denizin altında yaşayan, kenarları kalın ıslak deniz yosunu (kelp) ve keskin kireçli midye/kaya kabukları (barnacles) tutmuş, **yüksek kontrastlı Abis Kabuğu** paletinde tek ikonik gemi.
- **Kesinleşen Renk Paleti (`Abis Kabuğu` · Yüksek Kontrast):**
  - **Gövde:** Çok derin zifiri ıslak bazalt-katran ahşap (`#061119` / `#0d202e`) + koyu su-altı yosunu (`#0a2b33` / `#1a5a68`) + parlak kireçli midye/kaya kabuğu kolonileri (`#dceef7`) + oksitli verdigris turkuaz-bronz zırh (`#17697d`).
  - **Lanetli Ruh İmzası:** Tahta yarıklarından, top lombarı içlerinden ve gotik kıç fenerlerinden sızan keskin **ektoplazma turkuazı (`#14f0ff`, çekirdek `#f2feff`)** iç parıltı.
  - **Ölçek Kontrastı:** Oyuncuyu fırtınanın ortasında küçük ve çaresiz hissettirmek için oyuncu gemisine kıyasla **Dipsiz Hükümdar** belirgin dev ölçekte (`~1.48×`), **3 Lanetli Boğulmuş** ise ağır savaş ölçeğinde (`~1.14×`) durur.
  - **Lanetli Dümen Suyu İzi:** 4 gemi dairesel dönerken arkalarında karanlık dumanlı ve parlayan turkuaz damarlı bir ölüm çemberi izi bırakır.

## 3. 45 Saniyelik Baskın & Multiplayer Akışı (`0:00 → 0:45`)
- **`0:00 – 0:15` (Yalnız Seyir, Fırtına Yağmuru & İşaretlenme):**
  - Oyuncu açık denizde ilerlerken ekran kenarlarında soğuk turkuaz-siyah **Av İşareti** nabzı başlar; harita kararır, **eğik fırtına yağmuru**, su damlası halkaları, uzak şimşekler ve **havada dönen küçük karga/akbaba sürüleri (+ karga sesleri)** başlar.
  - Sunucu bildirimi gider: *“⚓ ABİS YARILDI · LANETLİ BOĞULMUŞLAR YALNIZ BİR KAPTANI AVLADI”*.
- **`0:15 – 0:18` (PEAK — Uzaktan Su Altından Çıkış & Dairesel Rota):**
  - 4 gemi oyuncunun dibinden değil **daha uzaktan (`r ≈ 78–86m`)** ağır duman ve köpükle su altından fırlayıp oyuncunun etrafında **pürüzsüz dairesel yörüngeye (broadside orbit)** oturur.
- **`0:18 – 0:23` (5 Saniyelik Zincirle Yavaşlatma & Daralan Bulutlar):**
  - Gemiler dönmeye başladıktan sonra 4 ağır pranga zinciri ortadaki oyuncuyu yakalar; **5 saniye boyunca oyuncunun hızı adım adım düşer (`%100 → %0`)** ve **5. saniyenin sonunda hareket edemez şekilde kilitlenir**.
  - Bu 5 saniye boyunca etraftaki kara fırtına bulutları merkeze doğru daralarak görüş alanını boğucu bir fırtına gözüne sıkıştırır.
- **`0:23 – 0:31` (Kilitli Kuşatma, Smooth Borda Ateşi & "DAN! DAN!" Vinyet):**
  - 4 gemi kilitli oyuncunun etrafında pürüzsüzce dönüp lanetli iz bırakarak bordalarından ritmik ateş açar.
  - Ekran kenarlarındaki vinyet hem müziğin bas ritmine hem de **alınan her gülle darbesine tam senkron olarak ("DAN! DAN!")** vurur.
- **`0:31 – 0:45` (Abis Kasası Mühürleme & Abise Çekiliş):**
  - Oyuncunun hazinesi **Dipsiz Hükümdar**’ın güvertesindeki **Mühürlü Abis Kasası**’na akar; ardından 4 gemi pruvalarını suya gömüp tekrar denizin dibine çekilir.

## 4. Müzik & Ses (Suno — İndirildi)
- **Title:** `Dominus Abyssi (45s)` (`0–15` yükseliş · `15–30` Ortodoks katedral dev koro peak · `30–45` kapanış)
- **Style of Music:**
  ```text
  Short 45 second dark pirate horror Orthodox cathedral choir trailer cue, massive Russian-style oktavist deep bass and full SATB choir, haunting piercing ghostly wails and spectral cries, shrieking dissonant high violins, creaking sunken wooden pirate ship, rattling iron anchor chains, distant rusted ship bell, roaring storm waves, colossal pipe organ, thunderous low foghorn braams, IMAX sub-bass impacts, cold vast cathedral reverb, 114 BPM, D minor
  ```
- **Lyrics:**
  ```text
  [Intro]
  (deep foghorn, creaking timber, rising pipe organ, low sub-bass swell)
  Hah... huh...

  [Peak - Massive Orthodox cathedral choir explosion, piercing high wails, thunderous brass]
  Do-mi-nus a-bys-si !
  Do-mi-nus a-bys-si !
  Do-mi-nus a-bys-si !
  Do-mi-nus a-bys-si !

  [Outro]
  (heavy sinking sub-bass plunge, vast cathedral reverb fading into deep silence)
  Do-mi-nus... a-bys-si...
  ```
