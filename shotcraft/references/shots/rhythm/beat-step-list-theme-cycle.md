---
name: beat-step-list-theme-cycle
Mô tả: Máy đếm nhịp ba kênh — danh sách tính từ trên nền tối dịch lên một dòng mỗi nhịp, viên thuốc cố định giữa khung nhìn "đón" từ tiếp theo và đổi màu, màu nền cả khung cùng nhịp đổi theo; ba kênh dòng, màu, nền khóa chết vào cùng một điểm nhịp
Dùng cho: Đoạn "cùng một sản phẩm nhiều khí chất/nhiều chủ đề" (kiểu đánh liên tiếp tính từ modern/playful/expressive); đoạn có nhịp dày nhất cả video; đoạn nhạc bám nhịp
Thời lượng: dọn đường 30f + mỗi nhịp 18f × số nhịp + hold kết thúc; 4 nhịp khoảng 4.7s (demo 140f)
Năng lượng: cao (0.6s một nhịp ba kênh cùng nhảy, năng lượng cao kiểu mật độ)
Nhãn: typography
---

## Ý đồ
Đổi một lần màu chủ đề là demo tính năng; 0.6 giây đổi một lần, đổi liên tiếp ba lần, mỗi lần "dòng được chọn + màu viên thuốc
+ màu nền cả khung" ba việc cùng frame nhảy — thì thành máy đếm nhịp. Dùng chuyển biến rẻ nhất làm ra
mật độ nhịp cao nhất cả video. Điểm sống còn có hai: một là **ba kênh phải khóa cùng một điểm nhịp**, bất kỳ
kênh nào chậm nửa nhịp, "cùng nhảy" thoái hóa thành ba hoạt ảnh mỗi cái một đường; hai là **ranh giới giữa nhảy và trượt**
— nhảy chỉ chiếm 6f đầu nhịp, 12f còn lại hoàn toàn đứng yên, điểm nhịp phải "nhảy" không phải "trượt",
danh sách cuộn đều thì chỉ là danh sách.

## Cốt lõi chuyển động
- Viên thuốc cố định ở dòng giữa khung nhìn **không động**, danh sách translateY bước từng nhịp — về thị giác
  đọc thành "viên thuốc nhảy đến dòng tiếp theo đón từ mới", thực tế chuyển động là thế giới chứ không phải viên thuốc
- Độ dài nhịp 18f (0.6s @30fps ≈ 100BPM), cửa sổ nhảy chỉ 6f đầu nhịp:
  `snap(t) = 1-(1-x)^3.2` (ease-out dốc), các frame còn lại đứng yên
- Ba kênh cùng nguồn điều khiển: cùng một tInBeat đồng thời cấp cho dịch chuyển danh sách, viên thuốc/màu nền
  rgb cross-mix từng kênh, squash viên thuốc — một đồng hồ, không được mỗi cái treo một đường cong
- Bảng chủ đề đổi từng cặp theo nhịp (demo «Make it modern → playful → expressive → BOLD → yours.»:
  trắng xương/espresso sâu → cam/mận sâu → tím diên vĩ/chàm sâu → bạc hà/lục lam sâu → vàng hướng dương/xanh hải quân sâu), màu viên thuốc và
  màu nền là cặp sáng tối đã phối, không phải màu ngẫu nhiên độc lập; mỗi chủ đề còn mang một bộ font từ được chọn (sans-serif / chữ tròn /
  serif nghiêng / Futura toàn in hoa), cùng nhịp đổi — đổi giao diện đọc thành "nhiều khí chất" chứ không chỉ đổi màu
- Viên thuốc = thấu kính: ngoài viên thuốc là danh sách trắng tối thống nhất, trong viên thuốc là bản sao cắt của cùng danh sách (chữ tối + font chủ đề),
  từ vượt qua mép viên thuốc ngay khoảnh khắc đó mới đổi màu đổi font; bề rộng viên thuốc = bề rộng chữ đo thực của từ được chọn + lề, nội suy theo cùng một tInBeat
- Squash khi viên thuốc hạ vào vị trí: dọc 1.14→0.96→1, ngang ngược pha 0.97→1.01→1, chạy hết theo 6f đầu nhịp; khoảnh khắc đón
  viên thuốc sáng lên + vầng sáng cùng màu bật một cái (hàm mũ ~3f thu về)
- Từ không được chọn suy giảm theo khoảng cách dòng đến tâm khung nhìn (dòng kề 42% trắng, mỗi dòng xa hơn −15%, cỡ chữ thu nhẹ, dòng xa làm mờ);
  gradient màu nền trên dưới làm mềm khung nhìn — màu làm mềm phải đồng bộ thời gian thực với bgColor, ghi cứng màu thì lúc đổi cảnh lộ ngay
- Hồi âm tầng phần tử (tùy chọn): bộ đếm chủ đề ở góc 03/05, hàng mẫu màu treo cùng một nhịp số nguyên đổi trạng thái, không thêm bất kỳ xung kích toàn hình nào
- 30f trước khi bắt đầu nhịp đứng yên dọn đường — để khán giả nhìn rõ "đây là một danh sách" rồi mới bắt đầu đánh nhịp

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Độ dài nhịp | 18f (BEAT_LEN, đổi nó là đổi BPM để khớp track nhạc) | <12f khán giả không kịp đọc từ chỉ thấy chớp màu; >26f cảm giác nhịp tản thành trình bày từng cái |
| Cửa sổ nhảy | 6f đầu nhịp, ease-out hàm mũ 3.2 | cửa sổ >10f hoặc đường cong chậm, "nhảy" thành "trượt", máy đếm nhịp sụp thành danh sách cuộn |
| Số nhịp | 3–4 nhịp | 5+ nhịp khán giả quen nhịp bắt đầu lơ đãng; 1–2 nhịp không dựng nổi hình tượng "máy đếm nhịp" |
| squash | dọc 1.14→0.96→1 / ngang ngược pha 0.97→1.01→1 | bỏ đi viên thuốc như dán hình đổi màu; >1.2 nảy giành cảnh của đổi màu |
| Biên độ màu nền | màu nền các chủ đề kề nhau phải cùng độ sáng khác sắc độ (đều tối) | độ sáng nhảy (tối→sáng) sẽ đọc thành chớp màn hình chứ không phải đổi giao diện |
| Dọn đường/kết thúc | 30f đầu đứng yên; sau nhịp cuối hold ≥30f | không dọn đường thì nhịp đầu đọc thành bug; nhịp cuối là cắt ngay thì không có xác nhận "dừng ở màu cuối" |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Phân công với theme-switch-moves: thẻ kia là nghi thức đổi giao diện một lần (quét khung/gợn sóng, đổi một lần
  kể một câu chuyện), thẻ này là đổi giao diện nhiều lần liên tục làm nhịp — kể "tính năng chế độ tối" dùng thẻ kia,
  kể "nhiều khí chất/khối lượng nhiều chủ đề" dùng thẻ này
- **Phụ thuộc mạnh vào âm thanh**: điểm nhịp căn theo tiếng trống (đổi BEAT_LEN khớp BPM), bản không tiếng ba kênh
  cùng nhảy đọc thành giao diện co giật
- Độ dài bảng từ ≥ số nhịp+2 — đáy danh sách phải chừa từ chưa chọn làm đệm, nhịp cuối mà dừng ở
  dòng cuối danh sách thì lộ "phía dưới hết rồi"
- Trạng thái được chọn đừng dùng "phán đảo trắng theo nhịp nguyên": trong 6f nhảy từ mới còn ở dưới viên thuốc đã đổi đen trước, đọc thành lộ.
  Demo dùng thấu kính viên thuốc (bản sao cắt) — màu chữ / font do biên hình học quyết định, màu vẫn theo phần thập phân của tInBeat
- Bề rộng viên thuốc ghi cứng theo bề rộng chữ đo thực của từ được chọn (đổi font / cỡ chữ phải đo lại), nếu không chữ sát mép hoặc viên thuốc nửa trống
- Font chủ đề dùng stack hệ thống: Chrome không nhận `ui-rounded`, chữ tròn đi Arial Rounded MT Bold, thiếu font thì quay về sans-serif

## Mã tham khảo
demos/rhythm/beat-step-list-theme-cycle/
(BeatStepListThemeCycle.tsx)
Nguồn bản gốc: bear-app 22.3–24.6s
