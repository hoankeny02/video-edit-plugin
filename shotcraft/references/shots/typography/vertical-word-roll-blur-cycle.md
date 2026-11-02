---
name: vertical-word-roll-blur-cycle
Mô tả: Từ cuối câu đổi thành bánh xe dọc, 3 lần đổi từ mỗi lần 0.55s (outQuint bảy phần + outBack ba phần, đầu nhanh sau cực chậm kèm overshoot nhẹ), các hàng kề theo khoảng cách có blur dọc và xám đi, từ ở giữa vào khoảnh khắc dừng thì nhuộm từ xám sang màu nhấn
Dùng cho: điểm bán một câu loại "Crafted for ___" / "Built for ___" thân câu + liệt kê đối tượng; nhịp sạch sẽ của phim brand nền sáng
Thời lượng: khoảng 5.0s (150f@30fps: đứng yên → 3 lần đổi từ → đuôi cả nhóm fade-out)
Năng lượng: trung bình (ba phách ổn định, không có đỉnh)
---

## Ý đồ
Lời giải tối ưu của đổi từ cuối câu là bánh xe chứ không phải fade-in fade-out: bánh xe tự mang **hướng** (lật trang lên),
khán giả biết "còn cái tiếp theo". Hai dấu hiệu danh tính của thẻ này là **blur dọc** của các hàng kề
(độ sâu trường ảnh của bánh xe, mô phỏng mất nét của trục quay cơ học) và **nhuộm màu** lúc dừng (xám→màu nhấn,
"cái này mới là đáp án"). Thân câu (demo `Crafted for`) suốt phim không nhúc nhích — mắt ghim ở bánh xe,
thân câu mà rung thì cảm giác liệt kê tan.

## Cốt lõi chuyển động
- Đại lượng vị trí `p` do 3 cửa sổ cộng dồn: `STEPS = [0.16, 0.36, 0.56]`, mỗi cửa sổ 0.11
  (≈16f, khoảng 0.55s), giữa các đoạn chừa 0.09 đứng yên cho khán giả đọc từ
- Easing mỗi đoạn là **đường cong hỗn hợp**: `0.7·E.outQuint(u) + 0.3·E.outBack(u)` —
  outQuint cho giảm tốc cơ học "đầu nhanh sau cực chậm", ba phần outBack cho overshoot nhẹ rồi rơi xuống lúc dừng
- Định vị reel `translateY(ROW - p·ROW)`, ROW=44px, mask cao `ROW·3`=132px
  (lộ ba hàng) — hàng giữa luôn là hàng thứ hai của mask
- Ba kênh điều khiển theo khoảng cách, `d = |i - p|`:
  - blur: `d<1` thì `3d`, `d≥1` thì `3 + 2·min(d-1,1)` (xa nhất 5px); demo dùng SVG
    `feGaussianBlur stdDeviation="0 b"` chỉ làm nhòe theo chiều dọc, lúc quay lại theo tốc độ bánh xe chồng thêm motion blur dọc ≤4px (đứng yên bằng 0)
  - opacity: `d<1` thì `1 - 0.65d`, ngược lại `max(0.1, 0.35 - 0.23(d-1))`
  - màu: `mixHex(ACCENT_DIM, ACCENT, clamp01(1 - 2.4d))` — **d>0.42 là hoàn toàn
    màu tối**, nên chỉ khoảnh khắc thật sự dừng mới là màu nhấn, giữa lúc cuộn toàn bộ xám
- Kết thúc `seg(t, 0.9, 0.985)` cả nhóm (thân câu + bánh xe) fade-out, không để lại bóng ma cho cảnh sau

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Danh sách từ | 4 từ (Launches→Demos→Promos→Every Shot), 3 lần đổi từ | Từ cuối là kết luận (từ rộng nhất), ba từ đầu là ví dụ; >5 từ khán giả bắt đầu đếm, <3 từ không đọc ra "liệt kê" |
| Điểm phách | `[0.16, 0.36, 0.56]`, cửa sổ 0.11 (≈16f) | Giữa các đoạn 0.09 (≈13f) đứng yên là để đọc từ, nhịp không đọc kịp coi như chưa đổi; cửa sổ >0.18 cái mới cũ cùng màn quá lâu |
| Công thức easing | `0.7·outQuint + 0.3·outBack` | outQuint là nguồn của giảm tốc cơ học; ba phần outBack cho lúc dừng "cách" một tiếng, outQuint thuần đọc thành trượt màn hình điện tử |
| Cao hàng/cửa sổ | ROW 44px, mask `44×3`px, rộng từ 190px | Lộ ba hàng mới có cảm giác trục lăn (lộ một hàng đọc thành fade-in fade-out); rộng viết cứng 190 là để không chen thân câu, từ dài hơn phải tăng đồng bộ |
| Blur hàng kề | Hàng kề 3px, xa nhất 5px, **chỉ cảm nhận theo chiều dọc** | Blur là chứng minh thư của "độ sâu trường ảnh trục lăn", bỏ đi thoái hóa thành dịch từ; >8px hàng kề nhòe thành vạch xám không thấy là chữ |
| Nhuộm lúc dừng | `1 - 2.4d` ánh xạ ACCENT_DIM→ACCENT | Hệ số 2.4 làm nhuộm màu chỉ xảy ra khoảnh khắc dừng; <1.5 giữa lúc cuộn đã lên màu, cảm giác đáp án tan |
| Cỡ chữ độ đậm | Thân câu và bánh xe đều 30px/800, `letter-spacing:-.5px` | Phải hoàn toàn giống nhau — từ bánh xe lớn hơn thân câu thì đọc thành hai phần tử, không phải một câu |
| Fade-out kết thúc | `seg(t, 0.9, 0.985)` cả nhóm | Sau khi từ cuối dừng khoảng 40f đứng yên rồi mới fade-out; không hold bằng liệt kê vô ích |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- **Bề rộng mask viết cứng 190px**: khi đổi danh sách từ thì từ dài nhất (demo `Every Shot`, từ ghép có dấu cách cần `white-space: nowrap`) phải chứa vừa,
  nếu không chữ bị cắt; ngược lại từ đều rất ngắn thì bên phải chừa khoảng trống lớn, trọng tâm câu lệch trái — đổi danh sách từ phải
  đo lại bề rộng một lần
- Chênh độ dài từ không nên quá lớn: bề rộng mask cố định (thẻ này không làm tự thích ứng bề rộng, đó là việc của
  pill-chip-slot-cycle-handled), chênh độ dài từ >2 lần thì từ ngắn trong khung trông cô lập
- Thân câu phải ghim chết: demo dùng `flex + gap:14px` là vì bề rộng mask không đổi nên không đẩy
  thân câu — một khi đổi sang bánh xe tự thích ứng bề rộng, phải đổi sang định vị tuyệt đối neo đầu trái,
  nếu không thân câu văng trái phải theo bề rộng từ
- `p` là **cộng dồn** từ ba cửa sổ, nên ba cửa sổ không được chồng nhau: chồng sẽ làm p trong một khung
  vượt qua cả một hàng, bánh xe "nhảy ô"
- Phân công với pill-chip-slot-cycle-handled: thẻ kia là viên thuốc tối + bề rộng tự thích ứng đẩy ra
  (từ là huy hiệu), thẻ này là bánh xe từ trần (từ là thành phần câu) — cùng phim chỉ giữ một
- Âm thanh: mỗi lần dừng là một điểm nhịp, phối tiếng cơ khí nhẹ/công tắc; bắn ba liên tiếp phải xen kẽ hai mẫu
  chống cảm giác súng máy, kỷ luật phối xem sound-design.md

## Mã tham khảo
demos/typography/vertical-word-roll-blur-cycle/
(VerticalWordRollBlurCycle.tsx)
