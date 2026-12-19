# Batık İmparatorluk — Kalıcı Harita Üretim Stili & 7 Duraklı Evren Şablonu

Bu belge, **Map 2 (Donmuş Kuzey Fiyordu)** ile oturtulan ve bundan sonraki tüm yeni haritalarda (**Map 3 → Map 7**) birebir uygulanacak **veri-odaklı (`mapN.json`) harita paketi üretim standardını**, **7 duraklı rotayı**, **görev verici & nam akışını**, **yeni gülle ilerlemesini**, **haritalar arası dengeyi** ve **Boss Yelken Drop / Float Birleştirme** kurallarını kalıcı olarak tanımlar.

---

## 1. 7 Duraklı Büyük Rota (*Olası Medeniyet Akışı*)

| Durak | Harita Adı | Medeniyet Esintisi | Özel Gemi | Özel Silah / Gülle / Yelken |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Tropik Takımada (Demir Taç Suları)** | Karayip korsanları | Şalopa, Korvet, Kalyon, Elit Gemi | Klasik Demir Gülle |
| **2** | **Donmuş Kuzey Fiyordu** | Hansa tüccar limanları & Kuzey fiyortları | **Kogge** (Hansa tüccar gemisi), **Buzkıran**, Kuzey İmparatoru | **Kar / Don Güllesi**, kürk/buzul yelken, 4K Kuzey Korsan Flaması |
| **3** | **Viking Fiyordları** | Vikingler | **Drakkar** (ejder başlı) | Baltalı rampa, kare çizgili yelken |
| **4** | **Akdeniz** | Osmanlı ve Venedik | **Kadırga**, Galeas | Rum ateşi, Barbaros sancağı |
| **5** | **Baharat Yolu** | Arap ve Hint denizcileri | **Dhow** (üçgen yelkenli) | Baharat ticareti, zehirli ok |
| **6** | **Uzak Doğu** | Çin ve Japonya | **Cunk**, Atakebune | Ateş okları, yelpaze yelken |
| **7 (Final)** | **Batık İmparatorluk'un Merkezi** | Batan imparatorluğun kendisi | Gizemli İmparatorluk Zırhlısı | Batan imparatorluğun gizemi |

> **Map 2 → Map 3 Hikâye Geçişi (Kilitli):** 2. haritada görevleri yapıp güven ve nam kazanan kaptana son görev verici şöyle der: *"Başımızın belası Vikingler her yeri yağmalıyor; onların karşısına ancak senin gibi bir Kaptan cesaret edebilir!"* — bu görevle 3. Durak (**Viking Fiyordları**) açılır.

---

## 2. Veri-Odaklı Harita Paketi Şablonu (`client/public/mapN/mapN.json`)

Yeni harita eklemek her seferinde baştan kod yazmak değil, tek bir `mapN.json` içerik paketi doldurma süreci olmalıdır. Her harita paketi şu 10 bileşeni eksiksiz tanımlar:

1. **Kimlik & Hikâye:** `haritaId`, `durakNo`, `ad`, `girisHikaye` (ilk giriş karşılama metni + sonraki haritaya köprü hikâye).
2. **Adalar (Her Zaman Yerelde 4K AI Upscale):**
   - Üretim stili: Gerçekçi tarihsel orta çağ denizcilik (AoE4 × Pirate Storm × Windward, ~48° izometrik 2.5D, **sıfır fantastik/ütopik öğe**).
   - **İki Aşamalı Hızlı Önizleme → Onay Sonrası Zorunlu 4K Kuralı:**
     - *Önizleme / Revize Aşaması (~35–45 sn):* `image-generator` tek geçişli (`single-pass`, v2/v3 tekrarsız) çalıştırılır; ham `1376×768` görsel `upscayl-bin` çalıştırılmadan doğrudan şeffaf kıyı scriptinden (`ada_seffaf_isle.py` / `ada_seffaf_isle_kar.py`, ~0.4 sn) geçirilip mevcut Vite önizleme sayfasında tarayıcı botu olmadan anında sunulur. *(Neden: Onay öncesi erken 4K Upscayl, alt ajan tekrarları ve tarayıcı botu testi önizleme süresini ~11 dakikaya çıkarıyordu.)*
     - *Final / Kilitleme Aşaması:* Kullanıcı adayı onayladığında yerelde `/Applications/Upscayl.app/Contents/Resources/bin/upscayl-bin -n upscayl-standard-4x -s 4` ile 4K büyütülüp şeffaf kıyı scriptinden geçirilerek final `.webp` ve 240px 1-bit sunucu çarpışma maskesi üretilir.
   - **Sabit Kare Harita Ölçüsü & Görsel Sınır:** Tüm haritalar **`1.200m × 1.200m`** karedir (`HARITA_YARI = 600m`, `x ∈ [-600, +600]`, `z ∈ [-600, +600]`). En dıştaki adaların dışında rahat bir seyir şeridi kalır ve 3D denizde `±600m` boyunca net görsel sınır çizgisi + dış koyu yasak bölge şeridi çizilir.
   - **Ada Shader Doygunluğu:** Map 1 ve Map 2 sabit **`1.12`**; Map 3 ve sonraki haritalar **`1.15`** (yalnızca adalara uygulanır; deniz ve gemiler korunur).
   - **Her Haritanın Ayrı NPC Sistemi (`shared/npcHarita.js`):** Haritalar kendi NPC tanımlarını bağımsız tutar; harita değişince eski haritanın NPC'leri tamamen temizlenip yeni haritanın NPC filosu doğar.
3. **Deniz Rengi & Hava Durumu:** Deniz paleti, kar yağışı / tipi / sis / kuzey ışıkları (aurora) gibi atmosfer kuralları. Zorluk haritalar ilerledikçe artar (ör. 2. haritada kar + tipi ve görüş daralması).
4. **Limanlar & Görev Vericiler (Quest Giver NPC'ler):**
   - Ana limanlarda ve öne çıkan güzel adalarda birer **Görev Verici** bulunur.
   - Görevleri adım adım dağıtır, tamamladıkça ödül + **Nam / Güven** verir ve haritanın son görevinde bir sonraki durağın kapısını açar.
5. **NPC Filosu & Yelkenleri:**
   - Her haritanın kendi temasına uygun NPC dağılımı (ör. Map 2'de `10 + 2 + 2 + 2 + 2 = 18` NPC) ve o haritaya özel 4K yelken flaması (`kuzey_flama.webp` gibi), ayrıca her NPC'nin Altın / XP / İnci / Gülle ödül tablosu.
6. **Yeni Mühimmat (Gülle) Tanıtımı:**
   - Her yeni haritada yeni bir gülle çeşidi açılır (Map 1: Demir Gülle → Map 2: **Kar / Don Güllesi** → Map 3: Baltalı/Rampa → Map 4: Rum Ateşi → Map 5: Zehirli Ok → Map 6: Ateş Okları).
7. **Haritaya Özgü Gemi & Yelken Vitrini:**
   - O haritanın ana tersanesinde üretilebilen özel gemiler ve özel yelkenler.
8. **Haritaya Özgü Boss Sistemi & Farklı Boss Saati:**
   - Her haritanın boss mekaniği ve ortaya çıkış saati (TSİ) **farklı** olur → gün içinde haritalar arasında doğal oyuncu rotasyonu oluşur.
   - Her boss **yalnızca kendi yelken koleksiyonunu** (birden fazla farklı tasarım) düşürür → en yüksek seviyedeki oyuncu bile koleksiyon tamamlamak için eski haritalardaki boss'lara geri döner!
9. **Haritalar Arası Denge Kuralı (Terk Edilmeme Prensibi):**
   - Ödüller sonraki haritalarda artsa da her harita kendi benzersiz boss yelken koleksiyonu, özel güllesi, özel gemisi ve boss saatiyle **avantajlı ve canlı** tutulur; herkes tek bir son haritada yığılmaz.
10. **Büyük Dünya Haritası (`[M]`) Düğümü:**
    - Açılmamış duraklar sisli/kilitli mühürle görünür; şartlar/başarımlar tamamlanınca açılır.

---

## 3. Boss Yelken Drop & Float Birleştirme Kuralları (Kalıcı Ekonomi Standardı)

- **Çoklu Tasarım Havuzu:** Her haritanın boss'u birden fazla farklı yelken tasarımı barındırır (rastlantısallık & koleksiyon heyecanı).
- **Maksimum 2 Kazanan + Adil Katılım Şansı:**
  1. **En Çok Hasar Vuran (1. Sıra):** `%33` şans ile boss yelken tasarımı (SV.1 Float) kazanır.
  2. **Son Vuruşu Yapan:** `%25` şans ile boss yelken tasarımı (SV.1 Float) kazanır.
  3. **Eşik Üstü Katılımcı Yedeği (Max 2 Kişi Kuralı):** En çok hasar vuran veya son vuruşu yapandan biri (ya da ikisi) şans zarında kazanamazsa, minimum hasar eşiğini geçen diğer katılımcılar arasından **`%5` şans** ile en fazla toplam **2 kişi** tamamlanacak şekilde düşme şansı işler (böylece her boss kesiminde en fazla 2 kaptan tasarım kazanır, ama orta seviye katılımcılar da asla umutsuz kalmaz).
- **Float Yükseltme (Sürekli Kasma Döngüsü):**
  - İlk düşüş her zaman başlangıç kademesi (`SV.1`) olarak açılır.
  - **2. Seviye Float (`SV.2`)** için: **`3 × SV.1`** birleştirilir.
  - **Zirve / 1. Sınıf Temiz Float (`Tersane Çıkışı`)** için: **`8 × SV.1`** birleştirilir.
  - Boss günde yalnızca 1 kez değil, haritalar arası farklı saat dilimlerinde (ve her haritanın kendi döngüsünde) tekrar ederek sürekli hedefli bir kasma akışı sunar.

---

## 4. Büyük Dünya Haritası (`[M]`) Parşömen Stili — Kilitli Stil C (Korsan Sığınağı · 7 Harita Ölçeklenebilir)

- **Onaylanan Stil & Referans Görsel (2026-12-19):** **Stil C · Korsan Sığınağı Hazine Haritası** (`client/public/atlas/referans_stil_c_korsan_siginagi.jpg`).
- **Görsel Dil (Kilitli):**
  - `16:9`, tam `90°` üstten düz bakış (flat-lay).
  - Çizikli koyu meşe kaptan masası üzerinde yıpranmış, kat izli, kenarları yırtık/kıvrık eskitilmiş taba-kahverengi parşömen.
  - Dış ahşap kenarlarda: sol üst köşeyi masaya saplayan korsan hançeri, sol kenarda sarılı halat, sağ kenardan vuran sıcak amber fener ışığı, sağ altta pirinç cep pusulası; parşömen içinde koyu altın pusula gülü, deniz kenarında Kraken çizimi, **sıfır yazı / sıfır sayı / sıfır sabit rota**.
  - Harita içi bölgeler: güçlü sepya-kömür mürekkep taramalı, hafif eskitilmiş doğal renk yıkamalı el çizimi takımada kümeleri.
- **7+ Haritaya Ölçekleme Planı (Sonradan Geliştirilebilir):**
  1. **Modüler Zemin + Şeffaf Ada Çıkartmaları (Önerilen):** Adasız tek bir 4K Stil C parşömen+masa zemini sabitlenir; her harita (`1..7+`) aynı sepya-kömür mürekkep tarzında şeffaf `.webp` minyatür ada kümesi olarak `shared/haritalar.js` → `atlasKonum` üstüne yerleştirilir. Yeni harita eklendikçe zemin değişmez, kilitli bölgeler mürekkep sisi altında gizlenebilir.
  2. **Tek Parça 7 Bölgeli Final:** 7 haritanın tamamı kesinleştiğinde `referans_stil_c_korsan_siginagi.jpg` referans alınarak aynı prompt'la 7 bölgeli tek parça 4K parşömen üretilebilir.
- **Kilitli Google Flow / Nano Banana Temel Prompt'u (Stil C):**
  > `16:9 widescreen, straight 90-degree top-down flat-lay AAA game art illustration of a rugged pirate captain's treasure sea chart on a scarred dark oak cabin table. Style: Pirates of the Caribbean dramatic cinematic cartography. Heavily weathered tan-brown parchment with cracked folds, ragged torn edges, faint sea-salt water stains, and warm amber lantern glow casting dramatic soft shadows from the right edge. Along the narrow dark wooden borders only: coiled hemp ship rope on the left, an antique brass pocket compass on the bottom-right, and an ornate pirate dagger pinning the top-left parchment corner. Bold dark-sepia and charcoal ink hand-drawn cartography featuring dramatic wave hatchings, a classic kraken illustration in an outer ocean margin, and an ornate dark-gold compass rose. STRICTLY NO TEXT, NO LETTERS, NO WORDS, NO NUMBERS, NO X MARKS, NO DOTTED LINES. Rich tactile parchment fibers, dramatic pirate atmosphere, AAA 4K quality.`
