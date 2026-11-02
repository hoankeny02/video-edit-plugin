---
name: autolayout-gap-dial
Mô tả: Quay số khoảng cách điều khiển bố cục — một hàng khối liên kết có viền chọn khung + chú thích khoảng cách ở khe, số trên huy hiệu nhảy từng nấc, các khối bị tham số đẩy ra theo thời gian thực rồi hồi về bằng lò xo; trực quan hóa "tham số điều khiển bố cục"
Dùng cho: Cảnh quay điểm bán "đổi một con số, giao diện chạy theo" của sản phẩm công cụ thiết kế/low-code; ngôn ngữ thể loại "đóng gói bằng ngữ nghĩa công cụ thiết kế"
Thời lượng: ~5s (150f: khung chọn vào cảnh + thu chuẩn bị 10f + nới lỏng 34f + nín thở hold 20f + lò xo hồi về + hold vào vị trí)
Năng lượng: trung bình (kiểu lý trí công cụ, điểm sướng nằm ở số và dịch chuyển khóa đồng bộ)
---

## Ý đồ
"Tham số đổi, UI đổi" là cam kết cốt lõi của công cụ thiết kế, nhưng thường được quay thành đối chiếu trước-sau kiểu "bấm bảng điều khiển→
chuyển kết quả", nhân quả bị cắt mất. Thẻ này quay nhân quả thành một cảnh liên tục: số trên huy hiệu khoảng cách
nhảy từng nấc, các khối liên kết **cùng frame** bị đẩy ra, đường đo kéo dài theo thời gian thực — con số chính là dây cương,
bố cục chính là con ngựa. Viền chọn khung + 8 tay nắm + chú thích khoảng cách đều là ngôn ngữ mẹ đẻ của công cụ thiết kế, khán giả liếc một cái đã
nhận ra "đây là đang chỉnh tham số trong công cụ". Chặng quay về cố ý dùng lò xo thiếu giảm chấn vọt quá (co chặt hơn
điểm xuất phát rồi mới ổn định), biến "về chỗ" thành một cái kết có độ đàn hồi. Phân công với type-and-filter:
kia là nhân quả truy xuất "nhập nội dung→danh sách thu hẹp", thẻ này là nhân quả tham số "xoay số→hình học
sắp xếp lại".

## Cốt lõi chuyển động
- **Một tham số gap quản lý tất cả**: vị trí khối tính lại từ gap (cả hàng giữ ở giữa), đường đo
  rộng=gap, huy hiệu đóng đinh ở tâm khe, số đọc lớn phía trên và thước chia quay số — mọi phần tử đều dẫn xuất từ cùng một giá trị, khóa đồng bộ
  chính là toàn bộ sức thuyết phục của thẻ này
- Đường cong tham số: trước hết thu chuẩn bị 12→6 (10f swift, "thu về rồi xông ra"); chặng đi 6→104 chạy 34f swift
  (in-out bất đối xứng: khởi động nhanh hơn một chút, điểm hạ rất mềm); nín thở hold 20f; chặng về spring(damping 9, stiffness 80,
  mass 1.1) cố ý vọt quá xuống dưới điểm xuất phát rồi mới ổn định (đoạn vọt quá ×0.45 nén: 104→khoảng 7 rồi về 12, gap không bao giờ âm)
- Số đọc làm nhân vật chính: phía trên giá trị tabular nét mảnh 196px + đơn vị px + thước chia quay số 760px (vạch chia lăn ngang qua kim vàng ở giữa
  theo gap); trong lúc xoay số đọc đổi từ trắng sang vàng đo (kèm ~6f dư nhiệt), buông tay ổn định rồi phai về trắng; giá trị hiển thị bước 2,
  số nhảy scale xung 1+0.06·|sin| × ngưỡng tốc độ
- Khối điều hướng làm motion blur ngang theo tốc độ của chính nó (tốc độ khối = (i−2)·dgap/dt, khối ngoài rìa có vệt kéo dài nhất), đứng yên là 0
- Viền chọn khung spring thu từ ngoài 26px vào, 8 tay nắm bật ra so le 1.2f, cạnh tên layer hiển thị kích thước cả hàng theo thời gian thực;
  chú thích khoảng cách = đường kéo dài nét đứt ×2 + đường đo có gai đầu mút + huy hiệu đi theo, nhô lên so le
- Mỹ thuật demo: nền tối graphite, hai ngữ nghĩa màu chọn trắng + đo vàng (trong hình chỉ số đang được xoay là có màu);
  camera cả đoạn đẩy gần cực chậm 2.5%

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Biên độ gap | 12→104px (bản gốc 20→24, demo theo phán quyết đã tăng) | biên độ bản gốc mắt thường gần như không cảm nhận được — tiền lệ cảm nhận được: nhìn không ra thì tăng làm bản cực đoan; thực chiến ít nhất hành trình 4–5 lần |
| Chuẩn bị | 12→6, 10f swift | thu trước rồi thả để tích lực cho động tác chính; thu >30% đọc thành số rung |
| Thời lượng chặng đi | 34f swift | nhanh thì đọc thành co giật; chậm quá 60f thì cảm giác ràng buộc giữa số nhảy và dịch chuyển lỏng ra |
| Nín thở hold | 20f | để khán giả đọc rõ frame "lỏng nhất"; <12f không đọc được đỉnh |
| Lò xo chặng về | damping 9 → vọt quá xuống dưới điểm xuất phát rồi mới ổn định (đoạn vọt quá ×0.45, chặt nhất khoảng 7px) | vọt quá là nguồn gốc cảm giác "buông tay bật lại"; damping ≥13 rơi thẳng thì tiếc |
| Bước số | bước 2 + số nhảy scale xung 0.06 × ngưỡng tốc độ | nhảy từng 1 quá vụn đọc thành đồng hồ bấm giây; bước là độ hạt "tách quay số" |
| Motion blur | ngang stdDeviation = min(9, |tốc độ khối|×0.5) | chỉ xuất hiện ở đoạn xoay; thường trực suốt sẽ khiến chữ trên khối đọc không rõ |
| Hình học chú thích | đường kéo dài 58px, đường đo đóng đinh đáy khối +74px, huy hiệu đóng đinh tâm khe | chú thích phải tính lại theo gap theo thời gian thực — bất kỳ chỗ nào trễ là lộ ngay |
| Bề rộng khối | không đều (252/206/278/268/220, cao 120) | bề rộng đều đọc thành sơ đồ minh họa; không đều mới giống thanh điều hướng thật |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Số và dịch chuyển phải cùng nguồn cùng frame: giá trị hiển thị trên huy hiệu và tọa độ khối đều dẫn xuất từ cùng một gap, làm hoạt ảnh riêng dù chỉ lệch 1f, niềm tin vào "tham số điều khiển" cũng tan
- Số đọc lớn phía trên + thước chia quay số của demo cùng nguồn cùng frame với bố cục; thực chiến nếu trong hình đã có bảng điều khiển công cụ thật (ô số của inspector) thì xóa số đọc lớn đi, đừng báo số hai lần
- Mở rộng cùng họ: gap chỉ là một chiều, radius/padding/rotation cùng cú pháp có thể đổi tham số — nhưng một cảnh chỉ xoay một tham số, hai tham số trở lên đọc thành chỉnh loạn
- Viền chọn khung + tay nắm là mượn "ngữ nghĩa công cụ thiết kế" (ngôn ngữ mẹ đẻ của figma/framer), video cho khán giả không phải người thiết kế thì thận trọng, không hiểu khung chọn thì chỉ còn thấy khối đang dịch
- Âm thanh: huy hiệu mỗi nhảy một nấc một tiếng tick cực nhẹ (tách quay số), hồi lại vào vị trí một tiếng pop; mật độ tick theo bước

## Mã tham khảo
demos/interaction/autolayout-gap-dial/
(AutolayoutGapDial.tsx)
Nguồn bản gốc: framer-ai 4.5–5.5s
