"""Kiểm tra chất lượng bản dựng → điểm 0–100 + danh sách lỗi; --fix tự sửa những lỗi sửa được an toàn.

  va qa <ten>          chấm điểm, ghi work/qa.json + work/qa.md
  va qa <ten> --fix    tự sửa rồi chấm lại (lưu bản cũ vào lịch sử, hoàn tác được trong editor)

Kiểm (không cần render, đọc timeline đã tính):
  mở đầu 2 giây trống · đoạn > 6 giây không có gì xảy ra · chữ/đồ hoạ đè lên mặt (cần work/faces.json) ·
  2 khối chữ cùng lúc chồng vị trí · phụ đề quá dài · đồ hoạ mất neo (lời bị cắt) · tiếng hiệu ứng brand đã cấm /
  quá dày · nhạc át giọng · tiêu đề viết HOA khi brand cấm · dài quá so với brief.
Không bao giờ sửa phần tử người dùng đã chỉnh (edited) hoặc đã khoá (locked) — chỉ báo.
Video-qa (subagent) vẫn soát chính tả, thẩm mỹ bằng mắt; lệnh này bắt lỗi kỹ thuật nhanh và tự sửa được.
"""
import argparse
import json

from common import Project, fmt_time, info

PEN = {"loi": 12, "canh-bao": 5}
TEXTY = {"TitlePop", "KeywordBadge", "BigStat", "SectionTitle", "PillStack", "CounterNumber", "Compare", "BulletList", "QuoteCard", "LowerThird", "CTA"}
DEAD = 6.0


def face_at(faces, src_t):
    if not faces:
        return None
    best = min(faces["items"], key=lambda f: abs(f["t"] - src_t), default=None)
    return best if best and abs(best["t"] - src_t) <= faces["step"] else None


def out_to_src(tl, t):
    for c in tl["clips"]:
        d = (c["out"] - c["in"]) / c.get("rate", 1)
        if c["at"] <= t < c["at"] + d:
            return c["in"] + (t - c["at"]) * c.get("rate", 1)
    return None


def check(p, tl):
    import render as R
    rtl, rbrand, _ = R.resolve(p, tl)
    raw = {g["id"]: g for g in tl.get("graphics", [])}
    dur = rtl["duration"]
    issues = []

    def add(muc, code, msg, t=None, fix=None, gid=None):
        issues.append({"muc": muc, "code": code, "msg": msg, "t": round(t, 2) if t is not None else None, "fix": fix, "id": gid})

    from styles import load_style
    st = load_style(tl.get("style_preset") or p.meta.get("style_preset"))
    busy = sorted([(g["start"], g["end"]) for g in rtl.get("graphics", [])] + [(b["start"], b["end"]) for b in rtl.get("broll", [])])
    # 1. mở đầu (phong cách chân thật: không ép thêm đồ hoạ cho "đỡ trống")
    if not st and not any(a < 2.0 for a, _ in busy):
        add("canh-bao", "mo-dau", "2 giây đầu chưa có chữ / đồ hoạ nào để giữ người xem", 0, fix="hook")
    # 2. đoạn chết
    t = 0.0
    for a, b in busy + [(dur, dur)]:
        if a - t > DEAD and not st:
            add("canh-bao", "doan-trong", f"{a - t:.0f} giây không có gì xảy ra ({fmt_time(t)}–{fmt_time(a)})", t + (a - t) / 2, fix="zoom")
            issues[-1]["range"] = [round(t, 2), round(a, 2)]
        t = max(t, b)
    # 3. che mặt
    faces = None
    if (p.work / "faces.json").exists():
        faces = json.loads((p.work / "faces.json").read_text(encoding="utf-8"))
    for g in rtl.get("graphics", []):
        y = g["props"].get("y")
        if g["type"] not in TEXTY or not isinstance(y, (int, float)) or g.get("hideCaptions") and g["type"] in ("TitlePop", "CTA"):
            continue
        src_t = out_to_src(rtl, (g["start"] + g["end"]) / 2)
        f = face_at(faces, src_t) if src_t is not None else None
        if f and f["y"] + 0.03 < y < f["y"] + f["h"] - 0.03:
            r = raw.get(g["id"], {})
            add("loi", "che-mat", f"{g['type']} đè lên mặt người nói", g["start"], fix=None if r.get("edited") or r.get("locked") else "dodge", gid=g["id"])
    # 4. chữ chồng chữ cùng lúc
    tx = [g for g in rtl.get("graphics", []) if g["type"] in TEXTY]
    for a in tx:
        for b in tx:
            if a["id"] < b["id"] and a["start"] < b["end"] and b["start"] < a["end"]:
                ya, yb = a["props"].get("y", 0.4), b["props"].get("y", 0.4)
                if abs(ya - yb) < 0.15:
                    rb = raw.get(b["id"], {})
                    add("canh-bao", "chu-chong", f"{a['type']} và {b['type']} hiện cùng lúc, cùng chỗ", b["start"],
                        fix=None if rb.get("edited") or rb.get("locked") else "shift", gid=b["id"])
    # 5. phụ đề quá dài
    cs = {**rbrand.get("captions", {})}
    mx = cs.get("maxCharsPerLine", 16) + 4
    long_pages = [pg for pg in (rtl.get("captions") or {}).get("pages", []) if any(len(" ".join(w["w"] for w in ln)) > mx for ln in pg["lines"]) or len(pg["lines"]) > cs.get("maxLines", 2)]
    if long_pages:
        add("loi" if len(long_pages) > 2 else "canh-bao", "phu-de-dai", f"{len(long_pages)} trang phụ đề quá dài", long_pages[0]["start"],
            fix=None if (tl.get("captions") or {}).get("locked") else "recaption")
    # 6. mất neo
    lost = [gid for gid in raw if gid not in {g["id"] for g in rtl.get("graphics", [])} and f"graphics:{gid}" not in ((tl.get("editor") or {}).get("hidden") or [])]
    if lost:
        can = [gid for gid in lost if not raw[gid].get("edited") and not raw[gid].get("locked")]
        add("canh-bao", "mat-neo", f"{len(lost)} đồ hoạ không hiện (lời neo đã bị cắt)", None, fix="drop-lost" if can else None)
        issues[-1]["ids"] = can
    # 7. tiếng hiệu ứng
    cam = set((p.brand.get("sfx") or {}).get("cam") or [])
    bad = [e for e in rtl.get("sfx_events", []) if e["file"].split("/")[-1] in cam]
    if bad:
        add("loi", "sfx-cam", f"{len(bad)} tiếng hiệu ứng brand đã cấm ({', '.join(sorted({e['file'].split('/')[-1] for e in bad}))})", bad[0]["start"], fix="sfx-cam")
    ev = sorted(rtl.get("sfx_events", []), key=lambda e: e["start"])
    close = [b for a, b in zip(ev, ev[1:]) if b["start"] - a["start"] < 0.6]
    if close or (dur and len(ev) / dur > 0.4):
        add("canh-bao", "sfx-day", f"Tiếng hiệu ứng dày ({len(ev)} tiếng / {dur:.0f}s)", close[0]["start"] if close else None, fix="sfx-thin")
    # 8. nhạc át giọng
    mus = rtl.get("music") if rtl.get("music") is not None else rbrand.get("music")
    if mus:
        eff = mus.get("volume", 0.12) * (rtl.get("audio") or {}).get("music", 1) / max(0.2, (rtl.get("audio") or {}).get("voice", 1))
        if eff > 0.22:
            add("canh-bao", "nhac-to", f"Nhạc nền to ({eff:.2f}) có thể át giọng", None, fix="music")
    # 9. tiêu đề viết hoa khi brand cấm
    if (p.brand.get("rules") or {}).get("tieu_de_khong_caplock"):
        for g in rtl.get("graphics", []):
            if g["type"] in ("TitlePop", "SectionTitle") and g["props"].get("uppercase", True) and not raw.get(g["id"], {}).get("locked"):
                add("canh-bao", "caplock", "Tiêu đề đang viết HOA (brand quy định viết thường như câu)", g["start"], fix="nocaps", gid=g["id"])
    # 9b. phong cách (chan-that): đếm hiệu ứng vượt giới hạn — dấu hiệu "video AI"
    if st:
        lim, gs = st.get("gioi_han") or {}, rtl.get("graphics", [])
        trans = [g for g in gs if g["type"] in set(st.get("chuyen_canh") or [])]
        if len(trans) > lim.get("chuyen_canh", 0):
            add("canh-bao", "pc-chuyen-canh", f"{len(trans)} chuyển cảnh hiệu ứng (phong cách {st.get('ten', '')}: tối đa {lim.get('chuyen_canh', 0)})", trans[0]["start"], fix="pc-bo-cam")
        cam = [g for g in gs if g["type"] in set(st.get("cam_do_hoa") or []) and g not in trans]
        if cam:
            add("canh-bao", "pc-cam", f"{len(cam)} đồ hoạ kiểu template ({', '.join(sorted({g['type'] for g in cam}))})", cam[0]["start"], fix="pc-bo-cam")
        zp = [g for g in gs if g["type"] == "ZoomPunch"]
        if len(zp) > lim.get("zoom_nhan", 3):
            add("canh-bao", "pc-zoom", f"{len(zp)} zoom nhấn (tối đa {lim['zoom_nhan']}, chỉ ở ý quan trọng)", zp[0]["start"])
        other = [g for g in gs if g["type"] not in ("ZoomPunch",) and g not in trans and g not in cam]
        max_dh = lim.get("do_hoa", 4)
        if st.get("do_hoa_moi_phut") is not None:
            max_dh = min(max_dh, max(1, round(st["do_hoa_moi_phut"] * dur / 60)) + 1)
        if len(other) > max_dh:
            add("canh-bao", "pc-do-hoa", f"{len(other)} đồ hoạ (phong cách {st.get('ten', '')}: tối đa {max_dh}) — bỏ cái nào bỏ đi vẫn hiểu", other[0]["start"])
        ev = rtl.get("sfx_events", [])
        if len(ev) > (st.get("sfx") or {}).get("toi_da", 2):
            add("canh-bao", "pc-sfx", f"{len(ev)} tiếng hiệu ứng (tối đa {st['sfx']['toi_da']})", ev[0]["start"], fix="sfx-thin")
        if rbrand.get("captions", {}).get("uppercase") and not (st.get("captions_override") or {}).get("uppercase"):
            add("canh-bao", "pc-caps", "Phụ đề viết HOA", None)
    # 10. độ dài
    want = (p.meta.get("brief") or {}).get("length")
    if want and dur > want * 1.2:
        add("canh-bao", "dai", f"Dài {dur:.0f}s, brief muốn ≤ {want}s", None)
    score = max(0, 100 - sum(PEN[i["muc"]] for i in issues))
    return score, issues, rtl


def fix(p, tl, issues, rtl):
    import timeline_v2 as T
    from roles import clause, two_lines, sentences
    T.upgrade(tl)
    gs = tl.setdefault("graphics", [])
    nid = lambda: max([g.get("id", 0) for g in gs] or [0]) + 1  # noqa: E731
    word_at = lambda t: next((w for w in tl["words"] if w["start"] >= t - 0.05), tl["words"][-1])  # noqa: E731
    done = []
    for i in issues:
        f = i.get("fix")
        if f == "hook":
            s = sentences(tl)[0]
            gs.append({"id": nid(), "type": "TitlePop", "word_from": s["from"], "offset": 0.05, "duration": 2.2,
                       "props": {"text": two_lines(clause(s["text"], 7)), "uppercase": False, "y": 0.3}, "track": "chu", "by": "ai", "auto_role": "qa-mo-dau", "mo_ta": "QA: thêm tiêu đề mở đầu"})
            done.append("Thêm tiêu đề mở đầu")
        elif f == "zoom":
            import math
            a0, b0 = i.get("range") or [i["t"] - 3, i["t"] + 3]
            n = max(1, math.ceil((b0 - a0) / 5.0) - 1)  # rải đều để không còn khoảng nào > 6 giây
            for k in range(1, n + 1):
                w = word_at(a0 + (b0 - a0) * k / (n + 1))
                gs.append({"id": nid(), "type": "ZoomPunch", "word_from": w["i"], "offset": 0, "duration": 1.2, "props": {"amount": 0.12 + 0.04 * (k % 2), "snap": True},
                           "track": "graphic", "by": "ai", "auto_role": "qa-doan-trong", "mo_ta": "QA: zoom nhấn lấp đoạn trống"})
            done.append(f"{n} zoom nhấn trong {fmt_time(a0)}–{fmt_time(b0)}")
        elif f == "dodge":
            g = next((x for x in gs if x["id"] == i["id"]), None)
            if g:
                g.setdefault("props", {})["y"] = 0.14
                done.append(f"Dời {g['type']} lên trên mặt")
        elif f == "shift":
            g = next((x for x in gs if x["id"] == i["id"]), None)
            if g:
                g.setdefault("props", {})["y"] = round(min(0.62, (g["props"].get("y", 0.4)) + 0.2), 3)
                done.append(f"Dời {g['type']} khỏi chỗ chồng")
        elif f == "recaption":
            from build_captions import build_pages
            build_pages(tl, p.brand)
            done.append("Chia lại phụ đề")
        elif f == "drop-lost":
            drop = set(i.get("ids") or [])
            gs[:] = [g for g in gs if g["id"] not in drop]
            done.append(f"Bỏ {len(drop)} đồ hoạ mất neo")
        elif f == "sfx-cam":
            cam = set((p.brand.get("sfx") or {}).get("cam") or [])
            for g in gs:
                if str(g.get("sfx") or "").split("/")[-1] in cam:
                    g["sfx"] = "pop.mp3"
            tl["sounds"] = [s for s in tl.get("sounds", []) if s["file"].split("/")[-1] not in cam]
            done.append("Thay tiếng bị cấm bằng pop")
        elif f == "sfx-thin":
            last = -9
            for g in sorted(gs, key=lambda g: next((r["start"] for r in rtl["graphics"] if r["id"] == g["id"]), 0)):
                g_at = next((r["start"] for r in rtl["graphics"] if r["id"] == g["id"]), None)
                if g_at is None:
                    continue
                if g_at - last < 2.0 and not g.get("edited"):
                    g["sfx"] = None
                else:
                    last = g_at
            done.append("Bớt tiếng hiệu ứng dày")
        elif f == "music":
            tl.setdefault("audio", {})["music"] = round((tl.get("audio") or {}).get("music", 1) * 0.6, 2)
            done.append("Hạ nhạc nền")
        elif f == "pc-bo-cam" and not any("kiểu template" in x for x in done):
            from styles import load_style
            st = load_style(tl.get("style_preset") or p.meta.get("style_preset")) or {}
            bad = set(st.get("cam_do_hoa") or []) | set(st.get("chuyen_canh") or [])
            n0 = len(gs)
            gs[:] = [g for g in gs if g["type"] not in bad or g.get("edited") or g.get("locked")]
            done.append(f"Bỏ {n0 - len(gs)} chuyển cảnh / đồ hoạ kiểu template")
        elif f == "nocaps":
            g = next((x for x in gs if x["id"] == i["id"]), None)
            if g:
                g.setdefault("props", {})["uppercase"] = False
                done.append("Tiêu đề viết thường")
    return done


def report(p, score, issues, before=None, done=None):
    lines = [f"# Kiểm tra chất lượng — {p.name}", "", f"**Điểm: {score}/100**" + (f" (trước khi sửa: {before})" if before is not None else ""), ""]
    if done:
        lines += ["## Đã tự sửa", *[f"- {d}" for d in done], ""]
    if issues:
        lines.append("## Còn lại")
        for i in issues:
            lines.append(f"- {'❌' if i['muc'] == 'loi' else '⚠️'} {('[' + fmt_time(i['t']) + '] ') if i['t'] is not None else ''}{i['msg']}" + ("" if i.get("fix") else " — cần sửa tay"))
    else:
        lines.append("Không còn lỗi kỹ thuật. Vẫn nên xem bản xem thử bằng mắt (chính tả, thẩm mỹ).")
    p.write_json("work/qa.json", {"score": score, "before": before, "issues": issues, "fixed": done or []})
    (p.work / "qa.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return "\n".join(lines)


def run(p, do_fix=False):
    tl = p.read_json("work/timeline.json")
    score, issues, rtl = check(p, tl)
    if not do_fix or not any(i.get("fix") for i in issues):
        return score, issues, None, report(p, score, issues)
    import timeline_v2 as T
    done = fix(p, tl, issues, rtl)
    T.save(p.work, tl)
    s2, i2, _ = check(p, tl)
    return s2, i2, score, report(p, s2, i2, before=score, done=done)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--fix", action="store_true")
    a = ap.parse_args()
    p = Project(a.project)
    score, issues, before, md = run(p, a.fix)
    print(md)


if __name__ == "__main__":
    main()
