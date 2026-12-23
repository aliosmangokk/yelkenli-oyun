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
- PvP kurukafası isim satırında (bkz. 70 yerleşim kuralı).
