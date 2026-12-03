# Bilinen Hatalar & Çok Oyunculu Geliştirme Kaydı

Güncellenme: 2026-12-04 — **Faz 0 (v2.0.0) ile 4 temel hata çözüldü!**

- [x] **1. PvP Ateş Etme & Sunucu-Yetkili Hasar:** `pvp_vurus` → sunucuda yetkili `hedef.hp` düşüşü + herkese `pvp_hasar` yayını + `Space` otomatik uygun borda ateşi eklendi; 2 istemcili canlı test geçti (`295 → 230 HP`).
- [x] **2. Ortak NPC Dünyası (`server/index.js`):** NPC'ler (`npc_0`, `npc_1`, `npc_2`, `npc_boss`), NPC atışları, Boss sayacı ve ganimet sandıkları sunucuya taşındı; tüm oyuncular 15 Hz senkronla aynı NPC'leri ve sandıkları görüyor.
- [x] **3. Uzak Oyuncu `maxHp` / Gemi / Yelken Anlık Senkronu:** Gemi değişimi, Float yelken takımı, kalkan ve isim değişikliği `durumSimdiYolla()` ile 0ms gecikmesiz yayınlanıyor; sunucuda 450ms PvP HP kilidi eski paketlerin hasarı ezmesini önlüyor.
- [x] **4. Uzak Oyuncu Gemilerinin Tam HD Kalitesi:** `uzakKaptanGemisi` artık ana gemiyle birebir aynı HD `M.yan` gövde, HD `M.guverte` ahşap güverte, `anisotropy = 8` paylaşımlı Float yelken dokusu ve canlı rüzgâr şişirme animasyonunu (`yelkenGuncelle`) kullanıyor.
