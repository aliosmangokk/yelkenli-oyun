# 73 · PvP, Grup, Kral Katili Lonca, Sohbet
**Bağlı paketler:** 20 (PvP hasarı), 71 (mesajlar), 70 (filo ile grup farkı)

## Kod haritası
| Yer | Ne |
|---|---|
| `server/src/rooms/DenizOdasi.ts` → `pvpOlumIsle`, `pvpLiderYenile`, `pvpSeriSifirla`, `gruptanCikar`, PvP vuruş döngüsü (oyuncu ızgarası 22 m) | PvP: limanda, aynı grupta veya koruma süresinde (`korumaSure`) vuruş yok; ilk saldırı atıcının korumasını kaldırır |
| `client/src/main.js` → `grupDurumYenile`, `grupDavetKutuCiz`, `grupPanelCiz`, `gorunurKaptanlariAl`, `pvpLiderEtiketleriYenile`, `skorTabloCiz` | Grup paneli, PvP lider etiketleri, `[Tab]` sıralama |
| `client/src/kralKatiliLonca.js` → `kralKatiliLoncaKur`, `LONCA_KONUMLAR`, `SIKKE_IKON_SVG` | Gizli Koy Loncası (Kral Katili Sikkesi karaborsası) + canlı PvP & Kral Katili sıralaması; `schema.kralKatiliPuan` |
| `client/src/sohbet.js` → `sohbetKur` | Sol alt 2 sekmeli sohbet: 1. sekme Geri Bildirim (Admin ALIOS karşılama + sunucu kaydı), 2. sekme Genel Sohbet (tüm haritalar ortak, geçmiş, hız koruması) |
| `server/src/geriBildirim.ts`, `DenizOdasi.sohbetYayinla`, `cevrimiciYayinla` | Sunucu tarafı |
- Grup (`grupId`) geçicidir ve dost ateşini kapatır; Filo (70) kalıcıdır ve hasar çarpanı verir — ikisi farklı sistemlerdir.
- Grup yalnız aynı denizde yaşar; denizden çıkan gruptan düşer. Filo sayfasından başka denizdeki üyeye giden davet (`grup_davet {uyeNo}`) kabul edilince `grupCagrilari`'nda 10 dk bekler; ikisi aynı denize gelince `grupCagriTamamla` grubu kurar.
- PvP kurukafası isim satırında (bkz. 70 yerleşim kuralı).
- **Aile İtibarları sekmesi (2026-12-29):** haritası oyunda olan 17 aile. Yeni aile `kralKatiliLonca.js` → `DIGER_AILELER` listesine ve kendi yelkeninden alınmış armasıyla `client/src/assets/aile-arma/<aile id>.webp` olarak eklenir; Abis açılınca `['batik_tac', 'abis']`. Dost kalesi yalnız Kara Lotus ve Kızılbaş'ta; diğerlerinde son sütun ailenin liderini yazar.
- Sunucu girişte yalnız Lotus ve Kızılbaş `aileKesilen` sayacını okur; diğerlerinin toplamını istemci korur (`main.js` → `namGuncelleGeldi`). Bu ailelerde düşmanlık altın bonusu bu yüzden her girişte sıfırdan başlar.
