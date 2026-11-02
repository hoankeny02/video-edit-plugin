---
name: beat-cut-moves
Mô tả: Cắt cứng làm nhạc cụ nhịp — chớp liên tục đóng băng: ba lần chớp trắng, mỗi lần cắt cứng sang một vùng cắt của cùng một khung hình (toàn cảnh→thẻ→cận cảnh), dư âm màn trập lắng xuống rồi dừng ở cận cảnh để kết
Dùng cho: Đoạn nổi bật biến chính việc "cắt" thành tiếng trống; nghi thức kiểu chụp liên tiếp trao giải, trao vương miện cho thông tin then chốt
Thời lượng: cả đoạn 140f ≈4.7s (tư liệu sống 30f + ba lần chớp + hold 70f)
Năng lượng: cao
Nhãn: transition
---

## Ý đồ
Từ vựng nhịp điệu trong thư viện xưa nay chỉ lo tốc độ "bên trong một chuyển động" (speed-ramp-freeze là đóng băng
rồi rã đông trong cùng một take) và "sau khi hạ xuống dừng bao lâu" (tiền lệ thở họ R), chưa có từ nào lo **điểm cắt giữa nhiều cảnh
sắp xếp thế nào**. Thẻ này lấp khoảng đó: cắt cứng không làm bất kỳ chuyển tiếp nào, khoảng cách giữa các điểm cắt tự nó chính là bản nhạc —
ba lần chớp trắng, khoảng cách siết dần (22f→18f), đọc thành chụp liên tiếp màn trập (A). Không xung đột
với họ R: R lo dừng sau khi hạ xuống, thẻ này lo bố trí điểm cắt, chuỗi cắt kết thúc phải nối đủ hold để
trả lại hơi thở. Chú ý đây là ngoại lệ cố ý — tiền lệ ưa thích nhịp là một chiều "làm chậm", chuỗi
cắt cứng càng cắt mạnh thì hold sau khi cắt xong càng phải dài hơn bình thường.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A paparazzi-flash chớp liên tục đóng băng | Ba lần chớp trắng mỗi lần cắt cứng sang cùng tư liệu nhưng vùng cắt khác (toàn cảnh→cận cảnh thẻ→cận cảnh «Take 1»), trước chớp khung lấy nét khóa vào vùng cắt tiếp theo, dư âm màn trập lắng xuống, lần chớp thứ ba dừng ở cận cảnh để kết (demo: thẻ huy chương «Shot of the Year» của brand mẫu, nền là logo / wordmark brand mẫu lát đều) | Nghi thức khoảnh khắc nổi bật: chụp liên tiếp trao giải, trao vương miện cho con số / câu then chốt |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Điểm cắt ba lần chớp | 30/52/70 (khoảng cách 22f→18f siết dần), 30f trước chớp đẩy chậm "tư liệu sống" (đèn flash nhỏ của máy ảnh khác trên nền) làm nền cho đóng băng sau chớp | trước chớp bắt buộc phải sống, ba lần chớp cả video toàn tư liệu chết thì không đọc ra "đóng băng" |
| Lớp chớp trắng | mỗi lần chớp opacity 0.95→0 chạy 4f suy giảm ease-out; frame chớp ±2px hash seed rung toàn màn | bắt đầu từ 0.95 mới có điểm nổ của đèn flash; suy giảm >6f thành chuyển cảnh ánh sáng mềm, mất cảm giác màn trập |
| Dư âm màn trập | góc nhìn vừa cắt vào scale 1.03→1 chạy 6f ease-out rơi về + −16px lắng xuống về 0 | dư âm là "bị chụp đến rung một cái"; bỏ đi thì ba lần chớp đọc thành lật slide |
| Ba vùng cắt | cùng một khung hình đổi tiêu điểm CSS zoom: 1.0 toàn cảnh / 1.6 thẻ / 2.8 cận cảnh («Take 1») | áp sát từng tầng có hướng tự sự; xáo thứ tự (cận cảnh→toàn cảnh→cận cảnh) đọc thành cắt sai; mép vùng cắt đừng cắt vào nửa dòng chữ |
| Chuẩn bị lấy nét | 8f trước lần chớp tiếp theo khung lấy nét từ 1.3 lần thu vào phạm vi vùng cắt tiếp theo (chiếu theo tọa độ màn hình), 3f trước chớp chuyển sang màu champagne khóa | đây là "nhịp chuẩn bị chụp": khán giả biết trước tấm tiếp theo chụp ở đâu, chớp sáng mới giống màn trập bị bấm xuống |
| Kết thúc | sau lần chớp thứ ba cận cảnh hold 70f, chỉ có đẩy gần cực chậm 1→1.015 + HUD «SAVED» mờ vào | ba lần chớp là đòn nặng, hold phải cho gấp đôi bình thường trở lên; đóng băng là ảnh chụp, không thêm chuyển động trong hình |

## Lỗi đã gặp
- **Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến,
  lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật**
- Thủ pháp **phụ thuộc mạnh vào âm thanh**: điểm cắt phải chốt vào nhịp track nhạc, mỗi lần chớp một tiếng tách màn trập,
  bản không tiếng chỉ còn hình nhảy loạn; chốt frame đi theo sound-design.md §4.5 tương đối so với điểm bắt đầu shot, không chốt frame tuyệt đối
- Ba vùng cắt phải là "áp sát từng tầng của cùng một khung hình" chứ không phải ba khung hình không liên quan — khán giả phải luôn nhận ra đây là ai
  trong chuỗi chớp; tư liệu xuyên sản phẩm/xuyên cảnh đừng dùng kiểu này
- Chuỗi cắt cả video ≤1 lần (nguyên tắc tiết chế P4): đây là cú vang nhất cả video, xuất hiện lần hai thì
  lần đầu coi như đánh phí
- Tiền lệ ưa thích nhịp là một chiều "làm chậm", thẻ này là ngoại lệ cố ý — hold sau khi cắt xong (70f)
  là ngưỡng sàn không phải gợi ý, thà dư đừng thiếu
- Cắt cứng thật = frame rơi vào khoảng thì render góc nhìn tương ứng, không có bất kỳ frame chuyển tiếp nào; lỡ tay thêm 2f cross-fade
  thì không còn là cắt cứng, cảm giác nhịp lập tức nhòe

## Mã tham khảo
demos/rhythm/beat-cut-moves/
(PaparazziFlash.tsx)
