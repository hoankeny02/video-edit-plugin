---
name: before-after-slider-scrub
Mô tả: Thanh kéo so sánh trước-sau: hai bản "trước/sau xử lý" chồng lên nhau, thanh chia lúc đầu vung mạnh rồi quét chậm, thanh đi qua đâu thì bản mới "hiện hình" lộ ra
Dùng cho: Đoạn so sánh hiệu quả của tính năng AI nâng cao/tối ưu/tái cấu trúc ("trước khi dùng vs sau khi dùng" nói rõ trong một cảnh quay)
Thời lượng: 4–5s
Năng lượng: trung bình (vung nhanh là điểm đánh, quét chậm là giai đoạn đọc)
Nhãn: interaction
---

## Ý đồ
Ngữ pháp so sánh chuẩn của video phát hành sản phẩm hình ảnh AI: cùng một khung hình "trước xử lý"
(độ tương phản thấp xám mờ) và "sau xử lý" (bản rõ nét) chồng lên nhau, thanh chia dọc có tay cầm tròn lúc đầu từ đầu trái vung mạnh tới 70%
(overshoot bật lại), dừng một nhịp, rồi quét ngược về với tốc độ khoảng 1/5 để người xem nhìn rõ
sự khác biệt: **tương phản tốc độ giữa vung nhanh và quét chậm chính là nhịp**: vung nhanh tuyên bố "đã đổi",
quét chậm chứng minh "đổi ở đâu".

## Các pha chuyển động
| Pha | Đoạn frame tham khảo | Nội dung |
|------|------|------|
| 1 Đứng yên | f0–14 | Thanh dừng ở 8%, khung hình gần như toàn là "trước xử lý"; f10–14 chuẩn bị kéo lùi sang trái về 6.5% |
| 2 Vung nhanh | 12f | 8%→76% (out cubic) vượt đích |
| 3 Bật lại | 12f | 76%→70% |
| 4 Dừng | ~18f | Để người xem nhìn rõ after |
| 5 Quét chậm | ~48f | 70%→40% trình bày sự khác biệt lần hai |
| 6 Giữ khung | ≥40f cuối | Đứng yên thật |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Tỷ lệ tốc độ | vung nhanh 12f vs quét chậm 48f, khoảng 5:1 | Tỷ lệ <3:1 thì tương phản nhịp không cảm nhận được |
| Hiện ra | lớp after clip-path inset biên phải đi theo x của thanh | Thanh và biên hiện ra lệch nhau là lộ tẩy |
| Tay cầm | Tay cầm tròn + sai phân tốc độ điều khiển scaleX kéo giãn nhẹ (đỉnh 1.18), đứng yên tự về 1 | Kéo giãn cho tay cầm cảm giác trọng lượng "bị vung" |
| Xử lý before | Mặt nạ xám độ tương phản thấp | before quá xấu là tự bôi nhọ, cái "kém" phải đáng tin (bản cũ thật/trạng thái chưa tối ưu) |
| Nhãn góc | Nhãn góc BEFORE/AFTER đặt trong vùng nội dung | Tiền lệ demo: bản đầu đè lên sidebar/avatar nên lộ tẩy |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Hai bản phải cùng bố cục cùng vị trí máy: khác bố cục đọc thành hai trang khác nhau, so sánh mất tác dụng
  (cùng ràng buộc với theme-switch-moves)
- Thực chiến before/after đều dùng ảnh chụp thật (Q1): before là trạng thái thật khi nhập dữ liệu cũ/tắt
  tính năng, không làm "cố tình xấu" bằng tay để ra before giả
- Điểm cuối quét chậm dừng ở 40% chứ không phải 0%: chừa một đoạn after giữ khung trên màn hình (kết luận nhìn thấy được)
- Âm thanh: vung nhanh một tiếng whoosh + bật lại một tick nhẹ, quét chậm không tiếng hoặc tiếng ma sát rất nhẹ (S4)

## Mã tham khảo
demos/data/before-after-slider-scrub/
(BeforeAfterSliderScrub.tsx)
