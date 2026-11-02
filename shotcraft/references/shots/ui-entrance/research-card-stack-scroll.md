---
name: research-card-stack-scroll
Mô tả: Thẻ bài báo tối cứ 12 khung một thẻ bay vào theo trục phải-dưới chồng lên giữa, hạ xuống kèm ép 1 khung, chỉ thẻ trên cùng render rõ hoàn toàn tiêu đề+tác giả+tóm tắt, thẻ dưới theo độ sâu chồng mà nhoè tăng dần, tối dần chỉ lộ thanh tiêu đề, grid ngang ở nền đồng bộ đi xuống làm tham chiếu tốc độ
Dùng cho: Giao phó quy mô kiểu "đã đọc lượng lớn tài liệu/xử lý khối lượng tài liệu khổng lồ"; cảnh quay năng lực của sản phẩm nghiên cứu, truy xuất, xử lý hàng loạt
Thời lượng: khoảng 4.8s (144f@30fps)
Năng lượng: khá cao (đều tốc tần số cao, không bùng nổ nhưng áp lực liên tục)
---

## Ý đồ
Muốn nói là "số lượng", nhưng đưa 13 thẻ một lần sẽ đọc thành một bức tường. Đổi thành dây chuyền: thẻ vào từng tấm một, mỗi tấm đều được
đọc qua (tấm trên cùng luôn là tấm được render toàn văn), đọc xong thì chìm vào chồng và nhoè. Người xem cảm nhận được thông lượng
liên tục không dứt, chứ không phải một chồng tĩnh. Grid nền đi xuống cùng tốc là tham chiếu tốc độ — không có nó, chồng thẻ sẽ đọc là
"kẹt tại chỗ mà thu nhỏ".

## Cốt lõi chuyển động
- Trục thời gian dùng số khung thật chứ không chuẩn hoá t: bên trong `F=144`, thời gian cục bộ của mỗi thẻ `e = t*144 - i*12`,
  mọi biên đạo (vào cảnh, chồng, độ sâu) đều lấy `PER=12` khung làm đơn vị nhịp viết cứng
- Vào cảnh là động tác ngắn 6 khung: `seg(clamp((e+6)/6), 0, 1, E.outCubic)` — lưu ý điểm bắt đầu là `e=-6`,
  tức thẻ bắt đầu bay trước khi nhịp của mình tới 6 khung, `translateY(-40→0)` + `scale(0.94→1)`
- Squash khi vào vị trí: khi `e ∈ [0, 1.6)` thì scale trục y nhân thêm 0.97, chỉ ép 1.6 khung — ngắn đến mức đọc không ra là biến dạng,
  chỉ đọc là "đập chắc xuống"
- Trôi khi chồng: sau khi vào vị trí `drift = e/12*30`, mỗi nhịp xuống dưới 30px, sang phải `XOFF=9`px, tạo thành trục hơi
  hướng phải-dưới; sự tồn tại của trục làm 13 thẻ không phải chồng đồng tâm mà là một chồng có bề dày
- Suy giảm theo độ sâu: `depth = min(1, drift/(30*3))` — trong ba nhịp suy giảm hết, `blur(depth*4)` +
  `brightness(1-depth*0.25)`; xa hơn nữa `(drift-30*3.2)/(30*1.6)` kéo opacity về 0 để thu hồi
- Tiêu điểm duy nhất: `focus = floor(f/12)`, chỉ thẻ `i === focus` hiển thị body (dòng tác giả + 4 thanh khung xương tóm tắt),
  các thẻ khác body trực tiếp `opacity:0` chỉ giữ tiêu đề — "tấm đang được đọc" luôn chỉ có một tấm
- Grid nền: `translateY((f/12*30*S) % 24)`, lượng dịch dùng chung `GAP=30` với drift của thẻ mà suy ra,
  nên grid và chồng thẻ đúng cùng tốc; lấy modulo 24px cho vòng lặp liền mạch

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Nhịp | PER=12 khung/thẻ, 13 thẻ | 12f là mức sàn "gấp mà nhìn rõ"; <8f tiêu đề không kịp đọc, >20f cảm giác lượng sụp thành trình chiếu từng thẻ |
| Hành trình vào cảnh | 6 khung (outCubic), lượng đi trước -6 khung | Hành trình chỉ bằng nửa nhịp → mỗi thẻ đã yên vị trước khi thẻ sau tới; hành trình ≥ PER thì sẽ có hai thẻ cùng đang bay |
| Dịch chuyển/scale vào cảnh | `translateY(-40→0)`, `scale 0.94→1` | 40px so với cao thẻ 96px là biên độ nhỏ — thẻ là "rơi vào" chứ không phải "bay vào"; chênh scale chỉ 0.06, lớn hơn nữa thì đọc là popup |
| Ép khi vào vị trí | 1.6 khung, trục y ×0.97 | 3% là lượng vừa đủ cảm nhận; >6% hoặc thời lượng >3f sẽ thấy biến dạng cao su |
| Trục chồng | mỗi nhịp y+30px, x+9px | Tỉ lệ 9/30 quyết định độ dốc trục; x về 0 thành chồng đồng tâm thẳng xuống dưới, cảm giác bề dày mất |
| Suy giảm độ sâu | `depth = drift/90`, blur 0→4px, brightness 1→0.75 | Suy giảm hết trong 90px (3 nhịp) → khung hình luôn chỉ có khoảng 3 thẻ "nửa rõ"; kéo dài khoảng suy giảm thì chồng thẻ nhoè phía dưới quá dày, khung hình bẩn |
| Cửa sổ thu hồi | `drift > 96px` bắt đầu phai, trong 48px về 0 | Thu hồi quá sớm sẽ thấy thẻ biến mất giữa khung; quá muộn thì cả 13 thẻ đều ở trong cảnh, chi phí DOM và blur đều tăng |
| Hệ toạ độ nội dung | logic 420×250, tổng thể `scale(min(W/420, H/250))` | Mọi giá trị pixel viết trong hệ toạ độ logic, đổi kích thước canvas không phải sắp lại; thẻ 296×96, cỡ chữ 9.5px đều là giá trị logic |

## Lỗi đã gặp
- Số thẻ và nhịp gắn liền nhau: `13 thẻ × 12 khung = 156 khung > F=144`, hai thẻ cuối ở t=1 vẫn đang trên đường vào cảnh,
  khung cuối không phải tĩnh sạch. Muốn kết định hình, ép số thẻ xuống trong `F/PER - 1` (nhịp 12 khung thì ≤11 thẻ)
- `focus = floor(f/12)` sẽ vượt cận trên số thẻ (f=144 thì focus=12, đúng là thẻ cuối) — thêm số thẻ
  hoặc đổi nhịp xong phải xác nhận focus không chỉ lâu vào một chỉ số không tồn tại, nếu không thành "không có tấm nào rõ"
- Mọi hằng thời gian đều viết cứng trên giả định 144 khung (`F=144`, `fr=f/F`). Đổi thời lượng phải đồng thời đổi F,
  nếu không nhịp sẽ co giãn theo thời lượng, cảm giác chặt 12 khung mất
- Tiêu đề là 13 tiêu đề bài báo giả lập giữ chỗ, mã `preprint:24xx` sinh theo chỉ số, khi triển khai phải thay bằng tiêu đề tài liệu thật của dự án;
  độ rộng thanh khung xương tóm tắt do `rand(i*5+k)` sinh là giả ngẫu nhiên xác định, đừng đổi sang Math.random
- Thẻ tối (nền `INK` + viền `#2A2A2A`) đè lên nền sáng `#FAFAFA` là tiền đề của độ tương phản này; màu thẻ
  chuyển sang sáng thì suy giảm độ sâu `brightness(0.75)` gần như không thấy, cần đổi sang suy giảm bằng opacity hoặc thang xám

## Mã tham khảo
demos/ui-entrance/research-card-stack-scroll/
(ResearchCardStackScroll.tsx)
