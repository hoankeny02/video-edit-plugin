---
name: page-turn-transitions
Mô tả: Chuyển cảnh khối cả trang — barn-door-split cánh cửa đôi nứt màn (trang cũ nứt thành hai nửa trượt ra, trang mới đón lên)
Dùng cho: Đổi trang cấp chương: nghi thức "lật trang" giữa hai đoạn lớn cũ mới thay nhau; phân vai với họ shot-transitions (giao gậy cảnh quay) — đó là "máy bay chụp trôi tới", đây là "trang tự là vật thể"
Thời lượng: một kiểu 150f (dựng trạng thái trước 30–40f + chuyển cảnh 24–40f + theo sau và kết ≥70f), khoảng 5.0s
Năng lượng: khá cao
---

## Ý đồ
Ba kiểu của shot-transitions và transition-travel/hidden-cut đều coi trang là "cảnh"
— máy quay di chuyển giữa các cảnh. Thẻ này coi trang là **vật thể**: nó có độ dày, có trọng lượng, sẽ
nứt ra. Ẩn dụ khối có cảm giác nghi thức mạnh hơn, hợp với đổi trang lớn cấp chương (tính năng A nói xong→tính năng B)
chứ không phải giao gậy nhỏ cấp cảnh quay. Cửa đôi là "cái cũ nhường chỗ" — trang cũ xé từ chính giữa trượt đi, trang mới
từ bên dưới đón lên, ngầm chỉ quan hệ thay thế, chuyên lo cũ mới thay nhau.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A barn-door-split | Hai container overflow 960px của trang cũ ghép khớp, đồng thời ease-in tăng tốc trượt ra ngoài khung (gắn motion blur ngang theo tốc độ); trong khe nứt lọt ra ánh sáng của trang mới — mặt cắt 10px mép trong cánh cửa được chiếu sáng, mặt cửa gần khe bị ánh sáng nhuộm ấm, trang mới kèm một chùm sáng quá sáng một lần scale 1.08→1 đón lên; demo là bản cập nhật phiên bản của brand mẫu cùng bố cục: trang cũ xám lạnh «Brand 3» → trang phát hành than hồng «Brand 4» (tít nhỏ gắn logo brand mẫu), số liệu cuộn từ giá trị cũ sang giá trị mới (giá trị minh hoạ) | Cũ mới thay nhau: trước sau khi đổi phiên bản, phương án A→phương án B, phát hành phiên bản |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Báo trước | Trước khi nứt, một vạch sáng mảnh như sợi tóc giữa khe (có toả sáng) từ điểm giữa vẽ lên xuống (20–30f), 30–40f khe ease-in banh ra 0→16px thành một khe sáng | Nứt thẳng thì người xem không thấy điểm nứt ở đâu; công tắc cứng chớp vạch đọc thành lỗi render |
| Trượt ra | Mỗi cánh translateX ∓1000px / 24f, bezier(0.42,0,0.8,0.25) tăng tốc | Trượt ra ease-out là "bị đẩy đi", ease-in mới là "nhường chỗ"; quart-in quá gắt sẽ đọc thành "dừng→khung cuối biến mất" |
| Trang mới đón lên | scale 1.08→1 (snappy 36f, nhảy trễ cánh cửa 2f), chùm sáng quá sáng suy giảm ~30f khi cánh cửa đi xa; hai trang cũ mới cùng bố cục cùng vị trí | Hai trang cũ mới khác bố cục thì không đọc ra "thay thế" |
| Mép xé | Mặt cắt sáng mép trong 10px (sáng→màu nhấn→tối) + nhuộm sáng 620px gần khe ở mặt cửa (screen), cánh cửa không đổ bóng lên trang mới | Không có đường viền thì hai nửa đọc thành wipe trái phải thường; cánh cửa đổ bóng vào khe sẽ làm ánh sáng xám đi |
| Kết thúc | Sau khi trang mới chốt có động tác theo sau (số liệu cuộn / checklist tick) + hold ≥30f, đoạn hold camera đẩy gần cực chậm 1.5–2% | R1 |

## Lỗi đã gặp
- demo được chỉnh trên trang dựng thủ công cho cảnh quay — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Quy tắc một đường nối một kiểu giống shot-transitions; chuyển cảnh khối nặng hơn giao gậy cảnh quay,
  **cả video ≤2 lần**, liên tiếp hai đường nối đều dùng khối thì đọc thành lật trang PPT
- Hai nửa phải **ghép khớp không khe hở** (lớp trong nửa phải translateX(−960px)) —
  lúc đứng yên mà nhìn ra đường nối là lộ tẩy; ảnh chụp thật chú ý làm tròn bề rộng lẻ
- Hai trang trước sau chuyển cảnh đều phải có ≥30f đứng yên để dựng/kết — hai đầu đều đang chuyển động thì cảm giác khối
  bị chuyển động nhấn chìm

## Mã tham khảo
demos/transition/page-turn-transitions/
(BarnDoorSplit.tsx)
