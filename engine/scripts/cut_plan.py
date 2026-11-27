"""Bước 1b: đề xuất cắt lời vấp & khoảng lặng → work/cut-plan.json + work/cut-plan.md

Cách làm:
1. Có kịch bản: với mỗi câu kịch bản, tìm mọi lần người nói nói câu đó trong transcript (so khớp mờ).
   Chọn 1 lần cho mỗi câu sao cho thứ tự hợp lý; câu nói nhiều lần → giữ lần tốt nhất, hoà điểm → giữ lần cuối.
   Phần còn lại = nói vấp / nói lặp / ngoài kịch bản.
2. Không có kịch bản: câu nào gần giống câu ngay sau nó → coi là nói lại, bỏ lần trước.
3. Bỏ từ đệm (ờ, ừm…) và khoảng lặng dài hơn silence_max giây.
"""
import argparse
import re

from rapidfuzz import fuzz

from common import Project, fmt_time, info, load_config, norm

REASON_VI = {
    "filler": "từ đệm",
    "repeat": "nói vấp / nói lặp (giữ lần sau)",
    "offscript": "ngoài kịch bản",
    "silence": "khoảng lặng",
}


def split_sentences(text):
    parts = re.split(r"(?<=[.!?…])\s+|\n+", text)
    return [s.strip() for s in parts if norm(s)]


def find_occurrences(sent_tokens, toks, thr):
    """Tìm các đoạn trong transcript khớp với 1 câu kịch bản. Trả về [(a, b, điểm)] không chồng nhau."""
    L, N = len(sent_tokens), len(toks)
    target = " ".join(sent_tokens)
    lo, hi = max(1, int(L * 0.6)), int(L * 1.4) + 2
    cands = []
    for a in range(N):
        best = (0, a, a)
        for ln in range(lo, hi):
            b = a + ln
            if b > N:
                break
            sc = fuzz.ratio(target, " ".join(toks[a:b]))
            if sc > best[0]:
                best = (sc, a, b)
        if best[0] >= thr:
            cands.append(best)
    cands.sort(key=lambda c: (-c[0], c[1]))
    chosen = []
    for sc, a, b in cands:
        if all(b <= ca or a >= cb for _, ca, cb in chosen):
            chosen.append((sc, a, b))
    return [(a, b, sc) for sc, a, b in sorted(chosen, key=lambda c: c[1])]


def align_to_script(sentences, toks, cfg):
    """Chọn 1 lần nói cho mỗi câu kịch bản, theo đúng thứ tự thời gian (quy hoạch động)."""
    occ = []  # (câu, a, b, điểm, trọng số)
    for si, s in enumerate(sentences):
        found = find_occurrences(norm(s).split(), toks, cfg["match_threshold"])
        if not found:
            continue
        top = max(sc for _, _, sc in found)
        near = [f for f in found if f[2] >= top - cfg["near_best"]]
        for rank, (a, b, sc) in enumerate(near):  # rank càng lớn = lần nói càng muộn
            occ.append((si, a, b, sc, sc + 2 * rank))
    occ.sort(key=lambda o: (o[0], o[1]))
    best, prev = [0.0] * len(occ), [-1] * len(occ)
    for j, o in enumerate(occ):
        best[j] = o[4]
        for i in range(j):
            p = occ[i]
            if p[0] < o[0] and p[2] <= o[1] and best[i] + o[4] > best[j]:
                best[j], prev[j] = best[i] + o[4], i
    path = []
    if occ:
        j = max(range(len(occ)), key=lambda k: best[k])
        while j >= 0:
            path.append(occ[j])
            j = prev[j]
    return sorted(path, key=lambda o: o[1])


def utterances(words, gap):
    groups, cur = [], []
    for w in words:
        if cur and (w["start"] - cur[-1]["end"] > gap or re.search(r"[.!?…]$", cur[-1]["w"])):
            groups.append(cur)
            cur = []
        cur.append(w)
    if cur:
        groups.append(cur)
    return groups


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--silence", type=float, help="khoảng lặng tối đa (giây), mặc định theo config.json")
    ap.add_argument("--keep-off-script", action="store_true", help="giữ các câu nói ngoài kịch bản")
    a = ap.parse_args()
    cfg = load_config()["cut"]
    p = Project(a.project)
    from styles import project_style, cut_overrides
    st = project_style(p)
    if st:
        cfg.update(cut_overrides(st))
        print(f"Phong cách {st['ten']}: giữ lặng ≤ {cfg['silence_max']}s, đệm {cfg['pad']}s.")
    if a.silence is not None:
        cfg["silence_max"] = a.silence
    if a.keep_off_script:
        cfg["cut_off_script"] = False
    tr = p.read_json("work/transcript.json")
    words = [w for s in tr["segments"] for w in s["words"] if w["end"] > w["start"] or norm(w["w"])]
    toks = [norm(w["w"]) or "_" for w in words]
    fillers = {norm(f) for f in cfg["fillers"]}
    label = ["keep"] * len(words)
    pos = {w["i"]: k for k, w in enumerate(words)}
    sent_map = []

    script = p.read_script()
    if script:
        sentences = split_sentences(script)
        path = align_to_script(sentences, toks, cfg)
        covered = set()
        for si, a_, b_, sc, _ in path:
            covered.update(range(a_, b_))
        chosen = {o[0]: o for o in path}
        for si, s in enumerate(sentences):
            o = chosen.get(si)
            sent_map.append({"sentence": s, "found": bool(o), "score": o[3] if o else 0,
                             "start": words[o[1]]["start"] if o else None,
                             "end": words[o[2] - 1]["end"] if o else None})
        # Từ không thuộc câu được chọn: giống 1 câu kịch bản → vấp/lặp; không giống → ngoài kịch bản
        norm_sents = [norm(s) for s in sentences]
        for g in utterances([w for k, w in enumerate(words) if k not in covered], cfg["utterance_gap"]):
            txt = norm(" ".join(w["w"] for w in g))
            like = max((fuzz.partial_ratio(txt, s) for s in norm_sents), default=0)
            for w in g:
                k = pos[w["i"]]
                if toks[k] in fillers:
                    label[k] = "filler"
                elif like >= 80:
                    label[k] = "repeat"
                elif cfg["cut_off_script"]:
                    label[k] = "offscript"
    else:
        groups = utterances(words, cfg["utterance_gap"])
        for g, nxt in zip(groups, groups[1:]):
            t1, t2 = norm(" ".join(w["w"] for w in g)), norm(" ".join(w["w"] for w in nxt))
            if len(t1) > 3 and fuzz.partial_ratio(t1, t2[: len(t1) + 10]) >= 85:
                for w in g:
                    label[pos[w["i"]]] = "repeat"

    for k, t in enumerate(toks):
        if t in fillers:
            label[k] = "filler"

    # Dựng các đoạn GIỮ: chuỗi từ "keep" liên tiếp, ngắt khi lặng > silence_max
    pad, smax = cfg["pad"], cfg["silence_max"]
    keeps, run_ = [], None
    for k, w in enumerate(words):
        if label[k] != "keep":
            run_ = None
            continue
        if run_ and k == run_["last"] + 1 and w["start"] - words[run_["last"]]["end"] <= smax:
            run_["end"], run_["last"] = w["end"], k
        else:
            run_ = {"start": w["start"], "end": w["end"], "last": k}
            keeps.append(run_)
    dur = tr["duration"]
    spans = []
    for r in keeps:
        s, e = max(0.0, r["start"] - pad), min(dur, r["end"] + pad)
        if spans and s <= spans[-1][1]:
            spans[-1][1] = e
        else:
            spans.append([s, e])

    # Phần bù = các đoạn CẮT, kèm lý do
    cuts, t = [], 0.0
    for s, e in spans + [[dur, dur]]:
        if s - t > 0.02:
            inside = [k for k, w in enumerate(words) if t <= (w["start"] + w["end"]) / 2 <= s]
            reasons = sorted({label[k] for k in inside} - {"keep"}, key=list(REASON_VI).index)
            text = " ".join(words[k]["w"] for k in inside)
            if not reasons:
                reasons = ["silence"]
            why = ", ".join(REASON_VI[r] for r in reasons)
            if reasons == ["silence"]:
                why += f" {s - t:.1f}s" if t > 0 and s < dur else (" đầu video" if t == 0 else " cuối video")
            cuts.append({"id": len(cuts) + 1, "start": round(t, 3), "end": round(s, 3),
                         "dur": round(s - t, 2), "reason": why, "text": text, "apply": True})
        t = e

    kept = sum(e - s for s, e in spans)
    plan = {"settings": cfg, "duration": dur, "duration_after": round(kept, 2),
            "sentences": sent_map, "cuts": cuts,
            "word_labels": [{"i": w["i"], "w": w["w"], "label": label[k]} for k, w in enumerate(words)]}
    ref_wps = (st or {}).get("nhip_noi_tu_giay")
    if ref_wps and kept > 5:  # phong cách học được: người nói chậm hơn video mẫu rõ rệt → tăng tốc nhẹ (tối đa 15%)
        mine = sum(1 for k in range(len(words)) if label[k] == "keep") / kept
        ratio = ref_wps / mine if mine else 1
        if ratio > 1.05:
            plan["speed"] = round(min(1.15, ratio), 2)
            print(f"Nhịp nói {mine:.2f} từ/giây, video mẫu {ref_wps} → tăng tốc ×{plan['speed']}.")
    p.write_json("work/cut-plan.json", plan)

    md = [f"# Đề xuất cắt — {p.name}", "",
          f"Gốc **{fmt_time(dur)}** → sau cắt **{fmt_time(kept)}** (bỏ {dur - kept:.1f}s, {len(cuts)} đoạn).", "",
          "| # | Từ | Đến | Dài | Lý do | Nội dung bị cắt |", "|---|---|---|---|---|---|"]
    for c in cuts:
        md.append(f"| {c['id']} | {fmt_time(c['start'])} | {fmt_time(c['end'])} | {c['dur']}s | {c['reason']} | "
                  f"{c['text'] or '—'} |")
    if sent_map:
        md += ["", "## Câu kịch bản → lần nói được giữ", "", "| Câu | Giữ đoạn | Độ khớp |", "|---|---|---|"]
        for s in sent_map:
            where = f"{fmt_time(s['start'])}–{fmt_time(s['end'])}" if s["found"] else "⚠️ KHÔNG TÌM THẤY"
            md.append(f"| {s['sentence']} | {where} | {s['score']:.0f}% |")
    md += ["", "_Muốn giữ lại đoạn nào thì nói số thứ tự, ví dụ: \"giữ đoạn 3\"._"]
    (p.work / "cut-plan.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    info(f"Đề xuất {len(cuts)} đoạn cắt: {fmt_time(dur)} → {fmt_time(kept)}. Xem work/cut-plan.md")
    missing = [s["sentence"] for s in sent_map if not s["found"]]
    if missing:
        info(f"⚠️ {len(missing)} câu kịch bản không tìm thấy trong video: {missing}")
    import tracker
    tracker.step(p, "Cắt thô", f"Đề xuất {len(cuts)} đoạn cắt: {fmt_time(dur)} → {fmt_time(kept)}"
                 + (f"; {len(missing)} câu kịch bản không tìm thấy" if missing else ""),
                 trang_thai="Đang dựng", dang_lam="Cắt thô")


if __name__ == "__main__":
    main()
