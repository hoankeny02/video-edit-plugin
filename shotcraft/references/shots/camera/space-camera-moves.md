---
name: space-camera-moves
Mô tả: Hai kiểu chuyển động máy quay không gian hoá 3D — exploded-view phân rã nổ tung (các cấu kiện nổ ra theo Z rồi hợp thể), drone-dive-landing máy bay không người lái lao xuống hạ cánh
Dùng cho: Đoạn nổi bật quay trang phẳng như vật thể 3D; cả hai kiểu đều là "động tác lớn", một video cộng lại ≤2 lần
Thời lượng: A 170f (5.7s, nổ ra-lơ lửng-hợp thể-tít kết toàn bộ); C 105f (3.5s, lao xuống 69f + hold chốt 36f) lao xuống một chiều
Năng lượng: cao
---

## Ý đồ
Thẻ depth-layer là thêm chiều sâu cho tịnh tiến — lớp đang động, trang vẫn là trang. Hai kiểu này tiến thêm một bước:
cả trang được coi như một vật thể 3D, camera (hoặc thế giới) quanh nó làm cơ động cấp quay thực. Ngữ nghĩa kể chuyện của hai kiểu
mỗi bên chiếm một ô: A nói "xem nó gồm những gì" (trình diễn tháo rời, ngôn ngữ video phát hành của Apple);
C nói "từ toàn cục nhìn xuống đập vào nhân vật chính" (góc nhìn thượng đế cắm đầu vào cận cảnh hero, toàn cảnh→tiêu điểm).

## Chọn hai kiểu

| Kiểu | Cách làm | Đoạn dùng cho |
|----|------|----------|
| A exploded-view | Cả trang nằm phẳng trục đo 3/4, cấu kiện dọc pháp tuyến trang lệch nhịp nổ ra lơ lửng (kèm đánh số chú thích), một nhịp sau hợp thể ngược thứ tự đập búa kết | Trình diễn kiến trúc/thành phần: "trong sản phẩm này có gì"; đoạn tổng quan module |
| C drone-dive-landing | Lơ lửng góc nhìn xuống gần thẳng đứng → lao mạnh xuống → giảm tốc đệm khí dừng ở cận cảnh thẻ hero | Dựng cảnh mở đầu→vào đề; khởi động chương đập bản đồ toàn cục vào một điểm |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A đế không gian | perspective 2400 + `translate·scale·rotateX(54°)·rotateZ(−34°)` trục đo + preserve-3d; lúc nổ ra máy kéo xa 0.56→0.47 và dịch xuống nhường khung hình cho chồng lớp; kỳ lơ lửng vòng quanh rotateZ +10°, góc nhìn xuống thu 4° | Hơi nghiêng chính diện (18°/−12°) chỉ đọc thành "nổi lên", trục đo nằm phẳng mới giống hình nổ; vòng quanh lúc lơ lửng làm parallax giữa các lớp đọc ra độ sâu |
| A nổ ra | 5 lớp translateZ 150/270/400/520/640, lò xo (damping 15, stiffness 120) lệch nhịp 5f | Lớp càng ở đầu xa của trang (phía trên) phải càng cao, nếu không lớp thấp nâng lên sẽ che lớp phía trên; độ sâu đều nhau đọc thành cả trang nổi lên |
| A hợp thể | Chú thích rút trước (ease-in 8f), lớp ngược thứ tự ease-in 14f, lệch nhịp 3f; khung đặt xuống cả nhóm chìm 8px nảy lại tắt dần + bóng tiếp xúc mặt bàn siết lại, sau đó một vệt quét sáng lướt qua cả trang | Phải có đập búa — không có thì hợp thể đọc thành fade vào nhũn nhoẹt; nhưng không dùng rung màn (Q3), chìm nảy lại + bóng siết lại cũng có "cạch" |
| A neo chiều sâu | Bóng của từng lớp chiếu xuống nền dịch xuống theo độ cao mờ nhạt đi + sau mỗi lớp một mảnh mép độ dày + nền lộ ra khe cắm nét đứt của cấu kiện | Ba manh mối thiếu một thì quan hệ giữa các lớp nhoè |
| A chú thích | Điểm neo = hình chiếu 3D của trung điểm mép ngoài lớp (tính tay cùng một bộ ma trận với CSS), hai cột trái phải, đường dẫn ngang tới trước cột gập một cái; tít 44px + chú thích 30px, vẽ nét 8f + trồi lên 12f, lệch nhịp 6f | Đường dẫn kéo ra từ giữa lớp sẽ xuyên qua lớp khác; chữ chú thích <32px đọc không rõ |
| C hành trình | Cùng một p điều khiển rotateX 72°→0 + scale 0.42→1.35 + translate thu lại; origin đóng chết tâm thẻ hero (như 518,335); trang bố cục theo độ phóng điểm cuối 1.35 + CSS zoom raster hoá rồi thu lại, chữ cận cảnh không nhoè | Một p = một camera một lần cơ động; điều khiển riêng đọc thành ba hoạt ảnh đánh nhau |
| C đường cong tốc độ | 0–24f dựng góc nhìn thượng đế + nhấc lên chuẩn bị (hành trình lùi 2.5%) → lao chính 25f Easing.in(cubic) ăn 82% hành trình → đệm khí 20f Easing.out(poly(5)) đi 18% → hold chốt 36f | Khung chuyển tốc độ rơi đột ngột = cảm giác đệm khí chống đỡ; tỉ lệ 82/18 quan trọng hơn số khung |
| C bầu không khí | Cảnh bọc CameraMotionBlur(shutterAngle 220, samples 12), nền và hạt đặt ngoài vùng mờ; trang lơ lửng phía trên mặt đất lưới chấm của cùng thế giới 3D (lift ban đầu 150), lúc lao xuống lưới chấm tràn về phía máy; bóng tiếp xúc cùng hình trên mặt đất siết lại đặc lên theo hạ cánh, trước khi chạm đất nhạt về 0; sau khi chốt quanh hero một vòng tối nhẹ thu tiêu điểm | Bóng mềm bán "độ cao lơ lửng"; blur bán tốc độ, thiếu một chiều là giả; gradient diện tích lớn đưa vào nhiều lần lấy mẫu sẽ lượng tử ra vòng màu, nền để ngoài vùng mờ |

## Lỗi đã gặp
- demo được chỉnh trên tư liệu xám/giữ chỗ — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Cả hai kiểu đều cần ảnh chụp thật phân lớp/texture độ nét cao: A cần trang được chụp cắt khối theo cấu kiện (thanh trên/thanh bên/
  thẻ mỗi cái thành ảnh độc lập, cả trang một tấm ảnh thì nổ không ra); C điểm cuối là cận cảnh, tư liệu trước hết xử lý theo
  kỹ thuật raster hoá độ phân giải cao của tiêu chuẩn thẩm mỹ Q2
- Dễ sai ở kiểu C: Remotion không có Easing.quint, viết Easing.poly(5) (hố đã đạp khi render lô này)
- Bố cục cấu kiện kiểu A phải định vị tuyệt đối dựng lại lưới trang gốc (demo có 5 lớp: thanh bên/biểu đồ/trợ lý/chỉ số/thanh lệnh),
  bố cục chảy không làm được translateZ riêng từng cấu kiện

## Mã tham khảo
demos/camera/space-camera-moves/
(DroneDiveLanding.tsx / ExplodedView.tsx)
