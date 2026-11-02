---
name: bezier-source-converge-merge
Mô tả: Bốn nút nguồn bên trái mỗi nút có một đường bezier mảnh nối tới cùng một điểm hội tụ bên phải, các đường draw-on lệch nhịp từ trái sang phải, nút trượt dọc theo đường của mình về điểm hội tụ và thu nhỏ ba giai đoạn tăng tốc đến khi biến mất, gói dữ liệu màu nhấn trượt dọc đường suốt cảnh, nuốt xong thì các đường bị xoá ngược từ đầu trái chỉ còn lại logo brand (demo: logo brand mẫu đặt trên đĩa sứ trắng)
Dùng cho: Cảnh quay cơ chế cốt lõi kiểu "hợp nhất nhiều nguồn/tiếp nhận thống nhất/gom dữ liệu"; đoạn giải thích của sản phẩm tích hợp, tổng hợp, một cửa vào duy nhất
Thời lượng: khoảng 5.6s (168f@30fps)
Năng lượng: trung bình (cảnh dài tiến chậm, gói dữ liệu trượt giữ độ sống; khoảnh khắc nuốt là đỉnh nhỏ duy nhất)
---

## Ý đồ
"Chúng tôi đã thống nhất bốn nguồn" là một câu trừu tượng. Chuyển động này biến nó thành một quá trình vật lý nhìn thấy được: trước hết dựng bốn đường độc lập
(draw-on là "đã nối"), rồi để bốn nguồn thật sự đi theo đường vào cùng một điểm và bị hút vào (thu nhỏ
về 0 là "bị nuốt"), cuối cùng xoá đường chỉ để lại logo brand ("giờ chỉ còn một"). Ba đoạn kể chuyện mỗi đoạn có
điểm đầu điểm cuối rõ ràng, người xem không cần lời dẫn cũng đọc ra quan hệ nhân quả.

## Cốt lõi chuyển động
- Hình học đường: mỗi đường `d = "M -22,y L 74,y C 186,y 214,120 332,120"` — điểm đầu nằm ngoài khung -22,
  74 là vị trí nút nguồn đứng yên, sau đó là một đoạn bezier bậc ba uốn về điểm hội tụ (332,120). Bốn đường chỉ khác y bắt đầu
  (36/92/148/204), nên độ cong tự nhiên khác nhau, góc đổ vào cũng khác nhau
- draw-on dùng `stroke-dasharray = len` + `dashoffset = len*(1-draw)`, `seg(t, 0.04+i*0.045,
  +0.17, E.outQuad)` — lệch 0.045 làm bốn đường như được nối lần lượt chứ không sáng cùng lúc
- Định vị nút dùng `getPointAtLength`: x=74 đúng là điểm cuối đoạn thẳng, chấm thẳng tỉ lệ trên đường
  `f0 = 96/len` (bản cũ quét 40 bước không đủ chính xác, bốn nút sẽ không xếp thành một hàng), lúc chạy `frac = f0 + (1-f0)*conv`, `conv = seg(t, 0.34, 0.74, E.inOutCubic)` —
  nút đi **dọc đường cong thật**, không phải nội suy giữa hai điểm
- Thu nhỏ ba giai đoạn: khi `conv < 0.75` thì 44→15px (gầy đi chậm), khi `conv ≥ 0.75` thì 15→0px (rụng hết trong
  1/4 hành trình cuối) — tốc độ đổi kích thước ở đoạn sau gấp hơn 4 lần đoạn trước, đó chính là cảm giác tăng tốc "bị hút vào";
  cỡ chữ co theo `size*0.26` đồng bộ, nhãn không tách khỏi nút
- Gói dữ liệu: `pkCycle = (seg(t, 0.1, 0.74, E.linear)*2) % 1` đi hai chu kỳ nguyên, mỗi đường cộng
  lệch pha `i*0.13`; độ trong suốt dùng `1 - |cycle-0.5|*0.6` để gói sáng nhất ở giữa đường, mờ ở hai đầu —
  tránh thấy gói tự nhiên xuất hiện ở điểm đầu
- Xoá: `erase = seg(t, 0.78, 0.9, E.outQuad)` đẩy dashoffset thành giá trị âm (`-erase*len`),
  nét đứt rút đi từ phía **điểm đầu**, ngược hướng với draw-on, đọc là "đường được thu về"
- Huy hiệu: `seg(t, 0.16, 0.26)` hiện dần và phóng từ 0.7 lên 1, lúc nuốt (0.7→0.78 outBack cộng 12%,
  0.78→0.86 outQuad giảm lại) làm một xung tiếp nhận; phụ đề cuối `endCap` hiện dần sau 0.84

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Số nguồn | 4 đường (y=36/92/148/204, cách nhau 56) | 4 đường là điểm ngọt: độ cong khác biệt rõ mà không rối; >6 đường thì bezier của vài đường giữa gần như trùng nhau, góc đổ vào không phân biệt được |
| draw-on | điểm đầu `0.04+i*0.045`, cửa sổ 0.17, outQuad | Lệch 0.045 khoảng 7f; về 0 sẽ đọc là bốn đường quét ra cùng lúc, mất nghĩa "nối từng đường" |
| Cửa sổ hội tụ | 0.34→0.74 (inOutCubic) | Chiếm 40% cả cảnh, là đoạn chính; khởi chậm của inOut là "khởi động", thu chậm là "vào vị trí", đổi sang linear lập tức thành băng chuyền đều tốc |
| Thu nhỏ ba giai đoạn | 44→15px (75% đầu) → 0 (25% cuối) | Điểm gãy 0.75 càng muộn thì hút vào càng đột ngột; dời xuống 0.5 thành "thu nhỏ một mạch", mất cú nuốt |
| Chu kỳ gói dữ liệu | 2 chu kỳ nguyên (0.1→0.74 tuyến tính) | Phải là số chu kỳ nguyên, nếu không khung cuối gói dừng giữa đường; tăng lên 4 chu kỳ sẽ đọc là dòng dữ liệu rất gấp, cũng dễ chồng lên nút |
| Lệch pha gói | `i*0.13` | Làm bốn gói lệch nhau, tránh xếp thành một hàng cùng đổ vào; bằng 0 sẽ thấy bốn gói chạy đều tăm tắp như một chuyến xe xuất bến |
| Xoá | 0.78→0.9, dashoffset lấy âm | Hoàn tất trong 12f; việc xoá phải diễn ra sau khi mọi nút đã biến mất (conv=0.74 kết thúc, nút phai xong trước 0.92), nếu không đường mất trước, nút treo lơ lửng |
| Xung huy hiệu | outBack +12% (0.7→0.78) → hạ xuống (0.78→0.86) | 12% là mức "đã nhận được"; >25% sẽ cướp sự chú ý của chính cú hội tụ |

## Lỗi đã gặp
- `getTotalLength` / `getPointAtLength` chỉ có hiệu lực sau khi SVG đã gắn vào document và layout xong,
  code dùng cờ `ready` làm trong `prime()` ở khung đầu — khi chuyển sang Remotion, khung đầu có thể không lấy được
  độ dài (fallback đã viết `|| 380`). Cách chắc chắn là tính sau `useEffect`/layout, hoặc tính sẵn
  bảng hằng số, nếu không khung đầu sẽ có một lần nhảy lệch vị trí
- `f0` chấm thẳng theo độ dài đoạn thẳng 96 (`96/len`). Bản cũ quét tuyến tính 40 bước, độ chính xác chỉ 1/40, vị trí đứng yên
  của nút sẽ lệch khỏi 74, bốn nút không xếp thành một hàng — đổi đường (nhất là độ dài đoạn thẳng) thì phải sửa phép chấm này theo
- Opacity của nút chỉ bắt đầu phai sau `conv > 0.92`, mà conv đến 1 ngay ở t=0.74, nên nút biến mất
  khi kích thước về 0 chứ không phải phai đi. Đây là cố ý (bị hút vào thì không nên phai), nhưng nếu dời muộn
  điểm gãy ba giai đoạn, sẽ thấy nút đột ngột biến mất khi vẫn còn kích thước
- Nút là icon đường nét thang xám (demo: bốn loại tư liệu gồm ảnh chụp trang/thẻ cảnh quay/code/âm thanh) trên đĩa tròn sứ trắng giữ chỗ (phân tầng xám chỉ để phân biệt bốn đường), khi triển khai có thể thay bằng logo nguồn thật;
  màu nhấn chỉ dành cho gói dữ liệu và gợn sóng, đừng tô màu nút, nếu không chủ thể thị giác của điểm hội tụ bị cướp mất. Logo ở điểm hội tụ phải đặt trên một
  đĩa tròn đục — điểm cuối đường cong và gói dữ liệu đều rơi vào tâm điểm hội tụ, logo dạng hở (như khung ngắm có khuyết) đặt thẳng lên sẽ lộ đầu đường qua chỗ hở
- Điểm hội tụ (332,120) và viewport SVG 440×240, `overflow:visible` là một bộ toạ độ gắn liền nhau. Đổi tỉ lệ
  canvas phải chấm lại cả bộ, điểm đầu đường -22 phụ thuộc `overflow:visible` mới lộ được đoạn ngoài khung
- Phụ đề "From screenshot to showreel" (khẩu hiệu quảng bá của brand mẫu) xuất hiện sau 0.84 — nếu cần ghép lời dẫn, câu này
  nên xuất hiện đúng lúc lời dẫn rơi chữ chứ không phải theo nút hoạt hoạ

## Mã tham khảo
demos/ui-entrance/bezier-source-converge-merge/
(BezierSourceConvergeMerge.tsx)
