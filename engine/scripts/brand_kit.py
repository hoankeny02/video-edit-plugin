"""Brand kit: tạo mới từ mẫu, lấy màu chủ đạo từ logo/ảnh.

  va brand-new <ten>              tạo brand-kit/<ten>/ từ mẫu (_mau). Không ghi đè brand đã có.
  va brand-colors <ảnh> [...]     in 6 màu chủ đạo (mã #RRGGBB + tỉ lệ) — bỏ qua nền trắng/đen/trong suốt
"""
import argparse
import shutil
from collections import Counter
from pathlib import Path

from common import PLUGIN, die, info, studio, tool


def cmd_new(name):
    if not name.replace("-", "").isalnum() or name != name.lower():
        die("Tên brand: chữ thường không dấu, nối bằng gạch ngang. Ví dụ: ka-coffee")
    dst = studio() / "brand-kit" / name
    if dst.exists():
        die(f"Brand '{name}' đã có — không ghi đè.")
    shutil.copytree(PLUGIN / "templates" / "brand-kit" / "_mau", dst)
    bj = dst / "brand.json"
    bj.write_text(bj.read_text(encoding="utf-8").replace('"name": "Thương hiệu mẫu"', f'"name": "{name}"'), encoding="utf-8")
    info(f"Đã tạo brand-kit/{name}/ — cần điền brand.json + brand.md, chép logo/font/nhạc/B-roll vào thư mục con.")


def cmd_colors(images):
    counts, sums = Counter(), {}
    for img in images:
        f = Path(img).expanduser()
        if not f.exists():
            die(f"Không thấy ảnh: {f}")
        raw = run_bytes([tool("ffmpeg"), "-v", "error", "-i", str(f), "-vf", "scale=96:96:flags=area,format=rgba",
                         "-frames:v", "1", "-f", "rawvideo", "-"])
        for k in range(0, len(raw), 4):
            r, g, b, a = raw[k:k + 4]
            if a < 128:
                continue
            mx, mn = max(r, g, b), min(r, g, b)
            if mx > 238 and mn > 230 or mx < 22:  # nền trắng / đen
                continue
            key = (r // 24, g // 24, b // 24)
            counts[key] += 1
            acc = sums.setdefault(key, [0, 0, 0])
            acc[0] += r; acc[1] += g; acc[2] += b
    total = sum(counts.values()) or 1
    print("Màu chủ đạo (đã bỏ nền trắng/đen):")
    for key, n in counts.most_common(6):
        r, g, b = (round(c / n) for c in sums[key])  # màu trung bình thật của nhóm
        print(f"  #{r:02X}{g:02X}{b:02X}  {n / total * 100:4.0f}%")


def run_bytes(cmd):
    import subprocess
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode != 0:
        die(r.stderr.decode("utf-8", "replace")[-500:])
    return r.stdout


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("action", choices=["new", "colors"])
    ap.add_argument("args", nargs="+")
    a = ap.parse_args()
    cmd_new(a.args[0]) if a.action == "new" else cmd_colors(a.args)


if __name__ == "__main__":
    main()
