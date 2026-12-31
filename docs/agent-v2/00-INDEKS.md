# Agent V2 — Paket İndeksi ve Bağlantı Haritası

> **Agent V2 (bölümlenmiş)** · 2026-12-12. V1'in tamamı değiştirilmeden `docs/agent-v1/AGENT_V1.md` içinde saklanır.
> V1'deki her kural bir pakete taşındı. Kodla doğrulanan değerler ve V1 ile kod arasındaki farklar paketlerde **⚠** işaretiyle yazılı.

## Nasıl kullanılır (ZORUNLU)
1. Aşağıdaki **İş → Paket** tablosundan işin paketini bul ve oku.
2. Okuduğun paketin en üstündeki **"Bağlı paketler"** listesindeki paketleri de oku. Liste kısa tutuldu; atlama.
3. Koda dokunmadan önce paketin **Kod haritası** bölümündeki fonksiyon adlarını `grep` ile ara (satır numarası yazılmadı, kayar). Bir değeri değiştirmeden önce kullanan **her yeri** ara: aynı kural genelde 3 yerde yaşar → `shared/` (ortak kural) + `server/src/rooms/DenizOdasi.ts` (çevrimiçi, yetkili) + `client/src/main.js` (çevrimdışı/yerel mod ve anlık his).
4. Hasar, can, hız, menzil, isabet, kritik, zırh gibi bir **sayıya** dokunan her iş → önce `20-hasar-hesaplama.md`.
5. `02-calisma-kurallari.md` her işte geçerlidir (izinsiz değişiklik yasağı, önizleme, git).

## İş → Paket
| İş | Ana paket | Bağlı paketler (bunları da oku) |
|---|---|---|
| Proje, derleme, canlıya alma | 01 | 02 |
| Herhangi bir iş (genel kurallar, git) | 02 | — |
| FPS, takılma, havuz, ağ paketi boyutu | 03 | ilgili paket |
| Evren, hikâye, başkent, isimler | 04 | 40 |
| Haritalarda ortak kurallar, ada üretimi | 10 | 50, ilgili map paketi |
| Map 1 (`map1`; geçici ad Unutulmuşların Adası) | 11 | 10, 50, 40 |
| Map 2 (`map2`; geçici ad Donmuş Kuzey) | 12 | 10, 50, 40, 41, 23 |
| Map 3 · Demir Taç Suları (`map3`) | 13 | 10, 50, 04 |
| **Hasar, çarpan, can, zırh, kritik, isabet** | **20** | 21, 22, 23, 24, 25, 30, 70 |
| Toplar (Demir/Altın/İnci, gelişim, özellik) | 21 | 20, 22, 26 |
| Güverteler (8 yuva, Ahşap/İnci, dayanıklılık) | 22 | 20, 21, 26 |
| Gülleler, barut, mayın, zıpkın, kalkan, tamir | 23 | 20, 52 |
| Yetenek ağacı `[K]` | 24 | 20 |
| Korsan profilleri, 3 özellik yuvası, yeminler | 25 | 20 |
| Eşyalar, envanter `[Z]`, tersane `[B]`, ekonomi, ganimet | 26 | 21, 22, 31, 60 |
| Gemi gövdeleri, gemi modelleri, Tripo, elit/koleksiyon | 30 | 20, 31, 32 |
| Yelkenler, float, elit yelken | 31 | 30, 26 |
| **Gemi oluşturma (adım sırası)** | `.claude/skills/gemi-olustur/SKILL.md` | 30, 32, 20 |
| **Deniz canlısı (orka, balık; adım sırası)** | `.claude/skills/deniz-canlisi/SKILL.md` | 03, 50, 51 |
| Atölye / önizleme sahneleri | 32 | 30, 31, 40 |
| NPC aileleri, NPC gemileri, kademe, rütbe, boss | 40 | 20, 41, 30 |
| NPC hareketleri, devriye, yapay zekâ, çarpışma | 41 | 40, 03 |
| Denizler, atmosfer, yağmur, kar, sis | 50 | 10, 03 |
| Gemilerin arkasındaki iz / köpük efektleri | 51 | 50, 03 |
| Atış ve batma efektleri / animasyonları | 52 | 23, 61, 03 |
| Arayüz dili, HUD, alt bar, punto, ikon dili | 60 | 26 |
| Ses efektleri | 61 | 52 |
| Filo sistemi | 70 | 20, 60, 71 |
| Ağ, sunucu, AOI, mesajlar | 71 | 03 |
| Görev verici, eğitim | 72 | 26, 40 |
| PvP, grup, Kral Katili lonca, sohbet | 73 | 20, 71 |
| Balıkçılık | 80 | 26 |
| Bilinen kod hataları, V1 ↔ kod farkları | 99 | ilgili paket |
| Liman merkezi, sade arayüz, adım adım ilerleme planı | `docs/OYUN_GELISIM_PLANI.md` | 60, 26 |

## Bağlantı Haritası (bir sistem değişirse kim etkilenir)
Okun anlamı: **solda değişen şey → sağdakileri bozabilir.**

- **Top statları** (21) → borda/kademe statları → salvo hasarı (20) → envanter/liman tooltip metinleri (26, 60) → `client/src/limanPanel.js` sıralı özellik listesi
- **Güverte** (22) → borda kapasitesi = top adedi (21, 20) · hız · max can · hasar engelleme (20) · batışta dayanıklılık düşer (22, 26)
- **Yetenek** (24) → `s.sk` → isabet, dolum, kritik, zırh, can, kapasite, kalkan, zıpkın, mayın (20, 23) · yetenek metinleri V1/V2'ye göre değişir (`atisMekanik.js` YAMA)
- **Kaptan özellikleri** (25) → `s.oz` → hasar%, menzil, dolum, kritik, can%, engel, hız, altın (20, 26)
- **Gemi modeli** (30) → `maxHp`, `zirh`, `hasarC`, `menzilEk`, `solKap/sagKap/onKap`, `olcek` (vuruş kutusu!) (20, 21, 22)
- **Gülle türü** (23) → hedefte hasar bonusu ve yavaşlatma (20) · görsel (52) · ses (61)
- **Filo** (70) → `s.filoHasarC` (20) · isim plakası (60)
- **NPC kademe/rütbe** (40) → NPC `maxHp`, `bazHasar`, `zirh`, `olcek` (20, 41) · ödül (26)
- **Atış modu** `VARSAYILAN_ATIS_MODU` (`shared/atisMekanik.js`) → top tablosu, yetenek etkileri, salvo kuralı, alt bar — her şey (20, 21, 24, 60). Değiştirmek oyunun tamamını değiştirir.
- **Harita ID** (10) → ada maskeleri, NPC listesi, liman koruması, atmosfer, görev verici (11–13, 40, 50, 72)

## Paket listesi (dosya yolları)
- `01` → `docs/agent-v2/01-proje-canli-ortam.md`
- `02` → `docs/agent-v2/02-calisma-kurallari.md`
- `03` → `docs/agent-v2/03-performans.md`
- `04` → `docs/agent-v2/04-evren-hikaye.md`
- `10` → `docs/agent-v2/10-harita-ortak.md`
- `11` → `docs/agent-v2/11-map1-unutulmuslar.md`
- `12` → `docs/agent-v2/12-map2-donmus-kuzey.md`
- `13` → `docs/agent-v2/13-map3-demir-tac.md`
- `20` → `docs/agent-v2/20-hasar-hesaplama.md`
- `21` → `docs/agent-v2/21-toplar.md`
- `22` → `docs/agent-v2/22-guverteler.md`
- `23` → `docs/agent-v2/23-gulle-barut-kalkan-mayin-zipkin.md`
- `24` → `docs/agent-v2/24-yetenekler.md`
- `25` → `docs/agent-v2/25-kaptan-ozellikleri.md`
- `26` → `docs/agent-v2/26-esyalar-envanter-tersane.md`
- `30` → `docs/agent-v2/30-gemi-govdeleri-modeller.md`
- `31` → `docs/agent-v2/31-yelkenler.md`
- `32` → `docs/agent-v2/32-gemi-olusturma-atolye.md`
- `40` → `docs/agent-v2/40-npc-aileleri.md`
- `41` → `docs/agent-v2/41-npc-hareketleri.md`
- `50` → `docs/agent-v2/50-deniz-atmosfer.md`
- `51` → `docs/agent-v2/51-iz-efektleri.md`
- `52` → `docs/agent-v2/52-atis-batma-efektleri.md`
- `60` → `docs/agent-v2/60-arayuz-dili.md`
- `61` → `docs/agent-v2/61-ses.md`
- `70` → `docs/agent-v2/70-filo.md`
- `71` → `docs/agent-v2/71-ag-sunucu.md`
- `72` → `docs/agent-v2/72-gorev-egitim.md`
- `73` → `docs/agent-v2/73-pvp-grup-lonca-sohbet.md`
- `80` → `docs/agent-v2/80-balikcilik.md`
- `99` → `docs/agent-v2/99-kod-uyarilari.md`

## Ek belgeler (`docs/`)
`HARITA_URETIM_STILI.md` (10) · `TRIPO_GEMI_GOVDELERI.md` (30) · `20_OZGUN_GEMI_PROMPTLARI.md` (30, 32) · `FILO_SISTEMI_ARASTIRMA.md` (70) · `SINEMATIK_AKICILIK.md` (52)
