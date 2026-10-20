"""Tạo bộ B-roll test cho projects/video-test/input/broll/ (có file tên chung chung để thử bước mô tả bằng khung hình).
Chạy: .env/bin/python scripts/make_test_broll.py"""
from common import projects_dir, info, run, tool

FONT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def text(t, size, y, color="white"):
    return f"drawtext=fontfile='{FONT}':text='{t}':fontsize={size}:fontcolor={color}:x=(w-tw)/2:y={y}"


def main():
    d = projects_dir() / "video-test" / "input" / "broll"
    d.mkdir(parents=True, exist_ok=True)
    ff = tool("ffmpeg")
    vids = {
        # tên rõ nghĩa
        "dong-ho-dem-nguoc.mp4": ("0x111111", [text("ĐỒNG HỒ", 110, 600), text("%{eif\\:60-t*5\\:d} GIÂY", 220, 820, "0xFFD60A")]),
        "quay-video-dien-thoai.mp4": ("0x2a9d8f", [text("QUAY VIDEO", 130, 700), text("BẰNG ĐIỆN THOẠI", 100, 880)]),
        # tên chung chung — phải xem khung hình mới biết là gì
        "clip_002.mp4": ("0xe76f51", [text("?", 700, 450)]),
        "IMG_4471.mp4": ("0x264653", [text("MEGAPHONE", 120, 760), text("LOA KÊU GỌI", 110, 920, "0xFF5A1F")]),
        # không liên quan — nên bị bỏ
        "hoang-hon-bien.mp4": ("0xf4a261", [text("HOÀNG HÔN", 120, 760), text("BIỂN", 160, 920)]),
    }
    for name, (bg, layers) in vids.items():
        run([ff, "-y", "-f", "lavfi", "-i", f"color=c={bg}:s=1080x1920:r=30:d=5",
             "-vf", ",".join(layers + ["noise=alls=8:allf=t"]),
             "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", str(d / name)])
    run([ff, "-y", "-f", "lavfi", "-i", "color=c=0xffffff:s=1080x1080",
         "-vf", "drawbox=x=190:y=420:w=700:h=240:color=0xE53935@1:t=fill," + text("ĐĂNG KÝ", 130, 480),
         "-frames:v", "1", str(d / "nut-dang-ky.png")])
    info(f"Đã tạo {len(vids) + 1} B-roll test trong {d}")


if __name__ == "__main__":
    main()
