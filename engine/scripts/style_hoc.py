"""Học phong cách dựng từ 3–5 video mẫu → một phong cách có tên, dùng lại cho mọi video sau (va style <ten> <id>).

  va style-hoc phan-tich <id> <video1> <video2> … --brand <b> [--ten "Tên"] [--khong-chep-loi]
  va style-hoc kiem <id> [--brand <b>]       kiểm phong cách sau khi Claude điền phần nhìn, in tóm tắt để người dùng duyệt
  va style-hoc list [--brand <b>]

phan-tich đo phần MÁY ĐO ĐƯỢC trên từng video mẫu, rồi lấy trung vị:
  nhịp cắt       số lần cắt cảnh/phút, độ dài cảnh (FFmpeg scene detect)
  nhịp nói       khoảng lặng giữa các từ còn giữ (p50/p90), từ/giây, độ trễ trước câu đầu, số từ đệm/phút (chép lời)
  nhạc nền       mức âm ở khoảng không nói so với lúc nói (dB) → có/không nhạc, nhạc to hay nhỏ
  màu            độ sáng, độ bão hoà trung bình (signalstats) — để Claude tham khảo, không tự áp
và xuất ảnh cho Claude NHÌN: contact.png (12 khung), cuts.png (khung sau cắt), khung-*.jpg (3 khung lớn để đọc phụ đề).

Kết quả: brand-kit/<b>/styles/<id>.json (bản nháp, cùng dạng engine/styles/chan-that.json) + styles/<id>/phan-tich.md.
Bản nháp có "can_dien" = các trường Claude phải điền sau khi xem ảnh (kiểu phụ đề, vị trí, viết hoa, zoom, đồ hoạ/phút,
chuyển cảnh, tiếng hiệu ứng). Điền xong xoá "can_dien", chạy `va style-hoc kiem <id>`, trình người dùng duyệt.
Áp: `va style <ten-du-an> <id>` hoặc `va autopilot <video> --style <id>`.
"""
import argparse
import json
import re
import statistics as stx
from pathlib import Path

from common import brand_dir, die, info, load_config, norm, probe, run, studio, tool, warn

CAP_STYLES = ["plain", "highlight-color", "highlight-box", "karaoke", "swipe"]
CAP_ANIM = ["fade", "pop", "fly-up", "typewriter"]
ZOOM_MODES = ["off", "in", "out", "alternate", "slow", "card"]
TRANSITIONS = ["Flash", "WhipPan", "GlitchCut", "LightLeak", "IrisWipe", "PixelDissolve", "FilmBurn",
               "PolyBurst", "EyeBlink", "FilmRoll", "HandSlide", "SwirlSpin", "SlashWipe"]
FILLERS = {"ờ", "ơ", "ờm", "ừm", "ưm", "à", "ừ", "hmm", "hừm", "uh", "um"}
CAN_DIEN = ["captions_override", "zoom", "do_hoa_moi_phut", "chuyen_canh_dung", "sfx", "cam_do_hoa", "ghi_chu_nhin"]


def styles_dir(brand):
    d = brand_dir(brand) / "styles"
    d.mkdir(exist_ok=True)
    return d


def pct(xs, q):
    if not xs:
        return None
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(round(q * (len(xs) - 1))))]


def med(xs):
    xs = [float(x) for x in xs if x is not None]
    return round(stx.median(xs), 3) if xs else None


def spread(xs):
    """Độ lệch giữa các video mẫu: max/min. > 2 → gu các video không giống nhau."""
    xs = [x for x in xs if x]
    return round(max(xs) / min(xs), 2) if len(xs) >= 2 and min(xs) > 0 else None


# ---------------- đo 1 video ----------------
def scene_cuts(src, dur, thr):
    res = run([tool("ffmpeg"), "-i", str(src), "-vf", f"select='gt(scene,{thr})',showinfo", "-an", "-f", "null", "-"])
    cuts = [float(x) for x in re.findall(r"pts_time:([\d.]+)", res.stderr)]
    shots = [b - a for a, b in zip([0.0] + cuts, cuts + [dur]) if b - a > 0.01]
    return cuts, shots


def color_stats(src):
    res = run([tool("ffmpeg"), "-i", str(src), "-vf", "fps=2,scale=320:-2,signalstats,metadata=print", "-an", "-f", "null", "-"])
    y = [float(x) for x in re.findall(r"signalstats\.YAVG=([\d.]+)", res.stderr)]
    s = [float(x) for x in re.findall(r"signalstats\.SATAVG=([\d.]+)", res.stderr)]
    return {"do_sang": round(stx.mean(y), 1) if y else None, "bao_hoa": round(stx.mean(s), 1) if s else None}


def images(src, dur, cuts, out):
    ff = tool("ffmpeg")
    run([ff, "-y", "-i", str(src), "-vf", f"fps=12/{dur:.3f},scale=270:-2,tile=6x2", "-frames:v", "1", str(out / "contact.png")])
    if cuts:
        sel = "+".join(f"gte(t\\,{t + 0.05:.2f})*lt(t\\,{t + 0.1:.2f})" for t in cuts[:8])
        run([ff, "-y", "-i", str(src), "-vf", f"select='{sel}',scale=270:-2,tile=8x1", "-frames:v", "1",
             "-fps_mode", "vfr", str(out / "cuts.png")])
    for k, f in enumerate((0.2, 0.5, 0.8), 1):
        run([ff, "-y", "-ss", f"{dur * f:.2f}", "-i", str(src), "-frames:v", "1", "-vf", "scale=540:-2", "-q:v", "4",
             str(out / f"khung-{k}.jpg")])


def wav16k(src, out):
    wav = out / "audio.wav"
    run([tool("ffmpeg"), "-y", "-i", str(src), "-vn", "-ac", "1", "-ar", "16000", str(wav)])
    return wav


def read_wav(wav):
    import wave
    import numpy as np
    with wave.open(str(wav)) as f:
        return np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768, f.getframerate()


def music_metrics(wav):
    """Nhạc nền: mức âm của 2% khung 50ms nhỏ nhất. Không nhạc → rơi về tiếng phòng (< -50 dBFS, kể cả video cắt chặt);
    có nhạc → nhạc lót mọi khoảng nghỉ (> -50). Đo trên mẫu thật + mẫu trộn nhạc giả: không nhạc -56…-73, có nhạc -36…-44."""
    import numpy as np
    x, sr = read_wav(wav)
    n = int(sr * 0.05)
    if len(x) < n * 20:
        return {}
    fr = x[:len(x) // n * n].reshape(-1, n)
    db = 20 * np.log10(np.sqrt((fr.astype(np.float64) ** 2).mean(1)) + 1e-6)
    p2, p90 = float(np.percentile(db, 2)), float(np.percentile(db, 90))
    return {"am_nen_db": round(p2, 1), "am_to_db": round(p90, 1), "co_nhac": p2 > -50, "nhac_db_duoi_giong": round(p90 - p2, 1)}


def speech_metrics(words, dur):
    """Từ lời đã chép: nhịp nói (khoảng lặng giữ lại, tốc độ, độ trễ đầu, từ đệm)."""
    ws = [w for w in words if w["end"] > w["start"]]
    if len(ws) < 5:
        return {"co_loi": False}
    gaps = [b["start"] - a["end"] for a, b in zip(ws, ws[1:]) if b["start"] - a["end"] > 0.04]
    fill = sum(1 for w in ws if norm(w["w"]) in FILLERS)
    return {
        "co_loi": True,
        "tu_giay": round(len(ws) / max(dur, 1), 2),
        "lang_p50": round(float(pct(gaps, 0.5) or 0), 3), "lang_p90": round(float(pct(gaps, 0.9) or 0), 3),
        "lang_dai_nhat": round(float(max(gaps)), 2) if gaps else 0,
        "tre_dau": round(float(ws[0]["start"]), 2),
        "tu_dem_phut": round(fill / max(dur, 1) * 60, 1),
    }


def transcribe_words(wav):
    from transcribe import with_faster
    cfg = load_config()["transcribe"]
    segs = with_faster(wav, cfg["model"], cfg["language"])
    return [w for s in segs for w in s["words"]]


def analyse_one(src, out, thr, do_words):
    out.mkdir(parents=True, exist_ok=True)
    meta = probe(src)
    dur = meta["duration"]
    info(f"  cắt cảnh · màu · ảnh — {src.name}")
    cuts, shots = scene_cuts(src, dur, thr)
    images(src, dur, cuts, out)
    rep = {"video": str(src), "ten": src.name, "giay": round(dur, 1), "khung": [meta["width"], meta["height"]],
           "cat_phut": round(len(cuts) / dur * 60, 1), "canh_tb_giay": round(stx.mean(shots), 2) if shots else round(dur, 2),
           "canh_ngan_nhat": round(min(shots), 2) if shots else None, **color_stats(src)}
    if meta["has_audio"]:
        wav = wav16k(src, out)
        rep.update(music_metrics(wav))
        if do_words:
            cache = out / "words.json"
            if cache.exists():
                words = json.loads(cache.read_text(encoding="utf-8"))
            else:
                info(f"  chép lời (faster-whisper, ~1–2× thời lượng) — {src.name}")
                words = transcribe_words(wav)
                cache.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
            rep.update(speech_metrics(words, dur))
        wav.unlink(missing_ok=True)
    (out / "report.json").write_text(json.dumps(rep, ensure_ascii=False, indent=1), encoding="utf-8")
    return rep


# ---------------- gộp → bản nháp phong cách ----------------
def draft(sid, ten, brand_name, reps):
    from common import load_brand
    brand = load_brand(brand_name)
    g = lambda k: [r.get(k) for r in reps]  # noqa: E731
    m = {k: med(g(k)) for k in ("cat_phut", "canh_tb_giay", "tu_giay", "lang_p50", "lang_p90", "tre_dau", "tu_dem_phut",
                                 "nhac_db_duoi_giong", "am_nen_db", "do_sang", "bao_hoa")}
    lech = {k: spread(g(k)) for k in ("cat_phut", "tu_giay", "lang_p90")}
    cut = {}
    if m["lang_p90"] is not None:
        smax = min(0.9, max(0.15, round(m["lang_p90"] * 20) / 20 + 0.05))
        cut = {"silence_max": smax, "pad": 0.06 if smax < 0.3 else 0.1, "giu_tu_dem": (m["tu_dem_phut"] or 0) >= 2}
    votes = [r.get("co_nhac") for r in reps if r.get("co_nhac") is not None]
    has_music = bool(votes) and sum(votes) * 2 > len(votes)  # đa số video mẫu có nhạc
    st = {
        "id": sid, "ten": ten, "nguon": "hoc",
        "mo_ta": f"Học từ {len(reps)} video mẫu: {m['cat_phut'] or 0:.0f} lần cắt cảnh/phút, "
                 + (f"nói {m['tu_giay']} từ/giây, lặng giữ ≤ {cut.get('silence_max')}s, " if m["tu_giay"] else "")
                 + ("có nhạc nền" if has_music else "không nhạc nền") + ".",
        "do_luong": {"trung_vi": m, "lech_giua_video": lech, "video": [r["ten"] for r in reps]},
        "cut": cut,
        "nhip_noi_tu_giay": m["tu_giay"],
        "captions_override": {k: v for k, v in (brand.get("captions") or {}).items()
                              if k in ("style", "animation", "uppercase", "y", "fontSize", "maxLines", "maxCharsPerLine")},
        "zoom": dict(brand.get("zoom") or {"intensity": 0, "mode": "off"}),
        "sfx": {"map": dict((brand.get("sfx") or {}).get("map") or {}), "volume": (brand.get("sfx") or {}).get("volume", 0.35),
                "toi_da": 2},
        "do_hoa_moi_phut": 3,
        "muc_do": "it",
        "gioi_han": {"do_hoa": 99, "zoom_nhan": 3, "chuyen_canh": 0, "tu_khoa_moi_trang": 2},
        "chuyen_canh": TRANSITIONS,
        "cam_do_hoa": [],
        "can_dien": CAN_DIEN,
        "ghi_chu_nhin": "",
    }
    if not has_music:
        st["music"] = None
    else:  # nhạc to/nhỏ hơn mức chuẩn của engine (nhạc thấp hơn giọng ~25 dB)
        st["audio"] = {"music": round(min(2.0, max(0.4, 10 ** ((25 - m["nhac_db_duoi_giong"]) / 20))), 2)}
    return st


def write_md(st, reps, d):
    m = st["do_luong"]["trung_vi"]
    L = [f"# Phân tích phong cách “{st['ten']}” ({st['id']})", "",
         f"{len(reps)} video mẫu. Số đo = trung vị. Lệch giữa các video (max/min, > 2 là gu không đồng nhất): "
         + ", ".join(f"{k} {v}" for k, v in st["do_luong"]["lech_giua_video"].items() if v), "",
         "| Video | Dài | Cắt/phút | Cảnh TB | Từ/giây | Lặng p90 | Từ đệm/phút | Nhạc nền | Sáng | Bão hoà |",
         "|---|---|---|---|---|---|---|---|---|---|"]
    for r in reps:
        L.append(f"| {r['ten']} | {r['giay']}s | {r['cat_phut']} | {r['canh_tb_giay']}s | {r.get('tu_giay', '—')} | "
                 f"{r.get('lang_p90', '—')}s | {r.get('tu_dem_phut', '—')} | {('có, thấp hơn giọng ' + str(r['nhac_db_duoi_giong']) + ' dB') if r.get('co_nhac') else 'không'} | "
                 f"{r.get('do_sang')} | {r.get('bao_hoa')} |")
    L += ["", f"**Trung vị:** {m}", "",
          "## Claude: xem ảnh rồi điền vào styles/" + st["id"] + ".json",
          "Mỗi video mẫu có thư mục ref-N/: contact.png (12 khung rải đều), cuts.png (khung ngay sau cắt), khung-1..3.jpg (đọc phụ đề).", "",
          f"- `captions_override.style`: {' | '.join(CAP_STYLES)} — chữ đang nói có đổi màu (highlight-color), có ô nền (highlight-box), tô dần (karaoke)?",
          f"- `captions_override.animation`: {' | '.join(CAP_ANIM)}; `uppercase` true/false; `y` 0–1 (vị trí dọc tâm phụ đề); "
          "`fontSize` (60 ≈ vừa ở 1080×1920); `maxLines`; `maxCharsPerLine`.",
          f"- `zoom.mode`: {' | '.join(ZOOM_MODES)}, `zoom.intensity` 0–0.15 — khung có nhảy to/nhỏ theo nhịp không?",
          "- `do_hoa_moi_phut`: số chữ to / đồ hoạ / sticker trung bình mỗi phút thấy trong contact.png; `muc_do` it|vua|nhieu tương ứng (≤3, ≤6, >6).",
          "- `gioi_han.chuyen_canh`: số chuyển cảnh hiệu ứng tối đa mỗi video (0 = cắt thẳng). Thấy loại nào → để trong `chuyen_canh`.",
          "- `sfx.toi_da`: tiếng hiệu ứng tối đa (đoán từ số đồ hoạ bật lên). Chỉ dùng tiếng brand cho phép.",
          "- `cam_do_hoa`: loại đồ hoạ KHÔNG thấy trong mẫu và không hợp gu (ví dụ Sticker, Arrow).",
          "- `ghi_chu_nhin`: 2–4 câu mô tả những gì máy không đo được (bố cục, B-roll, màn hình, kiểu tiêu đề) — agent đọc khi dựng.",
          "- Xong: xoá khoá `can_dien`, chạy `va style-hoc kiem " + st["id"] + "`, trình người dùng duyệt."]
    (d / "phan-tich.md").write_text("\n".join(L) + "\n", encoding="utf-8")


def phan_tich(sid, videos, brand, ten, thr, do_words):
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,40}", sid):
        die("id chỉ gồm chữ thường không dấu, số, gạch ngang (vd gu-hongphuong)")
    srcs = [Path(v).expanduser() for v in videos]
    for s in srcs:
        if not s.exists():
            die(f"Không thấy video: {s}")
    if len(srcs) < 2:
        warn("Nên dùng 3–5 video mẫu — 1 video dễ học nhầm đặc điểm riêng của clip đó.")
    d = styles_dir(brand) / sid
    reps = []
    for k, s in enumerate(srcs, 1):
        info(f"Video mẫu {k}/{len(srcs)}: {s.name}")
        reps.append(analyse_one(s, d / f"ref-{k}", thr, do_words))
    st = draft(sid, ten or sid, brand, reps)
    f = styles_dir(brand) / f"{sid}.json"
    if f.exists():
        old = json.loads(f.read_text(encoding="utf-8"))
        if "can_dien" not in old:  # phân tích lại phong cách đã điền: giữ phần nhìn Claude/người dùng đã chốt
            for k in [x for x in CAN_DIEN if x != "can_dien"] + ["muc_do", "gioi_han", "chuyen_canh"]:
                if k in old:
                    st[k] = old[k]
            st.pop("can_dien", None)
    f.write_text(json.dumps(st, ensure_ascii=False, indent=1), encoding="utf-8")
    write_md(st, reps, d)
    rel = f.relative_to(studio())
    info(f"✅ Bản nháp: {rel}\n   Claude xem ảnh trong {d.relative_to(studio())}/ref-*/ và điền theo {d.relative_to(studio())}/phan-tich.md")
    return st


# ---------------- kiểm ----------------
def kiem(sid, brand):
    from styles import find_style_file
    f = find_style_file(sid, brand)
    if not f:
        die(f"Không có phong cách '{sid}'.")
    st = json.loads(f.read_text(encoding="utf-8"))
    err = []
    if st.get("can_dien"):
        err.append(f"còn can_dien: {st['can_dien']} — Claude chưa điền phần nhìn")
    c = st.get("captions_override") or {}
    if c.get("style") and c["style"] not in CAP_STYLES:
        err.append(f"captions_override.style '{c['style']}' không hợp lệ ({', '.join(CAP_STYLES)})")
    if c.get("animation") and c["animation"] not in CAP_ANIM:
        err.append(f"captions_override.animation '{c['animation']}' không hợp lệ ({', '.join(CAP_ANIM)})")
    if "y" in c and not (0.05 <= float(c["y"]) <= 0.95):
        err.append("captions_override.y phải trong 0.05–0.95")
    z = st.get("zoom") or {}
    if z.get("mode") and z["mode"] not in ZOOM_MODES:
        err.append(f"zoom.mode '{z['mode']}' không hợp lệ ({', '.join(ZOOM_MODES)})")
    if st.get("muc_do") not in ("it", "vua", "nhieu"):
        err.append("muc_do phải là it | vua | nhieu")
    if not isinstance(st.get("do_hoa_moi_phut"), (int, float)):
        err.append("do_hoa_moi_phut phải là số")
    bad = [x for x in (st.get("chuyen_canh") or []) if x not in TRANSITIONS]
    if bad:
        err.append(f"chuyen_canh có loại lạ: {bad}")
    cut = st.get("cut") or {}
    if cut and not (0.1 <= cut.get("silence_max", 0.4) <= 1.2):
        err.append("cut.silence_max phải trong 0.1–1.2")
    print(f"Phong cách {st['id']} — {st['ten']}\n  {st.get('mo_ta', '')}")
    print(f"  Cắt: giữ lặng ≤ {cut.get('silence_max', 'theo brand')}s · đệm {cut.get('pad', '—')}s · "
          f"{'giữ' if cut.get('giu_tu_dem') else 'cắt'} từ đệm ngắn")
    print(f"  Phụ đề: {c}")
    print(f"  Zoom: {z} · đồ hoạ ~{st.get('do_hoa_moi_phut')}/phút ({st.get('muc_do')}) · "
          f"chuyển cảnh ≤ {(st.get('gioi_han') or {}).get('chuyen_canh', 0)} · tiếng hiệu ứng ≤ {(st.get('sfx') or {}).get('toi_da')}")
    print(f"  Nhạc: {'tắt' if 'music' in st and st['music'] is None else 'nhạc brand' + (' ×' + str(st['audio']['music']) if st.get('audio') else '')}")
    if st.get("nhip_noi_tu_giay"):
        print(f"  Nhịp nói mẫu: {st['nhip_noi_tu_giay']} từ/giây (video chậm hơn rõ → tăng tốc tối đa 15%)")
    if st.get("ghi_chu_nhin"):
        print(f"  Ghi chú: {st['ghi_chu_nhin']}")
    if err:
        for e in err:
            print(f"  ❌ {e}")
        die(f"{len(err)} lỗi — sửa {f} rồi chạy lại.")
    info("✅ Hợp lệ. Áp: va style <ten-du-an> " + st["id"] + "  ·  va autopilot <video> --style " + st["id"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["phan-tich", "kiem", "list"])
    ap.add_argument("args", nargs="*")
    ap.add_argument("--brand")
    ap.add_argument("--ten")
    ap.add_argument("--threshold", type=float, default=0.3)
    ap.add_argument("--khong-chep-loi", action="store_true", help="bỏ chép lời (nhanh hơn, không đo nhịp nói/nhạc nền)")
    a = ap.parse_args()
    if a.cmd == "list":
        from styles import all_styles
        for st, src in all_styles(a.brand):
            print(f"  {st['id']:<20} {src:<10} {st['ten']}" + ("  (nháp — chưa điền phần nhìn)" if st.get("can_dien") else ""))
        return
    if not a.args:
        die(__doc__)
    if a.cmd == "phan-tich":
        if len(a.args) < 2 or not a.brand:
            die("va style-hoc phan-tich <id> <video…> --brand <b>")
        phan_tich(a.args[0], a.args[1:], a.brand, a.ten, a.threshold, not a.khong_chep_loi)
    else:
        kiem(a.args[0], a.brand)


if __name__ == "__main__":
    main()
