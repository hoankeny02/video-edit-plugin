---
name: card-stack
Mô tả: Một bộ thẻ mẫu (demo 9 thẻ) lần lượt spring nảy lên từ dưới màn hình, càng rơi càng nhanh chồng thành một chồng, khi tất cả vào vị trí thì cả chồng xoè thành hình quạt một lần — mỗi thẻ xoay 6.5° theo số thứ tự, dịch ngang 138px, cuối cùng thẻ chính giữa được rút ra
Dùng cho: Đoạn sản phẩm cần giới thiệu "chúng tôi có một bộ"; cảnh quay dựng thư viện thẻ/mẫu/danh sách phương án, cũng làm được một nhịp lấy đà trước logo
Thời lượng: khoảng 5.0s (150f@30fps)
Năng lượng: khá cao (vào cảnh là chuỗi bùng nổ nhỏ liên tục, đoạn xoè thu về một động tác tổng thể mượt)
---

## Ý đồ
Một chồng thẻ trước hết gộp thành một vật, rồi xoè ra thành một nhóm vật — thứ tự rất quan trọng: cho "tổng thể" trước rồi mới đến "cá thể".
Cái người xem nhớ ở lần nhìn đầu là một chồng có trọng lượng (cảm giác số lượng), lần nhìn thứ hai mới thấy từng thẻ khác nhau (tính đa dạng).
Động tác xoè để đến cuối cùng làm một lần, nhằm không đánh nhau với nhịp vào cảnh.

## Cốt lõi chuyển động
(Phiên bản demo: ra mắt thư viện mẫu sứ trắng — thư viện công thức cảnh quay của brand mẫu, 9 thẻ 320×440 cảnh quay / thẻ mẫu, toạ độ gốc 1920×1080)
- Hai tầng chuyển động tách rời rồi chồng lên: vào cảnh (lò xo riêng của mỗi thẻ) và hình quạt (một tiến trình xoè chung cho tất cả),
  transform cuối cùng là tổng hợp các thành phần mỗi tầng tính riêng trong `translate3d(tx, y, tz) rotate(rot)`
- Vào cảnh: khung bắt đầu nhảy `2 + stagger(i, 9, 40, EASE.out)` — ánh xạ EASE.out làm khoảng cách lúc đầu lớn sau nhỏ (bụp — bụp — bụp-bụp bụp, càng lúc càng nhanh);
  mỗi thẻ `springAt(f, start, {damping:13, stiffness:150})`, `y` nâng từ 820px về 0 (điểm đầu nằm ngoài khung), ≈20f là ngồi vào chỗ;
  khi bay mang góc nghiêng ±9° luân phiên và hội tụ dần khi hạ cánh, theo vận tốc dọc thêm motion blur (≤10px)
- Trọng lượng: mỗi thẻ hạ xuống (khoảng 6f sau khi nhảy thì vượt điểm cuối) làm cả chồng bị ép xuống 5px (đường bao sin 9f);
  khi thành chồng có lệch xác định ±3.2° / ±11px,
  như một chồng xếp tay chưa thật đều; trước khi xoè 62–72f cả chồng siết lại 2% (chuẩn bị)
- Hình quạt: `springAt(f, 68, {damping:20, stiffness:95})` là đồng hồ xoè duy nhất (kèm một lần vọt nhẹ = quán tính khi cổ tay vẩy ra),
  trạng thái cuối `k = i-4`, `rot = k*6.5°`, `tx = k*138px`; `transform-origin: 50% 130%` đặt trục xoay ra ngoài mép dưới thẻ —
  cán quạt nằm trong tay, thẻ xoay mở ra quanh cổ tay
- Thứ tự chồng lấn = số thứ tự (`zIndex = i`, trái đè phải, như một ván bài xoè trong tay), suốt cảnh không đổi — khi thành chồng thẻ trên cùng là thẻ cuối,
  lúc xoè không có chuyện thẻ trên cùng nhảy đổi
- Camera: đoạn thành chồng 1→1.06 đẩy gần rất chậm để cho "một chồng" có trọng lượng, cùng đoạn xoè (64→106f) kéo xa tới 0.88 để quạt vào khung đủ;
  bóng tiếp đất theo quạt mở rộng từ 220 ra 760
- Kết: thẻ giữa (bìa xanh cobalt đặc: logo brand mẫu bản trắng đảo màu + "Launch" , tên thẻ Launch film) rút ra 72px dọc theo trục của nó (overshoot) + viền cobalt 3px + một lần quét sáng (Q4),
  tiêu đề "Start from a shot recipe." (88px) từng chữ trồi lên, phụ đề theo sau, hold 28f

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Số thẻ | N=9 (số lẻ, thẻ giữa chiếm vị trí chính giữa) | 9 thẻ × 6.5° = góc mở 52° là giới hạn dễ chịu; >11 thẻ phải hạ mỗi thẻ xuống 4–5°, nếu không thẻ hai đầu bay ra khỏi khung |
| stagger vào cảnh | khoảng 40f, phân bố EASE.out | Càng lúc càng nhanh là cảm giác "một chuỗi"; phân bố cấp số cộng đọc là điểm danh từng thẻ, <20f đọc là cả đám cùng trồi lên |
| Hành trình vào cảnh | y 820→0, spring damping 13 | Điểm đầu phải nằm ngoài khung; damping <10 nảy lại hai lần trở lên, khi thành nhóm rung nhiễu lẫn nhau |
| Ép khi hạ xuống | 5px, sin 9f | Đây là nguồn của "có trọng lượng"; >10px cả chồng như tấm nệm lò xo |
| Lò xo xoè | damping 20 / stiffness 95 | Một lần vọt nhẹ như cổ tay vẩy ra; damping >26 không vọt, đọc là xoè máy móc, <16 quạt đung đưa qua lại |
| Góc quạt | `k*6.5°`, dịch ngang `k*138px` | Góc và độ dịch phải chỉnh cùng tỉ lệ: chỉ tăng góc không tăng dịch thì các thẻ xuyên vào nhau |
| Chiều sâu | `tz = i*2`, perspective 1800px | Chỉ gợi ý chồng lấn; chiều sâu chủ yếu dựa vào thứ tự chồng + hai lớp bóng mềm |
| Trục xoay | `transform-origin: 50% 130%` | 130% quyết định "cán quạt" cách thẻ bao xa; đổi thành 50% 50% lập tức thoái hoá thành toả ra kiểu chong chóng |
| Rút thẻ | 72px overshoot + viền + quét sáng | Chỉ làm cho thẻ giữa một lần; lượng rút <40px không thấy "được chọn", >120px thẻ và tiêu đề đánh nhau |

## Lỗi đã gặp
- Hai cửa sổ thời gian vừa vặn nối đuôi nhau: thẻ cuối nhảy ở 42f, ≈62f hạ xuống, 62f chuẩn bị, 68f xoè.
  Thêm thẻ hoặc tăng stagger sẽ làm vào cảnh lấn sang đoạn xoè, sinh ra cảnh đục "còn đang bay đã bắt đầu xoay" — thêm thẻ phải
  dời đồng bộ điểm bắt đầu chuẩn bị và xoè ra sau
- Khi số thẻ chẵn thì `k` lấy giá trị nửa nguyên (±0.5, ±1.5…), không có thẻ giữa, cú "rút nhân vật chính" ở cuối sẽ lệch về một bên;
  demo dùng 9 thẻ. Nếu đổi sang zIndex kiểu "giữa đè hai bên", lưu ý lúc chuyển từ chồng sang quạt thẻ trên cùng sẽ nhảy đổi
- Thẻ 320×440 căn giữa bằng `left = CX-CW/2, top = CY-CH/2`, vị trí cán quạt đổi theo CH; đổi kích thước phải kiểm tra đồng bộ
  thẻ hai đầu có ra khỏi lề an toàn hay không (khi camera 0.88, góc thẻ ngoài cùng cách mép khung khoảng 100px)
- Mặt thẻ là bìa mẫu tự dựng giữ chỗ (ảnh bìa sinh tự động + tiêu đề + metadata mono), khi triển khai nên thay bằng lát cắt trang thật;
  bìa chỉ dùng tông nhạt của ba màu cobalt / xanh ngọc / mực, chỉ thẻ giữa dùng cobalt đặc — tư liệu thật cũng nên chừa một thẻ làm "nhân vật chính"
- Cùng đoạn xoè (64→106f) camera kéo xa tới 0.88, bảo đảm thẻ hai đầu không ra khỏi khung; muốn nối sang cảnh sau thì cắt sau khi rút thẻ yên vị (≈120f), đừng để quạt đứng suông quá lâu

## Mã tham khảo
demos/ui-entrance/card-stack/
(CardStack.tsx)
