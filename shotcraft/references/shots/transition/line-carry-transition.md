---
name: line-carry-transition
Mô tả: Chuyển cảnh tiếp sức bằng đường kẻ trượt ngang — thanh tiến độ của cảnh A kéo dài ra khỏi khung, máy quay đi theo đường kẻ trượt ngang, đường kẻ trong lúc di chuyển rẽ góc vây thành khung thẻ của cảnh B, suốt quá trình không cắt
Dùng cho: Giữa hai cảnh có họ hàng đồ hoạ (thanh tiến độ→khung thẻ, gạch chân→trục biểu đồ); vị trí chuyển cảnh chữ ký của một video, tiếp sức đồ hoạ kiểu title của Catch Me If You Can
Thời lượng: ~6.3s / 190f (thanh tiến độ chạy đầy 36f + lao ra 10f + trượt ngang 56f + thu khung 24f + poster trong khung 30f + đứng yên 24f)
Năng lượng: trung bình
Nhãn: camera
---

## Ý đồ
Ba họ trong thư viện chuyển cảnh (xuyên qua/cắt ẩn/khối) đều trả lời "cảnh đổi thế nào"; thẻ này trả lời là
**vốn không đổi — một đường kẻ dắt bạn đi sang**. Thanh tiến độ chạy đầy rồi đầu mút kéo dài thành đường dài lao ra
khỏi mép thẻ, máy quay theo đường kẻ trượt ngang 1920px vào thế giới mới, đường kẻ trong lúc di chuyển rẽ góc vuông vây thành
khung thẻ của cảnh B, khung khép lại, nội dung hiện dần, từ đầu đến cuối mắt người xem chưa rời đường kẻ này. Tính liên
tục đồ hoạ tự nó là chuyển cảnh. Khác với match-cut: đó là hai bên điểm cắt có hình khớp nhau —
rốt cuộc vẫn là cắt; đây là vẽ liên tục — **không có cắt**. Danh tính của đường kẻ phải có logic kể chuyện (thanh tiến độ
"chạy xong" nên kéo dài ra), đường kẻ vô cớ chỉ là trang trí.

## Cốt lõi chuyển động
- Container thế giới rộng 3840 dùng translateX làm máy quay, 56–112f dịch 1920px, smooth in-out (bezier .65,0,.35,1)
- Một path đường gấp viết tay (thanh tiến độ 648 + đoạn lao ra + góc vuông + khung chữ nhật 720×480, tổng dài 4944) toàn bộ
  dasharray evolve, điều khiển chiều dài drawn theo từng đoạn
- **Điểm sống còn: đoạn trượt ngang drawn = 1144 + cam, đường kẻ lớn lên cùng tốc độ với máy quay** — đầu bút đóng đinh ở khung hình x≈1480 lệch phải,
  không bao giờ ra khỏi khung cũng không bao giờ tụt lại; một khi mất tốc, người xem lạc đường kẻ cũng là lạc chuyển cảnh
- **Vận tốc liên tục ở chỗ giao**: thanh tiến độ ease-out hạ về tốc độ không → đầy thì dừng 6f (trạng thái đổi thành hoàn tất, dấu tick bật ra) →
  đoạn lao ra hai đầu tốc độ không (swift) → máy quay in-out khởi từ tốc độ không → thu khung in-out tốc độ không đón lấy điểm hạ của máy quay
- Đầu bút là điểm màu nhấn duy nhất của cả video (đất nung r=14 + vầng sáng), sau khi khung khép lại 136–142f tan đi và gỡ có điều kiện (tiền lệ gỡ mặt nạ)
- Lúc trượt ngang nội dung thế giới (thẻ, lưới chấm, bảng triển lãm) chuyển động ngang có motion blur theo tốc độ máy quay (SpeedBlur, ≤16px), đường kẻ và đầu bút ngoài lớp mờ luôn sắc nét;
  sau khi đường kẻ đi qua, bên dưới đường mọc ra vạch chia bản vẽ, giữa đoạn trượt ngang khung hình chỉ có đường kẻ thì cho mắt một tham chiếu tốc độ
- Tít bảng triển lãm của B nằm ngoài khung, có thể trồi lên trước hoặc sau khi máy quay tới nơi; poster trong khung bắt buộc đợi khung khép (từ 136f) mới mọc ra

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Thân đường kẻ | Nét liền màu mực 8px, đầu vuông + miter góc vuông | Quá mảnh thì lúc trượt ngang đọc mất; nét đứt đọc thành trạng thái chưa hoàn tất |
| Tỉ lệ trượt ngang | 1920px / 56f (tốc độ đều 34px/f) | Trượt xa hơn thì kéo dài thời lượng theo tỉ lệ, đừng tăng tốc — tốc độ đỉnh >80px/f thì đầu bút bắt đầu bị tụt |
| Vị trí đầu bút | Khung hình x≈1480 (khoảng 77% lệch phải) | Ở giữa đọc thành "đường kẻ đuổi máy quay"; sát mép thì rung một cái là ra khỏi khung |
| Góc rẽ | Rẽ cứng góc vuông, không bo tròn | Rẽ mềm bo tròn mất cảm giác bản vẽ, vị Saul Bass biến mất |
| Khung khép | Từ khung khép mới cho nội dung trong khung hiện ra | Khung chưa khép mà nội dung ra trước thì hồi hộp của đường kẻ thành vô ích |
| Kết thúc | Poster mọc xong đứng yên thật ≥24f | Chấm mực đầu bút bắt buộc gỡ có điều kiện, còn sót là phá cảnh tĩnh |

## Lỗi đã gặp
- demo là cảnh render của brand mẫu dựng thủ công (giấy be + mực + đất nung; A thẻ tiến độ phát hành video render → B poster của video này) — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Quan hệ với draw-svg-trace: đó là điểm danh bằng nét viền cấp phần tử (đường kẻ thuộc về phần tử), đây là
  tiếp sức đường kẻ cấp cảnh (đường kẻ thuộc về máy quay) — cùng một video có thể cùng tồn tại, nhưng ngữ nghĩa đường kẻ phải nhất quán:
  hoặc cùng là đường hình học cứng ink 8px, hoặc cùng cảm giác vẽ tay, trộn lẫn đọc thành hai bộ mỹ thuật
- Cả video ≤1 lần — đây là chuyển cảnh chữ ký chứ không phải chuyển cảnh thường, lần xuất hiện thứ hai là phép màu lộ tẩy
- Điểm bắt đầu bắt buộc là phần kéo dài tự nhiên của một bộ phận đồ hoạ có sẵn (thanh tiến độ chạy đầy, gạch chân vẽ xong),
  đường kẻ vô cớ đọc thành screensaver
- Âm thanh: đường kẻ lớn lên là một tiếng bút cọ kéo dài, khung khép là một tiếng gõ nhẹ (sound-design §4.5)

## Mã tham khảo
demos/transition/line-carry-transition/
(LineCarryTransition.tsx)
