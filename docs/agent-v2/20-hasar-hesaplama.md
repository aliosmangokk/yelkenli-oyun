# 20 · Hasar Hesaplama — Tüm Çarpanlar (KRİTİK)
**Bağlı paketler (hepsi okunmadan hasara dokunma):** 21 toplar · 22 güverteler · 23 gülle/barut/kalkan/mayın/zıpkın · 24 yetenekler · 25 kaptan özellikleri · 30 gemi modelleri · 70 filo · 40 NPC kademe/rütbe (NPC hasarı için)

> Değerler 2026-12-12 kodundan okundu. Bir sayıyı değiştirmeden önce aynı formülün **sunucu** (`server/src/rooms/DenizOdasi.ts`) ve **istemci** (`client/src/main.js`) kopyalarını birlikte güncelle.
> Aktif atış modu: **V2** (`VARSAYILAN_ATIS_MODU = 'v2'`, `shared/atisMekanik.js`). V1 (Q/W/E) arşivde, tek satırla geri dönebilir; formül farkları en altta.

## Hasar zinciri — sırayla (V2, oyuncunun topu)

### 1) Tek top (`shared/ekipman.js` → `topUret`, `topStatYenile`; tablolar `shared/atisMekanik.js`)
| | Demir (sv1) | Altın (sv2) | İnci (sv3, gelişim 1.Sv) |
|---|---|---|---|
| `hasar` (top başı) | 2.20 | 2.60 | 3.00 (gelişimle **değişmez**) |
| `isabet` | 50 | 65 | 75 → 10.Sv 81 |
| `kritik` % | 8 | 14 | 22 → 35 |
| `kritikHasar` | 45 | 45 | 45 → 61.5 |
| `menzil` m | 70 | 90 | 130 → 148 |
| `dolum` sn | 5.0 | 4.0 | 2.50 → 2.30 |
| `zirhDelme` % | 0 | 0 | 8 → 12.5 |
- İnci Top gelişimi `INCI_TOP_GELISIM_TABLO` + `inciTopSeviyeVeri`; aktif tavan `AKTIF_MAX_INCI_TOP_SV = 5`.
- Nadir top özelliği `TOP_OZELLIKLER` (şans `sans`: .04/.07/.10): `ekKritik` +3–7, `ekMenzil` +4–9 m, `canCalma` 2–6, `zirhDelme` 2–6.
- Tavanlar: `MAX_TOP_MENZIL = 150`, `MAX_KRITIK_SANS = 60`, `MAX_ZIRH_DELME = 15`, can çalma tavanı `9`.

### 2) Kaç top takılabilir = hasarın çarpanı (sunucu `ekipmanUygula`)
- `solKap = min(MAX_BORDA_SLOT (40), model.solKap + guverte.solEk + sk.ekBordaSol)` — sağ aynı. `onKap = model.onKap` (güverte/yetenek eklemez).
- Güverte: Ahşap +1/+1, İnci +2/+2 (8 yuva) → **güverte top adedini, dolayısıyla toplam hasarı artırır** (22).
- Yetenek `0-B Ağır Borda Donanımı`: `ekBordaSol = ekBordaSag = r × 2` (24).

### 3) Kademe grupları (`topGruplariHesapla` → `kademeStatHesapla`)
- Sol + ön + sağ bordadaki **tüm** toplar türüne göre 3 gruba ayrılır (Demir / Altın / İnci); her grup kendi dolumuyla ayrı salvo atar (`solCd` = Demir, `ortaCd` = Altın, `sagCd` = İnci).
- Grup: `toplamHasar = Σ top.hasar` · isabet, kritik, kritikHasar, dolum, menzil = **ortalama** · `canCalma`, `zirhDelme` = `max(ortalama, en yüksek × 0.35)` (tavan 9 / 15) · görsel gülle `gulleSayi = round(adet/10)`, 1–8 (`v2GorselGulleSayisi`).

### 4) Salvo (`shared/sim.js` → `kademeSalvoAtis`)
```
menzil      = min(150, grup.menzil + gemiMenzilEk + oz.menzilEk + (pusu ? sk.pusuMenzil : 0))
yakinMenzil = mesafe <= menzil × 0.5
dolum       = grup.dolum × max(.75, 1 − sk.dolumAzalt) × max(.75, 1 + oz.dolumYuzde/100)
etkinIsabet = clamp(25…100, grup.isabet + sk.topIsabetEk + (atıcı hızı < 1.2 ? 8 : 0) − manevraKacinma(hedef))
muhCarpan   = gemiHasarC × filoHasarC × fermanC × acilisC × barutC × ozHasarC
ekSalvo     = min(35, siperDepo)                       // III-3 Kusursuz Siper yansıtması
hamSalvo    = max(gulleSayi, hasarSapma(grup.toplamHasar × etkinIsabet/100 × muhCarpan + ekSalvo × barutC))
```
- **İsabet ıskayı değil, çekirdek hasarın yüzdesini belirler** (V2'de oyuncu gülleleri suya düşmez, `zorlaVurur: true`).
- `manevraKacinmaYuzde(hedef)`: hedef hız/dönüşüne göre 0…`hedef.sk.kacinmaTavan` (20 + II-3 × 3).
- `hasarSapma`: ×(0.80…1.20) (`AYAR.hasarSapma = .20`), yuvarlanır, en az 1. Salvoda **bir kez** uygulanır; parçalar `sapmaHazir` ile işaretlenir, vuruşta tekrar uygulanmaz.
- Çarpanlar:
  | Çarpan | Kaynak | Değer |
  |---|---|---|
  | `gemiHasarC` | `GEMI_MODELLERI[].hasarC` (30) | korvet 1.06 · kalyon 1.14 · elit 1.22 · koleksiyon 1.20–1.24 |
  | `filoHasarC` | `filoHasarCarpani` `shared/filo.js` (70) | 1 + 0.01 × aktif üye (en fazla 10 → 1.10) |
  | `fermanC` | Mühür IV-6 | 1 + fermanIstif × 0.02 |
  | `acilisC` | IV-6, ≥5 istif ve 8 sn ateşsiz | 1.18 |
  | `barutC` | Barut açık (`s.barutAktif`) (23) | 1.10 (`AYAR.barutHasarC`) |
  | `ozHasarC` | Kaptan özelliği (25) | max(0.5, 1 + oz.hasarYuzde/100) |
- Kritik şansı: `min(60, grup.kritik + gazap (I-3: 1.5/2.5/3.5 × istif ≤5) + pusuKritik (II-5: 15/30) + oz.kritikSans)`; sonra `salvo()` yarım menzilde **+25** ekler (60 tavanından **sonra** — toplam 85'e çıkabilir).
- `kritikHasarEk = (grup.kritikHasar − 45)/100 + oz.kritikHasarYuzde/100`
- `kritikHasarC = yakinMenzil ? 1.15 + sk.yakinKritikEk (I-5: .06/.12) : 1`

### 5) Vuruş anı (sunucu `adim` → mermi döngüsü; istemci `main.js` `adim` içinde aynısı)
```
kritik    = rnd×100 < B.kritikSans
kritikEk  = kritik ? (0.30 … 0.60 rastgele) + B.kritikHasarEk : 0     // AYAR.kritikBonusMin/Max
yakinC    = (kritik && yakinMenzil) ? B.kritikHasarC : 1
vurusDmg  = max(1, round(B.hasar × (1 + kritikEk) × yakinC))
```
- Hedef **aile NPC'si** ise: × (1 + `sk.aileHasar`) (IV-4: .04/.08/.12).
- Zıpkınla işaretli hedef (IV-6 Ferman): × 1.18, tek sefer.
- Ölümsüz Armada (III-6) tetik güllesi: + atıcı maxHp × %5 (en az 4) ve atıcı aynı miktar iyileşir.
- PvP: limandaki, aynı gruptaki, koruma süresindeki oyuncu vurulmaz.

### 6) Hedefte (`shared/sim.js` → `isabet(s, px, pz, dmg, muhimmat, zirhDelme)`)
```
vuruş kutusu: |boy| < 9 × olcek, |en| < 3.8 × olcek   (olcek = gemiOlcek; kraken: 7.8 m yarıçap)
efZirh    = max(0, (s.zirh + s.sk.zirh) − min(15, zirhDelme)) / 100
guvEngelC = 1 − min(35, s.guverteHasarEngel + s.oz.hasarEngel) / 100
sonSancak = III-5 aktifse 1 − (.18 / .32) : 1
KALKAN AÇIK:  hasar = max(1, round(dmg × (1 − azalt) × (1 − efZirh) × guvEngelC × sonSancak))
              azalt = .65 (normal) / .85 (ilk 0.75 sn Kusursuz Siper)  — gülle bonusu YOK
KALKANSIZ:    hasar = max(1, round(dmg × gülleBonus × (1 − efZirh) × guvEngelC × sonSancak))
              gülleBonus: kar 1.08 · kor 1.08 · firtina 1.08 · havai 1.08 · demir 1 (`GULLE_HASAR_CARPANI`) ; kraken × 0.65
```
- `s.zirh`: oyuncuda gemi modeli (30), NPC'de aile kademesi (40). `s.sk.zirh`: III-1 (3/6/9).
- Can çalma: atıcı `gerçek hasar × min(9, canCalma)/100` iyileşir.
- Fırtına Çağıran: vuruş hasarı Kar ile aynı (×1.08). İlk 3 salvonun verilen hasarının %10'u birikir (`FIRTINA_PAY`), 4. salvoda doğrudan candan düşer (zırh, kritik ve barut ikinci kez uygulanmaz). Aralıksız savaşta 40 isabetlik toplam demire göre ≈ %116'dır (Kar/Kor %108). Bağ `FIRTINA_BAG_SN` (8 sn) hasarsız kalınca kopar. Ayrıntı: 23.
- Havai Fişek Güllesi: vuruş hasarı Kar ile aynı (×1.08), ek etkisi yoktur.
- Kor Güllesi: vuruş hasarı Kar ile aynı (×1.08), yangının **ek hasarı yoktur** (`yanmaTik = 0`). Kalkansız isabette `s.yanmaSure = KOR_YANMA_SN` (5 sn); bu sürede tamir işlemez (`kalkanAdim`, `tamirAc`). Yeni isabet süreyi baştan başlatır, üst üste binmez; limanda söner. Kalkan açıkken, şarapnelde ve kulede yangın çıkmaz.
- Kar güllesi 3.5 sn yavaşlatır (zincir güllesi 2026-12-12'de kaldırıldı) (NPC'nin kar güllesi oyuncuyu yavaşlatmaz: `yavaslat = false`).
- III-5 Son Sancak: can %30'un altına inince 3 sn azaltma + top dolumları 0.8 sn (V1: 1.0) ileri sarar, 45 sn bekleme.

### 7) Can (max HP) — hasarın karşılığı
```
maxHp = round((model.maxHp + sk.maxHpEk (0 — Demir Taç Yemini 2026-12-13'te kaldırıldı)) × (1 + (sk.maxHpYuzde (III-1: 3/6/9) + guverte.hpYuzde + oz.hpYuzde) / 100))
```
- Sunucu `onJoin` + `ekipmanUygula`, istemci `gemiModeliUygula`. Üçü aynı formül.

## Diğer hasar kaynakları
| Kaynak | Formül | Yer |
|---|---|---|
| NPC topu → oyuncu/NPC | `hasarSapma(B.hasar)`; `B.hasar` = NPC `bazHasar` gülle sayısına bölünmüş; sonra hedefte `isabet()` (zırh, güverte engeli, kalkan geçerli) | `sim.js` `dusmanAdim`, sunucu mermi döngüsü |
| Kaptan aklı olan NPC (`akil`) | salvo `bazHasar × 0,9` (`KAPTAN_HASAR`); yalnız hedef bordadayken (40°–140°) ateş eder. İsabetli konum aldığı için hasar %10 kısıldı; birini değiştirirsen ötekine de bak | `sim.js` `dusmanAdim`, `npcAkil.js` `bordadaMi` (41) |
| Filo Adası kulesi | can 8000/12000/17000/23000, zırh 3/5/8/12, salvo `bazHasar` 40/68/92/138, menzil 145/160/175/190 m (Sv.1–4), 2,6 sn'de bir | `shared/kule.js` (70) |
| Filo Savunma Gemisi | can 3000/4500/6000/7500, zırh 5/7/9/11, `bazHasar` 60/75/90/105 (tersane Sv.1–4) | `shared/filoAda.js` → `TERSANE_SEVIYELERI` (70) |
| NPC `bazHasar` | aile kademesi `bazHasar × rütbe gucCarpan` (en az 4) | `npcKademeVeRutbeUygula`, `npcRutbeBilgi` (40) |
| Zıpkın → NPC | `hasarSapma((kraken ? guc×3 : guc×1.35) × (1+kritikEk) × (1−efZirh) × aileC)`; `guc` istemciden 15–36 sınırlı, kritik 0–25 + gazap | `zipkinIsle` |
| Zıpkın → oyuncu | `hasarSapma(guc × 0.65)`, menzil ≤ 72; kalkan/güverte engeli **uygulanmaz** (`hasarVer`) | `zipkinIsle` |
| Barut fıçısı (mayın) | NPC: `min(95, 38 + maxHp × %10)`; oyuncu: `38 + maxHp × %10`; `hasarSapma`, `hasarVer` | sunucu `adim` |
| Çarpışma | her iki taraf: `min(maxHp × %25, mevcutHp × %8–12)`, çift başına 2.2 sn bekleme | sunucu `adim`, `gemiAyirAdim` |
| I-6 Volkan Kıyameti | `min(NPC 90 / oyuncu 120, 26 + hedef maxHp × %7)` | `skillVurusTetikle` |
| Yanma (alev) | DoT; batışta temizlenir | `mermiVeYanmaTemizle` |

## Kurallar (V1 §3'ten taşındı)
- **Yarım Menzil Yakın Çatışma Bonusu:**
  - Hedef mevcut topların maksimum menzilinin yarısı ve içindeyse (`d <= menzil * 0.5`): **+%25 kritik isabet şansı** ve **+%15 kritik hasar (`kritikHasarC = 1.15`)** uygulanır; nişan yayı kor turuncusu yanar.
- **Batık Gemi / Batık NPC Sıfır Hasar Kuralı (`server/src/rooms/DenizOdasi.ts`, `client/src/render/gulleHavuz.js`):**
  - Bir oyuncu veya NPC battığı anda havadaki tüm mermileri ve hedeflerde bıraktığı alev yanması (DoT) `mermiVeYanmaTemizle` ile anında silinir.
  - Simülasyon adımında mermi/mayın vuruşları NPC yapay zekâsından **önce** işlenir; ölü saldırgan mermileri sunucu ve istemcide çift kilitlidir.
  - Zıpkın atışı sunucu-yetkilidir (`zipkin` mesajı); istemci çevrimiçi modda yerel NPC ölümü uygulamaz.
- `guverteHizEk` (`gemiAdim`) ve `guverteHasarEngel` (`isabet`) hem yerel simülasyonda hem 20 Hz Colyseus sunucusunda senkron çalışır.

## Statların yazıldığı yerler (değiştirirken üçünü birden kontrol et)
| Alan | Sunucu (`DenizOdasi.ts`) | İstemci (`main.js`) |
|---|---|---|
| `sk` (yetenek) | `onJoin`, `ekipmanUygula` → `skillStatHesapla` | `skiller.statAl()`, `gemiModeliUygula` |
| `oz` (kaptan özelliği) | `onJoin`, `ekipmanUygula` → `ozellikStatHesapla` | `ozellikleriUygula`, `gemiModeliUygula` |
| `gemiHasarC`, `zirh`, `gemiMenzilEk`, `gemiOlcek` | `onJoin` (`yeniGemi`), `ekipmanUygula` | `gemiModeliUygula` |
| `guverteHizEk`, `guverteHasarEngel` | `onJoin`, `ekipmanUygula` | `gemiModeliUygula` |
| `bordaStat` (sol/sağ/ön/gruplar) | `ekipmanUygula` | `bordalarDegisti` (envanter geri çağrısı) |
| `filoHasarC` | `filoUygula` | (yalnız sunucu) |
| `barutAktif` | `onJoin`, `ekipmanUygula` | `barutAcKapa`, `etkinBarutAktifMi` |

## V1 (arşiv Q/W/E) farkları — `bordaAtisV1`
- Her borda (sol/sağ/ön) ayrı; `bordaStatHesapla`; V1 top tablosu `V1_TOP_SEVIYELER` (Demir 2.50 / Altın 3.40 / İnci 4.50 hasar, isabet 80).
- Ön borda (kapasite ≤5) ×1.20 yoğunluk, dolum ×1.35. Gülle başı hasar `gulleHasar × etkinIsabet/100 × muhCarpan`.
- `ikizC` (V1 I-4 İkiz Borda: +%6/12/18 karşı borda 4.5 sn içinde) muhCarpan'a girer; V2'de I-4 = +%3/6/9 isabet.

## ⚠ Kodda gözlenen tutarsızlıklar (DÜZELTİLMEDİ — kullanıcıya sorulmadan dokunma)
- `GULLE_HASAR_CARPANI` / `gulleCarpaniAl` (`atisMekanik.js`) **hiçbir yerde kullanılmıyor**; kar +%15 gerçekte `isabet()` içindeki `muhBonus` ile uygulanıyor.
- İstemci PvP vuruş kopyası (`main.js`, uzak oyuncu döngüsü) `sapmaHazir`'ı dikkate almadan `hasarSapma` uyguluyor ve `yakinKritikC` kullanmıyor; sunucu ikisini de doğru uyguluyor. Çevrimiçi hasar sunucudan geldiği için etkisi görsel tahmin farkı olabilir.
- `main.js` `ag.npcVurusYolla` / `ag.pvpVurusYolla` çağırıyor, ancak `client/src/ag.js` bu fonksiyonları tanımlamıyor (sunucuda karşılık gelen mesaj da yok). Bu kol çalışırsa hata verir; ölü kod olup olmadığı doğrulanmalı.
- Kritik şansı yarım menzilde 60 tavanını aşabiliyor (+25 tavandan sonra ekleniyor). Bilinçli: `atisMekanik.js` "%60 (yarım menzil hariç)".
- V1 metnindeki "Altın Top menzil 82 / İnci 108, isabet 80, %20 sapma" değerleri **V1 modu** içindir; aktif V2 değerleri yukarıdaki tabloda.
