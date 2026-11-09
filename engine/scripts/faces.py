"""Quét khuôn mặt trong video gốc (cho "Vùng mặt" của editor: cảnh báo chữ/đồ hoạ che mặt).

  va faces <ten>         → work/faces.json  {"step": 0.5, "w", "h", "items": [{"t": giây gốc, "x","y","w","h": tỉ lệ khung gốc}]}

Lấy 1 khung mỗi 0,5 giây (thu nhỏ còn 360px), dò mặt nhìn thẳng bằng OpenCV (Haar cascade), giữ mặt lớn nhất.
Không có OpenCV → báo cần chạy lại setup (requirements.txt có opencv-python-headless).
"""
import argparse
import json
import subprocess

from common import Project, die, info, probe, tool

STEP = 0.5
SW = 360


def scan(p, step=STEP, progress=None):
    try:
        import cv2
        import numpy as np
    except ImportError:
        raise RuntimeError("Thiếu OpenCV — chạy lại bước setup của plugin (opencv-python-headless).")
    src = p.raw
    meta = probe(src)
    w, h = meta["width"], meta["height"]
    sh = int(round(h * SW / w / 2) * 2)
    cmd = [tool("ffmpeg"), "-v", "error", "-i", str(src), "-vf", f"fps=1/{step},scale={SW}:{sh},format=gray",
           "-f", "rawvideo", "-"]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    casc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    frame_bytes = SW * sh
    items, k = [], 0
    while True:
        buf = proc.stdout.read(frame_bytes)
        if len(buf) < frame_bytes:
            break
        img = np.frombuffer(buf, np.uint8).reshape(sh, SW)
        faces = casc.detectMultiScale(img, scaleFactor=1.1, minNeighbors=5, minSize=(SW // 10, SW // 10))
        if len(faces):
            x, y, fw, fh = max(faces, key=lambda f: f[2] * f[3])
            items.append({"t": round(k * step, 2), "x": round(float(x) / SW, 4), "y": round(float(y) / sh, 4),
                          "w": round(float(fw) / SW, 4), "h": round(float(fh) / sh, 4)})
        k += 1
        if progress and k % 20 == 0:
            progress(k * step)
    proc.wait()
    out = {"step": step, "w": w, "h": h, "items": items}
    p.write_json("work/faces.json", out)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    a = ap.parse_args()
    p = Project(a.project)
    try:
        r = scan(p, progress=lambda t: info(f"  … {t:.0f}s"))
    except RuntimeError as e:
        die(str(e))
    info(f"Vùng mặt: {len(r['items'])} khung có mặt → work/faces.json")


if __name__ == "__main__":
    main()
