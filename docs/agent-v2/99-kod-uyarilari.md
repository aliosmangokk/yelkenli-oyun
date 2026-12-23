# 99 · Kod Uyarıları ve V1 ↔ Kod Farkları (2026-12-12 taraması)
Bu liste V2 hazırlanırken kod okunarak çıkarıldı. **Hiçbiri düzeltilmedi.** Düzeltme yalnız kullanıcı onayıyla yapılır (02).

## Olası hatalar (2026-12-12 incelendi, düzeltilmedi)
1. ~~Zincir güllesi etkisiz~~ → **Çözüldü (2026-12-12):** zincir güllesi kullanıcı kararıyla oyundan tamamen kaldırıldı (seçici, envanter, Lonca kartı, `isabet()` bonusu, sunucu `gecerliMuhimmat`).
2. **Eski istemci vuruş kolu (gerçek ama nadir).** `client/src/main.js` içinde `B.sahip === 'p'` kolu, bağlıyken `ag.npcVurusYolla` / `ag.pvpVurusYolla` çağırıyor. Bu fonksiyonlar `ag.js`'de yok. Normal çevrimiçi oyunda mermi `srv` olduğu için bu kol çalışmaz. Tek tetiklenme yolu: çevrimdışı atılan gülle havadayken `ag.js` 5 sn'lik yeniden bağlanma ile bağlanırsa `TypeError` olur. Döngü durmaz (`requestAnimationFrame` başta çağrılıyor), o karenin kalanı atlanır. (20, 71)
3. İstemci PvP vuruş kopyasının hasar formülü sunucudan farklı. Aynı ölü koldadır (madde 2), oyunu etkilemez; gerçek PvP hasarı sunucuda. (20)
4. `GULLE_HASAR_CARPANI` / `gulleCarpaniAl` kullanılmıyor (ölü kod). Değer `isabet()` ile aynı (kar 1.15). (20, 23)

## İncelendi, hata değil
- Yarım menzilde kritik şansı %60'ı aşabiliyor: bilinçli. `shared/atisMekanik.js` yorumu: "Normal Kritik Tavanı: %60 (yarım menzil hariç)".
- Map 2 "3 harita parçası": yalnız eski bir yorum (`shared/haritalar.js` `map2.acik`). Kilit mantığı `HARITA_PARCALARI.length` (2) kullanıyor.

## V1'de yazan ama kodda değişmiş olanlar
| Konu | V1 | Kod | Paket |
|---|---|---|---|
| Harita sırası | Map 1 = Demir Taç, Map 3 = Unutulmuşlar | `map1` = Unutulmuşlar, `map3` = Demir Taç (klasör adları eski) | 10 |
| Three.js | 0.128 | ^0.187.0 | 01 |
| `MAX_BORDA_SLOT` | 30 | 40 | 22 |
| `MAX_AILE_NPC` | 6 | 9 | 40 |
| Map 1 aileleri | 3 (Lotus, Uzak Doğu, Kızılbaş) | 2 (Lotus, Kızılbaş) | 40 |
| Aile ada konumları | Lotus `[-450,-165]`, Kızılbaş `[475,390]` | Lotus `[-345,-45]`, Kızılbaş `[296,259]` | 40 |
| Top menzil/isabet | Altın 82 / İnci 108, isabet 80 | V1 modu değeri; aktif V2: 90 / 130, isabet 65 / 75 (hasar oranı) | 21 |
| Renk uzayı | `LinearEncoding` kilidi | r187'de eski düzen korunuyor: `ColorManagement.enabled=false` + `LinearSRGBColorSpace` çıkış (bkz. aşağı) | 30 |
| Başkent | Demir Taç Tersanesi (Ada 0) | Açılış limanı Başkent Tersanesi (`map1`) | 04 |
| Balıkçılık (hafıza) | oyuna eklendi | yalnız önizlemede | 80 |

## Three.js r187 yükseltmesi (2026-12-12, eski `76c02db` ile yan yana karşılaştırıldı)
- Renkler soluk: `sahne.js` AgX tonlama + bloom. Kapatınca renkler eskisine döndü (yalnız deneme, geri alındı).
- Sütlü beyaz pus: saydam katmanlar (bulut `opacity .32`, duman, sis) doğrusal uzayda karışıyor, daha opak görünüyor.
- SMAA, eski 2× MSAA + CAS keskinleştirmeden daha yumuşak.
- Konsol: `PCFSoftShadowMap has been removed`, `THREE.Clock deprecated`.
- **Karar: Seçenek A uygulandı (2026-12-12).** r128 renk düzeni r187'de birebir kuruldu:
  - `client/src/render/renkYonetimi.js` → `THREE.ColorManagement.enabled = false`. Her giriş dosyasında (`main.js`, `onizleme.js`, `elitAtolye.js`) **ilk import** olmalı.
  - `sahne.js`: `outputColorSpace = LinearSRGBColorSpace`, `NoToneMapping`, IBL/bloom/AgX/SMAA yok. three'nin kendi `EffectComposer`'ı + `WebGLRenderTarget({samples:2})` (2× MSAA) + eski CAS keskinleştirme/vinyet geçişi. `PCFShadowMap`. Piksel oranı tavanı 2 (net görüntü).
  - Işıklar r155+ fiziksel birim: eski şiddet × `ESKI_ISIK` (π). Namlu ışığı `guc * π * 24`.
  - Dokular `NoColorSpace` (eski LinearEncoding). Gemi boyası eski üç-materyal yolu (`glbEskiUcluMateryal`).
  - Shader'lara sRGB dönüşümü **ekleme**; çıkış zaten eski düzende.
- Kalan konsol uyarısı: `THREE.Clock deprecated` (zararsız).
