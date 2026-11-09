---
name: editor
description: Mở Editor RBL trên trình duyệt để người dùng tự chỉnh video đã dựng (chữ, đồ hoạ, màu, vị trí, thời điểm, cảnh/Storyboard, B-roll, tiếng, nhạc, màu da, phụ đề, cắt bằng chữ, tốc độ, zoom, tỉ lệ khung) rồi xuất — không tốn token; và làm theo ghi chú / yêu cầu "Nhờ AI" người dùng để lại trong editor; bàn giao. Dùng khi người dùng gõ /video-edit:editor, nói "mở editor", "cho tôi tự sửa video", "chỉnh tay clip X", "làm theo ghi chú trong editor", "làm theo yêu cầu trong editor", "bàn giao clip X", hoặc sau bản xem thử của /video-edit:edit-video.
allowed-tools: Bash(va:*), Bash(${CLAUDE_PLUGIN_ROOT}/bin/va:*), Read, Write, Edit
---

# Editor RBL

Lệnh `va` = `${CLAUDE_PLUGIN_ROOT}/bin/va`. Chạy trong thư mục studio. Dự án phải đã dựng (có `work/timeline.json`).

## A. Mở editor
1. Chưa rõ dự án → `va status` liệt kê, hỏi người dùng chọn (1 câu).
2. Chạy **nền**: `va editor <ten> --no-open` (cổng 5188, bận thì tự lên 5189…). Đọc dòng "Editor: http://localhost:…" trong log.
   - Có ô trình duyệt của app → mở URL đó bằng preview_start với `url`. Không có → chạy lại không kèm `--no-open` để mở trình duyệt mặc định.
   - Video 4K / HEVC / HDR → editor tự tạo **bản xem nhẹ** (chỉ để xem; bản xuất vẫn dùng video gốc). `--proxy` để luôn tạo.
3. Báo người dùng 2–3 câu: chỗ sửa nhanh (bấm thẳng vào chữ trên video, tab Cảnh/Lời thoại/Kho bên trái, tab Chỉnh/Âm/Màu/Phụ đề bên phải, 🎬 Storyboard, 🎨 Màu chủ đạo), **Lưu** (⌘S) rồi **Xuất video**. Mọi chỉnh sửa trong editor không tốn token.
4. Lần đầu mở, editor tự nâng `timeline.json` lên bản 2 (bản cũ ở `work/timeline.v1.json`), tự chia cảnh, tự quét khuôn mặt (`work/faces.json`).

## B. "Làm theo ghi chú / yêu cầu trong editor"
Đọc `work/timeline.json` (luôn đọc lại — editor có thể vừa lưu):
- `scenes[].note` → sửa đúng cảnh đó theo ghi chú, xong xoá `note`.
- `scenes[].ai_request` → **không thay bố cục đang dùng**: dựng 1–2 phương án vào `scenes[].variants` dạng `{"label", "layout": "<tên tiếng Việt>", "ai": true, "graphics": [...], "broll": [...]}` (phần tử neo theo từ trong cảnh, định dạng như `graphics[]`/`broll[]`, xem skill motion/broll), đặt `ai_layout: true`, xoá `ai_request`.
- **Không đè phần tử `edited: true` hoặc `locked: true`** trừ khi người dùng nói rõ.
- Lưu bằng `timeline_v2.save(work_dir, tl, base_rev)` (tăng `rev`, lưu lịch sử); đặt `editor.banner` = 1 câu tóm tắt việc đã làm. Nhắc người dùng tải lại trang editor.

## C. Định dạng chính (xem `engine/scripts/timeline_v2.py`)
- Cắt/tốc độ/khung hình: `work/cut-plan.json` (`cuts`, `speed`, `speeds`, `zooms`) → `va apply-cuts`.
- Màu: `timeline.color` · Âm thanh: `timeline.audio`, `timeline.music` · Phụ đề: `captions.override`, `captions.keys`, `captions.fixes`.
- Tiếng đặt riêng: `timeline.sounds[]` · Tỉ lệ khung: `editor.aspect` (9:16 · 4:5 · 1:1 · 16:9).
- Mẫu dùng lại của brand: `brand-kit/<brand>/editor-mau.json`.

## C2. Tự động trong editor (bảng phải, khi chưa chọn gì)
Gợi ý đồ hoạ theo lời nói · Kiểm tra & tự sửa (điểm 0–100) · Template cả video (áp / lưu dự án thành template).
Người dùng nói "viết lại chữ template theo lời" → làm theo `work/template-fit.md`.

## D. Bàn giao
Nút **✅ Bàn giao** trong editor chạy: `va approve` (người duyệt người dùng nhập) → `va render <ten>` (output/final.mp4) → `va hoc <ten>` (học gu từ phần đã sửa) → `va drive publish <ten>` nếu studio đã nối Drive.
Sau đó làm tiếp phần Drive như skill **drive** mục D (người dùng kéo file lên, `va drive link … --kiem` đối chiếu) — chưa đối chiếu thì KHÔNG báo đã bàn giao.

## Nguyên tắc
- Không tự bấm Lưu / Xuất / Bàn giao thay người dùng trong editor.
- Không sửa `input/` hay brand kit (trừ `editor-mau.json` do người dùng lưu mẫu).
- Tắt editor: dừng tiến trình `va editor` đã chạy nền khi người dùng xong việc.
