# 30 · Gemi Gövdeleri, Gemi Modelleri, Tripo, Elit & Koleksiyon
**Bağlı paketler:** 20 (`maxHp`, `zirh`, `hasarC`, `menzilEk`, `olcek` → hasar ve vuruş kutusu), 31 (yelken/arma), 32 (atölye), 22 (`solKap/sagKap/onKap` + güverte)

## Gemi modeli = savaş statı (`shared/ekipman.js` → `GEMI_MODELLERI`)
| id | ad | maxHp | zırh | solKap | hasarC |
|---|---|---|---|---|---|
| `korvet` | Hızlı Korvet | 265 | 3 | 6 | 1.06 |
| `kalyon` | Savaş Kalyonu | 410 | 6 | 10 | 1.14 |
| `elit_gemi` | ELİT GEMİ | 560 | 9 | 13 | 1.22 |
| `altin_kartal`, `altin_kartal_v2`, `buz_ejderha`, `lotus_ozel`, `mor_kraken`, `suikastci` | Özel koleksiyon | 600 | 10 | 13 | 1.24 |
| `sis_hayaleti_amiral` | Sis Hayaleti Amiral | 550 | 8 | 13 | 1.23 |
| `kraliyet_avci_3` | Kraliyet Avcı Clipper III | 540 | 7 | 13 | 1.20 |
- Ek alanlar: `hizEk`, `donusEk`, `menzilEk`, `olcek` (vuruş kutusu `9×olcek` / `3.8×olcek`!), `sagKap`, `onKap`, `govdeTip`, `armaDna`, boya. Kuzey özel gemileri: `KUZEY_OZEL_GEMILER` (`shared/kuzeyIcerik.js`).
- Sınıf kontrolleri: `elitSinifGemiMi`, `elitGemiyeSahipMi`, `govdeBoyanabilirMi` (`shared/ekipman.js`).
- Model değişince statlar: sunucu `ekipmanUygula` (`gemiModeli`), istemci `gemiModeliUygula` (`main.js`) — ikisi de güncellenmeli.

## Çizim (kod)
| Yer | Ne |
|---|---|
| `client/src/render/gemi.js` | GLB gövde motoru (`glbGovdeYerlestir`, `glbBoyaUygula`, `glbUcGrubaAyir`), prosedürel gövde (`GOVDE_TIPLERI`, `gemiGovdeYap`), arma/yelken (`yelkenArmasiYap`, `YELKEN_DNA_SECENEKLER`, `uyumluDnaUret`), `gemiYap`, `gemiArmasiDegistir`, `govdeBoyaUygula`, `kaplamaUygula`, malzemeler `M`, `HD_MESE_*` |
| `client/src/render/namlular.js` | Gerçek top namlusu uçları (alev/duman/gülle çıkış noktası) — yeni gövdede namlu konumları buraya eklenir |
| `client/src/render/yaratiklar.js` | NPC/uzak kaptan gemileri (`aileNpcGemisi`, `uzakKaptanGemisi`, `bossGemisi`), uzak boya `govdeBoyaCoz`, `uzakKaptanBoyaGuncelle` |
| `client/src/render/gemiPortre.js` | Profil/HUD için 55° gemi portresi |
| `client/public/modeller3d/` | GLB gövdeler |

## Kurallar (V1 §6'dan taşındı) — Tripo `Akıllı Ağ (Quad)` 3D Gemi Gövdesi & AAA Yelken Altyapısı — Kalıcı Öğrenimler (Neden → Sonuç, `docs/TRIPO_GEMI_GOVDELERI.md`)
- **1) `Akıllı Ağ (Quad)` Zorunludur, `HD Model` Yasaktır:** *Neden:* `HD Model` 500K rastgele üçgenden 5K'ya kör kırptığı için toplar eriyip korkuluklar yamuluyor. *Sonuç:* Her zaman **`Nano Banana 3 / Google Flow 4K (16:9)` → Tripo `Akıllı Ağ` → `Dörtgen (Quad)` (`4.000–5.000 Quad` = `8K–10K` üçgen; en karmaşık sancak gemisinde tavan `7.000 Quad`, `20.000 Quad` asla!) → `Doku (20 kredi · 2K PBR · Aydınlatmayı kaldır: Açık)` → `Dışa Aktar GLB (sıkıştırmasız)` → yerelde 4K JPEG varsa `2K q=88` (`~1.3 MB`) optimizasyon**.
- **2) Sadece Çıplak Gövde (Tripo) + AAA Kod Yelken (`gemi.js`) Hibrit Standardı:** *Neden:* Komple gemiyi (yelkenli) Tripo'dan çıkarınca yelkenler kadraja sığmak için oyuncak gibi küçük/küt kalıyor, ince halatlar kırılıyor ve 1–10. Seviye Elit Yelken / Float değişimi iptal oluyor. *Sonuç:* Tripo'dan yalnızca **direksiz/yelkensiz/halatsız/susuz gövde** (düz açık nötr koyu gri orta güverte) üretilir; yelken ve arma `client/src/render/gemi.js` AAA motoruyla çizilir (**3D trapez merdiven halatları, oymalı 8 dikmeli gözcü sepetleri, 2 kademeli ahşap direk + konik halat bağlı serenler, `16×16` rüzgâr kumaşı, üst gaff + alt buma randa, altın bordürlü çatal savaş bayrağı, 11 yelken kesimi, 7 pruva/flok seçeneği**).
- **3) `sRGB → Linear` Kararma Koruması (`gemi.js`):** *Neden:* `sahne.js` `LinearEncoding` kullanırken `GLTFLoader` Tripo dokusunu `sRGBEncoding` okuyup tüm gövdeyi `2.2×` karartıyordu. *Sonuç:* `glbUcGrubaAyir` içinde `srcMat.map.encoding = THREE.LinearEncoding` ve `detayTex.encoding = THREE.LinearEncoding` kilitlidir.
- **4) 3-Materyalli Boya Ayrımı (`glbUcGrubaAyir`) & Siyah Heykel Tuzağı:** *Neden:* Motor sıcak altın pikselleri (`(r - b) > 0.11 && sat > 0.22`) otomatik `Grup 2 (Süsleme & Şerit)` yapar; bu yüzden boyada `Şerit/Altın` `#000000` seçilirse altın pruva heykeli de siyaha döner, gövde kahverengi çizilirse gövde de şeride karışır. *Sonuç:* Promptlarda gövde **soğuk mat kömür-meşe / dövme çelik**, güverte **nötr koyu arduvaz gri**, süslemeler **sıcak antik altın** tutulur; altın heykel korunacaksa `Altın/Süsleme` siyaha çekilmez veya `↺ Orijinal Doku` kullanılır.
- **5) Kullanıcının Gemi Silueti & 55° Heroic Detay Standardı (Kilitli):** *Neden:* Gerçekçi 1:1 oranlarda pruva heykeli ve normal toplar 55° kamerada küçük kalıp flok gölgesinde kayboluyor; kısa gövdeler heybetini kaybediyor. *Sonuç:* Tüm yeni gemiler **uzun ve yırtıcı** (`hedefBoy >= 26.8–32.4m`, `Kartal/Kuzgun` boyundan daha kısa olmaz), **ön pruvası hem öne hem havaya doğru zarifçe/heybetle yükselen (soaring upward-forward prow)**, **`~2.1×` heroic iri pruva heykelli** (`Pruva Açık / Floksuz` veya `Kısa Yüksek Flok` ile açıkta) ve **55° kameradan net görünen iri/geniş kırmızı içli + altın çerçeveli top yuvalı ve kalın, büyük çıkık dökme demir namlulu (`1.8×–2×` heroic top)** olarak doğrudan görselden üretilir.
- **6) Kalıcı Arşiv & `★ Tripo Gövdeler` Rafı:** İndirilen her Tripo gövdesi `client/public/modeller3d/` altında saklanır (`kuzgun_amiral.glb`, `kartal_amiral.glb`, `kartal_amiral_3x.glb` vd.), `namlular.js` + `gemi.js` içine eklenir ve `client/onizleme.html` tepesindeki **`★ Tripo Gövdeler`** rafında toplanır. İlk Özel Koleksiyon gemisi **`Altın Kartal`** (`altin_kartal`, `kartal_amiral_3x.glb`, `altin_kartal.webp`) `shared/ekipman.js`'e eklendi.
- **Özel Koleksiyon & Kuzey Özel Gemiler (`elitSinifGemiMi` / `elitGemiyeSahipMi`):** Ana Elit Gemi ile aynı kategoridedir — Elit Yelken takabilir ve `[Z] → 🎨 Gövde Boyası` ile 3 renkli gövde boyasını online senkronlu kullanabilir. *Neden:* Koleksiyon/özel gemi alanların elit kozmetik haklarını korumak için.

## ⚠ Kod farkı — renk uzayı (madde 3)
- Three.js r187'de `LinearEncoding` / `sRGBEncoding` artık yok; kodda bunlar geçmiyor. Güncel kod (2026-12-12, eski görünüm geri getirildi): `ColorManagement.enabled=false`, `sahne.js` `R.outputColorSpace = THREE.LinearSRGBColorSpace`; `gemi.js` içinde `srcMat.map` ve `detayTex` `NoColorSpace` (eski LinearEncoding ile aynı), eski 3-materyal boya `glbEskiUcluMateryal`. Ayrıntı 99. Madde 3'ün **amacı** (Tripo gövdesinin kararmaması) geçerli; uygulama yeni API ile yapılır. Renk uzayına dokunmadan önce tüm gövdelerde kararma testi yap.

## Kalıcı kullanıcı tercihi (hafızadan)
- Gemiler açılışta kendi yelken/gövdesiyle başlamalı ve uzakta (diğer oyuncuların ekranında) birebir aynı görünmeli — tekrarlayan hata, özellikle dikkat.
- Sıradaki iş: Tripo 20 gövde planı (`docs/TRIPO_GEMI_GOVDELERI.md`), kredi onayı bekliyor.
