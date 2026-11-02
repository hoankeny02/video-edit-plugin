---
name: impact-feedback
Mô tả: Hai kiểu phản hồi trúng đòn: hit-counter đếm combo (đứng frame + số sát thương + số combo nhảy) và anime-impact frame va đập kiểu anime (âm bản + đường tập trung + tán sắc)
Dùng cho: "Khoảnh khắc trúng" khi phần tử vào vị trí/va chạm: thêm cảm giác cấp game cho cú đập vào, cú đâm dừng; chọn kiểu theo bậc cường độ
Thời lượng: n/a (kỹ thuật cấp phần tử, ký sinh trên động tác vào vị trí; số frame mỗi kiểu chiếm xem bảng thông số)
Năng lượng: cao (xung kích tức thời)
---

## Ý đồ
Phần tử đập vào vị trí mà không có khoảnh khắc "đập trúng", việc vào vị trí đọc như PPT bay vào. Game juice
(lý thuyết screenshake của Vlambeer) và frame impact trong dàn dựng anime cho cùng một đáp án:
mấy frame lúc trúng đòn cắn chặt thời gian lại, xung lượng mới truyền đến tay người xem. Hai kiểu là một bậc thang cường độ:
B dùng đứng frame cục bộ chồng số sát thương và số combo nhảy, cắt danh sách tính năng thành một chuỗi combo,
cảm giác kể chuyện mạnh nhất; C là cú đấm nặng nhất: đâm dừng 3 frame lật âm bản nổ đường tập trung, cấp nhấn mạnh cao nhất,
phong cách hoá nhất.

## Chọn kiểu (hai kiểu)
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| B hit-counter đếm combo | Ba thẻ lần lượt đập vào, mỗi lần trúng = đứng frame 2f + số sát thương bay lên + số đếm ×N nhảy tăng dần; demo viết "sát thương" thành thời gian sản xuất mà mỗi tính năng của brand mẫu tiết kiệm được, bay đi rồi rơi vào chân thẻ | Đoạn đánh liên tiếp các điểm tính năng: "nhiều tính năng" kể bằng combo; ngôn ngữ game hoá đậm |
| C anime-impact frame va đập | 3f lúc crash-zoom đâm dừng toàn khung đảo màu âm bản + đường tập trung toả tia + tán sắc đỏ lục lam, đến frame thứ 4 thu hết | Cú đấm của điểm cao trào duy nhất trong video; cấp nhấn mạnh trần |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| B nhịp | Ba thẻ cách nhau 28f (thời gian animation 30/58/86), 10f trước khi trúng ease-in(quad) đập xuống; mỗi lần trúng đóng băng toàn cục 2f (nền xéo cuộn cũng đóng băng theo) | Khoảng cách đều mới có nhịp "combo" |
| B số sát thương | Đánh vào phần giữa dưới mặt thẻ, scale 1.45→1 + bay lên 150px ra khỏi mép thẻ, 4f sau mờ dần 12f; cỡ chữ từng đòn 88/104/124px, chữ nghiêng vàng + bóng đổ cứng | Mờ dần >16f thì nhão, che đòn kế tiếp; bắt đầu từ phía trên đỉnh thẻ sẽ đụng bộ đếm ở góc |
| B bộ đếm | xung đỉnh 1.3/1.45/1.6, rotate −2/−4/−6°, cỡ chữ 140/166/196px, hạ về theo `exp(−t/2.4)`; thanh nhiệt ba ô sáng từng ô | Tăng dần theo từng lần là điểm sống còn: ba lần to bằng nhau thì không đọc ra "càng đánh càng mạnh" |
| C đẩy gấp đâm dừng | Trước tiên 6f chuẩn bị kéo lùi về 0.985, rồi crash-zoom 6f ease-in(cubic) đẩy tới 2.25x (cao thẻ 454×2.25≈95% chiều cao khung, viền không bị khung cắt đôi), tâm thẻ hội tụ về chính giữa khung hình; frame bay làm motion blur lấy mẫu thời gian + bản sao nét ở giữa | Thông số đẩy gấp theo thẻ crash-zoom-punch |
| C frame xung kích | 3f từ lúc đâm dừng: `invert(1) grayscale(1) contrast(1.45)` + đường tập trung 34 nêm dày + 22 kim mảnh (mỗi frame đổi hình thái, đầu trong bị gradient xuyên tâm ăn mất để chừa tiêu điểm) + bản âm bản đỏ/lục lam chồng screen lệch ±8px; frame thứ 4 thu hết, trang ngoài thẻ tối đi một nhịp | 3f là điểm ngọt: từ 4f người xem bắt đầu "nhìn rõ" âm bản, phép màu lộ tẩy |
| C rung màn hình hồi phục | Từ frame thứ 4 suy giảm mũ 6px (τ≈2.2f), ~12f thì tắt hẳn | Biên độ phải vượt ngưỡng mắt thường (tiền lệ về khả năng cảm nhận) |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Đứng frame của kiểu B **phải toàn cục**: nền cuộn cũng phải đóng băng, nếu không không đọc ra "thời gian bị
  cắn chặt", chỉ giống thẻ đó bị tụt frame. Demo dùng frame remap thống nhất df điều khiển mọi lớp, đó là điểm sống còn;
  riêng các hiệu ứng "cần xảy ra cả lúc đóng băng" như loé trắng thì dùng frame thật f điều khiển
- Frame remap cùng gốc kỹ thuật với speed-ramp-freeze, cùng một cảnh quay đừng chồng hai thẻ:
  hai bộ remap đánh nhau, nhịp đọc thành lỗi
- Frame âm bản của kiểu C rất cướp cảnh trong video thẩm mỹ giấy mực: giới hạn một lần ở cao trào, và phải
  hạ cùng frame với âm thanh impact (foley theo sound-design), frame âm bản không tiếng đọc như loé hỏng
- Ngôn ngữ game hoá của kiểu B đậm (số sát thương/combo là meme game lộ liễu), tông sản phẩm
  nghiêm túc thì dùng thận trọng
- Sau nhiều lần đứng frame ở kiểu B, frame thật nhiều hơn thời gian animation đúng bằng số frame đóng băng tích luỹ, khi lập ngân sách cảnh quay
  quy đổi theo `frame trúng thật = frame trúng animation + số frame đã đóng băng` (demo HITS_REAL)

## Mã tham khảo
demos/effects/impact-feedback/
(AnimeImpact.tsx / HitCounter.tsx)
