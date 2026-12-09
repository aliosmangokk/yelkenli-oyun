#!/usr/bin/env bash
# Canlıya Al — tek komut: derle → push → Render yayınını bekle → canlı paketi doğrula.
# Kullanım: npm run canli   (önce değişen dosyaları tek tek `git add` + `git commit` et)
# Render'da Auto-Deploy "On Commit" açık: push yayını kendiliğinden başlatır.
# Push'tan 90 sn sonra yayın başlamamışsa .env.render içindeki RENDER_DEPLOY_HOOK ile yedek tetikleme yapılır.
set -euo pipefail
cd "$(dirname "$0")/.."

CANLI="https://yelkenli-oyun.onrender.com"

echo "▶ Derleniyor..."
npm run build >/tmp/yelkenli-build.log 2>&1 || { tail -30 /tmp/yelkenli-build.log; echo "✖ Derleme hatası"; exit 1; }
HEDEF=$(grep -o 'assets/main-[^"]*\.js' dist/index.html | head -1)

if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "⚠ Commit edilmemiş değişiklik var (canlıya gitmez):"; git status --short --untracked-files=no
fi

echo "▶ Push: $(git log -1 --format='%h %s')"
git push origin main

BAS=$(date +%s); HOOK_ATILDI=0
echo "▶ Render yayını bekleniyor (hedef $HEDEF)..."
while :; do
  SIMDI=$(curl -s --max-time 30 "$CANLI/?davet=1" | grep -o 'assets/main-[^"]*\.js' | head -1 || true)
  GECEN=$(( $(date +%s) - BAS ))
  if [ "$SIMDI" = "$HEDEF" ]; then echo "✔ CANLIDA ($GECEN sn): $HEDEF"; exit 0; fi
  if [ $GECEN -ge 90 ] && [ $HOOK_ATILDI -eq 0 ] && [ -f .env.render ]; then
    # shellcheck disable=SC1091
    source .env.render
    if [ -n "${RENDER_DEPLOY_HOOK:-}" ]; then
      echo "… otomatik yayın gecikti, Deploy Hook tetikleniyor"
      curl -s -o /dev/null -X POST "$RENDER_DEPLOY_HOOK" || true
    fi
    HOOK_ATILDI=1
  fi
  if [ $GECEN -ge 900 ]; then echo "✖ 15 dk içinde canlıya çıkmadı (canlı: $SIMDI)"; exit 1; fi
  sleep 10
done
