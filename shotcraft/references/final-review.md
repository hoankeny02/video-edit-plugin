# final-review: duyệt cuối độc lập video thành phẩm

Agent duyệt độc lập dùng checklist này để xác minh "video thành phẩm có đạt chuẩn sản xuất của chế
độ sáng tạo hiện tại không", và kết hợp với `aesthetic-rules.md` để kiểm chất lượng kỹ thuật hình
ảnh. Agent duyệt bắt buộc ở ngữ cảnh sạch, không tham gia sản xuất; không đưa cho nó lý do, lời biện
hộ, lịch sử sửa hay kết luận kỳ vọng trong quá trình làm.

## Đầu vào duyệt

- MP4 video thành phẩm mới nhất và các frame then chốt của từng cảnh;
- chế độ sáng tạo: dùng mẫu, chế độ tự do hoặc chế độ cùng làm;
- brief video sản phẩm và các tính năng bắt buộc trình diễn;
- bảng quyết định từ yêu cầu tới thực thi;
- hướng hình ảnh, token thương hiệu, styleframe (hoặc lý do bỏ qua) và phong cách bị cấm — do
  người dùng xác nhận (chế độ cùng làm) hoặc agent ghi lại (chế độ tự do); chế độ mẫu thì cung cấp
  cấu trúc mẫu gốc và bản ghi thay thế thực tế;
- ánh xạ tính năng sang cảnh;
- tên thẻ cảnh quay và kiểu cụ thể do người dùng chỉ định hoặc agent ghi trong design spec;
- các thẻ tương ứng trong `references/shots/<nhóm>/<ten>.md`;
- mã demo TSX chính xác định vị từ tài liệu thẻ;
- storyboard cuối, phụ đề, trạng thái trang và kế hoạch SFX;
- `aesthetic-rules.md`;
- cách xử lý dữ liệu theo quy định.

Thiếu mục đầu vào nào thì đánh dấu "không thể xác minh", không tự đoán chuẩn sản xuất. Khi thẻ, mã
demo xung đột nhau thì nêu rõ nguồn xung đột, không tự chọn một cái làm sự thật.

## Các mục kiểm

### P: mục tiêu sản phẩm

- P1: định vị sản phẩm, người dùng mục tiêu và điểm bán cốt lõi có rõ không;
- P2: video có đặt sự chú ý vào thứ tự ưu tiên tính năng đã xác nhận hoặc ghi lại theo chế độ hiện tại không;
- P3: có xuất hiện tuyên bố về tính năng không tồn tại trong dự án, chưa xác nhận hoặc dễ gây hiểu lầm không.
- P4: các lựa chọn thực thi trong bảng quyết định từ yêu cầu tới thực thi có tìm thấy chỗ hạ cánh
  tương ứng trong storyboard, chữ, trạng thái trang, âm thanh và tư liệu không; không được dùng ánh
  xạ khuôn mẫu cố định "đối tượng/mục đích → phong cách" thay cho căn cứ của dự án.

### F: đủ tính năng

- F1: mỗi "tính năng bắt buộc trình diễn" có ít nhất một cảnh nhận ra rõ ràng không;
- F2: mỗi cảnh có cho thông tin mới không, có tính năng lặp hay tagline lặp không;
- F3: trạng thái trang có giúp người xem hiểu tính năng không, hay chỉ là chuyển động trang trí.

### V: hướng hình ảnh

- V1: font, bảng màu, chất liệu, bo góc, ánh sáng và mật độ thông tin có phù hợp hướng hình ảnh đã xác nhận hoặc ghi lại không;
- V2: tốc độ chuyển động, overshoot, thời gian dừng và đường năng lượng có phù hợp tính cách chuyển động đã xác nhận hoặc ghi lại không;
- V3: có lệch khỏi chuẩn sản xuất, trôi sang Ink Press, neon mạng hay phong cách không liên quan khác không;
- V4: màu, hiệu ứng hay đặc trưng thương hiệu bị cấm có bị dùng không.

### S: thẻ cảnh quay và kiểu

- S1: thẻ cảnh trong ánh xạ tính năng có thực sự xuất hiện ở cảnh tương ứng không;
- S2: khi người dùng gọi tên `tên thẻ · tên kiểu`, kiểu, TSX demo chính xác và thẻ trong
  `references/shots/` có trỏ cùng một kiểu không, video có dùng kiểu đó không;
- S3: đối chiếu TSX demo chính xác và thẻ, có giữ ngữ pháp chuyển động, các thời giá then chốt, quan
  hệ easing và thời điểm mask của thẻ/demo không;
- S4: có vi phạm "lỗi đã gặp / điểm sống còn" mà thẻ đánh dấu không;
- S5: ảnh chụp sản phẩm, toạ độ và token thương hiệu sau khi điều chỉnh có tự nhiên không.

Không đòi hỏi giống pixel với demo. Kiểm tra là ngữ pháp chuyển động và các tham số then chốt có
trung thực không, đồng thời cho phép điều chỉnh ảnh chụp, toạ độ, chữ, hình ảnh thương hiệu và bố
cục cần thiết cho sản phẩm mục tiêu.

### B: nhất quán storyboard

- B1: thứ tự cảnh, thời lượng và thông tin tính năng có khớp storyboard cuối đã xác nhận hoặc ghi lại không;
- B2: động tác chính, trạng thái trang, nguồn tư liệu, phụ đề, chuyển cảnh và SFX có nhất quán không;
- B3: chữ thương hiệu hold có ít nhất 1 giây không, hiệu ứng hàng loạt kết thúc có tĩnh ít nhất 0.5 giây không;
- B4: sau khi storyboard cuối được duyệt, có xoá, thay hay thêm cảnh then chốt mà không có căn cứ không.

### D: an toàn dữ liệu và tư liệu

- D1: có tuân thủ cách xử lý dữ liệu thật, hư cấu hay đã che không;
- D2: có lộ khách hàng, cá nhân, khoá bí mật, địa chỉ nội bộ hay thông tin nhạy cảm khác không;
- D3: khi thể hiện trang sản phẩm thật có dùng ảnh chụp thật, chứ không phải dựng lại thủ công chất lượng thấp không;
- D4: trạng thái ảnh chụp, font, hình ảnh và dữ liệu động có tải đầy đủ không.
- D5: dữ liệu demo công khai có thuộc tính công khai kiểm lại được không; dữ liệu khách hàng, cá
  nhân, nội bộ, khoá bí mật, thời gian thực hay nhạy cảm khác đã hư cấu, che hoặc đóng băng chưa.

### A: âm thanh và nhịp

- A1: BGM có phù hợp hướng âm thanh đã xác nhận hoặc ghi lại không, âm lượng có chừa chỗ cho SFX và lồng tiếng tuỳ chọn không;
- A2: SFX có ghim vào keyframe hành động thật không, có lệch rõ rệt không;
- A3: nhạc nhịp mạnh thì sai số điểm cắt có không quá 3 frame không;
- A4: đỉnh năng lượng cuối và câu riser→impact→sparkle có thành lập không (nếu storyboard dùng, chọn tư liệu theo hành động thực);
- A5: các mẫu dài (nhất là mẫu hành động >5s) có đều cho `durationInFrames` rõ ràng không, có âm
  thanh nào kéo lê tới sau khi hành động kết thúc vẫn còn kêu không;
- A6: mỗi SFX trong **sản phẩm render** có thực sự nghe được không (không xem bản xem trước — bản xem
  trước kẹp volume ở 1.0); tư liệu vốn thu nhỏ (đỉnh <-12dB) dù cho 1.0 vẫn có thể bị BGM át, đã
  đổi tư liệu / chuẩn hoá trước / cho đủ độ lợi >1 chưa, và sau render max_volume không bị clip;
- A7: âm UI có phải chất cảm vật thật phù hợp thể loại không; tone/bleep/notification tổng hợp nếu
  xuất hiện thì có lý do kể chuyện "nhắc của hệ thống" không (sound-design §3.3).
- A8: video có BGM đã giao hai bản có BGM / không BGM (giữ SFX) chưa, và hai bản có xuất từ cùng
  timeline không (hình ảnh và SFX của bản không BGM khớp từng frame với bản có BGM);
- A9: video khớp nhịp/dày SFX đã đo trên video thành phẩm và bù độ lệch track âm thanh đầu ra cùng độ
  trễ đỉnh nguồn âm chưa (sound-design §4.6), hằng số bù có kèm bản ghi đo thực tế không (bốn yếu tố
  của đường ống render, probe, cách đo, ngày), giá trị phân tích nguồn và độ lệch đầu ra có ghi sổ
  riêng không (SOURCE_BEAT0 không bị nhiễm); bảng sai số đo lại sau render có không lệch cùng chiều
  mang tính hệ thống không (music-beat-sync §5b).
- A10: SFX mới làm/đổi âm có từ Freesound không (trừ nguồn âm do người dùng chỉ định); mỗi file thực
  sự dùng có trang nguồn, tác giả, URL/phiên bản giấy phép chính xác, nhãn bản xem trước hay file
  gốc, hash và bản ghi phân tích không; CC BY có kèm ghi công dùng được khi phát hành không, giấy phép
  không rõ/BY-NC có bị loại không; sau khi xử lý có cập nhật bản ghi không; Remotion có đọc file lưu
  cùng dự án không, có lấy số đo hay độ phổ biến giả làm kết luận nghe thử không.

### Q: chất lượng kỹ thuật hình ảnh

Thực hiện đầy đủ `aesthetic-rules.md`. Ít nhất kiểm độ sắc nét chữ, bố cục, mask bo góc, độ rõ
texture 3D, vị trí phần tử, rung camera, mối nối chuyển cảnh, cảm giác rẻ tiền của hiệu ứng sáng,
thời gian đọc được và render xác định.

## Định dạng báo cáo

Mỗi kết luận đánh số, vấn đề kèm số frame hoặc ảnh chụp:

```text
P1 ✓ Định vị sản phẩm và điểm bán cốt lõi rõ.
F2 ✗ Frame 340: tính năng đồ thị tri thức đã xác nhận không xuất hiện trong video.
V3 ✗ Frame 420: chất liệu giấy hổ phách diện rộng lệch khỏi hướng công nghệ xanh đậm đã xác nhận.
S2 ✗ Frame 515: người dùng chọn whip-pan, triển khai thực tế là flash-cut.
Q2 ✗ Frame 615: chữ nội dung bị mờ sau khi đẩy gần 3D, xem frame then chốt f615.png.
```

Cuối cùng liệt kê theo mức nghiêm trọng các mục bắt buộc sửa, mục đề nghị tối ưu và mục không thể
xác minh. Đừng dùng "nhìn chung ổn" không có bằng chứng thay cho kiểm từng mục, cũng đừng đánh dấu
đạt hết chỉ để báo cáo đẹp.
