---
name: type-and-filter
Mô tả: Gõ tìm kiếm trên UI thật, lưới tự thu về một tấm thẻ, bấm xuyên vào trang chi tiết
Dùng cho: Đoạn "tự sự thao tác" của demo tính năng; mọi chuỗi tương tác tìm kiếm/lọc/vào chi tiết
Thời lượng: khoảng 2.5s (118–190f)
Năng lượng: trung bình (một nhịp thong thả sau đoạn năng lượng cao chia bài)
---

## Ý đồ
Để khán giả "làm theo một lượt": nhìn rõ đã nhập gì, trang phản hồi ra sao, bấm vào đâu. Đây là cảnh quay duy nhất cả video mô phỏng thao tác người thật, nhịp phải như tay người, không thể như kịch bản.

## Cốt lõi chuyển động
- Camera áp sát ô tìm kiếm (zoom 2.0, chiều cao chữ nhập hiệu dụng ≈30px) gõ từng ký tự, con trỏ sáng thường trực→nhấp nháy; gõ xong chỗ thở kéo ra toàn khung (zoom 1.0) xem lưới thu lại
- Gõ xong chừa một hơi, rồi các thẻ không phải mục tiêu theo thứ tự đọc so le mờ dần chìm xuống, lưới thu lại
- Thẻ mục tiêu trượt đến ô hàng đầu, giữa đường nổi lên + bóng nở rộng
- Con trỏ trượt đến thẻ mục tiêu trong toàn cảnh (kích thước trên màn hình không đổi), ripple hai vòng màu nhấn (video mẫu dùng hổ phách) xác nhận bấm, camera đẩy gần xuyên vào trang chi tiết trao nhịp chuyển cảnh

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Tốc độ gõ | 3f/ký tự (TYPE_START=128, "nano-lab" 8 ký tự ≈149 kết thúc) | giá trị chốt sau khi bản đầu bị chê nhanh phải làm lại ("unhurried"); demo tương tác đi theo tốc độ thao tác người thật (R3) |
| Chỗ thở | gõ xong đến lọc FILTER_START=160, chừa ~11f (0.37s) | gõ xong lập tức lọc đọc thành máy tự động, khán giả không theo kịp nhân quả |
| Con trỏ | lúc gõ sáng thường trực, sau đó nhấp nháy chu kỳ 8f; bấm 176f, con trỏ biến mất 185f | nhấp nháy giữa lúc gõ đọc thành giật; bản thân việc chuyển từ sáng thường trực sang nhấp nháy chính là tín hiệu "gõ xong rồi" |
| Thoát cảnh khi lọc | 25 thẻ không phải mục tiêu theo thứ tự đọc so le cách 0.4f, mỗi cái 5f mờ đi+chìm xuống 8px | biến mất đồng thời đọc thành trang sập; so le dù chỉ lệch 0.4f cũng đủ |
| Trượt thẻ mục tiêu | 10f trượt đến ô hàng đầu, bezier(0.35,0,0.2,1), giữa đường sin nổi lên z 18px, scale +0.02, bóng nở rộng theo độ nổi | điểm cuối phải là ô thật của bố cục (Q9), trượt đến giữa khung hình lơ lửng là giả |
| Xác nhận bấm | ripple màu nhấn hai vòng đồng tâm (lệch điểm bắt đầu 3f, mỗi vòng 10f, bán kính 14→54/78) + viền 3px + vầng sáng 40px, sau đó camera 16f đẩy gần zoom 2.2 | ripple một vòng quá nhẹ không thấy; đẩy gần trao nhịp cho flash-cut che cú cắt cứng đổi trang (component xem assets/lib/FlashCut.tsx, cách dùng: from = điểm cắt − 5, cưỡi qua cú cắt cứng mỗi bên 5f) |
| Ô tìm kiếm | miếng vá màu nền trang che placeholder trong texture (giữ icon kính lúp), lớp chữ chồng lên để gõ | chồng chữ thẳng lên texture ảnh chụp sẽ bị bóng đôi với placeholder đã nướng vào |

## Âm thanh
Đoạn gõ chốt keyboard.mp3 và theo Sequence cắt 24f dài đúng bằng động tác (S4); bấm chốt click-camera (to nhất cả video vol 0.6, S2 phân tầng âm lượng); lưới bay đi chốt whoosh-fast.

## Lỗi đã gặp
- Bản đầu gõ+lọc "quá nhanh" bị làm lại (R3) — bản đầu của cảnh tương tác hầu như luôn nhanh, phác thảo là đi 3f/ký tự ngay
- Sau khi lọc thẻ mục tiêu mà không về ô thật, lơ lửng phía trên lưới, đọc thành giả (Q9, từng vì vậy mà gần như viết lại cả file)

## Mã tham khảo
demos/interaction/type-and-filter/TypeAndFilter.tsx (nguyên là đoạn 118–190 của template/src/aifl/live/SceneFlyIn.tsx)
