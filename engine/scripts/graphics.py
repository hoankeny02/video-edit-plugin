"""Bước 4: motion graphic. Đồ hoạ nằm trong timeline.json > graphics[], mỗi mục:

  {
    "id": 1,
    "type": "TitlePop",               tên component (xem remotion/src/graphics/catalog.json)
    "word_from": 12,                  NEO vào từ số i (xem va gfx-list) — cắt lại video vẫn đúng chỗ
    "word_to": 20,                    (tuỳ chọn) kết thúc ở cuối từ này; nếu không có thì dùng "duration"
    "at": "end",                      (tuỳ chọn, thay cho word_from) "start" = đầu video, "end" = cuối video
    "offset": 0,                      lệch so với đầu từ (giây, có thể âm)
    "duration": 2.5,                  (tuỳ chọn) mặc định theo catalog
    "props": {...},                   tham số của component
    "hideCaptions": true,             (tuỳ chọn) ẩn phụ đề khi đồ hoạ đang hiện; mặc định theo catalog
    "sfx": "whoosh.mp3",              (tuỳ chọn) tiếng hiệu ứng riêng cho mục này (file trong brand-kit/<b>/music/sfx/);
                                      null = không tiếng; bỏ trống = theo brand.json > sfx.map
    "sfx_volume": 0.3,                (tuỳ chọn) âm lượng riêng của tiếng này (0–1), thay cho sfx.volume của brand
    "mo_ta": "câu hook chữ to bay lên, nền mờ"   lời mô tả gốc của người dùng
  }

Lệnh:
  va gfx-list <ten> [--words]     danh sách câu + số i của từ để neo
  va gfx-check <ten>              kiểm tra lỗi, in bảng work/graphics.md
  va gfx-still <ten> <giây>       chụp 1 khung hình của video ở giây đó (để tự kiểm tra)
  va gfx-gallery --brand <b>        ảnh trưng bày toàn bộ component theo brand → brand-kit/<b>/graphics-gallery.png
"""
import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import shutil

from common import ENGINE, Project, die, fmt_time, info, link_or_copy, load_brand, node_env, npx, remotion_dir, run, tool

CATALOG = ENGINE / "remotion" / "src" / "graphics" / "catalog.json"


def catalog():
    return json.loads(CATALOG.read_text(encoding="utf-8"))


def resolve_graphics(tl):
    """Đổi neo (từ / đầu / cuối video) thành giây trên video đã cắt."""
    cat = catalog()
    words = {w["i"]: w for w in tl["words"]}
    dur_total = tl["duration"]
    out = []
    for g in tl.get("graphics", []):
        spec = cat.get(g.get("type"))
        if not spec:
            info(f"⚠️ Đồ hoạ #{g.get('id')}: không có loại '{g.get('type')}' — bỏ qua.")
            continue
        d = g.get("duration") or spec["duration"]
        if g.get("type") == "ProgressBar":
            start, end = 0.0, dur_total
        elif g.get("at") == "start":
            start = g.get("offset", 0)
            end = start + d
        elif g.get("at") == "end":
            end = dur_total
            start = max(0, end - d)
        else:
            a = words.get(g.get("word_from"))
            if not a:
                info(f"⚠️ Đồ hoạ #{g.get('id')} ({g['type']}): từ neo {g.get('word_from')} đã bị cắt — bỏ qua.")
                continue
            start = max(0, a["start"] + g.get("offset", 0))
            z = words.get(g.get("word_to"))
            end = z["end"] + 0.15 if z else start + d
        end = min(end, dur_total)
        if end - start < 0.2:
            continue
        hide = g.get("hideCaptions", spec.get("hideCaptions", False))
        item = {"id": g.get("id", len(out) + 1), "type": g["type"], "start": round(start, 3),
                "end": round(end, 3), "props": g.get("props", {}), "hideCaptions": hide}
        for k in ("sfx", "sfx_volume"):
            if k in g:
                item[k] = g[k]
        out.append(item)
    return out


SFX_DIR = "music/sfx"


def sfx_config(tl, brand):
    """Cấu hình SFX đang dùng: timeline.json > sfx (ghi đè cho 1 video) hoặc brand.json > sfx. None = tắt tự động."""
    cfg = tl["sfx"] if "sfx" in tl else brand.get("sfx")
    return cfg if cfg and cfg.get("enabled", True) else None


def sfx_rel(name):
    """Tên file SFX → đường dẫn trong thư mục brand. "pop.mp3" → music/sfx/pop.mp3; có "/" thì giữ nguyên."""
    return name if "/" in name else f"{SFX_DIR}/{name}"


def resolve_sfx(graphics, tl, brand):
    """Tiếng hiệu ứng cho từng đồ hoạ đã resolve → (events, missing).

    Ưu tiên: graphics[].sfx (null = tắt riêng mục đó) > brand/timeline sfx.map[type]. Một mục ghi rõ file vẫn kêu
    khi brand tắt SFX tự động. Thiếu file → bỏ tiếng đó, trả về trong missing để cảnh báo.
    """
    cfg = sfx_config(tl, brand) or {}
    smap, vol = cfg.get("map") or {}, cfg.get("volume", 0.5)
    duck = cfg.get("duck", 0.6)
    bdir = Path(brand["_dir"])
    events, missing, durs = [], [], {}
    for g in graphics:
        name = g["sfx"] if "sfx" in g else smap.get(g["type"])
        if not name:
            continue
        rel = sfx_rel(name)
        src = bdir / rel
        if not src.exists():
            missing.append((g, rel))
            continue
        if rel not in durs:
            from common import probe
            try:
                durs[rel] = probe(src)["duration"]
            except Exception:
                durs[rel] = 0.6
        events.append({"id": g["id"], "type": g["type"], "file": f"brand/{rel}", "start": g["start"],
                       "volume": g.get("sfx_volume", vol), "dur": round(min(max(durs[rel], 0.2), 2.0), 3),
                       "duck": duck})
    return events, missing


def validate(tl):
    cat, errors = catalog(), []
    ids = set()
    for k, g in enumerate(tl.get("graphics", []), 1):
        tag = f"#{g.get('id', k)} {g.get('type')}"
        if g.get("id") in ids:
            errors.append(f"{tag}: trùng id")
        ids.add(g.get("id"))
        spec = cat.get(g.get("type"))
        if not spec:
            errors.append(f"{tag}: loại không tồn tại. Có: {', '.join(cat)}")
            continue
        if g["type"] != "ProgressBar" and "word_from" not in g and g.get("at") not in ("start", "end"):
            errors.append(f"{tag}: thiếu word_from hoặc at")
        props = g.get("props", {})
        for name, ps in spec["props"].items():
            if ps.get("required") and name not in props:
                errors.append(f"{tag}: thiếu props.{name}")
            if name in props and ps["type"] == "enum" and props[name] not in ps["values"]:
                errors.append(f"{tag}: props.{name} phải là một trong {ps['values']}")
            if name in props and ps["type"] == "number" and not isinstance(props[name], (int, float)):
                errors.append(f"{tag}: props.{name} phải là số")
            if name in props and ps["type"] == "string[]" and not isinstance(props[name], list):
                errors.append(f"{tag}: props.{name} phải là danh sách")
        if "sfx" in g and g["sfx"] is not None and not isinstance(g["sfx"], str):
            errors.append(f"{tag}: sfx phải là tên file (vd \"pop.mp3\") hoặc null")
        if "sfx_volume" in g and not isinstance(g["sfx_volume"], (int, float)):
            errors.append(f"{tag}: sfx_volume phải là số 0–1")
        for name in props:
            if name not in spec["props"] and not name.startswith("_"):  # _scale/_rot/_color… = biến đổi chung của editor
                errors.append(f"{tag}: props.{name} không có trong catalog (sẽ bị bỏ qua)")
    return errors


def sentences(tl):
    from broll import sentences as s
    return s(tl)


def cmd_list(p, show_words):
    tl = p.read_json("work/timeline.json")
    for s in sentences(tl):
        print(f"Câu {s['id']:>2} [{fmt_time(s['start'])}] từ {s['word_from']}–{s['word_to']}: {s['text']}")
        if show_words:
            print("      " + "  ".join(f"{w['i']}:{w['w']}" for w in tl["words"]
                                      if s["word_from"] <= w["i"] <= s["word_to"]))


def cmd_check(p):
    tl = p.read_json("work/timeline.json")
    errors = validate(tl)
    res = resolve_graphics(tl)
    cat = catalog()
    import render
    from fx_assets import resolve_assets
    _, _, fx_err = resolve_assets([dict(g) for g in res], p.brand)
    errors += [f"#{g['id']} {g['type']}: {msg}" for g, msg in fx_err]
    for g in res:
        for b in render.resolve_broll(tl):
            video_fx = g["type"] == "ZoomPunch" or cat.get(g["type"], {}).get("layer") == "video"
            if video_fx and b["mode"] == "full" and g["start"] < b["end"] and b["start"] < g["end"]:
                errors.append(f"#{g['id']} {g['type']} (lớp video) bị B-roll câu {b['sentence']} che — sẽ không thấy hiệu ứng")
            if g["hideCaptions"] and g["start"] < b["end"] and b["start"] < g["end"]:
                errors.append(f"#{g['id']} {g['type']} đè lên B-roll câu {b['sentence']} ({b['file'].split('/')[-1]})"
                              " — cân nhắc dời đồ hoạ hoặc bỏ B-roll đó")
    brand = p.brand
    sfx_events, sfx_missing = resolve_sfx(res, tl, brand)
    for g, rel in sfx_missing:
        errors.append(f"#{g['id']} {g['type']}: thiếu file tiếng {rel} trong brand-kit/{brand['_id']}/ — tiếng này sẽ bị bỏ"
                      " (lấy về: va drive import sfx <thư-mục> --brand " + brand["_id"] + ")")
    cfg = sfx_config(tl, brand)
    if cfg:
        bdir = Path(brand["_dir"])
        for t, name in (cfg.get("map") or {}).items():
            if name and not (bdir / sfx_rel(name)).exists() and not any(r == sfx_rel(name) for _, r in sfx_missing):
                errors.append(f"brand.json > sfx.map.{t}: thiếu file {sfx_rel(name)} (chưa dùng trong video này)")
    for e in errors:
        info(f"⚠️ {e}")
    raw = {g.get("id"): g for g in tl.get("graphics", [])}
    sfx_of = {e["id"]: e["file"].rsplit("/", 1)[-1] for e in sfx_events}
    md = [f"# Đồ hoạ — {p.name}", "", "| # | Loại | Từ | Đến | Nội dung | Tiếng | Mô tả của bạn |",
          "|---|---|---|---|---|---|---|"]
    for g in res:
        pr = g["props"]
        content = pr.get("text") or pr.get("headline") or pr.get("name") or pr.get("quote") or pr.get("title") or \
            (f"{pr.get('from', 0)}→{pr.get('to')}{pr.get('suffix', '')}" if g["type"] == "CounterNumber" else "")
        md.append(f"| {g['id']} | {g['type']} | {fmt_time(g['start'])} | {fmt_time(g['end'])} | "
                  f"{str(content).replace(chr(10), ' ')} | {sfx_of.get(g['id'], '—')} | {raw.get(g['id'], {}).get('mo_ta', '')} |")
    (p.work / "graphics.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print("\n".join(md))
    hard = [e for e in errors if "đè lên" not in e and "che" not in e and "thiếu file" not in e]
    if not hard:
        import tracker
        kinds = sorted({g["type"] for g in res})
        tracker.step(p, "Motion", f"{len(res)} đồ hoạ ({', '.join(kinds)})" + (f", {len(sfx_events)} tiếng hiệu ứng" if sfx_events else "")
                     + (f"; {len(errors)} cảnh báo" if errors else ""),
                     trang_thai="Đang dựng", dang_lam="Motion")
    if hard:
        sys.exit(1)


def remotion_still(comp, props_file, out, frame, scale, public=None):
    cmd = [npx(), "remotion", "still", "src/index.ts", comp, str(out), "--props", str(props_file),
           "--frame", str(frame), "--scale", str(scale), "--log", "error"]
    if public:
        cmd += ["--public-dir", str(public)]
    r = subprocess.run(cmd, cwd=remotion_dir(), env=node_env())
    if r.returncode != 0:
        die("Remotion chụp khung hình lỗi.")


def cmd_still(p, t):
    import render
    pub, props = render.prepare(p)
    tl = json.loads(Path(props).read_text(encoding="utf-8"))["timeline"]
    out = p.work / f"still-{t:.1f}s.png"
    remotion_still("Main", props, out, min(int(t * tl["fps"]), int(tl["duration"] * tl["fps"]) - 1), 0.5, pub)
    info(f"Đã chụp → {out}")


def cmd_gallery(brand_name):
    import render
    brand = load_brand(brand_name)
    rbrand, files = render.brand_for_render(brand)
    pub = Path(tempfile.mkdtemp())
    for f in files:
        link_or_copy(Path(brand["_dir"]) / f, pub / "brand" / f)
    from fx_assets import resolve_assets
    frames = {"Flash": 20, "ProgressBar": 45, "WhipPan": 38, "GlitchCut": 30, "LightLeak": 34, "IrisWipe": 62,
              "PixelDissolve": 40, "FilmBurn": 45, "LineCallout": 58,
              "PolyBurst": 30, "EyeBlink": 42, "FilmRoll": 30, "HandSlide": 35, "SwirlSpin": 36, "SlashWipe": 30}
    out_dir = Path(brand["_dir"]) / "graphics-gallery"
    out_dir.mkdir(exist_ok=True)
    shots = []
    with tempfile.TemporaryDirectory() as tmp:
        for name, spec in catalog().items():
            props = dict(spec["vi_du_props"])
            fx, fx_files, fx_err = resolve_assets([{"id": 1, "type": name, "props": props}], brand)
            if fx_err:
                info(f"Bỏ {name}: {fx_err[0][1]}")
                continue
            for f in fx_files:
                link_or_copy(Path(brand["_dir"]) / f, pub / "brand" / f)
            props = fx[0]["props"]
            pf = Path(tmp) / f"{name}.json"
            pf.write_text(json.dumps({"type": name, "props": props, "brand": rbrand}, ensure_ascii=False),
                          encoding="utf-8")
            png = out_dir / f"{name}.png"
            info(f"Chụp {name}…")
            remotion_still("Gallery", pf, png, frames.get(name, 50), 0.3, pub)
            shots.append(png)
    shutil.rmtree(pub, ignore_errors=True)
    grid = Path(brand["_dir"]) / "graphics-gallery.png"
    inputs = sum((["-i", str(s)] for s in shots), [])
    n = len(shots)
    layout = "|".join(f"{'+'.join(['w0'] * (k % 6)) or '0'}_{'+'.join(['h0'] * (k // 6)) or '0'}" for k in range(n))
    run([tool("ffmpeg"), "-y", *inputs, "-filter_complex", f"xstack=inputs={n}:layout={layout}:fill=black", str(grid)])
    info(f"Ảnh trưng bày → {grid}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("action", choices=["list", "check", "still", "gallery"])
    ap.add_argument("project", nargs="?")
    ap.add_argument("time", nargs="?", type=float)
    ap.add_argument("--words", action="store_true")
    ap.add_argument("--brand")
    a = ap.parse_args()
    if a.action == "gallery":
        if not a.brand and not a.project:
            die("Cần --brand <ten-brand>")
        return cmd_gallery(a.brand or Project(a.project).brand_name)
    p = Project(a.project)
    {"list": lambda: cmd_list(p, a.words), "check": lambda: cmd_check(p),
     "still": lambda: cmd_still(p, a.time or 0)}[a.action]()


if __name__ == "__main__":
    main()
