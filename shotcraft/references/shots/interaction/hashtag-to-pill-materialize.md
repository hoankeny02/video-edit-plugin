---
name: hashtag-to-pill-materialize
Mô tả: Từ chủ đề được gõ rồi thực thể hóa — gõ "#word" ở giữa (con trỏ đặc đỏ luôn sáng), cắt cứng 1 frame thành nhãn viên thuốc lớn rộng, hold rồi thu nhỏ dịch trái hạ xuống vị trí nhãn của trang, lại cắt cứng 1 frame hé lộ trang thành phẩm; khung nhịp "hai lần cắt cứng một lần trượt"
Dùng cho: Đoạn demo tính năng nhãn/phân loại/từ khóa (gõ tag trong app ghi chú, gom chủ đề); tự sự ba đoạn "nhập → thành thực thể UI → về chỗ trong thành phẩm"
Thời lượng: 120f (4s) — gõ chữ ~40f + cắt cứng viên thuốc hold ~18f + thu dịch ~14f + cắt cứng hé lộ rồi đứng yên ~1.2s (bản gốc 18–21.5s)
Năng lượng: trung bình (dứt khoát gọn gàng, dựa vào cắt cứng tạo lực, không dựa vào nảy)
Nhãn: typography
---

## Ý đồ
Cách thông thường để chữ thành thực thể là gradient/morph/mở rộng, phân tích từng frame bản gốc chứng minh Bear làm ngược:
**thực thể hóa là cắt cứng 1 frame** — frame trước còn là chữ+con trỏ, frame sau đã là viên thuốc
hoàn chỉnh, không mở rộng không cross-fade không nảy lại. Cắt cứng cho cảm giác chắc chắn "bốp, xong rồi",
bất kỳ gradient nào cũng làm "thực thể" mềm đi thành "hiệu ứng". Khung nhịp cả đoạn là **hai lần cắt cứng kẹp một lần
trượt**: cắt cứng thực thể hóa → thu dịch mượt về chỗ → cắt cứng hé lộ trang thành phẩm. Chuyển động liên tục duy nhất
(thu dịch) bị hai nhát cắt cứng đóng khung, mới trông vừa nhanh vừa vững. Khung nhịp này là điểm sống còn,
tính chất của bất kỳ đoạn nào trong ba đoạn xê dịch (đổi cắt cứng thành gradient, đổi trượt thành cắt cứng) là cả thẻ sụp.

## Cốt lõi chuyển động
- Đoạn gõ chữ: sans-serif hình học (khí chất Futura) gõ "#word" ở giữa, **con trỏ đặc đỏ
  luôn sáng không nháy** (bản gốc đo thực tế, đừng thêm blink); nhịp tay người 4–6f/chữ kèm rung xác định
- **Thực thể hóa = cắt cứng 1 frame**: lớp chữ+con trỏ biến mất cả khối, cùng frame xuất hiện viên thuốc xám nhạt không viền
  + icon + từ (cỡ chữ không đổi, đúng vị trí đúng kích thước, # được icon thay thế); chỉ cho phép
  3f 1.03→1 hạ nhẹ để chống cứng đờ
- Viên thuốc hold ~0.6s → một đoạn bezier easeInOut thu nhỏ dịch trái (~0.55x,
  ~14f) hạ xuống vị trí nhãn của trang, vị trí/scale cùng đường cong cùng điểm đầu cuối, giữa đường không chia đoạn
- Sau khi vào vị trí **lại cắt cứng 1 frame** hé lộ trang thành phẩm: màu nền/tiêu đề/nội dung/phối màu viên thuốc cùng frame
  đều đổi, sau đó đứng yên thật rồi kết thúc
- Điểm thực hiện: viên thuốc vẽ theo cỡ chữ lớn, scale cả khối bằng transform, và
  transformOrigin bắt buộc 0 0 + translate đi trước, nếu không tâm khi vào vị trí bị trôi

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Nhịp gõ chữ | 4–6f/chữ (bản gốc ~6 chữ/giây), rung mulberry32 | khoảng cách đều đọc thành máy gõ; con trỏ phải luôn sáng (**bản gốc đo thực tế** không nháy) |
| Thực thể hóa | **cắt cứng 1 frame** (bản gốc đo từng frame không có chuyển tiếp nào) + hạ nhẹ 3f 1.03→1 | thêm mờ vào/mở rộng thì lập tức hạ cấp thành morph thường; hạ nhẹ >4f đọc thành nảy |
| Hình học viên thuốc | 740×236@1920 (**bản gốc đo thực tế** 493×157@720p ×1.5), không viền | viên thuốc phải "rộng lớn quá mức" mới có cảm giác thực thể; thêm viền đọc thành nút |
| hold | ~18f (0.6s, **bản gốc đo thực tế**) | <12f khán giả chưa nhìn rõ viên thuốc trông thế nào đã bay mất |
| Thu dịch | ~0.55x (**bản gốc đo thực tế** 273/493), 14f, bezier(0.5,0,0.25,1) | scale và dịch chuyển phải cùng đường cong; chỉnh riêng sẽ đọc thành hai hoạt ảnh |
| Hé lộ | vào vị trí +3f lại cắt cứng 1 frame cả trang | hé lộ mà làm chuyển cảnh thì nhát cắt cứng thứ hai mất, khung nhịp sụp một nửa |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Va chạm lĩnh vực với typewriter-moves (trình bày gõ chữ), ui-to-brand-morph (gradient biến hình thành hình):
  điểm sống còn của thẻ này là **thực thể hóa bằng cắt cứng chứ không phải biến hình gradient** — hễ bạn muốn thêm chuyển tiếp,
  thì nên đi dùng hai thẻ đó chứ đừng sửa thẻ này
- Phiên bản đầu từng bịa đoạn "viên thuốc bay vào trượt vào thẻ ghi chú phía dưới", đối chiếu bản gốc chứng minh sai đã cắt;
  đừng làm sống lại đoạn bay
- transformOrigin mặc định 50% 50% sẽ khiến tâm khi scale vào vị trí trôi (1−s)×nửa rộng,
  phải origin 0 0 + translate đến tâm đích rồi mới scale (chú thích trong demo)
- Chênh lệch còn lại so với bản gốc: font dự phòng Futura độ đậm, khoảng cách nội dung ở frame hé lộ lệch cỡ ~10px;
  nhịp và thời điểm cắt cứng đã căn dày frame. Nội dung demo đã đổi sang thế giới của brand mẫu
  (bản gốc "#music" + nốt nhạc → "#shots" + icon bảng clapper, trang thành phẩm "My favorite shots"),
  từ chủ đề dài bằng từ gốc, hình học viên thuốc không đổi

## Mã tham khảo
demos/interaction/hashtag-to-pill-materialize/
(HashtagToPillMaterialize.tsx)
Nguồn bản gốc: bear-app.mp4 18–21.5s
