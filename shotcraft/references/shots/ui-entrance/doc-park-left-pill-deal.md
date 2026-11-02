---
name: doc-park-left-pill-deal
Mô tả: Tài liệu không phai đi mà trượt sang trái chỉ lộ khoảng 35% bề rộng và thu nhỏ nhẹ về 0.92, bên phải chia chậm ba viên pill trắng viền (vào bằng outBack) theo nhịp lời dẫn, mỗi viên yên vị thì phụ đề bên dưới đậm dần từng chữ, trước khi viên kế tới thì cả câu phai đi, tài liệu bên trái tự cuộn cực chậm suốt cảnh giữ cảm giác "đang được đọc"
Dùng cho: Đoạn theo lời dẫn "đưa kết luận phân tích từng điều một"; cảnh quay giải thích cốt lõi của sản phẩm hiểu tài liệu, lý do đề xuất, nhận xét duyệt
Thời lượng: khoảng 5.8s (174f@30fps)
Năng lượng: thấp (nhịp chia chậm, cả cảnh không có đỉnh; nhờ tự cuộn mà giữ độ sống)
---

## Ý đồ
Kết luận phải đưa từng điều một, người xem mới nhớ được. Nhưng nếu làm tài liệu nguồn phai đi, kết luận thành lâu đài trên không — người xem
không biết những lời này từ đâu ra. Cách giải của thẻ này là **để nguồn ở lại trong khung hình**: tài liệu đậu bên trái chỉ lộ một đoạn, vẫn
đang cuộn chậm (nghĩa là đang được đọc), mỗi kết luận bên phải đều mọc ra từ tài liệu này. Nhịp chia cố ý chậm,
để chừa cho lời dẫn thời gian nói hết một câu.

## Cốt lõi chuyển động
- Đậu (park) không phải phai đi: `seg(t, 0.06, 0.24, E.inOutCubic)` điều khiển
  `translateX(0→-55%) scale(1→0.92)`, `transform-origin: 0% 50%` để co lấy mép trái làm neo,
  khi tài liệu thu nhỏ không rời khỏi mép trái khung — cuối cùng chỉ lộ khoảng 35% bề rộng
- Tự cuộn thường trực: `translateY(-t * 120)` đều tốc liên tục (≈0.7px/f), nội dung dài hơn container từ 140px trở lên.
  Cách viết cũ `-(t*3 % 1) * 40` lấy modulo, nội dung không tuần hoàn thì cứ mỗi 1/3 độ dài cảnh cả trang nhảy ngược 40px, mắt thường thấy rõ, đã bỏ
- Chia chậm: điểm bắt đầu ba viên pill viết cứng `T0 = [0.26, 0.48, 0.70]` — khoảng cách 0.22 (khoảng 38f / 1.27s),
  đây là độ dài một câu lời dẫn ngắn, không phải stagger thông thường của UI
- Mỗi viên pill hai đường cong song song: `o = seg(t, f, f+0.035, E.outQuad)` lo độ trong suốt (nhanh, khoảng 6f),
  `b = seg(t, f, f+0.062, E.outBack)` lo `translateY(14→0) scale(0.94→1)` (chậm, khoảng 11f
  và có vọt) — thấy trước, yên vị sau, có cảm giác "đón lấy" hơn một đường cong đơn
- Phụ đề biên bốn đoạn: điểm bắt đầu `cs = f+0.05` (khoảng 3 khung sau khi pill yên vị), `show` dùng cửa sổ 0.02 hiện nhanh,
  `inn` đậm dần từng chữ trải trên `(ce-cs)*0.7`, `ce` là điểm bắt đầu của viên kế trừ 0.03 (viên cuối ce=0.98),
  `out` phai đi ở `ce-0.05→ce` — mỗi câu phụ đề đã dọn sạch trước khi viên pill kế vào cảnh, khung hình luôn chỉ có một câu
- Trạng thái cuối của pill là danh sách tĩnh (`top = 54 + k*48`), cả ba viên vào vị trí rồi ở lại màn hình mãi, đọc là
 "danh sách kết luận đã thành hình"
- Liên động với căn cứ: mỗi viên pill yên vị xong, câu căn cứ tương ứng trong tài liệu được bút highlight quét từ trái sang phải (f+0.06→0.13),
  một đường mảnh màu nhấn nối từ cuối dòng câu đó tới mép trái pill (f+0.04→0.11 draw-on), theo phụ đề câu đó rút đi mà phai

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Điểm bắt đầu chia | `T0 = [0.26, 0.48, 0.70]`, khoảng cách 0.22 (≈38f) | Khoảng cách chính là độ dài câu lời dẫn; ép xuống dưới 0.12 thì "đậm dần từng chữ" của phụ đề không chạy kịp, đọc là phụ đề loé lên rồi mất |
| Cửa sổ đậu | 0.06→0.24 (inOutCubic) | Phải thu xong trước viên pill đầu (0.26); chồng lên nhau sẽ đục kiểu "tài liệu còn đang trượt, pill đã chia" |
| Biên độ đậu | `translateX -55%` + `scale 0.92`, lộ khoảng 35% | Lộ quá ít (<25%) thì tài liệu thành đồ trang trí, mất nghĩa "nguồn"; lộ quá nhiều thì bên phải không đủ chỗ cho pill rộng 172px |
| Cửa sổ trong suốt pill | 0.035 (≈6f, outQuad) | Ngắn hơn cửa sổ dịch chuyển là chủ ý — thật trước, vững sau; hai cửa sổ dài bằng nhau thì đọc là mờ dần hiện thông thường |
| Cửa sổ dịch chuyển pill | 0.062 (≈11f, outBack), y 14→0, scale 0.94→1 | Cú vọt của outBack là cảm giác "bài rơi xuống bàn"; đổi sang outCubic thành trồi lên nhạt nhẽo |
| Trễ phụ đề | `cs = f + 0.05` (≈9f) | Pill yên vị (0.062) xong mới bắt đầu phụ đề; sớm hơn thì phụ đề xuất hiện trước kết luận |
| Hành trình đậm dần phụ đề | `(ce-cs)*0.7` | Chiếm 70% thời gian nhìn thấy của câu, 30% cuối là thời gian đọc ở trạng thái đặc hoàn toàn; chỉnh lên 1.0 thì phụ đề vừa đọc xong đã bị phai |
| Tự cuộn | `-t × 120px` đều tốc liên tục | Trên 5.8s khoảng 0.7px/f, tốc độ mức gợi ý "đang đọc"; >3px/f cướp chú ý thành trình diễn cuộn |

## Lỗi đã gặp
- Tự cuộn là dịch chuyển liên tục chứ không phải vòng modulo (modulo chỉ không nhảy ngược khi nội dung bản thân tuần hoàn chặt); khi đổi thời lượng hoặc
  hành trình phải bảo đảm nội dung tài liệu dài hơn container ít nhất cả đoạn hành trình, nếu không đoạn cuối sẽ cuộn ra trống
- `ce = 0.98` của phụ đề viên cuối nghĩa là nó phai ở 0.93→0.98, khung cuối chỉ còn ba viên pill không có phụ đề. Nếu muốn
  câu cuối ở lại đến cùng, đổi `ce` của viên cuối thành >1 và bỏ out
- Vị trí pill viết cứng `left:214px, top:54+k*48`, rộng 172px, là một bộ số đi kèm với tài liệu sau khi đậu (lộ khoảng 87px)
  trên canvas rộng 480. Đổi biên độ đậu của tài liệu phải đồng bộ sửa PX, nếu không hai bên chồng lên nhau
- Văn bản ba viên pill (trong demo là ba thẻ cảnh quay Crash Zoom / Deck Deal / Logo Sting mà brief video promo của brand mẫu đề xuất) và ba câu phụ đề đều là minh hoạ, và độ
  dài phụ đề ảnh hưởng trực tiếp tới việc "đậm dần từng chữ" đọc nhanh hay chậm — khi đổi sang văn bản thật phải chỉnh lại hành trình `inn` theo độ dài câu mới
- Số pill viết cứng là 3 (độ dài `T0`). Thêm lên 4 điều thì không đủ thời gian: điểm bắt đầu viên cuối sẽ vượt 0.9, phụ đề
  không chạy hết; từ 4 điều trở lên nên cân nhắc rút ngắn từng câu thay vì nhồi cứng
- `ce` của phụ đề phụ thuộc `T0[k+1]`, đổi điểm bắt đầu của bất kỳ viên nào đều kéo theo thay đổi thời gian hiển thị của phụ đề viên trước — đây
  là liên động có chủ ý (phụ đề luôn lấp đầy đến trước viên kế), nhưng khi chỉnh thông số phải ý thức đây không phải thông số độc lập

## Mã tham khảo
demos/ui-entrance/doc-park-left-pill-deal/
(DocParkLeftPillDeal.tsx)
