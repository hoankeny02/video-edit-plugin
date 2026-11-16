"""Lọc source: quét một thư mục video/ảnh thô → Claude xem và phân loại → xếp vào từng thư mục, có dashboard theo dõi trực tiếp.

  va loc-source quet <thư-mục> [--ten x] [--luoi 16] [--jobs 4]   quét, cắt khung hình, cảnh báo kỹ thuật, tạo lưới ảnh
  va loc-source xem <ten> [--port 5189] [--no-open]                dashboard trên trình duyệt (cập nhật trực tiếp)
  va loc-source nhom <ten> "Nhóm A" "Nhóm B" …                     đặt danh sách nhóm (thứ tự = thứ tự thư mục)
  va loc-source luoi <ten>                                          các lưới ảnh còn clip chưa phân loại
  va loc-source ghi <ten> <ket-qua.json>                            ghi kết quả Claude xem (nhiều phiên ghi song song được)
  va loc-source xep <ten> [--dich <thư-mục>] [--chuyen]             xếp vào thư mục theo nhóm (mặc định: bản ảo, không tốn dung lượng)
  va loc-source hoan-tac <ten>                                      trả file đã --chuyen về chỗ cũ
  va loc-source broll <ten> --brand <b> --nhom "<nhóm>" […]         đưa nhóm vào thư viện B-roll của brand (kèm mô tả)
  va loc-source list                                                các phiên lọc đã có

Mỗi phiên lọc nằm ở <studio>/loc-source/<ten>/ (ngoài studio: <thư-mục>/_loc-source/):
  manifest.json   danh sách file + nhóm + mô tả;  khung/NNNN.jpg  3 khung hình (đầu, giữa, cuối);  luoi/luoi-NN.jpg  lưới đánh số
File gốc KHÔNG bị đụng tới, trừ khi `xep --chuyen`.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import threading
import time
import webbrowser
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

import numpy as np

from common import ENGINE, die, find_studio, info, link_or_copy, load_brand, now, probe, tool, warn

VIDEO = {".mp4", ".mov", ".m4v", ".mkv", ".webm", ".avi", ".mts", ".3gp"}
IMAGE = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
AUDIO = {".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg"}
CELL = 160          # mỗi khung hình 160×160 (giữ tỉ lệ, viền đen)
REVIEW = "Cần xem lại"
AUDIO_GROUP = "Âm thanh"
DASH = ENGINE / "sources"

# ── tiện ích ────────────────────────────────────────────────────────────────

GLYPH = {  # chữ số 3×5 để đánh số ô trên lưới (không cần font)
    "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111",
    "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001001001001",
    "8": "111101111101111", "9": "111101111001111", "#": "101111101111101",
}


def draw_label(img, text, x, y, s=4):
    w = len(text) * 4 * s + s
    img[y:y + 7 * s, x:x + w] = (20, 20, 20)
    for i, ch in enumerate(text):
        g = GLYPH[ch]
        for r in range(5):
            for c in range(3):
                if g[r * 3 + c] == "1":
                    yy, xx = y + s + r * s, x + s + i * 4 * s + c * s
                    img[yy:yy + s, xx:xx + s] = (255, 214, 0)


def grab(ff, f, t):
    """1 khung hình ở giây t → mảng CELL×CELL×3 (None nếu không đọc được)."""
    vf = f"scale={CELL}:{CELL}:force_original_aspect_ratio=decrease,pad={CELL}:{CELL}:(ow-iw)/2:(oh-ih)/2"
    cmd = [ff, "-v", "error"] + (["-ss", f"{t:.3f}"] if t else []) + ["-i", str(f), "-frames:v", "1", "-vf", vf,
                                                                     "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    r = subprocess.run(cmd, capture_output=True)
    if len(r.stdout) < CELL * CELL * 3:
        return None
    return np.frombuffer(r.stdout[:CELL * CELL * 3], dtype=np.uint8).reshape(CELL, CELL, 3)


def save_jpg(ff, arr, out):
    out.parent.mkdir(parents=True, exist_ok=True)
    h, w = arr.shape[:2]
    subprocess.run([ff, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-i", "-",
                    "-q:v", "4", str(out)], input=np.ascontiguousarray(arr).tobytes(), check=True)


def read_jpg(ff, path, w, h):
    r = subprocess.run([ff, "-v", "error", "-i", str(path), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.uint8).reshape(h, w, 3) if len(r.stdout) == w * h * 3 else None


def content(frame, w, h):
    """Bỏ viền đen do giữ tỉ lệ — chỉ lấy phần hình thật (để tính sáng/tối và trùng lặp cho đúng)."""
    if not w or not h:
        return frame
    cw, ch = (max(8, round(CELL * w / h)), CELL) if h >= w else (CELL, max(8, round(CELL * h / w)))
    x, y = (CELL - cw) // 2, (CELL - ch) // 2
    return frame[y:y + ch, x:x + cw]


def dhash(img):
    """Dấu vân tay 64 bit của 1 khung hình (so độ sáng các ô kề nhau trên lưới 9×8)."""
    g = img.astype(np.float32).mean(axis=2)
    ys = np.linspace(0, g.shape[0], 9, dtype=int)
    xs = np.linspace(0, g.shape[1], 10, dtype=int)
    small = np.add.reduceat(np.add.reduceat(g, ys[:-1], axis=0), xs[:-1], axis=1)
    small /= np.outer(np.diff(ys), np.diff(xs))
    return int("".join("1" if v else "0" for v in (small[:, 1:] > small[:, :-1]).flatten()), 2)


def slug(s):
    """Tên phiên: bỏ dấu, chữ thường, nối bằng gạch ngang."""
    import re
    import unicodedata
    s = unicodedata.normalize("NFD", s.replace("đ", "d").replace("Đ", "D"))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:40]


def fmt_size(n):
    for u in ("B", "KB", "MB", "GB"):
        if n < 1024:
            return f"{n:.0f} {u}"
        n /= 1024
    return f"{n:.1f} TB"


# ── phiên lọc ───────────────────────────────────────────────────────────────

def jobs_root():
    st = find_studio()
    return st / "loc-source" if st else None


def job_dir(name):
    p = Path(name).expanduser()
    if (p / "manifest.json").exists():
        return p.resolve()
    root = jobs_root()
    if root and (root / name / "manifest.json").exists():
        return root / name
    if (p / "_loc-source" / "manifest.json").exists():
        return (p / "_loc-source").resolve()
    have = ", ".join(sorted(d.name for d in root.iterdir() if (d / "manifest.json").exists())) if root and root.exists() else ""
    die(f"Không thấy phiên lọc '{name}'." + (f" Hiện có: {have}" if have else " Tạo bằng: va loc-source quet <thư-mục>"))


class Lock:
    """Khoá file đơn giản — cho nhiều phiên Claude cùng `ghi` một lúc."""
    def __init__(self, d):
        self.f = d / ".lock"

    def __enter__(self):
        for _ in range(600):
            try:
                os.close(os.open(self.f, os.O_CREAT | os.O_EXCL | os.O_WRONLY))
                return self
            except FileExistsError:
                try:
                    if time.time() - self.f.stat().st_mtime > 30:
                        self.f.unlink()
                except FileNotFoundError:
                    pass
                time.sleep(0.05)
        die("Phiên lọc đang bị khoá quá lâu (xoá file .lock nếu chắc không còn lệnh nào chạy).")

    def __exit__(self, *a):
        try:
            self.f.unlink()
        except FileNotFoundError:
            pass


def load(d):
    return json.loads((d / "manifest.json").read_text(encoding="utf-8"))


def save(d, m):
    tmp = d / "manifest.json.tmp"
    tmp.write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, d / "manifest.json")


def kind_of(f):
    e = f.suffix.lower()
    return "video" if e in VIDEO else "ảnh" if e in IMAGE else "âm thanh" if e in AUDIO else None


# ── quét ────────────────────────────────────────────────────────────────────

def scan_one(ff, src, d, it):
    f = src / it["file"]
    try:
        m = probe(f)
    except SystemExit:
        it["canh_bao"].append("không đọc được")
        return it, None
    it["kich_thuoc"] = [m["width"], m["height"]]
    it["huong"] = "dọc" if m["height"] > m["width"] else "vuông" if m["height"] == m["width"] else "ngang"
    if it["loai"] == "âm thanh":
        it["thoi_luong"] = round(m["duration"], 2)
        return it, None
    if it["loai"] == "video":
        dur = m["duration"]
        it["thoi_luong"] = round(dur, 2)
        it["co_tieng"] = m["has_audio"]
        frames = [grab(ff, f, dur * k) for k in (0.1, 0.5, 0.9)]
        if frames[1] is None:
            frames[1] = grab(ff, f, 0)
        frames = [x if x is not None else (frames[1] if frames[1] is not None else None) for x in frames]
        if frames[1] is None:
            it["canh_bao"].append("không đọc được")
            return it, None
        if dur < 1.0:
            it["canh_bao"].append("quá ngắn")
    else:
        fr = grab(ff, f, 0)
        if fr is None:
            it["canh_bao"].append("không đọc được")
            return it, None
        frames = [fr]
    strip = np.concatenate(frames, axis=1)
    save_jpg(ff, strip, d / it["khung"])
    it["so_khung"] = len(frames)
    real = [content(fr, m["width"], m["height"]) for fr in frames]
    luma = float(np.mean([r.astype(np.float32).mean() for r in real]))
    if luma < 32:
        it["canh_bao"].append("tối")
    return it, [dhash(r) for r in real]


def make_grids(ff, d, m, per):
    """Lưới đánh số cho Claude xem: mỗi hàng 2 clip, mỗi clip 3 khung hình (đầu-giữa-cuối)."""
    gdir = d / "luoi"
    if gdir.exists():
        shutil.rmtree(gdir)
    todo = [it for it in m["items"] if it["loai"] != "âm thanh" and it.get("so_khung") and not it.get("nhom")]
    m["luoi"] = []
    cw, ch = CELL * 3, CELL
    for gi in range(0, len(todo), per):
        chunk = todo[gi:gi + per]
        rows = (len(chunk) + 1) // 2
        img = np.full((rows * (ch + 8), 2 * (cw + 8), 3), 255, dtype=np.uint8)
        for k, it in enumerate(chunk):
            y, x = (k // 2) * (ch + 8), (k % 2) * (cw + 8)
            strip = read_jpg(ff, d / it["khung"], CELL * it["so_khung"], CELL)
            if strip is not None:
                img[y:y + ch, x:x + strip.shape[1]] = strip
            draw_label(img, f"#{it['so']}", x + 4, y + 4)
        name = f"luoi-{len(m['luoi']) + 1:02d}.jpg"
        save_jpg(ff, img, gdir / name)
        m["luoi"].append({"anh": f"luoi/{name}", "so": [it["so"] for it in chunk]})


def cmd_quet(a):
    src = Path(a.thu_muc).expanduser().resolve()
    if not src.is_dir():
        die(f"Không thấy thư mục {src}")
    name = slug(a.ten or src.name) or "source"
    root = jobs_root()
    d = (root / name) if root else (src / "_loc-source")
    files = sorted(p for p in src.rglob("*") if p.is_file() and kind_of(p)
                   and not any(part.startswith((".", "_")) for part in p.relative_to(src).parts))
    if not files:
        die(f"Thư mục {src} không có video/ảnh/âm thanh nào.")
    old = {}
    if (d / "manifest.json").exists():
        old = {it["file"]: it for it in load(d)["items"]}
        if load(d).get("thu_muc") != str(src):
            die(f"Tên '{name}' đã dùng cho thư mục khác — đặt tên khác bằng --ten.")
    d.mkdir(parents=True, exist_ok=True)
    items = []
    for i, f in enumerate(files, 1):
        rel = f.relative_to(src).as_posix()
        prev = old.get(rel, {})
        items.append({
            "so": i, "file": rel, "loai": kind_of(f), "dung_luong": f.stat().st_size,
            "thoi_luong": None, "kich_thuoc": None, "huong": None, "co_tieng": None,
            "khung": f"khung/{i:04d}.jpg", "so_khung": 0, "canh_bao": [], "trung_voi": None,
            "nhom": prev.get("nhom"), "mo_ta": prev.get("mo_ta", ""), "tags": prev.get("tags", []),
            "loai_bo": prev.get("loai_bo"), "da_quet": False,
        })
    m = {"ten": name, "thu_muc": str(src), "tao_luc": now(), "trang_thai": "dang-quet",
         "nhom": load(d).get("nhom", []) if old else [], "items": items, "luoi": [], "xep": None}
    save(d, m)
    info(f"Phiên lọc '{name}': {len(items)} file — {d}")
    print(f"   Xem trực tiếp: va loc-source xem {name}", flush=True)

    ff = tool("ffmpeg")
    hashes = {}
    done = 0
    with ThreadPoolExecutor(max_workers=a.jobs) as ex:
        futs = [ex.submit(scan_one, ff, src, d, it) for it in items]
        last = time.time()
        for fu in futs:
            it, h = fu.result()
            it["da_quet"] = True
            if h is not None:
                hashes[it["so"]] = h
            done += 1
            if time.time() - last > 0.7 or done == len(items):
                with Lock(d):
                    cur = load(d)
                    by = {x["so"]: x for x in items}
                    for x in cur["items"]:  # giữ kết quả `ghi` (nếu có) đã ghi trong lúc quét
                        if x.get("nhom") and not by[x["so"]].get("nhom"):
                            by[x["so"]].update({k: x[k] for k in ("nhom", "mo_ta", "tags", "loai_bo")})
                    m["nhom"] = cur.get("nhom", m["nhom"])
                    save(d, m)
                last = time.time()
                print(f"   quét {done}/{len(items)}", flush=True)

    # trùng lặp: cả 3 khung hình gần giống (dấu vân tay lệch ≤ 6%) + cùng hướng + thời lượng gần bằng
    by = {it["so"]: it for it in items}
    seen = []
    for so in sorted(hashes):
        it = by[so]
        for so2 in seen:
            it2, h1, h2 = by[so2], hashes[so], hashes[so2]
            if it2["loai"] != it["loai"] or it2["huong"] != it["huong"] or len(h1) != len(h2):
                continue
            if it["loai"] == "video" and abs((it["thoi_luong"] or 0) - (it2["thoi_luong"] or 0)) > 0.3:
                continue
            if sum(bin(x ^ y).count("1") for x, y in zip(h1, h2)) > 4 * len(h1):
                continue
            it["trung_voi"] = so2
            it["canh_bao"].append(f"trùng #{so2}")
            break
        else:
            seen.append(so)
    for it in items:
        if it["loai"] == "âm thanh" and not it["nhom"]:
            it["nhom"], it["mo_ta"], it["tu_dong"] = "Âm thanh", f"File âm thanh {Path(it['file']).stem}", True
    with Lock(d):
        cur = load(d)
        m["nhom"] = cur.get("nhom", m["nhom"])
        for x in cur["items"]:
            if x.get("nhom") and not by[x["so"]].get("nhom"):
                by[x["so"]].update({k: x[k] for k in ("nhom", "mo_ta", "tags", "loai_bo")})
        if any(it["nhom"] == "Âm thanh" for it in items) and "Âm thanh" not in [g["ten"] for g in m["nhom"]]:
            m["nhom"].append({"ten": "Âm thanh", "mo_ta": "nhạc, tiếng, ghi âm"})
        make_grids(ff, d, m, a.luoi)
        m["trang_thai"] = "cho-phan-loai" if any(not it["nhom"] for it in items) else "da-phan-loai"
        save(d, m)
    summary(m)
    print_grids(d, m)


def summary(m):
    it = m["items"]
    c = {k: sum(x["loai"] == k for x in it) for k in ("video", "ảnh", "âm thanh")}
    warn_n = sum(bool(x["canh_bao"]) for x in it)
    info(f"{len(it)} file: {c['video']} video, {c['ảnh']} ảnh, {c['âm thanh']} âm thanh · "
         f"{fmt_size(sum(x['dung_luong'] for x in it))} · cảnh báo kỹ thuật: {warn_n} · "
         f"đã phân loại: {sum(bool(x['nhom']) for x in it)}/{len(it)}")


def print_grids(d, m):
    done = {x["so"] for x in m["items"] if x["nhom"]}
    pend = [g for g in m["luoi"] if any(s not in done for s in g["so"])]
    if not pend:
        print("   Không còn lưới nào chưa phân loại.")
        return
    print(f"   {len(pend)} lưới chưa phân loại (mỗi hàng 2 clip; mỗi clip 3 khung hình đầu–giữa–cuối, số #N ở góc):")
    by = {x["so"]: x for x in m["items"]}
    for g in pend:
        hint = [f"#{s} {by[s]['loai']}{' ' + str(by[s]['thoi_luong']) + 's' if by[s]['thoi_luong'] else ''}"
                f"{' ⚠' + ','.join(by[s]['canh_bao']) if by[s]['canh_bao'] else ''}"
                for s in g["so"] if s not in done]
        print(f"   {d / g['anh']}\n      {' · '.join(hint)}")


# ── nhóm / lưới / ghi ───────────────────────────────────────────────────────

def cmd_nhom(a):
    d = job_dir(a.ten)
    with Lock(d):
        m = load(d)
        olds = {g["ten"]: g for g in m["nhom"]}
        groups = []
        for raw in a.nhom:
            ten, _, mo_ta = raw.partition("=")
            ten = ten.strip()
            if ten and ten != REVIEW:
                groups.append({"ten": ten, "mo_ta": mo_ta.strip() or olds.get(ten, {}).get("mo_ta", "")})
        for g in m["nhom"]:  # nhóm đã có clip mà không nêu lại → giữ ở cuối
            if g["ten"] not in [x["ten"] for x in groups] and any(it["nhom"] == g["ten"] for it in m["items"]):
                groups.append(g)
        groups.sort(key=lambda g: g["ten"] == AUDIO_GROUP)
        m["nhom"] = groups
        save(d, m)
    info("Nhóm: " + " · ".join(g["ten"] for g in groups))


def cmd_luoi(a):
    d = job_dir(a.ten)
    m = load(d)
    summary(m)
    print_grids(d, m)


def cmd_ghi(a):
    d = job_dir(a.ten)
    raw = sys.stdin.read() if a.file == "-" else Path(a.file).read_text(encoding="utf-8")
    data = json.loads(raw)
    rows = data.get("ket_qua", data) if isinstance(data, dict) else data
    with Lock(d):
        m = load(d)
        by = {it["so"]: it for it in m["items"]}
        names = [g["ten"] for g in m["nhom"]]
        n, bad = 0, []
        for r in rows:
            so = int(str(r.get("so", "")).lstrip("#") or 0)
            if so not in by:
                bad.append(str(r.get("so")))
                continue
            it = by[so]
            g = (r.get("nhom") or "").strip()
            if not g:
                bad.append(f"#{so} (thiếu nhóm)")
                continue
            if g != REVIEW and g not in names:
                at = names.index(AUDIO_GROUP) if AUDIO_GROUP in names else len(names)  # "Âm thanh" luôn cuối
                m["nhom"].insert(at, {"ten": g, "mo_ta": ""})
                names.insert(at, g)
            it["nhom"] = g
            it["mo_ta"] = (r.get("mo_ta") or "").strip()
            it["tags"] = [t.strip() for t in r.get("tags", []) if t.strip()][:8]
            it["loai_bo"] = (r.get("loai_bo") or None) if g != REVIEW else (r.get("loai_bo") or "cần xem lại")
            n += 1
        if all(it["nhom"] for it in m["items"]):
            m["trang_thai"] = "da-phan-loai"
        save(d, m)
    left = sum(not it["nhom"] for it in m["items"])
    info(f"Đã ghi {n} clip. Còn {left} chưa phân loại." + (f"  Bỏ qua: {', '.join(bad)}" if bad else ""))


# ── xếp vào thư mục ─────────────────────────────────────────────────────────

def folder_names(m):
    order = [g["ten"] for g in m["nhom"]]
    for it in m["items"]:
        if it["nhom"] and it["nhom"] != REVIEW and it["nhom"] not in order:
            order.append(it["nhom"])
    if AUDIO_GROUP in order:  # nhóm tự động — luôn xếp cuối
        order = [g for g in order if g != AUDIO_GROUP] + [AUDIO_GROUP]
    names = {g: f"{i:02d} {g}" for i, g in enumerate(order, 1)}
    names[REVIEW] = f"00 {REVIEW}"
    return names


def safe_name(s):
    return "".join("-" if c in '/\\:*?"<>|' else c for c in s).strip() or "khac"


def cmd_xep(a):
    d = job_dir(a.ten)
    with Lock(d):
        m = load(d)
    src = Path(m["thu_muc"])
    left = [it for it in m["items"] if not it["nhom"]]
    if left and not a.ca_chua_xong:
        die(f"Còn {len(left)} file chưa phân loại (va loc-source luoi {m['ten']}). Muốn xếp phần đã xong: thêm --ca-chua-xong")
    if m.get("xep") and m["xep"].get("chuyen") and not m["xep"].get("hoan_tac"):
        die("Phiên này đã chuyển file đi rồi. Muốn làm lại: va loc-source hoan-tac " + m["ten"])
    dst = Path(a.dich).expanduser().resolve() if a.dich else src.parent / f"{src.name} (đã lọc)"
    if dst == src or src in dst.parents:
        die("Thư mục đích không được nằm trong thư mục gốc.")
    names = folder_names(m)
    log, used, desc = [], set(), {}
    for it in m["items"]:
        if not it["nhom"]:
            continue
        g = REVIEW if it.get("loai_bo") else it["nhom"]
        folder = dst / safe_name(names[g])
        f = src / it["file"]
        if not f.exists():
            warn(f"Không còn file {f}")
            continue
        target = folder / f.name
        k = 2
        while str(target).lower() in used or (target.exists() and not a.ghi_de and target.stat().st_size != f.stat().st_size):
            target = folder / f"{f.stem}-{k}{f.suffix}"
            k += 1
        used.add(str(target).lower())
        folder.mkdir(parents=True, exist_ok=True)
        if a.chuyen:
            shutil.move(str(f), str(target))
        else:
            link_or_copy(f, target)
        log.append({"tu": it["file"], "den": str(target)})
        entry = {"description": it["mo_ta"], "tags": it["tags"]}
        if it.get("loai_bo"):
            entry["ly_do"] = it["loai_bo"]
        desc.setdefault(folder, {})[target.name] = entry
    for folder, entries in desc.items():  # cùng dạng _mo-ta.json của thư viện B-roll brand
        (folder / "_mo-ta.json").write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding="utf-8")
    with Lock(d):
        m = load(d)
        m["xep"] = {"luc": now(), "dich": str(dst), "chuyen": bool(a.chuyen), "so_file": len(log)}
        m["trang_thai"] = "da-xep"
        save(d, m)
    (d / "_lo-trinh.json").write_text(json.dumps({"chuyen": bool(a.chuyen), "goc": str(src), "file": log},
                                                ensure_ascii=False, indent=1), encoding="utf-8")
    info(f"Đã {'chuyển' if a.chuyen else 'xếp (bản ảo, không tốn thêm dung lượng nếu cùng ổ đĩa)'} {len(log)} file vào {dst}")
    for g, n in names.items():
        c = sum(1 for x in log if Path(x["den"]).parent.name == safe_name(n))
        if c:
            print(f"   {n}: {c}")


def cmd_hoan_tac(a):
    d = job_dir(a.ten)
    lt = d / "_lo-trinh.json"
    if not lt.exists():
        die("Phiên này chưa xếp lần nào.")
    log = json.loads(lt.read_text(encoding="utf-8"))
    if not log["chuyen"]:
        m = load(d)
        die(f"Lần xếp trước chỉ tạo bản ảo — file gốc vẫn nguyên. Muốn bỏ kết quả thì tự xoá thư mục {m['xep']['dich']}.")
    src, n = Path(log["goc"]), 0
    for x in log["file"]:
        to, fr = src / x["tu"], Path(x["den"])
        if fr.exists() and not to.exists():
            to.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(fr), str(to))
            n += 1
    with Lock(d):
        m = load(d)
        m["xep"]["hoan_tac"] = now()
        m["trang_thai"] = "da-phan-loai"
        save(d, m)
    info(f"Đã trả {n}/{len(log['file'])} file về {src}. (Thư mục nhóm rỗng + _mo-ta.json ở đích để nguyên.)")


def cmd_broll(a):
    d = job_dir(a.ten)
    m = load(d)
    bdir = Path(load_brand(a.brand)["_dir"]) / "broll"
    bdir.mkdir(parents=True, exist_ok=True)
    cache_f = bdir / "_mo-ta.json"
    cache = json.loads(cache_f.read_text(encoding="utf-8")) if cache_f.exists() else {}
    src, n = Path(m["thu_muc"]), 0
    want = set(a.nhom)
    unknown = want - {it["nhom"] for it in m["items"]}
    if unknown:
        die(f"Không có nhóm: {', '.join(unknown)}. Có: {', '.join(g['ten'] for g in m['nhom'])}")
    for it in m["items"]:
        if it["nhom"] not in want or it.get("loai_bo") or it["loai"] == "âm thanh":
            continue
        f = src / it["file"]
        if not f.exists():
            continue
        name = f.name if f.name not in cache or (bdir / f.name).exists() and (bdir / f.name).stat().st_size == f.stat().st_size \
            else f"{f.stem}-{it['so']}{f.suffix}"
        link_or_copy(f, bdir / name)
        cache[name] = {"description": it["mo_ta"], "tags": it["tags"]}
        n += 1
    cache_f.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
    info(f"Đã đưa {n} clip (kèm mô tả) vào thư viện B-roll của brand '{a.brand}': {bdir}")


def cmd_list(a):
    root = jobs_root()
    if not root or not root.exists():
        print("Chưa có phiên lọc nào trong studio này.")
        return
    for jd in sorted(root.iterdir()):
        if (jd / "manifest.json").exists():
            m = load(jd)
            done = sum(bool(x["nhom"]) for x in m["items"])
            print(f"  {m['ten']:<24} {done}/{len(m['items'])} đã phân loại · {m['trang_thai']} · {m['thu_muc']}")


# ── dashboard ───────────────────────────────────────────────────────────────

def cmd_xem(a):
    d = job_dir(a.ten)

    class H(BaseHTTPRequestHandler):
        def log_message(self, *x):
            pass

        def send(self, code, body, ctype):
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Cache-Control", "no-store" if ctype.startswith("application/json") else "max-age=600")
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            path = unquote(urlparse(self.path).path)
            if path in ("/", "/index.html"):
                return self.send(200, (DASH / "index.html").read_bytes(), "text/html; charset=utf-8")
            if path == "/api/manifest":
                for _ in range(5):
                    try:
                        return self.send(200, (d / "manifest.json").read_bytes(), "application/json; charset=utf-8")
                    except OSError:
                        time.sleep(0.05)
            if path.startswith("/khung/") or path.startswith("/luoi/"):
                f = (d / path.lstrip("/")).resolve()
                if d in f.parents and f.exists():
                    return self.send(200, f.read_bytes(), "image/jpeg")
            self.send(404, b"not found", "text/plain")

    srv = None
    for port in range(a.port, a.port + 10):
        try:
            srv = ThreadingHTTPServer(("127.0.0.1", port), H)
            break
        except OSError:
            continue
    if not srv:
        die(f"Cổng {a.port}–{a.port + 9} đều bận.")
    url = f"http://localhost:{srv.server_address[1]}/"
    info(f"Dashboard lọc source: {url}   (Ctrl+C để tắt)")
    if not a.no_open:
        threading.Timer(0.5, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


def main():
    ap = argparse.ArgumentParser(prog="va loc-source", description="Lọc và xếp source video/ảnh theo nhóm")
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("quet"); s.add_argument("thu_muc"); s.add_argument("--ten")
    s.add_argument("--luoi", type=int, default=16, help="số clip mỗi lưới (mặc định 16)")
    s.add_argument("--jobs", type=int, default=4)
    s = sub.add_parser("xem"); s.add_argument("ten"); s.add_argument("--port", type=int, default=5189)
    s.add_argument("--no-open", action="store_true")
    s = sub.add_parser("nhom"); s.add_argument("ten"); s.add_argument("nhom", nargs="+")
    s = sub.add_parser("luoi"); s.add_argument("ten")
    s = sub.add_parser("ghi"); s.add_argument("ten"); s.add_argument("file")
    s = sub.add_parser("xep"); s.add_argument("ten"); s.add_argument("--dich")
    s.add_argument("--chuyen", action="store_true", help="chuyển hẳn file gốc (mặc định: bản ảo, gốc giữ nguyên)")
    s.add_argument("--ca-chua-xong", action="store_true"); s.add_argument("--ghi-de", action="store_true")
    s = sub.add_parser("hoan-tac"); s.add_argument("ten")
    s = sub.add_parser("broll"); s.add_argument("ten"); s.add_argument("--brand", required=True)
    s.add_argument("--nhom", nargs="+", required=True)
    sub.add_parser("list")
    a = ap.parse_args()
    {"quet": cmd_quet, "xem": cmd_xem, "nhom": cmd_nhom, "luoi": cmd_luoi, "ghi": cmd_ghi, "xep": cmd_xep,
     "hoan-tac": cmd_hoan_tac, "broll": cmd_broll, "list": cmd_list}[a.cmd](a)


if __name__ == "__main__":
    main()
