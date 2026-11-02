---
name: outline-word-fill
Mô tả: Từ rỗng (viền mảnh xám ấm, độ đậm 500) co gấp-chậm từ 3.2 lần vào vị trí, vòng tròn lớn nét đứt sau đó co từ 2.8 lần về quanh chữ và tự xoay chậm, hai đường nét đứt ngang trái phải từ mép khung đâm vào trong; viền sáng nhẹ lên trước, chữ đặc trắng nóng cắt cứng bật sáng trong một khung, một nháy glow rồi đứng yên
Dùng cho: một nhịp búa tạ của lợi ích/khẩu hiệu dạng một từ; cảnh "cây đinh" trên điểm nhịp; khung nhấn của phim brand nền tối
Thời lượng: khoảng 3.0s (90f@30fps, một nhịp ngắn gọn + 36f dừng)
Năng lượng: cao (co 3.2 lần + bật sáng tức thời, va đập mạnh trong thời gian ngắn)
---

## Ý đồ
Muốn đóng một từ thành cây đinh, dựa vào không phải fade-in chậm mà là **hai lần dừng**: trước tiên chữ rỗng khổng lồ
co gấp vào vị trí (đây là lần dừng về kích thước), rồi viền hoá đặc trắng trong một khung (đây là lần dừng về chất cảm).
1.5s ở giữa của vòng tròn nét đứt co lại và đường nét đứt ngang đâm vào là quá trình "ngắm" — ngôn ngữ
vẽ kỹ thuật, làm cho cú bật sáng đọc thành "xác nhận". Việc tô **phải tức thời**: tô quét chậm sẽ biến
cây đinh thành hoạt hình làm đẹp chậm chạp.

## Cốt lõi chuyển động
(demo hiệu chuẩn theo toạ độ nguyên bản 1920×1080, số khung; look = ember đen ấm · cam)
- Chữ rỗng co gấp-chậm: `scale = mix(3.2, 1, ramp(f, 2, 11, EASE.snappy))`, fade-in 2–8f —
  **cửa sổ co chỉ 11f**, nhanh đến gần như một cú va; theo tốc độ scale cho mất nét tức thời (ổn định thì về 0)
- Chữ hai lớp: `outline` (`color:transparent` + `-webkit-text-stroke:2px` xám ấm) và `solid`
  (trắng nóng #fff5ee, opacity ban đầu 0) chồng lên nhau, 220px / **độ đậm 500** Helvetica Neue
  (độ đậm vừa, không phải 800 của tiêu đề — chữ rỗng quá đậm sẽ nhòe thành khối)
- Vòng tròn lớn nét đứt (r=410, `dasharray 22 18`) + vòng vạch chia 72 ô bên trong (mỗi 30° một vạch dài, quay chậm ngược chiều) + bốn vạch căn chỉnh:
  8–18f fade-in, `scale 2.8 → 1` co chậm trong 8–52f (EASE.out, **44f, đường cong chậm nhất cả phim**); vòng chính tự xoay 0.22°/f,
  khoảnh khắc bật sáng thì phanh dừng ("khoá"), vòng trong tiếp tục quay chậm để đoạn hold hình vẫn đang thở
- Đường nét đứt ngang trái phải (`dasharray 14 12`): 28–46f từ mép khung đâm vào đến ngoài mép vòng 28px, đầu đường có chấm ngắm;
  phía trên đường có số đọc mono "BEFORE 1 week" / "AFTER 4 hrs" — kể "nhanh hơn" thành một cặp dữ liệu trước sau (dựng tay một tuần so với brand mẫu ra phim trong một buổi chiều)
- Làm nóng viền: 44–53f xám ấm → trắng cam sáng kèm chút glow ngoài, cho cú cắt cứng một đoạn dạo đầu "nạp năng lượng"
- **Tô tức thời**: khung 54 `lit = frame >= 54 ? 1 : 0`, độ trong suốt solid và outline cắt cứng, không có trạng thái giữa;
  cùng khung vòng tròn / đường ngang khoá thành màu cam, số đọc bên phải đổi cam
- Glow nháy một cái là tắt: `flash = lit · (1 − ramp(f, 54, 8))`, hai lớp text-shadow trắng 14px + cam 60px, suy xong sau 8f
  chỉ còn quầng cam cực yếu; một vòng xung kích nở ra ngoài mép vòng 160px, tan trong 14f (chỉ một lần); đèn chính sân khấu đồng bộ nhịp một cái
- Dừng: 56–70f trong vòng, dòng mắt (logo nhỏ brand mẫu + wordmark mono toàn chữ thường) / dòng phụ (40px, "One prompt to a finished promo.") dâng lên, 70–90f hold, cả phim đẩy cực chậm 1→1.015

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Co | `scale 3.2 → 1`, cửa sổ 11f, snappy | 3.2 lần là lượng của "lùi ra khỏi mặt"; <2 lần đọc thành zoom thường; cửa sổ >20f thành zoom chậm, mất hết va đập |
| Độ đậm chữ, cỡ chữ | 220px / **500**, chiếm khoảng một phần ba bề ngang khung | Chữ rỗng dùng 700+ sẽ làm viền mảnh bọc một mảng trống lớn, đọc thành chữ bóng bay; 500 là điểm ngọt của chữ rỗng |
| Viền | 2px xám ấm (138,118,104), trước khi sáng làm nóng lên trắng cam sáng | Viền mảnh là ngôn ngữ "vẽ kỹ thuật"; >4px thành vẽ bậy; bỏ bậc làm nóng thì cú cắt cứng trông vô cớ |
| Vòng nét đứt | r=410, `dash 22 18`, scale 2.8→1 (44f), tự xoay 0.22°/f, khi sáng thì phanh | 44f co chậm là "nhịp thở" của cả phim, tạo tương phản nhanh chậm với 11f co của chữ; nén cửa sổ xuống 20f thì hai cái đụng nhau |
| Nét đứt ngang | `dash 14 12`, 28–46f đâm vào đến ngoài mép vòng 28px | Điểm cuối đâm vào phải dừng ở ngoài mép vòng (không vào trong vòng); đâm đầy bề ngang đọc thành tâm ngắm chữ thập, quá đà rồi |
| Tô tức thời | Khung 54 cắt cứng (phán đoán theo khung, không dùng cửa sổ thời gian chuẩn hoá) | **Cú này là mục đích của cả thẻ**: mọi dạng quét chậm (>3f) đều hạ cấp cây đinh thành hoạt hình làm đẹp |
| Glow | Trắng 14px + cam 60px, suy xong sau 8f; vòng xung kích 14f | Nháy một cái là tắt mới giống "bật sáng"; glow kéo dài đọc thành font phát sáng, chất cảm lập tức rẻ |
| Thời lượng | 90f (3.0s): sau khi sáng hold 36f | Sau khi sáng <20f khán giả không kịp đọc dòng phụ và số đọc |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- **Chỉ hợp một từ ngắn (demo `Faster`, 6 chữ cái)**: cỡ chữ 220 và vòng nét đứt r=410 là
  một bộ toạ độ viết cứng, chữ dài thì đâm xuyên vòng, điểm cuối đâm vào của đường nét đứt ngang cũng đè lên chữ — đổi thành
  hai từ hoặc bốn chữ Hán phải đồng thời chỉnh ba chỗ `SIZE` / `R` / điểm cuối đâm vào
- `-webkit-text-stroke` là thuộc tính có tiền tố, chỉ Chromium/WebKit có hiệu lực; dưới Firefox
  lớp outline hoàn toàn trong suốt (từ đến khung bật sáng mới đột ngột hiện ra). Remotion chạy Chromium nên không sao
- Tô tức thời phải cắt cứng theo **khung** (demo `frame >= POP`). Phiên bản đầu dùng cửa sổ thời gian chuẩn hoá `seg(0.742, 0.762)`,
  phim kéo dài thì cửa sổ này thành gradient thấy được vài khung — khi đổi thời lượng chỉ dịch số khung `POP`
- Chuyên dùng nền tối: nền đen ấm + viền mảnh + glow là toàn bộ hiệu ứng; trên nền sáng chữ rỗng
  gần như không thấy, phải phối lại cả bộ
- Phụ thuộc mạnh vào âm thanh: khung bật sáng phải có một tiếng nhấn ngắn (kim loại/công tắc/va đập tần thấp),
  đây là một nửa cảm giác "cây đinh" của thẻ này, kỷ luật phối xem sound-design.md; phân công với
  word-relay-geometry: thẻ kia là tiếp sức ba từ (thẻ này là phiên bản độc lập hoá +
  nâng cấp của đoạn đầu của nó), cùng phim hai thẻ không đặt cạnh nhau

## Mã tham khảo
demos/typography/outline-word-fill/
(OutlineWordFill.tsx)
