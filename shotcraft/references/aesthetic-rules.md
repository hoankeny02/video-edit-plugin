# Quy tắc thẩm mỹ (theo tiền lệ)

Nguồn: tiền lệ đúc kết từ nhiều video promo phải làm lại trong thực tế (video thành phẩm mẫu xem `template/`).

**Cách dùng**:
- Mỗi điều = quy tắc (một câu làm được ngay) + tiền lệ (nguyên văn lời người dùng / quá trình làm lại) + câu tự kiểm. Thiếu một trong ba là không đạt.
- Ở giai đoạn 7 của pipeline.md (nghiệm thu), **duyệt lần lượt từng điều** và xuất báo cáo tự kiểm theo định dạng: `mã ✓` hoặc `mã ✗(vị trí)` (vị trí = tên cảnh quay/số frame).
- Có thể cố ý vi phạm quy tắc (khi phong cách cần), nhưng mỗi lần vi phạm phải ghi vào tài liệu mô tả của dự án đó (nêu rõ vi phạm điều nào, vì sao).
- Hệ mã: R (nhịp) / Q (chất cảm · chuyển động máy · bố cục) / S (âm thanh) / C (câu chữ) / P (quy trình). Mã đã công bố thì không đánh số lại, điều mới chỉ thêm vào cuối.

## Mục lục

- Nhịp (R)
- Chất cảm, chuyển động máy và bố cục (Q)
- Âm thanh (S)
- Câu chữ (C)
- Quy trình (P)

---

## Nhịp (R)

### R1. Thông tin chính chốt xong phải có nhịp thở, wordmark thương hiệu hold đủ 1 giây
Quy tắc: phần tử mang thông tin (thẻ chữ/con số/toàn cảnh lưới) chốt xong thì đứng yên ≥1s rồi mới chuyển cảnh; khoảng dừng để thở ưu tiên dành cho điểm nhớ thương hiệu (khoảnh khắc wordmark chốt), không dành cho thẻ nội dung thường.
Tiền lệ: người dùng: "sau khi tiêu đề đầu tiên gõ ra thì dừng một giây", "không phải thẻ chữ đầu tiên, tôi nói là animation AI field lab xuất hiện ở đầu và cuối, xuất hiện xong kéo dài thêm 1 giây". Lúc đầu dừng nhầm đối tượng, revert rồi làm lại, chốt phương án: wordmark ở đầu và cuối mỗi chỗ hold đủ 1 giây.
Tự kiểm: mỗi "khung hình muốn khán giả nhớ" có khoảnh khắc đứng yên trọn vẹn không? Khoảng dừng dành cho thương hiệu/thông tin chính, hay tiện tay cho một phần tử thường?

### R2. Cảm giác tốc độ đến từ gia tốc chứ không phải chạy đều nhanh; chuyển động theo nhóm gắn ẩn dụ vật lý, kết thúc dừng 0,5s
Quy tắc: bay vào/cuộn đều dùng easing phi tuyến + so le không đều, chuyển động đều đọc ra như PPT rẻ tiền; nhiều phần tử cùng loại vào cảnh thì dùng nhịp tăng tốc cứng kiểu "càng lúc càng nhanh", tốt nhất gắn một ẩn dụ vật lý (như chia bài), đầy bảng thì đứng yên 0,5s rồi mới sang nhịp kế.
Tiền lệ: người dùng: "các thẻ cứ chồng xuống thì phải càng lúc càng nhanh, tốc độ scroll cũng càng lúc càng nhanh, và cuối cùng dừng 0,5 giây", "cuối cùng tốc độ cũng chưa đủ nhanh... thẻ tự bay theo thứ tự về vị trí của mình, về chỗ càng lúc càng nhanh". Đầu tiên làm scroll tăng tốc + dừng 0,5s, sau đó đổi thành kiểu chia bài tăng tốc cứng: flood trừu tượng làm năm vòng không hội tụ, đổi sang ẩn dụ chia bài thì qua ngay một vòng.
Tự kiểm: có phần tử nào đang chuyển động thẳng đều không? Vào cảnh hàng loạt có càng lúc càng nhanh và cuối có khoảng đứng yên để thở không?

### R3. Nhịp thà chậm đừng nhanh: bản đầu mặc định chậm đi một bậc, cung chuyển động chính ≥3s, tương tác demo theo tốc độ thao tác người thật
Quy tắc: cung chuyển động chính của cảnh mở đầu (lấy nét → lơ lửng → về vị trí, một đường cong hoàn chỉnh) tối thiểu 3 giây; mô phỏng tương tác thật (gõ chữ, lọc, bấm) chạy theo tốc độ thao tác thật của người, khán giả phải làm theo được một lượt; khi xếp timeline thì dành sẵn ngân sách frame hold/rest, bản đầu gần như luôn quá nhanh.
Tiền lệ: sáu lần phản hồi độc lập trong cả video đều chỉ về "chậm lại/dừng lâu hơn", chưa từng có phản hồi ngược lại là "chậm quá". Người dùng: "cảnh đầu vẫn quá nhanh, chậm xuống 3 giây", "quá trình vào ô tìm kiếm gõ chữ rồi lọc ra thẻ quá nhanh, chậm lại một chút". Cảnh mở đầu qua nhiều lần chậm đi thành macro opening 3s, đoạn tương tác sửa thành type-and-filter không vội không hoảng.
Tự kiểm: xem từng cảnh như lần đầu: chỗ nào xem không rõ? Đoạn tương tác thì mình có làm theo được một lượt không?

### R4. Khớp nhịp nhạc là ràng buộc về thời điểm, không phải phóng to biên độ: cú va chạm cấp toàn khung ≤3 chỗ cả video, mặc định chỉ động ở lớp phần tử
Quy tắc: video nhạc nền nhịp mạnh, "điểm cắt rơi đúng phách" không có nghĩa là "mỗi phách đập vào khung hình" — các cú va chạm tác động lên toàn khung/lớp máy quay (scale pump toàn khung/rung màn hình/flash frame/frame âm bản) coi như big slam để quản lý: cả video ≤3 chỗ, ghim vào danh sách hit mạnh nhất ở music-beat-sync §2b, hai chỗ liền nhau cách nhau ≥16 phách; các điểm nhịp còn lại chỉ để động tác tác động lên phần tử chính; loại pump theo nhịp đánh liên tiếp mỗi lần ≤4 phách, cả video ≤1 lần. Bảng kick là kho ứng viên chứ không phải cò súng. **Đơn vị đếm là một lần dùng thủ pháp/set-piece, không đếm theo số sự kiện con bên trong**: một lần áp dụng một thẻ (paparazzi chớp ba lần, trailer-bumper cắt ba nhát) tính là một suất, cấu trúc bắn liên tiếp do chính thẻ ghi và giới hạn số lần cả video vẫn có hiệu lực, không bị điều này đếm lặp từng frame.
Tiền lệ: phản hồi người dùng (2026-08-22): "nếu có nhạc, cảnh quay sẽ rung theo nhịp, làm hỏng cảm giác xem" — nguyên nhân là ánh xạ kick→va chạm của music-beat-sync bị thực thi thành pump toàn khung từng phách: bài trống mạnh gần như phách nào cũng có kick, mỗi phách "bị đập" cộng với lớp máy quay thì thành hình ảnh rung theo tần số nhịp. Cùng họ với Q3: Q3 cấm rung kiểu nhiễu (handheld), điều này cấm rung kiểu theo nhịp.
Tự kiểm: ở đoạn cao trào lấy 8 phách liên tiếp xem từng frame: scale/dịch chuyển toàn khung có đập theo từng phách không? Đếm số va chạm tác động lên toàn khung/lớp máy quay trong cả video: quá 3 chỗ chưa? Mỗi chỗ có khớp danh sách hit mạnh nhất không?

---

## Chất cảm · chuyển động máy · bố cục (Q)

### Q1. Tái hiện trang đã có thì phải dùng ảnh chụp thật; tự vẽ UI chỉ cho cảnh không phải tái hiện và chất lượng/tính diễn đạt đạt chuẩn; dữ liệu xử lý theo mức rủi ro
Quy tắc: mọi cảnh thể hiện trang có sẵn của sản phẩm, bước đầu tiên là dùng trình duyệt headless chụp trang thật (texture cả trang + cắt riêng từng phần tử + json toạ độ), không tự vẽ texture giả lập để tái hiện; cảnh không phải tái hiện (mở đầu trừu tượng/đoạn thương hiệu/thành phần trưng bày độc lập không tồn tại trên trang) cho phép tự vẽ UI, nhưng chất lượng (chất cảm cỡ xuất bản, đối chiếu chuẩn Q10) và tính diễn đạt rõ ràng (khán giả nhìn là hiểu đó là gì) là ngưỡng cứng, không đạt thì quay lại hướng chụp ảnh. Dữ liệu demo công khai chỉ được giữ khi brief sản phẩm xác nhận rõ; nội dung của khách hàng, cá nhân, nội bộ, khoá bí mật, thời gian thực hoặc nhạy cảm khác phải tạo giả, ẩn danh hoặc đóng băng trước. Tài liệu tự vẽ cũng áp dụng cùng chuẩn này.
Tiền lệ: người dùng: "tôi muốn dùng trang thật rồi thêm animation", "đừng dùng dữ liệu thật, làm một bộ fake, đừng nhắc tên khách hàng". Đổi sang dựng lại bằng dashboard thật, bản tự vẽ texture mô phỏng làm cả buổi chiều trước đó bị bỏ toàn bộ. Điều chỉnh (2026-07-13, người dùng quyết): "không nhất thiết đều phải từ ảnh chụp trang thật, có thể tự vẽ thành phần UI, chỉ cần bảo đảm chất lượng và tính diễn đạt rõ ràng" — ràng buộc của tiền lệ thu hẹp thành "không dùng tự vẽ để tái hiện trang có sẵn".
Tự kiểm: mỗi khối UI: nó có đang tái hiện trang có sẵn không? Nếu có thì phải từ ảnh chụp; chất cảm và cách diễn đạt của bản tự vẽ qua được mức soi xét cỡ Q10 không? Dữ liệu nguồn có đúng mức dữ liệu đã xác nhận và không chứa thông tin khách hàng, cá nhân, nội bộ hay khoá bí mật chưa được phép không?

### Q2. Texture UI trong phối cảnh 3D rasterize theo kích thước gốc rồi thu nhỏ khi dùng; chữ nhoè thì kiểm tra chuỗi độ phân giải texture trước
Quy tắc: texture UI trong cảnh 3D rasterize ở 2–4 lần kích thước hiển thị, lấy mẫu thu nhỏ trong 3D (phóng to dùng CSS zoom cấp layout chứ không dùng transform scale); chữ mờ thì kiểm tra đường rasterize trước, đừng động vào máy quay/DoF trước.
Tiền lệ: người dùng ba lần liên tiếp: "rõ ràng thẻ bị mờ", "vẫn chưa đủ nét... có các ô vuông pixel", "độ nét chữ của cảnh đầu tiên vẫn chưa giải quyết". Chỉnh DoF chỉ trị ngọn không hiệu quả, đổi sang rasterize theo kích thước gốc mới có độ sắc nét 4x thật, cuối cùng mở rộng CSS zoom ra mọi lớp trang 3D để trị tận gốc.
Tự kiểm: chụp từng frame ở cảnh phóng to/phối cảnh để xem mép chữ: có ô vuông pixel không? Độ phân giải nguồn texture có ≥ 2 lần kích thước hiển thị không?

Chi tiết kỹ thuật (thẻ kỹ thuật cũ hires-rasterize-3d-text được đúc kết về đây, mã tham khảo template/src/aifl/live/PageCam.tsx):
- **Nguyên nhân gốc**: Chromium rasterize lớp ghép 3D theo chiều rộng layout 1920 rồi GPU phóng to — nội dung bị hạ mẫu rồi mới phóng to thì chắc chắn mờ, không liên quan tới thông số máy quay/độ sâu trường ảnh.
- **Cách giải**: lượng phóng to không dùng `transform: scale(zoom)` mà dùng thuộc tính CSS `zoom` (thu phóng cấp layout), để Chromium rasterize theo kích thước thiết bị sau khi phóng, lấy mẫu giảm từ nguồn nét cao. Toạ độ phải đổi theo `Tx = 960/zoom − cx` để giữ khớp khung hình với chế độ mặt phẳng (PageCam.tsx:100-114 có suy dẫn đầy đủ), quên đổi thì lệch tiêu điểm.
- **Phối hợp**: cả trang 2x (deviceScaleFactor: 2), phần tử hero chụp riêng cấp phần tử 4x, giai đoạn tiến vào dùng cross-fade 6f để che texture trang độ phân giải thấp (fade quá dài sẽ thấy hai lớp lệch nhau).
- **Thứ tự kiểm tra**: chữ mờ → kiểm tra chuỗi độ phân giải nguồn texture trước (tỉ lệ chụp → đường rasterize → cách phóng), cuối cùng mới tính đến máy quay. DoF chỉ để tạo không khí, mãi mãi không phải lời giải cho độ nét (thực nghiệm cho thấy vô hiệu). Khi xác minh dùng chụp từng frame, cắt và phóng to xem mép chữ, nhìn ảnh thu nhỏ bằng mắt thường sẽ không phát hiện.

### Q3. Máy quay phải vững: video promo sản phẩm mặc định không thêm rung tay cầm
Quy tắc: video promo UI cảnh sáng cấm handheld shake; nhiễu máy quay chỉ dùng giá trị rất nhỏ trong video không khí tối khi rõ ràng muốn cảm giác tư liệu, và phải tự kiểm frame render để chắc chắn không rung ngoài ý muốn.
Tiền lệ: người dùng: "góc nhìn cảnh quay rất tệ, lại còn rung nhẹ không biết vì sao". Bỏ handheld shake, dựng lại bố cục thì không còn khiếu nại về rung; một video không khí cảnh tối khác giữ shake=0.02 không bị phàn nàn — ranh giới áp dụng được vạch ra từ đó (ranh giới suy đoán).
Tự kiểm: xem frame render từng cảnh: có rung máy quay nào không xuất phát từ ý đồ kể chuyện không?

### Q4. Hiệu ứng highlight/quét sáng thà thiếu đừng thừa: không phát hàng loạt, một cảnh tối đa một lần cho nhân vật chính, và phải cắt trong biên bo góc
Quy tắc: hiệu ứng kiểu glint/ánh sáng loé lướt qua không làm hàng loạt — phần tử vào cảnh hàng loạt dựa vào chính chuyển động chứ không phát sáng từng cái; hiệu ứng sáng giữ lại phải bị border-radius/overflow của phần tử chứa cắt, ánh sáng tràn ra ngoài góc bo là nguồn gốc điển hình của cảm giác rẻ tiền. Đường kỹ thuật của hiệu ứng sáng bản thân không bị cấm: sheen/ánh sáng loé đơn điểm, dành cho nhân vật chính, thực hiện chất lượng cao thì được làm, làm xong thì nhìn frame render tự hỏi "đẹp không" rồi mới giao.
Tiền lệ: người dùng hai lần bác: "không cần mỗi thẻ đều nhấp nháy một cái", "hiệu ứng ánh sáng loé lướt qua khi thẻ xuất hiện bỏ đi, không đẹp". Theo đó bỏ glint từng thẻ, bỏ ánh sáng loé lướt, cắt highlight quét sáng của chip vào trong biên bo góc. Làm rõ (2026-07-13 người dùng): việc bác bỏ nhắm vào "phiên bản thực hiện không đẹp", "không có nghĩa đường kỹ thuật/loại hiệu ứng này không khả thi" — lệnh cấm phát hàng loạt và cắt theo góc bo không đổi, nhưng thủ pháp ánh sáng loé/quét sáng có thể thử lại với tiêu chuẩn thực hiện cao hơn.
Tự kiểm: đếm số lần glint/sweep trong cả video: có vượt quá "một lần cho phần tử chính" không? Mỗi hiệu ứng sáng có bị góc bo cắt không? Mỗi hiệu ứng sáng giữ lại, tự xem với tốc độ bình thường có thấy đẹp không?

### Q5. Cảnh mở đầu chỉ có một nhân vật chính: một chủ thể + cung chuyển động trọn vẹn thắng nhiều phần tử nhảy múa tập thể
Quy tắc: thông tin mở đầu thà ít mà tập trung — một phần tử chính, một đường cong trọn vẹn (rọi sáng → đẩy gần → lơ lửng → viền sáng → về vị trí), nhiều phần tử cùng múa không gánh nổi ấn tượng đầu tiên.
Tiền lệ: người dùng: "cảnh đầu tiên, chỉ cần tập trung vào một tấm thẻ, và làm nó có chất cảm hơn". Cảnh mở đầu bị lật đổ sáu lần trong một đêm, cấu trúc một thẻ định hình xong thì cho đến khi ra video chưa động lại cấu trúc.
Tự kiểm: cảnh mở đầu có mấy thứ "muốn khán giả nhìn"? Cung chuyển động của nhân vật chính có trọn vẹn (khởi-thừa-lạc) không?

### Q6. Góc máy phục vụ khả năng đọc: cảnh dày thông tin nhìn chính diện, cận cảnh chữ dùng góc nghiêng ngang, nghiêng cách điệu thì xác minh từng cảnh
Quy tắc: góc máy cách điệu quyết định theo từng cảnh — cảnh kể chuyện/cảm xúc được nghiêng, cảnh dày thông tin như danh sách/chồng thẻ giữ chính diện; cận cảnh thẻ có chữ dùng góc máy nghiêng ngang, tránh góc ngước/cúi lớn làm hỏng khả năng đọc chữ; cấm áp một phong cách góc máy cho toàn bộ theo kiểu cào bằng.
Tiền lệ: nghiêng đồng loạt cả video bị người dùng bác "làm không tốt... thay đổi với trang danh sách nội dung (trong video mẫu là danh sách bài báo) cũng không tốt, rollback", ngay sau đó riêng trang danh sách được revert về chính diện; người dùng: "tập trung vào một thẻ... là chụp từ bên trái chứ không phải từ dưới lên", đổi thành góc hero bên trái.
Tự kiểm: mỗi cảnh có góc nghiêng: lý do nghiêng là gì? Chữ trong khung hình ở góc này còn đọc rõ không?

### Q7. Bộ bốn cận cảnh vật thể: góc nghiêng bên + chiều cao cảm nhận được + orbit vòng quanh + nền chất liệu tối tương phản
Quy tắc: cảnh cận vật thể/tài sản phải làm đủ phần môi trường — máy quay nghiêng bên, chồng lên để có thể tích cảm nhận được chiều cao, máy quay vòng quanh chủ thể, nền dùng chất liệu tối tương phản với cảnh chính (như kim loại xước), rồi dùng kéo xa đồng bộ để chuyển về cảnh chính.
Tiền lệ: người dùng: "góc máy phải nghiêng chụp từ bên cạnh, các dự án chồng lên phải có độ cao nhất định, rồi máy quay xoay quanh chồng đó. Toàn cảnh phải là nền chất liệu kim loại tối màu. Rồi khi máy kéo xa, đồng thời dashboard hiện ra làm nền". Từ bản orbit đầu tiên của pile cận cảnh làm đến bản chốt — nền kim loại xước tối + chồng cao hơn + chuyển động máy vòng quanh.
Tự kiểm: chủ thể của cận cảnh có cảm giác thể tích và tương phản với môi trường không? Máy quay là cố định hay có vòng quanh/kéo xa?

### Q8. Phần kết làm thành "ảnh chụp họp báo": các phần tử của cả video bay vào từ bốn phía vây quanh wordmark, đẩy năng lượng lên đỉnh cả video
Quy tắc: kết thúc của sản phẩm đa tính năng dùng cấu trúc "ảnh gia đình" — mỗi tính năng đã trình bày chọn một phần tử đại diện bay vào từ nhiều hướng rồi đóng khung; cấu hình khớp đỉnh năng lượng cả video (chuyển động crane + ánh sáng sân khấu + hạt), bản kết đầu tiên gần như luôn quá dè dặt, mặc định tăng một bậc.
Tiền lệ: người dùng: "các phần tử cốt lõi của từng trang bay đến từ các hướng khác nhau... tạo thành một khung hình giống ảnh chụp chung", "thêm nhiều hiệu ứng, animation, chuyển động máy hơn... như một buổi ra mắt sản phẩm". Từ lắp ghép kiểu ảnh chụp chung làm đến cấp họp báo — chuyển động crane, ánh sáng sân khấu, bụi vàng.
Tự kiểm: phần kết có phải điểm năng lượng cao nhất cả video không? Trong ảnh chụp chung, mỗi tính năng đã trình bày đều có phần tử đại diện không?

### Q9. Điểm cuối của animation bay vào phải là vị trí thật trong layout trang, phần tử không lơ lửng phía trên trang
Quy tắc: phần tử bay vào xong phải "nhúng" vào trang (về ô thật, mở rộng dòng cuộn), không hạ cánh lơ lửng bên trên vì trông giả.
Tiền lệ: người dùng: "list câu hỏi nghiên cứu phải bay từ trên không xuống, nhúng vào dashboard", "đừng để 10 thẻ dự án lơ lửng bên trên, mà tiếp tục scroll xuống rồi xếp xuống phía dưới, đừng chồng lên nhau". Theo đó cho các phần tử dòng bay vào nhúng vào layout, đổi lưới thành giãn ra theo cuộn (viết lại gần như cả file).
Tự kiểm: mỗi phần tử bay vào khi đã chốt có toạ độ thật trong layout trang không? Có phần tử nào vĩnh viễn nổi trên trang không?

### Q10. Nội dung mock của cảnh dạng tài liệu phải cỡ xuất bản: dàn trang gốc, chữ đầy khung, bố cục đầy đủ vào khung hình
Quy tắc: khán giả sẽ đọc rõ từng chữ trên màn hình — mock của cảnh tài liệu/báo cáo phải dùng dàn trang gốc của sản phẩm để đổ nội dung giả có mật độ như thật, các phần tử bố cục như thanh bên/cột bình luận vào khung hình đầy đủ; tài liệu giả cấp "texture + khẩu hiệu" thì làm lại cả cảnh.
Tiền lệ: người dùng: "chữ trong nội dung báo cáo tuần phải dùng dàn trang và phong cách thống nhất với hiện tại, chỉ là nội dung mock, chữ phải đầy khung, và phải hiển thị đầy đủ thanh bên trái và cột bình luận bên phải" (trong video mẫu cảnh này là trang báo cáo tuần). Tài liệu giả cấp "texture + khẩu hiệu" của bản đầu bị làm lại cả cảnh, bản cuối là mock đầy đủ bằng dàn trang gốc, hai cột đầy đủ vào khung.
Tự kiểm: dừng ở một frame bất kỳ của cảnh tài liệu: nội dung đọc lên có giống thật không? Bố cục (thanh bên/bình luận/header) có đầy đủ không?

### Q11. Chữ cần được đọc có chiều cao hiệu dụng tối thiểu: phụ đề ≥5% chiều cao khung, chữ phụ ≥3%; đo theo pixel cuối cùng chứ không theo fontSize
Quy tắc: video thành phẩm 1080p hiệu chỉnh khả năng đọc theo điện thoại/cửa sổ nhúng nhỏ — phụ đề kể chuyện của cảnh quay có **chiều cao chữ hiệu dụng ≥56px (≥5,2% chiều cao khung, khuyến nghị cỡ 60px)**, phụ đề phụ/thống kê/URL và các chữ phụ trợ khác ≥32px (≥3%); chiều cao hiệu dụng = fontSize × mọi scale của tổ tiên × nén phối cảnh (cảnh 3D ước tính theo `cos(rotY)`), khi nghiệm thu đo pixel thực trên frame render, không nhìn fontSize trong mã. Chữ chỉ có hai trạng thái: **"texture"** (chữ nhỏ trang trí trong cutout ảnh chụp, phải rõ ràng làm mờ/giảm độ sáng để khán giả không đọc) hoặc **"để đọc"** (cỡ chữ đạt chuẩn + đủ tương phản, đè lên nền sáng thì kèm scrim/đổ bóng), không tồn tại trạng thái lưng chừng "đã sắp xếp lại nhưng vẫn đọc không rõ" — chữ không đọc được thì thà xoá. URL/lời kêu gọi hành động ở phần kết là dòng không được nhỏ nhất cả video.
Tiền lệ: người dùng (2026-07-25): "có mấy cảnh, bạn có thể thấy chữ đi kèm rất nhỏ... chữ trong những cảnh đó giờ nhỏ quá, hoàn toàn không nhìn thấy". Rà soát video giới thiệu thư viện: phụ đề S1/S2/S4 38–40px (khoảng 3,5% chiều cao khung), phụ đề phụ S6 30px, URL phần kết 25px đều dưới ngưỡng, trong đó phụ đề của panel S2 "sắp xếp lại để dễ đọc" chỉ có 19px — sắp xếp lại mà không đạt là phản ví dụ của trạng thái lưng chừng; sáu chỗ được nâng đồng loạt lên các cỡ 60/40/34px rồi sửa xong thì đạt.
Tự kiểm: lấy mỗi cảnh có phụ đề một frame thu nhỏ còn 480px chiều rộng (mô phỏng cửa sổ điện thoại nhỏ): mỗi câu còn đọc rõ không? Đo từng frame chiều cao pixel thực của chữ "để đọc": phụ đề ≥56px, chữ phụ ≥32px không? Có khối chữ nào ở trạng thái lưng chừng "muốn người ta đọc nhưng đọc không rõ" không?

---

## Âm thanh (S)

### S1. Nhạc nền và SFX chọn theo "thể loại video" chứ không theo "sự kiện": nền điện tử trống mạnh + từ vựng SFX kiểu điện ảnh, cấm âm sắc gói âm thanh game (cấm âm sắc, không cấm hành động)
Quy tắc: bảng từ vựng SFX của video promo sản phẩm = whoosh (chuyển động máy)/impact (chạm đất)/riser (dẫn dắt)/sparkle (hiệu ứng sáng)/transition (chuyển cảnh), cấm âm sắc của gói âm thanh game; BGM chọn nền điện tử trống mạnh, nhịp mạnh (kiểu tech-house), bài ứng viên phải ghép vào video thành phẩm nghe thử — chỉ nghe riêng bài nhạc thì không phán đoán được khí chất.
Tiền lệ: người dùng: "nhạc nền và âm thanh này giống game quá. Bạn tìm giúp tôi loại có trống mạnh, nhịp mạnh, rồi âm thanh phải là loại điển hình của video quảng cáo sản phẩm". Dùng tech-house của Mixkit + whoosh/impact/riser/sparkle thay toàn bộ các âm game CC0 của Kenney đã đưa vào trước đó; BGM đổi ba bản trong 34 phút, bản chốt được dùng tiếp.

**Cấm là âm sắc, không phải hành động** (dễ đọc nhầm, phải phân biệt rõ): điều này bác "synth pluck/bloop, nảy hoạt hình, thang âm game-over" — chất cảm của gói âm thanh game — chứ không phải "không được lồng tiếng cho cú bấm". Khung hình có thật cú bấm/công tắc/vỡ thì phải lồng tiếng foley của nó — đó là yêu cầu của S4. Câu hỏi phân biệt: âm này giống **âm thanh phát ra từ vật thể thật ngoài đời** (màn trập máy ảnh, công tắc cơ, thuỷ tinh, giấy), hay giống **âm báo phản hồi trong engine game**? Loại trước thì dùng, loại sau thì bỏ.
- Chính video mẫu dùng `click-camera.mp3` và cho nó độ lớn SFX cao nhất cả video là 0,6 — tiếng màn trập thật, không phải âm báo UI.
- Kết quả tìm kiếm UI trên Freesound cũng phải kiểm tra từng cái: foley công tắc thật và âm confirmation/tone/bleep/
  notification tổng hợp thường lẫn lộn; loại sau chỉ dùng khi video cố ý thể hiện thông báo hệ thống, xem sound-design §3.3.
- Tiếng chất liệu thật như thuỷ tinh, giấy thuộc foley, chọn theo nhu cầu khung hình.


Tự kiểm: nhắm mắt chỉ nghe track âm thanh: giống trailer họp báo sản phẩm hay giống game điện thoại? BGM có được chọn sau khi nghe thử trong video thành phẩm không? Mỗi SFX loại UI là chất cảm vật thể thật hay âm báo phản hồi game?

### S2. SFX quản lý bằng cách ghim từng frame theo phách; bắn liên tiếp thì xen kẽ hai mẫu + giảm bậc âm lượng + khoảng cách tăng tốc, không lặp lại cùng một độ lớn
Quy tắc: SFX quản lý tập trung bằng bảng khai báo "số frame + nguồn âm + âm lượng", chú thích từng dòng ứng với hành động nào trong khung hình, loại bỏ việc rải SFX theo cảm giác; phần tử cùng loại bắn liên tiếp thì chống cảm giác súng máy bằng ba cách — xen kẽ hai mẫu, giảm bậc âm lượng dọc theo chuỗi (như 0.40→0.25 sáu bậc), khoảng cách bám theo đường cong animation mà tăng tốc, dày đến mức nhoè thành một mảng thì cho âm thanh fade ra thành swoosh (repo này đã thực nghiệm không có đổi cao độ bằng playbackRate, chống súng máy không dựa vào đổi cao độ).
Tiền lệ: người dùng: "mỗi tuần ở thanh bên trái của báo cáo tuần khi xuất hiện có thể đổi âm thanh khác, khớp với việc mỗi tuần xuất hiện" (trong video mẫu là trang báo cáo tuần). Đầu tiên dựng cấu trúc bảng số frame SFX ghim từng phách (dùng tiếp đến khi ra video), sau đó làm pluck xen kẽ hai mẫu, khoảng cách tăng tốc 8→3f, cuối cùng làm âm lượng sáu pop liên tiếp của từng tuần thành bậc giảm 0.40→0.25.
Tự kiểm: mỗi SFX đã ghim vào số frame cụ thể và chú thích hành động tương ứng chưa? Đoạn bắn liên tiếp nghe ra là "nhịp đếm được" hay là lặp máy móc?

### S3. Âm thanh làm sau khi hình ảnh đã khoá; timeline vừa động là ghim lại toàn bộ bảng SFX
Quy tắc: BGM/SFX xếp sau khi cấu trúc hình ảnh cơ bản đã khoá; mọi chỉnh sửa làm thay đổi thời lượng/thứ tự cảnh quay, thao tác kết thúc luôn gồm "đối lại số frame toàn bảng SFX" — lệch âm-hình là hạng mục bắt buộc kiểm trước khi giao.
Tiền lệ: người dùng: "sửa xong những cái này thì điều chỉnh lại vị trí âm thanh cho khớp timeline mới". Theo đó ghim lại toàn bộ SFX theo timeline mới (tổng 1085f); bài học: bản SFX đầu ghim xong 11 giờ sau hình ảnh sửa lớn dẫn tới ghim lại toàn bảng, trong ba lần ghim lại có hai lần hoàn toàn là chi phí kéo theo của việc làm lại hình.
Tự kiểm: vòng này có cảnh nào đổi thời lượng/thứ tự không? Nếu có thì bảng SFX đã đối lại từng dòng chưa?

### S4. Foley ưu tiên hơn âm trang trí: khung hình có hành động nào thì lồng âm thanh thật của hành động đó, âm thanh cắt dài đúng bằng hành động
Quy tắc: khung hình xảy ra gì thì lồng tiếng đó (khung hình gõ chữ lồng tiếng bàn phím, rơi vào từng mục thì lồng từng pop), swoosh dùng chung không che nổi hành động khung hình có tính nhận diện; mẫu dài cắt theo đoạn khung hình (cắt Sequence), thời lượng đúng bằng hành động.
Tiền lệ: người dùng: "khi nội dung trang báo cáo tuần xuất hiện có thể lồng tiếng gõ chữ" (trong video mẫu là trang báo cáo tuần). Theo đó lồng tiếng máy đánh chữ cho cảnh hé lộ trang tài liệu, keyboard.mp3 cắt theo ngữ cảnh thành hai cách dùng 24f/44f.

Điểm thao tác (sound-design §4.1): theo số đo thực của file mới tải để xác định cửa sổ phát và gain.
**Mẫu hành động >5s phải đặt `durationInFrames` tường minh**, âm môi trường rải theo độ dài cảnh, impact giữ đuôi vang tự nhiên.
**Tài liệu âm nhẹ có đỉnh <-12dB**: `volume` là hệ số nhân, cho đến 1.0 vẫn có thể bị BGM che;
ưu tiên đổi tài liệu hoặc xử lý trước, cần thì cho gain >1 và kiểm đỉnh trên sản phẩm render, xử lý xong đo lại và cập nhật bản ghi nguồn.


Tự kiểm: mỗi hành động có tính nhận diện trong khung hình (gõ chữ/bấm/chạm đất) có foley riêng không? Âm thanh có kéo dài sau khi hành động kết thúc không? Mỗi SFX trong video thành phẩm có thật sự nghe thấy không (tài liệu âm nhẹ có đủ âm lượng không)?

### S5. Căn âm-hình bù hai loại lệch: lệch track âm đầu ra đo thực theo từng pipeline render rồi trừ thống nhất, độ trễ đỉnh của nguồn âm đo theo từng file
Quy tắc: toàn bộ track âm của video render ra có độ trễ cố định so với hình, nguyên nhân nằm ở chuỗi mã hoá/đóng gói đầu ra (AAC encoder priming, 48kHz thường 2048 samples ≈1.28f@30fps; Remotion theo dõi ở remotion-dev/remotion#7099), không phải hành vi của `<Audio>`/`Sequence.from` — đo thực và ghi hồ sơ theo pipeline render (phiên bản Remotion + codec + sample rate + container) (từ video render trích track âm, lấy 2–3 file gốc SFX sắc nhọn làm tương quan chéo chuẩn hoá, sai số dư nhất quán mới tính là đo chuẩn), bù ở biểu thức tính from ở lớp render để trừ thống nhất, không sửa từng số frame; độ trễ đỉnh của chính nguồn âm (đỉnh không nằm ở đầu file) đo theo từng file. Công thức thống nhất `from = frame đỉnh mục tiêu − độ trễ đỉnh − độ lệch đầu ra`, phương pháp và ranh giới (cửa sổ âm cắt cụt không kéo dài, trong 2f đầu video không thể bù hết) xem sound-design §4.6.
Tiền lệ: AiflPromo đo thực click trễ 2032 samples, impact 2066 samples (≈1,27–1,29f), khớp dấu vân tay AAC priming, elst của sản phẩm render không khai báo cắt phần đệm đầu; thời promo-ink đã từng đo 4f (≈133ms, vượt xa mức priming, nguyên nhân chưa xác minh) — hằng số không thể mang qua các pipeline khác nhau. Không bù thì hai loại lệch cộng dồn khiến cú đánh nặng nhất trễ 0,27s, đọc ra rõ ràng là âm-hình không đồng bộ; trong video khớp nhịp, lệch 2–3 frame là đủ để khiến động tác khớp nhịp hợp lý bị đọc thành rung vô cớ (một trong những nguyên nhân của phản hồi người dùng 2026-08-22).
Tự kiểm: độ lệch track âm đầu ra của pipeline này đã đo thực chưa (phiên bản Remotion/codec/sample rate/container ghi ở đâu cùng giá trị)? Bù là trừ thống nhất trong biểu thức from hay rải rác trong từng số frame? Với nguồn âm có đỉnh tấn công rõ, đã đo độ trễ đỉnh chưa?

---

## Câu chữ (C)

### C1. Câu chữ viết lại một lượt theo cảnh quay cuối sau khi khung hình đã khoá, đoạn thuần animation cũng lồng thuyết minh
Quy tắc: bản nháp câu chữ chỉ là giữ chỗ — khung hình chốt xong thì đối chiếu video thành phẩm viết lại từng cảnh; cảnh thuần animation lồng caption thuyết minh ngắn, không để lại "đoạn câm" (trừ cảnh kết thương hiệu, giữ sạch).
Tiền lệ: người dùng: "bạn dựa trên nội dung video hoàn chỉnh hiện tại của tôi viết lại lời văn, tôi thấy hiện tại không khớp với hình ảnh video lắm, ngoài ra phần animation có nên thêm thuyết minh không?". Theo đó viết lại câu chữ tiêu đề, và bổ sung caption thuyết minh cho các cảnh quay thật.
Tự kiểm: đối chiếu từng câu: mỗi câu chữ có khớp khung hình chứa nó không? Có đoạn animation nào quá 3 giây không có thuyết minh không?

### C2. Khẩu hiệu viết "đội ngũ + tên tính năng sản phẩm + lợi ích cụ thể", từ ẩn dụ trừu tượng đều phải cụ thể hoá
Quy tắc: khẩu hiệu phải cụ thể, có tên tính năng sản phẩm (Paper Radar / weekly report), tránh từ ẩn dụ trừu tượng (khẩu hiệu chung chung kiểu board/place); tính năng quan trọng trước khi xuất hiện thêm một thẻ chữ dẫn dắt.
Tiền lệ: người dùng sửa bản thảo từng chữ: "'All your research, one board' đổi thành 'All team's research, one place to go'... câu 'The morning reading' đổi thành 'Paper Radar, tailored for your morning reading'"; "cuối cùng trước khi trình bày trang tài liệu nên thêm một khung hình chữ" (trong video mẫu là trang báo cáo tuần). Theo đó thay từng chữ ba câu, và thêm một thẻ chữ dẫn vào trang tài liệu.
Tự kiểm: mỗi câu khẩu hiệu có từ tên tính năng/lợi ích cụ thể không? Có câu nào chỉ dựa vào ẩn dụ để đứng không?

### C3. Chữ chú thích trong cảnh 3D sống trong cùng không gian 3D: page-space, cùng phối cảnh, quay nghiêng, chữ lớn + highlight kiểu bút dạ quang
Quy tắc: khi chú thích trong khung hình cho chủ thể trong cảnh 3D, chữ phải vào cùng không gian 3D (hệ toạ độ trang, cùng phối cảnh một máy quay, translateZ lơ lửng + đổ bóng), chữ phẳng chồng lên thì tách rời khỏi cảnh; kiểu dáng dùng chữ serif lớn + highlight bút dạ cho từ khoá.
Tiền lệ: người dùng: "chữ ở bên trái, to hơn một chút cho nổi bật, có highlight, góc nhìn của chữ cũng là 3D lơ lửng, và quay nghiêng" (bản thẻ chữ phẳng đầu tiên bị bác rồi làm lại). Đổi sang đưa chú thích hero-hover vào 3D — nhìn nghiêng theo hệ toạ độ trang, highlight bút dạ.
Tự kiểm: mỗi khối chữ trong cảnh 3D: nó có chuyển động theo máy quay của cảnh không, hay dán lên kính màn hình?

---

## Quy trình (P)

### P1. Trước khi giao phải tự render chụp frame kiểm từng cái, không giao lần kiểm đầu cho người dùng
Quy tắc: mỗi vòng sửa xong trước tiên tự render chụp frame chính kiểm từng cái (bố cục/rung/độ nét chữ/lộ lỗi), khi cần dùng công cụ cấp pixel (cắt phóng to/diff hai frame) tự chứng minh, rồi mới giao người dùng.
Tiền lệ: người dùng lần đầu xem video đã chất vấn ngay: "bạn tự có chụp màn hình kiểm tra chất lượng không? góc nhìn cảnh quay rất tệ, lại còn rung nhẹ không biết vì sao". Từ đó pipeline mọc thêm các script tự kiểm crop/diff/measure và lưu trữ ảnh tĩnh từng phiên bản trong out/qa/, hai bên chuyển sang đánh giá dựa trên frame.
Tự kiểm: phiên bản này trước khi giao đi, mình đã tự xem những frame nào? Cảnh then chốt có bằng chứng chụp màn hình không?

### P2. Tài liệu tham khảo trước hết bóc từng frame thành danh sách thủ pháp, rồi mới đánh giá độ phù hợp từng cảnh, không áp dụng toàn cục
Quy tắc: có video tham khảo thì trích frame làm motion breakdown trước (danh sách cách thực hiện mỗi animation/chuyển cảnh/hiệu ứng) ghi vào spec, lấy bỏ theo độ phù hợp với dự án; ảnh tham khảo mô tả cảm giác của "một loại cảnh quay" chứ không phải lệnh phong cách cho cả video — trước khi áp dụng đánh giá từng cảnh có phù hợp không, sửa xong tự kiểm rồi mới giao.
Tiền lệ: người dùng: "từ video gốc cắt nhiều frame nhất có thể... tái hiện rồi điều chỉnh cho dự án của chúng ta, cái nào không phù hợp thì đừng cố gắng ép" — sau khi ghi motion breakdown của video tham khảo vào spec thì được duyệt liên tục; phản ví dụ: ba ảnh tham khảo bị áp toàn cục thành góc máy nghiêng thống nhất, bị bác "làm không tốt... rollback" rồi làm lại từng cảnh.
Tự kiểm: mỗi thủ pháp của tài liệu tham khảo có quyết định tường minh "dùng/bỏ" không? Có coi một ảnh tham khảo là lệnh phong cách cho cả video không?

### P3. Phản hồi chỉ đối tượng mơ hồ thì xác nhận đối tượng trước; sửa nhầm thì revert sạch cả commit, không vá trên phiên bản sai
Quy tắc: phản hồi mơ hồ kiểu "tiêu đề đầu tiên" thì xác nhận đối tượng được chỉ trước khi động tay; rơi nhầm đối tượng thì revert ngay cả commit rồi làm lại; mỗi thay đổi giữ commit độc lập để rollback sạch.
Tiền lệ: người dùng: "không phải thẻ chữ đầu tiên, tôi nói là animation AI field lab xuất hiện ở đầu và cuối". Đầu tiên hiểu sai, hold card1, trong 8 phút revert sạch, rồi làm lại đúng đối tượng thì qua.
Tự kiểm: tôi có chắc đối tượng mà phản hồi này chỉ tới không? Với độ chi tiết commit hiện tại, có lỗi thì rollback một phát được không?

### P4. Liệt kê danh sách tính năng trước rồi ánh xạ từng cái sang cảnh quay; một thủ pháp animation cả video chỉ làm nhân vật chính một lần, cảnh/thông tin lặp lại thì xoá hết
Quy tắc: trước khi quay liệt kê danh sách tính năng sản phẩm (dashboard/chi tiết/bài báo/báo cáo tuần/thương hiệu) ánh xạ từng cái tới cảnh quay, bỏ sót tính năng cốt lõi tức là làm lại; một thủ pháp (bay vào/chồng/lật trang) cả video chỉ làm nhân vật chính một lần; tự kiểm khi dựng thì lọc theo "cảnh này cho thông tin mới gì", cùng một tư liệu/thông tin cả video chỉ xuất hiện một lần, lặp lại là xoá.
Tiền lệ: người dùng: "các animation khác hơi đồng chất. Chưa trình bày đầy đủ đặc tính của cả website", "rất tốt rồi, nhưng không có phần trình bày báo cáo tuần?" (trong video mẫu là trang báo cáo tuần) — theo đó bổ sung cảnh tính năng; "cảnh gần cuối là cảnh thẻ dự án lặp lại, có thể bỏ", theo đó xoá cảnh tổng quan lặp, loại trùng tagline phần kết.
Tự kiểm: mỗi mục trong danh sách tính năng có cảnh tương ứng không? Có hai cảnh nào dùng cùng một thủ pháp làm nhân vật chính, hoặc nói cùng một việc không?
