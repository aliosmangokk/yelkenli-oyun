#!/bin/bash
# Yelkenli Oyun başlatıcı: küçük bir yerel sunucu açar ve oyunu tarayıcıda başlatır.
# (3D model dosyalarının yüklenebilmesi için gerekli.) Kapatmak için bu pencereyi kapat.
cd "$(dirname "$0")" || exit 1
PORT=8770
while lsof -i :$PORT >/dev/null 2>&1; do PORT=$((PORT+1)); done
python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1
open "http://127.0.0.1:$PORT/index.html"
echo "Yelkenli Oyun açıldı: http://127.0.0.1:$PORT"
echo "Oyunu kapatınca bu pencereyi de kapatabilirsin."
wait $SRV
