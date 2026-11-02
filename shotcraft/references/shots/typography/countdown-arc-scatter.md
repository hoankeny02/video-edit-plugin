---
name: countdown-arc-scatter
Mô tả: Mặt đồng hồ giấy với 9 con số cùng cỡ xếp tiếp tuyến theo cung lớn, cả mặt quét qua 96° rồi giảm tốc dừng gấp, "5" dừng ở đỉnh cung rồi lập tức tịnh tiến vào vị trí thành ký tự đầu của tiêu đề, các số còn lại mang blur tản đi tại chỗ, tiêu đề hiện từng từ mờ-fade, từ cuối chuyển sang màu nhấn
Dùng cho: văn án kiểu đếm ngược/cam kết thời lượng ("5 min to install"); một nhịp công bố dữ liệu; cảnh ngắn nền sáng cần ngôn ngữ "bảng đồng hồ"
Thời lượng: khoảng 3.3s (100f@30fps: quét ~30f + vào vị trí 20f + tiêu đề thành câu + hold 22f; ép ngắn nhất còn 33f một nhịp)
Năng lượng: cao (quét lớn 96° nén vào ~20 khung, thuần va đập)
---

## Ý đồ
"Cài xong trong 5 phút" mà viết thành thẻ chữ tĩnh thì không ai tin. Cách quét mặt đồng hồ đặt con số này vào một
**thang đo**: 45, 35, 28, 22, 17, 10 quét qua một mạch, dừng ở 5 — khán giả thấy
"từ rất nhiều xuống rất ít", con số tự mang luận chứng. Sau khi dừng "5" không biến mất mà **tịnh tiến thành
ký tự đầu của tiêu đề**, một phần tử hoàn thành việc đổi thân phận từ đồng hồ sang văn án, đây là nước đáng giá nhất của thẻ.

## Cốt lõi chuyển động
- Sắp xếp theo cung: 9 con số treo trên cùng một tâm (demo vẽ nguyên bản 1920×1080: tâm (960,1150), R=700, đỉnh cung y=450),
  `ang = (i-6)·24`°, vị trí `x = cx + sin·R`, `y = cy - cos·R`, bản thân lại `rotate(góc vị trí)` — **sắp xếp tiếp tuyến**,
  số nghiêng theo cung như khắc trên mặt đĩa; số 112px Helvetica đậm tabular, cùng cỡ cùng độ đậm
- Quét cả mặt: trước tiên 5f tích lực ngược +3° (anticipation), rồi một cú lò xo vật lý 99°→0° (damping 12 / stiffness 60,
  ~24f vượt qua 0° khoảng 2°, ~34f dừng hẳn) — "giảm tốc dừng gấp + một lần kim nảy lại" là toàn bộ lực của chữ "đến nơi"
- Hai đầu cung fade vào/ra: `op = clamp((70 - |pa|)/22)`, góc vị trí vượt ±70° thì về 0, từ ±48° bắt đầu hiện dần —
  **không dùng mặt nạ, dùng góc để tính độ trong suốt**, nên số là "xoay vào tầm nhìn"
- Góc của "5" ở `i=6` được thiết kế bằng 0 (quét xong dừng đúng đỉnh cung), 2f trước khi nảy lại dừng hẳn đã cất cánh: 20f in-out bất đối xứng (EASE.swift)
  tịnh tiến vào ô ký tự đầu của tiêu đề, cùng một đường cong làm phóng to 112→150px và tự xoay về thẳng. Ô đầu tiêu đề là chỗ trống rộng cố định 0.6em,
  "5" bay cũng dùng hộp căn giữa cùng độ rộng, nên điểm hạ cánh căn đúng tâm ô, không cần đổi phần tử
- 8 con số còn lại 28→44f mất nét fade-out tại chỗ (`blur(out·6)`, **không dịch chuyển**, dịch chuyển sẽ tranh sân khấu với "5" tịnh tiến), sớm hơn lúc "5"
  cất cánh 4f để nhường đường; đoạn quét nhanh mỗi con số làm motion blur có hướng theo vận tốc tiếp tuyến (dừng ổn định thì về 0)
- Lớp thứ bậc của mặt đồng hồ: bên trong số có một vòng vạch chia mảnh quay cùng tốc với đĩa (mỗi 4° một vạch, chỗ số kéo dài hơn); kim màu nhấn treo ở `rot·0.35`
  quay theo — **chênh tốc 0.35 lần**, hai tốc độ quay tạo lớp "mặt đĩa + kim"; bên ngoài một cung đường chân tóc tĩnh + vạch đọc số màu nhấn ở đỉnh,
  sau khi mặt đĩa tản đi giữ lại 35% trên poster (tiêu đề như được đọc ra từ đồng hồ)
- Tiêu đề ba từ từng từ `blur((1-p)·10)` + fade-in + nổi lên 0.12em, cửa sổ 42–56 / 46–60 / 50–66f (chồng nhau = một câu);
  từ cuối ở 64–76f nội suy từ màu mực sang màu nhấn (demo đỏ son) — sự kiện màu duy nhất của cả phim; bên dưới một dòng lệnh mono 34px bổ sung một sự thật sản phẩm (demo là lệnh cài đặt thật của brand mẫu; góc trên phải là wordmark brand mẫu)

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Dãy số | `[45,35,28,22,17,10,5,4,3]`, bước 24° | Giảm không đều (45→35→28…) mới giống thang đo thật, cấp số cộng đọc thành thước vạch; "5" phải ở vị trí i=6 (6 số đầu quét qua, 2 số sau để dành) |
| Bán kính cung | R=700px, tâm ở dưới khung hình (đỉnh cung y≈450) | Bán kính quyết định độ cong của cung: <R/3 chiều rộng khung thì số chen thành vòng nhỏ, cung gần thẳng thì cảm giác đồng hồ mất; cung nhìn thấy nên trải 60–70% khung hình |
| Quét | tích lực +3° 5f → lò xo 99°→0° (damping 12 / stiffness 60, ~2° overshoot) | Overshoot >4° đọc thành đồ chơi lò xo; inOut dừng êm không overshoot thì không có sự dứt khoát của đồng hồ |
| Cửa sổ góc nhìn thấy | `(70-|pa|)/22` (ngoài ±70° trong suốt hoàn toàn) | 22 là độ rộng chuyển dần (khoảng một vạch); chỉnh thành 40 số vào ra nửa trong suốt, nhòe; chỉnh 0 là hiện bằng cắt cứng |
| "5" vào vị trí | 32→52f (20f, EASE.swift), 112→150px, đồng thời xoay thẳng | Vào vị trí sát ngay sau lúc quét dừng, giữa không để khoảng đứng yên — để thì đứt thành hai động tác; điểm hạ cánh phải là ô ký tự đầu của tiêu đề (độ rộng ô cố định đảm bảo căn đúng) |
| Các số còn lại fade-out | 28→44f + `blur(out·6)` | Fade-out bắt đầu **sớm hơn** lúc "5" cất cánh, nhường đường trước; blur làm tản đi như mất nét chứ không phải biến mất |
| Chênh tốc vạch chia | kim `rot·0.35`; cửa sổ từng từ tiêu đề chồng khoảng 10f, `blur (1-p)·10`px | Chênh tốc là nguồn của lớp "đĩa vs kim", 1.0 (cùng tốc) đọc thành nguyên một tấm texture đang quay; cửa sổ từng từ chồng nhau mới là "một câu", xếp hàng đọc thành ba từ ra sân khấu riêng |
| Nhuộm từ cuối | 64→76f → màu nhấn | Sự kiện màu duy nhất của cả phim, rơi vào từ cuối chính là điểm hạ cánh của câu |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- **33f là giới hạn nén cực đại** (bản gốc motion-lab: quét 17f, "5" vào vị trí 6f, ba từ fade-in mỗi từ khoảng 5f), mật độ thông tin vượt xa giới hạn đọc được;
  demo đã kéo lên 100f. Khi đổi thời lượng lần nữa thì co giãn các cửa sổ thời gian **theo cùng một tỉ lệ** (quan hệ tỉ lệ đã được chỉnh), đừng chỉ kéo đoạn quét
- **Khi đổi văn án phải ước lượng lại chiều rộng tiêu đề**: demo dùng `TITLE_EM` (chiều rộng cả dòng theo em, ước theo bề rộng chữ) để căn giữa tiêu đề, điểm hạ cánh của "5"
  suy ra từ ô đầu cố định 0.6em — đổi văn án chỉ sửa `WORDS` và `TITLE_EM`, điểm hạ cánh tự căn, nhưng việc căn giữa cả dòng phải ước lượng lại
- Số trên mặt đồng hồ phải **cùng cỡ cùng độ đậm** (demo 112px/700): kích cỡ khác nhau đọc thành trực quan hóa dữ liệu,
  không phải đồng hồ quét qua
- Thiết kế góc của "5" (i=6 → ang=0) là nền móng của thẻ này: đổi độ dài dãy số hoặc đổi con số nào
  là nhân vật chính, đều phải để `ang` của nhân vật chính tính ra đúng bằng 0, nếu không lúc quét dừng nó không ở đỉnh cung
- Ưu tiên nền sáng: nền giấy trắng ấm + số màu mực + một màu nhấn duy nhất là nguồn của sự sạch sẽ của thẻ này; bản nền tối
  phải phối lại cả bộ (và blur dùng cho fade-out trên nền tối sẽ xám)
- Âm thanh: cú quét dừng và cú vào vị trí là hai điểm nhịp liền nhau (chỉ cách vài khung),
  phối hai tiếng ngắn khác âm sắc (quét dừng dùng tiếng chặn cơ khí, vào vị trí dùng tiếng hạ nhẹ);
  cùng một tiếng bắn liên tiếp sẽ nhòe thành một tiếng, kỷ luật phối xem sound-design.md

## Mã tham khảo
demos/typography/countdown-arc-scatter/
(CountdownArcScatter.tsx)
