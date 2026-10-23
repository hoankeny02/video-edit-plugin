"""Thư viện hiệu ứng dạng FILE của brand (đồ hoạ động có sẵn + tiếng hiệu ứng) — đổi sang bản nhẹ để engine dùng được.

  va fx-import <zip|thư-mục|file>… --brand b [--group ten]
        Video có nền trong suốt (ProRes 4444, .mov alpha…)  → "line": kẻ line/callout vẽ dần. Chỉ giữ đoạn VẼ VÀO
                (đo theo độ phủ alpha), thu về 1920 ngang, WebM VP9 trong suốt — đoạn giữ và đoạn rút về do engine tự làm.
        Video ngắn ≤ 3s, nền đen, không alpha                → "film": chuyển cảnh film burn/light leak, hoà trộn screen,
                thu về khung dọc 1080×1920 (H.264).
        Đọc thẳng từng file trong .zip rồi xoá bản tạm (không giải nén cả bộ). Bỏ qua file đã có, bỏ bản trùng hình.
        Kết quả: brand-kit/<b>/do-hoa-dong/<nhóm>/…  +  do-hoa-dong/index.json  +  do-hoa-dong/_preview-<nhóm>.jpg
  va fx-list [--brand b]                       danh sách id dùng trong props.asset của FilmBurn / LineCallout
  va sfx-split <video|âm thanh> --brand b [--names a,b,…] [--cuts "0 1.4 2.6 …"] [--max 4] [--prefix x]
                [--noise -40] [--gap 0.25] [--dry]
        Cắt 1 file tổng hợp nhiều tiếng thành từng file music/sfx/<tên>.mp3 (chuẩn hoá âm lượng, gọt lặng hai đầu).
        Mặc định tách theo khoảng lặng; --cuts = mốc bắt đầu từng tiếng (vd lúc nhãn chữ trên màn hình đổi) khi các
        tiếng nối sát nhau. --dry: chỉ in các đoạn (để đặt --names cho đúng thứ tự). Không ghi đè file đã có.

File gốc (nặng) để trên Google Drive `02 Video/01 Source thô/04 Đồ hoạ động & Intro-Outro` và `03 Âm thanh/Hiệu ứng âm thanh`;
máy chỉ giữ bản đã đổi. Plugin KHÔNG chứa file nào trong số này.
"""
import argparse
import hashlib
import json
import re
import subprocess
import tempfile
import unicodedata
import zipfile
from pathlib import Path

from common import die, info, load_brand, probe, run, studio_config, tool, warn

VIDEO_EXT = {".mov", ".mp4", ".webm", ".mkv", ".m4v"}
FX_DIR = "do-hoa-dong"
LINE_W = 1920          # bản đổi của kẻ line: rộng 1920 (gốc 4K) — đủ nét cho khung 1080×1920
SAMPLE_W = 480         # độ phân giải dùng để đo alpha / khung bao
FILM_MAX_S = 3.0


def slug(s):
    s = unicodedata.normalize("NFD", s).replace("đ", "d").replace("Đ", "D")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-") or "khac"


def fx_root(brand):
    return Path(brand["_dir"]) / FX_DIR


def load_index(brand):
    f = fx_root(brand) / "index.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def save_index(brand, idx):
    f = fx_root(brand) / "index.json"
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps(dict(sorted(idx.items())), ensure_ascii=False, indent=1), encoding="utf-8")


def stream_info(path):
    out = run([tool("ffprobe"), "-v", "error", "-select_streams", "v:0", "-show_entries",
               "stream=pix_fmt,width,height,r_frame_rate:format=duration", "-of", "json", str(path)]).stdout
    d = json.loads(out)
    s = d["streams"][0]
    num, den = s.get("r_frame_rate", "30/1").split("/")
    return {"pix_fmt": s.get("pix_fmt", ""), "w": int(s["width"]), "h": int(s["height"]),
            "fps": float(num) / max(float(den), 1), "duration": float(d["format"].get("duration", 0))}


def has_alpha(pix_fmt):
    return pix_fmt.startswith(("yuva", "rgba", "bgra", "argb", "abgr", "gbrap", "ya")) or pix_fmt in ("pal8",)


def alpha_frames(path, fps, seconds, w=SAMPLE_W):
    """Khung alpha (thang xám) thu nhỏ của `seconds` giây đầu → (rộng, cao, [bytes mỗi khung])."""
    si = stream_info(path)
    h = round(si["h"] * w / si["w"] / 2) * 2
    raw = subprocess.run([tool("ffmpeg"), "-v", "error", "-t", str(seconds), "-i", str(path), "-vf",
                          f"fps={fps},scale={w}:{h},format=yuva420p,alphaextract", "-f", "rawvideo", "-pix_fmt", "gray",
                          "-"], capture_output=True).stdout
    n = w * h
    return w, h, [raw[k:k + n] for k in range(0, len(raw) - n + 1, n)]


def bbox(frame, w, h, thr=40):
    xs, ys = [], []
    for y in range(h):
        row = frame[y * w:(y + 1) * w]
        if max(row) < thr:
            continue
        ys.append(y)
        idx = [x for x, v in enumerate(row) if v >= thr]
        xs.extend((idx[0], idx[-1]))
    if not ys:
        return None
    return [min(xs) / w, min(ys) / h, (max(xs) + 1) / w, (max(ys) + 1) / h]


def analyze_line(path):
    """Đo đoạn vẽ vào: độ phủ alpha tăng tới khi đứng yên. Trả về thời điểm vẽ xong, khung bao điểm đầu & cả hình."""
    fps = 10
    w, h, frames = alpha_frames(path, fps, 6)
    cover = [sum(f) for f in frames]
    if not cover or max(cover) == 0:
        return None
    peak = max(cover)
    done = next((k for k, c in enumerate(cover) if c >= peak * 0.995), len(cover) - 1)
    first = next(k for k, c in enumerate(cover) if c > 0)
    start_box = bbox(frames[min(first + 1, len(frames) - 1)], w, h)
    full_box = bbox(frames[done], w, h)
    sig = hashlib.sha1(frames[done][::7]).hexdigest()[:16]
    return {"in": round((done + 1) / fps, 2), "start_box": start_box, "box": full_box, "sig": sig}


def convert_line(src, dst, in_s):
    dst.parent.mkdir(parents=True, exist_ok=True)
    keep = min(in_s + 0.2, stream_info(src)["duration"])
    run([tool("ffmpeg"), "-y", "-v", "error", "-t", f"{keep:.2f}", "-i", str(src), "-vf",
         f"scale={LINE_W}:-2:flags=lanczos,format=yuva420p", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
         "-b:v", "0", "-crf", "30", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-an",
         "-auto-alt-ref", "0", str(dst)])


def convert_film(src, dst):
    dst.parent.mkdir(parents=True, exist_ok=True)
    run([tool("ffmpeg"), "-y", "-v", "error", "-i", str(src), "-vf",
         "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,format=yuv420p",
         "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-an", "-movflags", "+faststart", str(dst)])


def film_sig(path):
    raw = subprocess.run([tool("ffmpeg"), "-v", "error", "-i", str(path), "-vf", "fps=4,scale=32:56,format=gray",
                          "-f", "rawvideo", "-"], capture_output=True).stdout
    return hashlib.sha1(raw).hexdigest()[:16]


def iter_sources(paths):
    """(tên nhóm, tên file, hàm lấy đường dẫn tạm) cho mọi video trong zip / thư mục / file."""
    for p in map(Path, paths):
        if not p.exists():
            die(f"Không thấy {p}")
        if p.suffix.lower() == ".zip":
            z = zipfile.ZipFile(p)
            for m in z.infolist():
                name = m.filename
                if m.flag_bits & 0x800 == 0:  # tên trong zip không ghi cờ UTF-8 → thử giải mã lại
                    try:
                        name = name.encode("cp437").decode("utf-8")
                    except (UnicodeEncodeError, UnicodeDecodeError):
                        pass
                fp = Path(name)
                if m.is_dir() or fp.suffix.lower() not in VIDEO_EXT or fp.name.startswith("._"):
                    continue
                yield fp.parent.name or p.stem, fp.name, (lambda m=m, z=z: z.open(m))
        elif p.is_dir():
            for f in sorted(p.rglob("*")):
                if f.suffix.lower() in VIDEO_EXT and not f.name.startswith("._"):
                    yield f.parent.name, f.name, f
        else:
            yield p.parent.name, p.name, p


def cmd_import(a):
    brand = load_brand(a.brand)
    root = fx_root(brand)
    idx = load_index(brand)
    sigs = {v.get("sig"): k for k, v in idx.items() if v.get("sig")}
    made, skipped, dup = [], 0, 0
    with tempfile.TemporaryDirectory() as tmp:
        for group, fname, src in iter_sources(a.paths):
            gslug = slug(a.group or group)
            stem = slug(Path(fname).stem)
            if any(k.endswith(f"/{stem}") and k.startswith(gslug) for k in idx):
                skipped += 1
                continue
            if callable(src):
                tf = Path(tmp) / fname
                with src() as fin, open(tf, "wb") as fout:
                    while chunk := fin.read(1 << 22):
                        fout.write(chunk)
                path = tf
            else:
                path = Path(src)
            try:
                si = stream_info(path)
                if has_alpha(si["pix_fmt"]):
                    meta = analyze_line(path)
                    if not meta:
                        warn(f"{fname}: trong suốt hoàn toàn — bỏ")
                        continue
                    key = f"{gslug}/{stem}"
                    if meta["sig"] in sigs:
                        idx[key] = {"alias": sigs[meta["sig"]]}
                        dup += 1
                        continue
                    rel = f"{FX_DIR}/{gslug}/{stem}.webm"
                    info(f"line  {key}  (vẽ vào {meta['in']}s)")
                    convert_line(path, Path(brand["_dir"]) / rel, meta["in"])
                    idx[key] = {"kind": "line", "file": rel, "w": LINE_W, "h": round(si["h"] * LINE_W / si["w"]),
                                "fps": si["fps"], "src": fname, **meta}
                elif si["duration"] <= FILM_MAX_S:
                    key = f"{gslug}/{stem}"
                    sig = film_sig(path)
                    if sig in sigs:
                        idx[key] = {"alias": sigs[sig]}
                        dup += 1
                        continue
                    rel = f"{FX_DIR}/{gslug}/{stem}.mp4"
                    info(f"film  {key}  ({si['duration']:.1f}s)")
                    convert_film(path, Path(brand["_dir"]) / rel)
                    idx[key] = {"kind": "film", "file": rel, "duration": round(si["duration"], 3), "fps": si["fps"],
                                "blend": "screen", "src": fname, "sig": sig}
                else:
                    warn(f"{fname}: không nhận dạng được (không trong suốt, dài {si['duration']:.0f}s) — bỏ qua")
                    continue
                sigs[idx[key]["sig"]] = key
                made.append(key)
                save_index(brand, idx)
            finally:
                if callable(src):
                    path.unlink(missing_ok=True)
    save_index(brand, idx)
    for g in sorted({k.split("/")[0] for k in made}):
        preview(brand, idx, g)
    info(f"Xong: {len(made)} mới, {dup} bản trùng hình (ghi alias), {skipped} đã có. Danh sách: va fx-list --brand {a.brand}")


def preview(brand, idx, group):
    """Ảnh xem nhanh 1 nhóm: mỗi ô = khung cuối đoạn vẽ (line) / khung giữa (film), đánh số theo thứ tự fx-list."""
    keys = [k for k, v in sorted(idx.items()) if k.startswith(group + "/") and "file" in v]
    if not keys:
        return
    shots = []
    bd = Path(brand["_dir"])
    with tempfile.TemporaryDirectory() as tmp:
        for n, k in enumerate(keys):
            v = idx[k]
            png = Path(tmp) / f"{n:03d}.png"
            if v["kind"] == "line":
                # libvpx-vp9 làm bộ giải mã để giữ alpha; -sseof không ra khung với webm alpha → dùng trim
                run([tool("ffmpeg"), "-y", "-v", "error", "-c:v", "libvpx-vp9", "-i", str(bd / v["file"]),
                     "-f", "lavfi", "-i", "color=c=0x2a3442:s=480x270", "-filter_complex",
                     f"[0:v]trim=start={v['in']},setpts=PTS-STARTPTS,scale=480:270[a];[1:v][a]overlay=format=auto",
                     "-frames:v", "1", str(png)])
            else:
                run([tool("ffmpeg"), "-y", "-v", "error", "-ss", f"{v['duration'] / 2:.2f}", "-i", str(bd / v["file"]),
                     "-vf", "scale=152:270,pad=480:270:(ow-iw)/2:0", "-frames:v", "1", str(png)])
            shots.append(png)
        cols = 5
        rows = (len(shots) + cols - 1) // cols
        run([tool("ffmpeg"), "-y", "-v", "error", "-framerate", "1", "-i", str(Path(tmp) / "%03d.png"), "-vf",
             f"tile={cols}x{rows}:padding=6:color=black", "-frames:v", "1", str(fx_root(brand) / f"_preview-{group}.jpg")])
    info(f"Ảnh xem nhanh → {fx_root(brand) / f'_preview-{group}.jpg'} (đọc từ trái sang phải, trên xuống dưới = thứ tự fx-list)")


def cmd_list(a):
    brand = load_brand(a.brand or studio_config().get("default_brand") or die("Cần --brand"))
    idx = load_index(brand)
    if not idx:
        info("Brand chưa có hiệu ứng dạng file. Nhập bằng: va fx-import <zip|thư-mục> --brand " + brand["_id"])
        return
    group = None
    n = 0
    for k, v in sorted(idx.items()):
        if "alias" in v:
            continue
        g = k.split("/")[0]
        if g != group:
            group, n = g, 0
            print(f"\n## {g}  ({v['kind']}) — ảnh: {FX_DIR}/_preview-{g}.jpg")
        extra = f"vẽ vào {v['in']}s" if v["kind"] == "line" else f"{v['duration']}s, {v['blend']}"
        print(f"  {n:>3}  {k:<28} {extra}")
        n += 1


# ---------- tiếng hiệu ứng ----------

def silences(path, noise, gap):
    err = subprocess.run([tool("ffmpeg"), "-v", "info", "-i", str(path), "-af",
                          f"silencedetect=n={noise}dB:d={gap}", "-f", "null", "-"], capture_output=True, text=True,
                         encoding="utf-8", errors="replace").stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return starts, ends


def segments(path, noise, gap, min_len=0.12):
    dur = probe(path)["duration"]
    starts, ends = silences(path, noise, gap)
    # đoạn có tiếng = khoảng giữa các khoảng lặng
    edges = [0.0]
    for s, e in zip(starts, ends + [dur]):
        edges += [s, e]
    edges.append(dur)
    segs = []
    for k in range(0, len(edges) - 1, 2):
        a, b = edges[k], edges[k + 1]
        if b - a >= min_len:
            segs.append((max(0, a - 0.02), min(dur, b + 0.05)))
    return segs


def cmd_split(a):
    brand = load_brand(a.brand)
    src = Path(a.file)
    if not src.exists():
        die(f"Không thấy {src}")
    if a.cuts:
        t = sorted(float(x) for x in a.cuts.replace(",", " ").split())
        segs = list(zip(t, t[1:] + [probe(src)["duration"]]))
    else:
        segs = segments(src, a.noise, a.gap)
    names = [n.strip() for n in a.names.split(",")] if a.names else []
    if names and len(names) != len(segs):
        warn(f"Có {len(segs)} đoạn nhưng --names có {len(names)} tên — đoạn thừa đặt tên theo số, tên '-' = bỏ đoạn đó.")
    out_dir = Path(brand["_dir"]) / "music" / "sfx"
    prefix = a.prefix or slug(src.stem)[:20]
    print("| # | Từ | Đến | Dài | File |\n|---|---|---|---|---|")
    for k, (s, e) in enumerate(segs):
        name = names[k] if k < len(names) else f"{prefix}-{k + 1:02d}"
        if name == "-":
            continue
        f = out_dir / f"{slug(name)}.mp3"
        print(f"| {k + 1} | {s:.2f} | {e:.2f} | {e - s:.2f}s | {f.name}{' (đã có — giữ nguyên)' if f.exists() else ''} |")
        if a.dry or f.exists():
            continue
        out_dir.mkdir(parents=True, exist_ok=True)
        e = min(e, s + a.max)
        fade = min(0.04, (e - s) / 4)
        trim = f"silenceremove=start_periods=1:start_threshold={a.noise}dB:start_silence=0.02"
        run([tool("ffmpeg"), "-y", "-v", "error", "-ss", f"{s:.3f}", "-to", f"{e:.3f}", "-i", str(src), "-vn", "-af",
             f"{trim},areverse,{trim},afade=t=in:d={fade},areverse,afade=t=in:d={fade},afade=t=out:st={max(e - s - 0.15, 0):.2f}:d=0.15,"
             "loudnorm=I=-16:TP=-1.5:LRA=11",
             "-ar", "44100", "-ac", "2", "-b:a", "192k", str(f)])
    if not a.dry:
        info(f"Đã cắt vào {out_dir}. Gán cho đồ hoạ: brand.json > sfx.map, hoặc graphics[].sfx = \"<tên>.mp3\".")


# ---------- dùng khi dựng ----------

ASSET_KIND = {"FilmBurn": "film", "LineCallout": "line"}


def resolve_assets(graphics, brand):
    """Gắn file hiệu ứng của brand vào props._asset cho FilmBurn / LineCallout → (files cần chép vào public, lỗi).

    props.asset = id trong va fx-list (theo alias nếu là bản trùng); bỏ trống = tự chọn (LineCallout: mẫu đầu có đường kẻ dài,
    FilmBurn: xoay vòng theo # đồ hoạ). Thiếu mẫu → bỏ đồ hoạ đó (trả lỗi để cảnh báo).
    """
    idx = load_index(brand)
    files, errors, keep = [], [], []
    for g in graphics:
        kind = ASSET_KIND.get(g["type"])
        if not kind:
            keep.append(g)
            continue
        pool = [k for k, v in sorted(idx.items()) if v.get("kind") == kind]
        want = (g.get("props") or {}).get("asset") or ""
        if want:
            while want in idx and "alias" in idx[want]:
                want = idx[want]["alias"]
            if want not in idx or idx[want].get("kind") != kind:
                errors.append((g, f"không có mẫu '{want}' (loại {kind}) — xem va fx-list --brand {brand['_id']}"))
                continue
        elif pool:
            # line: mẫu đầu tiên có đường kẻ đủ dài (bỏ mẫu chỉ có chấm); film: xoay vòng theo # đồ hoạ
            long = [k for k in pool if kind == "line" and idx[k]["box"][2] - idx[k]["box"][0] > 0.3]
            want = (long or pool)[0] if kind == "line" else pool[int(g.get("id", 0)) % len(pool)]
        else:
            errors.append((g, f"brand chưa có mẫu loại {kind} — nhập bằng va fx-import <zip|thư-mục> --brand {brand['_id']}"))
            continue
        meta = dict(idx[want])
        if not (Path(brand["_dir"]) / meta["file"]).exists():
            errors.append((g, f"thiếu file {meta['file']} của mẫu '{want}'"))
            continue
        files.append(meta["file"])
        meta["file"] = f"brand/{meta['file']}"
        meta["id"] = want
        g["props"] = {**(g.get("props") or {}), "_asset": meta}
        keep.append(g)
    return keep, files, errors


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("action", choices=["import", "list", "split"])
    ap.add_argument("paths", nargs="*")
    ap.add_argument("--brand")
    ap.add_argument("--group")
    ap.add_argument("--names")
    ap.add_argument("--prefix")
    ap.add_argument("--noise", type=float, default=-40)
    ap.add_argument("--gap", type=float, default=0.25)
    ap.add_argument("--cuts")
    ap.add_argument("--max", type=float, default=4.0, help="giây tối đa mỗi tiếng")
    ap.add_argument("--dry", action="store_true")
    a = ap.parse_args()
    if a.action == "list":
        return cmd_list(a)
    if not a.brand:
        die("Cần --brand <ten-brand>")
    if not a.paths:
        die("Cần đường dẫn file / thư mục / .zip")
    if a.action == "import":
        return cmd_import(a)
    a.file = a.paths[0]
    cmd_split(a)


if __name__ == "__main__":
    main()
