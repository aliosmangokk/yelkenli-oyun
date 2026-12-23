# 04 · Evren & Hikâye Yapısı (*Batık İmparatorluk*)
**Bağlı paketler:** 40 (aileler), 10 (harita sırası), 72 (görev verici karakterleri)

## Kurallar (V1 §2'den taşındı)
- **Başlangıç Başkenti:** **Demir Taç Tersanesi** (`Ada 0`, güvenli liman havuzu, doğuş: `x: 6, z: -233`, güvenli yarıçap `r: 58`).
- Korsan aileleri, kaleleri ve aile kuralları → `40-npc-aileleri.md` (V1 §2'nin aile bölümü oraya taşındı).

## Kodla doğrulanmış
- `shared/aileler.js`: `EVREN_ADI = 'Batık İmparatorluk'`, `BASLANGIC_LIMAN_ADI = 'Demir Taç Tersanesi'`.
- Rütbe adları (`shared/sim.js` `RUTBELER`, her 2 seviyede bir): Miço → Denizci → Topçu Başı → Reis → Kaptan → Kıdemli Kaptan → Korsan Beyi → Filo Amirali → Efsane Amiral.
- Korsan Namı unvanı `korsanNamiUnvan`, aile düşmanlığı `aileDusmanlikBilgi` (`shared/aileler.js`).
- Dünya turu sırası (`shared/haritalar.js` `HARITA_SIRASI = ['map1','map2','map3']`): 1. Durak **Unutulmuşların Adası** → 2. Durak **Donmuş Kuzey Fiyordu** (3 harita parçası birleşince açılır) → 3. Durak **Demir Taç Suları**. Sonraki planlı duraklar: `10-harita-ortak.md`.
- Görev veren karakterler: Map 1 **Amiral Rodrigo de Solis** (aynı zamanda eğitim rehberi), Map 2 **Magnus Eisenbart** (bkz. 72).

## ⚠ V1 ile kod farkı
- V1 başkenti "Demir Taç Tersanesi (Ada 0)" olarak anlatıyor; kodda oyuncunun ilk açılan haritası `map1` = **Unutulmuşların Adası**, liman adı **Başkent Tersanesi**. Demir Taç Tersanesi artık `map3` (Demir Taç Suları) limanı. `shared/sim.js` `LIMAN` nesnesi koordinatları `HARITALAR.map1.liman` içinden alır (V1'deki `x: 6, z: -233, r: 58` değerlerini `shared/haritalar.js` ile doğrula).
