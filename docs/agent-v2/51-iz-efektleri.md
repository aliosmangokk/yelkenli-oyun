# 51 · Gemilerin Arkasından Gelen Efektler (köpük izi, su izi)
**Bağlı paketler:** 50 (deniz), 03 (Zero-GC parçacık havuzu), 52 (aynı efekt motoru)

## Kod haritası
| Yer | Ne |
|---|---|
| `client/src/render/efektler.js` → `efektlerKur(S)` dönen nesnede `gemiSuIzi` | Gemi arkası köpük/su izi (parçacıklar taşıyıcı gemi hızıyla — `tx/tz` — sürtünmesiz hareket eder) |
| `client/src/render/efektler.js` → `gulleIzi` | Uçan güllenin arkasındaki iz (kar güllesinde kar tozu izi, bkz. 12) |
| `client/src/render/efektlerEski.js` | Eski efekt motoru (arşiv; yeni iş `efektler.js` üzerinde yapılır) |
| `client/src/main.js` → `adim(dt)` | Her karede `fx.gemiSuIzi(...)` çağrıları (oyuncu, uzak kaptanlar, NPC'ler) |
- Efekt nesnesi oyunda `fx` adıyla kullanılır; aynı modül önizleme sayfalarında da kullanılır (`aaaOnizleme.js`, `balikcilikOnizleme.js`, `npcAtolyesi.js` vb.) — değişiklik hepsini etkiler.
- V1'de bu konuya özel kilitli kural yok; değişiklik görsel his kuralına (02) tabidir: önce önizleme.
