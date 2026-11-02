# template/ — Video thành phẩm mẫu Ink Press: video promo sản phẩm phong cách giấy mực buổi sáng (36.2s)

Một dự án video promo hoàn chỉnh đã nghiệm thu, dùng làm mẫu cho việc "tái tạo cực kỳ giống": thay ảnh chụp
của một sản phẩm web/desktop khác, rồi thay thế và điều chỉnh từng cảnh quay theo tài liệu này là có
video thành phẩm cùng chất lượng.

- Thông số: 1920×1080 @ 30fps, 1085 frame (36.2s), chỉ SFX (bản không BGM)
- Phong cách: giấy mực hổ phách (nền giấy `#f2eee6`, chữ mực, tiêu đề lớn có chân, màu nhấn hổ phách)
- Chạy thử: `npm install && npx remotion studio src/index.ts` (xem trước)
  / `npx remotion render src/index.ts AiflPromo out/promo.mp4` (render)
- Frame tĩnh nghiệm thu: `npx remotion still src/index.ts AiflPromo out/qa/f150.png --frame=150`

## 1. Cấu trúc video (AIFL_SHOTS trong src/aifl/Main.tsx)

Khung năng lượng: mở đầu thương hiệu (thấp) → 3 đoạn tính năng xen kẽ với các nhịp thở thẻ chữ (khá cao/thấp) →
đoạn kết lắp ráp đẩy lên đỉnh cả video. Hai khoảnh khắc wordmark (mở đầu, kết) sau khi chốt vị trí phải hold đủ 1s.

| # | Khoảng frame | Thời lượng | File cảnh | Nội dung | Thẻ cảnh quay tương ứng |
|---|--------------|------------|-----------|----------|-------------------------|
| 1 | 0–220 | 7.3s | live/SceneOpen.tsx | Nét mực vẽ + dập wordmark mở đầu → toàn cảnh dashboard → thẻ chính được rọi sáng (nổi lên + chùm sáng quét + về chỗ) | brand-ink-open / spotlight-hero-card (kỹ thuật raster độ nét cao xem Q2 trong quy tắc thẩm mỹ) |
| 2 | 220–275 | 1.8s | PaperTitleCard.tsx | Thẻ chữ ① "All your team's research, one place to go." | paper-title-card |
| 3 | 275–465 | 6.3s | live/SceneFlyIn.tsx | Cận cảnh xấp thẻ xoay quanh → chia bài bay vào lưới → cuộn → gõ tìm kiếm → lọc → bấm và đẩy gần | deck-deal-flyin / type-and-filter |
| 4 | 465–565 | 3.3s | live/SceneDetail.tsx | Trang chi tiết cận cảnh macro, các dòng được nhúng vào lần lượt | row-embed |
| 5 | 565–620 | 1.8s | PaperTitleCard.tsx | Thẻ chữ ② "Paper Radar…" (kèm phụ đề số DigitRoll) | paper-title-card |
| 6 | 620–725 | 3.5s | live/ScenePapers.tsx | Danh sách radar bài báo chồng và ép vào + bộ đếm chốt số | list-stack-press |
| 7 | 725–775 | 1.7s | PaperTitleCard.tsx | Thẻ chữ ③ "Every project, linked to your weekly report." | paper-title-card |
| 8 | 775–885 | 3.7s | live/SceneWbr.tsx | Trang báo cáo tuần "tự viết chính mình" hiện dần như máy đánh chữ + các báo cáo tuần cũ lần lượt pop vào thanh bên | document-typewriter-reveal |
| 9 | 885–940 | 1.8s | PaperTitleCard.tsx | Thẻ chữ ④ "The whole team, on the same page." | paper-title-card |
| 10 | 940–1085 | 4.8s | live/SceneOutroLive.tsx | Mờ nét → các phần tử lắp ráp thành ảnh nhóm → wordmark chữ in đập xuống (riser→impact→sparkle) → hold 1s | outro-group-photo-launch |

Các lớp phủ (đều khai báo theo kiểu declarative trong Main.tsx, và đều `export` — danh sách `src/workbench.ts` import
từ đây, Motion Workbench dựa vào đó để tách video thành nhiều track, xem ../references/workbench.md):
- **TITLE_CARDS**: bảng văn bản của bốn thẻ chữ (`*từ*` = từ nhấn in nghiêng màu hổ phách, `parseWords` phân tích),
  card2 có phụ đề + số cuộn
- **CAPTIONS**: 6 dòng phụ đề thuyết minh dạng thanh ngang ở đáy (bảng số frame tuyệt đối), đè lên các đoạn tính năng, đoạn thẻ chữ/outro không thêm
- **FLASH_CUTS / FlashCut**: 4 chỗ chuyển cảnh bằng chớp trắng ấm, `from = điểm cắt − 5`, mỗi bên 5f, cưỡi lên đường nối
- **Bảng ghim frame SFX**: 30+ mục `{from, src, volume}`, từng mục có chú thích ứng với hành động trên hình;
  mẫu keyboard dài được cắt bằng Sequence duration theo ngữ cảnh (`sfxDuration`: 24f/44f)

## 2. Các thành phần nền dùng chung

| File | Tác dụng | Điểm then chốt |
|------|----------|----------------|
| live/Scene*.tsx · PaperTitleCard · Caption | Mỗi cảnh export `*_DEFAULTS` (văn bản / cỡ chữ / bảng màu) và đọc qua props có giá trị mặc định; schema của `src/workbench.ts` tham chiếu thẳng cùng đối tượng đó, cái sửa trong bảng thuộc tính của workbench chính là những thứ này. Easing / thời lượng / khoá camera không được phơi ra | Khi đổi sản phẩm hãy ưu tiên sửa DEFAULTS thay vì các literal rải rác; giá trị màu là giá trị render sRGB của token oklch gốc (mực #13110f · hổ phách #955905 · mực xám #65635f · hổ phách đậm #ae6700) |
| live/PageCam.tsx | Camera trang 2.5D — nền tảng của mọi cảnh "trang thật" | Ảnh chụp cả trang + nội suy chuyển động máy theo keyframe `{frame,cx,cy,zoom,rotX/Y/Z,persp}`; children định vị theo CSS px của trang (cùng hệ toạ độ với layout.json); **chế độ 3D dùng CSS `zoom` để phóng đại ở mức layout** (transform scale sẽ giảm mẫu rồi mới phóng, làm chữ bị mờ — cách trị tận gốc xem Q2 trong quy tắc thẩm mỹ); có thể bật dải mờ dof dạng gradient ở trên |
| PaperTitleCard.tsx | Thẻ chữ nhịp thở | Chữ lớn có chân vào từng từ, từ accent màu hổ phách; có thể gắn phụ đề số DigitRoll |
| FlashCut.tsx | Chuyển cảnh chớp trắng ấm | Chỉ phủ 10f hai bên điểm cắt cứng, không dùng làm hiệu ứng sáng trang trí |
| Caption.tsx | Thuyết minh dạng thanh ngang ở đáy | Chữ nhỏ monospace + giãn chữ, vào/ra đều kèm cú đẩy nhẹ |
| DigitRoll.tsx | Số cuộn kiểu đồng hồ cây số | Cuộn từng chữ số rồi chốt |
| live-layout.json | Bảng toạ độ phần tử trang | Mỗi phần tử `{x,y,w,h}` (hệ toạ độ CSS px cả trang) + pageH của mỗi trang; mã cảnh import nó để quyết định vị trí đích bay / vị trí mặt nạ |

## 3. Danh mục tài nguyên (public/)

- `textures/live/*.png` — ảnh chụp cả trang 2x (projects-full / detail-full / papers-full /
  wbr-full), lát cắt phần tử (card1–10, paper1–5, float-*, nav), bảng trống
  (projects-empty), thẻ cận cảnh độ nét cao (card4-hires, chụp riêng ở 4x)
- `audio/*.mp3` — 11 SFX dùng trong video này (phụ thuộc cố định từ trước, nguồn và các mục chưa xác minh xem `public/audio/ATTRIBUTION.md`)

> Lưu ý: ảnh chụp trong mẫu này lấy từ một công cụ quản lý nghiên cứu nội bộ (dữ liệu là dữ liệu demo hư cấu).
> Trước khi phát hành video ra ngoài, nhất định phải thay toàn bộ bằng ảnh chụp của chính sản phẩm đích.

## 4. Hướng dẫn tái tạo cho sản phẩm khác (con đường ngắn nhất mà vẫn giữ chất lượng)

1. **Thu thập tài nguyên** (cách thu thập xem giai đoạn 4 trong ../references/pipeline.md; đường dùng mẫu
   chỉ mượn cách thu thập, không chạy giai đoạn 0–3 của chế độ tự do):
   copy `../assets/scripts/capture-template.mjs` vào dự án của sản phẩm đích, sửa BASE_URL
   và các selector, tạo ra bộ ba — ảnh chụp cả trang 2x, lát cắt phần tử nền trong suốt, layout.json.
   Đặt tên tài nguyên theo mẫu này (projects-full/detail-full/…), có thể ghi đè thẳng lên public/.
2. **Thay toạ độ layout**: thay `src/aifl/live-layout.json` bằng layout.json mới.
   Mọi vị trí đích bay / vị trí mặt nạ / vị trí vật lơ lửng trong mã cảnh đều đọc từ đó, đổi toạ độ thì animation chạy theo.
3. **Điều chỉnh từng cảnh** (theo thứ tự bảng ở mục 1):
   - Mỗi cảnh **đọc toàn văn thẻ cảnh quay tương ứng + mã nguồn cảnh trước**, hiểu ý nghĩa tham số rồi mới sửa;
   - Mục bắt buộc sửa: keys của PageCam (cx/cy/zoom đặt lại theo bố cục trang mới),
     tên file lát cắt phần tử, số lượng thẻ/vòng lặp ô, văn bản;
   - Không được đụng: đường easing, tỉ lệ thời lượng, ngân sách frame hold, cấu trúc ghim frame SFX —
     đó là phần làm nên chất lượng, đổi là phải chỉnh lại từ đầu.
4. **Văn bản**: bảng `TITLE_CARDS` (thẻ chữ, `*từ*` đánh dấu nhấn), bảng CAPTIONS, tên thương hiệu/tagline ở outro.
   Cấu trúc cảnh đổi thì đồng bộ sửa `src/workbench.ts` (cảnh mới thêm một dòng `scene(...)`; thẻ chữ theo `title(...)`),
   sau đó `cd ../workbench && npm run parity` để xác nhận việc tách không mất mát.
5. **Đổi nguồn âm thanh**: sản phẩm mới chọn chất liệu từ Freesound theo `../references/sfx-sourcing.md`, tải về
   `public/audio/sfx/` của dự án này và giữ danh sách nguồn/ghi công. Giữ nguyên ngữ nghĩa hành động và cấu trúc ghim frame của SFX,
   cập nhật `src`, thời lượng và gain, canh lại theo đỉnh của file mới. Audio cũ được giữ để xem lại mẫu nguyên bản / hồi quy,
   khi người dùng nêu đích danh muốn tái tạo âm thanh gốc thì tuân thủ yêu cầu đó và xác minh giấy phép gốc.
6. **Nghiệm thu**: sửa xong mỗi cảnh thì `npx remotion still` xuất frame tĩnh tự kiểm (mỗi cảnh ít nhất
   ba frame: giữa lúc vào / đỉnh hành động / sau khi chốt); sửa hết thì render cả video + dùng ffmpeg trích frame xem lại;
   cuối cùng đối chiếu ../references/aesthetic-rules.md để qua checklist.
7. **Co giãn thời lượng**: khi thêm/bớt cảnh thì dời đồng loạt `from` của AIFL_SHOTS (đây là nguồn sự thật duy nhất),
   các bảng số frame tuyệt đối của CAPTIONS/SFX/FlashCut dời theo — nên chốt xong timeline mới rồi mới động vào
   bảng SFX (hình đổi một lần là bảng ghim frame phải xếp lại toàn bộ).

## 5. Danh mục chất lượng (chỉ tiêu cứng khi tái tạo)

- Chữ phải sắc nét khi ở 3D/phóng to: texture cả trang 2x + zoom mức layout của PageCam +
  phần tử được cận cảnh chụp riêng ở 4x, thiếu một trong ba đều không được
- Sau khi chốt phải có nhịp thở: hold wordmark ≥30f, phần kết của hiệu ứng hàng loạt đứng yên ≥15f
- Một thủ pháp animation chỉ được làm nhân vật chính một lần trong cả video
- Phần tử bay vào phải rơi đúng ô thật của trang (toạ độ layout.json), không lơ lửng
- SFX dùng từ vựng kiểu điện ảnh (whoosh/impact/riser/sparkle/transition),
  cấm âm sắc UI game; câu kết cố định riser→impact→sparkle
- Nếu bản tái tạo có thêm BGM, lần render cuối cố định giao hai bản: bản có BGM + bản không BGM (giữ SFX),
  `<Audio>` của BGM bọc bằng inputProp `bgm`, render bản không BGM từ cùng một timeline:
  `--props=props-nobgm.json` (nội dung `{"bgm":false}`; JSON inline trên Windows
  sẽ bị shell tước dấu nháy, nên dùng file)
- Render xác định (deterministic): không Math.random/Date.now, mọi giá trị giả ngẫu nhiên dùng seed cố định
