"""Bước 3b: ghép B-roll vào câu → work/broll-map.json + work/broll-map.md → timeline.json > broll

  va broll-match <ten>   đề xuất NHÁP bằng so khớp từ khoá (mô tả/tên file ↔ câu nói).
                           Claude phải rà lại theo NGHĨA và sửa broll-map.json trước khi đưa người dùng.
  va broll-apply <ten>   kiểm tra broll-map.json, ghi vào timeline.json, cập nhật broll-map.md.

broll-map.json > items[]: {
  "sentence": 3,                 số câu (xem bảng "Các câu" trong broll-map.md)
  "file": "input/broll/x.mp4" hoặc "brand/broll/x.mp4",
  "offset": 0.2,                 bắt đầu sau đầu câu bao nhiêu giây
  "max_duration": 3.0,           dài tối đa (giây); không vượt quá hết câu
  "clip_start": 0,               bắt đầu từ giây thứ mấy của B-roll
  "mode": "full",                full = phủ kín màn hình | card = khung bo góc phía trên, vẫn thấy người nói
  "reason": "…"
}
broll-map.json > missing[]: {"sentence": 5, "need": "cảnh khách hàng mở hộp sản phẩm"}
  → câu NÊN có minh hoạ nhưng không có B-roll phù hợp. Báo người dùng, KHÔNG chèn bừa clip không khớp.
B-roll được NEO THEO TỪ (số "i" của từ đầu/cuối câu), nên cắt lại video thì B-roll vẫn bám đúng câu.
Tiếng gốc luôn được giữ; B-roll bị tắt tiếng.
"""
import argparse
import re
import unicodedata

from rapidfuzz import fuzz

from common import Project, fmt_time, info, norm

END_RE = re.compile(r"[.!?…]$")
STOP = set("""là và thì mà của có cho với các những một này đó để được không rất cũng đã sẽ đang
bạn mình tôi chúng ta nó họ ai gì nào nhé nha à ạ ơi thế vậy rồi lại ra vào lên xuống từ trong ngoài
khi nếu vì nên hay hoặc như bằng theo về đến tới còn chỉ luôn thêm nhiều ít hôm nay""".split())


def plain(s):
    s = unicodedata.normalize("NFD", norm(s))
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn").replace("đ", "d")


def sentences(tl):
    out, cur = [], []
    for w in tl["words"]:
        cur.append(w)
        if END_RE.search(w["w"]):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return [{"id": k + 1, "text": " ".join(w["w"] for w in s), "word_from": s[0]["i"], "word_to": s[-1]["i"],
             "start": s[0]["start"], "end": s[-1]["end"]} for k, s in enumerate(out)]


def score(sent, clip):
    doc = " ".join([clip["file"].split("/")[-1].rsplit(".", 1)[0].replace("-", " ").replace("_", " "),
                    clip.get("description", ""), " ".join(clip.get("tags", []))])
    st = [t for t in norm(sent["text"]).split() if t not in STOP]
    s_plain, d_plain = [plain(t) for t in st], plain(doc)
    d_tokens = set(d_plain.split())
    uni = sum(1 for t in s_plain if t in d_tokens)
    bi = sum(1 for a, b in zip(s_plain, s_plain[1:]) if f"{a} {b}" in d_plain)
    return uni * 10 + bi * 25 + fuzz.token_set_ratio(" ".join(s_plain), d_plain) * 0.2


def match(p, a):
    tl = p.read_json("work/timeline.json")
    cat = p.read_json("work/broll-catalog.json")["clips"]
    from broll_scan import sync_brand_cache
    sync_brand_cache(p, cat)
    if any(not c["description"] for c in cat):
        info("⚠️ Có B-roll chưa có mô tả — Claude cần xem ảnh trong work/broll/ và điền description trước.")
    sents = sentences(tl)
    pairs = sorted(((score(s, c), s["id"], c["file"]) for s in sents for c in cat
                    if a.skip_first == 0 or s["id"] > a.skip_first), reverse=True)
    used_s, used_c, items = set(), set(), []
    for sc, sid, f in pairs:
        if sc < a.threshold or sid in used_s or f in used_c:
            continue
        used_s.add(sid)
        used_c.add(f)
        items.append({"sentence": sid, "file": f, "offset": 0.2, "max_duration": 3.0, "clip_start": 0,
                      "mode": "full", "reason": f"khớp từ khoá (điểm {sc:.0f}) — CẦN RÀ LẠI"})
    items.sort(key=lambda x: x["sentence"])
    old = p.read_json("work/broll-map.json", default={})
    p.write_json("work/broll-map.json", {"items": items, "missing": old.get("missing", [])})
    write_md(p, sents, cat, items, old.get("missing", []))
    info(f"Nháp: {len(items)} B-roll được ghép. Xem work/broll-map.md")


def resolve(p, sents, cat, items):
    by_id = {s["id"]: s for s in sents}
    files = {c["file"]: c for c in cat}
    out, errors = [], []
    for k, it in enumerate(items, 1):
        s, c = by_id.get(it["sentence"]), files.get(it["file"])
        if not s:
            errors.append(f"dòng {k}: không có câu số {it['sentence']}")
            continue
        if not c:
            errors.append(f"dòng {k}: không thấy file {it['file']}")
            continue
        start = s["start"] + it.get("offset", 0.2)
        dur = min(it.get("max_duration", 3.0), s["end"] - start)
        if c["type"] == "video":
            dur = min(dur, c["duration"] - it.get("clip_start", 0))
        if dur < 0.6:
            errors.append(f"dòng {k}: câu {s['id']} quá ngắn để chèn B-roll ({dur:.1f}s)")
            continue
        out.append({"id": k, "file": c["file"], "type": c["type"], "mode": it.get("mode", "full"),
                    "sentence": s["id"], "text": s["text"], "word_from": s["word_from"], "word_to": s["word_to"],
                    "offset": it.get("offset", 0.2), "max_duration": it.get("max_duration", 3.0),
                    "clip_start": it.get("clip_start", 0), "start": round(start, 3), "end": round(start + dur, 3)})
    out.sort(key=lambda b: b["start"])
    for x, y in zip(out, out[1:]):
        if y["start"] < x["end"]:
            errors.append(f"B-roll câu {x['sentence']} và câu {y['sentence']} chồng nhau")
    return out, errors


def apply(p):
    tl = p.read_json("work/timeline.json")
    cat = p.read_json("work/broll-catalog.json")["clips"]
    bm = p.read_json("work/broll-map.json")
    items, missing = bm["items"], bm.get("missing", [])
    from broll_scan import sync_brand_cache
    sync_brand_cache(p, cat)
    sents = sentences(tl)
    out, errors = resolve(p, sents, cat, items)
    for e in errors:
        info(f"⚠️ {e}")
    tl["broll"] = out
    p.write_json("work/timeline.json", tl)
    write_md(p, sents, cat, items, missing)
    info(f"timeline.json: {len(out)} B-roll." + (f" ⚠️ {len(missing)} câu còn thiếu cảnh — xem broll-map.md" if missing else ""))
    import tracker
    tracker.step(p, "B-roll", f"{len(out)} B-roll" + (f", {len(missing)} câu còn thiếu cảnh" if missing else ""),
                 trang_thai="Đang dựng", dang_lam="B-roll")


def write_md(p, sents, cat, items, missing=()):
    by_id = {s["id"]: s for s in sents}
    desc = {c["file"]: c["description"] for c in cat}
    md = [f"# B-roll — {p.name}", "", "| # | Câu | Lúc | Nội dung câu | B-roll | Mô tả B-roll | Kiểu | Lý do |",
          "|---|---|---|---|---|---|---|---|"]
    for k, it in enumerate(items, 1):
        s = by_id.get(it["sentence"], {"text": "?", "start": 0})
        src = "thư viện brand" if it["file"].startswith("brand/") else "dự án"
        md.append(f"| {k} | {it['sentence']} | {fmt_time(s['start'])} | {s['text']} | `{it['file'].split('/')[-1]}` ({src}) | "
                  f"{desc.get(it['file'], '')} | {it.get('mode', 'full')} | {it.get('reason', '')} |")
    used = {it["file"] for it in items}
    unused = [c for c in cat if c["file"] not in used]
    if unused:
        md += ["", "## B-roll chưa dùng", ""] + [f"- `{c['file'].split('/')[-1]}` — {c['description']}" for c in unused]
    if missing:
        md += ["", "## ⚠️ Cảnh còn thiếu (nên quay thêm / tìm thêm)", "", "| Câu | Nội dung câu | Cần cảnh |", "|---|---|---|"]
        md += [f"| {m['sentence']} | {by_id.get(m['sentence'], {}).get('text', '?')} | {m['need']} |" for m in missing]
    md += ["", "## Các câu (số câu dùng trong bảng trên)", ""]
    md += [f"{s['id']}. [{fmt_time(s['start'])}] {s['text']}" for s in sents]
    md += ["", "_Muốn đổi thì nói, ví dụ: \"câu 4 dùng clip đồng hồ\", \"bỏ B-roll số 2\", \"B-roll số 3 cho dài 4 giây\"._"]
    (p.work / "broll-map.md").write_text("\n".join(md) + "\n", encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("action", choices=["match", "apply"])
    ap.add_argument("project")
    ap.add_argument("--threshold", type=float, default=22)
    ap.add_argument("--skip-first", type=int, default=1, help="không phủ B-roll lên N câu đầu (câu hook, cần thấy mặt)")
    a = ap.parse_args()
    p = Project(a.project)
    match(p, a) if a.action == "match" else apply(p)


if __name__ == "__main__":
    main()
