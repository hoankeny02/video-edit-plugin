"""Google Sheet "Hệ thống Dựng video" — đọc/ghi qua connector Google Sheets của Claude (lệnh này không tự gọi Google).
Cùng cơ chế với Sheet "Hệ thống Design ảnh" của Agent Ảnh (image-agent: engine/scripts/tracker.py).

  va sheet connect --url <link Sheet>
  va sheet init-plan                 in các lệnh tạo cấu trúc (5 tab, tiêu đề dòng 3, dropdown, độ rộng cột) cho Sheet MỚI, trống
  va sheet pull-plan                 in các vùng cần đọc (get_values) — chạy đầu phiên / khi người dùng vừa sửa Sheet
  va sheet pull <Tab> --file <kết quả get_values.json>     nạp dữ liệu đọc được vào bộ đệm trên máy
  va sheet push [--toi-da 12]        in các lệnh ghi (update_values) đang chờ — Claude chạy lần lượt
  va sheet push --xong <n>           đánh dấu n lệnh đầu đã ghi xong
  va sheet show <VD-|VS-ID>          một dòng từ bộ đệm
  va sheet set <VD-|VS-ID> "Cột=giá trị" …   sửa ô (ghi vào hàng đợi)
  va sheet recap <ten|VD-ID> --buoc <Bước> [--lam "…"] [--gop-y "…"] [--qa "…"] [--quyet-dinh …] [--trang-thai …]
                                     ghi tay một dòng Recap (kết quả video-qa, góp ý người dùng…)
  va sheet status                    đã nối chưa, lần đọc gần nhất, số lệnh ghi đang chờ

Tab (khoá): Viec = 01 Brief & Việc · Source = 02 Source · Recap = 03 Recap dựng · TieuChuan = 04 Tiêu chuẩn.
Agent chỉ ghi các ô nó thay đổi (không ghi đè cả dòng) để không xoá ghi chú người dùng tự thêm.
Chưa nối Sheet → các bước khác vẫn chạy, chỉ bỏ qua phần ghi Sheet.
"""
import json
import re
import sys
from pathlib import Path

from common import PLUGIN, die, find_studio, info, now, read_json, save_studio_config, studio_config, warn, write_json

SCHEMA = read_json(PLUGIN / "templates" / "tracker.json")
HDR = SCHEMA["header_row"]
TAB_KEYS = list(SCHEMA["tabs"])
READ_ONLY = "[CHỈ ĐỌC — sửa ở Agent Content]"
CELL_MAX = 45000  # Google Sheets: tối đa 50.000 ký tự / ô


def col_letter(i):
    s = ""
    i += 1
    while i:
        i, r = divmod(i - 1, 26)
        s = chr(65 + r) + s
    return s


def sheet_id_from_url(url):
    m = re.search(r"/spreadsheets/d/([A-Za-z0-9_-]+)", url or "")
    return m.group(1) if m else (url if re.match(r"^[A-Za-z0-9_-]{30,}$", url or "") else None)


# ------------------------------------------------------------------ bộ đệm

def _cfg(cfg=None):
    if cfg:
        return cfg
    if not find_studio():
        return None
    return studio_config()


def tdir(cfg=None):
    cfg = _cfg(cfg)
    d = Path(cfg["_dir"]) / ".tracker"
    d.mkdir(exist_ok=True)
    return d


def connected(cfg=None):
    cfg = _cfg(cfg)
    return bool(cfg and (cfg.get("tracker") or {}).get("spreadsheet_id"))


def title(key):
    return SCHEMA["tabs"][key]["title"]


def cache(key, cfg=None):
    return read_json(tdir(cfg) / f"{key}.json", {"headers": [], "rows": [], "pulled": None})


def headers(key, cfg=None):
    c = cache(key, cfg)
    return c["headers"] or SCHEMA["tabs"][key]["columns"]


def outbox(cfg=None):
    return read_json(tdir(cfg) / "outbox.json", {"ops": []})


def save_outbox(ob, cfg=None):
    write_json(tdir(cfg) / "outbox.json", ob)


def find_row(key, id_value, cfg=None):
    idc = SCHEMA["tabs"][key]["id_col"]
    for r in cache(key, cfg)["rows"]:
        if r.get(idc) == id_value:
            return r
    return None


def _next_row(key, cfg):
    c = cache(key, cfg)
    used = [r["_r"] for r in c["rows"]] + [op["row"] for op in outbox(cfg)["ops"] if op["tab"] == key]
    return max(used + [HDR]) + 1


def _queue(key, row, fields, cfg):
    ob = outbox(cfg)
    for op in ob["ops"]:
        if op["tab"] == key and op["row"] == row:
            op["values"].update(fields)
            break
    else:
        ob["ops"].append({"tab": key, "row": row, "values": dict(fields), "luc": now()})
    save_outbox(ob, cfg)
    # cập nhật bộ đệm để lần đọc sau trong cùng phiên thấy ngay
    c = cache(key, cfg)
    for r in c["rows"]:
        if r["_r"] == row:
            r.update(fields)
            break
    else:
        c["rows"].append(dict(fields, _r=row))
    if not c["headers"]:
        c["headers"] = SCHEMA["tabs"][key]["columns"]
    write_json(tdir(cfg) / f"{key}.json", c)


def _clean(fields):
    out = {}
    for k, v in fields.items():
        v = "" if v is None else v
        if isinstance(v, str) and len(v) > CELL_MAX:
            v = v[:CELL_MAX] + " …(cắt bớt)"
        out[k] = v
    return out


def upsert(key, id_value, fields, cfg=None):
    """Ghi các ô của dòng có ID; chưa có dòng thì thêm dòng mới. Không nối Sheet → bỏ qua."""
    cfg = _cfg(cfg)
    if not connected(cfg):
        return False
    fields = _clean(fields)
    idc = SCHEMA["tabs"][key]["id_col"]
    r = find_row(key, id_value, cfg)
    if r is None:
        fields = dict({idc: id_value}, **fields)
        row = _next_row(key, cfg)
    else:
        row = r["_r"]
        fields = {k: v for k, v in fields.items() if str(r.get(k, "")) != str(v)}
        if not fields:
            return True
    _queue(key, row, fields, cfg)
    return True


def append(key, fields, cfg=None):
    cfg = _cfg(cfg)
    if not connected(cfg):
        return False
    _queue(key, _next_row(key, cfg), _clean(fields), cfg)
    return True


def recap(vd, buoc, lam="", phien_ban="", gop_y="", qa="", quyet_dinh="", ghi_chu="", cfg=None, dedupe=True):
    """Một dòng ở 03 Recap dựng. dedupe: bỏ qua nếu y hệt dòng gần nhất cùng VD + Bước (chạy lại lệnh không sinh dòng thừa)."""
    cfg = _cfg(cfg)
    if not connected(cfg):
        return False
    sig = [buoc, lam, str(phien_ban), gop_y, qa, quyet_dinh]
    last_f = tdir(cfg) / "last-recap.json"
    last = read_json(last_f, {})
    if dedupe and last.get(f"{vd}|{buoc}") == sig:
        return True
    last[f"{vd}|{buoc}"] = sig
    write_json(last_f, last)
    return append("Recap", {"VD ID": vd, "Bước": buoc, "Phiên bản": phien_ban, "Ngày": now(), "Đã làm / đổi gì": lam,
                            "Góp ý người dùng": gop_y, "Kết quả video-qa": qa, "Quyết định": quyet_dinh, "Ghi chú": ghi_chu}, cfg)


def hint_push():
    cfg = _cfg()
    if cfg and connected(cfg):
        n = len(outbox(cfg)["ops"])
        if n:
            info(f"📝 Sheet: {n} lệnh ghi đang chờ → `va sheet push`.")


# ------------------------------------------------------------------ dùng trong các bước dựng

def vd_of(p):
    return p.meta.get("video_id")


def kenh(platform):
    return SCHEMA["kenh"].get(str(platform or "").strip().lower(), str(platform or "").strip().title() if platform else "")


def step(p, buoc, lam="", trang_thai=None, dang_lam=None, phien_ban="", viec=None, **kw):
    """Ghi một bước của dự án p: dòng Recap + cột Trạng thái / Bước đang làm ở tab 01. Không nối Sheet / dự án cũ chưa có VD → bỏ qua."""
    vd = vd_of(p)
    if not vd or not connected():
        return False
    fields = dict(viec or {})
    if trang_thai:
        fields["Trạng thái"] = trang_thai
    if dang_lam:
        fields["Bước đang làm"] = dang_lam
    if fields:
        upsert("Viec", vd, fields)
    if buoc:
        recap(vd, buoc, lam, phien_ban, **kw)
    hint_push()
    return True


def viec_fields(p, script_text=None):
    """Các ô tab 01 lấy từ project.json (dùng khi tạo / cập nhật dự án)."""
    m = p.meta
    b = m.get("brief", {})
    created = m.get("created") or ""
    f = {"Tên dự án": m.get("ten") or p.name, "Tháng": created[:7], "Brand": m.get("brand", ""),
         "Nguồn": "Agent 01 – Content" if m.get("ct") else "Trực tiếp", "CT ID": m.get("ct", ""), "TASK ID": m.get("task", ""),
         "Kênh": kenh(b.get("platform")), "Tỷ lệ": b.get("ratio", "9:16"),
         "Thời lượng mục tiêu": f"≤ {b['length']} giây" if b.get("length") else "", "Phong cách": b.get("style", ""),
         "Mục tiêu / CTA": b.get("goal", "")}
    if script_text:
        f["Brief / Kịch bản"] = (READ_ONLY + "\n" if m.get("ct") else "") + script_text.strip()
    return {k: v for k, v in f.items() if v != ""}


NHOM = {"footage": "Footage", "broll": "B-roll", "nhac": "Âm thanh", "sfx": "Âm thanh", "do-hoa": "Đồ hoạ động", "tham-khao": "Tham khảo"}


def _next_vs(cfg):
    ids = [r.get("VS ID", "") for r in cache("Source", cfg)["rows"]]
    ids += [op["values"].get("VS ID", "") for op in outbox(cfg)["ops"] if op["tab"] == "Source"]
    nums = [int(x[3:]) for x in ids if re.match(r"^VS-\d+$", str(x))]
    return f"VS-{(max(nums) + 1 if nums else 1):03d}"


def source(nhom, ten, fields=None, drive_id=None):
    """Thêm / cập nhật một dòng 02 Source. Khớp theo Drive File ID, rồi theo Nhóm + Tên."""
    cfg = _cfg()
    if not connected(cfg):
        return None
    label = NHOM.get(nhom, nhom)
    rows = cache("Source", cfg)["rows"]
    hit = next((r for r in rows if drive_id and r.get("Drive File ID") == drive_id), None) or \
        next((r for r in rows if r.get("Tên") == ten and r.get("Nhóm") == label), None)
    vs = hit["VS ID"] if hit else _next_vs(cfg)
    f = {"Nhóm": label, "Tên": ten, **(fields or {})}
    if drive_id:
        f["Drive File ID"] = drive_id
        f.setdefault("Link Drive", f"https://drive.google.com/file/d/{drive_id}/view")
    if not hit:
        f.setdefault("Trạng thái", "Chưa kiểm")
        f.setdefault("Quyền dùng", "Chưa rõ" if label == "Âm thanh" else "Nội bộ")
    upsert("Source", vs, f, cfg)
    return vs


# ------------------------------------------------------------------ lệnh

def opt(args, name, default=None):
    return args[args.index(name) + 1] if name in args and args.index(name) + 1 < len(args) else default


def connect(args):
    cfg = studio_config()
    url = opt(args, "--url") or die("va sheet connect --url <link Google Sheet>")
    sid = sheet_id_from_url(url) or die("Không đọc được mã Sheet từ link.")
    cfg.setdefault("tracker", {}).update({"spreadsheet_id": sid, "url": url.split("?")[0].split("#")[0], "schema": SCHEMA["phien_ban"]})
    save_studio_config(cfg)
    info(f"Đã nối Sheet {sid}. Tiếp: `va sheet pull-plan` → đọc → `va sheet pull …`.")
    return 0


def init_plan(args):
    """Lệnh tạo cấu trúc cho Sheet mới (đang có 1 tab mặc định sheetId 0)."""
    reqs = [{"updateSheetProperties": {"properties": {"sheetId": 0, "title": "00 Hướng dẫn",
                                                       "gridProperties": {"hideGridlines": True}},
                                        "fields": "title,gridProperties.hideGridlines"}},
            {"updateDimensionProperties": {"range": {"sheetId": 0, "dimension": "COLUMNS", "startIndex": 0, "endIndex": 1},
                                           "properties": {"pixelSize": 900}, "fields": "pixelSize"}},
            {"repeatCell": {"range": {"sheetId": 0, "startColumnIndex": 0, "endColumnIndex": 1},
                            "cell": {"userEnteredFormat": {"wrapStrategy": "WRAP", "verticalAlignment": "TOP"}},
                            "fields": "userEnteredFormat.wrapStrategy,userEnteredFormat.verticalAlignment"}}]
    for k, line in enumerate(SCHEMA["huong_dan"]):
        t = line[0]
        if k == 0 or (t and t.split(" (")[0].isupper()):
            reqs.append({"repeatCell": {"range": {"sheetId": 0, "startRowIndex": k, "endRowIndex": k + 1, "startColumnIndex": 0, "endColumnIndex": 1},
                                        "cell": {"userEnteredFormat": {"textFormat": {"bold": True, "fontSize": 14 if k == 0 else 11}}},
                                        "fields": "userEnteredFormat.textFormat.bold,userEnteredFormat.textFormat.fontSize"}})
    purple = {"red": 0.545, "green": 0.361, "blue": 0.965}
    light = {"red": 0.953, "green": 0.933, "blue": 1.0}
    values = [{"range": "'00 Hướng dẫn'!A1", "values": SCHEMA["huong_dan"]}]
    for i, key in enumerate(TAB_KEYS, 1):
        tab = SCHEMA["tabs"][key]
        cols = tab["columns"]
        n = len(cols)
        reqs.append({"addSheet": {"properties": {"sheetId": i, "title": tab["title"], "index": i,
                                                 "gridProperties": {"rowCount": 1000, "columnCount": n, "frozenRowCount": HDR}}}})
        reqs.append({"repeatCell": {"range": {"sheetId": i, "startRowIndex": 0, "endRowIndex": 1, "startColumnIndex": 0, "endColumnIndex": 1},
                                    "cell": {"userEnteredFormat": {"textFormat": {"bold": True, "fontSize": 14}}},
                                    "fields": "userEnteredFormat.textFormat"}})
        reqs.append({"repeatCell": {"range": {"sheetId": i, "startRowIndex": HDR - 1, "endRowIndex": HDR, "startColumnIndex": 0, "endColumnIndex": n},
                                    "cell": {"userEnteredFormat": {"textFormat": {"bold": True, "foregroundColorStyle": {"rgbColor": {"red": 1, "green": 1, "blue": 1}}},
                                                                   "backgroundColorStyle": {"rgbColor": purple}, "wrapStrategy": "WRAP",
                                                                   "verticalAlignment": "MIDDLE"}},
                                    "fields": "userEnteredFormat.textFormat,userEnteredFormat.backgroundColorStyle,userEnteredFormat.wrapStrategy,userEnteredFormat.verticalAlignment"}})
        reqs.append({"repeatCell": {"range": {"sheetId": i, "startRowIndex": HDR, "endRowIndex": 1000, "startColumnIndex": 0, "endColumnIndex": n},
                                    "cell": {"userEnteredFormat": {"wrapStrategy": "WRAP", "verticalAlignment": "TOP"}},
                                    "fields": "userEnteredFormat.wrapStrategy,userEnteredFormat.verticalAlignment"}})
        reqs.append({"repeatCell": {"range": {"sheetId": i, "startRowIndex": HDR, "endRowIndex": 1000, "startColumnIndex": 0, "endColumnIndex": 1},
                                    "cell": {"userEnteredFormat": {"textFormat": {"bold": True}, "backgroundColorStyle": {"rgbColor": light}}},
                                    "fields": "userEnteredFormat.textFormat,userEnteredFormat.backgroundColorStyle"}})
        reqs.append({"updateDimensionProperties": {"range": {"sheetId": i, "dimension": "COLUMNS", "startIndex": 0, "endIndex": n},
                                                   "properties": {"pixelSize": 130}, "fields": "pixelSize"}})
        for c, name in enumerate(cols):
            if name in tab["widths"]:
                reqs.append({"updateDimensionProperties": {"range": {"sheetId": i, "dimension": "COLUMNS", "startIndex": c, "endIndex": c + 1},
                                                           "properties": {"pixelSize": tab["widths"][name]}, "fields": "pixelSize"}})
            if name in tab["enums"]:
                reqs.append({"setDataValidation": {"range": {"sheetId": i, "startRowIndex": HDR, "endRowIndex": 1000, "startColumnIndex": c, "endColumnIndex": c + 1},
                                                   "rule": {"condition": {"type": "ONE_OF_LIST", "values": [{"userEnteredValue": v} for v in tab["enums"][name]]},
                                                            "strict": False, "showCustomUi": True}}})
        last = col_letter(n - 1)
        values.append({"range": f"'{tab['title']}'!A1:{last}{HDR}", "values": [[tab["title"]] + [""] * (n - 1), [tab["mo_ta"]] + [""] * (n - 1), cols]})
        if key == "TieuChuan":
            values.append({"range": f"'{tab['title']}'!A{HDR + 1}", "values": SCHEMA["tieu_chuan"]})
    plan = {"spreadsheet_id": (studio_config().get("tracker") or {}).get("spreadsheet_id", "<id>"),
            "update_spreadsheet": reqs, "update_values": values}
    out = tdir() / "init-plan.json"
    write_json(out, plan)
    info(f"Kế hoạch tạo cấu trúc → {out}")
    info(f"  1 lệnh update_spreadsheet ({len(reqs)} yêu cầu) + {len(values)} lệnh update_values.")
    info("Claude: đọc file đó, chạy update_spreadsheet (requests) rồi lần lượt update_values (range, values). Chỉ dùng cho Sheet MỚI.")
    if "--in" in args:
        print(json.dumps(plan, ensure_ascii=False))
    return 0


def pull_plan(args):
    cfg = studio_config()
    sid = (cfg.get("tracker") or {}).get("spreadsheet_id") or die("Chưa nối Sheet (`va sheet connect --url …`).")
    info(f"Claude: get_values cho từng vùng (spreadsheetId {sid}), lưu nguyên kết quả JSON ra file rồi `va sheet pull <Tab> --file …`:")
    for key in TAB_KEYS if not args else args:
        tab = SCHEMA["tabs"][key]
        info(f"  {key:10s} → '{tab['title']}'!A{HDR}:{col_letter(len(tab['columns']) + 4)}")
    ob = outbox(cfg)["ops"]
    if ob:
        warn(f"Còn {len(ob)} lệnh ghi chưa push — push trước khi pull để không mất thay đổi.")
    return 0


def pull(args):
    if not args or args[0] not in TAB_KEYS or "--file" not in args:
        die("va sheet pull <Viec|Source|Recap|TieuChuan> --file <kết quả get_values.json>")
    key = args[0]
    raw = read_json(opt(args, "--file"))
    vals = raw.get("values", raw) if isinstance(raw, dict) else raw
    if not vals:
        die("File không có dữ liệu (values).")
    hdr = [str(h).strip() for h in vals[0]]
    need = SCHEMA["tabs"][key]["columns"]
    missing = [c for c in need if c not in hdr]
    if missing:
        warn(f"Tab {title(key)} thiếu cột: {', '.join(missing)} — agent sẽ không ghi các cột này. Người dùng đổi tên cột? Báo lại.")
    rows = []
    for i, line in enumerate(vals[1:], HDR + 1):
        if not any(str(x).strip() for x in line):
            continue
        r = {hdr[k]: line[k] for k in range(min(len(hdr), len(line))) if hdr[k]}
        r["_r"] = i
        rows.append(r)
    write_json(tdir() / f"{key}.json", {"headers": hdr, "rows": rows, "pulled": now()})
    info(f"Đã nạp {len(rows)} dòng từ {title(key)}.")
    return 0


def push(args):
    cfg = studio_config()
    sid = (cfg.get("tracker") or {}).get("spreadsheet_id") or die("Chưa nối Sheet.")
    ob = outbox(cfg)
    if "--xong" in args:
        n = int(opt(args, "--xong"))
        ob["ops"] = ob["ops"][n:]
        save_outbox(ob, cfg)
        info(f"Đã đánh dấu {n} lệnh. Còn {len(ob['ops'])}.")
        return 0
    if not ob["ops"]:
        info("Không có gì cần ghi.")
        return 0
    limit = int(opt(args, "--toi-da", 12))
    calls = []
    for op in ob["ops"][:limit]:
        hdr = headers(op["tab"], cfg)
        idx = {h: i for i, h in enumerate(hdr)}
        cells = sorted((idx[k], v) for k, v in op["values"].items() if k in idx)
        skipped = [k for k in op["values"] if k not in idx]
        if skipped:
            warn(f"{title(op['tab'])}: không có cột {', '.join(skipped)} — bỏ qua.")
        groups, cur = [], []  # gom các cột liền nhau thành một vùng
        for c, v in cells:
            if cur and c != cur[-1][0] + 1:
                groups.append(cur)
                cur = []
            cur.append((c, v))
        if cur:
            groups.append(cur)
        rng = []
        for g in groups:
            a, b = col_letter(g[0][0]), col_letter(g[-1][0])
            rng.append({"range": f"'{title(op['tab'])}'!{a}{op['row']}:{b}{op['row']}", "values": [[v for _, v in g]]})
        calls.append({"op": len(calls) + 1, "update_values": rng})
    plan = {"spreadsheetId": sid, "calls": calls, "con_lai": max(0, len(ob["ops"]) - limit)}
    print(json.dumps(plan, ensure_ascii=False, indent=1))
    info(f"\nClaude: với mỗi phần tử trong calls, chạy update_values cho từng range. Xong → `va sheet push --xong {len(calls)}`"
         + (f" rồi `va sheet push` tiếp ({plan['con_lai']} lệnh nữa)." if plan["con_lai"] else "."))
    return 0


def _key_of(id_value):
    return "Source" if str(id_value).startswith("VS-") else "Viec"


def show(args):
    if not args:
        die("va sheet show <ID>")
    key = _key_of(args[0])
    r = find_row(key, args[0])
    if not r:
        die(f"Không thấy {args[0]} trong bộ đệm {title(key)} (pull lại?).")
    print(json.dumps(r, ensure_ascii=False, indent=1))
    return 0


def set_(args):
    if len(args) < 2:
        die('va sheet set <ID> "Cột=giá trị" …')
    fields = dict(a.split("=", 1) for a in args[1:])
    if not upsert(_key_of(args[0]), args[0], fields):
        die("Chưa nối Sheet.")
    info(f"Đã xếp hàng ghi {len(fields)} ô cho {args[0]}.")
    hint_push()
    return 0


def status(args):
    cfg = studio_config()
    t = cfg.get("tracker") or {}
    if not t.get("spreadsheet_id"):
        info("Chưa nối Sheet Hệ thống Dựng video (`va sheet connect --url …`).")
        return 0
    info(f"Sheet: {t.get('url')}")
    for key in TAB_KEYS:
        c = cache(key, cfg)
        info(f"  {title(key):20s} {len(c['rows'])} dòng · đọc lần cuối {c['pulled'] or 'chưa'}")
    info(f"  Lệnh ghi đang chờ: {len(outbox(cfg)['ops'])}")
    return 0


def recap_cmd(args):
    if not args or "--buoc" not in args:
        die('va sheet recap <ten|VD-ID> --buoc <Bước> [--lam "…"] [--gop-y "…"] [--qa "…"] [--quyet-dinh …] [--trang-thai …] [--v N]')
    buoc = opt(args, "--buoc")
    allowed = SCHEMA["tabs"]["Recap"]["enums"]["Bước"]
    if buoc not in allowed:
        die(f"--buoc phải là một trong: {', '.join(allowed)}")
    target = args[0]
    if re.match(r"^VD-\d{6}-\d{2,3}$", target):
        vd = target
    else:
        from common import Project
        vd = Project(target).meta.get("video_id") or die(f"Dự án {target} chưa có mã VD.")
    if not connected():
        die("Chưa nối Sheet.")
    if opt(args, "--trang-thai"):
        upsert("Viec", vd, {"Trạng thái": opt(args, "--trang-thai")})
    recap(vd, buoc, opt(args, "--lam", ""), opt(args, "--v", ""), opt(args, "--gop-y", ""), opt(args, "--qa", ""),
          opt(args, "--quyet-dinh", ""), opt(args, "--ghi-chu", ""), dedupe=False)
    info("Đã xếp hàng một dòng Recap.")
    hint_push()
    return 0


def main(args):
    if not args:
        print(__doc__)
        return 0
    return {"connect": connect, "init-plan": init_plan, "pull-plan": pull_plan, "pull": pull, "push": push,
            "show": show, "set": set_, "status": status, "recap": recap_cmd}.get(args[0], lambda a: die(__doc__))(args[1:])


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]) or 0)
