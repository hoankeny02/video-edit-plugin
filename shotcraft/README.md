# video-shotcraft (bản chỉnh sửa nội bộ của Run By Linh)

Skill Claude Code để làm video promo sản phẩm số bằng Remotion: chụp trang thật của sản phẩm,
dựng từ thẻ cảnh quay (shot card), khớp nhịp nhạc, thiết kế âm thanh và duyệt cuối độc lập.

Dựa trên video-shotcraft của Wei Yihao (Apache-2.0). Giấy phép đầy đủ xem `LICENSE`.

Bản này là bản chỉnh sửa nội bộ của Run By Linh từ dự án mã nguồn mở video-shotcraft. So với bản gốc đã:

- bỏ thương hiệu và kênh của tác giả gốc;
- bỏ phần dành riêng cho Trung Quốc (xuất JianYing, tự đăng mạng xã hội, gallery online, bản dịch README);
- dịch tài liệu sang tiếng Việt;
- thay brand trong demo bằng brand mẫu trung tính (`demos/_fixtures/Brand.tsx`).

## Công dụng

- 124 thẻ cảnh quay (kèm mã nguồn demo) làm bộ từ vựng chuyển động, nằm trong `references/shots/`.
- Mẫu video promo hoàn chỉnh Ink Press (`template/`) để thay sản phẩm.
- Component dùng lại được (`assets/lib/`): PageCam, ClipCard, DigitRoll, FlashCut, Caption...
- Công cụ chọn SFX từ Freesound (`assets/scripts/sfx-source.py`) và 5 bài BGM dự phòng.
- Quy trình sáu giai đoạn cho ba chế độ: dùng mẫu Ink Press, chế độ tự do (agent tự quyết), chế độ cùng làm.
- Motion Workbench (`workbench/`) để chỉnh trực quan video thành phẩm.

Chữ trên video phải dùng font đủ dấu tiếng Việt (ví dụ Be Vietnam Pro hoặc Inter).

## Cài đặt

Bộ này đi kèm plugin **video-edit** (thư mục `shotcraft/`, skill `promo`) và plugin **staff** (thư mục
`video/shotcraft/`, flow `promo`). Lần đầu dùng, agent tự chép ra `~/.video-agent/shotcraft` và chạy
`npm ci` trong `template/`. Dùng riêng như một skill: symlink thư mục này vào `~/.claude/skills/video-shotcraft`.

Cần Node.js, ffmpeg; SFX cần Python 3. Render dùng Remotion (xem giấy phép riêng của Remotion).

## Cách dùng

Gọi skill bằng lời, ví dụ:

- "Làm video promo 30 giây cho dự án ở ~/Code/app-cua-toi, bạn tự quyết hết."
- "Dùng mẫu Ink Press làm video promo cho sản phẩm này, thay ảnh chụp và nội dung của tôi."
- "Làm cùng tôi: xác nhận brief và storyboard trước khi dựng."
- "Dùng thẻ `spotlight-hero-card` làm một cảnh mở đầu từ ảnh chụp này."
- "Tìm giúp vài tiếng click bàn phím cho cảnh nhập liệu (chỉ cần ứng viên, đừng tải)."

Render mẫu: `cd template && npx remotion render src/index.ts AiflPromo out/promo.mp4`.
Mở Motion Workbench: `node workbench/scripts/open.mjs <thư mục dự án>` (http://localhost:5198).

## Cấu trúc thư mục

```
SKILL.md          điểm vào của skill (chế độ, nguyên tắc, bảng file cần đọc)
references/       pipeline, chế độ cùng làm, duyệt cuối, âm thanh, nhịp nhạc, workbench
  shots/          thẻ cảnh quay theo nhóm (camera, data, effects, interaction, ...)
  sequences/      mẫu đoạn dựng storyboard
assets/           lib/ (component), scripts/ (chụp trang, SFX, smoke test), audio/bgm/
demos/            mã nguồn demo cho từng thẻ; _fixtures/ gồm brand mẫu trung tính
template/         dự án Ink Press render được (TEMPLATE.md, THEMES.md)
workbench/        Motion Workbench
```

## Kiểm thử

- `npm test` (vitest, hàm thuần trong `assets/lib/helpers`).
- `python3 assets/scripts/smoke-render-demos.py` (cần `cd template && npm ci`).
- `python3 -m unittest discover -s assets/scripts -p "test_sfx_source.py"`.
