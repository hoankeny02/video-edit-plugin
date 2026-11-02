---
name: overhead-camera-moves
Mô tả: Hai kiểu quay từ trên cao để lộ — tilt-reveal ngửa cúi chỉnh thẳng để lộ, overhead-tabletop-drop bộ thẻ trên mặt bàn trượt ngang rồi đột ngột lao xuống cắm vào
Dùng cho: Mở đầu/chuyển cảnh kể chuyện bằng "góc ngửa cúi": establishing một trang dùng A, tham quan nhiều trang chọn một để cắm vào dùng B
Thời lượng: A 120f (4s) / B 140f (4.7s)
Năng lượng: A trung bình / B khá cao
Nhãn: opening, transition
---

## Ý đồ
Góc nhìn từ trên cao trong thư viện vẫn bị bỏ trống — crane-rise là nâng lên kiểu "tịnh tiến+phóng" (góc ngửa cúi
không động), kiểu C drone-dive của space-camera là lao xuống hạ cánh một cảnh liền mạch; hai kiểu này để
**bản thân góc ngửa cúi kể chuyện**: A là lộ ra — cả trang rotateX nằm phẳng, mở đầu chỉ thấy phía xa mép trên
một dải hẹp phối cảnh phát sáng (như tia sáng đầu tiên trên đường chân trời), máy "ngẩng đầu" về thẳng, nội dung từng hàng một
tràn vào tầm nhìn, như lật mở bản vẽ trên bàn; B là chọn lựa — ba thẻ trang nằm phẳng thành bộ thẻ trên mặt bàn, camera quay từ trên cao trượt ngang
lướt qua lần lượt (tabletop của Wes Anderson), trượt tới trang mục tiêu thì lao xuống cắm vào, chỉnh thẳng thành toàn màn hình,
"tham quan một vòng, chọn tấm này". Chọn kiểu: mở đầu một trang dùng A, chuyển cảnh/mở đầu nhiều trang dùng B.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A tilt-reveal | Cả trang quanh bản lề mép dưới rotateX 86° mặt hướng lên nằm phẳng, 40f chỉnh thẳng (vượt −2.2° rồi hạ mềm), góc/phóng/vị trí bản lề/phối cảnh/độ cao điểm nhìn dùng chung một tiến độ | Mở đầu establishing; một chủ thể |
| B overhead-tabletop-drop | Bộ thẻ nằm phẳng rotateX 62°, đoạn pan chỉ động translateX trượt ngang lướt qua, đoạn drop ba kênh góc/phóng/dịch chuyển cùng chạy lao vào chốt đề kết | Tham quan nhiều trang rồi chọn một; dùng được cho cả chuyển cảnh lẫn mở đầu |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A góc nhìn xuống | rotateX 86° (f0–20 creep cực chậm tới 83°) → −2.2° (f60, tốc độ về không) → 0° (f70), đoạn chính EASE.swift in-out bất đối xứng, vượt rồi hạ smooth, transformOrigin 50% 100% (bản lề mép dưới) | Bản đầu −55° quá yếu: f0 vẫn thấy nửa trang, không có hồi hộp "dải hẹp" (tiền lệ render thực); điểm nhìn thấp hơn mặt phẳng trang sẽ thấy mặt sau (chữ trong dải hẹp lộn ngược, tiền lệ render thực) — điểm nhìn phải ở phía trên trang; mỗi đoạn dùng out-cubic riêng sẽ đột biến tốc độ ở chỗ nối |
| A liên động | perspective 700→1500, điểm nhìn y từ phía trên bản lề 300px → tâm khung hình; scale 2.5→0.84 (chốt chừa lề để thấy sân khấu), y bản lề 600→935; bể ánh sáng nền và bụi nổi parallax ngược dịch xuống 150px | perspective không liên động thì góc nhìn xuống ban đầu không thấy "chỉ lộ một dải"; nền không parallax đọc thành trang đang xoay, không phải máy ngẩng đầu |
| A kết thúc | Vị trí máy chốt f70; 38–82 đường gấp biểu đồ diện tích vẽ ra, 80f điểm sáng đầu cuối bật lên; 70–120 đẩy gần cực chậm 1→1.018 | Biên độ vượt ≤3°, lớn hơn đọc thành lò xo không phải vị trí máy; 69f đứng yên thuần quá dài (> 1s khung chết), đoạn hold phải có đẩy gần cực chậm |
| B đoạn pan | 0–50f chỉ đổi translateX +760→−360 (smooth), góc không đổi; 50–58 dừng 8f chọn định (bản mục tiêu cách mặt bàn 16px, đèn trần của nó sáng, hai đèn còn lại tối xuống 35%) | Đoạn pan động góc = hai đoạn trách nhiệm nhoè lẫn (tiền lệ: pan tham quan, drop biểu thái); không có nhịp chọn định thì cắm vào đọc thành ngẫu nhiên |
| B đoạn drop | 58–86f ba kênh cùng chạy: rotateX 62→−1.6→0.5→0 (đường cong bất đối xứng khởi từ tốc độ không + hạ vượt smooth), scale 1→2.04→2.0 (lúc khởi có ~5% thu lùi chuẩn bị), translateX −360→0 | Ba kênh phải cùng chạy; chạy trước sau đọc thành hai động tác; pan đứng yên rồi trực tiếp out-cubic bật lên là đột biến tốc độ |
| B bộ thẻ | Thẻ 996×560 (đúng tỉ lệ 16:9), đề kết scale 2.0 vừa đúng nhìn thẳng kín màn hình; thứ tự transform translateX→rotateX→scale | Sai thứ tự thì pan sẽ kéo ra quỹ đạo cung |
| B sàn | Mặt bàn graphite đậm + lưới sợi tóc + mỗi bản một bể sáng đèn trần/chùm sáng thể tích + nhãn in dưới bản (01 SHOTS…) | Không có tham chiếu sàn, đoạn trượt ngang đọc không ra "máy đang chuyển động"; tương phản bản trắng bàn tối chính là tầng lớp |
| B kết thúc | Vị trí máy chốt đề kết f94; 98–118 khối cảnh quay vàng trong trang trượt vào ô trống của bảng storyboard (một lần vượt); 94–140 đẩy gần cực chậm 1→1.012 | Sau đề kết hoàn toàn đứng yên 47f hơi chết; trong trang cho một động tác nhỏ để kết |

## Lỗi đã gặp
- demo được chỉnh trên tư liệu xám/giữ chỗ — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Dưới phối cảnh góc lớn thẻ phải backfaceVisibility hidden + translateZ(4px)
  làm dự phòng, nếu không một số khung mặt sau/độ sâu lộ tẩy
- A với crane-rise-reveal cùng video chọn một trong hai — đều là mở đầu để lộ, hai "mở đầu để lộ"
  tương đương không có để lộ
- Góc khoá chết ở đoạn pan của B là điểm sống còn (tiền lệ tách hai đoạn trách nhiệm): tham quan là tham quan, cắm vào là
  cắm vào, trộn lẫn động thì người xem không biết máy quay muốn làm gì
- Cả hai kiểu đều là "động tác lớn của máy quay", loại trừ lẫn nhau với đoạn cùng màn hình của space-camera/crane-rise,
  một đoạn chỉ có thể có một người cầm máy

## Mã tham khảo
demos/camera/overhead-camera-moves/
(OverheadTabletopDrop.tsx / TiltReveal.tsx)
