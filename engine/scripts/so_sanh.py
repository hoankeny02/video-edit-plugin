"""Video so sánh trước/sau — video gốc (chưa dựng) cạnh bản đã dựng, để đăng khoe kết quả / làm content về quy trình.

  va so-sanh <ten> [--kieu canh|noi] [--giay 20] [--tieu-de "…"] [--nhan-truoc "Video gốc"] [--nhan-sau "Đã dựng"]
                   [--ban final|preview] [--am-thanh sau|truoc]

  canh  (mặc định) hai khung 9:16 đặt cạnh nhau trên nền màu brand, nhãn trên mỗi khung, tiêu đề phía trên (nếu có).
        Hai bên chạy cùng lúc từ giây 0 — bên gốc còn vấp/lặng nên lệch lời dần, đó chính là điểm để người xem thấy.
  noi   chiếu gốc vài giây (--giay-truoc 4, nhãn "Trước"), rồi cắt sang bản dựng (nhãn "Sau") tới hết --giay.

Đầu ra: output/so-sanh-<kieu>.mp4 (1080×1920, 30fps). Bản dựng lấy output/final.mp4, chưa có thì final-preview.mp4.
Chữ dùng font của brand (brand.json > font.file, .ttf/.otf) hoặc font hệ thống có dấu tiếng Việt.
Video gốc HDR (iPhone) sẽ nhạt màu hơn thực tế ở khung "trước" — ghi chú cho người dùng nếu gặp.
"""
import argparse
import platform
from pathlib import Path

from common import Project, die, info, probe, run, tool, warn

W, H, FPS = 1080, 1920, 30
SYS_FONTS = ["/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
             "/Library/Fonts/Arial Unicode.ttf", "C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/arial.ttf",
             "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]


def font_file(brand):
    f = (brand.get("font") or {}).get("file")
    if f and Path(brand["_dir"], f).suffix.lower() in (".ttf", ".otf") and Path(brand["_dir"], f).exists():
        return str(Path(brand["_dir"], f))
    for c in SYS_FONTS:
        if Path(c).exists():
            return c
    die("Không tìm thấy font có dấu tiếng Việt — đặt file .ttf vào brand.json > font.file.")


def esc_path(s):
    s = s.replace("\\", "/")
    if platform.system() == "Windows" and len(s) > 1 and s[1] == ":":
        s = s[0] + "\\:" + s[2:]
    return s.replace("'", "\\'")


def text_file(p, name, s):
    f = p.work / f"so-sanh-{name}.txt"  # chữ qua file → không phải thoát dấu : ' % trong drawtext
    f.write_text(s, encoding="utf-8")
    return esc_path(str(f))


def color(brand, key, default):
    c = (brand.get("colors") or {}).get(key) or default
    return "0x" + c.lstrip("#")[:6]


def is_hdr(path):
    out = run([tool("ffprobe"), "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=color_transfer",
               "-of", "default=nw=1:nk=1", str(path)]).stdout.strip()
    return out in ("arib-std-b67", "smpte2084")


def fill916(w, h):
    return f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},setsar=1,fps={FPS}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--kieu", choices=["canh", "noi"], default="canh")
    ap.add_argument("--giay", type=float, default=20)
    ap.add_argument("--giay-truoc", type=float, default=4)
    ap.add_argument("--tieu-de", default="")
    ap.add_argument("--nhan-truoc")
    ap.add_argument("--nhan-sau")
    ap.add_argument("--ban", choices=["final", "preview"])
    ap.add_argument("--am-thanh", choices=["sau", "truoc"], default="sau")
    a = ap.parse_args()
    p = Project(a.project)
    brand = p.brand
    cands = ["final.mp4", "final-preview.mp4"] if a.ban != "preview" else ["final-preview.mp4"]
    if a.ban == "final":
        cands = ["final.mp4"]
    after = next((p.output / c for c in cands if (p.output / c).exists()), None)
    if not after:
        die("Chưa có bản dựng (output/final.mp4 hoặc final-preview.mp4) — chạy va render trước.")
    before = p.raw
    if is_hdr(before):
        warn("Video gốc là HDR — khung 'trước' sẽ nhạt màu hơn thực tế.")
    da, db = probe(after)["duration"], probe(before)["duration"]
    font = esc_path(font_file(brand))
    bg, hi, fg = color(brand, "primary", "#121838"), color(brand, "highlight", "#FF24A0"), color(brand, "text", "#FFFFFF")
    out = p.output / f"so-sanh-{a.kieu}.mp4"
    ff = tool("ffmpeg")

    if a.kieu == "canh":
        dur = min(a.giay, da)
        lt, rt = a.nhan_truoc or "Video gốc", a.nhan_sau or "Đã dựng"
        pw, ph, gap = 500, 889, 40
        x1 = (W - 2 * pw - gap) // 2
        x2 = x1 + pw + gap
        y = (H - ph) // 2 + (60 if a.tieu_de else 0)
        lbl = (f"drawtext=fontfile='{font}':textfile='{{f}}':fontsize=46:fontcolor={{c}}:x={{x}}+({pw}-tw)/2:y={y - 80}")
        fc = [f"color=c={bg}:s={W}x{H}:r={FPS}:d={dur:.3f}[bg]",
              f"[0:v]{fill916(pw, ph)},trim=0:{dur:.3f},setpts=PTS-STARTPTS[l]",
              f"[1:v]{fill916(pw, ph)},trim=0:{dur:.3f},setpts=PTS-STARTPTS[r]",
              f"[bg][l]overlay={x1}:{y}[b1]", f"[b1][r]overlay={x2}:{y}[b2]",
              f"[b2]drawbox=x={x2 - 6}:y={y - 6}:w={pw + 12}:h={ph + 12}:color={hi}:t=6,"
              + lbl.format(f=text_file(p, "truoc", lt), c=fg, x=x1) + ","
              + lbl.format(f=text_file(p, "sau", rt), c=hi, x=x2)
              + (f",drawtext=fontfile='{font}':textfile='{text_file(p, 'tieu-de', a.tieu_de)}':fontsize=64:fontcolor={fg}"
                 f":x=(w-tw)/2:y={y - 230}" if a.tieu_de else "") + "[v]"]
        amap = "1:a" if a.am_thanh == "sau" else "0:a"
        cmd = [ff, "-y", "-i", str(before), "-i", str(after), "-filter_complex", ";".join(fc), "-map", "[v]",
               "-map", f"{amap}?", "-t", f"{dur:.3f}"]
    else:
        t1 = min(a.giay_truoc, db)
        t2 = min(max(1.0, a.giay - t1), da)
        lt, rt = a.nhan_truoc or "Trước", a.nhan_sau or "Sau"
        tag = (f"drawbox=x=40:y=120:w=360:h=110:color={{b}}@0.9:t=fill,"
               f"drawtext=fontfile='{font}':textfile='{{f}}':fontsize=60:fontcolor={{c}}:x=40+(360-tw)/2:y=120+(110-th)/2")
        fc = [f"[0:v]{fill916(W, H)},trim=0:{t1:.3f},setpts=PTS-STARTPTS," + tag.format(b="0x000000", f=text_file(p, "truoc", lt), c=fg) + "[v0]",
              f"[0:a]atrim=0:{t1:.3f},asetpts=PTS-STARTPTS,aresample=48000[a0]",
              f"[1:v]{fill916(W, H)},trim=0:{t2:.3f},setpts=PTS-STARTPTS," + tag.format(b=hi, f=text_file(p, "sau", rt), c=fg) + "[v1]",
              f"[1:a]atrim=0:{t2:.3f},asetpts=PTS-STARTPTS,aresample=48000[a1]",
              "[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]"]
        if not probe(before)["has_audio"]:
            die("Video gốc không có tiếng — dùng --kieu canh.")
        cmd = [ff, "-y", "-i", str(before), "-i", str(after), "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]"]
        dur = t1 + t2
    info(f"Dựng {out.name} ({dur:.0f}s) từ {before.name} + {after.name}…")
    run(cmd + ["-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS),
               "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(out)])
    info(f"✅ {out.relative_to(p.dir)}")


if __name__ == "__main__":
    main()
