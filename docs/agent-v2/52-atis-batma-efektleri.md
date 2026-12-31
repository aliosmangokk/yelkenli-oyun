# 52 · Atış ve Batma Efektleri / Animasyonları
**Bağlı paketler:** 23 (gülle türleri), 61 (atış/batış sesleri), 03 (havuzlar), 20 (hasar yazısı değerleri), 60 (hasar yazısı/HUD dili)

## Kod haritası
| Yer | Ne |
|---|---|
| `client/src/render/gulleHavuz.js` | Zero-GC 120 gülle havuzu + InstancedMesh (3 draw call); `kritikSans` vb. alanlar gülle nesnesinde taşınır |
| `client/src/render/namlular.js` | Gerçek namlu uçları — alev, duman, gülle ve fitil buradan çıkar |
| `client/src/render/efektler.js` (`fx`) | `namlu`, `fitil`, `patlama`, `sicrama`, `yangin`, `kritik`, `kalkanKivilcim`, `gemiPatlamasi`, `gemiDogus`, `gulleIzi`, `yaz` (hasar yazısı), `canCubugu`, `kalkanBalonu` |
| `client/src/main.js` → `gulleEkle`, `ekFlashEkle`, `bordaAtesi`, `salvoYazi`, `topluHasarEkle`, `salvoHasarBas`, `salvoBitti`, `hasarEkrana`, `vurusCross`, `odulEkrana`, `batti` | Atış akışı, toplu hasar yazısı, vuruş işareti, batış sahnesi |
| `client/src/render/ozelTopEfekt.js` (`ofx`) | Dört efsanevi topun isabet patlamaları, yankı gülleleri, Har izi (`harIzi`), Şarapnel'in komşu gemiye sıçraması (`sarapnelHedef`: uçuş süresi uzaklıkla uzar, yolunda kor ve duman kalır, parça gövdeyi delip öteki yandan fırlar). `sarapnelHedef` uçuş süresini döner; `varinca` çarptığı an çalışır: kehribar yazı (`.h-yazi.sicrama`), parlama, yalpa. Bar o ana dek `canCubugu.beklet` ile eski yerinde durur, gerçek can hemen işler. Parça havuzu `PARCA` 36.000, `HACIM` 256: 16 kaptan × 3 hedef aynı anda ölçüldü (hedef başına yaklaşık 650 parça); efekte parça eklenirse yeniden ölç. Yalnız kullanılan kadarı çizilir, havuz sönünce baştan dolar. Borda ateşi oyunun kendi `fx.namlu`'sudur, yalnız rengi değişir (`NAMLU_RENKLERI`). Ruh Yankısı'nda yalnız yankı salvosu mavidir |
| `client/src/main.js` → `ozelSalvolar`, `ozelIsabet`, `ozelSarapnel` | `ates` mesajındaki top türü `sid` ile saklanır, `vurus` gelince oradan okunur. Bütün kaptanların salvosu kalabalıkta da tam efektle çizilir (kullanıcı kararı 2026-12-30); sade efekte düşürme |
| `client/src/render/hedefKiskaci.js` | **Saklanan öge, oyuna bağlı değil:** gemiyi saran dört parçalı altın işaret. Kullanıcı beğendi, ileride kullanılacak. Büyük etki alanı çemberini istemedi. Bakmak için `ozel-top-efekt-onizleme.html?top=sarapnel&kiskac` |
| `client/src/render/kayitliSu.js` | **Batan geminin suyu (normal ve kritik).** Bir kez hesaplanmış su kaydı (`client/public/efekt/patlama-suyu.bin`) ekran kartında oynatılır. `main.js` → `patlamaSuAc` (batış), `KRITIK_SU` (kritik: enkaz köpüğün üstünde yüzer, `parca()` düşen her parçaya su kaldırır), `SU_DENIZ` (haritanın deniz rengi; yeni harita buraya eklenir). Kaydı yeniden üretme: `node tools/patlama-suyu/uret.mjs`. Önizleme: `client/patlama-suyu-onizleme.html` |
| `client/src/render/batisSu.js` | **Yalnız yedek:** kayıtlı su yüklenemezse oynar. Normal batışta kırık köpük dalgası (havuz 6, batış başına 1 çizim). `main.js`, `fx.gemiPatlamasi`'nı sarar: su sıçraması (`v41.final`, yalnız `deniz`) + bu dalga. Düz mavi/sarı `suHalkasi` batışta kullanılmaz (kullanıcı kararı) |
| `client/src/render/kameraSinematik.js` | Sinematik kamera (`docs/SINEMATIK_AKICILIK.md`) |
| `client/src/render/isaretler.js` | Nişan yayı (yarım menzilde kor turuncusu), menzil çemberi, gemi halkaları |
| `client/src/render/yaratiklar.js` → `zipkinEfektKur`, `ficiYap` | Zıpkın halatı, mayın |
| Önizleme | `client/ozel-top-efekt-onizleme.html`, `client/batis-su-onizleme.html`, `client/batma-onizleme.html`, `batma-sinematik-onizleme.html`, `batis-aaa-onizleme.html`, `kritik-zincir-onizleme.html`, `hasar-altbar-onizleme.html`, `odul-onizleme.html`, `public/efekt-secim.html` |

## Kurallar (V1'den)
- Salvo başı görsel mermi sayısı havuz güvenliği için max `8`; toplam hasar %100 korunur (bkz. 20, 22).
- Batan geminin havadaki mermileri ve yanması anında silinir (`mermiVeYanmaTemizle`) — görsel de buna uymalı (bkz. 20).
- NPC batınca ödül görünümü (barut dumanı halesi + Deri Altın Kesesi, `3.45 sn`) → 61.
- Yarım menzilde nişan yayı kor turuncusu yanar (bkz. 20).

## Kalıcı kullanıcı tercihi (hafızadan)
- Top atış geri dönüş noktaları: eski etiketler V1 `589edf4`, V2 `8b6e499`; güncel atış efekti etiketleri **`atis-efekti-v2`** (`0fa2cac`, flash düzenlemesi öncesi) ve **`atis-efekti-v2.1`** (+%8 boyut, +%15 beyaz ışık çekirdeği & namlu ışığı, ×1.25 sinematik süre, `0.84` yayılım); arka arkaya atış ritmi korunacak.
- Kamera: orijinal direkt kamera takibi (`takipYayAktif: false`) — izinsiz değiştirilmez (commit `ea43b4b`).
