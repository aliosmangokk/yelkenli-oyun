# Filo Adaları: kalan yedi ada

2026-12-30 itibarıyla durum. Biten yedi ada (Baharat, Unutulmuşlar, Niflheim, Penglai, Endülüs, Avustralya, Mısır) yerel main'de. Üretim sırası: `.claude/skills/filo-adasi/SKILL.md` → "Hızlı hat".

**Flow projesi:** "Yelkenli Oyun - Filo Adası ve Kuleler" · https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866
Ayar: Nano Banana 3, 21:9, 4K indirme.

## Kalanlar
| Ada | Oyun kodu | Pişirici adı | Flow sayfası | Not |
|---|---|---|---|---|
| Donmuş Kuzey | `map2` | `kuzey` | [Donmuş Kuzey](https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866/edit/ab05d989-c3dd-4193-8989-b20804c5d8b3) | 4K yükseltme dört kez hata verdi |
| Fırtına Kıyısı | `karayip` | `karayip` | [Fırtına Kıyısı](https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866/edit/a180892a-cc18-458a-be10-80f72b1690bb) | ilk denemede 4K hata verdi |
| Japonya | `japonya` | `japonya` | [Japonya](https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866/edit/1e07a44b-f322-4a57-9565-31a48deac554) | Sv.1 ve Sv.2 inecek |
| Batı Afrika | `afrika` | `afrika` | [Batı Afrika](https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866/edit/97664eac-837d-4eea-bfc4-3f827415c8f5) | ilk denemede 4K hata verdi |
| Sibirya | `sibirya` | `sibirya` | [Sibirya](https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866/edit/07ae27b2-f262-4d04-83d7-374fb0e3c11a) | **Sv.3 çizilmedi** (istem aşağıda); uyarı bu sekmede çıktı |
| Kanada | `kanada` | `kanada` | [Kanada](https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866/edit/e12c82e4-8ae2-4786-b740-5eeaec36e98c) | Sv.1, Sv.2 ve Sv.3 inecek |
| Muson | `muson` | `muson` | [Muson](https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866/edit/9b20fdd5-40bb-488e-85e6-4711e5fd54f8) | dört seviye de inecek |

## İnen 4K resimler (`~/Downloads`)
- **Donmuş Kuzey:** yok
- **Fırtına Kıyısı:** yok
- **Japonya:** Sv.4 `Drawing_new_volcanic_island_map_eee188e9_4K.jpg`, Sv.3 `Drawing_new_volcanic_island_map_322f7ad1_4K.jpg`
- **Batı Afrika:** yok
- **Sibirya:** yok
- **Kanada:** Sv.4 `Designing_new_granite_island_map_52c5d252_4K.jpg`
- **Muson:** yok

## Oyuna koyarken gereken değerler
| Ada | `DENIZ` (denizi düzleme) | Savunma ailesi / yelken, kademeler |
|---|---|---|
| Donmuş Kuzey | 27,67,87 | kuzey_filo / muhafiz, kademeler [1, 1, 2, 3] (ailede 3 kademe var) |
| Fırtına Kıyısı | 15,50,85 | kara_fener / enkaz, [1, 2, 3, 4] |
| Japonya | 42,77,99 | dokuz_kuyruk / kitsune, [1, 2, 3, 4] |
| Batı Afrika | 37,82,83 | anansi_kardesligi / baobab, [1, 2, 3, 4] |
| Sibirya | 17,47,62 | mamut_disi / ateskusu, [1, 2, 3, 4] |
| Kanada | 20,59,73 | lanetli_kurkculer / kano, [1, 2, 3, 4] |
| Muson | 30,100,99 | muson_kaplanlari / kris, [1, 2, 3, 4] |

Ada yerleri `pisir.js` → `FILO_YER` içinde hazır. Adaların kurgusu ve bütün istemler `.claude/skills/filo-adasi/istem.py` içinde.

## Nasıl devam edilir
1. Her Flow sayfasında sağdaki geçmişte ilk resim ham adadır, **indirilmez**. Sonraki resimler Sv.1, Sv.2, Sv.3 ve Sv.4'tür; hepsi 4K iner.
2. İndirmeyi kullanıcı elle, aralıklı yapar. Flow "Olağan dışı etkinlikler tespit ettik" uyarısı verdi: betikle toplu indirme ve üretim yapma, uyarıyı aşmaya çalışma.
3. Sibirya'da Sv.3'ü **Sv.2 resminden** çizdir. Sonra Sv.4'ün Sv.3'ten devam edip etmediğine bak; binalar uyuşmuyorsa Sv.4'ü de Sv.3'ten yeniden çizdir.
4. Resimler inince ada başına hızlı hat; önce sekiz kule yerini say.

**Sibirya Sv.3 istemi:**
```text
Keep this exact image: same framing, camera, coastline, rocks, village houses, sea, light and the eight empty round platforms, all pixel for pixel identical. This is upgrade step 3 of 4 for a strategy game. ONLY the four workplaces change, but they must now look CLEARLY bigger and richer than before when seen from far away, still realistic, built of weathered logs, grey stone and plank roofs. (1) TIMBER YARD: a long sawmill hall with a pitched roof, two sheds, tall log stacks and a loading ramp. (2) SHIPYARD on the basin shore: a wide stone slipway, a fully planked hull in scaffolding, a tall sheerlegs crane and a long workshop. (3) FOUNDRY: three tall furnaces glowing faintly, a big hall with arches, a walled yard and bronze barrels. (4) MARKET: a full covered market street and two storehouses with arches. Do not touch anything else, do not add towers, ships on water, people or text.
```

## Kararlar
- Kule yerleri kesindir. Kule modeli ileride değişebilir; bütün adalarda ortak resim olduğu için adalar yeniden çizilmez.
- Santorini PvE'dir, ada almaz.
