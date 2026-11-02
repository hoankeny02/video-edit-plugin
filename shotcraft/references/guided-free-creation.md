# guided-free-creation: quy trình dẫn dắt của chế độ cùng làm

Chế độ cùng làm dành cho người dùng muốn tham gia các quyết định nghiệp vụ và sáng tạo then chốt của
video ngắn sản phẩm. Nó giao brief sản phẩm, bảng quyết định, hướng hình ảnh, ánh xạ cảnh và
storyboard cuối cho người dùng xác nhận, còn chi tiết kỹ thuật dự án video giao cho agent thực hiện.
Chế độ tự do không đọc file này, cũng không dùng các điểm xác nhận từng giai đoạn ở đây.

## Mục lục

- Brief sản phẩm và tiền kiểm tư liệu an toàn
- Bảng quyết định từ yêu cầu tới thực thi
- Hướng hình ảnh và styleframe
- Ánh xạ tính năng sang cảnh
- Tra tên thẻ cảnh quay
- Xác nhận storyboard và duyệt cho sản xuất

## 1. Brief sản phẩm

Trước hết chỉ đọc để kiểm tra dự án, không viết code video, không sửa dự án nghiệp vụ, không thu
thập hay xuất nội dung nhạy cảm. Kiểm tra ngăn xếp công nghệ, điểm vào, lệnh khởi động, route trang,
component chính, trạng thái tương tác, API, chữ trên trang, token hình ảnh CSS, phụ thuộc bên ngoài
và rủi ro dữ liệu, và đánh giá những tính năng nào có thể diễn đạt rõ qua trạng thái trang thật.

Xuất một bảng brief sản phẩm do agent điền trước. Mỗi dòng đều phải nêu phán đoán hoặc đề xuất
trước rồi mới ghi căn cứ; đừng ném nguyên các trường cho người dùng tự điền.

```text
Giai đoạn hiện tại: hiểu sản phẩm

| Mục | Phán đoán hoặc đề xuất của agent | Căn cứ |
|---|---|---|
| Định vị dự án |  |  |
| Người dùng mục tiêu |  |  |
| Mục đích video |  |  |
| Điểm bán cốt lõi |  |  |
| Tính năng bắt buộc trình diễn |  |  |
| Trang/trạng thái dùng được |  |  |
| Tuyên bố màn hình đầu |  |  |
| Thời lượng/tỉ lệ khung/ngôn ngữ mong muốn |  |  |
| Nhạc/lồng tiếng |  |  |
| Cách xử lý dữ liệu theo quy định |  |  |
| Dấu hiệu hình ảnh |  |  |

Cần xác nhận:
1. Chỉ liệt kê những việc không xác định được từ dự án hoặc mô tả sẵn có của người dùng.
2. Với việc có thể đề xuất nhưng vẫn cần người dùng quyết, trước hết viết "phương án đề xuất + căn cứ", rồi hỏi ở đây.
```

Quy tắc điền:

- Điều xác định được từ README, mã nguồn, route, trạng thái trang, chữ hoặc computed styles thì điền
  thẳng phán đoán và bằng chứng, không hỏi nữa;
- Điều chưa chắc hoàn toàn nhưng có thể đề xuất hợp lý theo dự án thì điền đề xuất động, căn cứ đề
  xuất và các lựa chọn cần người dùng quyết;
- Điều hoàn toàn không phán đoán được thì ghi rõ "không thể phán đoán từ tư liệu hiện tại", chỉ đưa
  vào câu hỏi bên dưới;
- Mỗi lượt chỉ hỏi thêm 1–3 câu ảnh hưởng nhất tới kết quả video; không hiển thị trường "độ tin cậy";
- Đề xuất phải đến từ dự án hoặc trang đang tải lên, không được dùng đáp án cố định.

Sau khi người dùng xác nhận brief, trước hết làm một lượt **tiền kiểm tư liệu an toàn tạm thời**
theo cách xử lý dữ liệu: chỉ thu thập một ít ảnh chụp trang hoặc token cần để làm styleframe, không
cắt lát đầy đủ, không xuất toàn bộ, không đưa tư liệu cuối vào kho. Dữ liệu demo công khai chỉ được
giữ khi brief xác nhận rõ; dữ liệu khách hàng, cá nhân, nội bộ, khoá bí mật, thời gian thực hay nhạy
cảm khác phải thay thế, che hoặc đóng băng trước. Thông tin đã nêu rõ thì đừng hỏi lại.

## 2. Bảng quyết định từ yêu cầu tới thực thi

Viết các yêu cầu người dùng đã xác nhận, bằng chứng của dự án và lựa chọn thực thi của agent thành
cùng một bảng truy vết được. Đây không phải bảng quy tắc cố định "đối tượng → phong cách": mỗi
dòng đều phải ghi rõ căn cứ do dự án hiện tại và tư liệu người dùng mang lại, và cho phép agent đề
xuất khác với lối mòn thường gặp.

```text
Giai đoạn hiện tại: từ yêu cầu tới quyết định sản xuất

| Yêu cầu đã xác nhận | Căn cứ dự án/người dùng | Phạm vi thực thi bị ảnh hưởng | Agent đề xuất | Mục cần xác nhận |
|---|---|---|---|---|
| Mục đích video |  | Cấu trúc kể chuyện, lượng thông tin, CTA |  |  |
| Đối tượng mục tiêu và bối cảnh của họ |  | Bối cảnh, ngôn ngữ, nhịp, thứ tự ưu tiên tính năng |  |  |
| Điểm bán cốt lõi và tính năng bắt buộc trình diễn |  | Trạng thái trang, cảnh, chữ |  |  |
| Thời lượng/tỉ lệ khung/ngôn ngữ |  | Số cảnh, mật độ phụ đề, bố cục |  |  |
| Nhạc/lồng tiếng |  | Nhịp, quãng nghỉ, chừa trống cho SFX |  |  |
| Cách xử lý dữ liệu theo quy định |  | Thu thập, mock, che, duyệt cuối |  |  |
| Hướng hình ảnh |  | token, chất liệu, giọng điệu chuyển cảnh |  |  |
```

Bảng chỉ ghi những mục thực sự ảnh hưởng tới video này. Mục chưa xác định được giữ ở cột "Mục cần
xác nhận", mỗi lượt cộng lại chỉ hỏi 1–3 câu; mục đã xác nhận không được hỏi lại. Hướng hình ảnh,
ánh xạ cảnh, storyboard, thu thập tư liệu, thiết kế âm thanh và duyệt cuối về sau đều phải truy
ngược được về bảng này, và lưu trong design spec.

## 3. Hướng hình ảnh

Từ trang, mã nguồn hoặc computed styles trích font, bảng màu, bo góc, mật độ thông tin, ánh sáng và
tính cách chuyển động. Hướng hình ảnh xác nhận qua hai lượt:

1. Trước hết đưa ra tối đa 3 hướng bằng chữ tạo từ dự án hiện tại. Mỗi hướng nêu: tên, một câu
   tuyên bố hình ảnh, 3–5 từ khoá, font/màu/chất liệu, tính cách chuyển động đường máy, lý do phù
   hợp và đánh đổi. Chỉ khi sản phẩm thực sự hợp với chất cảm giấy, toà soạn hay kể chuyện mới đưa
   Ink Press vào ứng viên; không thể cố định thêm vào chỉ vì trong repo có nó.
2. Người dùng chọn 1–2 hướng vào vòng trong, hoặc rõ ràng uỷ quyền agent tự chọn. Với hướng vào
   vòng trong, làm một trang so sánh styleframe thực tế bằng HTML/CSS thuần: mỗi hướng trưng bày
   2–3 khung hình tĩnh 1920×1080 (ví dụ mở đầu thương hiệu, tính năng cốt lõi, kết thương hiệu), dùng
   tư liệu trang thật của sản phẩm hiện tại hoặc token hình ảnh đã trích, không viết code Remotion,
   không render video đầy đủ.
3. Dùng Playwright/Puppeteer chụp ảnh so sánh styleframe, trưng bày song song font, bảng màu, chất
   liệu, bố cục, ánh sáng và mật độ thông tin của các hướng. Người dùng xác nhận hướng cuối rồi mới
   vào ánh xạ tính năng sang cảnh.

Styleframe dùng để xác nhận ngôn ngữ hình ảnh tĩnh, một mình nó không chứng minh được easing, tốc độ
đường máy hay nhịp; những thứ đó vẫn cần xét theo token chuyển động và các thẻ trong
`references/shots/`. Nếu chênh lệch chuyển động không thể phán đoán qua chữ và mẫu, thì làm thêm thử
chuyển động ngắn. Khi người dùng đã đưa quy chuẩn thương hiệu nghiêm ngặt, video tham khảo rõ ràng,
chọn thẳng Ink Press, hoặc rõ ràng uỷ quyền agent tự chọn và bỏ qua xác nhận hình ảnh, có thể ghi lý
do rồi bỏ qua so sánh styleframe.

## 4. Ánh xạ tính năng sang cảnh

Trước hết liệt kê tính năng sản phẩm, rồi quét mục đích, năng lượng, thời lượng đề xuất và giới hạn
trong frontmatter các thẻ ở `references/shots/`. Đề xuất cảnh ưu tiên và dự phòng cho từng tính năng
bắt buộc trình diễn:

| Tính năng | Cảnh ưu tiên | Cảnh dự phòng | Hình ảnh cần diễn đạt gì | Trạng thái trang cần có |
|---|---|---|---|---|

Người dùng có thể chấp nhận, thay, xoá hoặc uỷ quyền agent tự chọn. Sau khi chốt ánh xạ, phải đọc
trọn các thẻ đã chọn và theo "Mã tham khảo" tìm đúng mã nguồn demo; không có cảnh phù hợp thì có thể
viết mới, nhưng phải nêu phạm vi viết mới và rủi ro cần xác minh.

Bảng ánh xạ này không phải storyboard đầy đủ, không được bắt đầu làm ngay sau khi người dùng xác
nhận ánh xạ. Nó chỉ xác định "tính năng nào của sản phẩm dùng ngữ pháp cảnh nào"; sau đó còn phải
vào mục 5 để triển khai thứ tự cảnh, thời lượng, trạng thái trang, động tác cụ thể, tư liệu, phụ
đề, chuyển cảnh và âm thanh.

## 5. Tra tên thẻ cảnh quay

Thư viện thẻ nằm ngay trong repo này (`references/shots/`), gồm định nghĩa cảnh và mã nguồn triển
khai. Người dùng không cần mô tả hoạt hình, chỉ cần đưa tên thẻ.

Nhận được tên thẻ thì xử lý theo thứ tự:

1. Tra tên thẻ bằng `ls references/shots/*/<ten>.md`, kiểm tên thẻ và kiểu trong file đó; không
   dùng đoán mờ thay cho kiểm tra thực tế;
2. Đọc trọn file thẻ tương ứng trong `references/shots/`;
3. Theo đường dẫn rõ ràng ở mục "Mã tham khảo" của thẻ, phân giải kiểu cụ thể tới đúng TSX demo; nếu
   tài liệu chỉ ghi thư mục demo thì đọc các file trong thư mục và dựa vào tên export, chú thích và
   ngữ nghĩa kiểu để xác định file tương ứng;
4. Ghi vào design spec: tên thẻ, kiểu, file thẻ, TSX demo chính xác;
5. Nếu thẻ cần component dùng chung thì đọc và copy file tương ứng trong `assets/lib/`;
6. Giữ nguyên easing, tỉ lệ thời gian, thời điểm mask và tham số "lỗi đã gặp / điểm sống còn" đã được chỉnh trong demo;
7. Chỉ thay ảnh chụp, toạ độ layout, chữ, token thương hiệu và các tham số bố cục cần thiết của sản phẩm mục tiêu.

Người dùng có thể đưa tên ở hai dạng:

```text
spotlight-hero-card
shot-transitions · whip-pan
```

- Chỉ có tên thẻ: dùng kiểu mặc định của thẻ; nếu nhiều kiểu của cùng thẻ khác nhau rõ rệt về cách
  diễn đạt, agent trước hết đề xuất một kiểu cụ thể theo cảnh trước sau và khí chất sản phẩm, nêu lý
  do, khi cần thì để người dùng xác nhận.
- `tên thẻ · tên kiểu`: ưu tiên dùng kiểu cụ thể người dùng gọi tên, đọc đúng triển khai, không tự ý đổi kiểu.
- Tên không tồn tại: báo không khớp được, và đưa tên thẻ thật gần nhất trong repo; không bịa theo tên.

Nghiêm cấm chỉ dựa vào nghĩa của tên thẻ để viết lại một bộ hoạt hình gần giống. File thẻ cung cấp
ngữ nghĩa, mã nguồn demo mới là sự thật về thông số. Sau khi người dùng chọn nhiều cảnh, đem chúng
ánh xạ với tính năng sản phẩm rồi tiếp tục sinh storyboard đầy đủ.

## 6. Xác nhận storyboard

Kết hợp các tính năng và cảnh đã xác nhận thành storyboard, tối thiểu gồm:

```text
| # | Thời gian/frame | Thông tin tính năng | Thẻ cảnh | Động tác chính | Nguồn tư liệu | Phụ đề/SFX |
```

Kiểm mỗi cảnh chỉ kể một hiệu ứng chính, chữ thương hiệu hold ít nhất 1 giây, hiệu ứng hàng loạt kết
thúc tĩnh ít nhất 0.5 giây, tránh tagline lặp hay để cùng một hiệu ứng lặp đi lặp lại làm nhân vật
chính. Người dùng xác nhận storyboard và design spec cuối thì cả hai cùng tạo thành **duyệt cho sản
xuất**: không mở lại các vấn đề nghiệp vụ hay sáng tạo đã xác nhận trước đó, chỉ bổ sung những điểm
chưa quyết cần cho triển khai. Lúc này mới thu thập tư liệu cuối toàn bộ (ảnh toàn trang 2x, lát cắt
phần tử, layout.json), chuyển storyboard đã duyệt thành timeline cấp frame, rồi vào thu thập tư liệu
cuối ở giai đoạn 4, triển khai từng cảnh ở giai đoạn 5, thiết kế âm thanh ở giai đoạn 6 và duyệt cuối
ở giai đoạn 7 của `pipeline.md`.

Lưu brief sản phẩm, bảng quyết định từ yêu cầu tới thực thi, hướng hình ảnh/token, styleframe hoặc
lý do bỏ qua, ánh xạ tính năng sang cảnh, tên thẻ và kiểu cụ thể, storyboard cuối và cách xử lý dữ
liệu mà người dùng đã xác nhận thành design spec ổn định (hoặc cung cấp đầy đủ khi bàn giao duyệt
cuối), làm cơ sở duyệt của `final-review.md`. Đừng để agent duyệt cuối độc lập phải dựa vào các đoạn
chat rời rạc để đoán người dùng đã xác nhận gì.

## Quy tắc mặc định và bỏ qua

Khi người dùng uỷ quyền agent toàn quyền quyết định, vẫn phải suy ra động theo nội dung sản phẩm:
sinh hướng từ token hình ảnh, chọn cảnh từ tính năng cốt lõi và trạng thái trang, đề xuất thời
lượng/tỉ lệ khung/ngôn ngữ từ kênh phát hành, số tính năng và mật độ đọc, đề xuất nhạc từ năng lượng
và nhịp thương hiệu. Chỉ khi dự án và mô tả người dùng đều không có manh mối liên quan mới dùng 30–38
giây, 1920×1080 làm mặc định lót đáy. Cách xử lý dữ liệu theo rủi ro dự án: dữ liệu demo công khai có
thể dùng tiếp, dữ liệu khách hàng, cá nhân hoặc nội bộ chuyển sang nội dung hư cấu/đã che. Trước lần
render cả video đầu tiên vẫn phải nộp storyboard để lưu, trừ khi người dùng rõ ràng yêu cầu không xem
sản phẩm trung gian.

## Định dạng mỗi lượt trả lời

```text
Giai đoạn hiện tại:
Đã xác nhận:
Lượt này cần xác nhận:
Sau khi xác nhận sẽ giao:
```
