---
name: paper-title-card
Mô tả: Một câu in dập lên giấy từng từ, một từ đánh dấu màu nhấn chữ nghiêng, gạch ngắn thu lại
Dùng cho: chuyển chương/thẻ chữ tuyên bố giá trị; thẻ dẫn trước khi một tính năng quan trọng ra sân; vị trí thở của cả phim
Thời lượng: 1.7–1.8s (50–55f)
Năng lượng: thấp (vị trí thở, ngăn cách hai cảnh năng lượng cao)
Nhãn: transition, rhythm
---

## Ý đồ
Giữa hai đoạn hình sản phẩm cho khán giả một câu để thở: nói rõ "tiếp theo xem gì, nó đáng giá gì". Chất cảm in dập letterpress làm thẻ chữ và hình sản phẩm phong cách giấy mực cùng thuộc một thế giới.

## Cốt lõi chuyển động
- Văn án một câu vào từng từ: scale từ lớn ép về 1 + blur→0 + opacity (công thức in dập letterpress); văn án demo là khẩu hiệu của brand mẫu
  "Direct the film. / Let the agent shoot it." (từ nhấn *shoot*), danh sách từ có thể đánh dấu `br` để ép xuống dòng, hai dòng dài gần bằng nhau, không để từ mồ côi
- Mỗi câu đúng một từ trọng điểm: italic + màu nhấn (mảnh mẫu là hổ phách)
- Gạch chân ngắn màu nhấn scaleX 0→1 thu lại
- Đuôi cả thẻ fade-out trao nhịp; có thể treo dòng phụ chữ nhỏ mono + DigitRoll số

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Từ vào từng từ | Từ thứ i delay = 4 + i·4, 9f, bezier(0.2,0.75,0.3,1); scale 1.28→1 + blur 7px→0 + opacity | Điểm đầu scale 1.28 là điểm ngọt của cảm giác "in dập" — đối chiếu bản nền tối TitleCard dùng dịch lên 40px+blur 10, cùng công thức hai bản sáng tối |
| Từ trọng điểm | italic + màu nhấn oklch(52% 0.115 65), một câu đúng một accent | Hai accent bằng không có accent; từ trọng điểm chọn tên tính năng/từ lợi ích (C2) |
| Gạch chân | 16→34f scaleX 0→1, 220×6px màu nhấn | Gạch chân là tín hiệu thu lại, xuất hiện tức là báo trước thẻ này sắp kết thúc |
| Thời lượng | Cả phim 4 thẻ chữ đều 50–55f (≈1.8s) | Thời lượng thẻ chữ định thức hoá — thời gian khán giả đọc một câu, dài thì kéo nhịp, ngắn thì đọc không kịp |
| Bố cục | Cỡ chữ 116/serif; nền giấy oklch(97.5% 0.008 82) + radial ánh sáng ấm ở giữa; đuôi fade-out 8f | Nền giấy+ánh sáng ấm cùng hệ màu với hình sản phẩm, thẻ chữ mới không giống quảng cáo chen ngang |
| Dòng phụ | Chữ nhỏ mono + DigitRoll (demo "12 shots rendered today"); tham số digit-roll xem dòng bộ đếm của thẻ list-stack-press | Dòng phụ cho số cụ thể thuyết phục nhất; số cuộn phải dừng xong trước khi thẻ này fade-out (bài học) — xếp nhịp từ khung fade-out của thẻ này suy ngược lại |

## Âm thanh
Thẻ chữ ra sân thống nhất ghim swoosh-quick (bốn thẻ chữ của mảnh mẫu ghim ở f220/565/725/885 cùng một âm) — cùng loại phần tử cùng âm là kỷ luật của bảng từ vựng (S2); bản thân thẻ chữ không có tiếng nhấn hạ cánh, năng lượng để cho các cảnh trước sau.

## Lỗi đã gặp
- Văn án phải cụ thể: mang tên tính năng sản phẩm + lợi ích cụ thể, từ ẩn dụ trừu tượng bị người dùng sửa từng chữ (C2 — "one board"→"one place to go", thêm "Paper Radar"); văn án sau khi khoá hình phải viết lại một lần theo cảnh cuối cùng (C1)
- Trước khi tính năng quan trọng ra sân phải có thẻ chữ dẫn (án lệ C2: trước cảnh tài liệu nên thêm một câu dẫn, như "Every project, linked to your weekly report") — thẻ chữ không phải đồ trang trí, là biển chỉ đường của chương

## Mã tham khảo
demos/typography/paper-title-card/PaperTitleCard.tsx (gốc template/src/aifl/PaperTitleCard.tsx, tham số hoá: words/sub/subDigits có thể đổi văn án)
