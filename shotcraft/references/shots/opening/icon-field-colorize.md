---
name: icon-field-colorize
Mô tả: Lưới icon nhỏ thang xám hiện so le phủ kín màn hình, dừng một nhịp rồi nhiều dải ngang màu thương hiệu gợn sóng quét xuống cực nhanh lật cả khung — thẻ mở/đóng kiểu "bày đủ toàn cảnh tính năng trước, thương hiệu sáng lên trong tích tắc"
Dùng cho: Mở đầu trải rộng bề mặt năng lực sản phẩm (icon = vũ trụ tính năng) rồi một phát đóng màu thương hiệu; trang tập hợp tính năng, trình bày quy mô hệ sinh thái/tích hợp, đệm trước logo ở intro
Thời lượng: hiện ~45f so le + đứng yên ~10f + lật màu 12–45f + đứng yên trạng thái cuối; cả đoạn 3–6s (demo 170f: lật màu theo mức 30f + hạ tiêu đề + hold trạng thái cuối 1s)
Năng lượng: trung bình (hiện ra là dọn đường, khoảnh khắc lật màu là điểm nổ duy nhất)
Nhãn: ui-entrance, outro
---

## Ý đồ
Trước tiên dùng thang xám để bày đủ "nhiều" — hàng trăm icon nhỏ so le trôi vào phủ kín khung hình, thang xám đảm bảo
đọc như họa tiết nền không giành cảnh; dừng một nhịp để khán giả nhận ra "đã bày đầy", rồi màu thương hiệu
dưới dạng gợn sóng dải ngang quét qua cả khung cực nhanh, thế giới xám được thắp sáng trong tích tắc. Điểm sống còn là **lật màu không phải
lật cứng cùng frame**: bản gốc đo thực tế là trong ~0.5s nhiều đợt sóng màu lần lượt quét nhanh xuống
(xanh phủ cả khung trước, rồi cam/lục/đỏ lần lượt phủ các dải hàng thấp hơn), trạng thái cuối là bốn dải ngang màu phân tầng — cảm giác gợn sóng khiến "thắp sáng"
có hướng và có tốc độ, lật cứng chỉ đọc thành đổi một tấm hình.

## Cốt lõi chuyển động
- Trường icon: 150–200 icon nhỏ bố trí lưới (hàng xen kẽ lệch nửa ô), thang xám 3–4 mức
  ngẫu nhiên; mulberry32 quyết định phân nhóm/độ xám/hình dạng; demo đặt icon vào ô vuông bo góc kiểu phím bấm — trong nền tối
  thang xám = "phím tối chưa cấp điện" (nền đen ấm, viền sợi tóc, mép trên có ánh sáng, glyph xám tối),
  lật màu = cấp điện: cả khối thành khối màu phát sáng + glyph tối + vầng sáng cùng màu
- Lô hiện ra theo khoảng cách tới tâm khung (75%) + nhóm nhiễu, đọc như trải ra từ tâm ra ngoài
- Hiện ra: chia 10 lô mờ vào so le (giữa các lô 4.4f + rung trong lô ≤3f), mỗi icon mang
  nảy nhẹ 0.6→1.06→1 (overshoot một lần vọt quá rồi rơi về) + nổi lên 10px
- Đứng yên một nhịp (~18f): để "phủ kín" được đọc thấy; 10f cuối cả khung tối đi 12% để tích lực (hít vào), khi đợt sóng đầu tiên đến thì trở lại đầy đủ
- Lật màu: nhiều đợt sóng màu đẩy theo hàng, chênh hàng ~1.4f + nghiêng cột nhẹ 0.25f + mỗi icon ≤1.5f
  rung (mép sóng cắt chéo, không phải cả hàng cùng frame); mỗi đợt sóng từ hàng bắt đầu của chính nó phủ xuống,
  sóng sau phủ các dải hàng thấp hơn → trạng thái cuối là các dải ngang nhiều màu
- Lật màu một icon 4f: màu mới **từ trên xuống clip đổ đầy** phím (cùng hướng với sóng, không trộn độ trong suốt) + pop sin 1.22x,
  sau khi đổ đầy là một nháy trắng screen 5f + vầng sáng vọt quá, cho mép sóng chất "cấp điện"
- Ánh sáng tràn: mỗi hàng sáng lên xong thì sân khấu phía sau nhuộm một dải sáng ngang cùng màu (cường độ = tỷ lệ đã sáng của hàng đó), cả cánh đồng thật sự sáng lên
- Hạ tiêu đề: ánh sáng ổn định thì ở tâm dựng một lớp màn tối xuyên tâm (chỉ đè tâm, bốn quanh giữ ánh sáng), wordmark brand mẫu (vị trí tiêu đề phụ) + tiêu đề hai dòng 132px «Every shot, / one place.» nhô lên từng từ; dòng thứ hai đừng vượt bề rộng màn tối, nếu không mép chữ đè lên phím đang sáng

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Số icon | 170 (17×10 @1080p, khoảng cách ô 108×106, phím 66px) | <100 không đọc ra "cánh đồng"; >250 từng cái quá nhỏ, pop lật màu không nhìn thấy |
| Tổng thời gian hiện | ~48f (10 lô × 4.4f + lô cuối mờ vào 7f) | quá nhanh đọc thành chớp hiện; >60f khán giả không đợi nổi điểm nổ |
| Tổng thời gian lật màu | bản gốc ~12f xong cả khung; demo ~30f | càng nhanh càng bùng nổ; chỉ kéo dài ở bối cảnh dạy học/nhịp chậm |
| Số sóng và màu | 4 đợt, gradient bình minh cùng họ màu (vàng → hổ phách → cam → đỏ san hô) | 1 đợt = thắp sáng đơn sắc cũng đứng được; bốn màu khác sắc độ (xanh/cam/lục/đỏ) đọc thành cầu vồng, chia đoạn cùng họ màu giống thương hiệu hơn |
| Chênh hàng | 1.4f/hàng + nghiêng cột 0.25f | chênh hàng >3f thì sóng đọc thành máy quét từng hàng; 0 = lật cứng |
| Pop lật màu | sin 1.22x 4f + clip đổ đầy | không pop thì mép sóng không đọc ra; >1.4x các icon đánh nhau |

## Lỗi đã gặp
- Demo được chỉnh trên icon nét đơn giản vẽ tay —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Lật màu đừng dùng cross-fade độ trong suốt: màu ấm bán trong suốt đè trên nền tối sẽ đi qua một đoạn màu ô liu/xám vữa (tiền lệ), dùng clip lau vào;
  nháy trắng cũng phải đợi màu mới phủ đầy rồi mới khởi, nếu không nháy trắng trên lớp phủ bán trong suốt bị xám
- **Không được lật cứng cùng frame** — bản gốc kiểm tra dày frame xác nhận là nhiều đợt sóng quét nhanh (bear-app
  dày frame 25fps: xanh→cam/lục/đỏ xong trong khoảng 0.5s), lật cứng đọc thành đổi hình, không có cảm giác "thắp sáng"
- Icon cần hình nét đặc đơn giản nhận ra được (tim/sao/tia chớp/dấu tick…); khối màu trừu tượng không đọc ra
  ngữ nghĩa "vũ trụ tính năng"
- Phân công với theme-switch-moves: thẻ kia là chuyển chủ đề sáng tối của giao diện UI; thẻ này
  là thắp sáng màu thương hiệu của trường icon trang trí, không mang ngữ nghĩa giao diện

## Mã tham khảo
demos/opening/icon-field-colorize/
(IconFieldColorize.tsx)
Nguồn bản gốc: bear-app.mp4 ≈0.0–3.0s
