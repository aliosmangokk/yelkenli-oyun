#!/bin/sh
# Baş figürü kalıbını yeniden üretir (proje kökünden çalıştır).
set -e
G=$(mktemp -d)
node tools/baba-olum/figur_cikar.mjs "$G/ham.json"
/Applications/Blender.app/Contents/MacOS/Blender -b -P tools/baba-olum/figur.py -- "$G/ham.json" client/src/render/babaOlumKalip.js client/public/gemi-kalip/babaolum | grep -E "KALIP|BITTI|Error|Traceback|File |assert"
rm -rf "$G"
