---
name: shot-transitions
Mô tả: Ba kiểu giao gậy cảnh quay — đẩy tới trắng loé, whip-pan quăng máy (kiểu phanh gấp), mask-wipe xuyên cửa sổ (kiểu chiều sâu), chọn theo chênh lệch năng lượng và ngữ nghĩa đường nối
Dùng cho: Bất kỳ chỗ nối hai cảnh quay nào (thẻ kỹ thuật, ở giai đoạn storyboard sau khi xếp xong cảnh thì chọn một kiểu cho từng đường nối)
Thời lượng: n/a (thẻ kỹ thuật; số khung mỗi kiểu chiếm xem bảng thông số, trích từ ngân sách của cảnh liền kề)
Năng lượng: n/a (thẻ kỹ thuật, không chiếm vị trí năng lượng)
---

## Ý đồ
Các thẻ cảnh quay trong thư viện chỉ lo vào cảnh và kết của chính nó, cảnh với cảnh "nối thế nào" vẫn chưa có từ vựng —
đường nối cắt trần sẽ làm rò hết một lượt cảm giác điện ảnh tích luỹ từng cảnh. Các video phát hành được công nhận xuất sắc
(Linear Releases/Agent, trích khung đảo ngược 2026-07-11) cả video không có lần cắt trần nào:
đổi cảnh hoặc nhờ du hành chiều sâu, hoặc nhờ tiếp sức tiêu điểm, hoặc nhờ thẻ chữ nền đen dồn lực. Thẻ này gom ba kiểu:
trắng loé che điểm cắt, quăng máy mượn khung mờ đổi cảnh, xuyên cửa sổ bấm vào thế giới chi tiết.

## Chọn ba kiểu

| Kiểu | Cách làm | Đường nối dùng cho |
|----|------|----------|
| A đẩy tới trắng loé flash-cut | Camera cảnh trước đẩy tới, điểm cắt cưỡi một lớp trắng loé che việc đổi trang | Trang→trang xuyên tương tác, năng lượng gần nhau (thư viện đã có, thu nạp) |
| B whip-pan quăng máy (kiểu phanh gấp) | Vị trí máy quăng ngang một nhịp tới cảnh kế, giữa đường mờ chuyển động đến mức không phân biệt được, mượn khung mờ đổi cảnh; trước điểm hạ phanh gấp, đuôi dài trượt vào | Đoạn tính năng nhịp nhanh đánh liên tiếp (kiểu nhẹ nhàng năng lượng cao→năng lượng cao); điểm hạ là cảnh "cần đọc nội dung" |
| C mask-wipe xuyên cửa sổ (kiểu chiều sâu) | Phần tử thật trong trang (thẻ) phóng thành cửa sổ toàn khung, cảnh mới mọc ra từ trong cửa sổ tiếp quản | Đường nối ngữ nghĩa hoá: tổng quan tính năng→chi tiết tính năng đó ("bấm mở thẻ này vào thế giới của nó") |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A flash-cut | `assets/lib/FlashCut.tsx`, from = điểm cắt − 5, mỗi bên 5f | Cách dùng chi tiết xem thẻ type-and-filter; trắng loé chỉ che cắt cứng, không làm hiệu ứng sáng trang trí (Q4) |
| B quăng máy kiểu phanh gấp | Điểm đầu hold ≥20f → 70% đầu quãng đường dùng 30% thời gian (đoạn mờ, đỉnh ~300px/f) → 30% quãng sau ease-out đuôi dài ~48f trượt vào vị trí; dùng một đường cong tốc độ liên tục (3f khởi + suy giảm hàm mũ) tích phân ra dịch chuyển, đừng từng đoạn mỗi đoạn một ease-out (chỗ chia đoạn tốc độ sẽ nhảy lên lần hai); làm motion blur định hướng theo tốc độ tức thời (`SpeedBlur` của `_fixtures/Polish`, sd ≈ 0.085×tốc độ, chặn ở 64px), chỉ có hiệu lực ở đoạn quăng; mã tham khảo nối cùng đường cong dịch chuyển đó vào một bộ đếm chỉ mục con lăn cơ khí (Nº 02→09) và thước chia vạch chạy theo hành lang + đầu phát cố định, sau khi chốt thẻ đích nhấc lên 1.2× đọc được | Hợp với điểm hạ là cảnh "cần đọc nội dung" — đuôi dài cho tầm nhìn người xem một dốc để đuổi kịp; đuôi dài >60f sẽ ăn mất đoạn vào của cảnh sau, thà ngắn đừng dài; độ dài quãng chọn theo "tốc độ đỉnh ≥300px/f", không đủ thì mờ không kín lộ ra đổi cảnh bị lộ tẩy; hai cảnh ghép trên cùng một đường ngang (không gian trang cùng y); CameraMotionBlur chồng sub-frame ở 8bit sẽ ngả vàng cả mảng, vệt kéo thành từng khung dội lại, UI nền sáng đừng dùng cho quăng máy |
| C xuyên cửa sổ kiểu chiều sâu portal-wipe | Thẻ đích trước hết lơ lửng nhấc lên làm chuẩn bị (−10px, 1.03×, thẻ kề lùi tối) → cửa sổ phóng to 40f dùng bezier(0.7,0,0.3,1) trước chậm sau nhanh, cảnh mới trong cửa sổ từ ~0.42 scale bù ngược lớn lên 1 (cùng một t với hình học cửa sổ), mặt thẻ mờ dần trong ~28% hành trình đầu (opacity 1−t·3.6, chậm hơn sẽ bị kéo thành bóng chữ khổng lồ toàn khung); trong cửa sổ **chỉ 2 lớp** parallax (bảng viễn cảnh hệ số 0.08 + cận cảnh 2 thẻ 0.3, không thêm blur), xuyên xong dừng mềm 8f → đứng yên ≥30f đọc rõ cảnh mới; thế giới trong cửa sổ tốt nhất là bìa của thẻ được bấm mở "lớn lên" (mã tham khảo: thẻ dự án «Premiere Forecast» trong Workspace của brand mẫu, bìa sóng âm xanh cobalt → thế giới dự đoán lượt xem cùng địa hình sóng âm + bảng kính + 2 thẻ chỉ số nổi, đường cong vẽ xong theo t) | Hình học cửa sổ và cảnh trong cửa sổ phải điều khiển đồng bộ, lệch pha đọc thành lộ tẩy; số lớp/độ toả ra là điểm sống còn của khả năng đọc — bản 3 lớp+toả ra 0.85+blur bị chê, thu lại mới qua; xuyên xong bắt buộc phải dừng thật, parallax trôi không dừng sẽ ăn mất việc đọc của cảnh sau |

## Lỗi đã gặp
- Ở giai đoạn bảng storyboard đã ghi kiểu chuyển cảnh cho từng đường nối (viết vào cột "chuyển động then chốt"), đến giai đoạn từng cảnh mới bổ sung
  thì tương đương dời khung toàn tuyến — khung chuyển cảnh chiếm lấy được trích từ ngân sách cảnh liền kề, quy tắc giống ngân sách hold (R3)
- Chuyển cảnh không chồng: một đường nối chỉ dùng một kiểu; đoạn mờ của quăng máy, giữa đường xuyên cửa sổ lại thêm flash trắng loé đọc thành lộ tẩy
- Thông số kiểu B/C được chỉnh bằng tư liệu giữ chỗ + tư liệu thật chuyển chính thức, chưa phải
  tiền lệ thực chiến của người dùng — tiền lệ đơn lẻ, xung đột với tiền lệ thì tiền lệ ưu tiên
- Cảnh mới trong cửa sổ kiểu C ngữ nghĩa nên là "thế giới chi tiết" của phần tử được bấm mở (thực chiến nối ảnh chụp trang chi tiết thật)
  — nhét cảnh không liên quan vào cửa sổ thì ngữ nghĩa đứt gãy, thành wipe màu mè; phần tử được phóng to dùng texture độ nét cao (Q2, cả quá trình được cận cảnh)
- Thông số kiểu C chiều sâu là điểm xuất phát chỉnh bằng UI giữ chỗ dựng thủ công (Workspace của brand mẫu / thế giới dự đoán lượt xem), chưa kiểm bằng ảnh chụp thật;
  mã tham khảo demos/transition/shot-transitions/PortalWipeV2.tsx

## Mã tham khảo
Kiểu A: template/src/aifl/Main.tsx lớp flash-cut (component `assets/lib/FlashCut.tsx`);
Kiểu B (whip quăng máy kiểu phanh gấp): demos/transition/shot-transitions/WhipBrakeReal.tsx;
Kiểu C (mask-wipe xuyên cửa sổ kiểu chiều sâu): demos/transition/shot-transitions/PortalWipeV2.tsx.
