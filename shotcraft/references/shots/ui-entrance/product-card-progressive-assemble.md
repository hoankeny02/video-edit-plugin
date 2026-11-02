---
name: product-card-progressive-assemble
Mô tả: Thẻ chi tiết tự dựng như bị trích xuất từng trường — một "con trỏ điền" dẫn đầu nhảy ô, ảnh→tiêu đề→pill phân loại lần lượt pop→giá gốc hiện ra thì bị gạch bỏ hạ cấp, giá mới màu nhấn spring nhảy ra→phần thân từng dòng được tiết lộ và khối highlight quét từ trái sang phải→bảng màu sáng lên→nút được lấp đầy, cả thẻ suốt cảnh scale đẩy tới cực chậm
Dùng cho: Trình diễn năng lực trang chi tiết sản phẩm/mục; cảnh quay chính của câu chuyện kiểu "trích xuất có cấu trúc", "tự động điền", "dữ liệu tự mọc ra"
Thời lượng: khoảng 5.7s (172f@30fps)
Năng lượng: trung bình (sự kiện nhỏ liên tục bố trí dày, không có đỉnh bùng nổ đơn điểm; nhờ đẩy tới mà giữ cảm giác tiến lên)
---

## Ý đồ
Thẻ chi tiết mờ dần hiện thẳng, người xem chỉ thấy "có một tấm thẻ". Từng trường vào vị trí thì biến thẻ thành một
**biểu mẫu đang được điền**: mỗi trường tự vào vị trí, sự chú ý của người xem bị dắt đi một vòng qua cấu trúc thông tin của thẻ — ảnh ở đâu, tiêu đề ở đâu,
giá ở đâu, điểm trọng yếu của phần thân ở đâu. Gạch giá hạ cấp là sự kiện ngữ nghĩa duy nhất của cả cảnh (không phải "xuất hiện" mà là "thay đổi"),
nên nó được xếp ở vị trí nổi bật nhất giữa đoạn.

## Cốt lõi chuyển động
(demo: look sứ trắng, toạ độ gốc 1920; thẻ chi tiết 1520×840 chiếm 79% bề rộng khung, sản phẩm là chính brand mẫu: ảnh studio đặt logo, tiêu đề Shotcraft, điểm bán và bảng màu đều là của nó)
- Bảng thời gian trường dùng thẳng số khung 30fps: con trỏ tới ảnh 8 / tiêu đề 20 / pill 30 / giá 42 / phần thân 76 / bảng màu 96 / nút 114,
  trường bắt đầu vào vị trí 2f sau khi con trỏ tới; khoảng cách trong cùng nhóm 3f (pill, dòng thân, bảng màu), khoảng cách giữa các nhóm 10–20f — độ dày thưa của khoảng cách chính là phân nhóm thông tin
- Con trỏ điền: khung viền cobalt 2.5px + quầng mờ ngoài 6px + nhãn nhỏ AUTOFILL, giữa hai khung trường kề nhau dùng in-out bất đối xứng
  (`cubic-bezier(.4,0,.2,1)`, 6f) nội suy đồng thời vị trí và rộng cao; cuối cùng thu vào nút (ease-in 8f phai đi). Đây là hiệu ứng sáng duy nhất của cả cảnh
- Ô khung xương: trước khi trường vào vị trí, trong ô là thanh khung xương xám nhạt, khi vào vị trí khung xương phai theo tiến trình — "biểu mẫu đang được điền" chứ không phải "phần tử đang xuất hiện"
- Hai kiểu vào vị trí: `rise` (lên 10–26px + 6px→0 mất nét hiện dần, expo-out 14f) cho ảnh/tiêu đề/giá/phần thân; `pop`
  (lò xo vật lý damping 13, scale 0.4→1 vọt thấy được một lần) cho pill và bảng màu; món nhỏ pop, món lớn rise
- Hạ cấp giá f62 ($449 vào vị trí hoàn chỉnh rồi hold 18f): trong 6f cùng cửa sổ "scale 1→0.46 + xám đi + gạch bỏ 9px quét từ trái",
  từ f63 giá mới cobalt Free (Apache-2.0 mã nguồn mở) lò xo (damping 14) từ 1.18 thu về 1, chip OPEN SOURCE f69 trượt vào
- Highlight bút dạ: khối nền cobalt 16% `scaleX 0→1` (origin trái), f86 / f90 mỗi cái 6f — nhanh hơn cả trường vào vị trí, đọc là "bút quét qua"
- Nút: nền đen mực từ f116 trong 12f lấp đầy từ trái sang phải, văn bản f122 hiện dần
- Cả thẻ thở: `scale 1→1.035` (in-out bất đối xứng) trải trên 0–132f; vào cảnh 0–14f scale .96→1 + lên 30px; 40f cuối đứng yên định hình

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Bảng thời gian trường | con trỏ 8/20/30/42/76/96/114, vào vị trí +2f | Trường cùng loại cách 3 khung, khác loại cách 10–20 khung; đổi hết thành đều nhau sẽ đọc là điểm danh máy móc |
| Con trỏ nhảy ô | 6f, swift in-out, hình khung biến dạng đồng bộ | <4f đọc là loé; >10f con trỏ lê sau trường, "dẫn đầu nắm lấy" thành "khoanh chọn sau việc" |
| Hành trình một trường | 14f expo-out | Hành trình lớn hơn nhiều khoảng cách trong nhóm → vài trường cùng nhóm cùng động, khung hình là "trào lên" chứ không phải "chấm điểm" |
| Dịch chuyển rise | 10–26px (theo cỡ chữ) | Tiêu đề lớn dịch nhiều, chữ nhỏ dịch ít; >40px sẽ đánh nhau với cảm giác hướng đẩy tới của cả thẻ |
| pop | lò xo damping 13, 0.4→1 | pill và bảng màu kích thước nhỏ, vọt không đụng hàng xóm, món lớn dùng pop sẽ trông rẻ tiền |
| Điểm hạ cấp giá | f62 (giá vào vị trí rồi hold 18f) | Phải chừa thời gian "thấy rõ giá gốc trước", sát ngay lúc vào vị trí thì đọc là từ đầu đã là giá giảm |
| Lò xo giá mới | damping 14, 1.18→1 | Sự kiện phóng to nảy lại duy nhất của cả cảnh; giảm damping thì rung hai nhịp, tranh chú ý với động tác gạch bên cạnh |
| Highlight quét | 6f, `scaleX` từ trái | 5–6f là tốc độ bút dạ; >12f đọc là gradient màu nền chứ không phải gạch |
| Cả thẻ đẩy tới | `scale 1→1.035`, 0–132f | Trải trên 4.4s là thở thuần tuý; >8% thẻ sẽ đụng khung |

## Lỗi đã gặp
- Khung trường (điểm đặt con trỏ) là toạ độ tuyệt đối viết cứng: đổi cỡ chữ hoặc văn bản phải đồng bộ sửa box trong bảng `F`, nếu không khung con trỏ không bao được trường
- Trường cuối cùng yên vị ở ~f128, sau đó ~1.3s chỉ còn đẩy tới cực chậm — cho người xem thời gian đọc thông cả thẻ, đừng coi là bug mà cắt
- Ba dòng thân `white-space: nowrap` viết cứng không xuống dòng (34px, rộng dòng ≤ 700px). Đổi văn bản dài hơn hoặc tiếng Việt sẽ tràn mép thẻ,
  khi triển khai phải cấu hình lại cỡ chữ và độ dài dòng
- Giá mới và chip giảm giá là định vị tuyệt đối (x ước tính theo độ rộng số đậm 112px), đổi số chữ số của giá phải sắp lại, nếu không chip đè chữ
- Nội dung là cách điền ví dụ của brand mẫu ($449 gạch bỏ→Free, văn bản điểm bán, bảng màu bốn màu thương hiệu; $449 chỉ là giá gốc minh hoạ), cấu trúc trường mới là phần tái dùng được.
  Đổi sang dữ liệu sản phẩm thật thì số lượng trường thường thay đổi, bảng thời gian phải sắp lại khoảng cách theo phân nhóm trường mới
- Điểm bắt đầu của highlight (f86/90) muộn hơn lúc dòng chứa nó bắt đầu vào vị trí (f78/81) 8–9f; đổi thời gian dòng vào vị trí phải đồng bộ đổi highlight, nếu không thành "highlight tới trước, chữ đến sau"
- `BLUE` (cobalt) là nguồn sắc độ duy nhất của cả thẻ (con trỏ + giá mới + chip + highlight), đổi màu thương hiệu thì sửa accent của look; còn lại đều là màu trung tính

## Mã tham khảo
demos/ui-entrance/product-card-progressive-assemble/
(ProductCardProgressiveAssemble.tsx)
