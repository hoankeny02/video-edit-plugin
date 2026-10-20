"""Tạo video test (giọng đọc 'Linh' của macOS) có cố ý: khoảng lặng, từ đệm, câu vấp, câu nói lặp,
câu ngoài kịch bản. Dùng để kiểm tra bước cắt lời vấp.  Chạy: python scripts/make_test_video.py"""
import subprocess
import tempfile
from pathlib import Path

from common import projects_dir, info, run, tool

SCRIPT = """Xin chào các bạn. Hôm nay mình sẽ chia sẻ ba mẹo làm video ngắn.
Mẹo thứ nhất là mở đầu bằng một câu hỏi.
Mẹo thứ hai là giữ video dưới sáu mươi giây.
Mẹo thứ ba là luôn có lời kêu gọi hành động.
Theo dõi kênh để xem thêm nhé."""

# (câu nói, khoảng lặng sau đó tính bằng giây) — ghi chú là kết quả mong đợi
TAKES = [
    ("Xin chào các bạn.", 1.2),                                 # giữ, cắt bớt lặng
    ("Hôm nay mình sẽ chia sẻ ba mẹo làm", 0.8),                # vấp → cắt
    ("ờ", 0.6),                                                 # từ đệm → cắt
    ("Hôm nay mình sẽ chia sẻ ba mẹo làm video ngắn.", 0.9),    # giữ
    ("Mẹo thứ nhất là mở đầu bằng một câu hỏi.", 0.5),          # giữ
    ("Mẹo thứ hai là giữ video dưới sáu mươi giây.", 1.5),      # lần 1 → cắt
    ("Mẹo thứ hai là giữ video dưới sáu mươi giây.", 0.6),      # lần 2 → giữ
    ("Mẹo thứ ba là luôn có lời kêu gọi hành động.", 0.7),      # lần 1 → cắt
    ("Khoan, để mình nói lại.", 0.5),                           # ngoài kịch bản → cắt
    ("Mẹo thứ ba là luôn có lời kêu gọi hành động.", 0.6),      # lần 2 → giữ
    ("Theo dõi kênh để xem thêm nhé.", 1.0),                    # giữ
]


def main():
    d = projects_dir() / "video-test" / "input"
    (d / "broll").mkdir(parents=True, exist_ok=True)
    (d.parent / "work").mkdir(exist_ok=True)
    (d.parent / "output").mkdir(exist_ok=True)
    (d / "script.txt").write_text(SCRIPT, encoding="utf-8")
    ff = tool("ffmpeg")
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        parts = []
        for k, (text, gap) in enumerate(TAKES):
            aiff = tmp / f"{k}.aiff"
            subprocess.run(["say", "-v", "Linh", "-r", "175", "-o", str(aiff), text], check=True)
            wav = tmp / f"{k}.wav"
            run([ff, "-y", "-i", str(aiff), "-af", f"apad=pad_dur={gap}", "-ar", "48000", "-ac", "1", str(wav)])
            parts.append(wav)
        lst = tmp / "list.txt"
        lst.write_text("".join(f"file '{p}'\n" for p in parts))
        audio = tmp / "all.wav"
        run([ff, "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-af", "adelay=500", str(audio)])
        font = "/System/Library/Fonts/Supplemental/Arial.ttf"
        vf = (f"drawtext=fontfile={font}:text='VIDEO TEST':fontsize=90:fontcolor=white:x=(w-tw)/2:y=500,"
              f"drawtext=fontfile={font}:text='goc %{{pts\\:hms}}':fontsize=70:fontcolor=yellow:x=(w-tw)/2:y=700")
        run([ff, "-y", "-f", "lavfi", "-i", "color=c=0x1d3557:s=1080x1920:r=30", "-i", str(audio),
             "-vf", vf, "-shortest", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p",
             "-c:a", "aac", "-b:a", "128k", str(d / "raw.mp4")])
    info(f"Đã tạo {d / 'raw.mp4'} và script.txt")


if __name__ == "__main__":
    main()
