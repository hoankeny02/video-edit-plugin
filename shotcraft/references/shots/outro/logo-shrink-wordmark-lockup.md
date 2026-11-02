---
name: logo-shrink-wordmark-lockup
Mô tả: Vòng lớn có khe cắt neon thu nhanh thành chữ O trắng đặc nhỏ ở giữa, lúc vượt đích phanh thì đổi sang logo brand mẫu, icon dịch sang trái nhường chỗ, các chữ cái của chữ hiệu lần lượt trượt vào hoàn thành lockup, kết bằng khẩu hiệu màu nhấn
Dùng cho: Trang điểm thương hiệu ở cuối phim: từ năng lượng đồ hoạ đầy màn hình thu về lockup chuẩn "icon + chữ hiệu + khẩu hiệu"
Thời lượng: khoảng 4.4s (132f@30fps; thu 0.1–1.2s · nhường chỗ 1.5–2.1s · chữ cái 2–2.7s · khẩu hiệu 3.2–3.7s)
Năng lượng: trung bình (đoạn thu có sức xung kích, tổng thể là nhịp chốt trầm ổn)
---

## Ý đồ
Động tác "đóng dấu" ở cuối phim: vòng neon lớn đầy màn hình mang năng lượng sụp thành một icon nhỏ, khe cắt liền lại, chuyển sang trắng thuần (từ trạng thái trình diễn sang trạng thái chuẩn), rồi theo quy chuẩn lockup thương hiệu từng bước vào vị trí: icon nhường chỗ, chữ hiệu vào cảnh, khẩu hiệu chốt. Người xem thấy thương hiệu từ trong chuyển động "đứng vững".

## Cốt lõi chuyển động
- Đường cong thu chính: scale 5.4→1 (t=0.02–0.28, inOutCubic), t=0.26–0.37 chồng vượt đích phanh `sin(π)*0.06`: khoảnh khắc tới vị trí phình 6% rồi hạ lại, "dừng gấp có quán tính"
- Khe lành lại và đổi màu cùng đường với thu (t=0.10–0.28): lớp quầng neon mờ dần, nét viền từ #dfe9ff qua nửa chặng chuyển sang #fff, chữ O trắng đặc hiện dần: ba lớp chéo nhau hoàn tất trong quá trình thu nhỏ, lúc vào vị trí đã là logo trắng sạch
- t=0.24–0.32 chữ O trắng cross-fade sang logo brand mẫu (bản trắng đảo, cùng nhịp với phanh, sóng xung kích; lúc đổi logo đã thu về kích thước cuối); vòng xoay ở lớp trong, lớp ngoài chứa logo chỉ co giãn không xoay: góc xiên luôn không đổi
- t=0.34–0.47 cả icon dịch sang trái nhường chỗ (inOutCubic, −90.5px = một nửa chiều rộng cả cụm lockup trừ nửa icon), chừa nửa phải của trục giữa cho chữ hiệu
- Chữ hiệu là tên brand mẫu (15 ký tự, 22px / 700, toàn chữ thường) trượt vào theo stagger `0.46 + i*(0.24/15)`: opacity 0→1 + translateX 8px→0, mỗi chữ 0.10 thời lượng outCubic
- Khẩu hiệu là câu ngắn thương hiệu `FRAME MOTION. CRAFT THE SHOT.` (màu nhấn `ACCENT`, 12.5px giãn chữ rộng) t=0.72–0.84 cả dòng mờ hiện, không từng ký tự: thứ bậc thấp hơn chữ hiệu một bậc

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Biên độ thu | scale 5.4→1 | Tỷ lệ đầu quyết định "từ đầy cỡ nào thu về nhỏ cỡ nào"; <3 thì thiếu sức xung kích, >7 thì trạng thái đầu nhoè ra khỏi khung |
| Vượt đích phanh | +6%, đường bao sin 0.26–0.37 | Cắt đi thì đọc thành đóng băng cứng; >10% thành thạch |
| Cửa sổ lành | 0.10–0.28 (đồng bộ với thu) | Lành phải hoàn tất trước khi vào vị trí: vào vị trí rồi còn đổi màu đọc thành "chưa chuẩn bị xong" |
| Dịch trái nhường chỗ | −90.5px (suy ra từ `WORD_W`/`GAP`/`ICON`), 0.34–0.47 | Nối gần như liền với chữ cái vào đầu tiên (0.46), kéo giãn khoảng cách sẽ có cảm giác "chờ không" |
| stagger chữ cái | `(0.7-0.46)/n` (15 ký tự = 0.016/chữ), mỗi chữ 0.10 thời lượng | Từ ngắn 5 chữ có thể nới lên 0.035/chữ; nhiều chữ thì tính ngược khoảng cách theo `(0.7-0.46)/n` để đảm bảo tất cả xuất phát trước 0.7 |
| Khẩu hiệu vào | 0.72–0.84 cả dòng mờ hiện | Cố ý không từng ký tự: khẩu hiệu là chú thích không phải nhân vật chính; hằng `ACCENT` đổi sang màu dự án |

## Lỗi đã gặp
- `WORDMARK` = `BRAND.name`, khẩu hiệu = `PITCH.en.motto`; khi đổi chữ thương hiệu thì nhịp stagger chữ cái phụ thuộc số chữ (đã tự tính ngược theo số chữ), số ký tự khẩu hiệu thay đổi thì chỉnh giãn chữ đồng bộ, nếu không dàn trang giãn chữ rộng sẽ tràn hoặc quá thưa
- Icon là cấu trúc hai lớp "trạng thái trình diễn→trạng thái chuẩn": vòng khe cắt hai cung SVG (quầng/màu) lành thành chữ O trắng, lúc phanh lại cross-fade sang logo brand mẫu (trạng thái tinh khiết, không thêm quầng); đổi sang logo khác cũng đừng để logo xoay theo vòng
- Lượng dịch trái ghép đôi với chiều rộng chữ hiệu: `WORD_W` là chiều rộng đo thực của hàng chữ hiệu (đổi font/cỡ chữ phải đo lại), `SHIFT` và mép trái hàng chữ cái `ROW_LEFT` đều suy ra từ đó, để cả lockup nằm giữa khung hình
- Sau khi kết thúc không thiết kế vòng lặp về chỗ cũ, dùng làm cảnh quay cuối của outro; cần lặp thì sau t=1 nối 1s frame tĩnh

## Mã tham khảo
demos/outro/logo-shrink-wordmark-lockup/
(LogoShrinkWordmarkLockup.tsx)
