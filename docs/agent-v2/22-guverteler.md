# 22 · Güverteler (8 yuva, Ahşap / İnci, dayanıklılık)
**Bağlı paketler:** 20 (güverte → top adedi, hız, can, hasar engeli), 21 (kapasite → top), 26 (tersane arayüzü, satış), 60 (güverte ikon dili)

## Bir güverte neyi etkiler (kod)
`guverteBonusHesapla` (`shared/ekipman.js`) → `{ solEk, sagEk, topEk, hizYuzde, hpYuzde, hasarEngel, kuruluSayi, ahsapSayi, inciSayi, duzeltilmis }`
- `solEk/sagEk` → borda kapasitesi → **top adedi → hasar** (sunucu `ekipmanUygula`, `MAX_BORDA_SLOT = 40`)
- `hizYuzde` → `s.guverteHizEk` → hız (`gemiAdim` / `oyuncuSur`)
- `hpYuzde` → max can formülü (20 §7)
- `hasarEngel` → `s.guverteHasarEngel` → `isabet()` içinde `guvEngelC` (kaptan özelliği engeliyle toplam tavan %35)

## Kurallar (V1 §3'ten taşındı)
- **8 Seviyeli Ek Güverte Sistemi (`shared/ekipman.js`, `shared/sim.js`, `server/src/rooms/DenizOdasi.ts`, `client/src/tersane.js`, `client/src/main.js`):**
  - `GUVERTE_SAYISI = 8`, `MAX_BORDA_SLOT = 30` (Elit Gemi `10+10+5` + 8 İnci Güverte `+16/+16` = `57` top; salvo başı görsel mermi sayısı havuz güvenliği için max `8`, toplam hasar %100 korunur).
  - `4×2` V1 ızgarada (`1. Güverte`–`8. Güverte`, `.ylk-pips` noktaları yok, `116×116px` kare ikonlar + sağda `248px` `Toplam Kazanım`) her yuvada 2 seçenek vardır:
    - **Ahşap Güverte (`4.500 Altın`, `20 Batma`):** Borda `+1` top (`+1 Sol / +1 Sağ`), `+%1` hız, `+%2` gövde canı, `%0.5` hasar engelleme.
    - **İnci Güverte (`120 İnci`, `60 Batma`, Ahşaptan yükseltilebilir):** Borda `+2` top (`+2 Sol / +2 Sağ`), `+%2` hız, `+%4` gövde canı, `%1.25` hasar engelleme.
  - **Batma Dayanıklılığı & Bağımsız Yuvalar (`GUVERTE_DAYANIKLILIK`, `guverteCanlar`, `guverteBatmaAzalt`, `guverteSat`):** Her oyuncu batışında (çevrimiçi & çevrimdışı, `oyuncuBattiGuverteIsle`) kurulu güverteler `-1` düşer, `0`'a inen güverte otomatik batar. Kurulu güverteler birbirinden bağımsızdır (ön sıradaki yuva satılsa/batsa bile sonraki güverteler silinmez); boşa çıkan fazla toplar `fazlaToplariCantaAt()` ile güvenle çantaya alınır. Her kurulu güverte kalan dayanıklılığına orantılı iadeyle **`Güverteyi Sat`** ile satılabilir.
  - **Sade Güverte Arayüzü:** `İnci Kurulu`, `Ahşap Kurulu`, `Üst Kademe` metinleri yasaktır. Satılan/boş yuvalar karartılmış siyah-beyaz zemin + **zincir katmanı (`⛓️`)** ve **`Kapalı`** etiketiyle gösterilir (kurulu Ahşap `20/20` ile karışmaz). Sağda yalnızca **`Toplam Kazanım`** paneli, altta **`X / 20`** veya **`X / 60 batmaya karşı dayanıklıdır.`** metni ve aksiyon butonları yer alır; tekli güverte statları hover tooltip ile gösterilir.
  - `guverteHizEk` (`gemiAdim`) ve `guverteHasarEngel` (`isabet`) hem yerel simülasyonda hem 20 Hz Colyseus sunucusunda senkron çalışır.

## Kod haritası
| Yer | Ne |
|---|---|
| `shared/ekipman.js` → `GUVERTE_SAYISI`, `GUVERTE_DAYANIKLILIK {1:20, 2:60}`, `GUVERTE_KADEMELER`, `guverteCanlariDuzelt`, `guverteBonusHesapla` | Kurallar |
| `client/src/tersane.js` | Güverte satın alma / yükseltme / satma arayüzü (`[B]`) |
| `client/src/main.js` → `oyuncuBattiGuverteIsle`, `gemiModeliUygula` | Batışta dayanıklılık düşürme, statların gemiye uygulanması |
| `server/src/rooms/DenizOdasi.ts` → `onJoin`, `ekipmanUygula` | Sunucu tarafı güverte statları (`schema.guverteler` metin olarak yayınlanır) |
| `client/src/assets/guverte/` | `guverte_inci.webp`, `guverte_ahsap.webp` ikonları |
| Önizleme | `client/guverte-onizleme.html`, `gemi-guverte-onizleme.html` |

## ⚠ Kod farkı
- V1 `MAX_BORDA_SLOT = 30` diyor; kodda **`MAX_BORDA_SLOT = 40`**. Ayrıca yetenek `0-B` borda başına +8'e kadar ekler. "57 top" hesabı eski; güncel üst sınırı koddan hesapla.
