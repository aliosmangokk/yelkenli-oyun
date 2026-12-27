# 04 · Evren & Hikâye Yapısı (*Batık İmparatorluk*)
**Bağlı paketler:** 40 (aileler), 10 (harita sırası), 72 (görev verici karakterleri)

## Kurallar (V1 §2'den taşındı)
- **Başlangıç Başkenti:** **Demir Taç Tersanesi** (`Ada 0`, güvenli liman havuzu, doğuş: `x: 6, z: -233`, güvenli yarıçap `r: 58`).
- Korsan aileleri, kaleleri ve aile kuralları → `40-npc-aileleri.md` (V1 §2'nin aile bölümü oraya taşındı).

## Kodla doğrulanmış
- `shared/aileler.js`: `EVREN_ADI = 'Batık İmparatorluk'`, `BASLANGIC_LIMAN_ADI = 'Demir Taç Tersanesi'`.
- Rütbe adları (`shared/sim.js` `RUTBELER`): Miço (1) → Denizci (3) → Topçu Başı (5) → Reis (8) → Kaptan (11) → Kıdemli Kaptan (15) → Korsan Beyi (19) → Filo Amirali (24) → Efsane Amiral (30). Parantez içi: unvanın geldiği seviye.
- Korsan Namı unvanı `korsanNamiUnvan`, aile düşmanlığı `aileDusmanlikBilgi` (`shared/aileler.js`).
- Dünya turu sırası (2026-12-26): 1. Durak **Santorini** (`map3`) → 2. Durak **Donmuş Kuzey** (`map2`, 3 harita parçası) → 3. Durak **Unutulmuşların Adası** (`map1`) → 4. Durak **Niflheim Fiyordu** (`cam`, Kuzey açık + Sv.10) → 5. Durak **Baharat Denizi** (`baharat`, girişi açık) → 6. Durak **Fırtına Kıyısı** (`karayip`, girişi açık; `docs/FIRTINA_KIYISI_HARITASI.md`) → 7. Durak **Penglai Adaları** (`cin`, girişi açık; `docs/CIN_HARITASI.md`) → 8. Durak **Endülüs Kıyıları** (`endulus`, girişi açık; `docs/ENDULUS_HARITASI.md`). **Ruh Ağacı Koyu** (`ruh`) durak değildir, bilerek herkese açıktır.
- Hikâye bağı: son imparator batarken tacın yarısı kuzeye kaçırıldı (Buz Tacı, MORS'ta); Lotus ile Kızılbaşlar boş kalan taht için savaşıyor. Aurelia → Magnus → Rodrigo mektupları bu sırayla birbirine bağlanır; ekranda "Amazon" değil **Unutulmuşların Adası** yazılır.
- Görev veren karakterler: Santorini **Aurelia Marina**, Kuzey **Magnus Eisenbart**, Unutulmuşların Adası **Amiral Rodrigo de Solis** (bkz. 72).

## ⚠ V1 ile kod farkı
- V1 başkenti "Demir Taç Tersanesi (Ada 0)" olarak anlatıyor; kodda oyuncunun ilk açılan haritası `map1` = **Unutulmuşların Adası**, liman adı **Başkent Tersanesi**. Demir Taç Tersanesi artık `map3` (Demir Taç Suları) limanı. `shared/sim.js` `LIMAN` nesnesi koordinatları `HARITALAR.map1.liman` içinden alır (V1'deki `x: 6, z: -233, r: 58` değerlerini `shared/haritalar.js` ile doğrula).
