---
name: radial-wave
Mô tả: Mảng chấm tròn 17×9 sáng lên lệch nhịp theo khoảng cách Euclid tới nguồn sóng, mỗi chấm scale vọt tới 1.5 rồi rơi về trạng thái sáng thường trực, sau khi làn sóng đầu quét xong thì xung xanh sáng thứ hai từ vòng ngoài thu ngược về tâm
Dùng cho: Một nhịp "hệ thống cấp điện" ở đầu video sản phẩm/thương hiệu; cũng dùng làm cảnh dựng cho lưới dữ liệu, bản đồ nút, câu chuyện phạm vi phủ sóng
Thời lượng: khoảng 3.8s (114f@30fps)
Năng lượng: khá cao (mở đầu bùng một lần, sau làn sóng chuyển thành nền sáng thường trực năng lượng thấp)
---

## Ý đồ
Viết lại sự thật tĩnh "rất nhiều chấm cùng tồn tại" thành sự thật động "năng lượng từ một nguồn lan ra toàn thể". Người xem
thấy không phải một bức ảnh mảng chấm mà là một lần thông điện: tâm sáng trước, độ sáng như sóng nước đẩy ra, đi xong cả mảng
ở lại trạng thái sáng thường trực — trải nền cho nội dung ở nhịp tiếp theo. Làn sóng thứ hai ngược chiều là biên nhận, báo cho người xem hệ thống này có phản hồi.

## Cốt lõi chuyển động
- Mảng 17×9 tổng 153 chấm, chấm định vị theo phần trăm (`left:(c+0.5)/COLS`), nên đổi số hàng cột không cần
  tính lại toạ độ; mỗi chấm lưu sẵn khoảng cách chuẩn hoá `dist = hypot(c-cx, r-cy) / maxD` (maxD = hypot(8,4))
- Làn sóng đầu: `seg(t, dist*0.35, dist*0.35+0.18, E.outCubic)` — điểm bắt đầu bị khoảng cách trì hoãn tuyến tính (vòng ngoài
  cùng trễ 0.35), hành trình một chấm luôn là 0.18; mặt sóng là "lệch điểm bắt đầu" chứ không phải đổi tốc
- scale mỗi chấm không phải 0→1 đơn giản, mà là `w1*(1+0.5*sin(w1*π))`: giữa chừng phồng tới khoảng 1.5 rồi thu về 1,
  đường bao sin làm vọt xảy ra ở giữa hành trình chứ không phải lúc vào vị trí
- Làn sóng thứ hai: `seg(t, 0.62+(1-dist)*0.25, +0.15)` đảo dấu lượng lệch (vòng ngoài động trước), lấy
  `sin(w2*π)` làm xung thuần tuý, cộng thêm lượng scale 0.8 và lượng độ trong suốt 0.25, đi xong không để lại trạng thái
- Tại đỉnh xung (`pulse2 > 0.3`) cắt cứng sang `#b9f2ff` và gắn quầng `0 0 12px #7fd8ff` — chỉ có làn sóng thứ hai mang ánh sáng, làn sóng đầu
  suốt cảnh là màu thường `#6c8cff`, hai làn sóng về thị giác không lẫn thành một việc

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Quy mô mảng | COLS=17 / ROWS=9 (153 chấm) | Số chấm quyết định "độ phân giải" của mặt sóng; <8 cột thì chia bậc khoảng cách quá thô, sóng đọc là ba bốn vòng tròn đồng tâm đang nhảy |
| Hệ số tốc độ sóng | `dist*0.35` | 0.35 này chính là nghịch đảo tốc độ sóng: chỉnh lớn thì sóng đi chậm, đuôi dài; >0.5 thì vòng ngoài cùng phải đợi qua nửa cảnh mới sáng |
| Hành trình một chấm | 0.18 (≈21f) | Quyết định độ dày mặt sóng; <0.1 mặt sóng sắc như dòng quét, >0.3 cả sân gần như sáng cùng lúc, cảm giác lan toả mất |
| Biên độ vọt | `1+0.5*sin(w1*π)` → đỉnh 1.5 | Hệ số 0.5 là lượng "nảy một cái"; bỏ số hạng sin thì chỉ là mờ dần 0→1 nhạt nhẽo, >0.8 các chấm cắn vào nhau |
| Làn sóng thứ hai | điểm bắt đầu `0.62+(1-dist)*0.25`, cửa sổ 0.15, biên độ 0.8 | 0.62 là nhịp thở giữa hai sóng; sớm hơn xuống dưới 0.5 sẽ chồng lên đuôi làn sóng đầu, đọc là một đám nháy loạn |
| Nền sáng thường trực | `opacity = 0.25 + w1*0.5 + pulse2*0.25` | 0.25 là sự hiện diện của chấm chưa sáng; chỉnh về 0 thì ngoài mặt sóng là một vùng đen, "quy mô" của mảng không được giao đủ |
| Ngưỡng highlight | `pulse2 > 0.3` đổi màu + quầng | Ngưỡng càng thấp thì đoạn phát sáng càng dài; đây là cắt cứng chứ không phải gradient, ngưỡng sát 0 sẽ thấy nhảy bật tắt rõ |

## Lỗi đã gặp
- Nguồn sóng viết cứng ở tâm hình học (`cx=(COLS-1)/2, cy=(ROWS-1)/2`). Muốn đổi thành khởi sóng từ góc hoặc một "nút" nào đó,
  phải đồng thời sửa cx/cy và maxD, nếu không khoảng cách chuẩn hoá >1, điểm bắt đầu của vòng ngoài cùng sẽ bị đẩy ra ngoài t=1 và không bao giờ sáng
- Khung cuối không hoàn toàn đứng yên: cửa sổ sóng thứ hai của chấm tâm (dist=0) là 0.87→1.02, ở t=1 mới đi tới 87%,
  `pulse2≈0.41` vẫn còn sáng. Muốn loop hoặc kết sạch, phải ép điểm bắt đầu sóng thứ hai về trong 0.85
- `width:10px` và `margin:-5px` của chấm là một cặp gắn liền (căn giữa nhờ margin âm), đổi đường kính chấm phải đồng bộ sửa
  margin, nếu không cả mảng lệch về phải dưới nửa đường kính chấm
- Màu chỉ có hai bậc (màu thường `#6c8cff` / đỉnh `#b9f2ff`), đổi màu thương hiệu phải sửa hai chỗ này cộng màu quầng là ba chỗ;
  nền `#0a0b10` là tiền đề của phát sáng, trên nền trắng bộ xung độ sáng này gần như không thấy

## Mã tham khảo
demos/ui-entrance/radial-wave/
(RadialWave.tsx)
