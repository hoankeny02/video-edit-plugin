---
name: magician-card-flourish
Mô tả: Trên nền tối xanh nửa đêm, tia sao xanh lóe 0.3s (chùm kim hình chữ X xoay 90° + vầng sáng tâm tỏa các tia nhỏ), thẻ bài bắn ra từ điểm sáng — tự xoay cực nhanh theo cung bay về ống kính, tự xoay giảm dần khi tới gần, đóng băng cứng tức thì (thẻ cao 86% khung), xung sáng + sheen quét, rồi chữ bên phải lộ ra từng dòng
Dùng cho: Xuất hiện kiểu ảo thuật của một thẻ/poster/bìa đơn (hình chính intro, hé lộ thẻ sản phẩm); nền tối thuần đen; điểm nổ cần nghi thức "biến ra"
Thời lượng: 156f (lóe sáng 0.3s + bay 1.6s + đóng băng/quét sáng/lộ chữ + hold 3.3s; cả đoạn 5.2s)
Năng lượng: cao (điểm nổ một lần, sau đóng băng là tĩnh)
Nhãn: ui-entrance, effects
---

## Ý đồ
Nhà ảo thuật tung bài: một tia sao xanh lóe qua, thẻ bài như được biến ra từ ánh sáng — từ chỗ cực xa ở
tâm khung hình (nhìn như một chấm nhỏ) bắn ra, theo cung tự xoay cực nhanh bay về ống kính,
tới tâm thì đóng băng cứng thành màn trưng bày gần đầy khung. Ba điểm sống còn tạo cảm giác ảo thuật: **lóe sáng đi trước**
(ánh sáng là nghi thức của "biến", 0.3s ngắn gọn dứt khoát), **nhịp bắn ra** (cất cánh chậm tích lực →
tăng tốc gấp đá ra → đoạn cung giảm tốc tới nơi, slow-in→burst→decelerating arc),
**đóng băng là tĩnh** (không đuôi giảm tốc không nảy lại, 13 vòng xoay tròn đảm bảo lúc đóng băng đúng mặt chính diện).

## Cốt lõi chuyển động
- Tia sao mở đầu (hình thái cuối cùng sau nhiều vòng hội tụ theo ảnh tham khảo IMG_2505 của người dùng):
  - Chùm kim hình X theo **đường chéo** (bắt đầu -38°/52°), trong lúc lóe sáng cả khối **xoay động
    90°** (easeInOut); trục dài 840/trục ngắn 420 (tỷ lệ 2:1)
  - Chùm tia xanh bão hòa thuần (#3f9bff→#2277f2 suốt chiều dài, đoạn trắng chỉ giữ 5% gốc),
    mỗi trục ba lớp: lớp bọc vầng sáng mờ rộng + chùm chính sáng + lõi mảnh quá sáng
  - Tâm **không phải quả cầu trắng**: điểm sáng cực nhỏ (26px) + quầng sáng xanh (140px) + một vòng
    10 gai ngắn tỏa dài ngắn xen kẽ (xoay chậm ngược chiều với tia sao)
  - Nhịp: sáng dần 2.5f → chớp nhẹ → sụp xuống, 9f (0.3s) là xong
- Bay bắn ra: điểm lóe sáng = điểm hạ cánh (1/3 trái khung, cx=700), xuất phát cực xa (scale≈0.11),
  phối cảnh thật scale=F/(F+z) (z 14000→0); đường cong hành trình slow-in (14% thời gian đầu đi 6%)
  →độ dốc nhảy vọt bắn ra→easeOut(cubic) giảm tốc; cung sin một vòm vung ra phía trên bên phải (đi qua vị trí chữ về sau)
  rồi thu về điểm hạ cánh; trong lúc bay thẻ mang một vòng vầng sáng xanh, bị motion blur kéo thành đuôi sáng
- Tự xoay: quanh trục đường chéo thẻ 13 vòng tròn; 40% hành trình đầu gần đều và cực nhanh, 60% sau
  vận tốc góc suy giảm lũy thừa 2.4 (càng gần ống kính xoay càng chậm), số vòng nguyên đảm bảo đóng băng đúng mặt chính diện
- Đóng băng: f=57 (TAKEOFF+48) đóng băng toàn bộ, thẻ cao ≈86% chiều cao khung; khoảnh khắc hạ xuống có một vòng
  xung sáng xanh cùng hình với thẻ từ mép thẻ nở ra ngoài rồi mờ (22f), đèn nền sau thẻ và đèn chính sân khấu sáng lên cùng lúc (trong lúc lóe sáng sân khấu bị ép tối,
  để tia sao là nguồn sáng duy nhất)
- Quét sáng: sau khi đóng băng ổn định 8f, dải chéo sheen quét một lần từ trái sang phải (chồng screen, cắt vào góc bo)
- Mặt thẻ: vé công chiếu «Launch Film» của brand mẫu, xanh hải quân sâu — hàng thương hiệu (logo + wordmark chữ thường), logo brand mẫu ở
  tâm nằm trên vòng mảnh đồng tâm + đường kim chéo (tia sao mở đầu "ở lại trên thẻ"; vòng và đường kim bắt đầu từ mép
  ngoài logo, không xuyên qua khe hở của khung ngắm), tiêu đề chữ lớn 58px (sau đóng băng ≈100px), hàng cuống vé mono; vùng huy hiệu có một lớp
  lá hologram lót dưới logo, sắc độ lăn theo góc tự xoay (lúc bay lưu quang, đóng băng thì đông cứng); tâm mặt sau thẻ cũng là logo
- Chữ bên phải (sau đóng băng): tiêu đề phụ NOW SHOWING thu gọn giãn chữ 63f → tiêu đề 132px «Craft / the shot.» hai dòng nhô lên 67/74f →
  phụ đề 36px «Cinematic product videos, crafted by your agent.» từng từ 86f
- Thẻ bố cục theo kích thước đóng băng (×1.72), rasterize bằng CSS zoom, lúc bay chỉ làm thu nhỏ — frame đóng băng chữ sắc nét (Q2)

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Thời lượng lóe sáng | 9f (0.3s, người dùng chốt chính xác; từng 1.5s→0.8s→0.5s ép ngắn từng vòng) | ánh sáng là nghi thức chứ không phải nhân vật chính; >15f giành cảnh của thẻ |
| Xoay tia sao | lúc lóe sáng xoay động 90° (tiền lệ: đặt góc tĩnh bị phán "không thấy xoay") | xoay phải nhìn thấy từng frame; >120° đọc thành cánh quạt |
| Màu chùm tia | xanh bão hòa thuần suốt chiều dài | đoạn trắng quá dài/suy giảm quá nhanh bị phán "chưa đủ giống"; xanh lơ ngả xám bị phán "phải là màu xanh" |
| Tâm | điểm sáng nhỏ + vầng sáng + gai ngắn tỏa | **quả cầu tròn trắng bị phán** — tâm là vầng sáng quang học chứ không phải quả cầu thể rắn |
| Đường cong bắn ra | slow-in 14%→burst→cung giảm tốc | đều tuyến tính/easeOut thuần thì không có cảm giác tích lực "bắn ra" |
| Suy giảm tự xoay | 60% hành trình sau giảm tốc lũy thừa 2.4 | đều tới cùng bị phán "khi gần ống kính phải suy giảm theo khoảng cách"; số vòng nguyên = bảo đảm đóng băng mặt chính diện |
| Kích thước đóng băng | thẻ cao 86% chiều cao khung (bên phải chừa cho chữ) | bản đầu 1.0x bị phán "gần hơn lớn hơn, gần như sát biên trên dưới"; thẻ đơn ở giữa không có chữ thì có thể quay về 94% |
| Đóng băng cứng | đóng băng toàn bộ, không nảy lại | cảm giác ảo thuật = tĩnh lại tức thì; nảy lại đọc thành đồ chơi vật lý |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- **Chuỗi tiền lệ chất lượng hiệu ứng sáng** (phương pháp luận toàn cục do thẻ này đóng góp): khối màu hình học bị phán "hiệu ứng rẻ tiền"
  →làm lại theo cảm giác quang học thật→cảm giác game + thật→người dùng đưa ảnh tham khảo, một vòng là hội tụ.
  Ý kiến về chất cảm bằng chữ hao hụt nhiều, **chủ động mời người dùng ném ảnh tham khảo**
- Lỗi kỹ thuật: chùm kim mảnh **không được đặt trong CameraMotionBlur** — xoay bị lấy mẫu mờ
  tách thành phân thân dạng sọc (nguồn ngầm của "cảm giác rẻ"); lớp lóe sáng render độc lập với motion blur
- Lỗi kỹ thuật: viewBox SVG của tia sao phải ≥ độ dài chùm tia + bán kính quét khi xoay, nếu không đầu mút
  bị cắt ra cạnh thẳng
- Phân công với card-flip-reveal/deck-deal-flyin: hai thẻ đó là
  cảnh nhịp nhiều thẻ lật bài/chia bài; thẻ này là nghi thức ảo thuật "biến ra" một thẻ, mỗi lần chỉ biến một tấm

## Mã tham khảo
demos/opening/magician-card-flourish/
(MagicianCardFlourish.tsx)
Nguồn bản gốc: không có (người dùng mô tả bằng lời để đặt làm, hội tụ qua nhiều vòng lặp)
