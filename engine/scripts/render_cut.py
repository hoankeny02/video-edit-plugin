"""Bước 1d: xuất video đã cắt từ timeline.json bằng FFmpeg (chưa có phụ đề/đồ hoạ).

  --preview  → output/cut-preview.mp4  (540×960, nhanh, để xem thử)
  mặc định   → output/cut.mp4          (1080×1920, 30fps)
Video ngang/vuông sẽ được cắt giữa khung thành 9:16. Mỗi chỗ nối có fade âm 10ms để không bị "tách".
"""
import argparse
import time

from common import Project, fmt_time, info, load_config, run, tool


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--preview", action="store_true")
    a = ap.parse_args()
    p = Project(a.project)
    tl = p.read_json("work/timeline.json")
    r = load_config()["render"]
    W, H = r["preview"] if a.preview else r["final"]
    clips = tl["clips"]
    n = len(clips)
    f = 0.01

    g = [f"[0:v]split={n}" + "".join(f"[vs{k}]" for k in range(n)),
         f"[0:a]asplit={n}" + "".join(f"[as{k}]" for k in range(n))]
    for k, c in enumerate(clips):
        rate = c.get("rate", 1)  # tốc độ đoạn (editor): hình nhanh/chậm theo setpts, tiếng giữ cao độ bằng atempo
        d = (c["out"] - c["in"]) / rate
        g.append(f"[vs{k}]trim=start={c['in']}:end={c['out']},setpts=(PTS-STARTPTS)/{rate}[v{k}]")
        g.append(f"[as{k}]atrim=start={c['in']}:end={c['out']},asetpts=PTS-STARTPTS," + (f"atempo={rate}," if rate != 1 else "") +
                 f"afade=t=in:d={f},afade=t=out:st={max(d - f, 0):.3f}:d={f}[a{k}]")
    g.append("".join(f"[v{k}][a{k}]" for k in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac]")
    g.append(f"[vc]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
             f"fps={r['fps']},setsar=1,format=yuv420p[vout]")
    script = p.work / "cut-filter.txt"
    script.write_text(";\n".join(g), encoding="utf-8")

    out = p.output / ("cut-preview.mp4" if a.preview else "cut.mp4")
    q = ["-preset", "veryfast", "-crf", "28"] if a.preview else ["-preset", "medium", "-crf", "18"]
    info(f"Xuất {out.name} ({W}×{H}, {n} đoạn, {fmt_time(tl['duration'])})…")
    t0 = time.time()
    run([tool("ffmpeg"), "-y", "-i", str(p.raw), "-/filter_complex", str(script),
         "-map", "[vout]", "-map", "[ac]", "-c:v", "libx264", *q,
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(out)])
    info(f"Xong trong {time.time() - t0:.0f}s → {out.relative_to(p.dir)}")
    import tracker
    tracker.step(p, "Cắt thô", f"Bản cắt thô {'xem thử' if a.preview else '1080×1920'} {fmt_time(tl['duration'])} ({n} đoạn) — chờ duyệt",
                 trang_thai="Chờ duyệt", dang_lam="Cắt thô")


if __name__ == "__main__":
    main()
