---
name: orbit-ring-title-open
Mô tả: Trên nền tối màu than chì, tám thẻ nội dung tối 16:9 chia đều 45° trên elip 720×380 quay đều (thân thẻ không bao giờ nghiêng, chiều sâu chỉ do sin θ cho ±12% scale, thứ tự z và ép tối/mất nét ở xa), trong lúc vòng mở rộng nội dung thẻ đóng băng ở frame đầu, sau f24 cả tám thẻ cùng bắt đầu phát; tiêu đề hai cấp ở giữa từng chữ hết nhòe rồi hạ xuống đặt vị trí, khoảnh khắc từ khóa vào chỗ thì khối highlight huỳnh quang quét từ trái phủ kín, chữ nơi quét qua đảo trắng thành mực, dòng phụ mono nổi lên sau đó; tùy chọn đoạn cuối cả hàng mất nét mờ đi, vòng tiếp tục quay trao nhịp cho cảnh sau
Dùng cho: Cảnh mở đầu đầu tiên = «sản phẩm này có cả một bộ»; mặt tiền của thư viện tài nguyên/thư viện mẫu/ma trận tính năng/tuyển tập case; cần dùng hình ảnh sản phẩm chuyển động thật để nâng một lời tuyên bố, thay vì bày ảnh chụp thành lưới chín ô tĩnh
Thời lượng: 150f (5s@30fps; khối highlight chốt ở f64 rồi 2.9s tuần hoàn ổn định + đẩy gần cực chậm; bật HANDOFF_EXIT thì từ f118 thoát cảnh trao nhịp)
Năng lượng: trung bình (chuyển động liên tục duy nhất là quay đều, cả video chỉ có cú quét khối highlight là một lần xung kích)
Nhãn: ui-entrance
---

## Ý đồ
Mở đầu muốn nói "chúng tôi có cả một bộ", cách làm phổ biến nhất là xếp ảnh chụp thành lưới — nhưng lưới là tĩnh, khán giả
đọc ra "một đống hình", không phải "một bộ sản phẩm biết chuyển động". Thẻ này đổi cách trưng bày thành **vòng tuần hành**: tám thẻ chạy trên
elip quay đều, luôn có thẻ đang vào khung, có thẻ đang ra khung, hình ảnh tự mang gợi ý "còn nhiều nữa", mà tiêu đề vẫn vững vàng
đóng đinh ngay chính giữa không bị ảnh hưởng.

Đánh đổi then chốt là **nội dung thẻ phải thật sự đang phát**. Ảnh chụp tĩnh lên vòng, khán giả chỉ nhận ra "ảnh carousel"; trong thẻ chạy
chuyển động thật thì cùng vòng ấy lập tức thành "sản phẩm đang làm việc". Nhưng tám thẻ cùng phát sẽ có tám chuyển động giành cảnh, cái nào cũng không đọc nổi
— nên giai đoạn vào cảnh **nội dung thẻ đóng băng ở frame đầu**, đợi vòng mở rộng, tiêu đề khởi động xong mới đồng loạt phát. Thứ tự chú ý của
khán giả vì vậy là: trước hết nhận ra đây là một vòng hình sản phẩm → đọc tiêu đề → rồi mới để ý trong thẻ đều đang chuyển động.

## Cốt lõi chuyển động
- **Định vị trên vòng**: `θ = -π/2 + i·2π/8 + t·0.3`, `x = 960 + cos θ·RX·ringScale`,
  `y = 540 + sin θ·RY·ringScale`. Elip RY/RX ≈ 0.53 đọc thành "vòng nhìn từ trên xuống"; hình tròn đúng sẽ đọc thành bàn xoay.
  Quỹ đạo elip tự nó vẽ thành một vòng đường mảnh màu nhấn độ trong suốt 16%, vào cảnh 0–30f dùng pathLength vẽ ra
- **Thân thẻ không bao giờ nghiêng**: thẻ chỉ theo θ đổi vị trí, transform của bản thân chỉ có scale, không có bất kỳ xoay nào.
  Chiều sâu hoàn toàn giao cho `depth = sin θ` (+1 = phía dưới khung, gần; −1 = phía trên, xa):
  `scale = 1 + 0.12·depth`, `zIndex = 10 + round(depth·5)`; ở xa (depth<0) chồng thêm
  `blur(1.6·|depth|px)` + lớp ép tối (độ sâu trường ảnh + phối cảnh không khí), ở gần có chút đèn đỉnh. Scale, thứ tự z,
  sáng tối phải do cùng một depth điều khiển, nếu không sẽ xuất hiện "thẻ ở xa đè lên thẻ ở gần"
- **Vào cảnh của vòng**: f0–24 `ringScale 0.62→1` (expo-out, 1/3 thời gian đầu đi hết tám phần mười) mở rộng từ tâm;
  đồng thời từng thẻ mờ vào, thẻ thứ i từ frame `2+1.5i` mờ vào 11f và lớn 0.9→1. Mở rộng và mờ vào chồng lên nhau,
  đọc thành "vòng mọc ra" chứ không phải "từng tấm thẻ dán lên"
- **Đóng băng frame đầu rồi mới phát**: nội dung thẻ bọc trong `<Freeze frame={max(0, frame - 24)}>`. Trước f24
  tám thẻ đều dừng ở frame 0 của chính mình, từ f24 cùng đi vào trục thời gian bình thường
- **Tách tọa độ trong thẻ**: nội dung thẻ vẽ theo 960×540, lớp ngoài dùng `scale((CW·s)/960)` thu về bề rộng thẻ +
  `transform-origin: top left`. Component nội dung không cần biết mình bị thu nhỏ, khi triển khai đổi sang ảnh chụp thật hoặc
  component thẻ cảnh quay khác trong thư viện thì không phải sửa một dòng. Thẻ kiểu vẽ nét dùng `pathLength={1}` làm dash, độ dài đường không ảnh hưởng frame đầu
- **Tiêu đề hai cấp blur-slide từng chữ**: dòng trên 64px xám cấp hai (bắt đầu f10, so le 1f, mỗi chữ 27f), dòng
  dưới chữ lớn nhân vật chính 156px (bắt đầu f18, so le 2f, mỗi chữ 32f — nặng hơn chậm hơn). Mỗi chữ hai kênh cùng bắt đầu khác điểm kết:
  hết nhòe chạy đủ thời lượng một chữ (`blur (1-p)·fontSize/6`), hạ xuống chỉ chiếm 1/3 đầu (`translateY (1-p)·fontSize·0.22`),
  easing quint-out. Dịch chuyển dừng trước, mờ dừng sau, chữ mới có cảm giác "đặt xuống rồi tiếp tục lấy nét"
- **Khối highlight quét + đảo trắng**: `spring(frame-50, damping 20, stiffness 190)` điều khiển `scaleX`
  (chặn trên 1.03), `transform-origin: left center`, khối rộng hơn chữ mỗi bên 0.14em lót dưới chân chữ.
  Chữ vẽ hai lớp: lớp chữ trắng cắt bỏ phần bên trái mép đầu khối, lớp chữ mực (onAccent) cắt bỏ phần bên phải mép đầu, vị trí mép đầu quy đổi
  `(m·(W+0.28em) − 0.14em)/W` sang hộp chữ — quét qua là đảo trắng, đọc thành "bị bút dạ quang gạch qua"
- **Scrim tiêu đề**: trên lớp thẻ, dưới lớp chữ lót một mảng scrim xuyên tâm tối, thẻ ở gần đi qua sau tiêu đề thì bị ép tối
- **hold**: f40–150 cả khung hình smooth đẩy gần 2.5%, vòng tiếp tục quay đều
- **Thoát cảnh (tùy chọn, HANDOFF_EXIT)**: từ f118 10f cả hàng `opacity 1→0` + `blur 0→6.5px`,
  sau đó chỉ còn vòng đang quay — trong video thành phẩm khi nối crash-zoom / xuyên cảnh nền sáng cắt thẳng thì bật; demo cảnh đơn dừng ở poster hoàn chỉnh

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Bán kính elip | RX=720 / RY=380 (thẻ 400×225) | RY/RX≈0.53 là điểm ngọt của "vòng nhìn từ trên"; tỷ lệ →1 đọc thành bàn xoay tròn, →0.3 thẻ sẽ chen thành một dải ở mép trên dưới |
| Số thẻ | 8 (khoảng cách góc phương vị 45°) | 8 thẻ ở bán kính này xoay góc nào cũng không che nhau; ≥10 thẻ phải đồng thời tăng RX/RY, nếu không thẻ gần đè mép |
| Tốc độ quay | 0.3 rad/s (5s quay khoảng 86°) | **đừng vì "trông chậm" mà chỉnh nhanh**: >0.5 rad/s thẻ quét qua mép khung sẽ có cảm giác nhấp nháy, và át chủ |
| Vào cảnh của vòng | f0–24, scale .62→1, expo-out | <15f giống popup; >30f lúc tiêu đề khởi động vòng vẫn đang lớn, hai việc đè nhau |
| Thẻ mờ vào từng cái | thẻ thứ i từ frame `2+1.5i` 11f | bước 1.5f vừa đủ đọc ra "lần lượt"; >3f thẻ cuối sẽ đến muộn hơn tiêu đề |
| Frame bắt đầu phát | PLAY_START=24f | phải ≥ frame kết thúc mở rộng của vòng; sớm hơn sẽ khiến tám chuyển động cùng giành cảnh trong giai đoạn vào cảnh |
| Chiều sâu | scale ±12%, ở xa mất nét ≤1.6px + ép tối | scale >15% thẻ phía trên thu thành icon, vòng đọc thành "đường hầm phối cảnh"; mất nét >3px thẻ ở xa đọc thành bẩn |
| Tiêu đề | dòng trên 64px/500 xám + dòng dưới 156px/600 trắng | vòng luôn chuyển động, dòng nhân vật chính phải đủ lớn đủ nặng mới đè được; hai dòng cùng cỡ chữ sẽ mất phân cấp |
| Nhịp từng chữ | dòng trên so le 1f/mỗi chữ 27f; dòng dưới so le 2f/mỗi chữ 32f | so le 1–2f là cảm giác "cả khối hết nhòe"; ≥3f sẽ đọc thành máy đánh chữ từng chữ |
| Khối highlight | từ f50, spring damping 20, vàng lục huỳnh quang #c6f432 | damping <14 sẽ nảy ra mép khối màu; trong nền tối nó là khối màu bão hòa cao duy nhất, đừng cho chỗ thứ hai |
| Dòng phụ | logo brand mẫu + wordmark chữ thường 30px + mono 26px «SHOT RECIPE CARDS» (giãn chữ 0.2em), từ f60 nổi lên 16f | mono giãn chữ rộng là cách đọc của "mã sản phẩm"; cùng font với tiêu đề sẽ đọc thành dòng tiêu đề thứ hai; đừng viết các con số như số lượng thẻ vì sẽ lỗi thời |
| Thoát cảnh (tùy chọn) | f118–128, blur 0→6.5px | cả hàng mất nét đồng nhất; **thoát từng chữ sẽ đọc thành vào cảnh lần hai** |

## Lỗi đã gặp
- **Thẻ không được nghiêng theo θ**. Thêm `rotate(θ)` cho thẻ thì vòng lập tức từ "trưng bày" thành "tàu lượn siêu tốc", hơn nữa chữ
  trong thẻ sẽ nghiêng, khả năng đọc về thẳng không. Thẻ chỉ đổi vị trí, không đổi góc
- Nội dung thẻ ở frame đầu phải tự mang khung xương tĩnh (màu nền/viền/nhãn/vệt nền tối). Giai đoạn đóng băng hiển thị chính là frame 0,
  nếu chuyển động của thẻ là "vẽ từ không ra" thì 24f vào cảnh đó là tám thẻ trống. Trong demo mỗi thẻ giữ chỗ đều bổ sung
  sparkline nền tối / nét phác nhạt / dấu nhắc thường trực, chính là để frame đầu không trống
- `zIndex` phải theo depth. Chỉ làm scale mà không sắp thứ tự z thì thứ tự DOM sẽ khiến thẻ phía sau đè thẻ phía trước,
  cảm giác khối gần to xa nhỏ bị vô hiệu tại chỗ
- Khối màu highlight và chữ là một cặp lớp: khối `zIndex:0` + chữ `position:relative; zIndex:1`. Thiếu
  relative trên chữ thì khối màu sẽ đè lên chữ (trong stacking context phần tử static xếp sau phần tử positioned)
- Tiêu đề `white-space: nowrap` là tiền đề của khối highlight — khối mở rộng ra trái phải 0.14em và cắt đảo trắng đều giả định cụm từ được highlight
  nằm trong cùng một hộp dòng. Xuống dòng thì khối màu sẽ đứt thành hai đoạn qua các dòng. Đổi số chữ của từ highlight thì phải đồng thời đổi W trong phép quy đổi mép đầu
- Vòng là lớp nền nhưng nó luôn chuyển động, nên **đừng chồng thêm thứ thứ hai chuyển động lên vòng** (hạt, quét sáng, gradient
  thở). Đã có một chuyển động liên tục hiện diện, cái thứ hai sẽ khiến hình ảnh không đọc ra chính phụ
- Phân công với `carousel-3d`: thẻ kia là 3D thật (`rotateY + translateZ` + backface-hidden),
  thẻ sẽ xoay ra mặt sau của vòng, hợp với trưng bày thuần túy loop liền mạch; thẻ này là chiều sâu giả elip 2D, thẻ luôn quay mặt chính diện về khán giả,
  hợp với intro "vòng đỡ nền + tiêu đề tiền cảnh". Cần thẻ lật mặt thì dùng cái trước, cần tiêu đề đè được thì dùng cái sau
- Tám thẻ của demo là giữ chỗ DOM thông dụng nguyên bản (thẻ sản phẩm tối + màu nhấn huỳnh quang duy nhất, bóng đổ/sáng tối của khung thẻ thay đổi theo chiều sâu), không chứa bất kỳ ảnh chụp sản phẩm nào;
  khi triển khai thay nguyên khối bằng component thẻ cảnh quay của bạn hoặc ảnh chụp trang thật là được, cú pháp của vòng không phải sửa một dòng

## Mã tham khảo
demos/opening/orbit-ring-title-open/
(OrbitRingTitleOpen.tsx)
