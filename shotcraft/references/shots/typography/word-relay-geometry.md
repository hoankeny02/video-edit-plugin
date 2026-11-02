---
name: word-relay-geometry
Mô tả: Ba từ lợi ích mỗi từ có một bộ hình học tiếp sức riêng — vòng tròn lớn nét đứt giảm tốc tự xoay + cung sao chổi bay → ba vòng nét liền trim lần lượt lớn lên rồi siết lại cắn chặt → sheen kim loại mạ crôm quét qua rồi một nhịp sau thu thành trắng thuần; từ cũ co về 0.86 mờ đi, từ mới viền→tô lộ ra
Dùng cho: tuyên bố lợi ích ba điểm (nhanh hơn/tốt hơn/mạnh hơn); đoạn giá trị brand; đoạn giữa cần đẩy tiến kiểu "một từ một thế giới"
Thời lượng: khoảng 6.0s (180f@30fps: ba đoạn mỗi đoạn ≈60f, giữa các đoạn chồng 6f)
Năng lượng: trung bình-cao (đẩy tiến ba phách + chuyển động hình học suốt phim + hạt nền, không có khung đứng yên)
---

## Ý đồ
Tuyên bố lợi ích ba điểm dễ làm thành ba thẻ chữ cắt cứng nhất. Cách tiếp sức là gán cho mỗi từ một bộ
hình học **chỉ thuộc về nó**: vòng tròn nét đứt là "đang quay" (nhanh), ba vòng khóa nhau rồi siết lại là "cắn chặt vào nhau" (chặt / tốt),
quét sáng kim loại là "chất liệu cứng" (mạnh) — bản thân hình học đang lập luận thay cho tính từ. Từ thứ ba
được đãi ngộ thăng cấp (sheen quét sáng + thu trắng), vì nó là kết luận. Bụi mịn nền, ánh sáng sân khấu dùng chung và thanh tiến độ
ba đoạn ở dưới khâu ba phách thành một không gian liên tục, nếu không vẫn là ba thẻ.

## Cốt lõi chuyển động
(phiên bản demo: thẻ chữ điện ảnh nền tối graphite, danh sách từ Faster / Tighter / Stronger, toạ độ nguyên bản 1920×1080)
- Ba đoạn xếp theo khung: Faster 2→62, Tighter 56→122, Stronger 116→180; mỗi đoạn vào 14f (snappy,
  `scale 1.06→1` + 10px hết mờ), ra 10f (exit ease-in mạnh, `scale 1→0.86` + 12px mất nét),
  giao nhận chồng 6f là trao gậy chứ không cắt cứng; đoạn cuối không ra, sau khi thu trắng hold 22f
- Mỗi từ ba lớp chữ (230px/800, kho chữ tĩnh Helvetica Neue): lớp `outline` `-webkit-text-stroke:2px`
  + tô trong suốt, lớp `fill` trắng thuần — **viền vào vị trí trước, tô lộ ra sau**; ba lớp dùng chung `padding: 0.08em 0.1em 0.28em`,
  nếu không mask / background-clip chỉ vẽ trong hộp, sẽ cắt mất phần đuôi dưới của g và mép phải chữ cuối, lộ lớp viền bên dưới
- Phần tô của hai từ đầu là `mask-image` mép mềm ±7% quét vào theo chiều ngang (từ 10f sau khi vào, 18f, swift), độ trong suốt lớp viền
  đồng bộ hạ xuống 0.2 để lại chút bóng
- Hình học Faster: vòng tròn lớn nét đứt (r=400, `dash 10 16`) + vòng vạch chia ngoài 120 ô (r=452, quay chậm ngược chiều),
  lúc vào 22f từ 0.4 lớn lên 1 kiểu snappy, đồng thời quay thêm 160° giảm tốc phanh dừng (cảm giác bánh đà), sau đó quay chậm đều không dừng; một cung sao chổi trắng 16 đoạn
  mờ dần bay dọc r=400 với 7.5°/khung — "nhanh" được đọc ra từ chênh tốc độ quay tương đối của hai lớp + sao chổi
- Hình học Tighter: ba vòng nét liền (r=218) `pathLength=1` + dashoffset trim lớn lên, đầu bút xoay quanh tâm riêng của từng vòng
  `rotate(-90 cx 0)`, trễ 0/6/12f, mỗi vòng 22f (out), đầu bút một hạt sáng lớn đầy thì tắt; từ 92f khoảng cách ba vòng
  340→300 siết lại 14f (swift), lúc dừng đường vòng sáng lên một lần, bốn giao điểm bật lên điểm sáng đinh tán hình thoi (overshoot nảy ra)
  — "chặt" là động tác siết lại nhìn thấy được
- Stronger không có hình học: từ 120f viền → gradient mạ crôm dọc (đỉnh sáng—eo tối—đáy sáng); 124→148f một dải
  trắng hẹp mang màu sâm banh ấm (`100deg`, `background-size:300%`) quét từ trái sang phải; 146→158f thu thành trắng thuần + một xung bloom,
  dưới chân dải sáng ngang từ rộng 0.2 triển khai kiểu snappy, đèn chính sân khấu cùng nhịp sáng lên — đãi ngộ thăng cấp độc quyền của từ kết luận
- Dưới từ câu phụ 40px đưa bằng chứng sản phẩm (rise từng từ nhô lên, demo là ba câu quảng bá của brand mẫu), góc trái trên đếm mono "01 / 03",
  góc phải trên logo brand mẫu + wordmark chữ thường, dưới đáy thanh tiến độ ba đoạn (texture cấp label);
  máy quay suốt phim 1→1.025 smooth đẩy cực chậm (không rung)

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Thời đoạn ba đoạn | Mỗi đoạn ≈60f, chồng 6f | Mỗi từ khoảng 2s là mức tối thiểu của "đọc từ + xem hình học"; chồng <3f đọc thành cắt cứng, >12f hai từ cùng màn tranh nhau |
| Cửa sổ vào/ra | Vào 14f snappy / ra 10f exit | Ra ngắn hơn vào là đúng (rút lui phải dứt khoát); ra dùng đường cong out sẽ đọc thành "không nỡ đi" |
| outline→fill | 18f swift, mép mềm ±7%, outline để lại 0.2 | Để lại chút viền làm bóng là nguồn của chất cảm, hạ về 0 chữ dẹt đi; cửa sổ >30f quét vào chậm như thanh tải |
| Vòng nét đứt | r=400, `dash 10 16`, scale 0.4→1, lúc vào quay thêm 160° rồi phanh | Phanh là bằng chứng đầu tiên của "nhanh"; điểm đầu scale >0.7 thì không có "lớn lên" |
| Cung sao chổi | 7.5°/khung, 16 đoạn mờ dần | Nhanh hơn vòng 8 lần trở lên mới đọc ra "chênh tốc độ"; số đoạn <8 đuôi đứt thành nét đứt |
| Lớn lên trim | Trễ 6f/vòng, mỗi vòng 22f | Lệch pha là chìa khoá của "lần lượt khóa nhau", cùng lúc lớn lên đọc thành ba vòng độc lập |
| Siết lại | Khoảng cách 340→300 (14f swift) + đinh tán giao điểm | Lượng siết <20px không thấy động tác; >60px ba vòng chen thành một cục |
| Quét sáng sheen | `100deg`, `background-size:300%`, 24f smooth | 300% đảm bảo dải trắng chỉ chiếm một đoạn nhỏ bề rộng chữ (= highlight kim loại); lớp đáy mạ crôm không được bỏ, nếu không trước khi quét là một khối chữ xám |
| Thu trắng | 12f + xung bloom + dải sáng dưới chân | Cú này là đãi ngộ "kết luận" duy nhất của cả phim; bỏ đi thì ba từ ngang cấp, điểm thứ ba không có điểm hạ cánh |
| Cỡ chữ phối màu | Từ 230px/800, câu phụ 40px, hình học `rgba(236,238,244,.42)`, nền tối graphite | Hình học tối hơn chữ một bậc là thứ bậc, hình học sáng hơn chữ thì tranh nhân vật chính |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- **Ba từ phải là ba điểm cùng cú pháp (demo đều là từ so sánh hơn, 6–8 chữ cái)**:
  thời đoạn bằng nhau, hình học (bán kính vòng, khoảng cách) đều là toạ độ viết cứng,
  từ dài sẽ đâm ra ngoài vòng nét đứt hoặc đè lên vòng khóa nhau — đổi danh sách từ phải đồng bộ chỉnh r và khoảng cách siết lại
- `-webkit-text-stroke` là thuộc tính có tiền tố: chỉ Chromium/WebKit có, dưới Firefox lớp viền
  trực tiếp trong suốt (từ biến mất). Remotion render chạy Chromium nên không sao, nhưng môi trường xem trước phải chú ý
- Chuẩn hoá `pathLength=1` mà SVG trim dùng, ở một số trình duyệt đời cũ hỗ trợ `<circle>` không đầy đủ,
  biểu hiện thoái hoá là vòng vẽ đầy một lần (mất cảm giác lớn lên) — khi chuyển trước tiên kiểm một khung trên
  trình render đích
- Trim lúc ra là "trim lúc vào trừ seg lúc ra" trừ trực tiếp: hai cửa sổ nếu quá sát nhau
  (độ dài đoạn <40f) sẽ xảy ra chưa lớn xong đã bắt đầu thu, vòng chỉ vẽ ra một đoạn nhỏ
- Lớp sheen và lớp fill là hai DOM chồng nhau: chuyển bằng giao nhau độ trong suốt, nếu chỉnh cửa sổ `white`
  và cửa sổ `sh` chồng không đủ, sẽ có 1–2 khung cả hai lớp đều nửa trong suốt (chữ xám đi)
- Đãi ngộ thăng cấp của từ thứ ba chỉ cho một lần: cả phim ba từ đều lên sheen thì không có cảm giác kết luận
  (tinh thần khử trùng thủ pháp P4); về âm thanh ba lần vào là ba điểm nhịp, cú thu trắng của từ thứ ba đáng
  một tiếng nhấn riêng, kỷ luật phối xem sound-design.md

## Mã tham khảo
demos/typography/word-relay-geometry/
(WordRelayGeometry.tsx)
