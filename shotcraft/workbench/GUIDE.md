# Motion Workbench · Hướng dẫn có hình

Sau khi video thành phẩm được giao, bạn có thể tiếp tục sửa ngay trong trình duyệt: dời cảnh, đổi tốc độ, đổi chữ, chỉnh màu, thêm chuyển động, thêm SFX, sửa xong xuất bằng một cú bấm.
Trang này giới thiệu từng chức năng theo vùng giao diện. Hợp đồng nối dự án và quy phạm sản xuất xem [references/workbench.md](../references/workbench.md),
mô tả kỹ thuật xem [workbench/README.md](README.md). Giao diện workbench bản này chỉ có tiếng Anh, tên nút trong tài liệu được dịch ra tiếng Việt để dễ đọc.

## Cách mở

Khi kết thúc giao việc, skill sẽ tự chạy lệnh dưới đây và mở trình duyệt; bạn cũng có thể chạy tay bất cứ lúc nào:

```bash
node workbench/scripts/open.mjs <thư mục dự án video thành phẩm>     # lần đầu chạy sẽ tự cài phụ thuộc
```

- Địa chỉ cố định là `http://localhost:5198/`, mở kèm `?import=project` thì sẽ tách video thành nhiều track theo danh sách video thành phẩm.
- Mở lại cùng một phiên bản video thành phẩm thì giữ các thay đổi lần trước của bạn; chỉ khi mã video thay đổi (hash nội dung danh sách khác) mới nhập lại, thay đổi cũ được đẩy vào ngăn xếp hoàn tác, ⌘Z là lấy lại được.
- Mọi thay đổi tự lưu trong trình duyệt (localStorage), đóng trang không mất. Dừng dịch vụ: `kill $(cat workbench/.dev.pid)`.

## Tổng quan giao diện


Năm vùng, từ trái sang phải, từ trên xuống dưới:

| Vùng | Vị trí | Làm gì |
|---|---|---|
| Thanh trên cùng | Trên cùng | Tên dự án, hoàn tác / làm lại, xuất video thành phẩm, xuất / nhập JSON, đặt lại demo |
| Thư viện tài nguyên | Cột trái | Đơn vị video thành phẩm, tài nguyên dự án, 150 demo chuyển động, SFX và BGM; bấm để xem trước, kéo để đặt lên track |
| Xem trước | Giữa | Xem trước thời gian thực bằng Remotion Player + điều khiển phát |
| Bảng thuộc tính | Cột phải | Văn bản / cỡ chữ / màu của clip đang chọn, thời gian và tốc độ, lớp |
| Timeline | Dưới cùng | Chỉnh sửa nhiều track: dời, cắt mép, tách, nhân đôi, đổi tốc độ, thứ tự lớp |

Ba đường phân cách đều kéo được, dùng để chỉnh độ rộng hai cột và chiều cao timeline, kích thước sẽ được ghi nhớ.

## Thanh trên cùng


- **Tên dự án**: bấm trực tiếp để sửa, tên file MP4 / JSON khi xuất dùng tên này.
- **Hoàn tác / làm lại** (⌘Z / ⇧⌘Z): mỗi thao tác chỉnh sửa là một bước; nhập liên tục trong 0.8 giây ở cùng một điều khiển được gộp thành một bước.
- **Xuất video thành phẩm**: giao dự án hiện tại cho dev server render bằng Remotion, nút hiển thị phần trăm tiến độ; xong thì chuyển thành "✓ Đã xuất · Hiện file", bấm vào để định vị MP4 trong Finder (đầu ra ở `workbench/exports/`). Thời lượng xuất chính xác đến khi clip cuối kết thúc.
- **Xuất JSON / nhập**: dự án là một file JSON, có thể lưu trữ, gửi cho người khác, hoặc dán vào bảng Props của Remotion Studio.
- **Đặt lại demo**: đổi về dự án demo có sẵn (hoàn tác được).

## Thư viện tài nguyên

Ba tab, mọi mục đều là **bấm = xem trước ở giữa, kéo vào timeline = thêm clip**.

### Tài nguyên


- **Nhập video thành phẩm**: tách và nhập lại theo danh sách `src/workbench.ts` của dự án video thành phẩm (hoàn tác được trong một bước).
- **Đơn vị video thành phẩm (có thể thêm một bản nữa)**: mỗi loại cảnh, thẻ chữ, thanh phụ đề, chuyển cảnh trong video là một thẻ, ghi thời lượng và "chỉnh được tham số". Muốn thêm một đoạn thẻ chữ cùng kiểu ở chỗ khác thì kéo một bản lên track là được.
- **File tài nguyên (public/ của dự án)**: ảnh, video có sẵn trong dự án video thành phẩm, gom nhóm thu gọn theo thư mục.

### Thư viện chuyển động


- Nhóm "Workbench" gồm 4 thẻ gốc có tham số: chữ thông dụng, thẻ chữ Ink Press, thanh phụ đề thuyết minh, chuyển cảnh chớp trắng ấm; văn bản, màu, cỡ chữ đều chỉnh được.
- Phía dưới liệt kê toàn bộ **150 demo chuyển động** theo nhóm (mở đầu và thương hiệu, dàn chữ, biểu đồ dữ liệu…). Hình thu nhỏ là frame đại diện, **rê chuột mới phát lặp vòng**, không nhấp nháy khắp màn hình.
- Nhãn ghi thời lượng thẻ; thẻ có nhãn "chỉnh được tham số" thì bảng thuộc tính có các cột nội dung và kiểu dáng. Thẻ demo sau khi lên track có thể cắt, đổi tốc độ, đóng băng, biến đổi lớp.

### SFX

Trang SFX cung cấp lối tìm Freesound, audio của video này và BGM dự phòng.

- **Audio của video này**: SFX trong `public/` của dự án video thành phẩm, "×N" bên phải là số lần dùng trong video gốc.
- **Freesound**: bấm lối vào để tìm SFX, để Agent tải về video này theo [quy trình chọn chất liệu](../references/sfx-sourcing.md), mở lại workbench sẽ thấy trong danh sách audio của video này.
- **BGM dự phòng**: giữ 5 bài nhạc trong `assets/audio/bgm/` của repo.
- Clip audio sau khi lên track có thể cắt vào, đổi tốc độ (playbackRate), chỉnh âm lượng, không bị câm.

## Xem trước và điều khiển phát


- Giữa là Remotion Player, hình ảnh khớp từng frame với kết quả render cuối (đã kiểm ở mức pixel); sửa bảng thuộc tính hoặc kéo clip thì xem trước đổi theo ngay.
- Thanh điều khiển: ⏮ về đầu, ▶ / ⏸ phát (Space), mã thời gian (giây.frame / tổng độ dài), công tắc lặp, khung hình và tốc độ khung.
- Bấm vào chính khung hình cũng phát / tạm dừng; ← / → bước từng frame, giữ Shift thì mỗi lần 10 frame.
- Bấm bất kỳ mục nào trong thư viện tài nguyên sẽ chuyển sang chế độ **xem trước tài nguyên**, phát lặp riêng thẻ đó; bấm "Back to project" để quay lại xem trước timeline:


## Bảng thuộc tính


Sau khi chọn clip trên timeline, cột phải chia làm ba phần:

- **Nội dung và kiểu dáng**: tự sinh từ schema do thẻ khai báo — văn bản, văn bản nhiều dòng, thanh trượt, màu, danh sách thả, công tắc. Với các cảnh trong video thành phẩm, các tham số cấp ngữ cảnh (wordmark, tiêu đề phụ, chú thích, cỡ chữ, màu mực, màu nhấn hổ phách, nền giấy…) đều được phơi ra ở đây; nhịp chuyển động (thời lượng bật vào, easing, đường đi camera) cố ý không phơi ra, để tránh chỉnh hỏng chất lượng.
- **Thời gian và tốc độ**: điểm bắt đầu, thời lượng (giây), thanh trượt tốc độ và phím tắt 0.5× / 1× / 1.5× / 2×, điểm cắt vào, "↺ Khôi phục thời lượng gốc". Khi fps của thẻ khác fps của dự án sẽ có một dòng nhắc ở đây.
- **Lớp**: độ mờ đục, thu phóng, dịch chuyển X / Y.

"Xoá clip" ở dưới cùng tương đương phím Delete.

## Timeline


- **Thanh công cụ**: ✂ tách (S, cắt clip đang chọn tại đầu phát), nhân đôi (⌘D, nối sau clip gốc), xoá (Delete), + track (thêm ở lớp trên cùng), vừa khung (thu phóng vừa đủ xem hết), thanh trượt thu phóng.
- **Đầu track**: kéo tay cầm bên trái lên xuống để đổi thứ tự lớp (lớp trên đè lớp dưới); 👁 ẩn / hiện cả track; × xoá track. Khi nhập video thành phẩm, thứ tự track khớp z-order của video gốc: chuyển cảnh > phụ đề > lớp phủ > cảnh > nhạc > SFX.
- **Clip**: kéo thân để dời vị trí (tự bắt dính vào điểm đầu/cuối của clip khác), kéo lên xuống sang track khác, kéo tay cầm hai bên để cắt mép (mép trái cắt vào, mép phải cắt ra); huy hiệu trên clip hiển thị thời lượng, tỉ lệ tốc độ, số giây cắt vào, độ mờ đục.
- **Thước**: bấm hoặc kéo thước để nhảy đầu phát; đường đỏ là đầu phát hiện tại.
- Cùng một track cho phép clip chồng nhau (tầng lớp biểu diễn bằng nhiều track).

## Phím tắt

| Phím | Tác dụng |
|---|---|
| Space | Phát / tạm dừng |
| ← / → | Bước từng frame; giữ Shift thì mỗi lần 10 frame |
| S | Tách clip đang chọn tại đầu phát |
| ⌘D | Nhân đôi clip đang chọn |
| Delete / Backspace | Xoá clip đang chọn |
| ⌘Z / ⇧⌘Z | Hoàn tác / làm lại |

## Một lần chỉnh sửa điển hình

1. Sau khi giao, workbench tự mở, video đã được tách sẵn trên timeline.
2. Bấm "S1" (cảnh mở đầu nét mực) trên timeline, ở cột phải đổi "wordmark" thành tên thương hiệu mới, kéo to "cỡ chữ wordmark", xem trước cập nhật ngay.
3. Thấy phụ đề nào đó vào quá sớm thì kéo clip phụ đề lùi lại một chút; muốn cảnh chậm hơn thì kéo tốc độ về 0.8×.
4. Từ "Thư viện chuyển động" kéo một thẻ mở đầu vào track trên cùng làm đoạn đầu, từ "SFX" kéo một âm whoosh khớp với điểm bắt đầu của nó.
5. Bấm "Xuất video thành phẩm", chờ tiến độ chạy xong, "Hiện file" để lấy MP4.

## Nâng cao

- Để video thành phẩm của bạn chỉnh được từng thuộc tính: component cảnh làm tham số ngữ cảnh thành props + schema, viết một danh sách `src/workbench.ts`, xem [references/workbench.md](../references/workbench.md) §2–§3.
- Kiểm tra việc tách không mất mát: `cd workbench && npm run parity`, so sánh từng frame kết quả nhập với video gốc.
- Góc nhìn Remotion Studio: `cd workbench && npm run studio`, mỗi thẻ là một composition, bảng Props và schema của workbench cùng nguồn.
