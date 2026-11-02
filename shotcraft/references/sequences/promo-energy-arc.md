---
name: promo-energy-arc
Mô tả: Khung năng lượng cả video — mở đầu thấp bằng thương hiệu → lập truyện cho một nhân vật chính → đoạn leo tính năng có thẻ chữ nhịp thở xen kẽ → kết ở đỉnh kiểu họp báo ra mắt
Dùng cho: Cấu trúc cả video mặc định của video promo sản phẩm web đa tính năng 30–60s (giai đoạn storyboard điền khung trước rồi mới chọn thẻ)
Số đoạn: 4 vị trí + 2–4 thẻ chữ nhịp thở
---

## Ý đồ

Gộp các quy tắc rải rác ở R1–R3/Q5/Q8/P4 thành một đường cong cả video có thể điền chỗ trống ngay.
Video thành phẩm mẫu (1085f) và hai lần tái hiện độc lập (mỗi lần 900f), ba bảng đều hội tụ về cùng một
khung — nó là mặc định, không phải mệnh lệnh: từng dự án có thể cố ý chệch, chệch thì ghi vào spec dự án.

## Bảng vị trí

| Vị trí | Tỉ lệ thời lượng | Năng lượng | Nhiệm vụ | Thẻ công thức ứng viên |
|------|----------|------|------|------------|
| ① Mở đầu thương hiệu | 8–12% (video 30s); mở đầu + lập truyện cộng lại có thể tới 20% (video mẫu) | Thấp | Wordmark ấn xuống + hold ≥1s (R1), trao gậy cho trang sản phẩm | brand-ink-open |
| ② Lập truyện nhân vật chính | 12–15% | Trung bình (chất cảm cao nhất, nhịp chậm nhất) | Một nhân vật chính, một cung chuyển động trọn vẹn ≥3s (Q5/R3), dựng nên đơn vị nguyên tử của sản phẩm | spotlight-hero-card (+ kỹ thuật rasterize độ nét cao Q2 ở aesthetic-rules.md) |
| ③ Đoạn leo tính năng | 55–65% | Khá cao ⇄ thấp xen kẽ | Mỗi cảnh gắn một tính năng riêng, một thủ pháp chỉ làm nhân vật chính một lần (P4); giữa các cảnh chèn thẻ chữ nhịp thở khi cần | deck-deal-flyin / type-and-filter / list-stack-press / row-embed / document-typewriter-reveal |
| ④ Kết kiểu họp báo | 13–16% | Đỉnh (cao nhất cả video) | Mỗi tính năng đã trình bày đưa một phần tử đại diện vào ảnh chụp chung vây quanh wordmark (Q8), sign-off hold ≥1s (R1) | outro-group-photo-launch |

Quy tắc thẻ chữ nhịp thở (paper-title-card): cứ 1–2 cảnh tính năng chèn một thẻ, mỗi thẻ 50–55f
(≈1,8s), cả video 2–4 thẻ; trước khi tính năng quan trọng xuất hiện dùng làm thẻ chữ dẫn dắt (C2).
Trong 10 cảnh của video mẫu thẻ chữ chiếm 4 chỗ, hai lần tái hiện mỗi lần 2 chỗ —
mật độ lấy theo số cảnh tính năng.

## Quy trình điền chỗ trống (thay cho suy diễn ad-hoc)

1. Liệt kê danh sách tính năng sản phẩm (P4), đếm số cảnh tính năng N.
2. Phân bổ tổng số frame theo bảng vị trí: trừ ngân sách của ①②④ và thẻ chữ trước, phần còn lại chia đều cho ③.
   Trong ngân sách mỗi cảnh **chia sẵn frame hold/rest trước** (R1 chốt ≥30f, thu gọn hàng loạt 15f, R3)
   rồi mới xếp chuyển động — không phải xếp xong chuyển động mới tìm khe hở.
3. Năng lượng đoạn ③ xen kẽ: cảnh năng lượng cao (chia bài/chồng thẻ) và cảnh nhịp ổn định (tương tác/đọc chữ)
   xếp xen kẽ, cảnh mật độ thông tin cao nhất (loại tài liệu/báo cáo) đặt trước đoạn kết đỉnh —
   video mẫu và hai lần tái hiện đều xếp cảnh loại tài liệu/báo cáo ở vị trí thứ 2–3 từ cuối lên.
4. Quét frontmatter của shots/ theo từng vị trí để chọn thẻ, thẻ được chọn thì đọc toàn văn.
5. Cảnh xếp xong thì chọn kiểu chuyển cảnh theo từng mối nối (chọn ba kiểu của thẻ kỹ thuật shot-transitions),
   ghi vào cột "chuyển động then chốt" của bảng storyboard — frame chuyển cảnh trừ khỏi ngân sách của các cảnh liền kề.

## Lỗi đã gặp

- Áp khung như mệnh lệnh phong cách một cách cứng nhắc toàn cục: tỉ lệ vị trí là bằng chứng một mẫu đơn lẻ của video mẫu (ghi chú: tiền lệ đơn lẻ),
  video ngắn 15s hoặc sản phẩm đơn tính năng nên mạnh dạn gộp vị trí, nhưng hai đầu ①hold/④đỉnh không được bỏ.
- Đoạn ③ chỉ chồng cảnh năng lượng cao: năng lượng cao liên tục đọc ra là ồn ào, xen kẽ và thẻ chữ chính là nhịp.
- Thẻ chữ nhịp thở viết thành tagline lần hai: thẻ chữ và câu chữ outro trùng thì xoá (tiền lệ P4:
  loại trùng tagline outro).

## Mã tham khảo

Bảng vị trí AIFL_SHOTS ở template/src/aifl/Main.tsx (sum=1085f).
