---
name: quad-split-parallel-scenes
Mô tả: Khung hình cắt cứng thành lưới 2×2, bốn góc phần tư chạy song song các vi cảnh riêng (gõ chữ, đẩy gấp, từng từ, chuỗi tương tác), nhịp then chốt lệch nhau 3–6 frame để tạo oanh tạc thông tin
Dùng cho: Cảnh montage trong đoạn nhịp "nhiều tính năng, xảy ra đồng thời"; đỉnh mật độ ở giữa trailer
Thời lượng: 90f (3s@30fps: 0–62f oanh tạc song song + 28f hold trạng thái cuối, cả đoạn không chuyển cảnh)
Năng lượng: cao (bốn tuyến song song + xung kích lệch nhịp, vị trí điệp khúc chuẩn của BGM)
---

## Ý đồ
Dùng mật độ song song thay trình bày tuần tự: bốn việc đồng thời xảy ra trước mắt, khán giả không kịp đọc kỹ từng việc, nhưng cứ 3–6 frame lại có một góc phần tư "động một cái" — nhịp quét mắt bị đóng đinh chắc. Đây là thẻ thủ pháp: toàn bộ nội dung trong ô đều thay được, bố trí lệch nhịp mới là công thức.

## Cốt lõi chuyển động
- Bốn góc phần tư là bốn cảnh độc lập (nội dung là ví dụ: bốn hiện trường diễn ra đồng thời khi brand mẫu làm một video promo): TL tab trình duyệt lần lượt overshoot bật vào + thanh địa chỉ gõ từng chữ + 44f trang tải xong tiêu đề lớn trượt vào từ dưới + cả đoạn inQuad đẩy chậm 1→1.1; TR lệnh terminal gõ chữ + hai dòng output + dòng cuối xuất hiện đồng thời whip đẩy gấp 1→1.85 (đường bao sin blur 5px, dòng cũ lùi về 8%); BL ba từ lớn 132px lần lượt overshoot rơi xuống đập vào; BR thẻ duyệt trượt vào → con trỏ Bezier bay đến Approve bấm → nút đổi thành Approved → chặng hai bay đến Publish bấm → thông báo lên sóng bật ra và đếm số
- **Lệch nhịp là linh hồn**: TL tab 6/11/16/21, trang 44; TR output 27/33, đẩy gấp 37; BL từ 14/30/49; BR bấm 25, đổi màu 27, bấm 52, thông báo 56 — hai sự kiện nặng kề nhau bất kỳ cách nhau ≥3 frame, luôn có thứ đang động nhưng không bao giờ cùng động
- Chu kỳ nháy con trỏ của hai chỗ gõ chữ lệch nhau (16 frame so với 14 frame +5 pha), tránh nháy cùng lúc
- Bốn ô độ sáng đan xen kiểu bàn cờ (ember: kem #f7eee4 / đen ấm #160d09 / nền đặc cam / latte #e9d7c4), khe đen ấm 8px + chia ô bo góc 20px; chữ trong ô bố trí lại theo 1080p (phụ trợ ≥32px, từ chính 132px)
- Sau 62f bốn ô đều dừng ở trạng thái cuối (Launch film. / promo.mp4 ready / Prompt. Render. Ship. / Live · 3,214 views), ghép thành một poster hoàn chỉnh hold 28f

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Khoảng cách lệch nhịp | hai sự kiện nặng kề nhau 3–6 frame | <2 frame đọc thành cùng nhịp (cùng động = đờ đẫn); >8 frame mật độ tản, mất cảm giác oanh tạc |
| TL đẩy chậm | inQuad 1→1.1, origin 50% 90% | "chuyển động nền" tăng tốc chậm cả đoạn, để ô tĩnh cũng không tĩnh; cửa sổ quá lớn sẽ đụng góc nhãn |
| TR đẩy gấp | 37–47f, scale 1.85 + blur đỉnh 5px, dòng cũ mờ về 8% | đây là nhịp nặng nhất cả thẻ, đè trọng âm BGM; đường bao blur phải là sin (vào ra đối xứng) |
| Tốc độ gõ | TL 20 ký tự / 0–40f, TR 19 ký tự / 0–24f | đổi nội dung chữ giữ số ký tự gần bằng, nếu không quan hệ lệch nhịp của nhịp gõ với các góc phần tư khác sẽ trôi |
| BR chuỗi tương tác | trượt vào 4→lượn 14→bấm 25→đổi màu 27→lượn chặng hai 38→bấm 52→thông báo 56 | móc nối nhau, đổi bước nào phải dời các bước sau; thông báo overshoot bật ra là trọng âm cuối chuỗi |
| Màu nền | sáng / tối / nhấn / sáng đan xen kiểu bàn cờ | đổi màu chủ đề dự án phải giữ chênh độ sáng ô kề ≥15%, nếu không cảm giác đường kẻ ô mất |
| Kết thúc | sau 62f hold trạng thái cuối 28f | sau oanh tạc song song phải cho một nhịp để bốn ô được đọc cùng lúc |

## Lỗi đã gặp
- Đây là thẻ thủ pháp: nội dung bốn ô đổi được toàn bộ (ảnh chụp sản phẩm/quay màn hình/thẻ chuyển động khác), nhưng **bảng lệch nhịp phải xếp lại** — keyframe của nội dung mới kế thừa lịch thời gian gốc, nếu không bốn ô thành bốn video độc lập ghép lại
- Đoạn oanh tạc ~2.1s là giới hạn mật độ, kéo dài hơn phải thêm vòng sự kiện thứ hai cho mỗi góc phần tư, nếu không nửa sau "không có gì động"; hold kết thúc tính riêng
- Nháy con trỏ tính theo số frame (chu kỳ 16f / 14f+5), đổi lịch thời gian xong phải đối chiếu lại độ lệch pha của hai con trỏ
- Bốn ô cùng gõ chữ/cùng bật vào là cách viết thoái hóa thường gặp nhất — cách kiểm tra: duyệt từng frame, không frame nào được có hai góc phần tư cùng xảy ra "sự kiện nặng"

## Mã tham khảo
demos/rhythm/quad-split-parallel-scenes/
(QuadSplitParallelScenes.tsx)
