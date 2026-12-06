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
- **Yelken Float Sırası:** Tersane Çıkmışı en net/temiz, Tuz Görmemiş bir kademe altında yer alır (görsel ve oyun içi sıralama ters çevrilmez).

## 4. Harita & Ada Kuralları
- **Takımada Genişliği:** `YARICAP = 600` (`shared/sim.js`, `client/src/miniharita.js`); komşu adalar arası en az `215m–490m` açık deniz koridoru.
- `shared/adaMaskeleri.js`, ada merkez koordinatlarını doğrudan `ADALAR` dizisinden okur.
- **Ada Görselleri:** Mevcut `.webp` ada görselleri kullanıcının açık onayı olmadan değiştirilmez.
- **Kilitlenen 2.5D Tropikal Ada & Deniz Standardı (Onaylandı):**
  - Stil: Pirate Storm × Windward × AoE4 (sıcak altın kumsal, eğik palmiyeler + kaktüs + sıcak gölgeler, mavi kiremitli taş kale & kahverengi ahşap liman evleri, ahşap iskeleler, doğal girintili yarımada/koy şekilleri).
  - Kıyı & Deniz Uyumu: `deniz.js` tropikal turkuaz (`#0f758a` ↔ `#21919e`, `sigRenk: #30a8a6`, `disGolge * 0.16`) + `scripts/ada_seffaf_isle.py` (kuru kumsal %100 net, dış boyalı turkuaz suya `28px` yumuşak erime) + `MPAY = 0.60`, `blurPx = 6px`, liman taban ölçeği `250m` (`Demir Taç 375m`, `Kara Falez 288m`, `Fener Kalesi 260m`).
  - Demir Taç Başkent Dili (Seçenek 3 → V3-B Onaylandı): Batı kayalık burunda yanan taş fener + dar turkuaz kanalı aşan çok kemerli taş köprü + kemerli şehir kapısı, kıvrımlı taş rıhtım duvarı + 5 ahşap iskele, yelken bezi çadırları, dumanlı taş demirci, kumsalda kızakta yarım ahşap gemi + ahşap tersane vinci + marangozhaneler ve arkaya/yukarı doğru kademeli yükselen 20+ evli şehir + tepe mavi çatılı surlu kale.
  - **Map 1 Kilitli Paket (`client/public/map1/map1.json`):** Başlangıç Limanı `liman1_demir_tac.webp` (V3-B) · 2. Liman `liman2_kara_falez.webp` (Kara Falez V2) · 3. Liman `liman3_fener_kalesi.webp` + 3 doğal küçük/boğaz adası (`ada4`, `ada5`, `ada6`). Arşiv: `V2-A`, `V2-B (Surlu Şehirler)`, `V3-A` (`client/public/test-adalar/arsiv/`).

## 5. Performans Standartları (Değişmez)
- **Hedef:** 120+ FPS, sıfır takılma, Zero-GC nesne havuzları (pool), tek seferlik önbellekli 3D prototipler ve materyaller.
- Sunucu tarafı 20 Hz + Uzamsal Izgara AOI; gereksiz per-frame `new THREE.*` veya büyük broadcast paketleri ekleme.

- Mini harita yalnız istemcide, zaten gelen AOI verisinden çizilir (sunucuya 0 paket): FPS'ten bağımsız `10 Hz`, sekme gizliyken çizim yok, dinamik katman dizi üretmez.

## 6. Çalışma Tarzı & Git Güvenliği
- **Önizleme & Seçenek Alışkanlığı (KRİTİK):** Büyük görsel, tasarım, ada, gemi veya mekanik değişikliklerinde tek taraflı uygulama yapma; **önce önizleme hazırla ve kullanıcıya seçenekler sun**, onay/seçim sonrası uygula.
- **Dil:** Kısa, net, doğrudan Türkçe cevaplar; referans verilen dosyalar tıklanabilir `file://` bağlantılarıyla verilir.
- **Tasarım Dili — `V1 Arayüz`:** Yetenek Ağacı `[K]`, Yelken Sistemi `[Z]`/`[B]` ve Tersane Gemi Sistemi `[B]` için kalıcı standart — oyma ahşap + antik pirinç çerçeve, `--v1-serif` (`Georgia`) Title Case başlıklar, `-apple-system` net gövde metni, soldan sağa kare/madalyon `ADIM` kartları, ışıklı seviye noktaları, bağlantı okları ve altta barok pirinç (`.ylk-detay` / `#sk-detay`) detay/aksiyon bandı.
- **Git Güvenliği:**
  - **Asla `git add -A` kullanma** — yalnızca üzerinde çalışılan dosyaları tek tek stage et.
  - Proje içindeki eski/takipsiz deneme dosyalarını (`client/boya-tezgahi.html`, `client/public/modeller/`, `client/src/boyaTezgahi.js`, `client/src/render/renkliGemi.js`, `secenekler/ada_konseptleri/`, `varliklar/`) izinsiz stage etme.
  - **Korunan Etiket ve Dallara Asla Dokunma:** `v-canli-lagun`, `yedek-canli-lagun`, `v-faz-oncesi`, `yedek-faz-oncesi`.
