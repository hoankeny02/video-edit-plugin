---
name: gradient-transition
Mô tả: Nền chuyển mượt giữa ba loại gradient CSS linear, radial, conic — góc, điểm dừng màu, tâm, bán kính được nội suy theo từng thông số, giữa các đoạn cross-fade để đổi loại
Dùng cho: Biến tấu liên tục của nền khí quyển/màu nền chương; cho đoạn dàn chữ tĩnh một lớp nền "đang sống"
Thời lượng: khoảng 6.7s (200f@30fps; linear 0–2.3s · radial 1.9–4.4s · conic 3.9–6.7s)
Năng lượng: thấp (chỉ là chuyển động nền, nhường chỗ cho nội dung tiền cảnh)
---

## Ý đồ
Gradient không phải ảnh dán tĩnh mà là một bộ thông số có thể làm hoạt ảnh: trong cùng loại gradient, thông số nào cũng nội suy ra được biến đổi mượt, khác loại thì nối bằng một cross-fade ngắn. Dùng làm lớp nền, cho đoạn "không có chuyển động chủ thể" một lớp năng lượng tốc độ thấp liên tục.

## Cốt lõi chuyển động
- Ba lớp mỗi lớp giữ một loại gradient, cùng một thời điểm chỉ một lớp chủ đạo, cửa sổ cross-fade rất hẹp (12–14f) và hai lớp trong cửa sổ đều đang chuyển động
- Đoạn linear (0–68f): góc 18°→198° (swift in-out), ba mức điểm dừng màu theo độ sáng (64→40→7) nội suy ba kênh trong không gian HSL
  (`mixH` lerp riêng h/s/l, ít bị xám hơn RGB) — kéo giãn độ sáng thì dải sáng mới thấy được "góc đang quét"
- Đoạn radial (56–132f): tâm (24%,72%)→(68%,38%) dịch chéo + bán kính 48%→80% nở ra, vòng ngoài gần đen,
  đốm sáng như đang lang thang trong khung hình rồi lấy nét
- Đoạn conic (118–200f): vòng ba màu A→B→C→A (tím / hồng tím / xanh băng, đầu cuối cùng màu) `from` xoay 0→250°,
  khởi chậm đuôi dài, ease càng xoay càng chậm rồi dừng; tâm đặt phía sau bên phải chủ thể (64%,54%), vòng ngoài và phía chữ lại làm tối thêm
- **Vẽ trên canvas nhỏ**: ba lớp gradient vẽ trên 480×270 rồi `transform: scale(4)` phủ đầy khung — phóng to ở khâu composite vốn đã làm mềm,
  blur(9px) của conic làm trên canvas nhỏ (≈36px ở độ phân giải đủ), chi phí mỗi khung chỉ bằng 1/16 của blur toàn khung thời gian thực; phủ thêm hạt để chống banding
- Tiền cảnh demo: mỗi đoạn một câu chữ lớn (180px), động từ mô tả chuyển động thông số của đoạn đó (Bend light. / Focus it. / logo brand mẫu + wordmark + câu ngắn thương hiệu),
  đổi câu cùng nhịp với đổi loại; chú thích mono phía dưới đọc ra theo thời gian thực thông số gradient đang nội suy

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Chồng lấn cửa sổ đoạn | Điểm bắt đầu đoạn kế sớm hơn điểm kết thúc đoạn trước 12f | Chồng lấn đảm bảo lúc fade cả hai lớp đều đang chuyển động; không chồng lấn sẽ thấy "khoảnh khắc tiếp quản đứng yên" |
| Cross-fade | 56–68f / 118–132f (smooth in-out) | Kéo rộng thì đồng thời thấy hai cấu trúc gradient đánh nhau; fade hẹp + thông số cùng chuyển động là then chốt của "đổi loại không đổi hơi" |
| Nội suy HSL | h/s/l ba kênh lerp độc lập | Chênh sắc độ >180° sẽ đi đường vòng xa (như 340→160), cần đường ngắn thì cộng 360 vào điểm đầu |
| Chênh độ sáng điểm dừng | linear sáng 64 / giữa 40 / tối 7 | Chênh độ sáng <20 thì góc quét qua không đọc ra, chỉ còn một mảng nền phẳng đổi màu |
| Dịch radial | Tâm dịch chéo + bán kính 48%→80% | Tâm đứng yên chỉ nở bán kính thì đọc thành "thở" chứ không phải "lang thang" |
| Xoay conic | from 0→250° (chưa đủ một vòng, đuôi dài ease-out) | Xoay đủ 360° thì khung kết giống khung đầu, dùng khi nối loop; phát một lần thì chừa khuyết để tránh cảm giác "về điểm xuất phát" |
| Bộ điểm dừng màu | Ba đoạn cùng một bộ tím / hồng tím / xanh băng | Đổi màu dự án thì giữ cấu trúc cặp "màu sáng + màu tối", vòng ngoài radial bắt buộc phải tối (tiền đề để đốm sáng thành lập) |

## Lỗi đã gặp
- Đây là thẻ nền: tiền cảnh đặt dàn chữ/UI thì phía chữ phủ scrim tối (demo bên trái làm tối tuyến tính + vignette vòng ngoài), nếu không màu sáng của đoạn conic sẽ ăn mất độ tương phản tiền cảnh
- R trong `radial-gradient(circle R …)` chỉ nhận độ dài: viết `circle 45%` thì cả gradient mất hiệu lực, đoạn đó render ra đen thuần — bán kính phần trăm hoặc quy đổi sang px (demo lấy bề rộng canvas nhỏ 480px làm 100%), hoặc dùng `ellipse X% Y%`
- Chuỗi gradient CSS viết lại mỗi khung sẽ kích hoạt repaint chứ không phải composite — khung lớn + thiết bị yếu cần thử thực tế; render phía server của Remotion không có lo ngại này
- Đoạn conic dùng vòng ba màu (A→B→C→A); vòng cầu vồng bảy màu mang tính "biểu diễn", cảnh thương hiệu hoá đừng dùng
- Ba đoạn mỗi đoạn có thể tách dùng độc lập: chỉ lấy đoạn linear (0–68f chuẩn hoá lại) là một nền tối giản "góc quét qua"

## Mã tham khảo
demos/transition/gradient-transition/
(GradientTransition.tsx)
