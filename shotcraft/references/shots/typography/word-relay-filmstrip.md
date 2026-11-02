---
name: word-relay-filmstrip
Mô tả: Cột trái là các thẻ trang cao bằng nhau đen trắng xen kẽ cuộn bước (thẻ tiêu điểm sáng đủ, thẻ kề mất nét tối đi), bên phải từ lớn serif tiếp sức tại chỗ (danh từ cố định + động từ luân phiên) — chỉ khoảnh khắc đổi từ mới cuộn một ô, tâm dọc khối từ căn chính xác với trung điểm thẻ trang hiện tại
Dùng cho: đoạn liệt kê "một chủ thể × nhiều năng lực" (Shotcraft frames/builds/ships…); trình bày dòng portfolio/case; tham quan nhiều cảnh của sản phẩm
Thời lượng: mỗi từ ~1.5–2s × 3–4 từ; demo 180f (6s)
Năng lượng: trung bình-thấp (khí chất toà soạn, nhịp dựa vào cảm giác "tách" của đổi từ)
Nhãn: ui-entrance
---

## Ý đồ
Bên trái là bằng chứng (cuộn phim ảnh chụp trang), bên phải là luận điểm (từ lớn): động từ đổi một lần,
cuộn phim bước một ô đưa ra bằng chứng mới — chữ và hình làm chú thích cho nhau. Điểm sống còn là **chế độ bước**:
cột trái bình thường hoàn toàn đứng yên, chỉ khoảnh khắc đổi từ mới cuộn một ô (cuộn = động tác cơ học đổi bằng chứng),
cuộn liên tục sẽ làm cột trái thành đồ trang trí nền, đổi từ mất cảm giác "tách". Điểm sống còn thứ hai là
**căn chỉnh**: tâm dọc khối từ lớn phải căn chính xác với trung điểm thẻ trang hiện tại (cấp pixel),
lệch là cảm giác "nghiêm cẩn toà soạn" của cả bố cục sập.

## Cốt lõi chuyển động
- Sân khấu: nền tối graphite gần đơn sắc + điểm xuyết vàng; cột trái: thẻ trang cao bằng nhau (940×530, khoảng cách 105) xếp dọc,
  đen trắng (đậm nhạt) bắt buộc xen kẽ để lộ bước cuộn; trong cửa sổ đổi từ 18f in-out bất đối xứng (EASE.swift) cuộn đúng một thẻ cao,
  thời gian còn lại dịch chuyển bằng không, đoạn nhanh chồng motion blur dọc
- Độ sâu trường ảnh: theo khoảng cách tới tiêu điểm `dist = |đỉnh thẻ - 275| / 635`, thẻ kề tối đi `0.68·dist`, co về 0.94, làm mờ ≤3px —
  lúc bước bằng chứng mới "lấy nét" vào
- Bên phải: font serif (loại Didot, 140px) hai dòng — danh từ chủ thể "Shotcraft" thể thẳng mực thứ cấp cố định, động từ chữ trắng nghiêng tiếp sức tại chỗ:
  từ cũ 10f xám đi → từ điểm đổi 8f ease-in nhô lên từ mép trên mặt nạ (ra trước), từ mới từ điểm đổi +7f bắt đầu từng chữ cái nhô lên từ mép dưới mặt nạ
  (so le 1.2f, dấu chấm vàng đến cuối cùng, vào sau), ra trước vào sau không được chồng bóng (án lệ: v2 chồng bóng "resebuilds" bị bắt)
- Đường dẫn vàng: từ mép phải thẻ tiêu điểm chỉ tới đường giữa khối từ y=540, từ điểm đổi 6f thu lại, điểm đổi +10f sau 16f vẽ lại;
  phía trên khối từ số thứ tự mono 01/03, phía dưới chú thích bằng chứng 32px tiếp sức đồng bộ với động từ
- Căn chỉnh: khối từ mỗi dòng một hộp hàng 154px, `top = 540 - 154`, tâm tổng chiều cao = đỉnh thẻ hiện tại + cao thẻ/2 = y540@1080p
  (chính xác đến hàng đơn vị pixel)
- Cuộn và đổi từ đồng bộ: điểm bắt đầu cuộn = từ cũ bắt đầu xám đi, điểm kết thúc cuộn = từ mới đứng vững

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Thẻ trang | Cao bằng nhau (530px@1080p), đen trắng xen kẽ, khoảng nửa bề rộng màn hình | Không cao bằng nhau/cùng tông màu thì không đọc ra bước; thẻ quá hẹp mất trọng lượng "bằng chứng" |
| Kỳ từ | ~45–60f/từ | <40f không đọc kịp từ + cuộn phim nhìn không rõ; kỳ từ không cần đều |
| Cửa sổ cuộn | ~16–18f in-out bất đối xứng, đúng một thẻ cao | Cuộn liên tục = vi phạm điểm sống còn; cuộn quá/thiếu đọc thành lỗi cơ khí |
| Tiếp sức từ | Từ cũ xám đi rồi 8f nhô lên → điểm đổi +7f từ mới từng chữ cái nhô lên (16f/chữ cái, so le 1.2f) | Cùng khung giao nhau chắc chắn chồng bóng; khoảng hở >10f đọc thành đứt đoạn |
| Căn dọc | Tâm khối từ=trung điểm thẻ hiện tại (cấp pixel) | Ý kiến một điểm của người dùng "độ cao chữ và trung điểm trang ở giữa phải căn"; lệch >8px là cảm nhận được |
| Font | Serif loại Didot, động từ nghiêng chữ trắng / danh từ thể thẳng mực thứ cấp | Sans-serif sẽ mất khí chất "toà soạn"; động từ phải sáng hơn danh từ, nó mới là cái được đổi |
| Mất nét thẻ kề | Tối đi 0.68·dist, co 6%, làm mờ ≤3px | Không tối đi thì thẻ kề tranh sân khấu với thẻ tiêu điểm; làm mờ >5px không đọc ra là trang |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Phân công với text-column-converge: thẻ kia là màn công bố đối đầu trái phải rồi hợp lại;
  thẻ này là dòng bằng chứng dọc + tiếp sức tại chỗ, không hợp lại không công bố
- Phân công với pill-slot-cycle: thẻ kia là phần tử UI luân phiên ô viên thuốc;
  thẻ này là hệ thống đối vị chữ-hình cấp bố cục
- Tư liệu thực chiến: thẻ trang nên dùng ảnh chụp thật (demo là trang giả làm tay — kịch bản storyboard / pipeline render / duyệt PR thành phẩm, mỗi động từ dừng ở
  thẻ bằng chứng tương ứng, khoảng cách còn lại đã biết); độ sáng ảnh chụp phải phân bậc thủ công để đảm bảo xen kẽ đọc được

## Mã tham khảo
demos/typography/word-relay-filmstrip/
(WordRelayFilmstrip.tsx)
Nguồn video gốc: perplexity-promo.mp4 ≈76–90s
