# 72 · Görev Verici & Eğitim
**Bağlı paketler:** 26 (ödüller), 40 (görev hedefi NPC'ler), 10 (ada başına görev verici standardı)

## Kod haritası
| Yer | Ne |
|---|---|
| `client/src/gorevVerici.js` → `gorevVericiKur` | Görev verici: Santorini **Aurelia Marina**, Kuzey **Magnus Eisenbart**, Unutulmuşların Adası **Amiral Rodrigo de Solis** |
| `shared/map1Gorevler.js` → `MAP1_GOREV_SABLON`, `MAP1_GOREV_VERICI` | Map 1 görevleri |
| `shared/kuzeyIcerik.js` → `KUZEY_GOREV_SABLON`, `KUZEY_GOREV_VERICI` | Map 2 görevleri |
| `client/src/egitim.js` → `egitimKur` | Rodrigo de Solis ile sıfırdan yeni oyuncu eğitimi + SVG ok rehberi. **Şimdilik kapalı** (2026-12-13): `main.js` → `EGITIM_ACIK = false`; yemin seçimi yine açılır |
| Önizleme | `client/gorev-verici-onizleme.html` |

## Kalıcı kararlar (hafızadan)
- Magnus Eisenbart (Yaşlı Kurt portre) canlıda (`4ee9007`), görev takip kartı canlıda (`b858ac2`); portre ileride resim kalitesinde yapılabilir.
- Harita ilerleme planı: dünya turu, `mapN.json` şablonu, ada başına görev verici, boss yelken şansı, haritalar arası denge (bkz. 10 üretim standardı).

## Limandan açılış (2026-12-13)
- Limandaki Rodrigo'ya tıklanınca liman kapanmaz: `limanPanel.js` → `gorevAc({ limandan: true })` → `gorevVerici.ac(secenek)`. Pencere `.gv-modal.limanda` ile kararmış limanın üstünde açılır, ✕ yerine "← Limana Dön" vardır. ESC yalnız görev penceresini kapatır (`main.js` ESC: görev açıksa liman geri gitmez).
