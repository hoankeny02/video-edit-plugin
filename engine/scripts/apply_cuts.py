"""Bước 1c: áp dụng cut-plan.json (các đoạn có "apply": true) → cập nhật work/timeline.json.

timeline.json là NGUỒN SỰ THẬT DUY NHẤT. Bước này chỉ ghi lại phần "clips" và "words";
các phần khác (phụ đề, B-roll, đồ hoạ, nhạc) được giữ nguyên. B-roll/đồ hoạ neo theo thời gian
GỐC (src_*) nên đổi cắt xong vẫn tự khớp lại khi dựng.
"""
import argparse

from common import Project, fmt_time, info, load_config, probe


def build(p, plan):
    dur = plan["duration"]
    cuts = sorted([c for c in plan["cuts"] if c.get("apply", True)], key=lambda c: c["start"])
    clips, t, at = [], 0.0, 0.0
    for c in cuts + [{"start": dur, "end": dur}]:
        if c["start"] - t > 0.04:
            clips.append({"id": len(clips) + 1, "in": round(t, 3), "out": round(c["start"], 3), "at": round(at, 3)})
            at += c["start"] - t
        t = max(t, c["end"])
    return clips, round(at, 3)


def src_to_out(clips, t):
    for c in clips:
        if c["in"] - 1e-3 <= t <= c["out"] + 1e-3:
            return round(c["at"] + t - c["in"], 3)
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    a = ap.parse_args()
    p = Project(a.project)
    plan = p.read_json("work/cut-plan.json")
    tr = p.read_json("work/transcript.json")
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

    r = load_config()["render"]
    src = probe(p.raw)
    tl = p.read_json("work/timeline.json", default={})
    tl.update({
        "version": 1,
        "project": p.name,
        "fps": r["fps"], "width": r["final"][0], "height": r["final"][1],
        "source": {"file": f"input/{p.raw.name}", "duration": src["duration"],
                   "width": src["width"], "height": src["height"]},
        "duration": total,
        "clips": clips,
        "words": words,
    })
    for k, v in {"captions": {}, "broll": [], "graphics": [], "music": None}.items():
        tl.setdefault(k, v)
    p.write_json("work/timeline.json", tl)
    info(f"timeline.json: {len(clips)} đoạn giữ, tổng {fmt_time(total)}, {len(words)} từ.")


if __name__ == "__main__":
    main()
