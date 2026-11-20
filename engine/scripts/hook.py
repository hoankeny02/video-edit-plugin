"""Biến thể hook — từ một video, làm nhiều bản mở đầu bằng những câu khác nhau (lấy từ chính lời nói) để chạy thử quảng cáo.

  va hook <ten> --de-xuat [--n 8]          chấm các câu trong video → work/hook-de-xuat.md (+ .json)
  va hook <ten> --tao 3,5,7 [--giu-cho-cu] [--render]
                                           tạo dự án <ten>-hook-1, -hook-2… mỗi bản đưa 1 câu lên đầu video
  va hook <ten> --list                     các biến thể đã tạo

Mỗi biến thể: câu được chọn phát ở giây 0, sau đó là video như cũ. Mặc định câu đó được BỎ ở chỗ cũ (không nghe 2 lần);
--giu-cho-cu thì giữ (kiểu "cold open" lặp lại). Đồ hoạ, B-roll, phụ đề, phong cách neo theo từ nên tự đi theo.
Bản gốc (mở đầu như cũ) là biến thể A — không cần tạo. Claude có thể thêm chữ tiêu đề cho câu hook trong từng dự án.
Chạy sau khi đã cắt vấp (cần work/timeline.json có words).
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys

from common import ENGINE, Project, die, fmt_time, info, projects_dir
from highlights import BACKREF, HOOKY

STRONG = re.compile(r"\b(bạn|mình|tôi|đừng|không|chưa|mất|tốn|miễn phí|nhanh|chỉ|ngay|thử|giờ|bao giờ|ai cũng|99%|100%)\b", re.I)
PAD = 0.12


def candidates(tl, n=8):
    from roles import sentences
    sents = sentences(tl)
    out = []
    k = 0
    while k < len(sents):
        s = dict(sents[k])
        # câu quá ngắn → ghép câu sau (tối đa 7 giây)
        while s["end"] - s["start"] < 2.2 and k + 1 < len(sents) and sents[k + 1]["end"] - s["start"] <= 7:
            k += 1
            s = {**s, "to": sents[k]["to"], "end": sents[k]["end"], "text": s["text"] + " " + sents[k]["text"],
                 "words": s["words"] + sents[k]["words"]}
        k += 1
        d = s["end"] - s["start"]
        if s["start"] < 2.5 or not (1.5 <= d <= 8.0):  # câu mở đầu hiện tại = biến thể A
            continue
        text = s["text"].strip()
        pts, why = 50, []
        if "?" in text or re.search(r"\b(tại sao|vì sao|làm sao|có biết|bao giờ)\b", text, re.I):
            pts += 18
            why.append("câu hỏi")
        if re.search(r"\d", text):
            pts += 12
            why.append("có con số")
        if HOOKY.search(text):
            pts += 8
            why.append("từ móc")
        if STRONG.search(text):
            pts += 5
        if BACKREF.search(text):
            pts -= 30
            why.append("nhắc câu trước — đứng đầu sẽ khó hiểu")
        if re.search(r"\b(nó|cái đó|điều đó|như vậy|ở trên)\b", text, re.I):
            pts -= 10
            why.append("có từ chỉ trỏ")
        if 2.0 <= d <= 5.0:
            pts += 8
        elif d > 6.5:
            pts -= 6
            why.append("hơi dài")
        rel = s["start"] / max(1, tl["duration"])
        if rel > 0.85:
            pts -= 6
            why.append("gần cuối (dễ là kêu gọi)")
        out.append({"from": s["from"], "to": s["to"], "start": round(s["start"], 2), "end": round(s["end"], 2),
                    "src_start": s["words"][0]["src_start"], "src_end": s["words"][-1]["src_end"],
                    "text": text, "diem": max(0, min(100, pts)), "ly_do": why})
    out.sort(key=lambda c: -c["diem"])
    for k, c in enumerate(out[:n], 1):
        c["so"] = k
    return out[:n]


def de_xuat(p, n):
    tl = p.read_json("work/timeline.json")
    if not tl.get("words"):
        die("Chưa có timeline (cần chép lời + cắt vấp trước).")
    cs = candidates(tl, n)
    first = " ".join(w["w"] for w in tl["words"] if w["start"] < 3.0)
    p.write_json("work/hook-de-xuat.json", cs)
    L = [f"# Đề xuất hook — {p.name}", "", f"**A (gốc)** — mở đầu hiện tại: “{first}…”", "",
         "| Số | Điểm | Ở giây | Dài | Câu | Ghi chú |", "|---|---|---|---|---|---|"]
    for c in cs:
        L.append(f"| {c['so']} | {c['diem']} | {fmt_time(c['start'])} | {c['end'] - c['start']:.1f}s | {c['text']} | {', '.join(c['ly_do']) or '—'} |")
    L += ["", "Claude: điểm chỉ là gợi ý — đọc từng câu, chọn 2–3 câu đứng một mình vẫn hiểu, gây tò mò, khác nhau về góc "
          "(câu hỏi / con số / nỗi đau). Tạo: `va hook " + p.name + " --tao 1,3,4`."]
    (p.work / "hook-de-xuat.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print("\n".join(L))


def clone_project(p, name):
    """Dự án mới cùng video gốc: input hard link, work chép các file cần (không chép history/render)."""
    d = projects_dir() / name
    if d.exists():
        shutil.rmtree(d)
    (d / "input").mkdir(parents=True)
    (d / "work").mkdir()
    (d / "output").mkdir()
    for f in p.input.rglob("*"):
        if f.is_file():
            dst = d / "input" / f.relative_to(p.input)
            dst.parent.mkdir(parents=True, exist_ok=True)
            try:
                os.link(f, dst)
            except OSError:
                shutil.copy2(f, dst)
    for rel in ("transcript.json", "cut-plan.json", "timeline.json", "faces.json", "broll-catalog.json", "broll-plan.json"):
        if (p.work / rel).exists():
            shutil.copy2(p.work / rel, d / "work" / rel)
    return Project(name)


def plan_from_timeline(p):
    """Kế hoạch cắt khớp ĐÚNG bản dựng hiện tại (editor có thể đã cắt lại sau cut-plan.json): phần bù các đoạn đang giữ,
    tốc độ từng đoạn → speeds. Giữ settings/word_labels của cut-plan.json nếu có."""
    tl = p.read_json("work/timeline.json")
    base = p.read_json("work/cut-plan.json", default={})
    dur = (tl.get("source") or {}).get("duration") or base.get("duration")
    clips = sorted([c for c in tl["clips"] if c.get("src", "main") == "main" and not c.get("hook")], key=lambda c: c["in"])
    cuts, t = [], 0.0
    for c in clips + [{"in": dur, "out": dur}]:
        if c["in"] - t > 0.02:
            cuts.append({"id": len(cuts) + 1, "start": round(t, 3), "end": round(c["in"], 3), "dur": round(c["in"] - t, 2),
                         "reason": "(theo bản dựng)", "text": "", "apply": True})
        t = max(t, c["out"])
    speeds = [{"start": c["in"], "end": c["out"], "rate": c["rate"]} for c in clips if abs(c.get("rate", 1) - 1) > 1e-3]
    zooms = [{"start": c["in"], "end": c["out"], **c["zoom"]} for c in clips if c.get("zoom")]
    plan = {**{k: v for k, v in base.items() if k not in ("cuts", "truoc", "speeds", "speed", "zooms")},
            "duration": dur, "cuts": cuts, "speeds": speeds, "zooms": zooms}
    return plan


def tao(p, nums, keep_old=False, render=False):
    cs = {c["so"]: c for c in p.read_json("work/hook-de-xuat.json", default=[])}
    if not cs:
        die(f"Chưa có đề xuất — chạy: va hook {p.name} --de-xuat")
    plan0 = plan_from_timeline(p)
    tl0 = p.read_json("work/timeline.json")
    made = []
    for k, n in enumerate(nums, 1):
        c = cs.get(n)
        if not c:
            die(f"Không có câu số {n} trong đề xuất.")
        name = f"{p.name}-hook-{k}"
        q = clone_project(p, name)
        meta = dict(p.meta)
        meta.update({"ten": f"{meta.get('ten') or p.name} · hook {k}", "goc": p.name,
                     "hook": {"so": n, "cau": c["text"], "giu_cho_cu": keep_old}, "ban_xem_thu": 0})
        if meta.get("video_id"):
            meta["video_id"] = f"{meta['video_id']}-H{k}"
        meta.pop("duyet", None)
        q.write_json("project.json", meta)
        plan = json.loads(json.dumps(plan0))
        # câu có thể vắt qua chỗ đã cắt → chỉ lấy phần đang giữ trong bản dựng (giao với các đoạn giữ)
        a_, b_ = c["src_start"] - PAD, c["src_end"] + PAD
        segs = [{"start": round(max(a_, k["in"]), 3), "end": round(min(b_, k["out"]), 3)}
                for k in sorted(tl0["clips"], key=lambda k: k["in"]) if k.get("src", "main") == "main" and not k.get("hook")
                and min(b_, k["out"]) - max(a_, k["in"]) > 0.05]
        plan["truoc"] = segs
        if not keep_old:
            nid = max([x["id"] for x in plan["cuts"]] or [0])
            for j, sg in enumerate(segs, 1):
                plan["cuts"].append({"id": nid + j, "start": sg["start"], "end": sg["end"], "dur": round(sg["end"] - sg["start"], 2),
                                     "reason": "đưa lên đầu làm hook", "text": c["text"] if j == 1 else "", "apply": True, "hook": True})
        q.write_json("work/cut-plan.json", plan)
        for cmd in (["apply-cuts", name], ["captions", name]):
            r = subprocess.run([sys.executable, str(ENGINE / "va.py"), *cmd], capture_output=True, text=True)
            if r.returncode != 0:
                die(f"va {' '.join(cmd)} lỗi:\n{(r.stderr or r.stdout)[-600:]}")
        tl = q.read_json("work/timeline.json")
        info(f"✅ {name}: mở bằng “{c['text'][:60]}” · dài {fmt_time(tl['duration'])}")
        if render:
            subprocess.run([sys.executable, str(ENGINE / "va.py"), "render", name, "--preview"], check=True)
        made.append({"du_an": name, "so": n, "cau": c["text"]})
    p.write_json("work/hook-bien-the.json", made)
    info(f"Đã tạo {len(made)} biến thể. Bản gốc = A. Thêm chữ tiêu đề cho câu hook nếu cần, rồi dựng: va render <ten> --preview")
    return made


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--de-xuat", action="store_true")
    ap.add_argument("--n", type=int, default=8)
    ap.add_argument("--tao")
    ap.add_argument("--giu-cho-cu", action="store_true")
    ap.add_argument("--render", action="store_true")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    p = Project(a.project)
    if a.tao:
        tao(p, [int(x) for x in re.split(r"[,\s]+", a.tao.strip()) if x], a.giu_cho_cu, a.render)
    elif a.list:
        for m in p.read_json("work/hook-bien-the.json", default=[]):
            print(f"  {m['du_an']:<36} câu {m['so']}: {m['cau'][:70]}")
    else:
        de_xuat(p, a.n)


if __name__ == "__main__":
    main()
