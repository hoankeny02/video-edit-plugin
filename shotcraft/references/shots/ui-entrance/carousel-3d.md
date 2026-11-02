---
name: carousel-3d
Mô tả: 8 thẻ xếp thành vòng tròn, cả vòng tự quay một vòng (nền đều tốc + phân bước dừng mỗi 45°), mỗi thẻ chỉ công chuyển quanh trục Y, tự billboard hướng ra ngoài, hai lớp mặt trước và sau dán hình cùng chiều kèm backface-visibility:hidden để lúc nào cũng thẳng đứng không bị lộn ngược, thẻ chính diện được thắp sáng, phụ đề dưới vòng đổi chữ theo, camera ghim cố định ở góc nhìn hơi cúi
Dùng cho: Trình chiếu vòng lặp portfolio/thư viện mẫu/danh sách tích hợp; cảnh nền cần loop liền mạch hoặc hero của landing page
Thời lượng: khoảng 5.6s (168f@30fps)
Năng lượng: trung bình (chuyển động ổn định lặp vô hạn, mỗi 45° một lần dừng tạo nhịp)
---

## Ý đồ
Cách đỡ công nhất để trình bày "một nhóm vật" là xếp thành hàng ngang rồi trượt, nhưng trượt ngang có điểm đầu và điểm cuối. Vòng tròn thì không — nó tự nhiên
lặp, người xem nhìn bao lâu cũng không có cảm giác "chiếu xong rồi". Thẻ này thực sự giải quyết điểm dễ lật xe nhất của carousel vòng
là: mặt sau của thẻ. Giải pháp là dán hai mặt cùng chiều, nên nhìn từ trong vòng hay ngoài vòng đều là cùng một thẻ thẳng đứng, vòng quay một vòng
không có khung nào bị lật gương hay lộn ngược.

## Cốt lõi chuyển động
(Phiên bản demo: thư viện công thức cảnh quay của brand mẫu nền tối chanh-than chì, thẻ 340×460, bán kính 700px, toạ độ gốc 1920×1080)
- Công thức định vị trên vòng chỉ có một dòng: `transform: rotateY(i*360/N) translateZ(RADIUS)` — trước hết xoay đến
  góc phương vị của mình rồi đẩy ra bán kính dọc trục Z mới. Bước này vừa bố trí vừa billboard: pháp tuyến của thẻ tự nhiên hướng ra ngoài;
  thẻ xoay đến chính diện được đẩy thêm 44px dọc pháp tuyến (chỉ tịnh tiến không xoay), lúc dừng đọc là "được chọn"
- Cả vòng tự quay nhờ lớp cha: `ring.transform = rotateY(-spin)`, transform của bản thân thẻ chỉ có thành phần định vị.
  **Thẻ không bao giờ xoay quanh X hay Z**, đây là bảo đảm gốc của "luôn thẳng đứng"
- Góc quay không phải đều tốc chết: `turn = 0.5·f/168 + 0.5·stepPart(f)`, `stepPart` mỗi 21f một bước (8f dừng + 13f smooth đổi vị trí).
  Nền đều tốc làm cả vòng luôn đi (trạng thái ổn định của loop), lớp phân bước mỗi 45° cho một nhịp "đẩy một cái — dừng";
  8 bước × 21f = 168f vừa đúng một vòng, tại f=168 thì turn=1, khung đầu cuối khớp từng pixel
- Dán hai mặt cùng chiều: front và back dùng **cùng một mặt thẻ**, back thêm `rotateY(180deg)`,
  cả hai lớp đặt `backface-visibility:hidden`. Nhờ vậy ngoài vòng thấy front, trong vòng thấy back, nội dung hai bên
  cùng chiều — nếu chỉ dùng một lớp, khi xoay ra mặt sau vòng sẽ thấy chữ bị lật gương
- Thắp sáng chính diện: `hl = smooth(1 - |góc phương vị|/26°)`, điều khiển viền huỳnh quang, màu đồ hoạ (nội suy than chì xám → vàng xanh huỳnh quang) và lượng đẩy ra;
  phụ đề dưới vòng (mã số mono + tên 72px) cuộn lên đổi chữ trong cửa sổ cắt theo lớp phân bước, lúc dừng thì đứng yên
- Camera cố định, không nhúc nhích một khung nào: `perspective: 2200px`, container vòng `translateZ(-RADIUS) rotateX(-9deg)` —
  thẻ chính diện rơi đúng z=0 (raster theo kích thước gốc, chữ không nhoè), mọi chuyển động đều đến từ vòng tự quay, đây là "phòng tranh" chứ không phải "tàu lượn"
- Mặt đất: đĩa phản quang gấp 2.7 lần bán kính + vòng vạch 96 ô (quay cùng vòng) `rotateX(90deg)` nằm phẳng dưới chân thẻ; chồng thêm một vòng phản chiếu lấy mặt đất làm gương
  `scaleY(-1)` (lớp lá 8% độ trong suốt + mask mờ dần; độ trong suốt không được gắn lên container preserve-3d, nếu không cả vòng bị ép phẳng)
- Phối cảnh không khí: theo góc phương vị của thẻ `(1-cos θ)/2` phủ lên mặt thẻ một lớp màu nền (sau cùng 70%), quan hệ trước sau của vòng đọc ra ngay

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Số thẻ | N=8 (cách nhau góc phương vị 45°) | 8 thẻ trên bán kính 700px không che nhau trước sau; >12 thẻ sẽ đè mép nhau, cần tăng RADIUS đồng bộ |
| Bán kính | RADIUS=700px (thẻ 340×460) | Bán kính/bề rộng thẻ ≈2 là điểm ngọt về độ dày thưa; <1.5 lần thì thẻ ở mặt sau vòng chen qua khe của thẻ chính diện, khung hình rối |
| Cấu thành tốc độ quay | 50% đều tốc + 50% phân bước (21f/bước, dừng 8f) | Tỉ lệ phân bước >70% thì lúc dừng cả vòng gần như đứng, loop đọc ra "giật"; <30% mất cảm giác dừng, quay lại thành đều tốc phẳng |
| Số vòng | cả cảnh 1 vòng (8 bước) | Số vòng và số bước đều phải là số nguyên mới loop được; không nguyên thì khung cuối nhảy |
| Phối cảnh | `perspective: 2200px` | So với bán kính 700 là phối cảnh khá phẳng; chỉnh xuống dưới 1200 thì thẻ gần phóng to quá đà, đọc thành mắt cá |
| Góc cúi camera | `rotateX(-9deg)` | Chỉ là "cúi nhẹ", vừa đủ lộ đĩa đất và vòng vạch; >-20° vòng bị ép dẹt thành hình elip |
| Cửa sổ thắp sáng | góc phương vị ±26° | Cửa sổ quá rộng thì hai thẻ kề cùng sáng nửa, nhân vật chính không rõ; quá hẹp thì giữa lúc đổi vị trí cả vòng xám hết |
| Phản chiếu | độ trong suốt 8%, mờ dần từ 62% | >15% chữ trong phản chiếu đọc được, sẽ đánh nhau với phụ đề bên dưới |

## Lỗi đã gặp
- Vòng lặp ổn định là đặc tính của thẻ này và cũng là giới hạn: **nó không có đầu cũng không có cuối**. Phân bước dừng cho nhịp, nhưng dùng làm cảnh chính
  vẫn còn phẳng, hợp làm lớp nền, tư liệu loop hoặc chồng với chữ/chuyển động camera ở tiền cảnh
- Mỗi khung đều đặt lại transform của 8 thẻ (`rotateY(i*45) translateZ(RADIUS + 44·hl)`) — thành phần xoay không đổi,
  chỉ có lượng đẩy dọc pháp tuyến thay đổi theo độ sáng. Điều này làm "bản thân thẻ không tham gia xoay" hiện rõ trong code; đừng gắn lượng đẩy lên phép xoay
- `backface-visibility:hidden` ở một số WebKit cần tiền tố `-webkit-` (code đã viết cả hai).
  Thiếu tiền tố sẽ thấy hai lớp face cùng hiện, nội dung thẻ chồng thành một đám
- Mặt thẻ là thẻ công thức cảnh quay tự dựng giữ chỗ (mã số mono + đồ hoạ sinh tự động + số lớn + tên), khi triển khai phải thay bằng ảnh chụp thật,
  **và front/back phải đổi thành cùng một nội dung**, nếu không tiền đề dán hai mặt cùng chiều bị phá
- Khi vòng xoay ra mặt sau, thẻ là "mặt trước quay lưng về người xem" (nhìn thấy lớp back), nên nội dung luôn đọc được — nhưng cũng có nghĩa là
  không còn chỗ cho "lật mặt tiết lộ". Muốn làm lật mặt phải bỏ giải pháp backface-hidden, dựng một bộ khác
- Nền sáng mềm tối + mặt thẻ than chì + phối cảnh không khí ép tối là một bộ; đổi sang nền trắng thì lớp ép tối và phản chiếu đều phải cấu hình lại
  (ép tối đổi thành pha vào màu nền, độ trong suốt phản chiếu hạ xuống khoảng 5%)
- "Thẻ hiện tại" của phụ đề lấy từ số bước của lớp phân bước, không lấy từ góc phương vị thật: nền đều tốc làm vòng đi thêm khoảng 8.6° trong lúc dừng,
  thẻ chính diện hơi lệch trái là bình thường; nếu đổi tỉ lệ phân bước, phải kiểm tra lúc dừng cửa sổ thắp sáng (±26°) vẫn bao được độ trôi này

## Mã tham khảo
demos/ui-entrance/carousel-3d/
(Carousel3D.tsx)
