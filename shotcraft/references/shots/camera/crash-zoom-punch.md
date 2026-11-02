---
name: crash-zoom-punch
Mô tả: Toàn cảnh một nhịp đẩy gấp tới cận cảnh mục tiêu (6f), hạ xuống chọn một trong hai — vượt rồi nảy lại (đàn hồi) hoặc đâm dừng rung màn (trọng lượng)
Dùng cho: Cảnh "điểm danh" của đoạn tính năng — một nhịp ấn ánh nhìn người xem lên thẻ/module mục tiêu; cấp nhấn mạnh dùng đâm dừng
Thời lượng: khoảng 0.5s động tác + hold trước sau (động tác 6–11f, hold trước ≥30f dựng toàn cảnh, hold sau ≥45f đọc cận cảnh)
Năng lượng: cao (va đập tức thời, không phải năng lượng cao kéo dài)
Nhãn: effects
---

## Ý đồ
Đẩy gần chậm (spotlight-hero-card) là "xin hãy nhìn", đẩy gấp là "nhìn cái này!" — trong một nhịp
từ toàn cảnh đập xuống cận cảnh, ánh nhìn không có lựa chọn. Chất cảm khi hạ chia hai kiểu: nảy lại là đàn hồi
("nhìn cái này"), đâm dừng rung màn là trọng lượng ("chính là nó"), chọn theo cấp nhấn mạnh.

## Cốt lõi chuyển động
- zoom 6f ease-in tăng tốc gấp (như 1→2.6), cx/cy đồng bộ ease-in hội tụ về tâm mục tiêu
- Kiểu nảy lại: zoom vượt xong 5f thu lại 3–6% (2.6→2.45)
- Kiểu đâm dừng: khung vào vị trí máy rung tần số cao + suy giảm hàm mũ (amp 14px, τ≈1.8f, 6f tắt hẳn),
  không nảy lại
- Motion blur **chỉ bọc đoạn đẩy gấp** (đoạn rung màn đâm dừng giữ rung rõ nét): demo dùng lấy mẫu theo thời gian tự viết
  (màn trập ≈200°, sub-frame từng lớp opacity 1/(i+1) chồng đều trọng số, số sub-frame thích ứng theo dịch chuyển khung này,
  tối đa 40), lấy mẫu chọn theo "khoảng cách bóng vọng ≤ chiều cao chữ" (tiền lệ vòng A); `<CameraMotionBlur>`
  cũng dùng được, nhưng lớp chồng nửa trong suốt của nó ở khung gần như tĩnh sẽ làm màu nền xám ngả vàng. Chữ nhỏ của trang trong CrashZoomReal chỉ ~14px,
  khoảng cách bóng vọng ép xuống ≤6px (tối đa 44 lớp), khung tốc độ cao lại bù cho mỗi lớp ≤4px mờ nhẹ theo khoảng cách, xoá bóng vọng rời rạc thành vệt kéo liên tục
- Trước đẩy gấp 6–8f chuẩn bị kéo lùi ~3–4% (lùi trước rồi xông), đoạn hold toàn cảnh cho ~2–3% creep cực chậm
- Dàn cảnh của demo kiểu nảy lại (CrashZoomReal): cửa sổ trình duyệt trên sân khấu ember đen ấm (ngả ra sau 11°, đèn nền cam +
  phản chiếu mặt đất), trước đẩy gấp bốn góc đánh dấu cam từ ngoài 150px thu lại khoá thẻ mục tiêu (điểm danh trong toàn cảnh trước), đẩy gấp cùng đường cong kéo
  ngả sau về thẳng; khung vào vị trí một nhát phơi sáng ấm loé (suy giảm hàm mũ ~8f), xung quanh làm tối 86% + viền sáng thẻ mục tiêu; nảy lại tắt hẳn xong camera mượt
  dịch trái 320px nhường thẻ sang bên trái, cột phải hạ một nhóm số đọc cỡ lớn (số 232px + chú thích), khung cuối là poster đầy đủ
- Dàn cảnh của demo kiểu đâm dừng (CrashImpactReal): nền tối lime "HUD chiến thuật" — trang thật cắt thành một màn hình giám sát nhìn thẳng, sân khấu trải lưới nhạt;
  khung ngắm huỳnh quang quét nhảy ô trong toàn cảnh (card1 → card5 → card4, mỗi lần 8f snappy), 28f thu chặt khoá và hiện nhãn LOCK rồi mới đẩy gấp
  (0.76→2.35, khoảng cách sub-frame ≤8px, tối đa 36); khung vào vị trí là "khung xung kích" — ngoài thẻ 1f huỳnh quang → 1f dư quang → gần đen (chỗ duy nhất cả video có xung kích toàn khung hình),
  hai vòng sóng xung kích huỳnh quang lan ra từ mép thẻ; thẻ không nổi lên không phát sáng (đập thực). Rung màn tắt xong một vạch quét quét qua mặt thẻ một lần, hai cột HUD trái phải số đọc
  (TARGET / OWNER / STATE và «P0» đơn cách 250px) lệch nhịp hạ vào vị trí, đoạn đuôi 126f hold 42f

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Thời lượng đẩy gấp | 6f (4–8f) | >10f đọc thành đẩy gần thường, cảm giác va đập biến mất |
| zoom mục tiêu | 2.4–2.8 | Bố cục điểm cuối lấy thẻ mục tiêu chiếm 60–75% khung hình làm chuẩn |
| Biên độ nảy lại | 3–6% của zoom | Quá lớn đọc thành đồ chơi lò xo |
| Đường bao rung màn | 14px·e^(−t/1.8) | Biên độ phải qua ngưỡng mắt thường (tiền lệ cảm nhận được), >20px đọc thành lỗi |

## Lỗi đã gặp
- Điểm cuối phải là slot texture độ nét cao (cấp card4-hires) — sau đẩy gấp cận cảnh nó suốt,
  ảnh chụp độ phóng thấp thì chữ nhoè (Q2); điểm cuối trước hết xử lý theo kỹ thuật raster hoá độ phân giải cao của Q2
- Hai kiểu đừng trộn: nảy lại xong lại rung màn đọc thành lộ tẩy; một video đẩy gấp ≤2 lần (tinh thần khử trùng thủ pháp P4)
- Thông số chỉnh bằng tư liệu giữ chỗ rồi chuyển chính thức, chưa phải bản chốt thực chiến, sau lần thực chiến đầu phải kiểm lại

## Mã tham khảo
demos/camera/crash-zoom-punch/
(CrashImpactReal.tsx / CrashZoomReal.tsx)
