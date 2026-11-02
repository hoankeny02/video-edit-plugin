---
name: row-embed
Mô tả: Hàng nội dung như thẻ từ trên không hạ xuống, rotateX phẳng ra, khoảnh khắc nhúng vào thì đáy loé một khe màu nhấn
Dùng cho: Cảnh quay trang chi tiết/danh sách kiểu "dữ liệu có cấu trúc mọc vào trang"; vào cảnh hàng loạt cấp hàng nội dung
Thời lượng: khoảng 2s (12–68f)
Năng lượng: trung bình
---

## Ý đồ
Hàng của trang chi tiết không phải "hiện ra" mà là "mọc vào" — mỗi hàng từ trên không hạ xuống và nhúng khít vào bố cục trang, khe màu nhấn khoảnh khắc nhúng vào là tiếng động hình ảnh của cái "tách" gài vào.

## Cốt lõi chuyển động
- Các hàng theo nhịp càng rơi càng nhanh lần lượt bay vào từ trên không, (đoạn cuối mang tốc độ đập vào ô + motion blur dọc), rotateX từ góc ngửa phẳng ra, scale vọt nhẹ rồi press nảy lại
- Vị trí hàng trước hết phủ miếng vá màu nền thật của trang + khung ô nét đứt cực nhạt giữ chỗ, hạ xuống xong miếng vá biến mất để kết cấu lộ ra; bóng tiếp xúc ô theo hàng tới gần mà siết lại đặc hơn
- Khoảnh khắc nhúng vào, một khe màu nhấn 2px ở đáy hàng từ giữa mở ra hai bên rồi phai đi
- Camera đồng thời lia chậm xuống và đẩy gần nhẹ, mưa hàng và đường máy song song; khung nhìn suốt cảnh luôn được trang phủ kín

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Nhịp | cue = 12/22/31/39/46 (khoảng cách 10→7 giảm dần), bay 12f, hàng cuối hạ ở 58f, khe màu nhấn kết thúc ở 66f ≤ ngân sách 68f của cảnh | Tính trước "hàng cuối hạ lúc nào" rồi mới định khoảng cách cue — nhịp × số hàng phải khớp ngân sách (cùng phép tính cốt lõi với thẻ document-typewriter-reveal) |
| Tư thế bay | `perspective(900px) translateY(−120·air) rotateX(16°·air)`, easing tiến trình bezier(.5,0,.8,.75) (đoạn cuối vẫn có tốc độ), scale 1.06→0.995 rồi press-bounce 4f về 1 | rotateX phẳng ra là cảm giác then chốt của "nhúng vào"; rơi dọc thuần tuý đọc là miếng dán |
| Thể bay | backgroundImage lấy ảnh chụp cả trang, backgroundPosition lệch âm cắt ra hàng đó | Mảnh kết cấu không vẽ lại nội dung (Q1) — hàng vẽ lại và font render của trang có khác biệt mắt thường thấy |
| Miếng vá ô trống | Vị trí hàng trước hết phủ miếng vá màu nền thật của trang #f9f6f1 (lấy mẫu từng pixel, thiên trắng sẽ đọc thành một khối bảng trắng) + khung ô nét đứt 20%, hạ xuống xong 2f biến mất | Không có miếng vá thì hàng đã nướng trong kết cấu sẽ lộ ra trước, bay vào thành "bóng đôi" |
| Loé nhúng vào | Khe màu nhấn 2px ở đáy (hai đầu mờ viền) từ giữa mở ra hai bên 5f (Easing.out cubic), phai 8f, kèm quầng sáng 7px | Khe chỉ ở đáy, chỉ loé một lần; bốn cạnh đều loé thì đọc là khung chọn |
| Camera | cy 500→740, zoom 1.12→1.25, 68f lia xuống chậm + đẩy nhẹ | Đường máy chạy song song với mưa hàng tạo cảm giác "vừa xem vừa mọc"; camera đợi hàng rơi xong mới động thì cảnh bị lê; hai đầu đều phải để trang phủ kín khung, lộ ra ngoài đỉnh/đáy trang là vùng trống chết |

## Âm thanh
Đoạn chuyển vào ghim transition-soft (phim mẫu ghim ở f475); hàng hạ xuống không lồng tiếng từng hàng — hàng nhiều, khoảng cách đều thì pop từng hàng sẽ thành súng máy, dựa vào khe màu nhấn của hình ảnh làm "tiếng động hình ảnh" là đủ (tự kiểm phản diện S2).

## Lỗi đã gặp
- Điểm cuối bay vào phải là ô bố cục thật của trang, hạ xuống là nhúng ngay (Q9) — phải "từ trên không bay vào, nhúng vào dashboard"; lơ lửng trên đó không hạ xuống sẽ trông giả
- Hiệu ứng sáng như khe màu nhấn phải cắt vào trong biên bo góc của phần tử chứa (tiền lệ Q4), ánh sáng tràn ra ngoài bo góc là nguồn điển hình của cảm giác rẻ tiền

## Mã tham khảo
demos/ui-entrance/row-embed/RowEmbed.tsx (gốc template/src/aifl/live/SceneDetail.tsx)
