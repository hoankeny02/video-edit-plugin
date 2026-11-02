---
name: spotlight-sweep-moves
Mô tả: Ba kiểu đèn rọi hiện hình trong cảnh tối: A quét đánh thức giấc ngủ (ánh sáng tới thì sáng, ánh sáng đi thì tối), B tràn sáng sát mép lia ngang (ánh sáng tím sát mép UI thấm vào + đèn rọi tốc độ đều dịch sang phải), C hiện hình tốc độ đều từ góc (đèn rọi xuyên tâm từ góc nở đều thắp sáng toàn màn hình); trình diễn UI "ánh sáng là kể chuyện" trong cảnh đen
Dùng cho: Trong video thương hiệu tông tối giới thiệu lần lượt các bảng UI/khu vực chức năng; mở đầu cảnh đen "thắp sáng" giao diện ra mắt; chuyển cảnh bằng ánh sáng giữa các đoạn
Thời lượng: một kiểu 3.5–4.5s; A/B có thể nối thành đoạn tham quan
Năng lượng: trung bình thấp (tiết chế, bí ẩn, điểm nổ ở khoảnh khắc "sáng lên")
Nhãn: ui-entrance, transition
---

## Ý đồ
Trong cảnh đen người xem chỉ thấy được thứ mà ánh sáng cho thấy: đèn rọi vừa là chiếu sáng, vừa là đường máy và dựng phim:
ánh sáng tới đâu chỗ đó ra mắt, ánh sáng đi là hạ màn. Ba kiểu dùng chung danh tính "đường sáng quầng tím sát mép"
(đường sáng đi sát viền UI/logo/mép trên, quầng phải sáng và mờ, là ánh sáng đang
"vuốt ve" giao diện chứ không phải animation vẽ viền). Điểm sống còn là **tốc độ đều**: dịch chuyển/nở của đèn rọi
strict linear: easing làm ánh sáng có "ý đồ", tốc độ đều mới đọc thành đèn pha quét cơ học
(tiền lệ kiểu C: linear nhưng giá trị cuối bán kính quá lớn = 1/4 đầu đã bão hoà, cảm giác vẫn không đều).

## Cốt lõi chuyển động
**A quét đánh thức giấc ngủ** (glow-wake-sleep-panel): mặt nạ hiện hình radial đi theo đầu sáng từ trái
sang phải tốc độ đều, ngoài phạm vi đen hoàn toàn; đường sáng tím sát mép trên ba lớp quầng (blur26 mờ rộng+
blur9 lớp giữa+lõi sáng+lớp lệch hồng) đi đồng bộ cùng ánh sáng quét, khi qua logo thì boxShadow
viền sáng, đến mép phải thì thắp sáng vệt sáng dọc còn lại; đoạn cuối ánh sáng đi, bảng chìm lại vào bóng tối: có tỉnh có ngủ.
**B tràn sáng sát mép lia ngang** (slide-spotlight-pan): đường sáng neo vào mép bảng (trước tiên quanh
mép dọc góc trên trái, sau góc rẽ thì đi ngang dọc mép trên), quầng tím nhuộm thấm vào phía trong mép trên của UI (ánh sáng thấm từ
mép vào giao diện); đầu đèn rọi tốc độ đều dịch sang phải để hiện hình, bảng đồng thời tốc độ đều trượt sang trái = cảm giác máy quay lia phải.
**C hiện hình tốc độ đều từ góc** (corner-spotlight-reveal): bán kính đèn rọi xuyên tâm ở góc trên trái
nở strict linear, chiếu tới thì hiện hình, chưa chiếu tới thì chìm đen, cuối cùng sáng toàn bộ (ánh sáng là chuyển cảnh).

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Dịch chuyển/nở của đèn rọi | cả đoạn linear, không easing | **Tốc độ đều là điểm sống còn**: cả đoạn không easing; thêm ease đọc thành ánh sáng có ý đồ chủ quan |
| Giá trị cuối bán kính của C | vừa đúng phủ toàn màn hình ở cuối đoạn (1300@1080p/100f) | Giá trị cuối quá lớn = bão hoà sớm, đều giả: lấy mẫu độ sáng phải leo mượt cả đoạn (đo thực 8/46/101/…/238) |
| Quầng đường sáng sát mép | 3–4 lớp (blur26+blur9+lõi sáng+lệch hồng) | Ít lớp đọc thành viền nét mảnh; quầng phải đủ sáng đủ mờ mới là "ánh sáng" |
| Neo đường sáng | bám sát mép UI/mép trên/logo | Đường sáng rời mép lơ lửng = mất ngữ nghĩa "vuốt ve giao diện" (tiền lệ làm lại kiểu A: mất định vị, ánh sáng tím chạy xuống mép dưới) |
| Mặt nạ hiện hình | gradient radial mép cứng hơi mờ (feather ~15%) | Mép quá cứng giống mặt nạ tròn; quá mờ thì không có ranh giới "chiếu tới/chưa chiếu tới" |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Phân công với light-play-moves: thẻ đó là vở diễn ánh bóng
  trên phần tử/chữ (sheen/quầng thở); thẻ này ánh sáng là **đường máy và dựng phim** (hiện hình/hạ màn/chuyển cảnh),
  ánh sáng quyết định người xem nhìn gì
- Tiền lệ làm lại ba kiểu: đèn rọi quét qua phải có đường sáng sát mép đi cùng (v1 chỉ có mặt nạ hiện hình bị cắt
  "sửa rồi xem lại": đèn rọi trần không có danh tính, ánh sáng tím sát mép mới là chữ ký của thủ pháp này)
- Phim gốc (clickup-30) đường sáng ở góc rẽ có một khoảnh khắc tán sắc cầu vồng, demo chưa làm; thực chiến có thể
  thêm lớp tán sắc 1–2f ở frame góc rẽ để tăng chất

## Mã tham khảo
demos/effects/spotlight-sweep-moves/
(CornerSpotlightReveal.tsx / GlowWakeSleepPanel.tsx / SlideSpotlightPan.tsx)
Nguồn phim gốc: clickup-30.mp4
