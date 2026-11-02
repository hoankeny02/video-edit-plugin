---
name: text-as-mask
Mô tả: Mask video bằng chữ — trên sân khấu trắng sứ cắt ra tiêu đề chữ siêu đậm, bên trong chữ lộ ra bảng điều khiển sản phẩm thời gian thực nền tối trôi chậm, cuối cùng hít một hơi rồi hình chữ lao vào theo hàm mũ phóng to 46 lần tràn ra, hình ảnh bên trong tiếp quản toàn màn hình
Dùng cho: Mở đầu hoặc thẻ chương gộp hai trong một giữa từ thương hiệu/khẩu hiệu và hình sản phẩm; chữ là cánh cửa, sản phẩm ở trong cửa
Thời lượng: 165f (vào cảnh 18f + trôi trong chữ 78f + hít vào 8f + lao vào tiếp quản 24f + vào vị trí/hold 37f)
Năng lượng: khá cao (đoạn trôi vững vàng, đoạn tiếp quản một lần bùng nổ)
Nhãn: typography
---

## Ý đồ
Tiêu đề và hình sản phẩm giành màn hình là vấn đề cũ — chữ trước hình sau thì chậm, hình đè chữ thì chật. Kiểu này khiến
hai thứ cùng một thể: hình chữ là mask, sản phẩm chỉ hiện hình qua nét chữ, khán giả đồng thời đọc được từ và chất cảm hình ảnh;
cuối cùng hình chữ phình ra tràn khỏi khung, sản phẩm tự nhiên tiếp quản toàn màn hình — "từ từ thương hiệu bước vào sản phẩm"
một cảnh quay nói xong, kiêm chuyển cảnh chương (cùng họ với xuyên khoang chữ A của transition-travel:
bên kia là máy quay chui vào khoang chữ, bên này là hình chữ tự phình ra, cái trước là camera động, cái sau là cánh cửa động).

## Cốt lõi chuyển động
- Sân khấu nền sáng (porcelain trắng lạnh + đèn chính + tối góc) + SVG chữ trắng nền đen data-URI giao cho CSS `mask-image`, lớp mask bọc hình sản phẩm;
  dưới hình chữ lót một lớp bóng đổ mờ cùng hình chữ, có sắc độ (cũng đi bằng ảnh data-URI), chữ như một ô cửa "khoét" vào sân khấu
- Nội dung trong cửa phải có mảng màu bão hòa lớn và đường sáng: demo là bảng render nền tối của brand mẫu (biểu đồ vùng xanh coban→lục lam chảy liên tục sang trái, đếm số frame render, cột hàng đợi render thở; tiêu đề phụ là wordmark brand mẫu, phụ đề From one prompt to a finished launch film.),
  giai đoạn trôi bảng dịch lên 110px để đường sáng vừa vặn xuyên qua đường eo của chữ, gradient diện tích phủ nửa dưới chữ — thẻ trắng/UI sáng màu xuyên vào chữ trắng nền trắng sẽ đọc thành chữ thường
- Vào cảnh: mask từ đường cơ sở lau lên trên (clip-path thu mép đáy, 16f) + 1.04→1 hạ xuống; tiêu đề phụ thu gọn giãn chữ, phụ đề nhô lên
- Trôi trong chữ: lớp sản phẩm scale 1.32 + translateX +150→-150 (f18–96, bezier(0.3,0,0.7,1) hai đầu nhẹ nhàng) —
  hình chữ đứng yên, nội dung chảy, ảo giác "ngoài cửa có thế giới" chính là thủ pháp bản thể
- Hít vào: f96–104 chữ 1→0.965 (swift), tiêu đề phụ/phụ đề ease-in thoát — chuẩn bị trước động tác lớn
- Lao vào 24f (f104–128): mask wrapper `scale(0.965→46)`, trong không gian logarit nội suy theo t^1.8
  (`S = s0·(46/s0)^(t^1.8)`, mỗi frame tỷ lệ phóng đại càng lớn = càng lao càng nhanh);
  **transform-origin bắt buộc đóng đinh trong nét đặc** (demo lấy đường giữa nét dọc của L 1236,546) — đóng đinh trong lỗ khoang chữ thì sau khi phóng đại lộ ra là màu nền;
  đồng thời lúc lao vào wrapper dịch `(960−Ox, 540−Oy)·t`, kéo nét dọc về đường giữa khung (nếu không nét dọc lệch phải phải đến 30× mới che được mép trái)
- Lớp nội dung bù ngược: bọc một lớp `scale(1/S) translate(−d)` (cùng origin) triệt tiêu phóng đại và dịch chuyển của wrapper, hình sản phẩm
  không bị méo theo hình học của mask; bảng đồng thời 1.32→1, trôi về 0 (expo-out, f104–132, hội tụ muộn hơn lao vào 4f = theo sau)
- Bảo hiểm tiếp quản: chồng thêm một lớp toàn màn hình không mask dùng chung cùng phép biến đổi translate/scale, chỉ sau khi nét dọc đã phủ kín toàn màn hình (t^1.8 ∈ [0.86, 0.95], S≈24×)
  mới mờ vào — mờ vào sớm hơn sẽ chồng lên nền sáng một lớp màn xám bán trong suốt
- Kết thúc: f132–165 bảng toàn màn hình hold, biểu đồ chảy vẫn trôi chậm (sản phẩm đang sống, không phải frame chết)

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Cỡ chữ/độ đậm | 470px / 900 (system-ui Black, giãn chữ −22) | nét chữ chính là khung nhìn — chữ mảnh bằng nhét sản phẩm vào khe cửa; bề rộng chữ chiếm ~72% khổ hình |
| Tốc độ trôi | ~3.8px/f (300px/78f) | nhanh thì hình trong chữ đọc không rõ; hướng trôi chọn trục nơi thông tin trong hình dày |
| Hít vào | 8f, 1→0.965 | không có hít vào thì lao vào đọc thành "đột nhiên phình ra"; >0.94 đọc thành chữ đang thu nhỏ rút lui |
| Hệ số phóng đại | 46× (cấu hình theo tỷ lệ bề rộng nét dọc/khổ hình: nét dọc 88px cần ≥24× mới phủ kín) | thiếu thì frame tiếp quản vẫn còn thấy bóng mép chữ |
| Đường cong lao vào | không gian logarit t^1.8, 24f | logarit tuyến tính = lao vào đều; hàm mũ >2.5 nửa đầu gần như không động, 3f cuối phình mạnh |
| Kết thúc | sau tiếp quản hold ≥30f | R1; frame hoàn tất tiếp quản sản phẩm phải rơi vào bố cục chuẩn |

## Lỗi đã gặp
- Demo dùng bảng render của brand mẫu thiết kế riêng cho cảnh (Render throughput, thanh bên là logo thương hiệu) — khi thực chiến đổi sang ảnh chụp thật trước hết xem trong nét chữ lộ ra có phải mảng màu lớn và đường sáng không,
  trang sáng màu phải làm tối trước hoặc đổi chủ đề tối, nếu không chữ không đọc ra "cửa sổ"
- Đừng làm viền highlight cho hình chữ: hình chữ của font biến thiên như system-ui do các đường viền chồng lên nhau ghép thành, viền sẽ vẽ ra các đường viền bên trong như thanh ngang/góc đỉnh của chữ A
- Hình sản phẩm lộ qua chữ suốt cả đoạn bị cận cảnh nhìn chằm chằm — tư liệu thật phải qua
  kỹ thuật rasterize độ phân giải cao của chuẩn thẩm mỹ Q2, ảnh chụp độ phân giải thấp trong nét chữ nhòe thành một mảng
- Đổi từ/đổi font thì giá trị origin suy tay chắc chắn mất hiệu lực — sau khi render xem hướng phóng đại, lỗ không căn giữa thì tinh chỉnh
  origin (cùng lỗi trôi tâm khoang của xuyên khoang chữ A trong transition-travel)
- Không dùng cùng video với xuyên khoang chữ A của transition-travel — cùng là "thế giới mọc ra từ trong chữ",
  khán giả đọc thành cùng một chiêu dùng hai lần (P4)
- Lớp mask và lớp nội dung phải điều khiển transform riêng biệt (wrapper phóng đại/nội dung bù ngược),
  gộp một lớp thì sản phẩm cùng hình chữ phình thành 26 lần, thành phế phẩm

## Mã tham khảo
demos/opening/text-as-mask/
(TextAsMask.tsx)
