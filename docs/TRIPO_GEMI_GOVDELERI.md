# Tripo ile 20 Gemi Gövdesi: Yapılacaklar

Tarih: 2026-12-08 · Durum: plan, hiçbir üretim başlatılmadı

**Neden:** Oyundaki bütün oyuncu ve NPC gemileri bugün 3 gövde dosyasını paylaşıyor: `obsidyen_korvet`, `obsidyen_amiral`, `elit_uzun_amiral`. Gemiler boy, renk ve yelkenle ayrılıyor.

## Yapılacaklar

- [ ] **1. 20 gövdenin listesini onayla.** Öneri aşağıda.
- [ ] **2. Tripo'da kalan krediyi ve planı kontrol et.** Bakiyeyi buradan okuyamıyoruz, Tripo Studio'dan bakılacak.
- [ ] **3. Ortak çizim kalıbını hazırla.** Bütün gövdeler aynı açı, ışık ve stilde olsun.
- [ ] **4. Bir deneme gövdesi üret.** Aynı görselden Smart Mesh P1 ve P2 çıkar, oyun kamerasında yan yana karşılaştır, yöntemi seç.
- [ ] **5. 20 referans görseli üret.** Google Flow ile. Görseller onaylanmadan 3D üretime kredi harcanmaz.
- [ ] **6. Görsellerden ön, arka, sol ve sağ görünüm çıkar.** Yönleri gözle kontrol et.
- [ ] **7. 3D gövdeleri 5'erli 4 partide üret.** Her partiden sonra kontrol ve onay.
- [ ] **8. Dosyaları oyuna hazırla.** Üçgen, doku ve dosya boyu sınırına indir.
- [ ] **9. Her gövdeyi ayarla.** Boy, en, su hattı, yön, direk ve yelken yeri (`glbGovde` alanları).
- [ ] **10. Top namlusu noktalarını ölç.** `client/src/render/namlular.js` içine her gövde için satır ekle, yoksa atış yaklaşık yerden çıkar.
- [ ] **11. Önizleme sayfası hazırla.** 20 gövde gerçek denizde, yelkenli ve boyalı.
- [ ] **12. Onaylananları gemilere bağla.** `shared/ekipman.js` ve `shared/npc/`.
- [ ] **13. Hız testi yap.** 10'a 10 savaşta kare hızı ve ilk açılış süresi. Oyuncu yalnız gördüğü gövdeleri indirmeli.

## Önerilen 20 gövde

| No | Gövde | Nerede |
|---|---|---|
| 1 | Klasik Şalopa | Harita 1, oyuncu |
| 2 | Hızlı Korvet | Harita 1, oyuncu |
| 3 | Savaş Kalyonu | Harita 1, oyuncu |
| 4 | Elit Gemi | Harita 1, oyuncu |
| 5 | Sancak Amiral Gemisi | Koleksiyon |
| 6 | Sis Hayaleti Amiral | Koleksiyon |
| 7 | Kara Lotus gemisi | Harita 1, NPC ailesi |
| 8 | Uzak Doğu cunkı | Harita 1, NPC ailesi (6. durakta da kullanılır) |
| 9 | Kızılbaş akıncısı | Harita 1, NPC ailesi |
| 10 | Kogge | Donmuş Kuzey |
| 11 | Buzkıran | Donmuş Kuzey |
| 12 | Kuzey İmparatoru | Donmuş Kuzey |
| 13 | Yağmur ormanı akıncısı | Unutulmuşların Adası |
| 14 | Güneş Tapınağı sancak gemisi | Unutulmuşların Adası |
| 15 | Drakkar | Viking Fiyordları |
| 16 | Kadırga | Akdeniz |
| 17 | Galeas | Akdeniz |
| 18 | Dhow | Baharat Yolu |
| 19 | Atakebune | Uzak Doğu |
| 20 | İmparatorluk Zırhlısı | Final |

13 ve 14 yeni öneridir. Diğerleri oyunda veya `HARITA_URETIM_STILI.md` rotasında var.

## Neden → Sonuç Öğrenimleri (2026-12-08 Deneyimleriyle Kilitlendi)

| Konu | Neden (Yaşanan Sorun / Deneyim) | Sonuç (Kalıcı Kural) |
| :--- | :--- | :--- |
| **Tripo `Akıllı Ağ` vs `HD Model`** | `HD Model` ~500K rastgele üçgen üretip 5K'ya kör kırptığı için toplar eriyip korkuluklar yamuldu. | Her zaman **`Akıllı Ağ` → `Dörtgen (Quad)` (`4.000–5.000 Quad` = `8K–10K` üçgen; max `7.000 Quad`, `20.000 Quad` yasak)** → **`Doku (20 kredi · 2K PBR · Aydınlatmayı kaldır: Açık)`** → **`GLB (sıkıştırmasız)`**. |
| **Çıplak Gövde + AAA Kod Yelken** | Komple yelkenli gemi çizdirince yelkenler kadraja sığmak için oyuncak gibi küçük/küt kaldı, ince halatlar Tripo'da kırıldı, Elit Yelken/Float değişimi kapandı. | Tripo'dan **sadece çıplak gövde** (direk, yelken, cıvadra, halat, su yok; orta güverte düz açık). Yelkenler `gemi.js` AAA motoruyla (3D merdiven halatları, oymalı gözcü sepetleri, konik serenler, `16×16` kumaş, gaff randa, çatal savaş bayrağı, 11 kesim, 7 pruva) çizilir. |
| **`sRGB → Linear` Kararması** | `sahne.js` `LinearEncoding` kullanırken `GLTFLoader` Tripo dokusunu `sRGBEncoding` okuyup gövdeyi `2.2×` kararttı. | `gemi.js` `glbUcGrubaAyir` içinde `srcMat.map.encoding = THREE.LinearEncoding` ve `detayTex.encoding = THREE.LinearEncoding` sabitlendi. |
| **3-Materyal Boya & Siyah Kafa** | `glbUcGrubaAyir` sıcak altın pikselleri `Grup 2 (Süsleme)` sayar; `Şerit/Altın = #000000` seçilince altın kartal kafası da siyaha döndü. | Promptta gövde **soğuk mat kömür-meşe/çelik**, güverte **nötr koyu arduvaz gri**, süslemeler **sıcak antik altın** çizilir. Altın pruva korunacaksa `Altın/Süsleme` siyaha çekilmez veya `↺ Orijinal Doku` kullanılır. |
| **55° Kamera & Pruva/Top Oranı** | Gerçekçi 1:1 oranlarda pruva heykeli ve normal toplar 55° kamerada küçük kalıp ön flok gölgesinde kayboldu; kısa gövdeler sönük kaldı. | Yeni gemiler **uzun & yırtıcı** (`hedefBoy >= 26.8–32.4m`), **ön pruvası öne ve havaya doğru yükselen (soaring upward-forward prow)**, **`~2.1×` iri pruva heykelli** (`Pruva Açık / Kısa Yüksek Flok` ile açıkta) ve **iri kırmızı içli/altın çerçeveli yuvalardan çıkan kalın büyük namlulu (`1.8×–2×` heroic top)** olarak doğrudan görselden üretilir. |
| **Dosya & Boyut Optimizasyonu** | Tripo 4K gömülü JPEG ile GLB `4.4 MB` geliyor; 20 gemide ağ yükü şişer. | Geometriye dokunmadan yalnız gömülü doku `2048×2048 JPEG q=88` indirilir → **`~1.3 MB`** (~%70 küçülme, 0 görsel kayıp). |

## Kalıcı Arşiv & Simülasyon Rafı (`★ Tripo Gövdeler`)

Tüm Tripo gövdeleri `client/public/modeller3d/` altında saklanır, `client/src/render/namlular.js` + `client/src/render/gemi.js` (`GOVDE_TIPLERI`) içine işlenir ve `client/onizleme.html` tepesindeki **`★ Tripo Gövdeler`** rafında otomatik listelenir:

- `elit_uzun_amiral.glb` (`4.534` üçgen · `718 KB` · mevcut Ana Elit Gemi)
- `elit_tek_kalip.glb` (`3.8k` üçgen · `1.2 MB` · klasik tek kalıp)
- `kuzgun_amiral.glb` (`9.513` üçgen · `1.33 MB` · `Akıllı Ağ Quad` · `+%50` büyütülmüş kuzgun pruva)
- `kartal_amiral.glb` (`8.831` üçgen · `1.33 MB` · `Akıllı Ağ Quad` · `1×` orijinal kartal pruva)
- `kartal_amiral_3x.glb` (`8.831` üçgen · `1.33 MB` · `Akıllı Ağ Quad` · **`2.1×` altın oran kartal pruva — `Altın Kartal` Özel Koleksiyon aktif**)
- `elit_uzun_pruva.glb` (`8.869` üçgen · `1.35 MB` · `Akıllı Ağ Quad` · uzun yükselen mızrak pruva · kaynak: `2c4bef32`)
- `dev_top_kalyon_1.glb` (`9.553` üçgen · `1.33 MB` · `Akıllı Ağ Quad` · ağır dev top bataryalı kalyon · kaynak: `1a8c8937`)
- `dev_top_firkateyn_2.glb` (`9.375` üçgen · `1.26 MB` · `Akıllı Ağ Quad` · uzun pruva + iri toplu fırkateyn · kaynak: `64c67926`)
- `dev_top_avci_3.glb` (`8.814` üçgen · `1.26 MB` · `Akıllı Ağ Quad` · ince avcı gövde + uzun pruva · kaynak: `e171e17d`)
- `dev_top_amiral_4.glb` (`9.296` üçgen · `1.25 MB` · `Akıllı Ağ Quad` · koyu zırhlı çelik dev top bataryası · kaynak: `8036a77a`)
- `dev_top_sancak_5.glb` (`8.447` üçgen · `1.27 MB` · `Akıllı Ağ Quad` · görkemli altın sancak gövde + iri toplar · kaynak: `a752b824`)
- `altin_melek_amiral.glb` (`9.330` üçgen · `1.34 MB` · `Akıllı Ağ Quad` · kanatlı altın melek/denizkızı pruva + 7'şer dev bronz top · kaynak: `195b85ae-2`)

## Kilitli Master Prompt Şablonu *(Nano Banana 3 / Google Flow 4K · 16:9)*

Kullanıcının onaylı stili: **uzun gövde + öne ve havaya doğru yükselen heybetli pruva + iri `2×` heroic toplar + düz açık güverte + sıfır direk/yelken/su** (aşağıdaki `[TEMA/HEYKEL]` değiştirilerek yeni gemiler türetilir):

```text
3D game asset studio render of a bare historical 17th-century elongated elite warship hull ONLY, built with bold heroic isometric game proportions (Age of Empires IV meets Pirate Storm) for unmistakable clarity from a high 55-degree overhead camera, ZERO black cartoon ink outlines. LONG, SLEEK, COMMANDING HULL SILHOUETTE: extra-long, fast, muscular dark warship hull (never short or stubby) with cool matte blackened charcoal-oak planking reinforced by dark riveted hammered-steel armor strakes, rich warm burnished antique-gold decorative sheer rails, and a tall sculpted gilded stern castle crowned with three oversized ornate brass lanterns. DRAMATIC FORWARD-AND-UPWARD SOARING PROW: the entire front bow sweeps boldly far forward and rises proudly high upward into the air like a soaring royal prow, culminating at its high forward-thrusting tip in a MASSIVE, oversized (2.1x heroic scale) fiercely sculpted [PROW FIGUREHEAD, e.g. gleaming antique-gold & dark forged-iron imperial eagle head with sweeping layered golden wings hugging both bow cheeks]. EXTRA-LARGE HEROIC BROADSIDE CANNONS: a clean symmetrical broadside row of 9 OVERSIZED, prominent large square armored gunports with deep dark-crimson interiors, thick antique-gold frames, and extra-chunky, thick, long dark cast-iron cannon barrels (2x heroic isometric scale) protruding boldly far outward so every single cannon and gunport reads unmistakably from 55 degrees above. CLEAN OPEN DECK: completely flat, long, uncluttered neutral dark slate-grey wooden planked center top deck ready for masts. Elevated 35-degree 3/4 front-right isometric studio hero angle (soaring prow pointing front-right, stern back-left), entire elongated hull and high soaring prow completely uncropped with generous empty margin on all four sides, clean curved keel bottom floating cleanly. Seamless flat solid light neutral grey studio background, soft even diffuse studio lighting, photorealistic AAA PBR craftsmanship. Strictly NO masts, NO sails, NO bowsprit pole, NO rigging, NO ropes, NO flags, NO crew, NO water, NO waves, NO pedestal, NO base, NO glowing neon or fantasy magic, NO text.
```

## Tahmini kredi (2K dokulu)

| Yöntem | Bir gövde | 20 gövde |
|---|---|---|
| Smart Mesh P1 | 35 + 10 = 45 | 900 |
| Smart Mesh P2 | 100 + 10 = 110 | 2.200 |

Bunlar Tripo'nun referans fiyatları; hesaptan düşecek tutar farklı olabilir. Beğenilmeyip yeniden üretilen her gövde ayrıca kredi harcar. Deneme gövdesi iki yöntemle yaklaşık 155 kredi.
