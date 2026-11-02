---
name: steep-tilt-glide
Mô tả: Dưới máy quay cố định trang đứng thẳng đứng nghiêng ngang với phối cảnh mạnh 60° (phải gần trái xa), trang tự trượt dọc theo hướng mặt ngang 3D của chính nó lướt qua máy quay (vật động máy không động), trượt kèm bóng đôi tốc độ, chữ thành phần hạ sát lơ lửng, từ tối lộ sáng
Dùng cho: Tham quan phô diễn UI trang dài/nhiều khối (nội dung lần lượt trượt qua vị trí máy cố định); tông nền tối neon; vị trí máy "lướt ngang" bổ sung cho thẻ chuyển động sát mặt
Thời lượng: 4s (120f) một cảnh; trang càng rộng càng có thể kéo dài
Năng lượng: khá cao (phô diễn phối cảnh+chuyển động liên tục, nhưng nhịp đều)
Nhãn: ui-entrance
---

## Ý đồ
Dựng trang thành một bức tường nghiêng: máy quay đóng đinh không động, phối cảnh mạnh 60° làm mép phải sát mặt, mép trái
biến mất ở điểm tụ, trang tự trượt ngang dọc theo mặt phẳng của chính nó — nội dung như toa tàu
lần lượt lướt qua. Điểm sống còn là **vật động máy không động**: perspective/origin/rotY suốt là hằng số,
đại lượng duy nhất động là translateX cục bộ của trang — máy quay mà động thì ngữ nghĩa thành phô diễn chuyển động máy,
ở đây diễn là "trang tự trình diễn". Góc qua ba vòng hội tụ thành đúng 60°
(-45° "không đúng" → -53° "lớn thêm chút nữa" → -60° được chọn).

## Cốt lõi chuyển động
- Hằng số máy: perspective 1100, origin 30% 58%, rotateY(-60°)+
  rotateZ(-2°), transformOrigin left top, suốt một con số không đổi
- Trang: bảng siêu rộng (6200×2400@toạ độ nội dung), dọc trục X cục bộ +60→-4100
  trượt, bezier(0.3,0.12,0.72,0.9) — khởi mềm rồi gần như đều, đoạn đuôi
  độ dốc không về không (không dừng chết một cách an định)
- Bóng đôi tốc độ: lớp vệt kéo = chiếu lại vị trí cục bộ của thời điểm quá khứ (ba lớp f-1.6/-3.2/-4.8, trọng số giảm dần),
  độ trong suốt ∝ tốc độ trượt (nhanh thì bóng đôi đậm)
- Lơ lửng hạ sát: phần tử trang FloatWrap lơ lửng 230–280px kèm bóng mềm cùng hình, theo
  tiến trình trượt lệch nhịp hạ sát (cú pháp tham quan)
- Lộ sáng: bảng ban đầu làm tối 0.7, ~1.4s lộ tới sáng đủ; mép trái thêm bóng chuyển sắc cùng lùi

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Góc nghiêng | rotateY **-60°** (giá trị do người dùng chốt chính xác) | -45° bị chê "góc không đúng", -53° "lớn thêm chút nữa"; >-70° nội dung đọc không rõ |
| Mô hình chuyển động | Máy toàn hằng số, trang tự dịch | **Điểm sống còn** — bản máy trượt ngang bị chê "máy là cố định, bản thân trang dịch theo hướng mặt ngang không gian 3d của nó" |
| Đường cong trượt | bezier độ dốc đoạn đuôi không về không | Dừng chết giữa chừng bị bắt (làm lại v4); toàn linear thiếu hơi thở khởi |
| Bóng đôi | Độ trong suốt∝tốc độ, ba lớp f-1.6/-3.2/-4.8 | Bóng đôi hằng định đọc thành lỗi bóng ma |
| Bề rộng trang | Nội dung ≥3 màn hình | Quá hẹp thì trượt hai giây là hết, không chống nổi một cảnh |
| Hạ sát lơ lửng | Lệch nhịp (cú pháp tham quan) + bóng theo độ cao | Tiền lệ ngữ nghĩa xem họ ba thẻ graze-face-tour/orbit-drop |

## Lỗi đã gặp
- demo được chỉnh trên tư liệu xám/giữ chỗ — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Tiền lệ góc: góc phối cảnh là danh tính của thẻ này, khoảng chỉnh nhẹ thực chiến đề xuất 55–65°, ra khỏi
  khoảng này tương đương đổi thủ pháp
- Phân vai với graze-face-tour: thẻ đó máy động (lướt sát mặt), trang tĩnh; thẻ này
  máy tĩnh, trang động. Cùng một đoạn chọn một trong hai
- Trang siêu rộng vẽ thủ công chi phí cao; thực chiến có thể dùng ảnh chụp dài thật thay thế (logic trượt không đổi)

## Mã tham khảo
demos/camera/steep-tilt-glide/
(SteepTiltGlide.tsx)
Nguồn video gốc: clickup-30.mp4
