---
name: scanline-assemble-flyin
Mô tả: Cảnh mở đầu là một bảng bản vẽ blueprint chỉ có lưới và các ô giữ chỗ nét đứt, một đường quét sáng lướt từ trên xuống; quét tới ô nào thì thành phần ở đó bay vào từ ngoài khung, vượt đích rồi khớp, kèm vệt mờ có hướng và nhãn góc cắn khớp khi hạ xuống; quét hết trang thì vừa đúng lắp xong
Dùng cho: Cảnh mở đầu "trang tự sinh ra"; demo cốt lõi của sản phẩm AI dựng web/tự động dàn trang; kể chuyện năng lực từ trống đến thành phẩm
Thời lượng: khoảng 5.2s (156f@30fps)
Năng lượng: khá cao (đường quét thì ổn định, nhưng mỗi lần thành phần bay vào là một điểm nổ, mật độ tăng dần)
---

## Ý đồ
Để việc "trang được sinh ra" có một thứ tự thi công đáng tin: đường quét là thanh tiến độ thi công,
thành phần bay từ ngoài khung vào khớp là động tác thi công. Mấu chốt là **khoảnh khắc quét xong vừa đúng lắp xong khối cuối cùng**:
đường quét thu công sớm hoặc thành phần lê đuôi đều làm quan hệ nhân quả "quét điều khiển lắp ráp" tan rã.

## Cốt lõi chuyển động
- Frame đầu tiên đã là "bản vẽ thi công" hoàn chỉnh: lưới blueprint toàn màn hình (đường mảnh 24px α.045 + đường chính 120px α.085), khung ngoài nét đứt của bảng vẽ 1640×860
  và chú thích chiều rộng, ô giữ chỗ nét đứt của từng thành phần (kèm nhãn nhỏ kiểu `H1 820×250`): người xem trước tiên thấy "sắp lắp gì, lắp ở đâu"
- Đường quét 8→92f **tốc độ đều nghiêm ngặt** đi trong bảng vẽ y −20→880: lõi trắng + ba lớp quầng xanh điện, hai đầu mỗi bên ra khỏi bảng 60px mờ dần;
  lưới 180px phía sau đường được chiếu sáng, và **màu nền trang được "quét" ra** (mask bề mặt bảng vẽ đi xuống theo đường quét)
- Frame hạ xuống tính ngược từ mép dưới của ô: `land = frameAtY(y + h)`, sắp theo mép dưới rồi kẹp khoảng cách tối thiểu 4f; bay 14f **xuất phát sớm**,
  thành phần và đường quét đến vị trí cùng lúc. Demo đo thực tế NAV 19f · BADGE 29f · H1 55f · BODY 66f · MEDIA 75f · CTA 79f · STATS 88f
- 7 thành phần mỗi cái có điểm xuất phát ngoài khung: điều hướng từ trên (0,−260), huy hiệu / H1 / văn bản từ trái (−620…−980), thẻ media từ phải (+900,+80, 6°),
  CTA / hàng số liệu từ dưới (+420…+460); `EASE.overshoot` vượt ~8% rồi khớp, xoay ±2–7° về 0 đồng bộ
- Khi chuyển động thì tính tốc độ bằng sai phân tâm tư thế, `SpeedBlur` kéo bóng theo hướng bay (0.32×tốc độ, ≤18px), hạ xuống 4f sau thì xoá về 0
- Hạ xuống: đường nét đứt của ô giữ chỗ biến mất trong 4f; bốn góc L xanh điện (dài cánh 22px) từ nở ngoài 20px cắn vào 10px, `land+1→+4` sáng, `+5→+14` thu;
  thanh điều hướng rộng đủ thì không thêm
- Hàng trạng thái `BLOCKS 0n / 07` + đồng hồ bấm giờ chạy thực; sau khi khối cuối hạ xuống thì chuyển `✓ BUILT`, đồng hồ đứng lại, lưới blueprint lui về 30%,
  thẻ media (cảnh quay mẫu thiên hà) sáng lên một bậc, sau đó ~50f hold

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Đường quét | 84f tốc độ đều, bảng vẽ y −20→880 | Thời điểm thu công phải hơi muộn hơn khối cuối hạ xuống, mới đọc thành "quét xong là lắp xong" |
| Quy đổi kích hoạt | land = SCAN0 + (y+h−Y0)/(Y1−Y0)·(SCAN1−SCAN0) | Đổi cửa sổ quét chỉ đổi bốn hằng; thời lượng bay FLIGHT là lượng xuất phát sớm, bỏ đi thì thành "quét qua rồi mới động" |
| Khoảng cách tối thiểu | prev + 4f | MEDIA / CTA có mép dưới gần nhau sẽ hạ cùng lúc; kẹp rồi mới có mật độ "từng khối một" |
| Dịch chuyển bay vào | ngoài khung 260–980px, định theo phương vị của thành phần | Dịch chuyển dưới 200px đọc thành "rung một cái vào vị trí", không phải từ ngoài khung tới |
| Xoay bay vào | ±2–7° | Quá 12° đọc thành "lăn", lúc khớp không êm |
| Easing bay vào | EASE.overshoot, 14f | Vượt đích là cảm giác "hút khớp"; ease-out thuần thì thành trượt vào |
| Vệt mờ | SpeedBlur có hướng 0.32×tốc độ, ≤18px, chốt xong xoá về 0 | blur đẳng hướng đọc thành mất nét chứ không phải tốc độ; không xoá thì còn một lớp mờ vĩnh viễn |
| Nhãn góc khi hạ | nở ngoài 20→10px, dài cánh 22px, 3f sáng / 9f hạ | Nhãn góc là vật thay thế thính giác cho "cắn khớp"; cả vòng viền loé khung đọc như khung debug, và 7 lần đồng loạt vi phạm Q4 |

## Lỗi đã gặp
- **Thời điểm kích hoạt gắn với box ô giữ chỗ trong PLAN**: đổi mẫu trang thì box của từng thành phần phải đo lại, nếu không thành phần bay vào trước khi đường quét tới
- Thành phần trong `Fly` định vị tuyệt đối lấy ô giữ chỗ làm gốc; lớp nhãn góc là SVG bên trong thành phần (overflow:visible),
  nếu bản thân thành phần `overflow:hidden` thì sẽ cắt mất nhãn góc nở ngoài: việc cắt của thẻ media đặt ở lớp trong
- Màu nền trang "quét ra" dùng linear-gradient mask của bề mặt bảng vẽ (theo y của đường quét), lưới blueprint là một lớp khác;
  hai lớp đều đi theo đường quét, đừng mask luôn lưới, nếu không phía dưới đường quét thành đen chết
- Dùng chung logic "đường quét là nhân quả" với `scanline-annotate-focus`; hai thẻ có thể nối tiếp (lắp ráp trước, phân tích sau),
  nhưng đường quét phải đổi hướng hoặc chừa khoảng trống, nếu không đọc thành lặp
- Nội dung trang là landing page của brand mẫu (điều hướng gồm logo + chữ tên brand mẫu, H1 "Shoot the / launch film.", thẻ cảnh quay mẫu), màu nhấn (xanh điện / xanh lơ) lấy từ LOOKS.midnight, đổi skin chỉ cần đổi L

## Mã tham khảo
demos/effects/scanline-assemble-flyin/
(ScanlineAssembleFlyin.tsx)
