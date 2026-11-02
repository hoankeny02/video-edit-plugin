---
name: glitch-cycle
Mô tả: Cùng một hàng ô cố định chiều rộng quay vòng 4 câu ngắn trạng thái, mỗi câu đầu đuôi theo xác suất keyframe [1,0,0,0.1,0,0,1] loạn mã toàn bộ, đoạn giữa thỉnh thoảng rung một chữ, khoảnh khắc chuyển thì chồng tách RGB và dịch cả hàng; câu cuối thu xác suất về 0 để kết sạch sẽ
Dùng cho: thông báo trạng thái của quá trình tải/build/deploy; "hệ thống tự thuật" ở đầu phim kỹ thuật; một đoạn đệm cần giọng máy đẩy thời gian đi
Thời lượng: khoảng 5.6s (168f@30fps; demo mỗi câu 38f, câu cuối kéo tới cuối phim làm hold kết thúc)
Năng lượng: trung bình-cao (xung nhiễu tần số cao liên tục, điểm chuyển là đỉnh)
---

## Ý đồ
Cách thông báo trạng thái ngốc nhất là bốn dòng chữ fade-in từng dòng. Quay vòng nén chúng vào **một ô**:
đầu đuôi câu dùng loạn mã để "nóng chảy" rồi "đông cứng", đoạn giữa gần như sạch chỉ thỉnh thoảng giật một cái — khán giả đọc ra
là "hệ thống đang từng bước tiến lên", chứ không phải bốn câu văn án độc lập. Độ đậm của loạn mã là ngữ pháp của thẻ này:
đậm = đang chuyển, nhạt = đang ở trong trạng thái này. Thanh tiến độ phía dưới xâu bốn nhịp thành một đường thời gian,
câu cuối thu xác suất về 0, dừng lại là kết thúc.

## Cốt lõi chuyển động
- Ô được dựng sẵn `MAXCH` span theo câu dài nhất (`min-width:0.66em` chiều rộng ô cố định),
  câu ngắn thì đệm khoảng trắng đối xứng hai bên (hàng căn giữa) — **ký tự không thêm không bớt, chỉ đổi nội dung**, cả hàng không bao giờ sắp xếp lại
- Chia đều thời đoạn: `slot = floor(frame / SLOT)`, tiến độ trong câu `p = (frame - slot·SLOT)/SLOT` (demo SLOT=38f;
  câu cuối cũng chạy `KF_LAST` theo 38f đó rồi giữ sạch tới cuối phim, chừa ~28f kết thúc)
- Keyframe xác suất glitch `KF=[1,0,0,0.1,0,0,1]` nội suy tuyến tính theo p: **đầu 1.0 loạn hết,
  đoạn giữa 0, khoảng p=0.5 bật lại 0.1 (thỉnh thoảng giật chữ), cuối lại về 1.0 chảy vào câu kế tiếp**
- Câu cuối dùng riêng `KF_LAST=[1,0,0,0.1,0,0,0]`, xác suất cuối về 0 → hình t=1 sạch
- Phán định từng ký tự: `rand(i·31 + bucket·17 + slot·97) < g` mới thay bằng ký tự trong kho chữ,
  ký tự trúng ngẫu nhiên lên màu nhấn điểm xuyết hoặc màu tối (demo aurora: hồng / tím tối); `bucket = floor(frame/2)`,
  tức cứ 2 khung tung lại một lần
- Cường độ rung cả hàng và tách RGB đều nhân g (giá trị hệ toạ độ thiết kế 480; demo nguyên bản 1920, câu 104px): `jx = ±g·10`px
  (demo ±g·36), `jy = ±g·4`px (demo ±g·10), `text-shadow` hai bên lệch `g·3`px (demo hồng / xanh băng mỗi bên g·10,
  g>0.04 mới bật) — **một biến độ đậm nhiễu cùng lúc điều khiển đổi chữ, dịch chuyển, tán sắc**, nên ba thứ không bao giờ tranh nhau; khi g>0.25 cùng g đó
  lại điều khiển thêm một dải xé ngang (hàng cắt ba đoạn, đoạn giữa dịch ngang, cao dải tung lại mỗi 2 khung), khi g>0.45 chồng thêm 3 khối bóng ảnh pixel
- Bố cục demo: dòng trạng thái phía trên (chấm xung + RENDERING · tên công trình · số render), ngoặc mảnh bốn góc ô, phía dưới đường ray tiến độ 1100px
  chạy tuyến tính đầy (trải nền độc lập với bốn nhịp, ba vạch chia bốn nhịp + đầu phát sáng) + `STEP n/4` / phần trăm (tabular-nums);
  khi câu cuối thu sạch cho một lần glow mềm (chỉ cho nhân vật chính một lần), tiến độ đầy thì trạng thái chuyển RENDERED, chấm thành đặc, rồi dâng lên một dòng ký tên màu nhấn (logo + tên brand mẫu)

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Danh sách câu | 4 câu, dài nhất 17 ký tự (demo `LOCKING BEAT GRID`) | Mỗi câu 42f là mức tối thiểu của "đọc kịp một trạng thái"; từ 5 câu trở lên mỗi câu không đủ 34f khán giả chỉ thấy nháy |
| Keyframe xác suất | `[1,0,0,0.1,0,0,1]` (6 đoạn) | Con số 0.1 ở giữa là bằng chứng "còn sống", bỏ đi thì giữa câu cứng đờ; chỉnh đoạn 0 lên 0.3+ cả phim nhòe thành lỗi |
| Tần số tung lại | Mỗi 2 khung (`floor(frame/2)`) | 1 khung đổi một lần nhòe thành dải xám; từ 4 khung trở lên loạn mã nhìn rõ là "một từ khác", không giống nhiễu |
| Biên độ rung | `x ±g·10` / `y ±g·4`px (hệ 480; nguyên bản 1920 khoảng ×3.6) | x lớn hơn y là chìa khoá của xé ngang (rung đều tỉ lệ đọc thành động đất); vượt ~2 bề rộng chữ thì cả hàng nhảy ra khỏi ô |
| Tách RGB | Trái đỏ phải cyan mỗi bên `g·3`px, ngưỡng g>0.04 | Đây là chứng minh thư của "lỗi điện tử"; không có ngưỡng thì xác suất 0.1 ở giữa sẽ làm chữ quanh năm lởm chởm viền |
| Font ô | SF Mono 26px (hệ 480; demo nguyên bản 104px), ô `0.64–0.66em` | Monospace + chiều rộng ô cố định là bắt buộc; letter-spacing 3px để giữa các loạn mã có chỗ thở, chen vào nhau đọc thành khối loạn mã |
| Thanh tiến độ | 150×2px (demo nguyên bản 1100×4px), tô gradient màu nhấn, tuyến tính + vạch chia bốn nhịp | Phần tử tuyến tính duy nhất, cho nhiễu bốn nhịp một chỗ tham chiếu ổn định; bỏ đi thì quay vòng không đọc ra "đang tiến" |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- **Khi đổi văn án của dự án, số ký tự bốn câu phải gần nhau (demo 12–17 ký tự)**: số ô dựng một lần theo câu
  dài nhất, câu ngắn đệm khoảng trắng bên phải — nếu một câu chỉ 4 ký tự, câu khác 30 ký tự,
  câu ngắn nằm trơ trọi bên trái trong 30 ô, bề rộng hàng suốt phim bị câu dài nhất chống, nhịp đọc thành trôi dạt
- Keyframe xác suất là 6 đoạn chia đều ánh xạ vào tiến độ trong câu: số câu đổi thì thời lượng mỗi câu đổi theo,
  nhưng hình dạng keyframe không đổi — nên số câu càng nhiều, thời lượng tuyệt đối của hai đoạn "loạn mã hoàn toàn" càng ngắn,
  cảm giác chuyển yếu đi, quá 5 câu thì phải nới rộng đoạn 1.0 ở đầu cuối
- Câu cuối phải dùng `KF_LAST` (cuối thu về 0): dùng KF thường sẽ làm t=1 dừng ở trạng thái loạn mã đầy,
  nối sang cảnh sau đọc thành chưa render xong
- Chuyên dùng nền tối: nền tối + nhiễu màu lạnh/sặc sỡ là nền móng của cả bộ phối màu (demo dùng tím đen aurora + tách hồng / xanh băng), trên nền sáng tách RGB
  gần như không thấy; âm thanh cũng phụ thuộc mạnh — bốn điểm chuyển tự nhiên là bốn điểm nhịp, thực chiến phải phối
  tiếng lỗi điện tử/bật tắt;
  kỷ luật phối xem sound-design.md (cùng loại phần tử cùng âm, bắn liên tiếp thì xen kẽ hai mẫu để chống cảm giác súng máy)

## Mã tham khảo
demos/typography/glitch-cycle/
(GlitchCycle.tsx)
