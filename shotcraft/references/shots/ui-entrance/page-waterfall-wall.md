---
name: page-waterfall-wall
Mô tả: Tường thác trang — ảnh chụp trang thật cắt thành 3–4 cột trên mặt tường 3D ngả ra sau cuộn vô hạn ngược chiều lệch tốc, thị sai + camera đẩy chậm làm cái nhìn tổng quan "nội dung nhiều đến không chảy hết"
Dùng cho: Đoạn cảm giác khối lượng "nhiều trang/nhiều tính năng/nhiều mẫu"; trải giữa montage hoặc cảnh bề rộng sản phẩm sau intro
Thời lượng: 4–6s (thân vòng lặp vô hạn, thời lượng cắt theo nhu cầu đoạn)
Năng lượng: trung bình (kiểu trưng bày chảy)
---

## Ý đồ
Cái nhìn tổng quan kiểu chảy: cho người xem trong vài giây "thấy rất nhiều trang chảy qua", cảm giác là khối lượng chứ không phải chi tiết.
Phân công với outro-group-photo-launch: đó là cái nhìn tổng quan **kiểu tụ lại** (phần tử bay tới vây quanh
wordmark rồi định hình chụp ảnh chung, nghĩa là "thuộc cùng một sản phẩm"), thẻ này là cái nhìn tổng quan **kiểu chảy** (nội dung liên tục
chảy qua không định hình, nghĩa là "còn rất nhiều chưa cho bạn xem hết").
Phân công với wall-reveal-moves: đó là **động tác vào cảnh** của cả bức tường, thẻ này là **trạng thái liên tục** của tường,
có thể dùng thẻ đó vào cảnh rồi trao gậy cho thẻ này chảy tiếp.

## Cốt lõi chuyển động
- Component lib `assets/lib/VerticalTicker.tsx`: lớp cha perspective(1000px)
  rotateX(20°) scale(1.2) ngả ra sau thành tường; mỗi cột [...items,...items] nhân đôi +
  progress lấy modulo translateY 0→-50% vòng lặp liền mạch; mặt nạ gradient trên dưới thu mép
- Ngược chiều lệch tốc là điểm sống còn của thị sai: 3 cột loop lệch thời lượng (như 12/9/14s), cột giữa ngược chiều —
  cùng tốc cùng chiều đọc là một tấm ảnh lớn đang cuộn, lệch tốc ngược chiều mới đọc ra "cột độc lập"
- Camera đẩy chậm ký sinh ở lớp ngoài (scale 1→1.06 tuyến tính trải hết cả cảnh), tường tự lặp,
  camera một chiều, hai nguồn chuyển động khác hướng không đánh nhau
- Tư liệu: lát cắt ảnh chụp trang thật (Q1 sau khi ẩn danh), cắt khối cấp thẻ tốt hơn trang dài nguyên cả trang —
  lát cắt cả trang khi cuộn người xem không kịp đọc, khối thẻ có đường viền hoàn chỉnh dễ nhận diện

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Số cột | 3 (1080p) / 4 (siêu rộng) | 2 cột không đọc ra "tường", 5 cột mỗi cột quá hẹp kết cấu nhoè |
| Thời lượng loop | cột kề nhau chênh ≥25% (12/9/14s) | Chênh tốc quá nhỏ thì thị sai không đọc ra; cột nhanh nhất <7s bắt đầu đọc là "tràn màn hình" |
| Hướng | cột giữa ngược chiều (-1,1,-1 hoặc luân phiên) | Tất cả cùng chiều = một tấm ảnh lớn; cột ngược chiều là bằng chứng mạnh nhất của "cột độc lập" |
| Góc nghiêng/phối cảnh | rotateX 20° / perspective 1000px | >25° chữ hàng trên cùng bị phối cảnh ép nhoè (Q2); <12° không đọc ra tường ngả ra sau |
| scale | 1.2 cơ sở + đẩy chậm tới ~1.26 | 1.2 là giá trị đáy bù co phối cảnh, thấp hơn thì bốn góc lộ nền; demo đặt phóng to và đẩy chậm vào CSS zoom ở lớp ngoài (phóng ở cấp layout), chữ trong lát cắt không bị phóng nên mềm (Q2) |
| Chiều cao mặt nạ | 200px | Quá thấp thì hàng vào ra cứng; quá cao thì vùng nhìn thấy còn không đủ 2 hàng |
| Chu kỳ lặp | dịch -50% phải đúng bằng chu kỳ một bản sao (chiều cao nội dung+n·gap) | lib đã dùng marginBottom bảo đảm; tự viết dùng flex gap sẽ chênh gap/2 nhảy khung |

## Lỗi đã gặp
- **Thông số mượn từ cài đặt bên ngoài (remotion-3d-ticker), không phải bản chốt thực chiến;
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật**
- Tổng chiều cao items mỗi cột phải ≥ chiều cao hiệu dụng của vùng nhìn (nếu không cùng màn hình thấy cùng một lát cắt hai lần, lộ lỗi);
  giữa các cột đừng tái dùng cùng một ảnh, cùng một ảnh đồng thời xuất hiện ở hai cột đọc là tư liệu nghèo
- Thẻ này là cảnh bầu không khí/trải rộng chứ không phải cảnh thông tin: chữ trên lát cắt chỉ cần "nhìn ra là trang thật"
  không cần đọc hết; muốn người xem đọc một khối nào đó, trao gậy cho spotlight-hero-card xử lý một nhân vật chính
- P4 khử trùng: cùng một video với ảnh chụp chung của outro cùng tồn tại không sao (một chảy một tụ), nhưng cả video
  tường thác chỉ xuất hiện một lần, xuất hiện lần hai đọc là kéo dài thời lượng

## Mã tham khảo
assets/lib/VerticalTicker.tsx (component lõi);
demo xem demos/ui-entrance/page-waterfall-wall/ (PageWaterfallWall.tsx / VerticalTicker.tsx).
