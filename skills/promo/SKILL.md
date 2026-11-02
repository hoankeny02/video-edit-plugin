---
name: promo
description: Làm video quảng cáo / giới thiệu sản phẩm số (website, app, phần mềm, landing page, khoá học online) KHÔNG cần footage quay — chụp trang thật, chọn cảnh động từ thư viện shot card, dựng bằng Remotion, cắt theo nhạc, tiếng hiệu ứng, kiểm từng khung — qua skill ngoài video-shotcraft. Dùng khi người dùng nói "làm video promo sản phẩm", "video giới thiệu website/app", "video ra mắt tính năng", "launch film", "dùng shot card …", "làm giống cảnh … trong gallery shotcraft", "tìm tiếng hiệu ứng cho video sản phẩm".
argument-hint: <link web / thư mục dự án / ảnh chụp sản phẩm>
allowed-tools: Bash, Read, Write, Edit, Agent, Skill
---

# Video promo sản phẩm (qua video-shotcraft)

Phân vai với các skill khác của video-edit:
- **Có video thô người nói** (talking-head, buổi học, review) → `edit-video` (cắt vấp, phụ đề, B-roll, motion). Không dùng skill này.
- **Không có footage, chỉ có sản phẩm số** (web, app, dashboard, landing page) → skill này.
- Muốn **một cảnh động lẻ** kiểu shot card chèn vào video talking-head → làm cảnh đó bằng skill này, xuất MP4,
  rồi đưa vào `broll` như một clip B-roll.

## Bước 0 — Kiểm tra đã cài video-shotcraft
`ls ~/.claude/skills/video-shotcraft/SKILL.md`. Chưa có → hỏi người dùng có muốn cài không (tải ~100 MB từ
https://github.com/Vincentwei1021/video-shotcraft, giấy phép Apache-2.0). Đồng ý thì:
```bash
git clone https://github.com/Vincentwei1021/video-shotcraft.git "$HOME/video-shotcraft"
mkdir -p ~/.claude/skills && ln -s "$HOME/video-shotcraft" ~/.claude/skills/video-shotcraft
cd "$HOME/video-shotcraft/template" && npm ci
```
Cần Node 18+ (`node -v`) và FFmpeg (dùng chung runtime `~/.video-agent` nếu đã chạy `va doctor`).

## Bước 1 — Brief (hỏi gộp 1 lần, chỉ hỏi phần còn thiếu)
- **Sản phẩm**: link web chạy được, thư mục dự án (có `npm run dev`) hoặc bộ ảnh chụp màn hình.
- **Khung hình**: 9:16 1080×1920 (TikTok/Reels/Shorts — mặc định) hay 16:9 1920×1080 (YouTube, web, slide).
  Mẫu Ink Press của shotcraft chỉ có 16:9; muốn 9:16 thì dùng chế độ tự do và báo trước điều này.
- **Brand**: brand trong `brand-kit/` của studio (nếu có) — lấy màu, font, logo, giọng văn từ `brand.json`/`brand.md`.
- **Độ dài**, **thông điệp chính / CTA**, **nhạc nền** (file riêng hay chọn trong 5 bài có sẵn của shotcraft).
- **Chế độ**: dùng mẫu Ink Press / tự do (agent tự quyết, chạy liền) / cùng làm (duyệt brief → hướng hình → map cảnh → storyboard).
  Người dùng đã nói "cứ làm luôn" = chế độ tự do.

## Bước 2 — Chạy video-shotcraft
Gọi skill `video-shotcraft` (Skill tool) với brief trên và làm theo đúng quy trình của nó (tài liệu gốc viết tiếng
Trung — đọc hiểu rồi làm, mọi trao đổi với người dùng bằng tiếng Việt). Đặt dự án tại
`<studio>/promo/<ten>/` (tên chữ thường không dấu, gạch ngang). **Quy tắc RBL đè lên quy tắc gốc:**

1. **Chữ trên video tiếng Việt**, có dấu đầy đủ; font phải hiển thị đủ dấu (mặc định Be Vietnam Pro nếu brand không
   chỉ định). Tiêu đề **không viết hoa toàn bộ** — viết thường như câu.
2. **Màu và font**: shotcraft lấy màu từ chính sản phẩm. Sản phẩm của brand đang làm → khớp với brand kit; khi hai
   bên lệch nhau thì ưu tiên brand kit cho chữ, CTA, logo, màn kết.
3. **Tiếng hiệu ứng**: không dùng file nào brand đã cấm (đọc `brand.json > sfx`; với RBL: không `ting`, không `woosh`,
   chỉ dùng pop). Tiếng tải từ Freesound chỉ lấy giấy phép CC0 (hoặc CC BY khi người dùng đồng ý ghi nguồn),
   kiểm file không có giọng nói trước khi dùng.
4. **Dữ liệu trong ảnh chụp**: che hoặc thay mọi tên khách, email, số điện thoại, doanh thu thật, link Sheet/Drive
   nội bộ bằng dữ liệu mẫu **trước khi** chụp.
5. **Không tự đăng lên mạng xã hội** (bỏ qua phần `publish/upload_post.py`). Việc đăng thuộc tab 05 Distribution của
   Agent Content.
6. Phần mời gắn tên tác giả / gửi video lên trang showcase của shotcraft: chỉ nhắc **một câu ngắn, không bắt buộc**.
7. Duyệt cuối: ngoài bước kiểm độc lập của shotcraft, gọi subagent `video-edit:video-qa` với đường dẫn file xem thử
   để soát chính tả, chữ tràn, đúng brand.

## Bước 3 — Bàn giao
- Xuất MP4 (khi có nhạc: một bản có nhạc + một bản chỉ tiếng hiệu ứng, đúng như shotcraft làm).
- Chỉnh tiếp: shotcraft mở Motion Workbench (`http://localhost:5198`) để sửa chữ/màu/tốc độ trên trình duyệt;
  file dự án **剪映 (JianYing — CapCut bản Trung Quốc)** xuất được nhưng CapCut quốc tế chưa thử — nói rõ khi người dùng hỏi.
- Việc đến từ Agent Content (có mã CT-…) → ghi đường dẫn file vào phiếu tab 04 Production. Studio đã nối Drive
  → đưa MP4 vào `02 Final/<tháng>/` theo skill **drive** mục D (đặt tên `<CT hoặc ngày> · <tên>`).

## Trùng với phần có sẵn — dùng cái nào
| Việc | Dùng |
|---|---|
| Chuyển cảnh, chữ to, số nhảy trên video người nói | `motion` (28 component theo brand, neo theo lời nói) |
| Cảnh động phức tạp trên giao diện sản phẩm (camera 3D, bóc lớp UI, chữ bay đường hầm…) | shotcraft |
| Phụ đề theo từng từ cho video người nói | `captions` |
| Tiếng hiệu ứng | thư viện SFX của brand trước; thiếu mới tìm Freesound bằng `sfx-source.py` của shotcraft |
| Duyệt chất lượng | `video-qa` (cả hai luồng) |
| File chỉnh tiếp | `export` (bộ lớp CapCut/Premiere) cho video người nói; Workbench / 剪映 cho promo |
