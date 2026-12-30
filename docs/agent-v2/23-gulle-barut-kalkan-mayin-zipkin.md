# 23 · Gülleler, Barut, Kalkan, Tamir, Mayın (Fıçı), Zıpkın
**Bağlı paketler:** 20 (hasar formülü), 52 (gülle/patlama görselleri), 61 (sesler), 60 (alt bar slotları), 24 (bu sistemleri güçlendiren yetenekler)

## Gülle (mühimmat) türleri
| Tür | Hedefte etkisi (`shared/sim.js` `isabet`) | Kim kullanır |
|---|---|---|
| `demir` | ×1.00 | oyuncu (standart), NPC |
| `kar` | ×1.08 + 3.5 sn yavaşlatma (kalkan açıksa bonus yok) | oyuncu (Kar Güllesi), Map 2 NPC'leri (oyuncuyu yavaşlatmaz) |
| `kor` | ×1.08 + 5 sn yangın: ek hasar yok, yanarken tamir yok (kalkan yangını önler) | oyuncu (Kor Güllesi) |
| `alev` | yanma (DoT) | boss NPC (`main.js` `npcNesneKur`) |
- Market: Kar ve Kor Güllesi 1.000 adet = 100 İnci (`tersane.js` `ITEM_LISTE`, 2026-12-31).
- İkonlar aynı şablondan: karanlık güverte, ahşap üstünde gülle (`assets/hud/{demir,kar,kor}.webp`; 4K asıllar `varliklar/ikon-kaynak/`, Flow projesi "Yelkenli Oyun - Gülleler"). Kar ve Kor adının yanında ★ vardır (`ITEM_LISTE` `yildiz`).
- Kor Güllesi görüntüsü: `render/korGulle.js` (oyun köprüsü) + `render/yeniGulleEfekt.js` (motor, ateş hacmi, FPS koruması); `gulleHavuz.js` kor gülleyi çizmez, uçuşu köprüye verir. Bir salvoda en çok 4 küp görünür, hasar bütün güllelerden işler. İz gemiye bağlı değildir: hareketli gemi arkasına döker, duran gemide yanlara ve kıça serilir, gemi batsa da denizde süresi bitene kadar yanar (`izSer`). Önizleme `client/yeni-gulle-onizleme.html`.
- Oyuncu geçerli türleri: `gecerliGulle` (`shared/atisMekanik.js`; istemci ve sunucu aynı) → `kar` / `kor` / `demir` (zincir güllesi 2026-12-12'de kullanıcı kararıyla oyundan kaldırıldı; eski `zincir` seçimi `demir`e düşer). Seçim: `muhimmatSec`, `gulleSeciciCiz`; alt bar Slot 6 (bkz. 60, 12).
- Gülle maliyeti `AYAR.gulleFiyat = 2` (100 gülle = 200 Altın); tüketim salvo başına görsel gülle sayısı kadar; IV-1 / kaptan özelliği ile tasarruf şansı (`gulleTasarruf`).

## Barut
- `AYAR.barutFiyat = 3`, `AYAR.barutHasarC = 1.10` (+%10 hasar, salvo `muhCarpan`'a girer). Barut tüketimi = gülle tüketimi.
- İstemci: `main.js` → `etkinBarutAktifMi`, `barutAcKapa`, `barutTuketVeKontrolEt`; sunucu `s.barutAktif`. Önizleme `client/barut-onizleme.html`.

## Kalkan (alt bar `1`)
- `AYAR.kalkanSure 2.6 sn`, `kalkanBekleme 16 sn`, `%65` azaltma; ilk `0.75 sn` **Kusursuz Siper** `%85`. `kalkanAc`, `kalkanAdim` (`sim.js`). III-3: siper bekleme azaltma + yansıtma deposu (`siperDepo`, en fazla 35, sonraki salvoya eklenir).

## Tamir (alt bar `R`)
- Aç/kapa sürekli tamir: her `1 sn` maxHp'nin `%10`'u; ateş edince ya da hasar alınca kapanır (`tamirAc`, `tamirKapat`, `s.tamir = 0`). Limanda otomatik `18 can/sn` (`limanTamirAdim`). III-4: tamir bekleme azaltma + çatışmada koruma.

## Barut fıçısı / mayın (alt bar `2`)
- `ficiBekleme 14 sn`, taban `38` + hedef maxHp `%10` (NPC'de en fazla 95), yarıçap `9.5`, ömür `32 sn`. `ficiBirak` (`sim.js`), istemci `ficiAt`, sunucu mayın döngüsü, görsel `ficiYap` (`yaratiklar.js`). IV-3: hazırlanma 0.5 sn, yarıçap ×1.08/kademe, 2.5 sn yavaşlatma.

## Zıpkın
- `ZIPKIN_SEVIYELER` (`shared/ekipman.js`): Demir Zıpkın (250 Altın) → Çelik Dişli → Safir Kraken → Zümrüt Seri → Altın Leviathan (50 İnci); `zipkinGuc` 20–38.
- Sunucu-yetkili: istemci `zipkinAt` → `ag.zipkinYolla` → sunucu `zipkinIsle`. NPC menzili `96 + IV-2`, PvP ≤ 72 m; bekleme `AYAR.zipkinBekleme 5.5 sn` (PvP 11 sn), IV-2 azaltır. Hasar formülü: 20.
- ⚠ V1 arayüz kuralı "Zıpkın ve Rüzgâr alt bardan kaldırıldı" diyor (bkz. 60); zıpkın kodu ve yetenek etkileri hâlâ duruyor. Rüzgâr 3 Ara 2026'da kaldırıldı (`sim.js` yorumu); `AYAR.hiz*` alanları uyumluluk için duruyor.
