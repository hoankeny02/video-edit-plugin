---
name: radial-ripple-phone-chips
Mô tả: Trên nền cát ấm, bốn lớp vòng tròn đồng tâm lệch pha thở như sóng nước, feed trong màn hình mockup điện thoại ở giữa tự cuộn chậm, hai bên các chip trắng lần lượt spring pop vào rồi lơ lửng
Dùng cho: Cảnh quay đóng khung "chính là nó" cho sản phẩm di động; đoạn giới thiệu với các điểm tính năng chia hai bên; toàn cảnh sản phẩm ở đầu/cuối video
Thời lượng: khoảng 5.6s (168f@30fps)
Năng lượng: thấp (yên tĩnh, có hơi thở, dựa vào nhấp nhô liên tục của các vòng đồng tâm để không bị nguội)
---

## Ý đồ
Dùng ít động tác nhất để đặt điện thoại ở chính giữa khung hình và để nó "sống": vòng đồng tâm lo
hơi thở không khí, màn hình tự cuộn bên trong chứng minh "bên trong có nội dung đang chạy", hai chip bên cạnh lo nêu tên tính năng.
Ba lớp động tác mỗi lớp đều cực chậm, chồng lên nhau mới không có vẻ đứng yên: đây là cách phối chuẩn cho cảnh quay đóng khung sản phẩm.

## Cốt lõi chuyển động
- Hình demo (look = sand, trong điện thoại là feed thư viện cảnh quay của brand mẫu): bố cục kích thước gốc 1080p (không dùng DesignStage phóng to),
  điện thoại 430×900 chiếm 83% chiều cao khung, góc dưới trái logo brand mẫu + chữ tên brand mẫu nổi lên sau khi hai chip đã yên vị, kết là một poster sản phẩm
- 4 lớp vòng tròn đồng tâm (2240/1760/1280/840px, #dccbb4→#f2eadf từ đậm đến nhạt, hai lớp ngoài cùng tràn ra ngoài khung) mỗi lớp
  `scale 1 ± 0.06`, cả video đi 1.5 chu kỳ sin, hai lớp kề nhau lệch pha 1.7 rad
  (lệch pha là mấu chốt để thành "sóng nước" chứ không phải "phóng to thu nhỏ cả khối"); mỗi lớp có mép trên đón sáng + mép ngoài sợi tóc trắng, giữa là một đám ánh sáng mềm trắng ấm đỡ điện thoại
- Điện thoại: viền kim loại titan ấm 12px + viền đen 9px, bo góc 70px, dynamic island/phím bên/phản chiếu kính xéo, hai lớp bóng đổ xuống đất;
  0–26f snappy nổi lên từ dưới 90px, bóng đổ co lại theo vị trí hạ xuống
- Feed trong màn hình thiết kế cho cảnh quay: tiêu đề lớn + thẻ lớn chọn lọc + 8 thẻ tập đơn (bìa minh hoạ hình học / tiêu đề / thời lượng·chương trình / tiến độ nghe),
  đáy có thanh phát mini hiện thường trực (tiến độ tiến đều, dạng sóng nhảy nhẹ xác định), phía dưới thanh trạng thái và thanh phát mỗi nơi có một lớp màu nền màn hình mờ dần
- feed `translateY 0→−560px`, cửa sổ `t 0.08→0.98` **tốc độ đều không easing**
- chip pop: `springAt(t0, damping 13, stiffness 190)` điều khiển scale 0.8→1 (vượt đích nhìn thấy một lần),
  đồng thời snappy dịch ra từ một bên điện thoại 28px, opacity nhảy đầy trong 5f; chip trái bắt đầu 37f, chip phải 67f
- Sau pop là lơ lửng `sin` ±8px (2 chu kỳ/cả video), và bắt đầu từ 18f sau pop dùng smooth 24f để dần can thiệp
  (không phải vừa vào vị trí đã bắt đầu bay)

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Số lớp/kích thước vòng đồng tâm | 4 lớp 2240/1760/1280/840px (1080p) | 3 lớp không đủ phủ khung; lớp ngoài cùng phải ra ngoài khung, nếu không đọc thành một bảng màu tròn |
| Biên độ thở | scale 1±0.06, 1.5 chu kỳ/cả video | 0.06 đã là trần; lên 0.1 thì đọc thành "animation xung nhịp" chứ không phải sóng nước |
| Lệch pha | hai lớp kề 1.7 rad | Cùng pha = cả khối phóng to thu nhỏ; lệch 1.7 mới có ảo giác sóng lan ra từ tâm |
| Bóng đổ điện thoại | bóng sát 0 4px 10px + bóng xa 0 40px 80px -20px + bóng môi trường 0 90px 140px -40px (sand.shadow mang sắc độ) | Bóng đổ là căn cứ duy nhất để điện thoại "nổi trên sóng", bỏ đi là dán phẳng |
| Tự cuộn màn hình | translateY 0→−560px, t 0.08→0.98 tốc độ đều | Thêm ease là đọc ngay thành "có người đang vuốt"; tốc độ đều mới là tự phát |
| chip pop | spring damping 13 / stiffness 190, scale 0.8→1, dịch ra 28px | Lượng vượt đích là toàn bộ chất "bật ra", damping >20 là phẳng |
| Thời gian chip | trái 37f / phải 67f (lệch 1s) | Xuất hiện cùng lúc đọc thành hai nhãn; lệch nhau mới có nhịp "nói từng cái một" |
| chip lơ lửng | ±8px, 2 chu kỳ, sau pop 18f vào dần trong 24f | Biên độ quá ~12px là tranh cảnh với nhịp thở của vòng đồng tâm |
| Cỡ chữ chip | 36px / độ đậm 600 + vòng tròn icon màu nhấn 60px | Ở 1080p chip là chữ cần đọc, đừng quay về cỡ nhãn dán 12–20px |

## Lỗi đã gặp
- chip định vị bám mép ngoài điện thoại bằng `right: 1920 − PX + CHIP_GAP` / `left: PX + PW + CHIP_GAP`;
  đổi chiều rộng điện thoại PW thì chip hai bên tự theo, nhưng phải xác nhận mép ngoài của chip văn bản dài vẫn nằm trong lề an toàn 96px
- feed trong màn hình là nội dung giữ chỗ với mục giả, khi thay ảnh chụp thật thì tổng chiều cao phải
  lớn hơn "560px + chiều cao màn hình", nếu không cuộn đến đáy sẽ lộ trắng
- Màn hình điện thoại chỉ rộng ~390px: tiêu đề thẻ tập đơn giữ ~18 ký tự, thông tin meta `nowrap + ellipsis`, nếu không xuống dòng làm thẻ cao lên
- Vòng đồng tâm là màu đặc chồng lên nhau (không phải vành viền), thứ tự lớp phải append từ lớn đến nhỏ,
  ngược thứ tự thì chỉ thấy lớp lớn nhất
- ACCENT (mặc định sand là đất nung #c4552d) tác động lên bìa/thanh tiến độ/nút phát trong màn hình và icon chip,
  đổi màu thương hiệu dự án chỉ cần đổi biến này là đổi skin

## Mã tham khảo
demos/effects/radial-ripple-phone-chips/
(RadialRipplePhoneChips.tsx)
