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


def find_style_file(sid, brand=None):
    """Phong cách có sẵn (engine/styles) trước, rồi phong cách học được của brand (brand-kit/<b>/styles/<id>.json)."""
    if not sid:
        return None
    f = STYLES_DIR / f"{sid}.json"
    if f.exists():
        return f
    from common import find_studio
    st = find_studio()
    if not st:
        return None
    kits = [st / "brand-kit" / brand] if brand else sorted((st / "brand-kit").glob("*"))
    for k in kits:
        f = k / "styles" / f"{sid}.json"
        if f.exists():
            return f
    return None


def load_style(sid, brand=None):
    f = find_style_file(sid, brand)
    return json.loads(f.read_text(encoding="utf-8")) if f else None


def all_styles(brand=None):
    """[(style, nguồn)] — nguồn = "co-san" hoặc tên brand."""
    out = [(json.loads(f.read_text(encoding="utf-8")), "co-san") for f in sorted(STYLES_DIR.glob("*.json"))]
    from common import find_studio
    st = find_studio()
    if st:
        for k in sorted((st / "brand-kit").glob("*")):
            if brand and k.name != brand:
                continue
            for f in sorted((k / "styles").glob("*.json")) if (k / "styles").exists() else []:
                try:
                    out.append((json.loads(f.read_text(encoding="utf-8")), k.name))
                except json.JSONDecodeError:
                    pass
    return out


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
    if st.get("audio"):  # phong cách học được: âm lượng nhạc so với brand
        tl["audio"] = {**(tl.get("audio") or {}), **st["audio"]}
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
        for st, src in all_styles():
            print(f"  {st['id']:<20} {src:<8} {st['ten']} — {st.get('mo_ta', '')}" + ("  (nháp)" if st.get("can_dien") else ""))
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
        if st.get("can_dien"):
            die(f"Phong cách '{st['id']}' còn là bản nháp (chưa điền {', '.join(st['can_dien'])}). "
                f"Điền xong chạy va style-hoc kiem {st['id']}.")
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
        g, c = st.get("gioi_han") or {}, st.get("cut") or {}
        dh = f"~{st['do_hoa_moi_phut']}/phút" if st.get("do_hoa_moi_phut") is not None else f"≤ {g.get('do_hoa')}"
        info(f"✅ {p.name}: phong cách {st['ten']}.\n"
             + (f"   Cắt vấp: giữ lặng ≤ {c['silence_max']}s, đệm {c.get('pad')}s"
                + (", giữ từ đệm ngắn" if c.get("giu_tu_dem") else "") + ".\n" if c.get("silence_max") else "")
             + f"   Giới hạn: đồ hoạ {dh}, zoom nhấn ≤ {g.get('zoom_nhan', 3)}, chuyển cảnh {g.get('chuyen_canh', 0)}, "
             f"tiếng hiệu ứng ≤ {(st.get('sfx') or {}).get('toi_da', 2)}. va qa sẽ báo khi vượt.")
    else:
        info(f"✅ {p.name}: đã bỏ phong cách, dựng theo brand.")


if __name__ == "__main__":
    main()
