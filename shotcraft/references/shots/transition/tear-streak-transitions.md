---
name: tear-streak-transitions
Mô tả: Chuyển cảnh xé rách — glitch-displace xé nhiễu (16 dải ngang lệch vị trí rung rồi cắt cứng giữa chừng), xé cấp dải mang ngữ nghĩa lỗi số
Dùng cho: Đổi trang năng lượng cao: ngữ nghĩa lỗi số/đứt gãy; xé cấp dải mà tính toàn vẹn của trang không vỡ, năng lượng kéo đầy
Thời lượng: trạng thái trước ≥40f + xé 16–24f + kết ≥40f, khoảng 4.5s (135f)
Năng lượng: cao
Nhãn: effects
---

## Ý đồ
Thẻ này lo **xé cấp dải** — trang bị cắt thành các dải ngang chuyển động tốc độ cao, nhưng nội dung từng dải vẫn nguyên vẹn.
Đây là ranh giới thẩm mỹ do nhiều lần phán quyết vạch ra: bộ ba chuyển cảnh kiểu mảnh vụn bị loại hết (doom-melt dải dọc rơi,
pixel-dissolve ô vuông lật đen, facade-block gạch bay lật đều bị loại), kiểu dải thì qua. Mảnh vụn đọc thành "trang bị phá hỏng", dải đọc thành "trang đang chuyển động
tốc độ cao" — tính toàn vẹn không vỡ mà năng lượng kéo đầy. Xé ngang: dải lệch trái phải rung +
bóng đôi hai màu (bản kiềm chế của RGB split: hai bản bóng đơn sắc của cùng nội dung trang, chỉ dùng hai màu nhấn của khung hình, lệch ±12px).
Hợp với ngữ nghĩa lỗi hệ thống/nhảy tức thì — demo dùng nó làm bước nhảy trạng thái "bảng điều khiển phát hành từ Rolling out 99% nhảy sang is live".

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A glitch-displace | 16 dải ngang không đều cao (lớp ngoài cắt + lớp trong cả trang translateY căn vị trí), mỗi dải translateX do hàm hash h(i*31+f*7) của thư viện điều khiển rung ±70px, chồng bóng đôi hai màu + vạch quét sáng; 54f đang rung toàn biên độ thì cắt cứng sang trang B, rung tiếp 6f đến 60f về vị trí | Ngữ nghĩa lỗi/đứt gãy; nhảy trạng thái (lên sóng, đổi phiên bản); đổi trang bạo lực trước cao trào |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Biên độ rung | ±70px, phân năng lượng theo từng dải (khoảng hai phần mười đứng yên / ba phần mười toàn biên độ / còn lại rung nhẹ), dịch chuyển qua luỹ thừa 0.6 đẩy về hai đầu; lớp dưới lót cả trang chống lộ khe đáy | Khung đỉnh dải lệch vị trí phải thấy rõ bằng mắt thường — cấp ±12px đọc không ra xé; tất cả cùng biên độ rung lung tung giống sóng nước |
| Đường bao | 44–47f out-cubic xung lên → bình nguyên → 54–60f tiêu tan tuyến tính | Tiền lệ va đập: lan ra out-cubic, tiêu tan tuyến tính |
| Bóng đôi | Bóng đôi hai màu ±12px (bản sao đơn sắc màu nhấn của nội dung trang, chồng screen, lệch vị trí cùng dải, chỉ cho dải lệch lớn) | Không có bóng đôi chỉ là rung chứ không phải glitch; bóng chỉ vẽ nội dung không vẽ nền, trên nền tối mới không bị xám |
| Mép cắt / vạch quét | Dải lệch >25px có vạch sáng 1.5px ở mép trên, chuyển sắc tối 3px ở mép dưới; mỗi khung 2 vạch quét sáng toàn bề rộng cao ngẫu nhiên | Mỗi dải đều vẽ mép sáng sẽ đọc thành giấy kẻ ô ngang — chỉ cho dải bị xé nặng |
| Che điểm cắt | 54f phơi sáng 1.28 / 55f 1.12 + phóng xung kích toàn màn 1.6% thu lại 6f; 30–31f hai dải mảnh ±12px báo trước | Báo trước là chuẩn bị: người xem trước hết "cảm thấy không ổn" rồi mới xé |
| Gỡ mặt nạ | Từ 60f dải, bóng đôi, vạch quét, filter đều gỡ có điều kiện trả thẳng B trần | opacity 0 không tính là gỡ; filter còn sót phá đứng yên thật |
| Kết thúc | 75f (dư chấn 40f: ô vùng sóng xanh lục, bộ đếm, chỉ số trồi lên + hold 35f) | R1; dư chấn chỉ ở lớp nội dung trang, không còn phần tử xé rách |

## Lỗi đã gặp
- demo được chỉnh trên trang bảng điều khiển nền tối vẽ bằng thủ tục (midnight look) — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật; trang nền sáng thì bóng đôi đổi sang multiply mới thấy được
- **Dải không vỡ thành mảnh** — các thủ pháp cùng loại về sau đều làm dải: từng dải ngang đều nguyên vẹn,
  tuyệt đối không nứt thành ô vuông/gạch/vật rơi độc lập (tiền lệ ba lần bị loại, xem Ý đồ)
- Chuyển cảnh năng lượng cao, cùng video với họ whip-pan/crash chú ý ngân sách năng lượng —
  chuyển cảnh năng lượng cao chen cùng nhau thì pha loãng lẫn nhau
- Cắt cứng giấu trong rung toàn biên độ (54f cắt, 60f về vị trí) — điểm cắt lộ ra trên khung tĩnh
  thì mất sự che chở của glitch
- Trang dải phải tự mang nền không trong suốt (gradient + lưới chấm), vignette và hạt chỉ vẽ một lần ở lớp trên cùng —
  dải trong suốt sẽ chồng bóng với cả trang lớp dưới, vignette lệch theo dải sẽ lộ tẩy

## Mã tham khảo
demos/transition/tear-streak-transitions/
(GlitchDisplace.tsx)
