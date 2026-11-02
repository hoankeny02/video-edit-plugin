---
name: flying-words
Mô tả: 22 từ khoá trải theo góc vàng trên mặt cắt elip dẹt, bay dọc trục z từ xa tới trước máy quay rồi lướt qua sát, độ trong suốt đi theo đường vòng đời [0,1,0.5,0.2,0], chạy đủ 2 vòng nguyên đầu cuối liền mạch
Dùng cho: nền động của đám mây từ khoá/danh sách năng lực; lớp đệm "lượng thông tin" ở đầu/cuối phim; chuyển cảnh cần cảm giác xuyên chiều sâu
Thời lượng: khoảng 6.0s (180f@30fps, 2 vòng lặp trọn vẹn, nối liền không đứt)
Năng lượng: cao (dịch chuyển 3D liên tục toàn màn hình, không một lúc nào hình đứng yên)
---

## Ý đồ
Cách liệt kê từ khoá quê mùa nhất là chất một màn hình đám mây từ tĩnh. Đường hầm từ **trải cùng một lô từ ra trục thời gian**:
sinh ra ở xa, từ nhỏ thành lớn, lướt qua ống kính rồi biến mất, khán giả luôn chỉ đang đọc ba năm từ, nhưng cảm nhận chủ quan là
"có rất nhiều từ". Nó là lớp nền chứ không phải lớp nhân vật chính — máy quay không động, phần tử động, nên đè tiêu đề
hay UI lên phía trước hoàn toàn không tranh nhau. Thay toàn bộ danh sách từ bằng từ khoá của dự án là xong, không đổi một dòng logic chuyển động.

## Cốt lõi chuyển động
- Phối cảnh (theo hệ toạ độ thiết kế 480) `perspective:1100px`, từ tiến tuyến tính dọc z từ **-1750 → 800px** — giá trị dương nghĩa là xuyên qua
  mặt phẳng máy quay, có vậy mới có "lướt sát". Demo vẽ nguyên bản 1920, cùng bộ số liệu nhân ×4 toàn bộ: P=4400, z −7000 → +3200,
  chiếu tính tay `s = P/(P−z)` (tương đương từng điểm với CSS perspective)
- Vị trí xếp dùng góc vàng: `a = i·2.39996 + rand(i·7+1)·0.8`, bán kính `r = 82 + rand·165` (nguyên bản ×4: 330 + rand·660),
  bán kính y lại ×0.6 ép thành elip dẹt — tránh chính giữa, tránh mấy từ ở gần chụm thành một cục
- Đường vòng đời `OP=[0,1,0.5,0.2,0]` @ `OT=[0,0.25,0.6,0.85,1]`: **1/4 đầu sáng vọt lên tối đa,
  đoạn giữa hạ xuống nửa trong suốt, đoạn cuối kéo đuôi biến mất** — không phải fade-in fade-out đơn giản, đoạn giữa tối đi mới không che tiền cảnh
- Tản ra ngoài `drift = 0.5 + u·1.35`: ở xa chụm vào tâm, càng gần càng văng ra ngoài khung,
  chồng với đà tiến trục z thành cảm giác phối cảnh thật
- Làm nhòe đầu gần: khi `u > 0.86` thì thêm mất nét tuyến tính theo `(u-0.86)` — từ lao tới trước mắt sẽ to mất kiểm soát, lớp nhòe này để che xấu;
  cảm giác tốc độ thật giao cho vệt kéo có hướng theo tốc độ trên màn hình (demo: dọc hướng −v, 6 lớp bóng text-shadow mờ dần, rẻ hơn nhiều so với việc
  gắn bộ lọc SVG toàn màn hình cho từng từ); 22% hành trình đầu ở xa lại thêm mất nét sương khí quyển
- Demo thêm hai lớp tham chiếu chiều sâu theo cùng chuyển động đường hầm: 10 vòng đường chân tóc elip dẹt (thành đường hầm, gần thì dày lên và mờ đi) + 56 hạt bụi vẽ thành
  vệt sáng tốc độ ánh sáng kéo dài theo hướng xuyên tâm (dài vệt = độ dịch chuyển màn hình của ~2.6 khung gần nhất); cả đường hầm xoay lăn cực chậm `±2.5°·sin(2πt)` (hàm tuần hoàn, đầu cuối khớp nhau)
- Tiền cảnh: demo đè một nhóm wordmark tĩnh ở chính giữa (dòng mắt mono + tiêu đề 112px + màn tối xuyên tâm), từ bay vào vùng elip của wordmark thì độ trong suốt ép xuống 20%
  — minh hoạ cách dùng "lớp nền + tiêu đề tiền cảnh không tranh nhau"; wordmark đứng yên, vòng lặp vẫn liền mạch
- `CYCLES = 2` là số vòng nguyên, demo lấy `t = frame / DURATION` (khung sau khung cuối = khung 0) để loop liền mạch; pha từng từ
  `ph = i/N` chia đều, spawn hoàn toàn tất định; quầng sáng xanh điện ở tâm `opacity = 0.82 + sin(t·4π)·0.14` thở 2 lần,
  ghim neo thị giác "cuối đường hầm"

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Danh sách từ | 22 từ, cỡ chữ `20 + rand·16`px (20–36; nguyên bản 64–120), độ đậm 700 + 6 từ serif nghiêng | Số từ gắn với pha `i/N`: <12 từ hình thưa, >30 từ chỗ gần nhòe thành một mảng; cỡ chữ ngẫu nhiên là nguồn của cảm giác lớp lang, cùng một cỡ đọc thành texture dán |
| Hành trình chiều sâu | z −1750 → +800px, perspective 1100 (nguyên bản ×4) | Điểm đầu xa hơn (−2500+) từ quá nhỏ không nhận ra; điểm cuối không quá 0 thì không có "xuyên qua", chỉ có "bay tới trước mặt rồi dừng" |
| Hệ số tản | `drift = 0.5 + u·1.35` | Hệ số <1 từ phun ra từ chính giữa như vụ nổ; >2 bay ra ngoài khung quá sớm, đường hầm thành đài phun nước |
| Đường vòng đời | `[0,1,0.5,0.2,0]` @ `[0,0.25,0.6,0.85,1]` | Con số 0.5 ở đoạn giữa là để nhường tiền cảnh; đổi thành sáng đầy suốt thì tranh nhân vật chính, đổi thành về 0 sớm thì đường hầm trống |
| Số vòng lặp | `CYCLES = 2` (phải là số nguyên) | Không nguyên → t=1 không khớp t=0, chỗ loop giật một cái; càng nhiều vòng thì từ lướt qua ống kính càng nhanh |
| Nhòe đầu gần | `u>0.86` bắt đầu mất nét tuyến tính + vệt kéo có hướng theo tốc độ | Ngưỡng nâng lên 0.95 thì từ khổng lồ viền cứng chướng mắt; hệ số >40 đoạn cuối thành vết màu |
| Phối màu | demo (midnight): trắng lạnh ba bậc `#f2f5ff/#c3cbe2/#8a95b5` + 4 từ nhấn xanh điện `#86a8ff` (chỉ từ nhấn có glow), quầng sáng giữa xanh điện | Nền tối chữ sáng phát sáng là chứng minh thư, đặt thẻ này lên nền trắng là mất tác dụng — muốn nền sáng phải phối lại cả bộ |
| Quầng sáng giữa | ~1040×720 gradient xuyên tâm, thở 2 lần/phim | Bỏ đi thì cuối đường hầm không có tiêu điểm, từ như bay loạn ngẫu nhiên; tần số thở căn theo CYCLES mới không lệch nhịp |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Khi thay danh sách từ phải **giữ số từ và cấp độ độ dài chữ** (demo 22 từ, mỗi từ 4–9 chữ cái): pha chia đều theo
  `i/N`, số từ đổi thì mật độ co giãn theo cả khối; từ tiếng Trung rộng gấp hơn hai lần chữ Anh,
  đổi sang từ khoá tiếng Trung phải đồng thời hạ cỡ chữ, nếu không chỗ gần chiếm hết khung hình
- `CYCLES` phải là số nguyên, nếu không đầu cuối không nối — đây là tiền đề duy nhất của "loop liền mạch" ở thẻ này,
  muốn chỉnh tốc độ lướt qua ống kính thì cộng trừ số nguyên, đừng đổi số thập phân
- Chỉ làm lớp nền: đường vòng đời đoạn giữa ép xuống 0.5 chính là để nhường tiền cảnh, coi nó là nhân vật chính
  (kéo độ sáng tối đa) ngược lại đọc thành lộn xộn
- Chuyên dùng nền tối: `text-shadow` phát sáng + vignette xuyên tâm là một nửa hiệu ứng, trên nền sáng từ sẽ nhòe thành
  chấm bẩn; 22 phần tử từ treo trong DOM suốt (không huỷ rồi dựng lại) chỉ đổi transform/opacity,
  khi chuyển sang Remotion giữ cấu trúc này, đừng đổi thành thêm bớt node theo khung

## Mã tham khảo
demos/typography/flying-words/
(FlyingWords.tsx)
