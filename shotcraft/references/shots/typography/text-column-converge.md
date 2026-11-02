---
name: text-column-converge
Mô tả: Hai từ đối đầu rồi hợp lại — "NEW" bên trái và từ tính năng bên phải ghim chết ở hai bên lề màn hình bằng nhau, cắt cứng luân phiên, suốt phim không co lại chút nào, đổi đến từ cuối mới trượt ease-in-out một lần duy nhất vào giữa khớp thành cụm từ, chữ nhỏ phía dưới hiện gần như cắt cứng; thẻ chữ công bố kiểu kết thúc
Dùng cho: đoạn danh sách tính năng thu về tên sản phẩm/khẩu hiệu (kiểu "NEW × một chuỗi tính năng → NEW <tên sản phẩm>"); recap kiểu họp báo ra mắt, công bố số phiên bản
Thời lượng: luân phiên 7–16f/từ × 8–9 từ + hợp lại ~36f + đứng yên sau chữ nhỏ; cả đoạn khoảng 5–6s
Năng lượng: trung bình-thấp (nhịp máy móc, khí chất danh sách thông số chữ nhỏ, không phải đập chữ)
Nhãn: outro
---

## Ý đồ
Hai từ chiếm hai bên trái phải như trang mục lục đối đầu, khán giả tưởng chỉ là phụ đề luân phiên; đến khi từ cuối
dừng ổn định mới phát hiện trái phải thực ra là hai nửa của cùng một câu — một lần hợp lại liên tục duy nhất đã truy nhận cả đoạn
luân phiên là "tạo hồi hộp". Điểm sống còn là **ghim chết**: trong lúc luân phiên vị trí hai từ không nhúc nhích một pixel,
lề màn hình trái phải hoàn toàn bằng nhau (phim gốc đo thực 412 vs 413@1280), mọi co lại dần dần đều sẽ
tiết lộ sớm việc hợp lại, làm công bố loãng thành thanh tiến độ. Hợp lại chỉ được xảy ra một lần, và phải ở sau
từ cuối — đây là công bố kết thúc, không phải hiệu ứng liên tục.

## Cốt lõi chuyển động
- Mép trái từ trái, mép phải từ phải mỗi bên ghim chết ở lề màn hình bằng nhau (đo thực 412/413px
  @1280 của phim gốc, ×1.5 → 618/1302@1920); từ bên phải đổi dài ngắn đều định vị theo mép phải
- Luân phiên từ hoàn toàn cắt cứng, số khung dừng không đều (16/12/9/8/7/8/10/12f, nhịp máy móc
  mang chất người); suốt luân phiên khoảng cách không co chút nào (án lệ: bản co dần bị người dùng bác bỏ làm lại)
- **Hợp lại một lần duy nhất**: từ cuối dừng ổn định ~10f sau, ~1.2s (36f) ease-in-out
  (cubic) trượt liên tục, hai từ trượt đến căn giữa theo đường giữa màn hình rồi định hình
- Điểm cuối hợp lại tính theo bước tiến thực tế của font monospace (0.6em+letterSpacing × số ký tự),
  hai từ khớp đúng một dấu cách, không chồng không hở; không có scale stamp, không có dịch bù lần hai
  (demo: brand mẫu có tám từ tính năng luân phiên, từ cuối là wordmark chữ thường của brand mẫu, điểm cuối tính theo `NEW ` + số ký tự wordmark;
  chữ nhỏ là nửa sau của câu ngắn brand "CRAFT THE SHOT.")
- Sau khi định hình ~18f chữ nhỏ nghiêng hiện gần như cắt cứng (4f fade nhanh, không dịch chuyển), cùng
  mép trái với cả hàng, cỡ chữ bằng phần thân
- Chất cảm: nền tối màu lạnh + ánh sáng đỉnh cực nhạt + vignette/hạt; khoảnh khắc đổi từ 1 khung sáng lên, NEW trong luân phiên là xám thứ cấp,
  khi hợp lại sáng lên màu chính theo tiến độ; trượt hợp lại theo tốc độ thêm motion blur ngang (≤4px, đứng yên bằng 0);
  demo dài 180f (xuất `TEXT_COLUMN_CONVERGE_DURATION`)

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Lề màn hình | 618px@1920 (**đo thực phim gốc** 412/413@1280 ×1.5) | Trái phải chênh >2px đọc thành không thẳng; lề là danh tính của thẻ này, đừng đổi thành tỉ lệ vàng |
| Dừng từ | 7–16f không đều | Dừng đều đọc thành máy đếm nhịp; <7f đọc không kịp từ |
| Kích hoạt hợp lại | Từ cuối dừng ổn định +10f (phim gốc 32.4→32.7s đo thực) | Thời gian dừng ổn định quá ngắn, khán giả chưa nhận ra "từ này không đổi nữa" đã bắt đầu trượt |
| Thời lượng hợp lại | 36f ease-in-out cubic (**đo thực phim gốc** ~1.2s trượt liên tục) | <24f đọc thành nảy về chỗ; >50f đọc thành kéo lê |
| Bước khớp | 0.6em+letterSpacing/ký tự, font monospace | Font không monospace bước khớp không đoán được, sẽ chồng hoặc hở |
| Cỡ chữ | 42@1080p (**đo thực phim gốc** cao chữ ~20/720) | Đoạn này là khí chất danh sách thông số chữ nhỏ, phóng lên 60+ thành đập chữ (búa tạ một từ thì dùng outline-word-fill) |
| Chữ nhỏ hiện | Sau định hình +18f, fade nhanh 4f không dịch chuyển (phim gốc hiện thẳng giữa 34.4→34.6s) | Thêm trượt vào/fade-in dài thì tranh sân khấu của hợp lại |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Trùng lĩnh vực với type-rhythm-sync (nhịp thuộc tính chữ)/beat-cut-moves (nhịp cắt cứng):
  hai thẻ kia là "bản thân luân phiên chính là nội dung"; điểm sống còn của thẻ này là công bố kết thúc của **vị trí ghim chết + hợp lại lần cuối**,
  luân phiên chỉ là trải nền. Nếu đoạn không có "hợp lại công bố" thì đừng dùng thẻ này
- Hợp lại chỉ một lần — bản co dần mỗi đổi một từ co một bậc đã bị đối chiếu phim gốc bác bỏ và
  xoá, đừng hồi sinh
- Phải font monospace (demo dùng SF Mono); font tỉ lệ thì điểm cuối khớp không tính chuẩn được
- Phim gốc khoảnh khắc đổi từ có nhấp nháy độ sáng 1 khung (cảm giác xuống dòng máy đánh chữ), demo đã thêm lại 1f sáng lên;
  nhấp nháy >1f sẽ đọc thành lỗi

## Mã tham khảo
demos/typography/text-column-converge/
(TextColumnConverge.tsx)
Nguồn video gốc: raycast-teams.mp4 28–36s
