---
name: glow-flyline-moves
Mô tả: Ba kiểu đốm sáng và đường bay trong cảnh tối: glow-orb-ambient đốm sáng làm nền, flyline-arc đường bay nối, orb-flyline-relay tổ hợp cộng hưởng cùng frame
Dùng cho: Không khí và kể chuyện dữ liệu cho đoạn cảnh tối duy nhất của video: dùng A để trải nền, B để nói luồng chảy dữ liệu, C khi muốn nền đối đáp với tiền cảnh; chất website Linear
Thời lượng: A 170f (~5.7s) / B 140f (~4.7s) / C 165f (5.5s)
Năng lượng: A thấp (mức nền) / B trung bình / C khá cao
Nhãn: data
---

## Ý đồ
Đây là thẻ đầu tiên trong thư viện nằm trọn trong **cảnh tối**. Tiền lệ "trên nền trắng làm sáng thì không thấy" đọc ngược lại là:
muốn chơi ánh sáng thì vào cảnh tối. A là hơi thở của không gian: nền đậm có ba đốm sáng lớn trôi hữu cơ, bơi qua phía sau
thẻ kính mờ ở giữa, màu thấm qua kính nhuộm vào mặt thẻ, mép thẻ phát sáng khi đốm sáng gần nhất tới gần,
nền không còn là nền chết; B là động từ của dữ liệu: đường cung phát sáng "bắn" từ thẻ A sang thẻ B,
đầu điểm sáng dẫn đầu, đuôi sáng mờ dần, điểm đáp được viền xung nhịp làm sáng lên, liên hệ chỉ số lần đầu có hướng; C là mối hàn A+B: ở frame đáp của đường bay, đốm sáng lân cận cùng frame
bừng lên một nhịp, lớp không khí và lớp sự kiện **cộng hưởng cùng frame**, đối đáp nhau chứ không diễn riêng rẽ (điểm sống còn của tổ hợp: bỏ frame cộng hưởng
thì thoái hoá thành hai thẻ đặt cạnh nhau).

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A glow-orb-ambient | Ba đốm sáng 760–1200px gradient xuyên tâm nhiều đoạn (chồng screen, không làm blur thời gian thực), trôi theo hai sóng sin; thẻ kính mờ 1100×600 ở giữa (backdrop mờ + tăng bão hoà) để đốm sáng thấm màu; phát sáng mép thẻ theo khoảng cách đốm sáng [240,760]px→[1,0] lấy max có trọng số + viền sáng định hướng về phía đốm sáng chủ đạo | Trải nền cho đoạn cảnh tối; cảm giác thẻ thở |
| B flyline-arc | Dashboard cảnh tối làm tối làm nền, bezier vẽ tay từ tâm thẻ đến tâm thẻ lấy mẫu 100 đoạn, mọc 22f out-cubic; đầu sáng + đuôi sao chổi gắn có điều kiện để dẫn đầu, opacity từng đoạn mờ dần theo khoảng cách tới đầu, đến trạm 10f thì xoá đều; neo điểm đầu sáng lên, nút điểm đáp hiện thường trực; viền thẻ điểm đáp xung nhịp + vòng xung kích, có thể tiếp sức | Luồng chảy dữ liệu/liên hệ chỉ số; kể chuyện dashboard |
| C orb-flyline-relay | Hàn A+B: ba nút kính, mỗi nút có một đốm sáng phía sau, surge của đốm sáng và việc nút sáng lên dùng chung hằng số frame điểm đáp, bừng lên 1+1.6×surge và phóng to 12%, 5f lên 15f tan; đường bay đến trạm thì tan thành đường chấm nhỏ nét đứt | Đoạn điểm nhấn cảnh tối; ba trạm tiếp sức khép lại |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A đốm sáng | Xanh thuỷ triều / xanh biển sâu / san hô, đỉnh 0.55/0.5/0.42; biên độ trôi 280–300px, chu kỳ 96–150f đan chéo không đều | Trôi cùng chu kỳ đọc thành lắc cả khối chứ không phải "hữu cơ" |
| A thẻ kính | backdrop blur 44px + saturate 1.5; tổ tiên không được có filter / opacity<1 | Khi tổ tiên thành backdrop root thì trong kính không thấy đốm sáng (fade-in lúc vào đặt ở chính lớp kính) |
| A phát sáng mép thẻ | box-shadow 0→90px màu đốm sáng chủ đạo 0.32 + viền sáng gradient định hướng 1.5px | Không phát sáng thì đốm sáng và thẻ không "quen" nhau |
| A hội tụ | 115–145f out-sine hội tụ rồi đóng băng (biên độ 60/π, độ dốc đầu = 1 liên tục về tốc độ), 25f cuối đứng yên thật | Dừng cứng một frame đọc như đơ; hội tụ có easing mới có đứng yên thật |
| B thân đường | Bản cảnh tối (demo): lõi trắng 3.5px butt chia đoạn + hai lớp quầng chàm 7px/18px; bản nền sáng: đường trắng 4.5px + lớp lót tối 9px | Nền sáng mà không có lớp lót thì đường trắng biến mất ngay (tiền lệ); chia đoạn dùng đầu tròn sẽ chồng thành chuỗi hạt ở đuôi mờ dần |
| B đầu sáng | chấm trắng r7 + halo r40 + đuôi sao chổi 9 điểm, chỉ gắn có điều kiện trong giai đoạn mọc | opacity về 0 không tính là gỡ lớp, sẽ không bao giờ đứng yên thật |
| B xung nhịp | viền lan out-cubic 6f / tan 12f còn dư 0.25; bản cảnh tối làm sáng (viền màu nhấn + quầng ngoài + mặt thẻ sáng rất nhẹ) + vòng xung kích 14f; sau f86 hoàn toàn đứng yên | Nền trắng cấm làm sáng, bản nền sáng dùng lớp phủ làm đậm 0.16 thay thế |
| C cộng hưởng | frame điểm đáp cùng frame bắt đầu surge (cùng một hằng số LIT_B / LIT_C); nút 8f sáng lên 1 + dư xung viền 0.35 + vòng xung kích 20f | Lệch trên 2f thì cộng hưởng không đọc ra "đối đáp" |
| C trục thời gian | hành động kết thúc trước f98, đốm sáng hội tụ đóng băng 110–140f, 25f cuối đứng yên thật | Lớp không khí đóng băng cuối cùng, lớp sự kiện thu trước |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Chi phí chuyển giữa đoạn cảnh tối và hình ảnh chính nền sáng giấy mực rất cao: cả video chỉ ≤1 đoạn cảnh tối, ra vào
  dùng họ chuyển cảnh giấu cắt trong shot-transitions, đừng cắt sống sáng tối
- Đoạn cuối trôi của đốm sáng **phải** hội tụ có easing đến đứng yên rồi mới đóng băng; trôi đều rồi clamp thẳng
  là một cú phanh gấp nhìn thấy được (tiền lệ hội tụ out-sine của kiểu A)
- Bản màu thương hiệu thực chiến: đốm sáng dùng cặp màu thương hiệu (ví dụ xanh dương tím), thông số thang xám chỉ đảm bảo quan hệ độ sáng,
  tương phản sắc độ phải chỉnh lại
- Đường tiếp sức B từ ≥3 đường thì chuyển sang C; chỉ bắn đường bay liên tục đọc như mẫu màn hình lớn, có cộng hưởng mới có dấu ấn tác giả
- Âm thanh: B/C mỗi lần đáp một tiếng chấm nhẹ, A không âm thanh (sound-design §4.5)

## Mã tham khảo
demos/effects/glow-flyline-moves/
(FlylineArc.tsx / GlowOrbAmbient.tsx / OrbFlylineRelay.tsx)
