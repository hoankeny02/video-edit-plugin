"""Xuất bộ file CÓ LỚP để chỉnh tiếp trong CapCut / Premiere / DaVinci → output/export/

  va export <ten>              video cắt + lớp B-roll (trong suốt) + lớp chữ & đồ hoạ (trong suốt) + nhạc + tiếng hiệu ứng
                               + phụ đề .srt
  va export <ten> --srt-only   chỉ xuất phụ đề .srt

Mọi file dài bằng nhau và bắt đầu từ 0 → kéo tất cả vào timeline, xếp chồng đúng thứ tự, đặt cùng điểm đầu.
Lớp trong suốt dùng ProRes 4444 (.mov) — CapCut, Premiere, DaVinci, Final Cut đều đọc được kênh trong suốt.
"""
import argparse
import time

from common import Project, info, run, tool


def srt_time(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_srt(p, out):
    tl = p.read_json("work/timeline.json")
    pages = tl.get("captions", {}).get("pages", [])
    if not pages:
        info("⚠️ Chưa có phụ đề (va captions) — bỏ qua .srt")
        return None
    lines = []
    for k, pg in enumerate(pages, 1):
        text = "\n".join(" ".join(w["w"] for w in ln) for ln in pg["lines"])
        lines += [str(k), f"{srt_time(pg['start'])} --> {srt_time(pg['end'])}", text, ""]
    out.write_text("\n".join(lines), encoding="utf-8")
    return out


def shrink_prores(f):
    """ProRes 4444 từ Remotion rất nặng (~2GB/phút). Nén lại mức chất lượng cao (q=8): nhẹ ~4 lần, giữ kênh trong suốt."""
    tmp = f.with_suffix(".tmp.mov")
    run([tool("ffmpeg"), "-y", "-i", str(f), "-c:v", "prores_ks", "-profile:v", "4444", "-qscale:v", "8",
         "-pix_fmt", "yuva444p10le", "-alpha_bits", "8", str(tmp)])
    tmp.replace(f)


GUIDE = """CÁCH GHÉP TRONG CAPCUT / PREMIERE / DAVINCI
============================================
Tất cả file dài bằng nhau ({dur:.1f} giây). Kéo vào timeline, MỌI FILE ĐẶT TẠI 00:00, xếp từ dưới lên:

  Track dưới cùng : 1-video-cat.mp4        video đã cắt lời vấp (có tiếng gốc, đã chỉnh màu + zoom)
  Track 2         : 2-broll.mov            B-roll (nền trong suốt){broll_note}
  Track 3         : 3-chu-va-do-hoa.mov    phụ đề động + đồ hoạ + logo (nền trong suốt)
  Track âm thanh  : 4-nhac-nen.m4a         nhạc nền đã tự giảm khi đang nói (và khi có tiếng hiệu ứng){music_note}
  Track âm thanh 2: 5-hieu-ung-am-thanh.m4a  tiếng whoosh/pop/tick… đúng lúc đồ hoạ xuất hiện{sfx_note}
                                            → to/nhỏ cả lớp bằng thanh âm lượng; xoá track này = bỏ hết tiếng hiệu ứng
  (tuỳ chọn)      : phu-de.srt             phụ đề dạng chữ — muốn TỰ làm phụ đề trong CapCut thì
                                            nhập file này và TẮT track 3 (hoặc xuất lại không phụ đề)

CapCut: Nhập (Import) → kéo từng file lên timeline theo đúng thứ tự trên.
        Phụ đề .srt: Văn bản (Text) → Nhập phụ đề / Import captions.
Premiere / DaVinci: nhập cả thư mục, kéo vào sequence 1080×1920, 30fps.
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--srt-only", action="store_true")
    a = ap.parse_args()
    p = Project(a.project)
    out = p.output / "export"
    out.mkdir(parents=True, exist_ok=True)
    srt = write_srt(p, out / "phu-de.srt")
    if srt:
        info(f"Phụ đề → {srt.relative_to(p.dir)}")
    if a.srt_only:
        return
    import render
    tl = p.read_json("work/timeline.json")
    brand = p.brand
    music = tl.get("music", brand.get("music")) if "music" in tl else brand.get("music")
    from graphics import resolve_graphics, resolve_sfx
    sfx, _ = resolve_sfx(resolve_graphics(tl), tl, brand)
    jobs = [("video", "1-video-cat.mp4"), ("overlay", "3-chu-va-do-hoa.mov")]
    if tl.get("broll"):
        jobs.insert(1, ("broll", "2-broll.mov"))
    if music:
        jobs.append(("music", "4-nhac-nen.m4a"))
    if sfx:
        jobs.append(("sfx", "5-hieu-ung-am-thanh.m4a"))
    t0 = time.time()
    for layer, name in jobs:
        info(f"Xuất lớp {layer} → {name}…")
        render.render(p, out / name, layer)
        if name.endswith(".mov"):
            shrink_prores(out / name)
    (out / "HUONG-DAN-GHEP.txt").write_text(GUIDE.format(
        dur=tl["duration"],
        broll_note="" if tl.get("broll") else "   ← video này KHÔNG có B-roll, bỏ qua",
        music_note="" if music else "   ← video này KHÔNG có nhạc nền, bỏ qua",
        sfx_note=f" ({len(sfx)} tiếng)" if sfx else "   ← video này KHÔNG có tiếng hiệu ứng, bỏ qua",
    ), encoding="utf-8")
    info(f"Xong trong {time.time() - t0:.0f}s → output/export/ (đọc HUONG-DAN-GHEP.txt)")
    import tracker
    tracker.step(p, "Xuất", f"Bộ file CapCut: {', '.join(n for _, n in jobs)} + phu-de.srt", dang_lam="Xuất")


if __name__ == "__main__":
    main()
