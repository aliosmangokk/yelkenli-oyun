# 72 · Görev Verici & Eğitim
**Bağlı paketler:** 26 (ödüller), 40 (görev hedefi NPC'ler), 10 (ada başına görev verici standardı)

## Kod haritası
| Yer | Ne |
|---|---|
| `client/src/gorevVerici.js` → `gorevVericiKur` | Görev verici: Santorini **Aurelia Marina**, Kuzey **Magnus Eisenbart**, Amazon **Amiral Rodrigo de Solis** |
| `shared/map1Gorevler.js` → `MAP1_GOREV_SABLON`, `MAP1_GOREV_VERICI` | Map 1 görevleri |
| `shared/kuzeyIcerik.js` → `KUZEY_GOREV_SABLON`, `KUZEY_GOREV_VERICI` | Map 2 görevleri |
| `shared/haritaGorevleri.js` → `HARITA_GOREVLERI` | Diğer 12 haritanın görevleri (harita başına 5). Görev vericileri yoktur: görev üst menüdeki Görevler panelinden alınır, sol kartta portre yerine mühür durur |
| `client/src/egitim.js` → `egitimKur` | Rodrigo de Solis ile sıfırdan yeni oyuncu eğitimi + SVG ok rehberi. **Şimdilik kapalı** (2026-12-13): `main.js` → `EGITIM_ACIK = false`; yemin seçimi yine açılır |
| Önizleme | `client/gorev-verici-onizleme.html` |

## Kalıcı kararlar (hafızadan)
- Magnus Eisenbart (Yaşlı Kurt portre) canlıda (`4ee9007`), görev takip kartı canlıda (`b858ac2`); portre ileride resim kalitesinde yapılabilir.
- Harita ilerleme planı: dünya turu, `mapN.json` şablonu, ada başına görev verici, boss yelken şansı, haritalar arası denge (bkz. 10 üretim standardı).

## Limandan açılış (2026-12-13)
- Limandaki Rodrigo'ya tıklanınca liman kapanmaz: `limanPanel.js` → `gorevAc({ limandan: true })` → `gorevVerici.ac(secenek)`. Pencere `.gv-modal.limanda` ile kararmış limanın üstünde açılır, ✕ yerine "← Limana Dön" vardır. ESC yalnız görev penceresini kapatır (`main.js` ESC: görev açıksa liman geri gitmez).

## 12 yeni haritanın görevleri (2026-12-28)
- Haritalar: `endulus`, `misir`, `afrika`, `cam`, `sibirya`, `baharat`, `kanada`, `karayip`, `muson`, `cin`, `japonya`, `avustralya`. Zorluk sırası 40 numaralı pakette.
- Her zincir 5 sıralı görevdir ve türler karışıktır. Sancak gemisi istenmez (12 dakikada bir doğar). Başarısız olma durumu yoktur.
- Türler (`tip`): `filo_<rol>` (ailenin `kademeler[].rol` alanıyla eşleşir), `filo_hasar`, `filo_kritik` (kritik vuruşların hasarı), `filo_seri` (`sure` saniyede `hedef` gemi; kayan pencere, süresi dolan batırma düşer), `filo_saglam` (gemi batarken oyuncunun canı en az %50), `gecit` (`nokta` [x, z] çevresinde `GECIT_YARICAP` kadar yaklaşmak: üst parçası olan köprü ve kemerler).
- Sayım: `main.js` → `filoGemisiSay` (batırma), `filoHasariSay` (hasar), `haritaGoreviAdim` (süre ve geçit). Yalnız haritanın kendi ailesi sayılır. Sol kart geçitte ok ve mesafe, seride kalan süre gösterir (`gorevVerici.js`); paneldeki ipucu `gorevIpucu`'dan gelir.
- Görev eklemek veya değiştirmek için yalnız `HARITA_GOREVLERI` satırı yazılır. `id` değişmez. Türü değişen yarım görev açılışta sıfırdan sayar, biten görev bitmiş kalır (`tersane.js`).
- `npm run check` üç şeyi denetler: istenen gemi haritada doğuyor, geçit noktasına limandan gemiyle varılıyor, ödül dengede.
- Ödül ölçüsü: görev altını, o gemilerin kendi altınının yaklaşık %72'si; koşullu görevlerde (`filo_seri`, `filo_saglam`, `filo_kritik`) %75–115. XP yaklaşık %50'si.
- İlerleme kaydı: `profil.veri.haritaGorevler[harita]`.
- Zinciri biten harita bir komşu harita açma hakkı verir (bkz. 10).

## Seviye ve XP (2026-12-29)
- Tavan **15** (`OYUN_MAX_SEVIYE`, `KAPTAN_MAX_SEVIYE`). `seviyeGerek` her seviyede büyür: 190 → 17.200, toplam yaklaşık 75.000 XP.
- Ölçü (görev XP'si + o görevlerde batan gemiler): Santorini Sv.8, sonra harita başına yaklaşık bir seviye, Sv.15 yedinci haritada.
- Tavanın üstünde dağıtılmış kaptan puanı açılışta geri verilir, oyuncu yeniden dağıtır.
