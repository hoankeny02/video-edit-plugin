---
name: ui-to-brand-morph
Mô tả: UI biến thành thương hiệu, hai kiểu: icon-flip-bloom icon lật trục Y dẹt thành vạch dọc, từ vạch dọc nở ra thành logo thương hiệu (nét xiên hổ phách rồi quét vào) + wordmark từng chữ chốt xuống; và input-morph-assemble ô nhập thu thành nét dọc khung ngắm, ba khối đồ hoạ rơi vào rãnh cấu trúc ghép thành logo hoàn chỉnh
Dùng cho: Nhịp cuối của phần kết thương hiệu/trước outro; luận chứng thị giác "cái UI bạn dùng mỗi ngày chính là thương hiệu này"
Thời lượng: A ~4.3s (130f) / B ~5.6s (168f)
Năng lượng: khá cao (điểm nhấn kết màn, một lần biến hình trọn vẹn kể xong)
---

## Ý đồ
Thư viện kết thương hiệu đã có hai con đường: brand-ink-open là mở đầu vẽ ép mực,
outro-group-photo-launch là phần tử vây quanh chụp ảnh tập thể (tụ mà không biến). Thẻ này bổ sung con đường thứ ba:
**phần tử UI sản phẩm tự biến hình thành biểu tượng thương hiệu**: kiểu A là icon lật một cái thành logo
(thực thể tại chỗ hoán đổi), kiểu B là ô nhập xuất hiện lặp đi lặp lại trong cả video sau lần gửi cuối cùng tập hợp thành
logo thương hiệu (nhiều phần tử vào vị trí ghép lắp). Người xem thấy không phải "logo xuất hiện", mà là
"thứ vừa dùng hoá ra chính là nó", bản thân chuỗi nhân quả là luận chứng thương hiệu.

## Chọn kiểu (hai kiểu)
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A icon-flip-bloom | icon anticipation lắc hai cái→trục Y scaleX ép dẹt thành vạch dọc (kéo bóng hai lớp+blur)→ở chỗ mỏng nhất hoán đổi thực thể, logo nở ra từ vạch dọc bằng spring vượt đích, nét xiên hổ phách sau đó quét vào theo 45°→mark dịch trái nhường chỗ, wordmark từng chữ chốt xuống | Sản phẩm một icon; hình thái icon và logo khác nhau nhiều, cần cảm giác ảo thuật "lật qua rồi biến thân" |
| B input-morph-assemble | Con trỏ bấm gửi→chữ bay đi, mực logo loang từ nút gửi đổ đầy ô nhập→năm đại lượng x/y/w/h/r spring thu thành nét dọc khung ngắm→nét ngang trên / nét ngang dưới / nét xiên hổ phách lệch nhịp rơi từ ngoài khung vào rãnh cấu trúc nét đứt ghép thành logo→nhường chỗ ra chữ hiệu | Video mà ô nhập/thẻ và các UI hình chữ nhật là nhân vật chính cả phim; logo có thể tháo thành tổ hợp đồ hoạ hình học |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A anticipation | 12–34f nghiêng -12°/+14°/-18°→0°, inOut(sin), transformOrigin ghim đáy 78%; bóng mềm tiếp đất lệch theo độ nghiêng, thu hẹp khi lật dẹt | Biên độ tăng dần mới đọc thành "tích lực"; chỉ lắc một cái thì không đọc ra động tác chuẩn bị |
| A lật dẹt | 34–46f Easing.in(cubic), scaleX 1→0.04; hai lớp bóng dư opacity 0.22/0.14 + blur 6px trễ 0.12/0.24 | Vào tăng tốc là mấu chốt của "vung"; lật đều thì đọc thành thẻ flip. 0.04 là chỗ mỏng nhất, hoán đổi thực thể làm ở frame này |
| A nở ra | từ 46f spring(damping 11, stiffness 130) điều khiển logo scaleX 0.04→1 (có vượt đích); từ 53f nét xiên spring(damping 16, stiffness 170) quét vào theo 45° (cutProgress 0→1) | Logo nở ra từ vạch dọc khép mới đỡ được "lật qua chỗ mỏng nhất"; scale cả logo trực tiếp thì đứt nhân quả. Nét xiên chậm 7f là nhịp thứ hai, xuất hiện cùng lúc với khung ngắm thì không đọc ra "khắc" |
| A wordmark | mark 64–82f dịch trái -471px nhường chỗ (điểm đầu chữ hiệu mark+187, cả cụm căn giữa); từng chữ lệch 2.6f, mỗi chữ 12f: scale 1.9→1 + blur 14→0 (snappy), gốc ghim đường cơ sở; chữ hiệu 112px font thương hiệu 700, +0.03em (cao logo ≈ 2.1 lần cỡ chữ) | Đối chiếu phim gốc: các chữ cái từ lớn thu nhỏ rồi chốt, lúc lớn thì mờ, lúc chốt thì rõ (scale+blur liên động chốt từng chữ), không phải quét ngang ra; lệch <2.4f thì "từ lớn thu nhỏ" của mỗi chữ không đọc rõ |
| B phản hồi gửi | con trỏ 20f vào bấm scale 0.84 + nút loé trắng 6f; chữ 11f ease-in tăng tốc bay ra phải trên (+760,-420) + rotate -9° + kéo bóng | Bay đi phải tăng tốc: bay đều đọc thành dịch chuyển không đọc thành "đã gửi đi" |
| B đổ màu | 28–40f mực logo loang từ vị trí nút gửi bằng clip-path tròn đổ đầy ô nhập (cả quá trình màu đặc) | Dùng opacity gradient để tô màu sẽ đi qua một đoạn bán trong suốt xám đục; chữ phải bay đi trước rồi mới đổ màu, nếu không chữ đậm đè lên mực |
| B morph | từ 30f spring(damping 15, stiffness 95), 1040×132 r34 → 89×330 góc vuông (nét dọc khung ngắm, thanh ngang trực tiếp bị ép thành thanh dọc) năm đại lượng đồng bộ, thêm bóng kéo ≤3px theo tốc độ spring; bóng đổ ô nhập thu lại theo morph | Năm đại lượng phải do cùng một spring điều khiển, nội suy riêng lẻ thì giữa chừng rã ra |
| B ba khối hạ xuống | nét ngang trên / nét ngang dưới / nét xiên hổ phách lệch nhịp 58/72/86f cách 14f, mỗi cái spring(damping 13) rơi từ ngoài khung -760px xuống rãnh; 10f trước khi rơi rãnh trước tiên vẽ khung cấu trúc nét đứt dọc đường viền (nở ngoài 10px), chốt xong 14f mờ đi; kéo giãn theo tốc độ / ép dẹt bật lại (gốc ghim đáy), trên không có bóng rơi, chốt xong là phẳng | Lệch nhịp là cảm giác nhịp của "tập hợp"; rơi cùng lúc đọc thành mưa; không có rãnh báo trước thì điểm rơi đọc thành ngẫu nhiên |
| B chốt | từ 108f mark 20f dịch trái nhường chỗ và thu về 0.7 (chừa chỗ cho chữ hiệu 15 ký tự), lưới cấu trúc rút lui, chữ hiệu 110px từng chữ (lệch 1.5f) nhô lên từ đường cơ sở, khẩu hiệu từng từ; từ 124f cả cụm đẩy gần rất chậm 2% | Sau khi chốt cả đoạn không động là frame chết; thở scale từng nhịp dễ đọc thành rung |

## Lỗi đã gặp
- Logo điểm cuối của demo là logo brand mẫu (A: nền sáng ánh mềm + nét xiên hổ phách; B: nền sáng lưới Thuỵ Sĩ + đường cấu trúc xanh cobalt);
  thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến, lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Hoán đổi thực thể của kiểu A phải xảy ra ở frame mỏng nhất scaleX ≤0.05: đổi sớm thì người xem thấy bóng chồng hai hình, ảo thuật lộ tẩy
- wordmark của kiểu A đã đổi thành từng chữ scale+blur chốt xuống, lệch nhịp 2.2→2.6f; đổi sang chữ hiệu dài hơn thì theo tiền lệ khả năng cảm nhận xem phim ở tốc độ bình thường rồi mới định khoảng cách
- Kiểu B tháo logo thành bốn khối: nét dọc (= ô nhập) + nét ngang trên + nét ngang dưới + nét xiên: thực chiến thay bằng phân rã đồ hoạ của logo nhà mình, số đồ hoạ 3–4 hạt là hợp lý, nhiều hơn đọc thành hạt không đọc thành ghép lắp
- Kiểu B chỗ chồng đồ hoạ cùng màu thì khử răng cưa cộng dồn (hàng pixel mép đậm hơn), chỗ ghép lộ bậc 1px; sau khi ghép đủ (108f) thì đổi nét dọc + nét ngang trên dưới thành đường dẫn khung ngắm đơn cùng hình học
- Giữa chừng biến hình đừng chồng animation khác: bản thân morph là toàn bộ thông tin
- Phân công với outro-group-photo-launch: thẻ đó là phần tử cả video bay tới vây quanh chữ hiệu chụp ảnh tập thể (tụ), thẻ này là phần tử UI tự biến thành biểu tượng thương hiệu (biến); cùng một video chọn một cho phần kết
- Âm thanh: A lật dẹt một tiếng "xoẹt", nở ra chốt "tách"; B gửi một tiếng send, mỗi khối vào vị trí một tiếng pop, đoạn chữ hiệu tĩnh

## Mã tham khảo
demos/outro/ui-to-brand-morph/
(IconFlipBloomLogo.tsx / InputMorphsIntoLogo.tsx)
Nguồn phim gốc: A perplexity-promo 88–91.5s / B slack-promo 40–41s

Trạng thái triển khai: cả hai kiểu đều có mã tham khảo và mẫu động trong thư viện thẻ.
