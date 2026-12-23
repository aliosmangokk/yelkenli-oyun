# 71 · Ağ, Sunucu, AOI, Mesajlar
**Bağlı paketler:** 03 (20 Hz, paket boyutu), 20 (sunucu-yetkili hasar), 02 (canlıya alma)

## Kod haritası
| Yer | Ne |
|---|---|
| `server/src/index.ts` | HTTP statik sunucu (`dist/`, gzip, önbellek) + Colyseus |
| `server/src/rooms/DenizOdasi.ts` | Harita başına oda: `onCreate`, `onJoin`, `onLeave`, 20 Hz `adim(dt)`, `aoiSenkronla`, `tekOyuncuAoiGonder`, `benPaketYap`, `oyuncuPaketHazirla`, `npcPaketHazirla`, `aoiYayinla` |
| `server/src/aoi.ts` | Uniform Spatial Grid AOI |
| `server/src/schema/DenizDurumu.ts` | Düşük frekanslı kaptan profil/görünüm şeması (`KaptanSchema`, `NpcSchema`) |
| `server/src/shared.d.ts` | `shared/*.js` için TypeScript bildirimleri |
| `server/src/geriBildirim.ts` | Geri bildirim kaydı (Render log) |
| `client/src/ag.js` | 20 Hz Colyseus istemcisi, AOI paket çözümü (`m.b`, `m.o`, `m.oc`, `m.n`, `m.nc`), gönderme fonksiyonları |

## Mesajlar (istemci → sunucu, `onMessage`)
`rota`, `ekipman`, `ates`, `oto_saldiri`, `yetenek`, `zipkin`, `boss_cagir`, `grup_davet`, `grup_cevap`, `grup_ayril`, `filo_*` (9 adet, bkz. 70), `sohbet`, `geri_bildirim`, `aoi_hazir`, `kuzey_test_olay`.
- İstemci karşılıkları `ag.js`: `rotaYolla`, `ekipmanYolla`, `atesYolla`, `otoSaldiriYolla`, `yetenekYolla`, `zipkinYolla`, `bossCagirYolla`, `grup*Yolla`, `filo*Yolla`, `sohbetYolla`, `geriBildirimYolla`.

## Sunucu-yetkili kurallar
- Hasar, NPC ölümü, zıpkın, mayın, çarpışma sunucuda hesaplanır; istemci çevrimiçi modda yerel NPC ölümü uygulamaz (bkz. 20).
- Ekipman (`ekipman` mesajı) sunucuda yeniden doğrulanır: gemi modeli, skill ağacı (`skillAgaciDogrula`), güverteler, kaptan özellikleri, toplar (`topListesiDogrula` + kapasite), yelken.
- V2 oto saldırı: istemci `otoSaldiriSunucuSenkron` → `oto_saldiri` → sunucu `otoSaldiriAyarla`, `oyuncuOtoSaldiriAdim`; manuel atış `atesIsle`; sonuç `salvoSonucuYayinla`.
