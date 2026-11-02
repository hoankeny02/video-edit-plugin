---
name: neon-triple-marquee
Mô tả: Recap đèn chạy neon ba hàng đối hướng: chữ khổng lồ ống neon rỗng của ba từ liền nhau phủ kín một bức tường gạch quay xiên trên giữa dưới, hàng chẵn lẻ cuộn ngang vô hạn ngược chiều tốc độ đều, ba hàng lần lượt sáng theo pha 1/3, cuối cùng ngắt điện từng hàng
Dùng cho: Đoạn nhắc lại từ chủ đề ở cuối phim; cách quay "dư âm" của khẩu hiệu ba từ; trải nền đoạn nhạc không lời dẫn
Thời lượng: 4–5s (demo 150f: 18f từng hàng đánh lửa cấp điện + thân vòng lặp + 18f từng hàng ngắt điện + 8f tắt đèn hold)
Năng lượng: khá cao (chảy liên tục + xung từng hàng, không có xung kích tức thời)
Nhãn: typography
---

## Ý đồ
Một hàng marquee chỉ là trang trí web; chồng ba hàng, chẵn lẻ ngược chiều, rồi để độ sáng
đi luân phiên theo pha, thì thành "từ chủ đề xếp hàng diễu hành trước mắt người xem". Điểm sống còn là **luân xướng sáng tối**: tại bất kỳ
thời điểm nào chỉ có một hàng là nhân vật chính neon, các hàng còn lại bị ép tối thành nền viền mảnh: cả ba hàng cùng sáng là sự cố bảng đèn,
luân phiên sáng mới là recap. Cuộn đối hướng tạo "cảm giác bao vây": hàng trên dưới sang phải, hàng giữa sang trái,
ánh nhìn bị kẹp ở giữa, chữ chảy qua liên tục từ hai bên, đọc thành "ba từ này nói không hết".

## Cốt lõi chuyển động
- Cuộn liền mạch: các bản sao định vị tuyệt đối cách đều theo unitW cố định, `(frame*speed) % unitW`
  lấy modulo để dịch: tốc độ đều linear (loại marquee là mục miễn trừ linear trong thư viện)
- Chữ ống rỗng ba lớp: `-webkit-text-stroke`, color transparent: ống kính trạng thái tối (cùng màu độ trong suốt 0.3, sáng thường trực, cấu trúc ba hàng luôn có mặt)
  → thân ống màu khi có điện (nét viền 6→10px + quầng drop-shadow ba lớp 9/36/90px) → lõi nóng gần trắng (2→3.8px); độ sáng đồng thời điều khiển
  ánh tràn cùng màu trên tường gạch phía sau (chồng screen, mạch vữa được chiếu ra): chỉ chỉnh opacity mà không chỉnh quầng thì không đọc ra "neon có điện"
- Luân xướng: chu kỳ 42f, mỗi hàng một ô 14f, ô dài 16f (chồng 2f với hàng kế tiếp để bàn giao, không xuất hiện nhịp trống tối hoàn toàn); trong ô 2 frame đầu loé khởi sáng
  (0.6 → 0.25 → đầy), 3f lên đầy, bình nguyên, 5f cuối ease-in tắt: đảm bảo "một sáng hai tối" luôn thành lập
- Vị trí máy: cả bức tường đặt trong mặt phẳng 3D perspective 1700 quay xiên, rotateY −17°→−9° cả đoạn smooth lia gần rất chậm + scale 1→1.05;
  chân tường có một dải sàn ướt, bóng phản chiếu lật của hàng dưới cùng (mờ 3px + mặt nạ mờ dần) và vũng ánh sáng màu sàn của từng hàng thở theo độ sáng
- Ba hàng phối màu xanh băng/đỏ tươi/hổ phách đèn natri (#38d9ff/#ff3d9a/#ffae34), tường gạch xanh đen #0a0b14; hàng giữa ngược chiều và nhanh hơn một chút (9/11/9 px/f)
- Cấp điện / ngắt điện: lúc mở ba hàng lần lượt chạy một chuỗi loé đánh lửa xác định ở 0/5/10f; từ 124f từ trên xuống mỗi hàng lệch 6f loé hai lần rồi tắt,
  hạ xuống poster tắt đèn chỉ còn ống kính trạng thái tối (không mờ đến đen chết)
- Font Avenir Next Condensed Heavy 286px (dự phòng DIN Condensed / Impact), khoảng cách từ xếp theo chiều rộng đo thực bằng canvas, dấu phân cách dùng hình thoi rỗng ◇ (viền cùng màu cùng độ dày với ống đèn cùng lớp)

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Cỡ chữ/khoảng cách hàng | chữ hẹp 286px, khoảng cách hàng 290px phủ kín mặt tường | Khoảng trắng giữa hàng >80px đọc thành ba banner quảng cáo chứ không phải một bức tường chữ |
| Tốc độ cuộn | 9/11/9 px/f, hàng giữa ngược chiều | Chữ hẹp dày hơn, chậm hơn chữ rộng một bậc; >20 không đọc rõ chữ chỉ thấy dải sáng; ba hàng cùng tốc độ cùng chiều đọc thành dịch chuyển cả trang |
| Chu kỳ xung | 42f, mỗi hàng ô 14f + chồng bàn giao 2f | Chu kỳ <30f ba hàng tranh nhau loé đọc thành lỗi; >70f mất cảm giác luân xướng; không chừa chồng thì cứ mỗi 14f xuất hiện một nhịp trống tối hoàn toàn |
| Khoảng độ sáng | kính trạng thái tối 0.3 + nét viền khi có điện 6→10px + quầng ba lớp | Trạng thái tối <0.2 thì hàng tối biến mất, cấu trúc "ba hàng" mất |
| Quầng | drop-shadow ba lớp, trạng thái sáng 9/36/90px + ánh tràn tường 0.55 | Một lớp hoặc <20px đọc thành chữ viền thường chứ không phải neon; không có ánh tràn tường đọc thành "chữ trên màn hình" chứ không phải "đèn trên tường" |
| Quay xiên | rotateY −17°→−9°, perspective 1700 | >25° chữ đầu xa chen thành một cục không đọc rõ; 0° quay về phẳng, mất chiều sâu |
| Cấp điện/ngắt điện | vào: từng hàng lệch 5f đánh lửa; ra: từ 124f từng hàng lệch 6f ngắt điện | Vào ra cắt cứng đọc thành tư liệu chưa trải kín; cả nhóm cùng mờ đi thì không có nghi thức "tắt đèn" |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Phân công với page-waterfall-wall: thẻ đó là thác nước dọc của ảnh chụp trang để làm "cảm giác khối lượng nội dung",
  thẻ này là các hàng chữ cuộn ngược chiều ngang để làm "dư âm của từ chủ đề": tư liệu là chữ không phải trang, vị trí ở cuối phim không phải giữa đoạn
- Phân công với outro-group-photo-launch: ảnh gia đình là cảnh quay cuối đỉnh điểm (ảnh tập thể phần tử + kết thúc kiểu họp báo ra mắt),
  thẻ này là đệm recap trước cảnh cuối hoặc cảnh cuối thay thế chi phí thấp, hai thẻ có thể nối (thẻ này→mờ dần→ảnh gia đình) không được chồng
- Số bản sao chừa dư theo `ceil(1920/unitW)+3`: từ ngắn (≤4 ký tự) unitW nhỏ,
  bản sao không đủ sẽ lộ chỗ trống bên phải ở khoảnh khắc quấn vòng
- Bản màu thương hiệu thực chiến: ba hàng có thể thống nhất màu thương hiệu dựa vào sáng tối để phân biệt, nhưng tương phản quầng phải ≥ biên độ của demo:
  trạng thái tối 0.3 → có điện sáng đầy + quầng ba lớp, nếu không luân xướng không đọc ra
- drop-shadow quầng trong mặt phẳng quay xiên 3D tốn chi phí không nhỏ (demo 1080p khoảng 7s render xong 150f); lớp phản chiếu chỉ vẽ thân ống không vẽ quầng (rẻ)

## Mã tham khảo
demos/outro/neon-triple-marquee/
(NeonTripleMarquee.tsx)
Nguồn phim gốc: clickup-30 61–64.5s
