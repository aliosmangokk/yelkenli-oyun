# 03 · Performans Standartları (Değişmez)
**Bağlı paketler:** işin kendi paketi (efekt → 51/52, ağ → 71, NPC → 41)

## Kurallar (V1 §5'ten taşındı)
- **Hedef:** 120+ FPS, sıfır takılma, Zero-GC nesne havuzları (pool), tek seferlik önbellekli 3D prototipler ve materyaller.
- Sunucu tarafı 20 Hz + Uzamsal Izgara AOI; gereksiz per-frame `new THREE.*` veya büyük broadcast paketleri ekleme.
- Mini harita yalnız istemcide, zaten gelen AOI verisinden çizilir (sunucuya 0 paket): FPS'ten bağımsız `10 Hz`, sekme gizliyken çizim yok, dinamik katman dizi üretmez.

## Kod haritası (performans altyapısı)
| Dosya | Ne yapar |
|---|---|
| `client/src/render/gulleHavuz.js` | Zero-GC 120 gülle havuzu + InstancedMesh (3 draw call) |
| `client/src/render/efektler.js` | Parçacık havuzları, `instancedAtlasBatch` |
| `client/src/render/birlestir.js` | Sabit parçaları malzemeye göre tek ağa birleştirir |
| `client/src/render/adaIsci.js`, `adaYukle.js`, `adaMaske.js` | 4K ada görselini arka plan işçisinde çözer, maske üretir |
| `server/src/aoi.ts` | Uniform Spatial Grid AOI (O(1)) |
| `client/src/miniharita.js` | 10 Hz istemci içi mini harita |
| `client/src/main.js` → `_perfGuncelle`, `dongu` | FPS ölçümü ve ana döngü |
- Salvo başı görsel gülle sayısı en fazla `8` (`v2GorselGulleSayisi`); hasar görsel gülle sayısından bağımsız korunur (bkz. 20).
- Sunucu aile dayanışması `aileDestekAdim` 1 Hz çalışır, 0 ağ paketi (bkz. 41).
