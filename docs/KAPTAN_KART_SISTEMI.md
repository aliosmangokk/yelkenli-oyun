# Kaptan Kart Sistemi — Devir Belgesi (AntiGravity / sonraki ajan için)

> **Kullanıcı kararları (2026-12-13):** Oyun toplam **50 seviye** (`OYUN_MAX_SEVIYE`, `shared/sim.js`); her seviye 1 geliştirme puanı. Kaptan Geliştirme'de **mühür yuvaları yok** ve mühür kartları stata katılmaz (`kartVeKaptanStat`). Aşama adları kaldırıldı → **Seviye 1 … Seviye 9**. **Başlangıç Çekilişi şimdilik kapalı** (oyuna girişte açılmaz). Aşağıdaki "3 Kaptan Mührü" anlatımı eskidir.

Durum: **TASLAK, oyuna bağlı değil.** Kurallar, arayüz ve görseller hazır; ayrı bir önizleme sayfasında çalışıyor.
Önizleme: `npx vite` (client) → `http://localhost:5174/kaptan-kart-sistemi.html` (port doluysa 5175).
Bir sekmeyi doğrudan açmak için sayfa adresinin sonuna ekle: `#gemi`, `#kaptan`, `#kazan`.

Proje kuralları geçerli: `AGENTS.md`. Hasar, can, hız gibi bir sayıya dokunmadan önce `docs/agent-v2/20-hasar-hesaplama.md` okunur.

---

## 1. Dosyalar — ne nerede

| Dosya | İçerik | Tasarım değişirken dokunulur mu? |
|---|---|---|
| `shared/kaptanKartlari.js` | **Bütün kurallar ve sayılar.** 20 kart, oranlar, gemi yuvaları, kaptan 9 aşama, güç hesabı, kazan. DOM yok; sunucu da kullanabilir. | Hayır (yalnız denge için) |
| `client/src/kaptanKart/tema.css` | **Bütün görünüm.** Renkler, yazı tipleri, çerçeveler, yerleşim, animasyonlar. 7 bölüm, başında içindekiler. | **Evet** |
| `client/src/kaptanKart/varliklar.js` | **Bütün görsel yolları.** Çerçeveler, ikonlar, gemi resimleri, portre. `temaUygula()` bunları CSS değişkeni yapar (`--kk-panel` vb.). | **Evet** |
| `client/src/kaptanKart/arayuz.js` | HTML yapısı ve tıklama olayları. 4 bölüm: `baslangicCiz`, `gemiProfiliCiz`, `kaptanGelistirmeCiz`, `kazanCiz`. | Yalnız yerleşim değişirse |
| `client/src/kaptanKart/ses.js` | **Gerçek korsan foley ses motoru.** Web Audio `AudioBuffer` (sıfır elektronik osilatör): `tik`, `muhur`, `yukselt`, `tamamla`, `sikke`, `hazine`. | Yalnız yeni ses eklenecekse |
| `client/kaptan-kart-sistemi.html` | Önizleme sayfası. Durumu `localStorage` (`kaptan-kart-onizleme`) içinde tutar. | Hayır |
| `client/public/kaptan-kart/` | Görseller ve sesler: `flow/` (8K Amiral Rodrigo sahne/kart/düğme parçaları), `ikon/` (1:1 Flow bronz kabartma ikonlar), `gemi/` (temiz kesim gemiler), `ses/` (foley kayıtları) | Yeni görsel/ses buraya |
| `client/ozellik-kart-onizleme.html` | Eski önizleme; artık yeni sayfaya yönlendiriyor. Silinebilir. | — |

### Tasarımı hızlı değiştirmek
1. **Yeni çerçeve veya ikon geldiyse:** dosyayı `client/public/kaptan-kart/` altına koy, `varliklar.js` içindeki yolu değiştir.
2. **Renk, yazı, boyut:** `tema.css` başındaki `.kk { --kk-... }` değişkenleri, sonra ilgili bölüm.
3. **9 dilimli çerçeveler** `border-image` ile çizilir. Yeni çerçeve görselinin köşe genişliği farklıysa yalnız kesim sayısını değiştir:
   - panel `96`
   - kart `80`
   - kutu `22`
   - düğmeler `0 82` ve `0 95`
   - şerit `0 140`
4. Bütün sınıflar `kk-` ile başlar; oyunun diğer stilleriyle çakışmaz.
5. **Kaptan Geliştirme ekranı başka yöntemle çizilir.**
   - Sahne Flow 8K tasarımının yazısız kopyasıdır: `flow/kg-sahne.webp` (2576×1449). Kamara, çerçeve, portre, halatlar ve boş kartlar bu görselin içindedir.
   - Yazılar, ikonlar (`ikon/asama-1..9.png`), inciler ve seçili kartın altın hâli (`flow/kg-kart-altin.webp`) HTML ile üstüne oturur.
   - Konumlar `tema.css` 6. bölümde % ile verilir; yazı boyları `cqw` biriminde, yani sahne büyüyünce yazı da büyür.
   - Kart yerleri `arayuz.js` içinde `KG_KOL` / `KG_SAT` (görsel pikseli) olarak tanımlıdır.
   - Yeni bir tasarım gelirse: yazısız görseli üret, sonra bu konumları ölç ve güncelle. Kesim betiği oturum notlarında; yöntemi: yazıyı maskele ve çevresinden doldur.
   - Akış tasarımdaki gibidir: karta tıkla → kart seçilir (altın), **GELİŞTİR** → seçili aşamaya 1 puan. Çift tıklama da puan basar. **SIFIRLA** puanları geri verir.

### Yer tutucu görseller (Flow'dan çizilecek)
- `KART_IKON` → eski yemin ikonları; her kademe ya da kart için ayrı ikon gerekir.
- `GEMI_GORSEL` → `20_ozgun_gemi_tek_onizleme.png` tasarım sayfasından kesildi (#05, #02, #20); gerçek gemi görselleri gelince değişir.
- Kazan → SVG; Flow'dan kazan resmi çizilecek.

---

## 2. Kurallar (shared/kaptanKartlari.js)

### Özellik kartları (gemi taşları)
- 20 kart: **S 4 · A 6 · B 5 · C 5**. Hiçbir S kartı %7'yi geçmez (`S_KART_TAVAN`).
- S kartları:
  - Kanlı Hasat: can çalma %7
  - Barut Lordu: top hasarı +%7
  - Fırtına Kanadı: seyir hızı +%7
  - Demir Gövde: hasar önleme +%7
- Başlangıç: 6 kart açılır, 1 seçilir. Oran kart başına **S 1.5 · A 8.5 · B 25 · C 65** (6 kartta S görme olasılığı ~%8.7 — gerçek nadirlik).
  - Kopya çıkmaz; bir kademe boşalırsa alt kademeye iner.
  - İlk yeniden çekiliş ücretsiz, sonrakiler **750 İnci**.
- Kartlar **gemiye** takılır (kaptana değil):
  - Korvet 1 · Kalyon 2 · Elit 4 · Koleksiyon 4 yuva.
  - Aynı kart bir gemide 1 kez; bir gemide en fazla **2 S**.
- Doğrulama: `gemiYuvaDogrula(sinif, yuvalar)` → `{tamam, hata}`. Sunucu bunu kullanmalı.

### Kaptan geliştirme & 3 Kaptan Mührü (Yemin Yuvaları)
- Kaptan **1 → 50 seviye**. Her seviye 1 Geliştirme Puanı verir; Sv.50 = 50 puan.
- **9 yeteneğin** hepsi baştan açık. Bir yetenek en fazla **6. seviyeye** çıkar (`ASAMA_MAX = 6`).
- **İvmeli puan bedeli (`ASAMA_PUAN_BEDEL = [1, 2, 3, 4, 6, 8]`):** Sv.1 = 1 puan, Sv.2 = 2, Sv.3 = 3, Sv.4 = 4, Sv.5 = 6, Sv.6 = 8 puan (tek yeteneği 6/6 yapmak = **24 puan**; Sv.50'deki 50 puanla en fazla 2 yetenek tam 6/6 veya dengeli dağılım yapılır).
- **Dişe dokunur değerler (`puanBasi`):** Her seviye **+%1** (Top Hasarı, Gövde Canı, Seyir Hızı, Kritik Şansı, Hasar Önleme), **Tamir +%2**, **Menzil +1.5 m** (6. seviyede sırasıyla +%6 / +%12 / +9 m).
- **3 Kaptan Mührü (Portre altında yan yana, fare ile önizleme kartı):**
  1. **1. Açılış Mührü · Unutulmuşların Adası (`map1` · Amiral Rodrigo):** Oyun başlangıcındaki 6 kartlık Başlangıç Çekilişi'nden seçilen yetenek doğrudan buraya mühürlenir.
  2. **2. Kuzey Mührü · Donmuş Kuzey (`map2` · Magnus Eisenbart):** Oyuncu sonraki haritaya geçip ilk kez limana girince kilit açılma efekti + sağ tarafta **"Yeni Liman Açıldı"** görev bildirimi ("ZINK!") kazanılır → çekiliş tekrarlanır → seçilen yetenek 2. Mühür yuvasına eklenir.
  3. **3. Demir Taç Mührü · Demir Taç Suları (`map3` · Demir Taç):** 3. haritanın limanına ilk girişte aynı kilit açılma efekti + sağ görev bildirimi → çekiliş tekrarlanır → seçilen yetenek 3. Mühür yuvasına eklenir.
- **Özellik cinsi standardı:** Aynı özellik cinsi tek ikon kullanır (`STAT_IKON`); renk cinsi belirtir (Saldırı kırmızı · Hız/Dönüş mavi · Savunma/Can/Tamir yeşil · Ekonomi altın), dış çerçeve/rozet kademeyi (`S/A/B/C`) belirtir. Stat yazıları oyunun `Georgia` serif (`tabular-nums`) puntosundadır.

| Aşama | Alan | Seviye başı | 6. seviyede (24 puan) |
|---|---|---|---|
| Miço | Gövde canı | +%1 | +%6 |
| Denizci | Tamir | +%2 | +%12 |
| Topçu Başı | Top hasarı | +%1 | +%6 |
| Reis | Seyir hızı | +%1 | +%6 |
| Kaptan | Kritik şansı | +%1 | +%6 |
| Kıdemli Kaptan | Gövde canı | +%1 | +%6 |
| Korsan Beyi | Top hasarı | +%1 | +%6 |
| Filo Amirali | Hasar önleme | +%1 | +%6 |
| Efsane Amiral | Menzil | +1.5 m | +9 m |

- Doğrulama: `kaptanDagilimDogrula(seviye, dagilim)`.
- Stat: `kaptanStat(dagilim)`.
- Boş puan: `kaptanBosPuan(seviye, dagilim)`.

### Güç ölçüsü
`GUC_AGIRLIK`: 1 birim statın kaç "güç %" ettiği.
- Hasar, can, hasar önleme, dolum: 1
- Can çalma: 0.8
- Hız: 0.5
- Kritik şansı: 0.4
- Tamir, menzil (m): 0.25
- Dönüş: 0.2
- Kritik hasar: 0.15
- Ekonomi: 0

Kaptan değerlerini değiştirmek için ağırlığı ya da `KAPTAN_TAM_GUC`'u değiştir; tablo kendiliğinden yeniden hesaplanır.

### Kazan (ad geçici: Kara Bakır Kazanı)
- Ödül oranları: S %0.5 · A %3 · B %11.5 · C %15 · Mühür Tozu ×10 %30 · 1.500 Altın %40.
- 50 karıştırmada A veya S gelmezse 50. karıştırma A+ olur (%10 S).
- Bedel: 1 Kazan Anahtarı ya da 120 İnci.
- `kazanKaristir(sayac)` → `{t, kart, sayac}`.

### Kartların kazanılacağı yollar (henüz kodda yok)

| Kaynak | Ne verir |
|---|---|
| Yeni gemi sınıfı (Kalyon, Elit) | 1 çekiliş |
| Aile sancak gemisi | 1 kart parçası; 5 parça = 1 çekiliş |
| Boss | 1 çekiliş (S 15 · A 25 · B 30 · C 30) |
| Görev zinciri sonu | En az A (S 20 · A 80) |
| Haftalık Korsan Kanunu, Kral Katili sikkesi | 1 çekiliş |
| Koleksiyon Defteri bölümü | S garantili |
| Yeniden Döküm (Demirci) | Mühür Tozu + İnci |
| Birleştirme | 3 aynı kademe → üst kademe (A→S %35) |

Diğer kurallar:
- **Kader sayacı:** 25 çekilişte S gelmezse 26. çekiliş S olur.
- Kopya kart gelirse Mühür Tozu'na döner.

---

## 3. Oyuna bağlama adımları (sırayla; her adım kullanıcı onayıyla)

1. **Stat birleştirme:** `s.oz` hesaplanan iki yerde de, kart ve kaptan statını yemin statının üstüne ekle: `statTopla(ozellikStatHesapla(yuvalar), kartVeKaptanStat({gemiSinif, gemiYuvalari, kaptanDagilimi}))`. Bu iki yer:
   - Sunucu: `server/src/rooms/DenizOdasi.ts` → `onJoin`, `ekipmanUygula`
   - İstemci: `client/src/main.js` → `ozellikleriUygula`, `gemiModeliUygula`
2. **Yeni alan `canCalma`:** `s.oz.canCalma` şu an hiçbir yerde okunmuyor. Vuruşta can çalma = `min(9, grup.canCalma + oz.canCalma)`; tavan 9 korunur (20 numaralı paket, 6. bölüm).
3. **Sınırlar korunur:**
   - `hasarEngel` güverte ile toplam en çok 35
   - kritik toplam 60
   - dolum çarpanı en az 0.75
   - `ozHasarC ≥ 0.5`
4. **Kalıcı kayıt:** `server/src/kaptanOzellik.ts` örnek alınarak her korsan için `{ kartlar: [id], gemiYuvalari: {gemiId: [id×4]}, kaptanSeviye, kaptanDagilimi: [9] }`.
   - Sunucu her değişiklikte `gemiYuvaDogrula` ve `kaptanDagilimDogrula` ile doğrular.
   - İstemciye durum mesajı gönderir.
5. **Arayüz:** liman panelinde (`client/src/limanPanel.js`) bir giriş:
   - `temaUygula()` çağır, `tema.css`'i içe aktar.
   - `gemiProfiliCiz` ve `kaptanGelistirmeCiz` fonksiyonlarını `durumDegisti` → sunucu mesajı ile kullan.
6. **İlk giriş:** mevcut yemin seçicinin (`kaptanProfil.js`) yerine ya da yanına `baslangicCiz` gelir. Hangisi olacağı kullanıcıya sorulacak.

## 4. Açık sorular (kullanıcıya sorulacak)
- **Kaptan seviyesi:** oyuncu seviyesiyle aynı mı, ayrı bir kaptan XP'si mi? Oyuncu seviyesinde rütbeler ~18'de bitiyor; Sv.50 için ayrı yol gerekebilir.
- **Puan basma bedeli:** yalnız puan mı, yoksa puan + İnci mi?
- **A ve B kartları:** bazı değerleri sayıca %7'nin üstünde (kritik hasar +%14, altın +%12, tamir +%10). Bunlar da %7'ye inecek mi?
- **Eski yeminler:** yeni kartlarla birlikte kalacak mı, kaldırılacak mı?
