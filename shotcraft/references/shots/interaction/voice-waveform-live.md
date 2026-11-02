---
name: voice-waveform-live
Mô tả: Viên thuốc ghi âm với sóng âm thời gian thực — 64 thanh dọc mảnh nhấp nhô theo "đang nói", lúc nói giữa cao vút, lúc dừng co thành đường chấm, sóng cuộn từ phải sang trái; màn diễn đầy đủ nói→dừng→nói→gửi sụp xuống
Dùng cho: Cảnh quay tính năng nhập giọng nói/trợ lý AI "đang nghe bạn nói"; đoạn không có nội dung UI để trình bày nhưng cần hoạt tính liên tục chống đỡ khung hình
Thời lượng: 172f (~5.7s: vào cảnh 14f + nói 1.4s + dừng 0.8s + nói 1.4s + gửi sụp xuống / thu vào bong bóng 0.8s + hold 0.7s)
Năng lượng: trung bình (hoạt tính chức năng, không phải phô diễn)
---

## Ý đồ
Thẻ này là sóng âm **chức năng**: biên nhận thời gian thực "đang nghe bạn nói". Điểm sống còn là nhân quả:
sóng nhảy theo "người dùng nói", là bản thân tính năng sản phẩm, không phải gói trang trí nhảy theo BGM.
Lúc nói sóng cao vút, lúc dừng co thành một hàng chấm, lịch sử cuộn ra bên trái — khán giả đọc từ độ nhấp nhô của sóng ra "nó thật sự đang nghe", một đoạn hình 6s+ hoàn toàn dựa vào
hoạt tính này để chống đỡ, không cần bất kỳ nội dung nào khác. Phân công với gauge-readout-moves: đồng hồ đo là
nghi thức cơ học "báo một giá trị", thẻ này là dấu hiệu sinh tồn "nghe liên tục", không có giá trị cuối.

## Cốt lõi chuyển động
- **Giả ngẫu nhiên xác định theo frame là điểm sống còn**: mulberry32 lấy giá trị theo điểm lấy mẫu nguyên + smoothstep
  nội suy giữa các điểm kề (nhiễu giá trị), không dùng Math.random — render tái lập được và các frame kề liên tục
- Cảm giác cuộn: thời điểm lấy mẫu của thanh thứ i = f - (N-1-i)·1.6, thanh phải ngoài cùng là "hiện tại",
  lịch sử chảy sang trái; không phải thanh đang tịnh tiến, mà là mỗi thanh đang đọc tín hiệu ở thời điểm khác nhau
- Chiều cao thanh = đường bao nói (hình thang seg hai mức nói/dừng + nhiễu âm tiết 0.55+0.45·noise)
  × trọng số không gian ở giữa sin^0.8 × jitter từng thanh (0.35+0.65·noise);
  im lặng kẹp về đường chấm 6px
- Gửi: nút 3f ép scale 1→0.82→1 bật lại, sóng 12f ease-in sụp
  về 0.06, vòng thở của micro nở ra ngoài theo đường bao
- Demo thêm một lớp phiên âm thời gian thực (chữ đậm 92px): mỗi từ ở nhịp điểm bắt đầu âm tiết của nó từ mờ sang đặc nhô lên, từ vừa nói ra là màu nhấn,
  vài frame sau chìm thành màu mực, lúc dừng con trỏ cuối nhấp nháy; khi gửi cả đoạn phiên âm dịch lên thu nhỏ vào bong bóng tin nhắn màu nhấn —
  "dừng" được đọc thấy đồng thời từ chữ và sóng, frame kết thúc là một poster hội thoại hoàn chỉnh

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Số thanh/khe | 64 thanh, gap 5px (viên thuốc rộng 1240px, vùng sóng âm ≈820px) | ít hơn 40 thanh đọc thành equalizer; dày quá 90 thanh từng thanh đọc không ra nhấp nhô |
| Tốc độ cuộn | 1.6 frame/điểm lấy mẫu | nhanh thì lịch sử quét quá nhanh như lỗi; chậm thì "cảm giác cuộn" mất, thành rung tại chỗ |
| Đường bao nói dừng | seg hình thang rise 5f / fall 7f; demo nói 15–57f, dừng 80–124f | đoạn dừng phải thật sự sụp thành đường chấm — không có đối chiếu "dừng" thì "nói" không thành lập |
| Nhiễu âm tiết | 0.55+0.45·noiseAt(t/4.5) | bỏ lớp âm tiết thì sóng là đồi mượt, không đọc ra "nhịp ngắt của một câu" |
| Trọng số giữa | đường bao không gian sin^0.8 | không trọng số thì cả khung cao bằng nhau như equalizer; số mũ >1.5 giữa độc tôn như một thanh nhảy |
| Kẹp im lặng | max 6px đường chấm (đường chấm dùng màu yếu trung tính, thanh nói dùng gradient màu nhấn) | kẹp 0 sóng biến mất đọc thành đứt dây; đường chấm là "đang nghe nhưng bạn chưa nói" |
| Sụp khi gửi | 12f ease-in về 0.06 + nút ép bật lại 3f | sụp là "đoạn nói này đã bị thu đi"; mờ dần không đọc ra ngữ nghĩa gửi |
| Nhịp phiên âm | frame xuất hiện của từ = điểm bắt đầu âm tiết của từ đó (trong đoạn rise của đường bao), 8f từ mờ sang đặc | từ ra sớm hơn sóng đọc thành phụ đề trước âm thanh; muộn hơn 10f trở lên đọc thành nhận dạng trễ |
| Thu vào bong bóng | 22f EASE.swift dịch lên + thu về 0.72, nền bong bóng / chữ trắng 10f theo sau | chỉ mờ phiên âm thì không đọc ra "đã gửi đi" |

## Lỗi đã gặp
- Demo được chỉnh trên nền sáng ấm của storyboard dictation bằng giọng nói của brand mẫu (dòng "… is listening") — tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến,
  lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- **Khi có track âm thanh thì sóng phải theo giọng người**: video nếu có lồng lời dẫn/giọng người thật, đoạn nói dừng của đường bao phải căn với nói dừng của track, lệch một giây là lộ; video nhạc nền không có giọng người mới dùng được đường bao tổng hợp thuần
- Demo là viên thuốc nền sáng trắng ấm đặc (highlight trong 1.5px phía trên + hai lớp bóng hạ cánh); video nền tối đổi thành viên thuốc kính viền gradient 1.5px là được, tham số sóng âm không đổi
- Micro đã là icon tuyến tính SVG (chỗ giữ emoji + grayscale ban đầu đã thay), thực chiến theo thư viện icon thương hiệu thay là được
- Âm thanh: hình của thẻ này chính là "hình dạng của âm thanh", lồng giọng người là thuận nhất; nút gửi một tiếng pop nhẹ + sụp xuống phối âm trượt xuống ngắn

## Mã tham khảo
demos/interaction/voice-waveform-live/
(VoiceWaveformLive.tsx)
Nguồn bản gốc: raycast-teams 19.5–26.0s
