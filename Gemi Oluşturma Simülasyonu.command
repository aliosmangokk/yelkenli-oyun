#!/bin/bash
# Gemi Oluşturma Simülasyonu (Ana oyundan bağımsız 3D Tasarım & Ölçek Stüdyosu)
# Çift tıklayarak sadece 2.5D Koyu Lagün denizi + 3D gemi önizleme stüdyosunu açar.
# Ana oyunun sunucusunu (8080/5173) etkilemez; tasarım değişiklikleri anında canlı yansır.
cd "$(dirname "$0")" || exit 1

if [ ! -d node_modules ]; then
  echo "⚓ İlk açılış: kütüphaneler kuruluyor (bir kere)..."
  npm install || { echo "npm install başarısız oldu."; read -r; exit 1; }
fi

PORT=5174
URL="http://localhost:${PORT}/onizleme.html"

if lsof -iTCP:${PORT} -sTCP:LISTEN -t >/dev/null 2>&1; then
  echo "⚓ Gemi Oluşturma Simülasyonu zaten çalışıyor — tarayıcıda açılıyor:"
  echo "   ${URL}"
  open "${URL}"
  exit 0
fi

echo "⚓ Gemi Oluşturma Simülasyonu başlatılıyor..."
echo "   Adres: ${URL}"
echo "   Ana oyunu etkilemez · Kapatmak için bu pencereyi kapatabilirsin."
echo ""
npx vite --port ${PORT} --open /onizleme.html
