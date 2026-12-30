# 41 · NPC Hareketleri, Devriye, Yapay Zekâ, Çarpışma
**Bağlı paketler:** 40 (aile tanımları, sınırlar), 03 (sunucu 20 Hz, 0 ağ paketi kuralları), 20 (NPC atış hasarı), 12 (Map 2 sektör devriyesi)

## Kod haritası
| Yer | Ne |
|---|---|
| `shared/sim.js` → `dusmanYerlestir`, `dusmanAdim` | NPC doğuş ve tüm yapay zekâ adımı (devriye, takip, borda yörüngesi, atış `dusmanAtisAraligi [6, 9]` sn, fitil `0.45 sn`) |
| `shared/npcAkil.js` → `kaptanAdim`, `kaptanDumen`, `bordadaMi`, `KARAKTER` | Kaptan aklı: `akil` alanı olan geminin kararı ve dümeni. `dusmanAdim` çağırır; tek oyunculu ve sunucu aynısını kullanır |
| `shared/npcHarita.js` → `FILO_EK`, `filoEkle`, `gorevi` | Büyük gemilerin küçük eşleri, kolaçan gemileri, nöbet/devriye görevi |
| `shared/sim.js` → `yolBul`, `yolTakip`, `kaydir`, `karadanCikar`, `kacisNoktasi`, `npcKaraPay`, `npcUcKara`, `gorusAcik` | Yol bulma, kıyıdan kaçınma, takılma bekçisi |
| `shared/sim.js` → `gemiAyirAdim`, `govdeItmeYonu` | Gemi-gemi katı gövde çarpışması ve ayrışma (çarpışma olayları → hasar, bkz. 20) |
| `shared/sim.js` → `NPC_HIZ_C = 1.45475`, `canHizCarpani` | NPC hız çarpanı, can düştükçe hız |
| `server/src/rooms/DenizOdasi.ts` → `kaleSavunmaAdim`, `aileCatismaAdim`, `aileDestekAdim`, `destekBirak`, `npcGuc`, `oyuncuGuc`, `kuzeyDevriyeKur`, `kuzeyNpcEkle` | Alarm, sınır düellosu, dayanışma, Map 2 devriyesi |
| `shared/npcHarita.js` → `dogalGezi`, `dogalFilo` | Santorini dışındaki haritalarda doğal seyir ve dayanışma alanları (`dogalSeyir`, `dayanisma`, `yerinde`) |
| `shared/sim.js` → `yardimaGelenler`, `safHedefi` | Yardıma gelecek gemilerin seçimi, çift gemilerin yan yana seyri |
| `shared/npcHarita.js` | Map 2 sektörleri (`bolgeX/bolgeZ/bolgeR`) |

## Kaptan aklı (2026-12-31, GÜNCEL — aşağıdaki eski kurallarla çelişirse bu geçerli)
- **Kimde çalışır:** Yalnız `akil: { is }` alanı olan gemide. Boss, kule, Filo Adası savunma gemisi, kervan refakatçisi, `donmus_eslikci` ve kraken eski düzendedir; bunlara `akil` verme.
- **Görev (`akil.is`):** `nobet` kendi sularındaki geçidi bekler, `devriye` komşu adalar arasında gezer, `kolacan` bütün haritayı dolaşır. Geziler ana limanın `260 m` yakınından geçmez.
- **Niyet (`E.niyet`):** `gez`, `eslik`, `gozle`, `koru`, `savas`, `siper`, `cekil`, `toparlan`, `yardim`, `kac`. Denemede neye karar verdiğini buradan oku.
- **Dümen:** Dönüş ivmelenir ve söner, tavanı ölçeğe bağlıdır (seyirde en çok ~50°/sn). Yolu kesişen gemiler çarpışmadan önce açılır. Pruvası kıyıya dayanıp dönemeyen gemi durur ve 4 m/sn ile açığa süzülür (`E.dayandi`).
- **Borda şartı:** Akıllı gemi yalnız hedef bordasındayken (40°–140°) ateş eder.
- **Savaş:** Hedefin gideceği yerin çevresinde `66–90 m` çember çizer, dostunun olmadığı yandan sarar.
- **Koruma:** Canı yarının üstünde olan gemi, yaralı dostuyla düşmanın arasına girer (`siper`). Eş gemiler sakinken yabancı ile önderin arasına geçer (`koru`). Birlikte gezen (`cift`) her gemi `yardim: true` alır.
- **Can korkusu:** Canı `KARAKTER.korku` oranının altına inen gemi bir kez, 9 sn geri çekilir. `yerinde` gemiler çekilmez. Son yaradan 10 sn sonra, savaş bitmişse saniyede canının %2'sini onarır. Kor Güllesi yangını 5 sn sürdüğü için onarımla çakışmaz; bu süreler değişirse ikisine birlikte bak.
- **Aile karakteri:** `KARAKTER` tablosu. Santorini `nazik`tir (korku, sarma ve siper yok). Doğu Çin `hat` (tek sıra dövüşür), Baharat `fedai` (hazine gemisine siper olur).
- `E.goz` en yakın gerçek oyuncudur, çağıran her adımda yazar. `E.wt = 0` "hemen yeniden düşün" demektir.
- **Kaldırılan:** `aileDestekAdim` içindeki hat formasyonu ve `hatX/hatZ`. Yerini `siper` ve `koru` aldı.
- **Ölçüm (17 harita, eski → yeni):** ani dönüş (>60°/sn) sakin seyirde gemi başına dakikada 4–5 → 0–0,1. Bordadan atış %67–81 → %94–99. Bir gemiyi batırma ~39 → ~45 sn. Batırırken yenen hasar −%12…+%15. 15–17 gemi için adım 0,03–0,04 → 0,06–0,07 ms.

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
