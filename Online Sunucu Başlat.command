#!/bin/bash
# Yelkenli Oyun Online Çok Oyunculu Sunucu Başlatıcı
# Çift tıklayarak oyunu derler, çok oyunculu sunucuyu (port 8080) açar ve tarayıcıyı başlatır.
cd "$(dirname "$0")" || exit 1
echo "⚓ Yelkenli Oyun derleniyor..."
npm run build || { echo "Derleme hatası!"; read -r; exit 1; }
echo ""
echo "⚓ Online Çok Oyunculu Sunucu başlatılıyor..."
echo "   Senin adresin: http://localhost:8080"
echo "   Arkadaşlarına ücretsiz link atmak için yeni bir Terminal açıp şunu yaz:"
echo "   cloudflared tunnel --url http://localhost:8080"
echo ""
(sleep 1 && open "http://localhost:8080") &
node server/dist/index.js
