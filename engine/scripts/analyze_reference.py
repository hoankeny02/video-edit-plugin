"""Phân tích video mẫu để đề xuất cập nhật brand.json.

  va analyze-ref <đường-dẫn-video-mẫu> --brand <brand>

Xuất vào brand-kit/<brand>/style-refs/_phan-tich/<tên-video>/:
  report.json      khung hình, độ dài, số cảnh, độ dài trung bình mỗi cảnh, số lần cắt/phút
  contact.png      lưới 12 khung hình rải đều (để Claude xem kiểu chữ, vị trí phụ đề, bố cục)
  cuts.png         khung hình ngay sau 8 lần cắt cảnh đầu tiên
  palette.png      8 màu chủ đạo
Claude đọc các ảnh này rồi đề xuất thay đổi brand.json (font đậm/nhạt, màu, vị trí phụ đề, cường độ zoom).
"""
import argparse
import json
import re
from pathlib import Path

from common import brand_dir, die, info, probe, run, studio, tool


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--brand", required=True, help="brand nhận kết quả (brand-kit/<brand>/style-refs/_phan-tich)")
    ap.add_argument("--threshold", type=float, default=0.3, help="độ nhạy phát hiện cắt cảnh (0.2–0.5)")
    a = ap.parse_args()
    src = Path(a.video).expanduser()
    if not src.exists():
        die(f"Không thấy video: {src}")
    out = brand_dir(a.brand) / "style-refs" / "_phan-tich" / src.stem
    out.mkdir(parents=True, exist_ok=True)
    meta = probe(src)
    dur = meta["duration"]
    ff = tool("ffmpeg")

    info("Tìm các điểm cắt cảnh…")
    res = run([ff, "-i", str(src), "-vf", f"select='gt(scene,{a.threshold})',showinfo", "-an", "-f", "null", "-"])
    cuts = [float(x) for x in re.findall(r"pts_time:([\d.]+)", res.stderr)]
    shots = [b - a_ for a_, b in zip([0.0] + cuts, cuts + [dur])]

    info("Trích khung hình…")
    run([ff, "-y", "-i", str(src), "-vf", f"fps=12/{dur:.3f},scale=270:-2,tile=6x2", "-frames:v", "1",
         str(out / "contact.png")])
    if cuts:
        sel = "+".join(f"gte(t\\,{t + 0.05:.2f})*lt(t\\,{t + 0.1:.2f})" for t in cuts[:8])
        run([ff, "-y", "-i", str(src), "-vf", f"select='{sel}',scale=270:-2,tile=8x1", "-frames:v", "1",
             "-fps_mode", "vfr", str(out / "cuts.png")])
    run([ff, "-y", "-i", str(src), "-vf", "fps=2,scale=320:-2,palettegen=max_colors=8:reserve_transparent=0",
         str(out / "palette.png")])

    w, h = meta["width"], meta["height"]
    report = {
        "video": str(src), "duration": round(dur, 2), "size": [w, h],
        "aspect": "9:16" if abs(w / h - 9 / 16) < 0.02 else f"{w}:{h}",
        "scene_cuts": len(cuts), "cuts_per_minute": round(len(cuts) / dur * 60, 1),
        "avg_shot_seconds": round(sum(shots) / len(shots), 2),
        "shortest_shot": round(min(shots), 2), "longest_shot": round(max(shots), 2),
        "cut_times": [round(t, 2) for t in cuts],
    }
    (out / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    info(f"Xong → {out.relative_to(studio())}  ({report['cuts_per_minute']} lần cắt/phút, "
         f"mỗi cảnh ~{report['avg_shot_seconds']}s)")


if __name__ == "__main__":
    main()
