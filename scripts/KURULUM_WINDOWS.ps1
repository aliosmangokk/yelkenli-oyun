# Batık İmparatorluk (Yelkenli Oyun) — Windows %100 Eksiksiz Kurulum & Taşıma Scripti
# Kullanım: PowerShell'de doğrudan çalıştırın (isteğe bağlı: -YedekZip "C:\...\Yelkenli_Windows_Yerel_Yedek.zip")
param(
  [string]$YedekZip = ""
)

$ErrorActionPreference = "Stop"

Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  YELKENLİ OYUN — WINDOWS TAM KURULUM & TAŞIMA BAŞLIYOR" -ForegroundColor Yellow
Write-Host "============================================================`n" -ForegroundColor Cyan

# 1) Temel sistem araçları (winget)
$paketler = @(
  "Git.Git",
  "OpenJS.NodeJS.LTS",
  "Python.Python.3.12",
  "Gyan.FFmpeg",
  "Upscayl.Upscayl"
)
foreach ($id in $paketler) {
  Write-Host "-> Kontrol / Kurulum: $id" -ForegroundColor Gray
  winget install -e --id $id --accept-package-agreements --accept-source-agreements --silent 2>$null | Out-Null
}

# PATH'i mevcut PowerShell oturumunda tazele
$env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")

# 2) Python görüntü/3D optimizasyon paketleri (Pillow + NumPy)
Write-Host "-> Python paketleri kuruluyor (pillow, numpy)..." -ForegroundColor Yellow
if (Get-Command py -ErrorAction SilentlyContinue) {
  py -m pip install --upgrade pip pillow numpy
} elseif (Get-Command python -ErrorAction SilentlyContinue) {
  python -m pip install --upgrade pip pillow numpy
}

# 3) GitHub reposunu Masaüstüne indir veya güncelle
$proje = Join-Path $env:USERPROFILE "Desktop\Yelkenli Oyun"
if (!(Test-Path $proje)) {
  Write-Host "-> GitHub reposu indiriliyor: $proje" -ForegroundColor Yellow
  git clone https://github.com/aliosmangokk/yelkenli-oyun.git $proje
} else {
  Write-Host "-> Mevcut repo güncelleniyor: $proje" -ForegroundColor Yellow
  Push-Location $proje
  git pull --ff-only
  Pop-Location
}

# 4) Global MCP ayarını oluştur (Tripo + VidIQ)
$mcpDir = Join-Path $env:USERPROFILE ".gemini\config"
New-Item -ItemType Directory -Force -Path $mcpDir | Out-Null
$mcpPath = Join-Path $mcpDir "mcp_config.json"
if (!(Test-Path $mcpPath)) {
@'
{
  "mcpServers": {
    "tripo": { "url": "https://msapi.tripo3d.ai/mcp" },
    "vidiq": { "url": "https://mcp.vidiq.com/mcp" }
  }
}
'@ | Set-Content -Encoding UTF8 $mcpPath
  Write-Host "-> MCP ayarı yazıldı: $mcpPath" -ForegroundColor Green
}

# 5) Mac yerel yedek ZIP dosyası varsa (parametre, Masaüstü veya İndirilenler'de otomatik ara) aç ve yerleştir!
if (-not $YedekZip) {
  $adaylar = @(
    (Join-Path $env:USERPROFILE "Desktop\Yelkenli_Windows_Yerel_Yedek.zip"),
    (Join-Path $env:USERPROFILE "Downloads\Yelkenli_Windows_Yerel_Yedek.zip"),
    (Join-Path $proje "windows-tasima\Yelkenli_Windows_Yerel_Yedek.zip")
  )
  foreach ($a in $adaylar) {
    if (Test-Path $a) { $YedekZip = $a; break }
  }
}

if ($YedekZip -and (Test-Path $YedekZip)) {
  Write-Host "-> Yerel dosya & skill paketi açılıyor: $YedekZip" -ForegroundColor Yellow
  $gecici = Join-Path $env:TEMP "yelkenli_yedek_ac"
  if (Test-Path $gecici) { Remove-Item -Recurse -Force $gecici }
  Expand-Archive -Path $YedekZip -DestinationPath $gecici -Force

  # 5a) Proje içi tüm yerel dosyalar + .agents/skills/
  $wsKaynak = Join-Path $gecici "WORKSPACE"
  if (Test-Path $wsKaynak) {
    Copy-Item -Path (Join-Path $wsKaynak "*") -Destination $proje -Recurse -Force
    Write-Host "   ✓ Tüm yerel proje dosyaları, 4K kaynaklar ve .agents/skills kopyalandı." -ForegroundColor Green
  }

  # 5b) Global video/hyperframes skill'leri
  $glKaynak = Join-Path $gecici "GLOBAL_SKILLS"
  if (Test-Path $glKaynak) {
    $hedef1 = Join-Path $env:USERPROFILE ".agents\skills"
    $hedef2 = Join-Path $env:USERPROFILE ".gemini\antigravity\skills"
    New-Item -ItemType Directory -Force -Path $hedef1, $hedef2 | Out-Null
    Copy-Item -Path (Join-Path $glKaynak "*") -Destination $hedef1 -Recurse -Force
    Copy-Item -Path (Join-Path $glKaynak "*") -Destination $hedef2 -Recurse -Force
    Write-Host "   ✓ Global skill'ler (hyperframes, media-use, vb.) kuruldu." -ForegroundColor Green
  }

  Remove-Item -Recurse -Force $gecici
} else {
  Write-Host "-> Not: 'Yelkenli_Windows_Yerel_Yedek.zip' bulunamadı (Masaüstü veya İndirilenler'e koyup scripti tekrar çalıştırırsan yerel kaynaklar ve global skill'ler de otomatik yerleşir)." -ForegroundColor DarkYellow
}

# 6) npm bağımlılıkları & derleme doğrulaması
Push-Location $proje
Write-Host "-> npm install && npm run build çalıştırılıyor..." -ForegroundColor Yellow
npm install
npm run build
Pop-Location

Write-Host "`n============================================================" -ForegroundColor Green
Write-Host "  ✅ HER ŞEY HAZIR!" -ForegroundColor Green
Write-Host "  1) Antigravity'de '$proje' klasörünü aç." -ForegroundColor White
Write-Host "  2) Plugins Manager'dan Google / Tripo / VidIQ / Meshy girişlerini yap." -ForegroundColor White
Write-Host "============================================================`n" -ForegroundColor Green
