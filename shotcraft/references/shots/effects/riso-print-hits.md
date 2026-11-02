---
name: riso-print-hits
Mô tả: Frame xung kích lệch bản in: riso-misregistration-hit đánh một phát, tiêu đề lúc đâm dừng tách thành hai bản riso hai màu, rung hai nhịp rồi "bốp" một tiếng khớp bản
Dùng cho: Nhấn mạnh trúng đòn cho tiêu đề/thẻ, bản "glitch loé" của thẩm mỹ giấy mực; cao trào đánh một phát 1–2 lần cho cả video
Thời lượng: 4s (120f, một phát)
Năng lượng: cao
Nhãn: typography
---

## Ý đồ
Glitch loé tán sắc RGB (một phần kiểu C của impact-feedback) là ngôn ngữ màn hình phát sáng, xung khắc với tông
giấy mực. Thẻ này đưa ra bản thay thế bằng in ấn: phần tử tách thành hai bản riso đơn sắc (demo: hồng huỳnh quang × xanh dương;
cảm giác mực multiply chứ không phải cảm giác huỳnh quang screen, hai bản khớp thì chồng thành mực đậm),
như risograph in lệch bản, rung vài cái rồi
"bốp" khớp: cùng sức xung kích, trí tưởng tượng về môi trường hoàn toàn đổi thành mực trên giấy. Một phát:
lúc đâm dừng thì tách bản, dao động tắt dần, cắt cứng khớp bản, đóng dấu cho một lần trúng đòn. Demo là một poster
riso hai màu của brand mẫu ("CRAFT IT / LOUD."+ điểm bán ba cột, giữa con dấu tròn là logo brand mẫu bản đơn sắc).

## Cách làm
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| misregistration-hit một phát | Tiêu đề đâm vào dừng 8f, tách hai bản lệch ngược chiều ~40px, 44f dao động tắt dần rồi cắt cứng khớp bản + xung scale + con dấu tròn "ON REGISTER"đóng xuống | Đóng dấu trúng đòn 1–2 lần cho cả video; khoảnh khắc tiêu đề/chữ lớn vào vị trí |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Hai bản | Hai màu mực riso: hồng huỳnh quang #ff4fa3 + xanh dương #1f5fc4 (khớp bản chồng thành tím đậm). `mix-blend-mode: multiply` chồng lên giấy tái chế (#f3eee2 + sợi giấy tĩnh/hạt mực), dịch chuyển ngược chiều; khớp bản tức là hai bản về 0 trùng nhau | Bóng đôi do multiply chồng ra chính là "mực chưa khớp"; chồng screen là thành glitch huỳnh quang ngay; hai bản chọn sắc độ bổ sung, khớp xong chồng thành gần đen là tốt nhất, đừng dùng xám thuần (đọc thành bóng đổ) |
| Đường bao lệch | `offset = A·cos(2πt/18)·exp(-t/60)`, A=(20,8)px hai bản ngược chiều (tiêu đề 300px); frame 72 cắt cứng về 0 | Điểm sống còn: khớp bản là **nhảy cắt cứng** chứ không thu dần: suy giảm đến dư ~11px thì "bốp" về 0 mới có tiếng "bốp"; chỉ thu dần thì không đọc ra nhịp khớp bản |
| Đâm vào | 8f Easing.in(cubic) đâm dừng từ ngoài khung, frame trúng là tách bản ngay | Tách bản phải cùng frame với đâm dừng: muộn 2f là đọc thành hai việc |
| Xung khớp bản | frame về 0 4f scale 1.03→1; cùng frame con dấu tròn scale 1.5→1 đóng xuống; frame trúng cả trang khựng 1.2% 10f hạ về | Nhịp đóng dấu; bỏ đi thì khớp bản không có trọng lượng |
| Phạm vi tác dụng | Lệch bản chỉ tác dụng lên tiêu đề, nền (mặt trời / ghi chú bản in / thanh thông tin) giữ khớp bản | Cả khung tách hết đọc thành glitch chứ không phải in ấn |
| Kết | Sau khớp bản đứng yên thật ≥40f | R1 |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- **Tiền lệ về khả năng cảm nhận biên độ lệch (render thực của lô này)**: phương án gốc trong bảng từ vựng ±5px ở khung rộng 1920
  tốc độ bình thường mắt thường gần như không thấy: bản đơn 16px/tổng tách 32px trở lên mới cảm nhận được (tiêu đề lớn 200–300px dùng 20px/40px);
  khi biên độ còn nghi ngờ thì làm bản cực đoan cho người dùng xem (ưu tiên khả năng cảm nhận)
- Thẻ này trùng ngữ nghĩa với impact-feedback C (frame xung kích âm bản): video tông giấy mực dùng thẻ này,
  tông game/anime dùng kiểu C, cùng một video không dùng song song (P4)
- Hướng lệch pha trộn một ngang một dọc (x là chính, y một chút) giống in lệch bản hơn; chỉ ngang thuần
  đọc thành lắc trái phải
- Chữ lớn 300px kèm giãn chữ âm −0.045em, nét ngang của hai chữ kề nhau có thể vừa khéo chạm nhau (ví dụ nét ngang trên của F→T trong CRAFT),
  khử răng cưa hai bên chồng ra một khe sáng sợi tóc: thu thêm riêng ~0.01em cho chữ đứng trước để hai nét chồng lên nhau là được

## Mã tham khảo
demos/effects/riso-print-hits/
(RisoMisregistrationHit.tsx)
