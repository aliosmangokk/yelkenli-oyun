# 01 · Proje Özeti & Canlı Ortam
**Bağlı paketler:** 02 (git güvenliği, canlıya alma izni)

## Kurallar (V1 §1'den taşındı)
- **Mimari:** 2.5D/3D çok oyunculu denizcilik RPG/MMO — `Three.js 0.128` + `Vite 6` + `Colyseus 0.15` (TypeScript, 20 Hz sunucu-yetkili simülasyon + Uzamsal AOI).
- **GitHub:** `https://github.com/aliosmangokk/yelkenli-oyun` (`main` dalı, güncel sürüm: `v3.7.0`).
- **Canlı Sunucu (Render Frankfurt):** `https://yelkenli-oyun.onrender.com/?davet=1` (Service ID: `srv-dc8ofkui0phs73dcbkq0`).
- **Derleme & Çalıştırma:**
  - `npm run build` → Vite istemci (`dist/`) + TypeScript sunucu (`server/dist/`).
  - `npm run start` → Derle ve Colyseus sunucusunu başlat.
  - `npm run dev` → İstemci geliştirme sunucusu (`client/index.html` + `client/onizleme.html`).
- **Canlı Yayın Akışı:** Değişiklikleri `npm run build` ve simülasyon testiyle doğrula → yalnızca ilgili dosyaları `git add` ile ekle → `origin main` push → Render panelinde **Manual Deploy → Deploy latest commit** → canlı URL'de `0` konsol hatası doğrulaması.

## Kod haritası (klasörler)
| Klasör | İçerik |
|---|---|
| `shared/` | Çizimden bağımsız ortak oyun kuralları (istemci + sunucu aynı dosyayı kullanır). `sim.js` simülasyon, `ekipman.js` eşya/gemi, `atisMekanik.js` atış modu, `skiller.js`, `ozellikler.js`, `aileler.js`, `npc/`, `haritalar.js`, `filo.js` |
| `server/src/` | Colyseus sunucusu. `rooms/DenizOdasi.ts` (tüm oda simülasyonu, ~4.1K satır), `aoi.ts`, `filo.ts`, `kaptanOzellik.ts`, `canliOzellestirme.ts`, `geriBildirim.ts`, `index.ts` (HTTP), `shared.d.ts` (shared tipleri — shared'a yeni export eklenince buraya da eklenir) |
| `client/src/` | Oyun istemcisi. `main.js` (kurulum + ana döngü `adim(dt)`, ~5.4K satır), paneller, `render/` (Three.js çizim) |
| `client/*.html` | `index.html` oyun, `onizleme.html` gemi atölyesi, `*-onizleme.html` / `*-test.html` bağımsız önizleme sahneleri |
| `client/public/` | Ada görselleri, 3D modeller (`modeller3d/`), harita paketleri |
| `scripts/` | Ada şeffaflaştırma (`ada_seffaf_isle*.py`), Windows kurulum |

## ⚠ Kod doğrulaması
- `package.json`: `three ^0.187.0`, `vite 6.4.6`, `@colyseus/core ^0.15.57`, `@colyseus/schema ^2.0.37`. V1'deki `Three.js 0.128` bilgisi **eski**; çizim kodu r187 API'sine göre yazılır.
- Son sürüm commit'i: `release(Pirates of Goktuga V1)`; oyunun görünen adı **Pirates of Goktuga** (`kaptanProfil.js`), evren adı **Batık İmparatorluk**.
