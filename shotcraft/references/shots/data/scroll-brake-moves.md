---
name: scroll-brake-moves
Mô tả: Hai kiểu phanh gấp cuộn dài: changelog-scroll-brake kiểu cơ bản (cuộn dài tốc độ cao giảm tốc mũ dừng chính xác + nhấc mục tiêu lên) và brake-reticle-lock kiểu kết hợp (frame phanh gấp cùng frame ngắm cắn khớp)
Dùng cho: Đoạn changelog/lịch sử phát hành/danh sách dài: "luôn luôn ra hàng, hôm nay mục này lớn nhất"; muốn điểm dừng có cảm giác đánh mạnh hơn thì dùng B
Thời lượng: A 4–5s / B 5s
Năng lượng: mở cao kết trung bình (kiểu tương phản tốc độ)
Nhãn: rhythm
---

## Ý đồ
Ngữ pháp video changelog của Linear: nhật ký cập nhật cả năm làm một cuộn dài lướt qua tốc độ cao
(nhoè thành dải màu), giảm tốc mũ phanh gấp dừng chính xác ở mục của lần phát hành này, mục đó nhấc lên khỏi mặt phẳng
làm sáng, các mục còn lại tối đi: cảm giác mật độ nói "luôn luôn ra hàng", phanh gấp nói "hôm nay mục này lớn nhất".
B là biến thể kết hợp: frame phanh gấp **cùng frame** bốn nhãn góc L bay từ ngoài khung vào cắn khớp khoá mục điểm dừng:
tiếng "keng" của phanh gấp và tiếng "tách" của cắn khớp chồng cộng hưởng trên cùng một frame (điểm sống còn của kết hợp:
frame nhãn góc xuất phát = frame dừng đầu tiên của danh sách, lệch ra thoái hoá thành hai chiêu đặt cạnh nhau).

## Chọn kiểu (hai kiểu)
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A changelog-scroll-brake | translateY quét ~2400px (cubic-bezier(.45,0,.06,1): ~5f đạt tốc độ tối đa rồi đuôi dài giảm tốc kiểu mũ, tổng 50f), blur có hướng dọc do sai phân dịch chuyển giữa các frame điều khiển (×0.32 trần 30px, dừng ổn định tự xoá); hàng điểm dừng scale 1.03 nhấc lên + bóng đổ + viền màu nhấn 2px, các hàng còn lại opacity lùi về 0.38 | Kiểu cơ bản cho đoạn changelog |
| B brake-reticle-lock | Cuộn ba đoạn: sin-in tăng tốc→cubic-out giảm tốc mạnh lao quá +30px→bật lại chốt; blur có hướng dọc=v×0.15 trần 32px; nhãn góc từ ngoài khung ±620/±320 bay vào cắn khớp bằng Easing.back(2.4), làm sáng xong trong 6f, nhãn bật ra bằng back(2.6) | Đoạn điểm sáng mà điểm dừng cần cảm giác đánh mạnh hơn |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Đường cong giảm tốc | A khởi động nhanh + đuôi dài giảm tốc (bezier .45,0,.06,1); B thêm "lao quá 30px bật lại" | Cuộn đều đọc thành chữ chạy; lao quá bật lại của B là nguồn gốc tiếng "keng" |
| Điều khiển blur | sai phân dịch chuyển giữa các frame `|p(f)-p(f-1)|`×hệ số | Keyframe blur sắp tay chắc chắn không khớp tốc độ; phương pháp sai phân thì frame xác định (mẫu đã được rút thành assets/lib/helpers/motion.ts velocityAt) |
| Nhịp chiều cao hàng | 72/94/116 ba bậc xen kẽ | Hàng cao bằng nhau lướt qua tốc độ cao thì dải màu không có nhịp |
| Vị trí dừng | hàng mục tiêu dừng ở chính giữa chiều dọc khung hình | Dừng lệch đọc thành sự cố |
| B frame cộng hưởng | frame nhãn góc gắn vào xuất phát = frame danh sách dừng lần đầu (nghiêm ngặt cùng frame) | Điểm sống còn của kết hợp, lệch trên 2f là tan |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Phân công với timeline-travel: thẻ này phanh gấp danh sách dọc dừng ở "mới nhất",
  thẻ kia du hành trục thời gian ngang xem "lịch sử": cùng một video dùng cả hai thì lệch trước sau và mỗi thẻ ≤1 lần
- Đoạn tốc độ cao nội dung mục không dùng văn bản thật đọc được: dù sao cũng nhoè thành dải màu, khối xám giữ chỗ là đủ;
  mục điểm dừng phải là nội dung thật cấp xuất bản (Q10)
- Sau khi dừng, các hàng còn lại tối xuống 0.38 là động tác bố cục: đừng lùi về 0 (ngữ cảnh biến mất)
- Âm thanh: đoạn tốc độ cao riser tần số thấp dẫn nền, phanh gấp một tiếng impact; frame cắn khớp của B
  chồng thêm một tiếng "tách" (cùng frame với impact nhưng khác bè)

## Mã tham khảo
demos/data/scroll-brake-moves/
(BrakeReticleLock.tsx / ChangelogScrollBrake.tsx)
