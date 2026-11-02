---
name: value-stagger-gradient
Mô tả: 16 cột khi vào cảnh thì delay là lệch nhịp thời gian, đồng thời bốn thuộc tính chiều cao/sắc độ/dịch chuyển/nhoè mỗi cái trải thành gradient giá trị từ đầu đến cuối; nhịp thứ hai đổi gốc lệch nhịp sang trung tâm, biên độ xung lấy trung tâm làm lớn nhất mà trải lại
Dùng cho: Cảnh quay trình diễn kỹ thuật và năng lực tham số hoá; cũng có thể dùng thẳng làm vào cảnh cho giao diện kiểu dữ liệu/phổ tần/equalizer
Thời lượng: khoảng 5.0s (150f@30fps)
Năng lượng: khá cao (nhịp một là trải liên tục, nhịp hai là xung trung tâm một đỉnh rõ ràng)
---

## Ý đồ
stagger thường chỉ được dùng để lệch thời gian. Thẻ này muốn nói nó còn có thể lệch **giá trị** — cùng một chỉ số vừa quyết định
"lúc nào động", vừa quyết định "động bao nhiêu". Hai nhịp là một thí nghiệm đối chứng: nhịp một gốc ở vị trí đầu (gradient từ trái
sang phải đơn điệu trải ra), nhịp hai gốc đổi sang trung tâm (gradient lấy trục giữa đối xứng trải ra). Người xem thấy không phải hai hoạt hoạ,
mà là cùng một công thức đổi một tham số. Phụ đề code trên màn hình đồng bộ đổi thành lời gọi stagger tương ứng, nói thẳng việc này ra.

## Cốt lõi chuyển động
- Công cụ lõi là một `staggerVal(i, n, a, b, ease)` 8 dòng: chuẩn hoá chỉ số thành `k = i/(n-1)`
  rồi `lerp(k, a, b)` — tương đương chế độ giá trị `stagger([a, b])` của anime.js, ease tuỳ chọn để gradient phi tuyến
- Gradient tĩnh (viết trong setup, tính một lần): sắc độ `staggerVal(i,N,200,320)`,
  chiều cao tối đa `staggerVal(i,N,92,32)` — 16 cột sinh ra đã là một con dốc từ xanh sang tím, từ cao đến thấp
- Gradient động (dùng mỗi khung): lượng dịch chuyển `staggerVal(i,N,46,14)`, lượng nhoè `staggerVal(i,N,8,2)`
  — cột đầu phải đi 46px, nhoè 8px, cột cuối chỉ đi 14px, nhoè 2px. **Trong cùng một lần vào cảnh hành trình của mỗi cột đều khác nhau**
- Lệch nhịp thời gian nhịp một: `d = i*0.02`, `e = seg(t, 0.06+d, 0.28+d, E.outCubic)` — từ vị trí đầu,
  16 cột trải trên cửa sổ 0.3; `opacity = e`, `filter = blur((1-e)*b0)`,
  `translateY((1-e)*y0)` + chiều cao `hMax*e` (neo đáy mọc theo height, bo góc không bị scaleY ép dẹt), cả ba đều do cùng một e điều khiển
- Nhịp hai đổi gốc: `distC = |i - 7.5| / 7.5` là khoảng cách chuẩn hoá tới trung tâm,
  `w = seg(t, 0.56 + distC*0.13, +0.18)` — cột trung tâm động trước, sóng lan ra hai đầu, đây chính là `from:'center'`
- Biên độ nhịp hai cũng là gradient: `amp = lerp(1-distC, 0.06, 0.42)`, cột trung tâm xung 42%, đầu mút chỉ 6%;
  `pulse = sin(w*π)` là xung thuần tuý, đồng thời chồng vào chiều cao `hMax*e*(1+pulse*amp)` và
  `brightness(1+pulse*0.55)`
- Phụ đề code là một thanh code tô màu cú pháp, ở t≈0.52 dùng khoảng 5f đổi câu chéo trên dưới (câu cũ lên trên phai đi, câu mới từ dưới thế vào), từ `scale: stagger([1, 0.35])  hue: stagger([200, 320])`
  đổi thành `pulse: stagger([.06, .42], { from: 'center' })` — vừa đúng ở giữa hai nhịp

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Số cột | N=16 (`left: 8+i*5.4%`, rộng 3.4%) | 16 cột cho gradient đủ bậc; <8 cột gradient đọc là "mỗi cột đều khác" chứ không phải một con dốc, >24 cột phải tính lại khoảng cách cột |
| Lệch nhịp thời gian | `d = i*0.02` (≈3f/cột, tổng 0.3) | 3f là trải liền mạch; >0.05 thành điểm danh từng cột, cảm giác "tổng thể" của gradient mất |
| Hành trình một cột | cửa sổ 0.22 (≈33f, outCubic) | Hành trình bằng 0.73 lần tổng lệch nhịp → phần lớn thời gian mười mấy cột cùng động; hành trình < tổng lệch nhịp thì thành từng cột nối nhau |
| Gradient chiều cao | `stagger([92, 32])`px | Chênh đầu cuối 2.9 lần là con dốc rõ ràng; tỉ số <1.5 không đọc ra gradient, >4 cột cuối thấp đến không thấy |
| Gradient sắc độ | `stagger([200, 320])` | Khoảng 120° (xanh→tím); khoảng <40° thì sắc độ như cho không, >200° sẽ vòng về đỏ làm con dốc đọc thành vòng tròn |
| Gradient dịch chuyển/nhoè | `stagger([46,14])`px / `stagger([8,2])`px | Hai đường này là bằng chứng chính của "stagger giá trị" của thẻ — đổi chúng thành hằng số thì hiệu ứng lập tức thoái hoá thành vào cảnh stagger thông thường |
| Gốc nhịp hai | `from:'center'`, `distC*0.13` | 0.13 là độ trễ lan từ trung tâm tới đầu mút (≈4f); về 0 thì cả hàng xung cùng lúc, tham số `from` mất ý nghĩa |
| Gradient biên độ xung | `lerp(1-distC, 0.06, 0.42)` | Trung tâm 42% / đầu mút 6% là chênh 7 lần, dạng sóng rõ ràng; hai đầu cũng cho biên độ lớn thì đọc là cả hàng cùng phồng, gốc trung tâm không nhìn ra |
| Xung độ sáng | `brightness(1 + pulse*0.55)` | Sáng thêm 55% làm xung đọc được trên nền tối; mục này không làm gradient (mọi cột cùng biên độ), là chủ ý — quá nhiều gradient chồng lên nhau người xem không đọc rõ cái nào là nhân vật chính |

## Lỗi đã gặp
- Nhịp một và nhịp hai nối đuôi nhau: cột cuối vào cảnh kết thúc ở `0.28+15*0.02 = 0.58`, mà xung của cột trung tâm ở 0.56
  đã bắt đầu. Thêm số cột hoặc tăng lệch nhịp thời gian sẽ làm vào cảnh ăn vào đoạn xung, hai nhịp nhoè thành một việc — thêm cột phải dời 0.56 ra sau
- Cửa sổ nhịp hai của cột đầu mút là `0.69→0.87`, sau đó tới t=1 còn khoảng 0.13 (20f) hoàn toàn đứng yên. Đây là thời gian cho
  người xem nhìn rõ "gradient trạng thái cuối", không phải trống
- Mẫu số `C=(N-1)/2` của `distC` khi N=1 sẽ chia cho không; `staggerVal` đã dùng `n<=1 ? 0` chặn,
  nhưng `distC` thì không — đổi số cột thành 1 sẽ ra NaN
- Vị trí cột `left: 8+i*5.4%` và rộng `3.4%` được chỉnh tay cho N=16 (mép phải cột cuối 8+15*5.4+3.4 = 92.4%).
  Đổi số cột phải tính lại hai phần trăm này, nếu không cột tràn hoặc dồn về nửa trái
- Phụ đề là chuỗi lời gọi API của anime.js, bản chất là **thuyết minh kỹ thuật** chứ không phải nội dung. Dùng trong video thành phẩm thật
  thì hoặc đổi thành tiêu đề có ngữ nghĩa, hoặc bỏ đi — nếu không người xem đọc thấy là code
- 16 chấm tròn nhỏ ở đáy (`bottom:17%`, opacity .35) là trang trí tĩnh, không tham gia hoạt hoạ nào; độ
  lệch `left` `+1.2%` của chúng là lượng căn giữa chỉnh tay với rộng cột 3.4%, đổi rộng cột phải đổi cùng
- Nền tối (`#0a0b10`) + cột bão hoà cao (85%/66%) + quầng sáng 12px là một bộ; giao diện sáng thì quầng sáng và
  xung brightness đều mất hiệu lực, cần đổi sang saturate hoặc bóng đổ để diễn đạt xung

## Mã tham khảo
demos/ui-entrance/value-stagger-gradient/
(ValueStaggerGradient.tsx)
