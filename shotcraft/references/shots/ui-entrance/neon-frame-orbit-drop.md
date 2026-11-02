---
name: neon-frame-orbit-drop
Mô tả: Khung neon đi trước vẽ khung xong, camera vòng cung trái → phải quanh trang, mọi thành phần/chữ của trang **cùng khung** từ trên không dán xuống (bóng mềm cùng dáng đồng bộ hội tụ) — kiểu đặt vào trong khung theo ra mắt tổng thể
Dùng cho: Một lần ra mắt hoành tráng cho UI một trang (đối lập với tham quan/ra mắt từng vùng); màn tiết lộ hình ảnh chính của đoạn neon nền tối; thẻ chị em của neon-frame-forerun
Thời lượng: vẽ khung ~0.5s + xoay & dán xuống đồng thời ~2.5s + yên vị ~1s; cả đoạn ~4.7s (140f, xoay thu lại ở 128f rồi chừa đoạn yên vị)
Năng lượng: khá cao (một động tác lớn một lần, yên vị là đứng yên)
Nhãn: effects, camera
---

## Ý đồ
Biến thể song sinh của neon-frame-forerun: cùng khung đi trước, nội dung rơi sau, nhưng camera
không cố định — từ góc nhìn bên trái trang xoay vòng cung liên tục sang góc nhìn bên phải, trong lúc xoay
toàn bộ thành phần từ trên không dán xuống. Điểm sống còn là **dán xuống đồng thời**: mọi thành phần và chữ
cùng khung nhấc lên, cùng khung dán, bóng mềm cùng khung biến mất — đây là ngữ pháp của "ra mắt tổng thể"
(tiền lệ: bản lệch nhịp bị bác "phải là mọi thành phần và chữ cùng lúc từ trên không dán xuống").
Dán xuống lệch nhịp thuộc về cảnh tham quan (graze-face-tour), ra mắt một lần của một trang
phải rơi cùng lúc, ngữ nghĩa nhịp không được lẫn lộn.

## Cốt lõi chuyển động
- Vẽ khung neon: khung neon gradient ~14f chạy vẽ thành hình (như neon-frame-forerun)
- Vòng cung góc nhìn: rotateY +38° → -26° vòng cung liên tục (gốc phối cảnh 30%→64% đi theo
  xấp xỉ camera quay vòng), xuyên suốt cả cảnh
- Dán xuống đồng thời: mọi phần tử dùng chung một thời điểm LAND (chuẩn hoá ~0.52) — cùng khung rời đất
  lơ lửng, cùng khung hạ trên không, cùng khung dán; bóng mềm cùng dáng FloatWrap (blur/offset/
  opacity theo độ cao) đồng bộ hội tụ cả thể
- Cụm khung ống neon nền làm nền trường, bảng chính yên vị rồi nhường chỗ

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Tính đồng thời của dán xuống | mọi phần tử cùng khung nhấc/hạ (lệch nhịp bằng không) | **Điểm sống còn**; mọi lệch nhịp đều bị đọc thành ngữ pháp tham quan (nguyên văn phán quyết tiền lệ xem trên) |
| Vòng cung góc nhìn | rotateY +38°→-26°, gốc phối cảnh đi theo | Vòng cung nhỏ đọc là rung; chỉ xoay không rơi = quay suông |
| Ghép xoay × dán xuống | Cửa sổ dán xuống đặt giữa hành trình xoay | Xoay xong mới rơi = hai màn kịch; rơi xong còn đang xoay = không kết thúc được |
| Độ cao lơ lửng/bóng mềm | như graze-face-tour (100–180px, bóng theo độ cao) | Bóng không cảm nhận được = chưa làm (tiền lệ tích luỹ) |
| Vẽ khung | ~14f chạy vẽ | Như neon-frame-forerun |

## Lỗi đã gặp
- Thông số qua hai vòng chỉnh trên tư liệu giữ chỗ, không phải bản chốt thực chiến, lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- **Tiền lệ về ngữ nghĩa nhịp dán xuống** (thẻ này và graze-face-tour là phản ví dụ của nhau):
  cảnh tham quan = lệch điểm bắt đầu + rơi chồng song song; cảnh ra mắt tổng thể = cả thể cùng khung. Chọn sai ngữ pháp
  thì cả hai bên đều bị bác
- Phân công với neon-frame-forerun: thẻ đó camera cố định, dán xuống lệch nhịp + trang sáng lên
  ba lớp ăn khớp; thẻ này camera xoay + rơi đồng thời. Cùng một đoạn chọn một trong hai, đừng dùng liền (ngôn ngữ cùng khung
  lặp lại)
- Xoay vòng cung là xấp xỉ gốc phối cảnh chứ không phải camera 3D thật quay vòng, ở góc cực đoan ánh sáng khung
  biến dạng hơi phẳng — thực chiến nếu cần quay vòng góc lớn thì cân nhắc cảnh 3D thật

## Mã tham khảo
demos/ui-entrance/neon-frame-orbit-drop/
(NeonFrameForerunOrbit.tsx)
Nguồn phim gốc: không có đoạn tương ứng
