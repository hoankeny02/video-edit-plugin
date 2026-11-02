"""Dựng video bằng Remotion từ timeline.json + brand của dự án.

  va render <ten> --preview          → output/final-preview.mp4 (540×960, nhanh để xem thử)
  va render <ten>                    → output/final.mp4         (1080×1920, 30fps — HỎI DUYỆT TRƯỚC)
  va render <ten> --layer overlay    → 1 lớp riêng (dùng cho bước export): video | broll | overlay | music | sfx
  va studio <ten>                    → mở Remotion Studio trên trình duyệt để xem/tua từng khung
"""
import argparse
import shutil
import subprocess
import sys
import time
from pathlib import Path

from common import Project, die, fmt_time, info, link_or_copy, node_env, npx, remotion_dir

LAYERS = {
    # tên: (đuôi file, tham số Remotion)
    "full": (".mp4", ["--codec", "h264", "--audio-codec", "aac"]),
    "video": (".mp4", ["--codec", "h264", "--audio-codec", "aac"]),
    "broll": (".mov", ["--codec", "prores", "--prores-profile", "4444", "--pixel-format", "yuva444p10le",
                       "--image-format", "png", "--muted"]),
    "overlay": (".mov", ["--codec", "prores", "--prores-profile", "4444", "--pixel-format", "yuva444p10le",
                         "--image-format", "png", "--muted"]),
    "music": (".m4a", ["--codec", "aac"]),
    "sfx": (".m4a", ["--codec", "aac"]),
}


def resolve_broll(tl):
    """Tính lại thời điểm B-roll từ mốc TỪ (word_from/word_to) — đúng cả khi video vừa được cắt lại."""
    words = {w["i"]: w for w in tl["words"]}
    out = []
    for b in tl.get("broll", []):
        a, z = words.get(b["word_from"]), words.get(b["word_to"])
        if not a or not z:
            info(f"⚠️ B-roll câu {b['sentence']} bị bỏ: câu đó đã bị cắt khỏi video.")
            continue
        start = a["start"] + b.get("offset", 0.2)
        end = min(z["end"], start + b.get("max_duration", 3.0), start + (b["end"] - b["start"]))
        if end - start >= 0.5:
            out.append({**b, "start": round(start, 3), "end": round(end, 3)})
    return out


def brand_for_render(brand):
    """Đổi đường dẫn file của brand (tương đối thư mục brand) thành đường dẫn trong public dir: brand/…"""
    b = {k: v for k, v in brand.items() if not k.startswith("_")}
    bdir = Path(brand["_dir"])
    files = []
    for key in ("logo", "music"):
        f = (b.get(key) or {}).get("file")
        if f:
            if (bdir / f).exists():
                b[key] = {**b[key], "file": f"brand/{f}"}
                files.append(f)
            else:
                info(f"⚠️ Brand thiếu file {key}: {f} → tạm tắt {key}.")
                b[key] = None
    f = (b.get("font") or {}).get("file")
    if f:
        if (bdir / f).exists():
            b["font"] = {**b["font"], "file": f"brand/{f}"}
            files.append(f)
        else:
            info(f"⚠️ Brand thiếu file font: {f} → dùng Be Vietnam Pro.")
            b["font"] = {**b["font"], "file": None}
    return b, files


def prepare(p):
    """Tạo work/.public chỉ chứa các file cần dựng (hard link — không tốn dung lượng, không đụng file gốc)."""
    tl = p.read_json("work/timeline.json")
    if not tl.get("clips"):
        die("timeline.json chưa có đoạn video nào — chạy bước cắt (va apply-cuts) trước.")
    if not tl.get("captions", {}).get("pages"):
        info("Chưa có phụ đề trong timeline → tự chia phụ đề…")
        subprocess.run([sys.executable, str(Path(__file__).parent / "build_captions.py"), p.name], check=True)
        tl = p.read_json("work/timeline.json")
    tl["broll"] = resolve_broll(tl)
    from graphics import resolve_graphics, resolve_sfx
    tl["graphics"] = resolve_graphics(tl)
    brand = p.brand
    from fx_assets import resolve_assets
    tl["graphics"], fx_files, fx_err = resolve_assets(tl["graphics"], brand)
    for g, msg in fx_err:
        info(f"⚠️ Đồ hoạ #{g['id']} {g['type']} bị bỏ: {msg}")
    rbrand, brand_files = brand_for_render(brand)
    tl["sfx_events"], missing = resolve_sfx(tl["graphics"], tl, brand)
    for g, rel in missing:
        info(f"⚠️ Đồ hoạ #{g['id']} {g['type']}: thiếu file tiếng {rel} → bỏ tiếng này (va gfx-check để xem).")

    pub = p.work / ".public"
    if pub.exists():
        shutil.rmtree(pub)
    bdir = Path(brand["_dir"])
    need = [tl["source"]["file"]] + [b["file"] for b in tl["broll"]] + [f"brand/{f}" for f in brand_files + fx_files] + \
        [e["file"] for e in tl["sfx_events"]] + \
        [im["file"] for g in tl["graphics"] for im in (g.get("props") or {}).get("images", [])]
    for rel in dict.fromkeys(need):
        top, rest = rel.split("/", 1)
        src = (p.input if top == "input" else bdir) / rest
        if not src.exists():
            die(f"Thiếu file {rel}")
        link_or_copy(src, pub / rel)
    props = p.write_json("work/render-props.json", {"timeline": tl, "brand": rbrand, "layer": "full"})
    return pub, props


def render(p, out, layer="full", preview=False):
    pub, props_file = prepare(p)
    if layer != "full":
        props = p.read_json("work/render-props.json")
        props["layer"] = layer
        props_file = p.write_json(f"work/render-props-{layer}.json", props)
    ext, codec = LAYERS[layer]
    q = ["--scale", "0.5"] if preview else []
    if layer in ("full", "video"):
        q += ["--crf", "28" if preview else "18"]
    t0 = time.time()
    r = subprocess.run([npx(), "remotion", "render", "src/index.ts", "Main", str(out), "--props", str(props_file),
                        "--public-dir", str(pub), *q, *codec, "--log", "error"], cwd=remotion_dir(), env=node_env())
    if r.returncode != 0:
        die("Remotion dựng lỗi (xem thông báo ở trên).")
    return time.time() - t0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--studio", action="store_true")
    ap.add_argument("--layer", choices=list(LAYERS), default="full")
    a = ap.parse_args()
    p = Project(a.project)
    if a.studio:
        pub, props = prepare(p)
        info("Mở Remotion Studio (Ctrl+C để tắt)…")
        subprocess.run([npx(), "remotion", "studio", "src/index.ts", "--props", str(props), "--public-dir", str(pub)],
                       cwd=remotion_dir(), env=node_env())
        return
    name = "final-preview" if a.preview else "final"
    if a.layer != "full":
        name = f"layer-{a.layer}"
    out = p.output / f"{name}{LAYERS[a.layer][0]}"
    info(f"Dựng {out.name} bằng Remotion…")
    sec = render(p, out, a.layer, a.preview)
    info(f"Xong trong {sec:.0f}s → {out.relative_to(p.dir)}")
    if a.layer == "full":
        import tracker
        meta = p.meta
        tl = p.read_json("work/timeline.json")
        if a.preview:
            meta["ban_xem_thu"] = meta.get("ban_xem_thu", 0) + 1
            p.write_json("project.json", meta)
            tracker.step(p, "Xem thử", f"Bản xem thử {fmt_time(tl['duration'])}: {len(tl.get('broll', []))} B-roll, "
                         f"{len(tl.get('graphics', []))} đồ hoạ — chờ QA + duyệt", phien_ban=f"v{meta['ban_xem_thu']}",
                         trang_thai="Chờ duyệt", dang_lam="QA")
        else:
            v = (meta.get("duyet") or {}).get("ban") or (f"v{meta['ban_xem_thu']}" if meta.get("ban_xem_thu") else "")
            tracker.step(p, "Xuất", f"final.mp4 1080×1920 · {fmt_time(tl['duration'])}", phien_ban=v, dang_lam="Xuất")


if __name__ == "__main__":
    main()
