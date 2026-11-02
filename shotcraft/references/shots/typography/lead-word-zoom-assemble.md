---
name: lead-word-zoom-assemble
Mô tả: Từ đầu chiếm giữa khung với cỡ chữ gấp 2.3 lần, trong lúc hold tiếp tục đẩy gần 6%, rồi một đường cong cùng lúc hoàn thành "co về cỡ chữ cuối" và "cả hàng trượt trái về chỗ", các từ sau mỗi từ bị đẩy vào từ bên phải ô 0.5em; điểm tựa ngang ghim tâm từ đầu, dọc ghim đường cơ sở (đo thực khi mount), cùng cửa sổ thời gian cả hàng dịch lên thì dòng phụ nổi lên, dừng một nhịp rồi cả cảnh crash-zoom đẩy gần mất nét để trao nhịp
Dùng cho: thẻ chữ Introducing của tên brand/tên sản phẩm; cảnh thứ hai của mở màn kiểu họp báo ra mắt; chỗ một câu tuyên bố cần "để một từ chiếm đầy khung trước, rồi bổ sung cả câu"
Thời lượng: khoảng 2.8s (84f@30fps; ghép câu xong ở f36, dịch lên và dòng phụ f32–46, đứng yên 26f, 12f cuối crash)
Năng lượng: trung bình-cao (vừa bắt đầu đã là chữ lớn đầy khung, nhưng cả đoạn chỉ có một chuyển động, không có va đập thứ hai)
Nhãn: opening
---

## Ý đồ
Lỗi dễ mắc nhất của thẻ chữ là "cả câu cùng fade-in" — khán giả nhận 5 từ cùng lúc, không nhớ nổi từ nào. Thẻ này biến
thứ tự đọc thành **thứ tự vật lý**: trước tiên chỉ cho một từ, mà to đến chiếm đầy khung, còn tiếp tục đẩy về phía khán giả, khán giả
buộc phải đọc nó trước; rồi từ này lùi về đúng cỡ và vị trí của nó trong câu, cả câu mọc ra xung quanh nó. Khi dừng, khán giả
đã đọc từ chủ hai lần.

Điểm sống còn thật sự của cảm giác không phải đường cong scale, mà là **điểm tựa**. Từ đầu đi từ "chính giữa khung" đến "vị trí
ký tự thứ ba trong hàng", nếu điểm tựa lấy tâm hộp hàng, scale và trượt trái sẽ kéo chữ về hai phía riêng, vài khung cuối đường cơ sở rung mắt thường cũng thấy.
Ghim `transform-origin` theo chiều ngang vào tâm từ đầu, theo chiều dọc vào đường cơ sở, hai điểm này suốt phim không động, cả hàng chỉ là
"thu nhỏ", không trôi lệch chút nào.

## Cốt lõi chuyển động
- **Hai đoạn scale chồng thành một scale**:
  `scale = interpolate(f, [0,12], [2.3, 2.3·1.06], PUSH_EASE)
         + interpolate(f, [12,24], [0, 1-2.3·1.06], ZOOM_EASE)`.
  Đoạn một là đẩy gần trong lúc hold (`cubic-bezier(.25,1,.5,1)`, giảm tốc rồi treo ở đỉnh), đoạn hai là co về
  (giảm một mạch từ đỉnh xuống cỡ chữ cuối 1). Viết thành cộng chứ không phải phán đoán từng đoạn, giữa hai đoạn không có điểm đứt tốc độ
- **Co về và trượt trái dùng chung ZOOM_EASE** (`cubic-bezier(.5,0,.05,1)`, ease-in-out nặng, không nảy):
  `translate = interpolate(f, [12,36], [slideDistance, 0], ZOOM_EASE)`. Hai động tác phải đọc thành
  **một** chuyển động; mỗi cái đi một đường cong thì đọc thành hai nhịp "thu nhỏ trước, trượt đi sau"
- **Độ lệch tâm tính thế nào**: `slideDistance = lineWidth · (0.5 - leadRatio)`, `leadRatio` =
  tỉ lệ tâm từ đầu trong cả hàng. Từ đầu muốn dừng ở chính giữa khung, cả hàng phải lệch sang phải từng ấy trước
- **Đo thực điểm tựa**: khi mount dùng `delayRender` treo render, đo ba giá trị — `offsetWidth` cả hàng,
  `offsetLeft + offsetWidth/2` của từ đầu, đường cơ sở. Đường cơ sở đọc bằng một **thước inline-block kích thước 0**
  (`offsetTop` của `<span style={{display:'inline-block',width:0,height:0}}>` chính là đường cơ sở),
  chuẩn hơn nhiều so với ước lượng kiểu `lineHeight × 0.8`. Đo xong `continueRender`, `transform-origin`
  viết thành `${leadRatio*100}% ${baseline}px`
- **Các từ sau là bị đẩy vào, không phải fade vào**: từ thứ i (i≥1) từ
  `pushStart = 12 + 6 + (i-1)·4` bắt đầu, `translate` từ `0.5em → 0`
  (`cubic-bezier(.22,.8,.36,1)`, khởi đầu nhanh, hạ cánh dài), độ trong suốt chỉ dùng 2f để fade xong. Fade-in phải cực ngắn,
  nếu không từ sẽ "hiện ra" chứ không phải "bị nhét vào ô"
- **Dấu cách giữa các từ phải đặt ngoài inline-block**. Đi theo đuôi bên trong span từ sẽ bị hộp hàng cắt mất,
  khi dừng tất cả các từ dính thành một cục (bug của component gốc phía trên, ở đây đã sửa)
- **Ba nhịp kết thúc của lớp cảnh**: f32–46 cả hàng `translateY 0→−56px` (outCubic), dòng phụ trong **cùng cửa sổ thời gian**
  fade-in + dịch lên 16px — chỗ trống do dịch lên nhường ra được dòng phụ lấp ngay trong khung đó, không có khoảng trống; f46–72 hoàn toàn đứng yên 26f;
  f72–83 cả cảnh `scale 1→1.2` + `blur 0→9px` + `opacity 1→0.45` (ease-in-quad), đẩy gần mất nét
  trao nhịp cho cảnh sau
- **Chất cảm (demo)**: từ đầu trong 6f lúc vào có mất nét 8px→0; đoạn co về theo tốc độ scale cho mất nét tức thời (≤3.5px, ổn định thì về 0);
  nền là ánh sáng chính chàm + một vệt dư quang ấm, mesh tương phản thấp + hạt + vignette
- **Từ nhấn**: khớp chính xác một từ để đổi màu nhấn (trong demo là tên brand mẫu). Khoảnh khắc từ brand đẩy vào hạ cánh vốn đã
  tự mang highlight, không cần thêm động tác thứ hai

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Bội số khởi đầu của từ đầu | initialScale 2.3 | 2.3 làm từ đầu tràn ra ngoài khung theo chiều ngang một chút (đọc thành "to quá không chứa nổi"); <1.8 chỉ là "chữ hơi lớn", mất sức va đập |
| Đẩy gần | pushScale 1.06, chiếm hết hold 12f | 6% là lượng cảm nhận được nhỏ nhất của "vẫn đang tiến về phía khán giả"; >1.15 sẽ đọc thành nảy ngược khi co về |
| hold | 12f | Thời lượng từ đầu độc chiếm khung; <8f khán giả không đọc kịp một từ dài, >20f nhịp cả câu sụp |
| Co về | 12f, ZOOM_EASE | Cùng đường cong với trượt trái; cho co về một đường cong nhanh riêng sẽ làm cả hàng "co xong rồi mới trượt", đứt thành hai nhịp |
| Trượt trái | assembleDuration 24f | Dài gấp đôi co về: cỡ chữ đã dừng, vị trí còn đang đi, "cái đuôi trượt" này là nguồn của chất điện ảnh |
| Trễ các từ sau | wordDelay 6f (sau điểm bắt đầu co về) | Từ đầu bắt đầu co về mới thả các từ sau; thả cùng khung thì chen vào nhau không thấy ai đang động |
| So le giữa các từ | wordStagger 4f | 4f đọc thành "lần lượt bị đẩy vào"; 0 thì cả phần hậu tố vào cùng lúc, quay về "cả câu fade-in" |
| Từ đẩy vào | wordDuration 12f, wordPush 0.5em | 0.5em là "vừa từ ngoài ô vào"; >1em đọc thành bay từ ngoài khung vào, tranh hướng thu về của từ đầu |
| Từ fade-in | wordFade 2f | Cố ý cực ngắn. >6f từ đọc thành "hiện ra", mất cảm giác cơ học của đẩy vào |
| Cỡ chữ/độ đậm/letter-spacing | 96px / 600 / −0.03em | Letter-spacing âm khi phóng 2.3 lần mới không rã; chữ lớn letter-spacing dương đọc thành "băng rôn khẩu hiệu" |
| Dịch lên + dòng phụ | f34–50, −56px, dòng phụ cùng cửa sổ | Hai việc phải cùng cửa sổ: dịch lên trước rồi mới ra dòng phụ sẽ thừa một nhịp trống |
| Đứng yên | 22f | Thời gian đọc được sau khi dừng, dưới 15f khán giả không kịp đọc dòng phụ |
| crash | 12f cuối, scale→1.2, blur→9px | Đây là **nửa trước** của chuyển cảnh, động cơ phải khớp với khung đầu của cảnh sau; phát riêng thấy như "chưa kết thúc" là bình thường |

## Lỗi đã gặp
- **Điểm tựa sai thì rung đường cơ sở**. `transform-origin` phải là cặp «% tâm từ đầu + px đường cơ sở».
  Lấy tâm hộp hàng (mặc định `50% 50%`) thì scale và trượt trái kéo nhau, vài khung cuối đường cơ sở nhảy mắt thường cũng thấy
- Đừng ước lượng đường cơ sở. Kinh nghiệm kiểu `lineHeight × 0.8` trên các font khác nhau lệch vài pixel, phóng 2.3 lần lên thành
  rung mười mấy pixel. `offsetTop` của thước inline-block kích thước 0 là cách đọc đáng tin duy nhất
- Trong lúc `delayRender` cả hàng `opacity: 0` — **bắt buộc** như vậy. Nếu không khung đầu chưa đo được điểm tựa sẽ nháy một chữ lớn
  lệch vị trí, trong video thành phẩm là một khung bẩn
- Bố cục được đo thực khi mount, nên **kết quả đổi theo font của môi trường render**: font dự phòng khác nhau giữa các nền tảng thì bề rộng cả hàng
  sẽ trôi cả khối (tỉ lệ từ đầu cũng đổi theo). Nếu để ý thì viết cứng ba giá trị đo được thành hằng số
- `scale` / `translate` dùng thuộc tính CSS độc lập (không phải viết tắt `transform`). Trộn dùng sẽ làm một trong hai
  bị ghi đè; muốn gộp thành `transform` thì phải tự đảm bảo thứ tự `translate → scale`
- Dấu cách giữa các từ đặt trong span từ sẽ bị hộp hàng cắt mất (xem trên). Bug này ở cỡ chữ nhỏ không rõ, ở 96px
  các từ dính nhau rất rõ
- Từ đầu phải là **từ ngắn**. Loại "Introducing" khoảng 10 ký tự là vừa; từ đầu quá 14 ký tự thì phóng 2.3 lần
  sẽ tràn ra hai bên khung, khán giả không đọc được cuối từ
- Màu nhấn chỉ cho một từ. Hai từ cùng tô màu thì khán giả không biết nhớ từ nào, mà highlight của khoảnh khắc đẩy vào hạ cánh thành
  "tiêu đề màu", ý nghĩa của động tác bị xoá mất
- crash đoạn cuối là nửa trước của chuyển cảnh, không phải kết thúc. Dùng riêng làm cuối phim sẽ thấy "bị cụt" — muốn kết thúc thì thay
  crash bằng hold đứng yên hoặc fade-out

## Mã tham khảo
demos/typography/lead-word-zoom-assemble/
(LeadWordZoomAssemble.tsx)
