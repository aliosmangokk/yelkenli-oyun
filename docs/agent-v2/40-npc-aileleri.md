# 40 · NPC Aileleri, NPC Gemileri, Kademe, Rütbe, Boss
**Bağlı paketler:** 20 (NPC `bazHasar`, `zirh`, `maxHp` → hasar), 41 (hareket/yapay zekâ), 30 (gövde görünümü), 26 (ödüller), 12 (Map 2 NPC'leri)

## Gemi adları (2026-12-31, GÜNCEL)

Kullanıcı kararı: her ad **efsane adı + gemi ya da kaptan adı** olur ve deniz/korsan havası taşır (örnek: Stav Muhafızı). Silah, parça veya doğa olayı ad olmaz (Oni Güllesi, Simurg Yelkeni reddedildi). Haritanın sancağı genelde Reis, Kaptan ya da Amiral'dir.

- Kodda yalnız görünen `ad` değişti; `id`, `rol`, gövde anahtarı (`sambuk`, `kris`…) ve kayıtlar eski adıyla durur. Bu belgenin alt bölümlerinde ve `docs/NPC_AILELERI_PLANI.md` içinde eski adlar geçebilir.
- **Kızılbaşlar → Kızıl Jaguarlar** (kod `kizilbas` aynı kaldı). Ekranda "Kızılbaş" yazma.
- Amazon'un sancak görevi gemiyi adından tanır: `main.js` → `/Hükümdar|Jaguar Reis/`. Bu iki ad değişirse orası da değişir.
- Ad değişince birlikte bakılacaklar: `haritaGorevleri.js`, `map1Gorevler.js`, `kuzeyIcerik.js`, `ruhVeSantoriniGorevler.js`, `npcAileGemi.js`, `kralKatiliLonca.js` → `AILE_LIDER`.

| Aile | Eski → yeni |
|---|---|
| Kara Fener (Karayip) | Yaralı Brik → **Yaralı Denizkızı** · Siren Şalopası → **Siren Korsanı** · Enkaz Kalyonu → **Lusca Kalyonu** · Son Işık → **Kara Fener Kaptanı** · Karibdis → **Karibdis Zırhlısı** |
| Herkül Sütunları (Endülüs) | Hesperia → **Altın Elma Korsanı** · Kalpe → **Herkül Zırhlısı** · Ladon → **Ladon Kalyonu** · Geryon → **Geryon Reis** |
| Beyaz Filo (Santorini) | Beyaz Filo Gözcüsü → **İkaros Gözcüsü** · Beyaz Filo Fırkateyni → **Triton Fırkateyni** · Beyaz Filo Kalyonu → **Poseidon Kalyonu** · Talos → **Talos Zırhlısı** |
| Altın Kervan (Baharat) | Sambuk → **Sinbad Levendi** · Bağla → **Karun Hazine Gemisi** · Gurab → **İfrit Kadırgası** · Süheyl → **Süheyl Reis** · Simurg → **Simurg Kalyonu** |
| Yeşim Nöbet (Doğu Çin) | Jiao Cunku → **Jiao Akıncısı** · Bixi Kulesi → **Bixi Zırhlısı** · Deniz Turnası → **Turna Amirali** · Kunpeng → **Kunpeng Kalyonu** |
| Dokuz Kuyruk (Japonya) | Kitsune → **Kitsune Kaçakçısı** · Oni → **Oni Zırhlısı** · Umibozu → **Kara Kaptan Umibozu** · Orochi → **Orochi Kalyonu** |
| Mamut Dişi (Sibirya) | Samur → **Ateş Kuşu Akıncısı** · Morozko → **Morozko Buzkıranı** · Koşçey → **Ölümsüz Kaptan Koşçey** · Mamut → **Mamut Kalyonu** |
| Buzul Devriyesi (Kuzey) | Ayaz Akıncısı → **Skadi Korsanı** · Fiyort Muhafızı → **Jotun Muhafızı** · Ymir → **Ymir Kalyonu** |
| Sis Kurtları (Niflheim) | Sköll → **Sköll Drakkarı** · Hati → **Hati Drakkarı** · Mánagarm → **Jarl Mánagarm** · Garm → **Garm Zırhlısı** |
| Kürkçüler (Kanada) | Loup-Garou → **Kurtadam Korsanı** · Sasquatch → **Sasquatch Kalyonu** · Lanetli Kano → **Şeytanın Kaptanı** · Wendigo → **Wendigo Yağmacısı** |
| Anansi (Batı Afrika) | Ağ Ören → **Anansi Korsanı** · Ninki Nanka → **Nanka Kalyonu** · Anansi → **Kaptan Anansi** · Sasabonsam → **Sasabonsam Zırhlısı** |
| Apofis (Mısır) | Skarabe → **Skarabe Yağmacısı** · Sobek → **Sobek Kadırgası** · Apofis → **Kaos Kaptanı Apofis** · Ammit → **Ammit Kalyonu** |
| Kaplanlar (Muson) | Kris → **Kaplan Korsanı** · Makara → **Barong Kalyonu** · Harimau → **Kaplan Kaptan** · Naga → **Naga Zırhlısı** |
| Güneyin Dişleri (Avustralya) | Vatoz → **Vatoz Akıncısı** · Tuzlu Diş → **Timsah Zırhlısı** · Terra Australis → **Kayıp Kıta Kaptanı** · Bunyip → **Bunyip Kalyonu** |
| Kızıl Jaguarlar (Amazon) | Kızılbaş Akıncısı → **Jaguar Akıncısı** · Kara Kan Zırhlısı → **Boitatá Kalyonu** · Kara Kanlı Sancakbeyi → **Jaguar Reis** |

## Harita zorluğu (2026-12-29, GÜNCEL)

Kullanıcı kararı: **zor haritalar Kuzey, Niflheim, Sibirya, Kanada, Japonya, Doğu Çin ve Avustralya**; kalanlar kolay ya da orta. Bu bölüm aşağıdaki eski basamak sayılarını geçersiz kılar.

- **Ortak sancak:** her haritada sancak gemisi aynıdır (Sv.15, 6.500 can, zırh 13, 94 hasar, 16.000 altın, 1.500 XP, 12 dakikada bir). Sebep: ileri seviye oyuncu tek bir uzak haritaya sıkışmasın, her yerde işi olsun. Kuzey ve Santorini'de sancak yoktur, orada bosslar vardır. Abis ayrı tutulur.
- **Unutulmuşlar:** Jaguar Reis ortak sancak, Kara Lotus Hükümdarı ağır gemidir (3 dakikada döner). İkisinin doğuş süresi `shared/npcHarita.js` → `map1GemiEk`. Çevrimiçi kale takviyelerinde ailenin son kademesi gelmez (`DenizOdasi.ts` → `kaleSavunmaAdim`), yoksa sancak ödülü sürekli toplanırdı.
- NPC seviyesi en çok 15'tir (oyuncu tavanıyla aynı); Abis hariç.
- Bir geminin canı veya altını değişirse birlikte bakılacaklar: görev hedefi ve altını (`haritaGorevleri.js`), kervan kutu değeri (`ticaret.js` → `YUK_DEGERI`), `npm run check`.

**Zor haritalar (kolaydan zora)**

| Harita | Akıncı (can/hasar) | Muhafız | Ağır | Sancak |
|---|---|---|---|---|
| Donmuş Kuzey | Skadi Korsanı Sv.8 · 620/52 | Jotun Muhafızı Sv.9 · 900/64 | Ymir Kalyonu Sv.10 · 1.700/86 | — |
| Niflheim | Sköll Drakkarı Sv.9 · 800/60 | Stav Muhafızı Sv.11 · 1.530/61 | Garm Zırhlısı Sv.12 · 2.430/93 | Jarl Mánagarm Sv.15 · 6.500/94 |
| Sibirya | Ateş Kuşu Akıncısı Sv.11 · 940/67 | Morozko Buzkıranı Sv.12 · 1.780/65 | Mamut Kalyonu Sv.13 · 2.830/97 | Ölümsüz Kaptan Koşçey Sv.15 · 6.500/94 |
| Doğu Çin | Jiao Akıncısı Sv.11 · 940/67 | Bixi Zırhlısı Sv.12 · 1.780/65 | Kunpeng Kalyonu Sv.13 · 2.830/97 | Turna Amirali Sv.15 · 6.500/94 |
| Avustralya | Vatoz Akıncısı Sv.13 · 1.150/72 | Timsah Zırhlısı Sv.15 · 2.150/70 | Bunyip Kalyonu Sv.15 · 3.400/102 | Kayıp Kıta Kaptanı Sv.15 · 6.500/94 |
| Kanada | Kurtadam Korsanı Sv.13 · 1.180/74 | Sasquatch Kalyonu Sv.15 · 2.170/71 | Wendigo Yağmacısı Sv.15 · 3.600/104 | Şeytanın Kaptanı Sv.15 · 6.500/94 |
| Japonya | Kitsune Kaçakçısı Sv.14 · 1.300/72 | Oni Zırhlısı Sv.15 · 2.600/80 | Orochi Kalyonu Sv.15 · 4.200/116 | Kara Kaptan Umibozu Sv.15 · 6.500/94 |

**Kolay ve orta haritalar**

| Harita | Akıncı (can/hasar) | Muhafız | Ağır | Sancak |
|---|---|---|---|---|
| Endülüs | Altın Elma Korsanı Sv.6 · 400/42 | Herkül Zırhlısı Sv.7 · 650/44 | Ladon Kalyonu Sv.9 · 1.200/66 | Geryon Reis Sv.15 · 6.500/94 |
| Mısır | Skarabe Yağmacısı Sv.6 · 400/42 | Sobek Kadırgası Sv.7 · 650/44 | Ammit Kalyonu Sv.9 · 1.200/66 | Kaos Kaptanı Apofis Sv.15 · 6.500/94 |
| Baharat | Sinbad Levendi Sv.7 · 450/44 | İfrit Kadırgası Sv.8 · 700/48 | Simurg Kalyonu Sv.9 · 1.300/70 | Süheyl Reis Sv.15 · 6.500/94 |
| Batı Afrika | Anansi Korsanı Sv.7 · 530/48 | Nanka Kalyonu Sv.8 · 800/56 | Sasabonsam Zırhlısı Sv.10 · 1.500/78 | Kaptan Anansi Sv.15 · 6.500/94 |
| Fırtına Kıyısı | Siren Korsanı Sv.8 · 580/50 | Lusca Kalyonu Sv.9 · 850/60 | Karibdis Zırhlısı Sv.10 · 1.600/82 | Kara Fener Kaptanı Sv.15 · 6.500/94 |
| Muson | Kaplan Korsanı Sv.8 · 580/50 | Barong Kalyonu Sv.9 · 850/60 | Naga Zırhlısı Sv.10 · 1.600/82 | Kaplan Kaptan Sv.15 · 6.500/94 |

## Kod haritası
| Yer | Ne |
|---|---|
| `shared/npc/index.js` → `MAP1_AILELERI = [LOTUS, KIZILBAS]`, `AILE_GORUNUM` | Aile kaydı |
| `shared/npc/lotus.js`, `kizilbas.js`, `uzakDogu.js` | Aile kimliği, sınırlar (`adaIdx`, `limanX/Z`, `takipMaxR`), `kademeler` (can, hasar, zırh, ölçek, ödül, rol), `..._GORUNUM` (gövde, boya, yelken, bayrak) |
| `shared/npc/kuzeyFilo.js`, `donmusFilo.js`, `gemiTipleri.js` | Map 2 devriyesi, gece yarısı Donmuş Filo + Kar Boss, ortak 6 gemi tipi (`NPC_GLB_HARITA`, `MODERN_NPC_SABLONLAR`) |
| `shared/aileler.js` → `KORSAN_AILELERI`, `AILE_BY_ID`, `aileBul`, `aileKademeBul`, `aileDusmanlikBilgi`, `korsanNamiUnvan`, `NPC_RUTBE_ESIKLER`, `npcRutbeBilgi`, `npcTerfiKademeHesapla`, `bolgeBilgisiBul`, `MAX_AILE_NPC`, `MAX_TOPLAM_NPC` | Aile kuralları |
| `shared/npc/sisKurtlari.js` + `client/src/render/npcAileGemi.js`, `npcAileYelken.js` | Niflheim ailesi: sayılar + kendi gövde ve yelkenleri. `ozelGemiler` olan aile hazır gemi tiplerini kullanmaz; `terfiYok` ailede sınıf atlanmaz |
| `shared/npc/baharatKervani.js`, `karaFener.js`, `yesimNobet.js`, `batikMuhafizlar.js` | Baharat, Karayip, Doğu Çin ve Abis aileleri (sayılar). Görünümleri aynı kurucudan: `npcAileGemi.js`, `npcAileYelken.js`, `npcAileDesen.js` |
| `shared/npc/{herkulSutunlari,apofisFilosu,anansiKardesligi,mamutDisi,lanetliKurkculer,musonKaplanlari,dokuzKuyruk,guneyinDisleri}.js` | Endülüs, Mısır, Batı Afrika, Sibirya, Kanada, Muson, Japonya, Avustralya aileleri. Yerleri `shared/npcHarita.js` → `FILOLAR` (12'şer gemi). Sekizi de haritasında. Ada yeri veya ölçeği değişirse noktalar kıyı maskesiyle yeniden seçilir |
| `client/src/main.js` → `aileIsareti`, `haritaAileleriIsit` | Davul, boru, kırmızı fener; ailelerin önceden yüklenmesi |
| `shared/npcHarita.js` → `haritaNpcTanimlari` | Haritaya göre NPC listesi, bosssuz sayı (2026-12-31: Santorini 17, Kuzey 15, Amazon 12, Niflheim 15, Baharat 16, Fırtına 17, Doğu Çin 16, Abis 15, Ruh 8, Endülüs 15, Mısır 15, Batı Afrika 16, Sibirya 14, Kanada 15, Muson 15, Japonya 15, Avustralya 15). Büyük gemilerin küçük eşleri ve kolaçan gemileri `FILO_EK` tablosundan gelir (41). Amazon cepheleri `MAP1_FILO`. `cift`/`ciftOnder` birlikte gezme, `vurKac` açılıp dönme, `gizliDogus` gözden uzak doğuş |
| `server/src/rooms/DenizOdasi.ts` → `npcKademeVeRutbeUygula`, `npcRutbeSifirla`, `npcZaferIsle`, `npcBatti`, `bossCagir`, `karliBossCagir`, `geceYarisiBaslat`, `dinamikNpcSil`, `canliNpcSayisi`, `canliAileNpcSayisi` | Sunucu NPC yaşam döngüsü |
| `client/src/render/yaratiklar.js` → `aileNpcGemisi`, `aileNpcRutbeGuncelle`, `bossGemisi`, `krakenYap`, `krakenPoz` | NPC çizimi |
| `client/src/main.js` → `npcNesneKur`, `sunucuNpcEkle/Kur/Uygula/Sil`, `temizGemiAdi`, `bossSayacUiGuncelle`, `npcBalonGoster` | İstemci NPC'leri |
| `client/public/mapN/npcler/` | NPC/Boss temiz görsel arşivi (bkz. 10) |

## Rütbe (zafer) çarpanları — `npcRutbeBilgi`
| Zafer | Rütbe | gucCarpan (can & hasar) | odulCarpan | olcekEk |
|---|---|---|---|---|
| 0 | — | 1.00 | 1.00 | 1.00 |
| 1 | ★ | 1.04 | 1.10 | 1.01 |
| 2–3 | ★ | 1.08 | 1.25 | 1.03 |
| 4–5 | ★★ | 1.16 | 1.50 | 1.06 |
| 6+ | ★★★ | 1.24 | 1.80 | 1.09 |
- Uygulama: `maxHp = max(50, round(kademe.maxHp × gucCarpan))`, `bazHasar = max(4, round(kademe.bazHasar × gucCarpan))`, `olcek = kademe.olcek × olcekEk` (vuruş kutusu da büyür).

## Kurallar (V1 §2'den taşındı) — 3 Korsan Ailesi & Ada Kaleleri (`shared/aileler.js`)
1. **Kara Lotus Hanedanı (`lotus`, Ada 2 — `[-450, -165]`):**
   - Kullanıcının 4 gemilik özel JSON tasarımı: `govdeTip: "okyanus_hukumdari"`, boya `obsidyen_kor` (`#141214 / #241a18 / #d65a28 / #ff8a48`, `bitis: "zirhli"`), özel yelken `kara_lotus.webp` (`float: 0.04`).
   - 4 kademeli filo: **SV.2 Kül Lotusu Gözcüsü** (`maxHp: 130, bazHasar: 7, olcek: 1.40`) → **SV.3 Kor Lotus Akıncısı** (`maxHp: 220, bazHasar: 10, olcek: 1.10`) → **SV.4 Gölge Lotus Korveti** (`maxHp: 300, bazHasar: 13, olcek: 1.44`) → **SV.6 Kara Lotus Hükümdarı** (`maxHp: 460, bazHasar: 17, olcek: 1.52`) — `1d0f01e` dengesiyle; alarm kademesi canı çarpmaz.
2. **Uzak Doğu Tarikatı (`uzak_dogu`, Ada 1 — `[445, -170]`):** 3 kademeli filo (`SV.3–SV.6`, `dogu_cunk`).
3. **Kara Kanlı Kızılbaşlar (`kizilbas`, Ada 5 — `[475, 390]`):** 3 kademeli yüksek risk/ödül filosu (`SV.4–SV.7`, `pirate_storm`).
- **Aile Savunma, Sınır & Nam Kuralları:**
  - Haritada **yalnızca 3 korsan ailesi** bulunur, bunun dışında bağımsız NPC yoktur (`NPC_TANIM = []`). Oyun temelde **PvP odaklı** olduğundan haritada normalde **toplam 15 aktif NPC** (aile başı `5` kalıcı gemi: `1` Gözcü + `2` Akıncı + `1` Muhafız + `1` Sancak Gemisi; kırmızı alarmda en fazla `+1` muhafız, `MAX_AILE_NPC = 6`, `MAX_TOPLAM_NPC = 18`) bulunur. Tüm aile gemileri adanın liman ağzından (`limanX/limanZ`, `shared/aileler.js`) doğar; oyuncu vurmayı bırakınca 7 sn sonra rakip aile gemisiyle savaşa geri döner.
  - Oyuncu bir aile kalesine yaklaştıkça veya saldırdıkça alarm kademesi yükselir, daha büyük gemiler doğuş efektiyle (`fx.gemiDogus` + `ses.npcDogus`) üretilir ve ganimet artar.
  - Bir aileden batırılan gemi sayısına göre oyuncu bazlı **Aile Düşmanlığı** ve **Korsan Namı** artar.
  - Aileler arası sınır çatışmaları belirli aralıklarla kontrollü dozda gerçekleşir.
  - Hareket, devriye, dayanışma ve takılma kuralları → 41.

## ⚠ V1 ile kod farkları (kod esas alınmalı, ama kural değişikliği için kullanıcıya sor)
- Map 1'de artık **2 aile** var: `MAP1_AILELERI = [LOTUS, KIZILBAS]`. Uzak Doğu tanımı (`uzakDogu.js`) duruyor ama haritada değil.
- `MAX_AILE_NPC = 9` (V1: 6), `MAX_TOPLAM_NPC = 18`.
- Amazon (kod `map1`): aile başı 6 kalıcı gemi; liman ağızları Lotus `(-510, 100)`, Kızılbaş `(283, 390)`; cepheler `shared/npcHarita.js` → `MAP1_FILO`.
- **Güncel basamaklar (2026-12-25, durak sırasına göre):** Santorini gözcüsü Sv.2, 90 can. Lotus Sv.7/8/8/10 → 440/520/620/1.400 can. Kızılbaş Sv.8/9/10 → 560/720/1.500 can. Niflheim'da Sis Kurtları: Sköll/Hati Sv.11/12, 1.050 can · Stav Muhafızı Sv.13, 1.950 can · Mánagarm Sv.15, 6.000 can. Baharat Sv.13–17 (sancak 6.900 can), Fırtına Sv.14–20 (10.400), Doğu Çin Sv.17–22 (13.800), Abis Sv.20–25 (17.000). Yukarıdaki V1 sayıları eskidir; hasar, zırh ve ödül `shared/npc/*.js` içindedir.
- **Yeni sekiz harita (2026-12-27):** Endülüs Sv.8–12 (sancak 3.400 can), Mısır 9–13 (4.700), Batı Afrika 10–14 (5.300), Sibirya 12–17 (7.000), Kanada 14–19 (8.800), Muson 15–20 (10.200), Japonya 19–24 (15.200), Avustralya 20–25 (16.200). Tablo ve davranışlar: `docs/NPC_AILELERI_PLANI.md` 4.11.
- **NPC gövdesi (2026-12-27):** Paladin nizamı: yanlar paralel, orta genişlemez, alt hat ve kuşaklar düz, kıç suya doğru yumuşak kavisle incelir, toplar biraz içeride, bıçak pruva; `npcAileGemi.js` → `HAT` (`keskin`). Oyuncu gemilerinde bu ayar yok.
- **Başa baş ağır gemiler (2026-12-27):** ailenin **son kademesi**, `rol: 'agir'`: Talos (Santorini, Sv.8), Ymir (Kuzey, 9), Garm (Niflheim, 14), Simurg (Baharat, 16), Karibdis (Fırtına, 18), Kunpeng (Doğu Çin, 20), Batık Taht (Abis, 23). Haritada 2'şer (Talos 1). 115–130 m'ye girene ateş açar, 3 dakikada döner; Talos yalnız vurulunca. `terfiUst`: sıradan gemi zaferle en çok bu kademeye çıkar. Görünen boy `npcAileGemi.js` → `boy`, vuruş kutusu `olcek`; ikisini karıştırma. Kervan gemisi ailenin kendi `olcek` değeriyle çizilir.
- Santorini'de gözcü ve fırkateynler yalnız vurulunca (ya da çarpılınca) karşılık verir (`savunmaModu`); dış sulardaki Kalyonlar (kademe 3) 118 m içine giren gemiye kendiliğinden ateş açar.
- **Aile davranışları (2026-12-26):** Baharat kervanında Bağla kaçar, Sambuklar korur · Fırtına'da Yaralı Brik vurulunca feneri kızarır, 2 sn sonra Sirenler gelir · Doğu Çin'de üç Jiao, 1,5 sn önce davulla aynı anda ateş eder · sancaklar 12 dakikada doğar, mini haritada altın flama taşır. Plan ve gerekçe: `docs/NPC_AILELERI_PLANI.md`.
- **Donmuş Filo eskortları** (`donmus_eslikci_*`) `kuzey_filo` kademesini kullanır ama eski görünümünü korur (`donmusEslikciMi`).
