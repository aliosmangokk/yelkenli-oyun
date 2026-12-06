---
description: Yelkenli Oyun (Batık İmparatorluk) kalıcı proje hafızası, mimari, hikâye, savaş kuralları, performans standartları ve Git/Render çalışma kuralları.
---

# Yelkenli Oyun — Proje Hafızası ve Kalıcı Kurallar

## 1. Proje Özeti & Canlı Ortam
- **Mimari:** 2.5D/3D çok oyunculu denizcilik RPG/MMO — `Three.js 0.128` + `Vite 6` + `Colyseus 0.15` (TypeScript, 20 Hz sunucu-yetkili simülasyon + Uzamsal AOI).
- **GitHub:** `https://github.com/aliosmangokk/yelkenli-oyun` (`main` dalı, güncel sürüm: `v3.7.0`).
- **Canlı Sunucu (Render Frankfurt):** `https://yelkenli-oyun.onrender.com/?davet=1` (Service ID: `srv-dc8ofkui0phs73dcbkq0`).
- **Derleme & Çalıştırma:**
  - `npm run build` → Vite istemci (`dist/`) + TypeScript sunucu (`server/dist/`).
  - `npm run start` → Derle ve Colyseus sunucusunu başlat.
  - `npm run dev` → İstemci geliştirme sunucusu (`client/index.html` + `client/onizleme.html`).
- **Canlı Yayın Akışı:** Değişiklikleri `npm run build` ve simülasyon testiyle doğrula → yalnızca ilgili dosyaları `git add` ile ekle → `origin main` push → Render panelinde **Manual Deploy → Deploy latest commit** → canlı URL'de `0` konsol hatası doğrulaması.

## 2. Evren & Hikâye Yapısı (*Batık İmparatorluk*)
- **Başlangıç Başkenti:** **Demir Taç Tersanesi** (`Ada 0`, güvenli liman havuzu, doğuş: `x: 6, z: -233`, güvenli yarıçap `r: 58`).
- **3 Korsan Ailesi & Ada Kaleleri (`shared/aileler.js`):**
  1. **Kara Lotus Hanedanı (`lotus`, Ada 2 — `[-450, -165]`):**
     - Kullanıcının 4 gemilik özel JSON tasarımı: `govdeTip: "okyanus_hukumdari"`, boya `obsidyen_kor` (`#141214 / #241a18 / #d65a28 / #ff8a48`, `bitis: "zirhli"`), özel yelken `kara_lotus.webp` (`float: 0.04`).
     - 4 kademeli filo: **SV.2 Kül Lotusu Gözcüsü** (`maxHp: 130, bazHasar: 7, olcek: 1.40`) → **SV.3 Kor Lotus Akıncısı** (`maxHp: 220, bazHasar: 10, olcek: 1.10`) → **SV.4 Gölge Lotus Korveti** (`maxHp: 300, bazHasar: 13, olcek: 1.44`) → **SV.6 Kara Lotus Hükümdarı** (`maxHp: 460, bazHasar: 17, olcek: 1.52`) — `1d0f01e` dengesiyle; alarm kademesi canı çarpmaz.
  2. **Uzak Doğu Tarikatı (`uzak_dogu`, Ada 1 — `[445, -170]`):** 3 kademeli filo (`SV.3–SV.6`, `dogu_cunk`).
  3. **Kara Kanlı Kızılbaşlar (`kizilbas`, Ada 5 — `[475, 390]`):** 3 kademeli yüksek risk/ödül filosu (`SV.4–SV.7`, `pirate_storm`).
- **Aile Savunma, Sınır & Nam Kuralları:**
  - Haritada **yalnızca 3 korsan ailesi** bulunur, bunun dışında bağımsız NPC yoktur (`NPC_TANIM = []`). Oyun temelde **PvP odaklı** olduğundan haritada normalde **toplam 15 aktif NPC** (aile başı `5` kalıcı gemi: `1` Gözcü + `2` Akıncı + `1` Muhafız + `1` Sancak Gemisi; kırmızı alarmda en fazla `+1` muhafız, `MAX_AILE_NPC = 6`, `MAX_TOPLAM_NPC = 18`) bulunur. Tüm aile gemileri adanın liman ağzından (`limanX/limanZ`, `shared/aileler.js`) doğar; oyuncu vurmayı bırakınca 7 sn sonra rakip aile gemisiyle savaşa geri döner.
  - Tüm aile gemileri yalnızca **kendi ana ada limanından** doğar, kalesinin etrafında dairesel hikâye devriyesi atar, yalnızca kendi ailesinin bayrak/yelken armasını taşır ve savaşlarda `58–76m` borda yörüngesi + `gemiAyirAdim` (`24m` fiziksel, `54m` pruva kaçınması) ile birbirinin içine girmeden manevra yapar. Sınır düelloları ekstra gemi üretmeden mevcut Akıncı gemileri arasında `1v1` gerçekleşir.
  - **Filo Rolleri & Aile Dayanışması (`aileDestekAdim`, 1 Hz, 0 ağ paketi):** Her kalıcı gemi bir rol taşır (`gozcu`, `akinci`, `sancak`, `muhafiz`); Muhafız savaşta değilken Sancak Gemisi'ne `34–88m` refakat eder. Bir aile gemisi savaşınca (rakip aile NPC'si, yerel ya da çevrimiçi oyuncu) güç dengesi (`can × saniyelik hasar`, `170m`) hesaplanır: düşman %10 güçlüyse en yakın boşta aile gemisi yardıma koşar (savaş başına en fazla `2`, ailede en az `1` gemi kaleyi bekler, yalnız kendi `takipMax` alanı içi); yardımcı olmadan da dost taraf `1.6×` üstünse yardımcı devriyesine döner.
  - **Takılma Bekçisi (`shared/sim.js`):** Devriye hedefi varılana kadar korunur (`wt = mesafe/9 + 3`, `5–28 sn`); gerçekte `<1.2 m/sn` ilerleyen gemi `2.5 sn` sonra yeni kaçış noktası seçer, kıyı tamponu `5m → 2m → 0.6m` gevşer; kaçınma dümeni gemiyi asla karaya çevirmez.
  - Gemiler haritaya rastgele dağılmaz; her aile kendi ada kalesinin devriye ve takip sınırına (`takipMaxR`) sıkı bağlıdır.
  - Oyuncu bir aile kalesine yaklaştıkça veya saldırdıkça alarm kademesi yükselir, daha büyük gemiler doğuş efektiyle (`fx.gemiDogus` + `ses.npcDogus`) üretilir ve ganimet artar.
  - Bir aileden batırılan gemi sayısına göre oyuncu bazlı **Aile Düşmanlığı** ve **Korsan Namı** artar.
  - Aileler arası sınır çatışmaları belirli aralıklarla kontrollü dozda gerçekleşir.

## 3. Savaş, Menzil, İsabet & Hata Korumaları
- **Menzil & İsabet (`shared/ekipman.js`, `shared/sim.js`):**
  - **Altın Top:** `menzil: 82`, `isabet: 80` (**%20 sapma**).
  - **İnci Top:** `menzil: 108`, `isabet: 80` (**%20 sapma**).
  - İsabet zarı (%80) tuttuğunda mermi doğrudan güverte içine sıkı oturur (`[-2.1, 2.1]`), ıska (%20) suya düşer.
- **Yarım Menzil Yakın Çatışma Bonusu:**
  - Hedef mevcut topların maksimum menzilinin yarısı ve içindeyse (`d <= menzil * 0.5`): **+%25 kritik isabet şansı** ve **+%15 kritik hasar (`kritikHasarC = 1.15`)** uygulanır; nişan yayı kor turuncusu yanar.
- **Batık Gemi / Batık NPC Sıfır Hasar Kuralı (`server/src/rooms/DenizOdasi.ts`, `client/src/render/gulleHavuz.js`):**
  - Bir oyuncu veya NPC battığı anda havadaki tüm mermileri ve hedeflerde bıraktığı alev yanması (DoT) `mermiVeYanmaTemizle` ile anında silinir.
  - Simülasyon adımında mermi/mayın vuruşları NPC yapay zekâsından **önce** işlenir; ölü saldırgan mermileri sunucu ve istemcide çift kilitlidir.
  - Zıpkın atışı sunucu-yetkilidir (`zipkin` mesajı); istemci çevrimiçi modda yerel NPC ölümü uygulamaz.
- **Yelken Float Sistemi & Adım Adım Kilit (`client/src/envanter.js`, `client/src/tersane.js`, `client/src/render/gemi.js`, `client/src/render/yaratiklar.js`):**
  - 3 kademeli float isimleri **`Yıpranmış` (`0.44`) → `Tuz Görmüş` (`0.22`) → `Tersaneden Yeni Çıkmış` (`0.04`)** olarak kilitlidir (en temiz/parlak `Tersaneden Yeni Çıkmış`; görsel ve oyun içi sıra asla ters çevrilmez). *Neden:* Eski `SV.1 Açık Deniz / SV.2 Tuz Görmemiş / SV.3 Tersane Çıkışı (Efsanevi)` metinleri tekrarlı kalabalık yaratıyordu.
  - **Sıkı Adım Adım Kilit (`elitYelkenSiraAcikMi` / `elitYelkenTamMi`):** Bir sonraki Elit Yelken seviyesini (`2.–10. Seviye`) açmak için önceki **tüm** seviyelerin 3 float kademesi (`3/3`, `Tersaneden Yeni Çıkmış`) tamamlanmış olmalıdır; `yelkenKademeAl` ve `paketTak` çift kilitlidir. *Neden:* Elit Gemi alan oyuncuların ara seviyeleri atlayıp doğrudan 10. seviyeye geçmesini engellemek için.
  - **Özel Koleksiyon & Kuzey Özel Gemiler (`elitSinifGemiMi` / `elitGemiyeSahipMi`):** Ana Elit Gemi ile aynı kategoridedir — Elit Yelken takabilir ve `[Z] → 🎨 Gövde Boyası` ile 3 renkli gövde boyasını online senkronlu kullanabilir. *Neden:* Koleksiyon/özel gemi alanların elit kozmetik haklarını korumak için.
  - **Online Elit Yelken Ön Flok & Arka Randa Eşitlemesi:** Uzak gemilerde (`uzakKaptanYelkenGuncelle`) ön dik ve arka yelkenler (`M.yelkenDuz`) yerel gemiyle birebir aynı baskın kumaş rengi (`gorselKumasRengi`), önbellekli kumaş dokusu (`flokDokusuAl`) ve yüzey/parıltı (`roughness: .56`, `metalness: .08`) değerleriyle çizilir. *Neden:* Uzak gemilerde `yd.map = null` ve statik `temelRenk` kaldığından farklı oyuncular aynı yelkeni farklı tonda görüyordu.
- **8 Seviyeli Ek Güverte Sistemi (`shared/ekipman.js`, `shared/sim.js`, `server/src/rooms/DenizOdasi.ts`, `client/src/tersane.js`, `client/src/main.js`):**
  - `GUVERTE_SAYISI = 8`, `MAX_BORDA_SLOT = 30` (Elit Gemi `10+10+5` + 8 İnci Güverte `+16/+16` = `57` top; salvo başı görsel mermi sayısı havuz güvenliği için max `8`, toplam hasar %100 korunur).
  - `4×2` V1 ızgarada (`1. Güverte`–`8. Güverte`, `.ylk-pips` noktaları yok, `116×116px` kare ikonlar + sağda `248px` `Toplam Kazanım`) her yuvada 2 seçenek vardır:
    - **Ahşap Güverte (`4.500 Altın`, `20 Batma`):** Borda `+1` top (`+1 Sol / +1 Sağ`), `+%1` hız, `+%2` gövde canı, `%0.5` hasar engelleme.
    - **İnci Güverte (`120 İnci`, `60 Batma`, Ahşaptan yükseltilebilir):** Borda `+2` top (`+2 Sol / +2 Sağ`), `+%2` hız, `+%4` gövde canı, `%1.25` hasar engelleme.
  - **Batma Dayanıklılığı & Bağımsız Yuvalar (`GUVERTE_DAYANIKLILIK`, `guverteCanlar`, `guverteBatmaAzalt`, `guverteSat`):** Her oyuncu batışında (çevrimiçi & çevrimdışı, `oyuncuBattiGuverteIsle`) kurulu güverteler `-1` düşer, `0`'a inen güverte otomatik batar. Kurulu güverteler birbirinden bağımsızdır (ön sıradaki yuva satılsa/batsa bile sonraki güverteler silinmez); boşa çıkan fazla toplar `fazlaToplariCantaAt()` ile güvenle çantaya alınır. Her kurulu güverte kalan dayanıklılığına orantılı iadeyle **`Güverteyi Sat`** ile satılabilir.
  - **Sade Güverte Arayüzü:** `İnci Kurulu`, `Ahşap Kurulu`, `Üst Kademe` metinleri yasaktır. Satılan/boş yuvalar karartılmış siyah-beyaz zemin + **zincir katmanı (`⛓️`)** ve **`Kapalı`** etiketiyle gösterilir (kurulu Ahşap `20/20` ile karışmaz). Sağda yalnızca **`Toplam Kazanım`** paneli, altta **`X / 20`** veya **`X / 60 batmaya karşı dayanıklıdır.`** metni ve aksiyon butonları yer alır; tekli güverte statları hover tooltip ile gösterilir.
  - `guverteHizEk` (`gemiAdim`) ve `guverteHasarEngel` (`isabet`) hem yerel simülasyonda hem 20 Hz Colyseus sunucusunda senkron çalışır.
- **Envanter `[Z] → Toplar` (`78×78px` İstifli 3-Bölmeli Borda Sistemi — `client/src/envanter.js`, `client/index.html`):**
  - Üstte 3 eşit bölme: **`Sol Borda`**, **`Orta Borda`**, **`Sağ Borda`** (başlıkta yalnızca borda adı + en sağda V1 `dolu / kapasite` rozeti; `[Q]/[W]/[E]`, `Hasar/Menzil` ve `Doldur` kalabalığı yok), altta **`Çanta Deposu`** (`cantaBosSlotAl` dinamik genişler, 65+ top taşmaz).
  - Aynı tip toplar yan yana tekrar etmez; tek **`78×78px`** tam kare PBR ikonun sağ alt köşesinde adet rozeti (`.istif-sayi`) yazar.
  - Kontroller: **Sağ tık** 1 adet çıkarır/takar (`Shift + Sağ tık` tüm istif); **Sol tık sürükle-bırak** (Çanta ↔ Borda, Borda ↔ Borda) birden fazla top taşırken V1 **Miktar Seçici** (`#top-aktar-modal`: kaydırıcı + `1 / Yarısı / Tümü`) açar (`Shift + Sürükle` doğrudan taşır).
  - **Top Önizleme Tooltip & Punto Standardı:** `148×148px` büyük kare ikon, V1 `Georgia` + `-apple-system` puntoları (eski `--korsan` gotik fontu kullanılmaz), **`Top Başı Hasar`** (sapma yüzdesi yazılmaz), **`İsabet Yüzdesi`**, **`Kritik İsabet Olasılığı`** ve **`Kritik Hasar`** ayrı satırlarda gösterilir; `2 Top = 1 Gülle` ve `Sol tık sürükle...` ipucu satırları kaldırılmıştır. `[B]` ve `[Z]` bakiye barı AoE2 sade stilde yalnızca `Altın` ve `İnci` gösterir (`3. Seviye Denizci` gösterilmez).

## 4. Harita & Ada Kuralları
- **Takımada Genişliği (Kare Harita Sınırı — Sabit):** **`1.200m × 1.200m`** (`HARITA_YARI = 600`, `x ∈ [-600, +600]`, `z ∈ [-600, +600]`) — tüm mevcut ve gelecek haritalar aynı kare kenar uzunluğuyla ve 3D görsel deniz sınır çizgisiyle üretilir.
- `shared/adaMaskeleri.js`, ada merkez koordinatlarını doğrudan `ADALAR` dizisinden okur.
- **Ada Görselleri:** Mevcut `.webp` ada görselleri kullanıcının açık onayı olmadan değiştirilmez.
- **Kilitlenen 2.5D Tropikal Ada & Deniz Standardı (Onaylandı):**
  - Stil: Pirate Storm × Windward × AoE4 (sıcak altın kumsal, eğik palmiyeler + kaktüs + sıcak gölgeler, mavi kiremitli taş kale & kahverengi ahşap liman evleri, ahşap iskeleler, doğal girintili yarımada/koy şekilleri).
  - Kıyı & Deniz Uyumu: `deniz.js` tropikal turkuaz (`#0f758a` ↔ `#21919e`, `sigRenk: #30a8a6`, `disGolge * 0.16`) + `scripts/ada_seffaf_isle.py` (kuru kumsal %100 net, dış boyalı turkuaz suya `28px` yumuşak erime) + `MPAY = 0.60`, `blurPx = 6px`, liman taban ölçeği `225m` (`Demir Taç 287m`, `Kara Falez 259m`, `Fener Kalesi 234m`).
  - Demir Taç Başkent Dili (Seçenek 3 → V3-B Onaylandı): Batı kayalık burunda yanan taş fener + dar turkuaz kanalı aşan çok kemerli taş köprü + kemerli şehir kapısı, kıvrımlı taş rıhtım duvarı + 5 ahşap iskele, yelken bezi çadırları, dumanlı taş demirci, kumsalda kızakta yarım ahşap gemi + ahşap tersane vinci + marangozhaneler ve arkaya/yukarı doğru kademeli yükselen 20+ evli şehir + tepe mavi çatılı surlu kale.
  - **Map 1 Kilitli Paket (`client/public/map1/map1.json`):** Başlangıç Limanı `liman1_demir_tac.webp` (V3-B) · 2. Liman `liman2_kara_falez.webp` (Kara Falez V2) · 3. Liman `liman3_fener_kalesi.webp` + 3 doğal küçük/boğaz adası (`ada4`, `ada5`, `ada6`). Arşiv: `V2-A`, `V2-B (Surlu Şehirler)`, `V3-A` (`client/public/test-adalar/arsiv/`).
  - **Map 2 Kilitli Paket (`client/public/map2/map2.json` — *Donmuş Kuzey Fiyordu*):** Yerelde 4K Upscayl (`upscayl-standard-4x`) + `scripts/ada_seffaf_isle_kar.py` — Tek Ana Liman `liman1_buzul_tersanesi.webp` (3706×2035) + 5 gerçekçi karlı ada (`ada2_karli_kale_fener`, `ada3_kereste_degirmen`, `ada4_gozcu_hisar_balikci`, `ada5_kis_pazari`, `ada6_buzul_zirve`).
  - **Ada Shader & Kar Standardı:** Map 1 ve Map 2 ada doygunluğu sabit **`1.12`** (Map 3 ve sonrası `1.15`); tüm adalar her zaman yerelde **4K Upscayl** yüklenir. Map 2 kar yağışı **`620` tanecik sabit**, doğal 6 kollu kristal doku, **boyut `5.6` (Tipi `6.4`), opaklık `0.96` (Tipi `1.0`)**, **rüzgârla savrulmasız**; ayrıca Map 2'de normal zamanda da sinematik organik kış sisi (`RingGeometry(52, 680)` + 3-oktav gürültü; Tipi'de yoğunlaşır) aktiftir. *Neden:* Eski `RingGeometry(184, 620)` Tipi'de keskin dairesel sis kenarı oluşturuyordu.
  - **Map 2 Ayrı Agresif NPC, Sektör Dağılımı & Kar Güllesi:** Her haritanın NPC sistemi ayrıdır (`shared/npcHarita.js`). Map 2'de liman koruma kalkanı yoktur (yalnız ana liman koyu NPC yaklaşma mesafesi `122m` korunur); `18` buz grisi (`kuzey_filo`) gövdeli NPC 10 geniş açık deniz sektörü + 8 dış ada koridoruna (`bolgeX/bolgeZ/bolgeR`, %78 bölgesel / %22 harita geneli rota) yayılır, 4K 1:1 `kuzey_flama.webp` yelkeniyle dolaşır ve kar topu güllesi (`1.88×` boyut, mat kar beyazı + kar tozu izi) sıkar. *Neden:* Rastgele harita kiriş rotaları NPC'leri `(0, 0)` merkezinde topluyordu. Alt bar **Slot 6 `GÜLLE`** kutusundan yukarı açılan `62×62px` seçici (`#gulle-secici-yukari`, `z-index: 85`) + Envanter `[Z]` → `Gülleler` sekmesiyle **Kar Güllesi** (`+%15` buz hasarı + 3.6 sn yavaşlatma) seçilir.
  - **Admin Ada Ölçekleyici (`client/src/main.js`):** Teker teker ada seçip canlı metre bazlı genişlik ve `(x, z)` ayarı yapar, kopyalanabilir JSON kodu üretir (`map2.json` ana limanı `365m` bu araçla kalibre edildi). *Neden:* Ada oranlarını tahmin yerine oyun içinde canlı ölçerek kesinleştirmek için.
  - **Kalıcı 7 Duraklı Harita Üretim Standardı (`docs/HARITA_URETIM_STILI.md`):** Bundan sonraki tüm haritalar (3. Viking Fiyordları → 4. Akdeniz → 5. Baharat Yolu → 6. Uzak Doğu → 7. Final) yerelde 4K Upscayl, veri-odaklı `mapN.json` paketi, ada başına görev verici, haritaya özel yeni gülle/gemi/yelken, farklı saatlerde benzersiz koleksiyon düşüren Boss'lar (`%33` en çok hasar / `%25` son vuruş / `%5` eşik yedeği, max 2 kazanan; Float birleştirme `3×SV.1 → SV.2`, `8×SV.1 → Zirve`) standardıyla üretilir.
  - **Harita NPC & Boss Görsel Arşivi (`client/public/mapN/npcler/`):** Her haritanın tüm NPC ve Boss gemilerinin temiz 3D görselleri kalıcı olarak `client/public/mapN/npcler/` klasöründe düzenli adlarla (`1_...png`, `2_...png` vb.) tutulur. Kullanıcı bir haritanın NPC'lerini görmek istediğinde oyuna girip tek tek görüntü almak yerine doğrudan bu yerel klasörden getirilir.

## 5. Performans Standartları (Değişmez)
- **Hedef:** 120+ FPS, sıfır takılma, Zero-GC nesne havuzları (pool), tek seferlik önbellekli 3D prototipler ve materyaller.
- Sunucu tarafı 20 Hz + Uzamsal Izgara AOI; gereksiz per-frame `new THREE.*` veya büyük broadcast paketleri ekleme.

- Mini harita yalnız istemcide, zaten gelen AOI verisinden çizilir (sunucuya 0 paket): FPS'ten bağımsız `10 Hz`, sekme gizliyken çizim yok, dinamik katman dizi üretmez.

## 6. Çalışma Tarzı & Git Güvenliği
- **Önizleme & Seçenek Alışkanlığı (KRİTİK):** Büyük görsel, tasarım, ada, gemi veya mekanik değişikliklerinde tek taraflı uygulama yapma; **önce önizleme hazırla ve kullanıcıya seçenekler sun**, onay/seçim sonrası uygula.
- **Hızlı İterasyon Akışı (KRİTİK):** Küçük arayüz/tasarım düzeltmelerini önce yerelde (`http://localhost:5173`, anlık Vite HMR) seri uygula; kullanıcı "canlıya al / yükle" dediğinde tek hamlede `npm run build` → seçili `git add` → `origin main` push → Render canlı yayın yap (küçük rötuşlarda gereksiz tarayıcı ekran görüntüsü ve tekrarlı Render beklemesi yapma).
- **Dil:** Kısa, net, doğrudan Türkçe cevaplar; referans verilen dosyalar tıklanabilir `file://` bağlantılarıyla verilir.
- **Tasarım Dili — `V1 Arayüz`, HUD & Punto Kararlılığı:**
  - Yetenek Ağacı `[K]`, Elit Yelkenler `[Z]`/`[B]`, 10 Seviye Güverteler `[B]` ve Tersane Gemiler `[B]` için kalıcı standart: oyma ahşap + antik pirinç çerçeve, `--v1-serif` (`Georgia`) Title Case başlıklar, `-apple-system` net gövde metni, altta barok pirinç detay/aksiyon bandı (`.ylk-detay` / `#sk-detay`).
  - **5'erli Aşağı Dizilen Grid & Net Seviye Adları:** Elit Yelkenler ve Güverteler yatay kaydırma yerine **5 sütunlu aşağı akan ızgara** (`.ylk-track`) ve `SV.1` yerine **`1. Seviye` – `10. Seviye`** başlıklarını kullanır.
  - **Punto Kararlılığı (Sabit Ölçek):** `11px` (rozet/alt etiket) · `12px` (seviye, açıklama, kademe butonları) · `13px` (`İnci` & `Altın` bakiye, kart adı, aksiyon butonu; `tabular-nums` + `toLocaleString('tr-TR')`) · `17px` (detay başlığı); `250İ` yerine `250 İnci` yazılır. *Neden:* Karışık `9.5px–13.5px` boyutlar ve `Cinzel` bakiye sayıları gözü yorup tutarsızlık yaratıyordu.
  - **Onaylı HUD & Alt Bar 1:** Sol üstte AoE2 tarzı sade **Seviye + Altın + İnci** çubuğu (gereksiz kontrol yazıları ve Map 2'de Map 1 aile efsanesi kapalı; Admin tek açılır `⚙ Admin Test` butonu altında). Alt Bar 1: **7 oyma maun slot** (`1: Kalkan`, `2: Mayın`, `K: Yetenek`, `B: Tersane [orijinal çapa]`, `Z: Envanter`, `6: Gülle ▲`, `R: Tamir`; Zıpkın ve Rüzgâr kaldırıldı; ikonlar Tersane antik-altın çizgi stilinde). `#liman-btn` can barı ve gülle seçiciyle çakışmaması için `bottom: 176px; z-index: 12` olarak sabitlidir.
  - **Onaylı Eşya İkon Tasarım Dili (Sinematik Koyu 3D PBR — Gelecek Tüm İtemler İçin Standart):**
    - Karikatürize/mobil dış çizgili ikonlar **asla** üretilmez; tüm eşya ikonları (`256×256` WebP, 1:1 tam kare dolgu, sıfır metin) oyunun koyu gerçekçi PBR diliyle üretilir: ıslak koyu meşe/abanoz kalaslar, dövme demir/bronz/gümüş metal patina ve koyu obsidyen (`#090c12`) üzerinde yüksek kontrastlı renkli ışık (Altın/Ahşap eşyalarda sıcak altın-kehribar `#ffbe48`, İnci eşyalarda parlak turkuaz-sedef `#7ee4ff`).
    - **Kilitli Referans İkonlar:**
      - **Güverteler (`client/src/assets/guverte/`):** `guverte_inci.webp` (Seçenek 8 — içeriden turkuaz-inci ışıklı heybetli zırhlı lumboz & ıslak güverte kalasları) + `guverte_ahsap.webp` (birebir aynı açı ve siluetin kasıtlı olarak daha sönük/mütevazı, küçük toplu, kısık loş ışıklı eşi — İnci Güverte belirgin şekilde hedef/ihtişam ürünü kalır).
      - **3 Kademeli Top Seti (`client/src/assets/toplar/`, satın almada ve envanterde tam `78×78px` dolgu):**
        - `top_demir.webp` (SV.1 Demir Top — başlangıç 4-libre küçük/mütevazı kalibre ham dökme demir, sıfır parlama),
        - `top_altin.webp` (SV.2 Altın Top — orta kalibre mütevazi mat eskitme bronz/altın, loş sıcak ışık),
        - `top_inci.webp` (SV.3 İnci Top / `İnci C` — **ANA REFERANS İKON**; iri heybetli kalibre, oymalı gümüş şeritler ve turkuaz-inci ışıklı namlu/sis).
    - **Kilitli `İnci Top` (`top_inci.webp`) Ana Tasarım Dili (Gelecek Tüm Top / Silah / Ekipman Serileri İçin Zorunlu Şablon):**
      - **Referans Dosya:** `client/src/assets/toplar/top_inci.webp` — yeni her top/silah veya kademeli ekipman ikonu üretilirken doğrudan görsel referans olarak bağlanır.
      - **Yön & Duruş (Değişmez):** Kundak/kuyruk **sol-altta**, namlu/uç **sağ-yukarı (`~32–35°` diyagonal 3/4 kahraman açısı)** bakar; hafif alttan yukarı bakan (*low-angle heroic*) kamera ile ağırlık ve heybet verilir. Aynı serideki tüm kademeler **istisnasız aynı yön, aynı açı ve aynı zemin hizasında** üretilir.
      - **Kadraj & Zemin:** 1:1 tam kare (`256×256` WebP, `object-fit: cover`, sıfır metin/çerçeve), nesne karenin ~%85'ini doldurur. Alt %25'te ışık rengini keskin yansıtan **ıslak koyu abanoz/meşe güverte kalasları**, üst/arka planda saf obsidyen karanlık (`#070b10`) ve nesne gerisinde yumuşak atmosferik sis bulunur.
      - **Kalibre & Işık Hiyerarşisi:** Alt kademe ince kalibre + ham mat metal + sıfır parlama; orta kademe orta kalibre + mütevazi eskitme patina + karanlık namlu + kısık yansıma; zirve/özel kademe (`İnci Top` ve gelecek harita topları) iri heybetli kalibre + kabartma metal şerit + namlu içi ve şeritlerden taşan keskin tema ışığı (İnci: `#7ee4ff`) + ıslak tahta yansıması taşır.
    - *Neden:* `54×54px`, `78×78px` ve `100×100px` kutucuklarda yön karmaşası olmadan tek bakışta net okunurluk, kademeler arası hissedilir kalibre/prestij sıçraması ve tüm oyun ikon paketleriyle %100 AAA görsel bütünlük sağlar.
- **Git Güvenliği:**
  - **Asla `git add -A` kullanma** — yalnızca üzerinde çalışılan dosyaları tek tek stage et.
  - Proje içindeki eski/takipsiz deneme dosyalarını (`client/boya-tezgahi.html`, `client/public/modeller/`, `client/src/boyaTezgahi.js`, `client/src/render/renkliGemi.js`, `secenekler/ada_konseptleri/`, `varliklar/`) izinsiz stage etme.
  - **Korunan Etiket ve Dallara Asla Dokunma:** `v-canli-lagun`, `yedek-canli-lagun`, `v-faz-oncesi`, `yedek-faz-oncesi`.
