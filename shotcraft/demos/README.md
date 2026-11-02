# demos/ — Mã nguồn tham khảo của các thẻ cảnh quay

Phần lớn thẻ cảnh quay trỏ về thư mục này ở mục "Mã tham khảo"; phải đọc thẻ trước, rồi theo đường dẫn rõ ràng trong thẻ để tìm đúng
file demo, không được chỉ dựa vào tên thẻ mà đoán cấu trúc thư mục. Các component ở đây là bản triển khai Remotion đã được chỉnh kỹ —
**dùng thẻ thì đọc cho đúng mã nguồn** (triết lý 5 trong SKILL.md).

Cách dùng: copy các file .tsx cần dùng vào dự án Remotion của bạn (30fps / 1920×1080),
đăng ký thành Composition là chạy được. Mỗi component đều `export const <Stem>: React.FC` và đồng thời export
`<TÊN_VIẾT_HOA_GẠCH_DƯỚI>_DURATION` (số frame ở 30fps), khi đăng ký dùng thẳng:

```tsx
import { BlurSlide, BLUR_SLIDE_DURATION } from './blur-slide/BlurSlide';
<Composition id="BlurSlide" component={BlurSlide}
  durationInFrames={BLUR_SLIDE_DURATION} fps={30} width={1920} height={1080} />
```

Mọi animation đều là hàm thuần của frame (không ngẫu nhiên thật / không Date), render xác định từng frame.
Logo / tên thương hiệu xuất hiện trong hình đều là brand mẫu trung tính (xem `_fixtures/Brand.tsx` bên dưới) —
khi dùng cho sản phẩm của bạn, hãy thay các phần trong `Brand.tsx` bằng logo và văn bản của chính bạn.

Các phụ thuộc dùng chung (khi copy demo hãy mang theo những cái đã dùng và sửa đường dẫn import):

- `_fixtures/Brand.tsx` — bộ phần tử brand mẫu trung tính: logo giữ chỗ `<BrandMark>` (có thể vẽ theo từng đoạn), wordmark
  `<BrandWordmark>`, màu thương hiệu `BRAND`, thư viện câu quảng bá `PITCH`. Chỉ phụ thuộc react.
  Khi dùng thật, thay bằng brand của người dùng.
- `_fixtures/Look.tsx` — hệ thống thị giác vòng hai: 8 bảng màu `LOOKS` (nền tối midnight / aurora / ember / graphite / lime,
  nền sáng paper / porcelain / sand), bậc cỡ chữ `TYPE` và `type()`, sân khấu `<Stage>` có ánh sáng chính/ánh sáng phụ/dải sáng đường chân trời/tối góc/hạt nhiễu,
  sàn lưới phối cảnh `<GridFloor>`, bụi lơ lửng xác định `<Dust>`, quét sáng một lần `<Sheen>`,
  hiện từng chữ/từ/dòng `<TextReveal>`, `stagger` / `springAt` / `glow`. Các demo bản hai đều import nó; phụ thuộc `./Polish`.
- `_fixtures/Polish.tsx` — các tiện ích chất lượng: easing bezier `EASE` / `ramp` / `mix` / `velocity`, mờ có hướng theo tốc độ
  `SpeedBlur`, helper chất liệu `softShadow` / `hairline` / `surface`, `Grain` / `Vignette` / `Backdrop`. Chỉ phụ thuộc remotion + react.
- `_fixtures/Fixtures.tsx` — các phần tử cảnh UI giả (FakeDashboard / Card / TitleBlock / bảng màu G), thanh bên/thanh trên
  dùng logo và tên của brand mẫu (phụ thuộc `./Brand`). Có khoảng hai chục demo ở bản đầu / bản gốc đang dùng.
- `_fixtures/Motion.tsx` — `DesignStage` toạ độ thiết kế 480×270 + bảng easing E / seg / lerp / rand / useT.
  Các demo hệ Motion ở bản gốc / bản đầu đang dùng (fracture, bezier-source-converge-merge, radial-wave, v.v. hơn chục cái).
- `_fixtures/PageCam2D.tsx` — camera trang 2.5D (cùng toán học toạ độ với PageCam của template, tự đủ).
  spotlight-hero-card / type-and-filter / row-embed / list-stack-press / outro-group-photo-launch đang dùng.
- `_textures/` — ảnh chụp trang thật và `live-layout.json`. Các demo dùng `staticFile('textures/live/xxx.png')`
  (crash-zoom-punch hai kiểu / depth-layer-moves / shot-transitions phanh gấp vẩy máy / speed-ramp-freeze chú thích đóng băng /
  spotlight-hero-card / type-and-filter / deck-deal-flyin / row-embed / list-stack-press /
  document-typewriter-reveal / page-waterfall-wall / outro-group-photo-launch) yêu cầu copy các file cùng tên trong `_textures/`
  vào `public/textures/live/` của dự án bạn. Ảnh chụp đại diện cho "trang sẵn có của sản phẩm" (Q1 trong quy tắc thẩm mỹ);
  tên trang ở đầu trang đã đổi thành logo + wordmark của brand mẫu (tiêu đề trang báo cáo tuần là Bản tin tuần), nội dung các trang còn lại không đổi.

Một số demo dùng `@remotion/motion-blur` (CameraMotionBlur), cần
`npm i @remotion/motion-blur`. Danh sách (4 file / 4 thẻ):

- `camera/space-camera-moves/DroneDiveLanding.tsx`
- `opening/crane-rise-reveal/CraneRiseReveal.tsx`
- `opening/fracture/Fracture.tsx`
- `opening/magician-card-flourish/MagicianCardFlourish.tsx`

Mọi chuyển động nhanh còn lại đều dùng mờ có hướng tự tính theo đại lượng tốc độ (`SpeedBlur` hoặc bản cục bộ) — CameraMotionBlur lấy mẫu nhiều lần
nên đắt, và ở các frame gần như tĩnh sẽ nhuộm cả khung hình thành xám/vàng.

Font: chỉ dùng chuỗi font hệ thống (SF / Helvetica Neue / Iowan Old Style / Avenir Next Condensed / Futura… là các font có sẵn của macOS),
không phụ thuộc `@remotion/google-fonts`. Một số demo viết cứng độ rộng chữ / toạ độ tâm chữ theo đo thực tế với SF Pro trên máy
(như letter-drop-physics, letterform-zoom, beat-step-list-theme-cycle, pill-chip-slot-cycle-handled), đổi font hoặc cỡ chữ phải đo lại theo chú thích;
animation độ đậm chữ biến thiên (font-weight-pump) phụ thuộc font biến thiên của hệ thống, không có thì lùi về độ đậm theo bậc.
Khi dùng cho tiếng Việt, nên chọn font đủ dấu như Be Vietnam Pro / Inter.

## Video thật (ClipCard, assets/lib/ClipCard.tsx)

152 thẻ cảnh quay trong thư viện vốn đều giả định chủ thể là sản phẩm sinh từ DOM/SVG hoặc ảnh chụp trang, không có thẻ nào
nhận trực tiếp được mp4 thật. `assets/lib/ClipCard` bổ sung dạng này: bọc một đoạn video vào "thẻ"
bo góc, để các bộ khung đường máy đã chỉnh cho phần tử thẻ chữ nhật (spotlight-hero-card /
magician-card-flourish / neon-frame-orbit-drop / quad-split-parallel-scenes)
điều khiển footage thật y nguyên. Copy `assets/lib/ClipCard.tsx` vào dự án là dùng được.

```tsx
import { ClipCard } from './assets/lib/ClipCard';

// Tài nguyên đặt ở public/clips/demo.mp4; khi tài nguyên ngắn hơn cảnh quay thì truyền loopDurationInFrames để bật
// lặp với cross-fade (OffthreadVideo không có prop loop, phát hết sẽ đóng băng)
<ClipCard src="clips/demo.mp4" size={560} caption="AI generated"
  loopDurationInFrames={60} durationInFrames={120} />
```

| Tham số | Mặc định | Mô tả |
|------|------|------|
| `src` | bắt buộc | Đường dẫn video dưới public/ (phân giải bằng staticFile) |
| `caption` / `captionSize` | không / 17 | Dòng phụ mono dưới thẻ; thẻ nhỏ/máy ở xa thì nâng captionSize lên ≥32px (Q11) |
| `size` / `radius` | 560 / 20 | Cạnh thẻ (tài nguyên vuông) / bo góc |
| `muted` | true | Khi `false`, âm thanh của các lớp lặp cross-fade bù nhau, không chồng hai track đầy âm lượng |
| `startFrom` | 0 | Bắt đầu phát từ frame thứ mấy của video (cắt) |
| `loopDurationInFrames` | không | Độ dài phát được của video (frame composition) → bật lặp |
| `loopCrossfadeInFrames` | 8 | Số frame chồng lên nhau để cross-fade của lớp lặp |
| `durationInFrames` | Thời lượng Composition | Thời lượng cảnh quay bao quanh — **nhớ truyền**, nếu không cảnh quay ngắn nhúng vào dự án dài sẽ sinh ra lớp không nhìn thấy |

Lỗi đã gặp:
- Khi không truyền `durationInFrames`, số lớp được tính theo tổng thời lượng Composition (vấn đề cảnh ngắn trong dự án dài).
- Khi `startFrom` ≥ độ dài phát được, hoặc step < crossfade, tự động lùi về phát một lớp (không lặp).
- Tài nguyên lặp nên 30fps, hình vuông (bộ khung đường máy được hiệu chuẩn theo thẻ vuông).

Demo tham khảo: `demos/ui-entrance/clipcard-looping/ClipCardLooping.tsx`
(ba cảnh hồi quy: muted=false lặp, startFrom>0+lặp, Sequence ngắn trong Composition dài).

## Kiểm thử và xác minh

1. **Biên dịch kiểu**: `find demos -name '*.tsx'`
   toàn bộ chạy `tsc --noEmit --strict`. Demo mới thêm phải qua được biên dịch nghiêm ngặt.
2. **Render smoke** (`assets/scripts/smoke-render-demos.py`): quét mọi demo có export thời lượng
   (`_DURATION` / `_DUR`), tự sinh `template/src/smoke-root.tsx`
   đăng ký tất cả, lần lượt `remotion still` render frame đầu, khẳng định đầu ra không rỗng, tiến trình không crash —
   chặn các demo "biên dịch được nhưng không chạy được" (như composition id không hợp lệ, thiếu import lúc chạy,
   thiếu texture). Chạy toàn bộ ở máy:

   ```bash
   # Cần phụ thuộc của template + motion-blur (cài tạm khi chạy tự động)
   cd template && npm ci && npm i --no-save "@remotion/motion-blur@$(node -p "require('./package.json').dependencies.remotion")"
   cd .. && python3 assets/scripts/smoke-render-demos.py        # toàn bộ
   python3 assets/scripts/smoke-render-demos.py --subset BlurSlide,GlitchCycle  # tập con
   python3 assets/scripts/smoke-render-demos.py --list          # liệt kê demo render được
   ```

   Khi `--subset` trỏ tới demo không tồn tại/không tìm thấy, script thoát với mã 1 (báo lỗi rõ ràng).
   Các demo cần mp4 thật (như ClipCardLooping dùng `public/clips/`) sẽ bị bỏ qua
   và được báo trong đầu ra, không chặn lần chạy toàn bộ.
