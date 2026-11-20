"""Bước 1c: áp dụng cut-plan.json (các đoạn có "apply": true) → cập nhật work/timeline.json.

timeline.json là NGUỒN SỰ THẬT DUY NHẤT. Bước này chỉ ghi lại phần "clips" và "words";
các phần khác (phụ đề, B-roll, đồ hoạ, nhạc) được giữ nguyên. B-roll/đồ hoạ neo theo thời gian
GỐC (src_*) nên đổi cắt xong vẫn tự khớp lại khi dựng.
"""
import argparse

from common import Project, fmt_time, info, load_config, probe


def rate_at(plan, a, b):
    """Tốc độ của đoạn gốc [a, b]: plan.speeds [{start, end, rate}] (theo giây gốc, chọn theo điểm giữa) > plan.speed (cả video) > 1."""
    mid = (a + b) / 2
    for sp in plan.get("speeds") or []:
        if sp["start"] - 1e-3 <= mid <= sp["end"] + 1e-3:
            return float(sp["rate"])
    return float(plan.get("speed") or 1)


def build(p, plan):
    dur = plan["duration"]
    cuts = sorted([c for c in plan["cuts"] if c.get("apply", True)], key=lambda c: c["start"])
    clips, t, at = [], 0.0, 0.0
    for seg in plan.get("truoc") or []:  # đoạn đưa lên đầu video (biến thể hook — va hook); chỗ cũ đã nằm trong cuts
        rate = rate_at(plan, seg["start"], seg["end"])
        clip = {"id": len(clips) + 1, "in": round(seg["start"], 3), "out": round(seg["end"], 3), "at": round(at, 3), "hook": True}
        if abs(rate - 1) > 1e-3:
            clip["rate"] = rate
        clips.append(clip)
        at += (seg["end"] - seg["start"]) / rate
    for c in cuts + [{"start": dur, "end": dur}]:
        if c["start"] - t > 0.04:
            rate = rate_at(plan, t, c["start"])
            clip = {"id": len(clips) + 1, "in": round(t, 3), "out": round(c["start"], 3), "at": round(at, 3)}
            if abs(rate - 1) > 1e-3:
                clip["rate"] = rate  # tốc độ phát (1.2 = nhanh 20%) — đoạn trên video cuối dài (out − in) / rate
            mid = (t + c["start"]) / 2
            for z in plan.get("zooms") or []:  # khung hình riêng đoạn (editor): {start, end, scale, x, y, mode}
                if z["start"] - 1e-3 <= mid <= z["end"] + 1e-3:
                    clip["zoom"] = {k: z[k] for k in ("scale", "x", "y", "mode") if k in z}
            clips.append(clip)
            at += (c["start"] - t) / rate
        t = max(t, c["end"])
    return clips, round(at, 3)


def src_to_out(clips, t):
    for c in clips:
        if c["in"] - 1e-3 <= t <= c["out"] + 1e-3:
            return round(c["at"] + (t - c["in"]) / c.get("rate", 1), 3)
    return None


def recompute(p, tl, plan, tr=None):
    """Áp cut-plan lên timeline (đổi clips, words, duration; giữ mọi phần khác). Trả về tl đã sửa (không ghi file)."""
    tr = tr or p.read_json("work/transcript.json")
    clips, total = build(p, plan)
    # Lấy mọi từ có điểm giữa nằm trong đoạn được giữ (kể cả đoạn người dùng vừa bảo "giữ lại")
    words = []
    for s in tr["segments"]:
        for w in s["words"]:
            mid = src_to_out(clips, (w["start"] + w["end"]) / 2)
            if mid is None:
                continue
            st = src_to_out(clips, w["start"]) or mid
            en = src_to_out(clips, w["end"]) or mid
            words.append({"i": w["i"], "w": w["w"], "src_start": w["start"], "src_end": w["end"],
                          "start": st, "end": en})
    words.sort(key=lambda w: w["start"])  # có đoạn đưa lên đầu (va hook) → thứ tự lời theo video cuối

    r = load_config()["render"]
    src = probe(p.raw)
    source = {"file": f"input/{p.raw.name}", "duration": src["duration"], "width": src["width"], "height": src["height"]}
    tl.update({
        "version": tl.get("version", 1),
        "project": p.name,
        "fps": r["fps"], "width": r["final"][0], "height": r["final"][1],
        "source": source,
        "duration": total,
        "clips": clips,
        "words": words,
    })
    if tl["version"] >= 2:
        # bản 2: đoạn cắt từ video chính ghi src="main"; giữ các nguồn khác người dùng đã thêm
        tl.setdefault("sources", {})["main"] = source
        for c in clips:
            c["src"] = "main"
    for k, v in {"captions": {}, "broll": [], "graphics": [], "music": None}.items():
        tl.setdefault(k, v)
    return tl


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    a = ap.parse_args()
    p = Project(a.project)
    plan = p.read_json("work/cut-plan.json")
    tl = recompute(p, p.read_json("work/timeline.json", default={}), plan)
    from styles import project_style, apply_to_timeline
    st = project_style(p)
    if st and tl.get("style_preset") != st["id"]:  # lần đầu có timeline: áp phong cách của dự án (va new --style / va style)
        apply_to_timeline(tl, st, p.brand)
    p.write_json("work/timeline.json", tl)
    info(f"timeline.json: {len(tl['clips'])} đoạn giữ, tổng {fmt_time(tl['duration'])}, {len(tl['words'])} từ.")


if __name__ == "__main__":
    main()
