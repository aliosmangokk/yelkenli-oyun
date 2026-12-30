# 50 · Denizler, Atmosfer, Yağmur, Kar, Sis, Işık
**Bağlı paketler:** 10 (harita kayıtları: `karYagisi`, `tipiDestek`, `auroraDestek`, `doygunluk`), 03 (performans), 51 (deniz üstü iz efektleri), işin map paketi (11/12/13)

## Kod haritası
| Yer | Ne |
|---|---|
| `client/src/render/deniz.js` | 2.5D oyun denizi + AOI görüş sınırı & atmosferik ufuk sisi; Map 2 organik kış sisi (`RingGeometry(52, 680)`) |
| `client/src/render/sahne.js` | Three.js r187 sahne, ışık (× π), three `EffectComposer` + 2× MSAA + CAS keskinleştirme; eski r128 renk düzeni (bkz. 99) |
| `client/src/render/amazonAtmosfer.js` | Map 1 (Amazon) Zero-GC yağmur, damla halkaları, şimşek, bulut gölgesi, papağan sürüleri (bkz. 11) |
| `client/src/dunyaHaritasi.js` | Tipi / Aurora atmosfer kontrolcüsü (Map 2) |
| `client/src/render/kuzeyKar.js` | Map 2 kar yağışı (`dunya.js` çağırır, haritanın `karYagisi` alanına bağlı) |
| `client/src/main.js` | `ses.tipiRuzgar`, `ses.ortamGuncelle` |
| `shared/sim.js` → `dalga(x, z, t)` | Simülasyondaki dalga yüksekliği (gemi sallanması) |
| Önizleme | `client/deniz-onizleme.html` (`denizOnizleme.js`, 5 deniz stili), `ada-deniz-test.html` |

## Kurallar (V1 §4'ten taşındı)
- **Kıyı & Deniz Uyumu:** `deniz.js` tropikal turkuaz (`#0f758a` ↔ `#21919e`, `sigRenk: #30a8a6`, `disGolge * 0.16`) + `scripts/ada_seffaf_isle.py` (kuru kumsal %100 net, dış boyalı turkuaz suya `28px` yumuşak erime) + `MPAY = 0.60`, `blurPx = 6px`, liman taban ölçeği `225m` (`Demir Taç 287m`, `Kara Falez 259m`, `Fener Kalesi 234m`).
- Map 1 (Amazon) yağmur/şimşek/papağan/Amazon sesi standardı → 11.
- Map 2 kar yağışı (sakin / boss varken lapa lapa / tipi) ve organik kış sisi (`RingGeometry(52, 680)`) → 12.
- **Görüş sınırı sabit (kullanıcı kararı, 2026-12-31):** Bütün haritalarda ve ekranlarda deniz 230 m'ye kadar net, sis 340 m'de kapanır (`shared/sim.js` `gorusNet` / `gorusTam`; `kilitMenzil` de 340). Ekran oranı, yakınlık ve yağmur bunu değiştirmez. İki istisna `client/src/gorus.js` içinde: Muson 169/283, Kuzey'de tipi sürerken 135/283.
  - İsim plakası gemiyle birlikte solar (`plakaSis`), tam siste liman ve görev yazısı gizlenir (`yaziSiste`). Dünyaya bağlı yeni bir yazı eklenirse o da bu kurala bağlanır, yoksa sisin üstünde kalıp yer belli eder.
  - Gemi sisin 28 m ötesine (368 m) kadar çizilir. Sunucunun `AOI_GIR = 380` değeri bunun altına inmez, yoksa gemi sisin içinde birden belirir.
- Ada doygunluğu → 10.
