# Unutulmuşların Adası — yağmur ormanı (kod `map1`)

**Durum (2026-12-26):** Harita baştan yapıldı: 18 ada, yeni deniz, yağmur, gök gürültüsü, yeni ana liman. 3. durak, ad ve liman adı aynı. **NPC'ler şimdilik kapalı, görevler olduğu gibi duruyor** (kullanıcı kararı; ikisi de sonra ayarlanacak).

## Hedef
Yağmur yağan Amazon ormanı içinde İnka/Aztek uygarlığı. Üretim tarzı Niflheim, Baharat, Fırtına Kıyısı ve Penglai ile aynı. Kullanıcı istekleri:
- Binalar hafif renkli ama doğal; **sarı taş istenmiyor** (nötr gri taş, solgun kırmızı boya, sazdan ve kiremit çatı).
- Çiçekler doğal: mor begonvil, kırmızı ve sarı çiçekli ağaçlar, ormanın içinde az sayıda.
- Yağmur var; gök gürültüsü eskisinden biraz fazla. Tek tek damla sesi istenmiyor.

## Adalar
Konumlar x sağ, -z ekranda yukarı. Güncel hâli `pisir.js` (AMAZON) ve `shared/amazonYerlesim.js`.

| Ada | Ne var | Yer (x, z) | Kara eni (m) |
|---|---|---|---|
| `liman`: **ana liman** | kırmızı boyalı basamaklı piramit, pazar, tersane, iki şelale | -300, -640 | 345 |
| `obsidyen`: Obsidyen Boğazı | ortasından gemiyle geçilen yarık, üstünde halat köprü | 545, -570 | 350 |
| `lotus` | nilüfer havuzlu tapınak | -520, -70 | 270 |
| `teras` | sisli zirve, taş teraslar (Machu Picchu havası) | -70, 160 | 265 |
| `kizilbas` | doğudaki rasathane adası | 450, 395 | 265 |
| `selale` | jaguar şelalesi | 310, -235 | 250 |
| `rasathane` | güney rasathanesi | -105, 625 | 235 |
| `cenote` | turkuaz obruk | -690, 665 | 215 |
| `bazalt`, `koy`, `kemer`, `tasbas` | bazalt sırt, yerli köyü, kaya kemer, dev taş baş | kenarlar | 145-215 |
| `kaya` × 3, `mangrov` × 3 | küçük kayalık ve mangrovlar | aralar | 62-95 |

## Nasıl çalışıyor
- **Deniz ve hava:** `AMAZON_HAVA` (`camDenizi.js`). Yağmur, şimşek ve sesler `amazonAtmosfer.js`; son parametre `orman` yalnız bu haritada açık. Santorini tutulması aynı dosyayı kullanır, onun görünüşü değişmedi.
- **Gök gürültüsü:** şimşekten sonra gecikmeli gelir; yakın olan 0,15-0,5 sn, uzaktaki 1,1-2,9 sn.
- **Obsidyen Boğazı:** köprü ayrı bir resimdir (`obsidyen_ust.webp`), geminin üstüne çizilir. Resimde uçurum suyu örttüğü için geçit yalnız çarpışma maskesinde açılır: `pisir.js` → `gecit` noktaları (1024'lük ızgarada) ve `gecitYari: 54`. 48'de elle geçiliyor ama tıklayınca gemi adanın çevresinden dolaşıyordu.
- **Liman ekranı:** resim ekranı baştan başa kaplar (`tamEkran`), kişi yerleri `limanPanel.js`.

## NPC'leri geri açmak
`shared/npcHarita.js` → `NPC_KAPALI_HARITALAR` listesinden `'map1'` silinir. Sunucu, mini harita, aile bandı, kervanlar ve denetim aynı listeyi okur. Açmadan önce: `DenizOdasi.ts` içindeki `MAP1_CEPHELER` ve aile gezi noktaları eski adalara göredir, yeni denize göre denetlenmeli.

NPC kapalıyken Rodrigo'nun NPC batırma görevleri ilerlemez.

## Denetim sonucu (2026-12-26)
- Bütün hazineler, ticaret iskeleleri, liman ve boğaz tıklayarak gezildi: karaya giriş 0.
- Gerçek sunucuda `map1` 0 NPC, `map3` 19 NPC.
- Harita değiştirip dönünce doku birikmiyor (61 → 63 → 64).
- `npm run check` önce ve sonra 44 geçti / 5 hata; aynı beş eski hata.
- Ölçülmedi: kullanıcının Edge'inde 120 FPS; seslerin kulakla kontrolü.

## Eski dosyalar
`client/public/unutulmuslar/` (209 MB) ve `shared/adaMaskeleriUnutulmuslar.js` artık bu haritada kullanılmıyor. Klasörü yalnız önizleme sayfaları okuyor; silinmesi kullanıcının sözüyle.

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`.
