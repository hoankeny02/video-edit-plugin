---
name: rhythm-interrupt-moves
Mô tả: Ngắt nhịp — jump-cut-punch-in đẩy gần cắt nhảy ba cấp: cùng bố cục ba lần nhảy phóng đại cứng không nội suy, áp sát mục tiêu từng cấp
Dùng cho: Dùng chính việc "ngắt tính liên tục" làm máy đếm nhịp: đẩy gần giật cục (A); bổ trợ với beat-cut-moves (bố trí điểm cắt)
Thời lượng: A 135f ≈4.5s
Năng lượng: A trung bình
---

## Ý đồ
Các thẻ nhịp trong thư viện đều lo "cắt thế nào, cắt dày cỡ nào"; thẻ này lo **ngắt thế nào** — khán giả kỳ vọng
liên tục, bạn cứ ngắt, cách ngắt chính là biểu đạt: A là ngắt không gian — cùng bố cục ba lần nhảy lớn không nội suy
(1x→1.6x→2.6x), sự giật cục của jump cut kiểu Godard, có cảm giác chỉ lệnh "nhìn đây, gần nữa, chính là nó"
hơn là đẩy gần liên tục. Hợp để buộc tập trung vào chỉ số.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A jump-cut-punch-in | transform-origin đóng đinh tâm mục tiêu, scale nhảy ba bậc thang (nội suy bằng không), mỗi cú nhảy 2f xung làm đậm làm tick | Áp sát từng cấp chỉ số cốt lõi; nhìn chằm chằm kiểu phim tài liệu |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A nhảy số | 1.0→1.6→2.6, mỗi bậc hold ≥35f | chênh bậc <1.5× đọc thành khung hình rung một cái |
| A tick | frame nhảy bắt đầu 2f xung brightness 0.92 toàn khung | jump cut không có tick đọc thành rơi frame |
| Kết thúc | bậc cuối đứng yên thật ≥45f | họ ngắt thì hold sau đó phải cho nặng |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Cùng speed-ramp-freeze đều động "trục thời gian", cùng một cảnh quay chỉ được có một
  người thao túng thời gian
- Bố cục ba bậc phải cùng origin (đóng đinh tâm mục tiêu) — mỗi bậc dựng bố cục lại thì là
  ba cảnh quay chứ không phải jump cut
- Phụ thuộc mạnh vào âm thanh: mỗi cú nhảy một tiếng tick (sound-design §4.5)

## Mã tham khảo
demos/rhythm/rhythm-interrupt-moves/
(JumpCutPunchIn.tsx)
