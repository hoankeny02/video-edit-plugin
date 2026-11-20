"""Biên lai một video: máy chạy bao lâu từng bước, Claude dùng bao nhiêu token (ước tính), video ra sao.

  va bien-lai <ten>              in biên lai + ghi output/bien-lai.md, work/bien-lai.json
  va bien-lai <ten> --khong-token  bỏ phần token (không đọc nhật ký Claude Code)

Thời gian máy: mỗi lệnh va chạy trên dự án tự ghi vào work/thoi-gian.jsonl (va.py). Lệnh tự lái ghi tổng của nó;
các lệnh con nằm trong khoảng tự lái chỉ để xem chi tiết, không cộng hai lần.

Token: đọc nhật ký phiên Claude Code (~/.claude/projects/**/*.jsonl, chỉ trên máy này, không gửi đi đâu).
Phiên nào có nhắc tên dự án → cộng token các tin nhắn của Claude từ lần nhắc đầu tới lần nhắc cuối trong phiên đó.
Là ƯỚC TÍNH: phiên làm nhiều video xen kẽ sẽ bị tính dư; phần trao đổi trước khi có tên dự án không được tính.

Tuỳ chọn trong <studio>/studio.json > bien_lai (không có thì không hiện phần tương ứng):
  "gia_usd_trieu_token": {"vao": 0, "ra": 0, "ghi_cache": 0, "doc_cache": 0}   giá theo hợp đồng/API của bạn
  "phut_dung_tay_moi_phut_video": 0     bạn tự ước lượng dựng tay mất bao lâu, để so
"""
import argparse
import json
import os
from datetime import datetime, timedelta
from pathlib import Path

from common import TIME_LOG, Project, fmt_time, info, studio_config

LABEL = {
    "new": "Tạo dự án", "transcribe": "Chép lời", "cut-plan": "Đề xuất cắt vấp", "apply-cuts": "Áp cắt",
    "render-cut": "Bản cắt thô", "captions": "Phụ đề", "broll-scan": "Quét B-roll", "broll-match": "Ghép B-roll",
    "broll-apply": "Ghi B-roll", "gfx-suggest": "Gợi ý đồ hoạ", "gfx-check": "Kiểm đồ hoạ", "gfx-still": "Chụp khung",
    "render": "Dựng video", "qa": "QA", "faces": "Quét mặt", "export": "Xuất bộ file", "style": "Áp phong cách",
    "hook": "Biến thể hook", "so-sanh": "Video trước/sau", "highlights": "Cắt video dài", "autopilot": "Tự lái (tổng)",
    "carousel": "Carousel", "approve": "Duyệt", "hoc": "Học gu",
}


def claude_dirs():
    base = Path(os.environ.get("CLAUDE_CONFIG_DIR") or Path.home() / ".claude") / "projects"
    return base if base.exists() else None


def _ts(s):
    try:
        return datetime.fromisoformat(s.replace("Z", "+00:00"))
    except Exception:  # noqa: BLE001
        return None


def token_estimate(name, since):
    """Cộng token từ nhật ký Claude Code. Trả về dict hoặc None nếu không đọc được."""
    base = claude_dirs()
    if not base:
        return None
    since_ts = since.timestamp() - 86400  # file sửa sau ngày tạo dự án (trừ 1 ngày cho chắc)
    import re
    needle = name
    exact = re.compile(rf"(?<![\w-]){re.escape(name)}(?![\w-])")  # "abc" không khớp "abc-v2"
    tot = {"vao": 0, "ghi_cache": 0, "doc_cache": 0, "ra": 0, "tin_nhan": 0, "phien": 0}
    for f in base.rglob("*.jsonl"):
        try:
            if f.stat().st_mtime < since_ts:
                continue
            rows, mentions = [], []
            with open(f, encoding="utf-8", errors="replace") as fh:
                for line in fh:
                    hit = needle in line and bool(exact.search(line))
                    if '"usage"' not in line and not hit:
                        continue
                    try:
                        d = json.loads(line)
                    except json.JSONDecodeError:
                        continue
                    t = _ts(d.get("timestamp") or "")
                    if t is None:
                        continue
                    if hit:
                        mentions.append(t)
                    m = d.get("message") or {}
                    if d.get("type") == "assistant" and isinstance(m, dict) and m.get("usage"):
                        rows.append((t, m.get("id"), m["usage"]))
            if not mentions:
                continue
            a, z = min(mentions), max(mentions) + timedelta(minutes=2)
            seen = set()
            got = False
            for t, mid, u in rows:
                if not (a <= t <= z) or (mid and mid in seen):
                    continue
                seen.add(mid)
                got = True
                tot["vao"] += u.get("input_tokens", 0) or 0
                tot["ghi_cache"] += u.get("cache_creation_input_tokens", 0) or 0
                tot["doc_cache"] += u.get("cache_read_input_tokens", 0) or 0
                tot["ra"] += u.get("output_tokens", 0) or 0
                tot["tin_nhan"] += 1
            tot["phien"] += 1 if got else 0
        except OSError:
            continue
    return tot


def machine_time(p):
    f = p.dir / TIME_LOG
    rows = []
    if f.exists():
        for line in f.read_text(encoding="utf-8").splitlines():
            try:
                rows.append(json.loads(line))
            except json.JSONDecodeError:
                pass
    for r in rows:
        r["_a"] = datetime.fromisoformat(r["bat_dau"])
        r["_z"] = r["_a"] + timedelta(seconds=r["giay"])
    auto = [r for r in rows if r.get("bao_gom_con")]
    leaf = []
    for r in rows:
        if r.get("bao_gom_con"):
            continue
        r["trong_tu_lai"] = any(x["_a"] - timedelta(seconds=1) <= r["_a"] <= x["_z"] for x in auto)
        leaf.append(r)
    by = {}
    for r in leaf + auto:
        k = r["lenh"]
        e = by.setdefault(k, {"lenh": k, "ten": LABEL.get(k, k), "lan": 0, "giay": 0.0, "trong_tu_lai": True})
        e["lan"] += 1
        e["giay"] += r["giay"]
        e["trong_tu_lai"] = e["trong_tu_lai"] and r.get("trong_tu_lai", False)
    total = sum(r["giay"] for r in auto) + sum(r["giay"] for r in leaf if not r["trong_tu_lai"])
    first = min((r["_a"] for r in rows), default=None)
    last = max((r["_z"] for r in rows), default=None)
    return sorted(by.values(), key=lambda e: -e["giay"]), total, first, last, len(rows)


def video_facts(p):
    tl = p.read_json("work/timeline.json", default={})
    src = (tl.get("source") or {}).get("duration")
    out = tl.get("duration")
    qa = p.read_json("work/qa.json", default={})
    return {
        "goc_giay": round(src, 1) if src else None, "sau_cat_giay": round(out, 1) if out else None,
        "doan_giu": len(tl.get("clips", [])), "do_hoa": len(tl.get("graphics", [])), "broll": len(tl.get("broll", [])),
        "trang_phu_de": len((tl.get("captions") or {}).get("pages", [])), "ban_xem_thu": p.meta.get("ban_xem_thu", 0),
        "qa": qa.get("score"), "phong_cach": tl.get("style_preset") or p.meta.get("style_preset"),
    }


def mins(s):
    return f"{s / 60:.1f} phút" if s >= 90 else f"{s:.0f} giây"


def num(n):
    return f"{n:,}".replace(",", ".")


def build(p, with_tokens=True):
    steps, total, first, last, n = machine_time(p)
    facts = video_facts(p)
    cfg = (studio_config().get("bien_lai") or {})
    created = datetime.fromisoformat(str(p.meta.get("created") or datetime.now().date()))
    tok = token_estimate(p.name, created) if with_tokens else None
    data = {"du_an": p.name, "tao_luc": datetime.now().isoformat(timespec="seconds"), "may": {"tong_giay": round(total, 1),
            "so_lenh": n, "buoc": [{k: (round(v, 1) if isinstance(v, float) else v) for k, v in e.items()} for e in steps]},
            "video": facts, "token": tok}
    price = cfg.get("gia_usd_trieu_token") or {}
    if tok and any(price.get(k) for k in ("vao", "ra", "ghi_cache", "doc_cache")):
        data["chi_phi_usd"] = round(sum(tok[k] * float(price.get(k, 0)) / 1e6 for k in ("vao", "ra", "ghi_cache", "doc_cache")), 2)
    per_min = cfg.get("phut_dung_tay_moi_phut_video")
    if per_min and facts["sau_cat_giay"]:
        data["dung_tay_uoc_phut"] = round(float(per_min) * facts["sau_cat_giay"] / 60)

    L = [f"# Biên lai — {p.meta.get('ten') or p.name}", ""]
    f = facts
    L.append("## Video")
    if f["goc_giay"]:
        L.append(f"- Gốc {fmt_time(f['goc_giay'])} → sau cắt {fmt_time(f['sau_cat_giay'] or 0)} "
                 f"(bỏ {max(0, f['goc_giay'] - (f['sau_cat_giay'] or 0)):.0f} giây vấp/lặng, giữ {f['doan_giu']} đoạn)")
    L.append(f"- {f['trang_phu_de']} trang phụ đề · {f['do_hoa']} đồ hoạ · {f['broll']} B-roll · {f['ban_xem_thu']} bản xem thử"
             + (f" · QA {f['qa']}/100" if f["qa"] is not None else "") + (f" · phong cách {f['phong_cach']}" if f["phong_cach"] else ""))
    L += ["", "## Thời gian máy chạy"]
    if steps:
        L.append(f"- **Tổng: {mins(total)}** ({n} lệnh" + (f", từ {first:%d/%m %H:%M} tới {last:%H:%M}" if first else "") + ")")
        for e in steps:
            L.append(f"- {e['ten']}: {mins(e['giay'])}" + (f" ({e['lan']} lần)" if e["lan"] > 1 else "")
                     + (" — nằm trong tự lái" if e["trong_tu_lai"] and e["lenh"] != "autopilot" else ""))
    else:
        L.append("- Chưa có số liệu (dự án làm trước khi có biên lai, hoặc chưa chạy lệnh nào).")
    if data.get("dung_tay_uoc_phut"):
        L.append(f"- So với dựng tay (bạn ước {per_min} phút/phút video): ~{data['dung_tay_uoc_phut']} phút")
    L += ["", "## Token Claude (ước tính)"]
    if tok is None:
        L.append("- Không đọc (--khong-token) hoặc máy không có nhật ký Claude Code.")
    elif not tok["tin_nhan"]:
        L.append("- Không thấy phiên Claude Code nào nhắc tới dự án này trên máy.")
    else:
        L.append(f"- {num(tok['tin_nhan'])} lượt trả lời trong {tok['phien']} phiên (kể cả subagent)")
        L.append(f"- Đầu ra: **{num(tok['ra'])}** · đầu vào mới: {num(tok['vao'])} · ghi cache: {num(tok['ghi_cache'])} · đọc cache: {num(tok['doc_cache'])}")
        if "chi_phi_usd" in data:
            L.append(f"- Quy ra tiền theo giá bạn đặt trong studio.json: ~{data['chi_phi_usd']} USD")
        L.append("- Gói Pro/Max tính theo hạn mức dùng, không trừ tiền theo token; đọc cache rẻ hơn nhiều so với đầu vào mới.")
    L += ["", "_Thời gian máy đo thật. Token là ước tính từ nhật ký trên máy này; phiên làm nhiều video cùng lúc sẽ bị tính dư._"]
    md = "\n".join(L) + "\n"
    p.write_json("work/bien-lai.json", data)
    (p.output / "bien-lai.md").write_text(md, encoding="utf-8")
    return data, md


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--khong-token", action="store_true")
    a = ap.parse_args()
    p = Project(a.project)
    _, md = build(p, not a.khong_token)
    print(md)
    info(f"Đã ghi output/bien-lai.md")


if __name__ == "__main__":
    main()
