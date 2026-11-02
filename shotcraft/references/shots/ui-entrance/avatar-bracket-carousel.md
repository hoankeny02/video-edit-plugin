---
name: avatar-bracket-carousel
Mô tả: Câu điền chỗ trống "Your ___ agent", bốn góc khung lấy nét ghim cố định giữa câu, hàng avatar xoay dọc trong khung bằng spring ba lần, vào khung thì phóng to rõ nét, ra khỏi khung thì thu nhỏ, mờ và nhoè dần theo khoảng cách, nhãn vai trò đổi đồng bộ, khung lấy nét "thở" 7% ngay lúc chuyển
Dùng cho: Liệt kê năng lực kiểu "một vị trí, nhiều vai trò"; cảnh quay câu cốt lõi của sản phẩm về đội ngũ/danh tính/preset/persona
Thời lượng: khoảng 5.2s (156f@30fps)
Năng lượng: trung bình (ba lần chuyển cách đều tạo nhịp metronome ổn định, xung của khung lấy nét là động tác trang trí duy nhất)
---

## Ý đồ
"Agent của chúng tôi có thể làm đạo diễn, dựng phim, animator, kỹ thuật âm thanh" nếu xếp thành bốn dòng thì chỉ là một danh sách.
Nhét vào một ô trống trong một câu, nó thành một lời hứa kèm bốn lần chứng minh: câu không đổi, chỉ người trong ô thay đổi. Khung lấy nét bốn góc là mấu chốt của thủ pháp
— nó không tham gia xoay vòng, nhưng ghim chặt mắt người xem vào ô vuông 92×92 đó, nên bốn lần thay đổi mới được đọc là
"cùng một vị trí" chứ không phải "bốn avatar bay ngang qua".

## Cốt lõi chuyển động
- Đại lượng vị trí `pos` là tổng cộng dồn của ba đoạn spring: `[0.24, 0.46, 0.68].forEach(s0 => pos +=
  seg(t, s0, s0+0.14, k => E.spring(k, 0.25)))` — không phải nhảy chỉ số mà là đại lượng liên tục, nên ở
  bất kỳ thời điểm nào cũng tính được mỗi avatar cách ô trống bao xa
- Khoảng cách điều khiển mọi thứ: `d = |k - pos|`, rồi `scale = max(0.5, 1-d*0.38)`,
  `opacity = max(0, 1-d*0.62)`, `blur = min(3, d*2.4)`, `translateY = (k-pos)*76` —
  bốn thuộc tính cùng xuất phát từ một đại lượng khoảng cách, nên thay đổi lúc vào/ra khung tự đồng bộ, không cần xếp thời gian riêng
- Hàng avatar được định vị tuyệt đối, xếp chồng lên điểm neo 0×0 của `slot` (`left:-29px, top:-29px` tự căn giữa),
  dịch chuyển dọc hoàn toàn nhờ `(k-pos)*STEP`; avatar ngoài khung vẫn được render, chỉ bị opacity và blur giấu đi
- Vào cảnh là một lớp khác chồng lên xoay vòng: `el.style.opacity = op * seg(t, 0.02+k*0.03, 0.12+k*0.03)`
  — bốn avatar lệch nhau 0.03 để dựng hàng trong 0.15 đầu, sau đó số hạng này luôn bằng 1, xoay vòng nắm toàn quyền
- Nhãn vai trò là một bộ riêng nhưng dùng chung `pos`: `opacity = max(0, 1-|k-pos|*2.2)`, độ dốc suy giảm 2.2 dốc hơn nhiều
  so với 0.62 của avatar — nhãn biến mất hoàn toàn khi cách 0.45 ô, không bao giờ có hai nhãn cùng lúc trên màn hình
- Khung lấy nét thở: `breath = Σ sin(seg(t, s0, s0+0.1) * π)`, lấy `min(1, breath)` rồi nhân 0.07
  cộng vào scale; đường bao hình sin làm xung đạt đỉnh đúng giữa động tác chuyển, đi hết thì về 0

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Điểm chuyển | 0.24 / 0.46 / 0.68, cách nhau 0.22 (≈34f / 1.14s) | Khoảng cách chính là thời lượng "đọc kịp một vai trò"; <0.12 người xem không kịp nhìn nhãn, >0.3 cảm giác metronome rã ra |
| Hành trình chuyển | cửa sổ 0.14 (≈22f), `E.spring(k, 0.25)` | Hành trình chiếm 64% khoảng cách → thời gian đứng yên khoảng 12f; damping 0.25 cho đúng một lần nảy lại, chỉnh nhỏ hơn sẽ rung hai nhịp và nhiễu với lần chuyển kế bên |
| Bước | STEP=76px (khung 92px, avatar 58px) | Bước phải lớn hơn đường kính avatar nếu không hai avatar kề nhau sẽ cắn vào nhau; 76/92 nghĩa là avatar ra khỏi khung vẫn lộ một góc, ngầm cho thấy có hàng đợi |
| Suy giảm scale | `1 - d*0.38`, sàn 0.5 | Cách một ô thu còn 0.62; tăng độ dốc thì ra khỏi khung dứt khoát hơn, nhưng sàn 0.5 sẽ chạm sớm hơn, hàng đợi thành "hai cỡ" |
| Suy giảm opacity | `1 - d*0.62` | Cách 1.6 ô thì biến mất hẳn → trên màn hình luôn thấy khoảng 3 avatar; hạ độ dốc xuống 0.3 sẽ thấy cả bốn avatar đều hiện, nghĩa "khoá" của khung ngắm bị yếu đi |
| Suy giảm blur | `d*2.4`, tối đa 3px | Blur là gợi ý độ sâu trường ảnh, độ dốc 2.4 cho ô kề khoảng 2.4px; >4px ô kề nhoè thành mảng màu, không đọc ra là avatar |
| Suy giảm nhãn | `1 - d*2.2` | Độ dốc phải lớn hơn hẳn 0.62 của avatar — nhãn là chữ, hai câu cùng nửa trong suốt chồng lên nhau là khó đọc nhất |
| Xung khung | cửa sổ 0.1, `sin(·π)` × 0.07 | 7% là lượng "khớp vào một cái"; >15% thì khung tự thành nhân vật chính, cướp mất cảnh đổi avatar |

## Lỗi đã gặp
- Bốn avatar ứng với ba lần chuyển: `pos` dừng cuối ở 3, vừa đúng avatar cuối. Thêm avatar thứ năm phải thêm lần chuyển thứ tư (và
  lần chuyển cuối phải kết thúc trước 0.86 để còn thời gian đứng yên), nếu không avatar cuối hàng không bao giờ vào được khung
- Các điểm chuyển là mảng hard-code, xuất hiện ở hai chỗ (cộng dồn `pos` và cộng dồn `breath`). Đổi nhịp phải sửa cả hai chỗ,
  sót một chỗ sẽ thành "xung khung và avatar đổi chỗ lệch nhau"
- Khoảng giữa stagger vào cảnh và lần chuyển đầu chỉ có 0.09 (cuối vào cảnh 0.15 → chuyển 0.24). Thêm avatar sẽ đẩy lùi
  điểm kết thúc vào cảnh (`0.12+k*0.03`), từ 5 avatar trở lên phải dời lần chuyển đầu ra sau
- Avatar là icon đường nét trắng + hình tròn gradient xám trung tính có sáng tối (phân tầng xám chỉ để phân biệt các mục trong hàng), màu nhấn chỉ dùng cho
  bốn góc SVG của khung lấy nét (và một chấm tròn trên chip nhãn) — khi thay bằng avatar thật vẫn nên giữ phân công này, bản thân avatar đừng tranh màu
- Bốn path SVG của khung lấy nét và viewBox 92×92 là toạ độ viết cứng (`M4,26 L4,4 L26,4` v.v.). Đổi
  kích thước khung phải chấm lại cả bộ, chỉ đổi rộng cao của container sẽ làm các góc bị co méo
- Câu "Your ___ agent" (demo: đội quay phim agent của brand mẫu gồm Director / Editor / Animator / Sound) dùng flex + gap:22px căn giữa, ô có độ rộng cố định 92px nên phần thân câu không
  bị dàn lại khi đổi avatar — nhưng khi đổi sang câu tiếng Việt cần kiểm tra độ rộng chữ hai bên ô thay đổi có làm ô lệch khỏi tâm khung hình hay không

## Mã tham khảo
demos/ui-entrance/avatar-bracket-carousel/
(AvatarBracketCarousel.tsx)
