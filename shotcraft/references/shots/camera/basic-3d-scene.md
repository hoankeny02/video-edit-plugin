---
name: basic-3d-scene
Mô tả: Trình diễn không gian kiểu impress.js: các thẻ rải trong không gian 3D với vị trí/góc xoay/tỉ lệ khác nhau, camera lấy nghịch đảo tư thế của từng bước rồi lần lượt bay tới căn chỉnh, bước cuối kéo ra OVERVIEW tổng quan
Dùng cho: Kể chuyện không gian hoá cho khái niệm/lộ trình/phương pháp ba bước; thay slide phẳng bằng "mỗi bước đổi một góc nhìn không gian"
Thời lượng: khoảng 7.5s (225f@30fps; bốn trạm, ba đoạn bay 28/32/32f, mỗi trạm dừng ≥30f)
Năng lượng: trung bình (mỗi lần chuyển cảnh có bất ngờ không gian, đoạn dừng yên tĩnh đọc thẻ)
---

## Ý đồ
Biến "lật trang" thành "du hành trong không gian ý tưởng": mỗi thẻ không chỉ có vị trí mà còn có tư thế (trạm hai thế giới xoay trái 38°, trạm ba cả khung hình nằm nghiêng 90°), khi camera căn chỉnh theo nó thì thế giới của người xem cũng xoay theo — bản thân biến đổi không gian trở thành nghi thức "bước vào chương mới".

## Cốt lõi chuyển động
- Công thức lõi một dòng: **camera = stepTransform.inverse()**. Mỗi trạm chỉ viết pose của chính thẻ (x/y/z/rx/ry/rz/s), biến đổi camera lấy nghịch đảo theo `scale(1/s) rotateZ(-rz) rotateY(-ry) rotateX(-rx) translate3d(-x,-y,-z)`, thứ tự đảo ngược chính xác
- demo dùng nền tối graphite (gần đơn sắc + điểm nhấn vàng sâm panh), ba thẻ chương của brand mẫu Frame / Craft / Ship (câu ngắn thương hiệu tách thành ba chương, bên phải đầu thẻ gắn logo + wordmark): thẻ 1240×700 **dàn trang gốc 1:1** (khi căn chỉnh chính là pixel màn hình, không qua phóng toạ độ thiết kế, chữ không nhoè), tít 156px + chú thích 44px + số chương nét mảnh 560px bị mép thẻ cắt
- Tư thế bốn trạm mỗi trạm có điểm kịch tính: STEP01 gốc nhìn thẳng → STEP02 (1690,−260,−650) + ry−38° → STEP03 (2590,830,−850) + rz90° (khung nằm nghiêng, camera xoay theo để chỉnh nó thẳng) → OVERVIEW s=2.7 (camera 1/2.7 kéo ra xa), vị trí trạm tổng quan giải ngược theo "ba thẻ rơi ở góc trên phải, góc dưới trái chừa cho đề kết"
- Nội suy dây chuyền các đoạn bay: ba đoạn bay 36–64 / 96–128 / 158–190 (khung), bezier in-out bất đối xứng (0.62,0,0.16,1); giữa đường bay giữa các trạm camera kéo ra xa thêm 30% (hop, đường bao sin) để người xem thấy các thẻ khác trong không gian; đoạn bay làm motion blur lấy mẫu theo thời gian (màn trập 0.5f, sub-frame 1–8 thích ứng theo dịch chuyển camera)
- Đoạn dừng không chết: sau khi vào vị trí camera đẩy gần cực chậm 1.5% (lúc cất cánh đoạn sau thì còn lại cùng đường cong), đường tiến độ vàng ở đáy thẻ chạy đầy đoạn hiện tại; tít trước khi vào vị trí 8f từng chữ trồi lên từ dưới đường kẻ, mỗi thẻ chỉ lộ một lần
- Tham chiếu không gian: 70 hạt bụi nổi 3D thật gắn vào toạ độ thế giới (mỗi hạt có z), parallax hoàn toàn đến từ camera; enter/exit lấy nét theo "khoảng cách trạm" `d = |af − i|` cho `opacity 0.22–1 + blur 0–7px`, đoạn tổng quan tất cả quay về 0.85
- Đề kết OVERVIEW gắn vào tư thế trạm tổng quan (dàn trang phóng 2.7 lần, camera 1/2.7 nhìn lại = màn hình 1:1): tít nhỏ là logo + wordmark brand mẫu, "Craft the shot." 150px chữ có chân từng chữ trồi lên, đoạn đuôi hold đẩy gần 1.5%

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Tư thế trạm | Mỗi trạm ít nhất một chiều biến đổi mới | Chỉ dời x/y là trượt slide tịnh tiến; trạm rz (khung xoay) là điểm nhớ, một video dùng một lần |
| Thời lượng bay | 28–32f | Đoạn có xoay đừng ngắn hơn 28f, người xem cần thời gian hiểu "thế giới đang xoay" |
| Thời lượng dừng | ≥30f | Chỗ đọc thẻ; chữ trong thẻ nhiều thì ưu tiên thêm thời gian dừng thay vì giảm bay |
| hop kéo ra | 30% | 0 = trượt sát mặt thẻ, không thấy không gian; >50% đoạn nào cũng như tổng quan |
| Tỉ lệ OVERVIEW | s=2.7 | Giá trị càng lớn tổng quan càng "trên cao"; chốt bố cục poster tổng quan trước rồi giải ngược toạ độ thế giới từng trạm |
| Suy giảm lấy nét | opacity đáy 0.22 + blur đỉnh 7px | Giá trị đáy đừng thấp hơn 0.2 — thẻ mất nét phải "có mặt", đen thuần sẽ mất cảm giác không gian |
| perspective | 2600px | Tỉ lệ với |z| lớn nhất (850) khoảng 3:1; z sâu hơn thì phải tăng persp đồng bộ để chống méo |

## Lỗi đã gặp
- Thứ tự xoay của biến đổi nghịch đảo (Z→Y→X đảo ngược của biến đổi thuận X→Y→Z) không được loạn — loạn thứ tự khi xoay một trục không thấy, trạm xoay đa trục phức hợp sẽ lệch
- pose thẻ được dùng ở hai chỗ là transform của chính thẻ và công thức camera, thêm trạm chỉ sửa bảng POSES, hai chuỗi transform đừng đụng
- Chữ trong thẻ của trạm rz90° sẽ nằm nghiêng theo, camera chỉnh thẳng rồi mới đọc được — đó là thiết kế (khoảnh khắc chỉnh thẳng "à hiểu rồi"), nhưng lời trạm đó phải ngắn
- Khi đề kết gắn trong thế giới thì trong đoạn bay cuối nó bị nghiêng: hiện hình phải muộn (bay quá nửa mới fade vào), hiện từng chữ đợi trước khi vào vị trí 6f mới bắt đầu
- Sau OVERVIEW không có đường về, dùng làm kết đoạn; muốn lặp về STEP01 thì thêm cuối một đoạn fly back (cam lerp lại về POSES[0])

## Mã tham khảo
demos/camera/basic-3d-scene/
(Basic3DScene.tsx)
