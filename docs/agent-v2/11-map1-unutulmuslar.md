# 11 · Map 1 (oyun ID `map1`)
> Ad kararı (2026-12-28): haritanın adı **Amazon**. Eski adı Unutulmuşlar; kod kimliği `map1` ve `unutulmuslar` klasör/dosya adları değişmedi.
**Bağlı paketler:** 10 (ID ↔ klasör tablosu!), 50 (Amazon atmosferi), 40 (Lotus & Kızılbaş aileleri), 72 (Rodrigo de Solis)

## ⚠ GÜNCEL (2026-12-26): harita baştan yapıldı
Ayrıntı: `docs/UNUTULMUSLAR_HARITASI.md`. Aşağıdaki eski bölümler yalnız tarihçedir; ada, konum ve liman bilgileri artık geçersiz.
- 18 ada, resimler `client/public/amazon/`, yerleşim `shared/amazonYerlesim.js`, kara maskesi `shared/adaMaskeleriAmazon.js` (üçü de pişiriciden çıkar, elle düzenlenmez).
- Deniz: `camDenizi.js` → `AMAZON_HAVA`. Yağmur ve gök gürültüsü: `amazonAtmosfer.js` (`orman` parametresi).
- Liman: başlangıç `(-290, -495)`, güvenli alan merkezi `(-290, -500)`, `r: 74`.
- **NPC'ler kapalı:** `shared/npcHarita.js` → `NPC_KAPALI_HARITALAR`. Görevler olduğu gibi durur.
- Kullanıcı bina taşlarında sarı istemiyor; tek damla sesi istemiyor.

## ESKİ harita · kurallar (V1 §4'ten taşındı — V1'de "Map 3" adıyla geçer)
- **Map 3 Kilitli Paket (`client/public/unutulmuslar/unutulmuslar.json` — *Amazon*, Aztek/İnka Yağmur Ormanı):** Doğal 4K (`Google Flow Ultra Nano Banana 2.1 · 21:9`) + `scripts/ada_seffaf_isle.py` — 8 ana ada (Başkent Tersanesi `flow_l_kita` + 7 Aztek/İnka tapınak/boğaz/cenote/şelale adası, 5'inde altından geçilebilen 2 katmanlı boyalı köprü `*_kopru_ust.webp` + `gecitler`) + 4 dış 4K parça (`1200×1200m`, `doygunluk: 1.15`). Atmosfer standardı: ince eğik yağmur + `220` gerçek ölçekli (`1.15–2.6m`) deniz damla halkası + çift darbeli sert şimşek & kararan bulut gölgeleri + liman üstü ve harita geneli 2D renkli papağan sürüleri + saf Web Audio (`şıp-pıt` tekil damlalar, yaprak rüzgârı, anlık 3 katmanlı gök gürültüsü, 10 Amazon hayvanı: 7 kısa kuş + ağaç kurbağası + nadir jaguar & uluyan maymun). Önizleme sahnesi: `client/unutulmuslar-test.html` (`client/src/unutulmuslarTest.js`).

## ESKİ harita · kodla doğrulanmıştı (`shared/haritalar.js` → `HARITALAR.map1`)
- 12 ada: 0 Başkent Tersanesi `[-192,-421]` · 1 Obsidyen Boğaz & Asma Köprü · 2 **Kara Lotus Hanedanı** (Aztek Güneş Piramidi) `[-345,-45]` · 3 Güney Altın Güneş Rasathanesi · 4 El Dorado Jaguar Şelalesi · 5 Kutsal Turkuaz Cenote · 6 İnka Kavisli Teras & Kemer · 7 **Kara Kanlı Kızılbaşlar** (Doğu Rasathane) `[296,259]` · 8–11 küçük `lego_*` kayalar.
- Liman: başlangıç `(-153, -344)`, güvenli alan `r: 74`, `limanKoruma: true`. Liman ekranı yalnız bu ön güvenli havuzdan açılır (`main.js` → `limanGirisAlaniMi` = `limanYakinMi`; adanın arkasından/yanlarından giriş yok, 2026-12-14). Limandayken üst bar ve üst menü liman ekranının üstünde kalır (`body.liman-acik`).
- Buz Geçidi → Map 2: `(90, -530)`, `r: 34`.
- NPC aileleri: yalnız **Kara Lotus** ve **Kızılbaşlar** (`MAP1_AILELERI = [LOTUS, KIZILBAS]`). Sancak gemileri batırılınca Kuzey Haritası parçaları düşer (`HARITA_PARCALARI`).
- Atmosfer kodu: `client/src/render/amazonAtmosfer.js` (bkz. 50).

## ⚠ Fark
- V1'de bu harita "Map 3" olarak, "8 ana ada + 4 dış parça" diye anlatılıyor; kodda `map1` ve 12 ada kaydı var (8 büyük + 4 `lego_*`). Aynı şey.
