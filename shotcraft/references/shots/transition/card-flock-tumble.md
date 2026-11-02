---
name: card-flock-tumble
Mô tả: Ba thẻ trang UI bay lật 3D từ cạnh bên mỏng rồi đứng thành bậc thang (rõ nét suốt, spline liên tục mượt), đứng xong vẫn xoay chậm không ngừng, rồi nhanh chóng co vào hút về tâm, bung ra một vòng khói hỗn loạn lan toả, chữ khổng lồ vắt ngang để kết
Dùng cho: Đoạn cao trào năng lượng (chuyển cảnh bùng nổ từ cụm trang chức năng → khẩu hiệu thương hiệu); tông tối neon/cực quang; đoạn "năng lực nhiều trang" thu lại thành một câu
Thời lượng: bay lật ~1.5s + xoay chậm trình diễn ~0.3s + co lại 0.3s + vòng khói + chữ khổng lồ ~2s; toàn đoạn 4.5s
Năng lượng: cực cao (dùng cho đỉnh năng lượng của cả video)
---

## Ý đồ
Ba thẻ trang như quân bài bị ném ra, bay lật trong không gian 3D xếp hàng, đứng yên lên sóng xong thì bị hút
tức thì về tâm, bung ra một vòng khói, chữ khổng lồ của thương hiệu xuyên qua vòng mà ra — "trình diễn năng lực → sụp đổ năng lượng
→ bùng nổ khẩu hiệu" liền một mạch. Điểm sống còn có ba: **mượt** (cạnh bên → bay lật → đứng yên
là một spline Catmull-Rom có đạo hàm liên tục, nội suy từng đoạn bị khựng sẽ bị nhìn ra), **không được dừng**
(đứng yên xong giữ tốc độ góc thấp xoay chậm đến lúc co lại, đoạn tĩnh đã bị chê "đừng dừng lại,
giữ xoay" — đoạn cao trào không có khung tĩnh), **rõ nét suốt** (motion blur/làm mờ độ sâu
xoá hết, đã bị chê "đừng thêm hiệu ứng mờ").

## Cốt lõi chuyển động
- Bay lật: ba thẻ mỗi thẻ spline Catmull-Rom k0 (gần 90° cạnh bên mỏng) →k1 (giữa chừng bay lật) →k2 (đứng thành
  bậc thang), điều khiển bằng Easing.out(cubic), ~44f
- Xoay chậm khi đứng: idle drift ry +0.34°/f, rx -0.1°/f, rz +0.05°/f (vào nhẹ bình phương 14f
  để tránh khựng ở chỗ nối với spline), đến lúc co lại vẫn không dừng
- Co lại: 10f Easing.in(quad) từ tư thế xoay chậm tăng tốc thẳng vào hút về tâm và thu nhỏ,
  độ trong suốt 60% đầu giữ đầy ("hút vào" phải đọc rõ chuyển động)
- Lõi loé: cùng khung hình lúc hút tới điểm (70f) có một cụm lõi trắng nóng ở tâm + cả khung phơi sáng nhẹ 12%,
  6f suy giảm theo hàm mũ, vòng mọc ra từ lõi loé — lấp chỗ đứt năng lượng giữa co lại và chữ khổng lồ; chỉ dùng
  ánh sáng xuyên tâm, không vẽ vòng viền hình học, không thêm hạt (cả hai đều từng bị chê trong các tiền lệ)
- Vòng khói: **một** vòng duy nhất (nhiều vòng bị chê), feTurbulence ba nhóm dịch chuyển (viền xơ/đốm sáng/
  đốm tối) + phía trên chuyển sắc kem đào → hồng → tím (dải màu aurora), chồng screen — viền xơ vỡ vụn,
  các mảng sáng tối, lan ra ngoài chậm dần rồi lớn từ từ, suy giảm cực chậm nên lưu lại lâu, tâm không có ánh nước; không sót hạt nào
- Chữ khổng lồ: sau khi co lại 4f (74f) là "đập" vào ngay — 14f snappy thu từ 1.22 về 1, giãn chữ
  từ +0.06em thu về −0.025em, sau đó lớn cực chậm không dừng; ruột đặc trắng nóng → tô gradient dọc tím nhạt,
  toả sáng hai lớp hồng tím (lúc chạm đất sáng hơn rồi hạ xuống), chữ nghiêng 282px vắt ngang khoảng 80%
  bề rộng khung; trong tâm vòng phía trên là tít nhỏ (demo: logo brand mẫu vẽ nét + wordmark chữ thường),
  phía dưới là khẩu hiệu 44px (câu ngắn của thương hiệu) trồi lên lệch nhịp, khung cuối là poster phát hành
- Nền: hai hàng tường chữ viền tím nhạt đơn sắc 300px dịch chậm ngược chiều + một cụm đèn chính cực quang sau thẻ nâng
  cụm thẻ; lúc co lại tường chữ co hướng tâm theo lực hút rồi mờ dần. Cụm thẻ với điểm co lại, tâm vòng,
  chữ khổng lồ dùng chung một tâm (tâm khung hình dời xuống 30px)

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Khoảng cách/cỡ ba thẻ | Chồng lấn mạnh thành một chồng bậc thang, scale 1.6–1.74 | Tiền lệ qua hai vòng tăng: "lại gần hơn nữa, lớn hơn nữa" — bậc thang phải đọc thành một nhóm chứ không phải ba tấm |
| Xoay chậm khi đứng | ry ~0.34°/f liên tục | **Không được tĩnh** (tiền lệ); >1°/f đọc thành chưa đứng yên |
| Thời lượng co lại | 10f ease-in | Bản 22f bị chê "phải nhanh"; độ trong suốt rút sớm = hút vào không đọc được (tiền lệ phải làm lại) |
| Vòng khói | Một vòng, viền xơ hỗn loạn, suy giảm cực chậm | Nhiều vòng bị chê; bản vòng neon phẳng/hạt bị chê — đối chiếu khung dày của video gốc để làm chất khói hỗn loạn |
| Làm mờ | Suốt không blur | Thêm blur lúc bay lật/co lại đều bị chê |
| Spline | Một Catmull-Rom xuyên suốt | lerp từng đoạn có bậc thang tốc độ, "mượt trôi chảy" là nguyên văn phán quyết |
| Chữ khổng lồ vào | Sau khi co lại tới điểm 4f, 14f snappy 1.22→1 + thu giãn chữ | Bản gốc đợi 14f mới ra chữ, khoảng giữa chỉ có vòng nhỏ trên nền đen, cao trào hụt hơi; phóng to chậm (0.7→1 / 34f) đọc thành mờ dần vào chứ không phải đập |
| Lõi loé | Lõi trắng nóng xuyên tâm + phơi sáng nhẹ cả khung 12%, suy giảm 6f | Bỏ đi thì vòng như từ hư không mọc ra; thêm vòng viền sáng là rẻ tiền ngay (tiền lệ như vòng khói) |

## Lỗi đã gặp
- demo được chỉnh trên tư liệu xám/giữ chỗ — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Tiền lệ chất vòng khói: vòng hình học sạch (tròn viền/sóng đồng tâm) bị chê ba vòng, bản cuối
  viền xơ hỗn loạn feTurbulence đối chiếu từng ô với khung dày của video gốc — "phải giống"; khoảng cách còn lại
  là trường nhiễu tĩnh (xoay tổng thể + lớn dần), không có cuộn hỗn loạn theo từng khung, nhìn rất gần thấy cảm giác chảy yếu
- Vòng khói là dư chấn của sụp đổ năng lượng, không phải điểm đánh ăn mừng — cấm thêm hạt pháo hoa

## Mã tham khảo
demos/transition/card-flock-tumble/
(CardFlockTumble.tsx)
Nguồn video gốc: clickup-30.mp4
