---
name: element-body-moves
Mô tả: Cảm giác thân thể của phần tử — contact-shadow-lift nâng khỏi mặt có bóng tiếp xúc: khi thẻ nhấc lên, bóng trên bàn đồng bộ phóng to và nhạt đi, tờ giấy rời bàn được chứng minh bằng cái bóng
Dùng cho: Bổ sung "thân thể thay đổi" bên cạnh "vị trí thay đổi": thẻ được điểm danh có bằng chứng lơ lửng; phối với đường máy 2.5D và điểm danh từng thẻ
Thời lượng: A 150f 5s
Năng lượng: A thấp-trung bình
---

## Ý đồ
Các thẻ chuyển động trong thư viện đều lo "vị trí thay đổi" — bay vào, trượt, nảy, bản thân phần tử luôn là vật cứng.
Kiểu này lo **thân thể thay đổi**: cho lơ lửng một bằng chứng đáng tin — khi thẻ nhấc lên, bóng ngay bên dưới đồng bộ phóng to và nhạt đi,
tờ giấy rời bàn, đây là lời thoại vật lý mà nguyên tắc staging lót cho đường máy 2.5D. Khác với CameraMotionBlur:
vệt mờ cửa trập là việc của camera, nâng khỏi mặt là việc của thân thể.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A contact-shadow-lift | Trên mặt bàn chụp chếch từ trên xuống (rotateX 24°→20°) thẻ dọc pháp tuyến translateZ 96px + scale 1.05; bóng là hai thực thể độc lập nằm trên mặt bàn z=0 (lõi tiếp xúc + bóng môi trường), theo độ nâng mà to ra, nhoè đi, nhạt đi, lệch về phía khuất sáng; thẻ được điểm danh hạ xuống 8f in-cubic + 2f ép nhẹ vào vỏ thẻ, thẻ chọn cuối nhấc lên bằng lò xo rồi dừng lơ lửng giữa không | Nhấn mạnh điểm danh từng thẻ; trải đệm rời mặt cho đoạn 2.5D |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Biên độ nâng A | 2D: −28px + scale 1.08; 2.5D chụp chếch: translateZ 96px + scale 1.05 (dịch chuyển nhìn thấy trên màn hình 40–50px) | Tiền lệ khoá cứng: dịch chuyển nhìn thấy trên màn hình <12px thì cấm dùng (xem lỗi đã gặp) |
| Bóng A | div độc lập (2D dùng gradient xuyên tâm hình elip; 2.5D dùng hình chữ nhật bo góc cùng dáng thẻ + blur): lõi tiếp xúc α 0.32→0.14, blur 3→25px; bóng môi trường α 0.09→0.22, blur 14→54px, lệch xuống dưới phải; thân thẻ không mang bóng ngoài | box-shadow đi theo thẻ, không cho ra cảm giác "bóng ở lại trên bàn" |
| Hạ xuống A | scale 0.99 ép vỏ 2f rồi 5f bật về 1 | Không ép nhẹ thì đọc là rơi bay, không có trọng lượng |
| Kết | sau khi thẻ cuối được chọn thì lơ lửng ~50f | Nếu cần lặp, đổi thẻ cuối thành cũng hạ xuống |

## Lỗi đã gặp
- demo được chỉnh qua trên tư liệu thang xám/giữ chỗ — thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Tiền lệ tăng biên độ A: phương án gốc nâng 8px không cảm nhận được, tăng lên 28px mới qua — thực chiến cấm chỉnh ngược xuống dưới 12px, thà không dùng còn hơn dùng yếu
- A mỗi lần chỉ nhấc một thẻ — hai thẻ cùng rời bàn thì người xem không tìm ra ai là thẻ được điểm danh (P4)
- Âm thanh: nhấc lên là tiếng hút nhẹ / hạ xuống là tiếng đặt nhẹ (sound-design §4.5)

## Mã tham khảo
demos/ui-entrance/element-body-moves/
(ContactShadowLift.tsx: trên mặt bàn chụp chếch sứ trắng có ba thẻ công thức cảnh quay của brand mẫu "Pick your shot." , quét — quét — chọn, thẻ được chọn là Logo sting có logo)
