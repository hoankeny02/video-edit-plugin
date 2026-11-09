"""Bước 2a: chia phụ đề thành từng "trang" (1–2 dòng) cho tiếng Việt → timeline.json > captions.pages

Quy tắc tách dòng:
- Không tách giữa một từ ghép ("chia sẻ", "hành động"…) — dùng bộ tách từ pyvi.
- Ngắt trang ở cuối câu (. ? !) và chỗ ngừng nói ≥ break_gap giây; ưu tiên ngắt sau dấu phẩy.
- Mỗi dòng tối đa brand.captions.maxCharsPerLine ký tự, tối đa maxLines dòng; 2 dòng thì cân độ dài.

Sửa chính tả phụ đề: thêm vào timeline.json > captions.fixes, ví dụ {"12": "ba"} (12 = số "i" của từ).
Muốn tự chỉnh tay các trang và không cho máy chia lại: đặt captions.locked = true.
"""
import argparse
import json
import re

from common import Project, info, norm

BREAK_GAP = 0.35
END_RE = re.compile(r"[.!?…]$")


def compound_units(words):
    """Gom các âm tiết thành từ (đơn vị không được tách dòng)."""
    sylls = [norm(w["w"]).replace(" ", "") or "x" for w in words]
    try:
        from pyvi import ViTokenizer
        toks = ViTokenizer.tokenize(" ".join(sylls)).split()
        sizes = [len(t.split("_")) for t in toks]
        if sum(sizes) != len(words):
            raise ValueError
    except Exception:
        sizes = [1] * len(words)
    units, k = [], 0
    for n in sizes:
        units.append(words[k:k + n])
        k += n
    return units


def text_of(unit):
    return " ".join(w["w"] for w in unit)


def balance(units, max_lines, max_chars):
    """Chia các đơn vị của 1 trang thành dòng; với 2 dòng thì chọn chỗ ngắt để 2 dòng dài gần bằng nhau."""
    total = len(" ".join(text_of(u) for u in units))
    if total <= max_chars or max_lines == 1:
        return [units]
    if max_lines == 2:
        best = None
        for cut in range(1, len(units)):
            a = len(" ".join(text_of(u) for u in units[:cut]))
            b = len(" ".join(text_of(u) for u in units[cut:]))
            if max(a, b) <= max_chars:
                score = abs(a - b) - (3 if re.search(r"[,;:]$", units[cut - 1][-1]["w"]) else 0)
                if best is None or score < best[0]:
                    best = (score, cut)
        if best:
            return [units[:best[1]], units[best[1]:]]
    lines, cur = [], []
    for u in units:
        if cur and len(" ".join(text_of(x) for x in cur + [u])) > max_chars:
            lines.append(cur)
            cur = []
        cur.append(u)
    return lines + [cur]


def fits(units, max_chars, max_lines):
    lines, cur = 1, 0
    for u in units:
        n = len(text_of(u))
        if n > max_chars and cur == 0:
            cur = n
            continue
        if cur and cur + 1 + n > max_chars:
            lines, cur = lines + 1, n
        else:
            cur += (1 if cur else 0) + n
    return lines <= max_lines


def split_even(units, max_chars, max_lines):
    """Chia 1 câu thành ít trang nhất có thể, các trang dài đều nhau (tránh trang cụt 1–2 chữ)."""
    m = len(units)
    L = [len(text_of(u)) for u in units]
    for n in range(1, m + 1):
        INF = (float("inf"), None)
        best = [[INF] * (n + 1) for _ in range(m + 1)]
        best[0][0] = (0, None)
        for j in range(1, m + 1):
            for k in range(1, n + 1):
                for i in range(k - 1, j):
                    if best[i][k - 1][0] == float("inf") or not fits(units[i:j], max_chars, max_lines):
                        continue
                    cost = max(best[i][k - 1][0], sum(L[i:j]) + (j - i - 1))
                    if cost < best[j][k][0]:
                        best[j][k] = (cost, i)
        if best[m][n][0] < float("inf"):
            pages, j, k = [], m, n
            while k:
                i = best[j][k][1]
                pages.append(units[i:j])
                j, k = i, k - 1
            return pages[::-1]
    return [[u] for u in units]


def paginate(units, max_chars, max_lines):
    """Ngắt ở cuối câu / chỗ ngừng nói; câu dài thì ngắt thêm ở dấu phẩy; rồi chia đều."""
    cap = max_chars * max_lines
    chunks, cur = [], []
    for u in units:
        if cur:
            prev = cur[-1][-1]
            if END_RE.search(prev["w"]) or u[0]["start"] - prev["end"] >= BREAK_GAP:
                chunks.append(cur)
                cur = []
        cur.append(u)
    if cur:
        chunks.append(cur)
    pages = []
    for ch in chunks:
        parts, cur = [], []
        for u in ch:
            cur.append(u)
            if re.search(r"[,;:]$", u[-1]["w"]) and len(" ".join(text_of(x) for x in ch)) > cap:
                parts.append(cur)
                cur = []
        if cur:
            parts.append(cur)
        for part in parts:
            pages += split_even(part, max_chars, max_lines)
    return pages


def capitalize_sentences(words):
    """Viết hoa chữ đầu câu (cần khi đoạn mở đầu câu như "Ờ," đã bị cắt)."""
    new_sentence = True
    for w in words:
        if new_sentence and w["w"][:1].islower():
            w["w"] = w["w"][0].upper() + w["w"][1:]
        new_sentence = bool(END_RE.search(w["w"]))


def build_pages(tl, brand):
    """Chia lại phụ đề từ tl["words"] (áp captions.fixes). Ghi vào tl["captions"]; captions.locked → giữ nguyên."""
    caps = tl.setdefault("captions", {})
    if caps.get("locked"):
        return caps.get("pages", [])
    cs = {**brand["captions"], **(caps.get("override") or {})}
    fixes = caps.get("fixes", {})
    words = [{"i": w["i"], "w": fixes.get(str(w["i"]), w["w"]), "start": w["start"], "end": w["end"]}
             for w in tl["words"]]
    words = [w for w in words if w["w"].strip()]
    capitalize_sentences(words)

    pages = []
    for pg in paginate(compound_units(words), cs["maxCharsPerLine"], cs["maxLines"]):
        lines = balance(pg, cs["maxLines"], cs["maxCharsPerLine"])
        flat = [w for u in pg for w in u]
        pages.append({"start": flat[0]["start"], "end": flat[-1]["end"],
                      "lines": [[w for u in line for w in u] for line in lines]})
    # Giữ trang hiện trên màn hình tới trang sau nếu khoảng nghỉ ngắn
    for cur, nxt in zip(pages, pages[1:]):
        cur["end"] = nxt["start"] if nxt["start"] - cur["end"] < 0.6 else cur["end"] + 0.25
    if pages:
        pages[-1]["end"] = min(tl["duration"], pages[-1]["end"] + 0.4)
    caps.update({"pages": pages, "fixes": fixes, "locked": False})
    return pages


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    a = ap.parse_args()
    p = Project(a.project)
    tl = p.read_json("work/timeline.json")
    if tl.get("captions", {}).get("locked"):
        info("captions.locked = true → giữ nguyên phụ đề đã chỉnh tay.")
        return
    pages = build_pages(tl, p.brand)
    fixes = tl["captions"]["fixes"]
    p.write_json("work/timeline.json", tl)
    info(f"Phụ đề: {len(pages)} trang.")
    import tracker
    tracker.step(p, "Phụ đề", f"{len(pages)} trang phụ đề, {len(fixes)} chỗ sửa chữ", trang_thai="Đang dựng", dang_lam="Phụ đề")
    for pg in pages[:40]:
        print("   " + "  /  ".join(" ".join(w["w"] for w in ln) for ln in pg["lines"]))


if __name__ == "__main__":
    main()
