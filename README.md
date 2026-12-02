# Yelkenli Oyun

Tarayıcıda çalışan, 2.5D görünümlü yelkenli gemi savaşı. Three.js 0.128 + Vite. Altyapı ileride online (çok oyunculu) oynanacak şekilde kuruldu.

## Nasıl açılır
- **`Oyunu Başlat.command`** dosyasına çift tıkla. İlk açılışta kütüphaneler bir kere kurulur, sonra geliştirme sunucusu açılır ve oyun tarayıcıda başlar (http://localhost:5173).
- Kod değiştikçe sayfa kendiliğinden yenilenir. Kapatmak için Terminal penceresini kapat.
- Terminalden: `npm run dev` (geliştirme), `npm run build` (yayına hazır sürüm `dist/` klasörüne).

## Kontroller
- **Sağ tık:** Gidilecek noktayı seç; gemi oraya gider, varınca durur. Sağ tuşu basılı tutup sürüklersen hedef de kayar.
- **Sol tık:** Düşman gemisinin üstüne tıklarsan **o düşmana kilitlenir** ve takip eder; boş denize tıklarsan o noktayı işaretler. Hedef `AYAR.kilitMenzil` (115 birim) dışına çıkınca kilit otomatik bozulur.
- **Q:** Sol borda anında salvo atışı (`AYAR.solBekleme` = 2 sn bekleme).
- **W:** Ağır merkez salvo (3'lü sıkı ve yüksek hasarlı, **her yöne** ateş eder; `AYAR.ortaBekleme` = 3,5 sn).
- **E:** Sağ borda anında salvo atışı (`AYAR.sagBekleme` = 2,5 sn bekleme).
- **R:** Kalkan; 5 sn boyunca hasar almazsın, 15 sn'de bir kullanılır.
- **Z:** Metin2 tarzı envanteri açar/kapatır. Düşman batırdıkça düşen farklı renk ve Float değerindeki yelkenleri sürükleyip gemi yelkeninin üzerine bırakarak anında takabilirsin.
- **8 (veya alttaki 8. kutu):** Gemi tamiri (4 sn boyunca +36 can yeniler, 20 sn bekleme).
- **Kritik atış:** Bir salvonun en az yarısı aynı düşmana isabet ederse o salvo %40 fazla vurur; özel patlama ve "KRİTİK ATIŞ!" yazısı çıkar (`AYAR.kritikOran`, `AYAR.kritikBonus`).
- **Ekran kenarı okları:** Ekran dışındaki düşmanların yönünü ve mesafesini gösterir; menzile girince kırmızı yanıp söner.
- **C:** Yakın bakış kamerasını açar/kapatır.
- **K:** Ana geminin kaplamasını değiştirir (deneme amaçlı; ileride seviyeyle açılacak).
- **M:** Savaş seslerini açar/kapatır.

## Oyunda olanlar
- **Hareket:** Rüzgâr yok; gemi her yöne sabit hızla gider (`AYAR.azamiHiz` = 23,56, `AYAR.donus` = 1,93), ~0,3 sn'de tam hıza çıkar ve durur.
- **Adalar (2.5D görseller):** `adalar/` klasöründeki hazır ada resimleri (Büyük Kale Limanı, Fener Limanı, Korsan Koyu ve 4 orman adası) sabit kamera açısına uygun katman olarak denize yerleşir; gemiler adaların üstünde çizilir. Konum ve çarpışma yarıçapı `shared/sim.js` → `ADALAR`, görsel boyutu `client/src/render/dunya.js` → `ADA_GORSEL`. Yeni ada eklemek: resmi `adalar/` klasörüne koy, iki listeye birer satır ekle.
- **Başlangıç limanı:** Büyük Kale Limanı. Gemi limanın iç havuzundan başlar; çevresi güvenli bölge (`LIMAN`).
- **Ana gemi kaplamaları:** Beyaz Yelken (başlangıç), Gece Kartalı, Kraliyet, Kızıl Fırtına. Gövde, şerit, süsleme, direk, yelken ve amblem renkleri `client/src/render/gemi.js` içindeki `KAPLAMALAR` listesinde; yeni kaplama eklemek için listeye bir satır eklemek yeterli.
- Gri çelik gövdeli, altın lumbozlu, üç direkli fırkateyn. Yelkenler açılıp toplanır, dalgada sallanır, kıçtan iz bırakır.
- **Deniz:** Tek nihai stil olarak **Koyu Lagün** (koyu turkuaz zemin, kostik ağ desenleri, Windward tarzı yumuşak sığlık ve kum kıyı geçişi).
- 3 düşman gemisi: A* yol bulma ve kıyıdan kaçış mantığıyla adalara takılmadan dolaşır, ateşten 0,45 sn önce bordasında fitil parlatır, canı azalınca kırmızı kalkan açar. Batınca 8 sn sonra uzakta yeniden çıkar.
- Can 100, isabet başına 7 hasar. Hasar alan gemide alev ve duman çıkar. Sen batarsan 7 sn sonra yeniden çıkarsın.
- Kasabalı liman adası, iskele, deniz feneri, demirli tekneler, kayalar.

## Görüntü ve performans
- **Kamera:** Sabit açılı ortografik (gerçek 2.5D; perspektif bozulması yok). Görüş alanı `client/src/main.js` içindeki `UZAK` / `YAKIN` (dünya birimi).
- **Kenar yumuşatma:** WebGL2'de MSAA x4.
- **Performans kuralları:** Çözünürlük çarpanı en fazla 1,5x; gemi ve adaların sabit parçaları `render/birlestir.js` ile malzeme başına tek ağa birleştirilir; duman/alev/su parçacıkları hazır havuzdan (700) yeniden kullanılır; yelkenler bir kez şişirilir, her karede hesaplanmaz. Yeni nesne eklerken sabit olanları birleştir, sık yaratılanları havuzla.
- Ölçüm (geliştirici konsolu): `oyun.renderer.info` — 2 Ara 2026'da kare başına ~620 çizim çağrısı (önce ~880+).

## Klasör yapısı
| Yer | Ne |
|---|---|
| `shared/sim.js` | **Oyun mantığı**: hareket, salvo, isabet, kalkan, düşman yapay zekâsı, denge ayarları (`AYAR`). Çizimden bağımsız; online sürümde sunucu da bunu kullanacak. |
| `client/index.html` | Oyun sayfası ve üst bilgi şeridi |
| `client/src/main.js` | Oyun döngüsü: mantığı çalıştırır, sonucu çizdirir |
| `client/src/girdi.js` | Fare ve klavye |
| `client/src/render/` | Çizim: `sahne` (kamera, ışık, efekt), `deniz`, `gemi`, `dunya` (adalar, bulutlar), `efektler` (alev, su, kalkan, can çubuğu), `isaretler` (nişan, halkalar), `model` (3D model yükleyici) |
| `client/public/modeller/` | 3D model dosyaları |
| `server/` | (sonraki adım) online oyun sunucusu |
| `eski-surumler/` | Geliştirme sırasındaki ara sürümler; `9-tek-dosya/` modüllere bölünmeden önceki son hâl |

## Denge ayarları
`shared/sim.js` dosyasının başındaki `AYAR`: hasar, kalkan süresi/bekleme, düşman atış aralığı, menzil ve dolma hızı, gülle uçuş süresi, dirilme süreleri, azami hız.

## 3D gemi modeli ekleme
1. Model dosyasını `client/public/modeller/` klasörüne `gemi.glb`, `gemi.fbx` ya da `gemi.obj` adıyla koy; dokular aynı klasörde dursun. Satın aldığın zip'i olduğu gibi bırakırsan açıp yerleştirmeyi Claude yapar.
2. Oyun modeli kendisi 18 birim uzunluğa ölçekler, ortalar ve suya oturtur. Düşmanlar aynı modelin koyulaştırılmış hâlini kullanır.
3. Ayarlar `client/src/render/model.js` içindeki `MODEL` satırında: `donme` (ters/yan duruyorsa 90/180/270), `suHatti`, `uzunluk`.
4. Modelden beklenenler: tercihen `.glb`, 100 bin üçgenden az, dokular 1–2K, lisansı oyunda kullanıma izin veren.

## Yol haritası
1. ✅ Kod modüllere bölündü, oyun mantığı çizimden ayrıldı.
2. Oyun içeriği (önce bu): yetenek ağacı, gemi sınıfları ve modelleri, top çeşitleri, güverte, oyun derinliği.
3. Online sunucu: Node.js + Colyseus (içerik oturunca).
4. Yayın: oyun sayfası Cloudflare Pages/Netlify, sunucu Fly.io/VPS, kod GitHub'da.

## Notlar
- Oyunun adı, gemileri ve dünyası özgün olmalı; başka oyunların varlıkları ve görünümü kopyalanmaz.
