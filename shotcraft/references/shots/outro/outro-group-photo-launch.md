---
name: outro-group-photo-launch
Mô tả: Các phần tử của cả video bay tới từ bốn phía vây quanh chữ hiệu chụp ảnh tập thể, crane hạ máy + đèn sân khấu + bụi vàng làm thành màn kết kiểu họp báo ra mắt
Dùng cho: outro/kết thương hiệu; cảnh cuối kiểu "ảnh gia đình" cho sản phẩm đa tính năng
Thời lượng: khoảng 4.8s (145f)
Năng lượng: đỉnh (điểm cao nhất của cả video)
---

## Ý đồ
Mỗi tính năng đã xem qua rút ra một phần tử đại diện gọi về chụp ảnh tập thể, chữ hiệu xuất hiện kết màn: điều người xem nhớ cuối cùng trước khi rời đi là "những thứ này thuộc cùng một sản phẩm". Quy cách phải ở cấp họp báo ra mắt: năng lượng đẩy lên điểm cao nhất của cả video.

## Cốt lõi chuyển động
- 9 phần tử trang (nav/thẻ/thanh nội dung/ô tìm kiếm/thanh thống kê/đầu tài liệu) bay vào từ bốn phía kèm xoay, đoạn bay áp motion blur có hướng theo tốc độ, hạ xuống thì nén chắc (bóng tiếp xúc co lại + ép nhẹ 1.5%, không phát sáng từng cái, Q4)
- Chữ hiệu (demo: logo brand mẫu + chữ tên brand mẫu, tiêu đề phụ là câu ngắn thương hiệu) letterpress xuất hiện từng chữ, toàn bộ "lùi ra hàng sau" nhường nhân vật chính; rule mọc ra, đường kéo dài bắn ra
- Đường máy crane: lớp ảnh tập thể cả khối rotateX 4°→0 + scale hạ xuống, sau đó đẩy chậm
- Bộ ba không khí họp báo: dải sáng quét ngang lúc mở đầu, đèn sân khấu phía sau chữ hiệu, bụi vàng bay lên
- Trang nền blur hoá thành độ sâu trường ảnh

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Phần tử bay vào | cue của 9 phần tử từ 4 mỗi 3f một cái, mỗi cái bay 12f; điểm xuất phát lệch ±360–500px; thứ tự render = thứ tự cue, cái đến sau chồng lên | Mỗi tính năng đã trình bày đều phải có phần tử đại diện (mục tự kiểm Q8), thiếu ai người xem cũng nhận ra |
| Easing bay vào | bezier(0.34,1.4,0.44,1) | Bài học được ghi tên trong chú thích code: bezier(0.25,0.9,0.3,1) cũ "never crossed 1" không thật sự vượt đích; muốn hạ xuống có bật thì y1 phải >1 |
| Tư thế bay | trong lúc bay rot×2→settled rot (trong ±5°), scale ×1.12→1; motion blur có hướng theo tốc độ màn hình (0.3×px/frame, trần 22); cue+9→16f lúc hạ xuống bóng tiếp xúc co lại + ép nhẹ 1.5% | Góc chốt thu vào trong ±5°: ảnh tập thể phải ngay ngắn nhưng không cứng nhắc |
| Lùi ra hàng sau | lúc chữ hiệu xuất hiện 42–50f toàn bộ opacity −12%, saturate −8% | Nhân vật chính xuất hiện thì vai phụ phải nhường chỗ, không nhường thì chữ hiệu không áp nổi 9 phần tử |
| Đường máy crane | `perspective(1400px) rotateX(4°→0) scale(1.06→1)` hạ xuống trong 40f đầu, sau đó đẩy chậm +0.035 (từ 36f in-out khởi đầu tốc độ không, nối crane không đột biến) | Biên độ crane chỉ nhỏ vậy (4°) đã đủ cảm giác "hạ máy", lớn thì chóng mặt (suy đoán) |
| Bộ ba không khí | dải sáng 2–14f (overlay rộng 600px đỉnh opacity 0.12); đèn sân khấu 42→50→58f 0→0.5→0.25; bụi vàng 20 hạt 2.4–4.2px kèm quầng ấm, opacity 0.35–0.7 nhấp nháy nhẹ + 6 đốm sáng mất nét tiền cảnh, mọi thông số suy ra từ index xác định | Thông số hạt/hiệu ứng sáng phải suy ra xác định (quy tắc cứng: render phải tái tạo được); bụi vàng quá 30 hạt bắt đầu giống tuyết (suy đoán) |
| Chữ hiệu | demo là logo brand mẫu + chữ hiệu toàn chữ thường (font thương hiệu 118px): logo ép trước ở 38f, chữ cái delay=42+i·1.8, 8f, cùng một bộ letterpress; rule mọc 58→70f, hai đầu đường kéo dài 190px bắn ra 8f rồi mờ 6f; giãn chữ thở 62–66f; trang nền blur 0→14 trong 24f; chốt xong sign-off hold 30f | Chữ hiệu chốt xong hold đủ 1 giây (chốt R1); outro không thêm caption thuyết minh để giữ sạch (mục ngoại lệ C1) |

## Âm thanh
Câu thức ba nhịp cố định: riser-cine dẫn vào lắp ráp (video mẫu ghim ở f945) → impact-deep-whoosh ghim stamp chữ hiệu (f980, vol 0.55 đỉnh cả video) → sparkle điểm rule (f1005). Đây là câu thức đoạn duy nhất chưa từng đổi sau khi video mẫu chốt (S2; xem chi tiết sound-design 4.3).

## Lỗi đã gặp
- Bản đầu của phần kết hầu như luôn thiên bảo thủ (Q8: chữ ký yên tĩnh→ảnh tập thể→họp báo ra mắt, tăng ba cấp): ngay từ bản nháp đã phải cho đủ crane/đèn sân khấu/hạt theo quy cách "như ra mắt một sản phẩm"
- Cấu trúc trước hiệu ứng: có cấu trúc "bay từ bốn phía chụp ảnh tập thể" trước rồi mới tăng không khí; chất hiệu ứng thẳng vào thì không có khung xương
- tagline của outro và văn bản dưới chữ hiệu phải kiểm trùng (tiền lệ dedupe P4), cùng một câu cả video chỉ xuất hiện một lần

## Mã tham khảo
demos/outro/outro-group-photo-launch/OutroGroupPhotoLaunch.tsx (gốc template/src/aifl/live/SceneOutroLive.tsx; thời lượng sign-off hold 30f xem timeline template/src/aifl/Main.tsx)
