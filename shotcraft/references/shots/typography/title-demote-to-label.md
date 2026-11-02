---
name: title-demote-to-label
Mô tả: Tiêu đề lớn hạ cấp thành nhãn tiết hai kiểu — A tiêu đề lớn căn giữa hiện ra đứng vững một nhịp rồi co liên tục 0.3x dịch lên góc trái trên thành nhãn tiết nhỏ, vùng nội dung lớn lên bên dưới; B cùng bộ chiêu nhưng lúc ra sân có khối highlight trạng thái chọn văn bản quét vào rồi rút đi
Dùng cho: mở chương (tiêu đề làm nhân vật chính trước rồi nhường cho nội dung); chuyển tiết của phim hướng dẫn/demo tính năng; kiểu B thêm ám chỉ danh tính cho sản phẩm loại "văn bản/chỉnh sửa"
Thời lượng: A ~3.7s (112f) / B ~4.5s (134f); demo hai kiểu phát nối tiếp 246f
Năng lượng: thấp-trung bình (loại biến đổi bố cục, cảnh bầu không khí)
Nhãn: transition
---

## Ý đồ
Số phận thường lệ của tiêu đề chương là "xuất hiện→biến mất→nội dung ra sân", tiêu đề và nội dung không quen biết nhau.
Thẻ này làm tiêu đề **hạ cấp mà không rút lui**: chữ lớn căn giữa đứng vững một nhịp tuyên bố chủ đề, rồi một lần nội suy liên tục
co về 0.3x bay lên góc trái trên, hạ xuống thành nhãn mục của tiết này — nó vẫn ở trên màn hình,
chỉ từ nhân vật chính thành biển số cửa. Khán giả được trí nhớ không gian miễn phí: từ lớn vừa rồi chính là
từ nhỏ ở góc trái trên bây giờ, tiết này nói về nó. Khung nội dung đã bắt đầu lớn lên ngay trong lúc hạ cấp,
giao nhận không có khoảng trống.

## Cốt lõi chuyển động
- Hạ cấp là **một lần nội suy liên tục**, 26f in-out bất đối xứng (bezier(0.6,0,0.18,1): khởi đầu dứt khoát, điểm hạ cánh rất mềm):
  scale 1→0.22 (tiêu đề 220px → nhãn ≈48px) + vị trí (960,540)→(216,196) cùng một đường cong — chia hai đoạn (co trước bay sau) đọc thành hai động tác
- transform-origin trái giữa; lượng hiệu chỉnh căn giữa translate(-50%) đồng bộ về 0 theo nội suy
  (`translate(${-(1-dem)*50}%, -50%)`) — không về 0 thì điểm cuối lệch nửa bề rộng
- Hiện ra khi ra sân: tiêu đề từng chữ nhô lên từ dưới đường mặt nạ (rise, 16f/chữ, so le 1.6f), dấu chấm đỏ son muộn 10f nảy ra có overshoot;
  dòng mắt mono "CHAPTER 01" letter-spacing từ rộng siết lại. Sau khi hiện ra phải đứng vững ≥18f rồi mới hạ cấp (demo 20f, trong lúc đó đẩy gần cực chậm 1.5%) —
  chưa đứng vững đã co thì nhịp tuyên bố bị ăn mất. Dòng mắt theo lúc cất cánh 6f mờ đi, trước khi hạ cánh tiền tố nhãn "01 /" quét vào từ trái nhận ca
- Nội dung lớn lên so le (demo là trang bàn làm việc storyboard của brand mẫu, tiêu đề hai tiết lấy câu ngắn brand "Frame." "Craft."; A = 60px dẫn nhập + ba thẻ (thẻ cảnh quay / đánh giá người dùng / khớp nhịp nhạc); B = 58px kịch bản storyboard + vùng chọn trong câu → nối dây → chú thích bên lề khớp thẻ cảnh quay): mỗi khối cắt lộ ra từ trái (rộng 0.3→1, chữ không bị ép dẹt) + dịch lên 30px fade-in,
  dày trước thưa sau so le; điểm bắt đầu lớn lên là lúc hạ cấp tiến hành đến 12f, tiêu đề còn đang bay nội dung đã lớn — phần chồng này là nguồn của "giao nhận không khoảng trống".
  Đường phân cách trải toàn bề rộng vẽ muộn vài khung, đừng để nó lớn lên cùng khung trên đường bay của tiêu đề
- Highlight chọn của kiểu B: hai phần trăm mép trái/bề rộng nội suy riêng — lúc quét vào bề rộng 0→100%
  (phủ lên, 10f), lúc rút đi mép trái 0→100% (nhường ra từ trái, 8f); highlight rút sạch rồi mới bắt đầu hạ cấp
- Bay hạ cấp theo hiệu số vị trí chia tốc độ thêm motion blur có hướng (đứng yên bằng 0); vùng chọn kiểu B dùng màu nhấn trong suốt 20% + con trỏ chèn bám theo mép phải
- Hai kiểu phát nối tiếp không nháy trắng: dùng chung một sân khấu, nội dung A ease-in dịch lên 12f rút lui → tiêu đề lớn B hiện ra tại chỗ;
  trước khi B hạ cấp, nhãn A dịch lên một hàng, co về 0.7, chuyển xám thành "tiết trước", nhãn B hạ vào cùng một ô (cách làm nhiều tiết dùng liên tiếp không chồng)
  (demo xuất `TITLE_DEMOTE_TO_LABEL_DURATION` = 246f, look = paper)

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Nội suy hạ cấp | 26f in-out bất đối xứng, scale→0.22 (hạ thành ≈48px) | <14f đọc thành tiêu đề bị búng đi; điểm cuối >0.45 nhãn quá lớn đè nội dung; nhãn <40px không đọc được |
| Nhịp đứng vững | Sau khi hiện ra đứng yên ≥18f | Bỏ nhịp này, khán giả chưa đọc xong tiêu đề nó đã chạy, hạ cấp làm uổng |
| So le nội dung | Dày trước thưa sau, khối 18–22f, rộng 0.3→1 | Tất cả lớn lên cùng thời lượng đọc thành làm mới trang chứ không phải "lớn lên" |
| Điểm bắt đầu lớn lên | Sau khi hạ cấp bắt đầu +12f | Đợi tiêu đề hạ cánh hoàn toàn mới lớn lên thì trống 8f lạnh sân |
| Highlight chọn | Quét vào 10f / hold 10f / rút 8f, màu nhấn trong suốt 20% | Highlight hold <5f đọc thành bug nhấp nháy; không rút sạch đã hạ cấp thì khối màu bay theo rất bẩn |
| Giao nhận hai tiết | Nội dung cũ exit 12f dịch lên rút lui; nhãn cũ 16f dịch lên một hàng chuyển xám | Nhãn cũ không nhường chỗ, nhãn mới hạ lên người nó = nghĩa địa nhãn |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Phân công với cách quay khoá cảnh "tiêu đề ghim vào không gian 3D biến dạng theo phối cảnh máy quay" (đã nghỉ hưu)
  (loại không gian), thẻ này là hạ cấp liên tục thứ bậc bố cục 2D (loại bố cục) — muốn "tiêu đề ở trong
  không gian sản phẩm" dùng thẻ kia, muốn "tiêu đề thành tên mục" dùng thẻ này, cùng phim chọn một
- Trên đường hạ cấp không được có phần tử khác động — tiêu đề bay là tiêu điểm duy nhất toàn màn hình, khung xương lớn lên
  dưới điểm hạ cánh của nó không tranh (điểm bắt đầu lệch nhau), nhưng popup/con trỏ loại cùng khung ra sân thì chắc chắn tranh
- Nhiều tiết dùng liên tiếp (mỗi tiết một lần hạ cấp) nhãn góc trái trên phải **xuống hàng không chồng**: nhãn mới hạ vào
  nhãn cũ dịch lên nhường chỗ, nếu không từ tiết hai góc trái trên thành nghĩa địa nhãn
- Highlight chọn của kiểu B là ám chỉ sản phẩm "chữ có thể được chọn", sản phẩm không phải loại trình soạn thảo/tài liệu
  dùng sẽ trống nghĩa, đừng thêm cho đẹp
- Văn án tiêu đề ≤3 từ — hạ cấp xuống 0.3x còn phải làm nhãn đọc được, câu dài co xong chỉ còn một vệt xám

## Mã tham khảo
demos/typography/title-demote-to-label/
(TitleDemoteToLabel.tsx)
Nguồn video gốc: perplexity-promo 16–18.5s; biến thể kiểu B bắt nguồn từ framer text-selection-title
