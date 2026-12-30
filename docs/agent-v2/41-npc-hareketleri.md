# 41 · NPC Hareketleri, Devriye, Yapay Zekâ, Çarpışma
**Bağlı paketler:** 40 (aile tanımları, sınırlar), 03 (sunucu 20 Hz, 0 ağ paketi kuralları), 20 (NPC atış hasarı), 12 (Map 2 sektör devriyesi)

## Kod haritası
| Yer | Ne |
|---|---|
| `shared/sim.js` → `dusmanYerlestir`, `dusmanAdim` | NPC doğuş ve tüm yapay zekâ adımı (devriye, takip, borda yörüngesi, atış `dusmanAtisAraligi [6, 9]` sn, fitil `0.45 sn`) |
| `shared/sim.js` → `yolBul`, `yolTakip`, `kaydir`, `karadanCikar`, `kacisNoktasi`, `npcKaraPay`, `npcUcKara`, `gorusAcik` | Yol bulma, kıyıdan kaçınma, takılma bekçisi |
| `shared/sim.js` → `gemiAyirAdim`, `govdeItmeYonu` | Gemi-gemi katı gövde çarpışması ve ayrışma (çarpışma olayları → hasar, bkz. 20) |
| `shared/sim.js` → `NPC_HIZ_C = 1.45475`, `canHizCarpani` | NPC hız çarpanı, can düştükçe hız |
| `server/src/rooms/DenizOdasi.ts` → `kaleSavunmaAdim`, `aileCatismaAdim`, `aileDestekAdim`, `destekBirak`, `npcGuc`, `oyuncuGuc`, `kuzeyDevriyeKur`, `kuzeyNpcEkle` | Alarm, sınır düellosu, dayanışma, Map 2 devriyesi |
| `shared/npcHarita.js` → `dogalGezi`, `dogalFilo` | Santorini dışındaki haritalarda doğal seyir ve dayanışma alanları (`dogalSeyir`, `dayanisma`, `yerinde`) |
| `shared/sim.js` → `yardimaGelenler`, `safHedefi` | Yardıma gelecek gemilerin seçimi, çift gemilerin yan yana seyri |
| `shared/npcHarita.js` | Map 2 sektörleri (`bolgeX/bolgeZ/bolgeR`) |

## Kurallar (V1 §2'den taşındı)
- Tüm aile gemileri yalnızca **kendi ana ada limanından** doğar, kalesinin etrafında dairesel hikâye devriyesi atar, yalnızca kendi ailesinin bayrak/yelken armasını taşır ve savaşlarda `58–76m` borda yörüngesi + `gemiAyirAdim` (`24m` fiziksel, `54m` pruva kaçınması) ile birbirinin içine girmeden manevra yapar. Sınır düelloları ekstra gemi üretmeden mevcut Akıncı gemileri arasında `1v1` gerçekleşir.
- **Filo Rolleri & Aile Dayanışması (`aileDestekAdim`, 1 Hz, 0 ağ paketi):** Her kalıcı gemi bir rol taşır (`gozcu`, `akinci`, `sancak`, `muhafiz`); Muhafız savaşta değilken Sancak Gemisi'ne `34–88m` refakat eder. Bir aile gemisi savaşınca (rakip aile NPC'si, yerel ya da çevrimiçi oyuncu) güç dengesi (`can × saniyelik hasar`, `170m`) hesaplanır: düşman %10 güçlüyse en yakın boşta aile gemisi yardıma koşar (savaş başına en fazla `2`, ailede en az `1` gemi kaleyi bekler, yalnız kendi `takipMax` alanı içi); yardımcı olmadan da dost taraf `1.6×` üstünse yardımcı devriyesine döner.
- **Doğal seyir ve yardım (Santorini `map3` HARİÇ bütün haritalar, 2026-12-28):** Gemiler geniş yaylarla kendi bölgelerinde gezer, çiftler yan yana gider (`saf 40m`). Vurulan gemiye aynı aileden, `420m` içindeki en yakın **en fazla 2** boş gemi gelir; önü ada ile kapalı olan sona kalır. Yardımcı vurulunca yeni gemi çağırmaz. `yerinde` gemiler (`sancak`, `amiral`, `agir`, `yem`) yerini bırakmaz. Yardımcı, dosta `80m` kalana kadar en az `1.05` hız çarpanıyla gider, dövüş bitince kendi sularına döner. Kural tek yerdedir (`yardimaGelenler`), tek oyunculu ve sunucu aynısını kullanır. Santorini'de eski `290m` kuralı sürer.
- **Ateş kesilince süreli takip (Santorini dahil bütün haritalar, 2026-12-28):** Oyuncunun son isabeti `saldiriSure = 22 sn` başlatır. Gemi bu sürede, oyuncu `240m` görüş alanındaysa takip eder ve ateş eder; süre bitince kendi seyrine döner. Savunmadaki (`savunmaModu`) gemide süreyi yalnız oyuncunun saldırısı yeniler: geminin kendi atışı (`atisKavgasi`) ve sürtünme sayılmaz, çarpışma ancak oyuncu yürürken bindirirse sayılır. Saldırgan gemiler görüşlerine gireni kendiliğinden kovalar, onlarda bu sınır yoktur. `saldiriSure` tikte yalnız bir kez azaltılır (eskiden iki kez azalıyordu, süreler yarıya iniyordu). Yardımcı, süre bitince her haritada `destekBirak` ile bırakılır.
- **Takılma Bekçisi (`shared/sim.js`):** Devriye hedefi varılana kadar korunur (`wt = mesafe/9 + 3`, `5–28 sn`); gerçekte `<1.2 m/sn` ilerleyen gemi `2.5 sn` sonra yeni kaçış noktası seçer, kıyı tamponu `5m → 2m → 0.6m` gevşer; kaçınma dümeni gemiyi asla karaya çevirmez.
- **Kıyıda takılmama kuralları (oyuncu + NPC, 2026-12-31):** Rota ile sürüş aynı uzaklık tablosuna bakar (`haritaKiyiTestiAl`, bkz. 10); biri açık derken öteki kapalı diyemez. Kıyı payının içinde kalan gemi, kıyıdan **uzaklaştıran** adımı her zaman atar (`kiyiyaSokulur`). Oyuncu suya çıkınca dışarı itme (`s.cikis`) biter. Gövdesi varış noktasına sığmayan oyuncu yarım saniye sonra orada durur (`s.varis`). Kapalı göle rota aranmaz (`bolgeNo`); harita açılırken `rotaHazirla` ısıtır.
- Gemiler haritaya rastgele dağılmaz; her aile kendi ada kalesinin devriye ve takip sınırına (`takipMaxR`) sıkı bağlıdır.

## ⚠ Kod notu
- İki farklı rol alanı var: aile **kademe tanımında** sancak gemisinin rolü `amiral` (`shared/npc/*.js`, ödül tablosu), sunucunun kurduğu **kalıcı filoda** ise `rol: 'sancak'` (`onCreate`, `aileDestekAdim` `n.rol === 'sancak'`). Rol adına dokunmadan önce ikisini de ara.
- `npcGuc = hp × bazHasar / atış aralığı` (sunucu); dayanışma bu değeri kullanır.
