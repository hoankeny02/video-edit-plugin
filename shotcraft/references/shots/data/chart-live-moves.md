---
name: chart-live-moves
Mô tả: Ba kiểu biểu đồ sống: oscilloscope-stream dòng dao động ký (đầu phải đường cong ghi theo thời gian thực + gai đột phát), unit-dot-swarm-regroup tổ chức lại ma trận chấm (đàn chấm di cư ba màn gom thành con số), axis-rescale-shock trục nổ tung đặt lại tỷ lệ (giá trị mới lao ra khỏi khung buộc trục y đặt lại tỷ lệ)
Dùng cho: Đoạn kể chuyện dữ liệu; lần lượt nói về "tính thời gian thực", "mỗi con số là một con người", "tăng trưởng không chứa vừa"
Thời lượng: mỗi kiểu 165–192f (5.5–6.4s)
Năng lượng: khá cao (dữ liệu chính là cốt truyện)
---

## Ý đồ
Biểu đồ không phải hình minh hoạ mà là cốt truyện. Tiền đề chung của ba kiểu (tiền lệ đo thực): **phải trong ngữ cảnh biểu đồ thật**:
nhãn trục thật/dữ liệu thật/văn bản thật, thanh giữ chỗ thang xám không đo ra được sức biểu đạt của kể chuyện dữ liệu.
A dòng dao động ký: điểm ghi của đường cong ghim ở đầu phải lên xuống, dữ liệu cũ chảy ra khỏi khung bên trái, giữa chừng một lần
gai đột phát (biên độ 2.2×, số đọc nhảy lớn đổi sang màu nhấn): "thời gian thực" không cần nói ra miệng, lại còn có sự kiện;
B tổ chức lại ma trận chấm: 320 chấm (mỗi chấm ≈40 renders) rải rác→gom ba cụm (nổi nhãn thật Promo/Launch film/
Explainer)→xếp hàng thành cột (nhãn trục thật)→gom thành số lớn ma trận chấm "12,847":
cùng một lô chấm, người xem có thể theo một chấm nào đó nhìn nó về hàng;
C trục nổ: đường gấp khúc leo bình thường, giá trị mới đâm thủng đường tham chiếu trần biểu đồ lao ra 226px (nét đậm màu nhấn
cắm vào vùng tiêu đề, đâm vào số KPI trên phải), dừng nửa nhịp, trục y "xoẹt" một cái đặt lại tỷ lệ (vạch cũ bay ra/vạch mới trượt vào/lưới
dày lên/đường cũ bị ép dẹt thành đường chân trời), giá trị mới rơi về + bật nhãn giá trị thật: dùng "trục toạ độ không chứa nổi" để diễn tăng trưởng.

## Chọn kiểu (ba kiểu)
| Kiểu | Động tác cốt lõi | Dùng cho |
|----|----------|------|
| A oscilloscope-stream | Cửa sổ lấy mẫu dịch 8px/f + gai xung Gauss (có điềm báo/dư chấn) + phanh dừng đứng yên thật + sau phanh đẩy chậm về phía gai | Sản phẩm giám sát/thời gian thực: hệ thống "đang sống" |
| B unit-dot-swarm-regroup | Ba màn spring di cư lệch nhịp (stiffness 150, damping 13, lệch 8f), cụm xếp sát theo xoắn ốc hoa hướng dương, màn cuối ma trận chấm ghép thành con số | Kể chuyện lượng người dùng/cơ cấu: "mỗi chấm là một con người" |
| C axis-rescale-shock | Lao ra khỏi trần 226px (khe nứt đường tham chiếu + mảnh vụn) + đặt lại tỷ lệ ba liên động (đổi vạch/dày lưới/ép dẹt đường cũ) + rung 10px | Điểm sáng của đường tăng trưởng: "off the charts" theo nghĩa đen |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Ngữ cảnh thật | tiêu đề thật/nhãn trục thật/đơn vị thật/số đọc thật | **Tiền đề vào thư viện**: bản thang xám cả ba điều đều bị loại, đổi sang ngữ cảnh thật thì đều đạt |
| Màu nhân vật chính | màu nhấn đánh dấu sự kiện/nhân vật chính (demo: A gai san hô đỏ, B cụm Launch film xanh cobalt, C đoạn nổ đất nung) | Toàn xám thì không đọc ra "đâu là trọng điểm" |
| A tốc độ chảy | 8px/f | 5.5 đã cảm nhận được, 8 rõ ràng hơn; dạng sóng là hàm thuần cấm ngẫu nhiên |
| B số chấm/đường kính chấm | 320 / đường kính 20px (khi di cư kéo thành viên thuốc theo tốc độ, trần +20px) | Chấm quá ít ghép không ra số, quá nhỏ không thấy cá thể; kéo giãn quá dài thì nhoè thành một mảng |
| C biên độ lao ra | 226px ngoài đường tham chiếu trần | Bản 80px chưa đủ "nổ"; cắm thật vào vùng tiêu đề mới có cảm giác sự cố |
| Kết | Cả ba kiểu đều phải đứng yên thật ≥36f | Biểu đồ dữ liệu trôi đuôi đọc thành chưa chiếu xong |

## Lỗi đã gặp
- Demo được chỉnh bằng dữ liệu render minh hoạ của brand mẫu (A màn dao động ký xanh đậm · fps của trang trại render, B infographic trắng sứ · lượng render theo loại phim,
  C poster Thuỵ Sĩ màu cát · lượng render theo tháng), con số chỉ là minh hoạ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến, lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Số đọc / vạch / nhãn của cả ba kiểu đều làm theo cỡ chữ video thành phẩm (≥32px, số đọc chính 120–176px); biểu đồ phủ kín khung hình chứ không co lại trong thẻ
- Ba kiểu là ba thủ pháp độc lập không phải combo: cùng một video dùng từ hai kiểu trở lên thì mỗi kiểu ≤1 lần và lệch đoạn
- Sự kiện gai của A, đặt lại tỷ lệ của C chỉ được xảy ra một lần; lặp là rẻ tiền
- Chữ số màn cuối của B phải tính tay trước (số chấm = số điểm vị trí dùng hết mới gọn; mã tham khảo dùng khung xương nét đơn lấy mẫu độ dài cung đều, pháp tuyến hai hàng, vừa đúng 320 chấm không chồng nhau)
- Phân công với dataviz-landscape-open (mở đầu bằng cảnh quan dữ liệu trừu tượng): thẻ đó là không khí mở đầu,
  ba kiểu này là luận chứng dữ liệu cụ thể trong đoạn
- Âm thanh: gai của A một tiếng tick cảnh báo; mỗi màn di cư của B một tiếng whoosh; C lao ra khỏi khung
  một tiếng riser, đặt lại tỷ lệ một tiếng "xoạt"

## Mã tham khảo
demos/data/chart-live-moves/
(AxisRescaleShockV2.tsx / OscilloscopeStreamV2.tsx / UnitDotSwarmRegroupV2.tsx)
