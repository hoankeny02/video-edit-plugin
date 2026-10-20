# Cai Video Edit Agent tren Windows 10/11 - KHONG can quyen Administrator.
# Cai vao %USERPROFILE%\.video-agent (dung chung moi studio, giu nguyen khi cap nhat plugin).
$ErrorActionPreference = "Stop"
$ENGINE = $PSScriptRoot
$RT = if ($env:VIDEO_AGENT_HOME) { $env:VIDEO_AGENT_HOME } else { Join-Path $env:USERPROFILE ".video-agent" }
function Say($m) { Write-Host "`n> $m" -ForegroundColor Cyan }

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Chua co Node.js. Tai ban LTS o https://nodejs.org, cai xong chay lai." -ForegroundColor Red; exit 1
}
$tools = Join-Path $RT "tools"
New-Item -ItemType Directory -Force $tools | Out-Null
$mm = Join-Path $tools "micromamba.exe"
if (-not (Test-Path $mm)) {
  Say "Tai micromamba (cai Python + FFmpeg)..."
  $arc = Join-Path $tools "micromamba.tar.bz2"
  Invoke-WebRequest -UseBasicParsing "https://micro.mamba.pm/api/micromamba/win-64/latest" -OutFile $arc
  tar -xf $arc -C $tools Library/bin/micromamba.exe
  Move-Item (Join-Path $tools "Library\bin\micromamba.exe") $mm
  Remove-Item $arc
}
$envDir = Join-Path $RT "env"
$py = Join-Path $envDir "python.exe"
if (-not (Test-Path (Join-Path $envDir "Library\bin\ffmpeg.exe"))) {
  Say "Cai Python 3.12 + FFmpeg (vai phut)..."
  $env:MAMBA_ROOT_PREFIX = Join-Path $tools "mamba"
  & $mm create -y -q -p $envDir -c conda-forge python=3.12 ffmpeg
  if ($LASTEXITCODE -ne 0) { throw "Cai Python/FFmpeg loi" }
}
$env:PYTHONUTF8 = "1"
Say "Cai thu vien Python..."
& $py -m pip install -q -r (Join-Path $ENGINE "requirements.txt")
Say "Cai Chromium (xuat anh carousel)..."
& $py -m playwright install chromium
Say "Cai Remotion (dung video)..."
& $py -c "import sys; sys.path.insert(0, r'$ENGINE\scripts'); from common import remotion_dir; remotion_dir()"
Say "Kiem tra:"
& $py (Join-Path $ENGINE "va.py") doctor
Write-Host "`nCai xong. Model chuyen giong noi (~3GB) se tu tai o lan dung dau tien." -ForegroundColor Green
