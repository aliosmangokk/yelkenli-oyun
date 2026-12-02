#!/bin/bash
# Yelkenli Oyun başlatıcı: gerekirse kütüphaneleri kurar, geliştirme sunucusunu açar ve oyunu tarayıcıda başlatır.
# Kod değiştikçe sayfa kendiliğinden yenilenir. Kapatmak için bu pencereyi kapat.
cd "$(dirname "$0")" || exit 1
if [ ! -d node_modules ]; then
  echo "İlk açılış: kütüphaneler kuruluyor (bir kere)..."
  npm install || { echo "npm install başarısız oldu."; read -r; exit 1; }
fi
npm run dev
