---
name: gradient-word-sweep
Mô tả: Trong khẩu hiệu nền đen, từ khoá được quầng sáng gradient nhiều màu quét nhanh từ trái sang phải để "nạp năng lượng" — ký tự ở đầu sóng có glow mạnh nhất rồi suy giảm về phía sau, sau khi đầy thì giữa các ký tự nối những tia chớp mảnh tím đỏ, cả từ glow thở ở trạng thái ổn định
Dùng cho: nạp năng lượng cho một động từ/từ điểm bán hàng trong khẩu hiệu (Supercharged/faster/AI…); cảnh chữ ở đoạn cao trào năng lượng; khung khẩu hiệu của phim brand nền đen
Thời lượng: quét nạp ~15–20f (phải nhanh) + chớp thở ở trạng thái ổn định 1–2s; cả đoạn 2.5–3.5s
Năng lượng: cao (bùng nổ ở một từ, trước sau đều nên nhường)
Nhãn: effects
---

## Ý đồ
Cả câu chữ trắng chỉ có từ khoá được "cấp điện": quầng sáng gradient nhiều màu quét nhanh qua các ký tự từ trái sang phải,
như năng lượng được bơm vào — khoảnh khắc quét qua sáng nhất (vệt đuôi đầu sóng), sau đó suy giảm về trạng thái ổn định;
sau khi đầy, giữa các ký tự nhảy lên những tia chớp mảnh nối nhau, từ giữ glow thở. Ba điểm sống còn:
**nhanh** (quét nạp 15–20f, chậm thì đọc thành thanh tiến độ), **đầu sóng sáng nhất** (ký tự vừa được thắp
có hiệu ứng mạnh nhất, không có gradient này thì chỉ là gradient tĩnh cắt ra), **glow tiết chế**
(glow nhiều lớp kiểu AE nhưng đừng nhòe thành một cục, tia chớp mảnh và thưa mới là điểm xuyết).

## Cốt lõi chuyển động
- Tô gradient: từ khoá làm chữ hai lớp (trắng / gradient nhiều màu), lớp màu dùng mask
  đẩy từ trái sang phải để lộ ra; mép mask xiên hơi nhòe (~8% bề rộng từ)
- Tăng sáng vệt đuôi đầu sóng: một dải tăng sáng ~34% bề rộng từ bám theo mép trước của mask, ở đầu sóng
  glow mạnh nhất và suy giảm về sau; sau khi tô xong ~10f mờ đi về trạng thái ổn định
- Glow: 4 lớp glow (glow mềm lớn của môi trường + quầng giữa + gần lõi + lõi sáng), trạng thái ổn định opacity
  khoảng 0.55–0.72 (đo thực: mức 0.75–0.95 bị chê "glow hơi mạnh")
- Tia chớp: sau khi đầy, giữa các ký tự nối tia chớp mảnh, hệ tím đỏ ba lớp nét (quầng ngoài 6 / giữa 2.4 /
  lõi sáng 1.4), hạt giống mulberry32 nhấp nháy nhảy vị trí ngẫu nhiên, thưa lẻ tẻ (không phải hồ quang liên tục)
- Cấm: trong lúc tô không mang điểm sáng/ánh sao di chuyển theo (án lệ đo thực: điểm sáng trắng đi theo đọc thành đồ trang trí rẻ tiền, bỏ)
- Lớp glow có blur không được dùng thẳng hộp chữ làm mask/clip: blur tràn ra ngoài hộp sẽ bị cắt thành "glow hình hộp" chữ nhật —
  demo đặt các lớp này vào hộp nới ra bốn phía 90px, mốc màu của mask đổi về toạ độ chữ bằng `calc(PAD + (100% − 2·PAD)·x)`
- Thời lượng demo `GRADIENT_WORD_SWEEP_DURATION = 105` (3.5s): vào hai dòng so le blur-slide,
  12→30f quét nạp, từ 33f có 7 lần tia chớp theo lịch (lần cuối ~92f tắt), cả đoạn đẩy gần cực chậm 1→1.025

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Thời lượng quét nạp | 15–20f | Phim gốc "tốc độ rất nhanh"; >28f đọc thành thanh tiến độ |
| Dải tăng sáng đầu sóng | ~34% bề rộng từ, đầu sóng sáng nhất suy giảm về sau | Không có gradient = gradient tĩnh; dải quá rộng = cả từ sáng cùng lúc không có cảm giác "bơm vào" |
| Glow ổn định | 4 lớp opacity 0.55/0.55/0.62/0.72 | Mức 0.75+ bị chê quá mạnh; số lớp glow <3 đọc thành màu đặc |
| Độ rộng nét tia chớp | ngoài 6/giữa 2.4/lõi 1.4 @1080p | Gấp đôi là bị chê "thô"; màu thiên tím đỏ (hệ magenta 216,60,190) |
| Tần suất tia chớp | Thưa lẻ tẻ (cùng màn ≤2 tia, ngắt quãng >8f; demo xếp 7 lần, cùng màn 1 tia, cách nhau ≥4–11f) | Tần suất cao đọc thành lỗi hồ quang |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Ba án lệ (đúc kết từ ý kiến nguyên văn của người dùng): ① trong lúc tô cấm điểm sáng đi theo; ② tia chớp
  phải tím đỏ + mảnh; ③ glow thà yếu đừng mạnh, gradient đầu sóng bù sức va đập
- Phân công với type-rhythm-sync: thẻ kia là nhịp phách;
  thẻ này là ngữ nghĩa năng lượng "nạp" của một từ, từ phải là từ điểm bán hàng trong câu
- Phần thân ngoài từ khoá giữ trắng thuần đứng yên — cả câu đều động thì không còn màn "chỉ riêng nó được cấp điện"

## Mã tham khảo
demos/typography/gradient-word-sweep/
(GradientWordSweep.tsx)
Nguồn video gốc: clickup-30.mp4
