#!/bin/sh
# Çelik Rüzgâr dokularını üretir (~35 sn). Kullanım: celik_ruzgar.sh [altin|gumus|kizil] [parca|borda|guverte]
# Aşama verilirse yalnız o bölüm üretilir. Aynı anda çalıştırma: ekran kartını paylaşınca iki kat yavaşlıyor.
cd "$(dirname "$0")/../.." || exit 1
P=${1:-kizil}; E=celik_ruzgar; [ "$P" = altin ] || E=celik_ruzgar_$P
JS=client/src/render/celikRuzgarKalip.js; [ "$P" = kizil ] || JS=/dev/null
/Applications/Blender.app/Contents/MacOS/Blender -b -P tools/blender-kalip/celik_ruzgar.py -- $JS client/public/gemi-kalip/$E $P $2 2>&1 | grep -E "BITTI|KALIP|Error|line "
