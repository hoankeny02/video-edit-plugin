"""Phong cách dựng cả video (preset) — hiện có: chan-that (ít dấu hiệu AI).

  va style list                    # các phong cách có sẵn
  va style <ten> chan-that         # ghi phong cách vào project.json + áp vào work/timeline.json (nếu đã có)
  va style <ten> chan-that --nhac  # giữ nhạc nền của brand (mặc định chan-that tắt nhạc)
  va style <ten> --bo              # bỏ phong cách, trả về theo brand

Phong cách KHÔNG sửa brand.json — chỉ ghi đè riêng video này trong timeline (captions.override, zoom, sfx, music).
Thiết lập người dùng đã chỉnh trong editor (captions.override có sẵn) được giữ, preset chỉ điền phần còn thiếu.
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import Project, die, info  # noqa: E402

STYLES_DIR = Path(__file__).resolve().parent.parent / "styles"


def load_style(sid):
    if not sid:
        return None
    f = STYLES_DIR / f"{sid}.json"
    if not f.exists():
        return None
    return json.loads(f.read_text(encoding="utf-8"))


def project_style(p):
    """Phong cách của dự án (project.json > style_preset), None nếu không có."""
    return load_style((p.meta or {}).get("style_preset"))


def cut_overrides(st):
    """Thông số cắt theo phong cách → ghi đè config.json > cut."""
    c = (st or {}).get("cut") or {}
    out = {k: c[k] for k in ("silence_max", "pad") if k in c}
    if c.get("giu_tu_dem"):
        out["fillers"] = ["ờm", "ừm", "ưm", "hừm", "hmm", "ừmm", "uh", "um"]  # chỉ cắt tiếng ậm ừ kéo dài, giữ "ờ", "à", "thì"
    return out


def apply_to_timeline(tl, st, brand, keep_music=False):
    cap = tl.setdefault("captions", {})
    cap["override"] = {**st.get("captions_override", {}), **(cap.get("override") or {})}
    tl["zoom"] = dict(st.get("zoom") or {})
    s = st.get("sfx") or {}
    base = brand.get("sfx") or {}
    cam = set(base.get("cam") or [])
    tl["sfx"] = {**base, "enabled": True, "map": {k: v for k, v in (s.get("map") or {}).items() if v not in cam},
                 "volume": min(base.get("volume", 0.5), s.get("volume", 0.35))}
    if not keep_music and "music" in st:
        tl["music"] = st["music"]
    elif keep_music and tl.get("music") is None:
        tl.pop("music", None)
    tl["style_preset"] = st["id"]
    return tl


def remove_from_timeline(tl):
    for k in ("zoom", "sfx", "style_preset"):
        tl.pop(k, None)
    if tl.get("music") is None:  # nhạc do phong cách tắt → trả về nhạc brand; nhạc người dùng tự chọn thì giữ
        tl.pop("music", None)
    return tl


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project", nargs="?")
    ap.add_argument("style", nargs="?")
    ap.add_argument("--nhac", action="store_true", help="giữ nhạc nền brand")
    ap.add_argument("--bo", action="store_true", help="bỏ phong cách")
    a = ap.parse_args()
    if a.project in (None, "list"):
        for f in sorted(STYLES_DIR.glob("*.json")):
            st = json.loads(f.read_text(encoding="utf-8"))
            print(f"  {st['id']:<12} {st['ten']} — {st['mo_ta']}")
        return
    p = Project(a.project)
    meta = p.meta
    if a.bo:
        meta.pop("style_preset", None)
        st = None
    else:
        st = load_style(a.style or meta.get("style_preset"))
        if not st:
            die(f"Không có phong cách '{a.style}'. Xem: va style list")
        meta["style_preset"] = st["id"]
    p.write_json("project.json", meta)
    tf = p.work / "timeline.json"
    if tf.exists():
        from timeline_v2 import save
        tl = json.loads(tf.read_text(encoding="utf-8"))
        tl = apply_to_timeline(tl, st, p.brand, a.nhac) if st else remove_from_timeline(tl)
        save(p.work, tl)
        info("✅ Đã áp vào timeline (phụ đề, zoom, tiếng hiệu ứng, nhạc) — dựng lại để xem.")
    if st:
        g = st["gioi_han"]
        info(f"✅ {p.name}: phong cách {st['ten']}.\n"
             f"   Cắt vấp: giữ lặng ≤ {st['cut']['silence_max']}s, đệm {st['cut']['pad']}s, giữ từ đệm ngắn.\n"
             f"   Giới hạn: đồ hoạ ≤ {g['do_hoa']}, zoom nhấn ≤ {g['zoom_nhan']}, chuyển cảnh {g['chuyen_canh']}, "
             f"tiếng pop ≤ {st['sfx']['toi_da']}. va qa sẽ báo khi vượt.")
    else:
        info(f"✅ {p.name}: đã bỏ phong cách, dựng theo brand.")


if __name__ == "__main__":
    main()
