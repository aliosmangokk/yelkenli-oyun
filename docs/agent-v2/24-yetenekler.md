# 24 · Yetenek Ağacı `[K]` (Kaptanlık Kodeksi)
**Bağlı paketler:** 20 (her yetenek etkisi hasar/can/isabet formülüne girer), 23 (kalkan, tamir, mayın, zıpkın yetenekleri), 60 (yetenek ağacı arayüzü)

## Kod haritası
| Yer | Ne |
|---|---|
| `shared/skiller.js` → `MERKEZ_SKILL`, `BORDA_SKILL`, `SKILL_DALLARI`, `SKILL_LISTE`, `SKILL_BY_ID` | Tanımlar (ad, kısa metin, değerler, max kademe) |
| `shared/skiller.js` → `skillStatHesapla` | **Tek stat kaynağı** → `s.sk` (hasar zincirinde kullanılan tüm alanlar) |
| `shared/skiller.js` → `kaptanlikPuaniHesapla`, `harcananKp`, `dalPuanHesapla`, `aktifMuhurBul`, `skillAgaciDogrula` | Puan ve doğrulama (`MAX_KP = 26`, `KADEME_SART {2:4, 3:8, 4:11}`, ücretsiz sıfırlama Sv.8'e kadar, sonra `250 Altın`) |
| `shared/atisMekanik.js` → `V1_SKILL_YAMA`, `V2_SKILL_YAMA`; `skillAtisModuUygula` | I-1, I-4, I-6, II-4 metin ve etkileri atış moduna göre değişir |
| `server/src/rooms/DenizOdasi.ts` → `skillVurusTetikle`, `zaferTetikle`, `yetenekIsle` | Vuruşta tetiklenen istif/mühür etkileri (gazap, volkan, fırtına, armada, ferman, zafer) |
| `client/src/skiller.js` → `skillerKur` | Ağaç arayüzü; `client/src/render/skillIkon.js` 25 SVG ikon |
| `client/src/main.js` → `yetGuncelle`, buff şeridi (`ogeler.push({ id: 'II-6' … })`) | Aktif etki göstergeleri |

## Yetenekler ve `s.sk` alanları (`skillStatHesapla`)
- **0 Demir Taç Yemini** (merkez): **2026-12-13 kullanıcı kararıyla kaldırıldı** — `maxHpEk 0`, `altinCarpan 1`, `namCarpan` tabanı 1; `'0'` anahtarı yalnız eski kayıt uyumu için durur, arayüzde düğmesi yok. **0-B Ağır Borda Donanımı**: `ekBordaSol/Sag = r×2`, `ekTopKapasite r×4`.
- **Dal I · Kızıl Barut & Volkan:** I-1 Barut Kurutma `dolumAzalt` (V2 %3/6/9) · I-2 Obsidyen Delici `zirhDelme` 3/6/9 · I-3 Korsan Gazabı `gazapKritikBasi` 1.5/2.5/3.5 × istif (20 sn, 5 istif) · I-4 Usta Topçu Nişanı `topIsabetEk` +3/6/9 (V1: İkiz Borda `ikizBordaHasar`) · I-5 Yakın İnfaz Yatağı `yakinKritikEk` .06/.12 + `infazKalkanGecikme` · **I-6 VOLKAN KIYAMETİ** (mühür) 26 + %7 maxHp patlama.
- **Dal II · Kara Lotus & Rüzgâr:** II-1 İpek Halat `donusYuzde` · II-2 Akıntı Okuyucu `savasDisiHiz` · II-3 Alacakaranlık Dümeni `kacinmaTavan` 20+3r · II-4 Savaş Manevrası `catismaHizEk/catismaDonusEk` · II-5 Sisten Kıyı Hayaleti `pusuMenzil` 10/18, `pusuKritik` 15/30, `kiyiDonus` · **II-6 DOKUZ KUYRUKLU FIRTINA** (mühür).
- **Dal III · Demir Taç & Batık Zırh:** III-1 Meşe & Çelik Zırh `zirh` + `maxHpYuzde` 3/6/9 · III-2 Kanlı Güverte `canCalma` 3/6/9 · III-3 Kusursuz Siper Ustası `siperCdAzalt`, `siperYansit` · III-4 Demir Taç Marangozları `tamirCdAzalt`, `catismaTamirKoruma` · III-5 Son Sancak Direnişi `sonSancakAzalt` .18/.32 · **III-6 ÖLÜMSÜZ ARMADA** (mühür, armada darbesi %5 maxHp).
- **Dal IV · Kurukafa & Leviathan:** IV-1 Ganimet & Baharat İkmali `sandikYaricap`, `gulleTasarruf` · IV-2 Leviathan Zıpkıncısı `zipkinCdAzalt`, `zipkinMenzilEk`, `zipkinSonVurusAltin` · IV-3 Mayın Tuzakçısı `fici*` · IV-4 Hanedan Avcısı `aileHasar` .04/.08/.12, `aileInciEk`, `namCarpan` · IV-5 Zafer Yağması `zaferCdOran`, `zaferCanOran` · **IV-6 ALTIN ŞELALE FERMANI** (mühür; `fermanC`, açılış ×1.18, zıpkın işareti ×1.18, ganimet altını ×(1+istif×.05)).
- Kademe 4 mühürlerden en fazla **1** aktif (`muhur`).

## Kurallar (V1'den)
- Yetenek Ağacı `[K]` arayüz standardı (oyma ahşap + pirinç, `#sk-detay`) → 60.

## Kullanıcı kararları (2026-12-13)
- Yetenek puanının adı **Kaptan Mührü** ("Kalan Kaptan Mührü"). "Mühür" kelimesi yalnız yetenek sisteminde kullanılır.
- 4 Efsanevi Mühür (I-6, II-6, III-6, IV-6) **aynen kalır**; yetenek ağacına bu yönde dokunma.
- Sıfırlama **her yerden** yapılır (liman şartı kalktı); ücret kuralı aynı.
