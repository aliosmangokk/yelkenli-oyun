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

echo "▶ Ücretsiz halka açık davet linki oluşturuluyor..."
echo "  (Aşağıdaki https://... linkinin sonuna ?davet=1 ekleyerek veya doğrudan arkadaşlarına gönderebilirsin)"
echo "  (Bu pencere açık kaldığı sürece arkadaşların aynı denizde seninle oynar!)"
echo ""
ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R 80:localhost:8080 nokey@localhost.run
