# Endülüs Kıyıları — ışığın, suyun ve bahçenin denizi

**Durum (2026-12-27):** oyuna eklendi, kod `endulus`, liman **Endülüs Limanı**, girişi açık, görevsiz. Deneme: `?harita=endulus` veya `[M]` atlası. Yereldedir; commit ve canlıya alma kullanıcının sözüyle.
Atlasta şimdilik VIII. Durak yazar. Kesin 15'li düzende yeri 2'dir (Karayip ile Santorini arası); büyük harita yeniden yapılınca değişecek.

## Kullanıcı kararları
- Endülüs medeniyeti ve tarihi yapılar hissedilsin; şehir ile doğa dengeli olsun, **adalar birbirinin aynısı şehirler olmasın**.
- Bitki örtüsü ve ortam eksik kalmasın. **Mor lavanta adası beğenildi**: her adanın hatırlanacak bir rengi olsun. Sonraki haritalarda da ölçü budur.
- **Köprüyle bağlanan adaların arasından gemi geçebilmeli.**
- Görüş sınırı sisinde de çiçek yaprakları uçar (`endulusAtmosfer.js`, `SINIR`); geminin çevresi boş kalır. Deniz: kullanıcı yeni tonu "gayet güzel" buldu; eski ton gerekirse koyu 12,62,92 · acik 20,78,110 · deniz.sig 46,152,160 · orta 21,98,122 · derinlik.sig 44,142,150 · sisSu 30,78,106 · sisHava 92,122,142.
- Yaprak, martı ve duman köprünün (5) üstünde, bulut gölgesi (6) ile sisin (7) altında çizilir ve görüş sınırında erir. Sisin üstüne çizilince çiğ durdu ve görüş alanının dışında göründü (kullanıcı). Martılar 24-32 m/sn; yolları tam çember değil, döndükleri yana yatar, birkaç çırpıştan sonra süzülürler.
- Netlik: büyük adalar en az 9,3 piksel/metre (toplam ~520 MB doku); karada `karaKeskin` (pisir.js). 7,8 bulanık bulundu. Lavanta canlı mor kalır; soluk doğal ton denendi, istenmedi.
- Çiçek yaprakları çok beğenildi, kalacak (ölçüldü: çizim süresinde fark yok).
- Limandaki binaların yatıklığı istenmedi; bütün liman dikleştirildi.
- Kızıl nehirli çelikhane ("kanlı ada") istenmiyor, geri ekleme.

Oyun içi kareler: `secenekler/endulus/oyun_*.jpg`.

## Yerleşim (14 ada + 10 kaya, `pisir.js` → `ENDULUS`)
| Ada | Rengi ve imzası |
|---|---|
| Endülüs Limanı (güney) | Mağara tersane, ikiz rıhtım, şelale, kemerli köprü; havuza girilir |
| Kanal şehri `isbiliye` (orta) | Kızıl sur, Altın Kule |
| Köprülü boğaz `bogaz` (kuzeydoğu) | İki uçurum şehri, altından gemi geçen taş köprü |
| Kızıl saray `kizilsaray` (batı) | Avlulu saray, su bahçesi |
| Yıldız Evi (kuzey) | Rasathane, taş usturlap |
| Çini ocakları (doğu) | Şişe biçimli tuğla fırınlar, tüten duman |
| Beyaz köy (orta doğu) | Yamaç köyü |
| Lavanta (kuzeybatı) | Mor tarlalar |
| Badem (kuzey) | Pembe çiçek |
| Portakal (orta güney) | Turuncu bahçeler |
| Tuzla (batı) | Pembe-beyaz tuz havuzları, yel değirmeni |
| Vaha (güneydoğu) | Hurma, hilal kumsal |
| Deniz mağarası (kuzeydoğu köşe) | Yalnız doğa, nefes alanı |
| Herkül Kayası (limanın üstünde, solda) | Dik kaya, gözcü kulesi; yerini kullanıcı seçti |

**Gemiler:** Santorini'nin Beyaz Filosu, aynı can, hasar ve ödül değerleriyle: 4 gözcü, 4 fırkateyn, 3 kalyon, 1 Talos. Kendi ailesi henüz yok.

## Köprünün altından geçiş
Köprü ayrı bir üst katmandır (`bogaz_ust.webp`, yerleşimde `ust` + `ustKutu`); gemi suyun üstünde, köprünün altında çizilir. Çarpışma maskesinde boğaz açıktır.

## Hava ve ortam
- Değerler: `client/src/render/camDenizi.js` → `ENDULUS_HAVA`. Yeni kaya eklenirse `derinlik.dik` listesine yazılmalı, yazılmazsa çevresinde turkuaz hale çıkar.
- `client/src/render/endulusAtmosfer.js`: martılar ve gölgeleri, bahçe adalarının çevresinde çiçek yaprakları, fırın ve baca dumanı. Hepsi ekran kartında hesaplanır.

## Üretim
1. Flow'da ada 1:1, liman 21:9; ham resimler `secenekler/endulus/ham/`.
2. Kara maskesi: `denetim/kizilMaske.py` (`S` geçici klasöründe `bolge.json` okur; kalıcı kopya `kaynak/endulus/bolgeler.json`).
3. Küçük kayalar: `kuzeySerpme.py` ve `kuzeyHazirla.py`; deniz tonu `DENIZ` ortam değişkeniyle verilir.
4. Ada rengi: `denetim/renkAc.py` yalnız çiçek, meyve ve tuz piksellerini boyar; taş, çatı ve deniz değişmez.
5. Liman dikleştirme: `denetim/dikle.py` (xc .49, y0 .2, k .28). Flow kenardaki binaları dışa yatık çizer (liman: ±5°). Aynı düzeltme kara maskesine de verilir; `bolgeler.json` limanda eski, yatık resme göredir. İlk resim `secenekler/endulus/yedek/liman_ilk.jpg`.
6. `pisir.html?harita=endulus`

## Ölçümler (2026-12-27)
- Gemi köprünün altından iki yönde, liman havuzuna giriş ve çıkışta üç gemi boyunda (1 · 1,3 · 1,6) geçti.
- Bütün deniz tek parça, kapalı su yok; NPC'ler karada doğmuyor.
- Doku yükü (hesap): 520 MB (Kuzey 410); netlik için bilerek yükseltildi.
- `npm run check`: 44 geçti, 5 hata; önceki durumla aynı hatalar.
- **Yapılmadı:** gerçek ekranda FPS ölçümü ve çok oyunculu oda denemesi.

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`.
