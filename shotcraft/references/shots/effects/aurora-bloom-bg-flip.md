---
name: aurora-bloom-bg-flip
Mô tả: Trên nền xám nhạt, các blob tím cam mờ mềm nổi lên từ đáy, rồi toàn bộ màu nền bị ép tối xuống gần đen trong khoảng 0.36s, blob bị nén thành ánh dư; chữ đồng thời blur-out đổi câu rồi blur-in, giữa hai câu chừa khoảng trống, không cross-fade
Dùng cho: Điểm ngoặt trong kể chuyện ("nhiều năm qua… → mọi thứ đã thay đổi"); nhịp video thương hiệu từ dẫn dắt kéo lên điểm nhấn; chuyển đoạn giữa hai tông sáng/tối
Thời lượng: khoảng 5.2s (156f@30fps)
Năng lượng: từ thấp lên cao (2/3 đầu là ủ, khoảnh khắc ép tối là điểm nhấn của cả video)
---

## Ý đồ
Dùng "đảo màu nền" như một dấu nhấn: 56% đầu để cực quang từ từ nổi lên, người xem
quen với nền sáng, rồi dùng chưa đến 0.4s ép toàn bộ khung hình xuống gần đen; cú này
giống "lật trang" hơn bất kỳ phóng to/nháy trắng nào. Việc đổi câu chữ phải nằm sau
lúc đảo màu, và giữa chừa khoảng trống, để người xem tiếp nhận sự thay đổi của hình
trước rồi mới đọc câu mới.

## Cốt lõi chuyển động
- Ba lớp blob `blur(60px)` nổi lên từ đáy khung: tím chính `rgba(107,79,224,.85)`
  90%×85%, lõi cam `rgba(217,122,74,.9)`, viền hoà trắng `rgba(255,255,255,.8)`
- Nổi lên `seg(0.04→0.56, outCubic)`: `translateY 32%→−6%` + `scale 1→1.25`
- Đảo màu `flip = seg(0.57→0.64, inOutQuad)` (chuẩn hoá 0.07 ≈ 0.36s):
  màu nền `mix([236,236,236] → [10,10,18])`, opacity của blob 1→0.4 nén thành ánh dư,
  lớp viền hoà trắng `1−flip` thu thẳng đi
- Lõi cam có `translateX ±8%` riêng (2.2 chu kỳ/cả video), trôi ngang chậm, để bên trong blob
  có chuyển động tương đối thay vì cả khối lên xuống
- Câu A: từng từ `blur 0→8px` + mờ dần (bắt đầu t 0.40, stagger 0.04, mỗi từ 0.10, inQuad);
  câu B: từng từ blur-in `outQuint` (bắt đầu t 0.70, stagger 0.05, mỗi từ 0.11), sau khi hạ xuống trong 0.09
  thu màu từ tím DEEPP sang trắng, t≈0.90 chốt bản rồi đứng yên ≈0.5s

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Độ mờ/kích thước blob | blur(60px), lớp chính 90%×85%, container inset −10% | Mờ dưới 40px là thấy rõ hình tròn, thành "quả cầu màu" chứ không phải "ánh sáng" |
| Nổi lên | translateY 32%→−6% + scale 1→1.25, t 0.04→0.56 outCubic | Chiếm hơn nửa thời lượng là cố ý: ủ càng lâu, cú đảo màu càng có sức nặng |
| Thời lượng đảo màu | t 0.57→0.64 inOutQuad ≈ 0.36s | **Điểm sống còn**: kéo lên 1s thì không còn là điểm nhấn mà thành chuyển cảnh gradient |
| Màu nền | #ececec → #0a0a12 (không phải đen thuần) | Đen thuần làm mép blob ánh dư bị đứt bậc màu |
| Ép tối blob | opacity 1→0.4, lớp viền hoà trắng về 0 đồng thời | Không ép tối blob thì tím cam trong nền tối bị cháy sáng, dính thành một cục |
| Trôi lõi cam | translateX ±8%, 2.2 chu kỳ/cả video | Biên độ lên 15% là thấy rõ "một quả cầu đang di chuyển" |
| Câu A blur-out | từng từ stagger 0.04, mỗi từ 0.10, inQuad, blur→8px | inQuad làm việc biến mất tăng tốc, đọc thành "bị ánh sáng nuốt" |
| Câu B blur-in | từng từ stagger 0.05, mỗi từ 0.11 outQuint + trong 0.09 tím→trắng | Thu màu muộn hơn lúc vào một chút, đến khoảnh khắc chốt mới chuyển trắng, là tín hiệu "chốt bản" |
| Khoảng trống giữa câu | A kết thúc t≈0.58 → B bắt đầu 0.70 (≈0.6s không chữ) | Cross-fade làm hai câu nhoè vào nhau, chừa khoảng trống mới đọc ra "sang trang" |

## Lỗi đã gặp
- Lớp viền hoà trắng (blobC) chỉ hợp với nền sáng, khi đảo màu phải thu bằng `1−flip`,
  nếu không trong nền tối còn lại một đám sương xám
- DEEPP/PURPLE là **màu ánh sáng cốt lõi** của hiệu ứng này, không phải ô màu thương hiệu; muốn đổi sang màu dự án
  phải đổi cả ba lớp blob + màu chữ câu B thành một bộ, chỉ đổi màu chữ sẽ lệch với nền
- Văn bản demo là điểm ngoặt kể chuyện của brand mẫu ("Promos took weeks" / "Meet" + tên brand mẫu,
  số từ và độ dài từ gần với "For many years" / "everything changed" của phim gốc); nhịp stagger
  từng từ phụ thuộc số từ và độ dài từ, đổi câu phải chỉnh lại hai khoảng 0.04/0.06
- Màu nền dùng JS ghi `background` từng frame (`mix()` ra màu đặc), đừng dùng CSS transition,
  nếu không khi seek tới frame bất kỳ thì màu không xác định

## Mã tham khảo
demos/effects/aurora-bloom-bg-flip/
(AuroraBloomBgFlip.tsx)
