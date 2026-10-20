#!/bin/bash
# Cài Video Edit Agent trên Mac (chip Apple hoặc Intel) / Linux — KHÔNG cần mật khẩu, KHÔNG cần Homebrew.
# Cài vào ~/.video-agent (dùng chung cho mọi studio, giữ nguyên khi cập nhật plugin).
set -e
ENGINE="$(cd "$(dirname "$0")" && pwd)"
RT="${VIDEO_AGENT_HOME:-$HOME/.video-agent}"
say() { printf "\n▶ %s\n" "$1"; }

command -v node >/dev/null || { echo "❌ Chưa có Node.js. Tải bản LTS ở https://nodejs.org, cài xong chạy lại."; exit 1; }
case "$(uname -s)-$(uname -m)" in
  Darwin-arm64) PLAT=osx-arm64 ;;
  Darwin-x86_64) PLAT=osx-64 ;;
  Linux-x86_64) PLAT=linux-64 ;;
  Linux-aarch64) PLAT=linux-aarch64 ;;
  *) echo "❌ Máy chưa được hỗ trợ: $(uname -s)-$(uname -m)"; exit 1 ;;
esac
mkdir -p "$RT/tools"
if [ ! -x "$RT/tools/bin/micromamba" ]; then
  say "Tải micromamba (cài Python + FFmpeg không cần mật khẩu)…"
  curl -Ls "https://micro.mamba.pm/api/micromamba/$PLAT/latest" | tar -xj -C "$RT/tools" bin/micromamba
fi
if [ ! -x "$RT/env/bin/ffmpeg" ]; then
  say "Cài Python 3.12 + FFmpeg vào $RT/env (vài phút)…"
  MAMBA_ROOT_PREFIX="$RT/tools/mamba" "$RT/tools/bin/micromamba" create -y -q -p "$RT/env" -c conda-forge python=3.12 ffmpeg
fi
PY="$RT/env/bin/python"
say "Cài thư viện Python…"
"$PY" -m pip install -q -r "$ENGINE/requirements.txt"
[ "$PLAT" = "osx-arm64" ] && "$PY" -m pip install -q -r "$ENGINE/requirements-mac-arm.txt"
say "Cài Chromium (xuất ảnh carousel)…"
"$PY" -m playwright install chromium
say "Cài Remotion (dựng video)…"
"$PY" -c "import sys; sys.path.insert(0, '$ENGINE/scripts'); from common import remotion_dir; remotion_dir()"
say "Kiểm tra:"
"$PY" "$ENGINE/va.py" doctor || true
echo
echo "✅ Cài xong. Model chuyển giọng nói (~3GB) sẽ tự tải ở lần dùng đầu tiên."
