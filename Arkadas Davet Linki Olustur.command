#!/bin/zsh
cd "/Users/aliosmangok/Desktop/Yelkenli Oyun"

echo ""
echo "=========================================================="
echo "  ⚓ YELKENLİ OYUN — ARKADAŞ DAVET & ÇOK OYUNCULU SUNUCU"
echo "=========================================================="
echo ""

# 8080 portunda oyun sunucusu çalışmıyorsa arka planda başlat
if ! curl -s http://localhost:8080/health >/dev/null 2>&1; then
  echo "▶ Çok oyunculu sunucu başlatılıyor (port 8080)..."
  node server/index.js >/tmp/yelkenli_server.log 2>&1 &
  sleep 1.5
else
  echo "✓ Çok oyunculu sunucu zaten çalışıyor (http://localhost:8080)"
fi

echo "▶ Hızlı Cloudflare davet linki oluşturuluyor..."
echo "  (Aşağıda çıkan https://....trycloudflare.com adresinin sonuna /?davet=1 ekleyip arkadaşlarına gönderebilirsin)"
echo "  (Bu pencere açık kaldığı sürece 5+ arkadaşın takılmadan aynı denizde oynar!)"
echo ""
/opt/homebrew/bin/cloudflared tunnel --url http://localhost:8080
