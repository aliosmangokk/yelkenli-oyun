# Avustralya · Kızıl Mercan Denizi (kod `avustralya`)

**Durum (2026-12-27):** 15. durak baştan sona Google Flow (Nano Banana 3 · 4K · 21:9 ana liman + 1:1 adalar + 16:9 kaya sayfası + Flow kara maskeleri) ile üretilip oyuna eklendi. Deneme: `?harita=avustralya` veya `[M]` Büyük Dünya Haritası. Canlıya alma kullanıcının sözüyle.

## Kimlik & Hava Reçetesi
Hedef kare: `secenekler/avustralya/ham/hedef_kare.jpg` · Prompt rehberi: `docs/harita-promptlari/AVUSTRALYA.md` · Maske denetimi: `secenekler/avustralya/maske_kontrol.jpg`.

- **Hissi:** Dünyanın öbür ucunda keskin güney yarımküre öğle sonrası güneşi; alev-kızıl katmanlı kumtaşı uçurumlar, bembeyaz gövdeli okaliptüsler (ghost gum), kristal safir-turkuaz Büyük Mercan Bahçesi ve 1660 erken keşif dönemi kereste-kumtaşı limanı + kadim Aborjin kıyı kültürü dengesi.
- **Kopya önleme (6/6 farklı):** Koyu jarrah kerestesi & gümüş-gri ağaç kabuğu çatılar · alev-kızıl kumtaşı & beyaz silika kum · okaliptüs/boab/ot ağacı (palmiye yok) · berrak parlak safir deniz (`rgb(18,76,118)` kaynak, oyunda `AVUSTRALYA_HAVA`) · pus/sis olmayan keskin güney güneşi · Kızıl Yarık Limanı, 12 Havari doğal taş kemeri, Büyük Mercan Bahçesi, Whitsunday beyaz kum girdabı ve Lake Hillier pembe tuz gölü.

| Ayar (`AVUSTRALYA_HAVA` · `client/src/render/camDenizi.js`) | Değer |
|---|---|
| Deniz koyu / açık | `rgb(14,76,98)` / `rgb(24,96,116)` |
| Derinlik sığ / orta / genişlik | `rgb(62,164,160)` / `rgb(28,118,132)` / `64 m` |
| Kaynak deniz normalizasyonu (`DENIZ`) | `18,76,118` |
| Güneş / Gök / Zemin | `0xfff0d6` (1,52) · `0xe8f1f5` / `0x2d5466` (0,86) |
| Işıklı / Gölge çarpan | `[1.08, 1.06, 1.01]` / `[0.86, 0.89, 0.91]` |

## Adalar (18 özgün parça, 21 yerleşim · 1800×1800 m)
Güncel koordinatlar: `.claude/skills/cam-denizi/pisir.js` (`AVUSTRALYA`) ve `shared/avustralyaYerlesim.js`.

| Grup | Adalar | Öne çıkan detay |
|---|---|---|
| **Ana Liman (21:9 · 365 m)** | `liman` (**Kızıl Yarık Limanı**) | İki alev-kızıl uçurum arası yarık, yıldız tabya & şeritli fener, uzun jarrah iskele, 3 vinç, kızakta yarım yelkenli, sağ koyda Aborjin kabuk barınakları & oyma kanolar · tam ekran `liman_sahne.webp` |
| **Tarih & Kadim Kültür** | `kizilkaya`, `batik`, `rasat` | Uluru esintili monolit + tatlı su göleti (billabong) + kaya sanatı · 1629 Batavia enkazı & kazazede taş kalesi · Güney Haçı haritacı feneri |
| **Zanaat & Deniz Ticareti** | `inci`, `balina`, `kereste`, `opal` | Broome kazıklı inci iskeleleri & boab ağaçları · uzun halat örme sundurması & kazan avlusu · ghost gum ormanı & tomruk kaydırağı · kızıl-pembe taş ocağı & mağara barınaklar |
| **Doğa & Efsane** | `sutun`, `mercan`, `silika`, `pembe` | 12 Havari doğal kızıl taş kemeri (`sutun_ust.webp` — gemi altından geçer!) · Büyük Mercan Bahçesi (su altı mercan resiflerinin üstünden yelkenle geçilir) · Whitsunday beyaz silika kum girdabı · Lake Hillier doğal pembe tuz gölü |
| **Serpme Kayalar (6 özgün + 3 aynalı)** | `kizilstak`, `mercanraf`, `okaliptuskaya`, `isaretkaya`, `otkaya`, `uclublok` | 16:9 `serpme.jpg` sayfasından `kuzeySerpme.py` ile bölündü |

## Denetim & Ölçümler (2026-12-27)
- **Çarpışma (Node · `sunucuKaraKur()`):** Doğuş (`-245, -425`), güvenli liman dairesi (`r=66`, `limanOndenMi: true`) ve 12 NPC devriye noktası %100 temiz su; 150.000 rastgele hareket adımında **0 kez** karaya giriş.
- **Doğal Taş Kemer (`sutun`):** `sutun_ust.webp` ayrı üst katman olarak pişirildi; gemi canlı oyunda kemerin altından geçerken kemer gemi direklerinin üstünde çizilir.
- **Ölçek Kalibrasyonu:** Tüm 21 ada, Kuzey (`map2`) ve Niflheim (`cam`) ev/gemi/ağaç oranına göre 1:1 metre kıyaslama tablosuyla (`secenekler/avustralya/olcek_kiyas.jpg`) yeniden kalibre edildi.
- **Canlı Performans (Chrome):** `120 FPS`, `RAM ~122–129 MB`, `GPU %8–9`.
- **Doku Belleği (RGBA + mipmap):** Renk `259,4 MB` + maske `81,1 MB` = `340,5 MB` (Baharat `343 MB` · Fırtına Kıyısı `332 MB` ile aynı bantta).
- **`npm run check`:** `44 GEÇTİ · 5 HATA` (mevcut tabanla birebir aynı, yeni hata 0).

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`.
