# 10 · Harita & Ada — Ortak Kurallar
**Bağlı paketler:** 50 (deniz/atmosfer), işin map paketi (11 / 12 / 13), 40 (haritaya özel NPC), 72 (görev verici)

## ⚠ EN ÖNEMLİ: Oyun içi harita ID'si ↔ klasör adı
Kod haritaları yeniden sıraladı; klasör adları eski sırada kaldı. Karıştırma:

| Oyun ID (`shared/haritalar.js`) | Ad | Görsel klasörü | Ada maskesi | Paket |
|---|---|---|---|---|
| `map1` (3. Durak) | Unutulmuşların Adası · liman **Başkent Tersanesi** | `client/public/unutulmuslar/` (`flow4k/`) | `shared/adaMaskeleriUnutulmuslar.js` | 11 |
| `map2` (2. Durak, parçalarla açılır) | Donmuş Kuzey Fiyordu · liman **Buzul Kraliyet Tersanesi** | `client/public/kuzey/` | `shared/adaMaskeleriKuzey.js` | 12 |
| `map3` (1. Durak, başlangıç) | Adalar Denizi · Santorini · liman **Santorini Limanı** | `client/public/map1/` (!) | `shared/adaMaskeleri.js` `HAM_MASKELER` | 13 |

- Giriş şartları `shared/ilerleme.js` `haritaGirisKontrol` içindedir; atlas, geçit, ticaret seferi ve `haritaGecis` hep bunu kullanır.
- Haritalar arası geçiş: `buzGecidi` alanı ya da atlas; ikisi de istemcide `haritaGecis` (`client/src/main.js`) ile biter. Atlas (`atlastanGecis`) gemi batıkken, savaş kilidinde (15 sn) ve ambarda yük varken kapalıdır. Yükle ya da savaşta geçitten geçen gemi yeni haritada limana değil `gecitGiris` noktasına, kalan canıyla çıkar (sunucu: `onJoin` `gecittenGir`, `hpOran`).

## Kurallar (V1 §4'ten taşındı)
- **Takımada Genişliği (Kare Harita Sınırı — Sabit):** **`1.200m × 1.200m`** (`HARITA_YARI = 600`, `x ∈ [-600, +600]`, `z ∈ [-600, +600]`) — tüm mevcut ve gelecek haritalar aynı kare kenar uzunluğuyla ve 3D görsel deniz sınır çizgisiyle üretilir.
- `shared/adaMaskeleri.js`, ada merkez koordinatlarını doğrudan `ADALAR` dizisinden okur.
- **Ada Görselleri:** Mevcut `.webp` ada görselleri kullanıcının açık onayı olmadan değiştirilmez.
- **Kilitlenen 2.5D Tropikal Ada & Deniz Standardı (Onaylandı):**
  - Stil: Pirate Storm × Windward × AoE4 (sıcak altın kumsal, eğik palmiyeler + kaktüs + sıcak gölgeler, mavi kiremitli taş kale & kahverengi ahşap liman evleri, ahşap iskeleler, doğal girintili yarımada/koy şekilleri).
  - Kıyı & deniz uyumu (deniz renkleri, şeffaf kesim, `MPAY`, `blurPx`, liman taban ölçekleri) → `50-deniz-atmosfer.md`.
- **Doğal 4K Ada Üretim Standardı (GÜNCEL — Yerel Upscayl Yok):** Ada görselleri Google Flow üzerinden **`Nano Banana 3` · `21:9` en-boy oranı · doğrudan `4K` indirme** ile alınır ve `scripts/ada_seffaf_isle*.py` ile şeffaf `.webp` yapılır. Yerelde `upscayl-bin` ile büyütme artık **kullanılmaz** (`Unutulmuşların Adası` `flow4k/` standardı tüm yeni adalarda geçerlidir).
- **Ada Shader & Kar Standardı:** Map 1 (`Unutulmuşlar`) doygunluğu `1.15`, Map 2 ve Map 3 doygunluğu `1.12`; kilitlenen adalar doğrudan Google Flow **Doğal 4K (`Nano Banana 3 · 21:9`)** olarak yüklenir. (Kar yağışı ve kış sisi → 12.)
- **Admin Ada Ölçekleyici (`client/src/main.js`):** Teker teker ada seçip canlı metre bazlı genişlik ve `(x, z)` ayarı yapar, kopyalanabilir JSON kodu üretir (`map2.json` ana limanı `365m` bu araçla kalibre edildi). *Neden:* Ada oranlarını tahmin yerine oyun içinde canlı ölçerek kesinleştirmek için.
- **Kalıcı 7 Duraklı Harita Üretim Standardı (`docs/HARITA_URETIM_STILI.md`):** Bundan sonraki tüm haritalar (3. Viking Fiyordları → 4. Akdeniz → 5. Baharat Yolu → 6. Uzak Doğu → 7. Final) Google Flow **Doğal 4K (`Nano Banana 3 · 21:9`, yerel Upscayl yok)**, veri-odaklı `mapN.json` paketi, ada başına görev verici, haritaya özel yeni gülle/gemi/yelken, farklı saatlerde benzersiz koleksiyon düşüren Boss'lar (`%33` en çok hasar / `%25` son vuruş / `%5` eşik yedeği, max 2 kazanan; Float birleştirme `3×SV.1 → SV.2`, `8×SV.1 → Zirve`) standardıyla üretilir.
- **Harita NPC & Boss Görsel Arşivi (`client/public/mapN/npcler/`):** Her haritanın tüm NPC ve Boss gemilerinin temiz 3D görselleri kalıcı olarak `client/public/mapN/npcler/` klasöründe düzenli adlarla (`1_...png`, `2_...png` vb.) tutulur. Kullanıcı bir haritanın NPC'lerini görmek istediğinde oyuna girip tek tek görüntü almak yerine doğrudan bu yerel klasörden getirilir.
- **Büyük Dünya Haritası (`[M]`) Parşömen Stili (Kilitli · Stil C):** Korsan Sığınağı Hazine Haritası tarzı (yıpranmış meşe masa, hançer, halat, sıcak fener, pirinç pusula, Kraken, sepya-kömür mürekkep parşömen) kalıcı referans olarak `client/public/atlas/referans_stil_c_korsan_siginagi.jpg` ve `docs/HARITA_URETIM_STILI.md` §4'e kaydedildi; 7 haritaya ölçeklenecek şekilde geliştirilecek.

## Kod haritası
| Dosya / fonksiyon | Ne yapar |
|---|---|
| `shared/haritalar.js` → `HARITALAR`, `HARITA_SIRASI`, `HARITA_PARCALARI`, `haritaBul`, `gecerliHaritaId` | Tek kaynak harita kaydı: adalar `[x, z, yarıçap]`, `adaGorsel` (url/genişlik/ayna/karlı), `liman` (başlangıç, güvenli alan), `limanKoruma`, `doygunluk`, `karYagisi`, `tipiDestek`, `auroraDestek`, `buzGecidi`, `atlasKonum`, `girisHikaye` |
| `shared/adaMaskeleri*.js` → `haritaKaraTestiAl`, `sunucuKaraKur` | Piksel-doğru kara çarpışma maskeleri (base64) |
| `shared/sim.js` → `HARITA_YARI`, `ADALAR`, `LIMAN`, `limanda`, `limanYakinMi`, `simHaritaSec`, `karaAyarla`, `karaYenile`, `karada`, `yolBul`, `gorusAcik` | Simülasyonun harita bilgisi; `limanda` haritanın `limanKoruma` alanına bakar |
| `shared/sim.js` → `limanOndenMi` · `client/src/main.js` → `limanGirisKilidi` · `client/src/render/dunya.js` → `limanGirisCizgisiKur` · `client/src/miniharita.js` → `limanMuhru` | **Liman girişi yalnız önden (2026-12-27):** liman ekranı, gemi `guvenli` dairesinde olup dairenin ortasını araya kara girmeden görürse açılır. Denizdeki kesikli çizgi yalnız liman ağzındaki yaydır (±110°), bütün haritalarda çizilir; adanın arkası çizilmez. Koruma dairesi (`limanda`, `limanYakinMi`) değişmedi, sunucu kuralı aynı. Mini haritada liman altın çapalı mühürdür. Yeni haritada ek ayar gerekmez, `liman.guvenli` liman ağzına konur. |
| `client/src/render/dunya.js` | Çoklu harita 2.5D ada görsel kayıt defteri, ada çizimi |
| `client/src/render/adaYukle.js`, `adaIsci.js`, `adaMaske.js` | 4K görseli işçide çözer; sığlık maskesi, kara ızgarası, mini harita küçük resmi |
| `client/src/dunyaHaritasi.js` | `[M]` büyük dünya haritası (atlas), ilk giriş hikâye penceresi, tipi/aurora kontrolcüsü |
| `client/src/miniharita.js` | Mini harita (bkz. 03) |
| `client/src/main.js` → `haritaGecis`, `haritaHudGuncelle`, `adaOlcekYenile`, `aoUygula`, `aoIlkKaydet` | Harita geçişi ve Admin Ada Ölçekleyici |
| `shared/npcHarita.js` → `haritaNpcTanimlari` | Haritaya özel NPC listesi (bkz. 40) |
| `scripts/ada_seffaf_isle.py`, `_kar.py`, `_icdeniz.py` | Ada görsellerini şeffaflaştırma |
| Önizleme: `client/ada-deniz-test.html`, `karli-adalar-test.html`, `unutulmuslar-test.html`, `adalar-seviye-onizleme.html` | Bağımsız ada/harita sahneleri |

## ⚠ Kod farkları
- V1 "Map 1 & Map 2 doygunluk `1.12`, Map 3 ve sonrası `1.15`" diyor; kodda `map1` (Unutulmuşlar) `doygunluk: 1.15`, `map2` `1.12`, `map3` (Demir Taç) `1.12`. Kural klasör sırasına göre yazılmış; oyun ID'sine göre okununca tutarlı.
- `map2` açıklaması "3 harita parçası birleşince açılır" diyor ama `HARITA_PARCALARI` yalnızca 2 parça içeriyor (Lotus I. Parça, Kızılbaş II. Parça) — Uzak Doğu Tarikatı Map 1'den çıkarıldığı için. Açılma koşulunu değiştirmeden önce kod ve kullanıcıyla doğrula.
