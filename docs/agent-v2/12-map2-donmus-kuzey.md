# 12 · Map 2 (oyun ID `map2`)
> Ad kararı (2026-12-12): şimdilik **Map 2** denir; "Donmuş Kuzey Fiyordu" geçici addır, kalıcı isim sonra verilecek.
**Bağlı paketler:** 10, 50 (kar, sis, tipi), 40 (Kuzey Filosu, Donmuş Filo, Kar Boss), 41 (sektör devriyesi), 23 (Kar Güllesi), 72 (Magnus Eisenbart)

## Kurallar (V1 §4'ten taşındı)
- **Görsel paket (2026-12-26, yeni nesil):** 35 parça, `client/public/kuzey/`, yerleşim `shared/kuzeyYerlesim.js`, maske `shared/adaMaskeleriKuzey.js` (elle düzenlenmez, `cam-denizi/pisir.js` → `KUZEY` üretir). Ayrıntı ve dersler: `docs/KUZEY_HARITASI.md`. Eski `client/public/map2/` yalnız önizleme sayfalarında kullanılır.
- **Kar ve sis:** Map 2 kar yağışı `client/src/render/kuzeyKar.js`: normalde **sakin**, canlı boss varken **lapa lapa**, tipide sert (öncelik boss > tipi > sakin; ayrıntı `docs/KUZEY_HARITASI.md`); ayrıca Map 2'de normal zamanda da sinematik organik kış sisi (`RingGeometry(52, 680)` + 3-oktav gürültü; Tipi'de yoğunlaşır) aktiftir. *Neden:* Eski `RingGeometry(184, 620)` Tipi'de keskin dairesel sis kenarı oluşturuyordu.
- **Map 2 Ayrı Agresif NPC, Sektör Dağılımı & Kar Güllesi:** Her haritanın NPC sistemi ayrıdır (`shared/npcHarita.js`). Map 2'de liman koruma kalkanı yoktur (yalnız ana liman koyu NPC yaklaşma mesafesi `122m` korunur); `18` buz grisi (`kuzey_filo`) gövdeli NPC 10 geniş açık deniz sektörü + 8 dış ada koridoruna (`bolgeX/bolgeZ/bolgeR`, %78 bölgesel / %22 harita geneli rota) yayılır, 4K 1:1 `kuzey_flama.webp` yelkeniyle dolaşır ve kar topu güllesi (`1.88×` boyut, mat kar beyazı + kar tozu izi) sıkar. *Neden:* Rastgele harita kiriş rotaları NPC'leri `(0, 0)` merkezinde topluyordu. Alt bar **Slot 6 `GÜLLE`** kutusundan yukarı açılan `62×62px` seçici (`#gulle-secici-yukari`, `z-index: 85`) + Envanter `[Z]` → `Gülleler` sekmesiyle **Kar Güllesi** (`+%15` buz hasarı + 3.6 sn yavaşlatma) seçilir.
- **Orkalar (2026-12-31):** üç sürü, 12 orka, yalnız bu haritada ve yalnız görüntü. Kod `client/src/render/canliSurusu.js` + `denizCanlisi.js`, yollar `shared/canliYollari.js`. Ada yeri değişirse yollar yeniden üretilir (`docs/KUZEY_HARITASI.md` → Orkalar).
- Arayüz: Map 2'de Map 1 aile efsanesi kapalı (bkz. 60).

## Kodla doğrulanmış
- `HARITALAR.map2`: 1800×1800 m, ilk altı ada sırası sabit (0 liman, 1 kale, 2 değirmen, 3 hisar, 4 pazar, 5 zirve). Liman başlangıç `(12, -500)`, `r: 74`, `limanKoruma: false`, `karYagisi`, `tipiDestek`, `auroraDestek: true`. Güney Geçidi → Map 1: `(30, 800)`, giriş `(-75, 795)`. Donmuş Filo suyu `donmusFilo (90, -70)`. Deniz ve ışık: `camDenizi.js` → `KUZEY_HAVA`.
- Sunucu olayları (`DenizOdasi.ts`): `kuzeyNpcEkle`, `kuzeyDevriyeKur`, `tipiBaslat` (varsayılan 75 sn), `karliBossCagir`, `geceYarisiBaslat` (TSİ 00:00 Donmuş Filo + Amiral Boss; `tsiSaatBilgi` `shared/kuzeyIcerik.js`), `kuzeyOlayAdim`. Kar Boss tetik sayısı `KAR_BOSS_TETIK_SAYI = 25` (`shared/npc/donmusFilo.js`).
- Tek oyunculuda aynı olaylar istemcide yürür (`client/src/main.js` `yerelKuzey*`): tipi döngüsü ve gece yarısı MORS (can ve ganimet ×0.3 = 6.000 can, 1 eşlikçi). Böylece 2. ve 4. Kuzey görevi çevrimdışı da biter. Kar Boss sayacı yalnız çevrimiçidir.
- Kuzey içerikleri: `shared/kuzeyIcerik.js` → `KUZEY_GOREV_SABLON`, `KUZEY_GOREV_VERICI`, `KUZEY_OZEL_GEMILER`, `KUZEY_OZEL_YELKENLER` (bkz. 30, 31, 72). Buz Tacı rozeti: `schema.buzTaci`.
- Kar güllesi hasar bonusu hedefte `isabet()` içinde uygulanır (bkz. 20/23).
- Önizleme: `client/karli-adalar-test.html` (`karliAdalarTest.js`).
