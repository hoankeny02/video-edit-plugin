---
name: neon-frame-forerun
Mô tả: Khung neon góc vuông phối cảnh mạnh từ mép trái hai đầu chạy vẽ đi trước thành hình, trang trong khung chuyển từ tối sang sáng, đồng thời thành phần/chữ trong khung từ trên không 3D kèm bóng mềm cùng dáng lệch nhịp dán xuống, theo trang sáng lên mà đồng bộ hoàn tất khớp, cụm neon nền (demo là đường hầm vọng cùng dáng khung chiều sâu) tắt ở đoạn cuối để nhường chỗ
Dùng cho: Trong video thương hiệu nền tối, làm "nghi thức ra mắt" cho bảng UI (khung đến trước, nội dung rơi sau); lần đầu khu vực tính năng xuất hiện; mở đầu đoạn tông neon/cyber
Thời lượng: khung chạy vẽ ~0.7s + sáng lên & dán xuống ~2.7s + nền tắt thu kết ~1s; cả đoạn 4–4.7s (demo 140f)
Năng lượng: khá cao (ba lớp động tác chồng vào nhau, nhưng đều phục vụ cùng một lần ra mắt)
Nhãn: effects
---

## Ý đồ
Dựng khung trước rồi điền thịt sau: khung dây neon như đèn đường băng, hai đầu chạy vẽ vòng ra vị trí, tuyên bố
"ở đây sắp có thứ xuất hiện"; trang trong khung chuyển từ tối sang sáng đồng thời, thành phần từ trên không kèm bóng
dán xuống — người xem thấy giao diện được "đặt" vào khung. Ba lớp động tác (khung chạy vẽ/trang sáng lên/
thành phần dán xuống) phải **ăn khớp đồng bộ**: tiến trình dán xuống đi cùng tiến trình sáng lên, kết thúc chậm hơn một chút,
ánh khung cuối cùng nhập vào quầng sáng của bảng. Cụm ống neon nền tắt ở đoạn cuối, nhường độ sáng cho
nhân vật chính hoàn tất thu kết.

## Cốt lõi chuyển động
- Khung neon: khung góc vuông phối cảnh mạnh, từ điểm giữa mép trái hai đầu sáng trắng nóng chạy vẽ lên và xuống riêng (20f, swift khởi nhanh,
  phanh ở điểm giữa mép phải rồi va vào nhau và loé một cái); ống đèn dùng bốn lớp nét viền chồng toả sáng (quầng mềm rộng / quầng giữa / lõi màu / lõi trắng nóng),
  không dùng filter làm nhoè, rẻ mà sắc; sau khi thành hình đường lõi lùi thành sợi tóc, ánh khung nhập vào quầng rim của bảng
- Trang sáng lên: khung khép lại rồi trang mới từ trong đen nổi lên (16–30f), sau đó từ tối sang sáng (24–84f smooth),
  đồng thời một lớp phủ tím lạnh tối từ mép trái rút dần sang phải, đọc là "neon thắp sáng trang"
- Thành phần dán xuống: **lơ lửng 3D thật** — bảng và thành phần đều nằm trong preserve-3d, thành phần translateZ 120–170px,
  trên bảng rơi bóng mềm silhouette cùng dáng (càng cao càng to càng nhoè càng nhạt, lệch xuống dưới phải); độ sáng dùng brightness của nút lá,
  không thêm filter/opacity ở cha 3D (sẽ ép phẳng 3D). Mỗi món 24f rơi tăng tốc + hạ cánh mềm,
  điểm hạ 54→104f theo "sidebar từ trên xuống → vùng chính từ trên xuống" lệch nhịp (trước dày sau thưa), kết thúc chậm hơn lúc sáng lên ~20f
- Nền: cùng một khung đó thành 5 lớp vọng trong chiều sâu (translateZ lùi dần, phóng lớn từng lớp) tạo thành đường hầm neon,
  sau khi khung khép lại từ gần tới xa từng lớp "đánh lửa" (nháy xác định khi đèn huỳnh quang khởi động); đoạn cuối lớp giữa tắt trước, hai đầu tắt sau (94–118f)
- Vị trí máy: rotateY −30° → −12° (0–96f EASE.out giảm tốc dài), đoạn hold lại xoay cực chậm 1.5°

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Khung chạy vẽ | 20f hai đầu chạy đối nhau (swift) | Vẽ một đầu đọc là vẽ hình; >30f người xem không đợi nổi nội dung |
| Độ cao lơ lửng | translateZ 120–170px, bóng hội tụ theo độ cao | Tiền lệ: độ cao quá nhỏ + khởi động quá sớm = bóng không cảm nhận được (vòng làm lại thứ 1 của v3 tăng 1.7x và hoãn lại) |
| Cửa sổ dán xuống | mỗi món 24f; điểm hạ 54→104f, kết thúc chậm hơn lúc sáng lên ~20f | Dán xuống xong trước khi sáng lên xong = thả đồ nội thất trong nhà đen; chậm quá nhiều thì đọc là hai màn kịch |
| Lệch nhịp | lệch điểm bắt đầu, rơi chồng song song (phân bố EASE.out, trước dày sau thưa) | Nối tiếp chờ đợi bị bác (tiền lệ chung về nhịp rơi) |
| Nền tắt | giữa sáng đuôi tắt, mỗi lớp 6f nháy rồi tắt, giữa các lớp cách 7f | Không tắt thì nhân vật chính không nổi; tắt cùng khung đọc là mất điện |
| Độ hạt dán xuống | cấp thẻ/hàng (thương hiệu, 4 mục điều hướng, lời chào, 3 thẻ số, 4 hàng tác vụ) | Hạt càng mịn càng đắt; phần tử càng ít thì mỗi món càng lớn càng dễ đọc |

## Lỗi đã gặp
- demo được chỉnh qua trên tư liệu thang xám/giữ chỗ — thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Dán xuống lơ lửng = chữ ký cốt lõi của ngôn ngữ clickup (tín hiệu khẩu vị đã được xác minh), thẻ này
  dùng chung mẫu FloatWrap với graze-face-tour — bóng không cảm nhận được tức là chưa làm
- Phân công với brand-frame-snap: thẻ đó là màn nhịp
  khung thương hiệu định vị cái tách; thẻ này là nghi thức ra mắt khung đi trước + nội dung dán xuống, khung chỉ là màn dạo đầu
- Ghi nhớ hướng phái sinh: biến thể xoay góc nhìn (camera vòng cung trái → phải + dán xuống đồng thời)
  từng bị phán "sửa rồi xem lại" (yêu cầu mọi thành phần cùng lúc dán xuống), đã gộp vào thẻ neon-frame-orbit-drop

## Mã tham khảo
demos/ui-entrance/neon-frame-forerun/
(NeonFrameForerun.tsx)
Nguồn phim gốc: clickup-30.mp4
