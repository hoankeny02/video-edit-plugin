"""Gợi ý đồ hoạ theo VAI TRÒ từng câu nói (không cần AI, không tốn token).

  va gfx-suggest <ten> [--muc-do it|vua|nhieu] [--apply]

Câu nói số liệu → Số to / Số nhảy · nhắc công cụ (Claude, TikTok, Facebook…) → Icon thương hiệu ·
liệt kê "thứ nhất… thứ hai…" → Nhãn cộng dồn · so sánh → So sánh 2 cột · câu mở đầu → Tiêu đề bật ·
câu nhấn mạnh ("quan trọng nhất", "sai lầm"…) → Nhãn nhấn · kêu gọi cuối video → Kêu gọi cuối.
Mỗi gợi ý có thêm 1 phương án khác (variants) để đổi bằng 1 click trong editor.

Mật độ: it ≈ 3 / vua ≈ 5 / nhieu ≈ 8 đồ hoạ mỗi phút, cách nhau ≥ 3,5 giây, không chèn lên chỗ đã có đồ hoạ/B-roll,
không lặp cùng loại liền nhau. Đọc hồ sơ kênh (brand-kit/<b>/ho-so-kenh.json) để bỏ loại người dùng hay xoá,
nhân cỡ chữ theo gu. --apply: ghi vào timeline (by "ai"); chạy lại chỉ thay gợi ý cũ, giữ phần người dùng đã sửa.
"""
import argparse
import json
import re

from common import Project, fmt_time, info

DENSITY = {"it": 3, "vua": 5, "nhieu": 8}
MIN_GAP = 3.5
FILLER = set(("thì là mà cái nó những các một này kia đó đấy ạ à ừ ờ nhé nha nhỉ thế vậy rồi cũng đã sẽ đang được bị cho với "
              "của và hay hoặc nhưng nên mình mọi người chúng ta tôi bạn em anh chị có không phải rất lắm thật luôn ra vào lên "
              "xuống đi tức nghĩa bây giờ gì để nào sao khi trong vẫn cứ lại chỉ từ tới đến bao nhiêu đâu ấy").split())
NUM_RE = re.compile(r"(\d[\d.,]*)\s*(%|phần trăm|triệu|tỷ|tỉ|nghìn|ngàn|k\b|đơn|người|năm|tháng|ngày|lần|x\b|học viên|khách|video|view|giờ)?", re.I)
TOOLS = [("claude", r"\bclaude\b"), ("tiktok", r"\btik ?tok\b"), ("facebook", r"\b(facebook|fanpage|fb)\b"), ("meta", r"\bmeta\b"),
         ("instagram", r"\b(instagram|insta)\b"), ("youtube", r"\byou ?tube\b"), ("googlesheets", r"\b(google )?sheets?\b"),
         ("googledrive", r"\b(google )?drive\b")]
ENUM_RE = re.compile(r"^(thứ (nhất|hai|ba|tư|năm)|đầu tiên|tiếp theo|tiếp nữa|cuối cùng|bước (\d|một|hai|ba)|một là|hai là|ba là|số (một|hai|ba)\b)", re.I)
CMP_RE = re.compile(r"\b(thay vì|thay cho|không phải là|không phải)\b", re.I)
CMP_THEN = re.compile(r"\b(thì|mà là|mà)\b", re.I)
EMPH_RE = re.compile(r"\b(quan trọng nhất|bí mật|sai lầm|lưu ý|chú ý|đừng bao giờ|cực kỳ quan trọng|điều quan trọng|mấu chốt|chìa khoá)\b", re.I)
CTA_RE = re.compile(r"\b(comment|bình luận|inbox|nhắn tin|đăng ký|follow|theo dõi|link|lưu lại|chia sẻ|share|nhắn cho)\b", re.I)
HOOK_RE = re.compile(r"(\?\s*$|^(bạn có biết|tại sao|vì sao|làm sao|làm thế nào|có phải|đừng|sai lầm))", re.I)
TEXT_TYPES = {"TitlePop", "KeywordBadge", "BigStat", "SectionTitle", "PillStack", "CounterNumber", "Compare", "BulletList", "CTA", "QuoteCard", "LowerThird"}


def clean(w):
    return re.sub(r"[.,!?…:;\"“”()]", "", w)


def key_phrase(text, n=4, tail=True):
    ws = [clean(w) for w in text.split() if clean(w)]
    content = [w for w in ws if w.lower() not in FILLER]
    pick = content if len(content) >= 2 else ws
    return " ".join(pick[-n:] if tail else pick[:n])


LEAD = re.compile(r"^(thế thì|thế|thì|và|nhưng|mà|vì vậy|cho nên|nên|tức là|có nghĩa là|bởi vì|vì|còn|rồi)\s+", re.I)


def clause(text, n=7):
    """Vế câu chính, giữ nguyên thứ tự chữ: vế có con số, không thì vế cuối; bỏ từ nối đầu vế; tối đa n chữ."""
    parts = [c.strip() for c in re.split(r"[,;:]", text) if c.strip()]
    pick = next((c for c in parts if re.search(r"\d", c)), parts[-1] if parts else text)
    pick = LEAD.sub("", clean_text(pick))
    w = pick.split()
    return " ".join(w[-n:]) if len(w) > n else pick


SPOKEN = {"đấy", "chạ", "chứ", "ạ", "nhá", "nhé", "nha", "à", "ừ", "ờ", "ấy", "thôi", "đó", "hả", "nhỉ", "vâng", "dạ"}


def clean_text(t):
    """Bỏ dấu câu + từ đệm khẩu ngữ ("đấy chứ ạ", "nhé"…) — chữ lên màn hình phải gọn."""
    ws = [clean(w) for w in t.split() if clean(w)]
    return " ".join(w for w in ws if w.lower() not in SPOKEN)


def before_number(text, val, n=3):
    """Các chữ nội dung ngay trước con số (vd "mục tiêu là 500 triệu" → "mục tiêu")."""
    head = text.split(val)[0]
    ws = [clean(w) for w in re.split(r"[,;:]", head)[-1].split() if clean(w)]
    content = [w for w in ws if w.lower() not in FILLER]
    return " ".join(content[-n:])


def two_lines(s):
    w = s.split()
    if len(w) < 4:
        return s
    h = (len(w) + 1) // 2
    return " ".join(w[:h]) + "\n" + " ".join(w[h:])


def sentences(tl):
    """Câu theo cảnh (timeline_v2.make_scenes) — có chữ, mốc giây, từ đầu/cuối."""
    from timeline_v2 import make_scenes
    ws = {w["i"]: w for w in tl["words"]}
    out = []
    for s in make_scenes(tl, max_len=9.0, min_len=0.8):
        a, z = ws.get(s["word_from"]), ws.get(s["word_to"])
        if not a or not z:
            continue
        words = [w for w in tl["words"] if s["word_from"] <= w["i"] <= s["word_to"]]
        out.append({"from": a["i"], "to": z["i"], "start": a["start"], "end": z["end"],
                    "text": " ".join(w["w"] for w in words), "words": words})
    return out


def number_info(text):
    nums = [(m.group(1), (m.group(2) or "").strip()) for m in NUM_RE.finditer(text) if re.search(r"\d", m.group(1))]
    return nums


def to_num(s):
    try:
        return float(s.replace(".", "").replace(",", "."))
    except ValueError:
        return None


def role_of(s, k, n, total):
    """Trả về (vai trò, điểm ưu tiên, đồ hoạ chính, phương án phụ) hoặc None."""
    t = s["text"]
    low = t.lower()
    start_w = s["from"]
    if k == 0 or (s["start"] < 2.5 and HOOK_RE.search(t)):
        ph = two_lines(clause(t, 7))
        return ("mo-dau", 0.95, ("TitlePop", {"text": ph, "highlight": ph.split()[-2:], "uppercase": False, "y": 0.3}, 2.5, start_w),
                ("SectionTitle", {"big": clause(t, 4), "sub": ""}, 2.5))
    if CTA_RE.search(t) and s["start"] > total * 0.65:
        return ("keu-goi", 0.9, ("CTA", {"headline": clause(t, 7), "subline": "", "button": "Theo dõi"}, 3.0, start_w),
                ("KeywordBadge", {"text": key_phrase(t, 3), "y": 0.24}, 2.0))
    nums = [x for x in number_info(t) if x[1] or (to_num(x[0]) or 0) >= 10]  # bỏ số lẻ không đơn vị (thường là đếm ý)
    if nums:
        val, unit = nums[0]
        word = next((w for w in s["words"] if val.split(".")[0] in w["w"]), s["words"][0])
        if len(nums) >= 2 and re.search(r"\b(lên|thành|tăng|đến|tới)\b", low) and to_num(nums[1][0]) is not None and to_num(nums[0][0]) is not None:
            a, b = to_num(nums[0][0]), to_num(nums[1][0])
            u = nums[1][1] or nums[0][1]
            return ("so-lieu", 0.85, ("CounterNumber", {"from": a, "to": b, "suffix": (" " + u) if u and u != "%" else (u or ""),
                                                        "label": before_number(t, nums[0][0], 4)}, 2.8, word["i"]),
                    ("BigStat", {"text": f"{nums[0][0]} → {nums[1][0]} {u}".strip(), "sub": before_number(t, nums[0][0], 4)}, 3.0))
        txt = f"{val} {unit}".strip()
        sub = before_number(t, val, 3)
        return ("so-lieu", 0.8, ("BigStat", {"text": txt, "sub": sub, "x": 0.06, "y": 0.22, "align": "left"}, 3.0, word["i"]),
                ("KeywordBadge", {"text": txt, "y": 0.24}, 2.0))
    for name, rx in TOOLS:
        m = re.search(rx, low)
        if m:
            word = next((w for w in s["words"] if re.search(rx, w["w"].lower())), s["words"][0])
            return ("cong-cu", 0.7, ("BrandIcon", {"name": name, "x": 0.85, "y": 0.12}, 2.5, word["i"]),
                    ("KeywordBadge", {"text": key_phrase(t, 3), "y": 0.24}, 2.0))
    m = CMP_RE.search(t)
    if m:  # chỉ khi có cấu trúc rõ: "thay vì X thì Y" / "không phải X mà là Y"
        rest = t[m.end():]
        m2 = CMP_THEN.search(rest)
        if m2:
            left, right = clean_text(rest[:m2.start()]), clean_text(rest[m2.end():])
            lw = [w for w in left.split() if w.lower() not in FILLER]
            rw = [w for w in right.split() if w.lower() not in FILLER]
            if 2 <= len(lw) <= 8 and len(rw) >= 2:
                return ("so-sanh", 0.65, ("Compare", {"leftTitle": "Không nên", "rightTitle": "Nên", "left": [" ".join(lw[:5])], "right": [" ".join(rw[:5])]}, 4.0, start_w),
                        ("KeywordBadge", {"text": " ".join(rw[:4]), "y": 0.24}, 2.0))
    if EMPH_RE.search(t):
        m = EMPH_RE.search(t)
        return ("nhan-manh", 0.55, ("KeywordBadge", {"text": clean_text(t[m.start():]).split(" ")[0:4] and " ".join(clean_text(t[m.start():]).split()[:4]), "y": 0.24}, 2.0, start_w),
                ("TitlePop", {"text": two_lines(clause(t, 6)), "uppercase": False, "y": 0.3}, 2.2))
    return None


def list_runs(sents):
    """Các chuỗi câu liệt kê liền nhau ("thứ nhất… thứ hai…") → 1 Nhãn cộng dồn cho cả chuỗi."""
    runs, cur = [], []
    for k, s in enumerate(sents):
        if ENUM_RE.search(s["text"].strip()):
            cur.append(k)
        elif cur:
            runs.append(cur)
            cur = []
    if cur:
        runs.append(cur)
    return [r for r in runs if len(r) >= 2]


def profile(brand):
    from hoc import load_derived
    return load_derived(brand)


def suggest(tl, brand, muc_do="vua", resolved=None, style=None):
    sents = sentences(tl)
    total = tl["duration"] or 1
    prof = profile(brand)
    avoid = set(prof.get("avoid_types", [])) | set((style or {}).get("cam_do_hoa") or [])
    size_f = prof.get("size_factor", {})
    dens = DENSITY.get(muc_do, 5) * prof.get("density_factor", 1.0)
    cap = max(1, round(dens * total / 60))
    if style:  # phong cách chân thật: trần số đồ hoạ cả video, kể cả mở đầu / kêu gọi
        cap = min(cap, (style.get("gioi_han") or {}).get("do_hoa", cap))
        if style.get("do_hoa_moi_phut") is not None:  # phong cách học được: mật độ theo phút của video mẫu
            cap = min(cap, max(1, round(style["do_hoa_moi_phut"] * total / 60)))
    busy = []  # khoảng đã có đồ hoạ / B-roll (giữ phần người dùng)
    for g in (resolved or {}).get("graphics", []):
        busy.append((g["start"], g["end"]))
    for b in (resolved or {}).get("broll", []):
        busy.append((b["start"], b["end"]))
    cands = []
    in_list = set()
    for run in list_runs(sents):
        a, z = sents[run[0]], sents[run[-1]]
        items = [key_phrase(re.sub(ENUM_RE, "", sents[k]["text"].strip()), 3, tail=False) for k in run][:5]
        at = [round(sents[k]["start"] - a["start"], 2) for k in run][:5]
        cands.append({"role": "liet-ke", "score": 0.75, "start": a["start"], "end": z["end"], "word_from": a["from"], "word_to": z["to"],
                      "main": ("PillStack", {"items": items, "at": at, "x": 0.06, "y": 0.14}), "alt": ("BulletList", {"title": "", "items": items}),
                      "text": " / ".join(sents[k]["text"] for k in run)[:120]})
        in_list.update(run)
    for k, s in enumerate(sents):
        if k in in_list:
            continue
        r = role_of(s, k, len(sents), total)
        if not r:
            continue
        role, score, (typ, props, dur, wf), alt = r
        cands.append({"role": role, "score": score, "start": s["start"], "end": min(s["end"], s["start"] + dur + 0.5), "word_from": wf, "duration": dur,
                      "main": (typ, props), "alt": alt[:2], "alt_dur": alt[2], "text": s["text"][:120]})
    prefer = set(prof.get("prefer_types", []))
    for c in cands:  # gu đã học: loại người dùng hay tự thêm được ưu tiên
        if c["main"][0] in prefer:
            c["score"] += 0.1
    cands.sort(key=lambda c: -c["score"])
    picked = []
    for c in cands:
        typ = c["main"][0]
        if typ in avoid:
            if c["alt"][0] in avoid:
                continue
            c["main"], c["alt"] = c["alt"], c["main"]
            typ = c["main"][0]
        if len(picked) >= cap and (style or c["role"] not in ("mo-dau", "keu-goi")):
            continue
        if any(not (c["end"] + MIN_GAP / 2 < a or c["start"] - MIN_GAP / 2 > b) for a, b in busy):
            continue
        if any(abs(c["start"] - p["start"]) < MIN_GAP for p in picked):
            continue
        picked.append(c)
    picked.sort(key=lambda c: c["start"])
    # không lặp cùng loại liền nhau: đổi sang phương án phụ
    for a, b in zip(picked, picked[1:]):
        if a["main"][0] == b["main"][0] and b["role"] not in ("liet-ke",):
            b["main"], b["alt"] = b["alt"], b["main"]
    for c in picked:
        f = size_f.get(c["main"][0])
        if f and "size" not in c["main"][1]:
            from graphics import catalog
            d = (catalog().get(c["main"][0], {}).get("props", {}).get("size") or {}).get("default")
            if d:
                c["main"][1]["size"] = round(d * f)
    return picked, sents


VI = {"mo-dau": "mở đầu", "keu-goi": "kêu gọi", "so-lieu": "số liệu", "cong-cu": "công cụ", "so-sanh": "so sánh", "nhan-manh": "nhấn mạnh", "liet-ke": "liệt kê"}


def to_items(picked, tl, start_id):
    out = []
    for k, c in enumerate(picked):
        typ, props = c["main"]
        it = {"id": start_id + k, "type": typ, "word_from": c["word_from"], "offset": 0.05, "props": props,
              "track": "chu" if typ in TEXT_TYPES else "graphic", "by": "ai", "edited": False, "locked": False,
              "auto_role": c["role"], "mo_ta": f"gợi ý theo vai trò câu: {VI.get(c['role'], c['role'])}"}
        if c.get("word_to") is not None:
            it["word_to"] = c["word_to"]
        else:
            it["duration"] = c.get("duration", 2.5)
        alt_t, alt_p = c["alt"]
        it["variants"] = [{"label": "Gợi ý chính", "type": typ, "props": json.loads(json.dumps(props))},
                          {"label": "Phương án khác", "type": alt_t, "props": alt_p}]
        it["variant"] = 0
        if typ == "CTA":
            it["sfx"] = None
        out.append(it)
    return out


def apply(p, tl, muc_do="vua", style=None):
    """Thêm gợi ý vào timeline: xoá gợi ý tự động cũ chưa ai sửa, giữ phần người dùng."""
    import render as R
    import timeline_v2 as T
    T.upgrade(tl)
    keep = [g for g in tl.get("graphics", []) if not g.get("auto_role") or str(g.get("auto_role")).startswith("qa-") or g.get("edited") or g.get("locked")]
    base = {**tl, "graphics": keep}
    rtl, _, _ = R.resolve(p, base)
    picked, _ = suggest(base, p.brand, muc_do, rtl, style)
    start = max([g.get("id", 0) for g in keep] or [0]) + 1
    tl["graphics"] = keep + to_items(picked, tl, start)
    return picked


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--muc-do", default=None, choices=list(DENSITY), help="mặc định vua; phong cách chan-that → it")
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args()
    p = Project(a.project)
    tl = p.read_json("work/timeline.json")
    from styles import load_style
    style = load_style((tl or {}).get("style_preset") or p.meta.get("style_preset"))
    a.muc_do = a.muc_do or ((style.get("muc_do") or "it") if style else "vua")
    if not tl or not tl.get("words"):
        from common import die
        die("Dự án chưa có timeline (chạy cắt + apply-cuts trước).")
    if a.apply:
        import timeline_v2 as T
        picked = apply(p, tl, a.muc_do, style)
        rev = T.save(p.work, tl)
        info(f"Đã thêm {len(picked)} đồ hoạ theo vai trò câu (rev {rev}). Mở editor → Storyboard để đổi phương án.")
    else:
        import render as R
        rtl, _, _ = R.resolve(p, tl)
        picked, _ = suggest(tl, p.brand, a.muc_do, rtl, style)
    p.write_json("work/gfx-suggest.json", [{k: v for k, v in c.items()} for c in picked])
    for c in picked:
        print(f"  {fmt_time(c['start'])}  {VI.get(c['role'], c['role']):<10} {c['main'][0]:<14} “{c['text'][:70]}”")


if __name__ == "__main__":
    main()
