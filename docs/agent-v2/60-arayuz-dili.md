# 60 · Arayüz Dili, HUD, Alt Bar, Punto, İkon Dili
**Bağlı paketler:** 26 (envanter/tersane panelleri), 02 (önizleme standardı), işin içerik paketi (21 top ikonu, 22 güverte ikonu, 70 filo plakası)

## Kod haritası
| Yer | Ne |
|---|---|
| `client/index.html` | HUD ve panel HTML/CSS (`--v1-serif`, `.ylk-*`, `#sk-detay`, `#liman-btn`, `#gulle-secici-yukari`, `#top-aktar-modal`) |
| `client/src/main.js` → `yetHudModuHazirla`, `yetGuncelle`, `yetSlotGuncelle`, `altSlotCdGuncelle`, `aaaCanHudGuncelle`, `hedefKartiAl`, `ekonomiUiGuncelle`, `gulleSeciciCiz`, `skorTabloCiz`, `ayarlarUiGuncelle` | HUD güncellemeleri |
| `client/src/render/hudIkon.js`, `render/skillIkon.js` | Alt bar ve yetenek ikonları |
| `client/src/render/efektler.js` → `canCubugu`, `canCubuguKameraAyarla` | Gemi üstü isim plakası + can barı |
| `client/src/buzEtki.js` | Kar güllesi yavaşlatma göstergesi |
| Önizleme | `client/hud-onizleme.html`, `boss-bar-onizleme.html`, `giris-onizleme.html`, `aile-isim-onizleme.html` |

## Kurallar (V1 §6'dan taşındı) — Tasarım Dili: `V1 Arayüz`, HUD & Punto Kararlılığı
- Yetenek Ağacı `[K]`, Elit Yelkenler `[Z]`/`[B]`, 10 Seviye Güverteler `[B]` ve Tersane Gemiler `[B]` için kalıcı standart: oyma ahşap + antik pirinç çerçeve, `--v1-serif` (`Georgia`) Title Case başlıklar, `-apple-system` net gövde metni, altta barok pirinç detay/aksiyon bandı (`.ylk-detay` / `#sk-detay`).
- **5'erli Aşağı Dizilen Grid & Net Seviye Adları:** Elit Yelkenler ve Güverteler yatay kaydırma yerine **5 sütunlu aşağı akan ızgara** (`.ylk-track`) ve `SV.1` yerine **`1. Seviye` – `10. Seviye`** başlıklarını kullanır.
- **Punto Kararlılığı (Sabit Ölçek):** `11px` (rozet/alt etiket) · `12px` (seviye, açıklama, kademe butonları) · `13px` (`İnci` & `Altın` bakiye, kart adı, aksiyon butonu; `tabular-nums` + `toLocaleString('tr-TR')`) · `17px` (detay başlığı); `250İ` yerine `250 İnci` yazılır. *Neden:* Karışık `9.5px–13.5px` boyutlar ve `Cinzel` bakiye sayıları gözü yorup tutarsızlık yaratıyordu.
- **Onaylı HUD & Alt Bar 1:** Sol üstte AoE2 tarzı sade **Seviye + Altın + İnci** çubuğu (gereksiz kontrol yazıları ve Map 2'de Map 1 aile efsanesi kapalı; Admin tek açılır `⚙ Admin Test` butonu altında). Alt Bar 1: **7 oyma maun slot** (`1: Kalkan`, `2: Mayın`, `K: Yetenek`, `B: Tersane [orijinal çapa]`, `Z: Envanter`, `6: Gülle ▲`, `R: Tamir`; Zıpkın ve Rüzgâr kaldırıldı; ikonlar Tersane antik-altın çizgi stilinde). `#liman-btn` can barı ve gülle seçiciyle çakışmaması için `bottom: 176px; z-index: 12` olarak sabitlidir.
- Filo kalkanı ve isim plakası yerleşimi → 70.
- Envanter toplar tooltip punto standardı → 26. Güverte arayüzü → 22.

## Kurallar (V1 §6'dan taşındı) — Onaylı Eşya İkon Tasarım Dili (Sinematik Koyu 3D PBR — Gelecek Tüm İtemler İçin Standart)
- Karikatürize/mobil dış çizgili ikonlar **asla** üretilmez; tüm eşya ikonları (`256×256` WebP, 1:1 tam kare dolgu, sıfır metin) oyunun koyu gerçekçi PBR diliyle üretilir: ıslak koyu meşe/abanoz kalaslar, dövme demir/bronz/gümüş metal patina ve koyu obsidyen (`#090c12`) üzerinde yüksek kontrastlı renkli ışık (Altın/Ahşap eşyalarda sıcak altın-kehribar `#ffbe48`, İnci eşyalarda parlak turkuaz-sedef `#7ee4ff`).
- **Kilitli Referans İkonlar:**
  - **Güverteler (`client/src/assets/guverte/`):** `guverte_inci.webp` (Seçenek 8 — içeriden turkuaz-inci ışıklı heybetli zırhlı lumboz & ıslak güverte kalasları) + `guverte_ahsap.webp` (birebir aynı açı ve siluetin kasıtlı olarak daha sönük/mütevazı, küçük toplu, kısık loş ışıklı eşi — İnci Güverte belirgin şekilde hedef/ihtişam ürünü kalır).
  - **3 Kademeli Top Seti (`client/src/assets/toplar/`, satın almada ve envanterde tam `78×78px` dolgu):**
    - `top_demir.webp` (SV.1 Demir Top — başlangıç 4-libre küçük/mütevazı kalibre ham dökme demir, sıfır parlama),
    - `top_altin.webp` (SV.2 Altın Top — orta kalibre mütevazi mat eskitme bronz/altın, loş sıcak ışık),
    - `top_inci.webp` (SV.3 İnci Top / `İnci C` — **ANA REFERANS İKON**; iri heybetli kalibre, oymalı gümüş şeritler ve turkuaz-inci ışıklı namlu/sis).
- **Kilitli `İnci Top` (`top_inci.webp`) Ana Tasarım Dili (Gelecek Tüm Top / Silah / Ekipman Serileri İçin Zorunlu Şablon):**
  - **Referans Dosya:** `client/src/assets/toplar/top_inci.webp` — yeni her top/silah veya kademeli ekipman ikonu üretilirken doğrudan görsel referans olarak bağlanır.
  - **Yön & Duruş (Değişmez):** Kundak/kuyruk **sol-altta**, namlu/uç **sağ-yukarı (`~32–35°` diyagonal 3/4 kahraman açısı)** bakar; hafif alttan yukarı bakan (*low-angle heroic*) kamera ile ağırlık ve heybet verilir. Aynı serideki tüm kademeler **istisnasız aynı yön, aynı açı ve aynı zemin hizasında** üretilir.
  - **Kadraj & Zemin:** 1:1 tam kare (`256×256` WebP, `object-fit: cover`, sıfır metin/çerçeve), nesne karenin ~%85'ini doldurur. Alt %25'te ışık rengini keskin yansıtan **ıslak koyu abanoz/meşe güverte kalasları**, üst/arka planda saf obsidyen karanlık (`#070b10`) ve nesne gerisinde yumuşak atmosferik sis bulunur.
  - **Kalibre & Işık Hiyerarşisi:** Alt kademe ince kalibre + ham mat metal + sıfır parlama; orta kademe orta kalibre + mütevazi eskitme patina + karanlık namlu + kısık yansıma; zirve/özel kademe (`İnci Top` ve gelecek harita topları) iri heybetli kalibre + kabartma metal şerit + namlu içi ve şeritlerden taşan keskin tema ışığı (İnci: `#7ee4ff`) + ıslak tahta yansıması taşır.
- *Neden:* `54×54px`, `78×78px` ve `100×100px` kutucuklarda yön karmaşası olmadan tek bakışta net okunurluk, kademeler arası hissedilir kalibre/prestij sıçraması ve tüm oyun ikon paketleriyle %100 AAA görsel bütünlük sağlar.

## Kalıcı kullanıcı tercihi (hafızadan)
- Oyun ikon/resimleri Chrome üzerinden **Google Flow** ile 4K üretilir; vidIQ yasak.

## Arayüz ölçeği ve sağ sütun (2026-12-13)
- **Tek ölçek değişkeni `--ui-olcek`:** `client/src/main.js` → `arayuzOlcekGuncelle` (1440×810 ve üstü = 1, küçük ekranda orantılı küçülür, alt sınır 0.8). `index.html` içinde yalnız ekrana sabit HUD parçalarına `zoom` uygulanır (`#ust`, `#ust-menu`, `#yetenekler`, `#sol-panel`, `#ganimet-toast`, `#perf-sayac`, `#miniharita-kutu`, `#liman-btn`, `#oyuncu-can-hud`, `#alt-bar`, `#sohbet-kutu`, `#buff-serit`). Dünyaya bağlı isim/can barları ve hasar yazıları ölçeklenmez. Yeni HUD parçası bu listeye eklenir.
- Sağ sütun iki satır: `Harita [M] | Ayarlar` ve `Boss | Online`. Online ayrıntısı `title` içinde.
- `⚙ Admin Test` yalnız localhost'ta veya `?admin=1` ile bir kez açılmış tarayıcıda görünür (`?admin=0` kapatır).
- NPC konuşma balonları isim/can plakalarının **altında** (`.npc-balon` z 1, `.gemi-etiket` z 2).
- `#hud-kutu` uyarısı (Toplar güncellendi, Gemin battı…) `Limana Gir` düğmesinin üstünde, ortada.
- Depocu `[Z]` üst sekmeleri (`#env-sekmeler`) Market (`#ter-sekmeler`) gibi eşit genişlikte.
- Limanda yalnız 4 kişi var (Rodrigo/Magnus, Tüccar, Demirci, Depocu). Gemiler, güverteler, elit yelkenler, toplar Tüccar'da toplanır; ayrı Tersaneci/Yelkenci eklenmez (kullanıcı kararı 2026-12-13: oyunu çoğaltma).

## Kısayollar ve Kaptan girişi (kullanıcı kararı 2026-12-13)
- Klavye kısayolları yalnız: **Space** saldırı, **C** saldırıyı kes, **R** tamir, **M** dünya haritası, **Tab** sıralama (+ Esc panel kapatır, Enter sohbet). P/Z/K/B/X/1/2/3/8/N/U/Q/W/E kaldırıldı; arayüz yazılarında `[Z]`, `[B]` gibi tuş etiketi kullanılmaz. Alt barda yalnız Tamir kutusunda `R` etiketi var.
- Sol üstteki kaptan portresi ve üst menüdeki **Kaptan** düğmesi aynı **Kaptan Geliştirme** ekranını açar.
- Gemim sekmeleri emojili; Yelken sekmesi `⛵ Yelken`.
- **Batış ekranı (`client/src/batisEkrani.js`):** Sözün altında "Batıran: ad · ipucu" yazar. Metni `batiranYaz` (`main.js`) kurar; çevrimiçi ad ve seviye `batma` mesajındaki `katilAd` / `katilSv`'den gelir. Batınca ayrıca bildirim basılmaz (başlığı örtüyordu).
- **Önemli bildirim:** `ganimetBildir(metin, renk, ms)` üçüncü değerle verilirse o süre ekranda kalır, sonrakiler sıraya girer (harita açma hakkı: 6,5 sn).
- **Filo düğmeleri (`filoSayfa.css`):** `fd` sıradan, `fd ana` sayfanın asıl işi (kızıl), `fd tehlike` geri dönüşü olmayan iş (kırmızı çizgi), `fd aktif` seçili. Filo sayfasına yeni düğme bu dördünden biriyle eklenir, yeni düğme stili yazılmaz.
