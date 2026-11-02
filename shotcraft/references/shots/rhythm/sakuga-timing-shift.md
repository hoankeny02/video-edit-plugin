---
name: sakuga-timing-shift
Mô tả: Một nhịp ba đổi thành một nhịp một — phần tử trước tiên di chuyển giật cục kiểu lật sách tay mỗi 3 frame một bước, khoảnh khắc cao trào chuyển thành lao nước rút mượt từng frame, bản thân cú đột biến lượng tử hóa tốc độ khung hình chính là điểm xem
Dùng cho: Dịch chuyển nhấn mạnh của một phần tử đơn (thẻ vào cảnh, chỉ số về đích); đoạn cần tương phản "cảm giác thủ công→bùng nổ cao trào"
Thời lượng: 150f (5s)
Năng lượng: khá cao
Nhãn: ui-entrance
---

## Ý đồ
Thao túng trục thời gian trong thư viện đã có đóng băng rã đông của speed-ramp-freeze và dừng frame cục bộ của hit-counter.
Thẻ này là một loại khác — **cái thay đổi không phải tốc độ mà là chính tốc độ khung hình**:
đoạn giật cục dùng frame điều khiển q=floor(f/3)*3, phần tử cứ 3 frame mới động một bước (lật sách tay 10fps),
frame chuyển đổi trở đi đổi sang dùng f gốc điều khiển từng frame, lao nước rút mượt. Cái cùn của một nhịp ba và cái mượt của một nhịp một
cắt đối chiếu cùng màn hình, màn diễn số nhịp của vẽ hoạt hình Nhật (shooting on 3s / on 1s). Đoạn giật cục
không phải cảm giác thấp kém mà là cảm giác thủ công, điểm chuyển đổi chính là dấu cao trào.

## Cốt lõi chuyển động
- Đoạn giật cục: q = Math.floor(f/3)*3 làm frame điều khiển, vị trí tuyến tính X 140→1180,
  16 hình gốc, mỗi bước ≈69px; tư thế đóng băng theo q: sin(q) rotate ±5° + nén/kéo xen kẽ
  (0.97/1.035) + nhảy nhỏ một cao một thấp (−18/−2px), mỗi bước một kiểu
- f48 chuyển đổi: hai frame «frame xung kích» (khung hình đảo thành nền mực + đường tập trung lấy thẻ làm tiêu điểm) làm dấu cao trào,
  sau đó đổi f gốc điều khiển liên tục, Easing.out(poly(4)) tốc độ đầu cao lao quay về giữa + vọt quá 40px
  + 6f bật lại, khi hạ xuống scaleX 0.92 / scaleY 1.07 nén
- Kéo giãn chuyển động của đoạn lao do tốc độ sai phân vị trí điều khiển (scaleX đỉnh ≈1.3 / scaleY 0.9),
  phía sau 9 đường tốc độ mực hình nón ngang, độ dài ∝ tốc độ, **mount có điều kiện** — tốc độ thấp thì gỡ
- Ba chỗ chú thích đổi nhịp đồng bộ: nhãn góc "ON 3s"→"ON 1s" (pop 1.25×, kèm chú thích tiếng Nhật tương ứng,
  đường gạch dưới vẽ tay mỗi 4 frame vẽ lại một lần sôi, đóng băng sau f=108); «bảng quay phim» ở đáy một nhịp ba chỉ ghi số hình gốc ở mỗi 3 ô,
  ô giữa vẽ vạch dọc (= dùng lại tấm trước), một nhịp một thì ô nào cũng có số — khán giả nhìn thẳng thấy mỗi giây vẽ mấy tấm
- Hình: paper look giấy vẽ (lỗ định vị, khung an toàn/chữ thập bút chì xanh nhạt), chủ thể là thẻ sản phẩm của brand mẫu nét mực 5px + bóng đổ celluloid cạnh cứng
  (30fps · every frame, crafted); sau f74 đoạn hold đẩy gần cực chậm 2%

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Số nhịp | đoạn giật cục floor(f/3) (một nhịp ba) | /2 cảm giác giật không đủ, /4 trở lên đọc thành trình phát treo cứng |
| Dịch mỗi bước | ≈69px (tổng hành trình 1040 ÷ 15 bước suy ngược) | <30px đọc thành giật rơi frame chứ không phải giật cục — điểm sống còn |
| Tư thế giữa các bước | sin(q) rotate ±5° + nén/kéo xen kẽ + nhảy nhỏ một cao một thấp | giật cục chỉ có dịch chuyển không đổi tư thế giống bug không giống lật sách tay |
| Frame chuyển đổi | f48 (giật cục:nước rút ≈ 3:2) | chuyển đổi phải hoàn tất trong một frame, bất kỳ nội suy nào cũng hủy cảm giác "đổi nhịp" |
| Easing nước rút | Easing.out(poly(4)) + vọt quá 40px + 6f bật lại | tốc độ đầu phải mạnh, tạo tương phản căng hết cỡ với đoạn giật cục |
| Kết thúc | sau khi hạ xuống hold 70f (chỉ giữ đẩy gần cực chậm 2%), nhãn góc sôi đóng băng f108 | sôi còn sót hủy đứng yên thật (cùng họ tiền lệ gỡ mask feTurbulence) |

## Lỗi đã gặp
- Demo được chỉnh bằng giấy vẽ dựng tay + thẻ celluloid —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Frame xung kích là xung kích cấp toàn khung (đếm R4), một cảnh quay chỉ cho điểm chuyển đổi lần này, và chỉ 2f
- Tiền lệ một cảnh quay một người thao túng thời gian: loại trừ nhau với speed-ramp-freeze / dừng frame hit-counter,
  một cảnh quay chỉ có một người động trục thời gian
- Dịch mỗi bước của đoạn giật cục ≥30px mới đọc ra "giật" — giật bước nhỏ đọc thành rơi frame render,
  đây là điểm sống còn của thẻ; bước không đủ thì rút ngắn tổng thời lượng để đổi bước lớn
- Điểm chuyển đổi phải có chú thích (nhãn góc "ON 3s"→"ON 1s", ô bảng quay phim hoặc một tiếng đánh điểm,
  sound-design §4.5) — không chú thích thì khán giả chỉ thấy "nhanh lên", không đọc ra "đổi nhịp"

## Mã tham khảo
demos/rhythm/sakuga-timing-shift/
(SakugaTimingShift.tsx)
