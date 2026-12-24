# 12 · Map 2 (oyun ID `map2`)
> Ad kararı (2026-12-12): şimdilik **Map 2** denir; "Donmuş Kuzey Fiyordu" geçici addır, kalıcı isim sonra verilecek.
**Bağlı paketler:** 10, 50 (kar, sis, tipi), 40 (Kuzey Filosu, Donmuş Filo, Kar Boss), 41 (sektör devriyesi), 23 (Kar Güllesi), 72 (Magnus Eisenbart)

## Kurallar (V1 §4'ten taşındı)
- **Map 2 Kilitli Paket (`client/public/map2/map2.json` — *Donmuş Kuzey Fiyordu*):** Yerelde 4K Upscayl (`upscayl-standard-4x`) + `scripts/ada_seffaf_isle_kar.py` — Tek Ana Liman `liman1_buzul_tersanesi.webp` (3706×2035) + 5 gerçekçi karlı ada (`ada2_karli_kale_fener`, `ada3_kereste_degirmen`, `ada4_gozcu_hisar_balikci`, `ada5_kis_pazari`, `ada6_buzul_zirve`).
- **Kar ve sis:** Map 2 kar yağışı **`620` tanecik sabit**, doğal 6 kollu kristal doku, **boyut `5.6` (Tipi `6.4`), opaklık `0.96` (Tipi `1.0`)**, **rüzgârla savrulmasız**; ayrıca Map 2'de normal zamanda da sinematik organik kış sisi (`RingGeometry(52, 680)` + 3-oktav gürültü; Tipi'de yoğunlaşır) aktiftir. *Neden:* Eski `RingGeometry(184, 620)` Tipi'de keskin dairesel sis kenarı oluşturuyordu.
- **Map 2 Ayrı Agresif NPC, Sektör Dağılımı & Kar Güllesi:** Her haritanın NPC sistemi ayrıdır (`shared/npcHarita.js`). Map 2'de liman koruma kalkanı yoktur (yalnız ana liman koyu NPC yaklaşma mesafesi `122m` korunur); `18` buz grisi (`kuzey_filo`) gövdeli NPC 10 geniş açık deniz sektörü + 8 dış ada koridoruna (`bolgeX/bolgeZ/bolgeR`, %78 bölgesel / %22 harita geneli rota) yayılır, 4K 1:1 `kuzey_flama.webp` yelkeniyle dolaşır ve kar topu güllesi (`1.88×` boyut, mat kar beyazı + kar tozu izi) sıkar. *Neden:* Rastgele harita kiriş rotaları NPC'leri `(0, 0)` merkezinde topluyordu. Alt bar **Slot 6 `GÜLLE`** kutusundan yukarı açılan `62×62px` seçici (`#gulle-secici-yukari`, `z-index: 85`) + Envanter `[Z]` → `Gülleler` sekmesiyle **Kar Güllesi** (`+%15` buz hasarı + 3.6 sn yavaşlatma) seçilir.
- Arayüz: Map 2'de Map 1 aile efsanesi kapalı (bkz. 60).

## Kodla doğrulanmış
- `HARITALAR.map2`: 6 ada (0 Buzul Kraliyet Tersanesi `[-5,-380]` 365m, 1 Karlı Kale & Köprülü Fener, 2 Kereste & Değirmen Köyü, 3 Gözcü Hisarı & Balıkçı Koyu, 4 Karlı Kış Pazarı, 5 Buzul Zirve). Liman başlangıç `(12, -225)`, `r: 74`, `limanKoruma: false`, `karYagisi`, `tipiDestek`, `auroraDestek: true`. Güney Geçidi → Map 1: `(0, 545)`.
- Sunucu olayları (`DenizOdasi.ts`): `kuzeyNpcEkle`, `kuzeyDevriyeKur`, `tipiBaslat` (varsayılan 75 sn), `karliBossCagir`, `geceYarisiBaslat` (TSİ 00:00 Donmuş Filo + Amiral Boss; `tsiSaatBilgi` `shared/kuzeyIcerik.js`), `kuzeyOlayAdim`. Kar Boss tetik sayısı `KAR_BOSS_TETIK_SAYI = 25` (`shared/npc/donmusFilo.js`).
- Tek oyunculuda aynı olaylar istemcide yürür (`client/src/main.js` `yerelKuzey*`): tipi döngüsü ve gece yarısı MORS (can ve ganimet ×0.3 = 6.000 can, 1 eşlikçi). Böylece 2. ve 4. Kuzey görevi çevrimdışı da biter. Kar Boss sayacı yalnız çevrimiçidir.
- Kuzey içerikleri: `shared/kuzeyIcerik.js` → `KUZEY_GOREV_SABLON`, `KUZEY_GOREV_VERICI`, `KUZEY_OZEL_GEMILER`, `KUZEY_OZEL_YELKENLER` (bkz. 30, 31, 72). Buz Tacı rozeti: `schema.buzTaci`.
- Kar güllesi hasar bonusu hedefte `isabet()` içinde uygulanır (bkz. 20/23).
- Önizleme: `client/karli-adalar-test.html` (`karliAdalarTest.js`).
