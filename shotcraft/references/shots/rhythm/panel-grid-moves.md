---
name: panel-grid-moves
Mô tả: Nhịp phân ô — comic-panel-split khung truyện tranh xéo bổ ra ba góc máy của cùng một chủ thể, tách tách tách ba ô đóng băng rồi cạnh xéo của ô cuối nuốt màn hình thành poster
Dùng cho: Lấy "ô" làm máy đếm nhịp: cùng chủ thể nhiều góc máy đóng băng xếp song song, từng ô bám nhịp bổ ra; ăn điểm nhịp
Thời lượng: 156f ≈5.2s (chụp bên toàn màn hình 20f + ba nhát phân ô đóng băng + nuốt màn hình + hold poster)
Năng lượng: khá cao
Nhãn: ui-entrance
---

## Ý đồ
Khác biệt với wall-reveal-moves là mỏ neo định vị của thẻ này: thẻ kia là "cả bức tường vào cảnh thế nào"
(hé lộ một lần), thẻ này là "ô làm máy đếm nhịp thế nào" — phân ô xảy ra trên nhịp, ô đổi là tiếng trống.
A là ghép: khung hình bị ba nhát khe xéo tách tách bổ ra, cùng một sản phẩm ba góc máy đồng thời đóng băng,
dừng một nhịp rồi cạnh xéo của ô cuối quét qua nuốt cả màn hình — ngôn ngữ chia màn của Scott Pilgrim.
Hợp với sản phẩm đơn nhiều góc nhìn (demo: một ống kính tiêu cự cố định khắc tên brand mẫu, ba ô khung lời dẫn đánh số
«Shot 01 / 02 / 03», nuốt màn hình xong hạ thành poster «Craft the shot.»).

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A comic-panel-split | Chụp bên 3/4 toàn màn hình 20f → ba nhát khe xéo 12° mỗi 4f một nhát bổ từ trên xuống, ô tương ứng cắt cứng bật vào (5f scale 1.07→1 + chớp trắng); ba ô = cùng một chủ thể toàn thân / cận cảnh bộ phận / macro; đóng băng 29f dựa vào hành động của chính chủ thể để giữ sống; ô cuối 2f kéo ngược + 14f quét màn hình nuốt cả màn thành poster | Cùng chủ thể nhiều góc nhìn xếp song song; đoạn cảm giác truyện tranh |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A khe xéo | SVG hai đường: viền mực + lõi giấy kem (tổng rộng 18px), góc xéo 12°, mỗi nhát 3f vẽ từ trên xuống | lõi giấy của khe xéo là điểm sống còn của cảm giác truyện tranh; khe thẳng đọc thành công cụ chia màn |
| A giữ sống | lúc đóng băng chủ thể tự động: vòng lấy nét xoay 26°, lá khẩu thu lại, ô toàn thân đẩy gần cực chậm | ba ô tĩnh hết đọc thành ghép ảnh chụp màn hình; "ống kính đang làm việc" có nội dung hơn đẩy chậm |
| A khung lời dẫn | nền kem + viền mực 4px + bóng đổ cứng 7px, nghiêng -2° bật vào kiểu đóng dấu, sống trong ô và bị ô che đi | điểm neo thứ hai của ngôn ngữ truyện tranh; nổi phía trên ô sẽ lộ |
| Kết thúc | sau khi dòng chữ cuối hé lộ xong ~50f hold poster (chỉ giữ đẩy gần cực chậm 1.5%) | R1; frame gỡ mask và giá trị cuối của nuốt màn hình căn từng pixel để chống nhảy |

## Lỗi đã gặp
- Demo được chỉnh trên nội dung hư cấu (ống kính vector) —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Ba ô phải là **cùng một chủ thể ở các góc máy khác nhau** — ba ô nhét nội dung khác nhau đọc thành bố cục
  bento không phải phân ô truyện tranh, ngữ nghĩa tản mất
- Ăn điểm nhịp, phụ thuộc mạnh vào âm thanh: từng ô tách tách ba tiếng (sound-design §4.5); phân ô không bám nhịp chỉ là hoạt ảnh bố cục
- Chủ thể vẽ bằng SVG vector (hoặc tư liệu độ phân giải cao): ba góc máy phóng đại tối đa 2.45x,
  ảnh chụp bitmap phóng lên sẽ mờ (Q2)
- Cùng video phân ô ≤1 đoạn — ngôn ngữ ô nhận diện quá mạnh, hai đoạn sẽ va nhau

## Mã tham khảo
demos/rhythm/panel-grid-moves/
(ComicPanelSplit.tsx)
