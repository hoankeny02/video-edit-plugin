---
name: scanline-annotate-focus
Mô tả: Một đường quét đều đều từ trên xuống lướt qua trang đã có sẵn, vượt qua mép dưới của khối nào thì khối đó được khung ngắm bốn góc thu lại từ vị trí nở ngoài bằng spring để căn chuẩn (vượt đích một lần), rồi dán một nhãn máy gõ từng ký tự, hàng trạng thái trên cùng đồng bộ đếm 00/06→06/06
Dùng cho: Cảnh quay phân tích "AI đang đọc trang/thương hiệu của bạn"; giới thiệu bóc tách design system/quy chuẩn thương hiệu; đoạn tự giải thích năng lực sản phẩm
Thời lượng: khoảng 5s (150f@30fps)
Năng lượng: trung bình (cơ học lạnh lùng, nhịp do đường quét tốc độ đều đẩy đi, chú thích là điểm nhịp)
---

## Ý đồ
Biến việc trừu tượng là "phân tích" thành chuỗi nhân quả nhìn thấy được: đường quét đi tới đâu thì khối đó bị khoanh,
bị đặt tên. Người xem đọc "tầm nhìn của máy", nên đường quét phải đều tốc độ, chú thích phải nghiêm ngặt chậm hơn
lúc đường quét đi qua: **quét tới rồi mới bật khung**, thứ tự mà loạn là thành animation dàn dựng sẵn.

## Cốt lõi chuyển động
- Hai bộ màu phân công nghiêm ngặt: **màu thương hiệu** (demo là đất nung `#C4552D`) chỉ ở trong nội dung trang, **màu máy** (xanh cobalt `#2B4FD8`)
  chỉ dành cho đường quét / nhãn góc / nhãn / hàng trạng thái, để người xem liếc là phân biệt được "bản thân trang" và "tầm nhìn của máy"
- Trang (demo là website của brand mẫu: logo + chữ tên brand mẫu, H1, bìa mẫu, CTA, bảng màu) đặt trong cửa sổ trình duyệt 1560×840 (hai lớp bóng đổ mềm), hàng trạng thái ở phía trên ngoài cửa sổ; cả đoạn đẩy máy rất chậm 1.000→1.035
- Đường quét 6→80f **tốc độ đều nghiêm ngặt** đi trong cửa sổ y −20→860: lõi sáng 3px + phía sau 140px nhuộm xanh nhạt mờ dần và dư quang chấm ma trận 18px;
  hai bên khung cửa sổ mỗi bên một con trỏ tam giác trượt theo đường, bên trái đọc ra `Y 0412` hiện tại
- Frame kích hoạt tính ngược từ bbox: `ft = frameAtY(y + h)` (frame mà đường quét vượt qua **mép dưới** của bbox), sắp theo mép dưới rồi kẹp
  khoảng cách tối thiểu 4f; demo đo thực tế LOGO 19f · NAV 23f · H1 48f · CTA 68f · HERO 72f · PALETTE 77f
- Khung ngắm: bốn góc L (nét đầu tròn 3.5px) từ vị trí nở ngoài 76px theo `spring(damping 15, stiffness 210)` thu về bbox
  (vượt đích nhìn thấy một lần, thu vào hơi quá bbox rồi quay lại); dài cánh 40→26px chậm 3f thu một bậc (theo sau); `ft+3→+6` trong khung có loé lấy nét cobalt
  (nền 0.075 + viền trong 2px) `+6→+18` hạ xuống
- Nhãn xuất hiện ở `ft+5`: nhãn nhỏ nền cobalt chữ trắng kiểu công cụ thiết kế (cao 50, mono 32px, hạng mục 750 sáng / chi tiết 500 · trắng 78%),
  chữ gõ từng ký tự ~2.2 ký tự/frame, độ rộng thanh nhãn dài ra theo độ dài chữ (mép phải dẫn trước một chút) + con trỏ khối trắng, nổi lên 8px→0
- Hàng trạng thái đếm thực số đã kích hoạt `SIGNALS 0n / 06` + thanh tiến độ quét; sau khi khối cuối kích hoạt 8f chuyển sang `BRAND READ` (đổi sang màu máy),
  sau đó ~60f hold là poster hoàn chỉnh

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Đường quét | 74f tốc độ đều, y trong cửa sổ −20→860 | **Không easing**: thêm ease thì đọc thành "có người kéo thanh tiến độ"; dưới 60f nhãn chưa kịp gõ xong đã dồn đống |
| Quy đổi kích hoạt | ft = SCAN0 + (y+h−Y0)/(Y1−Y0)·(SCAN1−SCAN0) | Đổi cửa sổ quét chỉ đổi bốn hằng SCAN0/SCAN1/Y0/Y1, kích hoạt tự theo |
| Khoảng cách tối thiểu | prev + 4f | LOGO / NAV cùng một hàng sẽ bật cùng frame; kẹp rồi mới đọc rõ từng cái |
| Khung ngắm thu lại | nở ngoài 76px → 0, spring damping 15 | Nở ra theo pixel chứ không theo tỷ lệ co: lượng thu của mục tiêu lớn nhỏ đồng nhất; nở ngoài <40px không thấy động tác "căn chuẩn" |
| Nhãn góc | dài cánh 40→26px, nét 3.5px | Dài cánh vượt 1/3 cạnh ngắn của mục tiêu thì thành khung viền đầy đủ, mất ngữ nghĩa "ngắm" |
| Loé lấy nét | đỉnh nền 0.075 | Vượt 0.12 trên nền sáng thành một hộp xám, đọc thành "highlight chọn" chứ không phải xác nhận lấy nét |
| Nhãn | từ ft+5, ~2.2 ký tự/frame, mono 32px | Chậm 5f là nhân quả "khung vững rồi mới đặt tên"; thanh nhãn vẽ đủ độ rộng một lần rồi mới gõ chữ sẽ lộ thanh xanh trống |
| Hàng đếm | thống kê thực theo fired, mono 30px | Số đếm viết cứng trục thời gian thì đổi bbox là lệch; phải đếm thực |

## Lỗi đã gặp
- **Thời điểm đường quét kích hoạt gắn chặt với bbox của mục tiêu**: đổi nội dung trang thì `x/y/w/h` của targets phải đo lại,
  bbox là đo thủ công (không phải đo phần tử tự động), chừa lề khoảng 12–16px
- Vị trí đặt nhãn bốn chọn một (`right / above / below / belowRight`), độ rộng ước lượng theo số ký tự mono `CHAR_W = 0.6em`;
  từ dài ra thì kiểm tra trước có đè lên module bên cạnh hay đẩy ra ngoài cửa sổ không: nhãn của mục tiêu rộng như H1 đặt phía trên, nhãn của mục tiêu góc trên phải căn phải đặt phía dưới
- Trên trang nền sáng, đường quét và nhãn góc phải dùng màu máy đậm và bão hoà; đường sáng nhạt trên nền sáng gần như không thấy
- Phân công với `scanline-assemble-flyin`: thẻ đó là "quét tới đâu lắp ráp tới đó" (trang từ trống thành có),
  thẻ này là "quét tới đâu chú thích tới đó" (trang đã có, chỉ làm phân tích)

## Mã tham khảo
demos/effects/scanline-annotate-focus/
(ScanlineAnnotateFocus.tsx)
