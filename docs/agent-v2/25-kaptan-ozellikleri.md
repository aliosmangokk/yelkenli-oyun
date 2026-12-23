# 25 · Korsan (Kaptan) Profilleri — 3 Özellik Yuvası & Başlangıç Yeminleri
**Bağlı paketler:** 20 (`s.oz` alanları hasar, menzil, dolum, kritik, can, engel formüllerine girer), 26 (altın/inci/XP kazancı), 60 (profil arayüzü)

## Kod haritası
| Yer | Ne |
|---|---|
| `shared/ozellikler.js` → `OZELLIK_SLOT_SAYISI = 3`, `BASLANGIC_YEMINLERI`, `TUM_OZELLIKLER`, `OZELLIK_BY_ID`, `ozellikBul`, `ozellikSlotlariDogrula` | Tanımlar; her özellik belirli bir yuvaya (`slot`) aittir |
| `shared/ozellikler.js` → `ozellikStatHesapla` | **Tek stat kaynağı** → `s.oz`: `hasarYuzde`, `menzilEk`, `dolumYuzde`, `kritikSans`, `kritikHasarYuzde`, `hpYuzde`, `hasarEngel`, `tamirYuzde`, `hizYuzde`, `donusYuzde`, `altinYuzde`, `inciXpYuzde`, `gulleTasarruf` |
| `shared/ozellikler.js` → `ozellikKazancUygula` | Altın/İnci/XP yüzde kazancı (kesirli kısım şansla yuvarlanır) |
| `server/src/kaptanOzellik.ts` → `kaptanOzellikSenkronla` | Her korsanın 3 yuvası sunucuda ayrı dosyada kalıcı; sunucu doğrular, istemciye `ozellik_durum` gönderir |
| `client/src/kaptanProfil.js` | "Pirates of Goktuga" profil penceresi + yemin seçici; stat etiketleri (ör. `kritikSans` → "Kritik İsabet Şansı") |
| `client/src/main.js` → `ozellikleriUygula`, `gemiModeliUygula` | `oyuncu.oz` ataması |

## Başlangıç yeminleri (yuva 0)
Barutçu (Top Hasarı, Top Menzili, Seyir Hızı, Dümen Dönüşü) · Rüzgâr Hırsızı (Hız, Dönüş, Tamir, Can) · Demir Kalkan (Can, Hasar Engelleme, Tamir, Dolum, Hız) · Kızıl Nişancı (Kritik Şansı, Kritik Hasar, Tamir, Can) · Kara Kaçakçı (Altın, İnci & XP, Gülle Tasarrufu, Top Hasarı, Can) · Deniz Kurdu (Top Hasarı, Can, Hız & Dönüş, **Olumsuz Bedel**). Kesin sayılar `BASLANGIC_YEMINLERI[].stat` içinde; olumsuz değerler de toplanır.

## Sınırlar (formülde)
- `ozHasarC = max(0.5, 1 + hasarYuzde/100)` · dolum çarpanı `max(0.75, …)` · `hasarEngel` güverte engeliyle toplam en fazla `%35` · kritik toplam 60 tavanı (bkz. 20).
