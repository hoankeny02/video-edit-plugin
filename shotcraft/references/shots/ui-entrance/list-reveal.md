---
name: list-reveal
Mô tả: Menu dọc 6 mục lần lượt scale tìm chỗ theo khoảng cách 10f, vọt nhẹ kiểu back mềm rồi yên vị, đồng thời cả container danh sách trôi lên đều tốc suốt cảnh — vào cảnh từng mục và trôi tổng thể là hai lớp chuyển động không liên quan
Dùng cho: Vào cảnh của điều hướng/sidebar/bảng cài đặt; mọi đoạn UI kiểu "giao diện tự mọc ra", cũng hợp làm nền năng lượng thấp khi dẫn dắt lời dẫn
Thời lượng: khoảng 4s (120f@30fps)
Năng lượng: thấp (nhịp ổn định, không có đỉnh; nhờ trôi mà khung hình không chết)
---

## Ý đồ
Danh sách hiện dần từng mục là loại hoạt hoạ dễ làm cứng nhất: mỗi mục động xong là dừng, khung hình giữa hai mục hoàn toàn đứng yên.
Cách giải của thẻ này là thêm cho container một lớp trôi chậm không liên quan đến vào cảnh từng mục — cục bộ đang "tìm chỗ", tổng thể đang "thở".
Người xem đọc rõ từng mục, đồng thời khung hình từ đầu đến cuối không có khung nào bị đóng đinh.

## Cốt lõi chuyển động
- Hai lớp chuyển động tách hẳn: container `translateY(DRIFT/2 − DRIFT·f/(N−1))` chỉ ăn khung toàn cục, là trôi đều tốc xuyên suốt cả cảnh
  (demo: toạ độ 1920 tổng cộng 96px, +48 → −48, ≈0.8px/f); mỗi mục chỉ ăn cửa sổ cục bộ của mình, không tham gia tính toán của bên kia
- Vào cảnh từng mục: điểm bắt đầu `2 + i·10f`, cửa sổ 24f, stagger 10f chậm hơn stagger UI thông thường một bậc — đây là khoảng cách "đọc kịp",
  không phải khoảng cách "trải nhanh"; cửa sổ gấp 2.4 lần stagger → 2–3 mục kề nhau cùng động, hàng đợi liền mạch
- Động tác tìm chỗ do scale chủ đạo: `scale(0.82 → 1)` kèm `translateY(44 → 0)` + nhoè lấy nét 8px → 0,
  người xem cảm nhận là "từ mờ thành rõ, từ nhỏ mọc đến chỗ", chứ không phải "bay từ dưới lên"
- Vọt nhẹ mềm `bezier(0.3, 1.18, 0.5, 1)` (~1.5%) — lượng rất nhỏ, tác dụng là biến khung hạ vị trí từ "dừng" thành "gài chặt"
- Theo sau: icon trễ 2f, phím tắt / huy hiệu bên phải trễ 4f mới yên; độ trong suốt `min(1, lin·2.2)`, hành trình 45% đã đặc hoàn toàn
- Mục hiện tại (Home) là điểm sáng duy nhất cả cảnh: thanh đặc sứ trắng + một lần quét sáng sau khi vào vị trí (Q4); các mục khác là mặt than chì tối + đường chân tóc

## Bảng thông số (demo dùng toạ độ gốc 1920×1080)
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Số mục | 6 (Home…Sign out) | Mục cuối bắt đầu 52f, yên vị 76f, đuôi chừa ~44f cho người xem thu kết; >8 mục phải ép stagger, nếu không mục cuối ăn vào đoạn kết |
| stagger | 10f/mục | 10f là "đọc kịp từng mục"; ép xuống 4f thành trải một lần (thủ pháp khác), kéo lên trên 16f thì nhịp rã |
| Cửa sổ một mục | 24f | Cửa sổ dài hơn stagger 2.4 lần → các mục kề nhau chồng lên; hai bên bằng nhau thì thành từng mục nối cứng |
| scale bắt đầu | 0.82 | Thang "đã nhận ra là một mục"; <0.5 đọc là nảy từ số không, lẫn với thủ pháp loại pop |
| Dịch chuyển / nhoè bắt đầu | 44px / 8px | Dịch chuyển phải nhỏ hơn khoảng hàng (cao hàng 92px + khoảng cách 14px), nếu không các mục xuyên lẫn nhau |
| Vọt | back mềm ~1.5% | Phải nhỏ đến gần như đọc không ra; đổi sang spring hoặc tăng vọt, 6 mục liên tục rung sẽ trông rẻ tiền |
| Trôi container | đều tốc cả cảnh 96px (≈0.8px/f) | Tổng lượng gấp 2 lần dịch chuyển một mục, tốc độ chậm hơn một bậc cỡ — đọc là "khung hình đang thở"; tốc độ gần bằng tốc độ vào cảnh một mục thì hai lớp chuyển động lẫn thành một việc |
| Độ dốc trong suốt | `min(1, lin·2.2)` | Hạ xuống 1 sẽ thấy mục nửa trong suốt chồng trên nền, nền tối càng bẩn |

## Lỗi đã gặp
- Trôi container đều tốc xuyên suốt, khung cuối dừng ở −48px chứ không phải 0 — chuyển động này **khung cuối không về vị trí**.
  Muốn phát lặp hoặc căn vị trí với cảnh sau, phải đổi trôi thành đường cong thu, hoặc ở đoạn cuối bù một lần thu ngược chiều
- Số mục đổi phải tính lại stagger: điểm bắt đầu mục cuối `2 + (n−1)·10f`, cộng cửa sổ 24f, phải chừa cho phần kết ≥30f
- Rộng hàng 700px, nhãn `nowrap` — nhãn tiếng Việt hoặc tiếng Anh dài hơn sẽ đụng vào phím tắt bên phải, đổi văn bản phải nới rộng đồng bộ;
  tổng cao danh sách ~644px, trước khi thêm mục phải tính sau khi trôi mục đầu cuối còn nằm trong vùng an toàn không (demo phạm vi trôi y 188–928)
- Hướng trôi (lên) cùng hướng với dịch chuyển từng mục (44px→0, cũng là lên). Đây là chủ ý (cộng cùng chiều thì trơn hơn),
  nhưng tốc độ hai bên phải giữ chênh một bậc cỡ, nếu không đọc là "cùng bay lên" chứ không phải hai lớp
- Tiêu đề bên phải phải đợi danh sách trải được một nửa (46f) mới vào: lúc mở đầu chỉ cho danh sách một nhân vật chính (Q5), nếu không người xem phải tìm qua lại giữa hai chỗ
- Icon là icon đường nét đơn sắc, chỉ mục hiện tại dùng nền đặc nhấn, huy hiệu chưa đọc dùng màu điểm; giao diện sáng thì viền và bóng đều phải chỉnh lại

## Mã tham khảo
demos/ui-entrance/list-reveal/
(ListReveal.tsx: nền tối graphite, danh sách bên trái + tiêu đề 120px bên phải, poster kiểu sidebar)
