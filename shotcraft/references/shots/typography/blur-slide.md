---
name: blur-slide
Mô tả: Tiêu đề vào từng từ, y 0.38em→0 + blur 18→0 + opacity 0→1 cả ba kênh hội tụ đồng bộ theo cùng một đường ease-out, các từ cách nhau khoảng 4f; phụ đề so le chen vào trước khi tiêu đề kịp dừng
Dùng cho: hầu hết chỗ tiêu đề/phụ đề đi thành cặp; văn án màn hình đầu trang sản phẩm, tiêu đề phụ của chương; chữ reveal mặc định cần "chuyên nghiệp nhưng không lấn sân khấu"
Thời lượng: khoảng 4.0s (120f@30fps)
Năng lượng: thấp (hội tụ một lần, không đỉnh, không lặp)
---

## Ý đồ
Đây là **lời giải mặc định** của chữ reveal: không màn trình diễn, không cảm giác máy móc,
chỉ đặt từng từ vào chỗ một cách mềm mại. Cảm giác chuyên nghiệp đến từ đúng một điều:
ba kênh y, blur, opacity dùng chung một tiến độ `p` và một đường easing, nên từ "nổi lên từ vùng mất nét"
chứ không phải "trượt vào rồi tiện thể mờ dần". Khi trong phim đã có thủ pháp nặng khác (chữ nhiễu/bánh xe cuộn),
tiêu đề nên dùng thẻ này, nhường sân khấu cho nhân vật chính.

## Cốt lõi chuyển động
- Tiến độ từng từ `p = ramp(frame, start, dur, EASE.out)` (cấp quint-out), cả ba kênh gắn vào cùng một p:
  `opacity = p`, `translateY = (1-p)·dy`, `blur = (1-p)·B`px (trong demo, độ siết letter-spacing của từ chủ đạo cũng gắn vào cùng p)
- Tiêu đề chính (serif 170px hai dòng): dòng 1 có 3 từ bắt đầu từ 10f, cách nhau 4f, mỗi từ 22f; dòng 2 dừng 6f lấy hơi,
  "feel" 26f, từ chủ đạo "cinematic." bắt đầu từ 30f với cửa sổ vào 30f (dừng lại cuối cùng); `dy = 64`px, `B = 18`px
- Phụ đề (sans-serif 46px, 9 từ): bắt đầu từ 34f, cách nhau 2.4f, mỗi từ 20f, `dy = 26`px, `B = 9`px
  — khoảng cách dày hơn, dịch chuyển nhỏ hơn, **chênh lệch thứ bậc dựa vào biên độ chứ không dựa vào thời lượng**
- So le chứ không xếp hàng: phụ đề bắt đầu ở 34f, tiêu đề đến 60f mới xong, hai đoạn chồng nhau 26f —
  xếp hàng sẽ đọc thành hai nhịp, chồng lên mới là một câu
- Tách từ chứ không tách chữ: sau `text.split(' ')` mỗi từ một span, `line` dùng `gap:0.32em`
  để tạo khoảng cách từ (không dựa vào dấu cách) — vào từng chữ thì quá vụn, cấp từ mới có cảm giác "đọc thành tiếng"
- Bố cục demo: paper look (giấy trắng ấm + mực + đỏ son), đầu trang tạp chí (wordmark brand mẫu)/chân trang kẻ đường chân tóc khép thành một trang,
  dòng mắt tiêu đề IN HOA toàn bộ màu đỏ son → tiêu đề chính serif 170px (từ chủ đạo in nghiêng đỏ son) → phụ đề sans-serif 46px,
  căn trái trên lưới 168px; nền sau có một con số số báo màu mực 5% cỡ 760px trôi chậm ngược chiều tạo thị sai;
  lớp chữ đẩy gần cực chậm 1→1.03 (smooth) suốt phim, đường chân tóc ở chân trang vẽ từ 72f để thu đoạn hold

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Stagger giữa các từ | chính 4f / phụ 2.4f | 3–4f là điểm ngọt của "từng từ"; <2f cả dòng vào cùng lúc không còn stagger, >8f khán giả bắt đầu đếm từng từ |
| Cửa sổ vào của từng từ | chính 22f (từ chủ đạo 30f) / phụ 20f, `EASE.out` | <10f đọc thành nảy cứng; >30f mỗi từ đều nổi chậm, cả câu lê thê |
| Dịch chuyển y | chính 64px (≈0.38em) / phụ 26px | Chính phụ khác biên độ là nguồn của thứ bậc; <0.15em dịch chuyển không cảm nhận được, >0.6em từ bay từ ngoài khung vào thành trượt vào |
| Kênh blur | chính `(1-p)·18`px / phụ `(1-p)·9`px | Kênh này chính là "cảm giác chuyên nghiệp", bỏ đi thì thoái hóa thành fade-in trượt lên thông thường; vượt ~12% cỡ chữ thì khung giữa nhòe thành mảng màu |
| So le chính phụ | chính 10f–60f / phụ 34f–80f | Chồng ~26f là "một câu"; đẩy điểm bắt đầu phụ đề ra sau khi tiêu đề dừng thì đọc thành hai nhịp |
| Cỡ chữ, độ đậm | serif 170px 400 so với sans-serif 46px 400 | Chênh từ 2 lần trở lên mới ra quan hệ chính phụ; cùng độ đậm thì phân biệt bằng họ font, phụ đề dùng độ đậm 600+ sẽ tranh với tiêu đề chính |
| Hold kết thúc | phụ đề dừng ở 80f, đuôi khoảng 40f (chỉ còn đẩy gần cực chậm và chân trang thu lại) | Đứng yên <8f thì khán giả chưa đọc xong đã cắt |

## Lỗi đã gặp
- Demo được chỉnh trên văn án giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- **Văn án giữ chỗ là chính 5 từ (hai dòng) / phụ 9 từ, khi đổi văn án của dự án thì số từ phải sát**: tổng chiều dài stagger
  = `gap × số từ`, số từ gấp đôi thì điểm bắt đầu của từ cuối lùi gấp đôi, từ cuối bị đẩy vào đoạn hold kết thúc
  — quá 8 từ thì phải ép gap xuống 2–2.5f
- Ba kênh phải dùng chung một `p`: viết ba đường easing riêng (dù cùng đường cong) sẽ lệch kiểu
  "đã dịch tới nơi mà vẫn còn nhòe", cảm giác mềm mại tan ngay
- Tách cấp từ với văn án tiếng Trung/không có dấu cách phải cắt tay: `split(' ')` ra nguyên một khối,
  phải tự chia theo ngữ nghĩa thành 3–5 span, đừng thoái hóa thành từng chữ
- Mỗi dòng là một hàng `flex` định vị tuyệt đối (căn trái trên lưới 168px), khoảng cách từ dùng `gap` thay vì dấu cách;
  khi đổi văn án chú ý dòng 1 không vượt ~1450px chiều rộng (serif 170px khoảng 17 ký tự), nếu không sẽ đụng con số số báo ở nền bên phải
- Đây là **thẻ mặc định năng lượng thấp**: khác chức năng với chữ nhiễu/bánh xe cuộn trong cùng loại, trong một phim có thể
  và nên cùng tồn tại (nhân vật chính dùng thủ pháp nặng, các tiêu đề còn lại đều dùng thẻ này)

## Mã tham khảo
demos/typography/blur-slide/
(BlurSlide.tsx)
