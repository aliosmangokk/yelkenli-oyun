# 61 · Ses Efektleri
**Bağlı paketler:** 52 (atış/batış anları), 26 (satın alma), 11 (Amazon ortam sesleri)

## Kod haritası
| Yer | Ne |
|---|---|
| `client/src/ses.js` | Sinematik savaş & gerçek korsan foley ses motoru; kayıtlar `fetch` + `decodeAudioData` ile önbelleğe alınır |
| `client/src/assets/ses/` | Ses kayıtları (`hazine_sandik.mp3`, `satinal_sikke.mp3`, …) |
| `client/src/main.js` | Çağrılar: `ses.top`, `ses.isabet`, `ses.havai`, `ses.kritik`, `ses.batma`, `ses.sicrama`, `ses.kalkan`, `ses.tamir`, `ses.zipkin`, `ses.fitil`, `ses.hazine`, `ses.ganimet`, `ses.satinAl`, `ses.npcDogus`, `ses.topYukselt`, `ses.yelkenTak`, `ses.esyaSec`, `ses.tik`, `ses.vurusTik`, `ses.isaret`, `ses.saatKulesiCani`, `ses.tipiRuzgar`, `ses.ruzgar`, `ses.gemiGicirti`, `ses.ortamGuncelle`, `ses.seviye`, `ses.seviyeAyarla`, `ses.ac`, `ses.acik` |
| `client/src/render/amazonAtmosfer.js` | Map 1 saf Web Audio ortam sesleri (bkz. 11) |
| Önizleme | `client/satinal-ses-onizleme.html`, `top-ses-onizleme.html`, `kus-sesleri-onizleme.html`, `public/test-ses/` |

## Kurallar (V1 §6'dan taşındı) — Onaylı Korsan Foley Ses & Ganimet Standardı (`client/src/ses.js`, `client/src/assets/ses/`)
- Elektronik/mobil osilatör melodileri kullanılmaz; gerçek foley ses kayıtları önbellekli (`AudioBuffer`) çalınır.
- **Oyun İçi Tüm Eşya Satın Alımları (`ses.satinAl()` → `satinal_sikke.mp3` / Cash 4):** Tersane, Yelken, Top, Güverte, Cephane ve Lonca dahil tüm oyun içi item alımlarında `0.40 sn` kısa ve kuru gerçek altın sikke geçişi (`Cash 4`) kullanılır; top/eşya alırken veya NPC batarken orta ekranda `"Top: Demir Top / İnci Top"` vb. yazı gösterilmez.
- **NPC / Boss / PvP Ganimeti (`ses.hazine()` → `hazine_sandik.mp3` / Ses 3 + Seçenek 3 Görünüm):** NPC batınca ödül sandık beklemeden anında verilir; orta/üst bildirim kutusu açılmaz, yalnızca batan geminin 3D konumunda `3.45 sn` boyunca yumuşak barut dumanı halesi ve Deri Altın Kesesi (`Seçenek 3`) yükselir, kısık/dengeli seviyede gerçek demir sandık mandalı & altın sesi (`Ses 3`) çalar.
- **Havai Fişek Güllesi:** `ses.havai(tur, s, oncelik)`; `tur` = `havaiFx.isabet`'in döndürdüğü: 1 küçük vuruş (`havai_vurus_1–3.ogg`, rastgele) · 2 büyük patlama (`havai_patlama.ogg`) · 3 gemiyi batıran (`havai_batis.ogg`, daha uzun ve tok). Çalınca `ses.isabet` çalmaz, `ses.batma` yine çalar. Kayıtlar CC0 gerçek havai fişek, top ve gemi parçalanma seslerinden kurulur: `python3 scripts/havai-ses.py`. Dört renk patlamasının anı görüntüyle aynıdır (`havaiFinal`); birini değiştiren ötekini de değiştirir.
- NPC doğuşu `ses.npcDogus` (bkz. 40).
- **Şarapnel sıçraması ("fiuvvv, zınk"):** `ses.sarapnelUcus(s, kalkis, ucus, benim)` → `sarapnel_ucus.wav` (ıslık, parça çarpınca biter) + `sarapnel_saplanma.wav` (çelik, tam çarpma anında). Islık vuruştan yaklaşık 5 dB kısık kalır. Kayıtları `node scripts/sarapnel-ses.mjs` üretir. `sarapnelTik` yalnız yanda gemi yokken çalar.
