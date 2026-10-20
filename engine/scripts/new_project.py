"""Tạo dự án video mới: projects/<ten>/{input,work,output} + project.json (brief). Chỉ SAO CHÉP file gốc.

  va new <ten> <video> --brand rbl [--script file] [--broll thư-mục]
         [--platform tiktok] [--length 60] [--style "năng động, nhiều chữ"] [--goal "theo dõi kênh"]
"""
import argparse
import json
import shutil
from datetime import date
from pathlib import Path

from common import brand_dir, die, info, projects_dir, studio


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("name")
    ap.add_argument("video", nargs="?")
    ap.add_argument("--brand")
    ap.add_argument("--script")
    ap.add_argument("--broll", help="thư mục B-roll riêng cho video này")
    ap.add_argument("--platform", help="kênh đăng: tiktok / reels / shorts / facebook …")
    ap.add_argument("--length", type=int, help="độ dài mong muốn (giây)")
    ap.add_argument("--style", help="phong cách mong muốn, mô tả tự do")
    ap.add_argument("--goal", help="mục tiêu / CTA")
    a = ap.parse_args()
    d = projects_dir() / a.name
    for sub in ("input/broll", "work", "output/carousel"):
        (d / sub).mkdir(parents=True, exist_ok=True)
    meta_file = d / "project.json"
    meta = json.loads(meta_file.read_text(encoding="utf-8")) if meta_file.exists() else {"created": str(date.today())}
    if a.brand:
        brand_dir(a.brand)  # báo lỗi nếu brand không tồn tại
        meta["brand"] = a.brand
    brief = meta.setdefault("brief", {})
    for k in ("platform", "length", "style", "goal"):
        if getattr(a, k):
            brief[k] = getattr(a, k)
    meta_file.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")

    if a.video:
        src = Path(a.video).expanduser()
        if not src.exists():
            die(f"Không thấy video: {src}")
        dst = d / "input" / f"raw{src.suffix.lower()}"
        if dst.exists():
            die(f"{dst.name} đã có trong dự án — không ghi đè. Muốn thay thì tạo dự án mới.")
        shutil.copy2(src, dst)
        info(f"Đã sao chép video → projects/{a.name}/input/{dst.name}")
    if a.script:
        src = Path(a.script).expanduser()
        shutil.copy2(src, d / "input" / f"script{src.suffix.lower()}")
        info("Đã sao chép kịch bản.")
    if a.broll:
        n = 0
        for f in Path(a.broll).expanduser().iterdir():
            if f.is_file() and not f.name.startswith("."):
                shutil.copy2(f, d / "input" / "broll" / f.name)
                n += 1
        info(f"Đã sao chép {n} B-roll.")
    info(f"Dự án sẵn sàng: projects/{a.name}/  (brand: {meta.get('brand', 'CHƯA CHỌN')})")


if __name__ == "__main__":
    main()
