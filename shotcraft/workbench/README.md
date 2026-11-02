# ShotCraft Workbench · Motion Workbench

> Hướng dẫn có hình cho người dùng (các vùng giao diện, chức năng, ảnh chụp) xem tại [GUIDE.md](GUIDE.md); tài liệu này là phần mô tả kỹ thuật.

Bàn hậu kỳ video thành phẩm kiểu CapCut: timeline nhiều track + thư viện tài nguyên (đơn vị video thành phẩm / 150 demo thẻ cảnh quay / thư viện SFX / nền) +
bảng thuộc tính theo schema + xem trước Remotion thời gian thực + xuất bằng một cú bấm. Sau khi skill giao video thành phẩm,
`scripts/open.mjs` tự động mở workbench, người dùng không cần quay lại sửa tsx mà vẫn dời cảnh, sửa văn bản, đổi SFX, đổi tốc độ, xuất video.
Mô hình dữ liệu và UI được lấy từ cùng nguồn gốc; nguồn thẻ và cách nối với video thành phẩm được chỉnh theo repo này.

Phương pháp luận và hợp đồng nối video thành phẩm xem [`references/workbench.md`](../references/workbench.md).

```bash
# Sau khi giao (tại thư mục gốc skill): liên kết dự án video → sinh chỉ mục → bật dev server → mở trình duyệt và tự nhập
node workbench/scripts/open.mjs <thư mục dự án video thành phẩm>

# Chơi riêng (không nối video thành phẩm):
cd workbench && npm install && npm run dev      # http://localhost:5198
```

## Làm được gì

- **Thư viện tài nguyên bốn tab**: Tài nguyên (đơn vị video thành phẩm + ảnh/video trong public/ của dự án) · Thư viện chuyển động (150 demo trong demos/ gom thành
  10 nhóm có thể thu gọn; thẻ có mẫu cục bộ thì xem trước lặp vòng, thẻ không có mẫu thì hiện frame đại diện, rê chuột mới phát) · SFX (audio của video + lối tìm Freesound + 5 bài BGM) · Nền (nền giấy / trắng tinh / mực đen / nền giấy sáng hơn). **Bấm = xem trước ở giữa, kéo vào timeline = thêm**
- **Timeline**: nhiều track (lớp trên đè lớp dưới, kéo đầu track để sắp xếp), kéo, cắt hai đầu, chuyển giữa các track, bắt dính, tách (S),
  nhân đôi (⌘D), thu phóng/vừa khung; thanh chia của ba cột và timeline đều kéo được
- **Bảng thuộc tính (theo schema)**: với đơn vị video thành phẩm và thẻ gốc của workbench, văn bản / màu / cỡ chữ / vị trí chỉnh được từng mục;
  thuộc tính clip chung: điểm bắt đầu / thời lượng (kéo dài bằng đóng băng) / tốc độ 0.25×–4× / điểm cắt vào / độ mờ đục / thu phóng / dịch chuyển
- **Tách video thành phẩm để nhập**: dựa theo danh sách `src/workbench.ts` của dự án, tách bằng một cú bấm thành dự án nhiều track gồm cảnh / chuyển cảnh / phụ đề / lớp phủ / nhạc /
  SFX, vị trí đặt khớp từng frame với `<Sequence>` gốc (`npm run parity` chứng minh được)
- **Lưu**: tự lưu vào localStorage (debounce 800ms), xuất/nhập JSON dự án, hoàn tác/làm lại
- **Giao diện**: chỉ tiếng Anh. Phần chrome giao diện đi qua bảng chuỗi trong `src/i18n.ts`; tên thẻ / tên trường schema / nhóm / tên track / nhãn cảnh trong danh sách được ghi theo nguyên văn.
  Tên tiếng Anh và mô tả một câu của thẻ demo do gen-index lấy trực tiếp từ dữ liệu thư viện thẻ (`nameEn` / `summaryEn`).
- **Xuất video thành phẩm**: thanh trên cùng "Export" → dev server bật Remotion CLI render dự án hiện tại thành MP4 → `exports/`
- **Remotion Studio**: `npm run studio` (Zod schema của mỗi thẻ tự sinh; `ProjImported` / `ProjOriginal` để đối chiếu)
- **Kiểm tra không mất mát**: `npm run parity` — mã thoát 0 là khớp / 1 là có khác biệt / 2 là không thể so sánh (thiếu python3+Pillow), không báo xanh giả

## Nối với dự án video thành phẩm

```bash
node scripts/open.mjs <thư mục dự án video thành phẩm>        # thư mục = tầng chứa package.json, mã nguồn ở src/ hoặc remotion/src/
node scripts/open.mjs                     # dùng lại dự án đã liên kết lần trước (chỉ khởi động lại/tái dùng dev server)
node scripts/open.mjs <dir> --no-open     # không bật trình duyệt
```

Việc nó làm: `ln -sfn <dự án>/src proj`, liên kết từng mục của `<dự án>/public/*` vào `public/`, chạy `gen-index`,
bật vite (5198), mở `http://localhost:5198/?import=project` (nếu bản lưu không phải phiên bản video thành phẩm này thì tự nhập theo danh sách,
bản lưu cũ vào ngăn xếp hoàn tác; nếu đúng phiên bản này thì giữ lại các thay đổi của bạn). Tất cả đều là symlink cục bộ của máy, không vào repo.

Khi truyền thư mục dự án thì dev server được khởi động lại (alias `@proj` được cố định lúc vite khởi động), nhưng chỉ khởi động lại cái do chính script này bật
(`.dev.pid` + đối chiếu dòng lệnh tiến trình, pid bị tái dùng cũng không giết nhầm); nếu cổng đang bị `npm run dev` chạy tay chiếm thì báo lỗi ngay,
hãy dừng nó trước hoặc thêm `--port`.

Dự án phải cung cấp danh sách `src/workbench.ts` thì mới tách và nhập được (cách viết xem references/workbench.md §2, ví dụ mẫu
`template/src/workbench.ts`); không có danh sách vẫn mở được, chỉ là tab Tài nguyên không có nút nhập.

## Phím tắt

| Phím | Hành động |
|---|---|
| Space | Phát / tạm dừng |
| S | Tách clip đang chọn tại đầu phát |
| Delete / Backspace | Xoá clip đang chọn |
| ⌘D | Nhân đôi clip đang chọn |
| ⌘Z / ⇧⌘Z | Hoàn tác / làm lại |
| ← / → (+Shift) | Bước 1 frame (10 frame) |

## Kiến trúc

```
src/
  types.ts                Mô hình dữ liệu: Project → Track → Clip (đơn vị thời gian = frame)
  store.ts                Trạng thái zustand (ngăn xếp hoàn tác / tự lưu / tự nhập ?import=project)
  i18n.ts                 Chuỗi giao diện: chrome string table (bản này chỉ hiện en)
  projectImport.ts        Danh sách → dự án nhiều track (cảnh/chuyển cảnh/phụ đề/lớp phủ/nhạc/SFX xếp tham lam)
  dnd.ts                  Giao thức kéo thả từ thư viện tài nguyên → timeline
  preview/Composition.tsx clip → <Sequence> + TimeRemap(Freeze) / kênh media gốc / tiêm durationProp
  preview/PreviewPanel.tsx Player + thanh điều khiển phát + bấm tài nguyên để xem trước
  timeline/               Thước / track / kéo cắt clip / nhận kéo thả
  panels/                 Thư viện tài nguyên bốn tab / bảng thuộc tính theo schema
  remotion/               Điểm vào của Remotion CLI (dùng chung cho Studio + render xuất + parity)
  cards/
    types.ts              CardDef / PropField (kiểu trường schema)
    manifest.ts           Kiểu danh sách dự án video thành phẩm WorkbenchManifest
    registry.ts           Bảng đăng ký: thẻ gốc + thẻ media + thẻ nền + thẻ đơn vị video thành phẩm + thẻ demo
    demoCards.ts          Nối toàn bộ demos/ (demo-index.ts + demoMeta.ts do gen-index sinh)
    projectCards.ts       Đơn vị trong danh sách → thẻ đơn vị video thành phẩm (cùng cardId / cùng component dùng chung một thẻ)
    inkpress/             Thẻ gốc có tham số: thẻ chữ / thanh phụ đề thuyết minh / chuyển cảnh chớp trắng ấm (nguồn từ component của template)
    text-basic.tsx        Thẻ chữ thông dụng
scripts/
  gen-index.mjs           Chỉ mục tĩnh + danh mục tài nguyên + liên kết cấp repo (tự chạy ở prepare / predev / prebuild / prestudio)
  open.mjs                Mở bằng một cú bấm sau khi giao (liên kết dự án → gen → dev server → trình duyệt)
  parity.mjs              So sánh từng frame ProjImported với ProjOriginal
proj-stub/                Bản triển khai hạ cấp khi chưa liên kết dự án video thành phẩm
demosrc -> ../demos       Mã nguồn demo (symlink tương đối, vào repo)
public/                   Toàn bộ do script sinh theo liên kết của máy (không vào repo)
remotion.config.ts        Cấu hình đóng gói CLI (alias @proj/@demos + jpeg/angle/đồng thời 4, cùng chuẩn với template)
vite.config.ts            Vite + API render xuất (POST /api/export → Remotion CLI)
```

## Giới hạn đã biết

- Cùng một track cho phép clip chồng nhau (tầng lớp biểu diễn bằng nhiều track); đổi tốc độ là ánh xạ lại đều (không có đường cong tốc độ)
- Thư viện thẻ được dàn dựng ở 30fps, đơn vị video thành phẩm theo fps của video; trong dự án không phải 30fps, kéo thẻ lên track sẽ quy đổi thời lượng + đảo tốc độ (thẻ media chỉ quy đổi thời lượng), tốc độ phát không đổi; nhịp của demo tính theo giây (spring) sẽ lệch, bảng có nhắc
- Schema của thẻ demo rỗng: cắt / đổi tốc độ / đóng băng / biến đổi lớp được, nhưng không sửa được văn bản và màu — muốn chỉnh được tham số thì phải tách CONFIG thành props trước
- Xuất đi qua dev server (dùng được khi chạy `npm run dev`). Máy chủ tĩnh của Remotion từ chối phục vụ symlink, nên trước khi xuất
  tự động đồng bộ `public/` (bỏ tham chiếu) sang `.render-public/`; render tay bằng dòng lệnh cũng vậy:
  `npx remotion render src/remotion/index.ts Main out.mp4 --props=<{"project":…,"renderExact":true}> --public-dir=.render-public`
- Mã nguồn dự án được đóng gói vào workbench bằng symlink, `react`/`remotion` được phân giải về node_modules của workbench
  (remotion 4.0.484 / React 19; đã cài `@remotion/motion-blur` `@remotion/three` `three` `@react-three/fiber` `@remotion/google-fonts`)
