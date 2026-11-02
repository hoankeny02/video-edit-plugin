---
name: trailer-grammar-moves
Mô tả: Một kiểu ngữ pháp trailer — trailer-bumper móc câu cắt nhanh đặt trước: ba cảnh cắt nhanh 9f + một nhịp im lặng nền đen, rồi mới mở đầu tiêu đề
Dùng cho: Móc câu mở đầu trailer (cold open): trước chính phim nhét ba cảnh bắt mắt nhất, rồi im lặng một nhịp mới chính thức mở đầu
Thời lượng: A ~4.7s (140f)
Năng lượng: A cao
Nhãn: opening, transition
---

## Ý đồ
Các thẻ nhịp trong thư viện mỗi thẻ lo một đoạn: beat-cut lo bố trí điểm cắt, rhythm-interrupt lo ngắt.
Thẻ này lo **khoảnh khắc cấu trúc của trailer** — không phải một
cảnh quay chuyển động thế nào, mà là khớp nối của cả video nối ra sao: A là móc câu mở đầu — trước chính phim 0.9 giây nhét
ba cảnh bắt mắt nhất cắt nhanh + nền đen im lặng một nhịp rồi mới mở đầu, "cái báo trước" của trailer.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A trailer-bumper | Ba cảnh mỗi cảnh 9f dài bằng nhau cắt cứng (0/9/18), bên trong mỗi cảnh scale 1→1.04 đẩy nhẹ giữ sống; 27–33f đen thuần im lặng, từ 33f tiêu đề 16f mờ vào + 44px out-cubic nhích lên nhẹ (demo tiêu đề là wordmark brand mẫu + tagline thương hiệu) | Móc câu trước mở đầu chính phim; cold open |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A cắt nhanh | ba cảnh dài bằng nhau 9f, không chuyển tiếp; cảnh 3 lấy nét thẻ Top pages ở cột giữa phóng 2.2x áp sát mặt (CSS zoom, chữ không mờ) | cảm giác nhịp dựa vào độ dài bằng nhau; bố cục ba cảnh phải khác nhau rõ rệt |
| A đẩy nhẹ | bên trong mỗi cảnh scale 1→1.04 tuyến tính | ba ảnh tĩnh liên tiếp đọc thành slide — điểm sống còn |
| A nền đen | 27–33f div rỗng đen thuần #000, 6f | để bất kỳ thứ gì trong nền đen đều hủy "nhịp im lặng" |
| Kết thúc | A đứng yên 77f (≥40f) | sau khi giãn chữ xong (63f) cả khung hình đóng băng, đứng yên thật |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Nền đen của A phải đen thuần không có gì (cùng họ tiền lệ drop-blackout) — nền đen là chỗ thở,
  không phải thêm một thẻ chữ nữa
- Ba lần cắt liên tiếp của A mỗi lần cắt một tiếng đánh điểm, nền đen tắt tiếng hoàn toàn (sound-design §4.5)

## Mã tham khảo
demos/rhythm/trailer-grammar-moves/
(TrailerBumper.tsx)
