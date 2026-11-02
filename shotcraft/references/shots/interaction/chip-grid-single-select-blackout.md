---
name: chip-grid-single-select-blackout
Mô tả: Năm chip lựa chọn xếp 3+2 căn giữa mờ vào từng cái; frame được chọn trước hết chèn một frame khối ép màu xám, ngay sau đó trong vài frame nền đổi thành đen mực, chữ thành trắng và nảy nhẹ 1→1.04→1 cực nhẹ, các chip còn lại mờ xuống 18% nhưng vị trí khóa chết; sau đó các mục còn lại về 0, chip đen dịch lên thu hẹp, bên dưới nhô lên kết toán giá
Dùng cho: Demo tương tác chọn đơn/gói/bậc; cảnh quay nhân quả "chọn nó rồi sẽ thế nào"; chuỗi kết toán giá/tham số
Thời lượng: khoảng 5.5s (165f@30fps)
Năng lượng: trung bình thấp (điểm nổ duy nhất là frame chớp xám đó, còn lại đều đang thu)
---

## Ý đồ
Một frame chớp xám + ba frame đảo đen, là tách hai cấp trạng thái `:active → :selected` của UI thật ra để diễn.
Khán giả thấy là "ngón tay ấn xuống" rồi "hệ thống xác nhận", chứ không phải một lần chuyển gradient. Các
chip còn lại hạ xuống 18% mà **vị trí tuyệt đối không dịch**: một khi sắp xếp lại, khán giả sẽ tưởng trang đã làm mới,
ngữ nghĩa "chọn đơn" mất.

## Cốt lõi chuyển động
- 5 chip chia hai hàng 3+2 căn giữa (nguyên bản 1080p: cao 96, bo góc 48, gap 22, chữ 36px, bề rộng cố định 346/364/476/236/330),
  từ 8f nhô lên snappy cách nhau 3f; phía trên tiêu đề phụ + câu hỏi 84px đến trước
- Con trỏ 26–54f từ phải dưới đi cung swift tới chip mục tiêu (báo trước nhân quả), 56f bấm xuống
- **1 frame chớp xám khi ép**: chỉ riêng frame FS=56, lớp phủ `rgba(120,128,146,.5)`
- **Đảo đen**: 57→62f linear (5 frame) điều khiển nền trắng→đen mực `#0b1020`, viền, chữ mực→trắng, đồng thời ✓ mọc từ rộng 0
- **Nảy khi ép**: `sc = 1 + sin(pr·π)*0.04`, pr chạy 57→66f — sin đảm bảo đầu cuối đều về đúng 1
- **Các mục còn lại hạ cấp**: 57→66f outQuad ép opacity xuống 18%, `transform` luôn là `none`
- Ánh sáng nhân vật chính: sau khi đảo đen dưới chip sáng một vòng ánh hạ cánh xanh coban cực nhạt (chỉ cho nhân vật chính một lần), bóng theo độ nâng đậm hơn lớn hơn
- **Thu gọn**: từ 101f (sau khi chọn ≈1.5s) các mục còn lại 9f về 0; chip đen 18f smooth dịch lên y=330, scale→0.88,
  ngang trở về đường giữa (hình học do bề rộng cố định tính ra, không đo lúc chạy); câu hỏi đồng thời dịch lên mờ đi nhường chỗ
- Kết toán: 108f giá gốc $42.00 nhô lên → 118f một nét gạch gạch bỏ và lùi xám → từ 116f giá hiện tại $34.44 nhô lên từng chữ (180px)
  → 128f «Save 18% · billed $413.28 yearly» xanh coban overshoot bật ra; 134–165f hold

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Vào cảnh | từ 8f, cách nhau 3f, mỗi cái 16f snappy | 5 chip trải xong trong 1s, dành thời gian cho đoạn được chọn |
| Thời điểm được chọn | FS = 56f (khoảng 1/3 cả video) | đoạn trước đọc đề, đoạn sau xem kết quả; sớm hơn 40f khán giả chưa đọc xong các lựa chọn |
| Chớp xám | 1 frame, rgba(120,128,146,.5) | **chỉ một frame**: cho 2 frame trở lên thì đọc thành highlight hover chứ không phải ấn xuống |
| Đảo đen | 57→62f linear (5f) | linear là cố ý: thêm ease sẽ khiến việc "đổi đen" có cảm giác quá trình, quá mềm |
| Nảy khi ép | 1 + sin(pr·π)·0.04, trải 9f | 0.04 là cực nhẹ; đến 0.1 thành nút nảy, giành cảnh |
| Hạ cấp các mục còn lại | hạ xuống 18%, vị trí transform:none | **khóa vị trí là điểm sống còn**: hạ xuống 18% mà vẫn ở chỗ cũ mới đọc thành "không được chọn" chứ không phải "biến mất" |
| Thời điểm thu gọn | từ 101f (sau chọn ≈1.5s), 18f smooth in-out | 1.5s là thời gian lưu ngắn nhất để khán giả nhìn rõ trạng thái được chọn; rút xuống 0.5s thì vội |
| Dịch lên thu hẹp | đến y=330, scale→0.88, ngang bù về đường giữa | không bù đường giữa thì sau khi dịch lên sẽ lệch trái, đọc thành "bị kéo đi"; thu quá 0.85 chữ dưới 32px |
| Thứ tự kết toán | giá gốc → gạch bỏ → giá hiện tại → viên thuốc số tiền tiết kiệm, cách nhau 8–10f | cho giá cũ trước rồi gạch đi, khán giả mới đọc được nhân quả "rẻ đi rồi" |

## Lỗi đã gặp
- Dịch chuyển về đường giữa của chip được chọn do bề rộng chip cố định tính ra (không đo offsetWidth lúc chạy) — đổi nội dung chữ phải đồng thời đổi bảng bề rộng,
  nếu không chữ tràn hoặc sau khi dịch lên lệch khỏi đường giữa
- `transform` của các chip còn lại phải ghi tường minh `'none'`, không thể dựa vào flex tự sắp xếp lại, nếu không khi các mục còn lại về 0 sẽ trượt ngang
- Nội dung giữ chỗ: tên 5 lựa chọn chu kỳ thanh toán (Annual billing … Nonprofit rate) + kết toán «$42.00 → $34.44/mo, Save 18%»,
  khi triển khai thay hết; tên lựa chọn quá dài sẽ làm vỡ bề rộng cố định (mục thứ ba "Two-year commitment" là bài thử áp lực tên dài)

## Mã tham khảo
demos/interaction/chip-grid-single-select-blackout/
(ChipGridSingleSelectBlackout.tsx)
