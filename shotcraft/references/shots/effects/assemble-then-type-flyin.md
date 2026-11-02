---
name: assemble-then-type-flyin
Mô tả: Trên nền tối có lưới trống, các bộ khung thành phần không chữ bay vào từ bốn phía rồi khớp vị trí; sau đó chữ ở từng chỗ bay tới theo từng ký tự, xoay trong không gian 3D rồi hạ xuống đúng chỗ, tiêu đề lớn trước, chú thích nhỏ sau; khi tất cả đã vào vị trí thì trang hoàn chỉnh
Dùng cho: Cảnh mở đầu kiểu trang/poster "tự mọc ra"; trình diễn năng lực của sản phẩm dàn trang; kể chuyện hai đoạn từ khung xương đến bản hoàn chỉnh
Thời lượng: khoảng 5.6s (168f@30fps)
Năng lượng: khá cao (đoạn khung thưa, đoạn chữ dày, năng lượng tăng đơn điệu đến cuối)
---

## Ý đồ
Tách "trang được tạo ra" thành hai giai đoạn rõ nghĩa: dựng khung xương
trước (khung, thẻ, đường phân cách, khối màu, tất cả đều không chữ), rồi
mới điền chữ. Chữ dùng kiểu 3D xoay từng ký tự rồi hạ xuống vì đoạn khung
xương chỉ có dịch chuyển phẳng, hai đoạn phải khác nhau về chiều chuyển
động, nếu không người xem sẽ không nhận ra "đây là bước thứ hai".

## Cốt lõi chuyển động
- Sau khi demo hoàn chỉnh là trang phát hành nền tối của brand mẫu (look graphite, vàng phim accent2 là màu nhấn
  duy nhất; thanh điều hướng gồm logo brand mẫu + chữ tên brand mẫu, tiêu đề lớn là câu thương hiệu
  "Frame motion. / Craft the shot."), toạ độ gốc 1920×1080; ở frame đầu tiên đã có các đường kẻ tham chiếu
  bố cục 12 cột, mờ dần khi khung xương đã đủ
- 10 phần tử khung xương (thanh điều hướng, thẻ bảng màu + khối màu khung hình phim, logo brand mẫu, ba vòng bánh xe màu,
  đường phân cách, CTA, nút phụ, ba khối chỉ số) lần lượt bay vào ở các frame xuất phát 6/10/15/19/23/27/31/35/39/44,
  mỗi phần tử 16f `EASE.overshoot` vượt đích rồi khớp, dịch chuyển `from`
  120–420px + xoay ±7° (góc xoay hội tụ trễ 4f)
- Khi khung xương chuyển động, áp motion blur có hướng theo tốc độ thật (px/frame)
  (`SpeedBlur` ×0.32, tối đa 18px), đứng yên thì bằng 0
- 19 khối chữ bắt đầu lần lượt từ frame 58→114: tiêu đề serif 112px vào đầu tiên (58/66),
  tiếp theo là điều hướng, eyebrow, câu mô tả, chữ nút (76–95), số chỉ số (96–102),
  cuối cùng là các chú thích mono nhỏ ở khắp nơi (104–114)
- 3D từng ký tự: mỗi ký tự có hạt giống ngẫu nhiên xác định với
  `dx ±260px / dy ±200px / dz −200→−760 / rotateX ±170° / rotateY ±190° /
  rotateZ ±120°`, đi qua `perspective(900px) translate3d + rotateX/Y/Z`,
  mỗi ký tự 16f `EASE.snappy` hạ xuống vị trí, khi đang bay thì làm mờ theo khoảng cách lệch tiêu cự,
  khi `a>=1` thì đặt thẳng transform là `none`
- Khoảng cách giữa các ký tự trong khối tự thích ứng: `step = clamp((128 − start − 16)/số ký tự, 0.35, 1.6)` frame
  để dù khối dài bao nhiêu cũng hạ xong trước f128, đoạn cuối giữ 40f toàn trang đứng yên "thở" (đẩy gần 1.5% rất chậm)
- Nét "chốt bản" sau khi hạ xong: CTA từ viền chuyển thành nền đặc màu vàng khi "thông điện" (118–132), khối màu khung hình phim bị một đường dọc vàng
  quét từ dải xám log thành bản thành phẩm tông ấm (124–146), điểm điều khiển của ba bánh xe màu
  đồng bộ đẩy từ vị trí trung tính sang vị trí lệch màu
- Mọi giá trị ngẫu nhiên đều đến từ `rand(i) = frac(sin(i*127.1 + 311.7) * 43758.5453)`,
  xác định và seek được

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Thời gian khung xương | 10 phần tử, frame xuất phát 6→44 (cách nhau 4–5f) | Đoạn khung xương chiếm 30% đầu; nén xuống dưới 20f là dính vào đoạn chữ |
| Khung xương bay vào | overshoot, 16f, dịch chuyển 120–420px + ±7° | Cùng thủ pháp với `scanline-assemble-flyin`, bỏ đường quét thì dựa vào thời gian để đọc thứ tự |
| Vệt mờ khung xương | motion blur có hướng, ×0.32 theo tốc độ, chặn trên 18px | Chỉ xuất hiện ở đoạn nhanh; blur thường trực sẽ bị đọc là mất nét |
| Điểm ngắt hai đoạn | khung xương đủ (f50) → chữ bắt đầu (f58) chừa 8f, đường tham chiếu mờ dần cùng lúc | Thiếu nửa nhịp này thì người xem không đọc ra "đây là bước thứ hai" |
| Điểm bắt đầu chữ | tiêu đề lớn 58/66, chú thích nhỏ 104→114 | Chữ lớn hạ trước là yêu cầu dễ đọc: chữ nhỏ hạ trước thì người xem sẽ đọc chữ nhỏ |
| Dịch chuyển từng ký tự | dx ±260 / dy ±200 / dz −200→−760 | dz là yếu tố chính tạo cảm giác "từ xa bay tới"; chỉ có dx/dy thì thành tản vào trên mặt phẳng |
| Xoay từng ký tự | rotateX/Y/Z mỗi trục ±120°–190° | Góc lớn mới có cảm giác "bay lộn"; ±30° chỉ giống rung |
| perspective | 900px (viết trong transform của từng ký tự) | Chữ lớn 112px mà dùng 600px thì méo quá mức; từ 1400px trở lên gần như mất cảm giác 3D |
| Khoảng cách ký tự | clamp((128−start−16)/n, 0.35, 1.6) frame | Giới hạn trên 1.6f là tốc độ thấp nhất để "đọc rõ từng ký tự" |
| Xoá khi hạ xuống | a>=1 → transform:'none' | Không xoá thì còn lại 19 lớp composite của các khối, video dài sẽ tụt frame |

## Lỗi đã gặp
- Span ký tự đi theo luồng dàn trang bình thường (`display:inline-block`), animation chỉ động vào transform;
  đừng dùng định vị tuyệt đối để đặt từng ký tự, đổi văn bản là loạn hết
- Ký tự khoảng trắng phải được nhét tường minh thành khoảng trắng không ngắt dòng (trong code dùng `ch === ' ' ? ' ' : ch`),
  nếu không span inline-block rỗng sẽ có chiều rộng bằng 0, khoảng cách giữa các từ biến mất
- `start` là 19 giá trị viết tay, khi đổi văn bản (nhất là khi số ký tự thay đổi nhiều) phải xem lại
  khối cuối cùng có còn hạ xong trước f128 hay không; `step` chỉ đảm bảo trong từng khối, không đảm bảo giữa các khối
- Nội dung là trang phát hành mẫu của brand mẫu (tiêu đề / chỉ số / chú thích bánh xe màu), khi áp dụng thực tế thì đổi sang của dự án;
  GOLD (accent2 `#e4c58a` của graphite) là ô màu nhấn, màu chữ CTA khi thông điện đổi từ vàng sang tối cũng phải đổi theo
- Khác `scanline-assemble-flyin` ở chỗ **không có đường quét**: thẻ đó dựa vào đường quét
  để giải thích thứ tự, thẻ này dựa vào hai đoạn "khung xương trước, chữ sau" để giải thích thứ tự, đừng trộn hai thẻ

## Mã tham khảo
demos/effects/assemble-then-type-flyin/
(AssembleThenTypeFlyin.tsx)
