---
name: typewriter-moves
Mô tả: Máy đánh chữ error-retype — vở "đổi lời" ba hồi xoá nhầm gõ lại: gõ ra từ tầm thường → do dự → lùi xoá đi → gõ nhanh hơn ra từ điểm bán hàng
Dùng cho: thẻ chữ slogan/điểm bán hàng, văn án kiểu phủ định; vào của chữ tự mang tính thời gian
Thời lượng: ~5.3s (160f)
Năng lượng: trung bình-thấp
Nhãn: opening
---

## Ý đồ
Gõ chữ là kiểu vào của chữ duy nhất tự mang tính thời gian — ký tự lần lượt đến chính là nhịp điệu,
không cần chuyển động bổ sung. Kiểu A coi gõ chữ là **độc thoại**: gõ từng chữ ra từ tầm thường
(demo "just a slideshow" dưới dòng mắt Introducing brand mẫu) → dừng do dự
→ lùi xoá đi → gõ nhanh hơn ra từ điểm bán hàng ("your cinematic crew"), vở ba hồi
do dự-phủ định-tuyên bố, kịch hoàn toàn nằm ở chênh lệch ba tốc độ.

## Kiểu
| Kiểu | Cách làm | Dùng cho |
|------|----------|----------|
| A error-retype | Gõ 2f/ký tự → dừng 16f con trỏ nháy hai lần → lùi 1.5f/ký tự → gõ lại 1.5f/ký tự không do dự; con trỏ lúc gõ xoá sáng liên tục, lúc dừng mới nháy | Màn "đổi lời" của thẻ chữ slogan; văn án kiểu phủ định |

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Nhịp ký tự | substring(0, floor((f-điểm bắt đầu)/bước)), khung xác định không nội suy | Mọi gõ chữ có easing đều đọc thành hoạt hình tải |
| Ba tốc độ | Gõ 2f/ký tự, xoá 1.5f, gõ lại 1.5f và không do dự | Chênh ba bậc phải cảm nhận được — đổi lời cùng tốc độ đọc thành bug chứ không phải kịch, điểm sống còn |
| Ba trạng thái con trỏ | Gõ xoá sáng liên tục = dứt khoát; dừng nháy hai lần nửa chu kỳ 4f = do dự; hoàn bản thảo nháy hai lần rồi gỡ bỏ theo điều kiện | Con trỏ chính là gương mặt diễn viên, suốt phim nháy cùng tốc độ thì không có "do dự" |
| Dàn chữ | Mỗi ký tự một span bề rộng cố định (ô monospace 60px), neo mép trái | Font bề rộng thay đổi/đo bề rộng cả chuỗi sẽ sắp xếp lại từng khung gây rung |
| Kết thúc | Đứng yên ≥50f | Con trỏ còn sót opacity 0.05 cũng phá đứng yên thật |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Phụ thuộc mạnh vào âm thanh: tiếng gõ phím căn theo từng ký tự, tiếng lùi xoá âm thấp hơn (sound-design
  §4.5) — máy đánh chữ không tiếng chỉ còn là máy phụ đề
- Cả phim ≤1 lần — đổi lời là bước ngoặt kịch tính một lần, đổi lời hai lần là nói lắp
- Font monospace hoặc span từng ký tự phải chọn một và có một, nếu không lúc ký tự đến
  cả hàng sắp xếp lại, gõ chữ thành co giật

## Mã tham khảo
demos/typography/typewriter-moves/
(TypewriterErrorRetype.tsx)
