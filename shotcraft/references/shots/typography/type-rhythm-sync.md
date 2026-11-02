---
name: type-rhythm-sync
Mô tả: Hai kiểu chữ đồng bộ theo âm thanh — font-weight-pump xung độ đậm chữ (nét chữ đậm lên theo nhịp trống rồi nảy về) và karaoke-fill-sync tô màu karaoke (từ sáng lên từng từ theo lời dẫn)
Dùng cho: đoạn tiêu đề/khẩu hiệu gắn chặt với âm thanh; A gắn nhịp phách (nhịp trống), B gắn giọng nói (lời dẫn từng từ)
Thời lượng: A FontWeightPump 165f / B KaraokeFillSync 150f; A 128 BPM mỗi phách 14f, cửa sổ suy giảm 9–13f, B mỗi từ theo tốc độ nói 18–33f
Năng lượng: A cao (cảm giác nhảy disco) / B trung bình (dẫn đọc theo)
Nhãn: rhythm
---

## Ý đồ
Thư viện chuyển động chữ trước đây toàn là "vào như thế nào", không có thẻ nào lo "chữ đang có mặt sống theo âm thanh thế nào".
Hai kiểu này bổ sung: A để tiêu đề thành cơ quan nhịp điệu — nét chữ co giật theo trống bass đậm lên rồi nảy về,
chữ đang nhảy disco, hợp với loa siêu trầm thị giác của đoạn năng lượng cao; B để khẩu hiệu thành phụ đề đọc theo —
lời dẫn đọc đến từ nào thì từ đó tô sáng từ trái sang phải, tầm nhìn bị dắt đi, hợp với
đoạn nhấn mạnh lồng tiếng/khẩu hiệu. Điểm chung là **chữ không động, thuộc tính động**: không dịch chuyển, không vào ra,
thuần là độ đậm/màu thở theo điểm nhịp âm thanh.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|------|----------|----------|
| A font-weight-pump xung độ đậm | Khung trúng chữ thể mảnh bỗng căng thành thể đen (độ đậm biến thiên nội suy liên tục), 9–13f suy giảm nảy về; phách nhấn thêm nở rộng 6%; từ nhịp thứ 2 mọc dòng vang viền trên dưới theo nhịp, phách drop dừng thành poster gradient đậm | Đoạn năng lượng cao do nhạc dẫn; tiêu đề làm loa siêu trầm |
| B karaoke-fill-sync tô theo đọc | Khẩu hiệu hai dòng nền sáng (demo "FRAME MOTION / CRAFT SHOTS"), mỗi từ tô sáng viền mềm từ trái sang phải, tiến độ theo tốc độ nói, từ đang đọc tô màu nhấn, đọc xong lùi về màu mực chính và giữ; dưới từ đang hoạt động có gạch chân con trỏ dẫn đọc | Đoạn nhấn mạnh lời dẫn/lồng tiếng; dẫn tầm nhìn của khẩu hiệu nhiều từ |

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Bao hình xung A | `env=(1−t/D)^0.8` (t=số khung sau khi trúng; demo từng chữ từ tâm 9f→mép 13f so le nảy về, ≥D chính xác về 0); fontWeight `250+650·env` nội suy liên tục (SF Pro độ đậm biến thiên); mỗi chữ ghim trong ô đã sắp theo **độ đậm 900** — lúc đứng yên chữ thể mảnh giữa chữ có khe, lúc trúng nét chữ căng đầy ô "khép lại", cả hàng không sắp xếp lại; khi không có font biến thiên thì lùi về cửa sổ env>0.15 nhảy 300↔900 + `-webkit-text-stroke` suy giảm liên tục bù chuyển tiếp | Ô sắp theo độ đậm dày nhất là mấu chốt: sắp theo độ đậm thường thì lúc đỉnh các chữ sẽ chèn ép chồng nhau |
| Nhịp phách A | 128 BPM mỗi 14f một phách (16/30/…/114) + phách thứ 9 là drop (128f); phách đầu mỗi nhịp là nhấn `scaleX = 1+0.06·env` và nhuộm hồng; drop xung lên 900 không về mảnh, ~16f rơi định hình ở độ đậm 780 + gradient tím→hồng từng chữ + một dải sáng ngang | Khoảng cách phách phải > cửa sổ suy giảm dài nhất (14>13), hai phách chồng nhau đọc thành co giật |
| Dòng vang A | Từ nhịp thứ 2 trên dưới mỗi bên một dòng chữ cùng nét viền 2px, muộn 2f theo xung nhịp, mỗi phách bị đẩy ra 26px (drop đẩy ra 60px rồi về vị trí) | Tiến triển dựa vào "thêm lớp" chứ không phải tăng biên độ; nhịp thứ 1 đã lên dòng vang thì phía sau hết bài để đánh |
| Vật tham chiếu nhịp A | Dưới hình là bộ sequencer bước 8+1 ô (hai nhịp + ô DROP), phách nào trúng thì ô đó sáng phóng to 12%, ô đã qua giữ độ sáng tối | Môi trường im lặng (xem trước/khung tĩnh) không có hàng ô này thì không đọc ra "đang theo nhịp"; chỉ để ô và chữ động, không làm cả hình bơm theo từng phách |
| Bảng thời gian cấp từ B | Từng từ khoảng khung [start,end], trong từ tô linear; giữa các từ chừa dừng 4–10f (lấy hơi) | Mốc thời gian thực chiến lấy từ bảng đánh dấu lời dẫn; chia đều đọc thành máy đọc |
| Bảng thời gian cấp từ B (demo) | FRAME 20–38, MOTION 42–75 (từ dài đọc chậm), CRAFT 85–103, SHOTS 107–130; 0–19f chuẩn bị, 130–149f đứng yên thật | Từ dài cho cửa sổ đọc dài hơn, đọc thành tốc độ nói người thật |
| Cách tô B | Mỗi từ chồng hai lớp cùng chữ: lớp dưới xám nhạt (mực trong suốt 13%) + lớp trên lộ ra theo tiến độ: `mask-image: linear-gradient(90deg, #000 e−4%, transparent e+4%)`, e=p·108−4 (đầu mép mềm ±4%; cắt cứng thì dùng `clipPath: inset(0 (1−p)·100% 0 0)`); từ đang đọc tô màu nhấn, đọc xong 10f lùi về màu mực chính | Từng từ chồng lớp độc lập khỏi đo tỉ lệ bề rộng từ; cả hàng một lớp clip cần bảng pixel chính xác, dễ trôi |
| Con trỏ đọc B | Dưới từ đang hoạt động gạch chân bo góc 8px (demo dùng màu nhấn), bề rộng = p·100%; đọc xong 6f thu từ trái sang phải | 4px xám nhạt ở thumbnail 1080p không thấy (hố dẫm khi render thực lô này); từ đọc xong không để lại gạch |
| Vật tham chiếu lời dẫn B | Dưới khẩu hiệu 48 thanh dọc sóng lời dẫn: chỗ đọc từ thì nhấp nhô, chỗ lấy hơi thì hạ xuống, phần đã phát nhuộm màu nhấn | Xem trước im lặng/khung tĩnh không có sóng này thì không đọc ra "đang đọc theo" |
| Kết thúc | A sau khi phách cuối suy giảm về 0 / B sau khi từ cuối tô xong đứng yên thật ≥20f | Án lệ hô hấp R1 |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Cả hai kiểu đều là thủ pháp **phụ thuộc mạnh vào âm thanh**: khung trúng của A phải cùng khung với nhịp trống, khoảng tô của B phải
  theo ranh giới từ của lời dẫn (ghim khung theo sound-design §4.5 tương đối điểm bắt đầu) — lên phim không có âm thanh thì A đọc thành
  co giật, B đọc thành đổi màu vô cớ, đừng dùng ở đoạn không có kênh âm thanh
- Kiểu A dựa vào font biến thiên của hệ thống (macOS SF Pro) để nội suy wght liên tục; đổi font hoặc trên máy render không có font biến thiên
  sẽ lùi thành vài bậc nhảy, trước tiên xác nhận font tải và trình render hỗ trợ, không được thì dùng phương án dự phòng stroke+nhảy
- Kiểu A cả phim ≤1 đoạn (P4) — tiêu đề nhảy disco là kẻ tranh sân khấu lớn, hai đoạn cùng phim phá nhau
- Kiểu B số từ ≤6/màn: nhiều từ hơn thì tiến độ tô đọc không kịp, tách dòng hoặc tách cảnh

## Mã tham khảo
demos/typography/type-rhythm-sync/
(FontWeightPump.tsx / KaraokeFillSync.tsx)
