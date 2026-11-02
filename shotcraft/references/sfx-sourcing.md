# Chọn SFX từ Freesound

Làm mới và thay âm thì lấy SFX thẳng từ [Freesound](https://freesound.org), không dùng thư viện âm thanh cục bộ dùng chung nữa.
Nguồn âm do người dùng chỉ định vẫn được ưu tiên. BGM theo quy trình chọn nhạc riêng, xem [sound-design.md](sound-design.md) §2.
Module này lo chọn tư liệu, tải và ghi nguồn; ghim frame, mix, bù lệch đầu ra tiếp tục theo sound-design.

## 1. Viết khung hình thành nhu cầu âm thanh

Mỗi cue ghi: cảnh/hành động tương ứng, nguồn âm hoặc chất liệu, thời lượng mục tiêu, tấn công/đuôi, âm sắc và yêu cầu giấy phép.
Ví dụ thẻ giấy trượt vào: `paper slide`, 0,2–0,8s, khô, đơn, không đuôi dài, CC0.
Ưu tiên khớp nguồn âm, rồi mới so thời lượng, mô tả bản ghi và độ phổ biến; đừng chỉ tìm theo cảm xúc trừu tượng hay `click` quá rộng.

- Bấm/trượt đơn thì đừng chọn bản ghi dài lẫn nhiều hành động, trừ khi cắt ra được rõ ràng hành động cần.
- Lượt tải và số người đánh giá dùng để hỗ trợ xếp hạng, không thay thế được độ khớp; điểm 4,4 có nhiều lượt đánh giá thường
  đáng tham khảo hơn điểm 4,9 chỉ do 6 người chấm. Khi đề xuất thì trích dữ liệu thực, giá trị thiếu giữ là chưa biết, không được bịa.
- Mô tả của người tải lên cho manh mối về nguồn âm, thiết bị, cách xử lý; ưu tiên nguồn âm thật rõ ràng và khớp.
  Thiết bị có tên tuổi không bảo đảm chất lượng, làm bằng miệng hay mic tích hợp cũng không mặc nhiên nghĩa là không dùng được, xét theo chất cảm của dự án.
- Foley của hành động UI và âm báo tổng hợp xét riêng, tuân theo aesthetic-rules S1/S4.

## 2. Tìm kiếm

Script cài đặt độc lập, thư viện chuẩn Python 3.9+, không cần Freesound API key; tải/phân tích cần ffmpeg, ffprobe.
Chạy từ thư mục gốc của skill; đường dẫn có dấu cách thì thêm dấu nháy. Cài ở vị trí khác thì dùng đường dẫn tuyệt đối của script.

```bash
python3 assets/scripts/sfx-source.py search "paper slide" --max-duration 1 --limit 5 --output /path/to/video/audio-search.json
python3 assets/scripts/sfx-source.py search "short cinematic impact" --license by --max-duration 3 --pages 2
```

JSON xuất ra gồm ID, tiêu đề, tác giả, trang tư liệu, địa chỉ xem trước, mô tả, thời lượng, lượt tải, điểm đánh giá và số người.
Giữ thứ tự độ liên quan của tìm kiếm, và lọc lại giấy phép và thời lượng ở máy. `--pages` tối đa 3 trang, thu hẹp từ khoá trước,
không dùng việc quét thêm nhiều trang để thay cho việc chọn tư liệu. Kết quả tìm kiếm chỉ dùng để so sánh, không làm bằng chứng giấy phép khi tải.

Giấy phép mặc định `cc0`; `by` cho phép CC0 và CC BY. Video promo thương mại không chấp nhận BY-NC, Sampling+ hay giấy phép không rõ.
Người dùng sẵn lòng ghi công thì dùng được `--license by`, không cần hỏi lại cho từng âm.

## 3. Tải về dự án video hiện tại

Thay ID bằng ứng viên do lần tìm kiếm này trả về; `get` cũng hỗ trợ ID đã biết, không phụ thuộc cache toàn cục.

```bash
python3 assets/scripts/sfx-source.py get fs:12345 fs:67890 --out-dir /path/to/video/public/audio/sfx
```

Cần CC BY thì cũng truyền `--license by` cho `get`. Trước khi tải đọc lại trang chi tiết của từng tư liệu,
đối chiếu URL giấy phép thực và phiên bản, rồi mới tải song song có giới hạn. Không sửa proxy mạng, cũng không tự chuyển sang nguồn âm khác.

Sản phẩm:

- `fs-<id>.mp3`: **bản xem trước MP3 có tổn hao** chất lượng cao của Freesound, không phải WAV gốc của người tải lên.
- `audio-manifest.json`: nguồn, tác giả, trang tư liệu, URL/phiên bản giấy phép, dấu xem trước, thời gian tải,
  SHA-256, ghi chép sửa đổi và phân tích âm thanh thực.
- `FREESOUND-CREDITS.md`: danh sách nguồn và ghi công có thể giao kèm dự án; mục CC BY phải đưa vào mô tả trang đăng
  hoặc ghi công trên video thành phẩm, không được chỉ để trong file dự án. Cắt, đổi tốc độ, chuẩn hoá và các thay đổi khác cần ghi bổ sung `changes`.

Tải lặp sẽ đối chiếu hash file, không ghi đè file cùng tên do tự sửa hoặc không rõ nguồn. Mỗi thư mục đầu ra cùng một lúc
chỉ chạy một `get`. Tải thất bại một phần thì mục thành công vẫn giữ trong manifest, lệnh thoát với mã khác 0; dựa trên kết quả từng mục chỉ thử lại ID thất bại.
Không có ứng viên khớp thì điều chỉnh truy vấn; website hết thời gian/giới hạn tần suất/đổi cấu trúc trang thì dừng gọi tự động nguồn đó, nêu rõ vấn đề cụ thể.
Có thể đưa trang tư liệu để tải thủ công, rồi ghi nguồn theo cùng các trường; không được lấy trang lỗi HTML giả làm âm thanh.

Khi có yêu cầu rõ về chất lượng âm gốc hoặc không tổn hao, đi theo quy trình đăng nhập/tải được Freesound hỗ trợ từ trang tư liệu để lấy file gốc;
không được đổi bản xem trước sang WAV rồi gắn nhãn là "tư liệu gốc không tổn hao". Ghi loại file thực, địa chỉ, hash rồi phân tích lại.

## 4. Phân tích, nghe thử và đưa vào dự án

`get` tự dùng ffprobe và giải mã ffmpeg để nghiệm thu, ghi định dạng/sample rate/số kênh thực, thời lượng, sample peak,
RMS tổng thể, đỉnh năng lượng RMS 10ms và khoảng hoạt động so với đỉnh -40dB. Các số này không phải LUFS, true peak hay điểm bắt đầu hành động chính xác.
Bản ghi nhiều hành động cần chọn đúng đỉnh, không được dùng thẳng đỉnh lớn nhất cả file cho mọi cue.

Phân tích riêng file đã xử lý:

```bash
python3 assets/scripts/sfx-source.py analyze /path/to/video/public/audio/sfx/fs-12345.mp3 --output /path/to/video/audio-analysis.json
```

Sau khi xử lý cập nhật tên file, SHA-256, `analysis` và `changes` trong manifest; thời điểm đỉnh của file gốc và file đã xử lý
ghi riêng. Nghe thử trên trình duyệt hoặc ghép ứng viên vào đoạn video để kiểm tra âm sắc, tạp âm nền, đuôi và quan hệ với nhạc.
Công cụ chỉ có khả năng metadata/đo đạc thì ghi rõ "chưa nghe thử", đừng mô tả lượt tải, dạng sóng hay phân tích ffmpeg thành cảm nhận khi nghe.
Chế độ tự do có thể dựa trên bằng chứng để chọn và tiếp tục; người dùng yêu cầu nghe ứng viên thì đưa trang tư liệu hoặc bản xem trước âm thanh cục bộ được hỗ trợ.

Sau đó đưa file cố định vào bảng SFX trung tâm, `from` suy ra từ `SHOTS`/`beatF`, và theo
sound-design §4.6 bù độ trễ đỉnh nguồn âm và lệch đầu ra. File tải về phải được lưu cùng dự án, không được chỉ tham chiếu URL từ xa.
Motion Workbench hiển thị âm thanh của dự án; tải thêm xong thì chạy lại `node workbench/scripts/open.mjs <thư mục dự án>` để cập nhật chỉ mục.

## 5. Mẫu và giao hàng

Các file lịch sử trong `template/public/audio/` được giữ để chạy và kiểm chứng nguyên trạng, không dùng làm kho chọn tư liệu cho dự án mới.
Dùng mẫu làm cho sản phẩm mới thì giữ nguyên ngữ nghĩa hành động của SFX và cấu trúc ghim frame, chọn âm từ Freesound rồi đo lại, căn lại;
người dùng yêu cầu rõ phải tái hiện âm gốc thì giữ yêu cầu đó, và đối chiếu nguồn âm theo giấy phép của mẫu.
Hồ sơ đầy đủ trước khi gỡ thư mục SFX dùng chung có thể tra từ lịch sử Git, giấy phép BGM vẫn ở `assets/audio/ATTRIBUTION.md`.

Giao file âm thanh, manifest, danh sách ghi công và bảng thời gian SFX. Duyệt cuối xem [final-review.md](final-review.md) A10.

Phương pháp chọn tư liệu tham khảo [vibe-motion/sound](https://github.com/vibe-motion/sound) (phiên bản đã tra `01f81d6`);
CLI của repo này là cài đặt độc lập, không đưa vào script của họ hay cấu hình Clash cá nhân.
