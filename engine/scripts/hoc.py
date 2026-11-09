"""Hồ sơ kênh tự học — so bản AI dựng với bản người dùng đã sửa, rút ra gu của brand.

  va hoc <ten>            học từ 1 dự án (chạy sau khi người dùng chỉnh xong / bàn giao)
  va hoc --xem [--brand]  xem hồ sơ kênh hiện tại
  va hoc --quen <khoa>    bỏ 1 điều đã học (vd avoid_types:Flash)

Bản AI: work/ai-baseline.json (tự lưu khi tự lái / gợi ý đồ hoạ), thiếu thì work/timeline.v1.json hoặc bản lịch sử cũ nhất.
Tín hiệu mỗi dự án: loại đồ hoạ bị xoá / được thêm, tỉ lệ cỡ chữ, vị trí dọc, kiểu + vị trí phụ đề, âm lượng nhạc,
có bỏ nhạc không, tốc độ, màu. Chỉ thành "điều đã học" khi ≥ 2 dự án cùng xu hướng (MIN_PROJECTS).
Lưu: brand-kit/<brand>/ho-so-kenh.json (+ ho-so-kenh.md để Claude đọc trước khi dựng).
Dùng ở: va gfx-suggest (bỏ loại hay xoá, nhân cỡ, mật độ), va autopilot (phụ đề, tốc độ, màu, nhạc).
"""
import argparse
import json
import time
from pathlib import Path

from common import Project, brand_dir, die, info

MIN_PROJECTS = 2
FILE = "ho-so-kenh.json"


def profile_path(brand):
    d = Path(brand["_dir"]) if isinstance(brand, dict) else brand_dir(brand)
    return d / FILE


def load(brand):
    f = profile_path(brand)
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {"projects": {}, "derived": {}, "forgotten": []}


def load_derived(brand):
    try:
        return load(brand).get("derived", {})
    except Exception:  # noqa: BLE001
        return {}


def snapshot_ai(p, tl):
    """Ghi lại bản AI vừa dựng — mốc để sau này so với bản người dùng sửa."""
    p.write_json("work/ai-baseline.json", tl)


def baseline(p):
    for rel in ("work/ai-baseline.json", "work/timeline.v1.json"):
        f = p.dir / rel
        if f.exists():
            return json.loads(f.read_text(encoding="utf-8"))
    h = sorted((p.work / "history").glob("[0-9]*.json")) if (p.work / "history").exists() else []
    return json.loads(h[0].read_text(encoding="utf-8")) if h else None


def signals(ai, now):
    """So 2 bản timeline → tín hiệu gu của dự án này."""
    sig = {"removed": {}, "added": {}, "size": {}, "y": {}}
    ai_g = {g.get("id"): g for g in ai.get("graphics", [])}
    now_g = {g.get("id"): g for g in now.get("graphics", [])}
    for gid, g in ai_g.items():
        if g.get("by", "ai") == "ai" and gid not in now_g:
            sig["removed"][g["type"]] = sig["removed"].get(g["type"], 0) + 1
    for gid, g in now_g.items():
        if gid not in ai_g and g.get("by") == "tay":
            sig["added"][g["type"]] = sig["added"].get(g["type"], 0) + 1
        o = ai_g.get(gid)
        if o and o.get("type") == g.get("type"):
            po, pn = o.get("props", {}), g.get("props", {})
            if isinstance(po.get("size"), (int, float)) and isinstance(pn.get("size"), (int, float)) and po["size"]:
                sig["size"].setdefault(g["type"], []).append(round(pn["size"] / po["size"], 3))
            if isinstance(po.get("y"), (int, float)) and isinstance(pn.get("y"), (int, float)) and abs(pn["y"] - po["y"]) > 0.02:
                sig["y"].setdefault(g["type"], []).append(round(pn["y"], 3))
    co = (now.get("captions") or {}).get("override") or {}
    if co:
        sig["captions"] = {k: co[k] for k in ("style", "y", "fontSize", "uppercase", "highlightColor", "animation") if k in co}
    if now.get("music") is None and ai.get("music") is not None:
        sig["music_off"] = True
    am = (now.get("audio") or {}).get("music")
    if am is not None and abs(am - 1) > 0.05:
        sig["music_vol"] = am
    sp = (now.get("editor") or {}).get("speed")
    if sp and abs(sp - 1) > 0.01:
        sig["speed"] = sp
    if now.get("color"):
        sig["color"] = now["color"]
    na, nn = len(ai.get("graphics", [])), len(now.get("graphics", []))
    if na:
        sig["density"] = round(nn / na, 2)
    return sig


def derive(projects, forgotten=()):
    """Gom tín hiệu nhiều dự án → điều đã học (chỉ khi ≥ MIN_PROJECTS dự án cùng xu hướng)."""
    P = list(projects.values())
    d = {}
    types = {t for s in P for t in list(s.get("removed", {})) + list(s.get("added", {}))}
    avoid, prefer = [], []
    for t in types:
        rem = sum(1 for s in P if s.get("removed", {}).get(t))
        add = sum(1 for s in P if s.get("added", {}).get(t))
        if rem >= MIN_PROJECTS and add == 0:
            avoid.append(t)
        if add >= MIN_PROJECTS and rem == 0:
            prefer.append(t)
    if avoid:
        d["avoid_types"] = sorted(avoid)
    if prefer:
        d["prefer_types"] = sorted(prefer)
    size = {}
    for t in {t for s in P for t in s.get("size", {})}:
        per = [sum(s["size"][t]) / len(s["size"][t]) for s in P if s.get("size", {}).get(t)]
        if len(per) >= MIN_PROJECTS and (all(x > 1.08 for x in per) or all(x < 0.92 for x in per)):
            size[t] = round(sum(per) / len(per), 2)
    if size:
        d["size_factor"] = size
    caps = {}
    for k in ("style", "y", "fontSize", "uppercase", "highlightColor", "animation"):
        vals = [s["captions"][k] for s in P if k in s.get("captions", {})]
        if len(vals) >= MIN_PROJECTS and len({json.dumps(v) for v in vals[-MIN_PROJECTS:]}) == 1:
            caps[k] = vals[-1]
    if caps:
        d["captions"] = caps
    if sum(1 for s in P if s.get("music_off")) >= MIN_PROJECTS:
        d["music_off"] = True
    mv = [s["music_vol"] for s in P if "music_vol" in s]
    if len(mv) >= MIN_PROJECTS and (all(v < 0.95 for v in mv) or all(v > 1.05 for v in mv)):
        d["music_vol"] = round(sum(mv) / len(mv), 2)
    sp = [s["speed"] for s in P if "speed" in s]
    if len(sp) >= MIN_PROJECTS:
        d["speed"] = round(sum(sp[-MIN_PROJECTS:]) / MIN_PROJECTS, 2)
    col = [s["color"] for s in P if s.get("color")]
    if len(col) >= MIN_PROJECTS and json.dumps(col[-1], sort_keys=True) == json.dumps(col[-2], sort_keys=True):
        d["color"] = col[-1]
    den = [s["density"] for s in P if "density" in s]
    if len(den) >= MIN_PROJECTS and (all(x < 0.85 for x in den) or all(x > 1.15 for x in den)):
        d["density_factor"] = round(min(1.6, max(0.4, sum(den) / len(den))), 2)
    for k in forgotten:  # người dùng bảo quên
        key, _, val = k.partition(":")
        if val and isinstance(d.get(key), list):
            d[key] = [x for x in d[key] if x != val] or None
        elif val and isinstance(d.get(key), dict):
            d[key].pop(val, None)
        else:
            d.pop(key, None)
    return {k: v for k, v in d.items() if v not in (None, [], {})}


VI = {"avoid_types": "Hay xoá — không tự thêm nữa", "prefer_types": "Hay tự thêm — ưu tiên gợi ý", "size_factor": "Cỡ chữ theo gu (nhân)",
      "captions": "Phụ đề", "music_off": "Thường bỏ nhạc nền", "music_vol": "Âm lượng nhạc (nhân)", "speed": "Tốc độ cả video",
      "color": "Màu da / ánh sáng", "density_factor": "Mật độ đồ hoạ (nhân)"}


def write_md(brand, prof):
    from labels_vi import type_vi
    lines = [f"# Hồ sơ kênh — {brand.get('name', '')}", "", f"Học từ {len(prof['projects'])} dự án · cập nhật {prof.get('updated', '')}.",
             f"Chỉ ghi khi ≥ {MIN_PROJECTS} dự án cùng xu hướng. Claude: đọc trước khi dựng và làm theo.", ""]
    for k, v in prof["derived"].items():
        if isinstance(v, list):
            v = ", ".join(type_vi(x) for x in v)
        elif isinstance(v, dict):
            v = ", ".join(f"{type_vi(a)}: {b}" for a, b in v.items())
        lines.append(f"- **{VI.get(k, k)}:** {v}")
    if not prof["derived"]:
        lines.append("_Chưa đủ dữ liệu — cần thêm dự án đã chỉnh tay._")
    profile_path(brand).with_suffix(".md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def learn(p):
    ai = baseline(p)
    if not ai:
        die("Không có bản AI để so (work/ai-baseline.json / timeline.v1.json).")
    now = p.read_json("work/timeline.json")
    brand = p.brand
    prof = load(brand)
    prof["projects"][p.name] = {**signals(ai, now), "at": time.strftime("%Y-%m-%d")}
    prof["derived"] = derive(prof["projects"], prof.get("forgotten", []))
    prof["updated"] = time.strftime("%Y-%m-%d %H:%M")
    profile_path(brand).write_text(json.dumps(prof, ensure_ascii=False, indent=1), encoding="utf-8")
    write_md(brand, prof)
    return prof


def apply_profile(tl, brand):
    """Áp điều đã học lên timeline mới dựng (phụ đề, tốc độ ghi vào editor, màu, nhạc)."""
    d = load_derived(brand)
    if d.get("captions"):
        caps = tl.setdefault("captions", {})
        caps["override"] = {**d["captions"], **(caps.get("override") or {})}
    if d.get("color") and not tl.get("color"):
        tl["color"] = d["color"]
    if d.get("music_off"):
        tl["music"] = None
    if d.get("music_vol"):
        tl.setdefault("audio", {})["music"] = d["music_vol"]
    if d.get("speed"):
        tl.setdefault("editor", {})["speed"] = d["speed"]
    return d


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project", nargs="?")
    ap.add_argument("--xem", action="store_true")
    ap.add_argument("--brand")
    ap.add_argument("--quen")
    a = ap.parse_args()
    if a.xem or a.quen:
        from common import load_brand
        brand = load_brand(a.brand or (Project(a.project).brand_name if a.project else "rbl"))
        prof = load(brand)
        if a.quen:
            prof.setdefault("forgotten", []).append(a.quen)
            prof["derived"] = derive(prof["projects"], prof["forgotten"])
            profile_path(brand).write_text(json.dumps(prof, ensure_ascii=False, indent=1), encoding="utf-8")
            write_md(brand, prof)
            info(f"Đã bỏ: {a.quen}")
        print(profile_path(brand).with_suffix(".md").read_text(encoding="utf-8") if profile_path(brand).with_suffix(".md").exists() else "Chưa có hồ sơ kênh.")
        return
    if not a.project:
        die(__doc__)
    prof = learn(Project(a.project))
    info(f"Đã học từ {a.project}. Hồ sơ kênh: {len(prof['projects'])} dự án, {len(prof['derived'])} điều đã học.")
    for k, v in prof["derived"].items():
        print(f"  - {VI.get(k, k)}: {v}")


if __name__ == "__main__":
    main()
