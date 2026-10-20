"""Bước 3a: quét B-roll → work/broll-catalog.json + ảnh khung hình để Claude xem và mô tả.

Hai nguồn, theo thứ tự ưu tiên:
  1. input/broll/ của dự án           (file: "input/broll/<tên>")  — cảnh quay riêng cho video này
  2. brand-kit/<brand>/broll/          (file: "brand/broll/<tên>")  — thư viện dùng chung của brand
Mô tả của thư viện brand được lưu ở brand-kit/<brand>/broll/_mo-ta.json → mô tả 1 lần, dùng mãi.
Quét lại không làm mất mô tả đã viết.
"""
import argparse
import json
from pathlib import Path

from common import Project, info, probe, run, tool

VIDEO = {".mp4", ".mov", ".m4v", ".mkv", ".webm"}
IMAGE = {".jpg", ".jpeg", ".png", ".webp"}


def brand_cache_file(p):
    return Path(p.brand["_dir"]) / "broll" / "_mo-ta.json"


def load_brand_cache(p):
    f = brand_cache_file(p)
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def sync_brand_cache(p, clips):
    """Lưu mô tả của B-roll thư viện brand về brand kit (để dự án sau không phải mô tả lại)."""
    cache = load_brand_cache(p)
    changed = False
    for c in clips:
        if c["file"].startswith("brand/") and c.get("description"):
            key = c["file"].split("/", 2)[2]
            entry = {"description": c["description"], "tags": c.get("tags", [])}
            if cache.get(key) != entry:
                cache[key] = entry
                changed = True
    if changed:
        f = brand_cache_file(p)
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")


def thumb(ff, f, out, kind, d):
    if out.exists() and out.stat().st_mtime >= f.stat().st_mtime:
        return
    if kind == "video":
        sel = "+".join(f"eq(n\\,{int(x)})" for x in (d * 30 * 0.1, d * 30 * 0.5, d * 30 * 0.9))
        run([ff, "-y", "-i", str(f), "-vf", f"fps=30,select='{sel}',scale=-2:360,tile=3x1",
             "-frames:v", "1", "-q:v", "4", str(out)])
    else:
        run([ff, "-y", "-i", str(f), "-vf", "scale=-2:360", "-frames:v", "1", "-q:v", "4", str(out)])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    a = ap.parse_args()
    p = Project(a.project)
    bdir = Path(p.brand["_dir"])
    sources = [("input/broll", p.input / "broll", p.work / "broll"),
               ("brand/broll", bdir / "broll", bdir / "broll" / "_khung-hinh")]
    old = {c["file"]: c for c in p.read_json("work/broll-catalog.json", default={"clips": []})["clips"]}
    cache = load_brand_cache(p)
    ff = tool("ffmpeg")
    clips = []
    for prefix, src_dir, thumbs in sources:
        if not src_dir.exists():
            continue
        for f in sorted(src_dir.iterdir()):
            ext = f.suffix.lower()
            if f.name.startswith((".", "_")) or ext not in VIDEO | IMAGE:
                continue
            thumbs.mkdir(parents=True, exist_ok=True)
            m = probe(f)
            kind = "video" if ext in VIDEO else "image"
            d = m["duration"] if kind == "video" else None
            out = thumbs / f"{f.stem}.jpg"
            thumb(ff, f, out, kind, d)
            rel = f"{prefix}/{f.name}"
            prev = old.get(rel) or (cache.get(f.name) if prefix.startswith("brand") else None) or {}
            clips.append({
                "file": rel, "source": "dự án" if prefix.startswith("input") else "thư viện brand",
                "type": kind, "duration": round(d, 2) if d else None, "size": [m["width"], m["height"]],
                "orientation": "dọc" if m["height"] > m["width"] else ("vuông" if m["height"] == m["width"] else "ngang"),
                "frames": str(out), "description": prev.get("description", ""), "tags": prev.get("tags", []),
            })
    p.write_json("work/broll-catalog.json", {"clips": clips})
    todo = [c for c in clips if not c["description"]]
    info(f"{len(clips)} B-roll ({sum(c['source'] == 'dự án' for c in clips)} của dự án, "
         f"{sum(c['source'] != 'dự án' for c in clips)} từ thư viện brand). Chưa có mô tả: {len(todo)}")
    for c in todo:
        print(f"   cần mô tả: {c['file']}  ← xem ảnh {c['frames']}")


if __name__ == "__main__":
    main()
