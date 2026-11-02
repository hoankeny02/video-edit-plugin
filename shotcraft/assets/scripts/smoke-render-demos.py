#!/usr/bin/env python3
"""smoke-render-demos.py — kiểm thử smoke render cho demo.

Chặn lỗ hổng "biên dịch được nhưng không chạy được": CI hiện chỉ chạy tsc biên dịch, không kiểm tra demo có
render thật được không. Script này quét mọi demo có export thời lượng (`_DURATION` / `_DUR`),
tự sinh một Root tạm đăng ký tất cả, rồi lần lượt render frame đầu, khẳng định file đầu ra không rỗng,
render không crash.

Cách dùng (từ gốc repo):
    python3 assets/scripts/smoke-render-demos.py [--subset a,b,c] [--list]

Điều kiện tiên quyết:
    - template/ đã `npm install` (remotion 4.0.484)
    - @remotion/motion-blur mà demos/ dùng đã cài vào template (cài tạm khi chạy CI)
    - Demo cần texture: các file của demos/_textures/ đã được copy sang
      template/public/textures/live/ (script tự copy những file còn thiếu)
    - Demo cần mp4 tài nguyên (như clipcard-looping): bỏ qua và báo cáo, không tính là thất bại

Mã thoát: tất cả qua là 0; có demo render thất bại là 1 (liệt kê danh sách thất bại).
"""

import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
TEMPLATE = ROOT / 'template'
TEMPLATE_SRC = TEMPLATE / 'src'
TEXTURES_SRC = ROOT / 'demos' / '_textures'
TEXTURES_DST = TEMPLATE / 'public' / 'textures' / 'live'
DUR_PAT = re.compile(r'export const (\w+_DURATION|\w+_DUR)\s*=')

# Demo cần mp4 thật, không tự sinh được (bỏ qua, script chỉ báo cáo)
MATERIAL_REQUIRED = {'ClipCardLooping'}


def find_demos():
    """Trả về [(đường dẫn, tên export thời lượng, tên component)], sắp theo đường dẫn."""
    out = []
    for f in sorted((ROOT / 'demos').rglob('*.tsx')):
        # Cảnh quay đã gỡ chỉ được giữ cho dự án cũ của workbench, không trở lại làm mẫu của thư viện cảnh quay hiện tại.
        if '_legacy' in f.relative_to(ROOT / 'demos').parts:
            continue
        src = f.read_text(encoding='utf-8')
        m = DUR_PAT.search(src)
        if not m:
            continue
        durname = m.group(1)
        stem = f.stem
        # Export của component phải thực sự tồn tại (`export const <stem>` và là component chứ không phải hằng số).
        # Dùng regex khớp chính xác, tránh nhận nhầm khi tên file xuất hiện trong chú thích/chuỗi.
        if not re.search(rf'export const {re.escape(stem)}\s*:\s*React\.FC\s*=', src):
            continue
        out.append((f, durname, stem))
    return out


def write_smoke_root(demos):
    """Sinh template/src/smoke-root.tsx đăng ký tất cả demo."""
    lines = ["import { Composition, registerRoot } from 'remotion';"]
    regs = []
    for f, durname, stem in demos:
        rel = os.path.relpath(f, TEMPLATE_SRC).replace('.tsx', '')
        lines.append(f"import {{ {stem}, {durname} }} from '{rel}';")
        regs.append(
            f'  <Composition id="{stem}" component={{{stem}}} '
            f'durationInFrames={{{durname}}} fps={{30}} width={{1920}} '
            f'height={{1080}} />'
        )
    lines.append('export const Root: React.FC = () => (<>')
    lines += regs
    lines.append('</>);')
    lines.append('registerRoot(Root);')
    (TEMPLATE_SRC / 'smoke-root.tsx').write_text('\n'.join(lines) + '\n', encoding='utf-8')


def ensure_textures():
    """Copy texture ảnh của demos/_textures sang template/public/textures/live.
    Chỉ copy ảnh (.png/.jpg/.webp), bỏ qua file dữ liệu như layout.json — chúng được
    import vào TS, không phải texture lúc chạy."""
    if not TEXTURES_SRC.exists():
        return 0
    os.makedirs(TEXTURES_DST, exist_ok=True)
    IMG_EXT = {'.png', '.jpg', '.jpeg', '.webp'}
    copied = 0
    for f in TEXTURES_SRC.iterdir():
        if f.is_file() and f.suffix.lower() in IMG_EXT and not (TEXTURES_DST / f.name).exists():
            shutil.copy2(f, TEXTURES_DST / f.name)
            copied += 1
    return copied


def render_one(stem, out_dir):
    """Render frame đầu của một demo, trả về (ok, đường dẫn đầu ra hoặc thông báo lỗi)."""
    out = out_dir / f'{stem}.png'
    r = subprocess.run(
        ['npx', 'remotion', 'still', 'src/smoke-root.tsx', stem,
         '--frame=0', str(out), '--log=error'],
        cwd=TEMPLATE,
        capture_output=True,
        text=True,
    )
    if r.returncode != 0:
        return False, r.stderr[-400:]
    if not out.exists() or out.stat().st_size == 0:
        return False, 'rendered but empty output'
    return True, None


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--subset', help='tên component cách nhau bằng dấu phẩy, chỉ render những cái này')
    ap.add_argument('--list', action='store_true', help='chỉ liệt kê demo render được')
    args = ap.parse_args()

    demos = find_demos()
    if args.list:
        for _, _, stem in demos:
            print(stem)
        return 0

    if args.subset:
        wanted = set(args.subset.split(','))
        available = {s for _, _, s in demos}
        unknown = wanted - available
        if unknown:
            print(f'error: subset có demo không tìm thấy: {sorted(unknown)}')
            return 1
        demos = [(f, d, s) for f, d, s in demos if s in wanted]

    # Lọc các demo cần tài nguyên
    skip = [(f, d, s) for f, d, s in demos if s in MATERIAL_REQUIRED]
    run = [(f, d, s) for f, d, s in demos if s not in MATERIAL_REQUIRED]

    print(f'Quét được {len(demos)} demo có export thời lượng; '
          f'bỏ qua (cần tài nguyên) {len(skip)}; sẽ render {len(run)}')
    if skip:
        print(f'  Bỏ qua: {", ".join(s for _, _, s in skip)}')

    write_smoke_root(run)
    ensure_textures()

    with tempfile.TemporaryDirectory() as tmp:
        out_dir = Path(tmp)
        failed = []
        for f, durname, stem in run:
            ok, err = render_one(stem, out_dir)
            if ok:
                print(f'  ✓ {stem}')
            else:
                print(f'  ✗ {stem}: {err}')
                failed.append(stem)

    # Dọn smoke-root đã sinh
    (TEMPLATE_SRC / 'smoke-root.tsx').unlink(missing_ok=True)

    if failed:
        print(f'\nThất bại {len(failed)}: {failed}')
        return 1
    print(f'\nTất cả {len(run)} demo render frame đầu thành công ✓')
    return 0


if __name__ == '__main__':
    sys.exit(main())
