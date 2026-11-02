---
name: light-play-moves
Mô tả: Hai kiểu hiệu ứng ánh sáng: spotlight-sweep đèn rọi quét chữ, sheen quét sáng một điểm
Dùng cho: Dùng ánh sáng như một loại nét bút khác (quét/lau): tiết lộ tiêu đề cảnh tối (A), đăng quang thẻ nhân vật chính (B)
Thời lượng: A 170f ~5.7s / B 150f ~5s
Năng lượng: A trung bình / B thấp
Nhãn: typography
---

## Ý đồ
"Ánh sáng" trong thư viện trước nay chỉ có một thủ pháp rọi điểm là spotlight-hero-card; hai kiểu này biến ánh sáng thành
một hệ thống, hai loại nét bút hai nhiệm vụ: A là **quét**: tiêu đề gần như không thấy trong cảnh tối được
chùm sáng hình nón lắc quét sáng, ánh sáng tới đâu sáng tới đó, khác spotlight-hero-card ở chỗ thẻ đó rọi thẻ,
thẻ này quét chữ; B là **lau**: trên thẻ nhân vật chính màu mực đậm có một dải sáng 45° quét chậm một lần, bị
bo góc cắt lại, một lễ đăng quang không tiếng.
Tất cả đều nền tối hoặc nhân vật chính tối: **làm sáng trên nền trắng thì không thấy** (tiền lệ) là nền móng của cả thẻ này.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A spotlight-sweep | Hai lớp cùng văn bản: bản tối 0.07 hiện thường trực, bản sáng radial mask chạy theo đốm sáng, đèn rọi kiểu quả lắc lắc hai nửa lượt qua lại tắt dần rồi dừng ở chính giữa, iris mở ra sáng toàn bộ rồi giữ (tiêu đề demo"Craft the shot.", kết ở chữ tên brand mẫu) | Mở đầu tiết lộ tiêu đề lớn cảnh tối |
| B sheen-sweep | Thẻ màu mực đậm (demo: thẻ kim loại titan đen, khắc logo đơn sắc và chữ tên brand mẫu) quay về phía nguồn sáng đồng thời dải sáng 115° quét một lần, overflow hidden cắt bo góc | Một lần đăng quang trong đoạn thẻ nhân vật chính đứng yên |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A tương phản | bản tối 0.07 so với sáng hẳn 1.0; demo là chữ serif trắng ấm #f8efe2 trên màn nhung đen rượu vang (#1a0a0d→#070203), bản thân màn cũng chỉ được chiếu sáng trong đốm sáng | Tương phản là toàn bộ của kiểu này; bản tối >0.15 thì không còn "bật sáng" |
| A đốm sáng | ellipse 360px (lõi cứng + mép mềm dài), quả lắc: x = 960+600·sin θ·env, θ bắt đầu từ −π/2 (ngoài cùng bên trái), chu kỳ 50f, đi 2.25 chu kỳ đến f121; y đi cung lõm xuống (tâm thấp nhất 44px); env sau lượt qua lại đầu tiên smooth về 0, x và tốc độ cùng về 0 ở f121 (sin thuần sẽ phanh gấp ở tâm lúc nhanh nhất); lúc bật đèn 4–10f nháy hai lần làm nóng dây tóc | f121–141 iris mở 360→1080px sáng toàn bộ (out-cubic), chóp sáng thu tuyến tính thành đèn đỉnh dịu (tiền lệ tách khuếch tán/tan) |
| B dải sáng | rộng 2× chiều rộng thẻ, gradient 115°: ánh sáng mềm rộng 0.14 + lõi sáng hẹp 0.5 (trắng ấm, screen), 58–90f swift quét một lần; cùng đoạn thẻ rotateY 21°→14° (quay về nguồn sáng = động cơ vật lý của quét sáng); vân xước dưới dải sáng và bản sáng của chữ khắc được cùng một mặt nạ mở ra | Lõi 0.5 trên titan đen đủ "vang" mà không nhoè; clamp hai chiều + gắn có điều kiện đảm bảo chỉ quét một lần |
| Gỡ lớp | Quét sáng (B) gắn có điều kiện, quét xong là gỡ; chóp sáng của A thu thành đèn đỉnh dịu hiện thường trực | Lớp còn sót opacity 0 vẫn được composite mỗi frame: lớp hiệu ứng sáng không dùng thì gỡ thẳng |
| Kết | A ~30f / B ~55f hold; đoạn hold chỉ để lại chuyển động rất chậm (A bụi trôi và đèn đỉnh thở, B thẻ rotateY quay thêm 1.5°) | Không thêm rung tay cầm (Q3) |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- **Hiệu ứng ánh sáng cả video cộng lại ≤2 lần**: ánh sáng là thủ pháp rẻ đi nhanh nhất, thẻ nào cũng loé một cái
  thì bằng mẫu rẻ tiền
- Kiểu B là thử lại tiêu chuẩn cao rồi qua: lần phủ quyết cũ (tiền lệ 2026-07-13) nhắm vào bản triển khai lúc đó không đẹp,
  không phải con đường không khả thi; bốn ràng buộc = một điểm + nhân vật chính + bo góc cắt + chỉ quét một lần, vi phạm bất kỳ
  điều nào cũng quay về vùng bị phủ quyết
- Nền tối là nền móng: cả hai kiểu đều phụ thuộc nền tối/nhân vật chính tối, làm hiệu ứng sáng trên nền trắng thì bỏ qua thẻ này
- A và spotlight-hero-card cùng một video chỉ chọn một, đều là ngôn ngữ "đèn rọi"

## Mã tham khảo
demos/effects/light-play-moves/
(SheenSweepRetry.tsx / SpotlightSweepReveal.tsx)
