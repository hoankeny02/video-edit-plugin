---
name: integration-hub-map
Mô tả: Trang cũ lật nhanh 180° một lần (cạnh bên loé sáng tức thì) rơi thành trang trung tâm mới, năm icon app tích hợp nảy hiện cùng khung, ngay sau đó năm ống sáng cầu vồng cùng khung nối đủ, xung vận chuyển trong ống chảy liên tục — "lật sang trang mới, hệ sinh thái cùng kết nối"
Dùng cho: Đoạn năng lực tích hợp/hệ sinh thái (một sản phẩm nối tất cả); câu chuyện làm mới phiên bản (trang cũ lật thành trang mới); cao trào tính năng tông neon nền tối
Thời lượng: tiền đà ~0.5s + lật nhanh ~1.2s + icon hiện đồng loạt → ống sáng nối đồng loạt hai nhịp ~0.7s + thở vận chuyển ≥1.5s; cả đoạn 4.5–5s
Năng lượng: khá cao (lật là điểm nổ, đoạn vận chuyển là dư âm)
Nhãn: effects
---

## Ý đồ
Lật là "đổi thời đại": trang tài liệu cũ lật nguyên 180° thành trang trung tâm mới — phải là lật trọn vẹn chứ không phải xoay một góc (tiền lệ),
động tác lật **nhanh + giảm tốc ở đoạn cuối**, một hơi hoàn tất không dừng khúc ("đều tốc"
tiền lệ: người dùng nói đều tốc là không dừng, không phải linear theo nghĩa đen;
bản dừng ở cạnh bên 90° bị loại). Khoảnh khắc cạnh bên chỉ "loé một cái" (xung 1–3f,
bệ quầng sáng dài bị loại). Kết nối là **hai nhịp**: năm icon nảy hiện cùng khung (nhịp một) → năm
ống cùng khung bắt đầu vẽ nối đủ (nhịp hai) — đồng đều mới đọc là "hệ sinh thái vào đúng một lần";
nối lệch nhịp từng cái thì đọc là đàm phán từng người (hai vòng bị loại). Thông rồi thì xung sáng trong ống sáng
liên tục lặp theo hướng icon → trung tâm, "cảm giác vận chuyển" là sự sống của trạng thái cuối.

## Cốt lõi chuyển động
- Lật: rotateY 0→180°, 35f, Easing.out(cubic) (41% thời gian đầu hoàn thành
  80% góc, đoạn cuối giảm tốc dài hạ cánh nhẹ), thẻ hai mặt (mặt trước trang cũ/mặt sau trang mới)
- Cạnh bên loé tức thì: khoảnh khắc ~90° xung bloom 2f (0→1→0.25→0, về 0 trong 4f)
- Kết nối hai nhịp: năm icon tIcon cùng khung (trang lật yên +3f) nảy hiện; +10f năm ống
  tPipe cùng khung bắt đầu vẽ, 9f cùng dài ra sáng hết
- Xung vận chuyển: đốm sáng dash của ống sáng lặp theo hướng icon→trung tâm
  (tốc độ ~4.6px/f, pha các ống lệch nhau), khi nối thông hết thì trang trung tâm thở nhẹ
- Nền: nhiễu nền tím tối + hình chữ nhật neon nổi lên làm nền trường

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Thời lượng lật | 35f (từng 70f bị bác "nhanh gấp đôi nữa") | <24f không đọc ra hai mặt; tỉ lệ giảm tốc đoạn cuối ~60% thời gian đi 20% góc |
| Đường cong lật | ease-out đơn điệu không dừng | Bản dừng/chia đoạn ở cạnh bên bị bác; linear nghiêm ngặt khởi dừng cứng cũng bị bác — lật nhanh cuối chậm |
| Loé cạnh bên | xung 2f, về 0 trong 4f | Bệ quầng sáng dài bị bác "loé một cái là được" |
| Nhịp kết nối | hai nhịp: icon cùng khung → +10f ống sáng cùng khung | Nối lệch nhịp từng cái hai vòng bị bác "hiện cùng lúc, rồi nối cùng lúc"; khoảng giữa hai nhịp <6f thì đọc là một nhịp |
| Ống sáng mọc | 9f cùng dài ra | Bản 18f hơi chậm; các ống dài khác nhau nhưng cùng khung tới nơi (chuẩn hoá theo len của mỗi ống) |
| Xung vận chuyển | ~4.6px/f lặp, pha lệch | Đường nối tĩnh = không có "cảm giác vận chuyển" (tiền lệ); cùng pha đọc là nhấp nháy |

## Lỗi đã gặp
- demo được chỉnh qua trên tư liệu thang xám/giữ chỗ — thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Chuỗi tiền lệ về thời gian được ghi lại đầy đủ: nối vào lệch nhịp ×2 bị bác → ống đồng đều icon lệch nhịp bị bác →
  hai nhịp mới qua. "Đồng thời" là căn cước nhịp của thẻ này
- Phân công với glow-flyline-moves: thẻ đó là màn diễn hiệu ứng sáng của chính đường bay; thẻ này là
  cấu trúc kể chuyện lật + kết nối hai nhịp + vận chuyển, ống sáng chỉ là phần tử
- Phân công với canvas-materialize-moves: thẻ đó là thực thể hoá phần tử canvas; thẻ này
  cốt lõi là nghĩa "đổi đời" của "trang cũ lật thành trang mới"
- Triển khai thẻ hai mặt: đường ngang/dọc có bbox=0 sẽ làm filter/gradient SVG mất hiệu lực (tiền lệ ba ống
  biến mất), gradient của đường ống dùng userSpaceOnUse định nghĩa riêng cho mỗi ống

## Mã tham khảo
demos/ui-entrance/integration-hub-map/
(IntegrationHubMap.tsx)
Nguồn phim gốc: clickup-30.mp4
