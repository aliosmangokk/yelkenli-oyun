# Ruh Ağacı Koyu — Gizli Gece Boyutu (Geliştirme Kayıt Defteri)

Bu belge, ana oyuna dokunmadan bağımsız stüdyoda geliştirilen **Ruh Ağacı Koyu** özel etkinlik / gizli gece boyutu haritasının kilitlenen görsel kurallarını ve dosya mimarisini saklar. Geliştirme tamamlandığında adalar Google Flow (**Nano Banana 3 · 21:9 · Doğal 4K**, yerel Upscayl yok) olarak indirilip `shared/haritalar.js` üzerinden ana oyuna bağlanacaktır.

## 1. Canlı Geliştirme Sahnesi
- **Ana Stüdyo Adresi:** `http://localhost:5173/ruh-agaci-koyu.html` (ve `http://localhost:5173/biyo-koy-onizleme.html`)
- **Harita Veri Paketi:** `client/public/ruh-agaci-koyu/ruh-agaci-koyu.json`

## 2. Kilitlenen Sanat ve Atmosfer Kuralları
1. **Favori Deniz (Kilitli Varsayılan):** **`Deniz 4 · Koyu Çivit & İmparator Moru` (`civit_abis`)**
   - **Sıfır Yakamoz:** Denize ay yolu, gümüş/beyaz yakamoz veya elmas parıltı kesinlikle düşmez.
   - **Sıfır Dikiş / Sıfır Hale Kıyı Birleşimi:** Adalardaki dış ve iç koy suları kenar RGB arındırmasıyla (*color decontamination*) temizlenir; kayalar su altı temas gölgesiyle (*ambient occlusion*) denizin içinden doğalca yükselir.
2. **Adalar ve Doğal Bitki Örtüsü (`client/public/ruh-agaci-koyu/`)**
   - **Sıfır Yapay Işık:** Mum, fener, meşale, kamp ateşi, sarı ışık benekleri ve abartılı büyük merdivenler kesinlikle bulunmaz.
   - **Koyu İmparatorluk Moru:** Salkım ağaçlar ve ametist kristaller soluk pembe/lavanta değil, tok ve derin **koyu kraliyet moru** tonunda bağımsız küçük loop'larla nefes alır.
   - 4 Özgün Doğal Ada: `liman1_ruh_agaci_koyu.webp` (Ana Kutsal Ağaç + 2 küçük fenersiz iskele), `ada2_tekil_ruh_agaci.webp` (Tekil eğik salkım ağaç & şelale), `ada3_karanlik_kafatasi.webp` (Doğal karanlık kafatası & üçlü salkım ağaç), `ada4_ikiz_salkim_koru.webp` (İkiz salkım & kristal mağara korusu). Yeni veya final ada görselleri doğrudan Google Flow üzerinden **Nano Banana 3 · 21:9 · Doğal 4K** indirilir (yerel Upscayl kullanılmaz).
3. **4 Düzlemli Açısal Sinematik Derinlik (Sabit `55°` · `270m` Oyun Kamerası Korunur)**
   - **1. Düzlem (Abis Dibi):** V-formasyonlu (Alfa Lider + 2 yavru) **Hayalet Manta Vatoz Sürüleri** (`client/src/render/biyoAdaRuhu.js`) zifiri çivit derinlikten açılı yükselir, dönüşte kanat yatırır (*banking roll*) ve tekrar karanlığa dalar.
   - **2. Düzlem (Su Yüzeyi):** `Deniz 4` koyu çivit abis, alçak su buğusu, biyolüminesan dümen suyu ve Amaterasu (`bossKor.js`) mimarili ortak mavi–koyu mor konturla parlayan tüm gemiler (`client/src/render/biyoKontur.js`).
   - **3. Düzlem (Orta Hava Akıntısı):** `38°–62°` diyagonal yüzme vektörüne yatmış yarı-saydam cam kubbeli, 4 tül kollu ve 12 uzun ipek dokunaçlı sinematik denizanaları (`client/src/render/biyoAtmosfer.js`) + salkım ağaçlardan dökülen koyu mor taç yaprakları.
   - **4. Düzlem (Ön-Plan Sinematik Tavan Parallax):** Kameraya yakın (`y = 30–44m`) ağır çekim diyagonal süzülen 8 adet yarı-saydam Kadim Medüz ve yüksek irtifa gece tülü.

## 3. Dosya Haritası
- `client/ruh-agaci-koyu.html` & `client/biyo-koy-onizleme.html` — Geliştirme stüdyosu arayüzü
- `client/src/biyoKoyOnizleme.js` — Sahne, ada shader'ı, sinematik giriş ve kontrol döngüsü
- `client/src/render/biyoDeniz.js` — Yakamozsuz karanlık çivit deniz & dümen suyu motoru
- `client/src/render/biyoKontur.js` — Ortak mavi–koyu mor gemi & yelken kenar parlaması
- `client/src/render/biyoAtmosfer.js` — Diyagonal açısal 3-katmanlı sinematik denizanaları & sporlar
- `client/src/render/biyoAdaRuhu.js` — Dalıp çıkan V-sürülü manta vatozları, çift katmanlı gece sisi & yapraklar
- `scripts/ada_seffaf_isle_biyo.py` — Sıfır haleli gece adası kesim ve RGB arındırma aracı
