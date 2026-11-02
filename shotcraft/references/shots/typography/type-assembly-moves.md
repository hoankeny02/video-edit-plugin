---
name: type-assembly-moves
Mô tả: Ba kiểu chữ tập kết — split-text-stagger từng chữ tách nhô lên, letterform-drift-assembly trôi dạt hợp lại, text-on-path chảy vào theo đường
Dùng cho: vào của tiêu đề lớn/khẩu hiệu; cùng đại loại vào của tiêu đề với type-entrance-moves, document-typewriter-reveal, cả phim ≤2 loại
Thời lượng: mỗi kiểu 4–5.5s (đoạn chuyển động A ~56f / B ~104f / C ~110f; demo cả phim gồm hold: A 130f / B 150f / C 160f, mỗi cái xuất `*_DURATION` riêng)
Năng lượng: A trung bình / B trung bình-cao / C trung bình
---

## Ý đồ
Vào của tiêu đề đã có "hệ biến hình tại chỗ" (ký tự rơi/máy đánh chữ — chữ đổi hình thái tại chỗ). Thẻ này bổ sung "hệ tập kết": ký tự từ nơi khác **hội tụ thành** tiêu đề, bản thân quỹ đạo chuyển động
đã có kịch. A kiểu phím đàn — mỗi chữ từ đường cắt vô hình bên dưới trượt lên, lý trí gọn gàng, mức độ thông dụng
cao nhất; B kiểu mở đầu phim — ký tự tản bốn phía mang blur trôi vào, khoá từng cái đậm lên, nghi thức của Stranger
Things, hợp để ra mắt tên brand; C kiểu ngữ nghĩa — ký tự nối đuôi chảy vào dọc một đường cong đi lên
rồi dựng thẳng, đường cong có thể đúng bằng đường tăng trưởng của biểu đồ, chữ và dữ liệu cùng khung kể chuyện.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|------|----------|----------|
| A split-text-stagger tách nhô | Mỗi chữ trong hộp overflow translateY(115%→0) có 10% overshoot, delay i×2f, đường cơ sở đồng bộ lớn lên (demo: câu ngắn brand 136px nền sáng "FRAME MOTION.") | Mặc định thông dụng; gọn gàng lý trí |
| B drift-assembly trôi dạt hợp lại | Ký tự seed hướng ±260–360px + blur 8px + xoay ±24° + chiều sâu 1.22 trôi vào so le về vị trí, khung khoá có xung đậm lên, sau khi hợp thể cả từ thở 1.04 (demo: tên brand 148px nền sáng "Shotcraft") | Tên brand/ra mắt cấp mở đầu phim |
| C text-on-path chảy theo đường | Cả chuỗi chữ tiến cứng theo độ dài cung với bước tiến thực (chữ cuối dẫn đầu, xoay theo góc tiếp tuyến, lúc đang đi vẫn đọc được), đến nơi từng chữ nâng lên dọc cung đến vị trí tiêu đề góc trái trên (demo: nền tối midnight đường tăng trưởng doanh thu + thẻ giá trị) | Khi đường cong có ngữ nghĩa (đường tăng trưởng/đường quy trình) |

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Overshoot A | 10% (14f out-cubic lên −10% rồi 6f rơi xuống; phương án gốc 6% đo được mà không cảm nhận được, render thực tăng thêm) | Tốc độ bình thường phải thấy được cú rơi xuống đó; đoạn nhô lên nhanh theo tốc độ dọc thêm blur hướng y |
| Xung khoá B | Màu chữ đậm đến #000 + viền 0→3px→0 / 8f | Trên nền trắng đậm lên + viền, không dùng glow (án lệ) |
| Ràng buộc trôi dạt B | Dịch chuyển (1−p), xoay, scale chiều sâu, blur 8(1−p), opacity 0.35→1 dùng chung một p (Easing.out(cubic), mỗi chữ 45f, so le 3f) | Đi riêng từng đường cong, chữ sẽ "đến rồi mà vẫn nhòe" |
| Dựng thẳng C | Đến nơi dừng 8f rồi từ trái sang phải so le 1.1f, nâng 18f: y dùng đường cong nhanh có ~4% overshoot, x dùng in-out, xoay muộn 2f hội tụ → quỹ đạo là cung; vị trí cuối sắp chữ theo bề rộng chữ đo thực | Không dựng thẳng thì mãi là "treo trên đường", không đọc ra tiêu đề; hành trình nâng lớn thì overshoot >5% sẽ đâm vào dòng mắt |
| Đường cong C | evolve (dashoffset theo tỉ lệ độ dài cung) lớn lên đồng bộ với ký tự đầu tàu; demo làm thành đường tăng trưởng biểu đồ (nét xanh điện 5px + glow ngoài + diện tích gradient dưới đường + điểm sáng đầu tàu màu cyan và xung chạm đỉnh + vạch lưới + mốc quý) | Đường cong vẽ xong chữ mới đi, đọc thành hai hoạt hình |
| Kết thúc | Tất cả dừng hẳn đứng yên thật ≥30f | R1 |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Đại loại vào của tiêu đề nay có năm kiểu (ba kiểu của thẻ này + type-entrance-moves + document-typewriter-reveal),
  **cùng phim ≤2 loại** (P4) kỷ luật thép không đổi
- Kiểu B và kiểu C đều là vào có chú ý cao, đừng chồng thêm động tác máy quay — lúc chữ đang bay ống kính phải ổn định
- Kiểu C đừng để từng ký tự tự xuất phát: chữ phía sau sẽ đuổi vượt chữ phía trước, đoạn thấp của đường cong chắc chắn chen thành một cục (bản gốc đã dẫm);
  tiến cứng theo độ dài cung, khoảng cách chữ lấy bước tiến thực mới đọc ra cả câu; cỡ chữ >80px thì ở chỗ đường cong rẽ chữ sẽ gặm góc nhau,
  chữ lớn đổi sang đường cong thoải hơn hoặc giảm số chữ

## Mã tham khảo
demos/typography/type-assembly-moves/
(LetterformDriftAssembly.tsx / SplitTextStagger.tsx / TextOnPath.tsx)
