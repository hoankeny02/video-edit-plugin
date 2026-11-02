---
name: graze-face-tour
Mô tả: Cận cảnh lướt sát mặt với góc nghiêng lớn — máy quay bay thấp sát bề mặt UI lướt qua (cây thanh bên/thanh trên/danh sách làm địa hình), chữ của trang ban đầu lơ lửng trên không phía trên giao diện kèm bóng mềm cùng hình, theo máy quay tiến lên lần lượt tăng tốc hạ sát về giao diện
Dùng cho: Tham quan vùng tính năng (coi UI là cảnh địa hình bay lướt); phối với nền tối + viền sáng neon làm đoạn "thế giới bên trong" của sản phẩm; nội dung giao diện lần lượt ra mắt theo vùng
Thời lượng: một đoạn 4–5s; có thể tiếp sức nhiều đoạn để kéo dài
Năng lượng: khá cao (máy quay đẩy liên tục + phần tử liên tục vào vị trí, mật độ thông tin cao)
Nhãn: ui-entrance
---

## Ý đồ
Quay UI thành địa hình: cận cảnh góc nghiêng lớn biến cây thanh bên, điều hướng, dòng danh sách thành địa mạo lướt qua,
độ sâu trường ảnh nông tăng cường "sát mặt". Mắt của cảnh là **chữ hạ sát trên không**: chữ/thành phần không phải fade vào tại chỗ,
mà lơ lửng trên không phía trên giao diện (trục z 3D nâng cao), lúc trên không thì chiếu bóng mềm cùng hình xuống giao diện,
theo máy quay tiến lên lần lượt tăng tốc hạ sát, bóng co lại theo độ cao rồi biến mất — người xem thấy giao diện
lúc máy quay đi qua "hoàn thành chính nó". Bóng là điểm sống còn cảm nhận được: không có bóng, lơ lửng đọc thành
vào cảnh dịch chuyển thường; có bóng, quan hệ không gian thành lập tức thì.

## Cốt lõi chuyển động
- Vị trí máy: CSS perspective + rotateX/rotateY góc nghiêng lớn (mặt gần như lướt ngang),
  đẩy liên tục dọc theo một đường trên giao diện; độ sâu trường ảnh nông = xa dần blur mạnh lên
- Phần tử lơ lửng: độ cao lơ lửng ban đầu H≈120–180px (nâng theo hướng pháp tuyến mặt),
  easeFall rơi tăng tốc + hạ cánh mềm (chạm đất không nảy hoặc nảy cực nhẹ)
- Bóng mềm cùng hình: phần tử render bóng chiếu mờ làm tối tại chỗ, blur/offset/opacity đều
  thay đổi theo độ cao lơ lửng hiện tại (cao = bóng lớn mờ nhạt, chạm đất = bóng trùng thân và biến mất)
- Hạ sát lệch nhịp: thời điểm chạm đất từng phần tử sắp theo hướng máy quay đi (đi qua trước thì hạ trước),
  giao diện trước máy quay "lần lượt hoàn thành"
- Cảnh dài có thể tách đoạn tiếp sức: giữa các đoạn dùng cross-fade đoạn kề (tiền lệ: cửa sổ độ trong suốt không
  chồng sẽ sinh khung chớp đen)

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Độ cao lơ lửng | 120–180px | <80px bóng và dịch chuyển đều đọc không ra; >250px chạm đất đập quá nặng |
| Thông số bóng | blur/offset/opacity hội tụ tuyến tính theo độ cao | Bóng hằng định không đổi theo độ cao = cảm giác sticker; bóng khi chạm đất phải về không |
| Lệch nhịp hạ sát | Sắp chuẩn hoá 0.2→0.85 theo hướng máy quay đi | Cùng khung hạ đều đọc thành công tắc; hạ loạn thứ tự đọc thành bug; **lệch nhịp = lệch điểm bắt đầu nhưng quá trình rơi chồng lên chạy song song**, chờ nối tiếp (cái này rơi xong cái kia mới bắt đầu) bị chê |
| Đường cong rơi | easeFall tăng tốc + hạ cánh mềm | ease-out rơi đọc thành bóng bay rơi, cảm giác trọng lực dựa vào tăng tốc |
| Tiếp sức giữa đoạn | Cross-fade đoạn kề ≥8f | Cửa sổ độ trong suốt không nối thì chớp đen (tiền lệ làm lại khung đen thuần f100) |
| Độ sâu trường ảnh | Xa dần blur mạnh lên | Rõ nét toàn bộ đọc thành cuộn phẳng, độ sâu trường ảnh nông mới có cảm giác "sát mặt" |

## Lỗi đã gặp
- demo được chỉnh trên tư liệu xám/giữ chỗ — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Phần tử lơ lửng đừng bị dải tối của môi trường nuốt mất: phần tử trên không
  cần rọi sáng/tăng sáng ~1.3x, nếu không trạng thái lơ lửng không cảm nhận được tương đương không làm
- Phân vai với space-camera-moves/tension-camera-moves: hai thẻ đó là ngôn ngữ
  máy quay tự thân; thẻ này = chữ ký tổ hợp của vị trí máy sát mặt **+ phần tử hạ sát**, thiếu một nửa thì
  đổi sang dùng thẻ máy quay
- **Tiền lệ ngữ nghĩa nhịp hạ sát** (với neon-frame-orbit-drop là phản ví dụ của nhau):
  cảnh tham quan của thẻ này = lệch nhịp song song; cảnh ra mắt toàn thể phải toàn bộ cùng khung hạ (bản
  lệch nhịp của thẻ đó bị chê). Chọn sai cú pháp cả hai bên đều bị chê
- Video gốc (clickup-30) là một cảnh dài liên tục đi lên; bản dựng lại dùng ba đoạn tiếp sức, chuyển đoạn
  giấu trong cross-fade — thực chiến nếu làm một cảnh dài thật thì chi phí lập đường đi cao hơn nhiều

## Mã tham khảo
demos/camera/graze-face-tour/
(GrazeFaceTour.tsx)
Nguồn video gốc: clickup-30.mp4
