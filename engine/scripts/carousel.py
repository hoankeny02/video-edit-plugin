"""Bước 5: video → carousel. Đọc work/carousel.json → HTML/CSS theo brand.json → PNG 1080×1350 bằng Playwright.

  va carousel-text <ten>    in lời thoại theo câu (kèm giây gốc) để Claude viết nội dung slide
  va carousel <ten>         dựng output/carousel/slide-01.png … + tong-quan.png (ảnh xem nhanh cả bộ)

work/carousel.json:
{
  "handle": "@tenkenh",
  "slides": [
    {"type": "hook",  "kicker": "3 MẸO", "title": "Làm video ngắn **giữ chân** người xem", "body": "…", "frame": 1.2},
    {"type": "point", "number": 1, "title": "…", "body": "…", "frame": 6.0},
    {"type": "list",  "title": "…", "items": ["…", "…"], "icon": "check"},
    {"type": "stat",  "value": "60s", "title": "…", "body": "…"},
    {"type": "quote", "quote": "…", "author": "…"},
    {"type": "cta",   "title": "…", "body": "…", "button": "THEO DÕI"}
  ]
}
- **chữ** = tô màu nhấn.  "frame": giây trong video GỐC (raw) → lấy khung hình làm ảnh (hook: ảnh nền; point: ảnh minh hoạ).
  "image": "input/broll/x.png" → dùng ảnh có sẵn.
"""
import argparse
import html
import json
import re
import sys
from pathlib import Path

from common import ENGINE, Project, die, fmt_time, info, remotion_dir, run, tool

ICONS = {"check": lambda i: "✓", "number": lambda i: str(i + 1), "dot": lambda i: "•", "cross": lambda i: "✕"}


def rich(text):
    t = html.escape(str(text or ""))
    t = re.sub(r"\*\*(.+?)\*\*", r"<mark>\1</mark>", t)
    return t.replace("\n", "<br>")


def mix_paper(hex_color):
    """Nền sáng ấm, pha nhẹ màu chủ đạo."""
    h = hex_color.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    m = lambda c: round(c * 0.05 + 250 * 0.95)
    return f"#{m(r):02x}{m(g):02x}{m(b):02x}"


def frame_image(p, t):
    out = p.work / "carousel-frames" / f"frame-{t:.2f}.jpg"
    out.parent.mkdir(exist_ok=True)
    if not out.exists():
        run([tool("ffmpeg"), "-y", "-ss", f"{t}", "-i", str(p.raw), "-frames:v", "1", "-q:v", "2", str(out)])
    return out


def image_of(p, s):
    if s.get("image"):
        f = p.dir / s["image"]
        if not f.exists():
            die(f"Không thấy ảnh {s['image']}")
        return f.as_uri()
    if s.get("frame") is not None:
        return frame_image(p, float(s["frame"])).as_uri()
    return None


def slide_html(p, s, k, n, data, brand):
    t = s.get("type", "point")
    dark = {"hook": "dark", "cta": "brand"}.get(t, "")
    img = image_of(p, s)
    logo = brand.get("logo") and (Path(brand["_dir"]) / brand["logo"]["file"])
    top = (f'<img class="logo" src="{logo.as_uri()}">' if logo and logo.exists()
           else f'<div class="brandname">{html.escape(brand.get("name", ""))}</div>')
    top = f'<div class="top">{top}<div></div></div>'
    last = k == n
    footer = (f'<div class="footer"><div class="handle">{html.escape(data.get("handle", ""))}</div>'
              + ('<div class="page">' + f"{k}/{n}" + "</div>" if last else '<div class="swipe">Vuốt →</div>')
              + "</div>")
    body = f'<div class="body fit">{rich(s["body"])}</div>' if s.get("body") else ""
    bg = ""
    if t == "hook":
        if img:
            bg = f'<div class="bg-photo" style="background-image:url(\'{img}\')"></div>'
        kicker = f'<div class="kicker">{rich(s["kicker"])}</div>' if s.get("kicker") else ""
        inner = f'<div class="content">{kicker}<div class="title fit">{rich(s["title"])}</div>{body}</div>'
    elif t == "point":
        num = f'<div class="num">{html.escape(str(s["number"]))}</div>' if s.get("number") is not None else ""
        photo = f'<div class="photo" style="background-image:url(\'{img}\')"></div>' if img else ""
        inner = f'{num}<div class="title fit">{rich(s["title"])}</div>{body}{photo}'
    elif t == "list":
        icon = ICONS.get(s.get("icon", "check"), ICONS["check"])
        items = "".join(f'<div class="item"><div class="ic">{icon(i)}</div><div>{rich(it)}</div></div>'
                        for i, it in enumerate(s["items"]))
        inner = f'<div class="title fit">{rich(s["title"])}</div><div class="items">{items}</div>'
    elif t == "stat":
        inner = (f'<div class="content"><div class="value fit-1line">{rich(s["value"])}</div>'
                 f'<div class="title">{rich(s.get("title", ""))}</div>{body}</div>')
    elif t == "quote":
        author = f'<div class="author">— {html.escape(s["author"])}</div>' if s.get("author") else ""
        inner = f'<div class="mark-q">“</div><div class="title fit">{rich(s["quote"])}</div>{author}'
    elif t == "cta":
        btn = f'<div class="button">{html.escape(s.get("button", "THEO DÕI"))}</div>'
        hb = f'<div class="handle-big">{html.escape(data.get("handle", ""))}</div>' if data.get("handle") else ""
        inner = f'<div class="content"><div class="title fit">{rich(s["title"])}</div>{body}{btn}{hb}</div>'
    else:
        die(f"Slide {k}: không có kiểu '{t}' (hook/point/list/stat/quote/cta)")
    return f'<section class="slide {t} {dark}" id="s{k}">{bg}{top}{inner}{footer}</section>'


FIT_JS = """
() => {
  // Co chữ cho vừa khung: giảm cỡ tới khi không tràn
  for (const el of document.querySelectorAll('.fit')) {
    let size = parseFloat(getComputedStyle(el).fontSize);
    const max = parseFloat(getComputedStyle(el).maxHeight) || el.parentElement.clientHeight;
    while (el.scrollHeight > max + 2 && size > 28) { size -= 2; el.style.fontSize = size + 'px'; }
  }
  for (const el of document.querySelectorAll('.fit-1line')) {
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.parentElement.clientWidth && size > 60) { size -= 4; el.style.fontSize = size + 'px'; }
  }
  // Báo slide nào vẫn tràn khung
  return [...document.querySelectorAll('.slide')].filter(s => {
    const r = s.getBoundingClientRect();
    return [...s.querySelectorAll('.title,.body,.items,.content')].some(e => e.getBoundingClientRect().bottom > r.bottom - 140);
  }).map(s => s.id);
}
"""


def build(p):
    data = p.read_json("work/carousel.json")
    brand = p.brand
    fontsource = remotion_dir() / "node_modules" / "@fontsource" / "be-vietnam-pro"
    data.setdefault("handle", brand.get("handle", ""))
    if not data["handle"]:
        data["handle"] = brand.get("handle", "")
    slides = data["slides"]
    if not 3 <= len(slides) <= 12:
        info(f"⚠️ Có {len(slides)} slide — nên 6–10.")
    c = brand["colors"]
    font = brand["font"]
    font_css = "".join(f'<link rel="stylesheet" href="{(fontsource / f"{w}.css").as_uri()}">' for w in (500, 600, 700, 800, 900))
    if font.get("file"):
        font_css += f"<style>@font-face{{font-family:'{font['family']}';src:url('{(Path(brand['_dir']) / font['file']).as_uri()}')}}</style>"
    css_vars = (f":root{{--primary:{c['primary']};--secondary:{c['secondary']};--highlight:{c['highlight']};"
                f"--dark:{c.get('dark', '#111')};--ink:{c.get('dark', '#111')};--accent:{c['primary']};"
                f"--paper:{mix_paper(c['primary'])};--font:'{font['family']}'}}")
    n = len(slides)
    body = "".join(slide_html(p, s, k, n, data, brand) for k, s in enumerate(slides, 1))
    page = (f'<!doctype html><html lang="vi"><head><meta charset="utf-8">{font_css}'
            f'<link rel="stylesheet" href="{(ENGINE / "carousel" / "style.css").as_uri()}"><style>{css_vars}</style></head>'
            f"<body>{body}</body></html>")
    html_file = p.work / "carousel.html"
    html_file.write_text(page, encoding="utf-8")

    out = p.output / "carousel"
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("slide-*.png"):
        old.unlink()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1350}, device_scale_factor=1)
        pg.goto(html_file.as_uri())
        pg.evaluate("document.fonts.ready")
        pg.wait_for_load_state("networkidle")
        overflow = pg.evaluate(FIT_JS)
        files = []
        for k in range(1, n + 1):
            f = out / f"slide-{k:02d}.png"
            pg.locator(f"#s{k}").screenshot(path=str(f))
            files.append(f)
        b.close()
    for sid in overflow:
        info(f"⚠️ Slide {sid[1:]} có chữ sát/tràn chân trang — rút gọn nội dung.")
    cols = min(n, 5)
    rows = (n + cols - 1) // cols
    inputs = sum((["-i", str(f)] for f in files), [])
    layout = "|".join(f"{'+'.join(['w0'] * (k % cols)) or '0'}_{'+'.join(['h0'] * (k // cols)) or '0'}" for k in range(n))
    run([tool("ffmpeg"), "-y", *inputs, "-filter_complex",
         f"xstack=inputs={n}:layout={layout}:fill=0x222222,scale=iw/4:-2", str(out / "tong-quan.png")])
    info(f"Đã xuất {n} slide 1080×1350 → output/carousel/  (xem nhanh: tong-quan.png)")


def text(p):
    tl = p.read_json("work/timeline.json")
    from broll import sentences
    words = {w["i"]: w for w in tl["words"]}
    for s in sentences(tl):
        print(f"[gốc {fmt_time(words[s['word_from']]['src_start'])}] {s['text']}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("action", choices=["build", "text"])
    ap.add_argument("project")
    a = ap.parse_args()
    p = Project(a.project)
    build(p) if a.action == "build" else text(p)


if __name__ == "__main__":
    main()
