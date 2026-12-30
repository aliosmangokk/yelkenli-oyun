# 04 · Evren & Hikâye Yapısı (*Batık İmparatorluk*)
**Bağlı paketler:** 40 (aileler), 10 (harita sırası), 72 (görev verici karakterleri)

## Kurallar (V1 §2'den taşındı)
- **Başlangıç Başkenti:** **Demir Taç Tersanesi** (`Ada 0`, güvenli liman havuzu, doğuş: `x: 6, z: -233`, güvenli yarıçap `r: 58`).
- Korsan aileleri, kaleleri ve aile kuralları → `40-npc-aileleri.md` (V1 §2'nin aile bölümü oraya taşındı).

## Kodla doğrulanmış
- `shared/aileler.js`: `EVREN_ADI = 'Batık İmparatorluk'`, `BASLANGIC_LIMAN_ADI = 'Demir Taç Tersanesi'`.
- Rütbe adları (`shared/sim.js` `RUTBELER`): Miço (1) → Denizci (2) → Topçu Başı (3) → Reis (5) → Kaptan (7) → Kıdemli Kaptan (9) → Korsan Beyi (11) → Filo Amirali (13) → Efsane Amiral (15). Parantez içi: unvanın geldiği seviye. Seviye tavanı 15.
- Korsan Namı unvanı `korsanNamiUnvan`, aile düşmanlığı `aileDusmanlikBilgi` (`shared/aileler.js`).
- Dünya turu (2026-12-29): sabit sıra yoktur. Oyun ortadaki **Santorini**'de (`map3`) başlar; görevleri biten her harita bir komşu harita açma hakkı verir, rotayı oyuncu seçer (bkz. 10). Harita belgeleri: `docs/FIRTINA_KIYISI_HARITASI.md` (Karayip), `docs/CIN_HARITASI.md`, `docs/ENDULUS_HARITASI.md`. **Ruh Ağacı Koyu** (`ruh`) düzenin dışındadır, bilerek herkese açıktır.
- Hikâye bağı: son imparator batarken tacın yarısı kuzeye kaçırıldı (Buz Tacı, MORS'ta); Lotus ile Kızıl Jaguarlar boş kalan taht için savaşıyor. Aurelia → Magnus → Rodrigo mektupları bu sırayla birbirine bağlanır; ekranda "Amazon" değil **Amazon** yazılır.
- Görev veren karakterler: Santorini **Aurelia Marina**, Kuzey **Magnus Eisenbart**, Amazon **Amiral Rodrigo de Solis** (bkz. 72).

## ⚠ V1 ile kod farkı
- V1 başkenti "Demir Taç Tersanesi (Ada 0)" olarak anlatıyor; kodda oyuncunun ilk açılan haritası `map1` = **Amazon**, liman adı **Başkent Tersanesi**. Demir Taç Tersanesi artık `map3` (Demir Taç Suları) limanı. `shared/sim.js` `LIMAN` nesnesi koordinatları `HARITALAR.map1.liman` içinden alır (V1'deki `x: 6, z: -233, r: 58` değerlerini `shared/haritalar.js` ile doğrula).
