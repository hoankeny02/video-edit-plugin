---
name: motion
description: Thêm motion graphic (chữ tiêu đề, số liệu nhảy, list, mũi tên, zoom nhấn, lower-third, CTA cuối video, trích dẫn, so sánh, nhãn, chớp chuyển cảnh, thanh tiến trình) kèm tiếng hiệu ứng (whoosh/pop/tick/ding) vào video bằng mô tả tiếng Việt. Dùng khi người dùng nói "thêm chữ to…", "cho số … nhảy lên", "zoom vào chỗ…", "thêm CTA cuối", "hiện tên tôi", "mũi tên chỉ…", "liệt kê…", "thêm/bỏ tiếng whoosh", "tiếng hiệu ứng nhỏ lại", hoặc là bước 4 của /video-edit:edit-video.
allowed-tools: Bash(va:*), Bash(${CLAUDE_PLUGIN_ROOT}/bin/va:*), Read, Write, Edit
---

# Motion graphic bằng mô tả

Lệnh `va` = `${CLAUDE_PLUGIN_ROOT}/bin/va` (dùng đường dẫn đầy đủ nếu `va` không chạy). Chạy trong thư mục studio. Đồ hoạ lưu trong `projects/<ten>/work/timeline.json > graphics[]`
(định dạng đầy đủ ở đầu `${CLAUDE_PLUGIN_ROOT}/engine/scripts/graphics.py`). Danh mục component + tham số + mặc định:
`${CLAUDE_PLUGIN_ROOT}/engine/remotion/src/graphics/catalog.json`. Ảnh xem trước mọi mẫu: `brand-kit/<brand>/graphics-gallery.png`
(tạo lại bằng `va gfx-gallery --brand <brand>` sau khi đổi brand — gửi ảnh này khi người dùng hỏi "có những kiểu nào").

## Thư viện (12 component)

| Người dùng nói kiểu… | type |
|---|---|
| "câu hook chữ to bay lên, nền mờ", "tiêu đề giữa màn hình" | `TitlePop` (animation fly-up/pop/typewriter; background blur/dim/none) |
| "nhãn MẸO 1", "sticker HOT", "chữ MIỄN PHÍ nghiêng" | `KeywordBadge` |
| "số 300% nhảy lên", "doanh thu chạy từ 0 tới 2 tỷ" | `CounterNumber` |
| "liệt kê 3 ý", "checklist", "các bước" | `BulletList` (icon number/check/dot/cross) |
| "mũi tên chỉ vào…" | `Arrow` (toX/toY 0–1 theo khung hình; from left/right/top/bottom) |
| "zoom nhấn vào chữ…", "phóng to mặt khi nói câu này" | `ZoomPunch` (phóng chính video người nói) |
| "hiện tên và chức danh" | `LowerThird` |
| "CTA cuối video", "kêu gọi theo dõi/mua hàng" | `CTA` (thường `"at": "end"`) |
| "thanh tiến trình" | `ProgressBar` (chạy cả video, không cần neo) |
| "trích dẫn câu nói / feedback khách" | `QuoteCard` |
| "so sánh trước/sau", "nên/không nên" | `Compare` |
| "chớp trắng chuyển ý", "chuyển cảnh" | `Flash` (white/swipe) |

## Quy trình

1. **Tìm chỗ neo**: `va gfx-list <ten> --words` → danh sách câu và số `i` của từng từ.
   "Lúc nói chữ X" → `word_from` = số i của chữ X. "Cả câu" → `word_from` = từ đầu, `word_to` = từ cuối câu.
   Đầu/cuối video → `"at": "start"` / `"at": "end"`.

2. **Dịch mô tả → mục trong `graphics[]`**: chọn `type` theo bảng trên, điền `props` (chỉ dùng tham số có trong
   catalog.json), ghi lại lời người dùng vào `mo_ta`, `id` không trùng. Nội dung chữ: ngắn, đúng chính tả
   có dấu; chữ lấy đúng ý người nói, đúng giọng văn và quy tắc chữ trong `brand.md` (không bịa số liệu — số phải có trong lời nói/kịch bản hoặc người dùng đưa).
   Người dùng mô tả mơ hồ ("làm cho sinh động") → tự đề xuất 3–6 đồ hoạ ở các ý chính, liệt kê để duyệt.

3. **Kiểm tra**: `va gfx-check <ten>` → bảng `work/graphics.md` + cảnh báo:
   - lỗi loại/tham số → sửa ngay;
   - "đè lên B-roll" → đồ hoạ nền mờ đè B-roll thường vẫn ổn, nhưng hỏi người dùng nếu B-roll quan trọng;
   - "ZoomPunch bị B-roll che" → dời zoom hoặc rút ngắn B-roll.
   Tự soát thêm: 2 đồ hoạ lớn không chồng nhau; đồ hoạ không kéo sang câu sau (dùng `word_to`);
   câu hook đầu và CTA cuối là chỗ đáng đầu tư nhất.

4. **Tự xem trước khi gửi**: `va gfx-still <ten> <giây>` chụp đúng khung hình → Read ảnh để kiểm tra chữ tràn,
   bị che, sai dấu. Sau đó `va render <ten> --preview`, gửi file + bảng graphics.md cho người dùng.

5. **Sửa theo lời người dùng** ("chữ hook to hơn" → `props.size`; "đổi màu nhãn" → `props.color`;
   "CTA lâu hơn" → `duration`; "bỏ mũi tên" → xoá mục) rồi lặp lại bước 3–4.
   Bản cuối: skill **export** (luôn hỏi duyệt trước).

## Tiếng hiệu ứng (SFX)
Đồ hoạ tự kêu đúng lúc xuất hiện theo `brand-kit/<brand>/brand.json > sfx` (`enabled`, `volume`, `duck`, `map`: loại đồ hoạ →
file trong `music/sfx/`, vd `Flash` → whoosh, `TitlePop`/`KeywordBadge` → pop, `CounterNumber` → tick, `CTA` → ding). Nhạc nền
tự giảm (`duck`) trong lúc tiếng kêu. Cột "Tiếng" trong `work/graphics.md` cho biết mục nào kêu tiếng gì.
Plugin KHÔNG kèm file âm thanh: lấy từ Drive `02 Video/01 Source thô/03 Âm thanh/Hiệu ứng âm thanh` bằng skill **drive**
(`va drive import sfx …`). `va gfx-check` cảnh báo "thiếu file tiếng" → tiếng đó bị bỏ, video vẫn dựng được.

| Người dùng nói | Sửa |
|---|---|
| "thêm tiếng whoosh chỗ chớp/chỗ này" (1 đồ hoạ) | mục đó trong `graphics[]`: `"sfx": "whoosh.mp3"` (kêu cả khi brand tắt SFX) |
| "bỏ tiếng ở chỗ này" | mục đó: `"sfx": null` |
| "tiếng chỗ này nhỏ lại / to lên" | mục đó: `"sfx_volume": 0.3` (0–1, thay cho âm lượng brand) |
| "tiếng hiệu ứng nhỏ lại" (mọi video) | `brand.json > sfx.volume` (vd 0.5 → 0.3) |
| "nhạc đừng nhỏ đi khi có tiếng" | `brand.json > sfx.duck` (1 = không giảm) |
| "thêm whoosh cho mọi chỗ chớp" / "bỏ tiếng pop" (mọi video) | `brand.json > sfx.map` thêm/xoá loại đồ hoạ |
| "bỏ hết tiếng hiệu ứng" (mọi video) | `brand.json > sfx.enabled: false` |
| "video này không cần tiếng hiệu ứng" (chỉ 1 video) | `timeline.json > "sfx": null` (đồ hoạ ghi `sfx` riêng vẫn kêu → xoá luôn nếu cần) |

Sửa xong: `va gfx-check <ten>` rồi `va render <ten> --preview`. Đổi `brand.json` là đổi cho MỌI video của brand — hỏi lại nếu
người dùng chỉ muốn đổi cho video này.

## Khi thư viện không có kiểu người dùng cần
Component mới cho riêng 1 người dùng KHÔNG viết vào plugin (bị xoá khi cập nhật). Báo người dùng/đội RBL để bổ sung
vào plugin. Khi đang phát triển plugin: viết trong `engine/remotion/src/graphics/` (theo mẫu trong `Text.tsx`/`Data.tsx`/`Misc.tsx`: nhận
`{props, brand, frames}`, dùng `useEnterExit`, màu từ `colorOf(brand, …)`, font từ `fontOf(brand)`), khai báo trong
`catalog.json` (mo_ta, vi_du_mo_ta, duration, hideCaptions, props, vi_du_props), đăng ký trong `graphics/index.tsx`,
kiểm tra kiểu trong `~/.video-agent/remotion` (`npx tsc --noEmit`), rồi `va gfx-gallery --brand <brand>` để kiểm tra bằng mắt.
