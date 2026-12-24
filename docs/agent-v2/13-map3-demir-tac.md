# 13 · Map 3 (oyun ID `map3`) — Demir Taç Suları
**Bağlı paketler:** 10 (ID ↔ klasör: görseller `client/public/map1/` içinde!), 50, 04

## Kurallar (V1 §4'ten taşındı — V1'de "Map 1" adıyla geçer)
- Kıyı & deniz uyumu (tropikal turkuaz, liman taban ölçekleri `Demir Taç 287m`, `Kara Falez 259m`, `Fener Kalesi 234m`) → `50-deniz-atmosfer.md`.
- Demir Taç Başkent Dili (Seçenek 3 → V3-B Onaylandı): Batı kayalık burunda yanan taş fener + dar turkuaz kanalı aşan çok kemerli taş köprü + kemerli şehir kapısı, kıvrımlı taş rıhtım duvarı + 5 ahşap iskele, yelken bezi çadırları, dumanlı taş demirci, kumsalda kızakta yarım ahşap gemi + ahşap tersane vinci + marangozhaneler ve arkaya/yukarı doğru kademeli yükselen 20+ evli şehir + tepe mavi çatılı surlu kale.
- **Map 1 Kilitli Paket (`client/public/map1/map1.json`):** Başlangıç Limanı `liman1_demir_tac.webp` (V3-B) · 2. Liman `liman2_kara_falez.webp` (Kara Falez V2) · 3. Liman `liman3_fener_kalesi.webp` + 3 doğal küçük/boğaz adası (`ada4`, `ada5`, `ada6`). Arşiv: `V2-A`, `V2-B (Surlu Şehirler)`, `V3-A` (`client/public/test-adalar/arsiv/`).

## Kodla doğrulanmış (`HARITALAR.map3`)
- 6 ada: 0 Demir Taç Başkenti `[-10,-370]` (287m) · 1 İkiz Zirve · 2 Kara Falez `[-385,-35]` · 3 Zümrüt Kemer Koyu · 4 Rüzgârlı Yel Değirmeni · 5 Güney Fener Kalesi.
- Liman başlangıç `(5, -255)`, güvenli `(5, -250) r: 72`, `limanKoruma: true`, `doygunluk: 1.12`, `buzGecidi: null`.
- Durum: `map3` artık oyunun başlangıç haritası **Santorini**'dir (bkz. 10); bu paketteki Demir Taç bilgileri eski tasarımdır, sayıları `shared/haritalar.js`'ten doğrula.
- Ada maskesi: `shared/adaMaskeleri.js` `HAM_MASKELER`.
