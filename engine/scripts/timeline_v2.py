"""Timeline bản 2 — dùng chung cho editor (va editor) và các bước dựng.

Bản 2 = bản 1 + các trường sau (bản 1 vẫn dựng được, render đọc được cả hai):
  rev                 số lần lưu; editor/AI lưu với rev cũ → bị từ chối (tránh ghi đè lẫn nhau)
  sources{tên: {...}} nhiều file nguồn; clips[].src = tên nguồn (thiếu = "main"); "source" giữ = sources.main
  graphics[]/broll[]  thêm  track (lớp trên timeline), by ("ai"|"tay"), edited, locked,
                      variants [{label, type, props}] + variant (đang dùng phương án nào).
                      Phần tử LUÔN mang type/props của phương án đang dùng → render không cần biết variants.
  theme               {"palette": tên bộ màu trong brand.json > palettes, "colors": {tên màu: mã}} — đè lên brand
  scenes[]            cảnh = 1 câu nói (neo word_from–word_to): {id, word_from, word_to, layout (tên bố cục, null = tự đặt
                      theo phần tử trong cảnh), note (ghi chú cho Claude), ai_request (yêu cầu bố cục đang chờ Claude),
                      ai_layout (true = có bố cục AI dựng sẵn), variants [{label, layout, ai, graphics[], broll[]}], variant}
                      Phần tử thuộc cảnh nào = theo thời điểm bắt đầu (tính lúc mở editor), không lưu cứng.
  sounds[]            tiếng hiệu ứng đặt riêng: {id, file, word_from, offset, volume, max, by, edited}
  editor              thông tin riêng của editor (thứ tự lớp, lớp ẩn, các bản render) — render bỏ qua

Quy tắc cho AI: KHÔNG sửa phần tử có edited=true hoặc locked=true, trừ khi người dùng nói rõ.
Lịch sử: mỗi lần lưu chép bản cũ sang work/history/<rev>.json (giữ HISTORY_KEEP bản).
"""
import json
import time
from pathlib import Path

VERSION = 2
HISTORY_KEEP = 50
TEXT_TYPES = {"TitlePop", "KeywordBadge", "BigStat", "LowerThird", "Quote", "SectionTitle", "TitleBar", "PillStack"}
TRACKS = ["footage", "broll", "graphic", "chu", "phu-de", "sfx", "nhac"]


def track_of(item, kind):
    if kind == "broll":
        return "broll"
    return "chu" if item.get("type") in TEXT_TYPES else "graphic"


def upgrade(tl):
    """Nâng timeline bản 1 → bản 2 (không mất gì; chạy lại nhiều lần vẫn vậy). Trả về True nếu có thay đổi."""
    before = json.dumps(tl, sort_keys=True, ensure_ascii=False)
    tl["version"] = max(VERSION, tl.get("version", 1))
    tl.setdefault("rev", 1)
    if tl.get("source"):
        tl.setdefault("sources", {})
        tl["sources"].setdefault("main", tl["source"])
    for c in tl.get("clips", []):
        c.setdefault("src", "main")
    for kind in ("graphics", "broll"):
        for it in tl.get(kind, []) or []:
            it.setdefault("track", track_of(it, kind))
            it.setdefault("by", "ai")
            it.setdefault("edited", False)
            it.setdefault("locked", False)
    if not tl.get("scenes") and tl.get("words"):
        tl["scenes"] = make_scenes(tl)
    tl.setdefault("sounds", [])  # tiếng hiệu ứng đặt riêng (không gắn đồ hoạ) — xem render.resolve_sounds
    tl.setdefault("theme", {"palette": None, "colors": {}})
    ed = tl.setdefault("editor", {})
    ed.setdefault("tracks", TRACKS)
    ed.setdefault("hidden", [])
    ed.setdefault("renders", [])
    return json.dumps(tl, sort_keys=True, ensure_ascii=False) != before


END = (".", "?", "!", "…", ":")


def make_scenes(tl, max_len=7.0, min_len=1.2):
    """Chia video thành cảnh theo câu: hết câu (dấu câu), ngắt hơi dài ≥0,5s, hoặc câu quá dài (>7s, ngắt ở chỗ nghỉ).
    Cảnh ngắn hơn 1,2s gộp vào cảnh trước."""
    ws = [w for w in tl.get("words", []) if w["end"] > w["start"] or w["w"]]
    groups, cur = [], []
    for k, w in enumerate(ws):
        cur.append(w)
        nxt = ws[k + 1] if k + 1 < len(ws) else None
        gap = (nxt["start"] - w["end"]) if nxt else 9
        dur = w["end"] - cur[0]["start"]
        if (w["w"].rstrip().endswith(END) or (gap >= 0.5 and dur >= 1.5) or (dur >= max_len and gap >= 0.12)
                or dur >= max_len * 1.6 or nxt is None):
            groups.append(cur)
            cur = []
    merged = []
    for g in groups:
        if merged and g[-1]["end"] - g[0]["start"] < min_len:
            merged[-1] += g
        else:
            merged.append(g)
    return [{"id": k + 1, "word_from": g[0]["i"], "word_to": g[-1]["i"], "layout": None, "note": "", "ai_request": ""}
            for k, g in enumerate(merged)]


def apply_theme(brand, tl):
    """Màu dùng để dựng = brand.colors ← bộ màu theme.palette (brand.palettes) ← theme.colors."""
    theme = tl.get("theme") or {}
    colors = dict(brand.get("colors") or {})
    pal = (brand.get("palettes") or {}).get(theme.get("palette") or "")
    if pal:
        colors.update(pal.get("colors", pal))
    colors.update(theme.get("colors") or {})
    return {**brand, "colors": colors}


def hidden_ids(tl):
    return set((tl.get("editor") or {}).get("hidden") or [])


def visible(items, tl, kind):
    """Bỏ các phần tử người dùng đang ẩn trong editor (khoá "kind:id", ví dụ "graphics:3")."""
    hid = hidden_ids(tl)
    return [it for it in items if f"{kind}:{it.get('id')}" not in hid]


class RevConflict(Exception):
    pass


def save(work_dir, tl, base_rev=None):
    """Ghi work/timeline.json: kiểm rev, sao bản cũ vào history/, tăng rev. Trả về rev mới."""
    work_dir = Path(work_dir)
    f = work_dir / "timeline.json"
    old = json.loads(f.read_text(encoding="utf-8")) if f.exists() else None
    if old is not None and base_rev is not None and old.get("rev", 1) != base_rev:
        raise RevConflict(f"timeline đã đổi (rev {old.get('rev')}), bạn đang sửa trên rev {base_rev}")
    if old is not None:
        h = work_dir / "history"
        h.mkdir(exist_ok=True)
        (h / f"{old.get('rev', 1):05d}.json").write_text(json.dumps(old, ensure_ascii=False, indent=1), encoding="utf-8")
        for x in sorted(h.glob("[0-9]*.json"))[:-HISTORY_KEEP]:
            x.unlink()
    tl["rev"] = (old or {}).get("rev", 0) + 1
    tl.setdefault("editor", {})["saved_at"] = time.strftime("%Y-%m-%dT%H:%M:%S")
    f.write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    return tl["rev"]


def history(work_dir):
    h = Path(work_dir) / "history"
    out = []
    for x in sorted(h.glob("[0-9]*.json"), reverse=True) if h.exists() else []:
        try:
            d = json.loads(x.read_text(encoding="utf-8"))
        except Exception:
            continue
        out.append({"rev": d.get("rev") or int(x.stem), "saved_at": (d.get("editor") or {}).get("saved_at"), "file": x.name})
    return out
