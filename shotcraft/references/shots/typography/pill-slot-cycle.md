---
name: pill-slot-cycle
Mô tả: Luân phiên ô từ giữa câu — thân câu cố định ghim chết không động, huy hiệu pill cuối câu cứ ~0.7s cuộn một ô như máy đánh bạc (cái cũ bay lên tăng tốc mờ đi, cái mới từ dưới trượt vào mang blur), đổi liên tiếp N từ tính năng rồi dừng thành câu hoàn chỉnh để thu lại
Dùng cho: lời giải thanh lịch nhất cho văn án loại "liệt kê tính năng" (nhanh hơn danh sách từng mục, có ngữ nghĩa hơn cuộn cấp ký tự); đoạn có một điểm bán một câu + nhiều cụm động từ
Thời lượng: vào 12f + mỗi nhịp 21f × số từ + thu lại 14f + hold; 6 từ khoảng 6.7s (demo 200f, gồm hold 48f cả câu hoàn chỉnh)
Năng lượng: trung bình (máy đếm nhịp ổn định, không có đỉnh)
---

## Ý đồ
Liệt kê sáu tính năng, danh sách cần sáu hàng, fade-in từng mục cần sáu nhịp lại chiếm kín màn hình. Luân phiên ô từ nhét chúng
vào **một ô trong một câu**: thân câu "One skill to ___" (demo nói về brand mẫu: Storyboard it → Capture the page →
Move the camera → Cut on the beat → Design the sound → Render the film) là lời hứa, mỗi pill
cuộn qua trong ô là bằng chứng, cuối cùng pill bay đi, "do it all." vào vị trí — bằng chứng
liệt kê xong, kết luận đóng dấu. Cấu trúc tự mang ba hồi: lời hứa→liệt kê→thu lại. Điểm sống còn là thân câu
**không nhúc nhích**: mắt khán giả suốt phim ghim ở ô, thân câu mà rung thì cảm giác liệt kê tan.

## Cốt lõi chuyển động
- Thân câu định vị tuyệt đối, neo chết đầu trái — **không thể dùng flex căn giữa**, chiều rộng pill đổi sẽ kéo
  thân câu sắp xếp lại (hố đã dẫm ở vòng đầu, đã thành án lệ)
- Mỗi nhịp 21f (~0.7s), 8f đầu hoàn thành đổi vị trí, 13f sau đứng yên — đoạn đứng yên là để khán giả
  đọc từ, nhịp không đọc kịp thì coi như chưa đổi
- Vào: translateY 120→0 + blur 14→4→0, Easing.out(cubic);
  ra: translateY 0→-130 + blur 0→10, Easing.in(cubic) tăng tốc bay đi
  — cái mới đến giảm tốc dừng, cái cũ tăng tốc chạy trốn, cảm giác hướng là "lật trang lên"
- Trong ô dùng pill giữ chỗ vô hình (visibility hidden) chống bề rộng, hai cái mới cũ định vị tuyệt đối
  chồng lên — bề rộng ô đổi tự nhiên theo từ hiện tại mà không rung
- Nhịp thu lại: pill cuối bay lên (7f ease-in), "do it all." từ dưới 90px mang
  Easing.back(1.4) overshoot vào vị trí — overshoot duy nhất cả phim, dành cho kết luận; sau khi vào vị trí cả hàng dùng smooth 26f từ từ căn giữa
  (trong lúc liệt kê thân câu vẫn neo chết bên trái, chỉ khi câu kết luận hoàn chỉnh mới di chuyển), giữa "to do" thu về khoảng cách từ thường

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Độ dài nhịp | 21f/từ, 5–7 từ | <16f không đọc kịp cụm; >28f cảm giác máy đếm nhịp tan; 8+ từ khán giả bắt đầu đếm |
| Cửa sổ đổi vị trí | 8f đầu của nhịp | Kéo dài tới 12f+ cái mới cũ cùng màn quá lâu, đọc thành hai pill tranh nhau |
| Khoảng cách bay | vào +120 / ra -130px | <80px đọc thành nháy đổi tại chỗ; vào ra bất đối xứng (ra xa hơn chút) làm lúc rời đi dứt khoát hơn |
| Motion blur | vào ≤14 / ra ≤12px blur dọc, tính theo tốc độ thật (đứng yên bằng 0); vào rotateX -38°→0, ra 0→34° quanh trục lăn lật trang | Bỏ blur thì đổi vị trí đọc thành nảy cứng; >20px khung giữa nhòe thành mảng màu |
| Overshoot thu lại | Easing.back(1.4), 14f | >2 kết luận vào vị trí như hoạt hình; không overshoot thì kết luận và liệt kê không có cách biệt đẳng cấp |
| Hold kết thúc | Cả câu đứng yên ≥45f | Câu này là mục đích của cả đoạn, không hold bằng liệt kê vô ích |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Thẻ này là luân phiên pill cấp cả từ và nhúng trong câu sống (không phải cuộn cơ khí cấp ký tự/chữ số) — văn án là
  cấu trúc "thân câu + cụm động từ" mới dùng thẻ này, thuần số/thuần từ tiêu đề đừng gượng ép
- Phân công với typewriter-moves: máy đánh chữ là "từng chữ một dựng câu", thẻ này là
  "câu dựng xong rồi thay linh kiện" — cùng phim có thể cùng tồn tại nhưng đừng dùng liên tiếp trên cùng một câu văn án
- Phân công với type-rhythm-sync: thẻ kia là chữ có sẵn đổi thuộc tính theo nhạc (không đổi nội dung),
  thẻ này đổi nội dung — khi bám nhạc thẻ này chỉ cần căn điểm nhịp vào nhịp trống, đừng chồng thêm xung độ đậm chữ
- Độ dài cụm pill phải gần nhau (demo dài nhất "Capture the page" / "Design the sound") — chênh dài ngắn >2 lần
  bề rộng ô nhảy quá mạnh, trọng tâm câu văng trái phải
- Câu kết luận và thân câu cỡ chữ độ đậm phải hoàn toàn giống nhau (demo đều 96px/800) —
  "do it all." mà lớn hơn thân câu thì đọc thành tiêu đề mới chứ không phải bổ sung câu

## Mã tham khảo
demos/typography/pill-slot-cycle/
(PillSlotCycle.tsx)
Nguồn video gốc: notion-ai 4.5–8.5s
